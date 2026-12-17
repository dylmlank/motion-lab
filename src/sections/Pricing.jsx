import { motion } from 'motion/react';
import Torn from '../components/Torn.jsx';
import SplitTitle from '../components/SplitTitle.jsx';
import Float from '../components/Float.jsx';
import { ease } from '../motion.js';
import { plans } from '../data/site.js';

// A soft light follows the mouse across each row
const spot = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

export default function Pricing() {
  return (
    <section id="pricing" className="paper pricing">
      <Torn side="top" seed={5} />
      <Float name="browser" className="model--browser" speed={22} spin={-14} fps={9} />
      <div className="shead">
        <SplitTitle text="Pricing" />
        <p>Your price depends on two things: how many pages you need, and whether you need online booking or ordering. You get a fixed written quote before any work starts.</p>
      </div>

      <table className="sheet">
        <thead>
          <tr className="label">
            <th scope="col">Plan</th>
            <th scope="col">What you get</th>
            <th scope="col">Time</th>
            <th scope="col" style={{ textAlign: 'right' }}>Price</th>
          </tr>
        </thead>
        <tbody>
          {plans.map((p, i) => (
            <motion.tr
              key={p.name}
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.6, ease: ease.out, delay: (i % 3) * 0.06 }}
              onPointerMove={spot}
            >
              <td className="plan">
                {p.name}
                {p.tag && <small>{p.tag}</small>}
              </td>
              <td className="what">
                <ul>
                  {p.items.map((it) => (
                    <li key={it}>{it}</li>
                  ))}
                </ul>
              </td>
              <td className="time">{p.time}</td>
              <td className="price" data-testid="price">
                {p.price}
                <small>{p.unit}</small>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>

      <div className="terms">
        <span><b>Founding-client offer:</b> the first 3 local businesses get launch pricing. Mention it when you reach out.</span>
        <span><b>Payment:</b> half up front, the rest when your site launches and you're happy with it.</span>
        <span><b>After launch:</b> small fixes are free for the first 30 days.</span>
        <span><b>Optional care plan:</b> $49/month for hosting, content updates, backups and priority support.</span>
        <span><b>Other help:</b> Google profile fix, $299 one-time. AI text-back setup, custom quote.</span>
        <span>Prices don&apos;t include sales tax.</span>
      </div>
      <Torn side="bottom" seed={31} />
    </section>
  );
}
