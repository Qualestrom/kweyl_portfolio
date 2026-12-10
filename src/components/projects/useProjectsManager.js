import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured, uploadToSupabaseStorage } from '../../supabase';
import { resolveAssetUrl } from '../../utils/imageUtils';
import { isGitHubRepoUrl, fetchGitHubRepoMetadata } from '../../utils/githubUtils';
import { FALLBACK_PROJECTS } from './projectsData';

export default function useProjectsManager(reportMilestone) {
  const [projects, setProjects] = useState(() => {
    try {
      const cached = localStorage.getItem('portfolio_projects');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.length > 0) {
          return parsed.map((p) => ({
            ...p,
            photos: (p.photos || []).map(resolveAssetUrl),
          }));
        }
      }
      return FALLBACK_PROJECTS;
    } catch (_) {
      return FALLBACK_PROJECTS;
    }
  });
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [uploading, setUploading] = useState({});

  const [addingSkillId, setAddingSkillId] = useState(null);
  const [newSkillText, setNewSkillText] = useState('');
  const [editingUrl, setEditingUrl] = useState(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [showAddPrompt, setShowAddPrompt] = useState(false);
  const [addRepoUrl, setAddRepoUrl] = useState('');

  // Fetch projects from Supabase
  useEffect(() => {
    let isMounted = true;
    const startTime = Date.now();

    const finishLoading = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 400 - elapsed);
      setTimeout(() => {
        if (isMounted) {
          setLoading(false);
          reportMilestone?.('projects');
        }
      }, remaining);
    };

    const fetchProjects = async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          try {
            const { data, error } = await supabase
              .from('projects')
              .select('*')
              .order('sort_order', { ascending: true });

            if (!error && data && data.length > 0) {
              const list = data.map((item) => ({
                ...item,
                photos: (item.photos || []).map(resolveAssetUrl),
              }));
              if (isMounted) {
                setProjects(list);
                try {
                  localStorage.setItem('portfolio_projects', JSON.stringify(list));
                } catch (_) {}
                setIndex(0);
                finishLoading();
                return;
              }
            }
          } catch (supErr) {
            console.warn('Supabase fetch projects notice:', supErr);
          }
        }

        if (isMounted) {
          setProjects(FALLBACK_PROJECTS);
          setIndex(0);
        }
      } catch (err) {
        console.warn('Fetch projects fallback:', err);
        if (isMounted) {
          setProjects(FALLBACK_PROJECTS);
          setIndex(0);
        }
      } finally {
        finishLoading();
      }
    };

    fetchProjects();
    return () => {
      isMounted = false;
    };
  }, []);

  // Synchronize projects to localStorage whenever updated
  useEffect(() => {
    if (projects && projects.length > 0) {
      try {
        localStorage.setItem('portfolio_projects', JSON.stringify(projects));
      } catch (_) {}
    }
  }, [projects]);

  const handleCreateBlankProject = async () => {
    setShowAddPrompt(false);
    setAddRepoUrl('');
    const newProject = {
      title: 'New Project',
      tag: 'Web Application',
      description: '',
      skills: [],
      githubUrl: '',
      demoUrl: '',
      status: 'in-progress',
      photos: [],
      isInferred: false,
      createdAt: new Date().toISOString(),
    };

    const newId = `proj-${Date.now()}`;
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').insert({ id: newId, ...newProject });
      } catch (err) {
        console.warn('Add project Supabase fallback:', err);
      }
    }
    const created = { id: newId, ...newProject };
    setProjects((prev) => {
      const next = [...prev, created];
      setIndex(next.length - 1);
      return next;
    });
  };

  const handleScanAndCreateProject = async (e) => {
    e?.preventDefault?.();
    const url = addRepoUrl.trim();
    if (!url) {
      handleCreateBlankProject();
      return;
    }

    if (!isGitHubRepoUrl(url)) {
      alert('Please enter a valid GitHub repository URL (e.g. https://github.com/owner/repo) or choose "Blank".');
      return;
    }

    setShowAddPrompt(false);
    setAddRepoUrl('');

    const initialProject = {
      title: 'Scanning Repository...',
      tag: 'Scanning...',
      description: '',
      skills: [],
      githubUrl: url,
      demoUrl: '',
      status: 'in-progress',
      photos: [],
      isInferred: false,
      createdAt: new Date().toISOString(),
    };

    const createdId = `proj-${Date.now()}`;
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').insert({ id: createdId, ...initialProject });
      } catch (err) {
        console.warn('Add project initial doc fallback:', err);
      }
    }

    const created = { id: createdId, ...initialProject };
    setProjects((prev) => {
      const next = [...prev, created];
      setIndex(next.length - 1);
      return next;
    });

    setUploading((prev) => ({ ...prev, [createdId]: 'Connecting to GitHub...' }));

    try {
      const metadata = await fetchGitHubRepoMetadata(url, (status) => {
        setUploading((prev) => ({ ...prev, [createdId]: status }));
      });

      const updatedPayload = {
        title: metadata.title || 'Untitled Project',
        tag: metadata.tag || 'Software Project',
        description: metadata.description || '',
        skills: metadata.skills || [],
        githubUrl: metadata.githubUrl || url,
        demoUrl: metadata.demoUrl || '',
        status: metadata.status || (metadata.demoUrl ? 'deployed' : 'in-progress'),
        isInferred: Boolean(metadata.isInferred),
      };

      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('projects').update(updatedPayload).eq('id', createdId);
        } catch (dbErr) {
          console.warn('Update doc fallback (local only):', dbErr);
        }
      }

      setProjects((prev) => prev.map((p) => (p.id === createdId ? { ...p, ...updatedPayload } : p)));
    } catch (scanErr) {
      console.error('Scan GitHub metadata failed:', scanErr);
      alert('GitHub Scan Notice: ' + (scanErr.message || 'Could not auto-fetch repo details.') + '\nYou can still fill details manually.');
      const fallbackPayload = {
        title: 'New Project',
        tag: 'Web Project',
        githubUrl: url,
        status: 'in-progress',
      };
      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('projects').update(fallbackPayload).eq('id', createdId);
        } catch (_) {}
      }
      setProjects((prev) => prev.map((p) => (p.id === createdId ? { ...p, ...fallbackPayload } : p)));
    } finally {
      setUploading((prev) => ({ ...prev, [createdId]: false }));
    }
  };

  const handleCycleStatus = async (projectId, currentStatus, e) => {
    e?.stopPropagation?.();
    const statusOrder = ['deployed', 'in-progress', 'confidential'];
    const currentIndex = statusOrder.indexOf(currentStatus);
    const nextStatus = statusOrder[(currentIndex + 1) % statusOrder.length];

    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status: nextStatus } : p)));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').update({ status: nextStatus }).eq('id', projectId);
      } catch (err) {
        console.warn('Status update Supabase fallback:', err);
      }
    }
  };

  const handleUpdateField = async (projectId, field, value) => {
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, [field]: value } : p)));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').update({ [field]: value }).eq('id', projectId);
      } catch (err) {
        console.warn('Field update Supabase fallback:', err);
      }
    }
  };

  const handleAddSkill = (projectId) => {
    const trimmed = newSkillText.trim();
    if (!trimmed) return;
    const targetProject = projects.find((p) => p.id === projectId);
    if (!targetProject) return;
    const current = targetProject.skills || [];
    if (!current.includes(trimmed)) {
      handleUpdateField(projectId, 'skills', [...current, trimmed]);
    }
    setNewSkillText('');
    setAddingSkillId(null);
  };

  const handleRemoveSkill = (projectId, skillToRemove) => {
    const targetProject = projects.find((p) => p.id === projectId);
    if (!targetProject) return;
    const updated = (targetProject.skills || []).filter((s) => s !== skillToRemove);
    handleUpdateField(projectId, 'skills', updated);
  };

  const handleSaveUrl = async (projectId, field) => {
    const rawVal = urlDraft.trim();
    setEditingUrl(null);
    setUrlDraft('');

    if (field === 'githubUrl' && isGitHubRepoUrl(rawVal)) {
      handleUpdateField(projectId, 'githubUrl', rawVal);

      setUploading((prev) => ({ ...prev, [projectId]: 'Connecting to GitHub...' }));
      try {
        const metadata = await fetchGitHubRepoMetadata(rawVal, (status) => {
          setUploading((prev) => ({ ...prev, [projectId]: status }));
        });

        const overwritePayload = {
          title: metadata.title || 'Untitled Project',
          tag: metadata.tag || 'Software Project',
          description: metadata.description || '',
          skills: metadata.skills || [],
          githubUrl: metadata.githubUrl || rawVal,
          demoUrl: metadata.demoUrl || '',
          status: metadata.status || (metadata.demoUrl ? 'deployed' : 'in-progress'),
          isInferred: Boolean(metadata.isInferred),
        };

        if (isSupabaseConfigured && supabase) {
          await supabase.from('projects').update(overwritePayload).eq('id', projectId);
        }

        setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, ...overwritePayload } : p)));
      } catch (err) {
        console.error('Error re-scanning GitHub repo:', err);
        alert('GitHub Scan Notice: ' + (err.message || 'Could not auto-fetch repo details.'));
      } finally {
        setUploading((prev) => ({ ...prev, [projectId]: false }));
      }
    } else {
      handleUpdateField(projectId, field, rawVal);
    }
  };

  const handleConfirmInferred = async (projectId, e) => {
    e?.stopPropagation?.();
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, isInferred: false } : p)));
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').update({ isInferred: false }).eq('id', projectId);
      } catch (err) {
        console.warn('Confirm inferred Supabase fallback:', err);
      }
    }
  };

  const handleDeleteProject = async (id, e) => {
    e?.stopPropagation?.();
    if (!window.confirm('Delete this project?')) return;

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('projects').delete().eq('id', id);
      } catch (err) {
        console.warn('Delete project Supabase fallback:', err);
      }
    }

    setProjects((prev) => {
      const filtered = prev.filter((p) => p.id !== id);
      setIndex((prevIndex) => Math.max(0, Math.min(filtered.length - 1, prevIndex)));
      return filtered;
    });
  };

  const handleUploadPhotos = async (projectId, fileList) => {
    if (!fileList || fileList.length === 0) return;
    if (!isSupabaseConfigured || !supabase) {
      alert('Photo upload unavailable: Supabase storage is not configured.');
      return;
    }

    const files = Array.from(fileList);
    setUploading((prev) => ({ ...prev, [projectId]: `Uploading ${files.length} photo${files.length > 1 ? 's' : ''}...` }));

    try {
      const currentProj = projects.find((p) => p.id === projectId);
      const uploadedUrls = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploading((prev) => ({ ...prev, [projectId]: `Uploading photo ${i + 1}/${files.length} to Supabase...` }));
        const { publicUrl } = await uploadToSupabaseStorage(`projects/${projectId}`, file);
        uploadedUrls.push(publicUrl);
      }

      const currentPhotos = currentProj && Array.isArray(currentProj.photos) ? [...currentProj.photos] : [];
      const updatedPhotos = [...currentPhotos, ...uploadedUrls];

      await supabase.from('projects').update({ photos: updatedPhotos }).eq('id', projectId);

      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, photos: updatedPhotos } : p)));
    } catch (err) {
      console.error('Error uploading photo(s):', err);
      alert('Photo upload notice: ' + (err.message || 'Check storage configuration.'));
    } finally {
      setUploading((prev) => ({ ...prev, [projectId]: false }));
    }
  };

  const handleRemovePhoto = async (projectId, photoUrl, e) => {
    e?.stopPropagation?.();
    if (!photoUrl) return;
    if (!window.confirm('Delete this photo from project gallery?')) return;
    try {
      const currentProj = projects.find((p) => p.id === projectId);
      const updatedPhotos = (currentProj?.photos || []).filter((u) => u !== photoUrl);

      if (isSupabaseConfigured && supabase) {
        try {
          await supabase.from('projects').update({ photos: updatedPhotos }).eq('id', projectId);
        } catch (err) {
          console.warn('Supabase remove photo fallback:', err);
        }
      }

      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, photos: updatedPhotos } : p)));
    } catch (err) {
      console.error('Error removing photo:', err);
    }
  };

  const handleReorderPhotos = async (projectId, newPhotosArray) => {
    try {
      setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, photos: newPhotosArray } : p)));
      if (isSupabaseConfigured && supabase) {
        await supabase.from('projects').update({ photos: newPhotosArray }).eq('id', projectId);
      }
    } catch (err) {
      console.error('Error reordering photos:', err);
    }
  };

  const handlePushDefaults = async () => {
    if (!window.confirm('Push default showcase projects to Supabase database?')) return;
    if (!isSupabaseConfigured || !supabase) {
      alert('Supabase is not configured.');
      return;
    }
    try {
      const rows = FALLBACK_PROJECTS.map((fp, idx) => ({
        ...fp,
        sort_order: idx + 1,
      }));
      const { error } = await supabase.from('projects').upsert(rows);
      if (error) throw error;
      alert('Projects successfully saved to Supabase!');
    } catch (err) {
      console.error('Push defaults error:', err);
      alert('Error pushing defaults to database.');
    }
  };

  return {
    projects,
    loading,
    index,
    setIndex,
    uploading,
    addingSkillId,
    setAddingSkillId,
    newSkillText,
    setNewSkillText,
    editingUrl,
    setEditingUrl,
    urlDraft,
    setUrlDraft,
    showAddPrompt,
    setShowAddPrompt,
    addRepoUrl,
    setAddRepoUrl,
    handleCreateBlankProject,
    handleScanAndCreateProject,
    handleCycleStatus,
    handleUpdateField,
    handleAddSkill,
    handleRemoveSkill,
    handleSaveUrl,
    handleConfirmInferred,
    handleDeleteProject,
    handleUploadPhotos,
    handleRemovePhoto,
    handleReorderPhotos,
    handlePushDefaults,
  };
}
