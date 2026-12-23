// The threads that lead from one section to the next, on the home and approach pages. What they do says what comes next:
// many apps gather into one place to ask, one answer opens into a team, only some threads pass the gate.
const STRANDS = innerWidth < 720 ? 22 : 40;

export function startBridges({ reduced }) {
  const bridges = [...document.querySelectorAll('[data-bridge]')];

  function draw(bridge) {
    const svg = bridge.querySelector('svg');
    const labels = [...bridge.querySelectorAll('li')];
    const w = bridge.offsetWidth;
    const h = svg.getBoundingClientRect().height;
    const inner = Math.min(w, 1440);
    const pad = parseFloat(getComputedStyle(bridge.nextElementSibling.querySelector('.wrap')).paddingLeft);
    const left = (w - inner) / 2 + pad;
    const across = (n) => Array.from({ length: n }, (_, i) => left + ((i + 0.5) / n) * (inner - pad * 2));
    const wide = across(STRANDS).map((x) => (x - w / 2) * 1.25 + w / 2);
    const one = [left + 5];
    // Where the threads start and end. Each start is where the last one ended.
    const [from, to] = {
      gather: [wide, one],
      team: [one, across(5)],
      trades: [across(5), one],
      gate: [across(STRANDS), one],
      world: [one, across(4)],
      start: [across(4), one],
      two: [one, across(2)],
      one: [across(2), one],
      skills: [across(4), across(3)],
      limits: [across(3), across(3)],
      hold: [across(3), one],
      begin: [across(3), one],
    }[bridge.dataset.bridge];
    const gate = bridge.dataset.bridge === 'gate' ? bridge.offsetHeight * 0.46 : 0;
    labels.forEach((li, i) => li.style.setProperty('--x', gate ? w / 2 : to[i]));
    const end = labels.length && !gate ? h - 60 : h - 6;

    const id = `thread-${bridge.dataset.bridge}`;
    let html = `<defs><linearGradient id="${id}" x1="0" x2="${w}" y1="0" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#ff7f57"/><stop offset=".55" stop-color="#e2836e"/><stop offset="1" stop-color="#4b9cc9"/></linearGradient></defs>`;
    const paths = [];
    for (let i = 0; i < STRANDS; i++) {
      const t = i / (STRANDS - 1);
      const spread = (list) => (list.length === STRANDS ? list[i] : list[Math.min(list.length - 1, Math.floor(t * list.length))] + ((t * list.length) % 1 - 0.5) * (list.length === 1 ? 10 : 16));
      const a = spread(from);
      const b = spread(to);
      const stopped = gate && i % 4;
      const d = stopped
        ? `M${a} 0L${a} ${gate - 12}`
        : `M${a} 0${gate ? `V${gate}` : ''}C${a} ${gate + (end - gate) * 0.55} ${b} ${gate + (end - gate) * 0.4} ${b} ${end}`;
      paths.push(d);
      html += `<path d="${d}" stroke="url(#${id})" stroke-opacity="${(0.45 + 0.4 * Math.abs(t - 0.5) * 2).toFixed(2)}"/>`;
    }
    if (!reduced) {
      const free = gate ? paths.filter((_, i) => i % 4 === 0) : paths;
      for (let k = 0; k < 5; k++) html += `<path class="spark" pathLength="1" style="animation-delay:${-k * 0.64}s" d="${free[Math.floor(((k + 0.5) / 5) * free.length)]}" stroke="#ff8f6b"/>`;
    }
    if (gate) html += `<rect x="${left}" y="${gate - 12}" width="${inner - pad * 2}" height="24" rx="12" fill="#fff" fill-opacity=".3" stroke="#fff" stroke-opacity=".75"/>`;
    if (to.length === 1) html += `<circle cx="${one[0]}" cy="${end}" r="5.5" fill="#ff7f57"/>`;
    svg.innerHTML = html;
  }

  // The threads arrive as the page is scrolled.
  const follow = () => bridges.forEach((bridge) => {
    const { top, height } = bridge.getBoundingClientRect();
    if (top > innerHeight || top < -height - 40) return;
    const seen = Math.min(1, Math.max(0, (innerHeight * 0.94 - top) / (height + 34)));
    bridge.querySelector('svg').style.clipPath = `inset(0 0 ${((1 - seen) * 100).toFixed(1)}% 0)`;
  });

  const size = new ResizeObserver((entries) => entries.forEach(({ target }) => draw(target)));
  bridges.forEach((bridge) => size.observe(bridge));
  if (reduced) return;
  addEventListener('scroll', follow, { passive: true });
  follow();
}
