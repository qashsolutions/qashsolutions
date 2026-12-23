// The shell shared by every page: head, header, agent, footer.
const SITE = 'https://qashsolutions.com';

export const esc = (text) => String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const BUSINESS = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: 'Qash Solutions Inc.',
  url: SITE,
  telephone: '+1-682-514-9947',
  email: 'admin@qashsolutions.com',
  duns: '119536275',
  address: { '@type': 'PostalAddress', streetAddress: '200 N Kimball Ave, Suite 221 #1068', postalCode: '76092', addressLocality: 'Southlake', addressRegion: 'TX', addressCountry: 'US' },
  areaServed: 'Dallas–Fort Worth',
  description: 'Contextual AI agents for businesses: HVAC, electrical, plumbing, medspas, healthcare, industrial, warehouses and small business.',
  sameAs: ['https://github.com/qashsolutions'],
};

const BUBBLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>';
const MAIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v13H3zM3 7l9 7 9-7"/></svg>';
const MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM6 11a6 6 0 0 0 12 0M12 17v4"/></svg>';

function header(path) {
  const here = (href) => (path === href || (href === '/#industries' && path.startsWith('/industries')) ? ' aria-current="page"' : '');
  return `<header class="top" id="top">
  <a class="brand" href="/" aria-label="Qash Solutions, home">
    <span>Qash Solutions<small>Contextual AI agents for businesses</small></span>
  </a>
  <button class="menu" type="button" popovertarget="nav" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16"/></svg></button>
  <nav class="nav" id="nav" aria-label="Main" popover>
    <a href="/#watch">See it work</a>
    <a href="/agents"${here('/agents')}>AI Agents</a>
    <a href="/#industries"${here('/#industries')}>Industries</a>
    <a href="/keel"${here('/keel')}>KEEL</a>
    <a href="/approach"${here('/approach')}>Approach</a>
    <a href="/#proof">Proof</a>
  </nav>
  <div class="text">
    <a class="text-link" href="sms:+16825149947" aria-label="Text Us">${BUBBLE}<span>Text Us</span></a>
    <button class="text-link" type="button" popovertarget="text-card" aria-label="Text Us">${BUBBLE}<span>Text Us</span></button>
  </div>
  <div class="text-card" id="text-card" popover>
    <img src="/text-us.svg" width="188" height="188" alt="QR code that starts a text message to Qash Solutions" loading="lazy">
    <p>Scan with your phone, or text</p>
    <p class="number">682-514-9947</p>
    <div><a class="btn solid" href="sms:+16825149947">Open Messages</a><button class="btn" type="button" id="copy-number">Copy</button></div>
  </div>
</header>`;
}

const AGENT = `<aside class="helper" id="agent" data-state="idle" aria-label="Qash agent">
  <section class="sheet-panel" id="agent-panel" role="dialog" aria-label="Talk with our agent" hidden>
    <div class="agent-head">
      <p><b>Qash agent</b><span id="agent-mode">AI. Ask about our work.</span></p>
      <button type="button" id="agent-close" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </div>
    <div class="agent-talk" id="agent-talk" role="log" aria-live="polite" tabindex="0"></div>
    <div class="agent-voice" id="agent-voice" hidden>
      <canvas aria-hidden="true"></canvas>
      <p id="agent-voice-state" role="status"></p>
      <button class="btn" type="button" id="agent-hangup">End</button>
    </div>
    <form class="agent-ask" id="agent-ask">
      <label class="sr" for="agent-input">Your message</label>
      <input id="agent-input" type="text" maxlength="600" autocomplete="off" enterkeyhint="send" placeholder="Type or talk">
      <button type="button" id="agent-mic" aria-label="Talk instead of typing">${MIC}</button>
      <button type="submit" aria-label="Send"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg></button>
    </form>
    <p class="fine">An AI, through ElevenLabs. Voice isn’t recorded. <a href="/privacy#agent">Privacy</a></p>
  </section>
  <button class="blob" id="blob" type="button" aria-expanded="false" aria-controls="agent-panel">
    <canvas width="176" height="176" aria-hidden="true"></canvas>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path class="talk-icon" d="M7 10v4M12 6.5v11M17 9v6"/><path class="shut-icon" d="M7 9.5l5 5 5-5"/></svg>
    <span class="blob-label">Ask our agent</span>
  </button>
</aside>`;

const footer = (industries) => `<footer>
  <div class="wrap">
    <div>
      <address><b>Qash Solutions Inc.</b><br>200 N Kimball Ave, Suite 221 #1068<br>Southlake, TX 76092<br>D-U-N-S 119536275</address>
      <p class="reach">
        <a class="by-phone" href="sms:+16825149947" aria-label="Text us" title="Text us">${BUBBLE}</a>
        <button class="by-desk" type="button" popovertarget="text-card" aria-label="Text us" title="Text us">${BUBBLE}</button>
        <a href="mailto:admin@qashsolutions.com" aria-label="Email us" title="Email us">${MAIL}</a>
      </p>
    </div>
    <p><a href="/agents">AI agents</a><br><a href="/approach">Our approach</a><br><a href="/why">Why we do this</a><br><a href="/dallas">Dallas–Fort Worth</a></p>
    <p>${industries.map((i) => `<a href="/industries/${i.slug}">${i.name}</a>`).join('<br>')}</p>
    <p class="fine"><a href="/terms">Terms</a><a href="/privacy">Privacy</a><span>Our website agent is an AI. Please don’t share sensitive details with it.</span></p>
  </div>
</footer>`;

export function page({ path, title, description, main, industries, data, body = '', social = title, ld = path === '/' ? BUSINESS : null }) {
  const url = SITE + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0d0c0f">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(social)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${SITE}/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/funnel-display-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/styles.css">
${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n` : ''}<script type="module" src="/js/main.js"></script>
</head>
<body${body ? ` class="${body}"` : ''}>
<a class="skip" href="#main">Skip to content</a>

${header(path)}

<main id="main">
${main.trim()}
</main>

${footer(industries)}

${AGENT}
${data ? `<script type="application/json" id="page-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n` : ''}</body>
</html>
`;
}
