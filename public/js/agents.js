// The Agents page: pick a function, switch who is asking, and work out cash that arrives sooner.
export function startCrew(agents) {
  const detail = document.getElementById('detail');
  const buttons = [...document.querySelectorAll('[data-agent]')];
  const fill = (name, text) => { detail.querySelector(`[data-f=${name}]`).textContent = text; };
  buttons.forEach((button) => button.addEventListener('click', () => {
    const a = agents.find(({ id }) => id === button.dataset.agent);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    for (const f of ['name', 'line', 'asks', 'measure']) fill(f, a[f]);
    detail.querySelector('ul').replaceChildren(...a.does.map((text) => Object.assign(document.createElement('li'), { textContent: text })));
    detail.classList.remove('swap');
    void detail.offsetWidth; // restarts the fade
    detail.classList.add('swap');
    if (innerWidth < 1000) detail.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }));
}

export function startViews(roles) {
  const buttons = [...document.querySelectorAll('[data-view]')];
  const lamps = [...document.querySelectorAll('#lamps li')];
  buttons.forEach((button) => button.addEventListener('click', () => {
    const role = roles.find(({ id }) => id === button.dataset.view);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    document.getElementById('says').textContent = role.says;
    document.getElementById('can').textContent = role.approves;
    lamps.forEach((lamp) => {
      const on = role.sees.includes(lamp.dataset.lamp);
      lamp.classList.toggle('on', on);
      lamp.querySelector('.sr').textContent = on ? 'visible' : 'hidden';
    });
  }));
}

export function startSum() {
  const [bill, days] = ['bill', 'days'].map((id) => document.getElementById(id));
  const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
  const work = () => {
    document.getElementById('bill-out').textContent = money(bill.value);
    document.getElementById('days-out').textContent = `${days.value} day${days.value === '1' ? '' : 's'}`;
    document.getElementById('freed').textContent = money((bill.value / 30) * days.value);
  };
  [bill, days].forEach((input) => input.addEventListener('input', work));
  work();
}
