// The floating agent. Visitors type or talk to one ElevenLabs agent, which knows only our work.
// It can fill in a card with their details and point to a page. It cannot send anything.
import { startBlob } from './blob.js';
import { guidedAnswer } from './guided.js';
import { wireLead } from './lead.js';

const AGENT_ID = 'agent_7401mad4cr7cfq8bpawfyr5qcbn9';
const HELLO = 'Hi, I’m the Qash Solutions agent. What kind of business do you run?';
const plain = (text) => text.toLowerCase().replace(/[^a-z]+/g, '');
const STORE = 'qash-agent';
const PAGES = {
  agents: ['/agents', 'Meet the agents'],
  hvac: ['/industries/hvac', 'Agents for HVAC'],
  electrical: ['/industries/electrical', 'Agents for electrical'],
  plumbing: ['/industries/plumbing', 'Agents for plumbing'],
  medspas: ['/industries/medspas', 'Agents for medspas'],
  healthcare: ['/industries/healthcare', 'Agents for healthcare'],
  small_business: ['/industries/small-business', 'Agents for small business'],
  industrial: ['/industries/industrial', 'Agents for industrial'],
  warehouses: ['/industries/warehouses', 'Agents for warehouses'],
  dallas: ['/dallas', 'Dallas–Fort Worth'],
  keel: ['/keel', 'Meet KEEL'],
  why: ['/why', 'Why we do this'],
  approach: ['/approach', 'Our approach'],
  proof: ['/#proof', 'Published results'],
  products: ['/#built', 'What we’ve built'],
  contact: ['/#contact', 'Contact us'],
};

const MINE = { HVAC: 'my HVAC business', Electrical: 'my electrical business', Plumbing: 'my plumbing business', Medspas: 'my medspa', Healthcare: 'my practice', 'Small business': 'my small business' };

export function startAgent({ reduced, industry }) {
  const $ = (id) => document.getElementById(id);
  const [root, panel, blob, talk, form, input, mic, voice, voiceState, mode] = ['agent', 'agent-panel', 'blob', 'agent-talk', 'agent-ask', 'agent-input', 'agent-mic', 'agent-voice', 'agent-voice-state', 'agent-mode'].map($);

  /* What was said, kept in this tab so it survives a change of page */

  let past = [];
  try {
    past = JSON.parse(sessionStorage.getItem(STORE))?.past ?? [];
  } catch { /* storage is off, or the note is damaged */ }
  const keep = () => {
    try {
      sessionStorage.setItem(STORE, JSON.stringify({ past: past.slice(-30) }));
    } catch { /* storage is off */ }
  };
  const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  };
  const toEnd = () => { talk.scrollTop = talk.scrollHeight; };

  function bubble(who, text) {
    const node = el('p', `say ${who}`, text);
    talk.append(node);
    toEnd();
    return node;
  }
  function said(who, text) {
    past.push([who, text]);
    keep();
    return bubble(who, text);
  }
  function linkTo(href, label) {
    if ([...talk.querySelectorAll('.go')].at(-1)?.getAttribute('href') === href) return;
    const link = el('a', 'btn go', label);
    link.href = href;
    link.addEventListener('click', () => { if (matchMedia('(max-width: 719px)').matches) close(); });
    talk.append(link);
    toEnd();
  }

  /* The visitor's details */

  let card = null;
  let lead = null;
  function leadCard() {
    if (!card) {
      card = el('form', 'lead');
      card.noValidate = true;
      card.innerHTML = `<p>Your details</p>
        <label>Name<input name="name" type="text" maxlength="120" autocomplete="name"></label>
        <label>Email<input name="email" type="email" maxlength="254" autocomplete="email"></label>
        <label>Phone<input name="phone" type="tel" maxlength="40" autocomplete="tel"></label>
        <label class="wide">What’s it about?<textarea name="message" rows="2" maxlength="4000"></textarea></label>
        <label class="trap" aria-hidden="true">Leave this empty<input name="company_site" type="text" tabindex="-1" autocomplete="off"></label>
        <button class="btn solid" type="submit">Send</button><p role="status">Email or phone is enough.</p>`;
      lead = wireLead(card, {
        source: 'voice',
        onSent: (thanks) => {
          card.remove();
          card = lead = null;
          said('agent', thanks);
          session?.sendContextualUpdate('The visitor pressed Send. The team has their details.');
        },
      });
    }
    if (talk.lastElementChild !== card) talk.append(card);
    toEnd();
    return lead;
  }

  const tools = {
    fill_contact_form: (values) => leadCard().fill(values),
    show_page: ({ page }) => {
      if (!PAGES[page]) return 'There is no page with that name.';
      linkTo(...PAGES[page]);
      return 'A link to the page is on the screen. The visitor can open it.';
    },
  };

  /* The live agent. One session at a time, typed or spoken. */

  let sdk;
  let session = null;
  let speaking = false; // true while the session is a voice one
  let waiting = null;
  let attempt = 0;
  let live = null; // the session being opened, so two quick messages share it
  const load = () => (sdk ??= import('./vendor/elevenlabs-client.js').catch((err) => { sdk = undefined; throw err; }));

  const think = (on) => {
    waiting?.remove();
    waiting = on ? bubble('agent wait', '') : null;
    root.classList.toggle('busy', on);
  };

  function setVoice(state, text) {
    root.dataset.state = state;
    voice.hidden = state === 'idle';
    mic.hidden = state !== 'idle';
    voiceState.textContent = text ?? '';
    drawThreads();
  }

  function hangUp() {
    attempt++;
    const old = session;
    session = live = null;
    speaking = false;
    clearTimeout(slow);
    think(false);
    setVoice('idle');
    old?.endSession();
  }

  async function open(asVoice) {
    const mine = ++attempt;
    const { Conversation } = await load();
    let greeted = false;
    const opened = await Conversation.startSession({
      agentId: AGENT_ID,
      clientTools: tools,
      ...(asVoice ? {
        workletPaths: {
          rawAudioProcessor: '/js/vendor/worklets/rawAudioProcessor.js',
          audioConcatProcessor: '/js/vendor/worklets/audioConcatProcessor.js',
        },
        onModeChange: ({ mode: turn }) => {
          if (mine === attempt && root.dataset.state === 'live') voiceState.textContent = turn === 'speaking' ? 'Speaking' : 'Listening';
        },
      } : { textOnly: true, overrides: { conversation: { textOnly: true } } }),
      onMessage: ({ message, role }) => {
        if (mine !== attempt || !message?.trim()) return;
        if (role === 'agent') {
          // A session can open with the same hello, which is already on screen. A typed chat often skips it,
          // so check the words: the first message may be the answer.
          const first = !greeted;
          greeted = true;
          if (first && (past.length || !asVoice) && plain(message) === plain(HELLO)) return;
          clearTimeout(slow);
          think(false);
          said('agent', message);
        } else if (asVoice && role === 'user') {
          said('you', message);
        }
        if (card) { talk.append(card); toEnd(); }
      },
      onDisconnect: () => {
        if (mine !== attempt) return;
        // Safety checks end a conversation when a message tries to trick the agent. Answer from the
        // prepared list, and forget that message so it can't end the next conversation too.
        const unanswered = waiting && !asVoice ? past.findLastIndex(([who]) => who === 'you') : -1;
        hangUp();
        if (unanswered >= 0) prepared(past.splice(unanswered, 1)[0][1]);
      },
      onError: (message) => console.warn('Agent', message),
    });
    if (mine !== attempt) {
      opened.endSession();
      throw new Error('replaced');
    }
    session = opened;
    speaking = asVoice;
    mode.textContent = 'AI. Ask about our work.';
    const notes = [`The visitor is ${asVoice ? 'talking' : 'typing'}.`];
    if (industry) notes.push(`They are on our ${industry} page.`);
    if (past.length > 1) notes.push(`Earlier in this chat: ${past.slice(-9).map(([who, text]) => `${who === 'you' ? 'Visitor' : 'You'}: ${text}`).join(' | ').slice(-1500)}`);
    opened.sendContextualUpdate(notes.join(' '));
    return opened;
  }

  function prepared(question) {
    think(false);
    const answer = guidedAnswer(question);
    mode.textContent = 'AI agent. That was a prepared answer.';
    said('agent', answer.text);
    if (answer.link) linkTo(answer.link.href, answer.link.label);
    if (answer.lead) leadCard().fill({ message: question });
  }

  let slow = 0;
  async function ask(question) {
    question = question.trim();
    if (!question) return;
    input.value = '';
    talk.querySelector('.tries')?.remove();
    const isNew = !session && !live;
    if (!isNew) said('you', question);
    else bubble('you', question);
    think(true);
    clearTimeout(slow);
    slow = setTimeout(() => { hangUp(); prepared(question); }, 14000);
    try {
      const current = session ?? await (live ??= open(false));
      if (isNew) { past.push(['you', question]); keep(); }
      current.sendUserMessage(question);
    } catch (err) {
      live = null;
      clearTimeout(slow);
      if (err.message === 'replaced') return;
      console.warn('Live agent unavailable', err);
      if (isNew) { past.push(['you', question]); keep(); }
      prepared(question);
    }
  }

  async function speak() {
    show();
    if (root.dataset.state !== 'idle') return;
    if (session || live) hangUp();
    talk.querySelector('.tries')?.remove();
    setVoice('connecting', 'Allow your microphone to begin.');
    try {
      await open(true);
      setVoice('live', 'Listening');
    } catch (err) {
      if (err.message === 'replaced') return;
      console.warn('Voice unavailable', err);
      hangUp();
      const blocked = err?.name === 'NotAllowedError' || /permission|not allowed|denied/i.test(err?.message ?? '');
      bubble('agent', blocked ? 'Your microphone is blocked. You can type to me instead.' : 'I can’t talk right now. You can type to me instead.');
    }
  }

  /* Opening and closing */

  function show() {
    if (!panel.hidden) return;
    panel.hidden = false;
    root.classList.add('open');
    blob.setAttribute('aria-expanded', 'true');
    blob.setAttribute('aria-label', 'Close our agent');
    toEnd();
    load().catch(() => {}); // ready before the tap, because phones only allow sound that starts within one
  }
  function close() {
    if (root.dataset.state !== 'idle') hangUp();
    panel.hidden = true;
    root.classList.remove('open');
    blob.setAttribute('aria-expanded', 'false');
    blob.setAttribute('aria-label', 'Ask our agent');
  }
  const typing = () => { if (matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true }); };

  for (const [who, text] of past) bubble(who, text);
  if (!past.length) {
    said('agent', HELLO);
    past = [];
    const tries = el('div', 'tries');
    for (const text of [`What could agents do for ${MINE[industry] ?? 'my business'}?`, 'How do you keep our data safe?', 'Have a person contact me']) {
      const button = el('button', '', text);
      button.type = 'button';
      button.addEventListener('click', () => ask(text));
      tries.append(button);
    }
    talk.append(tries);
  }

  blob.addEventListener('click', () => { if (panel.hidden) { show(); typing(); } else close(); });
  $('agent-close').addEventListener('click', () => { close(); blob.focus({ preventScroll: true }); });
  $('agent-hangup').addEventListener('click', hangUp);
  mic.addEventListener('click', speak);
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  document.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => { show(); typing(); }));
  document.querySelectorAll('[data-talk]').forEach((b) => b.addEventListener('click', speak));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { close(); blob.focus({ preventScroll: true }); } });
  addEventListener('pagehide', () => { if (session) hangUp(); });
  const label = () => root.classList.toggle('scrolled', scrollY > 300);
  addEventListener('scroll', label, { passive: true });
  label();

  /* Threads that move with both voices */

  const canvas = voice.querySelector('canvas');
  const pen = canvas.getContext('2d');
  const loud = () => (speaking && session ? { you: session.getInputVolume(), it: session.getOutputVolume() } : { you: 0, it: 0 });
  let threads = 0;
  let you = 0;
  let it = 0;
  function drawThreads(time = performance.now()) {
    cancelAnimationFrame(threads);
    if (voice.hidden) return;
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    pen.scale(scale, scale);
    const now = loud();
    you += (now.you - you) * 0.2;
    it += (now.it - it) * 0.2;
    const t = reduced ? 0 : time / 1000;
    for (let i = 0; i < 13; i++) {
      const p = i / 12;
      const warm = i % 2 === 0;
      const volume = Math.min(1, (warm ? you : it) * 2.2);
      pen.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const u = x / w;
        const curve = Math.sin(u * (7 + p * 3) + t * (1 + volume) + p * 5) + 0.5 * Math.sin(u * 15 - t * 1.6 + p * 9) * (0.3 + volume);
        pen.lineTo(x, h / 2 + curve * Math.sin(Math.PI * u) ** 1.4 * h * (0.1 + 0.36 * volume) * (0.35 + p * 0.65));
      }
      pen.strokeStyle = warm ? '#ff8f6b' : '#bfe6ff';
      pen.globalAlpha = 0.25 + 0.5 * volume + 0.2 * (1 - p);
      pen.lineWidth = 1.2;
      pen.stroke();
    }
    if (!reduced) threads = requestAnimationFrame(drawThreads);
  }

  startBlob(blob.querySelector('canvas'), { reduced, level: () => ({ ...loud(), busy: root.classList.contains('busy') }) });
}
