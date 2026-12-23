// Writes the pages in public/ from site/. Usage: npm run build
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { SCENES } from '../public/js/scenes.js';
import { GROUPS, ROLES, VALUE } from '../site/agents.js';
import { FAQ } from '../site/faq.js';
import { INDUSTRIES } from '../site/industries.js';
import { industryPage } from '../site/industry-page.js';
import { esc, page } from '../site/layout.js';

const root = new URL('../', import.meta.url);
const read = (name) => readFile(new URL(`site/pages/${name}.html`, root), 'utf8');

const list = INDUSTRIES.map((i, n) => `<li><a href="/industries/${i.slug}" data-shape="${i.shape}"${n ? '' : ' class="on"'}><b>${esc(i.name)}</b><span>${esc(i.outcome)}</span></a></li>`).join('\n        ');
const tabs = INDUSTRIES.map((i, n) => `<button role="tab" type="button" id="tab-${i.slug}" data-trade="${i.slug}" aria-controls="phases" aria-selected="${!n}"${n ? ' tabindex="-1"' : ''}>${esc(i.name)}</button>`).join('\n        ');
const scenes = SCENES.map((c, n) => `<button role="tab" type="button" data-scene="${c.slug}" aria-controls="app" aria-selected="${!n}"${n ? ' tabindex="-1"' : ''}>${esc(c.name)}</button>`).join('\n        ');
const fill = (html) => html
  .replace('{{scenes}}', scenes)
  .replace('{{industries}}', list)
  .replace('{{tabs}}', tabs)
  .replace(/{{phase(\d)}}/g, (_, n) => esc(INDUSTRIES[0].phases[n - 1]));

const AGENTS = GROUPS.flatMap((g) => g.agents);
const first = AGENTS[0];
const crew = (html) => html
  .replace('{{groups}}', GROUPS.map((g) => `        <div><h2>${esc(g.name)}</h2><div>${g.agents.map((a) => `<button type="button" data-agent="${a.id}" aria-controls="detail" aria-pressed="${a === first}">${esc(a.name)}</button>`).join('')}</div></div>`).join('\n'))
  .replace('{{detail}}', `<h3 data-f="name">${esc(first.name)}</h3><p class="line" data-f="line">${esc(first.line)}</p><ul>${first.does.map((d) => `<li>${esc(d)}</li>`).join('')}</ul><dl><div><dt>Waits for your yes</dt><dd data-f="asks">${esc(first.asks)}</dd></div><div><dt>We measure</dt><dd data-f="measure">${esc(first.measure)}</dd></div></dl>`)
  .replace('{{roles}}', ROLES.map((r, n) => `<button type="button" data-view="${r.id}" aria-pressed="${!n}">${esc(r.name)}</button>`).join('\n      '))
  .replace('{{says}}', () => esc(ROLES[0].says))
  .replace('{{can}}', esc(ROLES[0].approves))
  .replace('{{lamps}}', [...AGENTS, { id: 'systems', name: 'Systems and access' }].map((a) => `<li data-lamp="${a.id}" class="on">${esc(a.name)}<span class="sr">visible</span></li>`).join('\n        '))
  .replace('{{value}}', VALUE.map(([when, what, number]) => `          <tr><td>${esc(when)}</td><td>${esc(what)}</td><td><b>${esc(number)}</b></td></tr>`).join('\n'));

const SITE = 'https://qashsolutions.com';
const graph = (...items) => ({ '@context': 'https://schema.org', '@graph': items });
const crumbs = (name, path) => ({ '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], [name, path]].map(([n, p], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE + p })) });
const service = (name, description, path, area) => ({ '@type': 'Service', name, description, url: SITE + path, ...(area && { areaServed: area }), provider: { '@type': 'ProfessionalService', name: 'Qash Solutions Inc.', url: `${SITE}/`, telephone: '+1-682-514-9947', address: { '@type': 'PostalAddress', streetAddress: '200 N Kimball Ave, Suite 221 #1068', addressLocality: 'Southlake', addressRegion: 'TX', postalCode: '76092', addressCountry: 'US' } } });
const local = (html) => html
  .replace('{{who}}', INDUSTRIES.map((i) => `<li><a href="/industries/${i.slug}"><b>${esc(i.name)}</b><span>${esc(i.intro)}</span></a></li>`).join('\n      '))
  .replace('{{faq}}', () => FAQ.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('\n      '));
const DALLAS = 'Qash Solutions builds AI agents for Dallas–Fort Worth businesses: HVAC, electrical, plumbing, medspas, healthcare, industrial, warehouses and small business.';

const pages = [
  {
    file: 'index', path: '/', main: fill(await read('home')),
    title: 'Contextual AI agents for businesses | Qash Solutions',
    social: 'One layer between you and the complexity.',
    description: 'AI agents that know your business, connect your calls, calendar, customers and books, and wait for your yes. Southlake and Dallas–Fort Worth, Texas.',
  },
  {
    file: 'agents', path: '/agents', main: crew(await read('agents')),
    title: 'AI agents for every part of your business | Qash Solutions',
    social: 'One agent for every part of your business.',
    description: 'AI agents for sales, orders, invoices, collections, inventory, staffing and HR. They work together and show each person only what they’re allowed to see.',
    ld: graph(service('AI agents for every part of a business', 'AI agents for sales, marketing, orders, invoices, collections, payments, inventory, scheduling, staffing and HR.', '/agents'), crumbs('AI agents', '/agents')),
    data: { agents: AGENTS, roles: ROLES },
  },
  {
    file: 'approach', path: '/approach', main: fill(await read('approach')),
    title: 'SAIL: how AI agents join your business | Qash Solutions',
    social: 'See it in a day. Run it in a quarter.',
    description: 'SAIL is how AI agents join your business: show it in a day, adapt it in a week, prove it in a month, launch it in two more.',
    data: { trades: Object.fromEntries(INDUSTRIES.map((i) => [i.slug, [i.phases[2]]])) },
  },
  {
    file: 'keel', path: '/keel', main: await read('keel'),
    title: 'KEEL: AI agents with role-based access | Qash Solutions',
    social: 'AI without a keel tips over.',
    description: 'KEEL keeps your AI agents steady. They know your business, get the work ready, respect who’s asking and show you everything.',
  },
  {
    file: 'why', path: '/why', main: await read('why'),
    title: 'Why we build AI agents for businesses | Qash Solutions',
    social: 'You didn’t open a business to do this at night.',
    description: 'AI agents take the typing. You keep the deciding, and get the evening back.',
  },
  {
    file: 'dallas', path: '/dallas', main: local(await read('dallas')),
    title: 'AI agents for Dallas–Fort Worth businesses | Qash Solutions',
    social: 'AI agents for Dallas–Fort Worth businesses.',
    description: DALLAS,
    ld: graph(service('AI agents for Dallas–Fort Worth businesses', DALLAS, '/dallas', 'Dallas–Fort Worth'), { '@type': 'FAQPage', mainEntity: FAQ.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }, crumbs('Dallas–Fort Worth', '/dallas')),
  },
  {
    file: 'terms', path: '/terms', main: await read('terms'), body: 'legal',
    title: 'Terms | Qash Solutions', description: 'The terms for using qashsolutions.com.',
  },
  {
    file: 'privacy', path: '/privacy', main: await read('privacy'), body: 'legal',
    title: 'Privacy | Qash Solutions', description: 'What qashsolutions.com collects, why, who processes it and how long it is kept.',
  },
  ...INDUSTRIES.map((i) => ({
    file: `industries/${i.slug}`, path: `/industries/${i.slug}`, main: industryPage(i, INDUSTRIES),
    title: `AI agents for ${i.who}: ${i.focus} | Qash Solutions`,
    social: i.title,
    description: `AI agents for ${i.who}. ${i.intro}`,
    ld: graph(service(`AI agents for ${i.who}`, i.intro, `/industries/${i.slug}`), crumbs(i.name, `/industries/${i.slug}`)),
    data: { industry: i.name, run: i.run, value: i.value },
  })),
];

await mkdir(new URL('public/industries/', root), { recursive: true });
// A page keeps its date in the sitemap until its content changes.
const old = await readFile(new URL('public/sitemap.xml', root), 'utf8').catch(() => '');
const dates = Object.fromEntries([...old.matchAll(/<loc>(.*?)<\/loc><lastmod>(.*?)<\/lastmod>/g)].map(([, loc, date]) => [loc, date]));
const today = new Date().toISOString().slice(0, 10);
for (const { file, ...rest } of pages) {
  const target = new URL(`public/${file}.html`, root);
  const html = page({ ...rest, industries: INDUSTRIES });
  const before = await readFile(target, 'utf8').catch(() => '');
  if (before !== html || !dates[SITE + rest.path]) dates[SITE + rest.path] = today;
  await writeFile(target, html);
}
await writeFile(new URL('public/sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${SITE + p.path}</loc><lastmod>${dates[SITE + p.path]}</lastmod></url>`).join('\n')}
</urlset>
`);
await writeFile(new URL('public/robots.txt', root), 'User-agent: *\nAllow: /\nSitemap: https://qashsolutions.com/sitemap.xml\n');
console.log(`${pages.length} pages written`);
