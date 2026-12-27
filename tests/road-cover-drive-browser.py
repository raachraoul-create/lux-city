"""Actual index, local isolated account, original driving tick through both private access lanes.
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

 page.wait_for_function("!!window.LuxNeighborhoodAccess94&&!!window.LuxPremiumGardens93&&!!window.LuxRoadWear870?.features?.length",timeout=70000)
 page.evaluate("""()=>{const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;const v={id:'local-access-car',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();}""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready' && LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""()=>{
 const W=LuxWorld,C=LuxCollision500,P=LuxVehiclePrototype,PC=LuxPlayerCar840,V=LuxVehicles,N=LuxNeighborhoodAccess94,PG=LuxPremiumGardens93,oldCars=W.cars.splice(0),oldNPCs=W.npcs.splice(0),car=PC.car,original=[...oldCars,...oldNPCs].map(o=>[o,o.visible]);
 original.forEach(([o])=>o.visible=false);
 const depth=(x,z,yaw)=>C.solidVehicleDepth(x,z,yaw,car.userData.halfW*Math.abs(car.scale.x)+.05,car.userData.halfL*Math.abs(car.scale.z)+.05);
 let now=performance.now(),shots={},roads=[],covers=[];
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;
 function shot(tag,x,z){W.camera.position.set(x+6,3.8,z-9);W.camera.lookAt(x,1.2,z+9);LuxRingCourts85.updateVisibility();LuxStreetscape11570.updateVisibility();LuxOutdoorShadows86.update();P.update();W.renderer.render(W.scene,W.camera);shots[tag]=W.renderer.domElement.toDataURL()}
 for(const l of N.lanes){
  const start=l.pts[0][1]-3.4,end=l.pts[1][1]+3.0,mid=(start+end)/2;PC.setPose(l.x,start,0);W.player.position.set(l.x+1.65,0,start);W.player.visible=true;PC.car.visible=true;PC.enter();
  if(!PC.driving)throw Error('Could not enter test vehicle');
  let maxPenetration=0,maxDeviation=0,blocked=false,steps=0,seen=false;const cond=V.activeVehicle.condition;
  W.keys.w=true;
  while(car.position.z<end&&steps<1800){now+=1000/30;window.__testStep71(1/30,now,false);maxPenetration=Math.max(maxPenetration,depth(car.position.x,car.position.z,car.rotation.y));maxDeviation=Math.max(maxDeviation,Math.abs(car.position.x-l.x));blocked=blocked||C.blockedStatic(car.position.x,car.position.z,.95);steps++;if(!seen&&car.position.z>=mid){shot(l.name+'-mid',car.position.x,car.position.z);seen=true}}
  W.keys.w=false;shot(l.name+'-end',car.position.x,car.position.z);
  roads.push({name:l.name,start,end,actual:car.position.z,steps,travel:car.position.z-start,maxPenetration,maxDeviation,blocked,conditionBefore:cond,conditionAfter:V.activeVehicle.condition,conditionLoss:cond-V.activeVehicle.condition,driving:PC.driving})
  PC.enter();
 }
 // Actual player vehicle drives directly over every local utility cover, not merely down the centreline.
 for(const f of LuxRoadWear870.features.filter(f=>f.local&&f.kind==='cover')){
  const start=f.z-6.5,end=f.z+8,cond=V.activeVehicle.condition;PC.setPose(f.x,start,0);W.player.position.set(f.x+(N.lanes.find(l=>l.name===f.road).x>f.x?1:-1)*1.65,0,start);W.player.visible=true;PC.car.visible=true;PC.enter();if(!PC.driving)throw Error('Cannot enter cover test car');
  let maxPenetration=0,maxDeviation=0,steps=0,over=false,blocked=false;W.keys.w=true;
  while(car.position.z<end&&steps<380){now+=1000/30;window.__testStep71(1/30,now,false);maxPenetration=Math.max(maxPenetration,depth(car.position.x,car.position.z,car.rotation.y));maxDeviation=Math.max(maxDeviation,Math.abs(car.position.x-f.x));blocked=blocked||C.blockedStatic(car.position.x,car.position.z,.95);steps++;if(!over&&car.position.z>=f.z){over=true;if(!covers.length)shot('cover-driven',car.position.x,car.position.z)}}
  W.keys.w=false;const actualEnd=car.position.z;PC.enter();
  const v=V.activeVehicle;v.parkedX=f.x;v.parkedZ=f.z;v.parkedRot=0;const restored=PC.restoreParked(v),parkError=Math.hypot(car.position.x-f.x,car.position.z-f.z),plainGround=W.localAccessSurfaceHeight(f.x,f.z);
  PC.car.visible=false;W.player.visible=true;W.player.position.set(f.x,0,f.z-2);W.yaw=0;W.keys.w=true;let walkClear=true;for(let i=0;i<32;i++){now+=1000*4/32/9;window.__testStep71(4/32/9,now,false);walkClear=walkClear&&!C.blockedStatic(W.player.position.x,W.player.position.z,.43)}W.keys.w=false;
  covers.push({id:f.id,x:f.x,z:f.z,start,end,actual:actualEnd,over,maxPenetration,maxDeviation,blocked,steps,conditionLoss:cond-v.condition,restored,parkError,plainGround,overlayY:f.overlayY,walkError:Math.hypot(W.player.position.x-f.x,W.player.position.z-f.z-2),walkClear});
 }
 PC.car.visible=false;W.player.visible=true;
 const s=PG.plan.walks.find(q=>N.lanes.some(l=>l.name===q.road));if(!s)throw Error('No local sidewalk connection');
 const p=W.player.position;p.set(s.points[0][0],0,s.points[0][1]);let walkDistance=0,walkClear=true,maxStep=0;
 for(let i=1;i<s.points.length;i++){const a=s.points[i-1],b=s.points[i],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.14),dt=len/n/9;W.yaw=Math.atan2(b[0]-a[0],b[1]-a[1]);W.keys.w=true;for(let j=0;j<n;j++){const old=p.clone();now+=dt*1000;window.__testStep71(dt,now,false);const d=p.distanceTo(old);walkDistance+=d;maxStep=Math.max(maxStep,d);walkClear=walkClear&&!C.blockedStatic(p.x,p.z,.43)}W.keys.w=false}
 const target=s.points.at(-1),walkError=Math.hypot(p.x-target[0],p.z-target[1]);
 W.camera.position.set(p.x+5,3.5,p.z+5);W.camera.lookAt(s.house[0],1.6,s.house[1]);W.renderer.render(W.scene,W.camera);shots['walk']=W.renderer.domElement.toDataURL();
 W.cars.push(...oldCars);W.npcs.push(...oldNPCs);original.forEach(([o,v])=>o.visible=v);
 return{shots,roads,covers,walk:{road:s.road,length:s.length,distance:walkDistance,maxStep,clear:walkClear,error:walkError},restoredActors:W.cars.length===oldCars.length&&W.npcs.length===oldNPCs.length};
 }""")
 label='touch' if mobile else 'desktop'
 for k,v in result.pop('shots').items():(OUT/f'{label}-{k}.png').write_bytes(base64.b64decode(v.split(',',1)[1]))
 print(label,result,flush=True)
 assert len(result['roads'])==2 and all(r['actual']>=r['end'] and r['travel']>240 and r['maxPenetration']<=1e-6 and r['maxDeviation']<.02 and not r['blocked'] and r['conditionLoss']<.02 for r in result['roads']),result
 assert len(result['covers'])==6 and all(q['over'] and q['actual']>=q['end'] and q['maxPenetration']<=1e-6 and q['maxDeviation']<.02 and not q['blocked'] and q['conditionLoss']<.02 and q['restored'] and q['parkError']<.01 and abs(q['plainGround']-.091)<1e-6 and abs(q['overlayY']-.094)<1e-6 and q['walkClear'] and q['walkError']<.16 for q in result['covers']),result
 assert result['walk']['clear'] and result['walk']['error']<.16 and abs(result['walk']['length']-result['walk']['distance'])<.2 and result['restoredActors'],result
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:report['touch' if mobile else 'desktop']=run(browser,mobile)
 browser.close();(OUT/'road-cover-drive-qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
