import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Spin3D from './Spin3D.jsx';

// The Blender paper plane loops across the Contact section as you scroll, banking along its path.
export default function PlaneFlight() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x = useTransform(p, [0.05, 0.95], ['-20vw', '105vw']);
  const y = useTransform(p, (t) => `${-Math.sin(t * Math.PI * 2) * 22 + t * 30}vh`);
  const rotate = useTransform(p, (t) => Math.cos(t * Math.PI * 2) * 24 - 6);
  const turn = useTransform(p, [0, 1], [0.08, 0.42]);
  if (reduced) return null;
  return (
    <div className="flight" ref={ref} aria-hidden="true">
      <motion.div className="flight__plane" style={{ x, y, rotate }}>
        <Spin3D name="plane" progress={turn} />
      </motion.div>
    </div>
  );
}
