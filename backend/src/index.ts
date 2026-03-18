import Fastify from 'fastify';
import cors from '@fastify/cors';
import { Queue } from 'bullmq';
import { prisma } from './lib/prisma';
import { dockerNodeDefinition } from './nodes/docker';

const app = Fastify({ logger: true });
const nodeDefinitions = [dockerNodeDefinition];

const redisUrl = new URL(process.env.REDIS_URL || 'redis://localhost:6379');
const connection = { host: redisUrl.hostname, port: Number(redisUrl.port) || 6379 };
const queue = new Queue('tasks', { connection });

app.register(cors, { origin: true });

// ── Health ────────────────────────────────────────────────────────────────────
app.get('/health', async () => ({ status: 'ok' }));

// ── Node definitions ──────────────────────────────────────────────────────────
app.get('/nodes', async () => ({ nodes: nodeDefinitions }));

// ── Workflows ─────────────────────────────────────────────────────────────────
app.get('/workflows', async () => {
  const workflows = await prisma.workflow.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, createdAt: true, updatedAt: true },
  });
  return { workflows };
});

app.get<{ Params: { id: string } }>('/workflows/:id', async (req, reply) => {
  const workflow = await prisma.workflow.findUnique({ where: { id: req.params.id } });
  if (!workflow) { reply.code(404).send({ error: 'Not found' }); return; }
  return { workflow };
});

app.post('/workflows', async (req, reply) => {
  const { name, nodes } = req.body as { name: string; nodes?: unknown };
  const workflow = await prisma.workflow.create({
    data: { name, nodes: (nodes ?? { nodes: [], edges: [] }) as any },
  });
  return reply.code(201).send({ workflow });
});

app.put<{ Params: { id: string } }>('/workflows/:id', async (req, reply) => {
  const { name, nodes } = req.body as { name?: string; nodes?: unknown };
  const workflow = await prisma.workflow.update({
    where: { id: req.params.id },
    data: {
      ...(name !== undefined && { name }),
      ...(nodes !== undefined && { nodes: nodes as any }),
    },
  });
  return { workflow };
});

app.delete<{ Params: { id: string } }>('/workflows/:id', async (req, reply) => {
  await prisma.workflow.delete({ where: { id: req.params.id } });
  return reply.code(204).send();
});

// ── Executions ────────────────────────────────────────────────────────────────
app.post<{ Params: { id: string } }>('/workflows/:id/execute', async (req, reply) => {
  const workflow = await prisma.workflow.findUnique({ where: { id: req.params.id } });
  if (!workflow) { reply.code(404).send({ error: 'Not found' }); return; }

  const execution = await prisma.execution.create({
    data: { workflowId: workflow.id, status: 'pending' },
  });

  await queue.add('task', {
    type: 'workflow',
    executionId: execution.id,
    workflowNodes: workflow.nodes,
  });

  return reply.code(202).send({ executionId: execution.id });
});

app.get<{ Params: { id: string } }>('/executions/:id', async (req, reply) => {
  const execution = await prisma.execution.findUnique({ where: { id: req.params.id } });
  if (!execution) { reply.code(404).send({ error: 'Not found' }); return; }
  return { execution };
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen({ port: Number(process.env.PORT || 4000), host: '0.0.0.0' })
  .catch(err => { app.log.error(err); process.exit(1); });
