import React, { useState, useEffect } from 'react';
import {
  Plus,
  Edit3,
  ExternalLink,
  Globe,
  FolderGit2,
  Check,
  X,
  AlertTriangle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { ensureAbsoluteUrl } from '../../utils/imageUtils';
import EditableText from '../EditableText';
import { PROJECT_STATUS_CONFIG, getEffectiveStatus } from './projectsData';

export default function ProjectDetailsOverlay({
  project,
  projectIndex = 0,
  isAdmin,
  isCurrent = true,
  addingSkillId,
  setAddingSkillId,
  newSkillText,
  setNewSkillText,
  editingUrl,
  setEditingUrl,
  urlDraft,
  setUrlDraft,
  handleConfirmInferred,
  handleUpdateField,
  handleCycleStatus,
  handleAddSkill,
  handleRemoveSkill,
  handleSaveUrl,
  onDeleteProject,
}) {
  const [expandedSkills, setExpandedSkills] = useState(false);

  useEffect(() => {
    setExpandedSkills(false);
  }, [project?.id]);

  const statusKey = getEffectiveStatus(project);
  const statusCfg = PROJECT_STATUS_CONFIG[statusKey] || PROJECT_STATUS_CONFIG['in-progress'];
  const IconComp = statusCfg.icon;
  const skillsList = project.skills || [];
  const hiddenMobileSkillsCount = Math.max(0, skillsList.length - 6);
  const formattedNumber = String(projectIndex + 1).padStart(2, '0');

  return (
    <div className="p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 h-full">
      <div className="flex flex-col">
        {/* Admin Inferred Review Banner */}
        {isAdmin && isCurrent && project.isInferred && (
          <div className="mb-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-700 dark:text-amber-300 text-xs font-mono backdrop-blur-md">
            <AlertTriangle size={13} className="text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="text-[11px] font-medium leading-tight">
              Details auto-detected from files. Please check &amp; confirm.
            </span>
            <button
              type="button"
              onClick={(e) => handleConfirmInferred(project.id, e)}
              className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-bold hover:bg-amber-300 transition-colors cursor-pointer shrink-0"
              title="Acknowledge and mark details as confirmed"
            >
              <CheckCircle2 size={11} /> Confirm
            </button>
          </div>
        )}

        {/* Header Row: Index + Category Tag + Status + Admin Delete */}
        <div className="flex items-center gap-2 mb-2.5 flex-wrap">
          <span className="font-mono text-xs font-bold text-slate-400 dark:text-slate-500 tabular-nums select-none">
            {formattedNumber}
          </span>

          <EditableText
            text={project.tag}
            isAdmin={isAdmin && isCurrent}
            placeholder="CATEGORY / TAG"
            onSave={(v) => handleUpdateField(project.id, 'tag', v)}
            className="text-xs font-mono uppercase tracking-wider text-sky-700 dark:text-sky-400 font-semibold"
          />

          <button
            type="button"
            onClick={isAdmin && isCurrent ? (e) => handleCycleStatus(project.id, statusKey, e) : undefined}
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border transition-colors select-none ${statusCfg.colorClass} ${
              isAdmin && isCurrent ? 'cursor-pointer hover:brightness-125 hover:border-sky-400 active:scale-95' : 'cursor-default'
            }`}
            title={
              isAdmin && isCurrent
                ? `Status: ${statusCfg.label} (Click to toggle: Deployed / In Progress / Confidential)`
                : `Status: ${statusCfg.label}`
            }
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusCfg.dotClass}`} />
            <IconComp size={11} className="shrink-0" />
            <span className="font-semibold">{statusCfg.label}</span>
            {isAdmin && isCurrent && (
              <span className="text-[9px] opacity-60 ml-0.5" title="Click to switch status">
                ⇄
              </span>
            )}
          </button>

          {isAdmin && isCurrent && onDeleteProject && (
            <button
              type="button"
              onClick={(e) => onDeleteProject(project.id, e)}
              className="ml-auto p-1.5 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/25 hover:bg-red-500/25 transition-colors cursor-pointer"
              title="Delete project"
              aria-label={`Delete ${project.title || 'project'}`}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>

        {/* Project Title */}
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white font-['Outfit'] tracking-tight mb-2.5 flex items-center gap-2 flex-wrap">
          <EditableText
            text={project.title}
            isAdmin={isAdmin && isCurrent}
            placeholder="Project Title"
            onSave={(v) => handleUpdateField(project.id, 'title', v)}
          />
        </h3>

        {/* Full Unclamped Description */}
        <div className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-4">
          <EditableText
            text={project.description}
            isAdmin={isAdmin && isCurrent}
            placeholder="Click to add project description..."
            multiline={true}
            onSave={(v) => handleUpdateField(project.id, 'description', v)}
          />
        </div>

        {/* Tech Stack Tags */}
        <div className="flex flex-wrap items-center gap-1.5">
          {skillsList.map((skill, sIdx) => {
            const hideOnMobile = !isAdmin && !expandedSkills && sIdx >= 6;
            return (
              <span
                key={sIdx}
                className={`${hideOnMobile ? 'hidden sm:inline-flex' : 'inline-flex'} px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-cyan-200 border border-slate-200 dark:border-white/[0.12] items-center gap-1.5`}
              >
                {skill}
                {isAdmin && isCurrent && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(project.id, skill)}
                    className="w-3.5 h-3.5 rounded-full bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-all cursor-pointer"
                    title={`Remove ${skill}`}
                  >
                    <X size={8} />
                  </button>
                )}
              </span>
            );
          })}

          {!isAdmin && hiddenMobileSkillsCount > 0 && (
            <button
              type="button"
              onClick={() => setExpandedSkills((prev) => !prev)}
              aria-expanded={expandedSkills}
              className="sm:hidden inline-flex items-center px-2.5 py-0.5 min-h-6 rounded-md text-[11px] font-mono bg-sky-100 dark:bg-sky-500/20 text-sky-800 dark:text-sky-200 border border-sky-300 dark:border-sky-400/40 hover:bg-sky-200 dark:hover:bg-sky-500/30 transition-colors cursor-pointer"
            >
              {expandedSkills ? 'Show less' : `+${hiddenMobileSkillsCount} more`}
            </button>
          )}

          {/* Admin: Add skill inline */}
          {isAdmin && isCurrent && addingSkillId !== project.id && (
            <button
              type="button"
              onClick={() => {
                setAddingSkillId(project.id);
                setNewSkillText('');
              }}
              className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-sky-100 dark:bg-cyan-500/20 text-sky-800 dark:text-cyan-300 border border-sky-300 dark:border-cyan-500/40 border-dashed inline-flex items-center gap-1 hover:bg-sky-200 dark:hover:bg-cyan-500/30 transition-colors cursor-pointer"
            >
              <Plus size={10} /> Add Skill
            </button>
          )}

          {isAdmin && isCurrent && addingSkillId === project.id && (
            <form
              className="inline-flex items-center gap-1"
              onSubmit={(e) => {
                e.preventDefault();
                handleAddSkill(project.id);
              }}
            >
              <input
                type="text"
                value={newSkillText}
                onChange={(e) => setNewSkillText(e.target.value)}
                placeholder="Skill name"
                className="px-2 py-0.5 rounded-md bg-white dark:bg-slate-950/80 border border-sky-500 dark:border-cyan-400 text-slate-900 dark:text-white text-[11px] font-mono outline-none w-24"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setAddingSkillId(null);
                    setNewSkillText('');
                  }
                }}
              />
              <button type="submit" className="p-0.5 text-emerald-600 dark:text-green-400 hover:brightness-110 cursor-pointer">
                <Check size={11} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setAddingSkillId(null);
                  setNewSkillText('');
                }}
                className="p-0.5 text-red-600 dark:text-red-400 hover:brightness-110 cursor-pointer"
              >
                <X size={11} />
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Action Links Row: Live Demo & Source Code */}
      <div className="pt-4 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center gap-2.5">
        {/* Live Demo URL */}
        {isAdmin && isCurrent ? (
          editingUrl?.projectId === project.id && editingUrl?.field === 'demo' ? (
            <form
              className="inline-flex items-center gap-1 bg-slate-950/90 p-1 rounded-lg border border-emerald-400"
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveUrl(project.id, 'demoUrl');
              }}
            >
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://..."
                className="px-2 py-0.5 rounded bg-transparent text-white text-xs outline-none w-48 font-mono"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditingUrl(null);
                    setUrlDraft('');
                  }
                }}
              />
              <button type="submit" className="p-0.5 text-green-400 hover:text-green-300 cursor-pointer">
                <Check size={12} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingUrl(null);
                  setUrlDraft('');
                }}
                className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
              >
                <X size={12} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingUrl({ projectId: project.id, field: 'demo' });
                setUrlDraft(project.demoUrl || '');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/20 border border-emerald-300 dark:border-emerald-500/40 border-dashed hover:bg-emerald-100 dark:hover:bg-emerald-500/30 transition-all cursor-pointer"
              title="Click to edit Demo URL"
            >
              <Globe size={13} />
              <span>{project.demoUrl ? 'Live Demo' : 'Set Demo URL'}</span>
              <Edit3 size={10} className="opacity-70" />
            </button>
          )
        ) : project.demoUrl ? (
          <a
            href={ensureAbsoluteUrl(project.demoUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold font-mono bg-sky-600 dark:bg-sky-400 text-white dark:text-slate-950 hover:bg-sky-700 dark:hover:bg-sky-300 transition-colors cursor-pointer active:scale-95"
            title="Open Live Demo"
          >
            <Globe size={13} />
            <span>Live Demo</span>
            <ExternalLink size={11} />
          </a>
        ) : null}

        {/* GitHub Source URL */}
        {isAdmin && isCurrent ? (
          editingUrl?.projectId === project.id && editingUrl?.field === 'github' ? (
            <form
              className="inline-flex items-center gap-1 bg-slate-950/90 p-1 rounded-lg border border-sky-400"
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveUrl(project.id, 'githubUrl');
              }}
            >
              <input
                type="url"
                value={urlDraft}
                onChange={(e) => setUrlDraft(e.target.value)}
                placeholder="https://github.com/..."
                className="px-2 py-0.5 rounded bg-transparent text-white text-xs outline-none w-48 font-mono"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditingUrl(null);
                    setUrlDraft('');
                  }
                }}
              />
              <button type="submit" className="p-0.5 text-green-400 hover:text-green-300 cursor-pointer">
                <Check size={12} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingUrl(null);
                  setUrlDraft('');
                }}
                className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
              >
                <X size={12} />
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingUrl({ projectId: project.id, field: 'github' });
                setUrlDraft(project.githubUrl || '');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-500/20 border border-sky-300 dark:border-sky-500/40 border-dashed hover:bg-sky-100 dark:hover:bg-sky-500/30 transition-colors cursor-pointer"
              title="Click to edit GitHub URL"
            >
              <FolderGit2 size={13} />
              <span>{project.githubUrl ? 'Source Code' : 'Set Repo URL'}</span>
              <Edit3 size={10} className="opacity-70" />
            </button>
          )
        ) : project.githubUrl ? (
          <a
            href={ensureAbsoluteUrl(project.githubUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono bg-slate-100 dark:bg-white/[0.06] text-slate-800 dark:text-slate-200 border border-slate-300 dark:border-white/[0.14] hover:border-sky-500 dark:hover:border-sky-400/50 hover:text-sky-700 dark:hover:text-sky-200 transition-colors cursor-pointer active:scale-95"
            title="View Source Code"
          >
            <FolderGit2 size={13} />
            <span>Source Code</span>
            <ExternalLink size={10} className="opacity-70" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
