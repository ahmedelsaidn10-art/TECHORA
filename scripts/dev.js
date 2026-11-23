import { spawn } from 'node:child_process';
import { createServer as createNetServer } from 'node:net';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const port = process.env.PORT || await new Promise((resolvePort, reject) => {
  const probe = createNetServer();
  probe.once('error', reject);
  probe.listen(0, '127.0.0.1', () => {
    const availablePort = probe.address().port;
    probe.close((error) => error ? reject(error) : resolvePort(availablePort));
  });
});
const childEnv = { ...process.env, PORT: String(port), TECHORA_API_PORT: String(port) };
const children = [
  spawn(process.execPath, ['server/index.js'], { cwd: root, stdio: 'inherit', env: childEnv }),
  spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { cwd: root, stdio: 'inherit', env: childEnv }),
];
let stopping = false;

function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  children.forEach((child) => child.kill());
  process.exitCode = code;
}

children.forEach((child) => {
  child.on('error', (error) => {
    console.error(error.message);
    stop(1);
  });
  child.on('exit', (code) => {
    if (!stopping && code !== 0) stop(code || 1);
  });
});

process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
