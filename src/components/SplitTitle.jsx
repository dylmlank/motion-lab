import { motion, useReducedMotion } from 'motion/react';
import { ease } from '../motion.js';

const parent = { hidden: {}, show: { transition: { staggerChildren: 0.035 } } };
// Rack focus: the title also pulls from blurred to sharp as its letters rise
const focus = {
  hidden: { filter: 'blur(14px)', opacity: 0.35 },
  show: { filter: 'blur(0px)', opacity: 1, transition: { staggerChildren: 0.035, duration: 0.9, ease: ease.out } },
};
const letter = {
  hidden: { y: '110%', rotate: 8 },
  show: { y: '0%', rotate: 0, transition: { duration: 0.7, ease: ease.out } },
};

// Big titles: each letter rises out of its own mask, one after another, when the title scrolls in.
// parts: [{ text, className }] so a title can mix colours (e.g. the footer wordmark).
export default function SplitTitle({ text, parts, as = 'h2', className = 'display', id }) {
  const Tag = motion[as];
  const words = parts ?? [{ text }];
  const label = words.map((w) => w.text).join(' ');
  const reduced = useReducedMotion();
  return (
    <Tag
      id={id}
      className={className}
      aria-label={label}
      variants={reduced ? parent : focus}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
    >
      {words.map((w, wi) => (
        <span key={wi} className={w.className} aria-hidden="true">
          {wi > 0 && ' '}
          {[...w.text].map((ch, i) =>
            ch === ' ' ? (
              ' '
            ) : (
              <span className="mask" key={i}>
                <motion.span className="mask__in" variants={letter}>
                  {ch}
                </motion.span>
              </span>
            ),
          )}
        </span>
      ))}
    </Tag>
  );
}
