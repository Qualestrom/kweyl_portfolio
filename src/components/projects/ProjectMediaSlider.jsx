import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import {
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  FolderGit2,
  Images,
  Check,
  GripHorizontal,
} from 'lucide-react';
import { resolveAssetUrl } from '../../utils/imageUtils';
import ImageWithPlaceholder from '../ImageWithPlaceholder';

// Multi-Image Gallery & Slideshow Component with Smooth Crossfade Transitions
export default function ProjectMediaSlider({
  photos = [],
  fallbackImage = null,
  title = '',
  tag = '',
  skills = [],
  isCurrentSlide = false,
  isAdmin = false,
  projectId = '',
  uploadingStatus = false,
  onUploadPhotos,
  onRemovePhoto,
  onReorderPhotos,
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  // If photos array changes or gets smaller, clamp index safely
  useEffect(() => {
    if (photos.length > 0 && photoIndex >= photos.length) {
      setPhotoIndex(photos.length - 1);
    }
  }, [photos.length, photoIndex]);

  // Preload all gallery photos for the active slide so crossfade transitions are instant
  useEffect(() => {
    if (!isCurrentSlide || !photos || photos.length <= 1) return;
    photos.forEach((rawUrl) => {
      const url = resolveAssetUrl(rawUrl);
      if (url && typeof window !== 'undefined') {
        const img = new window.Image();
        img.src = url;
      }
    });
  }, [isCurrentSlide, photos]);

  // Automatic slideshow transition when there are multiple photos (every 4.5s, pauses on hover)
  useEffect(() => {
    if (!isCurrentSlide || photos.length <= 1 || isHovered || isReordering) return;

    const interval = setInterval(() => {
      setPhotoIndex((prev) => (prev + 1) % photos.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isCurrentSlide, photos.length, isHovered, isReordering]);

  const handleDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(photos);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    if (onReorderPhotos) {
      onReorderPhotos(projectId, items);
    }
    setPhotoIndex(result.destination.index);
  };

  const hasPhotos = photos && photos.length > 0;
  const rawImageUrl = hasPhotos ? photos[photoIndex] : fallbackImage;
  const currentImageUrl = resolveAssetUrl(rawImageUrl);
  const totalPhotos = photos.length;

  const handleNextPhoto = (e) => {
    e?.stopPropagation?.();
    if (totalPhotos > 1) {
      setPhotoIndex((prev) => (prev + 1) % totalPhotos);
    }
  };

  const handlePrevPhoto = (e) => {
    e?.stopPropagation?.();
    if (totalPhotos > 1) {
      setPhotoIndex((prev) => (prev - 1 + totalPhotos) % totalPhotos);
    }
  };

  return (
    <div
      className="absolute inset-0 w-full h-full overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Image with Smooth Crossfade (mode="sync" to overlap incoming/outgoing images) */}
      <AnimatePresence mode="sync">
        {currentImageUrl ? (
          <motion.div
            key={`${projectId}-img-${photoIndex}-${currentImageUrl}`}
            initial={{ opacity: 0, scale: 1.02 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8, ease: 'easeInOut' } }}
            transition={{ duration: 0.8, ease: 'easeInOut' }}
            className="absolute inset-0 w-full h-full"
            style={{ zIndex: 1 }}
          >
            <ImageWithPlaceholder
              src={currentImageUrl}
              alt={title || 'Project Preview'}
              className="w-full h-full object-cover select-none pointer-events-none transition-transform duration-700 ease-out group-hover:scale-105"
              containerClassName="w-full h-full"
              showSpinner={true}
              draggable={false}
            />
          </motion.div>
        ) : (
          <motion.div
            key="empty-placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex flex-col items-end justify-start p-6 sm:p-8 pt-8 sm:pt-10 select-none overflow-hidden"
            style={{ zIndex: 1 }}
          >
            {/* Subtle Architectural Blueprint Grid */}
            <div
              className="absolute inset-0 opacity-35 pointer-events-none"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(56, 189, 248, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(56, 189, 248, 0.08) 1px, transparent 1px)',
                backgroundSize: '36px 36px',
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_28%,rgba(56,189,248,0.14),transparent_65%)] pointer-events-none" />

            {/* Intentional Upper-Right Architectural Preview Card */}
            <div className="relative z-10 flex flex-col items-end gap-2.5 max-w-xs sm:max-w-sm text-right rounded-2xl bg-slate-900/75 border border-sky-400/20 px-4 py-3.5 backdrop-blur-md">
              <div className="flex items-center gap-2 text-sky-300">
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-300/90 font-semibold">
                  {tag || 'System Architecture'}
                </span>
                <div className="w-7 h-7 rounded-lg bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-300">
                  <FolderGit2 size={15} />
                </div>
              </div>
              <div className="text-xs sm:text-sm font-semibold text-white/90 font-['Outfit'] tracking-tight">
                {title || 'Architecture Overview'}
              </div>
              {skills && skills.length > 0 && (
                <div className="flex flex-wrap justify-end gap-1 pt-0.5">
                  {skills.slice(0, 4).map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-sky-500/10 text-sky-200/90 border border-sky-400/20"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
              {isAdmin && (
                <span className="text-[10px] font-mono text-sky-400/80 pt-1">
                  Use &ldquo;Add Photo&rdquo; to attach gallery media
                </span>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Multiple Photos Controls (Mini Navigation Arrows on Hover & Dots Counter) */}
      {totalPhotos > 1 && (
        <>
          {/* Left / Right mini navigation buttons */}
          <div className="absolute inset-y-0 left-3 right-3 flex items-center justify-between pointer-events-none z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              type="button"
              onClick={handlePrevPhoto}
              aria-label="Previous photo"
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer backdrop-blur-md"
              title="Previous Photo"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNextPhoto}
              aria-label="Next photo"
              className="pointer-events-auto w-8 h-8 rounded-full bg-slate-950/80 hover:bg-slate-900 text-white border border-white/20 flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer backdrop-blur-md"
              title="Next Photo"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Photo Dots & Counter Badge */}
          <div className="absolute top-3.5 right-3.5 z-30 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/85 border border-white/15 backdrop-blur-md shadow-md pointer-events-auto select-none">
            <Images size={12} className="text-sky-400" />
            <div className="flex items-center gap-1">
              {photos.map((_, pIdx) => (
                <button
                  key={pIdx}
                  type="button"
                  aria-label={`View photo ${pIdx + 1} of ${totalPhotos}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setPhotoIndex(pIdx);
                  }}
                  className={`h-1.5 rounded-full transition-colors duration-300 cursor-pointer ${
                    pIdx === photoIndex ? 'w-4 bg-sky-400' : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                  title={`View photo ${pIdx + 1} of ${totalPhotos}`}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-slate-300 font-bold ml-1 tabular-nums">
              {photoIndex + 1}/{totalPhotos}
            </span>
          </div>
        </>
      )}

      {/* Admin Photo Management Controls (Top Left) */}
      {isAdmin && isCurrentSlide && !isReordering && (
        <div className="absolute top-3.5 left-3.5 z-30 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
          <label
            title="Upload photo(s) for this project (select one or multiple)"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/90 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium cursor-pointer backdrop-blur-md transition-colors shadow-lg"
          >
            <Plus size={13} />
            <span>{uploadingStatus ? 'Uploading...' : totalPhotos > 0 ? 'Add Photos' : 'Add Photo'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              disabled={Boolean(uploadingStatus)}
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadPhotos(projectId, e.target.files);
                  e.target.value = '';
                }
              }}
            />
          </label>

          {hasPhotos && totalPhotos > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsReordering(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-sky-500/40 text-sky-400 hover:bg-sky-500/30 text-xs cursor-pointer backdrop-blur-md transition-colors shadow-lg"
              title="Reorder photos"
            >
              <GripHorizontal size={12} />
              <span className="text-[11px] font-mono">Reorder</span>
            </button>
          )}

          {hasPhotos && (
            <button
              type="button"
              onClick={(e) => onRemovePhoto(projectId, photos[photoIndex], e)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-950/90 border border-red-500/40 text-red-400 hover:bg-red-500/30 text-xs cursor-pointer backdrop-blur-md transition-colors shadow-lg"
              title={`Delete current photo (${photoIndex + 1} of ${totalPhotos})`}
            >
              <Trash2 size={12} />
              <span className="text-[11px] font-mono">
                {totalPhotos > 1 ? `Delete (${photoIndex + 1}/${totalPhotos})` : 'Delete'}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Reorder Overlay */}
      {isAdmin && isCurrentSlide && isReordering && (
        <div
          className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-fadeIn"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mb-6 text-white font-bold font-['Outfit'] flex items-center gap-2 text-lg">
            <GripHorizontal className="text-cyan-400" /> Reorder Gallery Photos
          </div>
          <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="photos" direction="horizontal">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="flex gap-4 overflow-x-auto p-4 bg-slate-900/50 rounded-xl max-w-full items-center min-h-[140px]"
                >
                  {photos.map((url, index) => (
                    <Draggable key={url} draggableId={url} index={index}>
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          className={`relative flex-shrink-0 w-28 h-28 rounded-lg overflow-hidden border-2 transition-all cursor-grab active:cursor-grabbing ${
                            snapshot.isDragging
                              ? 'border-cyan-400 scale-105 shadow-xl shadow-cyan-500/20 z-50'
                              : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img src={url} alt={`Thumbnail ${index}`} className="w-full h-full object-cover pointer-events-none" />
                          <div className="absolute top-1 left-1 bg-black/60 backdrop-blur-md text-white text-[10px] px-1.5 rounded font-mono border border-white/20">
                            {index + 1}
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
          <button
            onClick={() => setIsReordering(false)}
            className="mt-8 px-8 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(34,211,238,0.4)] hover:scale-105 active:scale-95 flex items-center gap-2"
          >
            <Check size={16} /> Done Reordering
          </button>
        </div>
      )}
    </div>
  );
}
