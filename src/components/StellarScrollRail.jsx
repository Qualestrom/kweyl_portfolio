import React, { useEffect, useRef } from 'react';
import './StellarScrollRail.css';

const RAIL_NODES = [
  { id: 0, label: 'Home' },
  { id: 1, label: 'About' },
  { id: 2, label: 'Projects' },
  { id: 3, label: 'Certs' },
  { id: 4, label: 'Contact' },
];

export default function StellarScrollRail({ activeSection = 0, onNavigate }) {
  const trackRef = useRef(null);
  const fillRef = useRef(null);
  const thumbRef = useRef(null);
  const beamRef = useRef(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    let rafId = null;
    const supportsCssScrollTimeline =
      typeof CSS !== 'undefined' && CSS.supports && CSS.supports('animation-timeline', 'scroll()');

    const updateRail = () => {
      rafId = null;
      const docEl = document.documentElement;
      const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));

      if (fillRef.current) {
        fillRef.current.style.transform = `scaleY(${ratio})`;
      }
      if (thumbRef.current) {
        thumbRef.current.style.top = `${ratio * 100}%`;
      }
      if (!supportsCssScrollTimeline && beamRef.current) {
        beamRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(updateRail);
    };

    updateRail();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, []);

  const scrubToClientY = (clientY) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientY - rect.top) / Math.max(1, rect.height)));
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    window.scrollTo({ top: ratio * maxScroll, behavior: 'auto' });
  };

  const handleTrackPointerDown = (e) => {
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    scrubToClientY(e.clientY);
  };

  const handleTrackPointerMove = (e) => {
    if (!draggingRef.current) return;
    scrubToClientY(e.clientY);
  };

  const handleTrackPointerUp = (e) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <>
      {/* Top Hairline Scroll Progress Beam (Desktop & Mobile) */}
      <div className="stellar-top-progress-wrap" aria-hidden="true">
        <div ref={beamRef} className="stellar-top-progress-beam" />
      </div>

      {/* Right-Edge Custom Cryo Constellation Scroll Rail (Desktop >= 1024px) */}
      <nav className="stellar-scroll-rail" aria-label="Page scroll indicator">
        <div
          ref={trackRef}
          className="stellar-scroll-rail-track"
          onPointerDown={handleTrackPointerDown}
          onPointerMove={handleTrackPointerMove}
          onPointerUp={handleTrackPointerUp}
          onPointerCancel={handleTrackPointerUp}
        >
          <div className="stellar-scroll-rail-line" aria-hidden="true" />
          <div ref={fillRef} className="stellar-scroll-rail-fill" aria-hidden="true" />
          <span ref={thumbRef} className="stellar-scroll-rail-thumb" aria-hidden="true" />

          {RAIL_NODES.map((node, idx) => {
            const topPct = (idx / (RAIL_NODES.length - 1)) * 100;
            const isActive = activeSection === node.id;
            return (
              <button
                key={node.id}
                type="button"
                className={`stellar-scroll-node${isActive ? ' is-active' : ''}`}
                style={{ top: `${topPct}%` }}
                aria-label={`Jump to ${node.label}`}
                aria-current={isActive ? 'step' : undefined}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate?.(node.id);
                }}
              >
                <span className="stellar-scroll-node-dot" aria-hidden="true" />
                <span className="stellar-scroll-node-tooltip">{node.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
}
