import { useRef } from 'react';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'motion/react';
import { services } from '../data/site.js';
import { spring } from '../motion.js';

const wrap = (min, max, v) => ((((v - min) % (max - min)) + (max - min)) % (max - min)) + min;

export default function Marquee({ reverse = false }) {
  const reduced = useReducedMotion();
  // Drifts on its own, speeds up while you scroll and turns around when you scroll back up
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), spring.ui);
  const boost = useTransform(velocity, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-50, 0, v)}%`);
  const dir = useRef(reverse ? 1 : -1);

  useAnimationFrame((_, delta) => {
    const speed = reduced ? 0.6 : 2.4; // % of the track per second
    let move = dir.current * speed * (delta / 1000);
    if (!reduced) {
      const b = boost.get();
      const d = reverse ? -1 : 1;
      if (b < 0) dir.current = d;
      else if (b > 0) dir.current = -d;
      move += dir.current * Math.abs(move) * Math.abs(b);
    }
    base.set(base.get() + move);
  });

  const items = reverse ? [...services].reverse() : services;
  const run = [...items, ...items];
  return (
    <div className={`marquee-clip${reverse ? ' is-reverse' : ''}`} aria-hidden={reverse || undefined}>
      <div className="marquee" aria-label={reverse ? undefined : services.join(', ')}>
        <motion.div className="marquee__track" style={{ x }} aria-hidden="true">
          {run.map((s, i) => (
            <span key={i}>
              {s} <i>✺</i>
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
