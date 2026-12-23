import { startAgent } from './agent.js';
import { startCrew, startSum, startViews } from './agents.js';
import { startAttack, startPhases } from './approach.js';
import { startBridges } from './bridges.js';
import { startDemo } from './demo.js';
import { startHero } from './hero.js';
import { startCourse, startReach, startRewind } from './keel.js';
import { wireLead } from './lead.js';
import { RUNS } from './runs.js';
import { startShip } from './ship.js';
import { startTrades } from './trades.js';
import { startValue } from './value.js';
import { startWatch } from './watch.js';
import { startEvening, startKeep } from './why.js';

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

function startRoles() {
  const file = document.getElementById('file');
  const verdict = document.getElementById('verdict');
  const buttons = document.querySelectorAll('[data-role][aria-pressed]');
  const set = (role) => {
    file.dataset.role = role;
    file.querySelector('table').setAttribute('aria-hidden', String(role !== 'owner'));
    verdict.textContent = role === 'owner'
      ? 'Shown. Social Security numbers stay masked.'
      : 'Not available to front desk. The request was logged.';
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.role === role)));
  };
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.role)));
  set('desk');
}

// The woven threads behind the glass cards.
function weave() {
  const svg = document.getElementById('weave');
  const n = 46;
  let html = '<defs><linearGradient id="g" x1="0" x2="1440" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#ff8f6b"/><stop offset=".5" stop-color="#ffd9c9"/><stop offset="1" stop-color="#9fd4f5"/></linearGradient></defs>';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = 60 + t * 780;
    const b = 450 + (t - 0.5) * 210;
    const c = 880 - t * 800;
    html += `<path d="M-20 ${a}C320 ${a} 380 ${b} 720 ${b}S1120 ${c} 1460 ${c}" stroke="url(#g)" stroke-opacity="${(0.25 + 0.6 * Math.abs(t - 0.5)).toFixed(2)}"/>`;
  }
  svg.innerHTML = html;
}

// Bars grow once, when seen. Without this script they are already full size.
function growOnSight() {
  if (reduced) return;
  const seen = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.remove('hold');
      seen.unobserve(target);
    }
  }, { threshold: 0.4 });
  document.querySelectorAll('.ba, .steps').forEach((node) => {
    node.classList.add('hold');
    seen.observe(node);
  });
}

// The header sits over dark and light sections, so its color follows what is behind it.
// Between two sections the background blends, and the color changes halfway.
function header() {
  const top = document.getElementById('top');
  const days = [...document.querySelectorAll('.daylight, .proof')];
  if (!days.length) return;
  const half = (node) => (node?.classList.contains('bridge') ? node.offsetHeight / 2 : 0);
  const set = () => {
    top.classList.toggle('on-day', days.some((day) => {
      const { top: y, bottom } = day.getBoundingClientRect();
      return y - half(day.previousElementSibling) < 34 && bottom + half(day.nextElementSibling) > 34;
    }));
  };
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
  set();
}

// Phones open Messages. Computers often have no app for a text link, so they get the card with the code to scan.
function startTextMe() {
  const card = document.getElementById('text-card');
  document.querySelectorAll('main a[href^="sms:"], footer a[href^="sms:"]').forEach((link) => link.addEventListener('click', (e) => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    e.preventDefault();
    card.showPopover();
  }));
  const button = document.getElementById('copy-number');
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('682-514-9947');
      button.textContent = 'Copied';
    } catch {
      getSelection().selectAllChildren(document.querySelector('.text-card .number'));
    }
  });
}

// Each page has only some of these parts. A part that fails must not stop the others.
const data = JSON.parse(document.getElementById('page-data')?.textContent ?? '{}');
for (const [id, start] of [
  ['top', header],
  ['watch', () => startWatch({ reduced })],
  ['watch', () => startBridges({ reduced })],
  ['climb', () => startBridges({ reduced })],
  ['crew', () => startBridges({ reduced })],
  ['crew', () => startCrew(data.agents)],
  ['views', () => startViews(data.roles)],
  ['sooner', startSum],
  ['weave', weave],
  ['file', startRoles],
  ['stage', () => startDemo(data.run ? { only: data.run } : RUNS)],
  ['main', growOnSight],
  ['text-card', startTextMe],
  ['value', () => startValue(data.value)],
  ['phases', () => startPhases(data.trades)],
  ['inbox', startAttack],
  ['note', () => wireLead(document.getElementById('note'), { source: 'form' })],
  ['agent', () => startAgent({ reduced, industry: data.industry })],
  ['trade-shape', () => startTrades({ reduced })],
  ['sea', () => startShip({ reduced })],
  ['reach', startReach],
  ['rewind', () => startRewind({ reduced })],
  ['course', () => startCourse({ reduced })],
  ['evening', () => startEvening({ reduced })],
  ['keep', () => startKeep({ reduced })],
  ['hero', () => startHero(document.getElementById('hero'))],
]) {
  if (!document.getElementById(id)) continue;
  try {
    start();
  } catch (err) {
    console.error(id, err);
  }
}
