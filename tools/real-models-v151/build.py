"""Offline visual LOD derived solely from existing, licensed Lux City assets."""
import bpy,bmesh,sys,os,json,re,hashlib,tempfile
from pathlib import Path
root=Path(sys.argv[sys.argv.index('--')+1]);out=root/'assets'/'models151';out.mkdir(parents=True,exist_ok=True)
report=[]
def reset(path):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=str(path))
def tris(o):o.data.calc_loop_triangles();return len(o.data.loop_triangles)
def apply_decimate(o,ratio,merge=False,remove_inside=False):
 if merge:
  bm=bmesh.new();bm.from_mesh(o.data)
  if remove_inside:
   names=[m.name if m else '' for m in o.data.materials];remove=[f for f in bm.faces if re.match(r'^(Seat|Carpet|Headliner|Wood|Screen|Speaker|Belt|Pedal|Steering|Chassis|Spring|Damper|Pad)',names[f.material_index] if f.material_index<len(names) else '',re.I)]
   if remove:bmesh.ops.delete(bm,geom=remove,context='FACES')
   loose=[v for v in bm.verts if not v.link_faces];bmesh.ops.delete(bm,geom=loose,context='VERTS') if loose else None
  bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000002);bm.normal_update();bm.to_mesh(o.data);bm.free();o.data.update()
 if tris(o)>150 and ratio<.999:
  if o.data.shape_keys:
   mixed=o.shape_key_add(name='Compact baked original shape',from_mix=True);coords=[q.co.copy() for q in mixed.data];o.shape_key_clear();
   for q,co in zip(o.data.vertices,coords):q.co=co
   o.data.update()
  bpy.context.view_layer.objects.active=o;o.select_set(True);mod=o.modifiers.new('Compact silhouette','DECIMATE');mod.decimate_type='COLLAPSE';mod.ratio=ratio;mod.use_collapse_triangulate=True;idx=o.modifiers.find(mod.name);o.modifiers.move(idx,0);bpy.ops.object.modifier_apply(modifier=mod.name);o.select_set(False)
 o.data.validate(verbose=False);o.data.update();return tris(o)
def export(path,objects,skin=False):
 bpy.ops.object.select_all(action='DESELECT')
 for o in objects:o.select_set(True)
 bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_yup=True,export_skins=skin,export_animations=False,export_texcoords=skin,export_normals=True,export_tangents=False,export_materials='EXPORT',export_cameras=False,export_lights=False,export_image_format='AUTO')
for key,src in [('sedan','executive-sedan'),('hatch','hot-hatchback'),('suv','luxury-suv'),('sport','grand-tourer'),('electric','electric-fastback')]:
 reset(root/'trial-assets'/(src+'-lod.glb'));before=sum(tris(o) for o in bpy.data.objects if o.type=='MESH');
 for o in list(bpy.data.objects):
  if o.type=='MESH' and o.name=='Steering_Wheel':bpy.data.objects.remove(o,do_unlink=True)
 for o in list(bpy.data.objects):
  if o.type!='MESH':continue
  # Original body exterior and real wheel anchors; interior is hidden by the medium-distance window material.
  apply_decimate(o,.32 if o.name=='Body' else .42,merge=True,remove_inside=o.name=='Body')
  for uv in list(o.data.uv_layers):o.data.uv_layers.remove(uv)
 for m in bpy.data.materials:
  if m.use_nodes and m.node_tree:
   for n in list(m.node_tree.nodes):
    if n.type=='TEX_IMAGE':m.node_tree.nodes.remove(n)
 objs=[o for o in bpy.data.objects if o.type in ['MESH','EMPTY']];after=sum(tris(o) for o in objs if o.type=='MESH');path=out/(key+'-compact.glb');export(path,objs);report.append({'type':'car','id':key,'before':before,'after':after,'bytes':path.stat().st_size});print('CAR',key,before,after,path.stat().st_size,flush=True)
# Existing CC0 human asset, no external model or image fetched.
source_bytes=b''.join(p.read_bytes() for p in sorted((root/'assets/avatars').glob('lux-male-cc0-9c369b73.part*.bin')));assert hashlib.sha256(source_bytes).hexdigest()=='9c369b73849b109e1a4f2055dfc2f7f1472c6e16dd45436d22f53ab406b27a91'
with tempfile.TemporaryDirectory() as td:
 source_human=Path(td)/'source.glb';source_human.write_bytes(source_bytes);reset(source_human)
rig=next(o for o in bpy.data.objects if o.type=='ARMATURE');rig.data.pose_position='REST';before=0;after=0
for o in list(bpy.data.objects):
 if o.type!='MESH':continue
 if not any(m.type=='ARMATURE' for m in o.modifiers):bpy.data.objects.remove(o,do_unlink=True);continue
 before+=tris(o);name=o.name;ratio=.43 if name=='Human_export' else .34 if 'casualsuit' in name else .29 if 'shoes' in name else .30 if 'short01' in name else 1;
 n=apply_decimate(o,ratio);after+=n;print('HUMAN',name,n,'groups',len(o.vertex_groups),'rig',sum(m.type=='ARMATURE' for m in o.modifiers),flush=True)
for im in bpy.data.images:
 if im.size[0]>512 or im.size[1]>512:
  scale=512/max(im.size);im.scale(max(1,round(im.size[0]*scale)),max(1,round(im.size[1]*scale)));im.pack()
rig.data.pose_position='POSE';path=out/'human-compact.glb';export(path,[o for o in bpy.data.objects if o.type in ['ARMATURE','MESH','EMPTY']],True);report.append({'type':'human','before':before,'after':after,'bytes':path.stat().st_size,'bones':len(rig.data.bones)});print('HUMAN TOTAL',before,after,path.stat().st_size,flush=True)
d=path.read_bytes();parts=[]
for i in range(0,len(d),400000):
 b=d[i:i+400000];name=f'human-compact.part{i//400000+1:02d}.bin';(out/name).write_bytes(b);parts.append({'file':name,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()})
(out/'human-compact.parts.json').write_text(json.dumps({'bytes':len(d),'sha256':hashlib.sha256(d).hexdigest(),'parts':parts},indent=2));path.unlink()
(out/'build-report.json').write_text(json.dumps(report,indent=2));print('DONE',report,flush=True)
