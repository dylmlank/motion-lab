// A ripped-paper edge for the cream sections. Same seed = same rip on every render.
function ripPath(seed) {
  let s = seed;
  const rand = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  let d = 'M0 28 L0 16';
  for (let x = 0; x <= 1200; x += 14 + rand() * 22) d += ` L${x.toFixed(1)} ${(6 + rand() * 16).toFixed(1)}`;
  return `${d} L1200 14 L1200 28 Z`;
}

export default function Torn({ side = 'top', seed = 7 }) {
  return (
    <svg className={`torn torn--${side}`} viewBox="0 0 1200 28" preserveAspectRatio="none" aria-hidden="true">
      <path d={ripPath(seed)} fill="currentColor" />
    </svg>
  );
}
