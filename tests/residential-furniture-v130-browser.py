"""Actual existing residential furniture and access A/B against .129, local SDK fixture."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(__file__).resolve().parents[1]
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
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
   names={'index.html','street-furniture-v11569.js','streetscape-v11570.js','residential-furniture-plan-v115130.js'}
   if not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   elif name=='city-life-v860.js':body=body.replace('lights();setInterval(lights,500);','window.__testTrafficLights122=lights;lights();setInterval(lights,500);',1)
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




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)


 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 page.wait_for_function("!!window.LuxDirectory124?.ready&&!!window.LuxMixedUse97?.displayPlan?.length",timeout=60000)
 if not previous:page.wait_for_function("LuxStreetscape11570.version==='11.5.128'",timeout=35000)
 if not previous:page.wait_for_function("LuxResidentialAccess129?.ready===true",timeout=45000)
 result=page.evaluate("""()=>{const W=LuxWorld,T=W.THREE,C=LuxCollision500,S=LuxStreetscape11570,P=LuxParking740,A=window.LuxResidentialAccess129;const hash=v=>{const s=JSON.stringify(v);let a=2166136261,b=1732584193;for(let i=0;i<s.length;i++){a=Math.imul(a^s.charCodeAt(i),16777619)>>>0;b=Math.imul(b^s.charCodeAt(i),1597334677)>>>0}return[s.length,a,b]};const old=[];W.scene.traverse(o=>{if(o.isMesh&&o.userData.residentialAccess)old.push(o.visible)});const PC=LuxPlayerCar840,pose=PC.car.position.clone(),yaw=PC.car.rotation.y;const parkRestore=P.slots.map(k=>({id:k.id,ok:PC.restoreParked({parkedX:k.x,parkedZ:k.z,parkedRot:k.rot}),actual:[PC.car.position.x,PC.car.position.z,PC.car.rotation.y]}));PC.setPose(pose.x,pose.z,yaw);
 const F=LuxStreets11569,recordMatrix=(mesh,i)=>{const m=new T.Matrix4(),v=new T.Vector3();mesh.getMatrixAt(i,m);v.setFromMatrixPosition(m);return v.toArray()},body=F.root.getObjectByName('StreetFurniture-body'),pole=F.root.getObjectByName('StreetFurniture-pole'),led=F.root.getObjectByName('StreetFurniture-led');const lampTransforms=F.plan.lamps.map((p,i)=>({base:recordMatrix(body,i*3),head:recordMatrix(body,i*3+2),pole:recordMatrix(pole,i*2),led:recordMatrix(led,i),pool:recordMatrix(F.pools,i),expected:[p.x,p.z,p.headX,p.headZ]}));const oldPlayer=W.player.position.clone(),oldHour=LuxLife.state.hour,nights=[];LuxLife.state.hour=22;for(const p of F.plan.lamps.filter(p=>Math.abs(p.z+305)<1||Math.abs(p.z-26.88)<1||Math.abs(p.z-181.55)<1)){W.player.position.set(p.x,0,p.z);F.update();nights.push({p:[p.x,p.z],head:[p.headX,p.headZ],active:F.active.map(l=>({p:l.position.toArray(),i:l.intensity})),pool:F.poolMat.opacity});}LuxLife.state.hour=oldHour;W.player.position.copy(oldPlayer);F.update();
 return{plan:A?.plan,report:A?.report(),old,parkRestore,changes:S.access130||null,lightPlan:F.plan,plantPlan:S.plants,streetBoxes:F.boxes,plantBoxes:S.boxes,lampTransforms,nights,world:{colliders:hash(C.boxes().filter(q=>!S.boxes.includes(q)&&!LuxStreets11569.boxes.includes(q))),houses:hash(W.houseSites),roads:hash(LuxRoadNetwork1200.roadPaths),traffic:hash(LuxRoadNetwork1200.trafficRoutes),paths:hash(LuxDistrict11539.paths),parking:hash(P.slots),directory:hash(LuxDirectory124.dir.accepted.map(x=>x.id)),shopPaths:hash(LuxShopfrontWalk104.plan.accepted.map(x=>x.id)),plants:hash(S.plants),localRoads:hash(W.localAccessRoads)},kerbs:S.margins.curbs.map(({road,a,b,c,d})=>({road,a,b,c,d}))}}""")
 mode='touch' if mobile else 'desktop';tag='before' if previous else 'after'
 (OUT/f'{mode}-{tag}-mounted.json').write_text(json.dumps(result,indent=2));print('MOUNT',mode,tag,result['report'],'relocations',None if not result['changes'] else [(m['old']['x'],m['old']['z'],m['replacement']['x'],m['replacement']['z']) for m in result['changes']['lamps']+result['changes']['plants']],flush=True)
 if not previous and not os.environ.get('SKIP_MOTION'):
  # True local rendered surface and gameplay motion, not abstract movement.
  checks=page.evaluate("""()=>{const W=LuxWorld,T=W.THREE,C=LuxCollision500,A=LuxResidentialAccess129,PC=LuxPlayerCar840,ray=new T.Raycaster(),D=A.plan.accepted,meshes=A.root.children,hits=[],samples=[];
   W.scene.updateMatrixWorld(true);
   const pnt=(p,t,u=0)=>[p.origin[0]+p.dir[0]*t+p.normal[0]*u,p.origin[1]+p.dir[1]*t+p.normal[1]*u],ground=(x,z)=>{ray.set(new T.Vector3(x,3,z),new T.Vector3(0,-1,0));return ray.intersectObjects(meshes,false)[0]?.point.y};
   for(const p of D){let misses=[],n=0;for(const u of [-1.8,0,1.8]){const e=p.rows.at(-1).ends,tEnd=u<=0?e[0]+(e[1]-e[0])*(u+2.1)/2.1:e[1]+(e[2]-e[1])*u/2.1;for(let t=0.25;t<tEnd-.12;t+=.75){const q=pnt(p,t,u),y=ground(...q);n++;if(!Number.isFinite(y)||Math.abs(y-.076)>.003)misses.push([q,y])}}
    for(let i=1;i<p.rows.length;i++)for(let k=0;k<3;k++){const a=p.rows[i-1].ends[k],b=p.rows[i].ends[k],u=(k-1)*2.1*.98,q=pnt(p,(a+b)/2,u),y=ground(...q);n++;if(!Number.isFinite(y))misses.push([q,y])}
    hits.push({id:p.id,n,misses});
   }
   return{hits}
  }""")
  result['rays']=checks;(OUT/f'{mode}-rays.json').write_text(json.dumps(checks,indent=2));print('RAYS',[(a['id'],a['n'],len(a['misses']))for a in checks['hits']],flush=True)
  result['runs']=[]
  # One real scene entry followed by separate deterministic motions per path;
  # actors are removed only during the simulated QA to isolate structural safety.
  for p in result['plan']['accepted']:
   if not os.environ.get('ALL_MOTIONS') and p['id'] not in [0,16,27,40]:continue
   checks=page.evaluate("""p=>{const W=LuxWorld,C=LuxCollision500,PC=LuxPlayerCar840,old=W.player.position.clone(),oldYaw=W.yaw,oldCar=PC.car.position.clone(),oldRot=PC.car.rotation.y,cars=W.cars.splice(0),npcs=W.npcs.splice(0);let t=performance.now()+1000,impact=0;
    const onImpact=()=>impact++;window.addEventListener('luxcity:car-impact',onImpact);const point=d=>[p.origin[0]+p.dir[0]*d,p.origin[1]+p.dir[1]*d],start=p.testStart,end=p.roadDriveEnd;
    PC.car.visible=false;let foot=[];
    for(const dir of [1,-1]){const a=dir>0?point(1.15):end,b=dir>0?end:point(1.15),len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.15),dt=len/n/9;W.player.position.set(a[0],0,a[1]);W.yaw=p.rot+(dir>0?0:Math.PI);W.keys.w=true;for(let i=0;i<n;i++)window.__testStep87(dt,t+=dt*1000,false);W.keys.w=false;foot.push({dir,error:Math.hypot(W.player.position.x-b[0],W.player.position.z-b[1])})}
    PC.car.visible=true;let car=[];
    for(const dir of [1,-1]){const a=dir>0?start:end,b=dir>0?end:start,heading=p.rot+(dir>0?0:Math.PI);PC.setPose(...a,heading);W.player.position.set(a[0],0,a[1]);PC.enter();let steps=0,stuck=0,last=PC.car.position.clone(),maximum=0;for(;steps<4200;steps++){let rem=(b[0]-PC.car.position.x)*Math.sin(heading)+(b[1]-PC.car.position.z)*Math.cos(heading);if(rem<.12)break;const sp=PC.speed;W.keys.w=sp<Math.min(5,Math.max(.5,rem*1.3));W.keys.s=sp>Math.min(6,Math.max(.7,rem*1.5));window.__testStep87(.025,t+=25,false);const move=last.distanceTo(PC.car.position);maximum=Math.max(maximum,move);if(move<1e-6)stuck++;else stuck=0;last.copy(PC.car.position);if(stuck>90)break}W.keys.w=W.keys.s=false;let error=Math.hypot(PC.car.position.x-b[0],PC.car.position.z-b[1]);car.push({dir,error,steps,maximum,driving:PC.driving,impact});if(PC.driving)PC.enter();}
    window.removeEventListener('luxcity:car-impact',onImpact);W.cars.push(...cars);W.npcs.push(...npcs);W.player.position.copy(old);W.yaw=oldYaw;PC.setPose(oldCar.x,oldCar.z,oldRot);return{id:p.id,foot,car,impact,restored:W.cars.length===cars.length&&W.npcs.length===npcs.length};}""",p)
   result['runs'].append(checks);(OUT/f'{mode}-runs.json').write_text(json.dumps(result['runs'],indent=2));print('MOTION',checks,flush=True)
  assert all(not x['misses']for x in result['rays']['hits'])
  assert all(x['restored'] and x['impact']==0 and all(q['error']<.18 for q in x['foot']) and all(q['error']<.18 and q['driving'] for q in x['car'])for x in result['runs']),[x for x in result['runs']if x['impact'] or any(q['error']>=.18 for q in x['car']+x['foot'])]
 # A single actual game-camera render, same earlier .127 slab camera.
 shot=page.evaluate("""()=>{const W=LuxWorld,S=LuxStreetscape11570,vis=[...W.cars,...W.npcs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);for(const[o]of vis)o.visible=false;W.player.position.set(5,0,269);W.camera.position.set(5,2.1,267.2);W.camera.lookAt(18,1.0,270);W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;LuxLife.state.hour=12;LuxDayNight720.calc();window.__testLod74087(performance.now()+1000);window.__testLod108087(performance.now()+2000);S.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();W.renderer.render(W.scene,W.camera);const pic=W.renderer.domElement.toDataURL();for(const[o,v]of vis)o.visible=v;return pic;}""")
 (OUT/f'{mode}-{tag}-driveway.png').write_bytes(base64.b64decode(shot.split(',',1)[1]));assert not problems,problems
 (OUT/f'{mode}-{tag}-{"capture" if os.environ.get("SKIP_MOTION") else "full"}.json').write_text(json.dumps(result,indent=2));ctx.close();return result


with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('DESKTOP_ONLY') else [True] if os.environ.get('TOUCH_ONLY') else [False,True]):
  a=run(br,mobile,False);
  if os.environ.get('SMOKE'):continue
  b=run(br,mobile,True);assert {k:v for k,v in a['world'].items() if k!='plants'}=={k:v for k,v in b['world'].items() if k!='plants'} and a['parkRestore']==b['parkRestore']
  assert a['report']['accepted']==26 and b['report']['accepted']==22
  assert [p['id'] for p in a['plan']['accepted'] if p not in b['plan']['accepted']]==[0,16,27,40]
  assert len(a['lightPlan']['lamps'])==len(b['lightPlan']['lamps']) and len(a['plantPlan'])==len(b['plantPlan'])==88
  assert a['lightPlan']['shelters']==b['lightPlan']['shelters']
  lampDiff=[i for i,(p,q) in enumerate(zip(a['lightPlan']['lamps'],b['lightPlan']['lamps'])) if p!=q]
  plantDiff=[i for i,(p,q) in enumerate(zip(a['plantPlan'],b['plantPlan'])) if p!=q]
  assert len(lampDiff)==3 and len(plantDiff)==2
  import math
  for i,t in enumerate(a['lampTransforms']):
   x,z,hx,hz=t['expected'];assert max(abs(t['base'][0]-x),abs(t['base'][2]-z),abs(t['pole'][0]-x),abs(t['pole'][2]-z),abs(t['pool'][0]-hx),abs(t['pool'][2]-hz))<.0001
   if i not in lampDiff:assert t==b['lampTransforms'][i]
  assert len(a['nights'])==3 and all(n['pool']>0 and any(l['i']>0 and math.hypot(l['p'][0]-n['head'][0],l['p'][2]-n['head'][1])<.001 for l in n['active']) for n in a['nights'])
  
  assert [a['streetBoxes'][i] for i in lampDiff]==[dict(x=q['x'],z=q['z'],hx=.22,hz=.22,rot=q['yaw']) for q in [a['lightPlan']['lamps'][i] for i in lampDiff]]
  assert all(a['streetBoxes'][i]==b['streetBoxes'][i] for i in range(len(a['streetBoxes'])) if i not in lampDiff)
  assert all(a['plantBoxes'][i]==b['plantBoxes'][i] for i in range(len(a['plantBoxes'])) if i not in plantDiff)
  assert a['report']['oldVisible']==25 and b['report']['oldVisible']==29
  print('PASS exact unchanged other world',mobile,flush=True)
 br.close()
