"""Pixel equality of actual A/B game rig renders, not generated visual evidence."""
import json,sys
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
p=Path(sys.argv[1]);x=json.load(open(p/'pedestrian-batch-qa.json'));report={}
for mode,v in x.items():
 before=v['before'];after=v['after'];rows=[]
 for name,q in after['scenes'].items():
  if name=='actual':continue
  b=before['scenes'][name];im=Image.open(p/f'{mode}-after-{name}.png').convert('RGB');base=Image.open(p/f'{mode}-before-{name}.png').convert('RGB');assert im.size==base.size
  stat=ImageStat.Stat(ImageChops.difference(im,base));d=sum(stat.mean)/3;mx=max(z[1] for z in stat.extrema);assert d<.001,(mode,name,d);assert b['tris']==q['tris'] and b['calls']>q['calls'];rows.append({'pose':name,'meanRGB':d,'maxChannel':mx,'exact':d==0,'drawsBefore':b['calls'],'drawsAfter':q['calls'],'triangles':q['tris']})
 assert len(rows)==16;report[mode]={'poses':rows,'maxMeanRGB':max(r['meanRGB'] for r in rows),'pixelExact':sum(r['exact'] for r in rows),'drawsBefore':sum(r['drawsBefore'] for r in rows),'drawsAfter':sum(r['drawsAfter'] for r in rows)}
 print(mode,report[mode]['pixelExact'],'pixel-identical of 16, maximum mean RGB',report[mode]['maxMeanRGB'],'draw calls',report[mode]['drawsBefore'],report[mode]['drawsAfter'])
(p/'pedestrian-batch-pixels.json').write_text(json.dumps(report,indent=2))
