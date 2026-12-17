import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import Torn from '../components/Torn.jsx';
import Spin3D from '../components/Spin3D.jsx';
import Float from '../components/Float.jsx';
import { ease } from '../motion.js';

const LINE = 'I build fast, honest websites for local businesses, plus the AI that texts your customers back when you can’t pick up.';
const HIGHLIGHT = new Set(['honest', 'AI']);
const FACTS = [
  ['Eastside', 'Based in Issaquah, WA. We can meet in person.'],
  ['2–7 days', 'To build a site of up to 5 pages.'],
  ['Fixed quote', 'The price we agree on is the price you pay.'],
  ['You own it', 'Your domain, your files, your content.'],
];
const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: ease.out } },
};

function Word({ word, i, total, progress }) {
  // Each word lights up in turn as the paragraph scrolls through the screen
  const start = i / total;
  const opacity = useTransform(progress, [start * 0.8, start * 0.8 + 0.12], [0.16, 1]);
  const clean = word.replace(/[^A-Za-z]/g, '');
  return (
    <motion.span className={`w${HIGHLIGHT.has(clean) ? ' hl' : ''}`} style={{ opacity }}>
      {word}
    </motion.span>
  );
}

export default function Statement() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.6'] });
  const words = LINE.split(' ');
  const box = useRef(null);
  const { scrollYProgress: turn } = useScroll({ target: box, offset: ['start end', 'end start'] });

  return (
    <section className="paper statement" ref={box}>
      <Torn side="top" seed={11} />
      <div className="statement__mono">
        <Spin3D name="monogram" turns={1.5} progress={turn} label="3D DL monogram, modelled in Blender" />
      </div>
      <Float name="chat" className="model--chat" speed={26} spin={18} fps={10} />
      <p className="statement__text" ref={ref} aria-label={LINE}>
        {words.map((w, i) => (
          <Word key={i} word={w} i={i} total={words.length} progress={scrollYProgress} />
        ))}
      </p>
      <motion.div
        className="facts"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '0px 0px -10% 0px' }}
        variants={{ show: { transition: { staggerChildren: 0.08 } } }}
      >
        {FACTS.map(([b, t]) => (
          <motion.div key={b} variants={rise}>
            <b>{b}</b>
            <span>{t}</span>
          </motion.div>
        ))}
      </motion.div>
      <Torn side="bottom" seed={23} />
    </section>
  );
}
