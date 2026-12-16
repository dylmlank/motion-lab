"""Packs each model's spin frames (public/spin/<name>/f001.webp ...) into one sprite sheet,
public/spin/<name>.webp: a grid COLS frames wide, read left to right, top to bottom (Spin3D.jsx
uses the same COLS). Then deletes the loose frames. One file per model keeps the published
site under the artifact's 512-file limit and means one download per model instead of 24.

Run after rendering spins:  python tools/pack_spin.py
"""
import shutil
import subprocess
from pathlib import Path

SPIN = Path(__file__).resolve().parent.parent / "public" / "spin"
COLS = 12  # WebP tops out at 16383px a side; 12 x 640px frames still fits

for folder in sorted(p for p in SPIN.iterdir() if p.is_dir()):
    frames = sorted(folder.glob("f*.webp"))
    out = SPIN / f"{folder.name}.webp"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(folder / "f%03d.webp"),
         "-vf", f"tile={COLS}x{-(-len(frames) // COLS)}", "-frames:v", "1",
         "-c:v", "libwebp", "-pix_fmt", "yuva420p", "-quality", "85", str(out)],
        check=True,
    )
    shutil.rmtree(folder)
    print(f"{folder.name}: {len(frames)} frames -> {out.name} ({out.stat().st_size // 1024} KB)")
