import { guidedAnswer } from './guided.js';

const PHONE = '+16825149947';

export function startChat({ showSection }) {
  const $ = (id) => document.getElementById(id);
  const [agent, form, input, panel, talk, tries, mode] = ['agent', 'ask', 'ask-input', 'panel', 'talk', 'tries', 'agent-mode'].map($);
  const history = [];
  let busy = false;

  const open = () => { panel.hidden = false; agent.classList.add('open'); };
  const close = () => { panel.hidden = true; agent.classList.remove('open'); };
  // Keep the latest question at the top, so the start of a long reply stays readable.
  const toEnd = () => {
    const question = [...talk.querySelectorAll('.you')].at(-1);
    talk.scrollTop = question ? question.offsetTop - talk.offsetTop : 0;
  };

  function bubble(kind, text = '') {
    const el = document.createElement('p');
    el.className = `say ${kind}`;
    el.textContent = text;
    talk.append(el);
    toEnd();
    return el;
  }

  function draftCard(body) {
    const card = document.createElement('div');
    card.className = 'draft';
    const label = document.createElement('label');
    label.textContent = 'Draft text to Qash Solutions';
    const area = document.createElement('textarea');
    area.rows = 4;
    area.value = body;
    label.append(area);
    const row = document.createElement('div');
    const yes = document.createElement('a');
    yes.className = 'btn solid';
    yes.textContent = 'Approve and open Messages';
    const link = () => { yes.href = `sms:${PHONE}?&body=${encodeURIComponent(area.value)}`; };
    area.addEventListener('input', link);
    link();
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn';
    copy.textContent = 'Copy';
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(area.value);
        copy.textContent = 'Copied';
      } catch {
        area.select();
        copy.textContent = 'Press copy';
      }
    });
    row.append(yes, copy);
    const note = document.createElement('p');
    note.textContent = 'Nothing is sent until you send it from your phone.';
    card.append(label, row, note);
    talk.append(card);
    toEnd();
  }

  function useTool(name, value) {
    if (name === 'draft_message') draftCard(value.body);
    if (name === 'show_section') {
      if (innerWidth < 1024) {
        const go = document.createElement('button');
        go.type = 'button';
        go.className = 'btn go';
        go.textContent = 'Show me';
        go.addEventListener('click', () => { close(); showSection(value.section); });
        talk.append(go);
        toEnd();
      } else {
        showSection(value.section);
      }
    }
  }

  async function live(onText) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: history }),
    });
    if (res.status === 429) return { limited: true };
    if (!res.ok || !res.body) return null;
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    const tools = [];
    let rest = '';
    let text = '';
    let gap = false;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      rest += value;
      const rows = rest.split('\n');
      rest = rows.pop();
      for (const row of rows) {
        if (!row) continue;
        const event = JSON.parse(row);
        if (event.type === 'text') {
          text += (gap && text && !/\s$/.test(text) ? ' ' : '') + event.text;
          gap = false;
          onText(text);
        }
        if (event.type === 'break') gap = true;
        if (event.type === 'tool') { tools.push(event); useTool(event.name, event.input); }
      }
    }
    return text || tools.length ? { text } : null;
  }

  async function ask(question) {
    question = question.trim();
    if (!question || busy) return;
    busy = true;
    open();
    tries.hidden = true;
    input.value = '';
    bubble('you', question);
    history.push({ role: 'user', content: question });
    const reply = bubble('agent wait');
    const write = (text) => { reply.classList.remove('wait'); reply.textContent = text; toEnd(); };

    let result = null;
    try {
      result = await live(write);
    } catch (err) {
      console.warn('Live agent unavailable', err);
    }
    if (result?.limited) {
      write('That’s a lot of questions in a short time. Give me a few minutes, or text 682-514-9947.');
      history.pop();
    } else if (result) {
      mode.textContent = 'Live AI agent';
      if (!result.text) reply.remove();
      history.push({ role: 'assistant', content: result.text || 'Shown on screen.' });
    } else if (reply.textContent) {
      write(`${reply.textContent} … I lost the connection. Ask me again?`);
      history.pop();
    } else {
      const answer = guidedAnswer(question);
      mode.textContent = 'Prepared answers. The live agent is offline.';
      write(answer.text);
      history.push({ role: 'assistant', content: answer.text });
      if (answer.draft) useTool('draft_message', { body: answer.draft });
      if (answer.section) useTool('show_section', { section: answer.section });
    }
    busy = false;
  }

  bubble('agent', 'Hi. Tell me what your business does, and I’ll tell you where agents could take work off your plate.');
  form.addEventListener('submit', (e) => { e.preventDefault(); ask(input.value); });
  input.addEventListener('focus', open);
  tries.addEventListener('click', (e) => { if (e.target.matches('button')) ask(e.target.textContent); });
  $('panel-close').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { close(); input.blur(); } });
  document.addEventListener('pointerdown', (e) => {
    if (!panel.hidden && !agent.contains(e.target) && !e.target.closest('[data-ask]')) close();
  });
  document.querySelectorAll('[data-ask]').forEach((b) => b.addEventListener('click', () => { open(); input.focus({ preventScroll: true }); }));
}
