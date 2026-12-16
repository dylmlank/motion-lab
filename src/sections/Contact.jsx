import { useState } from 'react';
import { motion } from 'motion/react';
import Torn from '../components/Torn.jsx';
import SplitTitle from '../components/SplitTitle.jsx';
import Magnetic from '../components/Magnetic.jsx';
import Float from '../components/Float.jsx';
import PlaneFlight from '../components/PlaneFlight.jsx';
import { ease } from '../motion.js';

const group = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: ease.out } } };
const inView = { initial: 'hidden', whileInView: 'show', viewport: { once: true, margin: '0px 0px -10% 0px' } };
import { budgets, contact, needs } from '../data/site.js';

export function buildMailto(f) {
  const subject = `Website brief: ${f.business || f.name || 'new project'}`;
  const body = [
    `Name: ${f.name}`,
    `Business: ${f.business}`,
    `Email: ${f.email}`,
    `What I need: ${f.need}`,
    `Budget: ${f.budget}`,
    '',
    f.message,
  ].join('\n');
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function Contact() {
  const [f, setF] = useState({ name: '', business: '', email: '', need: needs[0], budget: budgets[0], message: '' });
  const set = (k) => (e) => setF((prev) => ({ ...prev, [k]: e.target.value }));
  const href = buildMailto(f);

  return (
    <section id="contact" className="paper contact">
      <Torn side="top" seed={17} />
      <Float name="pin" className="model--pin" speed={16} spin={12} fps={11} />
      <PlaneFlight />
      <div className="shead">
        <SplitTitle text="Let's talk" />
        <p>Tell me about your business and I'll send a free, no-pressure quote, usually within a day.</p>
      </div>

      <div className="contact__grid">
        <motion.div className="contact__direct" variants={group} {...inView}>
          <motion.a variants={item} href={`mailto:${contact.email}`}>{contact.email}</motion.a>
          <motion.a variants={item} href={`tel:${contact.tel}`}>
            <span>Call or text</span> <em>{contact.phone}</em>
          </motion.a>
          <motion.p variants={item}>Proudly serving {contact.place} and the surrounding Eastside.</motion.p>
        </motion.div>

        <motion.form
          className="brief"
          variants={group}
          {...inView}
          onSubmit={(e) => {
            e.preventDefault();
            window.location.href = href;
          }}
        >
          <motion.label variants={item} className="field">
            <span className="label">Your name *</span>
            <input required value={f.name} onChange={set('name')} autoComplete="name" />
          </motion.label>
          <motion.label variants={item} className="field">
            <span className="label">Business</span>
            <input value={f.business} onChange={set('business')} autoComplete="organization" />
          </motion.label>
          <motion.label variants={item} className="field">
            <span className="label">Email *</span>
            <input required type="email" value={f.email} onChange={set('email')} autoComplete="email" />
          </motion.label>
          <motion.label variants={item} className="field">
            <span className="label">What you need</span>
            <select value={f.need} onChange={set('need')}>
              {needs.map((n) => <option key={n}>{n}</option>)}
            </select>
          </motion.label>
          <motion.label variants={item} className="field field--wide">
            <span className="label">Budget</span>
            <select value={f.budget} onChange={set('budget')}>
              {budgets.map((b) => <option key={b}>{b}</option>)}
            </select>
          </motion.label>
          <motion.label variants={item} className="field field--wide">
            <span className="label">Tell me about your business *</span>
            <textarea required value={f.message} onChange={set('message')} />
          </motion.label>
          <motion.div className="brief__send" variants={item}>
            <Magnetic>
              <button className="btn" type="submit" data-href={href}>Open my email draft →</button>
            </Magnetic>
            <small>Opens your email app with everything filled in. Nothing is sent until you press send.</small>
          </motion.div>
        </motion.form>
      </div>
      <Torn side="bottom" seed={41} />
    </section>
  );
}
