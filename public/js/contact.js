// The contact form. A visitor can type, or talk to a voice agent that fills in the same fields.
// Either way, the visitor checks the form and presses Send. The agent cannot send it.
const AGENT_ID = 'agent_7401mad4cr7cfq8bpawfyr5qcbn9';
const FIELDS = ['name', 'email', 'phone', 'message'];
const IDLE = 'Say it. The form fills itself in.';
const ASK_MIC = 'Allow your microphone to begin.';

export function startContact({ reduced }) {
  const form = document.getElementById('note');
  const status = document.getElementById('note-status');
  const voice = document.getElementById('voice');
  const said = document.getElementById('said');
  const button = document.getElementById('voice-button');
  const label = button.querySelector('span');
  const hint = status.textContent;
  const send = form.querySelector('[type=submit]');
  const field = (name) => form.elements[name];
  let spoken = false;

  /* Sending */

  function mark(wrong) {
    for (const name of FIELDS) field(name).toggleAttribute('aria-invalid', wrong.includes(name));
    for (const name of wrong) field(name).setAttribute('aria-invalid', 'true');
    if (wrong.length) field(wrong[0]).focus();
  }

  function check() {
    const value = (name) => field(name).value.trim();
    if (!value('name')) return ['name', 'What should we call you?'];
    if (!value('email') && !value('phone')) return ['email', 'Add an email or a phone number, so we can reply.'];
    if (value('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value('email'))) return ['email', 'That email doesn’t look complete.'];
    if (value('phone') && value('phone').replace(/\D/g, '').length < 7) return ['phone', 'That phone number looks short.'];
    if (!value('message')) return ['message', 'Tell us what it’s about.'];
    return null;
  }

  function offerText() {
    const link = document.createElement('a');
    link.href = `sms:+16825149947?&body=${encodeURIComponent(`${field('message').value.trim()}\n${field('name').value.trim()}`)}`;
    link.textContent = 'Text it to us instead';
    status.replaceChildren('We couldn’t save that. Nothing was lost. ', link, '.');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const problem = check();
    mark(problem ? [problem[0]] : []);
    if (problem) {
      status.textContent = problem[1];
      return;
    }
    stop();
    send.disabled = true;
    status.textContent = 'Sending…';
    try {
      const body = Object.fromEntries(new FormData(form));
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body, source: spoken ? 'voice' : 'form' }),
      });
      if (res.ok) {
        const first = body.name.trim().split(/\s+/)[0];
        form.reset();
        spoken = false;
        status.textContent = `Thanks, ${first}. We have it, and a person will reply.`;
      } else if (res.status === 400) {
        const { fields = [] } = await res.json();
        mark(fields);
        status.textContent = 'Please check the marked fields.';
      } else {
        offerText();
      }
    } catch {
      offerText();
    }
    send.disabled = false;
  });

  form.addEventListener('input', (e) => {
    e.target.removeAttribute('aria-invalid');
    e.target.classList.remove('filled');
    status.textContent = hint;
  });

  /* Talking */

  let sdk;
  let session = null;
  let state = 'idle';
  let attempt = 0;
  const load = () => (sdk ??= import('./vendor/elevenlabs-client.js').catch((err) => { sdk = undefined; throw err; }));

  function set(next, text) {
    state = next;
    voice.dataset.state = next;
    label.textContent = { idle: 'Talk to our agent', connecting: 'Cancel', live: 'End conversation' }[next];
    button.classList.toggle('solid', next === 'idle');
    if (text) said.textContent = text;
    draw();
  }

  function fill(values) {
    for (const name of FIELDS) {
      const value = typeof values?.[name] === 'string' ? values[name].trim() : '';
      if (!value) continue;
      const input = field(name);
      input.value = value.slice(0, input.maxLength);
      input.removeAttribute('aria-invalid');
      input.classList.remove('filled');
      void input.offsetWidth; // restarts the glow when the agent corrects a field
      input.classList.add('filled');
      spoken = true;
      status.textContent = hint;
    }
    const missing = [
      !field('name').value && 'name',
      !field('email').value && !field('phone').value && 'email or phone',
      !field('message').value && 'what they need',
    ].filter(Boolean);
    return missing.length ? `Filled in. Still missing: ${missing.join(', ')}.` : 'Filled in. Nothing is missing. The visitor can press Send.';
  }

  function ended() {
    session = null;
    const ready = !check();
    set('idle', ready ? 'It’s all here. Check it, then press Send.' : spoken ? 'Finish the rest here, or talk again.' : IDLE);
  }

  async function start() {
    const mine = ++attempt;
    set('connecting', ASK_MIC);
    try {
      const { Conversation } = await load();
      const opened = await Conversation.startSession({
        agentId: AGENT_ID,
        clientTools: { fill_contact_form: fill },
        workletPaths: {
          rawAudioProcessor: '/js/vendor/worklets/rawAudioProcessor.js',
          audioConcatProcessor: '/js/vendor/worklets/audioConcatProcessor.js',
        },
        onMessage: ({ message, role }) => {
          if (mine === attempt && role === 'agent') said.textContent = message;
        },
        onDisconnect: () => { if (mine === attempt) ended(); },
        onError: (message) => console.warn('Voice agent', message),
      });
      if (mine !== attempt) {
        opened.endSession();
        return;
      }
      session = opened;
      set('live', said.textContent === ASK_MIC ? 'Connected.' : '');
    } catch (err) {
      if (mine !== attempt) return;
      console.warn('Voice agent unavailable', err);
      const blocked = err?.name === 'NotAllowedError' || /permission|not allowed|denied/i.test(err?.message ?? '');
      set('idle', blocked ? 'Your microphone is blocked. You can type it below.' : 'Our voice agent can’t talk right now. You can type it below.');
    }
  }

  function stop() {
    if (state === 'idle') return;
    attempt++;
    session?.endSession();
    ended();
  }

  button.addEventListener('click', () => (state === 'idle' ? start() : stop()));
  addEventListener('pagehide', stop);

  /* The threads: warm when you speak, cool when the agent does. */

  const canvas = voice.querySelector('canvas');
  const pen = canvas.getContext('2d');
  const lines = 15;
  let you = 0;
  let agent = 0;
  let frame = 0;
  let seen = false;

  function paint(time) {
    const { clientWidth: w, clientHeight: h } = canvas;
    const scale = Math.min(devicePixelRatio, 2);
    if (canvas.width !== Math.round(w * scale)) {
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
    }
    pen.setTransform(scale, 0, 0, scale, 0, 0);
    pen.clearRect(0, 0, w, h);
    you += ((session?.getInputVolume() ?? 0) - you) * 0.2;
    agent += ((session?.getOutputVolume() ?? 0) - agent) * 0.2;
    const t = time / 1000;
    for (let i = 0; i < lines; i++) {
      const p = i / (lines - 1);
      const warm = i % 2 === 0;
      const loud = Math.min(1, (warm ? you : agent) * 2.2);
      const reach = h * (0.1 + 0.36 * loud);
      pen.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const u = x / w;
        const pinch = Math.sin(Math.PI * u) ** 1.4;
        const wave = Math.sin(u * (7 + p * 3) + t * (1 + loud) + p * 5) + 0.5 * Math.sin(u * 15 - t * 1.6 + p * 9) * (0.3 + loud);
        pen.lineTo(x, h / 2 + wave * pinch * reach * (0.35 + p * 0.65));
      }
      pen.strokeStyle = warm ? '#ff8f6b' : '#bfe6ff';
      pen.globalAlpha = 0.22 + 0.5 * loud + 0.2 * (1 - p);
      pen.lineWidth = 1.2;
      pen.stroke();
    }
  }

  function draw(time = performance.now()) {
    cancelAnimationFrame(frame);
    if (!seen) return;
    paint(reduced ? 0 : time);
    if (!reduced) frame = requestAnimationFrame(draw);
  }

  new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    // Loaded before the click, because iPhones only allow sound that starts within a tap.
    if (seen) load().catch(() => {});
    draw();
  }).observe(voice);
}
