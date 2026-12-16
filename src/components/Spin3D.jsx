import { useEffect, useRef } from 'react';
import { useAnimationFrame, useInView, useReducedMotion, useScroll, useSpring, useVelocity } from 'motion/react';
import { spring } from '../motion.js';
import { COLS, spinFrames, spinRows, spinSheet } from '../spin.js';

// Plays a looping 3D spin rendered in Blender, one frame at a time from its sprite sheet.
// It turns on its own and spins faster while you scroll, or follows `progress` (0..1) if given.
export default function Spin3D({ name, fps = 14, turns = 1, progress, className = '', label }) {
  const frames = spinFrames(name);
  const canvas = useRef(null);
  const sheet = useRef(null);
  const pos = useRef(0);
  const shown = useRef(-1);
  const inView = useInView(canvas, { margin: '200px' });
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), spring.ui);

  const draw = (i) => {
    const c = canvas.current;
    const img = sheet.current;
    if (!c || !img?.complete || !img.naturalWidth || shown.current === i) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(c.clientWidth * dpr));
    if (c.width !== w) c.width = c.height = w;
    const fw = img.naturalWidth / COLS;
    const fh = img.naturalHeight / spinRows(name);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, w);
    ctx.drawImage(img, (i % COLS) * fw, Math.floor(i / COLS) * fh, fw, fh, 0, 0, w, w);
    shown.current = i;
  };

  useEffect(() => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { shown.current = -1; draw(0); };
    img.src = spinSheet(name);
    sheet.current = img;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  useAnimationFrame((_, delta) => {
    if (!inView) return;
    if (progress) {
      pos.current = progress.get() * frames * turns;
    } else if (!reduced) {
      const boost = Math.min(Math.abs(speed.get()) / 400, 6);
      pos.current += (delta / 1000) * fps * (1 + boost);
    }
    draw(((Math.floor(pos.current) % frames) + frames) % frames);
  });

  return (
    <canvas
      ref={canvas}
      className={`spin tint ${className}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : 'true'}
    />
  );
}
