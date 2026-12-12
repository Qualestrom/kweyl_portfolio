import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Camera, Layers } from 'lucide-react';
import ImageWithPlaceholder from '../ImageWithPlaceholder';
import CosmicAvatarGraphic from './CosmicAvatarGraphic';
import { AvatarFrameDecor, AvatarFrameOverlay } from './AvatarFrameDecor';

function getAvatarContainerMotionProps(frameAnimation, prefersReducedMotion) {
  if (prefersReducedMotion || frameAnimation === 'static') {
    return {
      animate: { y: 0 },
      transition: { duration: 0.25 },
    };
  }

  switch (frameAnimation) {
    case 'pulse':
      return {
        animate: { y: [-4, 4, -4] },
        transition: { duration: 4.5, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'quantum':
      return {
        animate: { y: [-6, 5, -6] },
        transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'hologram':
      return {
        animate: { y: [-3, 4, -3] },
        transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'orbit':
    default:
      return {
        animate: { y: [-5, 5, -5] },
        transition: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
      };
  }
}

export default function HeroAvatarFrame({
  frameAnimation,
  isAdmin,
  profileImage,
  imageError,
  onAvatarClick,
  onOpenCropperWithExisting,
}) {
  const prefersReducedMotion = useReducedMotion();
  const containerMotionProps = getAvatarContainerMotionProps(
    frameAnimation,
    prefersReducedMotion
  );

  return (
    <motion.div
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: prefersReducedMotion ? 0.2 : 0.75, ease: [0.16, 1, 0.3, 1] }}
      className="home-hero-image-col"
    >
      {/* Ambient Cosmic Backlight */}
      <div className={`home-hero-glow-sphere frame-glow-${frameAnimation}`} />

      {/* Floating Image Container with selected frame animation */}
      <motion.div
        {...containerMotionProps}
        className={`home-hero-avatar-glass frame-anim-${frameAnimation} ${isAdmin ? 'admin-interactive-avatar' : ''}`}
        onClick={onAvatarClick}
        title={isAdmin ? 'Click to choose photo from device and crop' : undefined}
      >
        {/* Redesigned Outer Frame Animation Layers */}
        <AvatarFrameDecor frameAnimation={frameAnimation} />

        {/* Inner Masked Avatar Container */}
        <div className="home-hero-avatar-inner">
          {profileImage && !imageError ? (
            <ImageWithPlaceholder
              src={profileImage}
              alt="Christopher Lamera"
              width={360}
              height={360}
              fetchPriority="high"
              decoding="async"
              className="home-hero-avatar-img"
              containerClassName="w-full h-full"
            />
          ) : (
            <CosmicAvatarGraphic />
          )}

          {/* Inner Clipped Lens Overlay (Prism Sweep / Specular Edge) */}
          <AvatarFrameOverlay frameAnimation={frameAnimation} />

          {/* Admin Hover Overlay with Camera Icon */}
          {isAdmin && (
            <div className="home-hero-avatar-admin-overlay">
              <div className="home-hero-avatar-admin-badge">
                <Camera size={26} />
                <span>Choose Photo & Crop</span>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Admin options bar below frame */}
      {isAdmin && (
        <div className="home-hero-avatar-admin-actions">
          <button
            type="button"
            className="home-hero-avatar-admin-trigger"
            onClick={onAvatarClick}
          >
            <Camera size={14} /> Upload Device Photo
          </button>

          <button
            type="button"
            className="home-hero-avatar-admin-settings-btn"
            onClick={onOpenCropperWithExisting}
            title="Adjust Crop & Frame Animation"
          >
            <Layers size={14} /> Animation & Crop
          </button>
        </div>
      )}
    </motion.div>
  );
}
