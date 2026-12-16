import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { contact, plans, projects } from '../data/site.js';
import { useScenePlayer } from '../scenePlayer.js';

const names = (kind) => projects.filter((p) => p.kind === kind).map((p) => p.name);

// Every credit is a fact from src/data/site.js or the site itself
const CREDITS = [
  ['Directed by', 'Dylan Lankford'],
  ['Websites', 'Dylan Lankford'],
  ['AI setups', 'Dylan Lankford'],
  ['Starring', `${projects.length} projects`],
  ['Client work', ...names('client')],
  ['Example sites', ...names('example')],
  ['Free demos (not clients)', ...names('demo')],
  ['3D models', 'Made in Blender'],
  ['Type', 'Anton · JetBrains Mono · Fraunces · Doto'],
  ['Filmed on location', contact.place],
  ['Runtime', 'Live in 1–2 weeks'],
  ['Tickets', `From ${plans[0].price}`],
].filter((row) => row.length > 1);

function List() {
  return (
    <>
      <p className="credits__title label">A Dylan Lankford production</p>
      {CREDITS.map(([role, ...who]) => (
        <div className="credits__row" key={role}>
          <span className="credits__role label">{role}</span>
          <span className="credits__who">{who.map((w) => <span key={w}>{w}</span>)}</span>
        </div>
      ))}
    </>
  );
}

// End credits that roll up the screen as you scroll, then a last card points back to Contact.
export default function Credits() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  useScenePlayer(ref, 4);
  const roll = useRef(null);
  // Starts just below the screen and rolls until the last line has left the top
  const y = useTransform(p, (v) => {
    const vh = window.innerHeight;
    const t = Math.min(Math.max(v / 0.8, 0), 1);
    return vh - t * (vh + (roll.current?.offsetHeight ?? 0));
  });
  const end = useTransform(p, [0.74, 0.86], [0, 1]);
  const endY = useTransform(p, [0.74, 0.86], ['4vh', '0vh']);
  const endHit = useTransform(end, (v) => (v > 0.5 ? 'auto' : 'none'));

  if (reduced) {
    return (
      <section className="credits credits--still" aria-label="Credits">
        <List />
      </section>
    );
  }
  return (
    <section className="credits" ref={ref} aria-label="Credits">
      <div className="credits__pin">
        <motion.div className="credits__roll" ref={roll} style={{ y }}>
          <List />
        </motion.div>
        <motion.div className="credits__end" style={{ opacity: end, y: endY, pointerEvents: endHit }}>
          <p className="display">Your business could be next.</p>
          <a className="btn" href="#contact">Start yours →</a>
        </motion.div>
      </div>
    </section>
  );
}
