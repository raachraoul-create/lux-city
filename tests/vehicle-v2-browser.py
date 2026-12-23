"""Actual game entry, same-camera player car baseline/candidate A/B and vehicle geometry checks."""
import base64,json,os,subprocess,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
root=Path(__file__).resolve().parents[1]
three=Path(os.environ["THREE_BUILD"])
out=Path(os.environ["LUX_V2_OUTPUT"]);out.mkdir(parents=True,exist_ok=True)
sdk=(root/"tests/fixtures/multiplayer-sdk.mjs").read_bytes()
sdk=sdk.replace(b"select(){return this},eq()",b"select(){return this},update(){return this},or(){return this},is(){return this},eq()")
old={f:subprocess.check_output(["git","show","61adb00f9f6fb2293ecd783cb8afa5dabb6b7f2c:"+f],cwd=root) for f in ["index.html","vehicle-shell-v1200.js","player-car-v840.js","vehicle-rebuild-v720.js","player-car-detail-v720.js","vehicle-premium-v960.js","district-render-v11539.js"]}
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=root))
threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous):
 ctx=browser.new_context(viewport={"width":844 if mobile else 1050,"height":390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith("https://cdn.jsdelivr.net/npm/three@0.180.0/build/"):
   file=three/urlparse(url).path.rsplit("/",1)[-1]
   if file.is_file():return route.fulfill(content_type="text/javascript",body=file.read_bytes(),headers={"Access-Control-Allow-Origin":"*"})
  if url=="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm":return route.fulfill(content_type="text/javascript",body=sdk,headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith("https://api.open-meteo.com/v1/forecast?"):return route.fulfill(json={"current":{"weather_code":0,"rain":0,"cloud_cover":8}},headers={"Access-Control-Allow-Origin":"*"})
  if url.startswith(f"http://127.0.0.1:{server.server_port}/"):
   name=urlparse(url).path.rsplit("/",1)[-1] or "index.html"
   if previous and name in old:return route.fulfill(content_type="text/html" if name=="index.html" else "text/javascript",body=old[name])
   return route.continue_()
  route.abort()
 ctx.route("**/*",intercept)
 page=ctx.new_page();problems=[]
 page.on("pageerror",lambda e:problems.append(str(e)))
 page.on("console",lambda m:problems.append(m.text) if "Shader Error" in m.text or "VALIDATE_STATUS" in m.text else None)
 page.add_init_script("""(() => {
  localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));
  let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);
 })()""")
 page.goto(f"http://127.0.0.1:{server.server_port}/",wait_until="domcontentloaded",timeout=35000)
 lever=page.locator("#portalLever1500")
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator("#loginEmail").fill("Graphics@fixture.invalid");page.locator("#loginPass").fill("local-fixture-test")
 page.wait_for_function("!!window.LuxAccounts794",timeout=20000,polling=100)
 button=page.locator("#loginBtn")
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxVehicleRebuild720 && !!window.LuxPlayerCar840 && !!window.LuxVehiclePremium960",timeout=100000,polling=150)
 print('Entered',mobile,previous,flush=True)
 result=page.evaluate("""async() => {
  const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);
  W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
  const car=PC.car;const body=car.getObjectByName('VehicleBody1200');
  if(!body)throw Error('Missing installed vehicle body');
  // Deterministic playable road pose, camera and sunlight for both comparisons.
  car.position.set(0,0,45);car.rotation.y=0;car.scale.setScalar(1);
  W.player.position.set(8,0,45);
  W.camera.position.set(6,2.4,49.8);W.camera.lookAt(0,.82,45);
  W.sun.position.set(10,30,20);W.sun.color.setHex(0xffefd2);W.sun.intensity=1.35;
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi)hemi.intensity=.87;
  W.renderer.toneMappingExposure=.98;
  W.renderer.render(W.scene,W.camera);
  const full=W.renderer.domElement.toDataURL(),fullCalls=W.renderer.info.render.calls;
  const hidden=W.scene.children.filter(n=>n!==car&&!n.isLight&&n.visible);
  hidden.forEach(n=>n.visible=false);W.renderer.shadowMap.enabled=false;W.renderer.render(W.scene,W.camera);
  const carImage=W.renderer.domElement.toDataURL(),calls=W.renderer.info.render.calls,tri=W.renderer.info.render.triangles;
  hidden.forEach(n=>n.visible=true);
  const bodyMeshes=body.children.length, traffic=W.cars.filter(c=>c.getObjectByName('VehicleBody1200')).length;
  const {createCarBody}=await import('/vehicle-shell-v1200.js?b=20261223v2');
  const shapes=['sedan','hatch','suv','crossover','coupe','sport','wagon','pickup','van'];
  const samples=shapes.map(style=>{
   const g=createCarBody(1.88,[[-2.38,.48],[2.38,.48]],0x235b90,1.48,.36,style);
   const bounds=new T.Box3().setFromObject(g);
   const finite=g.children.every(m=>Array.from(m.geometry.attributes.position.array).every(Number.isFinite));
   return {style,meshes:g.children.length,finite,min:bounds.min.toArray(),max:bounds.max.toArray()};
  });
  return {full,carImage,fullCalls,calls,tri,bodyMeshes,traffic,samples,gl:W.renderer.getContext().getParameter(W.renderer.getContext().VERSION)};
 }""")
 suffix=('touch' if mobile else 'desktop')+('-before' if previous else '-after')
 for key in ['full','carImage']:
  (out/(suffix+'-'+key+'.png')).write_bytes(base64.b64decode(result.pop(key).split(',',1)[1]))
 result['errors']=problems;print(suffix,json.dumps(result),flush=True)
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-gpu-vsync'])
 for mobile in [False,True]:
  if os.environ.get('TEST_MOBILE')!=None and mobile!=(os.environ['TEST_MOBILE']=='1'):continue
  before=run(browser,mobile,True);after=run(browser,mobile,False)
  assert after['bodyMeshes']<before['bodyMeshes'],(before,after)
  assert after['traffic']>0 and all(s['finite'] for s in after['samples'])
  assert not before['errors'] and not after['errors'],(before['errors'],after['errors'])
  assert after['calls']<=before['calls'],(before,after)
  mode='touch' if mobile else 'desktop'
  a=Image.open(out/(mode+'-before-carImage.png')).convert('RGB');b=Image.open(out/(mode+'-after-carImage.png')).convert('RGB')
  assert ImageChops.difference(a,b).getbbox()
 browser.close()
