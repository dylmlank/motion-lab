import { useEffect, useRef } from 'react';
import { useAnimationFrame, useInView, useReducedMotion, useScroll, useVelocity } from 'motion/react';

const COUNT = 280;

// A starfield behind the phone. It drifts toward you, and the faster you scroll the longer
// the stars streak, like jumping to warp.
export default function Warp() {
  const canvas = useRef(null);
  const stars = useRef([]);
  const color = useRef('#ff5a1f');
  const speed = useRef(0);
  const inView = useInView(canvas);
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);

  useEffect(() => {
    const seed = () => ({ x: (Math.random() - 0.5) * 2, y: (Math.random() - 0.5) * 2, z: Math.random() });
    stars.current = Array.from({ length: COUNT }, seed);
    const readColor = () => { color.current = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim() || '#ff5a1f'; };
    readColor();
    const mo = new MutationObserver(readColor);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => mo.disconnect();
  }, []);

  useAnimationFrame((_, delta) => {
    const c = canvas.current;
    if (!c || !inView) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    // Ease toward the target speed so streaks grow and fade smoothly
    const target = reduced ? 0 : 0.06 + Math.min(Math.abs(velocity.get()) / 1400, 2.4);
    speed.current += (target - speed.current) * Math.min(1, delta / 120);
    const v = speed.current;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = color.current;
    ctx.fillStyle = color.current;
    ctx.lineCap = 'round';
    const cx = w / 2;
    const cy = h * 0.45;
    const f = Math.max(w, h) * 0.5;
    for (const s of stars.current) {
      const z0 = s.z;
      s.z -= (delta / 1000) * v * 0.5;
      if (s.z <= 0.02) { s.x = (Math.random() - 0.5) * 2; s.y = (Math.random() - 0.5) * 2; s.z = 1; continue; }
      const px = cx + (s.x / s.z) * f;
      const py = cy + (s.y / s.z) * f;
      if (px < 0 || px > w || py < 0 || py > h) continue;
      const alpha = Math.min(1, (1 - s.z) * 1.4);
      ctx.globalAlpha = alpha * 0.85;
      const tail = Math.min(z0 + v * 0.06, 1);
      const qx = cx + (s.x / tail) * f;
      const qy = cy + (s.y / tail) * f;
      const size = (1 - s.z) * 2.6 * dpr;
      if (v > 0.25) {
        ctx.lineWidth = size;
        ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(px, py); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.arc(px, py, size / 2 + 0.4, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  });

  return <canvas ref={canvas} className="hero__warp" aria-hidden="true" />;
}
