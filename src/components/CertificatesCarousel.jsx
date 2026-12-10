import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Award,
  MousePointerClick,
} from 'lucide-react';
import { supabase, isSupabaseConfigured, uploadToSupabaseStorage } from '../supabase';
import { resolveAssetUrl } from '../utils/imageUtils';
import { isPdfFile, renderPdfFirstPageToImage, extractPdfCertificateMetadata } from '../utils/pdfUtils';
import useInputDevice from '../utils/useInputDevice';
import { CertificatesScaffold } from './common/LoadingScaffold';
import { useReportMilestone } from '../context/DataLoaderContext';
import { FALLBACK_CERTIFICATES } from './certificates/certificatesData';
import CertificateModal from './certificates/CertificateModal';
import LandscapeCarouselCard from './certificates/LandscapeCarouselCard';

export default function CertificatesCarousel({ isAdmin = false }) {
  const { isTouch, isMobile } = useInputDevice();
  const reportMilestone = useReportMilestone();
  const isTouchDevice = isTouch || isMobile;

  const [certificates, setCertificates] = useState(() => {
    try {
      const cached = localStorage.getItem('portfolio_certificates');
      return cached ? JSON.parse(cached) : FALLBACK_CERTIFICATES;
    } catch (_) {
      return FALLBACK_CERTIFICATES;
    }
  });
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [uploading, setUploading] = useState({});
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  // Admin inline URL edit state
  const [editingUrlId, setEditingUrlId] = useState(null);
  const [urlDraft, setUrlDraft] = useState('');

  // Crystalline Document Inspector Modal state
  const [inspectingCert, setInspectingCert] = useState(null);

  // Window resize handler
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch certificates from Supabase
  useEffect(() => {
    let isMounted = true;
    const startTime = Date.now();

    const finishLoading = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 400 - elapsed);
      setTimeout(() => {
        if (isMounted) {
          setLoading(false);
          reportMilestone?.('certificates');
        }
      }, remaining);
    };

    const fetchCertificates = async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          try {
            const { data, error } = await supabase
              .from('certificates')
              .select('*')
              .order('sort_order', { ascending: true });

            if (!error && data && data.length > 0) {
              const list = data.map(d => ({
                ...d,
                imageUrl: resolveAssetUrl(d.imageUrl),
                pdfUrl: resolveAssetUrl(d.pdfUrl)
              }));
              if (isMounted) {
                setCertificates(list);
                try {
                  localStorage.setItem('portfolio_certificates', JSON.stringify(list));
                } catch (_) {}
                finishLoading();
                return;
              }
            }
          } catch (supErr) {
            console.warn('Supabase fetch certificates notice:', supErr);
          }
        }

        if (isMounted) setCertificates(FALLBACK_CERTIFICATES);
      } catch (err) {
        console.warn('Fetch certificates fallback:', err);
        if (isMounted) setCertificates(FALLBACK_CERTIFICATES);
      } finally {
        finishLoading();
      }
    };

    fetchCertificates();
    return () => { isMounted = false; };
  }, []);

  // Keep activeIndex in bounds when certificates list changes
  useEffect(() => {
    if (certificates.length > 0 && activeIndex >= certificates.length) {
      setActiveIndex(0);
    }
  }, [certificates.length, activeIndex]);

  // Circular Deck Step Navigation
  const handlePrev = () => {
    if (certificates.length === 0) return;
    setActiveIndex((prev) => (prev - 1 + certificates.length) % certificates.length);
  };

  const handleNext = () => {
    if (certificates.length === 0) return;
    setActiveIndex((prev) => (prev + 1) % certificates.length);
  };

  // Click adjacent card or indicator dot to bring to front
  const handleSelectCard = (clickedIdx) => {
    if (certificates.length === 0) return;
    setActiveIndex(clickedIdx);
  };

  // Swipe / Pan gesture on deck
  const handlePanEnd = (e, info) => {
    if (certificates.length <= 1) return;
    const offset = info.offset.x;
    const velocity = info.velocity.x;
    if (offset > 45 || velocity > 250) {
      handlePrev();
    } else if (offset < -45 || velocity < -250) {
      handleNext();
    }
  };

  // ─── Admin Handlers ────────────────────────────────────────────────────────
  const handleOpenAdd = async () => {
    const newCert = {
      title: 'New Certificate',
      issuer: 'Issuing Organization',
      date: new Date().getFullYear().toString(),
      imageUrl: '',
      pdfUrl: '',
      verifyUrl: '',
      createdAt: new Date().toISOString(),
    };
    const newId = `cert-${Date.now()}`;
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('certificates').insert({ id: newId, ...newCert });
      } catch (err) {
        console.warn('Add certificate Supabase fallback:', err);
      }
    }
    const created = { id: newId, ...newCert };
    setCertificates(prev => [...prev, created]);
  };

  const handleUpdateField = async (id, field, value) => {
    setCertificates(prev => prev.map(c =>
      c.id === id ? { ...c, [field]: value } : c
    ));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('certificates').update({ [field]: value }).eq('id', id);
      } catch (err) {
        console.warn('Certificate update Supabase fallback:', err);
      }
    }
  };

  const handleSaveUrl = (id) => {
    handleUpdateField(id, 'verifyUrl', urlDraft.trim());
    setEditingUrlId(null);
    setUrlDraft('');
  };

  const handleDeleteCert = async (id, e) => {
    e?.stopPropagation?.();
    if (!window.confirm('Delete this certificate?')) return;

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('certificates').delete().eq('id', id);
      } catch (err) {
        console.warn('Delete certificate Supabase fallback:', err);
      }
    }

    setCertificates(prev => prev.filter(c => c.id !== id));
  };

  // Upload either PDF document or Image File with Smart Metadata Scanning
  const handleUploadDocument = async (certId, file) => {
    if (!file) return;
    const isPdf = isPdfFile(file);

    setUploading(prev => ({ 
      ...prev, 
      [certId]: isPdf ? 'Scanning PDF text...' : 'Uploading image...' 
    }));

    try {
      // 1. Supabase Upload Pipeline
      if (isSupabaseConfigured && supabase) {
        const currentCert = certificates.find(c => c.id === certId);
        if (isPdf) {
          const metadata = await extractPdfCertificateMetadata(file);
          setUploading(prev => ({ ...prev, [certId]: 'Rendering preview...' }));
          const { blob: imageBlob } = await renderPdfFirstPageToImage(file, 2.0);

          setUploading(prev => ({ ...prev, [certId]: 'Saving to Supabase...' }));
          const { publicUrl: imgUrl } = await uploadToSupabaseStorage(`certificates/${certId}`, imageBlob, `thumb-${Date.now()}.webp`);
          const { publicUrl: pdfUrl } = await uploadToSupabaseStorage(`certificates/${certId}`, file);

          const updatePayload = {
            title: metadata.title || currentCert?.title || 'Verified Credential',
            issuer: metadata.issuer || currentCert?.issuer || 'Official Accreditation',
            date: metadata.date || currentCert?.date || '',
            imageUrl: imgUrl,
            pdfUrl: pdfUrl,
            ...(currentCert && !currentCert.verifyUrl ? { verifyUrl: pdfUrl } : {})
          };

          const { error: updateErr } = await supabase.from('certificates').update(updatePayload).eq('id', certId);
          if (updateErr) {
            await supabase.from('certificates').upsert({ id: certId, ...updatePayload });
          }
          setCertificates(prev => {
            const next = prev.map(c => c.id === certId ? { ...c, ...updatePayload } : c);
            try { localStorage.setItem('portfolio_certificates', JSON.stringify(next)); } catch (_) {}
            return next;
          });
          return;
        } else {
          setUploading(prev => ({ ...prev, [certId]: 'Saving image to Supabase...' }));
          const { publicUrl: imgUrl } = await uploadToSupabaseStorage(`certificates/${certId}`, file);
          const { error: updateErr } = await supabase.from('certificates').update({ imageUrl: imgUrl }).eq('id', certId);
          if (updateErr) {
            await supabase.from('certificates').upsert({
              id: certId,
              title: currentCert?.title || 'Verified Credential',
              issuer: currentCert?.issuer || 'Official Accreditation',
              date: currentCert?.date || '',
              imageUrl: imgUrl,
            });
          }
          setCertificates(prev => {
            const next = prev.map(c => c.id === certId ? { ...c, imageUrl: imgUrl } : c);
            try { localStorage.setItem('portfolio_certificates', JSON.stringify(next)); } catch (_) {}
            return next;
          });
          return;
        }
      }

      throw new Error('Supabase storage is not configured.');
    } catch (err) {
      console.error('Error uploading document/image:', err);
      alert('Upload failed: ' + (err.message || 'Check storage connection.'));
    } finally {
      setUploading(prev => ({ ...prev, [certId]: false }));
    }
  };

  const handleRemoveDocument = async (certId, e) => {
    e?.stopPropagation?.();
    if (!window.confirm('Remove document / image for this certificate?')) return;
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.from('certificates').update({
          imageUrl: '',
          pdfUrl: ''
        }).eq('id', certId);
      }
      setCertificates(prev => prev.map(c =>
        c.id === certId ? { ...c, imageUrl: '', pdfUrl: '' } : c
      ));
    } catch (err) {
      console.error('Error removing certificate document:', err);
    }
  };

  const handlePushDefaults = async () => {
    if (!window.confirm('Push default certificates to Supabase database?')) return;
    if (!isSupabaseConfigured || !supabase) {
      alert('Supabase is not configured.');
      return;
    }
    try {
      const rows = FALLBACK_CERTIFICATES.map((fc, idx) => ({
        ...fc,
        sort_order: idx + 1,
      }));
      const { error } = await supabase.from('certificates').upsert(rows);
      if (error) throw error;
      alert('Certificates successfully saved to Supabase!');
    } catch (err) {
      console.error('Push defaults error:', err);
      alert('Error pushing defaults to database.');
    }
  };

  if (loading) {
    return <CertificatesScaffold />;
  }

  return (
    <div className="w-full flex flex-col justify-center select-none py-3 sm:py-5">
      {/* ─── Clean Header Bar (Theme-Adaptive) ─── */}
      <div className="flex items-center justify-between gap-3 mb-4 px-1 flex-wrap">
        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-sky-100 dark:bg-sky-500/10 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/25 shadow-xs">
            <span className="w-1.5 h-1.5 rotate-45 bg-sky-600 dark:bg-sky-400" />
            <Award size={13} className="text-sky-700 dark:text-sky-400" />
            <span>Verified Credentials</span>
          </div>
          <span className="text-xs font-mono tabular-nums text-slate-900 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.05] border border-slate-300 dark:border-white/[0.1] px-2.5 py-0.5 rounded-full font-bold">
            {String(activeIndex + 1).padStart(2, '0')} / {String(certificates.length).padStart(2, '0')}
          </span>

          {isAdmin && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/40 hover:bg-sky-200 dark:hover:bg-sky-500/30 transition-colors cursor-pointer shadow-sm ml-1"
              title="Add new certificate"
            >
              <Plus size={13} /> Add Credential
            </button>
          )}
        </div>
      </div>

      {/* ─── STACKED / LAYERED CREDENTIAL DECK STAGE ─── */}
      <div 
        className="certificates-carousel w-full relative h-[350px] sm:h-[390px] md:h-[420px] lg:h-[440px] flex items-center justify-center overflow-visible"
        data-no-swipe="true"
      >
        {/* Floating Left Stage Arrow Button (Theme-Adaptive) */}
        <button
          type="button"
          aria-label="Previous certificate"
          onClick={handlePrev}
          className="absolute left-1 sm:left-3 md:left-6 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-white dark:bg-slate-950/85 border-2 border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-400 dark:hover:border-sky-400/50 hover:bg-sky-50 dark:hover:bg-sky-500/20 backdrop-blur-md transition-colors shadow-xl active:scale-95 cursor-pointer"
          title="Previous Certificate"
        >
          <ChevronLeft size={22} />
        </button>

        {/* Stacked / Layered Deck Container */}
        <motion.div
          className="certificates-carousel-stage relative w-[310px] sm:w-[450px] md:w-[510px] lg:w-[550px] h-[270px] sm:h-[310px] md:h-[335px] lg:h-[350px] cursor-grab active:cursor-grabbing"
          data-no-swipe="true"
          onPanEnd={handlePanEnd}
        >
          {certificates.map((cert, idx) => (
            <LandscapeCarouselCard
              key={cert.id || idx}
              cert={cert}
              idx={idx}
              total={certificates.length}
              activeIndex={activeIndex}
              windowWidth={windowWidth}
              isActive={idx === activeIndex}
              isAdmin={isAdmin}
              editingUrlId={editingUrlId}
              urlDraft={urlDraft}
              uploading={uploading}
              setEditingUrlId={setEditingUrlId}
              setUrlDraft={setUrlDraft}
              handleUpdateField={handleUpdateField}
              handleSaveUrl={handleSaveUrl}
              handleDeleteCert={handleDeleteCert}
              handleUploadDocument={handleUploadDocument}
              handleRemoveDocument={handleRemoveDocument}
              onClickCard={handleSelectCard}
              onInspect={setInspectingCert}
            />
          ))}
        </motion.div>

        {/* Floating Right Stage Arrow Button (Theme-Adaptive) */}
        <button
          type="button"
          aria-label="Next certificate"
          onClick={handleNext}
          className="absolute right-1 sm:right-3 md:right-6 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center bg-white dark:bg-slate-950/85 border-2 border-slate-200 dark:border-white/15 text-slate-900 dark:text-slate-200 hover:text-sky-700 dark:hover:text-sky-300 hover:border-sky-400 dark:hover:border-sky-400/50 hover:bg-sky-50 dark:hover:bg-sky-500/20 backdrop-blur-md transition-colors shadow-xl active:scale-95 cursor-pointer"
          title="Next Certificate"
        >
          <ChevronRight size={22} />
        </button>
      </div>

      {/* ─── Interactive Bottom Indicator Strip (Theme-Adaptive) ─── */}
      <div className="flex items-center justify-center gap-1.5 mt-3 sm:mt-4">
        {certificates.map((_, i) => {
          const isCurrent = i === activeIndex;
          return (
            <button
              key={i}
              type="button"
              aria-label={`Jump to certificate ${i + 1}`}
              onClick={() => handleSelectCard(i)}
              className={`h-2 rounded-full transition-colors duration-300 cursor-pointer ${
                isCurrent 
                  ? 'w-7 bg-sky-600 dark:bg-sky-400' 
                  : 'w-2 bg-slate-300 dark:bg-white/20 hover:bg-slate-400 dark:hover:bg-white/40'
              }`}
              title={`Jump to certificate ${i + 1}`}
            />
          );
        })}
      </div>

      {/* ─── Navigation Legend Bar (Theme-Adaptive) ─── */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mt-3 text-[11px] font-mono text-slate-700 dark:text-slate-400/90 text-center flex-wrap px-2 font-medium">
        {isTouchDevice ? (
          <>
            <span className="inline-flex items-center gap-1">
              <span>Swipe deck to browse</span>
            </span>
            <span className="text-slate-400 dark:text-slate-600">•</span>
            <span className="inline-flex items-center gap-1">
              <span>Tap layered card to bring to front</span>
            </span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/[0.08] border border-slate-300 dark:border-white/10 text-[10px] text-slate-900 dark:text-slate-300 font-bold">◄</kbd>
              <kbd className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-white/[0.08] border border-slate-300 dark:border-white/10 text-[10px] text-slate-900 dark:text-slate-300 font-bold">►</kbd>
              <span>Swipe or arrows to cycle deck</span>
            </span>
            <span className="text-slate-400 dark:text-slate-600 hidden sm:inline">•</span>
            <span className="inline-flex items-center gap-1">
              <MousePointerClick size={12} className="text-sky-700 dark:text-sky-400" />
              <span>Click layered card to bring to front</span>
            </span>
          </>
        )}
      </div>

      {/* Admin Template Helper */}
      {isAdmin && certificates.length > 0 && certificates[0].id === '1' && (
        <div className="pt-2 flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 px-2">
          <span className="text-amber-700 dark:text-amber-400/80 font-bold">Using fallback certificate templates</span>
          <button
            type="button"
            onClick={handlePushDefaults}
            className="text-sky-700 dark:text-cyan-300 hover:underline cursor-pointer font-bold"
          >
            Push to Supabase DB
          </button>
        </div>
      )}

      {/* ─── Crystalline High-Fidelity Certificate Inspector Modal ─── */}
      <AnimatePresence>
        {inspectingCert && (
          <CertificateModal
            cert={inspectingCert}
            isOpen={Boolean(inspectingCert)}
            onClose={() => setInspectingCert(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
