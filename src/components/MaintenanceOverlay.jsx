import React, { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Mail,
  Copy,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { useMainframe } from '../context/MainframeContext';
import { DynamicSocialIcon } from './HomeHero';
import ResumeViewerOverlay from './ResumeViewerOverlay';
import { subscribeToActiveResume } from '../utils/resumeDb';
import { ensureAbsoluteUrl, resolveAssetUrl } from '../utils/imageUtils';
import { normalizeSocialLinks, DEFAULT_CONFIG } from '../utils/defaultConfig';
import './MaintenanceOverlay.css';

const PRIMARY_EMAIL = 'chrislamera0408@gmail.com';

export default function MaintenanceOverlay({ config = {} }) {
  const { triggerMainframeAccess } = useMainframe();
  const konamiIndexRef = useRef(0);
  const copyTimerRef = useRef(null);

  const [activeResumeData, setActiveResumeData] = useState(null);
  const [isResumeViewerOpen, setIsResumeViewerOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const socials = normalizeSocialLinks(config.heroSocials);
  const profileImage = resolveAssetUrl(config.heroProfileImage || DEFAULT_CONFIG.heroProfileImage);
  const cvUrl = resolveAssetUrl(config.heroCvUrl || DEFAULT_CONFIG.heroCvUrl);

  // Sync active uploaded resume so recruiters can still inspect or download it during maintenance
  useEffect(() => {
    const unsub = subscribeToActiveResume((data) => {
      if (data) setActiveResumeData(data);
    });
    return () => {
      unsub?.();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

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

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PRIMARY_EMAIL);
      setCopiedEmail(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopiedEmail(false), 2400);
    } catch (_) {
      // Clipboard API unavailable
    }
  };

  return (
    <>
      <main className="maintenance-viewport">
        <div className="maintenance-ambient-glow" aria-hidden="true" />
        <div className="maintenance-ambient-grid" aria-hidden="true" />

        <motion.section
          className="maintenance-panel"
          aria-labelledby="maintenance-title"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Status Pills */}
          <div className="maintenance-status-row">
            <span className="maintenance-status-pill maintenance-status-pill--amber">
              <span className="maintenance-beacon-dot" aria-hidden="true" />
              <span>Upgrading Portfolio</span>
            </span>
            <span className="maintenance-status-pill maintenance-status-pill--emerald">
              <span className="maintenance-ready-dot" aria-hidden="true" />
              <span>Open to Work</span>
            </span>
          </div>

          {/* Identity Header */}
          <div className="maintenance-identity">
            <img
              src={profileImage}
              alt="Christopher Lamera"
              width={56}
              height={56}
              className="maintenance-avatar"
            />
            <div className="maintenance-identity-copy">
              <div className="maintenance-name">Christopher Lamera</div>
              <div className="maintenance-role">
                Full-Stack &amp; Mobile Developer &middot; React, TypeScript, React Native, Supabase
              </div>
            </div>
          </div>

          {/* Headline */}
          <h1 id="maintenance-title" className="maintenance-headline">
            Refreshing the <span className="maintenance-highlight">Experience</span>
          </h1>

          {/* Clear Recruiter Context */}
          <p className="maintenance-desc">
            I&apos;m currently migrating the site to a faster classic-scroll layout and refining
            project case studies. While updates are underway, you can inspect my resume or reach
            out directly below.
          </p>

          {/* Primary Actions */}
          <div className="maintenance-actions">
            <button
              type="button"
              onClick={() => setIsResumeViewerOpen(true)}
              className="maintenance-btn-primary"
            >
              <FileText size={17} aria-hidden="true" />
              <span>View / Download Resume</span>
            </button>

            <div className="maintenance-email-group">
              <a
                href={`mailto:${PRIMARY_EMAIL}`}
                className="maintenance-btn-secondary"
              >
                <Mail size={16} aria-hidden="true" />
                <span>Email Me</span>
              </a>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="maintenance-btn-copy"
                aria-label={`Copy email address ${PRIMARY_EMAIL}`}
                title={`Copy ${PRIMARY_EMAIL}`}
              >
                {copiedEmail ? (
                  <>
                    <Check size={15} className="maintenance-copy-check" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} aria-hidden="true" />
                    <span>Copy Email</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Verified Social Links */}
          <div className="maintenance-contact-section">
            <div className="maintenance-contact-label">Profiles &amp; Code</div>
            <div className="maintenance-socials-row">
              {socials.map((link) => (
                <a
                  key={link.id || link.url}
                  href={ensureAbsoluteUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="maintenance-social-btn"
                  aria-label={link.label || link.url}
                  title={link.label || link.url}
                >
                  <DynamicSocialIcon url={link.url} size={16} />
                  <span>{link.label || 'Profile'}</span>
                  <ArrowUpRight size={13} className="maintenance-social-arrow" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {/* Footer */}
          <footer className="maintenance-footer">
            <span>Santa Rosa, Laguna, PH &middot; Remote-Ready</span>
            <span>Christopher Lamera</span>
          </footer>
        </motion.section>
      </main>

      <ResumeViewerOverlay
        isOpen={isResumeViewerOpen}
        onClose={() => setIsResumeViewerOpen(false)}
        resumeData={activeResumeData}
        defaultCvUrl={cvUrl}
      />
    </>
  );
}
