import { esc } from './layout.js';

const show = (input) => (input.unit === '$' ? `$${input.value.toLocaleString('en-US')}` : `${input.value}${input.unit ?? ''}`);

export function industryPage(it, all) {
  const others = all.filter((x) => x !== it);
  const total = it.value.inputs.reduce((sum, i) => sum * (i.unit === '%' ? i.value / 100 : i.value), it.value.times);
  const amount = Math.round(total).toLocaleString('en-US');
  return `
<section class="hero trade" id="hero" data-shape="${it.shape}">
  <canvas aria-hidden="true"></canvas>
  <div class="hero-copy">
    <p class="which">AI agents for ${esc(it.who)}</p>
    <h1>${esc(it.title)}</h1>
    <p>${esc(it.intro)}</p>
    <div class="actions">
      <button class="btn solid" type="button" data-ask>Ask our agent</button>
      <a class="btn" href="#demo">See it work</a>
    </div>
  </div>
  <div class="slab" role="slider" tabindex="0" aria-label="Move the Qash layer across the tangle" aria-valuemin="0" aria-valuemax="100" aria-valuenow="34">
    <span class="grip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span>
  </div>
  <ul class="chips" aria-label="What we connect">
    ${it.chips.map((c) => `<li class="chip">${esc(c)}</li>`).join('')}
  </ul>
</section>

<section class="demo" id="demo">
  <div class="wrap">
    <div class="head"><h2>${esc(it.runTitle)}</h2></div>
    <div class="stage" id="stage" tabindex="-1"></div>
    <div class="log" id="log" aria-live="polite"></div>
    <p class="fine">Simulation with sample data.</p>
    <a class="more" href="/?see=${it.slug}#watch">Now ask it a question, in 10 seconds</a>
  </div>
</section>

<section class="value" id="value">
  <div class="wrap">
    <div class="dials">
      <h2>${esc(it.value.title)}</h2>
      ${it.value.inputs.map((i, n) => `<label for="v${n}"><span>${esc(i.label)}</span><output for="v${n}" id="o${n}">${show(i)}</output></label>
      <input type="range" id="v${n}" min="${i.min}" max="${i.max}" step="${i.step}" value="${i.value}">`).join('\n      ')}
    </div>
    <div class="total">
      <p class="sum" id="sum">${it.value.unit === '$' ? `$${amount}` : `${amount} <small>${it.value.unit}</small>`}</p>
      <p>${esc(it.value.result)}</p>
      <p class="fine">Example numbers. Slide them to yours. This is arithmetic, not a promise.</p>
    </div>
  </div>
</section>

<section class="method" id="method">
  <div class="wrap">
    <h2>Trust first. Then speed.</h2>
    <ol class="steps">
      ${[['It answers your team', .34], ['It drafts, you approve', .62], ['It serves customers', 1]].map(([name, h], n) => `<li style="--h:${h}"><div><h3>${name}</h3><p>${esc(it.phases[n])}</p></div></li>`).join('\n      ')}
    </ol>
    <a class="more" href="/approach">How our approach works</a>
  </div>
</section>

<section class="limits" id="limits">
  <div class="wrap">
    <h2>It knows where to stop.</h2>
    <dl>
      ${it.limits.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join('\n      ')}
    </dl>
  </div>
</section>

<section class="proof single" id="proof">
  <div class="wrap">
    <h2>${esc(it.proof.title)}</h2>
    <div class="case">
      <p class="big${it.proof.big.length > 6 ? ' long' : ''}">${esc(it.proof.big)}</p>
      <div>
        <p class="say-it">${esc(it.proof.text)}</p>
        <p class="src"><a href="${it.proof.url}" rel="noopener" target="_blank">${esc(it.proof.source)}</a> ${esc(it.proof.note)}</p>
      </div>
    </div>
  </div>
</section>

<section class="finish" id="contact">
  <div class="wrap">
    <h2>Tell us about your day. We’ll find the first hour to give back.</h2>
    <div class="actions">
      <button class="btn solid" type="button" data-ask>Ask our agent</button>
      <a class="btn" href="/#contact">Leave a message</a>
    </div>
    <nav class="others" aria-label="Other industries">
      ${others.map((o) => `<a href="/industries/${o.slug}">${esc(o.name)}</a>`).join('')}
    </nav>
  </div>
</section>`;
}
