import { json } from '../lib/guard.js';
import { supabase } from '../lib/supabase.js';

// Runs once a day (see vercel.json). A free Supabase project is paused after about a week without activity.
export default async function handler(req, res) {
  try {
    const { ok } = await supabase('rpc/ping', {});
    return json(res, ok ? 200 : 503, { ok });
  } catch (err) {
    console.error('keep-awake', err?.message);
    return json(res, 503, { ok: false });
  }
}
