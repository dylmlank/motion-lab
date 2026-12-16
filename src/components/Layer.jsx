import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { spring } from '../motion.js';

// Where an element sits in the page as if nothing were pinned. Anchor links and the header
// counter use this, because a pinned layer's on-screen position no longer matches its place in the page.
export function pageTop(el) {
  const layer = el.closest('.layer');
  if (!layer) return el.getBoundingClientRect().top + window.scrollY;
  const inner = layer.firstElementChild;
  return layer.previousElementSibling.offsetTop + (el.parentElement === inner ? el.offsetTop : 0);
}

// One sheet in the section stack. It scrolls normally until its bottom reaches the bottom of the
// screen, then stays put while the next sheet slides up over it. As it gets covered it shrinks,
// tilts back and dims, so the two sections trade places instead of just scrolling past.
export default function Layer({ children, z, pin = true, clear = false }) {
  const mark = useRef(null);
  const el = useRef(null);
  const geo = useRef({ start: Infinity, vh: 1 });
  const [top, setTop] = useState(0);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();

  useLayoutEffect(() => {
    const measure = () => {
      const h = el.current.offsetHeight;
      const vh = window.innerHeight;
      geo.current = { start: mark.current.offsetTop + h - vh, vh };
      setTop(Math.min(0, vh - h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.current);
    ro.observe(document.body);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  // 0 while in view, 1 once the next sheet fully covers this one
  const p = useTransform(scrollY, (y) => {
    const { start, vh } = geo.current;
    return pin ? Math.min(Math.max((y - start) / vh, 0), 1) : 0;
  });
  const scale = useTransform(p, [0, 1], [1, reduced ? 1 : 0.84]);
  const rotate = useTransform(p, [0, 1], [0, reduced ? 0 : -3]);
  const y = useTransform(p, [0, 1], ['0vh', reduced ? '0vh' : '-6vh']);
  const dim = useTransform(p, [0, 1], [0, 0.72]);
  // Scroll hard and the whole sheet leans into it, then springs back upright
  // (only sheets on screen lean, so off-screen ones never need repainting)
  // Speed is measured every frame, so the lean always returns to 0 once scrolling stops.
  const onScreen = useInView(el, { margin: '25% 0px' });
  const lean = useMotionValue(0);
  const last = useRef(null);
  useAnimationFrame((t) => {
    const yNow = scrollY.get();
    const prev = last.current;
    last.current = { y: yNow, t };
    if (!prev || reduced || !onScreen) return lean.set(0);
    const v = ((yNow - prev.y) / Math.max(t - prev.t, 1)) * 1000;
    lean.set(Math.max(-2.6, Math.min(2.6, (-v / 4000) * 2.6)));
  });
  const skewY = useSpring(lean, spring.release);

  return (
    <>
      <div ref={mark} className="layer__mark" aria-hidden="true" />
      <div ref={el} className={`layer${clear ? ' layer--clear' : ''}`} style={{ top: pin ? top : 0, zIndex: z, position: pin ? 'sticky' : 'relative' }}>
        <motion.div className="layer__in" style={{ scale, rotate, y, skewY }}>
          {children}
          <motion.div className="layer__dim" style={{ opacity: dim }} aria-hidden="true" />
        </motion.div>
      </div>
    </>
  );
}
