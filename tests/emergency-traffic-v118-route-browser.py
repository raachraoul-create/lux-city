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
   names={'index.html','emergency-v501.js','streetscape-v11570.js','city-life-v860.js','traffic-lanes-v1140.js','city-activity-v560.js','traffic-safety-v11573.js','municipal-services-v510.js','delivery-service-v510.js','urban-pedestrians-v115101.js','neighborhood-pedestrians-v115100.js','customer-life-v740.js','citizen-life-v880.js','pedestrian-system-v860.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='city-life-v860.js':body=body.replace('function lights(){let ms=Date.now()%22000','function lights(now=Date.now()){let ms=now%22000',1).replace('lights();setInterval(lights,500);','window.__testTrafficLights117=lights;lights();setInterval(lights,500);',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script(f"window.__stressSeed118={int(os.environ.get('LUX_STRESS_SEED',5))}; window.__stressClock118={int(os.environ.get('LUX_STRESS_CLOCK',100000))};")
 page.add_init_script("""(() => {localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=Number(window.__stressSeed118||5);Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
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
 result=page.evaluate("""()=>{const W=LuxWorld,R=LuxRoadNetwork1200,D=LuxDistrict11539,C=LuxCollision500,E=LuxEmergency501,A=window.LuxEmergencyAccess115,S=LuxStreetscape11570,hash=x=>{let s=JSON.stringify(x),a=2166136261,b=1732584193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b^s.charCodeAt(i),1597334677)>>>0}return[s.length,a,b]};
 const world={houses:W.houseSites,buildings:LuxCityServices.buildings,colliders:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),gardens:D.gardens,walkLinks:D.walkLinks,localRoads:W.localAccessRoads,plants:S.plants,shops:LuxMixedUse97.homes,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes};
 const ordinary=W.cars.map((v,i)=>({i,emergency:!!v.userData.emergency500,bus:!!v.userData.bus470,garbage:!!v.userData.garbage510,delivery:!!v.userData.delivery510,route:v.userData.route?hash(v.userData.route):null,managed:LuxAIParking760.managed.includes(v)})).filter(a=>!a.emergency);
 const fleet=Object.fromEntries(Object.entries(E.fleet).map(([k,f])=>[k,{base:{...f.base},gate:{...f.gate},p:f.v.position.toArray(),rot:f.v.rotation.y,state:f.state,visible:f.v.visible,route:!!f.v.userData.route,inTraffic:W.cars.includes(f.v)}]));
 const fire=E.fireRoadPlan114(E.fleet.Feuerwehr,{x:70,z:135});const firePlan=hash(fire),near=q=>[q.a,q.b,q.c,q.d].some(v=>Math.hypot(v[0]-118.71268,v[1]+200.09863)<12||Math.hypot(v[0]+124.90430,v[1]+60.16053)<12);
 return{world:Object.fromEntries(Object.entries(world).map(([k,v])=>[k,hash(v??null)])),ordinary,fleet,firePlan,curbs:{outside:hash(S.margins.curbs.filter(q=>!near(q))),near:S.margins.curbs.filter(near),count:S.margins.curbs.length},stats:JSON.parse(JSON.stringify(E.stats)),oldStored:localStorage.getItem('luxcity_emergency_v438'),candidate:A?{ready:A.ready,rejected:A.rejected,report:A.report?.()}:null} }""")
 def shot(job,variant,prefix):
  data=page.evaluate("""({job,variant})=>{const W=LuxWorld,f=LuxEmergency501.fleet[job];W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();if(variant==='top'){let x=(f.base.x+f.gate.x)/2,z=(f.base.z+f.gate.z)/2;W.camera.position.set(x+4,job==='Polizist'?67:130,z+4);W.camera.lookAt(x,0,z)}else if(variant==='station'){W.camera.position.set(f.base.x+13,6.0,f.base.z+18);W.camera.lookAt(f.base.x,1.6,f.base.z)}else{W.camera.position.set(f.v.position.x+9,4.4,f.v.position.z+10);W.camera.lookAt(f.v.position.x,1.4,f.v.position.z)}W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""",{'job':job,'variant':variant});(OUT/f'{mode}-{tag}-{prefix}-{variant}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 for job,prefix in [('Polizist','police'),('Rettungsdienst','hospital')]:
  shot(job,'top',prefix);shot(job,'station',prefix)
 if not previous:
  page.evaluate('LuxLife.state.hour=12;LuxLife.state.minute=0')
  assert result['candidate']['ready'],result['candidate'];print('actual mounted',mode,result['candidate'],flush=True)
  result['plans']=page.evaluate("""()=>{const A=LuxEmergencyAccess115,W=LuxWorld,R=LuxRoadNetwork1200,D=LuxDistrict11539,C=LuxCollision500,E=LuxEmergency501,T=W.THREE,G=LuxFirePremium950;
 const meshes=R.root.children.filter(n=>n.isMesh&&W.roadSurfaceMaterials.includes(n.material)).concat(A.roadMeshes,G.roadSegs,G.accessJoins114,[G.apron,G.junction]);W.scene.updateMatrixWorld(true);const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),origin=new T.Vector3();ray.far=5;
 function paved(x,z){origin.set(x,3,z);ray.set(origin,down);const h=ray.intersectObjects(meshes,false)[0];return h?Math.abs(h.point.y)<.2:false}
 window.__pavedService115=paved;
 const lanes=A.lanes.map(l=>{let samples=0,miss=[],edges=0,collisions=[],garden=[],maxHeightError=0;for(let i=1;i<l.pts.length;i++){const a=l.pts[i-1],b=l.pts[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/(d||1),uz=(b[1]-a[1])/(d||1);for(const t of[0,.5,1]){const x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;samples++;if(!paved(x,z))miss.push([x,z]);if(!paved(x-uz*1.35,z+ux*1.35)||!paved(x+uz*1.35,z-ux*1.35))edges++;if(C.blockedStatic(x,z,2.38))collisions.push([x,z]);for(const g of D.gardens||[]){const b=g.box;if(b&&Math.abs(x-b.x)<b.hx+2.35&&Math.abs(z-b.z)<b.hz+2.35)garden.push([x,z,b.x,b.z])}}}return{job:l.job,length:l.length,samples,miss,edges,collisions,garden,entry:l.entry}});
 const spots=[[0,-260],[0,-180],[0,-72],[0,72],[0,180],[0,260],[-125,-205],[-125,-70],[-125,70],[-125,205],[125,-205],[125,-70],[125,70],[125,205],[-145,-135],[-70,-135],[70,-135],[145,-135],[-145,135],[-70,135],[70,135],[145,135]];
 const plans=[];for(const l of [...A.lanes,{job:'Feuerwehr'}])for(const p of spots){let plan=l.job==='Feuerwehr'?E.fireRoadPlan114(E.fleet[l.job],{x:p[0],z:p[1]}):E.serviceRoadPlan115(E.fleet[l.job],{x:p[0],z:p[1]});if(!plan){plans.push({job:l.job,spot:p,valid:false});continue}let tests=0,miss=[],edges=0,hits=0;for(let i=1;i<plan.points.length;i++){const a=plan.points[i-1],b=plan.points[i],d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.max(1,Math.ceil(d/1.35)),ux=(b.x-a.x)/(d||1),uz=(b.z-a.z)/(d||1);for(let j=0;j<=n;j++){const t=j/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;tests++;if(!paved(x,z))miss.push([x,z]);if(!paved(x-uz*1.35,z+ux*1.35)||!paved(x+uz*1.35,z-ux*1.35))edges++;if(C.blockedStatic(x,z,1.05))hits++}}plans.push({job:l.job,spot:p,valid:true,target:plan.target,tests,miss,edges,hits})}
 return{lanes,plans,report:A.report(),material:A.roadMeshes.every(m=>m.material===W.roadSurfaceMaterials[0]),sameBase:Object.values(E.fleet).every(f=>Math.hypot(f.v.position.x-f.base.x,f.v.position.z-f.base.z)<.001),colliderCount:C.boxes().length}}""")
  print('lane ray results',mode,[(l['job'],l['samples'],len(l['miss']),l['edges'],len(l['collisions']),len(l['garden']))for l in result['plans']['lanes']],flush=True)
  print('all actual route ray results',mode,[(v['job'],v['spot'],v['valid'],len(v.get('miss',[])),v.get('edges'),v.get('hits'))for v in result['plans']['plans']],flush=True)
  result['fallback']=page.evaluate("""()=>{const A=LuxEmergencyAccess115,E=LuxEmergency501,pre=E.missions.filter(m=>m.active).length;A.ready=false;const police=E.dispatch('Polizist')===false,ems=E.dispatch('Rettungsdienst')===false;A.ready=true;return{police,ems,pre,post:E.missions.filter(m=>m.active).length,restored:!!E.serviceRoadPlan115(E.fleet.Polizist,{x:125,z:-205})}}""")
  result['runs']={}
  for job,target,prefix in [('Polizist',[0,-180],'police'),('Rettungsdienst',[0,72],'hospital'),('Feuerwehr',[70,135],'fire')]:
   run=page.evaluate("""({job,target})=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,R=LuxRoadSafety73,f=E.fleet[job],PC=LuxPlayerCar840.car,player=W.player;W.player.position.set(target[0],0,target[1]);let old=Math.random;Math.random=()=>0;const m=E.dispatch(job);Math.random=old;if(!m)return{ok:false};let t=window.__stressClock118||100000,frames=0,total=0,maxStep=0,intrusions=0,offPavement=[],offsetCorners=0,cornerMiss=[],actorHits=0,npcHits=0,npcContactDetails=[],tickMs=0,samples=0,foreign=false;const route=f.route.map(q=>({...q})),from=f.v.position.toArray(),sideStepsBefore=W.npcs.reduce((sum,p)=>sum+(p.userData.emergencyStepAside118||0),0);
   function step(){const p=f.v.position.clone();window.__testTrafficLights117?.(t);const ts=performance.now();window.__testStep87(.03,t+=30,false);tickMs+=performance.now()-ts;for(const o of W.cars){if(o!==f.v&&o.visible!==false&&Math.hypot(o.position.x-f.v.position.x,o.position.z-f.v.position.z)<9&&overlaps(f.v,o))actorHits++;}for(const o of W.npcs){if(o.visible!==false&&Math.abs(o.position.y||0)<1.5&&R.containsPoint(f.v,o.position.x,o.position.z,.30)){npcHits++;if(npcContactDetails.length<8)npcContactDetails.push({p:o.position.toArray(),v:f.v.position.toArray(),flags:Object.keys(o.userData),route:o.userData.route?.slice(0,3)})}}if(frames%5===0&&Math.abs(f.roadOffset118||0)>.05){let u=f.v.userData,ux=Math.max(.7,Number(u.halfW)||1.05)*Math.abs(f.v.scale.x),uz=Math.max(1.7,Number(u.halfL)||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(f.v.scale.z),cy=Math.cos(f.v.rotation.y),sy=Math.sin(f.v.rotation.y);for(const x of [-ux,ux])for(const z of [-uz,uz]){offsetCorners++;const xx=f.v.position.x+x*cy+z*sy,zz=f.v.position.z-x*sy+z*cy;if(!window.__pavedService115(xx,zz))cornerMiss.push([xx,zz])}}const d=Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z);maxStep=Math.max(maxStep,d);total+=d;frames++;if(d>1e-8&&C.blockedStatic(f.v.position.x,f.v.position.z,1.05))intrusions++;if(f.v.userData.route)foreign=true;if(frames%10===0){samples++;if(!window.__pavedService115(f.v.position.x,f.v.position.z))offPavement.push(f.v.position.toArray())}return d}
   function atDistance(want){let d=0;for(let i=1;i<route.length;i++){d+=Math.hypot(route[i].x-route[i-1].x,route[i].z-route[i-1].z);if(d>=want)return route[i]}return route.at(-1)}
   function overlaps(a,b){const ua=a.userData,ub=b.userData,dims=(v,u)=>[Math.max(.7,Number(u.halfW)||1.05)*Math.abs(v.scale.x),Math.max(1.7,Number(u.halfL)||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(v.scale.z)],ah=dims(a,ua),bh=dims(b,ub),a0=[Math.cos(a.rotation.y),-Math.sin(a.rotation.y)],a1=[Math.sin(a.rotation.y),Math.cos(a.rotation.y)],b0=[Math.cos(b.rotation.y),-Math.sin(b.rotation.y)],b1=[Math.sin(b.rotation.y),Math.cos(b.rotation.y)],dot=(u,v)=>u[0]*v[0]+u[1]*v[1],d=[a.position.x-b.position.x,a.position.z-b.position.z];return[a0,a1,b0,b1].every(ax=>Math.abs(dot(d,ax))<ah[0]*Math.abs(dot(ax,a0))+ah[1]*Math.abs(dot(ax,a1))+bh[0]*Math.abs(dot(ax,b0))+bh[1]*Math.abs(dot(ax,b1))-.01)}
   let guard=null;PC.visible=false;player.visible=true;
   if(job!=='Feuerwehr'){
    const walk=atDistance(12),park=atDistance(job==='Polizist'?24:45);player.position.set(walk.x,0,walk.z);let touched=false,still=0,walkMoved=false,min=Infinity;const p0=f.v.position.clone();
    for(let i=0;i<200;i++){const d=step();if(i>=140&&d<1e-8)still++;touched||=R.containsPoint(f.v,player.position.x,player.position.z,.40);walkMoved||=Math.hypot(player.position.x-walk.x,player.position.z-walk.z)>1e-8;min=Math.min(min,Math.hypot(player.position.x-f.v.position.x,player.position.z-f.v.position.z))}
    const walkProof={touched,still,unchanged:!walkMoved,min,moved:p0.distanceTo(f.v.position),speed:f.v.userData.speedNow};
    player.position.set(0,0,45);PC.visible=true;PC.position.set(park.x,0,park.z);PC.rotation.y=Math.PI/2;let parkTouch=false,parkStill=0,parkMoved=false,parkMin=Infinity;const p1=f.v.position.clone();
    for(let i=0;i<(job==='Polizist'?300:450);i++){const d=step();if(i>=(job==='Polizist'?240:390)&&d<1e-8)parkStill++;parkTouch||=overlaps(f.v,PC);parkMoved||=Math.hypot(PC.position.x-park.x,PC.position.z-park.z)>1e-8;parkMin=Math.min(parkMin,Math.hypot(PC.position.x-f.v.position.x,PC.position.z-f.v.position.z))}
    guard={walk:walkProof,parked:{touched:parkTouch,still:parkStill,unchanged:!parkMoved,min:parkMin,moved:p1.distanceTo(f.v.position),speed:f.v.userData.speedNow}};PC.visible=false;
   }else player.position.set(0,0,45);
   const p2=f.v.position.clone();let stuck=0,lastIdx=-1;for(let i=0;i<7200&&f.state==='out';i++){const d=step();if(d<1e-8&&lastIdx===f.idx)stuck++;else stuck=0;lastIdx=f.idx;if(stuck>1800)break}
   const arrived=f.state==='scene',at=f.v.position.toArray(),targetError=Math.hypot(at[0]-m.x,at[2]-m.z),outDistance=total,resumed=p2.distanceTo(f.v.position)>5,dispatchState=f.state,marker=m.active;
   const next=f.route[Math.min(f.idx+1,f.route.length-1)],drive=LuxEmergencyTraffic118.pickRoadTarget(W,LuxRoadNetwork1200,f,next),dbg={idx:f.idx,yaw:f.v.rotation.y,next,drive,offset:f.roadOffset118,worldRay:window.__pavedService115(f.v.position.x,f.v.position.z)};const blockers=W.cars.filter(v=>v!==f.v&&v.visible&&Math.hypot(v.position.x-f.v.position.x,v.position.z-f.v.position.z)<28).map(v=>({p:v.position.toArray(),u:{kind:v.userData.routeKind1200,bus:v.userData.bus470,delivery:v.userData.delivery510,garbage:v.userData.garbage510,halfW:v.userData.halfW,halfL:v.userData.halfL,speed:v.userData.speedNow,yield:v.userData.emergencyYield118,idx:v.userData.routeIndex,route:v.userData.route?.slice(v.userData.routeIndex,v.userData.routeIndex+3)},yaw:v.rotation.y,project:LuxEmergencyTraffic118.projection(LuxRoadNetwork1200,v.position.x,v.position.z)?.signed}));const people=W.npcs.filter(v=>v.visible&&Math.hypot(v.position.x-f.v.position.x,v.position.z-f.v.position.z)<8).map(v=>({p:v.position.toArray(),route:v.userData.route?.slice(0,2)}));return{dbg,blockers,people,sideSteps:W.npcs.reduce((sum,p)=>sum+(p.userData.emergencyStepAside118||0),0)-sideStepsBefore,ok:true,job,from,target:[m.x,m.z],route,arrived,at,targetError,outDistance,resumed,guard,dispatchState,marker,frames,maxStep,intrusions,offPavement,offsetCorners,cornerMiss,actorHits,npcHits,npcContactDetails,tickMs,samples,foreign} }""",{'job':job,'target':target})
   print('actual out',mode,job,{k:v for k,v in run.items()if k!='route'},flush=True)
   if run['ok'] and run['arrived']:
    shot(job,'incident',prefix)
    run['return']=page.evaluate("""job=>{const W=LuxWorld,E=LuxEmergency501,C=LuxCollision500,f=E.fleet[job],m=f.mission;let t=window.__stressClock118||100000,total=0,frames=0,max=0,miss=[],hits=0,offsetCorners=0,cornerMiss=[],actorHits=0,npcHits=0,npcContactDetails=[],tickMs=0,foreign=false,stuck=0,lastIdx=-1;function overlaps(a,b){const ua=a.userData,ub=b.userData,dims=(v,u)=>[Math.max(.7,Number(u.halfW)||1.05)*Math.abs(v.scale.x),Math.max(1.7,Number(u.halfL)||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(v.scale.z)],ah=dims(a,ua),bh=dims(b,ub),a0=[Math.cos(a.rotation.y),-Math.sin(a.rotation.y)],a1=[Math.sin(a.rotation.y),Math.cos(a.rotation.y)],b0=[Math.cos(b.rotation.y),-Math.sin(b.rotation.y)],b1=[Math.sin(b.rotation.y),Math.cos(b.rotation.y)],dot=(u,v)=>u[0]*v[0]+u[1]*v[1],d=[a.position.x-b.position.x,a.position.z-b.position.z];return[a0,a1,b0,b1].every(ax=>Math.abs(dot(d,ax))<ah[0]*Math.abs(dot(ax,a0))+ah[1]*Math.abs(dot(ax,a1))+bh[0]*Math.abs(dot(ax,b0))+bh[1]*Math.abs(dot(ax,b1))-.01)}f.wait=Date.now()-1;window.__testStep87(.03,t+=30,false);for(let i=0;i<7200&&f.state==='return';i++){const p=f.v.position.clone();window.__testTrafficLights117?.(t);const ts=performance.now();window.__testStep87(.03,t+=30,false);tickMs+=performance.now()-ts;for(const o of W.cars){if(o!==f.v&&o.visible!==false&&Math.hypot(o.position.x-f.v.position.x,o.position.z-f.v.position.z)<9&&overlaps(f.v,o))actorHits++;}for(const o of W.npcs){if(o.visible!==false&&Math.abs(o.position.y||0)<1.5&&LuxRoadSafety73.containsPoint(f.v,o.position.x,o.position.z,.30)){npcHits++;if(npcContactDetails.length<8)npcContactDetails.push({p:o.position.toArray(),v:f.v.position.toArray(),flags:Object.keys(o.userData),route:o.userData.route?.slice(0,3)})}}if(frames%5===0&&Math.abs(f.roadOffset118||0)>.05){let u=f.v.userData,ux=Math.max(.7,Number(u.halfW)||1.05)*Math.abs(f.v.scale.x),uz=Math.max(1.7,Number(u.halfL)||(u.bus470?3.8:u.delivery510||u.garbage510?2.9:2.25))*Math.abs(f.v.scale.z),cy=Math.cos(f.v.rotation.y),sy=Math.sin(f.v.rotation.y);for(const x of [-ux,ux])for(const z of [-uz,uz]){offsetCorners++;const xx=f.v.position.x+x*cy+z*sy,zz=f.v.position.z-x*sy+z*cy;if(!window.__pavedService115(xx,zz))cornerMiss.push([xx,zz])}}const d=Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z);total+=d;max=Math.max(max,d);frames++;if(d<1e-8&&lastIdx===f.idx)stuck++;else stuck=0;lastIdx=f.idx;if(stuck>1800)break;if(i%10===0&&!window.__pavedService115(f.v.position.x,f.v.position.z))miss.push(f.v.position.toArray());if(d>1e-8&&C.blockedStatic(f.v.position.x,f.v.position.z,1.05))hits++;if(f.v.userData.route)foreign=true}const next=f.route[Math.min(f.idx+1,f.route.length-1)],drive=LuxEmergencyTraffic118.pickRoadTarget(W,LuxRoadNetwork1200,f,next),dbg={idx:f.idx,yaw:f.v.rotation.y,next,drive,offset:f.roadOffset118};const blockers=W.cars.filter(v=>v!==f.v&&v.visible&&Math.hypot(v.position.x-f.v.position.x,v.position.z-f.v.position.z)<20).map(v=>({p:v.position.toArray(),speed:v.userData.speedNow,bus:v.userData.bus470,yaw:v.rotation.y,kind:v.userData.routeKind1200,route:v.userData.route?.slice(v.userData.routeIndex,v.userData.routeIndex+3)}));return{dbg,blockers,state:f.state,to:f.v.position.toArray(),base:{...f.base},total,frames,max,miss,hits,offsetCorners,cornerMiss,actorHits,npcHits,npcContactDetails,tickMs,foreign,stats:JSON.parse(JSON.stringify(E.stats)),oldStored:localStorage.getItem('luxcity_emergency_v438'),missionActive:m.active,markerRemoved:m.marker===null,speed:f.v.userData.speedNow} }""",job)
    print('actual return',mode,job,run['return'],flush=True)
    shot(job,'station',prefix+'-return')
   result['runs'][job]=run
   if run.get('return') and run['return']['state']!='base':
    (OUT/f'{mode}-{tag}-partial.json').write_text(json.dumps(result,indent=2));raise AssertionError(('return blocked',job,run['return']))
   # Preserve actual raw evidence even on failure.
   (OUT/f'{mode}-{tag}-partial.json').write_text(json.dumps(result,indent=2))
   assert run['ok'] and run['arrived'],run
  weather_case.update({'weather_code':61,'cloud_cover':95,'precipitation':2,'rain':2})
  result['wet']=page.evaluate("""async()=>{await LuxWeather560.refresh();let t=performance.now()+1000;for(let i=0;i<200;i++)window.__testStep87(.03,t+=30,false);return{roughness:LuxEmergencyAccess115.roadMeshes.map(m=>m.material.roughness),state:LuxWeather560.state}}""")
  weather_case.update({'weather_code':0,'cloud_cover':8,'precipitation':0,'rain':0})
  result['dry']=page.evaluate("""async()=>{await LuxWeather560.refresh();let t=performance.now()+1000;for(let i=0;i<200;i++)window.__testStep87(.03,t+=30,false);return{roughness:LuxEmergencyAccess115.roadMeshes.map(m=>m.material.roughness),state:LuxWeather560.state}}""")
 (OUT/f'{mode}-{tag}-raw.json').write_text(json.dumps(result,indent=2))
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True);report[kind]={'before':before,'after':after}
  assert after['world']==before['world'] and after['ordinary']==before['ordinary'] and after['firePlan']==before['firePlan'] and after['fleet']==before['fleet'] and after['curbs']['outside']==before['curbs']['outside'],'Existing world/ordinary traffic/fire plan or fleet changed'
  assert after['candidate']['report']['cut']['changed']<=8 and after['candidate']['report']['draws']==4
  plan=after['plans'];assert len(plan['plans'])==66 and plan['material'] and plan['sameBase']
  assert all(not l['miss'] and l['edges']==0 and not l['collisions'] and not l['garden'] for l in plan['lanes']),plan['lanes']
  assert all(v['valid'] and not v['miss'] and v['edges']==0 and v['hits']==0 for v in plan['plans']),[(v['job'],v['spot'],v['valid'],v.get('miss',[])[:5],v.get('edges'),v.get('hits'))for v in plan['plans']]
  assert after['fallback']=={'police':True,'ems':True,'pre':0,'post':0,'restored':True}
  for job,v in after['runs'].items():
   assert v['arrived'] and v['targetError']<.7 and v['resumed'] and v['intrusions']==0 and not v['offPavement'] and not v['foreign'] and v['marker'] and v['maxStep']<=.391 and v['maxStep']>.277 and v['offsetCorners']>0 and not v['cornerMiss'] and v['actorHits']==0 and v['npcHits']==0,(job,v)
   back=v['return'];assert back['state']=='base' and not back['miss'] and back['hits']==0 and back['offsetCorners']>0 and not back['cornerMiss'] and back['actorHits']==0 and back['npcHits']==0 and not back['foreign'] and back['speed']==0 and not back['missionActive'] and back['markerRemoved'] and back['stats']==after['stats'] and back['oldStored']==after['oldStored'] and abs(back['to'][0]-back['base']['x'])<1e-8 and abs(back['to'][2]-back['base']['z'])<1e-8,(job,back)
   if job!='Feuerwehr':
    g=v['guard'];assert all(not h['touched'] and h['still']>=50 and h['unchanged'] and h['moved']>0 and h['speed']==0 for h in g.values()),(job,g)
  assert after['wet']['state']=='rain' and after['dry']['state']=='clear' and max(after['wet']['roughness'])<.485 and min(after['dry']['roughness'])>.875
  print('PASS actual service-road mode',kind,flush=True)
 browser.close();(OUT/'emergency-traffic-v118-route-qa.json').write_text(json.dumps(report,indent=2))
