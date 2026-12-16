// Each Blender spin is one sprite sheet (public/spin/<name>.webp) packed by tools/pack_spin.py:
// a grid COLS frames wide, read left to right, top to bottom.
export const COLS = 12;
const FRAMES = { monogram: 48 };

export const spinFrames = (name) => FRAMES[name] ?? 24;
export const spinRows = (name) => Math.ceil(spinFrames(name) / COLS);
export const spinSheet = (name) => `${import.meta.env.BASE_URL}spin/${name}.webp`;
