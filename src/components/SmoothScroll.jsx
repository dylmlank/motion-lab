import { useEffect } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { pageTop } from './Layer.jsx';
import { scroller, stopScene } from '../scenePlayer.js';

// Whole-page glide for mouse wheels. Touch keeps native scrolling; reduced motion keeps normal scrolling.
// In-page links are handled here for everyone, because pinned layers confuse the browser's own jump.
// A link jump passes straight through the played scenes without starting them.
export default function SmoothScroll() {
  useEffect(() => {
    const plain = matchMedia('(prefers-reduced-motion: reduce), (pointer: coarse)').matches;
    const lenis = plain ? null : new Lenis({ autoRaf: true });
    scroller.lenis = lenis;
    let navTimer;
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#"]');
      const id = a?.getAttribute('href').slice(1);
      const target = id && document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      stopScene();
      const y = id === 'top' ? 0 : Math.max(0, pageTop(target) - 64);
      const done = () => { scroller.navigating = false; };
      scroller.navigating = true;
      clearTimeout(navTimer);
      navTimer = setTimeout(done, 3000); // fallback if the jump is interrupted
      if (lenis) lenis.scrollTo(y, { onComplete: done });
      else {
        window.addEventListener('scrollend', done, { once: true });
        window.scrollTo({ top: y, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    };
    document.addEventListener('click', onClick);
    return () => {
      document.removeEventListener('click', onClick);
      clearTimeout(navTimer);
      scroller.lenis = null;
      lenis?.destroy();
    };
  }, []);
  return null;
}
