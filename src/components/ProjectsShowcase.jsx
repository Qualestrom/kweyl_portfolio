import React from 'react';
import {
  Plus,
  FolderGit2,
  X,
  Sparkles,
} from 'lucide-react';
import { resolveAssetUrl } from '../utils/imageUtils';
import { ProjectsScaffold } from './common/LoadingScaffold';
import CryoSpotlightCard from './common/CryoSpotlightCard';
import { useReportMilestone } from '../context/DataLoaderContext';
import { DEFAULT_PROJECT_IMAGES } from './projects/projectsData';
import ProjectMediaSlider from './projects/ProjectMediaSlider';
import ProjectDetailsOverlay from './projects/ProjectDetailsOverlay';
import useProjectsManager from './projects/useProjectsManager';

export default function ProjectsShowcase({ isAdmin = false }) {
  const reportMilestone = useReportMilestone();

  const {
    projects,
    loading,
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
  } = useProjectsManager(reportMilestone);

  const displayedProjects = projects;

  const getProjectImage = (p, idx) => {
    if (p.photos && p.photos.length > 0) return resolveAssetUrl(p.photos[0]);
    if (p.id && ['1', '2', '3', '4', '5'].includes(p.id)) {
      return DEFAULT_PROJECT_IMAGES[idx % DEFAULT_PROJECT_IMAGES.length];
    }
    return null;
  };

  if (loading) {
    return <ProjectsScaffold />;
  }

  return (
    <div className="w-full py-6 sm:py-10">
      {/* ─── Editorial Section Header ─── */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8 lg:mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/25 mb-3">
            <span className="w-1.5 h-1.5 rotate-45 bg-sky-600 dark:bg-cyan-400" aria-hidden="true" />
            <span>02 / Selected Work</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-['Outfit'] dark:drop-shadow-[0_2px_12px_rgba(5,8,17,0.9)]">
              Featured Projects
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-800 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.06] border border-slate-300 dark:border-white/[0.12] px-2.5 py-0.5 rounded-full font-bold">
              {String(displayedProjects.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="flex items-center gap-2 flex-wrap">
            {displayedProjects.length > 0 && displayedProjects[0].id === '1' && (
              <button
                type="button"
                onClick={handlePushDefaults}
                className="px-3 py-1.5 rounded-xl text-xs font-mono bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-colors cursor-pointer font-semibold"
              >
                Push to Supabase DB
              </button>
            )}

            {showAddPrompt ? (
              <form
                onSubmit={handleScanAndCreateProject}
                className="inline-flex items-center gap-1.5 p-1 px-2 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-500 dark:border-cyan-400 shadow-xl backdrop-blur-md z-40 max-w-full flex-wrap"
              >
                <FolderGit2 size={14} className="text-sky-600 dark:text-cyan-400 shrink-0" />
                <input
                  type="url"
                  value={addRepoUrl}
                  onChange={(e) => setAddRepoUrl(e.target.value)}
                  placeholder="https://github.com/owner/repo"
                  className="px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-300 dark:border-white/15 text-slate-900 dark:text-white text-xs font-mono outline-none w-52 sm:w-72"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setShowAddPrompt(false);
                      setAddRepoUrl('');
                    }
                  }}
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold bg-sky-500 dark:bg-cyan-500 text-white dark:text-slate-950 hover:bg-sky-600 dark:hover:bg-cyan-400 transition-colors cursor-pointer shadow-sm"
                  title="Scan repository and auto-fill project details"
                >
                  <Sparkles size={12} />
                  <span>Scan</span>
                </button>
                <button
                  type="button"
                  onClick={handleCreateBlankProject}
                  className="px-2.5 py-1 rounded-xl text-xs font-mono text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  title="Create blank project without GitHub scan"
                >
                  Blank
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddPrompt(false);
                    setAddRepoUrl('');
                  }}
                  className="p-1 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                  title="Cancel"
                >
                  <X size={14} />
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setShowAddPrompt(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-100 dark:bg-cyan-500/20 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/40 hover:bg-sky-200 dark:hover:bg-cyan-500/30 transition-colors cursor-pointer shadow-sm"
                title="Add new project from GitHub repository"
              >
                <Plus size={13} /> Add Project
              </button>
            )}
          </div>
        )}
      </div>

      {/* ─── Alternating Vertical Case-Study Stack ─── */}
      <div className="flex flex-col gap-7 lg:gap-10">
        {displayedProjects.map((project, idx) => {
          const isMirrored = idx % 2 === 1;

          return (
            <CryoSpotlightCard
              as="article"
              key={project.id || idx}
              className="stellar-reveal rounded-2xl lg:rounded-3xl border border-slate-200/90 dark:border-white/[0.10] bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl shadow-[0_12px_36px_-6px_rgba(15,23,42,0.08)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.42)] overflow-hidden group transition-colors duration-250 hover:border-sky-300/80 dark:hover:border-cyan-400/30"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                {/* Media Gallery Column — 100% Unobstructed */}
                <div
                  className={`lg:col-span-7 ${
                    isMirrored ? 'lg:order-2' : 'lg:order-1'
                  } relative w-full aspect-[16/10] lg:aspect-auto lg:min-h-[340px] bg-slate-950 overflow-hidden`}
                >
                  <ProjectMediaSlider
                    photos={project.photos || []}
                    fallbackImage={getProjectImage(project, idx)}
                    title={project.title || 'Project Preview'}
                    tag={project.tag || project.category || ''}
                    skills={project.skills || []}
                    isCurrentSlide={true}
                    isAdmin={isAdmin}
                    projectId={project.id}
                    uploadingStatus={uploading[project.id]}
                    onUploadPhotos={handleUploadPhotos}
                    onRemovePhoto={handleRemovePhoto}
                    onReorderPhotos={handleReorderPhotos}
                  />

                  {Boolean(uploading[project.id]) && (
                    <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center gap-2.5 text-sky-300 text-xs font-mono z-40 backdrop-blur-md">
                      <Sparkles size={24} className="animate-spin text-sky-400" />
                      <span className="font-bold text-sm text-sky-200">
                        {typeof uploading[project.id] === 'string' ? uploading[project.id] : 'Processing...'}
                      </span>
                      <span className="text-[11px] text-slate-400">Updating project details &amp; media</span>
                    </div>
                  )}
                </div>

                {/* Editorial Details Column */}
                <div
                  className={`lg:col-span-5 ${
                    isMirrored ? 'lg:order-1 lg:border-r' : 'lg:order-2 lg:border-l'
                  } border-t lg:border-t-0 border-slate-200/80 dark:border-white/[0.08]`}
                >
                  <ProjectDetailsOverlay
                    project={project}
                    projectIndex={idx}
                    isAdmin={isAdmin}
                    isCurrent={true}
                    addingSkillId={addingSkillId}
                    setAddingSkillId={setAddingSkillId}
                    newSkillText={newSkillText}
                    setNewSkillText={setNewSkillText}
                    editingUrl={editingUrl}
                    setEditingUrl={setEditingUrl}
                    urlDraft={urlDraft}
                    setUrlDraft={setUrlDraft}
                    handleConfirmInferred={handleConfirmInferred}
                    handleUpdateField={handleUpdateField}
                    handleCycleStatus={handleCycleStatus}
                    handleAddSkill={handleAddSkill}
                    handleRemoveSkill={handleRemoveSkill}
                    handleSaveUrl={handleSaveUrl}
                    onDeleteProject={handleDeleteProject}
                  />
                </div>
              </div>
            </CryoSpotlightCard>
          );
        })}
      </div>
    </div>
  );
}
