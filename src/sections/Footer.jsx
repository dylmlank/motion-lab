import { contact } from '../data/site.js';
import SplitTitle from '../components/SplitTitle.jsx';
import Scramble from '../components/Scramble.jsx';
import Playground from '../components/Playground.jsx';
import Credits from '../components/Credits.jsx';

export default function Footer() {
  return (
    <footer className="foot">
      <Credits />
      <Playground />
      <SplitTitle as="p" className="display foot__word" parts={[{ text: 'Dylan' }, { text: 'Lankford', className: 'o' }]} />
      <div className="foot__row label">
        <span>© 2026 Dylan Lankford · Websites for local businesses · {contact.place}</span>
        <span>
          <a href={`mailto:${contact.email}`}><Scramble text={contact.email} /></a> · <a href={`tel:${contact.tel}`}><Scramble text={contact.phone} /></a> ·{' '}
          <a href={contact.github} target="_blank" rel="noopener noreferrer"><Scramble text="GitHub" /></a>
        </span>
        <a href="#top"><Scramble text="Back to top ↑" /></a>
      </div>
    </footer>
  );
}
