import Anthropic from '@anthropic-ai/sdk';
import { getVercelOidcToken } from '@vercel/oidc';
import { SECTIONS, SYSTEM, TOOLS } from '../lib/knowledge.js';

const MAX_TURNS = 24; // messages kept per conversation
const MAX_CHARS = 800; // per visitor message
const MAX_STEPS = 3; // model calls per visitor message
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 20;

// Best effort: this lives in one server instance. Set a spend limit on the account as the real cap.
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  if (hits.size > 5000) hits.clear();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

async function connect() {
  if (process.env.ANTHROPIC_API_KEY) {
    return {
      client: new Anthropic({ maxRetries: 1, timeout: 45_000 }),
      model: process.env.CHAT_MODEL ?? 'claude-opus-5-6',
      direct: true,
    };
  }
  if (process.env.VERCEL) {
    const apiKey = await getVercelOidcToken();
    return {
      client: new Anthropic({ apiKey, baseURL: 'https://ai-gateway.vercel.sh', maxRetries: 1, timeout: 45_000 }),
      model: process.env.CHAT_MODEL ?? 'anthropic/claude-opus-5.6',
      direct: false,
    };
  }
  return null;
}

function cleanHistory(body) {
  if (!Array.isArray(body?.messages)) return null;
  const messages = body.messages.slice(-MAX_TURNS).map((m) => ({
    role: m?.role === 'assistant' ? 'assistant' : 'user',
    content: String(m?.content ?? '').trim().slice(0, m?.role === 'assistant' ? 2000 : MAX_CHARS),
  }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages.at(-1).role !== 'user' || messages.some((m) => !m.content)) return null;
  return messages;
}

function validTool(name, input) {
  if (name === 'show_section') return SECTIONS.includes(input?.section);
  if (name === 'draft_message') return typeof input?.body === 'string' && input.body.trim().length > 0;
  return false;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  const fail = (status, error) => {
    res.statusCode = status;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ error }));
  };

  if (req.method !== 'POST') return fail(405, 'method');
  if (!sameOrigin(req)) return fail(403, 'origin');
  const ip = String(req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? '').split(',')[0].trim();
  if (limited(ip)) return fail(429, 'busy');

  const messages = cleanHistory(req.body);
  if (!messages) return fail(400, 'messages');

  let link;
  try {
    link = await connect();
  } catch (err) {
    console.error('chat: no credentials', err?.message);
  }
  if (!link) return fail(503, 'unavailable');

  let started = false;
  const send = (event) => {
    if (!started) {
      started = true;
      res.statusCode = 200;
      res.setHeader('content-type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('cache-control', 'no-store');
      res.setHeader('x-accel-buffering', 'no');
    }
    res.write(JSON.stringify(event) + '\n');
  };

  const abort = new AbortController();
  res.on('close', () => abort.abort());

  try {
    for (let step = 0; step < MAX_STEPS; step++) {
      const params = {
        model: link.model,
        max_tokens: 2000,
        system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
        thinking: { type: 'adaptive' },
        output_config: { effort: 'low' },
        tools: TOOLS,
        messages,
      };
      const options = { signal: abort.signal };
      const stream = link.direct
        ? link.client.beta.messages.stream(
            { ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' },
            options,
          )
        : link.client.messages.stream(params, options);
      stream.on('text', (text) => send({ type: 'text', text }));
      const reply = await stream.finalMessage();

      if (reply.stop_reason === 'refusal') {
        send({ type: 'text', text: 'I can’t help with that one. Ask me about our agents, or call us at 682-514-9947.' });
        break;
      }
      if (reply.stop_reason !== 'tool_use') break;

      messages.push({ role: 'assistant', content: reply.content });
      messages.push({
        role: 'user',
        content: reply.content
          .filter((block) => block.type === 'tool_use')
          .map((block) => {
            const ok = validTool(block.name, block.input);
            if (ok) send({ type: 'tool', name: block.name, input: block.input });
            const shown =
              block.name === 'draft_message'
                ? 'The draft is on screen for the visitor to review. It has not been sent.'
                : 'The section is on screen.';
            return {
              type: 'tool_result',
              tool_use_id: block.id,
              is_error: !ok,
              content: ok ? shown : 'Invalid input.',
            };
          }),
      });
      send({ type: 'break' });
    }
    if (!started) return fail(502, 'empty');
    send({ type: 'done' });
    res.end();
  } catch (err) {
    if (abort.signal.aborted) return;
    console.error('chat: model call failed', err?.status, err?.message);
    if (!started) return fail(503, 'unavailable');
    send({ type: 'error' });
    res.end();
  }
}
