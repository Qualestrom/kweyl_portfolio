import React from 'react';
import { motion } from 'framer-motion';
import { FolderGit2, Images } from 'lucide-react';
import ImageWithPlaceholder from '../ImageWithPlaceholder';
import { COLLAPSED_WIDTH_PX, FULL_WIDTH_PX, MARGIN_PX } from './projectsData';

export default function ProjectThumbnailsBar({
  thumbnailsRef,
  displayedProjects,
  index,
  setIndex,
  getProjectImage,
  isTouchDevice,
  isAdmin,
  projects,
  handlePushDefaults,
}) {
  return (
    <>
      {/* ─── Bottom Thumbnail Strip (Theme-Adaptive) ─── */}
      <div
        ref={thumbnailsRef}
        className="overflow-x-auto mt-3 py-1 px-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        <style>{`
          .overflow-x-auto::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        <div className="flex items-center gap-1.5 h-16 sm:h-20" style={{ width: 'fit-content' }}>
          {displayedProjects.map((project, i) => {
            const thumbUrl = getProjectImage(project, i);
            const isCurrent = i === index;

            return (
              <motion.button
                key={project.id || i}
                onClick={() => setIndex(i)}
                aria-label={`Select project ${project.title || i + 1}`}
                initial={false}
                animate={isCurrent ? 'active' : 'inactive'}
                variants={{
                  active: {
                    width: FULL_WIDTH_PX,
                    marginLeft: MARGIN_PX,
                    marginRight: MARGIN_PX,
                  },
                  inactive: {
                    width: COLLAPSED_WIDTH_PX,
                    marginLeft: 0,
                    marginRight: 0,
                  },
                }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className={`relative shrink-0 h-full overflow-hidden rounded-xl border transition-colors cursor-pointer ${
                  isCurrent
                    ? 'border-2 border-sky-600 dark:border-sky-400 opacity-100 ring-2 ring-sky-400/40 dark:ring-sky-400/50'
                    : 'border-2 border-slate-300 dark:border-white/10 opacity-70 hover:opacity-100 hover:border-sky-400 dark:hover:border-white/30'
                }`}
                title={project.title || 'Project Thumbnail'}
              >
                {thumbUrl ? (
                  <ImageWithPlaceholder
                    src={thumbUrl}
                    alt={project.title || 'Project Thumbnail'}
                    className="w-full h-full object-cover pointer-events-none select-none"
                    containerClassName="w-full h-full"
                    draggable={false}
                  />
                ) : (
                  <div className="w-full h-full bg-slate-900 border border-slate-800 flex flex-col items-center justify-center p-1 text-center relative overflow-hidden">
                    <div
                      className="absolute inset-0 opacity-30 pointer-events-none"
                      style={{
                        backgroundImage:
                          'linear-gradient(to right, rgba(56, 189, 248, 0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.12) 1px, transparent 1px)',
                        backgroundSize: '12px 12px',
                      }}
                    />
                    <FolderGit2 size={14} className="text-sky-400/80 mb-0.5 relative z-10 shrink-0" />
                    <span className="text-[9px] font-mono text-slate-300 font-semibold truncate px-1 max-w-full relative z-10">
                      {project.title || 'Project'}
                    </span>
                  </div>
                )}
                {project.photos && project.photos.length > 1 && (
                  <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded-md bg-slate-950/85 text-[9px] font-mono text-cyan-300 border border-cyan-500/30 z-10 flex items-center gap-0.5">
                    <Images size={8} />
                    <span>{project.photos.length}</span>
                  </div>
                )}
                {isCurrent && (
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-1.5 z-10">
                    <span className="text-[10px] font-semibold text-white font-['Outfit'] truncate">
                      {project.title || 'Untitled'}
                    </span>
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* ─── Navigation Legend Bar (Theme-Adaptive) ─── */}
      <div className="flex items-center justify-center gap-x-3 gap-y-1 sm:gap-4 mt-2.5 text-[11px] font-mono text-slate-700 dark:text-slate-400/90 text-center flex-wrap px-2 font-medium">
        {isTouchDevice ? (
          <>
            <span className="inline-flex items-center gap-1">
              <span>Swipe to explore projects</span>
            </span>
            <span className="text-slate-400 dark:text-slate-600 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1">
              <span>Tap thumbnail to view details</span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/[0.08] border border-slate-300 dark:border-white/10 text-[10px] text-slate-900 dark:text-slate-300 font-bold">◄</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/[0.08] border border-slate-300 dark:border-white/10 text-[10px] text-slate-900 dark:text-slate-300 font-bold">►</kbd>
              <span>Drag or arrows to explore projects</span>
            </span>
            <span className="text-slate-400 dark:text-slate-600 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1">
              <span>Click thumbnail to view details</span>
            </span>
          </>
        )}
      </div>

      {/* Admin Seed Helper if only fallback projects */}
      {isAdmin && projects.length > 0 && projects[0].id === '1' && (
        <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 px-2">
          <span className="text-amber-700 dark:text-amber-400/80 font-bold">Using fallback templates</span>
          <button
            type="button"
            onClick={handlePushDefaults}
            className="text-sky-700 dark:text-cyan-300 hover:underline cursor-pointer font-bold"
          >
            Push to Supabase DB
          </button>
        </div>
      )}
    </>
  );
}
