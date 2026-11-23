import { createChatReply } from './ai.service.js';

const knownErrors = [
  'CHAT_RATE_LIMITED',
  'CHAT_INVALID_KEY',
  'CHAT_NO_ACCESS',
  'CHAT_MODEL_UNAVAILABLE',
  'CHAT_REQUEST_REJECTED',
  'CHAT_NETWORK_ERROR',
];

export async function handleChatRequest(body) {
  const apiKey = process.env.GROQ_API_KEY?.trim();
  if (!apiKey) return { status: 503, body: { error: 'CHAT_NOT_CONFIGURED' } };

  const messages = Array.isArray(body?.messages)
    ? body.messages
      .filter((item) => ['user', 'assistant'].includes(item?.role) && typeof item.content === 'string')
      .slice(-10)
      .map((item) => ({ role: item.role, content: item.content.trim().slice(0, 1200) }))
      .filter((item) => item.content)
    : [];

  if (!messages.length || messages.at(-1).role !== 'user') {
    return { status: 400, body: { error: 'INVALID_MESSAGES' } };
  }

  try {
    const reply = await createChatReply({
      messages,
      language: body.language === 'en' ? 'en' : 'ar',
      apiKey,
      model: process.env.GROQ_MODEL?.trim() || 'openai/gpt-oss-20b',
    });
    return { status: 200, body: { reply } };
  } catch (error) {
    const code = knownErrors.includes(error.code) ? error.code : 'CHAT_UNAVAILABLE';
    if (code === 'CHAT_UNAVAILABLE') console.error(`Chat request failed (${error.name || 'Error'}).`);
    return { status: code === 'CHAT_RATE_LIMITED' ? 429 : 502, body: { error: code } };
  }
}
