// Shared checks for the public endpoints.
const WINDOW_MS = 10 * 60 * 1000;

// Best effort: the counts live in one server instance.
export function rateLimiter(maxPerWindow) {
  const hits = new Map();
  return (req) => {
    const ip = String(req.headers['x-forwarded-for'] ?? req.socket?.remoteAddress ?? '').split(',')[0].trim();
    const now = Date.now();
    if (hits.size > 5000) hits.clear();
    const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > maxPerWindow;
  };
}

export function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export function json(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.setHeader('cache-control', 'no-store');
  res.end(JSON.stringify(body));
}
