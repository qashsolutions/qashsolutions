// The sliders on an industry page. Multiplies the visitor's own numbers and shows the total.
export function startValue({ inputs, times, unit }) {
  const sum = document.getElementById('sum');
  const ranges = inputs.map((_, i) => document.getElementById(`v${i}`));
  const update = () => {
    let total = times;
    ranges.forEach((range, i) => {
      const value = Number(range.value);
      const kind = inputs[i].unit;
      total *= kind === '%' ? value / 100 : value;
      document.getElementById(`o${i}`).textContent = kind === '$' ? `$${value.toLocaleString('en-US')}` : `${value}${kind ?? ''}`;
      range.style.setProperty('--at', `${((value - range.min) / (range.max - range.min)) * 100}%`);
    });
    const text = Math.round(total).toLocaleString('en-US');
    if (unit === '$') {
      sum.textContent = `$${text}`;
    } else {
      const small = document.createElement('small');
      small.textContent = unit;
      sum.replaceChildren(`${text} `, small);
    }
  };
  ranges.forEach((range) => range.addEventListener('input', update));
  update();
}
