# Dylan Lankford — studio site

The site for my studio: fast, honest websites and AI follow-up setups for local businesses on the Eastside, WA.

Built with React, Vite, Motion. The 3D models and the desk scene were made and rendered in Blender (`tools/`).

## Run it

```
npm install
npm run dev
```

`npm run build` makes a static site in `dist/` that opens from any folder.

## Notes
- The big scenes (hero, desk, work, process, credits) follow your scrolling. Scrolling is the browser's own.
- After rendering new model spins, run `python tools/pack_spin.py` to pack them into sprite sheets.
- With reduced motion turned on, the site shows still versions of every scene.
