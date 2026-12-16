import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import SmoothScroll from './components/SmoothScroll.jsx';
import Cursor from './components/Cursor.jsx';
import Layer from './components/Layer.jsx';
import Portal from './components/Portal.jsx';
import Scene from './components/Scene.jsx';
import Header from './sections/Header.jsx';
import Hero from './sections/Hero.jsx';
import Marquee from './sections/Marquee.jsx';
import Statement from './sections/Statement.jsx';
import WorkReel from './sections/WorkReel.jsx';
import Pricing from './sections/Pricing.jsx';
import Process from './sections/Process.jsx';
import Reviews from './sections/Reviews.jsx';
import Contact from './sections/Contact.jsx';
import Footer from './sections/Footer.jsx';

export default function App() {
  const [introDone, setIntroDone] = useState(false);
  return (
    // reducedMotion="user": with the OS setting on, Motion drops transform movement and keeps opacity
    <MotionConfig reducedMotion="user">
      <SmoothScroll />
      <Cursor />
      <Header ready={introDone} />
      {/* A stack of sheets: each pins while the next slides over it */}
      <main>
        <Layer z={1}>
          <Hero onIntroDone={() => setIntroDone(true)} />
        </Layer>
        <Layer z={2} clear>
          <Marquee />
          <Marquee reverse />
          <Statement />
        </Layer>
        <Layer z={3}>
          <Scene />
        </Layer>
        <Layer z={4}>
          <Portal />
          <WorkReel />
        </Layer>
        <Layer z={5} clear>
          <Pricing />
        </Layer>
        <Layer z={6}>
          <Process />
        </Layer>
        <Layer z={7}>
          <Reviews />
        </Layer>
        <Layer z={8} clear pin={false}>
          <Contact />
        </Layer>
      </main>
      <Footer />
      <div className="grain" aria-hidden="true" />
    </MotionConfig>
  );
}
