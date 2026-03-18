'use client';
import { useCallback, useMemo, useRef } from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  ReactFlowProvider,
  useNodesState,
  useEdgesState,
  useReactFlow,
  type Connection,
  type Edge,
  type Node,
  type OnNodesChange,
  type OnEdgesChange,
} from 'reactflow';
import 'reactflow/dist/style.css';
import CustomNode from './CustomNode';
import type { WorkflowGraph, WorkflowNodeData } from '@/lib/types';

const nodeTypes = { workflowNode: CustomNode };

interface Props {
  graph: WorkflowGraph;
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: (connection: Connection | Edge) => void;
  onNodeClick: (node: Node<WorkflowNodeData>) => void;
  onGraphChange: (nodes: Node<WorkflowNodeData>[], edges: Edge[]) => void;
}

function Canvas({ graph, onNodesChange, onEdgesChange, onConnect, onNodeClick, onGraphChange }: Props) {
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const { project } = useReactFlow();

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const type = e.dataTransfer.getData('application/reactflow-type');
      const label = e.dataTransfer.getData('application/reactflow-label');
      if (!type || !reactFlowWrapper.current) return;

      const bounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = project({ x: e.clientX - bounds.left, y: e.clientY - bounds.top });

      const newNode: Node<WorkflowNodeData> = {
        id: `node_${Date.now()}`,
        type: 'workflowNode',
        position,
        data: { label, nodeType: type, params: {}, status: 'idle' },
      };

      onGraphChange([...graph.nodes, newNode], graph.edges);
    },
    [project, graph, onGraphChange],
  );

  return (
    <div ref={reactFlowWrapper} className="flex-1 h-full">
      <ReactFlow
        nodes={graph.nodes}
        edges={graph.edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={(_, node) => onNodeClick(node as Node<WorkflowNodeData>)}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
      >
        <Background gap={16} color="#e5e7eb" />
        <Controls />
        <MiniMap nodeColor={() => '#ff6d5a'} />
      </ReactFlow>
    </div>
  );
}

export default function WorkflowCanvas(props: Props) {
  return (
    <ReactFlowProvider>
      <Canvas {...props} />
    </ReactFlowProvider>
  );
}
