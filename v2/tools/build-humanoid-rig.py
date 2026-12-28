"""Reusable humanoid rig and neutral skin QA fixture; NOT approved character art.
Blender 4.3.2. Run with -- /absolute/output.glb [standard|compact].
Import make_rig() and attach_skin() in later character-specific Blender scripts.
Coordinates: meters, Blender Z-up, -Y forward, +X anatomical left; glTF +Y up, +Z forward.
"""
import bpy
import json
import math
import pathlib
import sys
from mathutils import Vector, Quaternion

PROFILES = {"standard": (1.0, 1.0), "compact": (.91, 1.10)}
SIDES = (("L", 1), ("R", -1))
FORWARD = Vector((0, -1, 0))

def scaled(point, profile):
    height, width = PROFILES[profile]
    x, y, z = point
    return Vector((x * width, y * width, z * height))

def bone_spec():
    # tuple(parent, head, tail), topologically sorted. Non-connected children
    # (clavicles, thighs, thumb) deliberately retain their anatomical offset.
    result = {
        "root": (None, (0,0,0), (0,0,.15)),
        "pelvis": ("root", (0,0,.91), (0,0,1.02)),
        "spine": ("pelvis", (0,0,1.02), (0,0,1.20)),
        "chest": ("spine", (0,0,1.20), (0,0,1.44)),
        "neck": ("chest", (0,0,1.44), (0,0,1.55)),
        "head": ("neck", (0,0,1.55), (0,0,1.75)),
    }
    for side, s in SIDES:
        def p(x,y,z): return (x*s,y,z)
        shoulder, elbow, wrist, palm = p(.205,0,1.40), p(.405,-.025,1.15), p(.55,-.055,.94), p(.605,-.06,.87)
        hip, knee, ankle, ball, tip = p(.10,0,.91), p(.11,-.032,.50), p(.12,0,.105), p(.12,-.125,.055), p(.12,-.205,.045)
        spec = [
            ("clavicle","chest",p(.045,0,1.44),shoulder),
            ("upper_arm","clavicle",shoulder,elbow),
            ("forearm","upper_arm",elbow,wrist),
            ("hand","forearm",wrist,palm),
            ("fingers","hand",palm,p(.64,-.065,.81)),
            ("thumb","hand",p(.565,-.038,.90),p(.58,-.095,.85)),
            ("thigh","pelvis",hip,knee),
            ("shin","thigh",knee,ankle),
            ("foot","shin",ankle,ball),
            ("toe","foot",ball,tip),
        ]
        for n,parent,h,t in spec:
            result[f"{n}_{side}"]=(parent if parent in ("chest","pelvis") else f"{parent}_{side}",h,t)
    return result

def make_rig(profile="standard"):
    """Build the stable bone contract; no mesh, animation or material required."""
    scene = bpy.context.scene
    arm = bpy.data.armatures.new("HumanoidSkeleton")
    rig = bpy.data.objects.new("HumanoidRig", arm)
    scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    rig.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for name,(parent,h,t) in bone_spec().items():
        b = arm.edit_bones.new(name)
        b.head,b.tail=scaled(h,profile),scaled(t,profile)
        if parent:
            b.parent=arm.edit_bones[parent]
            b.use_connect=(b.head-b.parent.tail).length < 1e-6
        # Same forward reference on both sides; foot/toe are more horizontal.
        axis = FORWARD if abs((b.tail-b.head).normalized().dot(FORWARD)) < .92 else Vector((0,0,1))
        b.align_roll(axis)
    bpy.ops.object.mode_set(mode="OBJECT")
    for b in rig.pose.bones: b.rotation_mode="QUATERNION"
    return rig

def attach_skin(obj, rig, weights):
    """Attach an authored mesh using per-vertex {bone:weight}, ≤4 influences."""
    assert len(weights)==len(obj.data.vertices)
    assert obj.matrix_world.is_identity and rig.matrix_world.is_identity
    groups={}
    for i,wm in enumerate(weights):
        assert 1<=len(wm)<=4 and all(k in rig.data.bones and math.isfinite(w) and w>0 for k,w in wm.items())
        assert abs(sum(wm.values())-1)<1e-6
        for k,w in wm.items():
            if k not in groups: groups[k]=obj.vertex_groups.new(name=k)
            groups[k].add([i],w,"REPLACE")
    obj.parent=rig
    mod=obj.modifiers.new("HumanoidSkin","ARMATURE")
    mod.object=rig
    return obj

def neutral_skin(rig,profile):
    """Eight-sided test volumes, joint transition rings. No face, clothing or art."""
    vertices, faces, weights = [],[],[]
    n=8
    def tube(rings, reference, fixed_tangent=None):
        # (center, two transverse radii, weights). Each section is closed.
        base=len(vertices)
        for i,(p,r1,r2,w) in enumerate(rings):
            tangent=Vector(fixed_tangent) if fixed_tangent else (Vector(rings[min(i+1,len(rings)-1)][0])-Vector(rings[max(0,i-1)][0])).normalized()
            a=(Vector(reference)-tangent*Vector(reference).dot(tangent)).normalized()
            b=tangent.cross(a).normalized()
            assert a.length>.99 and b.length>.99
            for j in range(n):
                theta=2*math.pi*j/n
                v=Vector(p)+a*r1*math.cos(theta)+b*r2*math.sin(theta)
                vertices.append(scaled(v,profile))
                weights.append(w)
        for i in range(len(rings)-1):
            for j in range(n):
                a=base+i*n+j; b=base+i*n+(j+1)%n; c=a+n; d=b+n
                faces.extend(((a,b,d),(a,d,c)))
        for j in range(1,n-1):
            l=base+(len(rings)-1)*n
            faces.extend(((base,base+j+1,base+j),(l,l+j,l+j+1)))
    def single(k): return {k:1.0}
    def mix(a,b): return {a:.5,b:.5}
    # pelvis, waist, chest, neck and head with shared joint rings.
    torso=[
        (.84,.145,.09,single("pelvis")),(.96,.155,.095,single("pelvis")),
        (1.02,.133,.085,mix("pelvis","spine")),(1.10,.145,.090,single("spine")),
        (1.20,.17,.10,mix("spine","chest")),(1.36,.205,.105,single("chest")),
        (1.44,.075,.065,mix("chest","neck")),(1.50,.055,.052,single("neck")),
        (1.55,.075,.07,mix("neck","head")),(1.64,.103,.092,single("head")),
        (1.73,.085,.075,single("head")),(1.78,.035,.038,single("head"))]
    tube([((0,0,z),rx,ry,w) for z,rx,ry,w in torso],(1,0,0))
    spec=bone_spec()
    def chain(names,radii):
        # Each joint is supported by rings at ±18% along adjacent segments;
        # the center ring uses blended weights and other rings follow a segment.
        rings=[]
        for i,k in enumerate(names):
            _,h,t=spec[k]; h,t=Vector(h),Vector(t)
            r0,r1=radii[i],radii[i+1]
            if i==0: rings.append((h,r0,r0*.85,single(k)))
            for f in (.18,.82):
                r=r0+(r1-r0)*f
                rings.append((h.lerp(t,f),r,r*.85,single(k)))
            w=mix(k,names[i+1]) if i+1<len(names) else single(k)
            rings.append((t,r1,r1*.85,w))
        tube(rings,(0,-1,0) if "upper_arm" in names[0] else (1,0,0))
    for side,s in SIDES:
        def k(n): return f"{n}_{side}"
        chain([k(n) for n in ("upper_arm","forearm","hand","fingers")],[.072,.053,.035,.044,.024])
        # clavicle and thumb have their own simple weighted volumes.
        for part,r0,r1,ref in (("clavicle",.06,.065,(0,-1,0)),("thumb",.020,.014,(1,0,0))):
            name=k(part); parent,h,t=spec[name]
            tube([(h,r0,r0,mix(parent,name)),(t,r1,r1,single(name))],ref)
        chain([k("thigh"),k("shin")],[.092,.064,.043])
        # Foot outsole exactly on z=0. Dedicated closed rings from heel to toe.
        tube([((.12*s,.055,.055),.052,.055,single(k("foot"))),
              ((.12*s,0,.065),.060,.065,mix(k("shin"),k("foot"))),
              ((.12*s,-.125,.045),.065,.045,mix(k("foot"),k("toe"))),
              ((.12*s,-.205,.036),.052,.036,single(k("toe")))],(1,0,0),(0,-1,0))
    mesh=bpy.data.meshes.new("NeutralSkinGeometry")
    mesh.from_pydata(vertices,[],faces);mesh.update()
    assert not mesh.validate(), "fixture must be valid without repairs"
    obj=bpy.data.objects.new("NeutralSkin",mesh)
    bpy.context.scene.collection.objects.link(obj)
    mat=bpy.data.materials.new("NeutralRigMatte")
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value=(.38,.42,.45,1)
    shader.inputs["Roughness"].default_value=.8
    shader.inputs["Metallic"].default_value=0
    mesh.materials.append(mat)
    attach_skin(obj,rig,weights)
    return obj

def add_test_actions(rig):
    """Technical joint probes; never reuse as approved gameplay animations."""
    rig.animation_data_create()
    actions=[]
    for name,end,angles in [
        ("QAReach",30,{"chest":((0,0,1),.10),"neck":((0,0,1),.12),
          "upper_arm_L":((0,1,0),-.55),"forearm_L":((1,0,0),.80),
          "hand_L":((1,0,0),.15),"fingers_L":((1,0,0),.26),"thumb_L":((0,0,1),.15)}),
        ("QALegFlex",36,{"thigh_R":((1,0,0),-.22),"shin_R":((1,0,0),.83),
          "foot_R":((1,0,0),-.15),"toe_R":((1,0,0),.12)})]:
        act=bpy.data.actions.new(name); act.use_fake_user=True
        rig.animation_data.action=act
        for frame,f in ((0,0),(end//2,1),(end,0)):
            for bone in rig.pose.bones:
                q=Quaternion()
                if bone.name in angles:
                    axis,angle=angles[bone.name]
                    axis=bone.bone.matrix_local.to_3x3().inverted() @ Vector(axis)
                    q=Quaternion(axis.normalized(),angle*f)
                bone.rotation_quaternion=q
                bone.keyframe_insert(data_path="rotation_quaternion",frame=frame,group=bone.name)
        actions.append(act)
    rig.animation_data.action=actions[0]
    bpy.context.scene.frame_set(0)
    return actions

def main():
    args=sys.argv[sys.argv.index("--")+1:] if "--" in sys.argv else []
    if not 1<=len(args)<=2 or pathlib.Path(args[0]).suffix.lower()!=".glb":
        raise SystemExit("Supply output .glb [standard|compact]")
    out=pathlib.Path(args[0]).resolve();out.parent.mkdir(parents=True,exist_ok=True)
    profile=args[1] if len(args)==2 else "standard"
    assert profile in PROFILES
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.unit_settings.system="METRIC";scene.unit_settings.scale_length=1
    scene.render.fps=30;scene.frame_start=0;scene.frame_end=36
    rig=make_rig(profile);obj=neutral_skin(rig,profile);acts=add_test_actions(rig)
    assert len(rig.data.bones)==26 and obj.matrix_world.is_identity
    for side,s in SIDES:
        for name in bone_spec():
            if name.endswith("_"+side):
                opposite=name[:-1]+("R" if side=="L" else "L")
                for attr in ("head_local","tail_local"):
                    a=getattr(rig.data.bones[name],attr);b=getattr(rig.data.bones[opposite],attr)
                    assert (a-Vector((-b.x,b.y,b.z))).length<1e-6
    verts=len(obj.data.vertices);tris=len(obj.data.polygons)
    assert all(len(p.vertices)==3 and p.area>1e-8 for p in obj.data.polygons)
    bpy.ops.export_scene.gltf(filepath=str(out), export_format="GLB",export_yup=True,
        export_animations=True,export_animation_mode="ACTIONS",export_force_sampling=True,
        export_skins=True,export_materials="EXPORT",export_cameras=False,export_lights=False,
        export_def_bones=False,export_draco_mesh_compression_enable=False)
    print("RIG_EXPORT",json.dumps({"profile":profile,"bones":len(rig.data.bones),"vertices":verts,
        "triangles":tris,"bytes":out.stat().st_size,"expectedHeight":1.78*PROFILES[profile][0]}))
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(out))
    rigs=[o for o in bpy.data.objects if o.type=="ARMATURE"];obj=bpy.data.objects.get("NeutralSkin")
    assert len(rigs)==1 and obj is not None
    r=rigs[0]
    assert set(r.data.bones.keys())==set(bone_spec())
    for name,(parent,_,_) in bone_spec().items():
        assert (r.data.bones[name].parent.name if r.data.bones[name].parent else None)==parent
    assert any(m.type=="ARMATURE" and m.object==r for m in obj.modifiers)
    assert set(t.name for t in r.animation_data.nla_tracks)=={"QAReach","QALegFlex"}
    print("RIG_REIMPORT PASS",profile)

if __name__=="__main__":
    main()
