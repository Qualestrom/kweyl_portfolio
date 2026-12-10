import React from 'react';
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
} from 'lucide-react';
import { ensureAbsoluteUrl } from '../../utils/imageUtils';
import EditableText from '../EditableText';
import { PROJECT_STATUS_CONFIG, getEffectiveStatus } from './projectsData';

export default function ProjectDetailsOverlay({
  project,
  isAdmin,
  isCurrent,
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
}) {
  const statusKey = getEffectiveStatus(project);
  const statusCfg = PROJECT_STATUS_CONFIG[statusKey] || PROJECT_STATUS_CONFIG['in-progress'];
  const IconComp = statusCfg.icon;

  return (
    <div
      className="absolute bottom-0 left-0 right-0 p-5 sm:p-7 md:p-8 z-20 flex flex-col justify-end max-w-3xl max-h-[85%]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Inferred Review Banner */}
      {isAdmin && isCurrent && project.isInferred && (
        <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono backdrop-blur-md shadow-md">
          <AlertTriangle size={13} className="text-amber-400 shrink-0" />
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

      {/* Project Tag & Status Badge Row */}
      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
        <EditableText
          text={project.tag}
          isAdmin={isAdmin && isCurrent}
          placeholder="CATEGORY / TAG"
          onSave={(v) => handleUpdateField(project.id, 'tag', v)}
          className="text-xs font-mono uppercase tracking-wider text-sky-400 font-semibold drop-shadow-sm"
        />

        <span className="text-slate-500 text-xs select-none">•</span>

        {/* Project Status Badge */}
        <button
          type="button"
          onClick={isAdmin && isCurrent ? (e) => handleCycleStatus(project.id, statusKey, e) : undefined}
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border backdrop-blur-md transition-colors select-none ${statusCfg.colorClass} ${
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
      </div>

      {/* Project Title */}
      <h3 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-white font-['Outfit'] tracking-tight mb-2 flex items-center gap-2 flex-wrap">
        <EditableText
          text={project.title}
          isAdmin={isAdmin && isCurrent}
          placeholder="Project Title"
          onSave={(v) => handleUpdateField(project.id, 'title', v)}
        />
      </h3>

      {/* Project Description */}
      <div className={`text-slate-200/95 text-xs sm:text-sm leading-relaxed mb-3 max-w-2xl drop-shadow-sm ${isAdmin && isCurrent ? '' : 'line-clamp-3 sm:line-clamp-4'}`}>
        <EditableText
          text={project.description}
          isAdmin={isAdmin && isCurrent}
          placeholder="Click to add project description..."
          multiline={true}
          onSave={(v) => handleUpdateField(project.id, 'description', v)}
        />
      </div>

      {/* Skills Tags List */}
      <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
        {(project.skills || []).map((skill, sIdx) => (
          <span
            key={sIdx}
            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-white/[0.08] text-cyan-200 border border-white/[0.12] backdrop-blur-md inline-flex items-center gap-1.5 shadow-sm"
          >
            {skill}
            {isAdmin && isCurrent && (
              <button
                type="button"
                onClick={() => handleRemoveSkill(project.id, skill)}
                className="w-3.5 h-3.5 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center hover:bg-red-500/40 transition-all cursor-pointer"
                title={`Remove ${skill}`}
              >
                <X size={8} />
              </button>
            )}
          </span>
        ))}

        {/* Admin: Add skill inline */}
        {isAdmin && isCurrent && addingSkillId !== project.id && (
          <button
            type="button"
            onClick={() => {
              setAddingSkillId(project.id);
              setNewSkillText('');
            }}
            className="px-2.5 py-0.5 rounded-md text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 border-dashed inline-flex items-center gap-1 hover:bg-cyan-500/30 transition-colors cursor-pointer backdrop-blur-md"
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
              className="px-2 py-0.5 rounded-md bg-slate-950/80 border border-cyan-400 text-white text-[11px] font-mono outline-none w-24 backdrop-blur-md"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setAddingSkillId(null);
                  setNewSkillText('');
                }
              }}
            />
            <button type="submit" className="p-0.5 text-green-400 hover:text-green-300 cursor-pointer">
              <Check size={11} />
            </button>
            <button
              type="button"
              onClick={() => {
                setAddingSkillId(null);
                setNewSkillText('');
              }}
              className="p-0.5 text-red-400 hover:text-red-300 cursor-pointer"
            >
              <X size={11} />
            </button>
          </form>
        )}
      </div>

      {/* Action Link Pills: Live Demo & GitHub Code */}
      <div className="flex flex-wrap items-center gap-2.5">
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono text-emerald-300 bg-emerald-500/20 border border-emerald-500/40 border-dashed hover:bg-emerald-500/30 transition-all cursor-pointer backdrop-blur-md"
              title="Click to edit Demo URL"
            >
              <Globe size={13} />
              <span>{project.demoUrl ? 'Live Demo' : 'Set Demo URL'}</span>
              <Edit3 size={10} className="text-emerald-400/70" />
            </button>
          )
        ) : project.demoUrl ? (
          <a
            href={ensureAbsoluteUrl(project.demoUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-semibold font-mono text-slate-950 bg-sky-400 hover:bg-sky-300 transition-colors cursor-pointer active:scale-95"
            title="Open Live Demo"
          >
            <Globe size={13} />
            <span>Live Demo</span>
            <ExternalLink size={11} />
          </a>
        ) : null}

        {/* GitHub Code URL */}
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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-mono text-sky-300 bg-sky-500/20 border border-sky-500/40 border-dashed hover:bg-sky-500/30 transition-colors cursor-pointer backdrop-blur-md"
              title="Click to edit GitHub URL"
            >
              <FolderGit2 size={13} />
              <span>{project.githubUrl ? 'Source Code' : 'Set Repo URL'}</span>
              <Edit3 size={10} className="text-sky-400/70" />
            </button>
          )
        ) : project.githubUrl ? (
          <a
            href={ensureAbsoluteUrl(project.githubUrl)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono text-slate-200 bg-white/[0.08] border border-white/[0.15] hover:border-sky-400/50 hover:bg-sky-500/20 hover:text-sky-200 transition-colors cursor-pointer backdrop-blur-md active:scale-95"
            title="View Source Code"
          >
            <FolderGit2 size={13} />
            <span>Source Code</span>
            <ExternalLink size={10} className="text-slate-400" />
          </a>
        ) : null}
      </div>
    </div>
  );
}
