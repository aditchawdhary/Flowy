import { useCallback, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Workflow, WorkflowGraph, WorkflowSummary } from '@/lib/types';

export function useWorkflows() {
  const [list, setList] = useState<WorkflowSummary[]>([]);
  const [active, setActive] = useState<Workflow | null>(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(() => {
    api.workflows.list().then(setList).catch(console.error);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const load = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const wf = await api.workflows.get(id);
      setActive(wf);
    } finally {
      setLoading(false);
    }
  }, []);

  const create = useCallback(async (name: string) => {
    const wf = await api.workflows.create(name);
    refresh();
    setActive(wf);
    return wf;
  }, [refresh]);

  const save = useCallback(async (nodes: WorkflowGraph) => {
    if (!active) return;
    const updated = await api.workflows.update(active.id, active.name, nodes);
    setActive(updated);
    refresh();
  }, [active, refresh]);

  const remove = useCallback(async (id: string) => {
    await api.workflows.delete(id);
    if (active?.id === id) setActive(null);
    refresh();
  }, [active, refresh]);

  return { list, active, loading, load, create, save, remove };
}
