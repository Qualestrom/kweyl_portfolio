import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Plus, Award } from 'lucide-react';
import { supabase, isSupabaseConfigured, uploadToSupabaseStorage } from '../supabase';
import { resolveAssetUrl } from '../utils/imageUtils';
import { isPdfFile, renderPdfFirstPageToImage, extractPdfCertificateMetadata } from '../utils/pdfUtils';
import { CertificatesScaffold } from './common/LoadingScaffold';
import { useReportMilestone } from '../context/DataLoaderContext';
import { FALLBACK_CERTIFICATES } from './certificates/certificatesData';
import CertificateModal from './certificates/CertificateModal';
import LandscapeCarouselCard from './certificates/LandscapeCarouselCard';

export default function CertificatesCarousel({ isAdmin = false }) {
  const reportMilestone = useReportMilestone();

  const [certificates, setCertificates] = useState(() => {
    try {
      const cached = localStorage.getItem('portfolio_certificates');
      return cached ? JSON.parse(cached) : FALLBACK_CERTIFICATES;
    } catch (_) {
      return FALLBACK_CERTIFICATES;
    }
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState({});

  // Admin inline URL edit state
  const [editingUrlId, setEditingUrlId] = useState(null);
  const [urlDraft, setUrlDraft] = useState('');

  // Crystalline Document Inspector Modal state
  const [inspectingCert, setInspectingCert] = useState(null);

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
              const list = data.map((d) => ({
                ...d,
                imageUrl: resolveAssetUrl(d.imageUrl),
                pdfUrl: resolveAssetUrl(d.pdfUrl),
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
    return () => {
      isMounted = false;
    };
  }, [reportMilestone]);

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
    setCertificates((prev) => [...prev, created]);
  };

  const handleUpdateField = async (id, field, value) => {
    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );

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

    setCertificates((prev) => prev.filter((c) => c.id !== id));
  };

  // Upload either PDF document or Image File with Smart Metadata Scanning
  const handleUploadDocument = async (certId, file) => {
    if (!file) return;
    const isPdf = isPdfFile(file);

    setUploading((prev) => ({
      ...prev,
      [certId]: isPdf ? 'Scanning PDF text...' : 'Uploading image...',
    }));

    try {
      if (isSupabaseConfigured && supabase) {
        const currentCert = certificates.find((c) => c.id === certId);
        if (isPdf) {
          const metadata = await extractPdfCertificateMetadata(file);
          setUploading((prev) => ({ ...prev, [certId]: 'Rendering preview...' }));
          const { blob: imageBlob } = await renderPdfFirstPageToImage(file, 2.0);

          setUploading((prev) => ({ ...prev, [certId]: 'Saving to Supabase...' }));
          const { publicUrl: imgUrl } = await uploadToSupabaseStorage(
            `certificates/${certId}`,
            imageBlob,
            `thumb-${Date.now()}.webp`
          );
          const { publicUrl: pdfUrl } = await uploadToSupabaseStorage(
            `certificates/${certId}`,
            file
          );

          const updatePayload = {
            title: metadata.title || currentCert?.title || 'Verified Credential',
            issuer: metadata.issuer || currentCert?.issuer || 'Official Accreditation',
            date: metadata.date || currentCert?.date || '',
            imageUrl: imgUrl,
            pdfUrl,
            ...(currentCert && !currentCert.verifyUrl ? { verifyUrl: pdfUrl } : {}),
          };

          const { error: updateErr } = await supabase
            .from('certificates')
            .update(updatePayload)
            .eq('id', certId);
          if (updateErr) {
            await supabase.from('certificates').upsert({ id: certId, ...updatePayload });
          }
          setCertificates((prev) => {
            const next = prev.map((c) => (c.id === certId ? { ...c, ...updatePayload } : c));
            try {
              localStorage.setItem('portfolio_certificates', JSON.stringify(next));
            } catch (_) {}
            return next;
          });
          return;
        } else {
          setUploading((prev) => ({ ...prev, [certId]: 'Saving image to Supabase...' }));
          const { publicUrl: imgUrl } = await uploadToSupabaseStorage(
            `certificates/${certId}`,
            file
          );
          const { error: updateErr } = await supabase
            .from('certificates')
            .update({ imageUrl: imgUrl })
            .eq('id', certId);
          if (updateErr) {
            await supabase.from('certificates').upsert({
              id: certId,
              title: currentCert?.title || 'Verified Credential',
              issuer: currentCert?.issuer || 'Official Accreditation',
              date: currentCert?.date || '',
              imageUrl: imgUrl,
            });
          }
          setCertificates((prev) => {
            const next = prev.map((c) => (c.id === certId ? { ...c, imageUrl: imgUrl } : c));
            try {
              localStorage.setItem('portfolio_certificates', JSON.stringify(next));
            } catch (_) {}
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
      setUploading((prev) => ({ ...prev, [certId]: false }));
    }
  };

  const handleRemoveDocument = async (certId, e) => {
    e?.stopPropagation?.();
    if (!window.confirm('Remove document / image for this certificate?')) return;
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase
          .from('certificates')
          .update({
            imageUrl: '',
            pdfUrl: '',
          })
          .eq('id', certId);
      }
      setCertificates((prev) =>
        prev.map((c) => (c.id === certId ? { ...c, imageUrl: '', pdfUrl: '' } : c))
      );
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
    <div className="w-full py-6 sm:py-10">
      {/* ─── Editorial Section Header ─── */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8 lg:mb-10">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/25 mb-3">
            <span className="w-1.5 h-1.5 rotate-45 bg-sky-600 dark:bg-cyan-400" aria-hidden="true" />
            <Award size={12} className="text-sky-700 dark:text-cyan-400" aria-hidden="true" />
            <span>03 / Credentials</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-['Outfit'] dark:drop-shadow-[0_2px_12px_rgba(5,8,17,0.9)]">
              Verified Certifications
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-800 dark:text-slate-300 bg-slate-100 dark:bg-white/[0.06] border border-slate-300 dark:border-white/[0.12] px-2.5 py-0.5 rounded-full font-bold">
              {String(certificates.length).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Admin Actions */}
        {isAdmin && (
          <div className="flex items-center gap-2 flex-wrap">
            {certificates.length > 0 && certificates[0].id === '1' && (
              <button
                type="button"
                onClick={handlePushDefaults}
                className="px-3 py-1.5 rounded-xl text-xs font-mono bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-colors cursor-pointer font-semibold"
              >
                Push to Supabase DB
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenAdd}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-300 border border-sky-300 dark:border-sky-500/40 hover:bg-sky-200 dark:hover:bg-sky-500/30 transition-colors cursor-pointer shadow-sm"
              title="Add new certificate"
            >
              <Plus size={13} /> Add Credential
            </button>
          </div>
        )}
      </div>

      {/* ─── Responsive 3-Column Credentials Grid ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {certificates.map((cert, idx) => (
          <LandscapeCarouselCard
            key={cert.id || idx}
            cert={cert}
            isActive={true}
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
            onInspect={setInspectingCert}
          />
        ))}
      </div>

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
