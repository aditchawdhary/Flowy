'use client';
import type { Node } from 'reactflow';
import type { NodeDefinition, WorkflowNodeData } from '@/lib/types';

interface Props {
  node: Node<WorkflowNodeData> | null;
  nodeDefs: NodeDefinition[];
  onParamChange: (nodeId: string, key: string, value: string) => void;
  onClose: () => void;
}

export default function NodeConfigPanel({ node, nodeDefs, onParamChange, onClose }: Props) {
  if (!node) return null;

  const def = nodeDefs.find(d => d.type === node.data.nodeType);

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col shadow-lg">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <span className="text-lg">{def?.icon ?? '📦'}</span>
          <span className="font-semibold text-gray-800">{def?.displayName ?? node.data.nodeType}</span>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">
          ×
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {def?.description && (
          <p className="text-xs text-gray-500">{def.description}</p>
        )}

        {(def?.properties ?? []).map(prop => (
          <div key={prop.name}>
            <label className="block text-xs font-semibold text-gray-600 mb-1">
              {prop.displayName}
              {prop.required && <span className="text-red-400 ml-1">*</span>}
            </label>
            <input
              type="text"
              value={(node.data.params[prop.name] as string) ?? ''}
              placeholder={prop.placeholder}
              onChange={e => onParamChange(node.id, prop.name, e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
            />
            {prop.description && (
              <p className="text-[11px] text-gray-400 mt-1">{prop.description}</p>
            )}
          </div>
        ))}

        {!def && (
          <p className="text-xs text-gray-400">No configuration available for this node type.</p>
        )}
      </div>
    </div>
  );
}
