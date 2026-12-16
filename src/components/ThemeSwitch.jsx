import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { spring } from '../motion.js';

export const THEMES = [
  { id: 'ember', name: 'Ember', swatch: '#ff5a1f' },
  { id: 'acid', name: 'Acid', swatch: '#c6ff2e' },
  { id: 'ultraviolet', name: 'Ultraviolet', swatch: '#ff3dbb' },
  { id: 'ice', name: 'Ice', swatch: '#2ee6ff' },
  { id: 'paper', name: 'Paper', swatch: '#e8321e' },
];

function apply(id) {
  if (id === 'ember') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = id;
}

// Five colour schemes. Switching paints the new one in as a circle growing out of the dot you clicked.
export default function ThemeSwitch() {
  const [theme, setTheme] = useState(() => localStorage.getItem('dl-theme') || 'ember');
  useEffect(() => apply(theme), [theme]);

  const pick = (id, e) => {
    if (id === theme) return;
    localStorage.setItem('dl-theme', id);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduced) {
      setTheme(id);
      return;
    }
    const x = e.clientX;
    const y = e.clientY;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => {
      apply(id);
      setTheme(id);
    });
    vt.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    });
  };

  return (
    <div className="themes" role="radiogroup" aria-label="Color scheme">
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          role="radio"
          aria-checked={theme === t.id}
          aria-label={t.name}
          title={t.name}
          className="themes__dot"
          style={{ '--sw': t.swatch }}
          data-cursor={t.name}
          onClick={(e) => pick(t.id, e)}
        >
          {theme === t.id && <motion.span layoutId="theme-ring" className="themes__ring" transition={spring.ui} />}
        </button>
      ))}
    </div>
  );
}
