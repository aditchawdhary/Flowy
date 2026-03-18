'use client';
import type { WorkflowSummary } from '@/lib/types';

interface Props {
  workflows: WorkflowSummary[];
  activeId?: string;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
}

export default function Sidebar({ workflows, activeId, onSelect, onCreate, onDelete }: Props) {
  return (
    <div className="w-60 bg-sidebar text-white flex flex-col">
      <div className="px-4 py-4 border-b border-white/10">
        <div className="flex items-center gap-2 mb-4">
          <span className="text-2xl font-bold text-accent">⚡</span>
          <span className="text-lg font-bold">n8n clone</span>
        </div>
        <button
          onClick={onCreate}
          className="w-full bg-accent hover:bg-red-500 text-white text-sm font-semibold py-2 rounded-lg transition-colors"
        >
          + New Workflow
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-2">
        {workflows.length === 0 && (
          <p className="text-xs text-white/40 text-center pt-6">No workflows yet</p>
        )}
        {workflows.map(wf => (
          <div
            key={wf.id}
            onClick={() => onSelect(wf.id)}
            className={`group flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors ${
              wf.id === activeId ? 'bg-white/10' : 'hover:bg-white/5'
            }`}
          >
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{wf.name}</p>
              <p className="text-[11px] text-white/40">
                {new Date(wf.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <button
              onClick={e => { e.stopPropagation(); onDelete(wf.id); }}
              className="opacity-0 group-hover:opacity-100 text-white/40 hover:text-red-400 text-xs ml-2 transition-all"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
