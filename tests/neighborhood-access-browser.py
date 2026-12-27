"""Actual locally hosted index, 11.5.93 vs .94 actual private residential access lanes; isolated auth."""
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
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'game-core-v711.js','world-graphics-v920.js','index.html','streetscape-v11570.js','premium-garden-v11593.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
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
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxPremiumGardens93",timeout=70000)
 if not previous:page.wait_for_function("!!window.LuxNeighborhoodAccess94",timeout=65000)
 result=page.evaluate("""async ({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91,R=LuxRoadNetwork1200,N=window.LuxNeighborhoodAccess94,PG=LuxPremiumGardens93,S=LuxStreetscape11570,roads=R.roadPaths;
 const {inwardEdge}=await import('./neighborhood-access-plan-v11594.js');
 const world={sites:E.report().siteData,obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})),boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ})),roadRecords:W.roads.map(({x,z,w,l,rot,kind})=>({x,z,w,l,rot,kind})),plants:S.plants,verges:S.margins.strips};
 const report=N?.report?.()||null,lanes=N?.lanes||[],checks=[],ground=[];
 if(!previous&&!report)throw Error('Missing local road plan: '+N?.reason);
 if(!previous){
  const south=roads.find(r=>r.name==='suedallee'),north=roads.find(r=>r.name==='nordallee');
  W.scene.updateMatrixWorld(true);
  const staticMeshes=[];W.scene.traverse(n=>{if(!n.isMesh||n.material?.transparent||n.material?.depthWrite===false)return;let p=n;while(p){if(!p.visible)return;if(W.cars.includes(p)||W.npcs.includes(p)||p===W.player||p===LuxPlayerCar840.car)return;p=p.parent}staticMeshes.push(n)});
  const ray=new T.Raycaster();ray.near=0;ray.far=4;
  function surface(x,z){ray.set(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));const t=ray.intersectObjects(staticMeshes,false)[0];return t?{name:t.object.name,y:+t.point.y.toFixed(4)}:null}
  for(const a of lanes){
   let count=0,blocked=0;for(let i=0;i<=Math.ceil(a.outer*2/.85);i++){
    const x=a.x-a.outer+a.outer*2*i/Math.ceil(a.outer*2/.85),z1=inwardEdge(south,x,1),z2=inwardEdge(north,x,-1);
    for(let z=z1;z<=z2;z+=.85){count++;if(C.blockedStatic(x,z,.34))blocked++}
   }
   for(let z=a.pts[0][1]+6;z<a.pts[1][1]-6;z+=13)for(const d of [0,-a.width/2-1.0,a.width/2+1.0]){
    const p=surface(a.x+d,z);ground.push({lane:a.name,section:d===0?'road':'walk',x:a.x+d,z,top:p});
   }
   for(const e of a.ends){const r=roads.find(q=>q.name===e.road);for(const d of [.35,1.3,2.4,3.0]){const x=a.x,z=inwardEdge(r,x,e.direction,d);ground.push({lane:a.name,section:'crossing',x,z,top:surface(x,z)})}}
   checks.push({name:a.name,count,blocked,localWalks:PG.plan.walks.filter(p=>p.road===a.name).length,localDrives:PG.plan.drives.filter(p=>p.road===a.name).length});
  }
 }
 if(!poses){
  const west=lanes.find(r=>r.x<0),east=lanes.find(r=>r.x>0);
  poses={west:{eye:[west.x+8,7.2,-28],look:[west.x,2.0,45],player:[west.x+8,-28]},east:{eye:[east.x-8,6.8,-25],look:[east.x,2.0,52],player:[east.x-8,-25]},join:{eye:[west.x+10,5.5,west.pts[0][1]-8],look:[west.x,1.1,west.pts[0][1]+12],player:[west.x+10,west.pts[0][1]-8]},overview:{eye:[west.x+18,18,40],look:[west.x,0,-10],player:[west.x+18,40]},center:{eye:[0,6,40],look:[0,2,0],player:[0,40]}};
 }
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 let stamp=1000000;const shots={},stats={};
 for(const [k,p] of Object.entries(poses)){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);W.renderer.render(W.scene,W.camera);
  stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[k]=W.renderer.domElement.toDataURL();
 }
 return{shots,poses,stats,world,report,lanes,checks,ground,gardens:PG.report(),curbs:S.margins.curbs};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'plan',result['report'],'garden',result['gardens'],'checks',result['checks'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  for q in (after,before):q['world']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['world']==before['world'],(kind,'existing authoritative world changed')
  assert after['report']['lanes']==2 and after['report']['metres']>490 and after['report']['kerbCuts']['changed']>=4,after['report']
  assert all(q['blocked']==0 and q['localWalks']>=3 for q in after['checks']),after['checks']
  assert after['gardens']['connectedWalks']>before['gardens']['connectedWalks'],(before['gardens'],after['gardens'])
  bad=[q for q in after['ground'] if not q['top'] or not q['top']['name'].startswith('Neighborhood') or q['top']['y']<.085];assert not bad,bad[:12]
  # Every removed original curb span must face one of the four new joins.
  import math
  key=lambda p:json.dumps(p,sort_keys=True)
  aset={key(p) for p in after['curbs']};removed=[p for p in before['curbs'] if key(p) not in aset]
  assert len(removed)==after['report']['kerbCuts']['changed'];assert all(any(p['road']==e['road'] and min(p[k][0] for k in 'abcd')<=l['x']+l['width']/2+.06 and max(p[k][0] for k in 'abcd')>=l['x']-l['width']/2-.06 and min(p[k][1] for k in 'abcd')<=e['z']+1.5 and max(p[k][1] for k in 'abcd')>=e['z']-1.5 for l in after['lanes'] for e in l['ends']) for p in removed)
  for l in after['lanes']:
   low=l['x']-l['width']/2-.06;high=l['x']+l['width']/2+.06
   for e in l['ends']:
    for p in after['curbs']:
     if p['road']!=e['road']:continue
     ys=[p[k][1] for k in 'abcd'];xs=[p[k][0] for k in 'abcd']
     if min(ys)>e['z']+1.5 or max(ys)<e['z']-1.5:continue
     assert not (max(xs)>low+1e-6 and min(xs)<high-1e-6),(kind,l['name'],p)
  for k,q in after['stats'].items():
   old=before['stats'][k];assert q['calls']<=old['calls']*1.04+8 and q['tris']<=old['tris']*1.04+5000,(k,q,old)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'neighborhood-access-qa.json').write_text(json.dumps(report,indent=2))
