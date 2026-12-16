import { useEffect } from 'react';

// Plays the big scroll scenes like film clips. Each scene keeps its scroll length and its
// scroll-linked animation; when you scroll down into one, the player scrolls the page through it
// by itself over a set time, holding your input until it ends. Scrolling down while it plays
// speeds it up. Scrolling up is always yours.
export const scroller = { lenis: null, navigating: false };

const scenes = new Set();
const KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'End', 'Home']);
const DOWN_KEYS = new Set(['ArrowDown', 'PageDown', 'Space', ' ', 'End']);
const PRESSABLE = 'button, summary, [role="button"], [role="radio"], [role="checkbox"], [role="switch"], [role="tab"], [role="menuitem"]';
const MAX_BOOST = 3; // up to 4x speed
let play = null; // { from, to, ms, t, boost, last }
let lastY = 0;
let installed = false;

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// An instant scroll also cancels the browser's own smooth key scroll (PageDown, Space), which
// would otherwise keep running and fight the player. Lenis is then told where the page is.
const setY = (y) => {
  window.scrollTo({ top: y, behavior: 'instant' });
  scroller.lenis?.scrollTo(y, { immediate: true, force: true });
};

// Where an element sits in the page as laid out, ignoring pinning and the sheets' shrink and tilt
// (on-screen boxes include both, so they can't be used). A sheet's place comes from the plain
// marker just before it.
function pageY(el) {
  let y = 0;
  let n = el;
  while (n && !n.classList.contains('layer')) {
    y += n.offsetTop;
    n = n.offsetParent;
  }
  return n ? y + pageY(n.previousElementSibling) : y;
}

// Where the scene starts and ends in page scroll
function range(el) {
  const start = pageY(el);
  return { start, end: start + el.offsetHeight - window.innerHeight };
}

// `lead` lets a key press just above a scene start it, so the browser's own key scroll never runs
function start(scene, y, lead = 0) {
  const { start: s, end } = range(scene.el);
  if (end - s < 50 || !(y > s - lead && y < end - 2)) return false;
  // a scene re-entered partway plays only what is left, at the same pace
  play = { from: y, to: end, ms: (scene.seconds * 1000 * (end - y)) / (end - s), t: 0, boost: 0, last: performance.now() };
  document.documentElement.dataset.playing = 'true';
  setY(y); // stop any glide Lenis still had going
  requestAnimationFrame(tick);
  return true;
}

export function stopScene() {
  if (!play) return;
  play = null;
  delete document.documentElement.dataset.playing;
  lastY = window.scrollY;
}

// Linear in time on purpose: the scenes' own keyframes carry the easing, like a video timeline
function tick(now) {
  if (!play) return;
  const dt = Math.min(now - play.last, 100);
  play.last = now;
  play.t = Math.min(1, play.t + (dt / play.ms) * (1 + play.boost));
  play.boost *= Math.pow(0.9, dt / 16.7);
  setY(play.from + (play.to - play.from) * play.t);
  if (play.t >= 1) stopScene();
  else requestAnimationFrame(tick);
}

const speedUp = (amount) => { if (play) play.boost = Math.min(MAX_BOOST, play.boost + amount); };

function install() {
  installed = true;
  lastY = window.scrollY;
  // Capture on window runs before Lenis and the browser, so held input never moves the page
  const opts = { capture: true, passive: false };
  window.addEventListener('wheel', (e) => {
    if (!play) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.deltaY > 0) speedUp(Math.min(e.deltaY, 200) / 160);
  }, opts);
  let touchY = null;
  window.addEventListener('touchstart', (e) => { touchY = e.touches[0]?.clientY ?? null; }, { capture: true, passive: true });
  window.addEventListener('touchmove', (e) => {
    if (!play) return;
    // a swipe that began before the scene can't be cancelled; the player's own scrolling wins anyway
    if (e.cancelable) e.preventDefault();
    e.stopPropagation();
    const y = e.touches[0]?.clientY;
    if (touchY != null && y != null && touchY - y > 0) speedUp((touchY - y) / 120);
    touchY = y ?? touchY;
  }, opts);
  window.addEventListener('keydown', (e) => {
    if (!KEYS.has(e.key) || e.target.closest?.('input, textarea, select, [contenteditable]')) return;
    // Space on a focused button presses it; it never scrolls
    const space = e.key === ' ' || e.key === 'Space';
    if (space && e.target.closest?.(PRESSABLE)) return;
    if (!play) {
      if (scroller.navigating || reduced()) return;
      // Home and End are jumps, like menu links: they pass through the scenes
      const y = window.scrollY;
      const atEdge = e.key === 'Home' ? y <= 0 : y >= document.documentElement.scrollHeight - window.innerHeight - 1;
      if ((e.key === 'Home' || e.key === 'End') && !atEdge) {
        scroller.navigating = true;
        const done = () => { scroller.navigating = false; };
        window.addEventListener('scrollend', done, { once: true });
        setTimeout(done, 3000);
        return;
      }
      // A page-sized key press that would land in a scene starts it instead. The browser's smooth
      // key scroll can't be cancelled once it runs, and it would fight the player.
      if (e.key !== 'PageDown' && !(space && !e.shiftKey)) return;
      const byStart = [...scenes].sort((a, b) => pageY(a.el) - pageY(b.el));
      if (byStart.some((sc) => start(sc, y, window.innerHeight))) e.preventDefault();
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (DOWN_KEYS.has(e.key) && !(space && e.shiftKey)) speedUp(1);
  }, opts);
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    const down = y > lastY;
    lastY = y;
    if (play || !down || scroller.navigating || reduced()) return;
    for (const s of scenes) if (start(s, y)) break;
  }, { passive: true });
}

// Registers a section as a played scene. `ref` is the element whose scroll length drives it.
export function useScenePlayer(ref, seconds) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!installed) install();
    const scene = { el, seconds };
    scenes.add(scene);
    return () => scenes.delete(scene);
  }, [ref, seconds]);
}
