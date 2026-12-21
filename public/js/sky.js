// The time of day, as light. Used by the evening scene and the day log.
export const hourText = (minutes) => {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
};

const RISE = 6 * 60;
const SET = 20 * 60 + 15; // a long Texas summer evening

export function setSky(node, minutes) {
  const k = (minutes - RISE) / (SET - RISE);
  const height = Math.sin(Math.PI * Math.max(-0.2, Math.min(1.2, k)));
  node.style.setProperty('--sun-x', k.toFixed(3));
  node.style.setProperty('--sun-y', height.toFixed(3));
  node.style.setProperty('--light', Math.max(0, Math.min(1, height * 2.2 + 0.35)).toFixed(3));
}
