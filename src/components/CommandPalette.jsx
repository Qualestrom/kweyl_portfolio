import React, { useEffect, useState, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Home,
  User,
  FolderGit2,
  Award,
  Mail,
  FileText,
  Copy,
  Check,
  Sun,
  Moon,
  ExternalLink,
  CornerDownLeft,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { ensureAbsoluteUrl } from '../utils/imageUtils';
import { normalizeSocialLinks } from '../utils/defaultConfig';
import './CommandPalette.css';

const PRIMARY_EMAIL = 'chrislamera0408@gmail.com';

export default function CommandPalette({
  isOpen,
  onClose,
  onNavigate,
  onOpenResume,
  config,
}) {
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const inputRef = useRef(null);
  const copyTimerRef = useRef(null);

  const socials = normalizeSocialLinks(config?.heroSocials);
  const githubSocial = socials.find((s) => (s.url || '').toLowerCase().includes('github.com'));
  const linkedinSocial = socials.find((s) => (s.url || '').toLowerCase().includes('linkedin.com'));

  const items = useMemo(
    () => [
      {
        id: 'nav-home',
        group: 'Navigate',
        label: 'Go to Home',
        hint: '#home',
        keywords: 'hero top intro start home',
        icon: Home,
        run: () => {
          onNavigate?.(0);
          onClose?.();
        },
      },
      {
        id: 'nav-about',
        group: 'Navigate',
        label: 'Go to About & Tech Stack',
        hint: '#about',
        keywords: 'about background skills software mobile cloud',
        icon: User,
        run: () => {
          onNavigate?.(1);
          onClose?.();
        },
      },
      {
        id: 'nav-projects',
        group: 'Navigate',
        label: 'Go to Featured Projects',
        hint: '#projects',
        keywords: 'projects m7 creosim cradle work portfolio',
        icon: FolderGit2,
        run: () => {
          onNavigate?.(2);
          onClose?.();
        },
      },
      {
        id: 'nav-certs',
        group: 'Navigate',
        label: 'Go to Verified Certifications',
        hint: '#certifications',
        keywords: 'certifications ccna cisco python iot credentials',
        icon: Award,
        run: () => {
          onNavigate?.(3);
          onClose?.();
        },
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        label: 'Go to Contact',
        hint: '#contact',
        keywords: 'contact hire email resume links',
        icon: Mail,
        run: () => {
          onNavigate?.(4);
          onClose?.();
        },
      },
      {
        id: 'action-resume',
        group: 'Quick Actions',
        label: 'View / Download Official Resume PDF',
        hint: 'PDF Modal',
        keywords: 'resume cv pdf download view hire',
        icon: FileText,
        run: () => {
          onClose?.();
          onOpenResume?.();
        },
      },
      {
        id: 'action-copy-email',
        group: 'Quick Actions',
        label: copiedEmail ? `Copied ${PRIMARY_EMAIL}` : `Copy Email (${PRIMARY_EMAIL})`,
        hint: copiedEmail ? 'Copied!' : 'Clipboard',
        keywords: 'copy email gmail contact address',
        icon: copiedEmail ? Check : Copy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(PRIMARY_EMAIL);
            setCopiedEmail(true);
            if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
            copyTimerRef.current = setTimeout(() => {
              setCopiedEmail(false);
              onClose?.();
            }, 900);
          } catch (_) {
            onClose?.();
          }
        },
      },
      {
        id: 'action-theme',
        group: 'Quick Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: theme === 'dark' ? 'Light' : 'Dark',
        keywords: 'theme dark light mode toggle appearance',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => {
          toggleTheme({ x: window.innerWidth / 2, y: 38 });
          onClose?.();
        },
      },
      ...(githubSocial
        ? [
            {
              id: 'profile-github',
              group: 'Profiles',
              label: 'Open GitHub Profile',
              hint: 'github.com',
              keywords: 'github code repositories qualestrom',
              icon: ExternalLink,
              run: () => {
                window.open(ensureAbsoluteUrl(githubSocial.url), '_blank', 'noopener,noreferrer');
                onClose?.();
              },
            },
          ]
        : []),
      ...(linkedinSocial
        ? [
            {
              id: 'profile-linkedin',
              group: 'Profiles',
              label: 'Open LinkedIn Profile',
              hint: 'linkedin.com',
              keywords: 'linkedin profile connect chrisslamera',
              icon: ExternalLink,
              run: () => {
                window.open(ensureAbsoluteUrl(linkedinSocial.url), '_blank', 'noopener,noreferrer');
                onClose?.();
              },
            },
          ]
        : []),
    ],
    [onNavigate, onClose, onOpenResume, copiedEmail, theme, toggleTheme, githubSocial, linkedinSocial]
  );

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setCopiedEmail(false);
      return undefined;
    }

    const focusTimer = setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose?.();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filteredItems.length > 0
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0
        );
      } else if (e.key === 'Enter' && filteredItems[activeIndex]) {
        e.preventDefault();
        filteredItems[activeIndex].run();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, filteredItems, activeIndex, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  if (typeof document === 'undefined') return null;

  let lastGroup = '';

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="cmd-palette-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
        >
          <motion.div
            className="cmd-palette-modal"
            initial={{ opacity: 0, scale: 0.97, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Search Input Header */}
            <div className="cmd-palette-search-row">
              <Search size={16} className="cmd-palette-search-icon" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type a command or jump to section..."
                aria-label="Search commands"
                className="cmd-palette-input"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="cmd-palette-close-btn"
              >
                <X size={14} />
              </button>
            </div>

            {/* Filtered Commands List */}
            <div className="cmd-palette-list" role="listbox" aria-label="Commands">
              {filteredItems.length === 0 ? (
                <div className="cmd-palette-empty">
                  No matching commands for &ldquo;{query}&rdquo;
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const Icon = item.icon;
                  const showGroup = item.group !== lastGroup;
                  lastGroup = item.group;
                  const isActive = idx === activeIndex;

                  return (
                    <React.Fragment key={item.id}>
                      {showGroup && (
                        <div className="cmd-palette-group-label">{item.group}</div>
                      )}
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        className={`cmd-palette-item${isActive ? ' is-active' : ''}`}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => item.run()}
                      >
                        <Icon size={15} className="cmd-palette-item-icon" aria-hidden="true" />
                        <span className="cmd-palette-item-label">{item.label}</span>
                        <span className="cmd-palette-item-hint">{item.hint}</span>
                      </button>
                    </React.Fragment>
                  );
                })
              )}
            </div>

            {/* Footer Hints */}
            <div className="cmd-palette-footer">
              <span>
                <kbd>↑</kbd> <kbd>↓</kbd> navigate
              </span>
              <span>
                <kbd>
                  <CornerDownLeft size={10} />
                </kbd>{' '}
                select
              </span>
              <span>
                <kbd>Esc</kbd> close
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
