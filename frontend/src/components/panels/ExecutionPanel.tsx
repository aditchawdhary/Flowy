'use client';
import type { Execution } from '@/lib/types';

interface Props {
  execution: Execution | null;
  running: boolean;
}

const statusBadge: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700',
  running: 'bg-blue-100 text-blue-700',
  success: 'bg-green-100 text-green-700',
  failed: 'bg-red-100 text-red-700',
};

export default function ExecutionPanel({ execution, running }: Props) {
  if (!execution && !running) return null;

  return (
    <div className="h-52 border-t border-gray-200 bg-gray-50 flex flex-col">
      <div className="flex items-center gap-3 px-4 py-2 border-b border-gray-200 bg-white">
        <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
          Execution Log
        </span>
        {running && (
          <span className="flex items-center gap-1 text-xs text-blue-600">
            <span className="animate-spin">⟳</span> Running…
          </span>
        )}
        {execution && (
          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusBadge[execution.status]}`}>
            {execution.status}
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-2 font-mono text-xs">
        {execution?.results && Object.entries(execution.results).map(([nodeId, result]) => (
          <div key={nodeId} className="bg-white rounded border border-gray-200 p-2">
            <p className="font-semibold text-gray-600 mb-1">Node: {nodeId}</p>
            <pre className="whitespace-pre-wrap text-gray-700 text-[11px]">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        ))}
        {execution?.status === 'failed' && !execution.results && (
          <p className="text-red-500">Execution failed.</p>
        )}
      </div>
    </div>
  );
}
