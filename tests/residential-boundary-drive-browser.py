"""Actual index, local isolated account & test obstacle, production driving tick.
No real account, no published gameplay and no synthetic impact event.
"""
import base64,json,os,subprocess,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_DAMAGE_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE='e30edeaa7bd0f342104e5432a471fc89adde8dce'
old={}
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False,fail=False):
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
   if fail and name=='lux-male-cc0-9c369b73.part05.bin':return route.abort()
   if previous and name in old:return route.fulfill(content_type='text/javascript',body=old[name])
   if name=='game-core-v711.js':
    src=(ROOT/name).read_text()
    # Test-only entry to the actual production world step; same player-car tick
    # and sweep collision are executed. Not part of release game source.
    assert src.count('window.LuxControlContract620=')==1
    return route.fulfill(content_type='text/javascript',body=src.replace('window.LuxControlContract620=','window.__testStep71=stepWorld;window.LuxControlContract620='))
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
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxPlayerCar840 && !!window.LuxPlayerDetail1000 && !!window.LuxVehiclePrototype && !!window.LuxVehicleBusiness750 && !!window.LuxVehicleLife750 && !!window.__testStep71",timeout=100000)
 page.wait_for_function("!!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=65000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000)
 page.locator('#skin660').fill('#bd8969');page.locator('#saveChar660').click(timeout=30000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started && window.LuxInteriors530?.inside==='townhall' && !!window.__testStep71 && !!window.LuxRealAvatar11575",timeout=90000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('france' if mobile else 'germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&['ready','fallback'].includes(LuxRealAvatar11575.state)",timeout=70000)
 state=page.evaluate("""()=>({state:LuxRealAvatar11575.state,reason:LuxRealAvatar11575.reason,visible:LuxWorld.player.visible,identity:LuxOnboarding788.state.identity,model:!!LuxRealAvatar11575.model,legacy:LuxWorld.player.children.filter(n=>n.visible&&n.name!=='LuxRealMaleCC0').length})""")
 print('Entered',mobile,fail,state,flush=True)
 if fail:
  assert state['state']=='fallback' and 'part 5' in state['reason'] and not state['model'] and state['legacy']>0,state
  ctx.close();return {'fault':state}
 assert state['state']=='ready' and state['model'],state

 page.wait_for_function("!!window.LuxRingCourts85",timeout=70000)
 page.evaluate("""()=>{const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;const v={id:'local-court-car',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();}""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready' && LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""()=>{
 const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,P=LuxVehiclePrototype,V=LuxVehicles,C=LuxCollision500,v=V.activeVehicle,car=PC.car;
 const hidden=[...W.cars,...W.npcs].filter(o=>o.visible!==false);hidden.forEach(o=>o.visible=false);
 const trySite=h=>{
   const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=(u,z)=>[h.x+u*c+z*s,h.z-u*s+z*c];
   let ok=true;for(let z=h.d/2+2.6;z<h.d/2+7.0;z+=.30){const [x,q]=loc(0,z);if(C.blockedStatic(x,q,.8))ok=false}
   return ok;
 };
 const h=W.houseSites.find(trySite);if(!h)throw Error('Missing clear actual driveway');
 const c=Math.cos(h.rot),s=Math.sin(h.rot),local=(u,z)=>[h.x+u*c+z*s,h.z-u*s+z*c],project=(x,z)=>[(x-h.x)*c-(z-h.z)*s,(x-h.x)*s+(z-h.z)*c],yaw=h.rot+Math.PI;
 const [rx,rz]=local(0,h.d/2+6.6);
 PC.setPose(rx,rz,yaw);W.player.position.set(rx+1.25*Math.cos(yaw),0,rz-1.25*Math.sin(yaw));W.player.visible=true;PC.enter();
 if(!PC.driving)throw Error('Could not enter residential car');
 const condition=v.condition;let now=performance.now(),min=Infinity,sideMax=0;W.keys.w=true;
 for(let i=0;i<140;i++){now+=1000/30;window.__testStep71(1/30,now,false);const [u,z]=project(car.position.x,car.position.z);min=Math.min(z,min);sideMax=Math.max(sideMax,Math.abs(u));if(z<h.d/2+2.7)break}
 W.keys.w=false;
 const moved=project(car.position.x,car.position.z),crossed=moved[1]<(h.d+6)/2-.10,afterCondition=v.condition;
 car.updateMatrixWorld(true);P.update();W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.sun.position.set(6,24,16);W.sun.intensity=1.3;
 const [ex,ez]=local(6.7,h.d/2+10.2);W.camera.position.set(ex,3.8,ez);W.camera.lookAt(h.x,1.3,h.z);LuxRingCourts85.updateVisibility();W.renderer.render(W.scene,W.camera);
 const shot=W.renderer.domElement.toDataURL();PC.enter();
 // Same real house entry on foot, stop before the facade.
 car.visible=false;W.player.visible=true;W.player.position.set(rx,0,rz);W.yaw=yaw;W.keys.w=true;let walkMin=Infinity;
 for(let i=0;i<180;i++){now+=16;window.__testStep71(.016,now,false);walkMin=Math.min(walkMin,project(W.player.position.x,W.player.position.z)[1]);}
 W.keys.w=false;
 return {shot,site:{x:h.x,z:h.z,w:h.w,d:h.d,rot:h.rot},moved,min,sideMax,crossed,condition,afterCondition,walkGap:walkMin-h.d/2,gateWidth:3.2,carHalfW:car.userData.halfW*Math.abs(car.scale.x)};
 }""")
 assert result['crossed'] and result['sideMax']<.10 and result['carHalfW']<1.6 and result['condition']==result['afterCondition'],result
 assert .2<result['walkGap']<1.1,result
 label='touch' if mobile else 'desktop';(OUT/f'{label}-actual-house-gate-car.png').write_bytes(base64.b64decode(result.pop('shot').split(',',1)[1]));print(label,result,flush=True)
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:report['touch' if mobile else 'desktop']=run(browser,mobile)
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
