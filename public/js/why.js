// The "why" page: hand off the chores and the evening comes back.
import { buildBust } from './bust.js';
import { startFigure } from './figure.js';
import { SHAPES, buildShape } from './shapes.js';
import { hourText, setSky } from './sky.js';

const LATE = 21 * 60 + 50;
const NOTES = [[21 * 60 + 30, 'Dinner’s cold.'], [20 * 60 + 40, 'You caught dessert.'], [19 * 60 + 40, 'You read the bedtime story.'], [0, 'Everyone’s at the table.']];

export function startEvening({ reduced }) {
  const root = document.getElementById('evening');
  const home = document.getElementById('home');
  const hour = document.getElementById('home-hour');
  const note = document.getElementById('home-note');
  const chores = [...root.querySelectorAll('[data-min]')];
  const small = innerWidth < 1024;
  const redraw = startFigure(root.querySelector('canvas'), { home: buildShape(SHAPES.home, small ? 12000 : 24000) }, {
    reduced,
    frame({ h, time, put }) {
      const box = home.getBoundingClientRect();
      const ground = small ? 34 : 56;
      const free = h - ground - (note.getBoundingClientRect().bottom - root.getBoundingClientRect().top);
      const u = Math.min(6.4, (box.width * 0.86) / 92, (free - 16) / 88);
      const enter = reduced ? 1 : 1 - (1 - Math.min(1, time / 1.8)) ** 3;
      put('home', { x: box.left + box.width / 2, y: h - ground - 41 * u, u, turn: -0.34 + (reduced ? 0 : Math.sin(time * 0.3) * 0.12), tip: 0.05, shown: enter });
    },
  });

  let now = LATE;
  let frame = 0;
  const paint = () => {
    hour.textContent = hourText(now);
    setSky(root, now);
  };
  const go = () => {
    const to = LATE - chores.reduce((sum, c) => sum + (c.getAttribute('aria-pressed') === 'true' ? Number(c.dataset.min) : 0), 0);
    note.textContent = NOTES.find(([after]) => to >= after)[1];
    cancelAnimationFrame(frame);
    const from = now;
    const begun = performance.now();
    const move = (t) => {
      const k = reduced ? 1 : Math.min(1, Math.max(0, t - begun) / 900);
      now = Math.round(from + (to - from) * (1 - (1 - k) ** 3));
      paint();
      if (k < 1) frame = requestAnimationFrame(move);
    };
    move(begun);
    redraw?.();
  };
  chores.forEach((chore) => chore.addEventListener('click', () => {
    chore.setAttribute('aria-pressed', String(chore.getAttribute('aria-pressed') !== 'true'));
    go();
  }));
  paint();
}

export function startKeep({ reduced }) {
  const canvas = document.querySelector('.person canvas');
  startFigure(canvas, { person: buildBust(innerWidth < 1024 ? 12000 : 24000) }, {
    reduced,
    frame({ w, h, time, put }) {
      const u = Math.min(h / 112, w / 84);
      put('person', { x: w / 2, y: h * 0.02 + 48 * u, u, turn: -0.15 + (reduced ? 0 : Math.sin(time * 0.4) * 0.3), fade: 1 });
    },
  });
}
