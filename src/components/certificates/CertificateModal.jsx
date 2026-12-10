import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import {
  ExternalLink,
  Award,
  X,
  ShieldCheck,
  FileText,
  Download,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ensureAbsoluteUrl } from '../../utils/imageUtils';
import useInputDevice from '../../utils/useInputDevice';

// ─── Crystalline High-Fidelity Certificate Inspector Modal ───
export default function CertificateModal({ cert, isOpen, onClose }) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [modalImgError, setModalImgError] = useState(false);
  const { isTouch, isMobile } = useInputDevice();
  const isTouchDevice = isTouch || isMobile;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setZoomLevel(1);
      setModalImgError(false);
    }
  }, [isOpen, cert?.imageUrl]);

  if (!isOpen || !cert) return null;

  const fileUrl = cert.pdfUrl || cert.imageUrl || '';
  const isPdf = Boolean(cert.pdfUrl && (cert.pdfUrl.toLowerCase().endsWith('.pdf') || cert.pdfUrl.includes('.pdf?')));
  const hasModalImage = Boolean(cert.imageUrl && !modalImgError);

  const modalNode = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/80 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-cyan-500/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-slate-950/60 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-widest uppercase bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/30 shrink-0">
              <span className="w-1.5 h-1.5 rotate-45 bg-cyan-500 dark:bg-cyan-400" />
              <span>OFFICIAL ACCREDITATION</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate font-['Outfit']">
                {cert.title}
              </h3>
              <p className="text-xs font-mono text-sky-700 dark:text-cyan-400 truncate font-semibold">
                {cert.issuer} {cert.date ? `• ${cert.date}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Direct Verification Link (if provided) */}
            {cert.verifyUrl && (
              <a
                href={ensureAbsoluteUrl(cert.verifyUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold font-mono text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 shadow-xs cursor-pointer active:scale-95 transition-colors"
                title="Verify on official issuer portal"
              >
                <ShieldCheck size={13} />
                <span>Verify Credential</span>
                <ExternalLink size={11} />
              </a>
            )}

            {/* Download / Open File Button */}
            {fileUrl && (
              <a
                href={fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                download={cert.title ? `${cert.title.replace(/\s+/g, '_')}.pdf` : undefined}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-mono font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-300 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
                title="Open or download original document"
              >
                <Download size={13} />
                <span className="hidden xs:inline">Download</span>
              </a>
            )}

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Modal Viewport Body */}
        <div className="flex-1 min-h-[300px] max-h-[calc(90vh-140px)] bg-slate-100 dark:bg-slate-950 flex flex-col items-center justify-center overflow-auto p-2 sm:p-4 relative">
          {hasModalImage ? (
            <div className="relative w-full h-full flex items-center justify-center overflow-auto">
              <img
                src={cert.imageUrl}
                alt={cert.title}
                onError={() => setModalImgError(true)}
                className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-md transition-transform duration-200"
                style={{ transform: `scale(${zoomLevel})` }}
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-md border border-cyan-500/30 text-white text-xs font-mono">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.15))}
                  className="p-1 hover:text-cyan-300 cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut size={13} />
                </button>
                <span className="px-1 text-[11px]">{Math.round(zoomLevel * 100)}%</span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(1.8, z + 0.15))}
                  className="p-1 hover:text-cyan-300 cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn size={13} />
                </button>
              </div>
            </div>
          ) : isPdf ? (
            <div className="w-full h-full min-h-[420px] flex flex-col">
              {isTouchDevice ? (
                <div className="flex-1 flex flex-col items-center justify-center p-6 text-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-sky-100 dark:bg-cyan-500/10 border border-sky-300 dark:border-cyan-500/30 flex items-center justify-center text-sky-700 dark:text-cyan-400">
                    <FileText size={28} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-slate-900 dark:text-white font-['Outfit']">
                      Official PDF Certificate Available
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-sm mt-1">
                      Touch screens handle PDFs best in full window mode. Tap below to view or save the verified document.
                    </p>
                  </div>
                  <a
                    href={cert.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold font-mono text-sm text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 shadow-lg transition-colors"
                  >
                    <ExternalLink size={15} />
                    <span>Open PDF in Full Screen</span>
                  </a>
                </div>
              ) : (
                <iframe
                  src={`${cert.pdfUrl}#toolbar=0`}
                  title={cert.title}
                  className="w-full h-full min-h-[450px] rounded-lg border border-slate-200 dark:border-white/10"
                />
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center gap-3">
              <div className="w-16 h-16 rounded-3xl bg-sky-100 dark:bg-sky-500/10 border border-sky-300 dark:border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400">
                <Award size={32} />
              </div>
              <h4 className="text-lg font-bold text-slate-900 dark:text-white font-['Outfit']">
                {cert.title}
              </h4>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-400">
                Issued by <span className="font-bold text-sky-700 dark:text-sky-400">{cert.issuer}</span>
              </p>
              {cert.verifyUrl && (
                <a
                  href={ensureAbsoluteUrl(cert.verifyUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold font-mono text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 transition-colors"
                >
                  <ShieldCheck size={14} />
                  <span>Verify on Official Portal</span>
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
          )}
        </div>

        {/* Mobile footer bar if verifyUrl exists */}
        {cert.verifyUrl && (
          <div className="sm:hidden p-3 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-200 dark:border-white/10 flex justify-center">
            <a
              href={ensureAbsoluteUrl(cert.verifyUrl)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold font-mono text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 transition-colors"
            >
              <ShieldCheck size={14} />
              <span>Verify on Official Portal</span>
              <ExternalLink size={12} />
            </a>
          </div>
        )}
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : null;
}
