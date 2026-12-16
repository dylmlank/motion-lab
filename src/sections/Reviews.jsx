import { motion } from 'motion/react';
import { reviews } from '../data/site.js';
import { ease } from '../motion.js';
import SplitTitle from '../components/SplitTitle.jsx';
import Float from '../components/Float.jsx';

export default function Reviews() {
  return (
    <section id="reviews" className="reviews">
      <Float name="star" className="model--star" speed={20} spin={40} fps={12} />
      <div className="shead">
        <SplitTitle text="Reviews" />
        <p>Real feedback from the local businesses I've built sites for.</p>
      </div>
      <div className="quotes">
        {reviews.map((r, i) => (
          <motion.figure
            className="quote"
            key={r.who}
            initial={{ opacity: 0, y: 48 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -10% 0px' }}
            transition={{ duration: 0.7, ease: ease.out, delay: i * 0.12 }}
          >
            <div className="stars" aria-label="5 out of 5 stars">★★★★★</div>
            <blockquote data-testid="review">{r.quote}</blockquote>
            <figcaption>
              <b>{r.who}</b>
              <span>{r.what}</span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
