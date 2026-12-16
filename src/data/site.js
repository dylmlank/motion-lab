// Every fact here comes from Dylan's storefront (E:\web-design-portfolio) or his own projects.
const live = (path) => `https://dylmlank.github.io/web-design-portfolio/work/${path}/index.html`;

export const contact = {
  email: 'dylmlank@gmail.com',
  phone: '(425) 436-1066',
  tel: '+14254361066',
  place: 'Issaquah, WA',
  github: 'https://github.com/dylmlank',
};

export const sections = [
  { id: 'top', name: 'Intro' },
  { id: 'work', name: 'Work' },
  { id: 'pricing', name: 'Pricing' },
  { id: 'process', name: 'Process' },
  { id: 'reviews', name: 'Reviews' },
  { id: 'contact', name: 'Contact' },
];

export const services = [
  'Custom websites',
  'Redesigns',
  'Mobile-first builds',
  'Local SEO',
  'Google profile fixes',
  'AI follow-up',
  'Care plans',
];

// kind: client | example | ai | demo
export const projects = [
  { name: 'V&M Motor Care', kind: 'client', type: 'Auto Detailing', place: 'Issaquah, WA', img: 'vandm-motor-care.jpg', href: live('vandm'), note: 'Full site: service packages, pricing, photo gallery, reviews and contact.' },
  { name: 'Sammamish Mobile Detailing', kind: 'client', type: 'Mobile Detailing', place: 'Sammamish, WA', img: 'sammamish-detailing.jpg', href: live('sammamish'), note: '"We come to you" detailing: services, how it works, service area and booking.' },
  { name: 'Midnight Broth', kind: 'example', type: 'Ramen Bar', place: 'Example', img: 'midnight-broth.jpg', href: live('midnight-broth'), note: 'A late-night ramen bar, fictional. Scroll and the bowl builds itself, then the menu slides past sideways.' },
  { name: 'Ironcrest Roofing', kind: 'example', type: 'Roofing', place: 'Example', img: 'ironcrest-roofing.jpg', href: live('ironcrest-roofing'), note: 'A roofer, fictional, drawn like an architect\'s plan. Weather runs off the roof, six layers peel apart in 3D, and you can spin a roof in four materials.' },
  { name: 'Velvet Chrome', kind: 'example', type: 'Hair Studio', place: 'Example', img: 'velvet-chrome.jpg', href: live('velvet-chrome'), note: 'A hair studio, fictional. Flowing strands that part around your cursor and a color picker that recolors the whole site.' },
  { name: 'Hearth & Crumb', kind: 'example', type: 'Café & Bakery', place: 'Example', img: 'cafe-example.jpg', href: live('cafe'), note: 'A design example for a fictional café, not a real client.' },
  { name: 'Lead Catcher', kind: 'ai', type: 'AI follow-up', place: 'Demo', img: 'lead-catcher.jpg', href: null, note: 'Missed a call? The customer gets a text back in seconds. Claude sorts what they need, flags emergencies and sends the owner a daily summary.' },
];

export const kindLabel = {
  client: 'Real client',
  example: 'Example site',
  ai: 'AI setup',
  demo: 'Free demo, not a client',
};

export const plans = [
  { name: 'Starter', price: '$499', unit: 'launch price, first 3 clients', time: 'About 1 week', items: ['1-page website', 'Mobile-friendly design', 'Contact info, hours & map', 'Basic search engine setup'] },
  { name: 'Business', price: '$899', unit: 'launch price, first 3 clients', time: 'About 2 weeks', items: ['Up to 5 pages', 'Custom design matched to your brand', 'Contact / quote-request form', 'Google Business Profile setup', 'Photo gallery & social links'], tag: 'Most popular' },
  { name: 'Custom', price: 'from $1,999', unit: 'quoted per project', time: 'Quoted up front', items: ['Everything in Business', 'Online booking or ordering', 'Larger sites (6+ pages)', 'Special features on request'] },
  { name: 'Care plan', price: '$49/mo', unit: 'monthly', time: 'Ongoing', items: ['Hosting management', 'Content updates', 'Backups', 'Priority support'] },
  { name: 'Google profile fix', price: '$299', unit: 'one-time', time: 'A few days', items: ['Audit of your Google Business Profile', 'Written report of what to fix', 'Fixes made for you'] },
  { name: 'AI setup', price: 'Custom quote', unit: 'per business', time: 'Quoted up front', items: ['Text-back for missed calls and forms', 'Sorts leads by need and urgency', 'Emergency alerts to the owner', 'End-of-day summary'] },
];

export const steps = [
  { title: 'Free consultation', body: 'We talk about your business, what you need, and what your customers look for. No commitment.' },
  { title: 'Design preview', body: 'I put together a design concept for your site. You give feedback until it feels right.' },
  { title: 'Build & review', body: 'I build the real site — fast, mobile-friendly, and easy to find on Google. You review before launch.' },
  { title: 'Launch & support', body: 'Your site goes live. I make sure everything works and stay available for updates.' },
];

// Word for word from the storefront.
export const reviews = [
  { quote: "Our new site has helped us attract more business and answer customers' questions before they even call. It's made the whole experience smoother and our day-to-day a lot more productive.", who: 'V&M Motor Care', what: 'Auto Detailing · Issaquah, WA' },
  { quote: "Since launching, the website has brought in new customers and handles the questions we used to answer over and over. Everything runs better — it's boosted both our customer experience and our productivity.", who: 'Sammamish Mobile Detailing', what: 'Mobile Detailing · Sammamish, WA' },
];

export const needs = ['Not sure yet', 'Starter site', 'Business site', 'Custom site', 'Redesign of my site', 'AI setup', 'Google profile fix', 'Care plan'];
export const budgets = ['Not sure', 'Under $1,000', '$1,000–$1,600', '$1,600–$2,500', '$2,500+'];

// Floating labels in the hero, built from the facts above so they can't drift out of date.
export const heroFacts = [
  `${projects.length} projects`,
  `From ${plans[0].price.split('–')[0]}`,
  contact.place,
  'Live in 1–2 weeks', // Starter "about 1 week", Business "about 2 weeks"
];
