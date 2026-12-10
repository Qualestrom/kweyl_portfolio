import React from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Link as LinkIcon, X, Trash2, Plus, Check } from 'lucide-react';
import { DynamicSocialIcon } from './DynamicSocialIcon';

export default function SocialLinksModal({
  isOpen,
  onClose,
  socialsList,
  newLinkUrl,
  setNewLinkUrl,
  newLinkLabel,
  setNewLinkLabel,
  onAddLink,
  onDeleteLink,
  onSaveLinks,
}) {
  if (!isOpen || typeof document === 'undefined') return null;

  return createPortal(
    <div className="stellar-modal-backdrop" onClick={onClose}>
      <motion.div
        className="stellar-modal-panel stellar-modal-panel-wide"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        transition={{ duration: 0.3 }}
      >
        <div className="stellar-modal-header">
          <div className="stellar-modal-title">
            <LinkIcon size={20} style={{ color: 'var(--cryo-accent)' }} />
            <span>Manage Platform Links</span>
          </div>
          <button className="stellar-modal-close" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="stellar-modal-body">
          <p className="stellar-modal-desc">
            Icons are automatically detected based on the link URL (GitHub, LinkedIn, Twitter/X, Instagram, YouTube, Discord, Email, Figma, GitLab, etc.).
          </p>

          {/* Existing Links List */}
          <div className="stellar-modal-links-list">
            {socialsList.map((link) => (
              <div key={link.id} className="stellar-modal-link-row">
                <div className="stellar-modal-link-icon-preview">
                  <DynamicSocialIcon url={link.url} size={20} />
                </div>
                <div className="stellar-modal-link-info">
                  <div className="stellar-modal-link-url">{link.url}</div>
                  <div className="stellar-modal-link-label">{link.label || 'Link'}</div>
                </div>
                <button
                  type="button"
                  className="stellar-modal-link-delete"
                  onClick={() => onDeleteLink(link.id)}
                  title="Remove link"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            {socialsList.length === 0 && (
              <div className="stellar-modal-empty-state">
                No links added yet. Use the form below to add your first profile link.
              </div>
            )}
          </div>

          {/* Add New Link Form */}
          <form onSubmit={onAddLink} className="stellar-modal-add-form">
            <div className="stellar-modal-label" style={{ marginBottom: '8px' }}>
              Add New Link
            </div>
            <div className="stellar-modal-add-row">
              <div className="stellar-modal-add-icon-box">
                <DynamicSocialIcon url={newLinkUrl} size={22} />
              </div>
              <input
                type="text"
                placeholder="URL (e.g. https://github.com/myname or mailto:me@example.com)"
                value={newLinkUrl}
                onChange={(e) => setNewLinkUrl(e.target.value)}
                className="stellar-modal-input"
                style={{ flex: 2 }}
                required
              />
              <input
                type="text"
                placeholder="Label (optional)"
                value={newLinkLabel}
                onChange={(e) => setNewLinkLabel(e.target.value)}
                className="stellar-modal-input"
                style={{ flex: 1 }}
              />
              <button type="submit" className="stellar-modal-btn-add">
                <Plus size={16} /> Add
              </button>
            </div>
          </form>
        </div>

        <div className="stellar-modal-footer">
          <div className="stellar-modal-footer-right" style={{ width: '100%', justifyContent: 'flex-end' }}>
            <button type="button" className="stellar-modal-btn-primary" onClick={onSaveLinks}>
              <Check size={16} /> Done
            </button>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body
  );
}
