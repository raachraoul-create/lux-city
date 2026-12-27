"""Actual curved-road fire response with real paved surface rays and full world ticks."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=ROOT
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False):
 print("BROWSER MODE",mobile,previous,flush=True)
 weather_case={"weather_code":0,"cloud_cover":8,"temperature_2m":12,"precipitation":0,"rain":0,"snowfall":0,"wind_speed_10m":8}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':weather_case},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'index.html','emergency-v501.js','streetscape-v11570.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 print('game-ready',flush=True)
 for attempt in range(3):
  try:
   if page.locator('#civAlias74').is_visible():break
   page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
   page.locator('#civAlias74').wait_for(state='visible',timeout=65000);break
  except Exception:
   print('ui retry',attempt, 'save visible',page.locator('#saveChar660').is_visible(),'problems',problems,flush=True)
   page.screenshot(path=str(OUT/f'ui-retry-{attempt}.png'))
 page.locator('#civAlias74').wait_for(state='visible',timeout=30000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 page.wait_for_function("!!LuxFirePremium950?.root&&!!LuxInteriors530?.rooms?.fire&&LuxFirePremium950.fireEngine===LuxEmergency501?.fleet?.Feuerwehr?.v",timeout=50000)
 page.wait_for_function("!!LuxFirePremium950.staticBatch112?.merged",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)

 page.wait_for_function("!!window.LuxTrafficLanes1200&&!!window.LuxAIParking760&&!!window.LuxEmergencyVehicles980",timeout=30000)
 print("all modules ready",flush=True)



 if not previous:page.wait_for_function("!!window.LuxEmergencyAccess115",timeout=60000)
 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 page.wait_for_function("!!window.LuxEmergencyTraffic118&&!!window.LuxAudio840&&!!LuxEmergency501.fleet.Feuerwehr.v.userData.fireLights117&&!!LuxEmergency501.fleet.Polizist.v.userData.blueLights117&&!!LuxEmergency501.fleet.Rettungsdienst.v.userData.blueLights117",timeout=65000)
 result=page.evaluate("""async()=>{const W=LuxWorld,E=LuxEmergency501,H=LuxEmergencyTraffic118,R=LuxRoadNetwork1200,S=LuxRoadSafety73,C=LuxCollision500,P=LuxPlayerCar840.car,T=W.THREE,originalCars=W.cars.slice(),originalNPCs=W.npcs.slice(),originalVisibility=originalCars.map(o=>[o,o.visible]);const {fractionForVehicle,envelope}=await import('./traffic-safety-v11573.js?b=20261227v118');const road=R.roadPaths.find(x=>x.name==='hauptstrasse');let i0=road.pts.findIndex(p=>p[1]>15),points=road.pts.slice(i0,i0+20).map(p=>({x:p[0],z:p[1]}));let f=E.fleet.Polizist, m;W.player.position.set(0,0,-180);let old=Math.random;Math.random=()=>0;m=E.dispatch(f.job);Math.random=old;if(!m)return{ok:false,why:'dispatch failed'};const car1=W.cars.find(v=>!v.userData.emergency500&&!v.userData.bus470&&!v.userData.dailyActivity880&&!v.userData.parkingManaged760&&v.userData.route),car2=W.cars.find(v=>v!==car1&&!v.userData.emergency500&&!v.userData.bus470&&!v.userData.dailyActivity880&&!v.userData.parkingManaged760&&v.userData.route);if(!car1||!car2)return{ok:false,why:'real cars missing'};const npc=W.npcs.find(n=>n.userData.route);if(!npc)return{ok:false,why:'real NPC missing'};const snapshots=[car1,car2,npc].map(o=>({o,p:o.position.clone(),yaw:o.rotation.y,visible:o.visible,u:{...o.userData}}));const heroPos=P.position.clone(),heroVisible=P.visible,playerPos=W.player.position.clone();P.visible=false;W.player.position.set(-450,0,-450);LuxLife.state.hour=12;let ts=performance.now()+1000;
 function routeAt(n,side=0){const p=points[n],q=H.projection(R,p.x,p.z);return [p.x+q.dz*side,p.z-q.dx*side];}
 function place(o,n,side,reverse=false){const a=routeAt(n,side),b=routeAt(n+(reverse?-1:1),side);o.position.set(a[0],0,a[1]);o.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI;o.visible=true;}
 function setCar(o,n,side,reverse=false){place(o,n,side,reverse);const range=reverse?[n,n-1,n-2,n-3,1]:[n,n+1,n+2,n+3,points.length-1];o.userData.route=range.map(k=>routeAt(k,side));o.userData.routeIndex=0;o.userData.densityIndex=0;o.userData.speedNow=0;o.userData.baseSpeed=4;delete o.userData.staticBlockUntil;}
 function resetEmergency(n=0){f.state='out';f.mission=m;m.active=true;f.route=points;f.idx=n;place(f.v,n,0);f.v.userData.speedNow=0;}
 // Real rendered pavement meshes, not a ray against a guessed grid.
 const roadMeshes=R.root.children.filter(n=>n.isMesh&&W.roadSurfaceMaterials.includes(n.material)),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);W.scene.updateMatrixWorld(true);function paved(x,z){ray.set(new T.Vector3(x,3,z),down);ray.far=5;return !!ray.intersectObjects(roadMeshes,false).length;}
 const probe=(v,o)=>fractionForVehicle(v,o,v.position.x,v.position.z,v.rotation.y)===0;
 let frameCount=0,maxSpeed=0,contact=0,off=0,cornerOff=0,staticHits=0,minGap=Infinity,yielded=0,resumed=0;function step(){window.__testStep87(.03,ts+=30,false);frameCount++;maxSpeed=Math.max(maxSpeed,f.v.userData.speedNow||0);if(probe(f.v,car1)||probe(f.v,car2))contact++;if(frameCount%5===0){for(const v of [f.v,car1,car2])if(v.visible){if(!paved(v.position.x,v.position.z))off++;const e=envelope(v),a=v.rotation.y,c=Math.cos(a),s=Math.sin(a);for(const xx of [-e.hx,e.hx])for(const zz of [-e.hz,e.hz])if(!paved(v.position.x+xx*c+zz*s,v.position.z-xx*s+zz*c))cornerOff++;}}if(C.blockedStatic(f.v.position.x,f.v.position.z,1.05))staticHits++;minGap=Math.min(minGap,Math.hypot(f.v.position.x-car1.position.x,f.v.position.z-car1.position.z),Math.hypot(f.v.position.x-car2.position.x,f.v.position.z-car2.position.z));if(car1.userData.emergencyYield118||car2.userData.emergencyYield118)yielded++;if(!car1.userData.emergencyYield118&&car1.userData.speedNow>.5)resumed++;}
 // Restrict only this controlled fixture to the same actual existing car objects;
 // natural full-network dispatch is checked in the separate service regression.
 W.cars.splice(0,W.cars.length,...Object.values(E.fleet).map(a=>a.v),car1,car2);W.npcs.splice(0,W.npcs.length);
 resetEmergency();setCar(car1,4,-2.1);setCar(car2,7,2.1,true);const start1=H.projection(R,car1.position.x,car1.position.z).signed,start2=H.projection(R,car2.position.x,car2.position.z).signed;let max1=Math.abs(start1),max2=Math.abs(start2),passed=false,passImage=null;for(let j=0;j<600&&f.state==='out';j++){step();max1=Math.max(max1,Math.abs(H.projection(R,car1.position.x,car1.position.z).signed));max2=Math.max(max2,Math.abs(H.projection(R,car2.position.x,car2.position.z).signed));if(f.v.position.z>car1.position.z+4&&f.v.position.z>car2.position.z+4){if(!passed){for(const o of originalCars)if(!W.cars.includes(o))o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.position.set(f.v.position.x+9,13,f.v.position.z+7);W.camera.lookAt(f.v.position.x,0,f.v.position.z-7);W.renderer.render(W.scene,W.camera);passImage=W.renderer.domElement.toDataURL();}passed=true;}if(passed&&resumed>15)break;}
 const pass={passed,contact,off,cornerOff,staticHits,minGap,yielded,resumed,maxSpeed,max1,max2,start1,start2,frames:frameCount,vehicleZ:f.v.position.z,cars:[car1.position.toArray(),car2.position.toArray()],idx:f.idx};
 // The actual loaded city bus remains on its real opposing paved side. In
 // this controlled encounter only, its current route buffer is held at its
 // placement (the full natural bus route is exercised independently).
 const bus=LuxCityActivity570.bus,br=LuxCityActivity570.route,br0=br.slice(),bp=bus.position.clone(),by=bus.rotation.y,bvis=bus.visible,bu={...bus.userData};W.cars.splice(0,W.cars.length,...Object.values(E.fleet).map(a=>a.v),bus);resetEmergency();place(bus,6,2.35,true);const fixed={x:bus.position.x,z:bus.position.z};br.splice(0,br.length,...Array.from({length:Math.max(20,br0.length)},()=>({...fixed})));let busPassed=false,busContact=0,busOff=0,busMin=Infinity,maxOwnOffset=0,busImage=null;
 for(let j=0;j<320&&f.state==='out';j++){window.__testStep87(.03,ts+=30,false);if(probe(f.v,bus))busContact++;busMin=Math.min(busMin,Math.hypot(f.v.position.x-bus.position.x,f.v.position.z-bus.position.z));maxOwnOffset=Math.max(maxOwnOffset,Math.abs(H.projection(R,f.v.position.x,f.v.position.z)?.signed||0));if(j%5===0){const e=envelope(f.v),c=Math.cos(f.v.rotation.y),s=Math.sin(f.v.rotation.y);for(const xx of [-e.hx,e.hx])for(const zz of [-e.hz,e.hz])if(!paved(f.v.position.x+xx*c+zz*s,f.v.position.z-xx*s+zz*c))busOff++;}if(f.v.position.z>bus.position.z+6){busPassed=true;for(const o of originalCars)if(!W.cars.includes(o))o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.position.set(f.v.position.x+8,12,f.v.position.z+8);W.camera.lookAt(f.v.position.x,0,f.v.position.z-7);W.renderer.render(W.scene,W.camera);busImage=W.renderer.domElement.toDataURL();break;}}
 const wideBus={passed:busPassed,contact:busContact,cornerOff:busOff,minGap:busMin,maxOwnOffset};br.splice(0,br.length,...br0);bus.position.copy(bp);bus.rotation.y=by;bus.visible=bvis;bus.userData=bu;W.cars.splice(0,W.cars.length,...Object.values(E.fleet).map(a=>a.v),car1,car2);
 // The same real meshes now present an unavailable gap: the response must stop.
 resetEmergency();place(car1,3,0);delete car1.userData.route;car1.userData.speedNow=0;place(car2,points.length-2,-2.6);delete car2.userData.route;car2.userData.speedNow=0;let still=0,blockedTouch=0;const blockStart=car1.position.clone();for(let j=0;j<260;j++){const p=f.v.position.clone();window.__testStep87(.03,ts+=30,false);if(j>=200&&p.distanceTo(f.v.position)<1e-8)still++;if(probe(f.v,car1))blockedTouch++;}const before=f.v.position.clone(),blockMove=Math.hypot(blockStart.x-car1.position.x,blockStart.z-car1.position.z),blockUnchanged=blockMove<1e-8;place(car1,points.length-3,3.0);for(let j=0;j<80;j++)window.__testStep87(.03,ts+=30,false);const block={still,blockedTouch,blockMove,blockUnchanged,resumed:before.distanceTo(f.v.position),speed:f.v.userData.speedNow};
 // A real NPC is held on the fictional route in this isolated controlled scene.
 resetEmergency();place(car1,points.length-3,3.0);place(car2,points.length-2,-3.0);W.npcs.push(npc);place(npc,3,0);delete npc.userData.route;npc.userData.customer740=true;let npcStill=0,npcTouch=0;for(let j=0;j<170;j++){const p=f.v.position.clone();window.__testStep87(.03,ts+=30,false);if(j>=110&&p.distanceTo(f.v.position)<1e-8)npcStill++;if(S.containsPoint(f.v,npc.position.x,npc.position.z,.44))npcTouch++;}const npcBefore=f.v.position.clone();place(npc,7,5.8);for(let j=0;j<80;j++)window.__testStep87(.03,ts+=30,false);const ped={still:npcStill,touch:npcTouch,resumed:npcBefore.distanceTo(f.v.position)};
 f.mission.active=false;f.state='base';f.mission=null;W.cars.splice(0,W.cars.length,...originalCars);W.npcs.splice(0,W.npcs.length,...originalNPCs);for(const x of snapshots){x.o.position.copy(x.p);x.o.rotation.y=x.yaw;x.o.visible=x.visible;x.o.userData=x.u;}P.position.copy(heroPos);P.visible=heroVisible;W.player.position.copy(playerPos);for(const [o,visible] of originalVisibility)o.visible=visible;return{ok:true,pass,wideBus,passImage,busImage,block,ped,meshCount:roadMeshes.length,restoredActors:W.cars.length===originalCars.length&&W.npcs.length===originalNPCs.length};}""")
 for k in ['passImage','busImage']:
  data=result.pop(k,None)
  if data:(OUT/f'{mode}-{k}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 print('actual encounters',mode,result,flush=True);(OUT/f'{mode}-encounters.json').write_text(json.dumps(result,indent=2)); assert result['ok'] and result['restoredActors']; p=result['pass'];assert p['passed'] and p['contact']==0 and p['off']==0 and p['cornerOff']==0 and p['staticHits']==0 and p['yielded']>0 and p['resumed']>0 and p['max1']>abs(p['start1'])+.1 and p['max2']>abs(p['start2'])+.1 and p['maxSpeed']>9.2,p
 q=result['wideBus'];assert q['passed'] and q['contact']==0 and q['cornerOff']==0 and q['maxOwnOffset']>.4,q
 b=result['block'];assert b['still']>=50 and b['blockedTouch']==0 and b['blockUnchanged'] and b['resumed']>1,b
 b=result['ped'];assert b['still']>=50 and b['touch']==0 and b['resumed']>1,b
 assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';report[kind]=run(browser,mobile)
 browser.close();(OUT/'emergency-traffic-v118-encounters-qa.json').write_text(json.dumps(report,indent=2))
