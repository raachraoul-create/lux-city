import json,struct,io,copy,numpy as np
from PIL import Image,ImageOps,ImageFilter,ImageDraw
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
b=open('avatar_raw.glb','rb').read(); n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);bb=b[28+n:]
def arr(i):
 a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];return np.frombuffer(bb,dtype={5126:'<f4',5125:'<u4',5123:'<u2'}[a['componentType']],count=a['count']*{'SCALAR':1,'VEC3':3}[a['type']],offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],-1)
# keep closed-mouth geometry low-cost; skin mesh masks already baked for clothing, hair, eyes
root=g['nodes'][-1];root['children']=[i for i in root['children'] if i not in (59,60)]
# Split shirt and pants at actual independent connected components, not height alone.
p=g['meshes'][3]['primitives'][0];xyz=arr(p['attributes']['POSITION']);tri=arr(p['indices']).reshape(-1,3);v,inv=np.unique(np.round(xyz,5),axis=0,return_inverse=True);w=inv[tri];aa=w.ravel();dd=w[:,[1,2,0]].ravel();cc,l=connected_components(coo_matrix((np.ones(len(aa)),(aa,dd)),shape=(len(v),len(v))),directed=False);lbl=l[inv]; assert cc==2
shirt=int(max(range(cc),key=lambda i:xyz[lbl==i,1].mean()));assert np.all(lbl[tri]==lbl[tri[:,0]][:,None])
raw_views={i:bb[x.get('byteOffset',0):x.get('byteOffset',0)+x['byteLength']]for i,x in enumerate(g['bufferViews'])}
mat=copy.deepcopy(g['materials'][3]);mat['name']='AvatarPants';g['materials'].append(mat);g['materials'][3]['name']='AvatarShirt';pr=[]
for i in [shirt,1-shirt]:
 new=copy.deepcopy(p);t=tri[lbl[tri[:,0]]==i].astype('<u2').ravel();idx=len(g['bufferViews']);g['bufferViews'].append({'buffer':0,'byteLength':t.nbytes,'target':34963});raw_views[idx]=t.tobytes();new['indices']=len(g['accessors']);g['accessors'].append({'bufferView':idx,'componentType':5123,'count':int(t.size),'type':'SCALAR','min':[int(t.min())],'max':[int(t.max())]});new['material']=3 if i==shirt else len(g['materials'])-1;pr.append(new)
g['meshes'][3]['primitives']=pr
# tint-friendly neutral material textures with original weave, seam detail and normals intact
for i,x in enumerate(g['images']):
 im=Image.open(io.BytesIO(raw_views[x['bufferView']])).convert('RGBA');size=1024 if i in (3,4,10) else 512 if i in (5,6,7,2) else 256;im.thumbnail((size,size),Image.Resampling.LANCZOS)
 if i==4:
  # Remove MakeHuman printed marks while retaining underlying cloth shading
  # and source provenance. Neutral local patch with a soft edge.
  for ref in [(154,89,224,124),(344,96,479,155),(562,116,580,139)]:
   x0,y0,x1,y1=[round(n*im.width/768) for n in ref]; w=x1-x0; hh=y1-y0
   patch=im.crop((x0,y1+4,x1,y1+4+hh)).filter(ImageFilter.GaussianBlur(2))
   mask=Image.new('L',(w,hh),0);ImageDraw.Draw(mask).rectangle((3,3,w-4,hh-4),fill=255);mask=mask.filter(ImageFilter.GaussianBlur(2));im.paste(patch,(x0,y0),mask)
 if i in (4,6,7):
  a=np.asarray(im).copy();lum=np.dot(a[:,:,:3],[.2126,.7152,.0722]);
  if i==4: lum=np.clip((lum/255)**.45*255,0,255)
  elif i==6: lum=np.clip((lum/255)**.32*255,0,255)
  elif i==7: lum=np.clip((lum/255)**.40*300,0,255)
  a[:,:,:3]=lum[:,:,None];im=Image.fromarray(a)
 out=io.BytesIO();alpha=i in (0,1,7)
 if alpha: im.save(out,format='PNG',optimize=True);x['mimeType']='image/png'
 else: im.convert('RGB').save(out,format='JPEG',quality=90 if i in (3,5) else 86,optimize=True,subsampling=0);x['mimeType']='image/jpeg'
 raw_views[x['bufferView']]=out.getvalue()
for i,m in enumerate(g['materials']):
 if i in (0,1,5):m['alphaMode']='MASK';m['alphaCutoff']=.34 if i==5 else .28;m['doubleSided']=True
 else:m.pop('alphaMode',None);m.pop('alphaCutoff',None);m['doubleSided']=False
 if i==8:m['name']='AvatarSkin';m['pbrMetallicRoughness']['roughnessFactor']=.58
 if i==4:m['name']='AvatarShoes'
 if i==5:m['name']='AvatarHair'
 if i==0:m['name']='AvatarBrows'
# remove unused texture/mesh accessor payloads by compacting unused bufferViews only; preserve original index references
used_meshes={x['mesh'] for i,x in enumerate(g['nodes']) if 'mesh'in x and i not in (59,60)}
for q in (59,60):g['nodes'][q].pop('mesh',None);g['nodes'][q].pop('skin',None)
for i in (6,7):g['meshes'][i]['primitives']=[{'attributes':g['meshes'][0]['primitives'][0]['attributes'],'indices':g['meshes'][0]['primitives'][0]['indices'],'material':0}]
# Inactive mouth images compact to tiny placeholder, inactive mouth buffers retained by index but not referenced.
for i in (8,9):
 x=g['images'][i];o=io.BytesIO();Image.new('RGB',(1,1),(255,255,255)).save(o,'JPEG');raw_views[x['bufferView']]=o.getvalue()
# Retain valid glTF accessors even when unused to avoid fragile indices; raw geometry is modest.
out=bytearray()
for i,v in enumerate(g['bufferViews']):
 while len(out)%4:out.append(0)
 v['byteOffset']=len(out);v['byteLength']=len(raw_views[i]);out.extend(raw_views[i])
while len(out)%4:out.append(0)
g['buffers'][0]['byteLength']=len(out);g['asset']['generator']='MakeHuman MPFB CC0 export / Lux City optimized game character'
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
with open('assets/avatars/lux-male-cc0.glb','wb') as f:f.write(struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(out)));f.write(struct.pack('<II',len(j),0x4e4f534a));f.write(j);f.write(struct.pack('<II',len(out),0x004e4942));f.write(out)
print('triangles',sum(g['accessors'][p['indices']]['count']//3 for i in used_meshes for p in g['meshes'][i]['primitives']),'bytes',12+8+len(j)+8+len(out))
