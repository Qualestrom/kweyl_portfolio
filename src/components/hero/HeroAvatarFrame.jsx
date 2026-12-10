import React from 'react';
import { motion } from 'framer-motion';
import { Camera, Layers } from 'lucide-react';
import ImageWithPlaceholder from '../ImageWithPlaceholder';
import CosmicAvatarGraphic from './CosmicAvatarGraphic';

function getAvatarContainerMotionProps(frameAnimation) {
  switch (frameAnimation) {
    case 'pulse':
      return {
        animate: { y: [-6, 6, -6], scale: [1, 1.025, 1] },
        transition: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'quantum':
      return {
        animate: { y: [-10, 8, -10] },
        transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'hologram':
      return {
        animate: { y: [-4, 6, -4] },
        transition: { duration: 3.5, repeat: Infinity, ease: 'easeInOut' },
      };
    case 'static':
      return {
        animate: { y: 0 },
        transition: { duration: 0.3 },
      };
    case 'orbit':
    default:
      return {
        animate: { y: [-8, 7, -8] },
        transition: { duration: 5, repeat: Infinity, ease: 'easeInOut' },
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
  const containerMotionProps = getAvatarContainerMotionProps(frameAnimation);
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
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
        {/* Animation Rings */}
        {frameAnimation === 'orbit' && (
          <>
            <div className="home-hero-orbit-ring" />
            <div className="cryo-vision-crystal crystal-top" />
            <div className="cryo-vision-crystal crystal-right" />
            <div className="cryo-vision-crystal crystal-bottom" />
            <div className="cryo-vision-crystal crystal-left" />
          </>
        )}
        {frameAnimation === 'quantum' && (
          <>
            <div className="home-hero-quantum-ring-1" />
            <div className="home-hero-quantum-ring-2" />
          </>
        )}
        {frameAnimation === 'pulse' && <div className="home-hero-pulse-halo" />}
        {frameAnimation === 'hologram' && <div className="home-hero-hologram-sheen" />}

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
