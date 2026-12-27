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

 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxNeighborhoodAccess94&&!!window.LuxPremiumGardens93",timeout=70000)
 page.evaluate("""()=>{const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;const v={id:'local-access-car',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();}""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready' && LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""async()=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,P=LuxVehiclePrototype,PC=LuxPlayerCar840,V=LuxVehicles,N=LuxNeighborhoodAccess94,D=LuxNeighborhoodDetail95,car=PC.car,v=V.activeVehicle,oldCars=W.cars.splice(0),oldNPCs=W.npcs.splice(0),original=[...oldCars,...oldNPCs].map(o=>[o,o.visible]);
 original.forEach(([o])=>o.visible=false);v.condition=100;
 const depth=(x,z,yaw)=>C.solidVehicleDepth(x,z,yaw,car.userData.halfW*Math.abs(car.scale.x)+.05,car.userData.halfL*Math.abs(car.scale.z)+.05),lane=N.lanes[0],x=lane.x,z=0;
 let now=performance.now(),shots={};
 function signature(){let a=0,b=0;P.model.getObjectByName('Body').traverse(n=>{if(n.isMesh){const q=n.geometry.attributes.position.array;for(let i=0;i<q.length;i++){a+=q[i];b+=q[i]*q[i]}}});return[a,b]}
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;
 function shot(tag){W.camera.position.set(car.position.x+3.85,2.50,car.position.z+6.55);W.camera.lookAt(car.position.x+.55,.48,car.position.z+1.35);LuxRingCourts85.updateVisibility();LuxStreetscape11570.updateVisibility();LuxOutdoorShadows86.update();P.update();W.renderer.render(W.scene,W.camera);shots[tag]=W.renderer.domElement.toDataURL()}
 PC.setPose(x,z,0);W.player.position.set(x+1.8,0,z);car.visible=true;W.player.visible=true;W.camera.position.set(x+5,3,z+5);P.update();LuxOutdoorShadows86.update();
 const shadowRecord=LuxOutdoorShadows86.moving.find(a=>a.object===car),shadowY=shadowRecord?.y,surfaceY=W.localAccessSurfaceHeight(x,z),clean=signature();shot('clean');
 const impacts=[],cb=e=>{if(e.detail?.damage)impacts.push(e.detail)};window.addEventListener('luxcity:car-impact',cb);
 const o={x,z:z+15,r:1};W.obstacles.push(o);C.invalidate();PC.enter();if(!PC.driving)throw Error('Missing local road driving control');
 W.keys.w=true;for(let i=0;i<160&&!impacts.length;i++){now+=1000/30;window.__testStep71(1/30,now,false)}W.keys.w=false;
 const stopped=car.position.z<o.z-1;W.obstacles.splice(W.obstacles.indexOf(o),1);C.invalidate();window.removeEventListener('luxcity:car-impact',cb);
 if(!impacts.length||!stopped)throw Error('Actual fixture collision failed');
 const fx=window.LuxCrashParts71b,spawn=fx.stats;shot('impact');PC.enter();
 for(let i=0;i<78;i++){now+=1000/30;window.__testStep71(1/30,now,false)}
 const settled=fx.stats,groundChecks=settled.parts.map(p=>({kind:p.kind,lowest:p.lowest,surface:p.surface,meshHeight:W.localAccessSurfaceHeight(p.x,p.z),x:p.x,z:p.z})),damaged=signature();shot('grounded-parts');
 LuxLife.state.cash=20000;LuxLife.state.hour=10;const B=LuxVehicleBusiness750;
 PC.setPose(B.workshop.bay.x,B.workshop.bay.z,B.workshop.bay.rot||0);W.player.position.set(B.workshop.door.x,0,B.workshop.door.z);B.openWorkshop();await B.repair(true);
 PC.setPose(x,z,0);W.player.position.set(x+1.8,0,z);window.__testStep71(1/30,now+=1000/30,false);P.update();const repaired=signature(),afterRepair={condition:v.condition,damage:v.bodyDamage71||null,parts:fx.stats.total};
 let lamp=null,expected=car.userData.halfL*Math.abs(car.scale.z)+.05+.22;
 for(const p of D.plan.lamps){const yaw=p.side*Math.PI/2;let clear=true;for(let d=expected+.17;d<=8.55;d+=.22)if(depth(p.x-p.side*d,p.z,yaw)>1e-6||C.blockedStatic(p.x-p.side*d,p.z,1))clear=false;if(clear){lamp=p;break}}
 if(!lamp)throw Error('No safe actual test approach to roadside pole');
 const yaw=lamp.side*Math.PI/2,park=[lamp.x,lamp.z,yaw];[v.parkedX,v.parkedZ,v.parkedRot]=park;const movedOK=PC.restoreParked(v),moved=Math.hypot(car.position.x-lamp.x,car.position.z-lamp.z),savedSame=park.every((q,i)=>q===[v.parkedX,v.parkedZ,v.parkedRot][i]),safePark=depth(car.position.x,car.position.z,car.rotation.y)<=1e-6&&!C.blockedStatic(car.position.x,car.position.z,1);
 PC.setPose(lamp.x-lamp.side*8.6,lamp.z,yaw);W.player.position.set(car.position.x,0,car.position.z+1.7);W.player.visible=true;PC.enter();
 let min=Infinity,penetration=0;W.keys.w=true;for(let i=0;i<180;i++){now+=1000/30;window.__testStep71(1/30,now,false);min=Math.min(min,(lamp.x-car.position.x)*lamp.side);penetration=Math.max(penetration,depth(car.position.x,car.position.z,car.rotation.y))}
 W.keys.w=false;shot('pole-car');PC.enter();PC.setPose(0,40,0);car.visible=false;W.player.visible=true;W.player.position.set(lamp.x-lamp.side*3,lane.y||0,lamp.z);W.yaw=yaw;
 let walkerEntered=false,walkMin=Infinity;W.keys.w=true;for(let i=0;i<70;i++){now+=16;window.__testStep71(.016,now,false);walkerEntered=walkerEntered||C.blockedLocalStreet(W.player.position.x,W.player.position.z,.40);walkMin=Math.min(walkMin,(lamp.x-W.player.position.x)*lamp.side)}W.keys.w=false;
 W.cars.push(...oldCars);W.npcs.push(...oldNPCs);original.forEach(([a,b])=>a.visible=b);
 return{shots,shadowY,surfaceY,spawn,settled,groundChecks,impact:impacts[0],clean,damaged,repaired,afterRepair,lamp:{x:lamp.x,z:lamp.z,expected,min,penetration,walkerEntered,walkMin,movedOK,moved,savedSame,safePark}};
 }""")
 label='touch' if mobile else 'desktop'
 for k,v in result.pop('shots').items():(OUT/f'{label}-{k}.png').write_bytes(base64.b64decode(v.split(',',1)[1]))
 print(label,{k:v for k,v in result.items() if k not in ('spawn','settled')},flush=True)
 assert abs(result['surfaceY']-.091)<1e-7 and abs(result['shadowY']-.119)<1e-7,result
 assert result['spawn']['total']>=5 and result['settled']['settled']==result['settled']['total'] and result['settled']['total']>=5,result
 roadParts=[p for p in result['groundChecks'] if p['meshHeight'] is not None];assert len(roadParts)>=3 and all(p['surface']>=p['meshHeight']+.026-1e-6 and p['lowest']>=p['surface']-.008 for p in roadParts),roadParts
 assert result['clean']!=result['damaged'] and all(abs(a-b)<1e-7 for a,b in zip(result['clean'],result['repaired'])) and result['afterRepair']=={'condition':100,'damage':None,'parts':0},result
 l=result['lamp'];assert l['expected']-.015<=l['min']<=l['expected']+.40 and l['penetration']<=1e-6 and not l['walkerEntered'] and .6<l['walkMin']<1.2 and l['movedOK'] and l['safePark'] and l['savedSame'] and 0<l['moved']<=14,l
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:report['touch' if mobile else 'desktop']=run(browser,mobile)
 browser.close();(OUT/'neighborhood-detail-drive-qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
