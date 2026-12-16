import { useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { kindLabel, projects } from '../data/site.js';
import { ease, spring } from '../motion.js';
import SplitTitle from '../components/SplitTitle.jsx';
import Scramble from '../components/Scramble.jsx';
import { useScenePlayer } from '../scenePlayer.js';

const N = projects.length;
const img = (p) => `${import.meta.env.BASE_URL}work/${p.img}`;
const pad = (n) => String(n).padStart(2, '0');
const STEP = 162; // strip thumbnail height (150) + gap (12)

function Strip({ progress, reverse, active }) {
  const list = reverse ? [...projects].reverse() : projects;
  // Keep the active thumbnail near the middle; the two strips run in opposite directions
  const y = useTransform(progress, (p) => {
    const f = Math.min(Math.max(p, 0), 1) * (N - 1);
    return 180 - (reverse ? N - 1 - f : f) * STEP;
  });
  return (
    <div className="strip" aria-hidden="true">
      <motion.div className="strip__col" style={{ y }}>
        {list.map((p) => (
          <img key={p.name} src={img(p)} alt="" loading="lazy" data-on={projects[active] === p} />
        ))}
      </motion.div>
    </div>
  );
}

export default function WorkReel() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, N * 0.6);

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const i = Math.min(N - 1, Math.max(0, Math.floor(p * N)));
    setActive((prev) => (prev === i ? prev : i));
  });

  // The shot tilts toward the mouse like a card in your hand
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rotateY = useSpring(tx, spring.ui);
  const rotateX = useSpring(ty, spring.ui);
  const fine = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const p = projects[active];
  const Shot = p.href ? 'a' : 'div';

  return (
    <section id="work" aria-labelledby="work-title">
      <div className="wrap shead" style={{ paddingTop: 'clamp(110px, 12vw, 160px)' }}>
        <SplitTitle id="work-title" text="Work" />
        <p>
          {N} projects: two real clients, two example sites, an AI setup, and nine free demos I built to show local
          owners what theirs could look like.
        </p>
      </div>

      {/* Full list for screen readers and search; the reel below is the visual version */}
      <ol className="sr-only">
        {projects.map((x) => (
          <li key={x.name}>{`${x.name}, ${x.type}, ${x.place}. ${kindLabel[x.kind]}.`}</li>
        ))}
      </ol>

      <div className="reel" ref={ref} style={{ height: `${N * 55 + 100}vh` }}>
        <div className="reel__stage">
          <Strip progress={scrollYProgress} active={active} />

          <div className="reel__main">
            <div className="reel__top">
              <span className="led" data-testid="reel-index">
                {pad(active + 1)} / {pad(N)}
              </span>
              <span className="kind label" data-kind={p.kind} data-testid="reel-kind">
                {p.kind === 'client' && <span className="dot" style={{ background: 'var(--ink)' }} />}
                <Scramble text={kindLabel[p.kind]} />
              </span>
            </div>

            <motion.div
              className="reel__shot"
              style={{ rotateX, rotateY, transformPerspective: 1100 }}
              onPointerLeave={() => { tx.set(0); ty.set(0); }}
              onPointerMove={(e) => {
                if (!fine || reduced) return;
                const r = e.currentTarget.getBoundingClientRect();
                tx.set(((e.clientX - r.left) / r.width - 0.5) * 12);
                ty.set(((e.clientY - r.top) / r.height - 0.5) * -9);
              }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={p.name}
                  // New shot wipes up over the old one; reduced motion just crossfades
                  initial={reduced ? { opacity: 0 } : { clipPath: 'inset(100% 0 0 0)' }}
                  animate={reduced ? { opacity: 1 } : { clipPath: 'inset(0% 0 0 0)' }}
                  exit={{ opacity: 0, transition: { duration: 0.2, delay: 0.25 } }}
                  transition={{ duration: 0.45, ease: ease.inOut }}
                >
                  <Shot
                    {...(p.href ? { href: p.href, target: '_blank', rel: 'noopener noreferrer' } : {})}
                    aria-label={p.href ? `Open ${p.name} (new tab)` : undefined}
                    data-cursor={p.href ? 'View ↗' : undefined}
                    style={{ position: 'absolute', inset: 0 }}
                  >
                    <motion.img
                      src={img(p)}
                      alt={`${p.name} website screenshot`}
                      initial={reduced ? false : { scale: 1.14, y: 24 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{ duration: 0.9, ease: ease.out }}
                    />
                  </Shot>
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="reel__info">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.h3
                  key={p.name}
                  className="display"
                  initial={{ y: reduced ? 0 : 24, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.3, ease: ease.out }}
                  data-testid="reel-name"
                >
                  {p.name}
                </motion.h3>
              </AnimatePresence>
              <p className="label">
                {p.type} · {p.place}
                {p.note && (
                  <>
                    <br />
                    <span style={{ textTransform: 'none', letterSpacing: 0 }}>{p.note}</span>
                  </>
                )}
              </p>
              {p.href ? (
                <a className="reel__link label" href={p.href} target="_blank" rel="noopener noreferrer">
                  <Scramble text="Open site ↗" />
                </a>
              ) : (
                <a className="reel__link label" href="#contact">
                  <Scramble text="Ask for a live demo →" />
                </a>
              )}
            </div>
          </div>

          <Strip progress={scrollYProgress} active={active} reverse />
        </div>
      </div>
    </section>
  );
}
