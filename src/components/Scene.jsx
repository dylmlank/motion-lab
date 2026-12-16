import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useScenePlayer } from '../scenePlayer.js';

const BASE = import.meta.env.BASE_URL;
const FRAMES = 120;
const src = (i) => `${BASE}desk/f${String(i + 1).padStart(3, '0')}.webp`;

// Camera data from tools/build_desk.py, so the viewfinder reads what the Blender camera did
const LENS = { at: [0, 31, 55, 77, 99, 119], mm: [24, 28, 35, 40, 46, 50], f: [4, 2.8, 1.6, 1.8, 2.8, 8] };
const lerpKeys = (frame, values) => {
  const k = LENS.at.findIndex((a) => a >= frame);
  if (k <= 0) return values[0];
  const t = (frame - LENS.at[k - 1]) / (LENS.at[k] - LENS.at[k - 1]);
  return values[k - 1] + (values[k] - values[k - 1]) * t;
};

// Every line here is a fact from src/data/site.js
const CAPTIONS = [
  { at: [0.03, 0.2], kicker: 'Scene 02 — The studio', text: 'One person. Every pixel.' },
  { at: [0.25, 0.41], kicker: 'On location', text: 'Made in Issaquah, WA.' },
  { at: [0.46, 0.62], kicker: 'Business plan', text: 'Custom design matched to your brand.' },
  { at: [0.67, 0.82], kicker: 'Turnaround', text: 'Live in 1–2 weeks.' },
  { at: [0.86, 0.99], kicker: 'Now showing', text: 'Websites + AI setups', chip: true },
];

function Caption({ c, p }) {
  const [a, b] = c.at;
  const opacity = useTransform(p, [a, a + 0.04, b - 0.04, b], [0, 1, 1, 0]);
  const y = useTransform(p, [a, b], ['3vh', '-3vh']);
  const blur = useTransform(p, [a, a + 0.04, b - 0.04, b], ['blur(10px)', 'blur(0px)', 'blur(0px)', 'blur(10px)']);
  return (
    <motion.div className={`scene__cap${c.chip ? ' scene__cap--chip' : ''}`} style={{ opacity, y, filter: blur }}>
      <span className="label">{c.kicker}</span>
      {c.chip ? <span className="label">{c.text}</span> : <p className="display">{c.text}</p>}
    </motion.div>
  );
}

const pad = (n) => String(Math.floor(n)).padStart(2, '0');

// A Blender camera move through Dylan's night desk, scrubbed by scroll like a film reel. Letterbox
// bars close in, a viewfinder shows live lens data and timecode, and the shot ends square on
// Dylan's own site so the work section can take over.
export default function Scene() {
  const ref = useRef(null);
  const canvas = useRef(null);
  const images = useRef([]);
  const shown = useRef(-1);
  const hud = useRef(null);
  const reduced = useReducedMotion();
  const near = useInView(ref, { margin: '150% 0px', once: true });
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, 4);

  const draw = (i) => {
    const c = canvas.current;
    const img = images.current[i];
    if (!c || !img?.complete || !img.naturalWidth) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; shown.current = -1; }
    if (shown.current === i) return true;
    // cover: fill the screen, crop the overflow evenly
    const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * s;
    const dh = img.naturalHeight * s;
    c.getContext('2d').drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
    shown.current = i;
    return true;
  };

  const render = (v) => {
    const f = Math.min(FRAMES - 1, Math.max(0, Math.round(v * (FRAMES - 1))));
    // a frame that hasn't arrived yet shows the nearest earlier one that has
    for (let i = f; i >= 0; i--) if (draw(i)) break;
    const el = hud.current;
    if (el) {
      el.querySelector('[data-lens]').textContent = `${Math.round(lerpKeys(f, LENS.mm))}MM · f/${lerpKeys(f, LENS.f).toFixed(1)}`;
      el.querySelector('[data-tc]').textContent = `00:00:${pad(f / 24)}:${pad(f % 24)}`;
    }
  };

  useEffect(() => {
    if (!near || reduced) return;
    images.current = Array.from({ length: FRAMES }, (_, i) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => render(p.get());
      img.src = src(i);
      return img;
    });
    const onResize = () => { shown.current = -1; render(p.get()); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near, reduced]);

  useMotionValueEvent(p, 'change', render);

  const bars = useTransform(p, [0, 0.07, 0.9, 1], [0, 1, 1, 0]);
  const hudIn = useTransform(p, [0.02, 0.08, 0.9, 0.97], [0, 1, 1, 0]);
  const leakA = useTransform(p, [0, 0.25, 0.45, 0.7, 0.9], [0, 0.55, 0.12, 0.5, 0]);
  const leakAx = useTransform(p, [0, 1], ['-20vw', '35vw']);
  const leakB = useTransform(p, [0.1, 0.35, 0.6, 0.85], [0, 0.4, 0.05, 0.45]);
  const leakBx = useTransform(p, [0, 1], ['25vw', '-30vw']);

  if (reduced) {
    return (
      <section className="scene scene--still" aria-label="The studio">
        <img className="scene__still" src={src(77)} alt="Dylan's desk at night: a laptop showing his studio site, an orange mug and a desk lamp" />
        <div className="scene__caps-still">
          {CAPTIONS.map((c) => (
            <p key={c.text}><span className="label">{c.kicker}</span> {c.text}</p>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section className="scene" ref={ref} aria-label="The studio">
      <div className="scene__pin">
        <canvas ref={canvas} className="scene__film" role="img" aria-label="A camera glides across Dylan's desk at night and pushes into a laptop showing his studio site" />
        <motion.div className="scene__leak scene__leak--a" style={{ opacity: leakA, x: leakAx }} aria-hidden="true" />
        <motion.div className="scene__leak scene__leak--b" style={{ opacity: leakB, x: leakBx }} aria-hidden="true" />
        <div className="scene__vignette" aria-hidden="true" />
        {CAPTIONS.map((c) => <Caption key={c.text} c={c} p={p} />)}
        <motion.div className="scene__hud label" ref={hud} style={{ opacity: hudIn }} aria-hidden="true">
          <i className="scene__corner scene__corner--tl" /><i className="scene__corner scene__corner--tr" />
          <i className="scene__corner scene__corner--bl" /><i className="scene__corner scene__corner--br" />
          <span className="scene__rec"><b /> REC</span>
          <span className="scene__slate">SC 02 · TK 1 · The studio</span>
          <span className="scene__lens" data-lens>24MM · f/4.0</span>
          <span className="scene__tc" data-tc>00:00:00:00</span>
        </motion.div>
        <motion.div className="scene__bar scene__bar--top" style={{ scaleY: bars }} aria-hidden="true" />
        <motion.div className="scene__bar scene__bar--bot" style={{ scaleY: bars }} aria-hidden="true" />
      </div>
    </section>
  );
}
