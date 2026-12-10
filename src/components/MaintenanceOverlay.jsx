import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useMainframe } from '../context/MainframeContext';
import './MaintenanceOverlay.css';

export default function MaintenanceOverlay() {
  const { triggerMainframeAccess } = useMainframe();
  const konamiIndexRef = useRef(0);

  // Secret Konami Code Handler (↑ ↑ ↓ ↓ ← → ← → B A Enter)
  useEffect(() => {
    const konamiCode = [
      'arrowup',
      'arrowup',
      'arrowdown',
      'arrowdown',
      'arrowleft',
      'arrowright',
      'arrowleft',
      'arrowright',
      'b',
      'a',
      'enter',
    ];

    const handleKeyDown = (e) => {
      const pressedKey = (e.key || '').toLowerCase();
      const expectedKey = konamiCode[konamiIndexRef.current];

      if (pressedKey === expectedKey) {
        konamiIndexRef.current++;
        if (konamiIndexRef.current === konamiCode.length) {
          triggerMainframeAccess();
          konamiIndexRef.current = 0;
          return;
        }
      } else {
        konamiIndexRef.current = 0;
        if (pressedKey === konamiCode[0]) {
          konamiIndexRef.current = 1;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerMainframeAccess]);

  return (
    <main className="maintenance-viewport">
      <div className="maintenance-ambient-grid" aria-hidden="true" />

      <motion.section
        className="maintenance-panel"
        aria-labelledby="maintenance-title"
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Hairline Corner Brackets (Stellar-Cryo HUD Accent) */}
        <span className="maintenance-corner maintenance-corner--tl" aria-hidden="true" />
        <span className="maintenance-corner maintenance-corner--tr" aria-hidden="true" />
        <span className="maintenance-corner maintenance-corner--bl" aria-hidden="true" />
        <span className="maintenance-corner maintenance-corner--br" aria-hidden="true" />

        {/* Orbital Calibration Emblem */}
        <div className="maintenance-emblem" aria-hidden="true">
          <span className="maintenance-emblem-orbit--outer" />
          <span className="maintenance-emblem-orbit--inner">
            <span className="maintenance-emblem-satellite" />
          </span>
          <span className="maintenance-emblem-core" />
        </div>

        {/* Status Eyebrow */}
        <div className="maintenance-eyebrow">
          <span className="maintenance-eyebrow-dot" aria-hidden="true" />
          <span>Maintenance Mode &middot; Updates in Progress</span>
        </div>

        {/* Headline */}
        <h1 id="maintenance-title" className="maintenance-headline">
          Undergoing <span className="maintenance-highlight">Maintenance</span>
        </h1>

        {/* Concise Message */}
        <p className="maintenance-desc">
          This portfolio is currently undergoing scheduled maintenance and visual refinements.
          It will be back online shortly.
        </p>

        {/* Sleek Live Activity Strip */}
        <div className="maintenance-activity">
          <div className="maintenance-scan-track" aria-hidden="true">
            <span className="maintenance-scan-bar" />
          </div>
          <div className="maintenance-telemetry-row">
            <span className="maintenance-telemetry-item">Structure</span>
            <span className="maintenance-telemetry-sep" aria-hidden="true">&bull;</span>
            <span className="maintenance-telemetry-item maintenance-telemetry-item--active">
              <span className="maintenance-telemetry-pulse" aria-hidden="true" />
              Interface
            </span>
            <span className="maintenance-telemetry-sep" aria-hidden="true">&bull;</span>
            <span className="maintenance-telemetry-item">Deployment</span>
          </div>
        </div>

        {/* Minimal Footer */}
        <footer className="maintenance-footer">
          <span>KWEYL-PORTFOLIO.ME</span>
          <span>CHRISTOPHER LAMERA</span>
        </footer>
      </motion.section>
    </main>
  );
}
