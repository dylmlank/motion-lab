import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { contact, sections } from '../data/site.js';
import { ease } from '../motion.js';
import Magnetic from '../components/Magnetic.jsx';
import ThemeSwitch from '../components/ThemeSwitch.jsx';
import { pageTop } from '../components/Layer.jsx';

const pad = (n) => String(n).padStart(2, '0');

export default function Header({ ready = true }) {
  const [active, setActive] = useState(0);
  const pct = useRef(null);
  const { scrollY, scrollYProgress } = useScroll();
  const tops = useRef([]);

  // Write the % straight to the DOM: no React render on every scroll frame
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (pct.current) pct.current.textContent = `${pad(Math.round(v * 100))}%`;
  });

  // Which section is at mid-screen, from each section's place in the page (pinned sheets stay on
  // screen underneath the next one, so "is it visible" would give the wrong answer)
  const update = (y) => {
    const mid = y + window.innerHeight / 2;
    let i = 0;
    tops.current.forEach((t, k) => { if (t <= mid) i = k; });
    setActive((prev) => (prev === i ? prev : i));
  };
  useMotionValueEvent(scrollY, 'change', update);
  useEffect(() => {
    const measure = () => {
      tops.current = sections.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return Infinity;
        // The WORK portal is the way into the work section, so it counts as part of it
        const lead = el.previousElementSibling;
        return pageTop(lead && lead.classList.contains('portal') ? lead : el);
      });
      update(window.scrollY);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = sections[Math.max(active, 0)];

  return (
    // Slides down once the opening intro has finished
    <motion.header
      className="head"
      initial={false}
      animate={{ y: ready ? '0%' : '-100%' }}
      transition={{ duration: 0.5, ease: ease.out }}
    >
      <a className="head__mark" href="#top" aria-label="Dylan Lankford, back to top">
        <span className="dot" />
        <b>Dylan Lankford</b>
      </a>

      <div className="head__mid" aria-live="polite">
        <span className="head__count">
          <span className="led" data-testid="counter">{pad(Math.max(active, 0) + 1)}</span>
          <span className="label">/ {pad(sections.length)}</span>
        </span>
        <span className="head__name label">
          {/* Section name rolls up as you pass into the next section */}
          <AnimatePresence initial={false} mode="popLayout">
            <motion.span
              key={current.id}
              initial={{ y: '110%', opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '-110%', opacity: 0 }}
              transition={{ duration: 0.25, ease: ease.out }}
            >
              {current.name}
            </motion.span>
          </AnimatePresence>
        </span>
        <span className="head__pct led" ref={pct} data-testid="pct">00%</span>
      </div>

      <div className="head__right">
        <ThemeSwitch />
        <Magnetic>
          <a className="btn btn--head" href={`tel:${contact.tel}`}>Call / text</a>
        </Magnetic>
      </div>
    </motion.header>
  );
}
