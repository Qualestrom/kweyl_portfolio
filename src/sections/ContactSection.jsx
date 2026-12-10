import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Send, 
  Check, 
  Copy, 
  ExternalLink, 
  FileText
} from 'lucide-react';
import { DynamicSocialIcon } from '../components/HomeHero';
import ResumeViewerOverlay from '../components/ResumeViewerOverlay';
import { ensureAbsoluteUrl, resolveAssetUrl } from '../utils/imageUtils';
import { subscribeToActiveResume } from '../utils/resumeDb';
import './ContactSection.css';

export default function ContactSection({ config }) {
  const socials = Array.isArray(config?.heroSocials) && config.heroSocials.length > 0 
    ? config.heroSocials 
    : [
        { id: '1', url: 'https://github.com/Qualestrom', label: 'GitHub' },
        { id: '2', url: 'https://linkedin.com', label: 'LinkedIn' }
      ];

  const primaryEmail = 'chrislamera0408@gmail.com';

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [activeResumeData, setActiveResumeData] = useState(null);
  const [isResumeViewerOpen, setIsResumeViewerOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeToActiveResume((data) => {
      if (data) setActiveResumeData(data);
    });
    return () => unsub?.();
  }, []);

  const cvUrl = resolveAssetUrl(config?.heroCvUrl || '/assets/recovered/resumes/Lamera_Resume.pdf');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(primaryEmail);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch (_) {
      // Fallback
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSending(true);

    const subjectLine = formData.subject.trim()
      ? formData.subject.trim()
      : `Portfolio Inquiry from ${formData.name || 'Visitor'}`;
    const subject = encodeURIComponent(subjectLine);
    const body = encodeURIComponent(
      `${formData.message}\n\n---\nFrom: ${formData.name || 'Anonymous'}${formData.email ? ` (${formData.email})` : ''}`
    );

    window.location.href = `mailto:${primaryEmail}?subject=${subject}&body=${body}`;
    setTimeout(() => setIsSending(false), 1200);
  };

  return (
    <section className="section-viewport contact-viewport overflow-y-auto lg:overflow-hidden" id="contact-section">
      <div className="section-content contact-section-content w-full flex flex-col justify-start lg:justify-center items-center px-4 sm:px-8 lg:pl-[210px] xl:pl-[250px] lg:pr-8 xl:pr-14 max-w-[1480px] lg:my-auto">
        
        <div className="contact-grid">
          
          {/* ─── Left Column: Essential Presence & Direct Channels ─── */}
          <motion.div
            className="contact-presence-column"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="contact-presence-header-group">
              <div className="contact-status-beacon">
                <span className="contact-status-dot" />
                <span className="contact-status-text">
                  {config?.aboutStatus || 'Open to Full-Time Roles & Select Projects'}
                </span>
              </div>

              <h2 className="contact-headline">
                Have a project or role in mind?{' '}
                <span className="contact-headline-accent">Let&apos;s talk.</span>
              </h2>

              <p className="contact-bio-lead">
                Full-Stack Web &amp; Mobile Engineer based in the Philippines (UTC+8), building responsive systems with React, React Native, Flutter, and Supabase.
              </p>
            </div>

            {/* Direct Email Bar */}
            <div className="contact-direct-actions">
              <div className="contact-email-box">
                <div className="contact-email-address-wrap">
                  <Mail size={16} className="contact-email-icon" />
                  <a href={`mailto:${primaryEmail}`} className="contact-email-address" title="Send email">
                    {primaryEmail}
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
                      <Check size={14} />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={14} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Clean Social & Resume Row */}
              <div className="contact-channels-list">
                {socials.map((social) => {
                  const cleanLabel = (social.label || 'Link').replace(/\s*Profile$/i, '');
                  return (
                    <a
                      key={social.id || social.url}
                      href={ensureAbsoluteUrl(social.url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-channel-pill"
                      title={social.label}
                    >
                      <DynamicSocialIcon url={social.url} size={15} strokeWidth={1.75} />
                      <span>{cleanLabel}</span>
                      <ExternalLink size={11} className="contact-channel-pill-arrow" />
                    </a>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setIsResumeViewerOpen(true)}
                  className="contact-channel-pill contact-channel-pill--cv cursor-pointer"
                  title="View Resume PDF"
                >
                  <FileText size={14} className="text-sky-400" />
                  <span>Resume / CV</span>
                  <ExternalLink size={11} className="contact-channel-pill-arrow" />
                </button>
              </div>
            </div>

          </motion.div>

          {/* ─── Right Column: Clean Message Card ─── */}
          <motion.div
            className="contact-bento-card contact-terminal-card"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          >
            <h3 className="contact-card-heading">Send a Message</h3>

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="contact-form-row">
                <div className="contact-input-group">
                  <label htmlFor="contact-sender-name" className="contact-input-label">
                    Name
                  </label>
                  <input
                    id="contact-sender-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    className="contact-input"
                    placeholder="Your name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-input-group">
                  <label htmlFor="contact-sender-email" className="contact-input-label">
                    Email
                  </label>
                  <input
                    id="contact-sender-email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    className="contact-input"
                    placeholder="you@example.com"
                    required
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="contact-input-group">
                <label htmlFor="contact-sender-subject" className="contact-input-label">
                  Subject <span className="contact-label-optional">(Optional)</span>
                </label>
                <input
                  id="contact-sender-subject"
                  type="text"
                  name="subject"
                  className="contact-input"
                  placeholder="Project inquiry, role opportunity, or hello"
                  value={formData.subject}
                  onChange={handleChange}
                />
              </div>

              <div className="contact-input-group">
                <label htmlFor="contact-sender-message" className="contact-input-label">
                  Message
                </label>
                <textarea
                  id="contact-sender-message"
                  name="message"
                  className="contact-textarea"
                  placeholder="Tell me a bit about your project, timeline, or team..."
                  required
                  rows={4}
                  value={formData.message}
                  onChange={handleChange}
                />
              </div>

              <button
                type="submit"
                className="contact-btn-submit"
                disabled={isSending}
              >
                <Send size={15} />
                <span>{isSending ? 'Opening Mail Client...' : 'Send Message'}</span>
              </button>
            </form>
          </motion.div>

        </div>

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

