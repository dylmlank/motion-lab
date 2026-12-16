import { motion, useMotionValue, useSpring } from 'motion/react';
import { spring } from '../motion.js';

const fine = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

// Leans toward the cursor while you hover, springs back when you leave. Mouse only.
export default function Magnetic({ children, strength = 0.3 }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, spring.release);
  const sy = useSpring(y, spring.release);
  return (
    <motion.span
      className="magnetic"
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        if (!fine()) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.span>
  );
}
