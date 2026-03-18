'use client';
import type { NodeDefinition } from '@/lib/types';

interface Props {
  nodeDefs: NodeDefinition[];
}

export default function NodePalette({ nodeDefs }: Props) {
  const onDragStart = (e: React.DragEvent, def: NodeDefinition) => {
    e.dataTransfer.setData('application/reactflow-type', def.type);
    e.dataTransfer.setData('application/reactflow-label', def.displayName);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="w-52 bg-white border-r border-gray-200 flex flex-col">
      <div className="px-4 py-3 border-b border-gray-200">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Nodes</p>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {nodeDefs.map(def => (
          <div
            key={def.type}
            draggable
            onDragStart={e => onDragStart(e, def)}
            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-300 cursor-grab active:cursor-grabbing transition-colors select-none"
          >
            <span className="text-xl">{def.icon}</span>
            <div>
              <p className="text-sm font-medium text-gray-800">{def.displayName}</p>
              <p className="text-xs text-gray-500 line-clamp-2">{def.description}</p>
            </div>
          </div>
        ))}
        {nodeDefs.length === 0 && (
          <p className="text-xs text-gray-400 text-center pt-4">Loading nodes…</p>
        )}
      </div>
    </div>
  );
}
