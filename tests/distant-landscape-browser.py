"""Actual locally hosted index, 11.5.80 vs .81 equal street camera; isolated auth."""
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
   if previous and name=='world-graphics-v920.js':return route.fulfill(content_type='text/javascript',body=(BASE/name).read_bytes())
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
 result=page.evaluate("""async(poses)=>{
  const W=LuxWorld,D=LuxDistrict11539,R=LuxRoadNetwork1200,T=W.THREE,G=LuxGraphics950,C=LuxCollision500;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
  const hills=G.root.children.filter(g=>g.name==='LuxDistantRidge81'||g.children?.length===2&&g.children.every(o=>o.geometry?.type==='SphereGeometry')&&Math.max(Math.abs(g.position.x),Math.abs(g.position.z))>400);
  const boxes=hills.map(g=>new T.Box3().setFromObject(g));const outside=boxes.filter(b=>b.min.x>=720||b.max.x<=-720||b.min.z>=720||b.max.z<=-720).length;
  const playableOverlap=boxes.filter(b=>b.min.x<500&&b.max.x>-500&&b.min.z<500&&b.max.z>-500).length;const lotOverlap=D.lots.filter(b=>boxes.some(q=>q.min.x<b.x+b.w/2&&q.max.x>b.x-b.w/2&&q.min.z<b.z+b.d/2&&q.max.z>b.z-b.d/2&&q.max.y>0)).length;
  const backdrop=G.root.getObjectByName('LuxBackdropGround81');const ground=W.ground.geometry.parameters;
  const cityCollision=D.lots.map(b=>W.hit(b.x,b.z));const obstacleCenters=W.obstacles.map(b=>[b.x,b.z,b.r]);const obstacleOverlap=obstacleCenters.filter(([x,z,r])=>Number.isFinite(r)&&boxes.some(q=>q.min.x<x+r&&q.max.x>x-r&&q.min.z<z+r&&q.max.z>z-r)).length;const knownFootprints=[...W.houseSites.map(h=>({x:h.x,z:h.z,r:Math.hypot(h.w,h.d)/2})),...D.lots.map(h=>({x:h.x,z:h.z,r:Math.hypot(h.w,h.d)/2})),...(LuxCityServices.buildings||[]).map(h=>({x:h.x,z:h.z,r:Math.hypot(h.w||12,h.l||10)/2}))];const footprintExtent=Math.max(...knownFootprints.map(b=>Math.max(Math.abs(b.x),Math.abs(b.z))+b.r));
  if(!poses){const touch=innerWidth<900;poses=touch?{buried:{eye:[-368.87579345703125,2.4,-148.3785858154297],look:[-373.87579345703125,4.917357444763184,-155.3785858154297]},city:{eye:[-21,2.2,-264],look:[-25,2.5,-270]},horizon:{eye:[-480,3.8,-150],look:[-600,12,-150]}}:{buried:{eye:[371.0154113769531,2.4,68.1490478515625],look:[376.0154113769531,4.917342185974121,75.1490478515625]},city:{eye:[-21,2.2,-264],look:[-25,2.5,-270]},horizon:{eye:[480,3.8,150],look:[600,12,150]}}}
  const shots={},stats={};for(const [key,p] of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();const full={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};const visible=W.scene.children.filter(n=>n!==G.root&&!n.isLight&&n.visible);visible.forEach(n=>n.visible=false);const other=G.root.children.filter(n=>!hills.includes(n)&&n!==backdrop&&!n.isLight&&n.visible);other.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,full};other.forEach(n=>n.visible=true);visible.forEach(n=>n.visible=true)}
  return {shots,stats,poses,hills:hills.length,outside,playableOverlap,lotOverlap,obstacleOverlap,footprintExtent,boxes:boxes.map(b=>({min:b.min.toArray(),max:b.max.toArray()})),ridgeReport:G.ridgeReport||null,backdrop:backdrop?{tri:backdrop.geometry.index.count/3,sameMaterial:backdrop.material===W.ground.material,positionY:backdrop.position.y,box:backdrop.geometry.boundingBox.min.toArray().concat(backdrop.geometry.boundingBox.max.toArray())}:null,ground,cameraFar:W.camera.far,lotCount:D.lots.length,gardens:W.districtDecorBoxes.length,shopfronts:D.shopfronts,stable:D.stableStatic,roads:R.roadPaths.length,cityCollision,obstacleCenters,avatarReady:!!window.LuxRealAvatar11575}
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],(result['hills'],result['outside'],result['playableOverlap'],result['lotOverlap']),flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';before=run(browser,mobile,True);after=run(browser,mobile,False,before['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));
  for key in ['hills','lotCount','gardens','shopfronts','stable','roads','cityCollision','ground','footprintExtent']:assert before[key]==after[key],key
  assert before['playableOverlap']>5,(before['playableOverlap'],before['lotOverlap']);assert after['footprintExtent']<720;assert after['obstacleOverlap']==0
  assert after['hills']==13 and after['outside']==13 and after['playableOverlap']==0 and after['lotOverlap']==0
  assert after['backdrop']=={'tri':8,'sameMaterial':True,'positionY':-.008,'box':[-1200,0,-1200,1200,0,1200]}
  assert after['cameraFar']>=1800 and all(after['cityCollision'])
  for key in ['buried','city','horizon']:
   assert after['stats'][key]['calls']<=before['stats'][key]['calls']+8,(key,before['stats'],after['stats'])
   assert after['stats'][key]['tris']<=before['stats'][key]['tris']+2*13*576+8
   a=Image.open(OUT/f'{kind}-before-{key}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{key}.png').convert('RGB');pixel_diff=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());assert pixel_diff>500,(kind,key,pixel_diff);after['stats'][key]['differentPixels']=pixel_diff
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
