// Motion tokens, copied from the motion skills' tables. Use these, don't invent new values.
export const ease = {
  out: [0.23, 1, 0.32, 1], // things entering or reacting to the user
  inOut: [0.77, 0, 0.175, 1], // things moving across the screen
};

export const spring = {
  ui: { type: 'spring', duration: 0.4, bounce: 0 }, // default UI spring, no overshoot
  release: { type: 'spring', duration: 0.5, bounce: 0.2 }, // after a gesture or a drop: a little life
};

// Small seeded random, so scattered letters land in the same place every visit
export function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280) * 2 - 1; // -1..1
}
