import { json, rateLimiter, sameOrigin } from '../lib/guard.js';
import { supabase } from '../lib/supabase.js';

const limited = rateLimiter(12);
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const clean = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

export function readMessage(body) {
  const name = clean(body?.name, 120);
  const email = clean(body?.email, 254);
  const phone = clean(body?.phone, 40);
  const message = clean(body?.message, 4000);
  const wrong = [];
  if (!name) wrong.push('name');
  if (email && !EMAIL.test(email)) wrong.push('email');
  if (phone && (phone.match(/\d/g) ?? []).length < 7) wrong.push('phone');
  if (!email && !phone) wrong.push('email');
  if (!message) wrong.push('message');
  if (wrong.length) return { wrong };
  return {
    row: {
      name,
      email: email || null,
      phone: phone || null,
      message,
      source: body.source === 'voice' ? 'voice' : 'form',
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  if (!sameOrigin(req)) return json(res, 403, { error: 'origin' });
  if (limited(req)) return json(res, 429, { error: 'busy' });
  // People never see this field. Programs that fill in every field do.
  if (req.body?.company_site) return json(res, 200, { ok: true });

  const { row, wrong } = readMessage(req.body);
  if (wrong) return json(res, 400, { error: 'fields', fields: wrong });

  try {
    const saved = await supabase('contact_messages', row);
    if (saved.ok) return json(res, 200, { ok: true });
    console.error('contact: not saved', saved.status, (await saved.json().catch(() => null))?.code);
  } catch (err) {
    console.error('contact: not saved', err?.message);
  }
  return json(res, 503, { error: 'unavailable' });
}
