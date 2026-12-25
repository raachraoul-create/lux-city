"""Actual game entry, mock account only; same camera day/night, desktop + simulated touch."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
sdk=(ROOT/'tests/fixtures/multiplayer-sdk.mjs').read_bytes().replace(b"select(){return this},eq()",b"select(){return this},update(){return this},or(){return this},is(){return this},eq()")
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False,pick=None):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   if previous and urlparse(url).path=='/street-furniture-v11569.js':return route.fulfill(content_type='text/javascript',body='')
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Furniture@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxVisual970 && !!window.LuxWorldRealism720",timeout=100000)
 if not previous:page.wait_for_function('!!window.LuxStreets11569',timeout=40000)
 print('Entered',mobile,previous,flush=True)
 result=page.evaluate("""async ({pick,previous})=>{
 const W=LuxWorld,D=LuxDistrict11539,F=window.LuxStreets11569,R=LuxRoadNetwork1200;
 const {safeFootprint}=await import('/street-furniture-plan-v11569.js');
 const {roadProjection}=await import('/road-geometry-v1153.js');
 if(!pick){
  const p=F.plan.shelters.reduce((a,b)=>a.z>b.z?a:b);
  pick={eye:[p.x-p.nx*8-p.tx*8,2.4,p.z-p.nz*8-p.tz*8],look:[p.x,1.8,p.z],p};
 }
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.camera.position.set(...pick.eye);W.camera.lookAt(...pick.look);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);
 const shots={};let calls,tri;
 for(const night of [false,true]){
  LuxLife.state.hour=night?22:12;LuxLife.state.minute=0;F?.update();
  LuxWorldRealism720.lampBulbMaterial.emissiveIntensity=night?1.0:.10;
  for(const l of LuxWorldRealism720.lamps)if(l)l.intensity=night?.34:.034;
  W.sun.intensity=night?.09:1.18;W.sun.color.setHex(night?0xffbd8b:0xffefd2);
  if(hemi){hemi.intensity=night?.39:.78;hemi.color.setHex(night?0xb3c6ee:0xffffff)}
  W.scene.background.setHex(night?0x273953:0xaac7db);if(W.scene.fog)W.scene.fog.color.copy(W.scene.background);
  W.renderer.toneMappingExposure=.94;W.renderer.render(W.scene,W.camera);
  shots[night?'night':'day']=W.renderer.domElement.toDataURL();calls=W.renderer.info.render.calls;tri=W.renderer.info.render.triangles;
 }
 let safe=F?[...F.plan.shelters,...F.plan.lamps].every(p=>safeFootprint(R,R.roadPaths.find(r=>r.name===p.road),p.footprint)):null;
 return {shots,pick,calls,tri,lots:D.lots.length,gardens:W.districtDecorBoxes.length,plan:F?.plan||null,lightCount:F?.active.length||0,safe,solid:F?.boxes.every(b=>LuxCollision500.blockedStatic(b.x,b.z,.03)),boxes:F?.boxes.length||0,batches:F?.root.children.length||0,legacyVisible:LuxWorldRealism720.streetLamps.filter(g=>g.visible).length,nightOpacity:F?.poolMat.opacity,nightEmission:F?.led.emissiveIntensity,dayNightWorking:!!window.LuxDayNight720}
 }""",{'pick':pick,'previous':previous})
 suffix=('touch' if mobile else 'desktop')+('-before' if previous else '-after')
 for key,shot in result.pop('shots').items():(OUT/f'{suffix}-{key}.png').write_bytes(base64.b64decode(shot.split(',',1)[1]))
 print(json.dumps({k:v for k,v in result.items() if k not in ['plan','pick']}),flush=True)
 # Fixture intentionally excludes real third-party assets/network. Fail on shader errors.
 assert not [p for p in problems if 'Shader Error' in p or 'VALIDATE_STATUS' in p],problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  a=run(browser,mobile);b=run(browser,mobile,True,a['pick'])
  assert a['lots']==b['lots']==130 and a['gardens']==b['gardens']==574
  assert a['safe'] and a['solid'] and a['legacyVisible']==0 and a['nightOpacity']>.3
  assert len(a['plan']['lamps'])==108 and len(a['plan']['shelters'])==4
  assert a['lightCount']==(1 if mobile else 2)
  assert a['calls']<=b['calls']+12,(a['calls'],b['calls'])
  report['touch' if mobile else 'desktop']={'after':a,'before':b}
 assert report['desktop']['after']['plan']==report['touch']['after']['plan'],'Desktop/touch furniture topology differed'
 browser.close()
 (OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
