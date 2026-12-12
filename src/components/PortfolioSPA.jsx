import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase, isSupabaseConfigured } from '../supabase';
import { Wrench, ArrowUp } from 'lucide-react';
import { useMainframe } from '../context/MainframeContext';
import { useReportMilestone } from '../context/DataLoaderContext';
import SectionLabels from './SectionLabels';
import MobileNav from './MobileNav';
import StellarScrollRail from './StellarScrollRail';
import MaintenanceOverlay from './MaintenanceOverlay';
import CommandPalette from './CommandPalette';
import ResumeViewerOverlay from './ResumeViewerOverlay';
import { DEFAULT_CONFIG, normalizeSocialLinks } from '../utils/defaultConfig';
import { resolveAssetUrl } from '../utils/imageUtils';
import { subscribeToActiveResume } from '../utils/resumeDb';

// Sections
import HomeHero from './HomeHero';
import AboutSection from '../sections/AboutSection';
import ProjectsSection from '../sections/ProjectsSection';
import CertificationsSection from '../sections/CertificationsSection';
import ContactSection from '../sections/ContactSection';

const SECTION_COUNT = 5;
const SECTION_IDS = ['home', 'about', 'projects', 'certifications', 'contact'];

export { DEFAULT_CONFIG };

// ─── Portfolio SPA (continuous spatial camera navigation) ────────────────────────
export default function PortfolioSPA({
  isAdmin = false,
  onLogout,
  loaderExited = true,
  isWarping = false,
  onSectionChange,
  isMaintenanceOverride,
  onMaintenanceChange,
}) {
  const [currentSection, setCurrentSection] = useState(0);
  const [config, setConfig] = useState(() => {
    try {
      const cached = localStorage.getItem('portfolio_config');
      if (!cached) return DEFAULT_CONFIG;
      const parsed = JSON.parse(cached);
      return {
        ...DEFAULT_CONFIG,
        ...parsed,
        heroProfileImage: parsed.heroProfileImage || DEFAULT_CONFIG.heroProfileImage,
        heroSocials: normalizeSocialLinks(parsed.heroSocials),
      };
    } catch (_) {
      return DEFAULT_CONFIG;
    }
  });
  const [isConfigLoading, setIsConfigLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isQuickResumeOpen, setIsQuickResumeOpen] = useState(false);
  const [activeResumeData, setActiveResumeData] = useState(null);
  const { triggerMainframeAccess } = useMainframe();
  const reportMilestone = useReportMilestone();
  const sectionRefs = useRef([]);
  const konamiIndexRef = useRef(0);
  const navigate = useNavigate();

  // Real-time Supabase sync
  useEffect(() => {
    let isMounted = true;
    const startTime = Date.now();

    const finishLoading = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 400 - elapsed);
      setTimeout(() => {
        if (isMounted) {
          setIsConfigLoading(false);
          reportMilestone?.('config');
        }
      }, remaining);
    };

    if (isSupabaseConfigured && supabase) {
      supabase
        .from('config')
        .select('data')
        .eq('id', 'main')
        .maybeSingle()
        .then(({ data, error }) => {
          if (!error && data?.data) {
            setConfig((prev) => {
              const merged = {
                ...prev,
                ...data.data,
                heroProfileImage: data.data.heroProfileImage || prev.heroProfileImage || DEFAULT_CONFIG.heroProfileImage,
                heroSocials: normalizeSocialLinks(data.data.heroSocials ?? prev.heroSocials),
              };
              try {
                localStorage.setItem('portfolio_config', JSON.stringify(merged));
              } catch (_) {}
              return merged;
            });
          }
          finishLoading();
        })
        .catch(finishLoading);
      return () => { isMounted = false; };
    }

    finishLoading();

    return () => {
      isMounted = false;
    };
  }, []);

  // Update config in state, local cache, and Supabase
  const handleUpdateConfig = useCallback(async (updatesOrKey, value) => {
    let patch = {};
    if (typeof updatesOrKey === 'string') {
      patch = { [updatesOrKey]: value };
    } else if (typeof updatesOrKey === 'object' && updatesOrKey !== null) {
      patch = updatesOrKey;
    }

    // 1. Optimistic state & local storage update
    setConfig((prev) => {
      const merged = { ...prev, ...patch };
      try {
        localStorage.setItem('portfolio_config', JSON.stringify(merged));
      } catch (_) {}
      return merged;
    });

    if ('isMaintenanceMode' in patch) {
      try {
        sessionStorage.removeItem('kweyl_stellar_entered');
      } catch (_) {}
      onMaintenanceChange?.(Boolean(patch.isMaintenanceMode));
    }

    setSaveStatus('Saving changes...');

    // 2. Persist to Supabase if configured
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: current } = await supabase.from('config').select('data').eq('id', 'main').maybeSingle();
        const mergedData = { ...(current?.data || {}), ...patch };
        await supabase.from('config').upsert({ id: 'main', data: mergedData });
        setSaveStatus('Saved to Supabase');
        setTimeout(() => setSaveStatus(''), 2500);
        return;
      } catch (supErr) {
        console.warn('Supabase config update error:', supErr);
      }
    }

    // 3. Fallback when Supabase is not configured or request fails
    setSaveStatus('Saved locally');
    setTimeout(() => setSaveStatus(''), 3000);
  }, []);

  // Navigate smoothly to a vertical section
  const navigateTo = useCallback((index) => {
    if (index < 0 || index >= SECTION_COUNT) return;
    const targetEl = sectionRefs.current[index];
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (index === 0) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setCurrentSection(index);
    onSectionChange?.(index);
    const id = SECTION_IDS[index];
    const nextUrl = index === 0 ? window.location.pathname : `#${id}`;
    try {
      window.history.replaceState(null, '', nextUrl);
    } catch (_) {}
  }, [onSectionChange]);

  // Lock body scroll only while opening loader screen blocks view; restore free vertical scrolling afterwards
  const effectiveMaintenance =
    typeof isMaintenanceOverride === 'boolean'
      ? isMaintenanceOverride
      : Boolean(config.isMaintenanceMode);

  useEffect(() => {
    const shouldLockScroll = !loaderExited && !isAdmin && !effectiveMaintenance;
    if (shouldLockScroll) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    return undefined;
  }, [loaderExited, isAdmin, effectiveMaintenance]);

  // Honor initial URL hash (#about, #projects, #certifications, #contact) once entered
  useEffect(() => {
    if (!loaderExited && !isAdmin) return undefined;
    const rawHash = window.location.hash.replace(/^#/, '').toLowerCase();
    const targetIdx = SECTION_IDS.indexOf(rawHash);
    if (targetIdx > 0) {
      const timer = setTimeout(() => {
        sectionRefs.current[targetIdx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setCurrentSection(targetIdx);
        onSectionChange?.(targetIdx);
      }, 120);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [loaderExited, isAdmin, onSectionChange]);

  // Synchronize active section and 3D Frostmoon orbit position via IntersectionObserver
  useEffect(() => {
    if (effectiveMaintenance && !isAdmin) return undefined;
    const panels = sectionRefs.current.filter(Boolean);
    if (panels.length === 0 || typeof IntersectionObserver === 'undefined') return undefined;

    const ratios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.getAttribute('data-section-index'));
          if (!Number.isNaN(idx)) {
            ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });

        let bestIdx = -1;
        let bestRatio = 0;
        ratios.forEach((ratio, idx) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestIdx = idx;
          }
        });

        if (bestIdx !== -1 && bestRatio > 0) {
          setCurrentSection((prev) => (prev === bestIdx ? prev : bestIdx));
          onSectionChange?.(bestIdx);
        }
      },
      {
        rootMargin: '-35% 0px -35% 0px',
        threshold: [0, 0.15, 0.35],
      }
    );

    panels.forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, [effectiveMaintenance, isAdmin, onSectionChange, isConfigLoading]);

  // Secret Konami Code Listener (preserves native scrolling and arrow keys)
  useEffect(() => {
    const konamiCode = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a', 'enter'];

    const handleKeyDown = (e) => {
      if (isAdmin) return;
      const pressedKey = (e.key || '').toLowerCase();
      const pressedCode = (e.code || '').toLowerCase();
      const expectedKey = konamiCode[konamiIndexRef.current];

      const isMatch = pressedKey === expectedKey ||
        (expectedKey === 'b' && pressedCode === 'keyb') ||
        (expectedKey === 'a' && pressedCode === 'keya') ||
        (expectedKey === 'enter' && pressedCode === 'enter');

      if (isMatch) {
        konamiIndexRef.current++;
        if (konamiIndexRef.current === konamiCode.length) {
          triggerMainframeAccess();
          konamiIndexRef.current = 0;
        }
      } else {
        konamiIndexRef.current = 0;
        if (pressedKey === konamiCode[0] || pressedCode === 'arrowup') {
          konamiIndexRef.current = 1;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin, triggerMainframeAccess]);

  // Keep local config synced if root maintenance override updates via Realtime
  useEffect(() => {
    if (typeof isMaintenanceOverride === 'boolean') {
      setConfig((prev) =>
        Boolean(prev.isMaintenanceMode) === isMaintenanceOverride
          ? prev
          : { ...prev, isMaintenanceMode: isMaintenanceOverride }
      );
    }
  }, [isMaintenanceOverride]);

  // Shared resume subscription + global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const unsub = subscribeToActiveResume((data) => {
      if (data) setActiveResumeData(data);
    });
    return () => unsub?.();
  }, []);

  useEffect(() => {
    if (!(loaderExited || isAdmin) || (effectiveMaintenance && !isAdmin)) return undefined;
    const handleGlobalShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && (e.key || '').toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalShortcut);
    return () => window.removeEventListener('keydown', handleGlobalShortcut);
  }, [loaderExited, isAdmin, effectiveMaintenance]);

  if (effectiveMaintenance && !isAdmin) {
    return <MaintenanceOverlay />;
  }

  const toggleMaintenanceMode = () => {
    handleUpdateConfig('isMaintenanceMode', !config.isMaintenanceMode);
  };

  const sharedProps = { 
    config, 
    isAdmin, 
    onUpdateConfig: handleUpdateConfig,
    isLoading: isConfigLoading 
  };

  return (
    <>
      {(loaderExited || isAdmin) && (
        <>
          <SectionLabels
            activeSection={currentSection}
            onNavigate={navigateTo}
            isAdmin={isAdmin}
            onLogout={onLogout}
            onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
          />

          <CommandPalette
            isOpen={isCommandPaletteOpen}
            onClose={() => setIsCommandPaletteOpen(false)}
            onNavigate={navigateTo}
            onOpenResume={() => setIsQuickResumeOpen(true)}
            config={config}
          />

          <ResumeViewerOverlay
            isOpen={isQuickResumeOpen}
            onClose={() => setIsQuickResumeOpen(false)}
            resumeData={activeResumeData}
            defaultCvUrl={resolveAssetUrl(config?.heroCvUrl || '/assets/recovered/resumes/Lamera_Resume.pdf')}
          />

          <StellarScrollRail
            activeSection={currentSection}
            onNavigate={navigateTo}
          />

          <MobileNav
            activeSection={currentSection}
            onNavigate={navigateTo}
          />

          {/* ─── Admin Floating Control Toolbar ─────────────────────────────── */}
          {isAdmin && (
            <div
              className="admin-floating-toolbar"
              style={{
                position: 'fixed',
                bottom: 'var(--admin-toolbar-bottom, 24px)',
                right: '24px',
                zIndex: 9999,
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                background: 'var(--bg-secondary)',
                border: '1px solid var(--cryo-glass-border)',
                borderRadius: '40px',
                padding: '8px 18px',
                boxShadow: '0 12px 36px rgba(0,0,0,0.6), 0 0 20px rgba(0,0,0,0.3)',
                fontFamily: 'Inter',
                fontSize: '0.82rem',
                color: 'var(--text-main)',
                backdropFilter: 'blur(16px)',
              }}
            >
              {/* Live Mode Indicator */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: config.isMaintenanceMode ? '#eab308' : '#22c55e',
                  boxShadow: config.isMaintenanceMode ? '0 0 8px #eab308' : '0 0 8px #22c55e'
                }} />
                <span style={{ fontWeight: 700 }}>
                  {config.isMaintenanceMode ? 'Maintenance Mode' : 'Live Site'}
                </span>
              </div>

              {/* Maintenance Mode Toggle Button */}
              <button
                type="button"
                onClick={toggleMaintenanceMode}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 14px',
                  borderRadius: '20px',
                  background: config.isMaintenanceMode ? 'rgba(234, 179, 8, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                  border: config.isMaintenanceMode ? '1px solid rgba(234, 179, 8, 0.5)' : '1px solid var(--cryo-glass-border)',
                  color: config.isMaintenanceMode ? '#eab308' : 'var(--text-muted)',
                  fontFamily: 'Inter',
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                title={config.isMaintenanceMode ? "Click to disable maintenance mode and show portfolio to visitors" : "Click to activate maintenance overlay for all visitors"}
              >
                <Wrench size={13} />
                {config.isMaintenanceMode ? 'Viewers Blocked (Click to Set Live)' : 'Activate Maintenance Screen'}
              </button>

              {/* Save Status Toast */}
              {saveStatus && (
                <span style={{ color: 'var(--cryo-accent)', fontWeight: 500, borderLeft: '1px solid var(--cryo-glass-border)', paddingLeft: '10px' }}>
                  {saveStatus}
                </span>
              )}
            </div>
          )}
        </>
      )}

      <div
        className="stellar-viewport-stage"
        style={
          loaderExited || isAdmin
            ? {
                position: 'relative',
                width: '100%',
                minHeight: '100vh',
                pointerEvents: 'auto',
              }
            : {
                position: 'fixed',
                inset: 0,
                perspective: 1200,
                perspectiveOrigin: '50% 50%',
                overflow: 'hidden',
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
              }
        }
      >
        <motion.main
          className="stellar-main stellar-main--full"
          style={
            loaderExited || isAdmin
              ? { width: '100%' }
              : {
                  width: '100%',
                  height: '100%',
                  overflow: 'hidden',
                  transformOrigin: '50% 50%',
                }
          }
          initial={false}
          animate={
            loaderExited || isAdmin
              ? { opacity: 1, scale: 1, filter: 'blur(0px)' }
              : isWarping
              ? {
                  opacity: [0, 0.72, 0.96, 1, 1],
                  scale: [0.08, 0.24, 0.62, 1.032, 1],
                  filter: ['blur(12px)', 'blur(5px)', 'blur(1.5px)', 'blur(0px)', 'blur(0px)'],
                }
              : { opacity: 0, scale: 0.08, filter: 'blur(12px)' }
          }
          transition={
            isWarping
              ? {
                  duration: 1.52,
                  times: [0, 0.22, 0.54, 0.84, 1.0],
                  ease: 'easeInOut',
                }
              : { duration: 0.35, ease: 'easeOut' }
          }
        >
          <div className="stellar-scroll-track">
            <div
              id="home"
              data-section-index={0}
              ref={(el) => {
                sectionRefs.current[0] = el;
              }}
              className="stellar-scroll-panel"
            >
              <HomeHero
                {...sharedProps}
                onNavigateProjects={() => navigateTo(2)}
                onNavigateAbout={() => navigateTo(1)}
              />
            </div>

            <div
              id="about"
              data-section-index={1}
              ref={(el) => {
                sectionRefs.current[1] = el;
              }}
              className="stellar-scroll-panel"
            >
              <AboutSection {...sharedProps} onNavigateContact={() => navigateTo(4)} />
            </div>

            <div
              id="projects"
              data-section-index={2}
              ref={(el) => {
                sectionRefs.current[2] = el;
              }}
              className="stellar-scroll-panel"
            >
              <ProjectsSection isAdmin={isAdmin} />
            </div>

            <div
              id="certifications"
              data-section-index={3}
              ref={(el) => {
                sectionRefs.current[3] = el;
              }}
              className="stellar-scroll-panel"
            >
              <CertificationsSection isAdmin={isAdmin} />
            </div>

            <div
              id="contact"
              data-section-index={4}
              ref={(el) => {
                sectionRefs.current[4] = el;
              }}
              className="stellar-scroll-panel"
            >
              <ContactSection {...sharedProps} />
            </div>

            {/* Restrained Classic Scroll Footer */}
            <footer className="w-full max-w-6xl mx-auto px-5 sm:px-8 pt-6 pb-[calc(var(--mobile-nav-height,72px)+24px)] lg:pb-10">
              <div className="border-t border-slate-300/60 dark:border-white/[0.08] pt-5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-600 dark:text-slate-400">
                <span>&copy; {new Date().getFullYear()} Christopher Lamera &middot; Santa Rosa, Laguna, PH</span>
                <button
                  type="button"
                  onClick={() => navigateTo(0)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/80 border border-slate-300/80 dark:border-white/[0.12] text-slate-800 dark:text-slate-200 hover:border-sky-500 dark:hover:border-sky-400 hover:text-sky-700 dark:hover:text-sky-300 transition-colors cursor-pointer"
                >
                  <span>Back to Top</span>
                  <ArrowUp size={13} aria-hidden="true" />
                </button>
              </div>
            </footer>
          </div>
        </motion.main>
      </div>
    </>
  );
}
