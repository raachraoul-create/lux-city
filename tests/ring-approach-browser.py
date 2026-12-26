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
   if previous and name in ('premium-render-v940.js','collision-v500.js','game-core-v711.js','home-start-v806.js','legacy-clearance-v11583.js','legacy-cleanup-v11583.js'):
    body=(BASE/name).read_text()
   elif name=='game-core-v711.js':body=(ROOT/name).read_text()
   elif previous and name=='ring-approach-v11584.js':body='export {};'
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep84=stepWorld;window.LuxControlContract620=',1)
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

 page.wait_for_function('!!window.LuxLegacyCleanup83',timeout=70000)
 if not previous:page.wait_for_function('!!window.LuxRingApproach84',timeout=70000)
 result=page.evaluate("""(poses)=>{
 const W=LuxWorld,C=LuxCollision500,P=LuxPremium940,Q=window.LuxRingApproach84,D=LuxDistrict11539;
 const all=P.ringBlocks.map(b=>{
 const c=Math.cos(b.rot),s=Math.sin(b.rot),w=b.stats.w,d=b.stats.d;
 const at=(u,v)=>[b.x+u*c+v*s,b.z-u*s+v*c];
 const hit=(u,v)=>W.hit(...at(u,v));
 const sweeps=[];
 for(const a of [[0,d/2+5,0,0],[0,-d/2-5,0,0],[w/2+5,0,0,0],[-w/2-5,0,0,0],[w/2+1.6,d/2+1.6,w/2-.4,d/2-.4],[-w/2-1.6,-d/2-1.6,-w/2+.4,-d/2+.4]])for(const radius of [.45,1.1]){
 let p=at(a[0],a[1]),q=at(a[2],a[3]),r=C.swept(...p,...q,radius,{dynamic:false});sweeps.push({hit:r.hit,solid:C.blockedStatic(r.x,r.z,radius),x:r.x,z:r.z});
 }
 return {x:b.x,z:b.z,rot:b.rot,front:hit(0,d/2+1.05),corners:[hit(w/2-.08,d/2-.08),hit(-w/2+.08,d/2-.08),hit(w/2-.08,-d/2+.08),hit(-w/2+.08,-d/2+.08)],sweeps};
 });
 const paths=Q?.paths||[],boxCount=C.boxes().filter(b=>b.ringBlock).length;
 const pathValid=paths.every(p=>{for(let i=0;i<=Math.ceil(p.length);i++){let t=i/Math.ceil(p.length),x=p.ax+(p.bx-p.ax)*t,z=p.az+(p.bz-p.az)*t;if(C.blockedStatic(x,z,.55))return false;}return true;});
 // Controlled actual gameplay walk toward wall via core step. Dynamic actors
 // remain visible for screenshots, but remove their temporary blocking during sweep.
 const b=P.ringBlocks.find(b=>b.x===392&&b.z===80)||P.ringBlocks[0],c=Math.cos(b.rot),s=Math.sin(b.rot),face=b.stats.d/2;
 W.player.position.set(b.x+s*(face+5),0,b.z+c*(face+5));W.yaw=b.rot+Math.PI;const walkStart=[W.player.position.x,W.player.position.z];W.keys.w=1;for(let i=0;i<75;i++)window.__testStep84(.016,1000+i*16,false);W.keys.w=0;const walkEnd=[W.player.position.x,W.player.position.z],localFront=(walkEnd[0]-b.x)*s+(walkEnd[1]-b.z)*c;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
 if(!poses){const p=paths.find(p=>p.buildingX===392&&p.buildingZ===80)||paths[0];if(!p)throw Error('No safe path candidate');const dx=p.bx-p.ax,dz=p.bz-p.az;poses={street:{eye:[p.bx+.1*dx+p.tx*5,4,p.bz+.1*dz+p.tz*5],look:[p.ax,4,p.az]},approach:{eye:[p.ax+.42*dx+p.tx*6,3.8,p.az+.42*dz+p.tz*6],look:[p.ax,3.0,p.az]}};}
 const shots={},stats={};for(const[key,p]of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles}}
 return {all,paths,boxCount,pathValid,walkStart,walkEnd,localFront,face,poses,shots,stats,lotCount:D.lots.length,obstacles:W.obstacles.length,zero:Q?.verify().removed.length,normal:Q?.mesh?.geometry.attributes.normal.getY(0),triangles:Q?.mesh?.geometry.index.count/3};
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,'paths',len(result['paths']),'boxes',result['boxCount'],'front',result['localFront'],'face',result['face'],'stats',result['stats'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['paths'] and after['pathValid'] and after['zero']==0 and after['normal']>.99 and after['triangles']==2*len(after['paths'])
  assert after['boxCount']==len(after['all']) and before['boxCount']==0
  assert before['lotCount']==after['lotCount'] and before['obstacles']==after['obstacles']
  assert all(all(b['corners']) and not b['front'] for b in after['all'])
  assert all(s['hit'] and not s['solid'] for b in after['all'] for s in b['sweeps'])
  assert after['face']+.64<=after['localFront']<=after['face']+1.2 and after['localFront']<before['localFront']-1
  for k in after['stats']:
   a=Image.open(OUT/f'{kind}-before-{k}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{k}.png').convert('RGB');pixels=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());after['stats'][k]['differentPixels']=pixels
   assert pixels>500 and after['stats'][k]['calls']<=before['stats'][k]['calls']+5
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
