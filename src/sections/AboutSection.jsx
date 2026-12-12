import React, { useState } from 'react';
import {
  Terminal,
  Smartphone,
  Cloud,
  Layers,
  ArrowRight,
  Plus,
  X,
} from 'lucide-react';
import EditableText from '../components/EditableText';
import { AboutScaffold } from '../components/common/LoadingScaffold';
import CryoSpotlightCard from '../components/common/CryoSpotlightCard';
import MagneticButton from '../components/MagneticButton';

// Predefined statuses the admin can cycle through
const STATUS_OPTIONS = [
  { label: 'Open to Work', available: true },
  { label: 'Open to Freelance', available: true },
  { label: 'Currently Employed', available: false },
  { label: 'Not Available', available: false },
];

export default function AboutSection({ config, isAdmin, onUpdateConfig, onNavigateContact, isLoading = false }) {
  // Admin-only state for inline skill adding (keep hooks above early return)
  const [addingTo, setAddingTo] = useState(null);
  const [newSkillText, setNewSkillText] = useState('');

  if (isLoading || !config) {
    return (
      <section className="section-viewport" id="about-section">
        <div className="section-content max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-10 my-auto flex flex-col justify-center items-center">
          <AboutScaffold />
        </div>
      </section>
    );
  }

  // ── Config-driven content ──────────────────────────────────────────────
  const headline = config?.aboutTitle || "Software Developer";
  const paragraph = config?.aboutText1 
    ? (config.aboutText2 ? `${config.aboutText1}\n\n${config.aboutText2}` : config.aboutText1)
    : "I am a Computer Engineering graduate specializing in Software Development. I work with React for web front-ends and Flutter for cross-platform mobile applications.";

  const status = config?.aboutStatus || 'Open to Work';
  const statusOption = STATUS_OPTIONS.find(s => s.label === status);
  const isAvailable = statusOption?.available ?? true;

  // Skill arrays from config (calibrated to keep Three.js & Konva.js cleanly)
  const rawSoftware = config?.aboutSoftwareSkills || ['React', 'TypeScript', 'Three.js', 'Konva.js', 'Tailwind CSS', 'Vite'];
  const softwareSkills = rawSoftware.filter(s => s !== 'React Three Fiber' && s !== 'C#');
  const mobileSkills = config?.aboutMobileSkills || ['React Native', 'Expo', 'Flutter', 'Dart', 'Cross-Platform Architecture', 'PWA'];
  const cloudSkills = config?.aboutCloudSkills || ['Supabase', 'PostgreSQL', 'Firebase', 'Row Level Security', 'Vercel', 'Realtime Sync'];
  const rawDesign = config?.aboutDesignSkills || ['Figma', 'UI/UX Design', 'Framer Motion', 'Design Systems', 'Git / CI/CD'];
  const designSkills = rawDesign.filter(s => s !== '3D Graphics' && s !== 'Canvas Confetti');

  // ── Status cycling (admin only) ────────────────────────────────────────
  const cycleStatus = () => {
    const currentIndex = STATUS_OPTIONS.findIndex(s => s.label === status);
    const nextIndex = (currentIndex + 1) % STATUS_OPTIONS.length;
    onUpdateConfig?.('aboutStatus', STATUS_OPTIONS[nextIndex].label);
  };

  // ── Skill management (admin only) ──────────────────────────────────────
  const handleAddSkill = (configKey, currentSkills) => {
    const trimmed = newSkillText.trim();
    if (trimmed && !currentSkills.includes(trimmed)) {
      onUpdateConfig?.(configKey, [...currentSkills, trimmed]);
    }
    setNewSkillText('');
    setAddingTo(null);
  };

  const handleRemoveSkill = (configKey, currentSkills, skillToRemove) => {
    onUpdateConfig?.(configKey, currentSkills.filter(s => s !== skillToRemove));
  };

  // ── Reusable capability card renderer ─────────────────────────────────
  const renderSkillCard = (icon, title, skills, configKey) => (
    <CryoSpotlightCard className="stellar-reveal relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-white/[0.08] bg-white/95 dark:bg-slate-900/75 backdrop-blur-xl p-5 flex flex-col justify-start gap-3.5 shadow-xs dark:shadow-[0_8px_28px_rgba(0,0,0,0.28)] hover:border-sky-300 dark:hover:border-cyan-400/35 transition-colors duration-250">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-cyan-500/10 border border-sky-200 dark:border-cyan-400/25 flex items-center justify-center text-sky-700 dark:text-cyan-300 shrink-0">
          {React.cloneElement(icon, { size: 16 })}
        </div>
        <h3 className="font-bold text-base text-slate-900 dark:text-white font-['Outfit'] tracking-tight">
          {title}
        </h3>
      </div>

      {/* Skill Tags */}
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => (
          <span
            key={skill}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-white/[0.05] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-white/[0.09] inline-flex items-center gap-1.5 transition-colors duration-200 ${
              isAdmin
                ? 'hover:border-red-400/40 hover:bg-red-500/10'
                : 'hover:text-sky-700 dark:hover:text-cyan-300 hover:border-sky-300 dark:hover:border-cyan-400/40'
            }`}
          >
            <span>{skill}</span>
            {isAdmin && (
              <button
                type="button"
                onClick={() => handleRemoveSkill(configKey, skills, skill)}
                className="w-3.5 h-3.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-colors duration-150 cursor-pointer shrink-0 ml-0.5"
                title={`Remove ${skill}`}
                aria-label={`Remove ${skill}`}
              >
                <X size={8} />
              </button>
            )}
          </span>
        ))}

        {/* Admin: Add skill button */}
        {isAdmin && addingTo !== configKey && (
          <button
            type="button"
            onClick={() => { setAddingTo(configKey); setNewSkillText(''); }}
            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/30 border-dashed inline-flex items-center gap-1 hover:bg-sky-200 dark:hover:bg-cyan-500/20 transition-colors cursor-pointer"
          >
            <Plus size={10} /> Add
          </button>
        )}

        {/* Admin: Inline input for new skill */}
        {isAdmin && addingTo === configKey && (
          <form
            onSubmit={(e) => { e.preventDefault(); handleAddSkill(configKey, skills); }}
            className="inline-flex items-center gap-1"
          >
            <input
              type="text"
              value={newSkillText}
              onChange={(e) => setNewSkillText(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') { setAddingTo(null); setNewSkillText(''); } }}
              autoFocus
              placeholder="Skill name"
              className="px-2.5 py-1 rounded-lg text-xs font-medium bg-white dark:bg-slate-950/80 text-slate-900 dark:text-white border border-sky-500 outline-none w-28 placeholder:text-slate-400 shadow-sm"
            />
            <button
              type="submit"
              className="px-2 py-1 rounded-lg text-[11px] bg-sky-600 dark:bg-cyan-500/20 text-white dark:text-cyan-300 border border-sky-600 dark:border-cyan-500/40 hover:bg-sky-700 cursor-pointer font-bold"
              title="Press Enter to add"
            >
              ↵
            </button>
            <button
              type="button"
              onClick={() => { setAddingTo(null); setNewSkillText(''); }}
              className="px-1.5 py-1 rounded-lg text-xs bg-slate-100 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 border border-slate-300 dark:border-white/[0.06] hover:text-slate-900 cursor-pointer"
              title="Cancel"
            >
              <X size={10} />
            </button>
          </form>
        )}
      </div>
    </CryoSpotlightCard>
  );

  // ── Render ─────────────────────────────────────────────────────────────
  return (
    <section className="section-viewport" id="about-section">
      <div className="section-content max-w-6xl mx-auto px-4 sm:px-8 w-full py-10 lg:py-16">
        {/* ─── Editorial Section Header Row ──────────────────────────── */}
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8 lg:mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold tracking-wider uppercase bg-sky-100 dark:bg-cyan-500/10 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/25 mb-3">
              <span className="w-1.5 h-1.5 rotate-45 bg-sky-600 dark:bg-cyan-400" aria-hidden="true" />
              <span>01 / About</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white font-['Outfit'] dark:drop-shadow-[0_2px_12px_rgba(5,8,17,0.9)]">
              Background &amp; Engineering Stack
            </h2>
          </div>

          {/* Availability Badge (Admin Clicks to Cycle) */}
          {isAdmin ? (
            <button
              type="button"
              onClick={cycleStatus}
              title={`Click to change status • Current: ${status}`}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer backdrop-blur-md shadow-sm ${
                isAvailable
                  ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-slate-950/80 border-emerald-200 dark:border-emerald-400/45 hover:bg-emerald-100'
                  : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-slate-950/80 border-amber-200 dark:border-amber-400/45 hover:bg-amber-100'
              }`}
            >
              <span className={`w-2 h-2 rotate-45 shrink-0 ${isAvailable ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'}`} aria-hidden="true" />
              <span>{status}</span>
            </button>
          ) : (
            <span
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md shadow-sm ${
                isAvailable
                  ? 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-slate-950/80 border-emerald-200 dark:border-emerald-400/45'
                  : 'text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-slate-950/80 border-amber-200 dark:border-amber-400/45'
              }`}
            >
              <span className={`w-2 h-2 rotate-45 shrink-0 ${isAvailable ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-amber-500 dark:bg-amber-400'}`} aria-hidden="true" />
              <span>{status}</span>
            </span>
          )}
        </div>

        {/* ─── Asymmetric 2-Column Editorial Split ────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-stretch">
          {/* Left Narrative Column */}
          <CryoSpotlightCard className="stellar-reveal lg:col-span-5 relative overflow-hidden rounded-2xl lg:rounded-3xl border border-slate-200/90 dark:border-white/[0.10] bg-white/95 dark:bg-slate-900/80 backdrop-blur-xl p-5 sm:p-7 flex flex-col justify-between gap-6 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.07),0_4px_12px_rgba(15,23,42,0.03)] dark:shadow-[0_12px_36px_rgba(0,0,0,0.35)] transition-colors duration-250">
            <div className="flex flex-col gap-4">
              <h3 className="text-2xl sm:text-[1.75rem] font-extrabold tracking-tight text-slate-900 dark:text-white font-['Outfit'] leading-tight">
                <EditableText
                  text={headline}
                  isAdmin={isAdmin}
                  onSave={(v) => onUpdateConfig?.('aboutTitle', v)}
                />
              </h3>

              <div className="text-slate-700 dark:text-slate-300 text-sm sm:text-[0.95rem] leading-relaxed font-normal">
                <EditableText
                  text={paragraph}
                  isAdmin={isAdmin}
                  multiline={true}
                  onSave={(v) => onUpdateConfig?.({ aboutText1: v, aboutText2: '' })}
                />
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-4">
              <MagneticButton
                type="button"
                onClick={onNavigateContact}
                className="btn-primary group cursor-pointer text-xs sm:text-sm py-2.5 px-6 font-semibold"
              >
                Let&apos;s Connect
                <ArrowRight size={14} className="ml-1.5 group-hover:translate-x-1 transition-transform duration-200" aria-hidden="true" />
              </MagneticButton>
            </div>
          </CryoSpotlightCard>

          {/* Right Capabilities 2x2 Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 h-full">
            {renderSkillCard(<Terminal size={16} />, 'Software', softwareSkills, 'aboutSoftwareSkills')}
            {renderSkillCard(<Smartphone size={16} />, 'Mobile', mobileSkills, 'aboutMobileSkills')}
            {renderSkillCard(<Cloud size={16} />, 'Cloud', cloudSkills, 'aboutCloudSkills')}
            {renderSkillCard(<Layers size={16} />, 'Design & Workflow', designSkills, 'aboutDesignSkills')}
          </div>
        </div>
      </div>
    </section>
  );
}
