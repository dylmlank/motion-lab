import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { steps } from '../data/site.js';
import { ease } from '../motion.js';
import SplitTitle from '../components/SplitTitle.jsx';
import Float from '../components/Float.jsx';
import { useScenePlayer } from '../scenePlayer.js';

const INTRO = 'From first call to launch in four steps. You work with me directly the whole way, no middlemen.';
const num = (i) => String(i + 1).padStart(2, '0');

function useWide() {
  const q = '(min-width: 900px)';
  const [wide, setWide] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const m = matchMedia(q);
    const on = () => setWide(m.matches);
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);
  return wide;
}

// Desktop: the section pins and scrolling down slides the four steps sideways past you.
function Strip() {
  const ref = useRef(null);
  const track = useRef(null);
  const [dist, setDist] = useState(0);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, 4);

  useLayoutEffect(() => {
    const measure = () => setDist(Math.max(0, track.current.scrollWidth - window.innerWidth));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  const x = useTransform(p, [0.1, 0.92], [0, -dist]);
  const bar = useTransform(p, [0.1, 0.92], [0, 1]);
  const skew = useTransform(p, [0, 0.1, 0.5, 0.92, 1], [0, -4, -2, 0, 0]);

  return (
    <section id="process" className="process process--strip" ref={ref}>
      <div className="process__pin">
        <div className="shead">
          <SplitTitle text="Process" />
          <p>{INTRO}</p>
        </div>
        <Float name="bolt" className="model--bolt" speed={10} spin={20} fps={14} />
        <motion.ol className="process__track" ref={track} style={{ x, skewX: skew }}>
          {steps.map((s, i) => (
            <motion.li
              key={s.title}
              className="card"
              initial={{ opacity: 0, y: 60, rotate: 5 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.7, ease: ease.out }}
            >
              <span className="card__n">{num(i)}</span>
              <h3 className="display">{s.title}</h3>
              <p>{s.body}</p>
            </motion.li>
          ))}
        </motion.ol>
        <div className="process__bar" aria-hidden="true">
          <motion.span style={{ scaleX: bar }} />
        </div>
      </div>
    </section>
  );
}

// Phones and reduced motion: a plain list that reveals step by step.
function List({ reduced }) {
  return (
    <section id="process" className="process">
      <div className="shead">
        <SplitTitle text="Process" />
        <p>{INTRO}</p>
      </div>
      <Float name="bolt" className="model--bolt" speed={10} spin={20} fps={14} />
      <ol style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {steps.map((s, i) => (
          <motion.li
            key={s.title}
            className="step"
            initial={{ opacity: 0, y: reduced ? 0 : 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 0.5, ease: ease.out }}
          >
            <motion.span
              className="step__n"
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              whileInView={{ clipPath: 'inset(0% 0 0 0)' }}
              viewport={{ once: true, margin: '0px 0px -15% 0px' }}
              transition={{ duration: 0.7, ease: ease.inOut, delay: 0.1 }}
            >
              {num(i)}
            </motion.span>
            <h3 className="display">{s.title}</h3>
            <p>{s.body}</p>
          </motion.li>
        ))}
      </ol>
    </section>
  );
}

export default function Process() {
  const reduced = useReducedMotion();
  const wide = useWide();
  return wide && !reduced ? <Strip /> : <List reduced={reduced} />;
}
