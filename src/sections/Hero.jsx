import { useEffect, useRef, useState } from 'react';
import {
  motion,
  stagger,
  useAnimate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { heroFacts } from '../data/site.js';
import { ease, seeded, spring } from '../motion.js';
import Scramble from '../components/Scramble.jsx';
import Spin3D from '../components/Spin3D.jsx';
import Warp from '../components/Warp.jsx';
import { useScenePlayer } from '../scenePlayer.js';

const FRAMES = 96;
const BASE = import.meta.env.BASE_URL;
const frameSrc = (i) => `${BASE}phone/f${String(i + 1).padStart(3, '0')}.webp`;

// Glossy shapes modelled in Blender (tools/phone.blend, "Shapes" collection), each rendered as a
// 24-frame spin (tools/render_spins.py). depth > 1 sits in front of the phone and moves faster on scroll.
const SHAPES = [
  { name: 'torus', left: '1%', top: '2%', size: 'clamp(170px, 27vw, 460px)', depth: 1.5, spin: -40, float: 'a', fps: 12 },
  { name: 'cube', left: '72%', top: '0%', size: 'clamp(130px, 18vw, 310px)', depth: 0.6, spin: 30, float: 'b', fps: 9 },
  { name: 'gem', left: '55%', top: '-4%', size: 'clamp(90px, 10vw, 170px)', depth: 0.8, spin: -25, float: 'c', fps: 16 },
  { name: 'capsule', left: '68%', top: '50%', size: 'clamp(150px, 22vw, 380px)', depth: 1.9, spin: 55, float: 'c', fps: 11 },
  { name: 'star', left: '27%', top: '70%', size: 'clamp(100px, 12vw, 210px)', depth: 1.3, spin: 90, float: 'a', fps: 14 },
  { name: 'sphere', left: '6%', top: '56%', size: 'clamp(110px, 15vw, 250px)', depth: 0.45, spin: 0, float: 'b', fps: 8 },
];
const PUSH = 170; // px: how close the pointer gets before a letter shoves away
const LABELS = [
  { left: '5%', top: '40%', speed: 1.3 },
  { left: '73%', top: '33%', speed: 0.8 },
  { left: '62%', top: '84%', speed: 1.6 },
  { left: '9%', top: '88%', speed: 1.05 },
];

// ---------- The Blender phone: 96 frames of a full turn, drawn to a canvas ----------
function PhoneCanvas({ frame }) {
  const canvas = useRef(null);
  const images = useRef([]);
  const shown = useRef(-1);

  const draw = (v) => {
    const c = canvas.current;
    if (!c) return;
    const want = ((Math.round(v) % FRAMES) + FRAMES) % FRAMES;
    // Use the nearest frame that has finished loading, so the phone never blinks out
    let i = -1;
    for (let d = 0; d < FRAMES && i < 0; d++) {
      for (const j of [want - d, want + d]) {
        const img = images.current[(j + FRAMES) % FRAMES];
        if (img?.complete && img.naturalWidth) { i = (j + FRAMES) % FRAMES; break; }
      }
    }
    if (i < 0 || i === shown.current) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(c.clientWidth * dpr);
    const h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) Object.assign(c, { width: w, height: h });
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(images.current[i], 0, 0, w, h);
    shown.current = i;
  };

  useEffect(() => {
    // Load the face-on frame first, then every 8th, then the rest
    const order = [0, ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i && i % 8 === 0),
      ...Array.from({ length: FRAMES }, (_, i) => i).filter((i) => i % 8 !== 0)];
    images.current = new Array(FRAMES);
    for (const i of order) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => { shown.current = -1; draw(frame.get()); };
      img.src = frameSrc(i);
      images.current[i] = img;
    }
    const onResize = () => { shown.current = -1; draw(frame.get()); };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(frame, 'change', draw);
  return <canvas ref={canvas} role="img" aria-label="Dylan's 3D phone, showing his studio's mobile site" />;
}

// ---------- One letter: rises in during the intro, scatters on scroll ----------
function Letter({ ch, i, word, count, p, reduced, pointer }) {
  const r = seeded(word * 97 + i * 13 + 5);
  const [r1, r2, r3] = [r(), r(), r()];
  const k = reduced ? 0.2 : 1;
  const xEnd = ((i - (count - 1) / 2) * 6 + (word ? 18 : -18) + r1 * 7) * k;
  const yEnd = ((word ? 16 : -16) + r2 * 16) * k;
  const x = useTransform(p, [0, 0.6], ['0vw', `${xEnd}vw`]);
  const y = useTransform(p, [0, 0.6], ['0vh', `${yEnd}vh`]);
  const rotate = useTransform(p, [0, 0.6], [0, reduced ? 0 : r3 * 42]);
  const opacity = useTransform(p, [0.4, 0.72], [1, 0.1]);

  // Shoves away from the mouse and springs back
  const el = useRef(null);
  const px = useSpring(0, spring.release);
  const py = useSpring(0, spring.release);
  const pr = useSpring(0, spring.release);
  useMotionValueEvent(pointer, 'change', ({ x: mx, y: my }) => {
    const r = el.current?.getBoundingClientRect();
    if (!r) return;
    const dx = r.left + r.width / 2 - mx;
    const dy = r.top + r.height / 2 - my;
    const d = Math.hypot(dx, dy) || 1;
    const f = Math.max(0, 1 - d / PUSH);
    px.set((dx / d) * f * 46);
    py.set((dy / d) * f * 46);
    pr.set((dx / d) * f * 14);
  });

  return (
    <motion.span className="hero__l" ref={el} style={{ x, y, rotate, opacity }}>
      <motion.span className="hero__push" style={{ x: px, y: py, rotate: pr }}>
        <span className="mask">
          <span className="mask__in">{ch}</span>
        </span>
      </motion.span>
    </motion.span>
  );
}

function Word({ text, word, className, p, reduced, pointer }) {
  return (
    <span className={`display ${className}`} aria-hidden="true">
      {[...text].map((ch, i) => (
        <Letter key={i} ch={ch} i={i} word={word} count={text.length} p={p} reduced={reduced} pointer={pointer} />
      ))}
    </span>
  );
}

function Shape({ s, p, reduced, pointer }) {
  const y = useTransform(p, [0, 1], ['0vh', `${-s.depth * (reduced ? 20 : 95)}vh`]);
  const rotate = useTransform(p, [0, 1], [0, reduced ? 0 : s.spin]);
  const scale = useTransform(p, [0, 1], [1, reduced ? 1 : 1 + (s.depth - 1) * 0.35]);
  // Nearer shapes swing further when the mouse moves, which sells the depth
  const lean = (axis, size) => (v) => (v.x < 0 ? 0 : (v[axis] / size() - 0.5) * -60 * s.depth);
  const mx = useSpring(useTransform(pointer, lean('x', () => window.innerWidth)), spring.release);
  const my = useSpring(useTransform(pointer, lean('y', () => window.innerHeight)), spring.release);
  return (
    <motion.div
      className={`hero__shape${s.depth > 1 ? ' is-front' : ''}`}
      style={{ left: s.left, top: s.top, width: s.size, y, rotate, scale }}
      data-shape={s.name}
    >
      <motion.div className="hero__shape-par" style={{ x: mx, y: my }}>
        <div className="hero__shape-in">
          <Spin3D name={s.name} fps={s.fps} className={`float float--${s.float}`} />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Label({ text, pos, p }) {
  const y = useTransform(p, [0.08, 0.92], [`${30 * pos.speed}vh`, `${-55 * pos.speed}vh`]);
  const opacity = useTransform(p, [0.1, 0.22, 0.74, 0.88], [0, 1, 1, 0]);
  return (
    <motion.span className="hero__fact label" style={{ left: pos.left, top: pos.top, y, opacity }} data-testid="hero-fact">
      <span className="dot" /> <Scramble text={text} />
    </motion.span>
  );
}

export default function Hero({ onIntroDone }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [scope, animate] = useAnimate();
  const [intro, setIntro] = useState(!reduced);
  const introOver = useRef(reduced);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, 3);

  const frame = useMotionValue(0);
  const count = useMotionValue(0);
  const countText = useTransform(count, (v) => String(Math.round(v)).padStart(3, '0'));
  const pointer = useMotionValue({ x: -9999, y: -9999 });

  useEffect(() => {
    if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const move = (e) => pointer.set({ x: e.clientX, y: e.clientY });
    window.addEventListener('pointermove', move, { passive: true });
    return () => window.removeEventListener('pointermove', move);
  }, [reduced, pointer]);

  // ---------- Intro: ~2s, plays by itself, any input skips to the end ----------
  useEffect(() => {
    const finish = () => {
      if (introOver.current) return;
      introOver.current = true;
      frame.set(0); // frame 96 of the turn is face-on again, same as frame 0
      setIntro(false);
      onIntroDone?.();
    };
    if (reduced) {
      onIntroDone?.();
      return;
    }
    const controls = animate([
      [count, 100, { duration: 0.95, ease: ease.out, at: 0 }],
      ['.l1 .mask__in', { y: ['115%', '0%'], rotate: [12, 0] }, { duration: 0.8, ease: ease.out, delay: stagger(0.05), at: 0.15 }],
      ['.l2 .mask__in', { y: ['115%', '0%'], rotate: [12, 0] }, { duration: 0.8, ease: ease.out, delay: stagger(0.04), at: 0.4 }],
      ['.hero__counter', { opacity: [1, 0], y: [0, -24] }, { duration: 0.4, ease: ease.out, at: 1.0 }],
      ['.hero__wipe', { clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)', 'inset(0 0% 0 100%)'] }, { duration: 0.75, ease: ease.inOut, at: 0.95 }],
      ['.hero__drop', { y: ['-115vh', '0vh'], rotate: [-28, 0], scale: [0.82, 1] }, { type: 'spring', duration: 0.9, bounce: 0.2, at: 1.15 }],
      [frame, [0, FRAMES - 1], { duration: 1.0, ease: ease.out, at: 1.15 }],
      ['.hero__shape-in', { opacity: [0, 1], scale: [0.5, 1] }, { duration: 0.7, ease: ease.out, delay: stagger(0.08), at: 1.3 }],
      ['.hero__late', { opacity: [0, 1], y: [18, 0] }, { duration: 0.5, ease: ease.out, delay: stagger(0.08), at: 1.6 }],
    ]);
    controls.then(finish);

    const skip = () => controls.complete();
    if (window.scrollY > 40) skip(); // landed mid-page (reload, link): no intro
    const opts = { passive: true, once: true };
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'];
    events.forEach((e) => window.addEventListener(e, skip, opts));
    return () => {
      events.forEach((e) => window.removeEventListener(e, skip, opts));
      controls.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------- Scroll scene: the phone turns again and grows as you scroll ----------
  useMotionValueEvent(p, 'change', (v) => {
    if (introOver.current) frame.set(Math.min(Math.max(v / 0.8, 0), 1) * (FRAMES - 1));
  });
  const phoneScale = useTransform(p, [0, 0.85], [1, reduced ? 1 : 1.32]);
  const phoneY = useTransform(p, [0, 1], ['0vh', reduced ? '0vh' : '6vh']);
  const tagOpacity = useTransform(p, [0.7, 0.9], [1, 0]);
  const hint = useTransform(p, [0, 0.06], [1, 0]);

  return (
    <section id="top" className={`hero${intro ? ' is-intro' : ''}`} ref={ref}>
      <div className="hero__stage" ref={scope}>
        <h1 className="hero__name" aria-label="Dylan Lankford">
          <Word text="Dylan" word={0} className="l1" p={p} reduced={reduced} pointer={pointer} />
          <Word text="Lankford" word={1} className="l2" p={p} reduced={reduced} pointer={pointer} />
        </h1>

        <Warp />

        {SHAPES.filter((s) => s.depth <= 1).map((s) => <Shape key={s.name} s={s} p={p} reduced={reduced} pointer={pointer} />)}

        <motion.div className="hero__phone" style={{ scale: phoneScale, y: phoneY }}>
          <div className="hero__drop">
            <PhoneCanvas frame={frame} />
          </div>
        </motion.div>

        {SHAPES.filter((s) => s.depth > 1).map((s) => <Shape key={s.name} s={s} p={p} reduced={reduced} pointer={pointer} />)}

        {heroFacts.map((t, i) => <Label key={t} text={t} pos={LABELS[i]} p={p} />)}

        <div className="hero__meta">
          <motion.p className="hero__tag" style={{ opacity: tagOpacity }}>
            <span className="hero__late">Websites + AI setups for local businesses</span>
          </motion.p>
          <motion.span className="hero__hint label" style={{ opacity: hint }}>
            <span className="hero__late">Scroll ↓</span>
          </motion.span>
        </div>

        {!reduced && (
          <>
            <div className="hero__counter led" aria-hidden="true">
              <motion.span>{countText}</motion.span>
            </div>
            <div className="hero__wipe" aria-hidden="true" />
          </>
        )}
      </div>
    </section>
  );
}
