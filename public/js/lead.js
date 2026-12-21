// A form with name, email, phone and message. Used on the home page and inside the agent.
// Only the visitor can send it.
export const FIELDS = ['name', 'email', 'phone', 'message'];

export function wireLead(form, { source, onSent }) {
  const status = form.querySelector('[role=status]');
  const send = form.querySelector('[type=submit]');
  const hint = status.textContent;
  const field = (name) => form.elements[name];
  const value = (name) => field(name).value.trim();

  function mark(wrong) {
    for (const name of FIELDS) {
      if (wrong.includes(name)) field(name).setAttribute('aria-invalid', 'true');
      else field(name).removeAttribute('aria-invalid');
    }
    if (wrong.length) field(wrong[0]).focus();
  }

  function check() {
    if (!value('name')) return ['name', 'What should we call you?'];
    if (!value('email') && !value('phone')) return ['email', 'Add an email or a phone number, so we can reply.'];
    if (value('email') && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value('email'))) return ['email', 'That email doesn’t look complete.'];
    if (value('phone') && value('phone').replace(/\D/g, '').length < 7) return ['phone', 'That phone number looks short.'];
    if (!value('message')) return ['message', 'Tell us what it’s about.'];
    return null;
  }

  function offerText() {
    const link = document.createElement('a');
    link.href = `sms:+16825149947?&body=${encodeURIComponent(`${value('message')}\n${value('name')}`)}`;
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
    send.disabled = true;
    status.textContent = 'Sending…';
    try {
      const body = Object.fromEntries(new FormData(form));
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...body, source }),
      });
      if (res.ok) {
        const thanks = `Thanks, ${body.name.trim().split(/\s+/)[0]}. We have it, and a person will reply.`;
        form.reset();
        status.textContent = thanks;
        onSent?.(thanks);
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

  return {
    values: () => Object.fromEntries(FIELDS.map((name) => [name, value(name)])),
    // Puts in what the agent heard. Returns what is still missing, for the agent.
    fill(values) {
      for (const name of FIELDS) {
        const next = typeof values?.[name] === 'string' ? values[name].trim() : '';
        if (!next) continue;
        const input = field(name);
        input.value = next.slice(0, input.maxLength);
        input.removeAttribute('aria-invalid');
        input.classList.remove('filled');
        void input.offsetWidth; // restarts the glow when the agent corrects a field
        input.classList.add('filled');
        status.textContent = hint;
      }
      const missing = [
        !value('name') && 'name',
        !value('email') && !value('phone') && 'email or phone',
        !value('message') && 'what they need',
      ].filter(Boolean);
      return missing.length ? `Filled in. Still missing: ${missing.join(', ')}.` : 'Filled in. Nothing is missing. The visitor can press Send.';
    },
  };
}
