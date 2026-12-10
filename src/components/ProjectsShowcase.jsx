import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, useMotionValue, animate } from 'framer-motion';
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  X,
  Sparkles,
} from 'lucide-react';
import { ensureAbsoluteUrl, resolveAssetUrl } from '../utils/imageUtils';
import useInputDevice from '../utils/useInputDevice';
import { ProjectsScaffold } from './common/LoadingScaffold';
import { useReportMilestone } from '../context/DataLoaderContext';
import {
  DEFAULT_PROJECT_IMAGES,
  COLLAPSED_WIDTH_PX,
  FULL_WIDTH_PX,
  GAP_PX,
  MARGIN_PX,
} from './projects/projectsData';
import ProjectMediaSlider from './projects/ProjectMediaSlider';
import ProjectDetailsOverlay from './projects/ProjectDetailsOverlay';
import ProjectThumbnailsBar from './projects/ProjectThumbnailsBar';
import useProjectsManager from './projects/useProjectsManager';

export default function ProjectsShowcase({ isAdmin = false }) {
  const { isTouch, isMobile } = useInputDevice();
  const reportMilestone = useReportMilestone();
  const isTouchDevice = isTouch || isMobile;

  const {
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
  } = useProjectsManager(reportMilestone);

  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);
  const thumbnailsRef = useRef(null);
  const x = useMotionValue(0);

  const displayedProjects = projects;

  const activeProject = useMemo(() => {
    return displayedProjects[index] || displayedProjects[0] || null;
  }, [displayedProjects, index]);

  const activeIndexNumber = useMemo(() => {
    return String(Math.min(index + 1, displayedProjects.length)).padStart(2, '0');
  }, [index, displayedProjects.length]);

  // Main Carousel Animation
  useEffect(() => {
    if (!isDragging && containerRef.current) {
      const containerWidth = containerRef.current.offsetWidth || 1;
      const targetX = -index * containerWidth;

      animate(x, targetX, {
        type: 'spring',
        stiffness: 300,
        damping: 30,
      });
    }
  }, [index, x, isDragging]);

  // Thumbnail Auto-scroll to center active item
  useEffect(() => {
    if (thumbnailsRef.current) {
      let scrollPosition = 0;
      for (let i = 0; i < index; i++) {
        scrollPosition += COLLAPSED_WIDTH_PX + GAP_PX;
      }
      scrollPosition += MARGIN_PX;

      const containerWidth = thumbnailsRef.current.offsetWidth;
      const centerOffset = containerWidth / 2 - FULL_WIDTH_PX / 2;
      scrollPosition -= centerOffset;

      thumbnailsRef.current.scrollTo({
        left: scrollPosition,
        behavior: 'smooth',
      });
    }
  }, [index]);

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
    <div className="w-full h-full flex flex-col justify-center max-w-6xl mx-auto">
      {/* ─── Top Header / Controls (Theme-Adaptive) ─── */}
      <div className="flex items-center justify-between gap-3 mb-3 px-1 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-sky-100 dark:bg-sky-500/10 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/25 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-600 dark:bg-sky-400" />
            Selected Work
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-900 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.05] border border-slate-300 dark:border-white/[0.1] px-2.5 py-0.5 rounded-full font-bold">
            {activeIndexNumber} / {String(displayedProjects.length).padStart(2, '0')}
          </span>

          {isAdmin && (
            showAddPrompt ? (
              <form
                onSubmit={handleScanAndCreateProject}
                className="inline-flex items-center gap-1.5 p-1 px-2 rounded-2xl bg-white dark:bg-slate-900 border-2 border-sky-500 dark:border-cyan-400 shadow-xl backdrop-blur-md z-40 max-w-full flex-wrap animate-fadeIn"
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
              <div className="flex items-center gap-1.5 ml-1">
                <button
                  type="button"
                  onClick={() => setShowAddPrompt(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-sky-100 dark:bg-cyan-500/20 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/40 hover:bg-sky-200 dark:hover:bg-cyan-500/30 transition-colors cursor-pointer shadow-sm"
                  title="Add new project from GitHub repository"
                >
                  <Plus size={13} /> Add Project
                </button>

                {activeProject && (
                  <button
                    type="button"
                    onClick={(e) => handleDeleteProject(activeProject.id, e)}
                    className="p-1 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-colors cursor-pointer shadow-sm"
                    title="Delete current project"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            )
          )}
        </div>

        {/* Always-accessible Project Prev/Next Controls (Non-colliding on Mobile & Desktop) */}
        <div className="flex items-center gap-1.5 ml-auto shrink-0">
          <button
            type="button"
            disabled={index === 0}
            aria-label="Previous project"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              index === 0
                ? 'opacity-30 cursor-not-allowed bg-slate-200/70 dark:bg-white/[0.04] text-slate-400 dark:text-slate-600 border border-slate-300/60 dark:border-white/[0.06]'
                : 'bg-white dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-300 dark:border-white/20 hover:bg-sky-50 dark:hover:bg-sky-500/20 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-400 shadow-sm active:scale-95 cursor-pointer'
            }`}
            title="Previous Project"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            disabled={index === displayedProjects.length - 1}
            aria-label="Next project"
            onClick={() => setIndex((i) => Math.min(displayedProjects.length - 1, i + 1))}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition-colors focus-visible:outline-2 focus-visible:outline-sky-400 ${
              index === displayedProjects.length - 1
                ? 'opacity-30 cursor-not-allowed bg-slate-200/70 dark:bg-white/[0.04] text-slate-400 dark:text-slate-600 border border-slate-300/60 dark:border-white/[0.06]'
                : 'bg-white dark:bg-slate-900/90 text-slate-900 dark:text-white border border-slate-300 dark:border-white/20 hover:bg-sky-50 dark:hover:bg-sky-500/20 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-400 shadow-sm active:scale-95 cursor-pointer'
            }`}
            title="Next Project"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* ─── Main Carousel Display ─── */}
      <div
        className="projects-carousel relative overflow-hidden touch-pan-y rounded-2xl lg:rounded-3xl border border-slate-300/80 dark:border-white/[0.1] bg-slate-950/90 shadow-[0_20px_50px_-10px_rgba(15,23,42,0.15)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.5)]"
        ref={containerRef}
        data-no-swipe="true"
      >
        <motion.div
          className="flex cursor-grab active:cursor-grabbing items-start md:items-stretch"
          drag="x"
          dragElastic={0.2}
          dragMomentum={false}
          onDragStart={() => setIsDragging(true)}
          onDragEnd={(e, info) => {
            setIsDragging(false);
            const containerWidth = containerRef.current?.offsetWidth || 1;
            const offset = info.offset.x;
            const velocity = info.velocity.x;

            let newIndex = index;
            if (Math.abs(velocity) > 500) {
              newIndex = velocity > 0 ? index - 1 : index + 1;
            } else if (Math.abs(offset) > containerWidth * 0.25) {
              newIndex = offset > 0 ? index - 1 : index + 1;
            }

            newIndex = Math.max(0, Math.min(displayedProjects.length - 1, newIndex));
            setIndex(newIndex);
          }}
          style={{ x }}
        >
          {displayedProjects.map((project, idx) => {
            const isCurrent = idx === index;

            return (
              <div
                key={project.id || idx}
                className="shrink-0 w-full flex flex-col md:block md:h-[460px] lg:h-[490px] relative overflow-hidden group select-none"
              >
                <div className="relative w-full aspect-[16/10] md:aspect-auto md:absolute md:inset-0 md:h-full overflow-hidden bg-slate-950 shrink-0">
                  <ProjectMediaSlider
                    photos={project.photos || []}
                    fallbackImage={getProjectImage(project, idx)}
                    title={project.title || 'Project Preview'}
                    tag={project.tag || project.category || ''}
                    skills={project.skills || []}
                    isCurrentSlide={isCurrent}
                    isAdmin={isAdmin}
                    projectId={project.id}
                    uploadingStatus={uploading[project.id]}
                    onUploadPhotos={handleUploadPhotos}
                    onRemovePhoto={handleRemovePhoto}
                    onReorderPhotos={handleReorderPhotos}
                  />

                  {/* Desktop contrast scrim — ensures legible copy over light project UIs */}
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/75 via-45% to-slate-950/15 pointer-events-none z-10" />
                  <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/35 to-transparent pointer-events-none z-10" />
                </div>

                {/* Scanning / Uploading Status Overlay */}
                {Boolean(uploading[project.id]) && (
                  <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center gap-2.5 text-sky-300 text-xs font-mono z-40 backdrop-blur-md">
                    <Sparkles size={24} className="animate-spin text-sky-400" />
                    <span className="font-bold text-sm text-sky-200">
                      {typeof uploading[project.id] === 'string' ? uploading[project.id] : 'Processing...'}
                    </span>
                    <span className="text-[11px] text-slate-400">Updating project details &amp; media</span>
                  </div>
                )}

                <ProjectDetailsOverlay
                  project={project}
                  isAdmin={isAdmin}
                  isCurrent={isCurrent}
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
                />
              </div>
            );
          })}
        </motion.div>
      </div>

      <ProjectThumbnailsBar
        thumbnailsRef={thumbnailsRef}
        displayedProjects={displayedProjects}
        index={index}
        setIndex={setIndex}
        getProjectImage={getProjectImage}
        isTouchDevice={isTouchDevice}
        isAdmin={isAdmin}
        projects={projects}
        handlePushDefaults={handlePushDefaults}
      />
    </div>
  );
}
