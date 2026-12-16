"""Render every shape in tools/phone.blend as a looping 3D spin.

  blender -b tools/phone.blend -P tools/render_spins.py   (set SPIN_ONLY=ShapeChat,... to render a few)

Writes public/spin/<name>/f001.webp ... (transparent); run tools/pack_spin.py after to make the sprite sheets.
Frame N+1 would equal frame 1, so the loop is seamless.
"""
import math
import os

import bpy

OUT = os.path.join(os.path.dirname(bpy.data.filepath), "..", "public", "spin")
# name: (frames, size px, extra full turns around X so some shapes tumble instead of just turning)
SPINS = {
    "ShapeTorus": (24, 320, 1),
    "ShapeCapsule": (24, 320, 1),
    "ShapeCube": (24, 320, 1),
    "ShapeSphere": (24, 320, 0),
    "ShapeStar": (24, 320, 0),
    "ShapeGem": (24, 320, 1),
    "Monogram": (48, 640, 0),
    "ShapeChat": (24, 320, 0),
    "ShapePin": (24, 320, 0),
    "ShapeBolt": (24, 320, 0),
    "ShapeBrowser": (24, 400, 0),
    "ShapePlane": (24, 360, 0),
}
# SPIN_ONLY=ShapeChat,ShapePin renders just those
ONLY = [n for n in os.environ.get("SPIN_ONLY", "").split(",") if n]

scene = bpy.context.scene
r = scene.render
r.image_settings.file_format = "WEBP"
r.image_settings.color_mode = "RGBA"
r.image_settings.quality = 80
r.film_transparent = True

lights = {"Key", "Rim", "RimLow", "Fill"}
for o in bpy.data.collections["Phone"].objects:
    if o.name not in lights and o.type != "EMPTY":
        o.hide_render = True
shapes = bpy.data.collections["Shapes"].objects

for name, (frames, size, tumble) in SPINS.items():
    if ONLY and name not in ONLY:
        continue
    obj = bpy.data.objects[name]
    for o in shapes:
        o.hide_render = o is not obj
    r.resolution_x = r.resolution_y = size
    base = obj.rotation_euler.copy()
    folder = os.path.abspath(os.path.join(OUT, name.replace("Shape", "").lower()))
    os.makedirs(folder, exist_ok=True)
    for i in range(frames):
        t = i / frames
        obj.rotation_euler = (base.x + tumble * 2 * math.pi * t, base.y, base.z + 2 * math.pi * t)
        r.filepath = os.path.join(folder, f"f{i + 1:03d}")
        bpy.ops.render.render(write_still=True)
    obj.rotation_euler = base
    print("DONE", name, frames, flush=True)
