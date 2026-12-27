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
BASE=Path(os.environ['LUX_ARCH_BASE'])
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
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
   names={'index.html','emergency-v501.js','fire-station-premium-v950.js'}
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
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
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
 # First sample after ordinary traffic initialization and actual city ticks.
 if not previous:
  page.wait_for_function("!!LuxFirePremium950.accessPath114&&!!LuxEmergency501.fireRoadPlan114",timeout=30000)
  routePlans=page.evaluate("""()=>{const W=LuxWorld,R=LuxRoadNetwork1200,G=LuxFirePremium950,E=LuxEmergency501,C=LuxCollision500,T=W.THREE,engine=E.fleet.Feuerwehr;
    const spots=[[0,-260],[0,-180],[0,-72],[0,72],[0,180],[0,260],[-125,-205],[-125,-70],[-125,70],[-125,205],[125,-205],[125,-70],[125,70],[125,205],[-145,-135],[-70,-135],[70,-135],[145,-135],[-145,135],[-70,135],[70,135],[145,135]];
    const meshes=R.root.children.filter(n=>n.isMesh&&W.roadSurfaceMaterials.includes(n.material)).concat(G.roadSegs,G.accessJoins114,[G.apron,G.junction]);W.scene.updateMatrixWorld(true);const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();ray.far=5;
    function paved(x,z){origin.set(x,3,z);ray.set(origin,down);const h=ray.intersectObjects(meshes,false)[0];return h?Math.abs(h.point.y)<.2:false}
    window.__pavedRoad114=paved;
    const values=[];for(const p of spots){const plan=E.fireRoadPlan114(engine,{x:p[0],z:p[1]});if(!plan){values.push({spot:p,valid:false});continue}let tests=0,miss=[],staticHits=0,sideMiss=0,sideMisses=[];for(let i=1;i<plan.points.length;i++){let a=plan.points[i-1],b=plan.points[i],d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/1.35)),ux=(b.x-a.x)/(d||1),uz=(b.z-a.z)/(d||1);for(let j=0;j<=n;j++){let t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;tests++;if(!paved(x,z))miss.push([x,z]);if(!paved(x-uz*1.35,z+ux*1.35)||!paved(x+uz*1.35,z-ux*1.35)){sideMiss++;sideMisses.push([x,z])}if(C.blockedStatic(x,z,1.05))staticHits++}}values.push({spot:p,valid:true,target:plan.target,fromOffset:plan.actual.fromOffset,toOffset:plan.actual.toOffset,distance:plan.actual.distance,routePoints:plan.points.length,tests,miss,sideMiss,sideMisses,staticHits,core:plan.actual.points})}
    return{meshCount:meshes.length,values,access:G.accessPath114,junctions:R.junctions}}""")
  print('planned actual paved routes',mobile,[(q['spot'],q['valid'],len(q.get('miss',[])),q.get('sideMiss'),q.get('staticHits'))for q in routePlans['values']],flush=True)
 else:routePlans=None

 print('initial no-tick fleet',page.evaluate("Object.values(LuxEmergency501.fleet).map(f=>[f.job,f.v.position.toArray(),f.state,!!f.v.userData.route])"),flush=True)
 print('world tick probe',page.evaluate("()=>{const t=performance.now();window.__testStep87(.03,t,false);return performance.now()-t}"),flush=True)
 result=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500;let stamp=performance.now()+1000;
 W.player.position.set(0,0,45);LuxLife.state.hour=12;LuxLife.state.minute=0;
 const ticks=(n)=>{for(let i=0;i<n;i++)window.__testStep87(.03,stamp+=30,false)};
 ticks(10);
 const fleet=()=>Object.fromEntries(Object.entries(E.fleet).map(([k,f])=>[k,{base:{...f.base},gate:{...f.gate},p:f.v.position.toArray(),rot:f.v.rotation.y,state:f.state,visible:f.v.visible,distance:Math.hypot(f.v.position.x-f.base.x,f.v.position.z-f.base.z),ordinaryRoute:Array.isArray(f.v.userData.route),speed:f.v.userData.speedNow??null,inTraffic:W.cars.includes(f.v),staticAtBase:C.blockedStatic(f.base.x,f.base.z,1.05),parking:LuxAIParking760.managed.includes(f.v)}]));
 const digest=x=>{let s=JSON.stringify(x),a=2166136261,b=1732584193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b^s.charCodeAt(i),1597334677)>>>0}return [s.length,a,b]};const ordinary=()=>W.cars.map((v,i)=>({i,emergency:!!v.userData.emergency500,bus:!!v.userData.bus470,garbage:!!v.userData.garbage510,delivery:!!v.userData.delivery510,route:v.userData.route?digest(v.userData.route):null,managed:LuxAIParking760.managed.includes(v)})).filter(a=>!a.emergency);
 const world={houses:W.houseSites,buildings:LuxCityServices.buildings,colliders:C.boxes(),roads:LuxRoadNetwork1200.roadPaths,traffic:LuxRoadNetwork1200.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r)};
 const state={fleet:fleet(),ordinary:ordinary(),world:Object.fromEntries(Object.entries(world).map(([k,v])=>[k,digest(v)])),stats:JSON.parse(JSON.stringify(E.stats)),oldStored:localStorage.getItem('luxcity_emergency_v438')};return state}""")
 result['routePlans']=routePlans
 print("initial fleet sampled",flush=True)
 mode='touch' if mobile else 'desktop';tag=('before' if previous else 'after')
 def shot(name,expr):
  data=page.evaluate(expr);(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 # Actual render of the real station from the front. Dynamic objects remain
 # visible and the active engine is never positioned by the test.
 shot('station',"""()=>{const W=LuxWorld;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.position.set(218,5.2,133);W.camera.lookAt(210,1.8,113);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""")
 if True:
  print('station screenshot ready',flush=True)
  # Force actual late-assignment timer by adding one inert temporary ordinary
  # object; no production settings, real records, or external traffic.
  page.evaluate("""()=>{const W=LuxWorld;let dummy=new W.THREE.Group();dummy.userData={halfW:1.04,halfL:2.2,r:2.45};dummy.position.set(4000,0,4000);W.cars.push(dummy);window.__lateOrdinary113=dummy}""")
  page.wait_for_function("Array.isArray(window.__lateOrdinary113?.userData.route)",timeout=7000)
  result['late']=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501;let d=window.__lateOrdinary113;const out={ordinaryAssigned:Array.isArray(d.userData.route),fleets:Object.values(E.fleet).map(f=>({job:f.job,route:Array.isArray(f.v.userData.route),distance:Math.hypot(f.v.position.x-f.base.x,f.v.position.z-f.base.z)}))};W.cars.splice(W.cars.indexOf(d),1);delete window.__lateOrdinary113;return out}""")
  print("late assignment sampled",flush=True)
  # Actual full-world dispatch with deterministic fictional incident. Keep
  # the real dispatch controller, ordinary road drivers, collision checks.
  result['dispatch']=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,f=E.fleet.Feuerwehr;W.player.position.set(0,0,45);
  const old=Math.random;Math.random=()=>.37;const m=E.dispatch('Feuerwehr');Math.random=old;if(!m)throw Error('Dispatch not available');let stamp=performance.now()+1000,maxStep=0,maxHorizontalStep=0,dist=0,stuck=0,lastIdx=-1,frames=0,stops=0,path=[],blocked=[],intrusions=0,badGeneric=false;
  const from=f.v.position.toArray(),route=f.route.map(q=>({...q}));
  // Existing real player and parked car become independent physical obstacles
  // on the actual route, not a replaced custom route.
  const safety=LuxRoadSafety73,PC=LuxPlayerCar840.car,player=W.player,guard={};PC.visible=false;player.visible=true;
  const walkPoint=route[3];player.position.set(walkPoint.x,0,walkPoint.z);let minWalk=Infinity,walkTouched=false,walkStill=0,walkMoved=0,playerMoved=false;
  for(let i=0;i<160;i++){const p=f.v.position.clone();window.__testStep87(.03,stamp+=30,false);const d=Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z);walkMoved+=d;if(i>=100&&d<1e-8)walkStill++;minWalk=Math.min(minWalk,Math.hypot(player.position.x-f.v.position.x,player.position.z-f.v.position.z));walkTouched||=safety.containsPoint(f.v,player.position.x,player.position.z,.40);playerMoved||=Math.hypot(player.position.x-walkPoint.x,player.position.z-walkPoint.z)>1e-8}
  guard.walk={minDistance:minWalk,touched:walkTouched,stationaryTicks:walkStill,moved:walkMoved,playerMoved,stop:f.v.position.toArray(),speed:f.v.userData.speedNow};
  player.position.set(0,0,45);const carPoint=route.find(p=>p.x<171&&p.z>134.9);if(!carPoint)throw Error('Missing actual route parking fixture');PC.visible=true;PC.position.set(carPoint.x,0,carPoint.z);PC.rotation.y=Math.PI/2;
  let minCar=Infinity,carStill=0,carMoved=0,carOverlap=false,playerCarMoved=false;
  // Actual oriented rectangle separating axes, used only to detect overlap.
  function overlaps(a,b){const ua=a.userData,ub=b.userData,ah=[ua.halfW*Math.abs(a.scale.x),ua.halfL*Math.abs(a.scale.z)],bh=[ub.halfW*Math.abs(b.scale.x),ub.halfL*Math.abs(b.scale.z)],a0=[Math.cos(a.rotation.y),-Math.sin(a.rotation.y)],a1=[Math.sin(a.rotation.y),Math.cos(a.rotation.y)],b0=[Math.cos(b.rotation.y),-Math.sin(b.rotation.y)],b1=[Math.sin(b.rotation.y),Math.cos(b.rotation.y)],dot=(u,v)=>u[0]*v[0]+u[1]*v[1],d=[a.position.x-b.position.x,a.position.z-b.position.z];return [a0,a1,b0,b1].every(ax=>Math.abs(dot(d,ax))<ah[0]*Math.abs(dot(ax,a0))+ah[1]*Math.abs(dot(ax,a1))+bh[0]*Math.abs(dot(ax,b0))+bh[1]*Math.abs(dot(ax,b1))-.01)}
  for(let i=0;i<450;i++){const p=f.v.position.clone();window.__testStep87(.03,stamp+=30,false);const d=Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z);carMoved+=d;if(i>=390&&d<1e-8)carStill++;minCar=Math.min(minCar,Math.hypot(PC.position.x-f.v.position.x,PC.position.z-f.v.position.z));carOverlap||=overlaps(f.v,PC);playerCarMoved||=Math.hypot(PC.position.x-carPoint.x,PC.position.z-carPoint.z)>1e-8}
  guard.parked={minDistance:minCar,overlap:carOverlap,stationaryTicks:carStill,moved:carMoved,playerCarMoved,stop:f.v.position.toArray(),speed:f.v.userData.speedNow};PC.visible=false;
  const restart=f.v.position.clone(),roadProof={samples:0,miss:[]};for(let i=0;i<1800&&f.state==='out';i++){const p=f.v.position.clone();window.__testStep87(.03,stamp+=30,false);const d=p.distanceTo(f.v.position);if(d<.000001&&lastIdx===f.idx)stuck++;else stuck=0;lastIdx=f.idx;maxStep=Math.max(maxStep,d);maxHorizontalStep=Math.max(maxHorizontalStep,Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z));dist+=d;frames++;if(f.v.userData.route)badGeneric=true;if(d>0&&C.blockedStatic(f.v.position.x,f.v.position.z,1.05))intrusions++;if(i%10===0&&window.__pavedRoad114){roadProof.samples++;if(!window.__pavedRoad114(f.v.position.x,f.v.position.z))roadProof.miss.push(f.v.position.toArray())}if(i%50===0)path.push({i,index:f.idx,p:f.v.position.toArray(),state:f.state,speed:f.v.userData.speedNow});if(stuck>90){blocked.push({i,idx:f.idx,p:f.v.position.toArray(),next:f.route[f.idx+1],state:f.state});break}}
  return{from,target:[m.x,m.z],route,to:f.v.position.toArray(),state:f.state,frames,dist:dist+guard.walk.moved+guard.parked.moved,remainingDistance:dist,resumed:f.v.position.distanceTo(restart)>10,guard,roadProof,maxStep,maxHorizontalStep,badGeneric,intrusions,blocked,path,status:m.status,visible:f.v.visible,nearActive:E.nearActive(f.v.position.x,f.v.position.z,3)}}""")
  print('dispatch',mode,{k:v for k,v in result['dispatch'].items() if k not in ['route','path']},flush=True)
  shot('dispatch',"""()=>{const W=LuxWorld,f=LuxEmergency501.fleet.Feuerwehr;W.camera.position.set(79,6.0,145);W.camera.lookAt(70,1.4,132);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""")
  if result['dispatch']['state']=='scene':
   result['return']=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,f=E.fleet.Feuerwehr,m=f.mission;let stamp=performance.now()+1000,maxStep=0,maxHorizontalStep=0,dist=0,stuck=0,lastIdx=-1,frames=0,blocked=[],path=[],intrusions=0,badGeneric=false;const from=f.v.position.toArray();f.wait=Date.now()-1;window.__testStep87(.03,stamp+=30,false);const route=f.route.map(q=>({...q}));for(let i=0;i<1800&&f.state==='return';i++){const p=f.v.position.clone();window.__testStep87(.03,stamp+=30,false);const d=p.distanceTo(f.v.position);if(d<.000001&&lastIdx===f.idx)stuck++;else stuck=0;lastIdx=f.idx;maxStep=Math.max(maxStep,d);maxHorizontalStep=Math.max(maxHorizontalStep,Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z));dist+=d;frames++;if(f.v.userData.route)badGeneric=true;if(d>0&&C.blockedStatic(f.v.position.x,f.v.position.z,1.05))intrusions++;if(i%50===0)path.push({i,index:f.idx,p:f.v.position.toArray(),state:f.state,speed:f.v.userData.speedNow});if(stuck>90){blocked.push({i,idx:f.idx,p:f.v.position.toArray(),next:f.route[f.idx+1],state:f.state});break}};for(let i=0;i<120;i++)window.__testStep87(.03,stamp+=30,false);return{from,to:f.v.position.toArray(),route,base:{...f.base},state:f.state,frames,dist,maxStep,maxHorizontalStep,badGeneric,intrusions,blocked,path,rot:f.v.rotation.y,missionActive:m.active,status:m.status,visible:f.v.visible,speed:f.v.userData.speedNow,markerRemoved:m.marker===null,stats:JSON.parse(JSON.stringify(E.stats)),oldStored:localStorage.getItem('luxcity_emergency_v438'),otherFleet:Object.values(E.fleet).filter(g=>g!==f).map(g=>({job:g.job,state:g.state,distance:Math.hypot(g.v.position.x-g.base.x,g.v.position.z-g.base.z),route:!!g.v.userData.route}))}}""")
   print('return',mode,{k:v for k,v in result['return'].items() if k not in ['route','path']},flush=True)
   shot('return-station',"""()=>{const W=LuxWorld;W.camera.position.set(218,5.2,133);W.camera.lookAt(210,1.8,113);W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""")
   if not previous:
    result['second']=page.evaluate("""()=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,f=E.fleet.Feuerwehr;W.player.position.set(0,0,72);const old=Math.random;Math.random=()=>0;const m=E.dispatch('Feuerwehr');Math.random=old;if(!m)return{ok:false};W.player.position.set(16,0,72);let stamp=performance.now()+1000,frames=0,miss=[],blocked=0,dist=0,samples=0;const path=f.route.map(q=>({...q}));function tick(){let before=f.v.position.clone();window.__testStep87(.03,stamp+=30,false);dist+=Math.hypot(f.v.position.x-before.x,f.v.position.z-before.z);frames++;if(frames%10===0){samples++;if(!window.__pavedRoad114(f.v.position.x,f.v.position.z))miss.push(f.v.position.toArray());if(C.blockedStatic(f.v.position.x,f.v.position.z,1.05))blocked++}}
    for(let i=0;i<2700&&f.state==='out';i++)tick();const arrived=f.state==='scene',at=f.v.position.toArray();if(arrived){f.wait=Date.now()-1;tick();for(let i=0;i<2700&&f.state==='return';i++)tick()}return{ok:true,arrived,at,target:[m.x,m.z],state:f.state,back:f.v.position.toArray(),distance:dist,frames,miss,blocked,samples,route:path};}""")
    print('second full actual route',mode,{k:v for k,v in result['second'].items() if k!='route'},flush=True)

 (OUT/f'{mode}-{tag}-raw.json').write_text(json.dumps(result,indent=2))
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True);report[kind]={'before':before,'after':after}
  print('fleet',kind,'old',before['fleet'],'new',after['fleet'],flush=True)
  # Save diagnosis even when any route fails, then reject release.
  assert all(f['distance']<.00001 and not f['ordinaryRoute'] and not f['parking'] and f['visible'] and f['inTraffic'] and f['speed']==0 for f in after['fleet'].values()),after['fleet']
  assert all(f['distance']<.00001 and not f['ordinaryRoute'] for f in before['fleet'].values()),before['fleet']
  assert after['stats']=={'completed':{'Polizist':2,'Feuerwehr':4,'Rettungsdienst':1},'total':7} and before['stats']==after['stats'] and before['oldStored']==after['oldStored'];assert before['world']==after['world'],'static world changed';assert before['ordinary']==after['ordinary'],'ordinary route ownership changed'
  assert after['late']['ordinaryAssigned'] and all(not f['route'] and f['distance']<.00001 for f in after['late']['fleets'])
  plan=after['routePlans'];assert len(plan['values'])==22
  assert all(q['valid'] and not q['miss'] and q['sideMiss']==0 and q['staticHits']==0 for q in plan['values']),[(q['spot'],q['valid'],q.get('miss',[])[:5],q.get('sideMiss'),q.get('staticHits'))for q in plan['values']]
  assert abs(after['dispatch']['target'][1]-before['dispatch']['target'][1])>3 and after['dispatch']['roadProof']['samples']>20 and not after['dispatch']['roadProof']['miss']
  v2=after['second'];assert v2['ok'] and v2['arrived'] and v2['state']=='base' and not v2['miss'] and not v2['blocked'] and v2['distance']>300 and v2['samples']>80,v2
  o=after['dispatch'];assert o['state']=='scene' and not o['badGeneric'] and o['intrusions']==0 and o['dist']>100 and o['maxHorizontalStep']<.277 and o['maxStep']<.282 and o['nearActive'] and o['visible'] and o['resumed'] and o['guard']['walk']['stationaryTicks']>=50 and not o['guard']['walk']['touched'] and not o['guard']['walk']['playerMoved'] and o['guard']['parked']['stationaryTicks']>=50 and not o['guard']['parked']['overlap'] and not o['guard']['parked']['playerCarMoved'] and o['guard']['parked']['moved']>10 and o['guard']['parked']['speed']==0,o
  v=after['return'];assert v['state']=='base' and not v['badGeneric'] and v['intrusions']==0 and v['dist']>100 and v['maxHorizontalStep']<.7 and v['maxStep']<.71 and v['visible'] and v['speed']==0 and v['markerRemoved'] and not v['missionActive'] and v['stats']==after['stats'] and v['oldStored']==after['oldStored'],v
  assert abs(v['to'][0]-v['base']['x'])<1e-8 and abs(v['to'][2]-v['base']['z'])<1e-8 and abs(v['rot']-3.141592653589793)<1e-8 and all(g['distance']<1e-8 and not g['route'] and g['state']=='base' for g in v['otherFleet']),v
 browser.close();(OUT/'emergency-road-qa.json').write_text(json.dumps(report,indent=2))
