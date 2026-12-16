import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { projects } from '../data/site.js';
import { useScenePlayer } from '../scenePlayer.js';

const img = (p) => `${import.meta.env.BASE_URL}work/${p.img}`;
// Every row shows every project, each starting at a different one
const turn = (n) => [...projects.slice(n), ...projects.slice(0, n)];
const ROWS = [turn(0), turn(2), turn(4)];
const ZOOM = 42;

function Row({ list, p, dir }) {
  const x = useTransform(p, [0, 1], dir > 0 ? ['-28%', '0%'] : ['0%', '-28%']);
  const run = [...list, ...list, ...list];
  return (
    <motion.div className="portal__row" style={{ x }}>
      {run.map((pr, i) => (
        <img key={i} src={img(pr)} alt="" loading="lazy" />
      ))}
    </motion.div>
  );
}

// A cream sheet with WORK cut out of it. Scrolling zooms through the O, into a moving wall of
// the real project screenshots, and the work reel takes over from there.
export default function Portal() {
  const ref = useRef(null);
  const svg = useRef(null);
  const word = useRef(null);
  const [origin, setOrigin] = useState('50% 50%');
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, 2.5);

  useLayoutEffect(() => {
    if (reduced) return;
    const measure = () => {
      const t = word.current;
      const s = svg.current;
      if (!t?.getExtentOfChar || !s) return;
      // Aim at the left stroke of the O, so the zoom dives through solid letter, not its hole
      const o = t.getExtentOfChar(1);
      const pt = s.createSVGPoint();
      pt.x = o.x + o.width * 0.13;
      pt.y = o.y + o.height * 0.5;
      const c = pt.matrixTransform(t.getScreenCTM());
      const r = s.getBoundingClientRect();
      setOrigin(`${((c.x - r.left) / r.width) * 100}% ${((c.y - r.top) / r.height) * 100}%`);
    };
    document.fonts?.ready.then(measure);
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [reduced]);

  // Even-feeling zoom: equal scroll = equal multiplication
  const scale = useTransform(p, (v) => Math.pow(ZOOM, Math.min(Math.max((v - 0.06) / 0.74, 0), 1)));
  const sheet = useTransform(p, [0.78, 0.9], [1, 0]);
  const wall = useTransform(p, [0, 0.85], [1.35, 1]);
  const hint = useTransform(p, [0, 0.12], [1, 0]);

  if (reduced) return null;
  return (
    <div className="portal" ref={ref} aria-hidden="true">
      <div className="portal__pin">
        <motion.div className="portal__wall" style={{ scale: wall }}>
          {ROWS.map((list, i) => (
            <Row key={i} list={list} p={p} dir={i % 2 ? 1 : -1} />
          ))}
        </motion.div>
        <motion.svg
          ref={svg}
          className="portal__sheet"
          viewBox="0 0 1000 600"
          preserveAspectRatio="xMidYMid slice"
          style={{ scale, opacity: sheet, transformOrigin: origin }}
        >
          <defs>
            <mask id="portal-cut">
              <rect width="1000" height="600" fill="#fff" />
              <text ref={word} x="500" y="318" textAnchor="middle" dominantBaseline="middle" className="portal__word">
                WORK
              </text>
            </mask>
          </defs>
          <rect width="1000" height="600" mask="url(#portal-cut)" className="portal__fill" />
        </motion.svg>
        <motion.p className="portal__hint label" style={{ opacity: hint }}>
          {projects.length} projects. Scroll into the work ↓
        </motion.p>
      </div>
    </div>
  );
}
