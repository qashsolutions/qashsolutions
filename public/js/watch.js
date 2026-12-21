// Plays a question from asking to approval in about ten seconds, then moves to the next business.
// Any step can be opened by hand, and the last one waits for the visitor's own click if they take over.
import { SCENES } from './scenes.js';

const TIMES = [1700, 2100, 2700, 1900, 1800]; // ask, read, advise, draft, approved

export function startWatch({ reduced }) {
  const box = document.getElementById('watch');
  const app = box.querySelector('.app');
  const part = (name) => app.querySelector(`[data-part=${name}]`);
  const tabs = [...box.querySelectorAll('[data-scene]')];
  const chips = [...box.querySelectorAll('[data-go]')];
  const pause = box.querySelector('.hold-it');
  const pointer = app.querySelector('.pointer');
  let scene = SCENES[0];
  let step = 0;
  let held = reduced;
  let picked = false;
  let seen = false;
  let timer;
  let typing;

  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };

  function fill(tabbed = true) {
    part('shop').textContent = scene.shop;
    part('sources').replaceChildren(...scene.sources.map((name, i) => {
      const li = el('li', name);
      if (scene.reads.includes(i)) li.className = 'read';
      li.style.setProperty('--i', scene.reads.indexOf(i));
      return li;
    }));
    const table = part('table');
    const head = el('tr');
    scene.head.forEach((name) => {
      const th = el('th', name);
      th.scope = 'col';
      head.append(th);
    });
    table.tHead.replaceChildren(head);
    table.tBodies[0].replaceChildren(...scene.rows.map((cells, i) => {
      const tr = el('tr', '', i === scene.pick ? 'pick' : '');
      tr.style.setProperty('--i', i);
      tr.append(...cells.map((c) => el('td', c)));
      return tr;
    }));
    part('cite').textContent = `From: ${scene.reads.map((i) => scene.sources[i]).join(', ')}`;
    for (const name of ['advice', 'why', 'note', 'to', 'draft', 'yes', 'done']) part(name).textContent = scene[name];
    if (tabbed) tabs.forEach((t) => {
      const on = t.dataset.scene === scene.slug;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) t.parentNode.scrollTo({ left: t.offsetLeft - tabs[0].offsetLeft, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  // The window is as tall as its tallest scene, so the page below never moves as they change.
  let width = 0;
  function size() {
    if (app.offsetWidth === width) return;
    width = app.offsetWidth;
    const now = scene;
    const at = part('ask').cloneNode(true).childNodes;
    app.style.minHeight = '';
    const heights = SCENES.map((s) => {
      scene = s;
      fill(false);
      part('ask').replaceChildren(el('span', s.ask), el('span'));
      return app.offsetHeight;
    });
    scene = now;
    fill(false);
    part('ask').replaceChildren(...at);
    app.style.minHeight = `${Math.max(...heights)}px`;
  }

  // The untyped part stays in place, unseen, so nothing moves while it types.
  function type(live) {
    clearInterval(typing);
    const set = (n) => {
      const [on, off] = part('ask').children;
      on.textContent = scene.ask.slice(0, n);
      off.textContent = scene.ask.slice(n);
    };
    if (!live) return set(scene.ask.length);
    let n = 0;
    set(0);
    typing = setInterval(() => {
      set(++n);
      if (n >= scene.ask.length) clearInterval(typing);
    }, 1150 / scene.ask.length);
  }

  function point() {
    const target = step < 2 ? part('send') : part('yes');
    const a = app.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    pointer.style.transform = `translate(${b.left - a.left + b.width * 0.62}px, ${b.top - a.top + b.height * 0.55}px)`;
  }

  function show(next) {
    clearTimeout(timer);
    step = next;
    const live = !held && seen;
    app.dataset.step = step;
    box.classList.toggle('held', held);
    box.style.setProperty('--t', `${step > 2 ? TIMES[3] + TIMES[4] : TIMES[step]}ms`);
    chips.forEach((c, i) => {
      const at = Math.min(step, 3);
      c.classList.toggle('past', i < at);
      if (i === at) c.setAttribute('aria-current', 'step');
      else c.removeAttribute('aria-current');
    });
    pause.setAttribute('aria-label', held ? 'Play' : 'Pause');
    type(live && step === 0);
    point();
    setTimeout(point, 620); // again once the card has finished sliding in
    if (live) timer = setTimeout(advance, TIMES[step]);
  }

  function advance() {
    if (step < 4) return show(step + 1);
    if (!picked) scene = SCENES[(SCENES.indexOf(scene) + 1) % SCENES.length];
    fill();
    show(0);
  }

  function open(slug) {
    scene = SCENES.find((s) => s.slug === slug);
    picked = true;
    held = reduced;
    fill();
    show(reduced ? 3 : 0);
    document.dispatchEvent(new CustomEvent('trade', { detail: slug }));
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => open(tab.dataset.scene));
    tab.addEventListener('keydown', (e) => {
      const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!move) return;
      e.preventDefault();
      const to = tabs[(i + move + tabs.length) % tabs.length];
      to.focus();
      open(to.dataset.scene);
    });
  });
  chips.forEach((chip, i) => chip.addEventListener('click', () => {
    held = true;
    show(i);
  }));
  part('yes').addEventListener('click', () => {
    held = true;
    show(4);
    chips[3].focus({ preventScroll: true });
  });
  pause.addEventListener('click', () => {
    held = !held;
    if (held) show(step);
    else if (step === 4) advance();
    else show(step);
  });
  new ResizeObserver(() => {
    size();
    point();
  }).observe(app);
  document.fonts.ready.then(() => {
    width = 0;
    size();
    point();
  });
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === seen) return;
    seen = entry.isIntersecting;
    if (!held) show(step);
  }, { threshold: 0.35 }).observe(app);

  // An industry page links here with its own business already picked.
  const asked = new URLSearchParams(location.search).get('see');
  if (SCENES.some((s) => s.slug === asked)) return setTimeout(open, 0, asked);
  fill();
  show(reduced ? 3 : 0);
}
