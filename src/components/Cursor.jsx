import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react';
import { ease, spring } from '../motion.js';

const SPARKS = 12;

// A blend-mode cursor that trails the pointer, swells over anything clickable and says what it does.
// Every click throws a burst of sparks. Mouse only: touch and reduced motion keep the normal cursor.
export default function Cursor() {
  const [on, setOn] = useState(false);
  const [label, setLabel] = useState(null);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, spring.ui);
  const ry = useSpring(y, spring.ui);

  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setOn(true);
    document.documentElement.classList.add('has-cursor');
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const t = e.target.closest?.('a, button, [data-cursor]');
      setHot(!!t);
      setLabel(t?.dataset.cursor || (t?.matches('a[target=_blank]') ? 'Open ↗' : null));
    };
    const burst = (e) => {
      for (let i = 0; i < SPARKS; i++) {
        const s = document.createElement('span');
        s.className = 'spark';
        s.style.left = `${e.clientX}px`;
        s.style.top = `${e.clientY}px`;
        document.body.appendChild(s);
        const a = (i / SPARKS) * Math.PI * 2 + Math.random() * 0.4;
        const d = 40 + Math.random() * 50;
        s.animate(
          [
            { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
            { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0.3)`, opacity: 0 },
          ],
          { duration: 600, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' },
        ).onfinish = () => s.remove();
      }
    };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', burst, { passive: true });
    return () => {
      document.documentElement.classList.remove('has-cursor');
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', burst);
    };
  }, [x, y]);

  if (!on) return null;
  return (
    <>
      <motion.div className="cursor-dot" style={{ x, y }} aria-hidden="true" />
      <motion.div
        className="cursor-ring"
        style={{ x: rx, y: ry }}
        animate={{ scale: label ? 2.6 : hot ? 1.8 : 1 }}
        transition={{ duration: 0.3, ease: ease.out }}
        aria-hidden="true"
      >
        <AnimatePresence>
          {label && (
            <motion.span
              key={label}
              className="cursor-label"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, ease: ease.out }}
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
