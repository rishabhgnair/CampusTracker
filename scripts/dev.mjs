import { spawn } from 'node:child_process';

const services = [
  { name: 'server', color: '\x1b[36m', args: ['run', 'dev', '--prefix', 'server'] },
  { name: 'client', color: '\x1b[35m', args: ['run', 'dev', '--prefix', 'client'] },
];

const reset = '\x1b[0m';
const children = [];

function prefixStream(stream, label, color) {
  stream.on('data', (chunk) => {
    const lines = chunk.toString().split(/\r?\n/);
    for (const line of lines) {
      if (line.length > 0) {
        process.stdout.write(`${color}[${label}]${reset} ${line}\n`);
      }
    }
  });
}

for (const svc of services) {
  const child = spawn('npm', svc.args, {
    stdio: ['ignore', 'pipe', 'pipe'],
    shell: process.platform === 'win32',
  });
  prefixStream(child.stdout, svc.name, svc.color);
  prefixStream(child.stderr, svc.name, svc.color);
  child.on('exit', (code) => {
    if (code && code !== 0) {
      process.stderr.write(`${svc.color}[${svc.name}]${reset} exited with code ${code}\n`);
    }
  });
  children.push(child);
}

function shutdown() {
  for (const child of children) {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  }
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
