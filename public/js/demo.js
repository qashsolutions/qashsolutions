// Plays a job being handed from agent to agent. It stops at your lane until you approve.
const SVG = 'http://www.w3.org/2000/svg';

export function startDemo(runs) {
  const stage = document.getElementById('stage');
  const log = document.getElementById('log');
  const tabs = [...document.querySelectorAll('[data-run]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;

  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };

  function links(wires, cards) {
    const box = stage.getBoundingClientRect();
    wires.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    wires.replaceChildren();
    const tall = getComputedStyle(stage).getPropertyValue('--flow').trim() === 'list';
    cards.slice(1).forEach((card, i) => {
      const a = cards[i].getBoundingClientRect();
      const b = card.getBoundingClientRect();
      const path = document.createElementNS(SVG, 'path');
      let d;
      if (tall) {
        const x = a.left - box.left + 28;
        d = `M${x} ${a.bottom - box.top}V${b.top - box.top}`;
      } else {
        const x1 = a.left - box.left + a.width / 2;
        const x2 = b.left - box.left;
        const y2 = b.top - box.top + b.height / 2;
        const down = b.top > a.top;
        const y1 = (down ? a.bottom : a.top) - box.top;
        d = `M${x1} ${y1}C${x1} ${y1 + (y2 - y1) * 0.75} ${x1} ${y2} ${x2} ${y2}`;
      }
      path.setAttribute('d', d);
      path.setAttribute('pathLength', '1');
      if (card.dataset.on) path.classList.add('on');
      if (card.classList.contains('you') || cards[i].classList.contains('you')) path.classList.add('warm');
      wires.append(path);
    });
  }

  function run(name) {
    const id = ++current;
    const { lanes, steps } = runs[name];
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t.dataset.run === name));
      t.tabIndex = t.dataset.run === name ? 0 : -1;
    });
    stage.replaceChildren();
    log.replaceChildren();
    const wires = document.createElementNS(SVG, 'svg');
    wires.setAttribute('aria-hidden', 'true');
    stage.append(wires);
    lanes.forEach((lane, i) => {
      const row = el('p', `lane${lane === 'You' ? ' mine' : ''}`, lane);
      row.style.gridRow = i + 1;
      stage.append(row);
    });
    const cards = steps.map(([lane, text], i) => {
      const card = el('div', `step${lane === 'You' ? ' you' : ''}`);
      card.style.gridRow = lanes.indexOf(lane) + 1;
      card.style.gridColumn = `${i + 2} / span 2`;
      card.append(el('b', '', lane), el('span', '', text));
      stage.append(card);
      return card;
    });
    const draw = () => id === current && links(wires, cards);
    draw();
    const seen = new ResizeObserver(() => (id === current ? draw() : seen.disconnect()));
    seen.observe(stage);

    const note = (text, cls = '') => log.append(el('span', cls, text));
    const light = (i) => {
      cards[i].dataset.on = '1';
      wires.children[i - 1]?.classList.add('on');
    };
    const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));

    (async () => {
      for (let i = 0; i < steps.length; i++) {
        if (id !== current) return;
        light(i);
        if (steps[i][0] !== 'You') {
          note(steps[i][2]);
          await wait(1050);
          continue;
        }
        const yes = await new Promise((decide) => {
          const row = el('div', 'decide');
          const ok = el('button', 'btn solid', 'Approve');
          const no = el('button', 'btn', 'Not now');
          ok.type = no.type = 'button';
          ok.onclick = () => decide(true);
          no.onclick = () => decide(false);
          row.append(ok, no);
          cards[i].append(row);
          cards[i].classList.add('asking');
          draw();
        });
        if (id !== current) return;
        cards[i].classList.remove('asking');
        cards[i].querySelector('.decide').remove();
        cards[i].append(el('em', '', yes ? 'Approved' : 'Held'));
        draw();
        if (!yes) {
          note('Held by you. Nothing was sent.', 'warm');
          return;
        }
        note(steps[i][2], 'warm');
        await wait(700);
      }
    })();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => run(tab.dataset.run));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      run(next.dataset.run);
    });
  });
  const start = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    start.disconnect();
    if (!current) run(Object.keys(runs)[0]);
  }, { threshold: 0.35 });
  start.observe(stage);
}
