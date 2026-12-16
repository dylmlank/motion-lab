import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import Matter from 'matter-js';
import { COLS, spinRows, spinSheet } from '../spin.js';

const MODELS = ['torus', 'cube', 'gem', 'capsule', 'star', 'sphere', 'chat', 'pin', 'bolt', 'browser', 'plane', 'monogram', 'mug', 'laptop', 'lamp'];

// The Blender models drop into the footer and pile up. Grab one to throw it around.
export default function Playground() {
  const box = useRef(null);
  const sprites = useRef([]);
  const [count, setCount] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const el = box.current;
    let engine, raf, grab, loop, started = false, visible = false;
    const { Engine, Bodies, Composite, Constraint, Body } = Matter;

    const start = () => {
      started = true;
      const w = el.clientWidth;
      const h = el.clientHeight;
      const r = Math.max(30, Math.min(66, w / 20));
      const n = w < 700 ? 12 : 24;
      setCount(n);
      engine = Engine.create({ gravity: { y: 1.1 } });
      const wall = { isStatic: true, restitution: 0.4 };
      Composite.add(engine.world, [
        Bodies.rectangle(w / 2, h + 50, w * 3, 100, wall),
        Bodies.rectangle(-50, h / 2 - 1500, 100, h + 3000, wall),
        Bodies.rectangle(w + 50, h / 2 - 1500, 100, h + 3000, wall),
      ]);
      const bodies = Array.from({ length: n }, (_, i) =>
        Bodies.circle(r + Math.random() * (w - 2 * r), -r - i * (r * 1.1) - Math.random() * 200, r * 0.82, {
          restitution: 0.55,
          friction: 0.05,
          frictionAir: 0.008,
          angle: Math.random() * Math.PI,
        }),
      );
      Composite.add(engine.world, bodies);

      // Fixed 60Hz steps keep the physics stable whatever the screen's refresh rate
      const STEP = 1000 / 60;
      let last = performance.now();
      let acc = 0;
      const tick = (now) => {
        if (!visible) { raf = 0; return; }
        acc += Math.min(now - last, 100);
        last = now;
        while (acc >= STEP) { Engine.update(engine, STEP); acc -= STEP; }
        bodies.forEach((b, i) => {
          // A model thrown out of the box drops back in from the top
          if (b.position.y > h + 200 || b.position.y < -2500 || b.position.x < -200 || b.position.x > w + 200) {
            Body.setPosition(b, { x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: -r * 2 });
            Body.setVelocity(b, { x: 0, y: 0 });
          }
          const s = sprites.current[i];
          if (s) s.style.transform = `translate(${b.position.x - r}px, ${b.position.y - r}px) rotate(${b.angle}rad)`;
          if (s && s.style.width !== `${2 * r}px`) s.style.width = s.style.height = `${2 * r}px`;
        });
        raf = requestAnimationFrame(tick);
      };
      loop = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
      loop();

      // Grab and throw: a spring pins the model to the pointer until you let go
      const local = (e) => {
        const b = el.getBoundingClientRect();
        return { x: e.clientX - b.left, y: e.clientY - b.top };
      };
      el.onpointerdown = (e) => {
        const i = sprites.current.indexOf(e.target.closest('.toy'));
        if (i < 0) return;
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        const at = local(e);
        const body = bodies[i];
        grab = Constraint.create({
          pointA: at,
          bodyB: body,
          pointB: { x: at.x - body.position.x, y: at.y - body.position.y },
          stiffness: 0.12,
          damping: 0.05,
          length: 0,
        });
        Composite.add(engine.world, grab);
        Body.setAngularVelocity(body, 0.1);
      };
      el.onpointermove = (e) => { if (grab) grab.pointA = local(e); };
      el.onpointerup = el.onpointercancel = () => {
        if (grab) Composite.remove(engine.world, grab);
        grab = null;
      };
    };

    // Start when the footer first shows up; pause the physics while it is off screen
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !started && e.intersectionRatio >= 0.2) start();
      else if (visible && started) loop();
    }, { threshold: [0, 0.2] });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      if (engine) Engine.clear(engine);
    };
  }, [reduced]);

  if (reduced) return null;
  return (
    <div className="foot__play" ref={box} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        // each toy shows one still angle, picked from its model's sprite sheet
        const name = MODELS[i % MODELS.length];
        const frame = (i * 5) % 24;
        const rows = spinRows(name);
        return (
          <div
            key={i}
            ref={(n) => { sprites.current[i] = n; }}
            className="toy tint"
            style={{
              backgroundImage: `url(${spinSheet(name)})`,
              backgroundSize: `${COLS * 100}% ${rows * 100}%`,
              backgroundPosition: `${((frame % COLS) / (COLS - 1)) * 100}% ${(Math.floor(frame / COLS) / (rows - 1)) * 100}%`,
            }}
            data-cursor="Throw"
          />
        );
      })}
    </div>
  );
}
