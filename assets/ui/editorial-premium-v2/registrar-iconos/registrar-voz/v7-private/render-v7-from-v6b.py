"""Un ensayo 3D reversible desde el .blend V6b exacto de Biblioteca.

Uso: blender -b <voz-v6b.blend> --python <este archivo> -- <directorio salida>
Solo modifica malla, base, materiales, luz y encuadre de esa escena.
"""
import bpy
import math
import os
import sys
from pathlib import Path

from mathutils import Vector

if "--" not in sys.argv:
    raise SystemExit("Falta el directorio de salida tras --")
OUT = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
OUT.mkdir(parents=True, exist_ok=True)
scene = bpy.context.scene

required = (
    "Esmalte mate bosque", "Acero neutro cepillado", "Titanio champaña satinado",
    "Zócalo goma", "Zócalo titanio", "Tapa esmalte", "Frontal suave",
)
for name in required:
    if bpy.data.materials.get(name) is None and bpy.data.objects.get(name) is None:
        raise RuntimeError(f"Fuente V6b incompatible: falta {name}")

# Sustituye únicamente los alambres ondulados de V6b por una malla acústica
# regular, de filamento fino y separación visible al ampliar.
for obj in tuple(bpy.data.objects):
    if obj.name.startswith("Trama horizontal") or obj.name.startswith("Trama vertical"):
        bpy.data.objects.remove(obj, do_unlink=True)

metal = bpy.data.materials["Acero neutro cepillado"]
def filament(name, points, radius):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 3
    curve.bevel_depth = radius
    curve.bevel_resolution = 3
    spline = curve.splines.new("POLY")
    spline.points.add(len(points) - 1)
    for vertex, xyz in zip(spline.points, points):
        vertex.co = (*xyz, 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    curve.materials.append(metal)

def radius_at(z):
    cap_end = max(abs(z - 3.06) - .305, 0.0)
    return math.sqrt(max(0.0, .518 * .518 - cap_end * cap_end))

def world_point(r, angle, z):
    return (1.17 * r * math.cos(angle), r * math.sin(angle), .19 + .9 * z)

horizontal_levels = [2.37 + row * .044 for row in range(34)] + [3.84, 3.855, 3.868, 3.875]
for z in horizontal_levels:
    r = radius_at(z)
    if r <= .075:
        continue
    filament(
        "V7 trama acústica horizontal",
        [world_point(r, 2 * math.pi * i / 80, z) for i in range(81)],
        .0065,
    )
for col in range(44):
    angle = 2 * math.pi * col / 44
    points = []
    for row in range(78):
        z = 2.37 + row * .0195
        r = radius_at(z)
        if r > .075:
            points.append(world_point(r, angle, z))
    filament("V7 trama acústica vertical", points, .006)

for name in ("Zócalo goma", "Zócalo titanio", "Tapa esmalte"):
    obj = bpy.data.objects[name]
    obj.scale.x *= .79
    obj.scale.y *= .79
    obj.scale.z *= .86

green = bpy.data.materials["Esmalte mate bosque"].node_tree.nodes["Principled BSDF"]
green.inputs["Base Color"].default_value = (.032, .105, .058, 1)
green.inputs["Metallic"].default_value = .18
green.inputs["Roughness"].default_value = .52
for name in ("Titanio champaña satinado", "Acero neutro cepillado"):
    principled = bpy.data.materials[name].node_tree.nodes["Principled BSDF"]
    principled.inputs["Roughness"].default_value = .48

lighting = {
    "Softbox principal": (560, (1, .97, .94)),
    "Relleno neutro": (190, (1, .99, .97)),
    "Contra": (420, (1, 1, 1)),
    "Frontal suave": (230, (1, 1, 1)),
}
for name, (energy, color) in lighting.items():
    light = bpy.data.objects[name].data
    light.energy = energy
    light.color = color

scene.camera.data.ortho_scale = 3.75
scene.camera.data.shift_y = -.025
scene.render.engine = "CYCLES"
preview = os.environ.get("CF_V7_PREVIEW") == "1"
scene.cycles.samples = 32 if preview else 256
scene.cycles.use_denoising = False
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 256 if preview else 1024
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = str(OUT / ("voz-v7-preview.png" if preview else "voz-v7.png"))
if not preview:
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / "voz-v7.blend"))
bpy.ops.render.render(write_still=True)
