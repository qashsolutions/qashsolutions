// The working parts of the KEEL page below the boat.
import { hourText, setSky } from './sky.js';

export function startReach() {
  const beam = document.getElementById('beam');
  const told = document.getElementById('told');
  const buttons = [...document.querySelectorAll('#reach [data-level]:not(.beam)')];
  const answers = {
    1: told.textContent,
    2: 'Three quotes have no reply. Want me to draft the follow-ups?',
    3: 'Payroll is due Friday, and repairs earned less last month.',
  };
  buttons.forEach((button) => button.addEventListener('click', () => {
    beam.dataset.level = button.dataset.level;
    told.textContent = answers[button.dataset.level];
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  }));
}

const DAY = [
  [7 * 60 + 40, 'Told Dana the price of a tune-up.', 'Source: price list, page 3.'],
  [9 * 60 + 12, 'Drafted a quote for the Hendersons.', 'Waited for you.'],
  [9 * 60 + 20, 'Sent the quote.', 'You approved it.'],
  [13 * 60 + 5, 'Front desk asked for payroll. Declined.', 'Not theirs to open.'],
  [15 * 60 + 30, 'Wasn’t sure about a warranty.', 'Handed it to Priya.'],
  [22 * 60 + 48, 'Took a call. Found Tuesday, 8:00 AM.', 'Waiting for your yes.'],
];

export function startRewind({ reduced }) {
  const section = document.getElementById('rewind');
  const scrub = document.getElementById('scrub');
  const hour = document.getElementById('hour');
  const [what, how] = document.getElementById('entry').children;
  let now = DAY[1][0];
  let frame = 0;
  const paint = () => {
    hour.textContent = hourText(now);
    setSky(section, now);
  };
  const show = () => {
    const [to, a, b] = DAY[scrub.value];
    what.textContent = a;
    how.textContent = b;
    scrub.setAttribute('aria-valuetext', `${hourText(to)}. ${a} ${b}`);
    cancelAnimationFrame(frame);
    const from = now;
    const begun = performance.now();
    const move = (t) => {
      const k = reduced ? 1 : Math.min(1, Math.max(0, t - begun) / 700);
      now = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
      paint();
      if (k < 1) frame = requestAnimationFrame(move);
    };
    move(begun);
  };
  scrub.addEventListener('input', show);
  show();
}

// The boat follows its course as the page scrolls.
export function startCourse({ reduced }) {
  const route = document.querySelector('.route');
  const path = route.querySelector('.done');
  const boat = document.getElementById('route-boat');
  const plain = route.querySelector('path:not(.done)');
  const length = plain.getTotalLength();
  const set = () => {
    const { top } = route.getBoundingClientRect();
    const k = reduced ? 1 : Math.max(0, Math.min(1, (innerHeight * 0.85 - top) / (innerHeight * 0.55)));
    const at = plain.getPointAtLength(length * k * 0.94);
    path.style.strokeDashoffset = 1 - k * 0.94;
    boat.style.left = `${at.x / 12}%`;
    boat.style.top = `${at.y}px`;
    route.style.setProperty('--k', k);
    route.querySelectorAll('li').forEach((li, i) => li.classList.toggle('reached', k >= (i + 0.35) / 4));
  };
  addEventListener('scroll', set, { passive: true });
  addEventListener('resize', set);
  set();
}
