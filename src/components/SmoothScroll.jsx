import { useEffect } from 'react';
import { pageTop } from './Layer.jsx';

// Scrolling is the browser's own. This only handles in-page links, because pinned layers confuse
// the browser's built-in jump.
export default function SmoothScroll() {
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      const id = a?.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const top = id === 'top' ? 0 : Math.max(0, pageTop(target) - 64);
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top, behavior: calm ? 'auto' : 'smooth' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
