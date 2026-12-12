import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  X,
  Check,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Upload,
  Trash2,
  Move,
  Layers,
  Orbit,
  Atom,
  Gem,
  Shield,
} from 'lucide-react';
import { AvatarFrameDecor, AvatarFrameOverlay } from './hero/AvatarFrameDecor';
import CosmicAvatarGraphic from './hero/CosmicAvatarGraphic';
import './ImageCropperModal.css';

export const FRAME_ANIMATIONS = [
  {
    id: 'orbit',
    name: 'Celestial Eclipse',
    desc: 'Graduated astronomical ring with twin orbital satellites',
    icon: Orbit,
  },
  {
    id: 'pulse',
    name: 'Aurora Corona',
    desc: 'Iridescent conic halo rim with rhythmic atmospheric pulse',
    icon: Sparkles,
  },
  {
    id: 'quantum',
    name: 'Gyroscope Arcs',
    desc: '3D-tilted counter-orbiting gyroscopic cryo rings',
    icon: Atom,
  },
  {
    id: 'hologram',
    name: 'Prism Refraction',
    desc: 'Prismatic glass bevel with sweeping optical caustic sheen',
    icon: Gem,
  },
  {
    id: 'static',
    name: 'Obsidian Bevel',
    desc: 'Minimal machined frosted-glass rim with static specular edge',
    icon: Shield,
  },
];

export default function ImageCropperModal({
  imageSource,
  currentAnimation = 'orbit',
  hasExistingImage = false,
  onSave,
  onRevertToDefault,
  onChangeImage,
  onClose,
}) {
  const prefersReducedMotion = useReducedMotion();

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [selectedAnimation, setSelectedAnimation] = useState(currentAnimation || 'orbit');
  const [imageLoaded, setImageLoaded] = useState(false);

  const dialogRef = useRef(null);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const containerRef = useRef(null);
  const dragOriginRef = useRef({ clientX: 0, clientY: 0, offsetX: 0, offsetY: 0 });
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Native <dialog> modal lifecycle + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    if (!dialog.open && typeof dialog.showModal === 'function') {
      dialog.showModal();
    }

    const handleNativeClose = () => {
      onCloseRef.current?.();
    };
    dialog.addEventListener('close', handleNativeClose);

    // Fallback light dismiss when `closedBy` is unsupported (e.g., Safari)
    let cleanupFallback;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const handlePointerDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const handlePointerUp = (e) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', handlePointerDown);
        dialog.removeEventListener('pointerup', handlePointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleNativeClose);
      cleanupFallback?.();
      if (dialog.open && typeof dialog.close === 'function') {
        dialog.close();
      }
    };
  }, []);

  // Load image object when imageSource changes
  useEffect(() => {
    if (!imageSource) {
      imgRef.current = null;
      setImageLoaded(false);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      imgRef.current = img;
      setImageLoaded(true);
      setOffset({ x: 0, y: 0 });
      setZoom(1);
    };
    img.src = imageSource;
  }, [imageSource]);

  // Redraw preview canvas whenever zoom or offset changes
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    const size = canvas.width; // 400x400 internal canvas

    ctx.clearRect(0, 0, size, size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = '#0B132B';
    ctx.fillRect(0, 0, size, size);

    const scale = Math.max(size / img.width, size / img.height) * zoom;
    const drawWidth = img.width * scale;
    const drawHeight = img.height * scale;
    const drawX = (size - drawWidth) / 2 + offset.x;
    const drawY = (size - drawHeight) / 2 + offset.y;

    ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
  }, [zoom, offset]);

  useEffect(() => {
    if (imageLoaded) {
      drawCanvas();
    }
  }, [imageLoaded, drawCanvas]);

  const getPointerScale = () => {
    const el = containerRef.current;
    if (!el || !el.clientWidth) return 1;
    return 400 / el.clientWidth;
  };

  const handleMouseDown = (e) => {
    if (!imageSource) return;
    e.preventDefault();
    setIsDragging(true);
    dragOriginRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const scale = getPointerScale();
    setOffset({
      x: dragOriginRef.current.offsetX + (e.clientX - dragOriginRef.current.clientX) * scale,
      y: dragOriginRef.current.offsetY + (e.clientY - dragOriginRef.current.clientY) * scale,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e) => {
    if (!imageSource || e.touches.length !== 1) return;
    setIsDragging(true);
    dragOriginRef.current = {
      clientX: e.touches[0].clientX,
      clientY: e.touches[0].clientY,
      offsetX: offset.x,
      offsetY: offset.y,
    };
  };

  const handleTouchMove = (e) => {
    if (!isDragging || e.touches.length !== 1) return;
    const scale = getPointerScale();
    setOffset({
      x: dragOriginRef.current.offsetX + (e.touches[0].clientX - dragOriginRef.current.clientX) * scale,
      y: dragOriginRef.current.offsetY + (e.touches[0].clientY - dragOriginRef.current.clientY) * scale,
    });
  };

  const handleTouchEnd = () => {
    setIsDragging(false);
  };

  // Attach non-passive wheel listener for smooth zoom without scrolling backdrop
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !imageSource) return undefined;

    const handleWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY * -0.0015;
      setZoom((prev) => Math.min(Math.max(prev + delta, 0.8), 3.5));
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
    };
  }, [imageSource]);

  const handleResetCrop = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  };

  // Export 600x600 high-res circular WebP/JPEG and persist selection
  const handleConfirm = () => {
    const img = imgRef.current;
    if (img) {
      const exportCanvas = document.createElement('canvas');
      exportCanvas.width = 600;
      exportCanvas.height = 600;
      const exportCtx = exportCanvas.getContext('2d');

      exportCtx.beginPath();
      exportCtx.arc(300, 300, 300, 0, Math.PI * 2);
      exportCtx.closePath();
      exportCtx.clip();

      exportCtx.fillStyle = '#0B132B';
      exportCtx.fillRect(0, 0, 600, 600);

      const ratio = 600 / 400;
      const scale = Math.max(600 / img.width, 600 / img.height) * zoom;
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;

      const drawX = (600 - drawWidth) / 2 + offset.x * ratio;
      const drawY = (600 - drawHeight) / 2 + offset.y * ratio;

      exportCtx.drawImage(img, drawX, drawY, drawWidth, drawHeight);

      let dataUrl = '';
      try {
        dataUrl = exportCanvas.toDataURL('image/webp', 0.85);
        if (!dataUrl || !dataUrl.startsWith('data:image/webp')) {
          dataUrl = exportCanvas.toDataURL('image/jpeg', 0.85);
        }
      } catch (_) {
        dataUrl = exportCanvas.toDataURL('image/jpeg', 0.85);
      }

      onSave(dataUrl, selectedAnimation);
    } else {
      onSave(imageSource, selectedAnimation);
    }
  };

  const activeAnimMeta =
    FRAME_ANIMATIONS.find((anim) => anim.id === selectedAnimation) || FRAME_ANIMATIONS[0];

  const modalNode = (
    <dialog
      ref={dialogRef}
      className="cropper-dialog"
      aria-labelledby="cropper-modal-title"
      {...({ closedby: 'any' })}
    >
      <motion.div
        className="cropper-modal-panel"
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 10 }}
        transition={{ duration: prefersReducedMotion ? 0.14 : 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Hairline Stellar-Cryo HUD Corner Brackets */}
        <span className="cropper-corner cropper-corner--tl" aria-hidden="true" />
        <span className="cropper-corner cropper-corner--tr" aria-hidden="true" />
        <span className="cropper-corner cropper-corner--bl" aria-hidden="true" />
        <span className="cropper-corner cropper-corner--br" aria-hidden="true" />

        {/* Header */}
        <header className="cropper-modal-header">
          <div className="cropper-modal-heading-group">
            <span className="cropper-eyebrow">
              <span className="cropper-eyebrow-dot" aria-hidden="true" />
              AVATAR STUDIO
            </span>
            <h1 id="cropper-modal-title" className="cropper-modal-title">
              Customize Avatar &amp; Frame
            </h1>
          </div>

          <button
            type="button"
            className="cropper-modal-close"
            onClick={onClose}
            aria-label="Close avatar customizer"
            autoFocus
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Body */}
        <div className="cropper-modal-body">
          <div className="cropper-grid">
            {/* Left Column: Live Frame Preview & Crop Stage */}
            <div className="cropper-crop-column">
              <div className="cropper-preview-stage">
                <div className="cropper-preview-shell">
                  <AvatarFrameDecor frameAnimation={selectedAnimation} compact />

                  <div
                    ref={containerRef}
                    className={`cropper-viewport-container${isDragging ? ' is-dragging' : ''}${
                      !imageSource ? ' is-empty' : ''
                    }`}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                  >
                    {imageSource ? (
                      <canvas
                        ref={canvasRef}
                        width={400}
                        height={400}
                        className="cropper-canvas"
                      />
                    ) : (
                      <div className="cropper-fallback-avatar">
                        <CosmicAvatarGraphic />
                      </div>
                    )}

                    <AvatarFrameOverlay frameAnimation={selectedAnimation} />

                    {imageSource && (
                      <div className="cropper-circular-guide" aria-hidden="true">
                        <div className="cropper-crosshair-h" />
                        <div className="cropper-crosshair-v" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Compact Zoom Toolbar */}
              <div className="cropper-zoom-controls">
                <button
                  type="button"
                  className="cropper-zoom-btn"
                  onClick={() => setZoom((z) => Math.max(z - 0.15, 0.8))}
                  disabled={!imageSource}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={15} aria-hidden="true" />
                </button>
                <input
                  type="range"
                  min="0.8"
                  max="3.5"
                  step="0.02"
                  value={zoom}
                  disabled={!imageSource}
                  aria-label="Avatar zoom level"
                  onChange={(e) => setZoom(parseFloat(e.target.value))}
                  className="cropper-zoom-slider"
                />
                <button
                  type="button"
                  className="cropper-zoom-btn"
                  onClick={() => setZoom((z) => Math.min(z + 0.15, 3.5))}
                  disabled={!imageSource}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={15} aria-hidden="true" />
                </button>
                <span className="cropper-zoom-readout">{Math.round(zoom * 100)}%</span>
                <button
                  type="button"
                  className="cropper-zoom-reset"
                  onClick={handleResetCrop}
                  disabled={!imageSource}
                  aria-label="Reset zoom and position"
                  title="Reset zoom & center"
                >
                  <RotateCcw size={13} aria-hidden="true" />
                </button>
              </div>

              {/* Compact Side-by-Side Photo Actions */}
              <div className="cropper-photo-actions">
                <button
                  type="button"
                  className="cropper-btn-choose-new"
                  onClick={onChangeImage}
                >
                  <Upload size={14} aria-hidden="true" />
                  <span>{imageSource ? 'Replace Photo' : 'Upload Photo'}</span>
                </button>

                {hasExistingImage && (
                  <button
                    type="button"
                    className="cropper-btn-revert"
                    onClick={onRevertToDefault}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Reset Default</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Frame Animation Selector */}
            <div className="cropper-settings-column">
              <div className="cropper-section-header">
                <div className="cropper-section-heading">
                  <Layers size={15} aria-hidden="true" />
                  <span>Frame Animation</span>
                </div>
                <span className="cropper-active-pill">{activeAnimMeta.name}</span>
              </div>

              <div
                className="cropper-animations-list"
                role="radiogroup"
                aria-label="Select frame animation"
              >
                {FRAME_ANIMATIONS.map((anim) => {
                  const isSelected = selectedAnimation === anim.id;
                  const Icon = anim.icon;
                  return (
                    <button
                      key={anim.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`cropper-anim-card${isSelected ? ' active' : ''}`}
                      onClick={() => setSelectedAnimation(anim.id)}
                    >
                      {isSelected && !prefersReducedMotion && (
                        <motion.span
                          layoutId="cropper-active-frame"
                          className="cropper-anim-active-bg"
                          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                          aria-hidden="true"
                        />
                      )}

                      <div className="cropper-anim-card-icon">
                        <Icon size={17} className="cropper-anim-icon-svg" aria-hidden="true" />
                      </div>

                      <div className="cropper-anim-card-text">
                        <div className="cropper-anim-name">{anim.name}</div>
                        <div className="cropper-anim-desc">{anim.desc}</div>
                      </div>

                      <div className="cropper-anim-radio" aria-hidden="true">
                        {isSelected ? (
                          <span className="cropper-radio-checked">
                            <Check size={12} strokeWidth={2.5} />
                          </span>
                        ) : (
                          <span className="cropper-radio-empty" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="cropper-modal-footer">
          <div className="cropper-footer-hint">
            <Move size={13} aria-hidden="true" />
            <span>Drag to reposition &middot; Scroll to zoom</span>
          </div>

          <div className="cropper-footer-actions">
            <button type="button" className="cropper-btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="cropper-btn-save" onClick={handleConfirm}>
              <Check size={15} aria-hidden="true" />
              <span>Save Changes</span>
            </button>
          </div>
        </footer>
      </motion.div>
    </dialog>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : null;
}
