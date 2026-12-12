import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Check,
  Copy,
  ExternalLink,
  FileText,
} from 'lucide-react';
import { DynamicSocialIcon } from '../components/HomeHero';
import ResumeViewerOverlay from '../components/ResumeViewerOverlay';
import CryoSpotlightCard from '../components/common/CryoSpotlightCard';
import MagneticButton from '../components/MagneticButton';
import { ensureAbsoluteUrl, resolveAssetUrl } from '../utils/imageUtils';
import { normalizeSocialLinks } from '../utils/defaultConfig';
import { subscribeToActiveResume } from '../utils/resumeDb';
import './ContactSection.css';

const PRIMARY_EMAIL = 'chrislamera0408@gmail.com';

export default function ContactSection({ config }) {
  const socials = normalizeSocialLinks(config?.heroSocials);
  const copyTimerRef = useRef(null);

  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeResumeData, setActiveResumeData] = useState(null);
  const [isResumeViewerOpen, setIsResumeViewerOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeToActiveResume((data) => {
      if (data) setActiveResumeData(data);
    });
    return () => {
      unsub?.();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const cvUrl = resolveAssetUrl(config?.heroCvUrl || '/assets/recovered/resumes/Lamera_Resume.pdf');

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
    <section className="section-viewport contact-viewport" id="contact-section">
      <div className="section-content contact-section-content max-w-6xl mx-auto px-4 sm:px-8 w-full py-10 lg:py-16">
        <CryoSpotlightCard className="contact-closing-card stellar-reveal rounded-3xl border border-slate-200/90 dark:border-white/[0.10] bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl p-6 sm:p-10 lg:p-12 shadow-[0_14px_40px_-8px_rgba(15,23,42,0.08)] dark:shadow-[0_16px_48px_rgba(0,0,0,0.48)]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* ─── Left Column: Availability, Headline & Value Prop ─── */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="flex flex-wrap items-center gap-2.5 mb-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/25">
                  <span className="w-1.5 h-1.5 rotate-45 bg-sky-600 dark:bg-cyan-400" aria-hidden="true" />
                  <span>04 / Contact</span>
                </div>

                <div className="contact-status-beacon">
                  <span className="contact-status-dot" aria-hidden="true" />
                  <span>{config?.aboutStatus || 'Open to Work'}</span>
                </div>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-['Outfit'] leading-tight mb-3">
                Have a role or project in mind?{' '}
                <span className="text-sky-600 dark:text-sky-400">Let&apos;s talk.</span>
              </h2>

              <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
                Based in the Philippines (UTC+8) — building responsive web and mobile applications
                with React, React Native, Flutter, and Supabase.
              </p>
            </div>

            {/* ─── Right Column: Direct Email, Resume & Profile Links ─── */}
            <div className="lg:col-span-5 flex flex-col gap-3.5 w-full">
              {/* Direct Email Bar with One-Click Copy */}
              <div className="contact-email-box">
                <div className="contact-email-address-wrap">
                  <Mail size={16} className="contact-email-icon" aria-hidden="true" />
                  <a href={`mailto:${PRIMARY_EMAIL}`} className="contact-email-address" title="Send email">
                    {PRIMARY_EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className={`contact-action-btn ${copiedEmail ? 'contact-action-btn--success' : ''}`}
                  title="Copy email address"
                  aria-label="Copy email address"
                >
                  {copiedEmail ? (
                    <>
                      <Check size={14} aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Primary Resume Viewer / Download Trigger */}
              <MagneticButton
                type="button"
                strength={0.14}
                onClick={() => setIsResumeViewerOpen(true)}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 dark:bg-sky-400 dark:hover:bg-sky-300 text-white dark:text-slate-950 font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                title="View or download official resume PDF"
              >
                <FileText size={16} aria-hidden="true" />
                <span>View / Download Resume</span>
              </MagneticButton>

              {/* Verified GitHub & LinkedIn Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {socials.map((social) => {
                  const cleanLabel = (social.label || 'Profile').replace(/\s*Profile$/i, '');
                  return (
                    <a
                      key={social.id || social.url}
                      href={ensureAbsoluteUrl(social.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-channel-pill"
                      title={social.label || social.url}
                    >
                      <DynamicSocialIcon url={social.url} size={15} strokeWidth={1.75} />
                      <span>{cleanLabel}</span>
                      <ExternalLink size={12} className="contact-channel-pill-arrow" aria-hidden="true" />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>
        </CryoSpotlightCard>
      </div>

      <ResumeViewerOverlay
        isOpen={isResumeViewerOpen}
        onClose={() => setIsResumeViewerOpen(false)}
        resumeData={activeResumeData}
        defaultCvUrl={cvUrl}
      />
    </section>
  );
}
