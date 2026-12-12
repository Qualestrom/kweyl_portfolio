import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Images } from 'lucide-react';
import { resolveAssetUrl } from '../../utils/imageUtils';

export default function ProjectLightbox({
  isOpen,
  photos = [],
  fallbackImage = null,
  activeIndex = 0,
  title = 'Project Preview',
  onChangeIndex,
  onClose,
}) {
  const effectivePhotos =
    photos && photos.length > 0
      ? photos.map((p) => resolveAssetUrl(p)).filter(Boolean)
      : fallbackImage
      ? [resolveAssetUrl(fallbackImage)]
      : [];

  const total = effectivePhotos.length;
  const safeIndex = total > 0 ? Math.max(0, Math.min(total - 1, activeIndex)) : 0;
  const currentUrl = effectivePhotos[safeIndex] || '';

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      } else if (e.key === 'ArrowRight' && total > 1) {
        e.preventDefault();
        onChangeIndex?.((safeIndex + 1) % total);
      } else if (e.key === 'ArrowLeft' && total > 1) {
        e.preventDefault();
        onChangeIndex?.((safeIndex - 1 + total) % total);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, total, safeIndex, onChangeIndex, onClose]);

  if (!isOpen || !currentUrl || typeof document === 'undefined') return null;

  return createPortal(
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshot viewer`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
      className="fixed inset-0 z-[999995] bg-slate-950/[0.92] backdrop-blur-xl flex flex-col items-center justify-between gap-3 p-4 sm:p-6 overflow-hidden"
    >
      {/* Top Bar */}
      <div className="w-full max-w-6xl shrink-0 flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-2.5 min-w-0"
          onClick={(e) => e.stopPropagation()}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/90 border border-white/15 text-xs font-mono text-sky-300 font-semibold shrink-0">
            <Images size={13} aria-hidden="true" />
            <span>
              {safeIndex + 1} / {total}
            </span>
          </span>
          <h3 className="text-sm sm:text-base font-bold text-white font-['Outfit'] truncate">
            {title}
          </h3>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose?.();
          }}
          aria-label="Close lightbox"
          title="Close (Esc)"
          className="w-10 h-10 rounded-full bg-slate-900/90 hover:bg-slate-800 border border-white/20 text-white flex items-center justify-center cursor-pointer transition-colors"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Image Stage */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex-1 min-h-0 w-full max-w-6xl flex items-center justify-center"
      >
        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex?.((safeIndex - 1 + total) % total);
            }}
            aria-label="Previous screenshot"
            title="Previous (←)"
            className="absolute left-2 sm:left-4 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-white/25 text-white flex items-center justify-center cursor-pointer shadow-xl transition-transform active:scale-95"
          >
            <ChevronLeft size={20} />
          </button>
        )}

        <img
          src={currentUrl}
          alt={`${title} screenshot ${safeIndex + 1}`}
          onClick={(e) => e.stopPropagation()}
          className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.85)] bg-slate-950 select-none"
        />

        {total > 1 && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChangeIndex?.((safeIndex + 1) % total);
            }}
            aria-label="Next screenshot"
            title="Next (→)"
            className="absolute right-2 sm:right-4 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-slate-950/85 hover:bg-slate-900 border border-white/25 text-white flex items-center justify-center cursor-pointer shadow-xl transition-transform active:scale-95"
          >
            <ChevronRight size={20} />
          </button>
        )}
      </motion.div>

      {/* Thumbnail Strip */}
      {total > 1 && (
        <div className="shrink-0 w-full max-w-4xl flex items-center justify-center">
          <div
            className="flex items-center gap-2.5 overflow-x-auto overflow-y-hidden max-w-full px-2 py-1.5"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            onClick={(e) => e.stopPropagation()}
          >
            {effectivePhotos.map((url, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChangeIndex?.(i)}
                aria-label={`Select screenshot ${i + 1}`}
                className={`w-20 h-12 sm:w-24 sm:h-14 shrink-0 rounded-lg overflow-hidden border-2 bg-slate-900 transition-all cursor-pointer ${
                  i === safeIndex
                    ? 'border-sky-400 opacity-100 ring-2 ring-sky-400/35 shadow-lg'
                    : 'border-white/20 opacity-60 hover:opacity-95 hover:border-white/40'
                }`}
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </motion.div>,
    document.body
  );
}
