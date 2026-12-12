import React from 'react';
import { motion } from 'framer-motion';
import { LogOut, Search } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import './SectionLabels.css';

const SECTIONS = [
  { id: 0, label: 'Home' },
  { id: 1, label: 'About' },
  { id: 2, label: 'Projects' },
  { id: 3, label: 'Certifications' },
  { id: 4, label: 'Contact' },
];

/**
 * SectionLabels — Floating Top Frosted-Glass Navbar (Desktop) + Quick Controls (Mobile)
 * Keeps all vertical scroll sections centered cleanly without left-edge gutter offsets.
 */
export default function SectionLabels({
  activeSection,
  onNavigate,
  isAdmin = false,
  onLogout,
  onOpenCommandPalette,
}) {
  return (
    <header className="stellar-top-nav-shell">
      {/* Desktop (>= 1024px) Floating Centered Cryo Glass Pill */}
      <nav className="stellar-top-nav" aria-label="Primary">
        <button
          type="button"
          className="stellar-top-brand"
          onClick={() => onNavigate?.(0)}
          aria-label="Scroll to top"
          title="Back to top"
        >
          <span className="stellar-top-brand-gem" aria-hidden="true" />
          <span className="stellar-top-brand-code">CL</span>
        </button>

        <div className="stellar-top-nav-links">
          {SECTIONS.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                className={`stellar-top-nav-item${isActive ? ' active' : ''}`}
                onClick={() => onNavigate?.(section.id)}
                aria-label={`Go to ${section.label}`}
                aria-current={isActive ? 'page' : undefined}
              >
                {isActive && (
                  <motion.span
                    className="stellar-top-nav-pill"
                    layoutId="top-nav-active-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                <span className="stellar-top-nav-text">{section.label}</span>
              </button>
            );
          })}
        </div>

        <span className="stellar-top-divider" aria-hidden="true" />

        <div className="stellar-top-utilities">
          {onOpenCommandPalette && (
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="stellar-cmd-trigger"
              aria-label="Open command palette (Ctrl+K)"
              title="Command Palette (Ctrl+K)"
            >
              <Search size={12} aria-hidden="true" />
              <span>Ctrl K</span>
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={onLogout}
              className="admin-logout-badge"
              title="Exit Admin Mode"
            >
              <LogOut size={13} aria-hidden="true" />
              <span>Logout</span>
            </button>
          )}
          <div className="section-theme-toggle">
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* Mobile / Tablet (< 1024px) Compact Top-Right Utility Controls */}
      <div className="stellar-mobile-top-actions">
        {isAdmin && (
          <button
            type="button"
            onClick={onLogout}
            className="admin-logout-badge"
            title="Exit Admin Mode"
          >
            <LogOut size={13} aria-hidden="true" />
            <span>Logout</span>
          </button>
        )}
        <div className="section-theme-toggle">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
