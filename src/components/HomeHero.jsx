import React, { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Sparkles,
  FileText,
  Crop,
  ChevronDown,
} from 'lucide-react';
import EditableText from './EditableText';
import ImageCropperModal, { FRAME_ANIMATIONS } from './ImageCropperModal';
import HeadlineEditorModal from './HeadlineEditorModal';
import ResumeUploadModal from './ResumeUploadModal';
import ResumeViewerOverlay from './ResumeViewerOverlay';
import { subscribeToActiveResume } from '../utils/resumeDb';
import { ensureAbsoluteUrl } from '../utils/imageUtils';
import { normalizeSocialLinks } from '../utils/defaultConfig';
import { HeroScaffold } from './common/LoadingScaffold';
import { DynamicSocialIcon } from './hero/DynamicSocialIcon';
import HeroAvatarFrame from './hero/HeroAvatarFrame';
import SocialLinksModal from './hero/SocialLinksModal';
import MagneticButton from './MagneticButton';
import './HomeHero.css';

export { DynamicSocialIcon };

export default function HomeHero({
  config = {},
  isAdmin = false,
  onUpdateConfig,
  onNavigateProjects = null,
  onNavigateAbout = null,
  isLoading = false,
}) {
  if (isLoading) {
    return (
      <section className="home-hero-viewport" id="hero-section">
        <HeroScaffold />
      </section>
    );
  }

  const [imageError, setImageError] = useState(false);

  // Modals state
  const [cropperModalOpen, setCropperModalOpen] = useState(false);
  const [tempImageSource, setTempImageSource] = useState(null);
  const [headlineModalOpen, setHeadlineModalOpen] = useState(false);
  const [linksModalOpen, setLinksModalOpen] = useState(false);
  const [isResumeUploadOpen, setIsResumeUploadOpen] = useState(false);
  const [isResumeViewerOpen, setIsResumeViewerOpen] = useState(false);
  const [activeResumeData, setActiveResumeData] = useState(null);

  // Real-time resume sync from Supabase
  useEffect(() => {
    const unsub = subscribeToActiveResume((data) => {
      if (data) setActiveResumeData(data);
    });
    return () => unsub?.();
  }, []);

  // Hidden File input ref for clicking avatar
  const avatarFileInputRef = useRef(null);

  // Links edit local state
  const [socialsList, setSocialsList] = useState([]);
  const [newLinkUrl, setNewLinkUrl] = useState('');
  const [newLinkLabel, setNewLinkLabel] = useState('');

  // CV URL local state
  const [cvUrlInput, setCvUrlInput] = useState('');

  // Config values
  const greetingText = config.heroGreeting || "Hi, I'm Christopher Lamera.";
  const headlineLine1 = config.heroHeadline1 || "PRECISION IN EVERY PIXEL.";
  const headlineLine2 = config.heroHeadline2 || "PERFORMANCE IN EVERY DEPLOYMENT.";
  const highlightedWords = Array.isArray(config.heroHighlightedWords) 
    ? config.heroHighlightedWords 
    : ['PRECISION', 'PERFORMANCE'];

  const subHeadlineText = config.heroSub || "Cross-platform developer specializing in React and Flutter. I deliver rapid, pixel-perfect web and mobile solutions while building scalable architectures that anticipate future needs.";
  const profileImage = config.heroProfileImage || null;
  const frameAnimation = config.heroFrameAnimation || 'orbit';

  // Global test hook to verify ImageCropperModal rendering
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__testOpenCropper = (anim = 'quantum') => {
        setTempImageSource(profileImage || null);
        setCropperModalOpen(true);
      };
    }
    return () => {
      if (typeof window !== 'undefined') {
        delete window.__testOpenCropper;
      }
    };
  }, [profileImage]);
  const btnPrimaryText = config.heroBtnPrimaryText || "View Projects";
  const btnSecondaryText = config.heroBtnSecondaryText || "Download CV";
  const cvUrl = config.heroCvUrl || "/assets/recovered/resumes/Lamera_Resume.pdf";
  const socials = normalizeSocialLinks(config.heroSocials);

  // ─── Word Highlighter Parser ─────────────────────────────────────────────────
  const normalizeWord = (w) => w.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, '').trim().toUpperCase();

  const renderHighlightedLine = (lineText, lineKey) => {
    const words = lineText.split(/\s+/).filter(Boolean);
    return words.map((word, idx) => {
      const cleanWord = normalizeWord(word);
      const isHighlighted = highlightedWords.includes(cleanWord);

      return (
        <span key={`${lineKey}-${idx}-${word}`}>
          {isHighlighted ? (
            <span className="home-hero-highlight">{word}</span>
          ) : (
            <span>{word}</span>
          )}{' '}
        </span>
      );
    });
  };

  // ─── Handlers for Avatar Image Frame & Cropping ──────────────────────────────
  const handleAvatarClick = () => {
    if (!isAdmin) return;
    if (avatarFileInputRef.current) {
      avatarFileInputRef.current.value = '';
      avatarFileInputRef.current.click();
    }
  };

  const handleAvatarFileSelected = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setTempImageSource(event.target.result);
      setCropperModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleOpenCropperWithExisting = () => {
    setTempImageSource(profileImage || null);
    setCropperModalOpen(true);
  };

  const handleSaveCroppedImage = (croppedDataUrl, selectedAnim) => {
    if (onUpdateConfig) {
      if (croppedDataUrl) {
        onUpdateConfig('heroProfileImage', croppedDataUrl);
      }
      onUpdateConfig('heroFrameAnimation', selectedAnim);
    }
    setImageError(false);
    setCropperModalOpen(false);
  };

  const handleRevertToDefaultAvatar = () => {
    if (onUpdateConfig) {
      onUpdateConfig('heroProfileImage', '');
    }
    setImageError(false);
    setCropperModalOpen(false);
  };

  // ─── Handlers for Headline Highlights ────────────────────────────────────────
  const handleSaveHeadlineConfig = ({ heroHeadline1, heroHeadline2, heroHighlightedWords }) => {
    if (onUpdateConfig) {
      onUpdateConfig('heroHeadline1', heroHeadline1);
      onUpdateConfig('heroHeadline2', heroHeadline2);
      onUpdateConfig('heroHighlightedWords', heroHighlightedWords);
    }
  };

  // ─── Handlers for Social Links ────────────────────────────────────────────────
  const openLinksModal = () => {
    setSocialsList([...socials]);
    setNewLinkUrl('');
    setNewLinkLabel('');
    setLinksModalOpen(true);
  };

  const handleAddLink = (e) => {
    e.preventDefault();
    if (!newLinkUrl.trim()) return;

    const detectedType = getLinkIconType(newLinkUrl);
    const defaultLabel = detectedType.charAt(0).toUpperCase() + detectedType.slice(1);

    const newEntry = {
      id: Date.now().toString(),
      url: newLinkUrl.trim(),
      label: newLinkLabel.trim() || defaultLabel,
    };

    const updated = [...socialsList, newEntry];
    setSocialsList(updated);
    setNewLinkUrl('');
    setNewLinkLabel('');

    if (onUpdateConfig) {
      onUpdateConfig('heroSocials', updated);
    }
  };

  const handleDeleteLink = (id) => {
    const updated = socialsList.filter(item => item.id !== id);
    setSocialsList(updated);
    if (onUpdateConfig) {
      onUpdateConfig('heroSocials', updated);
    }
  };

  const handleSaveLinks = () => {
    if (onUpdateConfig) {
      onUpdateConfig('heroSocials', socialsList);
    }
    setLinksModalOpen(false);
  };

  // ─── Handlers for CV Link ────────────────────────────────────────────────────
  const openCvModal = () => {
    setCvUrlInput(cvUrl);
    setCvModalOpen(true);
  };

  const handleSaveCv = (e) => {
    e.preventDefault();
    if (onUpdateConfig) {
      onUpdateConfig('heroCvUrl', cvUrlInput.trim() || '/cv.pdf');
    }
    setCvModalOpen(false);
  };

  return (
    <section className="home-hero-viewport" id="hero-section">
      {/* Hidden file input for direct device photo picking */}
      <input 
        type="file" 
        ref={avatarFileInputRef} 
        accept="image/*" 
        onChange={handleAvatarFileSelected} 
        style={{ display: 'none' }} 
      />

      <div className="home-hero-container">
        
        {/* ─── Left Side: Text Content (Single Coordinated Entrance) ── */}
        <motion.div 
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="home-hero-text"
        >
          {/* Greeting */}
          <div className="home-hero-greeting">
            <span className="home-hero-greeting-dot" aria-hidden="true"></span>
            <EditableText 
              text={greetingText} 
              isAdmin={isAdmin} 
              onSave={(v) => onUpdateConfig && onUpdateConfig('heroGreeting', v)} 
            />
          </div>
          
          {/* Headline with Word Emphasis Support */}
          <div className="home-hero-headline-wrapper">
            <h1 
              className={`home-hero-headline ${isAdmin ? 'home-hero-headline-editable' : ''}`}
              onClick={isAdmin ? () => setHeadlineModalOpen(true) : undefined}
              title={isAdmin ? "Click to edit headline text and choose emphasized highlight words" : undefined}
            >
              <div className="home-hero-headline-line">
                {renderHighlightedLine(headlineLine1, 'l1')}
              </div>
              <div className="home-hero-headline-line">
                {renderHighlightedLine(headlineLine2, 'l2')}
              </div>
            </h1>

            {isAdmin && (
              <button 
                type="button" 
                className="home-hero-headline-edit-trigger"
                onClick={() => setHeadlineModalOpen(true)}
                title="Edit headline & select highlight words"
              >
                <Sparkles size={14} /> Customize Headline & Color Emphasis
              </button>
            )}
          </div>
          
          {/* Sub-headline / Bio */}
          <div className="home-hero-subheadline">
            <EditableText 
              text={subHeadlineText} 
              isAdmin={isAdmin} 
              multiline={true}
              onSave={(v) => onUpdateConfig && onUpdateConfig('heroSub', v)} 
            />
          </div>
          
          {/* Action Buttons Row */}
          <div className="home-hero-actions">
            {onNavigateProjects ? (
              <MagneticButton onClick={onNavigateProjects} className="home-hero-btn-primary">
                <EditableText 
                  text={btnPrimaryText} 
                  isAdmin={isAdmin} 
                  onSave={(v) => onUpdateConfig && onUpdateConfig('heroBtnPrimaryText', v)} 
                />
              </MagneticButton>
            ) : (
              <MagneticButton as="a" href="#projects" className="home-hero-btn-primary">
                <EditableText 
                  text={btnPrimaryText} 
                  isAdmin={isAdmin} 
                  onSave={(v) => onUpdateConfig && onUpdateConfig('heroBtnPrimaryText', v)} 
                />
              </MagneticButton>
            )}

            <div className="home-hero-btn-secondary-wrapper">
              <MagneticButton
                type="button"
                onClick={() => setIsResumeViewerOpen(true)}
                className="home-hero-btn-secondary"
                aria-label="View official resume"
              >
                <EditableText 
                  text={btnSecondaryText} 
                  isAdmin={isAdmin} 
                  onSave={(v) => onUpdateConfig && onUpdateConfig('heroBtnSecondaryText', v)} 
                />
              </MagneticButton>

              {isAdmin && (
                <button 
                  type="button" 
                  onClick={() => setIsResumeUploadOpen(true)}
                  className="home-hero-admin-btn-inline"
                  title="Upload / Replace resume in database"
                  aria-label="Upload or replace resume"
                >
                  <FileText size={14} />
                </button>
              )}
            </div>
          </div>
          
          {/* Dynamic Social Links Row */}
          <div className="home-hero-socials-wrapper">
            <div className="home-hero-socials">
              {socials.map((link) => (
                <MagneticButton
                  as="a"
                  key={link.id || link.url}
                  href={ensureAbsoluteUrl(link.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="home-hero-social-link"
                  aria-label={link.label || link.url}
                  title={link.label || link.url}
                  strength={0.28}
                >
                  <DynamicSocialIcon url={link.url} size={20} strokeWidth={1.5} />
                </MagneticButton>
              ))}

              {isAdmin && (
                <button 
                  type="button"
                  onClick={openLinksModal}
                  className="home-hero-social-admin-add"
                  title="Manage and add links"
                >
                  <Plus size={16} />
                  <span>Manage Links</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
        
        {/* ─── Right Side: Avatar Image Frame ──────────────────── */}
        <HeroAvatarFrame
          frameAnimation={frameAnimation}
          isAdmin={isAdmin}
          profileImage={profileImage}
          imageError={imageError}
          onAvatarClick={handleAvatarClick}
          onOpenCropperWithExisting={handleOpenCropperWithExisting}
        />

      </div>

      {/* ─── Subtle Vertical Scroll Cue ───────────────────────── */}
      {onNavigateAbout && (
        <button
          type="button"
          onClick={onNavigateAbout}
          className="home-hero-scroll-cue"
          aria-label="Scroll down to About section"
        >
          <span className="home-hero-scroll-cue-label">Scroll to explore</span>
          <span className="home-hero-scroll-cue-line" aria-hidden="true">
            <span className="home-hero-scroll-cue-pulse" />
          </span>
          <ChevronDown size={14} className="home-hero-scroll-cue-arrow" aria-hidden="true" />
        </button>
      )}

      {/* ─── MODAL 1: Image Cropper & Frame Animation Modal ─────────── */}
      <AnimatePresence>
        {cropperModalOpen && (
          <ImageCropperModal
            imageSource={tempImageSource || profileImage}
            currentAnimation={frameAnimation}
            hasExistingImage={!!profileImage}
            onSave={handleSaveCroppedImage}
            onRevertToDefault={handleRevertToDefaultAvatar}
            onChangeImage={handleAvatarClick}
            onClose={() => setCropperModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ─── MODAL 2: Headline Text & Word Highlights Customizer ────── */}
      <AnimatePresence>
        {headlineModalOpen && (
          <HeadlineEditorModal
            currentLine1={headlineLine1}
            currentLine2={headlineLine2}
            currentHighlightedWords={highlightedWords}
            onSave={handleSaveHeadlineConfig}
            onClose={() => setHeadlineModalOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ─── MODAL 3: Manage Links & Auto Icon Detection ────────────── */}
      <AnimatePresence>
        {linksModalOpen && (
          <SocialLinksModal
            isOpen={linksModalOpen}
            onClose={() => setLinksModalOpen(false)}
            socialsList={socialsList}
            newLinkUrl={newLinkUrl}
            setNewLinkUrl={setNewLinkUrl}
            newLinkLabel={newLinkLabel}
            setNewLinkLabel={setNewLinkLabel}
            onAddLink={handleAddLink}
            onDeleteLink={handleDeleteLink}
            onSaveLinks={handleSaveLinks}
          />
        )}
      </AnimatePresence>

      {/* ─── RESUME DATABASE UPLOAD & REPLACEMENT MODAL (ADMIN) ─────── */}
      <ResumeUploadModal 
        isOpen={isResumeUploadOpen}
        onClose={() => setIsResumeUploadOpen(false)}
        onSaveSuccess={(newResume) => {
          setActiveResumeData(newResume);
          if (onUpdateConfig) {
            onUpdateConfig({
              heroCvUrl: newResume.fileUrl,
              heroCvName: newResume.name,
            });
          }
        }}
      />

      {/* ─── RESUME VIEWER OVERLAY (VISITOR & ADMIN) ─────────────────── */}
      <ResumeViewerOverlay 
        isOpen={isResumeViewerOpen}
        onClose={() => setIsResumeViewerOpen(false)}
        resumeData={activeResumeData}
        defaultCvUrl={cvUrl}
      />

    </section>
  );
}
