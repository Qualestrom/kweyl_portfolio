import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Shield, ArrowLeft } from 'lucide-react';
import { useMainframe } from '../context/MainframeContext';
import './MainframeAccessHUD.css';

export default function MainframeAccessHUD() {
  const {
    isAccessingMainframe,
    mainframeProgress,
    isReturning,
    returnProgress,
  } = useMainframe();
  const prefersReducedMotion = useReducedMotion();

  if (typeof document === 'undefined') return null;

  const isActive = isAccessingMainframe || isReturning;
  const mode = isAccessingMainframe ? 'entering' : 'returning';
  const rawProgress = isAccessingMainframe ? mainframeProgress : returnProgress;
  const progress = Math.max(0, Math.min(1, rawProgress || 0));
  const pct = Math.round(progress * 100);

  const stageLabel =
    mode === 'entering'
      ? progress < 0.38
        ? 'Securing session channel'
        : progress < 0.78
          ? 'Preparing admin controls'
          : 'Opening admin console'
      : progress < 0.5
        ? 'Closing admin view'
        : 'Restoring public portfolio';

  const hudContent = (
    <AnimatePresence>
      {isActive && (
        <motion.div
          key="admin-transition-veil"
          className="cryo-transition-overlay"
          role="status"
          aria-live="polite"
          aria-label={mode === 'entering' ? 'Entering Admin Mode' : 'Returning to Portfolio'}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReducedMotion ? 0.14 : 0.24, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="cryo-transition-grid" aria-hidden="true" />
          <motion.div
            className="cryo-transition-horizon"
            aria-hidden="true"
            initial={{ opacity: 0, scaleX: prefersReducedMotion ? 1 : 0.25 }}
            animate={{ opacity: 1, scaleX: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.45, ease: [0.16, 1, 0.3, 1] }}
          />

          <motion.div
            className="cryo-transition-card"
            initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: prefersReducedMotion ? 0.14 : 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Hairline HUD Corner Brackets */}
            <span className="cryo-transition-corner cryo-transition-corner--tl" aria-hidden="true" />
            <span className="cryo-transition-corner cryo-transition-corner--tr" aria-hidden="true" />
            <span className="cryo-transition-corner cryo-transition-corner--bl" aria-hidden="true" />
            <span className="cryo-transition-corner cryo-transition-corner--br" aria-hidden="true" />

            {/* Orbital Emblem */}
            <div className="cryo-transition-emblem" aria-hidden="true">
              <span className="cryo-transition-orbit--outer" />
              <span className="cryo-transition-orbit--inner">
                <span className="cryo-transition-satellite" />
              </span>
              <span className="cryo-transition-core">
                {mode === 'entering' ? <Shield size={17} strokeWidth={2} /> : <ArrowLeft size={17} strokeWidth={2} />}
              </span>
            </div>

            {/* Eyebrow */}
            <div className="cryo-transition-eyebrow">
              <span className="cryo-transition-dot" aria-hidden="true" />
              <span>{mode === 'entering' ? 'ADMIN CONSOLE' : 'PUBLIC PORTFOLIO'}</span>
            </div>

            {/* Headline */}
            <h2 className="cryo-transition-title">
              {mode === 'entering' ? 'Entering Admin Mode' : 'Returning to Portfolio'}
            </h2>

            {/* Stage Caption */}
            <p className="cryo-transition-caption">{stageLabel}</p>

            {/* Compositor-only Progress Track */}
            <div className="cryo-transition-progress-wrap">
              <div className="cryo-transition-track" aria-hidden="true">
                <span
                  className="cryo-transition-fill"
                  style={{ transform: `scaleX(${progress})` }}
                />
              </div>
              <div className="cryo-transition-meta">
                <span>{mode === 'entering' ? 'KWEYL // ADMIN' : 'KWEYL // PORTFOLIO'}</span>
                <span className="cryo-transition-pct">{pct}%</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(hudContent, document.body);
}
