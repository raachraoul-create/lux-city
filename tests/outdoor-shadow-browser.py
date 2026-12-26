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
   if previous and name=='premium-render-v940.js':body=(BASE/name).read_text()
   elif previous and name=='outdoor-shadows-v11586.js':body='export {};'
   elif name=='game-core-v711.js':body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep86=stepWorld;window.LuxControlContract620=',1)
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



 page.wait_for_function('!!window.LuxRingCourts85',timeout=70000)
 if not previous:page.wait_for_function('!!window.LuxOutdoorShadows86',timeout=70000)
 page.evaluate("""()=>{const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;const v={id:'local-shadow-car',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();}""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready' && LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""(poses)=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,D=LuxDistrict11539,P=LuxPremium940,Q=window.LuxOutdoorShadows86,PC=LuxPlayerCar840,car=PC.car,R=LuxRoadNetwork1200;
 const legacy=P.root.children.filter(n=>n.material?.transparent&&n.geometry?.type==='PlaneGeometry'&&Math.abs(n.position.y-.021)<.002||n.material?.transparent&&n.geometry?.type==='PlaneGeometry'&&Math.abs(n.position.y-.022)<.002);
 const count={};if(Q)for(const p of Q.records)count[p.kind]=(count[p.kind]||0)+1;
 const saved={lotCount:D.lots.length,obstacles:W.obstacles.length,staticBoxes:C.boxes().length,paths:W.ringFootpaths.length};
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 const cars=W.cars.filter(c=>c.userData?.detail720&&!c.userData.bus470&&!c.userData.delivery510&&!c.userData.garbage510).slice(0,3);
 for(const o of W.cars){o.userData.route=null;o.visible=false;}
 for(const p of W.npcs){p.userData.customer740=true;p.visible=false;}
 const shots={},stats={},shadowSample={},without={};
 if(!poses){
  const rr=R.roadPaths.find(q=>q.name==='hauptstrasse'),mid=rr.pts.reduce((a,b)=>Math.abs(a[1]-45)<Math.abs(b[1]-45)?a:b),mid2=rr.pts.reduce((a,b)=>Math.abs(a[1]+106)<Math.abs(b[1]+106)?a:b),ring=LuxRingCourts85.plan.courts.find(b=>b.x===392&&b.z===80)||LuxRingCourts85.plan.courts[0];
  const c=Math.cos(ring.rot),s=Math.sin(ring.rot),f=ring.d/2,rX=ring.x+s*(f+10)+c*3.0,rZ=ring.z+c*(f+10)-s*3.0;
  poses={road:{car:[mid[0]+1.5,mid[1],0],eye:[mid[0]+6.5,3.55,mid[1]+6.5],look:[mid[0]+1.2,.65,mid[1]],people:true},court:{car:[rX,rZ,ring.rot+Math.PI/2],eye:[rX+s*4+c*7,3.45,rZ+c*4-s*7],look:[ring.x+s*(f+2),1.85,ring.z+c*(f+2)],people:true},city:{car:[mid2[0]+1.6,mid2[1],0],eye:[mid2[0]+5.3,6.6,mid2[1]+15],look:[mid2[0]-5,2.4,mid2[1]-12],people:false}};
 }
 function setup(p,key){
  PC.setPose(...p.car);car.visible=true;W.player.visible=p.people;
  W.player.position.set(p.car[0]+2.5,0,p.car[1]+.5);W.yaw=0;
  for(let i=0;i<cars.length;i++){const o=cars[i];o.visible=key==='road';o.position.set(p.car[0]-4.3,.055,p.car[1]+i*6-7);o.rotation.y=0;}
  W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);
  // Real engine callbacks tick once, then pin the same observed view. These
  // are test-only positions, not injected shadow geometry.
  window.__testStep86(.016,2000,false);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);
  PC.setPose(...p.car);car.visible=true;W.player.visible=p.people;W.player.position.set(p.car[0]+2.5,0,p.car[1]+.5);
  LuxRingCourts85.updateVisibility();LuxVehiclePrototype.update();Q?.update();
  if(Q){const own=Q.moving.find(x=>x.object===car);shadowSample[key]={count:Q.dynamic.count,own:own?{x:own.x,z:own.z,y:own.yaw===undefined?null:own.y,yaw:own.yaw,w:own.w,d:own.d}:null,static:Q.activeStatic}}
 }
 for(const[key,p]of Object.entries(poses)){
  if(C.blockedHouse(p.eye[0],p.eye[2],.1))throw Error('Camera placed inside an actual building: '+key);
  setup(p,key);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();const t=[];for(let i=0;i<5;i++){const a=performance.now();W.renderer.render(W.scene,W.camera);t.push(performance.now()-a)}
  const full={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,microbenchMS:t};
  const oldVis=legacy.map(o=>o.visible);if(Q)Q.root.visible=false;else legacy.forEach(o=>o.visible=false);
  W.renderer.render(W.scene,W.camera);without[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[key+'-off']=W.renderer.domElement.toDataURL();
  if(Q)Q.root.visible=true;else legacy.forEach((o,j)=>o.visible=oldVis[j]);stats[key]={...full,shadowCalls:full.calls-without[key].calls,shadowTris:full.tris-without[key].tris};
 }
 let dynamicCheck=null,far=null;
 if(Q){
  setup(poses.road,'road');const prev=Q.moving.find(x=>x.object===car);car.position.x+=.6;car.rotation.y+=.21;Q.update();const next=Q.moving.find(x=>x.object===car),m=new T.Matrix4(),v=new T.Vector3(),quat=new T.Quaternion(),sc=new T.Vector3();const j=Q.moving.findIndex(x=>x.object===car);Q.dynamic.getMatrixAt(j,m);m.decompose(v,quat,sc);
  car.visible=false;Q.update();const hidden=!Q.moving.some(x=>x.object===car);const captured=Q.dynamic.count;
  W.player.visible=false;for(const c of W.cars)c.visible=false;for(const n of W.npcs)n.visible=false;Q.update();const noGhost=Q.dynamic.count===0;
  W.camera.position.set(2000,6,2000);Q.update();far={activeStatic:Q.activeStatic,moving:Q.dynamic.count,collisionStill:C.boxes().length===saved.staticBoxes};
  dynamicCheck={prev:prev?{x:prev.x,z:prev.z,y:prev.y}:null,next:next?{x:next.x,z:next.z,y:next.y,yaw:next.yaw}:null,matrix:v.toArray(),hidden,noGhost,captured,cap:Q.cap,exact:!!next&&Math.abs(v.x-next.x)<.001&&Math.abs(v.z-next.z)<.001&&Math.abs(v.y-next.y)<.001};
 }
 const alpha=Q?.staticRoot.children.every(n=>n.geometry.attributes.color.itemSize===4&&n.material.transparent&&!n.material.depthWrite);
 return {shots,stats,without,poses,saved,records:Q?.records.length||0,count,legacy:legacy.length,shadowSample,dynamicCheck,far,alpha};
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 if not previous:
  # Enter an actual bank room. Outdoor shadows must be absent inside.
  page.evaluate("""()=>{let W=LuxWorld,d=LuxSystems330.doors.bank;LuxLife.state.hour=12;LuxLife.state.minute=0;W.player.visible=true;W.player.position.set(d.x,0,d.z+1.6);return LuxInteriors530.use('bank')}""")
  page.wait_for_function("LuxInteriors530.inside==='bank'&&!LuxInteriors530.busy",timeout=10000)
  result['insideCheck']=page.evaluate("""()=>{LuxOutdoorShadows86.update();return{hidden:!LuxOutdoorShadows86.root.visible,moving:LuxOutdoorShadows86.dynamic.count}}""")
  assert result['insideCheck']=={'hidden':True,'moving':0}
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,'legacy',result['legacy'],'newStatic',result['records'],'samples',result['shadowSample'],'stats',result['stats'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['saved']==before['saved'] and after['legacy']==0 and before['legacy']>10
  assert after['records']>100 and after['alpha'] and after['count']['ring']>10 and after['count']['district']>80
  d=after['dynamicCheck'];assert d['prev'] and d['next'] and d['exact'] and d['hidden'] and d['noGhost'] and abs(d['next']['x']-d['prev']['x']-.6)<.01
  assert after['far']=={'activeStatic':0,'moving':0,'collisionStill':True}
  assert after['shadowSample']['road']['own']['y']>=.11 and after['shadowSample']['court']['own']['y']<.10
  assert all(s['count']<=d['cap'] for s in after['shadowSample'].values())
  for k in after['stats']:
   a=Image.open(OUT/f'{kind}-before-{k}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{k}.png').convert('RGB');pixels=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());after['stats'][k]['differentPixels']=pixels
   off=Image.open(OUT/f'{kind}-after-{k}-off.png').convert('RGB');samePixels=sum(max(p)>8 for p in ImageChops.difference(b,off).getdata());after['stats'][k]['sameSceneShadowPixels']=samePixels
   assert samePixels>500 and after['stats'][k]['shadowCalls']<=8 and after['stats'][k]['shadowTris']<=5000,(kind,k,after['stats'][k],before['stats'][k])
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
