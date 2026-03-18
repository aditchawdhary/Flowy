import Dockerode from 'dockerode';

export interface DockerNodeParams {
  image: string;
  command?: string[];
  env?: string[];
  autoRemove?: boolean;
}

export interface DockerNodeResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

const docker = new Dockerode();

async function checkDaemon(): Promise<void> {
  try {
    await docker.ping();
  } catch {
    throw new Error(
      'Cannot connect to Docker daemon. Is Docker Desktop running? ' +
      '(unix:///var/run/docker.sock not found)',
    );
  }
}

export async function runDockerNode(params: DockerNodeParams): Promise<DockerNodeResult> {
  await checkDaemon();
  const { image, command = [], env = [], autoRemove = true } = params;

  await pullImage(image);

  const stdout: Buffer[] = [];
  const stderr: Buffer[] = [];

  const container = await docker.createContainer({
    Image: image,
    Cmd: command.length > 0 ? command : undefined,
    Env: env,
    AttachStdout: true,
    AttachStderr: true,
    HostConfig: { AutoRemove: autoRemove },
  });

  const stream = await container.attach({ stream: true, stdout: true, stderr: true });

  await new Promise<void>((resolve, reject) => {
    docker.modem.demuxStream(
      stream,
      { write: (chunk: Buffer) => stdout.push(chunk) },
      { write: (chunk: Buffer) => stderr.push(chunk) },
    );
    stream.on('end', resolve);
    stream.on('error', reject);
  });

  await container.start();
  const result = await container.wait();

  return {
    stdout: Buffer.concat(stdout).toString('utf8').trim(),
    stderr: Buffer.concat(stderr).toString('utf8').trim(),
    exitCode: result.StatusCode,
  };
}

function pullImage(image: string): Promise<void> {
  return new Promise((resolve, reject) => {
    docker.pull(image, (err: Error | null, stream: NodeJS.ReadableStream) => {
      if (err) return reject(err);
      docker.modem.followProgress(stream, (progressErr: Error | null) => {
        if (progressErr) return reject(progressErr);
        resolve();
      });
    });
  });
}

export const dockerNodeDefinition = {
  type: 'docker',
  displayName: 'Docker',
  description: 'Run a command inside a Docker container',
  icon: '🐳',
  color: '#0db7ed',
  properties: [
    {
      name: 'image',
      displayName: 'Image',
      type: 'string',
      required: true,
      placeholder: 'alpine:latest',
      description: 'Docker image to run',
    },
    {
      name: 'command',
      displayName: 'Command',
      type: 'string',
      required: false,
      placeholder: 'sh -c "echo hello"',
      description: 'Command to run (space-separated)',
    },
    {
      name: 'env',
      displayName: 'Environment Variables',
      type: 'string',
      required: false,
      placeholder: 'KEY=value,OTHER=val',
      description: 'Comma-separated KEY=value pairs',
    },
  ],
};
