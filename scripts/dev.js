// Local server: static files from public/ plus the functions in api/. Usage: npm run dev
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import chat from '../api/chat.js';
import contact from '../api/contact.js';
import keepAwake from '../api/keep-awake.js';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const functions = { '/api/chat': chat, '/api/contact': contact, '/api/keep-awake': keepAwake };
const port = process.env.PORT ?? 3000;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
};

createServer(async (req, res) => {
  const path = new URL(req.url, 'http://localhost').pathname;
  if (functions[path]) {
    let raw = '';
    for await (const chunk of req) raw += chunk;
    try {
      req.body = raw ? JSON.parse(raw) : undefined;
    } catch {
      req.body = undefined;
    }
    return functions[path](req, res);
  }
  try {
    const file = join(root, normalize(path === '/' ? 'index.html' : extname(path) ? path : `${path}.html`));
    if (!file.startsWith(root)) throw new Error('outside root');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`http://localhost:${port}`));
