import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { NodeDefinition } from '@/lib/types';

export function useNodeDefinitions() {
  const [nodeDefs, setNodeDefs] = useState<NodeDefinition[]>([]);

  useEffect(() => {
    api.nodes.list().then(setNodeDefs).catch(console.error);
  }, []);

  return nodeDefs;
}
