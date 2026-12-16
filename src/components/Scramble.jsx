import { useEffect, useRef } from 'react';
import { useInView } from 'motion/react';

const GLYPHS = '!<>-_/[]{}=+*^?#ABCDEFGHJKLMNPRSTUVWXYZ0123456789';

// Text decodes from random characters, left to right, when it scrolls in and again on hover.
export default function Scramble({ text, className, as: Tag = 'span', duration = 650 }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const run = useRef(0);

  const play = () => {
    const el = ref.current;
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = ++run.current;
    const start = performance.now();
    const tick = (now) => {
      if (id !== run.current) return;
      const t = Math.min((now - start) / duration, 1);
      const solved = Math.floor(t * text.length);
      let out = text.slice(0, solved);
      for (let i = solved; i < text.length; i++) out += text[i] === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      el.textContent = out;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = text;
    };
    requestAnimationFrame(tick);
  };

  useEffect(() => {
    if (inView) play();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, text]);

  return (
    <Tag className={className} aria-label={text} onPointerEnter={play}>
      <span ref={ref} aria-hidden="true">{text}</span>
    </Tag>
  );
}
