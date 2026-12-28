"""Generate an original neutral skinned test fixture, NOT a character/art asset.

Run: blender -b --factory-startup --python-exit-code 1 --python tools/build-pipeline-probe.py -- /absolute/output.glb
Blender 4.3.2. No external models, add-ons or resources required.
"""
import bpy
import json
import math
import pathlib
import sys

def main():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    if len(args) != 1 or pathlib.Path(args[0]).suffix.lower() != ".glb":
        raise SystemExit("Supply exactly one output .glb path after --")
    out = pathlib.Path(args[0]).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    scene.render.fps = 30

    # Two connected bones; Blender Z-up (glTF exporter converts to Y-up).
    arm = bpy.data.armatures.new("ProbeSkeleton")
    rig = bpy.data.objects.new("ProbeRig", arm)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    base = arm.edit_bones.new("ProbeBase")
    base.head, base.tail = (0, 0, 0), (0, 0, .8)
    bend = arm.edit_bones.new("ProbeBend")
    bend.head, bend.tail = (0, 0, .8), (0, 0, 1.6)
    bend.parent, bend.use_connect = base, True
    bpy.ops.object.mode_set(mode="OBJECT")

    # Faceted test cylinder, intentionally non-human. A joint transition ring
    # blends weights; each vertex is bound to at least one bone.
    rings = [(0., .18), (.48, .18), (.7, .17), (.8, .165),
             (.9, .17), (1.12, .18), (1.6, .18)]
    n = 6
    verts = [(r*math.cos(2*math.pi*i/n), r*math.sin(2*math.pi*i/n), z)
             for z, r in rings for i in range(n)]
    faces = []
    for j in range(len(rings)-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1)%n
            c, d = (j+1)*n+i, (j+1)*n+(i+1)%n
            faces += [(a,b,d), (a,d,c)]
    for i in range(1,n-1):
        faces += [(0,i+1,i), ((len(rings)-1)*n,(len(rings)-1)*n+i,(len(rings)-1)*n+i+1)]
    mesh = bpy.data.meshes.new("ProbeFacets")
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new("ProbeMesh", mesh)
    scene.collection.objects.link(obj)
    obj.parent = rig
    mod = obj.modifiers.new("ProbeSkin", "ARMATURE")
    mod.object = rig
    lower = obj.vertex_groups.new(name="ProbeBase")
    upper = obj.vertex_groups.new(name="ProbeBend")
    for idx, (_,_,z) in enumerate(verts):
        w = min(1., max(0., (z-.65)/.30))
        if w < 1: lower.add([idx], 1-w, "REPLACE")
        if w > 0: upper.add([idx], w, "REPLACE")
    mat = bpy.data.materials.new("ProbeMatte")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (.20, .45, .55, 1)
    bsdf.inputs["Roughness"].default_value = .72
    bsdf.inputs["Metallic"].default_value = .08
    obj.data.materials.append(mat)

    # Export standalone named actions in a single GLB. Each returns to rest.
    rig.animation_data_create()
    for b in rig.pose.bones: b.rotation_mode = "XYZ"
    def action(name, end, lower_angle, upper_angle):
        act = bpy.data.actions.new(name)
        act.use_fake_user = True
        rig.animation_data.action = act
        for f, fraction in [(0,0), (end//2,1), (end,0)]:
            for name, angle in [("ProbeBase",lower_angle), ("ProbeBend",upper_angle)]:
                bone = rig.pose.bones[name]
                bone.rotation_euler = (angle*fraction, 0, 0)
                bone.keyframe_insert(data_path="rotation_euler", frame=f, group=name)
        return act
    idle = action("ProbeIdle", 30, .06, -.08)
    cast = action("ProbeCast", 24, -.15, 1.0)
    rig.animation_data.action = idle
    scene.frame_start, scene.frame_end = 0, 30
    scene.frame_set(0)
    bpy.ops.export_scene.gltf(
        filepath=str(out), export_format="GLB", export_yup=True,
        export_animations=True, export_animation_mode="ACTIONS",
        export_force_sampling=True, export_skins=True, export_materials="EXPORT",
        export_cameras=False, export_lights=False, export_draco_mesh_compression_enable=False)
    assert out.is_file() and out.stat().st_size > 0
    print("PROBE_EXPORT", json.dumps({
        "blender": bpy.app.version_string, "vertices": len(verts), "triangles":len(faces),
        "bones":len(arm.bones), "actions":[idle.name,cast.name], "bytes":out.stat().st_size
    }))

    # Round-trip sanity check. Blender may create an additional internal
    # bone-display mesh on import; only the named skinned mesh is the asset.
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(out))
    rigs = [o for o in bpy.data.objects if o.type == "ARMATURE"]
    imported = bpy.data.objects.get("ProbeMesh")
    assert len(rigs) == 1 and imported is not None and imported.type == "MESH"
    assert set(b.name for b in rigs[0].data.bones) == {"ProbeBase", "ProbeBend"}
    assert any(m.type == "ARMATURE" and m.object == rigs[0] for m in imported.modifiers)
    tracks = {t.name for t in rigs[0].animation_data.nla_tracks}
    assert tracks == {"ProbeCast", "ProbeIdle"}
    print("PROBE_REIMPORT PASS", sorted(tracks))

if __name__ == "__main__":
    main()
