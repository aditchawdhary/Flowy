'use client';
import { Handle, Position, type NodeProps } from 'reactflow';
import type { WorkflowNodeData } from '@/lib/types';

const statusColors: Record<string, string> = {
  idle: '#d1d5db',
  running: '#f59e0b',
  success: '#10b981',
  failed: '#ef4444',
};

export default function CustomNode({ data, selected }: NodeProps<WorkflowNodeData>) {
  const ring = statusColors[data.status ?? 'idle'];

  return (
    <div
      style={{ borderColor: selected ? '#ff6d5a' : ring }}
      className="bg-white rounded-xl shadow-md border-2 min-w-[160px] cursor-pointer transition-all"
    >
      <Handle type="target" position={Position.Left} className="!bg-gray-400" />

      <div className="px-4 py-3">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-lg">{data.label.startsWith('🐳') ? '🐳' : '📦'}</span>
          <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {data.nodeType}
          </span>
        </div>
        <div className="text-sm font-medium text-gray-800 truncate max-w-[140px]">
          {data.label}
        </div>
        {data.status && data.status !== 'idle' && (
          <div
            className="mt-1 text-[10px] font-semibold uppercase"
            style={{ color: ring }}
          >
            {data.status}
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="!bg-gray-400" />
    </div>
  );
}
