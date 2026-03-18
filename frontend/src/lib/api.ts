import type { Execution, NodeDefinition, Workflow, WorkflowGraph, WorkflowSummary } from './types';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${await res.text()}`);
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  nodes: {
    list: () => req<{ nodes: NodeDefinition[] }>('/nodes').then(r => r.nodes),
  },
  workflows: {
    list: () => req<{ workflows: WorkflowSummary[] }>('/workflows').then(r => r.workflows),
    get: (id: string) => req<{ workflow: Workflow }>(`/workflows/${id}`).then(r => r.workflow),
    create: (name: string) =>
      req<{ workflow: Workflow }>('/workflows', {
        method: 'POST',
        body: JSON.stringify({ name }),
      }).then(r => r.workflow),
    update: (id: string, name: string, nodes: WorkflowGraph) =>
      req<{ workflow: Workflow }>(`/workflows/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ name, nodes }),
      }).then(r => r.workflow),
    delete: (id: string) => req<void>(`/workflows/${id}`, { method: 'DELETE' }),
    execute: (id: string) =>
      req<{ executionId: string }>(`/workflows/${id}/execute`, { method: 'POST' }).then(
        r => r.executionId,
      ),
  },
  executions: {
    get: (id: string) =>
      req<{ execution: Execution }>(`/executions/${id}`).then(r => r.execution),
  },
};
