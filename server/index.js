import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleChatRequest } from './chat.handler.js';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const envPath = resolve(projectRoot, '.env');

try {
  const envText = await readFile(envPath, 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*)\s*$/i);
    if (!match || process.env[match[1]]) continue;
    const value = match[2].replace(/^(['"])(.*)\1$/, '$2');
    process.env[match[1]] = value;
  }
} catch {
  // The server can start without a key; the chat endpoint will explain what is missing.
}

const apiKey = process.env.GROQ_API_KEY?.trim();
const port = Number(process.env.PORT) || 3002;
const recentRequests = new Map();

function sendJson(response, status, body) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 24000) throw new Error('BODY_TOO_LARGE');
  }
  return JSON.parse(body || '{}');
}

function takeRateLimit(request) {
  const now = Date.now();
  const key = request.socket.remoteAddress || 'local';
  const requests = (recentRequests.get(key) || []).filter((time) => now - time < 60000);
  if (requests.length >= 20) return false;
  requests.push(now);
  recentRequests.set(key, requests);
  return true;
}

const server = createServer(async (request, response) => {
  if (request.method === 'GET' && request.url === '/api/health') {
    return sendJson(response, 200, { status: 'ok', configured: Boolean(apiKey) });
  }
  if (request.method !== 'POST' || request.url !== '/api/chat') {
    return sendJson(response, 404, { error: 'NOT_FOUND' });
  }
  if (!apiKey) return sendJson(response, 503, { error: 'CHAT_NOT_CONFIGURED' });
  if (!takeRateLimit(request)) return sendJson(response, 429, { error: 'CHAT_RATE_LIMITED' });

  try {
    const body = await readJson(request);
    const result = await handleChatRequest(body);
    return sendJson(response, result.status, result.body);
  } catch (error) {
    if (error.message === 'BODY_TOO_LARGE') return sendJson(response, 413, { error: 'MESSAGE_TOO_LONG' });
    if (error instanceof SyntaxError) return sendJson(response, 400, { error: 'INVALID_JSON' });
    console.error(`Local chat handler failed (${error.name || 'Error'}).`);
    return sendJson(response, 500, { error: 'CHAT_UNAVAILABLE' });
  }
});

server.on('error', (error) => {
  console.error(`TECHORA chat backend could not start: ${error.message}`);
  process.exitCode = 1;
});

server.listen(port, '127.0.0.1', () => {
  console.log(`TECHORA chat backend is running at http://127.0.0.1:${port}`);
  if (!apiKey) console.log('Add GROQ_API_KEY to .env to enable chat responses.');
});
