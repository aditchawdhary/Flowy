export interface NodeProperty {
  name: string;
  displayName: string;
  type: 'string' | 'number' | 'boolean';
  required: boolean;
  placeholder?: string;
  description?: string;
}

export interface NodeDefinition {
  type: string;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  properties: NodeProperty[];
}

export interface WorkflowNodeData {
  label: string;
  nodeType: string;
  params: Record<string, string>;
  status?: 'idle' | 'running' | 'success' | 'failed';
  result?: unknown;
}

export interface WorkflowGraph {
  nodes: import('reactflow').Node<WorkflowNodeData>[];
  edges: import('reactflow').Edge[];
}

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowGraph;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowSummary {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
}

export interface Execution {
  id: string;
  workflowId: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  results: Record<string, unknown> | null;
  startedAt: string;
  finishedAt: string | null;
}
