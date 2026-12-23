// Writes the pages in public/ from site/. Usage: npm run build
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { SCENES } from '../public/js/scenes.js';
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

const pages = [
  {
    file: 'index', path: '/', main: fill(await read('home')),
    title: 'Qash Solutions | Contextual AI agents for business',
    social: 'One layer between you and the complexity.',
    description: 'AI agents that know your business, connect your calls, calendar, customers and books, and wait for your yes. Southlake, Texas.',
  },
  {
    file: 'approach', path: '/approach', main: fill(await read('approach')),
    title: 'Our approach | Qash Solutions',
    social: 'See it in a day. Run it in a quarter.',
    description: 'SAIL is how AI agents join your business: show it in a day, adapt it in a week, prove it in a month, launch it in two more.',
    data: { trades: Object.fromEntries(INDUSTRIES.map((i) => [i.slug, [i.phases[2]]])) },
  },
  {
    file: 'keel', path: '/keel', main: await read('keel'),
    title: 'KEEL: knowledge, execution, entitlements, logging | Qash Solutions',
    social: 'AI without a keel tips over.',
    description: 'KEEL keeps your AI agents steady. They know your business, get the work ready, respect who’s asking and show you everything.',
  },
  {
    file: 'why', path: '/why', main: await read('why'),
    title: 'Why we do this | Qash Solutions',
    social: 'You didn’t open a business to do this at night.',
    description: 'Hand off the typing. Keep the deciding. Get the evening back.',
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
    title: `AI agents for ${i.name === 'HVAC' ? i.name : i.name.toLowerCase()} | Qash Solutions`,
    social: i.title,
    description: i.intro,
    data: { industry: i.name, run: i.run, value: i.value },
  })),
];

await mkdir(new URL('public/industries/', root), { recursive: true });
for (const { file, ...rest } of pages) {
  await writeFile(new URL(`public/${file}.html`, root), page({ ...rest, industries: INDUSTRIES }));
}
await writeFile(new URL('public/sitemap.xml', root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>https://qashsolutions.com${p.path}</loc></url>`).join('\n')}
</urlset>
`);
await writeFile(new URL('public/robots.txt', root), 'User-agent: *\nAllow: /\nSitemap: https://qashsolutions.com/sitemap.xml\n');
console.log(`${pages.length} pages written`);
