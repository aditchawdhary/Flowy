import { useCallback, useRef, useState } from 'react';
import { api } from '@/lib/api';
import type { Execution } from '@/lib/types';

export function useExecution() {
  const [execution, setExecution] = useState<Execution | null>(null);
  const [running, setRunning] = useState(false);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (pollRef.current) { clearInterval(pollRef.current); pollRef.current = null; }
  };

  const execute = useCallback(async (workflowId: string) => {
    setRunning(true);
    setExecution(null);
    stopPolling();

    const executionId = await api.workflows.execute(workflowId);

    pollRef.current = setInterval(async () => {
      try {
        const ex = await api.executions.get(executionId);
        setExecution(ex);
        if (ex.status === 'success' || ex.status === 'failed') {
          stopPolling();
          setRunning(false);
        }
      } catch {
        stopPolling();
        setRunning(false);
      }
    }, 1500);
  }, []);

  return { execution, running, execute };
}
