'use client';
import { useCallback, useState } from 'react';
import { addEdge, applyEdgeChanges, applyNodeChanges, type Connection, type Edge, type Node, type OnEdgesChange, type OnNodesChange } from 'reactflow';
import { useWorkflows } from '@/hooks/useWorkflows';
import { useExecution } from '@/hooks/useExecution';
import { useNodeDefinitions } from '@/hooks/useNodeDefinitions';
import Sidebar from './Sidebar';
import WorkflowCanvas from '../canvas/WorkflowCanvas';
import NodePalette from '../canvas/NodePalette';
import NodeConfigPanel from '../panels/NodeConfigPanel';
import ExecutionPanel from '../panels/ExecutionPanel';
import type { WorkflowGraph, WorkflowNodeData } from '@/lib/types';

const emptyGraph: WorkflowGraph = { nodes: [], edges: [] };

export default function AppShell() {
  const { list, active, load, create, save, remove } = useWorkflows();
  const { execution, running, execute } = useExecution();
  const nodeDefs = useNodeDefinitions();

  const [graph, setGraph] = useState<WorkflowGraph>(emptyGraph);
  const [selectedNode, setSelectedNode] = useState<Node<WorkflowNodeData> | null>(null);
  const [newName, setNewName] = useState('');
  const [showNameModal, setShowNameModal] = useState(false);

  // Sync graph when a workflow is loaded
  const handleLoad = useCallback(async (id: string) => {
    await load(id);
    const wf = list.find(w => w.id === id);
    if (wf) {
      const full = await import('@/lib/api').then(m => m.api.workflows.get(id));
      setGraph(full.nodes ?? emptyGraph);
    }
    setSelectedNode(null);
  }, [load, list]);

  const handleCreate = () => setShowNameModal(true);

  const handleConfirmCreate = async () => {
    if (!newName.trim()) return;
    await create(newName.trim());
    setGraph(emptyGraph);
    setSelectedNode(null);
    setNewName('');
    setShowNameModal(false);
  };

  const handleSave = async () => {
    await save(graph);
  };

  const handleExecute = async () => {
    if (!active) return;
    await save(graph);
    await execute(active.id);
  };

  // React Flow handlers
  const onNodesChange: OnNodesChange = useCallback(changes => {
    setGraph(g => ({ ...g, nodes: applyNodeChanges(changes, g.nodes) as Node<WorkflowNodeData>[] }));
  }, []);

  const onEdgesChange: OnEdgesChange = useCallback(changes => {
    setGraph(g => ({ ...g, edges: applyEdgeChanges(changes, g.edges) }));
  }, []);

  const onConnect = useCallback((connection: Connection | Edge) => {
    setGraph(g => ({ ...g, edges: addEdge(connection, g.edges) }));
  }, []);

  const onGraphChange = useCallback((nodes: Node<WorkflowNodeData>[], edges: Edge[]) => {
    setGraph({ nodes, edges });
  }, []);

  const onNodeClick = useCallback((node: Node<WorkflowNodeData>) => {
    setSelectedNode(node);
  }, []);

  const onParamChange = useCallback((nodeId: string, key: string, value: string) => {
    setGraph(g => ({
      ...g,
      nodes: g.nodes.map(n =>
        n.id === nodeId ? { ...n, data: { ...n.data, params: { ...n.data.params, [key]: value } } } : n,
      ),
    }));
    setSelectedNode(prev =>
      prev?.id === nodeId
        ? { ...prev, data: { ...prev.data, params: { ...prev.data.params, [key]: value } } }
        : prev,
    );
  }, []);

  return (
    <div className="flex h-screen bg-canvas overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        workflows={list}
        activeId={active?.id}
        onSelect={handleLoad}
        onCreate={handleCreate}
        onDelete={remove}
      />

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top bar */}
        <div className="flex items-center gap-3 px-4 py-2 bg-white border-b border-gray-200 shadow-sm">
          <span className="font-semibold text-gray-700 truncate">
            {active?.name ?? 'Select or create a workflow'}
          </span>
          <div className="flex-1" />
          <button
            onClick={handleSave}
            disabled={!active}
            className="px-4 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg disabled:opacity-40 transition-colors"
          >
            Save
          </button>
          <button
            onClick={handleExecute}
            disabled={!active || running}
            className="px-4 py-1.5 text-sm bg-accent hover:bg-red-500 text-white font-semibold rounded-lg disabled:opacity-40 transition-colors"
          >
            {running ? 'Running…' : '▶ Execute'}
          </button>
        </div>

        {/* Canvas row */}
        <div className="flex flex-1 min-h-0">
          <NodePalette nodeDefs={nodeDefs} />

          <WorkflowCanvas
            graph={graph}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onGraphChange={onGraphChange}
          />

          <NodeConfigPanel
            node={selectedNode}
            nodeDefs={nodeDefs}
            onParamChange={onParamChange}
            onClose={() => setSelectedNode(null)}
          />
        </div>

        <ExecutionPanel execution={execution} running={running} />
      </div>

      {/* New workflow modal */}
      {showNameModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-6 w-80">
            <h2 className="font-semibold text-gray-800 mb-4">New Workflow</h2>
            <input
              autoFocus
              type="text"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleConfirmCreate()}
              placeholder="Workflow name…"
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-accent/30"
            />
            <div className="flex gap-2 justify-end">
              <button
                onClick={() => { setShowNameModal(false); setNewName(''); }}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmCreate}
                className="px-4 py-2 text-sm bg-accent text-white rounded-lg hover:bg-red-500"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
