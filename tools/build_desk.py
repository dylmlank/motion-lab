"""Night-desk scene for the site's cinematic scroll section, built from scratch.

  blender -b -P tools/build_desk.py                 renders the camera fly-through to public/desk/f001-f120.webp
  DESK_MODE=spin blender -b -P tools/build_desk.py  renders mug / laptop / lamp spin loops (then run tools/pack_spin.py)
  DESK_MODE=save blender -b -P tools/build_desk.py  only saves tools/desk.blend (to look at it in Blender)

The camera starts wide, glides past the mug (focus pulls from mug to laptop), zooms its lens from 24 to 50mm
and ends square on the laptop screen, which shows Dylan's own site, so the page can cut straight into the work.
"""
import math
import os

import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(HERE, ".."))
WORK = os.path.join(ROOT, "public", "work")
MODE = os.environ.get("DESK_MODE", "desk")
FRAMES = 120

ORANGE = (1.0, 0.33, 0.05)
CREAM = (0.93, 0.89, 0.8)


# ---------- helpers ----------
def mat(name, color, rough=0.5, metal=0.0, emit=None, strength=0.0, coat=0.0):
    m = bpy.data.materials.new(name)
    if not m.node_tree:
        m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


def image_mat(name, file, strength=1.0, crop_x=1.0, lit=False):
    """A screen (emits the image) or a print (lit by the room)."""
    m = bpy.data.materials.new(name)
    if not m.node_tree:
        m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tex = nt.nodes.new("ShaderNodeTexImage")
    # a bare file name means a project screenshot in public/work; otherwise a path from tools/
    tex.image = bpy.data.images.load(os.path.join(WORK, file) if os.sep not in file and "/" not in file else os.path.join(HERE, file))
    tex.extension = "EXTEND"
    uv = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (crop_x, 1, 1)
    nt.links.new(uv.outputs["UV"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    if lit:
        sh = nt.nodes.new("ShaderNodeBsdfPrincipled")
        sh.inputs["Roughness"].default_value = 0.6
        nt.links.new(tex.outputs["Color"], sh.inputs["Base Color"])
    else:
        sh = nt.nodes.new("ShaderNodeEmission")
        sh.inputs["Strength"].default_value = strength
        nt.links.new(tex.outputs["Color"], sh.inputs["Color"])
    nt.links.new(sh.outputs[0], out.inputs["Surface"])
    return m, tex.image


def finish(o, material, bevel=0.0, smooth=False):
    if bevel:
        bm = o.modifiers.new("Bevel", "BEVEL")
        bm.width = bevel
        bm.segments = 3
    if material:
        o.data.materials.append(material)
    if smooth:
        for p in o.data.polygons:
            p.use_smooth = True
    return o


def box(name, size, loc, material, bevel=0.0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material, bevel)


def cyl(name, r, depth, loc, material, rot=(0, 0, 0), verts=48, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=depth, location=loc, rotation=rot, vertices=verts)
    o = bpy.context.active_object
    o.name = name
    return finish(o, material, bevel, smooth=True)


def cyl_between(name, a, b, r, material):
    a, b = Vector(a), Vector(b)
    d = b - a
    o = cyl(name, r, d.length, (a + b) / 2, material, verts=24)
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = d.to_track_quat("Z", "Y")
    return o


def plane(name, w, h, loc, material, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.scale = (w, h, 1)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(o, material)


def group(name, objs, loc=(0, 0, 0)):
    e = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(e)
    e.location = loc
    bpy.context.view_layer.update()
    for o in objs:
        o.parent = e
        o.matrix_parent_inverse = e.matrix_world.inverted()
    return e


# ---------- props (all built around a local origin so they can also spin alone) ----------
def make_laptop(at, image="textures/studio-hero.png", tilt=15):
    x, y, z = at
    alu = mat("Aluminium", (0.3, 0.31, 0.34), rough=0.45, metal=1.0)
    black = mat("Bezel", (0.01, 0.01, 0.012), rough=0.2)
    keys = mat("Keys", (0.03, 0.03, 0.035), rough=0.6)
    base = box("LaptopBase", (0.34, 0.235, 0.014), (x, y, z + 0.007), alu, bevel=0.005)
    deck = box("LaptopKeys", (0.29, 0.1, 0.002), (x, y + 0.035, z + 0.0145), keys)
    pad = box("LaptopPad", (0.11, 0.065, 0.001), (x, y - 0.07, z + 0.0142), mat("Pad", (0.5, 0.5, 0.54), rough=0.25, metal=1.0))
    a = math.radians(-tilt)
    hinge = Vector((x, y + 0.1175, z + 0.014))
    h = 0.225
    up = Vector((0, -math.sin(a), math.cos(a)))  # lid's upward direction (leans back)
    normal = Vector((0, -math.cos(a), math.sin(a) * -1))  # faces the viewer
    lid_c = hinge + up * (h / 2) - normal * 0.004
    lid = box("LaptopLid", (0.34, 0.008, h), lid_c, alu, bevel=0.004, rot=(a, 0, 0))
    bez = box("LaptopBezel", (0.33, 0.001, h - 0.01), lid_c + normal * 0.0045, black, rot=(a, 0, 0))
    m, img = image_mat("Screen", image, strength=1.4)
    aspect = img.size[0] / max(1, img.size[1]) if img.size[0] else 1.6
    w = 0.31
    sh = min(w / aspect, h - 0.03)
    centre = lid_c + normal * 0.0052 + up * 0.004
    scr = plane("LaptopScreen", w, sh, centre, m, rot=(math.radians(90) + a, 0, 0))
    objs = [base, deck, pad, lid, bez, scr]
    return objs, {"centre": centre, "normal": normal, "w": w, "h": sh}


def make_mug(at):
    x, y, z = at
    glaze = mat("MugGlaze", ORANGE, rough=0.18, coat=1.0)
    inside = mat("MugInside", CREAM, rough=0.3)
    coffee = mat("Coffee", (0.03, 0.012, 0.005), rough=0.05)
    body = cyl("Mug", 0.045, 0.1, (x, y, z + 0.05), glaze, bevel=0.004)
    rim = cyl("MugInner", 0.0445, 0.001, (x, y, z + 0.1004), inside, verts=48)
    cof = cyl("MugCoffee", 0.037, 0.001, (x, y, z + 0.101), coffee, verts=48)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.028, minor_radius=0.008, location=(x + 0.05, y, z + 0.05), rotation=(math.radians(90), 0, 0))
    handle = finish(bpy.context.active_object, glaze, smooth=True)
    handle.name = "MugHandle"
    return [body, rim, cof, handle]


def make_lamp(at, aim):
    x, y, z = at
    metal = mat("LampMetal", (0.02, 0.02, 0.022), rough=0.35, metal=1.0)
    shade_m = mat("LampShade", ORANGE, rough=0.3, coat=0.6)
    bulb_m = mat("Bulb", (1, 0.85, 0.6), emit=(1, 0.7, 0.4), strength=40)
    base = cyl("LampBase", 0.075, 0.02, (x, y, z + 0.01), metal, bevel=0.004)
    elbow = (x + 0.05, y + 0.04, z + 0.4)
    head = (x + 0.22, y - 0.06, z + 0.45)
    arm1 = cyl_between("LampArm1", (x, y, z + 0.02), elbow, 0.008, metal)
    arm2 = cyl_between("LampArm2", elbow, head, 0.008, metal)
    joint = cyl("LampJoint", 0.014, 0.02, elbow, metal, rot=(0, math.radians(90), 0))
    d = (Vector(aim) - Vector(head)).normalized()
    q = d.to_track_quat("-Z", "Y")
    bpy.ops.mesh.primitive_cone_add(radius1=0.085, radius2=0.03, depth=0.13, location=Vector(head) + d * 0.05, end_fill_type="NOTHING", vertices=48)
    shade = bpy.context.active_object
    shade.name = "LampShade"
    shade.rotation_mode = "QUATERNION"
    shade.rotation_quaternion = q
    sol = shade.modifiers.new("Solid", "SOLIDIFY")
    sol.thickness = 0.004
    finish(shade, shade_m, smooth=True)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.022, location=Vector(head) + d * 0.08)
    bulb = finish(bpy.context.active_object, bulb_m, smooth=True)
    bulb.name = "LampBulb"
    return [base, arm1, arm2, joint, shade, bulb], (Vector(head) + d * 0.09, q)


def make_phone(at, angle):
    x, y, z = at
    body = box("Phone", (0.075, 0.155, 0.008), (x, y, z + 0.004), mat("PhoneBody", (0.015, 0.015, 0.02), rough=0.25, metal=0.6), bevel=0.006, rot=(0, 0, angle))
    m, img = image_mat("PhoneScreen", "lead-catcher.jpg", strength=1.1, crop_x=0.3)
    scr = plane("PhoneScreenGlass", 0.068, 0.146, (x, y, z + 0.0085), m, rot=(0, 0, angle))
    return [body, scr]


def make_notebook(at, angle):
    x, y, z = at
    cover = box("Notebook", (0.2, 0.27, 0.014), (x, y, z + 0.007), mat("Cover", (0.05, 0.05, 0.06), rough=0.7), bevel=0.003, rot=(0, 0, angle))
    band = box("Band", (0.008, 0.272, 0.0152), (x + 0.07 * math.cos(angle), y + 0.07 * math.sin(angle), z + 0.0076), mat("Band", ORANGE, rough=0.5), rot=(0, 0, angle))
    pencil = cyl("Pencil", 0.0045, 0.17, (x + 0.16, y - 0.02, z + 0.0045), mat("Pencil", ORANGE, rough=0.4), rot=(0, math.radians(90), angle + 1.2), verts=6)
    return [cover, band, pencil]


def make_plant(at):
    x, y, z = at
    pot = cyl("Pot", 0.06, 0.1, (x, y, z + 0.05), mat("Pot", CREAM, rough=0.8), bevel=0.004)
    leaf_m = mat("Leaf", (0.05, 0.22, 0.09), rough=0.45)
    leaves = []
    for i in range(7):
        ang = i / 7 * math.tau
        bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=16, ring_count=8, location=(x + math.cos(ang) * 0.03, y + math.sin(ang) * 0.03, z + 0.17 + (i % 3) * 0.03))
        lf = bpy.context.active_object
        lf.scale = (0.022, 0.006, 0.08)
        lf.rotation_euler = (math.radians(25 + (i % 3) * 8), 0, ang + math.radians(90))
        finish(lf, leaf_m, smooth=True)
        lf.name = f"Leaf{i}"
        leaves.append(lf)
    return [pot, *leaves]


def area(name, energy, color, size, loc, aim):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    o = bpy.data.objects.new(name, d)
    bpy.context.scene.collection.objects.link(o)
    o.location = loc
    o.rotation_mode = "QUATERNION"
    o.rotation_quaternion = (Vector(aim) - Vector(loc)).to_track_quat("-Z", "Y")
    return o


def setup_render(scene, w, h, transparent):
    r = scene.render
    r.engine = "BLENDER_EEVEE"
    r.resolution_x, r.resolution_y = w, h
    r.resolution_percentage = 100
    r.film_transparent = transparent
    r.image_settings.file_format = "WEBP"
    r.image_settings.color_mode = "RGBA" if transparent else "RGB"
    r.image_settings.quality = 78
    scene.eevee.taa_render_samples = 48
    scene.view_settings.view_transform = "AgX"
    for look in ("AgX - Punchy", "Punchy"):
        try:
            scene.view_settings.look = look
            break
        except TypeError:
            pass


# ---------- build ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
TOP = 0.75

if MODE == "spin":
    setup_render(scene, 320, 320, True)
    world = bpy.data.worlds.new("World")
    scene.world = world
    world.color = (0, 0, 0)
    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 50
    cam = bpy.data.objects.new("Cam", cam_d)
    scene.collection.objects.link(cam)
    scene.camera = cam
    area("Key", 60, (1, 0.96, 0.9), 1.2, (-1.2, -1.4, 1.6), (0, 0, 0))
    area("Rim", 80, (1, 0.5, 0.2), 0.8, (1.3, 1.2, 0.8), (0, 0, 0))
    area("Fill", 15, (0.6, 0.75, 1), 1.5, (1.4, -1.2, -0.4), (0, 0, 0))
    out = os.path.join(ROOT, "public", "spin")
    makers = {
        "mug": lambda: make_mug((0, 0, 0)),
        "laptop": lambda: make_laptop((0, 0, 0), image="lead-catcher.jpg", tilt=22)[0],
        "lamp": lambda: make_lamp((0, 0, 0), (0.6, -0.4, 0))[0],
    }
    for name, make in makers.items():
        for o in list(scene.collection.all_objects):
            if o.type == "MESH" or (o.type == "EMPTY" and o.name.startswith("Spin")):
                bpy.data.objects.remove(o)
        objs = make()
        bpy.context.view_layer.update()
        pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
        lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
        hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
        mid = (lo + hi) / 2
        rad = (hi - lo).length / 2
        pivot = group("Spin" + name, objs, mid)
        dist = rad / math.tan(math.atan(18 / 50)) * 1.12
        cam.location = mid + Vector((0, -dist * 0.94, dist * 0.34))
        cam.rotation_euler = (math.radians(90 - 19.9), 0, 0)
        folder = os.path.join(out, name)
        os.makedirs(folder, exist_ok=True)
        for i in range(24):
            pivot.rotation_euler = (0, 0, math.tau * i / 24)
            scene.render.filepath = os.path.join(folder, f"f{i + 1:03d}")
            bpy.ops.render.render(write_still=True)
        print("DONE", name, flush=True)
    raise SystemExit

setup_render(scene, 1280, 720, False)
scene.frame_start, scene.frame_end = 1, FRAMES
world = bpy.data.worlds.new("Night")
scene.world = world
world.color = (0.004, 0.006, 0.012)

# Room
dark = mat("Wall", (0.025, 0.025, 0.03), rough=0.9)
plane("Floor", 8, 8, (0, 0, 0), mat("Floor", (0.02, 0.018, 0.017), rough=0.7))
plane("BackWall", 8, 4, (0, 0.95, 2), dark, rot=(math.radians(90), 0, 0))
plane("SideWall", 8, 4, (-2.2, 0, 2), dark, rot=(math.radians(90), 0, math.radians(90)))

# Desk
wood = mat("Walnut", (0.11, 0.055, 0.03), rough=0.42, coat=0.3)
box("DeskTop", (2.4, 1.1, 0.05), (0, 0.15, TOP - 0.025), wood, bevel=0.01)
for sx in (-1.1, 1.1):
    for sy in (-0.3, 0.6):
        box("Leg", (0.05, 0.05, TOP - 0.05), (sx, sy, (TOP - 0.05) / 2), mat("LegMetal", (0.02, 0.02, 0.02), rough=0.4, metal=1))

laptop, screen = make_laptop((0.05, 0.12, TOP))
make_mug((0.48, -0.16, TOP))
make_phone((-0.4, -0.14, TOP), math.radians(18))
make_notebook((-0.08, -0.3, TOP), math.radians(-8))
make_plant((0.92, 0.42, TOP))
lamp, (bulb_at, bulb_q) = make_lamp((-0.82, 0.38, TOP), (-0.15, 0.0, TOP))
for i, (pos, col, ang) in enumerate([((-0.32, -0.36), ORANGE, 12), ((-0.25, -0.42), CREAM, -9), ((0.68, 0.05), ORANGE, 25)]):
    box(f"Sticky{i}", (0.07, 0.07, 0.002), (pos[0], pos[1], TOP + 0.001 + (0.0145 if i < 2 else 0)), mat(f"Sticky{i}", col, rough=0.8), rot=(0, 0, math.radians(ang)))

# Framed work on the wall + neon monogram
for file, x, w in (("cafe-example.jpg", -0.95, 0.5), ("landscaping-example.jpg", 0.95, 0.5)):
    box("Frame", (w + 0.04, 0.02, w / 1.6 + 0.04), (x, 0.94, 1.5), mat("FrameBlack", (0.01, 0.01, 0.01), rough=0.5))
    m, _ = image_mat("Print" + file, file, lit=True)
    plane("Print", w, w / 1.6, (x, 0.928, 1.5), m, rot=(math.radians(90), 0, 0))
bpy.ops.object.text_add(location=(-0.05, 0.93, 1.38), rotation=(math.radians(90), 0, 0))
sign = bpy.context.active_object
sign.name = "NeonDL"
sign.data.body = "DL"
sign.data.size = 0.42
sign.data.extrude = 0.008
sign.data.align_x = "CENTER"
sign.data.materials.append(mat("Neon", ORANGE, emit=ORANGE, strength=14))
neon = bpy.data.lights.new("NeonGlow", "POINT")
neon.energy, neon.color, neon.shadow_soft_size = 25, ORANGE, 0.3
o = bpy.data.objects.new("NeonGlow", neon)
scene.collection.objects.link(o)
o.location = (0, 0.8, 1.5)

# Lights: warm lamp key, cool window rim, screen glow
spot = bpy.data.lights.new("LampSpot", "SPOT")
spot.energy, spot.color, spot.spot_size, spot.spot_blend, spot.shadow_soft_size = 120, (1, 0.62, 0.32), math.radians(85), 0.7, 0.03
so = bpy.data.objects.new("LampSpot", spot)
scene.collection.objects.link(so)
so.location = bulb_at
so.rotation_mode = "QUATERNION"
so.rotation_quaternion = bulb_q
area("Moon", 90, (0.45, 0.6, 1.0), 2.0, (-2.0, -0.6, 2.2), (0, 0.2, TOP))
area("ScreenGlow", 1.5, (0.75, 0.85, 1.0), 0.3, screen["centre"] + screen["normal"] * 0.05, screen["centre"] + screen["normal"] * 1.0)
area("Fill", 10, (0.5, 0.6, 1.0), 3.0, (1.5, -2.5, 2.0), (0, 0, TOP))

# Camera: dolly in, lens 24 -> 50mm, focus pulls from mug to laptop, ends square on the screen
cam_d = bpy.data.cameras.new("Cam")
cam_d.sensor_fit = "HORIZONTAL"
cam_d.sensor_width = 36
cam_d.dof.use_dof = True
cam = bpy.data.objects.new("Cam", cam_d)
scene.collection.objects.link(cam)
scene.camera = cam
aim = bpy.data.objects.new("Aim", None)
focus = bpy.data.objects.new("Focus", None)
for e in (aim, focus):
    scene.collection.objects.link(e)
tt = cam.constraints.new("TRACK_TO")
tt.target, tt.track_axis, tt.up_axis = aim, "TRACK_NEGATIVE_Z", "UP_Y"
cam_d.dof.focus_object = focus

C, N = screen["centre"], screen["normal"]
# distance where the 16:9 frame sits just inside the screen on both sides
dist = min(screen["w"] / (36 / 50), screen["h"] / (36 / 50 * 9 / 16)) * 0.97
mug = Vector((0.48, -0.16, TOP + 0.08))
keys = [
    # frame, camera, aim, lens, focus, f-stop
    (1, (1.95, -2.35, 1.8), (0.0, 0.1, TOP + 0.1), 24, (0.0, 0.1, TOP + 0.1), 4.0),
    (32, (1.3, -1.35, 1.28), (0.15, 0.05, TOP + 0.08), 28, (0.15, 0.05, TOP + 0.08), 2.8),
    (56, (0.78, -0.62, 0.93), (0.3, 0.1, TOP + 0.09), 35, mug, 1.6),
    (78, (0.3, -0.78, 1.0), (0.08, 0.15, TOP + 0.12), 40, C, 1.8),
    (100, C + N * (dist * 2.4), C, 46, C, 2.8),
    (FRAMES, C + N * dist, C, 50, C, 8.0),
]
for f, c, a, lens, fo, fstop in keys:
    cam.location, aim.location, focus.location = c, a, fo
    cam_d.lens, cam_d.dof.aperture_fstop = lens, fstop
    cam.keyframe_insert("location", frame=f)
    aim.keyframe_insert("location", frame=f)
    focus.keyframe_insert("location", frame=f)
    cam_d.keyframe_insert("lens", frame=f)
    cam_d.dof.keyframe_insert("aperture_fstop", frame=f)

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "desk.blend"))
if MODE == "save":
    raise SystemExit
out = os.path.join(ROOT, "public", "desk")
os.makedirs(out, exist_ok=True)
# DESK_FRAMES=1,56,120 renders just those frames (quick look) into the scratch folder given by DESK_OUT
only = [int(f) for f in os.environ.get("DESK_FRAMES", "").split(",") if f]
if only:
    out = os.environ.get("DESK_OUT", out)
    for f in only:
        scene.frame_set(f)
        scene.render.filepath = os.path.join(out, f"test{f:03d}")
        bpy.ops.render.render(write_still=True)
else:
    scene.render.filepath = os.path.join(out, "f###")
    bpy.ops.render.render(animation=True)
print("DONE desk", flush=True)
