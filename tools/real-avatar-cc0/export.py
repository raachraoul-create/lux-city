import sys,bpy,os,math
from mathutils import Vector
sys.path.insert(0,os.path.abspath('mpfb-source/src'))
import addon_utils
bpy.utils.extension_path_user=lambda *a,**k:os.path.abspath('mpfb_local')
addon_utils.enable('mpfb',default_set=True)
from mpfb.services.humanservice import HumanService
from mpfb.services.targetservice import TargetService
from mpfb.entities.objectproperties import HumanObjectProperties
from mpfb.services.assetservice import AssetService
from mpfb.services.exportservice import ExportService
from mpfb.services.objectservice import ObjectService
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
h=HumanService.create_human()
for key,value in [('gender',1.0),('age',.50),('muscle',.57),('weight',.48),('height',.52)]: HumanObjectProperties.set_value(key,value,entity_reference=h)
TargetService.reapply_macro_details(h)
skin=AssetService.find_asset_absolute_path('young_caucasian_male.mhmat',asset_subdir='skins')
HumanService.set_character_skin(skin,h,skin_type='GAMEENGINE')
rig=HumanService.add_builtin_rig(h,'game_engine')
assets=[('eyes','low-poly.mhclo','Eyes'),('eyebrows','eyebrow001.mhclo','Eyebrows'),('eyelashes','eyelashes01.mhclo','Eyelashes'),('tongue','tongue01.mhclo','Tongue'),('teeth','teeth_base.mhclo','Teeth'),('hair','short01.mhclo','Hair'),('clothes','male_casualsuit06.mhclo','Clothes'),('clothes','shoes04.mhclo','Clothes')]
for subdir,fname,atype in assets:
 path=AssetService.find_asset_absolute_path(fname,asset_subdir=subdir)
 print('ASSET',path)
 if path is None: raise RuntimeError(fname)
 HumanService.add_mhclo_asset(path,h,asset_type=atype,material_type='GAMEENGINE')
root=ExportService.create_character_copy(h,name_suffix='_export');base=ObjectService.find_object_of_type_amongst_nearest_relatives(root,'Basemesh')
ExportService.bake_modifiers_remove_helpers(base,bake_masks=True,bake_subdiv=False,remove_helpers=True,also_proxy=True)
for obj in [root]+ObjectService.get_list_of_children(root):
 print('OBJ',obj.name,obj.type, len(obj.data.vertices) if obj.type=='MESH' else '',[(m.name if m else None) for m in obj.data.materials] if obj.type=='MESH' else '')
 if obj.type=='MESH':
  for p in obj.data.polygons: p.use_smooth=True
  for m in obj.data.materials:
   if m and m.node_tree:
    print('MAT',m.name,[(n.name,n.image.name if n.type=='TEX_IMAGE' and n.image else None) for n in m.node_tree.nodes])
bpy.ops.object.select_all(action='DESELECT');root.select_set(True)
for child in ObjectService.get_list_of_children(root):child.select_set(True)
bpy.context.view_layer.objects.active=root
print('EXPORT ROOT',root.name)
bpy.ops.export_scene.gltf(filepath=os.path.abspath('avatar_raw.glb'),export_format='GLB',use_selection=True,export_animations=False,export_all_influences=False,export_apply=True,export_image_format='AUTO',export_jpeg_quality=85)
bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath('avatar_raw.blend'))
