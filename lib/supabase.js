// Talks to Supabase with the publishable key. Row level security lets that key add a message and nothing else.
export function supabase(path, body) {
  const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
  if (!url || !key) throw new Error('Supabase is not configured');
  return fetch(`${url}/rest/v1/${path}`, {
    method: 'POST',
    headers: { apikey: key, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  });
}
