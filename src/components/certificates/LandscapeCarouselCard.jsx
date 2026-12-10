import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Trash2,
  Edit3,
  ExternalLink,
  Award,
  Check,
  X,
  ShieldCheck,
  Globe,
  Upload,
  FileText,
  Sparkles,
  Maximize2,
} from 'lucide-react';
import { ensureAbsoluteUrl } from '../../utils/imageUtils';
import { renderPdfFirstPageToImage } from '../../utils/pdfUtils';
import EditableText from '../EditableText';

// Individual High-Resolution Landscape Stacked Deck Certificate Card (Theme-Adaptive)
export default function LandscapeCarouselCard({
  cert,
  idx,
  total,
  activeIndex,
  windowWidth,
  isActive,
  isAdmin,
  editingUrlId,
  urlDraft,
  uploading,
  setEditingUrlId,
  setUrlDraft,
  handleUpdateField,
  handleSaveUrl,
  handleDeleteCert,
  handleUploadDocument,
  handleRemoveDocument,
  onClickCard,
  onInspect,
}) {
  const isEditingUrl = editingUrlId === cert.id;
  const isUploading = Boolean(uploading[cert.id]);
  const uploadStatus = typeof uploading[cert.id] === 'string' ? uploading[cert.id] : 'Uploading...';

  // Self-healing preview: if imageUrl is missing or broken, render Page 1 of pdfUrl automatically
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const hasValidDirectImage = Boolean(cert.imageUrl && !imgFailed);

  useEffect(() => {
    setImgFailed(false);
  }, [cert.imageUrl]);

  useEffect(() => {
    if (hasValidDirectImage || !cert.pdfUrl) return;
    let cancelled = false;
    renderPdfFirstPageToImage(cert.pdfUrl, 1.8)
      .then((res) => {
        if (!cancelled && res?.dataUrl) {
          setPdfPreviewUrl(res.dataUrl);
        }
      })
      .catch((err) => {
        console.warn('Certificate PDF preview render notice:', err);
      });
    return () => {
      cancelled = true;
    };
  }, [hasValidDirectImage, cert.pdfUrl]);

  const displayImageUrl = hasValidDirectImage ? cert.imageUrl : pdfPreviewUrl;

  // Compute signed circular offset from activeIndex for Stacked / Layered Deck positioning
  let offset = idx - activeIndex;
  if (total > 2) {
    const half = Math.floor(total / 2);
    if (offset > half) offset -= total;
    if (offset < -half) offset += total;
  }

  const absOffset = Math.abs(offset);
  const peekSpreadPx = windowWidth < 640 ? 28 : windowWidth < 1024 ? 96 : 140;

  const deckX =
    offset === 0
      ? 0
      : absOffset === 1
      ? offset * peekSpreadPx
      : Math.sign(offset) * (peekSpreadPx * 1.35);

  const deckY = offset === 0 ? 0 : absOffset === 1 ? 10 : 20;
  const deckScale = offset === 0 ? 1 : absOffset === 1 ? 0.9 : 0.82;
  const deckOpacity = offset === 0 ? 1 : absOffset === 1 ? 0.62 : 0;
  const deckZIndex = offset === 0 ? 30 : absOffset === 1 ? 20 : 10;

  return (
    <motion.div
      onClick={() => {
        if (!isActive) onClickCard(idx);
      }}
      initial={false}
      animate={{
        x: deckX,
        y: deckY,
        scale: deckScale,
        opacity: deckOpacity,
      }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 28,
        mass: 0.9,
      }}
      className={`absolute inset-0 rounded-2xl transition-colors duration-300 flex flex-col justify-between cursor-pointer ${
        isActive
          ? 'border-2 border-sky-500 dark:border-sky-400/90 bg-white/95 dark:bg-slate-900/95 shadow-[0_20px_50px_-10px_rgba(2,132,199,0.22)] dark:shadow-[0_16px_45px_rgba(0,0,0,0.8)] ring-1 ring-sky-400/40 dark:ring-sky-400/40'
          : 'border border-slate-300/90 dark:border-white/15 bg-white/90 dark:bg-slate-900/90 shadow-[0_10px_30px_-5px_rgba(15,23,42,0.08)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.5)] hover:border-sky-400/60 dark:hover:border-sky-400/40'
      }`}
      style={{
        zIndex: deckZIndex,
        pointerEvents: absOffset > 1 ? 'none' : 'auto',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'optimizeLegibility',
      }}
    >
      {/* ─── Top Landscape Certificate Frame (Seamless Edge-to-Edge Display) ─── */}
      <div
        onClick={(e) => {
          if (isActive && onInspect) {
            e.stopPropagation();
            onInspect(cert);
          }
        }}
        className="relative w-full h-[145px] sm:h-[170px] md:h-[190px] lg:h-[200px] bg-slate-100 dark:bg-slate-950 rounded-t-2xl overflow-hidden border-b border-slate-200/80 dark:border-white/[0.1] group/img shrink-0 flex items-center justify-center cursor-pointer"
      >
        {displayImageUrl ? (
          <img
            src={displayImageUrl}
            alt={cert.title}
            onError={() => {
              if (!imgFailed && cert.imageUrl && displayImageUrl === cert.imageUrl) {
                setImgFailed(true);
              }
            }}
            className="w-full h-full object-cover object-top select-none pointer-events-none transition-transform duration-500 group-hover/img:scale-102 bg-white"
            draggable={false}
          />
        ) : (
          /* Clean Architectural Credential Emblem Plate (No Duplicate Title/Issuer) */
          <div className="w-full h-full bg-gradient-to-b from-slate-50 via-slate-100 to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 flex flex-col items-center justify-center p-4 text-center relative overflow-hidden group/plate select-none">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(2,132,199,0.12),transparent_70%)] dark:bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.12),transparent_70%)] pointer-events-none" />
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-sky-100 dark:bg-sky-500/10 border border-sky-300 dark:border-sky-400/30 flex items-center justify-center text-sky-700 dark:text-sky-300 shadow-sm transition-transform duration-300 group-hover/plate:scale-105">
                <Award size={24} className="text-sky-700 dark:text-sky-400" />
              </div>
              <span className="text-[11px] font-mono text-sky-800 dark:text-sky-300/90 tracking-wider uppercase font-semibold">
                Official Accreditation Preview
              </span>
            </div>
          </div>
        )}

        {/* Hover inspect banner on active card */}
        {isActive && (
          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/img:opacity-100 transition-opacity flex items-center justify-center gap-2 text-white font-mono text-xs font-bold backdrop-blur-[2px] pointer-events-none z-20">
            <Maximize2 size={14} className="text-cyan-300" />
            <span>Inspect Credential</span>
          </div>
        )}

        {/* Top Right Admin Controls */}
        {isAdmin && isActive && (
          <div
            className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-30"
            onClick={(e) => e.stopPropagation()}
          >
            <label
              title="Upload PDF certificate (Auto-scans title, issuer & date)"
              className="px-2.5 py-1 rounded-lg bg-slate-900/90 dark:bg-slate-950/90 border border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/20 text-xs font-medium cursor-pointer backdrop-blur-md transition-colors shadow-lg inline-flex items-center gap-1.5"
            >
              <Upload size={12} />
              <span>{isUploading ? 'Scanning...' : 'Upload PDF/Img'}</span>
              <input
                type="file"
                accept="image/*, .pdf, application/pdf"
                className="hidden"
                disabled={isUploading}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleUploadDocument(cert.id, e.target.files[0]);
                }}
              />
            </label>

            {(cert.imageUrl || cert.pdfUrl) && (
              <button
                type="button"
                onClick={(e) => handleRemoveDocument(cert.id, e)}
                className="p-1.5 rounded-lg bg-slate-900/90 dark:bg-slate-950/90 border border-red-500/50 text-red-400 hover:bg-red-500/30 text-xs cursor-pointer backdrop-blur-md transition-colors shadow-lg"
                title="Remove uploaded document/image"
              >
                <Trash2 size={12} />
              </button>
            )}
          </div>
        )}

        {/* Top Left Verified Badge */}
        <div className="absolute top-2.5 left-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-100 dark:bg-slate-950/90 border border-sky-300 dark:border-cyan-400/50 text-sky-800 dark:text-cyan-300 text-[10px] font-mono shadow-xs backdrop-blur-md font-bold">
          <span className="w-1.5 h-1.5 rotate-45 bg-cyan-500 dark:bg-cyan-400 inline-block" />
          <ShieldCheck size={11} className="text-sky-700 dark:text-cyan-400" />
          <span>{cert.pdfUrl ? 'Verified PDF' : cert.verifyUrl ? 'Verified Online' : 'Verified'}</span>
        </div>

        {/* Uploading / Scanning Status Overlay */}
        {isUploading && (
          <div className="absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center gap-1.5 text-cyan-300 text-xs font-mono z-30">
            <Sparkles size={18} className="animate-spin text-cyan-400" />
            <span className="font-semibold animate-pulse">{uploadStatus}</span>
          </div>
        )}
      </div>

      {/* ─── Bottom Details & Text Section ─── */}
      <div
        className="p-3.5 sm:p-4 md:p-4.5 flex-1 flex flex-col justify-between relative"
        onClick={(e) => {
          if (isActive) e.stopPropagation();
        }}
      >
        <div>
          {/* Issuer & Date Row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 min-w-0 flex-1">
              <span className="w-1 h-1 rotate-45 bg-sky-500 dark:bg-cyan-400 shrink-0" />
              <div className="text-[11px] sm:text-xs font-mono text-sky-700 dark:text-cyan-400 font-bold min-w-0 flex-1 truncate tracking-wide">
                <EditableText
                  text={cert.issuer}
                  isAdmin={isAdmin && isActive}
                  onSave={(v) => handleUpdateField(cert.id, 'issuer', v)}
                />
              </div>
            </div>

            <div className="text-[10px] sm:text-xs font-mono tabular-nums text-slate-900 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.08] border border-slate-300 dark:border-white/[0.12] px-2.5 py-0.5 rounded-full shrink-0 font-bold">
              <EditableText
                text={cert.date}
                isAdmin={isAdmin && isActive}
                onSave={(v) => handleUpdateField(cert.id, 'date', v)}
              />
            </div>
          </div>

          {/* Certificate Title */}
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white font-['Outfit'] tracking-tight leading-snug">
            <EditableText
              text={cert.title}
              isAdmin={isAdmin && isActive}
              onSave={(v) => handleUpdateField(cert.id, 'title', v)}
            />
          </h3>
        </div>

        {/* ─── Bottom Actions Row (Verify Link & Admin Actions) ─── */}
        <div className="pt-2 mt-1 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
          {isAdmin && isActive ? (
            isEditingUrl ? (
              <form
                className="flex-1 flex items-center gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveUrl(cert.id);
                }}
                onClick={(e) => e.stopPropagation()}
              >
                <input
                  type="url"
                  value={urlDraft}
                  onChange={(e) => setUrlDraft(e.target.value)}
                  placeholder="https://credential-link..."
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-950 border border-sky-500 text-slate-900 dark:text-white text-xs font-mono outline-none w-full"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') {
                      setEditingUrlId(null);
                      setUrlDraft('');
                    }
                  }}
                />
                <button type="submit" className="p-1 text-green-600 dark:text-green-400 hover:text-green-500 cursor-pointer">
                  <Check size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUrlId(null);
                    setUrlDraft('');
                  }}
                  className="p-1 text-red-600 dark:text-red-400 hover:text-red-500 cursor-pointer"
                >
                  <X size={12} />
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between w-full" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => {
                    setEditingUrlId(cert.id);
                    setUrlDraft(cert.verifyUrl || cert.pdfUrl || '');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-sky-700 dark:text-sky-300 hover:underline cursor-pointer font-bold"
                  title="Edit verification link"
                >
                  <Globe size={13} />
                  <span>{cert.verifyUrl ? 'Edit Link' : cert.pdfUrl ? 'PDF Attached' : 'Set Link'}</span>
                  <Edit3 size={10} className="opacity-70" />
                </button>

                <button
                  type="button"
                  onClick={(e) => handleDeleteCert(cert.id, e)}
                  className="p-1 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
                  title="Delete certificate"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )
          ) : cert.verifyUrl && (cert.pdfUrl || cert.imageUrl) ? (
            <div className="w-full flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => onInspect && onInspect(cert)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-xs font-bold font-mono text-sky-800 dark:text-sky-300 bg-sky-100 dark:bg-sky-500/10 border border-sky-300 dark:border-sky-500/30 hover:bg-sky-200 dark:hover:bg-sky-500/20 transition-colors cursor-pointer shadow-xs active:scale-95"
                title="Preview Certificate Document"
              >
                <FileText size={13} className="text-sky-700 dark:text-sky-400" />
                <span>Document</span>
              </button>
              <a
                href={ensureAbsoluteUrl(cert.verifyUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-xl text-xs font-bold font-mono text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 transition-colors cursor-pointer shadow-sm active:scale-95"
                title="Verify on official portal"
              >
                <ShieldCheck size={13} />
                <span>Verify</span>
                <ExternalLink size={11} />
              </a>
            </div>
          ) : (cert.pdfUrl || cert.imageUrl) ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect && onInspect(cert);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-4 rounded-xl text-xs font-bold font-mono text-sky-800 dark:text-sky-300 bg-sky-100 dark:bg-sky-500/10 border border-sky-300 dark:border-sky-500/30 hover:bg-sky-200 dark:hover:bg-sky-500/20 hover:border-sky-400 transition-colors cursor-pointer shadow-xs active:scale-95"
              title="Inspect Certificate Document"
            >
              <FileText size={13} className="text-sky-700 dark:text-sky-400" />
              <span>View Certificate Document</span>
              <Maximize2 size={11} className="opacity-80" />
            </button>
          ) : cert.verifyUrl ? (
            <a
              href={ensureAbsoluteUrl(cert.verifyUrl)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-4 rounded-xl text-xs font-bold font-mono text-white dark:text-slate-950 bg-sky-600 hover:bg-sky-500 dark:bg-sky-400 dark:hover:bg-sky-300 border border-sky-500/40 transition-colors cursor-pointer shadow-sm active:scale-95"
              title="Verify on official portal"
            >
              <ShieldCheck size={13} />
              <span>Verify Credential</span>
              <ExternalLink size={11} />
            </a>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect && onInspect(cert);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 px-4 rounded-xl text-xs font-bold font-mono text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.05] border border-slate-300 dark:border-white/10 hover:border-sky-400/50 transition-colors cursor-pointer shadow-xs"
            >
              <FileText size={13} className="text-slate-500 dark:text-slate-400" />
              <span>Credential Record Details</span>
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}
