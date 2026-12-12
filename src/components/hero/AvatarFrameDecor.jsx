import React from 'react';
import './AvatarFrameDecor.css';

/**
 * Outer orbital / rim layers rendered around the circular avatar frame
 * (both on HeroAvatarFrame and live preview in ImageCropperModal).
 */
export function AvatarFrameDecor({ frameAnimation = 'orbit', compact = false }) {
  const anim = frameAnimation || 'orbit';
  const rootClass = `afd-root afd--${anim}${compact ? ' afd--compact' : ''}`;

  return (
    <div className={rootClass} aria-hidden="true">
      {anim === 'orbit' && (
        <>
          <div className="afd-orbit-outer" />
          <div className="afd-orbit-inner">
            <span className="afd-orbit-bead afd-orbit-bead--lead" />
            <span className="afd-orbit-bead afd-orbit-bead--tail" />
          </div>
        </>
      )}

      {anim === 'pulse' && (
        <>
          <div className="afd-pulse-corona" />
          <div className="afd-pulse-wave" />
          <div className="afd-pulse-conic" />
        </>
      )}

      {anim === 'quantum' && (
        <>
          <div className="afd-gyro-perimeter" />
          <div className="afd-gyro-stage afd-gyro-stage--a">
            <div className="afd-gyro-ring afd-gyro-ring--a">
              <span className="afd-gyro-node" />
            </div>
          </div>
          <div className="afd-gyro-stage afd-gyro-stage--b">
            <div className="afd-gyro-ring afd-gyro-ring--b">
              <span className="afd-gyro-node afd-gyro-node--alt" />
            </div>
          </div>
        </>
      )}

      {anim === 'hologram' && (
        <>
          <div className="afd-prism-rim" />
          <div className="afd-prism-arc" />
        </>
      )}

      {anim === 'static' && (
        <>
          <div className="afd-static-outer" />
          <div className="afd-static-glint" />
        </>
      )}
    </div>
  );
}

/**
 * Inner circular lens overlay rendered inside the overflow-hidden avatar portrait mask.
 */
export function AvatarFrameOverlay({ frameAnimation = 'orbit' }) {
  if (frameAnimation === 'hologram') {
    return (
      <div className="afd-lens-overlay afd-lens-hologram" aria-hidden="true">
        <span className="afd-hologram-sweep" />
        <span className="afd-hologram-glint" />
      </div>
    );
  }

  if (frameAnimation === 'static') {
    return (
      <div className="afd-lens-overlay afd-lens-static" aria-hidden="true">
        <span className="afd-static-inner-sheen" />
      </div>
    );
  }

  return null;
}

export default AvatarFrameDecor;
