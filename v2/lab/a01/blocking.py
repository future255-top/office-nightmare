"""Review the actual animated contact tracks in Blender. No render or art changes."""
import bpy, json, sys, os
from mathutils import Vector
args = sys.argv[sys.argv.index('--') + 1:]
with open(args[0]) as stream:
    data = json.load(stream)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, len(data['frames'])
def space(v):
    return Vector(((v[0]-808)/120, (v[2] if len(v)>2 else 0)/120, (576-v[1])/120))
markers = {}
for k in data['frames'][0]:
    ob = bpy.data.objects.new(k,None)
    sc.collection.objects.link(ob)
    ob.empty_display_size = 0.045
    ob.empty_display_type = 'CIRCLE' if k.startswith('source') else 'SPHERE'
    ob.show_name = True
    markers[k] = ob
for i, frame in enumerate(data['frames'],1):
    for k,obj in markers.items():
        obj.location = space(frame[k])
        obj.keyframe_insert(data_path='location', frame=i)
sc.timeline_markers.new('Impact',frame=data['contact']+1)
pairs = [('farShoulder','farElbow'),('farElbow','farHand'),('shoulder','elbow'),('elbow','hand')]
lengths = {}
prev = None
speed = 0
for i in range(1,sc.frame_end+1):
    sc.frame_set(i)
    p = {k:v.matrix_world.translation.copy() for k,v in markers.items()}
    for k in ('leftHeel','rightHeel'):
        assert (p[k]-space(data['frames'][0][k])).length < .00001
    assert p['leftHeel'].x < p['belt'].x < p['rightHeel'].x
    for a,b in pairs:
        d = (p[a]-p[b]).length
        assert abs(lengths.setdefault((a,b),d) - d) < .00001
    assert abs(lengths[('farElbow','farHand')]*120-42)<.001
    assert (p['sourceFar']-p['farHand']).length < .00001
    assert (p['sourceNear']-p['hand']).length < .00001
    if prev:
        speed = max(speed, max((p[k]-prev[k]).length*30 for k in ('farHand','hand')))
    prev = p
assert speed < 2.5
print('Blender verified %d frames. Max wrist speed %.3f artwork units/s.'%(sc.frame_end,speed))
if len(args)>1:
    sc.frame_set(data['contact']+1)
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args[1]))
