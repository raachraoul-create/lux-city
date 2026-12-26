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
 shots=page.evaluate("""()=>{
  const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,p=W.player,A=LuxRealAvatar11575;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.3;W.sun.color.setHex(0xffefd2);const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  p.position.set(12,0,44);p.rotation.y=0;p.visible=true;W.yaw=0;PC.car.position.set(-5,0,60);A.pose();
  W.camera.position.set(12.32,1.70,44.82);W.camera.lookAt(12,1.68,44);W.renderer.render(W.scene,W.camera);
  const close=W.renderer.domElement.toDataURL();const box=new T.Box3().setFromObject(A.model,true);
  W.camera.position.set(13.45,1.35,47.0);W.camera.lookAt(12,.94,44);W.renderer.render(W.scene,W.camera);
  const full=W.renderer.domElement.toDataURL();const hidden=W.scene.children.filter(n=>n!==p&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);const calls=W.renderer.info.render.calls,tris=W.renderer.info.render.triangles;hidden.forEach(n=>n.visible=true);
  let walk=null;if(p.userData.avatarMale71){const orig=p.position.clone(),bone=A.model.getObjectByName('upperarm_l'),leg=A.model.getObjectByName('thigh_l'),armBefore=bone.quaternion.toArray(),legBefore=leg.quaternion.toArray();W.keys.w=true;let now=performance.now();for(let i=0;i<8;i++){now+=1000/30;window.__testStep71(1/30,now,false)}W.keys.w=false;walk={distance:p.position.distanceTo(orig),leg:p.userData.limbs.legs[0].rotation.x,arm:p.userData.limbs.arms[0].rotation.x,armBefore,legBefore,armAfter:bone.quaternion.toArray(),legAfter:leg.quaternion.toArray()};p.position.copy(orig)}
  return {close,full,calls,tris,realState:A.state,bones:A.bones,modelTris:A.triangles,male:!!p.userData.avatarMale71,height:box.max.y-box.min.y,face:!!p.getObjectByName('AdultMaleFace71'),colors:{shirt:p.userData.parts950.chest.material.color.getHexString(),pants:p.userData.parts950.pelvis.material.color.getHexString(),skin:p.userData.parts950.skull.material.color.getHexString()},walk};
 }""")
 suffix=('touch' if mobile else 'desktop')+('-before' if previous else '-after')
 for k in ['close','full']:(OUT/f'{suffix}-avatar-{k}.png').write_bytes(base64.b64decode(shots.pop(k).split(',',1)[1]))
 if previous:ctx.close();return {'avatar':shots}
 # Add a local owned fixture vehicle (the actual game's existing save object).
 page.evaluate("""()=>{
  const V=LuxVehicles,W=LuxWorld,PC=LuxPlayerCar840,P=LuxVehiclePrototype;
  const v={id:'local-life-fixture',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};
  V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;
  PC.setPose(0,40,0);W.player.position.set(1.7,0,40);W.camera.position.set(4.5,2.2,45.4);W.camera.lookAt(0,.82,40);P.enabled=true;P.update();
 }""")
 page.wait_for_function("LuxVehiclePrototype.state==='ready' && LuxVehiclePrototype.model?.visible",timeout=45000)
 result=page.evaluate("""async()=>{
  const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,P=LuxVehiclePrototype,V=LuxVehicles,C=LuxCollision500,v=V.activeVehicle;
  const car=PC.car,colliders=[car.userData.halfW,car.userData.halfL],shots={};
  const {GLTFLoader}=await import('/trial-assets/trial-three/loaders/GLTFLoader.js');
  const twin=(await new GLTFLoader().loadAsync('/trial-assets/executive-sedan-lod.glb')).scene;
  const twinGeometries=new Set(),twinMaterials=new Set();
  twin.traverse(n=>{if(n.isMesh){twinGeometries.add(n.geometry);for(const m of (Array.isArray(n.material)?n.material:[n.material]))twinMaterials.add(m)}});
  function twinSignature(){let a=0,b=0;twinGeometries.forEach(g=>{const p=g.attributes.position.array;for(let i=0;i<p.length;i++){a+=p[i];b+=p[i]*p[i]}});return [a,b]}
  const twinBefore=twinSignature();
  const sameModelIndependent=(()=>{let ok=true;P.model.traverse(n=>{if(n.isMesh&&(twinGeometries.has(n.geometry)||(Array.isArray(n.material)?n.material:[n.material]).some(m=>twinMaterials.has(m))))ok=false});return ok})();

  // Select a clear section of the real road. Moving traffic is disabled only
  // for the isolated obstacle fixture, not in the production game.
  const hidden=[...W.cars,...W.npcs].filter(o=>o.visible!==false);hidden.forEach(o=>o.visible=false);
  let pose=null;
  for(let z=-80;z<80&&!pose;z+=3){for(let x of [3,4,5,2,1,0,-1]){if([...Array(19)].every((_,i)=>W.onRoad(x,z+i,-1.7)&&!C.blockedStatic(x,z+i,.99))){pose={x,z};break}}}
  if(!pose)throw Error('No clear fixture road');
  function light(){W.sun.position.set(6,24,16);W.sun.intensity=1.3;W.sun.color.setHex(0xffefd2);W.scene.background.setHex(0xaac7db);if(W.scene.fog)W.scene.fog.color.copy(W.scene.background);const h=W.scene.children.find(n=>n.isHemisphereLight);if(h){h.intensity=.85;h.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;LuxLife.state.hour=12}
  function camera(rear=false){W.player.visible=false;for(const o of hidden)o.visible=false;
   W.camera.position.set(pose.x+3.45,1.92,pose.z+(rear?-4.3:4.3));W.camera.lookAt(pose.x,.78,pose.z);light();P.update();W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}
  function signature(){let a=0,b=0,c=0;P.model.getObjectByName('Body').traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position.array;for(let i=0;i<p.length;i++){a+=p[i];b+=p[i]*p[i];c+=p[i]*(i%19+1)}}});return [a,b,c]}
  function indexSignature(){let a=0,b=0,c=0;P.model.getObjectByName('Body').traverse(n=>{if(n.isMesh){const p=n.geometry.index?.array;if(p)for(let i=0;i<p.length;i++){a+=p[i];b+=p[i]*(i%19+1);c++}}});return [a,b,c]}
  function isolated(){const h=W.scene.children.filter(n=>n!==car&&!n.isLight&&n.visible);h.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);const val={calls:W.renderer.info.render.calls,tri:W.renderer.info.render.triangles};h.forEach(n=>n.visible=true);return val}
  const fallbackBody=car.getObjectByName('VehicleBody1200');const fallbackSig=()=>{let sum=0;fallbackBody.traverse(n=>{if(n.isMesh){const p=n.geometry.attributes.position.array;for(let i=0;i<p.length;i++)sum+=p[i]*p[i]}});return sum};
  PC.setPose(pose.x,pose.z,0);W.player.position.set(pose.x+1.8,0,pose.z);W.camera.position.set(pose.x+4.5,2.35,pose.z+5.7);P.update();shots.undamaged=camera();shots.rearUndamaged=camera(true);const baseline=signature(),indexBefore=indexSignature(),budgetBefore=isolated(),fallbackClean=fallbackSig();
  const boxBefore=new T.Box3().setFromObject(P.model,true);
  const impacts=[];const cb=e=>{if(e.detail?.damage)impacts.push(e.detail)};window.addEventListener('luxcity:car-impact',cb);
  const obstacle={x:pose.x,z:pose.z+15,r:1};W.obstacles.push(obstacle);C.invalidate();W.player.visible=true;PC.enter();
  if(!PC.driving)throw Error('Could not enter test vehicle');
  W.keys.w=true;let now=performance.now(),maxSpeed=0;
  for(let i=0;i<150&&!impacts.length;i++){now+=1000/30;window.__testStep71(1/30,now,false);maxSpeed=Math.max(maxSpeed,Math.abs(PC.speed))}
  W.keys.w=false;
  const stoppedBeforeObstacle=car.position.z<obstacle.z-1;
  W.obstacles.splice(W.obstacles.indexOf(obstacle),1);C.invalidate();
  if(!impacts.length||!stoppedBeforeObstacle)throw Error('Actual swept collision did not generate damage '+JSON.stringify({pose,at:car.position.z,maxSpeed,impacts,driving:PC.driving}));
  const driverHidden=PC.driving&&!W.player.visible;const frontState=JSON.parse(JSON.stringify(v.bodyDamage71)),frontCondition=v.condition,stored=JSON.parse(localStorage.getItem('luxcity_vehicles_v160')).owned.find(x=>x.id===v.id);
  if(!stored?.bodyDamage71?.front)throw Error('Serialized damage missing');
  const fx=window.LuxCrashParts71b;if(!fx)throw Error('Missing actual collision part FX');
  const frontSpawn=fx.stats,frontAt=car.position.clone();
  function crashCamera(at,rear=false){W.player.visible=false;for(const o of hidden)o.visible=false;W.camera.position.set(at.x+3.85,2.50,at.z+(rear?-6.55:6.55));W.camera.lookAt(at.x+.55,.48,at.z+(rear?-1.35:1.35));light();P.update();W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}
  shots.frontImpact=crashCamera(frontAt);PC.enter();const exitVisible=!PC.driving&&W.player.visible;
  for(let i=0;i<78;i++){now+=1000/30;window.__testStep71(1/30,now,false)}
  shots.frontParts=crashCamera(frontAt);const driverExitVisible=!PC.driving&&W.player.visible;const frontRest=fx.stats,frontLost=P.damageStats?.lostTriangles||0,indexDamaged=indexSignature();
  PC.setPose(pose.x,pose.z,0); // already exited; same camera for original proof.
  shots.damaged=camera();const damaged=signature(),budgetAfter=isolated(),changed=P.damageStats?.changedVertices||0;
  const boxAfter=new T.Box3().setFromObject(P.model,true);const isolatedGeometries=P.damageStats?.geometryClones||0,twinAfter=twinSignature(),twinPaintUnaffected=[...twinMaterials].filter(m=>(m.name||'').startsWith('Paint_')).every(m=>!m.vertexColors);
  const fallbackBefore=fallbackSig();P.enabled=false;P.update();shots.fallback=camera();P.enabled=true;P.update();
  // Reverse at actual maximum reverse speed into a second static obstacle on
  // the same clear road section; wait for the real impact cooldown.
  await new Promise(resolve=>setTimeout(resolve,560));
  PC.setPose(pose.x,pose.z+12,0);W.player.position.set(pose.x+1.8,0,pose.z+12);W.player.visible=true;PC.enter();
  if(!PC.driving)throw Error('Reverse fixture could not enter');
  const rearObstacle={x:pose.x,z:pose.z+3,r:1};W.obstacles.push(rearObstacle);C.invalidate();W.keys.s=true;
  let reverseMax=0;for(let i=0;i<120&&impacts.length<2;i++){now+=1000/30;window.__testStep71(1/30,now,false);reverseMax=Math.max(reverseMax,Math.abs(PC.speed))}
  W.keys.s=false;const rearStopped=car.position.z>rearObstacle.z+1;W.obstacles.splice(W.obstacles.indexOf(rearObstacle),1);C.invalidate();
  if(impacts.length<2||!impacts[1].reverse||!rearStopped)throw Error('Actual reverse swept damage missing '+JSON.stringify({impacts,reverseMax,at:car.position.z,rearStopped}));
  const bothState=JSON.parse(JSON.stringify(v.bodyDamage71)),bothCondition=v.condition;
  const rearSpawn=fx.stats,rearAt=car.position.clone();shots.rearImpact=crashCamera(rearAt,true);PC.enter();
  for(let i=0;i<78;i++){now+=1000/30;window.__testStep71(1/30,now,false)}
  shots.rearParts=crashCamera(rearAt,true);const rearRest=fx.stats,rearLost=P.damageStats?.lostTriangles||0;
  PC.setPose(pose.x,pose.z,0);shots.rearDamaged=camera(true);const bothSignature=signature(),changedBoth=P.damageStats?.changedVertices||0;
  const storedBoth=JSON.parse(localStorage.getItem('luxcity_vehicles_v160')).owned.find(x=>x.id===v.id)?.bodyDamage71;

  // Existing real workshop path: small service leaves cosmetic damage; full
  // service uses the same owned vehicle, in-game cash and workshop buttons.
  LuxLife.state.cash=20000;LuxLife.state.hour=10;const B=LuxVehicleBusiness750;
  PC.setPose(B.workshop.bay.x,B.workshop.bay.z,B.workshop.bay.rot||0);W.player.position.set(B.workshop.door.x,0,B.workshop.door.z);
  const Q=await import('/vehicle-damage-v11571.js');const small=Q.repairQuote(v,false),cash0=LuxLife.state.cash;B.openWorkshop();
  await B.repair(false);const afterSmall={condition:v.condition,damage:JSON.parse(JSON.stringify(v.bodyDamage71)),cash:LuxLife.state.cash};
  const full=Q.repairQuote(v,true);await B.repair(true);const afterFull={condition:v.condition,damage:v.bodyDamage71||null,cash:LuxLife.state.cash};
  PC.setPose(pose.x,pose.z,0);W.player.position.set(pose.x+1.8,0,pose.z);window.__testStep71(1/30,now+1000/30,false);shots.repaired=camera();const repaired=signature(),indexRepaired=indexSignature(),repairFx=fx.stats;
  const fallbackRestored=fallbackSig();const activeRestored=V.activeVehicle===v,colliderUnchanged=colliders[0]===car.userData.halfW&&colliders[1]===car.userData.halfL;
  // Actual ring-model collision, including repeated throttle/recovery,
  // steering close to walls and reverse escape. Record actual shell extent.
  const block=LuxPremium940.ringBlocks.find(b=>Math.abs(b.rot)<.1)||LuxPremium940.ringBlocks[0],cx=Math.sin(block.rot),cz=Math.cos(block.rot),depth=block.stats.d/2;
  const rx=block.x+cx*(depth+11),rz=block.z+cz*(depth+11),targetYaw=block.rot+Math.PI;
  const depthAt=()=>C.ringVehicleDepth(car.position.x,car.position.z,car.rotation.y,car.userData.halfW*Math.abs(car.scale.x)+.05,car.userData.halfL*Math.abs(car.scale.z)+.05);
  const localFront=()=> (car.position.x-block.x)*cx+(car.position.z-block.z)*cz;
  PC.setPose(rx,rz,targetYaw);W.player.position.set(rx+1.7*Math.cos(targetYaw),0,rz-1.7*Math.sin(targetYaw));W.player.visible=true;PC.enter();
  if(!PC.driving)throw Error('Ring drive could not enter');
  W.keys.w=true;let minFront=Infinity,maxPenetration=0;for(let i=0;i<200;i++){now+=1000/30;window.__testStep71(1/30,now,false);minFront=Math.min(minFront,localFront());maxPenetration=Math.max(maxPenetration,depthAt());}
  W.keys.w=false;
  car.updateMatrixWorld(true);P.update();const shellBox=new T.Box3().setFromObject(P.model,true);
  const noseGap=Math.min(...[shellBox.min.x,shellBox.max.x].flatMap(x=>[shellBox.min.z,shellBox.max.z].map(z=>(x-block.x)*cx+(z-block.z)*cz-depth)));
  const expected=depth+.15+car.userData.halfL*Math.abs(car.scale.z)+.05;
  const afterWall=localFront();W.keys.s=true;for(let i=0;i<40;i++){now+=1000/30;window.__testStep71(1/30,now,false);maxPenetration=Math.max(maxPenetration,depthAt());}W.keys.s=false;const reverseGap=localFront()-afterWall;PC.enter();
  // Parallel to facade, near enough that yaw toward wall must clamp before
  // the nose crosses. The actual simulated drive callback applies steering.
  const turnYaw=block.rot+Math.PI/2,turnV=depth+1.34,turnX=block.x+cx*turnV-3*Math.cos(block.rot),turnZ=block.z+cz*turnV+3*Math.sin(block.rot);
  PC.setPose(turnX,turnZ,turnYaw);W.player.position.set(turnX+cx*1.7,0,turnZ+cz*1.7);W.player.visible=true;PC.enter();if(!PC.driving)throw Error('Could not enter steering fixture');
  W.keys.w=true;W.keys.a=true;let turns=0,minTurnFront=Infinity,clamped=0;
  for(let i=0;i<100;i++){now+=1000/30;let y0=car.rotation.y;window.__testStep71(1/30,now,false);if(Math.abs(car.rotation.y-y0)<1e-8&&Math.abs(PC.speed)>1&&localFront()<depth+2)clamped++;maxPenetration=Math.max(maxPenetration,depthAt());turns=Math.max(turns,Math.abs(car.rotation.y-turnYaw));minTurnFront=Math.min(minTurnFront,localFront());}
  W.keys.w=false;W.keys.a=false;PC.enter();
  // An old parked pose that intersected a formerly missing diagonal
  // corner may be relocated in this session, without rewriting save data.
  const u=block.stats.w/2-.2,f=depth-.2;v.parkedX=block.x+u*Math.cos(block.rot)+f*cx;v.parkedZ=block.z-u*Math.sin(block.rot)+f*cz;v.parkedRot=targetYaw;
  const oldPose=[v.parkedX,v.parkedZ,v.parkedRot],restored=PC.restoreParked(v),unchanged=oldPose.every((q,i)=>q===[v.parkedX,v.parkedZ,v.parkedRot][i]),oldMoved=Math.hypot(car.position.x-oldPose[0],car.position.z-oldPose[1]),oldSafe=depthAt()<=1e-6&&!C.blockedStatic(car.position.x,car.position.z,1);
  const ringDrive={minFront,expected,depth,noseGap,maxPenetration,reverseGap,turns,clamped,minTurnFront,oldPose,oldMoved,oldSafe,restored,unchanged};
  if(minFront<expected-.015||minFront>expected+.32||noseGap<.03||maxPenetration>1e-6||reverseGap<1||turns<.02||clamped<1||!restored||!unchanged||!oldSafe||oldMoved<.1)throw Error('Ring wall did not protect actual car shell '+JSON.stringify(ringDrive));
  window.removeEventListener('luxcity:car-impact',cb);hidden.forEach(o=>o.visible=true);
  return {ringDrive,shots,driverHidden,exitVisible,frontSpawn,frontRest,frontLost,rearSpawn,rearRest,rearLost,indexBefore,indexDamaged,indexRepaired,repairFx,baseline,damaged,repaired,changed,frontState,frontCondition,bothState,bothCondition,bothSignature,changedBoth,storedBoth,rearStopped,reverseMax,rearImpact:impacts[1],stored:stored.bodyDamage71,stoppedBeforeObstacle,impact:impacts[0],maxSpeed,budgetBefore,budgetAfter,boxBefore:boxBefore.getSize(new T.Vector3()).toArray(),boxAfter:boxAfter.getSize(new T.Vector3()).toArray(),groundBefore:boxBefore.min.y,groundAfter:boxAfter.min.y,small,full,cash0,afterSmall,afterFull,activeRestored,colliderUnchanged,fallbackBefore,fallbackClean,fallbackRestored,sameModelIndependent,isolatedGeometries,twinBefore,twinAfter,twinPaintUnaffected,purchasePrice:v.purchasePrice,energy:v.energy,avatar:W.player.userData.avatarMale71};
 }""")
 for k,data in result.pop('shots').items():(OUT/f'{suffix}-car-{k}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 result['avatar']=shots
 print(suffix,json.dumps(result),flush=True)
 assert not [p for p in problems if 'Shader Error' in p or 'VALIDATE_STATUS' in p],problems
 assert result['frontSpawn']['total']>=5 and result['frontSpawn']['sparks']>=6,result
 assert result['frontRest']['settled']==result['frontRest']['total'] and result['frontRest']['settled']>=5 and result['frontRest']['sparks']==0,result
 assert all(abs(p['lowest']-p['surface'])<.002 for p in result['frontRest']['parts']),result
 assert result['rearSpawn']['spawnCount']>result['frontSpawn']['spawnCount'] and result['rearRest']['settled']==result['rearRest']['total'] and result['rearRest']['total']<=14,result
 assert result['frontLost']>20 and result['rearLost']>result['frontLost'] and result['indexBefore']!=result['indexDamaged'] and result['indexBefore']==result['indexRepaired'],result
 assert result['repairFx']['total']==result['repairFx']['sparks']==0,result
 assert result['changed']>100 and result['baseline']!=result['damaged'] and result['baseline']==result['repaired']
 assert result['groundAfter']>=result['groundBefore']-.025 and result['colliderUnchanged'] and result['stoppedBeforeObstacle']
 assert result['frontState']['front']>.15 and result['frontState']['rear']==0 and result['stored']==result['frontState']
 assert result['rearStopped'] and result['rearImpact']['reverse'] and result['bothState']['rear']>.10 and result['bothState']['front']==result['frontState']['front'] and result['storedBoth']==result['bothState']
 assert result['changedBoth']>result['changed'] and result['bothSignature']!=result['damaged']
 assert result['fallbackBefore']!=result['fallbackClean'] and result['fallbackRestored']==result['fallbackClean']
 assert result['sameModelIndependent'] and result['isolatedGeometries']>0 and result['twinBefore']==result['twinAfter'] and result['twinPaintUnaffected']
 assert result['afterSmall']['damage']==result['bothState'] and result['afterSmall']['condition']>result['bothCondition']
 assert result['afterFull']['condition']==100 and result['afterFull']['damage'] is None and result['activeRestored']
 assert result['cash0']-result['small']['cost']==result['afterSmall']['cash'] and result['afterSmall']['cash']-result['full']['cost']==result['afterFull']['cash']
 assert result['budgetAfter']['calls']<=result['budgetBefore']['calls']+2 and result['budgetAfter']['tri']==result['budgetBefore']['tri']
 assert result['driverHidden'] and result['exitVisible']
 assert result['avatar']['realState']=='ready' and result['avatar']['bones']>=45 and result['avatar']['calls']<=12 and result['avatar']['walk']['armBefore']!=result['avatar']['walk']['armAfter'] and result['avatar']['walk']['legBefore']!=result['avatar']['walk']['legAfter'],result['avatar']
 assert result['avatar']['colors']=={'shirt':'365f86','pants':'263746','skin':'bd8969'}
 assert result['avatar']['male'] and result['avatar']['face'] and result['avatar']['walk']['distance']>.1 and abs(result['avatar']['walk']['leg'])>.05 and result['purchasePrice']==52900
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  a=run(browser,mobile);report['touch' if mobile else 'desktop']=a
 report['missingPart']=run(browser,False,fail=True)
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
