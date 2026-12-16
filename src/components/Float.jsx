import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import Spin3D from './Spin3D.jsx';

// A spinning Blender model that drifts through its section at its own speed (parallax).
export default function Float({ name, className = '', speed = 18, spin = 25, fps = 12 }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(p, [0, 1], [`${reduced ? 0 : speed}vh`, `${reduced ? 0 : -speed}vh`]);
  const rotate = useTransform(p, [0, 1], [reduced ? 0 : -spin, reduced ? 0 : spin]);
  return (
    <motion.div ref={ref} className={`model ${className}`} style={{ y, rotate }} aria-hidden="true">
      <Spin3D name={name} fps={fps} className="float float--b" />
    </motion.div>
  );
}
