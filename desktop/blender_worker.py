"""Fixed headless operations. The desktop adapter supplies paths; no user code is evaluated."""
import json
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def contained(root, candidate):
    try:
        candidate.resolve().relative_to(root.resolve())
        return True
    except ValueError:
        return False


def write_json(file, data):
    with file.open("x", encoding="utf-8") as stream:
        json.dump(data, stream, indent=2, ensure_ascii=False)


def scene_report():
    objects = list(bpy.data.objects)
    meshes = [obj for obj in objects if obj.type == "MESH"]
    return {
        "objectCount": len(objects),
        "meshObjectCount": len(meshes),
        "vertexCount": sum(len(obj.data.vertices) for obj in meshes),
        "polygonCount": sum(len(obj.data.polygons) for obj in meshes),
        "materialCount": len(bpy.data.materials),
        "objects": [
            {
                "name": obj.name[:200],
                "type": obj.type,
                "vertices": len(obj.data.vertices) if obj.type == "MESH" else 0,
                "polygons": len(obj.data.polygons) if obj.type == "MESH" else 0,
                "dimensions": [round(float(value), 5) for value in obj.dimensions],
            }
            for obj in objects[:512]
        ],
        "objectsTruncated": len(objects) > 512,
        "scenes": [scene.name[:200] for scene in list(bpy.data.scenes)[:64]],
        "linkedLibraries": [library.filepath[:1000] for library in list(bpy.data.libraries)[:64]],
        "countsIncludeInstances": False,
        "countsBeforeModifiers": True,
    }


def material(name, color):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Roughness"].default_value = 0.72
    return mat


def cube(name, location, scale, mat, bevel=0.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=location)
    obj = bpy.context.object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    obj.data.materials.append(mat)
    if bevel:
        modifier = obj.modifiers.new("Low-poly edges", "BEVEL")
        modifier.width = bevel
        modifier.segments = 1
        bpy.ops.object.modifier_apply(modifier=modifier.name)
    return obj


def starter(output):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version = 0
    body = material("Muted lavender wood", (0.32, 0.24, 0.48))
    trim = material("Warm brass trim", (0.58, 0.37, 0.16))
    dark = material("Dark handle", (0.055, 0.045, 0.075))
    prop = [cube("Supply crate", (0, 0, 0.5), (1.2, 0.9, 0.9), body)]
    prop.append(cube("Crate lid", (0, 0, 1.0), (1.28, 0.98, 0.12), body))
    for x in (-0.44, 0.44):
        prop.append(cube("Front brass strap", (x, -0.461, 0.5), (0.075, 0.035, 0.86), trim, 0.008))
        prop.append(cube("Lid brass strap", (x, 0, 1.065), (0.075, 0.9, 0.025), trim, 0.006))
    prop.append(cube("Handle grip", (0, -0.49, 0.62), (0.32, 0.075, 0.065), dark, 0.012))
    for x in (-0.16, 0.16):
        prop.append(cube("Handle mounting", (x, -0.475, 0.62), (0.05, 0.045, 0.12), trim, 0.008))

    ground_mat = material("Preview ground", (0.08, 0.065, 0.11))
    cube("Preview ground - exclude from game export", (0, 0, 0.015), (200, 200, 0.02), ground_mat, 0)
    bpy.ops.object.camera_add(location=(2.6, -3.4, 2.5))
    camera = bpy.context.object
    camera.name = "Preview camera"
    direction = Vector((0, 0, 0.55)) - camera.location
    camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = 2.35
    scene = bpy.context.scene
    scene.camera = camera
    for name, location, power, size in [
        ("Key", (2, -3, 4), 600, 4),
        ("Fill", (-3, -1, 2), 350, 3),
        ("Rim", (1, 3, 3), 500, 3),
    ]:
        bpy.ops.object.light_add(type="AREA", location=location)
        light = bpy.context.object
        light.name = name
        light.data.energy = power
        light.data.shape = "DISK"
        light.data.size = size
        light.rotation_euler = (Vector((0, 0, 0.5)) - light.location).to_track_quat("-Z", "Y").to_euler()
    scene.world = bpy.data.worlds.new("Preview world")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.14, 0.12, 0.18, 1)
    scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.45
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 16
    scene.render.resolution_x = 512
    scene.render.resolution_y = 512
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(output / "preview.png")

    bpy.ops.object.select_all(action="DESELECT")
    for obj in prop:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = prop[0]
    blend = output / "supply-crate.blend"
    glb = output / "supply-crate.glb"
    for file in [blend, glb, output / "preview.png"]:
        if file.exists():
            raise ValueError("Refusing to overwrite an existing artifact")
    bpy.ops.wm.save_as_mainfile(filepath=str(blend), check_existing=False)
    try:
        bpy.ops.export_scene.gltf.get_rna_type()
    except (RuntimeError, AttributeError):
        bpy.ops.preferences.addon_enable(module="io_scene_gltf2")
    bpy.ops.export_scene.gltf(filepath=str(glb), export_format="GLB", use_selection=True, export_animations=False, check_existing=False)
    bpy.ops.render.render(write_still=True)
    return [
        {"kind": "blend", "label": "Editable low-poly supply crate", "path": str(blend)},
        {"kind": "model", "label": "Game prop GLB", "path": str(glb)},
        {"kind": "image", "label": "Rendered preview", "path": str(output / "preview.png")},
    ]


def main():
    args = sys.argv[sys.argv.index("--") + 1:]
    if len(args) != 1:
        raise ValueError("Expected one structured request file")
    request_file = Path(args[0]).resolve(strict=True)
    request = json.loads(request_file.read_text(encoding="utf-8"))
    root = Path(request["root"]).resolve(strict=True)
    output = Path(request["outputDir"]).resolve(strict=True)
    if not contained(root, output) or request_file.parent != output:
        raise ValueError("Output must remain inside the selected project")
    operation = request["operation"]
    if operation == "inspect":
        source = Path(request["source"]).resolve(strict=True)
        if not contained(root, source) or source.suffix.lower() != ".blend" or not source.is_file():
            raise ValueError("Source must be a project-local .blend file")
        bpy.ops.wm.open_mainfile(filepath=str(source), load_ui=False, use_scripts=False)
        summary = scene_report()
        report = output / "scene-inspection.json"
        write_json(report, {"source": str(source), "blenderVersion": bpy.app.version_string, **summary})
        artifacts = [{"kind": "report", "label": "Scene object and mesh report", "path": str(report)}]
    elif operation == "create-starter":
        artifacts = starter(output)
        summary = scene_report()
        summary["starter"] = "Low-poly supply crate; GLB exports selected prop meshes, excluding the preview camera, lights and ground."
    else:
        raise ValueError("Unsupported operation")
    write_json(output / "result.json", {"operation": operation, "artifacts": artifacts, "summary": summary})
    print("NIGHTSHIFT_BLENDER_COMPLETE")


main()
