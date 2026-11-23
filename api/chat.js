import { handleChatRequest } from '../server/chat.handler.js';

const jsonResponse = (body, status) => Response.json(body, {
  status,
  headers: {
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
  },
});

export async function POST(request) {
  const contentLength = Number(request.headers.get('content-length')) || 0;
  if (contentLength > 24000) return jsonResponse({ error: 'MESSAGE_TOO_LONG' }, 413);

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'INVALID_JSON' }, 400);
  }

  if (JSON.stringify(body).length > 24000) {
    return jsonResponse({ error: 'MESSAGE_TOO_LONG' }, 413);
  }

  const result = await handleChatRequest(body);
  return jsonResponse(result.body, result.status);
}
