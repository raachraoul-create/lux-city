"""Actual locally hosted index, 11.5.82 vs .83 equal street camera; isolated auth."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ['LUX_ARCH_BASE'])
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None,treeTargets=None):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1]
   names={'property-realism-v720.js','residential-yards-v1040.js','static-detail-batch-v1156.js','performance-v740.js','performance-governor-v1080.js','street-furniture-v11569.js','legacy-clearance-v11583.js','legacy-cleanup-v11583.js','ring-approach-v11584.js','ring-court-v11585.js','placement-guard-v1190.js','urban-details-v810.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   return route.fulfill(content_type='text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 if not previous:page.wait_for_function("!!LuxPropertyRealism720.batching&&!!LuxResidentialYards1040.batching&&LuxUrban810.legacyShelters?.length===2",timeout=30000)
 result=page.evaluate("""({poses,treeTargets})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,D=LuxDistrict11539,P=LuxPropertyRealism720,Y=LuxResidentialYards1040,old=LuxWorldRealism730,modern=LuxStreets11569,U=LuxUrban810,rr=LuxRoadNetwork1200.roadPaths.find(q=>q.name==='hauptstrasse');
 const groups=P.groups,yards=Y.root.children;
 const allStatic={property:groups,yard:yards};
 function geometryReport(arr){
  const hist={},mat=new Set();let meshes=0,tris=0,tagged=0;
  const details=[];for(const g of arr){
   const b=new T.Box3().setFromObject(g,true);details.push({position:g.position.toArray(),bounds:[...b.min.toArray(),...b.max.toArray()].map(v=>Math.round(v*1000)/1000)});
   g.traverse(o=>{if(!o.isMesh)return;meshes++;mat.add(o.material);const t=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;tris+=t;if(Object.keys(o.userData||{}).length)tagged++;const m=o.material,k=[m.type,m.color?.getHexString(),m.roughness,m.metalness,m.emissive?.getHexString(),m.transparent,m.opacity,!!o.castShadow,!!o.receiveShadow].join(':');hist[k]=(hist[k]||0)+t;});
  }
  return{groups:arr.length,meshes,tris,materials:mat.size,tagged,hist,details};
 }
 const geom={property:geometryReport(groups),yard:geometryReport(yards)};
 const saved={lotCount:D.lots.length,obstacles:W.obstacles.length,staticBoxes:C.boxes().length,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ})),modernShelters:modern.plan.shelters.map(s=>({id:s.id,x:s.x,z:s.z,name:s.name}))};
 const oldUrban=U.legacyShelters||U.root.children.filter(g=>g.isGroup&&Math.abs(Math.abs(g.position.x)-13.5)<.2&&Math.abs(Math.abs(g.position.z)-106)<.2);
 const legacyTree=old.details.filter(g=>g.userData?.luxLegacyTree80&&(treeTargets?.length?treeTargets.some(t=>Math.hypot(t.x-g.position.x,t.z-g.position.z)<.01):g.userData?.luxStaticSuppressed));
 const targets=[...old.streetLamps.slice(0,2),...old.shelters,...oldUrban,...legacyTree.slice(0,4)];
 let stamp=1000000,tests=[];
 for(const g of targets){const prior=g.visible;W.player.position.set(g.position.x,0,g.position.z);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);tests.push({name:g.name||g.userData?.luxUrbanShelterName||'legacy',kind:old.shelters.includes(g)?'old-stop':old.streetLamps.includes(g)?'old-lamp':oldUrban.includes(g)?'urban-stop':'legacy-tree',x:g.position.x,z:g.position.z,prior,after:g.visible,suppressed:!!g.userData?.luxStaticSuppressed,reason:g.userData?.luxSuppressionReason||null});}
 // The ordinary near/far visibility rule is preserved for unflagged groups.
 const regular=groups[0];W.player.position.set(regular.position.x,0,regular.position.z);window.__testLod74087(stamp+=1000);let near=regular.visible;W.player.position.set(5000,0,5000);window.__testLod74087(stamp+=1000);let far=regular.visible;W.player.position.set(regular.position.x,0,regular.position.z);window.__testLod74087(stamp+=1000);let back=regular.visible;
 // Actual matching stop must still exist. Fix duplicate visuals only.
 const stopNear=oldUrban.map(g=>({name:g.userData?.luxUrbanShelterName||'legacy',x:g.position.x,z:g.position.z,visible:g.visible,marked:!!g.userData?.luxStaticSuppressed,match:modern.plan.shelters.some(p=>Math.hypot(p.x-g.position.x,p.z-g.position.z)<38)}));
 const res=W.houseSites.find(h=>{if(Math.abs(h.x)>190||Math.abs(h.z)>190)return false;const c=Math.cos(h.rot||0),s=Math.sin(h.rot||0),v=h.d/2+12,u=5.5;return !C.blockedHouse(h.x+u*c+v*s,h.z-u*s+v*c,.2)})||W.houseSites[0];
 const rc=Math.cos(res.rot||0),rs=Math.sin(res.rot||0),v=res.d/2+12,u=5.5;
 const houseEye=[res.x+u*rc+v*rs,3.8,res.z-u*rs+v*rc],houseLook=[res.x,2.1,res.z],housePlayer=[res.x+rs*(res.d/2+4),res.z+rc*(res.d/2+4)];
 if(!poses){const mid=rr.pts.reduce((a,b)=>Math.abs(a[1]-45)<Math.abs(b[1]-45)?a:b),mid2=rr.pts.reduce((a,b)=>Math.abs(a[1]+106)<Math.abs(b[1]+106)?a:b);
  poses={central:{eye:[mid[0]+6.5,3.55,mid[1]+6.5],look:[mid[0]-8,3.0,mid[1]-14],player:[mid[0]+1.5,mid[1]]},crossing:{eye:[mid2[0]+5.3,6.6,mid2[1]+15],look:[mid2[0]-5,2.4,mid2[1]-12],player:[mid2[0]+1.6,mid2[1]]},house:{eye:houseEye,look:houseLook,player:housePlayer}};
 }
 const PC=LuxPlayerCar840.car;for(const o of [...W.cars,...W.npcs,W.player,PC])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 function setPose(p){
  W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);
  // Fixed comparison quality and actual LOD callbacks, not a forced root
  // visibility override. Its output stays intact for the full-city shot.
  window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);
  LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();
 }
 function renderStats(){W.renderer.render(W.scene,W.camera);return{calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles}}
 const shots={},stats={};
 for(const[key,p]of Object.entries(poses)){
  if(C.blockedHouse(p.eye[0],p.eye[2],.1))throw Error('Camera inside house '+key);setPose(p);
  let full=renderStats();shots[key]=W.renderer.domElement.toDataURL();const visibility=groups.map(g=>g.visible),yvis=Y.root.visible;
  groups.forEach(g=>g.visible=false);Y.root.visible=false;const without=renderStats();groups.forEach((g,i)=>g.visible=visibility[i]);Y.root.visible=yvis;
  // Same actual camera and all previously authored property/yard groups
  // visible (stress view only), then isolate their exact renderer cost.
  const ychildren=yards.map(g=>g.visible);for(const g of groups)g.visible=true;for(const g of yards)g.visible=true;const stress=renderStats();groups.forEach(g=>g.visible=false);Y.root.visible=false;const stressWithout=renderStats();groups.forEach((g,i)=>g.visible=visibility[i]);yards.forEach((g,i)=>g.visible=ychildren[i]);Y.root.visible=yvis;
  stats[key]={...full,targetCalls:full.calls-without.calls,targetTris:full.tris-without.tris,stressCalls:stress.calls,stressTris:stress.tris,stressTargetCalls:stress.calls-stressWithout.calls,stressTargetTris:stress.tris-stressWithout.tris};
 }
 // Identical day/night property meshes, independently of intentional hiding
 // of legacy road furniture. Real authored groups only; no generated visuals.
 const prop=groups.find(g=>Math.hypot(g.position.x-res.x,g.position.z-res.z)<.01),yard=yards.find(g=>Math.hypot(g.position.x-res.x,g.position.z-res.z)<.01);if(!prop||!yard)throw Error('No property group for house');
 const savedVis=W.scene.children.map(n=>[n,n.visible]);const yardVis=yards.map(n=>[n,n.visible]);
 function isolated(){
  for(const n of W.scene.children)if(n!==prop&&n!==Y.root&&!n.isLight)n.visible=false;prop.visible=true;Y.root.visible=true;for(const n of yards)n.visible=n===yard;
  W.camera.position.set(...poses.house.eye);W.camera.lookAt(...poses.house.look);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL();
 }
 shots.detailsDay=isolated();
 for(const [n,v]of savedVis)n.visible=v;for(const[n,v]of yardVis)n.visible=v;
 LuxLife.state.hour=22;LuxLife.state.minute=0;LuxDayNight720.calc();let t=5000;
 for(let i=0;i<60;i++){t+=16;window.__testStep87(.016,t,false);}
 const lit=P.litWindows.map(m=>m.emissiveIntensity),warm=Y.warmMaterial?.emissiveIntensity;
 shots.detailsNight=isolated();for(const[n,v]of savedVis)n.visible=v;for(const[n,v]of yardVis)n.visible=v;
 return {shots,stats,poses,saved,geom,batching:{property:P.batching||null,yard:Y.batching||null},lod:{tests,near,far,back,stopNear},night:{lit,warm}};
 }""",{"poses":poses,"treeTargets":treeTargets})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,'geometry',[(k,v['meshes'],v['tris'],v['materials'])for k,v in result['geom'].items()],'LOD',result['lod']['stopNear'],'stats',result['stats'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);treeTargets=[t for t in after['lod']['tests'] if t['kind']=='legacy-tree'];before=run(browser,mobile,True,after['poses'],treeTargets)
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['saved']==before['saved']
  for k in ['property','yard']:
   a=after['geom'][k];b=before['geom'][k];assert a['groups']==b['groups'] and a['tris']==b['tris'] and a['hist']==b['hist'] and a['tagged']==b['tagged'],(kind,k,a['tris'],b['tris'])
   assert all(x['position']==y['position'] and max(abs(i-j)for i,j in zip(x['bounds'],y['bounds']))<.005 for x,y in zip(a['details'],b['details']))
   assert a['meshes']<b['meshes']*.65 and a['materials']<b['materials']*.20,(kind,k,a['meshes'],b['meshes'],a['materials'],b['materials'])
  assert after['lod']['near'] and not after['lod']['far'] and after['lod']['back'] and all(not t['after'] and t['suppressed'] for t in after['lod']['tests'])
  assert any(t['after'] for t in before['lod']['tests'] if t['kind'] in ['old-stop','old-lamp']);assert treeTargets and len([t for t in before['lod']['tests']if t['kind']=='legacy-tree'and t['after']])==len(treeTargets)
  assert all(t['marked'] and not t['visible'] and t['match'] for t in after['lod']['stopNear'])
  assert len(after['night']['lit'])==1 and max(abs(x-after['night']['lit'][0])for x in before['night']['lit'])<.01 and after['night']['warm']>.5
  for k in after['stats']:
   a=after['stats'][k];b=before['stats'][k];assert a['stressTargetCalls']<b['stressTargetCalls']*.70,(kind,k,a,b)
   assert a['calls']<=b['calls']+12,(kind,k,a,b)
  for k in ['detailsDay','detailsNight']:
   a=Image.open(OUT/f'{kind}-before-{k}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{k}.png').convert('RGB');pixels=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());after.setdefault('isolatedPixels',{})[k]=pixels;assert pixels<a.width*a.height*.015,(kind,k,pixels)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
