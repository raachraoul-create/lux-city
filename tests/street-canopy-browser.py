"""Actual locally hosted index, 11.5.76 vs .77 equal street camera; isolated auth."""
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
def run(browser,mobile,previous,poses=None):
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
   if previous and name=='streetscape-v11570.js':return route.fulfill(content_type='text/javascript',body=(BASE/name).read_bytes())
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
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&!!window.LuxStreetscape11570",timeout=70000)
 result=page.evaluate("""async(poses)=>{
  const W=LuxWorld,G=LuxStreetscape11570,D=LuxDistrict11539,R=LuxRoadNetwork1200,T=W.THREE,C=LuxCollision500;
  const {safeFootprint}=await import('/street-furniture-plan-v11569.js');
  const {roadProjection}=await import('/road-geometry-v1153.js');
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
  if(!poses){
    let target=null;
    for(const p of G.plants.filter(p=>p.kind==='tree'&&Math.abs(p.x)<125&&Math.abs(p.z)<125)){
      const eye=[p.x-p.nx*6.8+p.tx*3.4,2.1,p.z-p.nz*6.8+p.tz*3.4];
      if(!W.hit(eye[0],eye[2])){target=p;break}
    }
    const p=target||G.plants.find(p=>p.kind==='tree');if(!p)throw Error('Missing street tree');
    poses={close:{eye:[p.x-p.nx*6.8+p.tx*3.4,2.1,p.z-p.nz*6.8+p.tz*3.4],look:[p.x,2.6,p.z],tree:p},wide:{eye:[p.x-p.nx*14-p.tx*12,4.0,p.z-p.nz*14-p.tz*12],look:[p.x,2.0,p.z],tree:p}};
  }
  const shots={},stats={};
  for(const [key,p] of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);G.updateVisibility();W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();
   const full={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
   const hidden=W.scene.children.filter(n=>n!==G.root&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,full};
   // Isolated streetscape only; software renderer microbenchmark, not physical-device FPS.
   const gl=W.renderer.getContext();gl.finish();const times=[];
   for(let j=0;j<5;j++){const begin=performance.now();W.renderer.render(W.scene,W.camera);gl.finish();times.push(performance.now()-begin)}
   times.sort((a,b)=>a-b);stats[key].isolatedMedianMs=times[2];hidden.forEach(n=>n.visible=true)}
  const solid=G.boxes.every(b=>C.blockedStatic(b.x,b.z,.03));
  const safe=G.plants.every(p=>safeFootprint(R,R.roadPaths.find(r=>r.name===p.road),p.footprint));
  const edgeSafe=G.margins.curbs.every(p=>{const r=R.roadPaths.find(r=>r.name===p.road);return p.footprint.every(([x,z])=>Math.sqrt(roadProjection(r.closed?[...r.pts,r.pts[0]]:r.pts,x,z).d2)>=r.width/2+.02)});
  const crownMeshes=G.root.children.filter(n=>n.name.endsWith(':crown'));
  const crownTris=crownMeshes.reduce((n,x)=>n+(x.geometry.index?.count||x.geometry.attributes.position.count)/3*x.count,0);
  return {shots,stats,poses,plants:G.plants,boxes:G.boxes,curbs:G.margins.curbs.length,strips:G.margins.strips.length,lots:D.lots.length,gardens:W.districtDecorBoxes.length,shopfronts:D.shopfronts,stable:D.stableStatic,solid,safe,edgeSafe,batches:G.batches,canopy:G.canopy||null,crownTris,avatarReady:!!window.LuxRealAvatar11575}
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],result['canopy'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';before=run(browser,mobile,True);after=run(browser,mobile,False,before['poses'])
  for key in ['plants','boxes','curbs','strips','lots','gardens','shopfronts','stable','solid','safe','edgeSafe','batches']:assert before[key]==after[key],key
  assert after['solid'] and after['safe'] and after['edgeSafe'] and after['canopy']['trianglesPerLobe']==(12 if mobile else 16)
  assert after['crownTris']<before['crownTris'],(before['crownTris'],after['crownTris'])
  for key in ['close','wide']:
   assert after['stats'][key]['calls']<=before['stats'][key]['calls']
   assert after['stats'][key]['tris']<before['stats'][key]['tris']
   a=Image.open(OUT/f'{kind}-before-{key}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{key}.png').convert('RGB')
   pixel_diff=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());assert pixel_diff>500,(kind,key,pixel_diff)
   after['stats'][key]['differentPixels']=pixel_diff
  report[kind]={'before':before,'after':after};(OUT/'qa-partial.json').write_text(json.dumps(report,indent=2))
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
