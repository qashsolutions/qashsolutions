// The approach page: one example per step for the chosen industry, and the trick email.
export function startPhases(trades) {
  const tabs = [...document.querySelectorAll('[data-trade]')];
  const list = document.getElementById('phases');
  const examples = [...list.querySelectorAll('.example')];
  const pick = (tab) => {
    tabs.forEach((t) => {
      t.setAttribute('aria-selected', String(t === tab));
      t.tabIndex = t === tab ? 0 : -1;
    });
    list.setAttribute('aria-labelledby', tab.id);
    examples.forEach((node, i) => {
      node.textContent = trades[tab.dataset.trade][i];
      node.classList.remove('swap');
      void node.offsetWidth; // restarts the fade
      node.classList.add('swap');
    });
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => pick(tab));
    tab.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      pick(next);
    });
  });
}

export function startAttack() {
  const box = document.getElementById('inbox');
  const reply = document.getElementById('inbox-reply');
  const button = document.getElementById('attack');
  const calm = [button.textContent, reply.textContent];
  button.addEventListener('click', () => {
    const attacked = box.dataset.state === 'calm';
    box.dataset.state = attacked ? 'attacked' : 'calm';
    button.textContent = attacked ? 'Reset' : calm[0];
    reply.textContent = attacked ? 'Order ignored. The question is answered, and you get an alert.' : calm[1];
  });
}
