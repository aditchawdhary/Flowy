import { Worker } from 'bullmq';
import { prisma } from './lib/prisma';
import { runDockerNode, DockerNodeParams } from './nodes/docker';

const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
const connection = { host: redisUrl.hostname, port: Number(redisUrl.port) || 6379 };

interface GraphNode {
  id: string;
  data: { nodeType: string; params: Record<string, unknown> };
}
interface GraphEdge { source: string; target: string }
interface WorkflowGraph { nodes: GraphNode[]; edges: GraphEdge[] }

function topoSort(graph: WorkflowGraph): string[] {
  const inDegree: Record<string, number> = {};
  const adj: Record<string, string[]> = {};
  for (const n of graph.nodes) { inDegree[n.id] = 0; adj[n.id] = []; }
  for (const e of graph.edges) {
    adj[e.source].push(e.target);
    inDegree[e.target] = (inDegree[e.target] ?? 0) + 1;
  }
  const queue = Object.keys(inDegree).filter(id => inDegree[id] === 0);
  const order: string[] = [];
  while (queue.length) {
    const id = queue.shift()!;
    order.push(id);
    for (const next of adj[id]) { if (--inDegree[next] === 0) queue.push(next); }
  }
  return order;
}

async function runNode(nodeType: string, params: Record<string, unknown>) {
  if (nodeType === 'docker') {
    const dp: DockerNodeParams = {
      image: params.image as string,
      command: params.command ? (params.command as string).trim().split(/\s+/) : [],
      env: params.env
        ? (params.env as string).split(',').map(s => s.trim()).filter(Boolean)
        : [],
      autoRemove: true,
    };
    return runDockerNode(dp);
  }
  return { success: true, nodeType };
}

new Worker(
  'tasks',
  async job => {
    const { type, executionId, workflowNodes } = job.data as {
      type: string;
      executionId: string;
      workflowNodes: WorkflowGraph;
    };

    if (type !== 'workflow') return { success: true };

    await prisma.execution.update({ where: { id: executionId }, data: { status: 'running' } });

    const results: Record<string, unknown> = {};
    try {
      for (const nodeId of topoSort(workflowNodes)) {
        const node = workflowNodes.nodes.find(n => n.id === nodeId);
        if (!node) continue;
        results[nodeId] = await runNode(node.data.nodeType, node.data.params);
      }
      await prisma.execution.update({
        where: { id: executionId },
        data: { status: 'success', results: results as any, finishedAt: new Date() },
      });
    } catch (err) {
      await prisma.execution.update({
        where: { id: executionId },
        data: { status: 'failed', results: { error: String(err) } as any, finishedAt: new Date() },
      });
      throw err;
    }
  },
  { connection },
);

console.log('Worker started');
