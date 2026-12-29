"""Normal game civilian mission end-to-end from actual verified house approaches, desktop and touch."""
import base64,json,os,threading,hashlib,datetime
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(os.environ["LUX_ROOT"])
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ.get('LUX_ARCH_BASE',ROOT))
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
 print("BROWSER MODE",mobile,previous,flush=True)
 timestamp=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=5)).strftime('%d%H%MZ')
 reports={k:f'METAR ELLX {timestamp} {body}=' for k,body in {'rain':'23010KT 9999 -RA SCT006 BKN009 06/05 Q1020 TEMPO 4500 BKN007','snow':'18007KT 0600 +SN OVC003 M02/M03 Q1012','clear':'00000KT CAVOK 06/05 Q1020 TEMPO 1000 SN','fog':'VRB02KT 0300 FZFG VV002 M01/M01 Q1020'}.items()}
 source={'mode':'clear','calls':0}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://metapi.ana.lu/api/v1/metweb/metar/ELLX':
   source['calls']+=1
   if source['mode']=='error':return route.fulfill(status=503,json={'error':'fixture offline'},headers={'Access-Control-Allow-Origin':'*'})
   return route.fulfill(json={'result':[reports[source['mode']]]},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   if name=='_qa141_skyline.js':return route.fulfill(content_type='text/javascript',body=(BASE/'district-skyline-v11564.js').read_bytes())
   names={'index.html','road-network-v1090.js'}
   if name in names and os.environ.get('LUX136_BASELINE')=='1':body=(BASE/name).read_text()
   elif not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','render-budget-v1232.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace("if(typeof fn==='function')luxTicks.push(fn)", """if(typeof fn==='function'){const k=new Error().stack.split(String.fromCharCode(10))[2]||fn.toString().slice(0,160);luxTicks.push(function(...args){const st=performance.now();try{return fn(...args)}finally{const v=window.__profile[k]||[0,0,0],d=performance.now()-st;v[0]+=d;v[1]++;v[2]=Math.max(v[2],d);window.__profile[k]=v}})}""").replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='render-budget-v1232.js':body=body.replace('const local=[],candidates=[],eye=camera.position;', 'const start=performance.now();const local=[],candidates=[],eye=camera.position;').replace('try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true}', 'const pre=performance.now();try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true;window.__renderTimes.push([pre-start,performance.now()-pre,candidates.length,local.length]);}')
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
 page.add_init_script("""(() => {window.__crewAudioQA={contexts:[]};const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...a){super(...a);this.qaGains=[];__crewAudioQA.contexts.push(this)}createGain(){const g=super.createGain();this.qaGains.push(g);return g}};__crewAudioQA.sample=()=>{const c=__crewAudioQA.contexts[0],g=c?.qaGains[0];if(!g)return 0;if(!g.qaAnalyser){g.qaAnalyser=c.createAnalyser();g.qaAnalyser.fftSize=2048;g.connect(g.qaAnalyser)}const b=new Float32Array(2048);g.qaAnalyser.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length)};window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 page.wait_for_function("!!window.LuxGameplay632&&!!window.LuxLife",timeout=30000)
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





 print('REALISTIC MODELS QA START',flush=True)
 page.wait_for_function("!!window.LuxResidentialAccess129?.ready&&!!window.LuxResidentialFoot134?.ready&&!!window.LuxLegacyDriveTrim148?.ready&&!!window.LuxUrbanPedestrians101?.ready&&!!window.LuxNpcHuman151&&!!window.LuxNPCTraffic73",timeout=180000)
 tag='touch' if mobile else 'desktop';reports=[];before=page.evaluate("""()=>({npc:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length,stats:localStorage.getItem('luxcity_emergency_v438')})""")
 page.evaluate("""()=>{LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();const W=LuxWorld,R=W.renderer,C=W.camera;R.shadowMap.enabled=false;W.sun.castShadow=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();W.player.visible=false;let t=performance.now()+2000;for(let i=0;i<60;i++)__testStep87(.033,t+=33,false);const eligible=v=>v.visible!==false&&v.userData.detail720&&!v.userData.bus470&&!v.userData.garbage510&&!v.userData.emergency500&&!v.userData.delivery510&&!['van','pickup'].includes(v.userData.vehicleClass);const spec=v=>v.userData.vehicleClass==='hatch'?'hatch':['suv','crossover'].includes(v.userData.vehicleClass)?'suv':['sport','coupe'].includes(v.userData.vehicleClass)?'sport':v.userData.fuelType==='electric'?'electric':'sedan';window.__models151={};for(const id of ['sedan','hatch','suv','sport','electric']){const v=W.cars.find(v=>eligible(v)&&spec(v)===id&&v.userData.routeKind1200==='city')||W.cars.find(v=>eligible(v)&&spec(v)===id);if(!v)throw Error('No car family '+id);__models151[id]=v;}window.__person151=LuxUrbanPedestrians101.actors.find(a=>a.person.userData.aiHuman720).person;window.__render151=()=>{W.player.visible=false;R.render(W.scene,C);R.render(W.scene,C);R.getContext().finish();let ms=[];for(let i=0;i<5;i++){const t=performance.now();R.render(W.scene,C);R.getContext().finish();ms.push(performance.now()-t)}return{image:R.domElement.toDataURL(),calls:R.info.render.calls,tris:R.info.render.triangles,textures:R.info.memory.textures,geometries:R.info.memory.geometries,ms}};window.__cam151=(actor,type)=>{const a=actor.position,offset=new W.THREE.Vector3(type==='car'?-3.8:1.75,type==='car'?2.15:1.62,type==='car'?-5.7:3.3).applyAxisAngle(new W.THREE.Vector3(0,1,0),actor.rotation.y);W.player.position.set(a.x+2.7,a.y,a.z+1.5);C.position.copy(a).add(offset);C.lookAt(a.x,a.y+(type==='car'?.78:1.01),a.z);C.updateMatrixWorld(true);__testLod74087(performance.now()+3000);__testLod108087(performance.now()+4000);};}""")
 def shot(name):
  q=page.evaluate('__render151()');(OUT/(tag+'-'+name+'.png')).write_bytes(base64.b64decode(q.pop('image').split(',',1)[1]));return q
 baseline=os.environ.get('LUX_152_BASELINE')=='1';mode='before' if baseline else 'after'
 for id in ['sedan','hatch','suv','sport','electric']:
  page.evaluate("""id=>{const W=LuxWorld,v=__models151[id];__cam151(v,'car');LuxNPCTraffic73.update();}""",id)
  page.wait_for_function("id=>LuxNPCTraffic73.active.has(__models151[id])",arg=id,timeout=40000)
  d=page.evaluate("""({id,baseline})=>{const W=LuxWorld,A=LuxNPCTraffic73,v=__models151[id],r=A.active.get(v),data=A.cache.get(id),T=W.THREE;const signal=v.userData.signal510;for(const x of signal?.left||[])x.material.emissiveIntensity=2.2;A.update();const q=A.active.get(v);W.player.visible=false;let lenses=q.indicators.map(x=>{x.n.updateMatrixWorld(true);const box=new T.Box3().setFromObject(x.n,true);return{kind:x.kind,side:x.side,visible:x.n.visible,emissive:x.n.material.emissive.getHex(),strength:x.n.material.emissiveIntensity,shared:data.anchors.some(a=>a.parts.some(p=>p.g===x.n.geometry)),parent:x.n.parent===q.root,center:box.getCenter(new T.Vector3()).toArray()}});return{wheels:q.wheelNodes.length,lenses,draws:data.draws,triangles:data.triangles,legacyVisible:[...q.legacy.keys()].filter(n=>n.visible).length,blink:q.indicators.filter(x=>x.side==='left').every(x=>x.n.visible&&x.n.material.emissiveIntensity>1.0)} }""",{'id':id,'baseline':baseline})
  if not baseline:
   assert d['wheels']==4 and d['blink'] and d['legacyVisible']==0 and len(d['lenses'])==6,d
   assert all(x['shared'] and not x['parent'] and x['visible'] for x in d['lenses']),d
   assert set(x['kind'] for x in d['lenses'])=={'frontLens','rearLens','mirrorBlink'},d
  # The same close rear and front camera on the actual actor, while left turn is engaged.
  if id in ['sedan','suv','hatch']:
   page.evaluate("""id=>{const W=LuxWorld,v=__models151[id],a=v.position,C=W.camera,off=new W.THREE.Vector3(2.15,1.15,3.9).applyAxisAngle(new W.THREE.Vector3(0,1,0),v.rotation.y);C.position.copy(a).add(off);C.lookAt(a.x,a.y+.78,a.z);C.updateMatrixWorld(true)}""",id)
   shot(id+'-rear-'+mode)
   page.evaluate("""id=>{const v=__models151[id],A=LuxNPCTraffic73,s=v.userData.signal510;for(const a of s.left)a.material.emissiveIntensity=.04;A.update();}""",id)
   shot(id+'-rear-normal-'+mode)
   page.evaluate("""id=>{const W=LuxWorld,v=__models151[id],a=v.position,C=W.camera,off=new W.THREE.Vector3(-2.2,1.3,-4).applyAxisAngle(new W.THREE.Vector3(0,1,0),v.rotation.y);C.position.copy(a).add(off);C.lookAt(a.x,a.y+.75,a.z);C.updateMatrixWorld(true)}""",id)
   shot(id+'-front-'+mode)
  page.evaluate("""id=>{const v=__models151[id],s=v.userData.signal510;for(const a of [...s.left,...s.right])a.material.emissiveIntensity=.04;LuxNPCTraffic73.update()}""",id)
  if not baseline:
   states=page.evaluate("""id=>{const W=LuxWorld,A=LuxNPCTraffic73,v=__models151[id],r=A.active.get(v),s=v.userData.speedNow,h=LuxLife.state.hour;v.userData.speedNow=0;LuxLife.state.hour=22;A.update();const stopped=r.indicators.filter(x=>x.kind==='rearLens').map(x=>x.n.material.emissiveIntensity),heads=r.indicators.filter(x=>x.kind==='frontLens').map(x=>x.n.material.emissiveIntensity);v.userData.speedNow=6;LuxLife.state.hour=12;A.update();const driven=r.indicators.filter(x=>x.kind==='rearLens').map(x=>x.n.material.emissiveIntensity);v.userData.speedNow=s;LuxLife.state.hour=h;A.update();return{stopped,heads,driven}}""",id)
   assert min(states['stopped'])>1 and min(states['heads'])>.7 and max(states['driven'])<.3,states
   d['states']=states
  reports.append(d);print('car',id,d,flush=True)
 # Drive actual motorway actor and ensure wheel remains synchronized.
 if not baseline:
  moving=page.evaluate("""()=>{const W=LuxWorld;window.__moving151=W.cars.find(v=>v.visible!==false&&v.userData.routeKind1200==='motorway'&&v.userData.detail720&&!['van','pickup'].includes(v.userData.vehicleClass)&&(v.userData.speedNow||0)>.3);if(!__moving151)return false;__cam151(__moving151,'car');W.player.visible=false;LuxNPCTraffic73.update();return true;}""");assert moving
  page.wait_for_function('LuxNPCTraffic73.active.has(__moving151)',timeout=30000)
  wheel=page.evaluate("""()=>{const W=LuxWorld,A=LuxNPCTraffic73,v=__moving151,r=A.active.get(v),old=v.position.clone(),q=r.wheelNodes[0].quaternion.clone(),route=v.userData.route;let t=performance.now()+1000,peak=0;for(let i=0;i<60;i++){__testStep87(.033,t+=33,false);const z=A.active.get(v);if(z)peak=Math.max(peak,q.angleTo(z.wheelNodes[0].quaternion))}return{moved:v.position.distanceTo(old),peak,route:v.userData.route===route,active:A.active.has(v),static:LuxCollision500.blockedStatic(v.position.x,v.position.z,.8)}}""");assert wheel['moved']>.1 and wheel['peak']>.05 and wheel['route'] and wheel['active'] and not wheel['static'],wheel
 else:wheel=None
 # Actual pedestrian walk; directly evaluate every weighted shoe vertex after render-world
 # matrix update. Raycast against the existing rendered sidewalk triangles as independent check.
 page.evaluate("""()=>{__cam151(__person151,'human');LuxNpcHuman151.update();}""");page.wait_for_function('LuxNpcHuman151.active.has(window.__person151)',timeout=45000)
 human=page.evaluate("""()=>{const W=LuxWorld,p=__person151,A=LuxNpcHuman151,T=W.THREE,rows=[],initial=p.position.clone(),route=p.userData.route,ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),v=new T.Vector3(),low=[new T.Vector3(),new T.Vector3()],root=LuxRoadNetwork1200.root,surfaces=root.children.filter(o=>o.isMesh&&o.visible&&(W.roadSurfaceMaterials.includes(o.material)||o.material?.map===W.roadWalkTexture));root.updateMatrixWorld(true);window.__ground152Sample=()=>{const q=A.active.get(p);p.updateWorldMatrix(true,false);q.root.updateMatrixWorld(true);let shoe=null;q.root.traverse(n=>{if(n.isSkinnedMesh&&n.material.name==='AvatarShoes')shoe=n});low[0].y=Infinity;low[1].y=Infinity;for(let j=0;j<shoe.geometry.attributes.position.count;j++){shoe.getVertexPosition(j,v);v.applyMatrix4(shoe.matrixWorld);const side=shoe.geometry.attributes.position.getX(j)<0?0:1;if(v.y<low[side].y)low[side].copy(v)}return low.map(m=>{ray.set(new T.Vector3(m.x,.45,m.z),down);const hit=ray.intersectObjects(surfaces,false)[0];const local=W.localAccessSurfaceHeight?.(m.x,m.z);const surf=Math.max(hit?.point.y||0,Number.isFinite(local)?local:0);return {p:m.toArray(),surface:surf,gap:m.y-surf}})};let t=performance.now()+1000;for(let i=0;i<90;i++){__testStep87(.033,t+=33,false);if(A.active.has(p))rows.push(__ground152Sample());}return{rows,moved:p.position.distanceTo(initial),route:p.userData.route===route,active:A.active.has(p),static:LuxCollision500.blockedStatic(p.position.x,p.position.z,.35),profile:Object.entries(__profile).filter(([k])=>k.includes('npc-human-realism')||k.includes('npc-vehicle-realism'))}}""")
 assert human['moved']>.08 and human['route'] and human['active'] and not human['static'],human
 gaps=[f['gap'] for row in human['rows'] for f in row];stance=[min(f['gap'] for f in row) for row in human['rows']]
 print('FEET',min(gaps),max(gaps),min(stance),max(stance),'ground',min(f['surface'] for row in human['rows'] for f in row),'moved',human['moved'],flush=True)
 if not baseline:assert min(gaps)>-.012 and max(stance)<.035,(min(gaps),max(stance),human['rows'][:4])
 page.evaluate("""()=>{const W=LuxWorld,p=__person151,a=p.position,C=W.camera,off=new W.THREE.Vector3(2.25,1.0,.95).applyAxisAngle(new W.THREE.Vector3(0,1,0),p.rotation.y);C.position.copy(a).add(off);C.lookAt(a.x,a.y+.87,a.z);C.updateMatrixWorld(true);W.player.visible=false;}""");shot('person-walking-side-'+mode)
 page.evaluate("""()=>{const W=LuxWorld,p=__person151,a=p.position,C=W.camera,off=new W.THREE.Vector3(1.6,.38,.9).applyAxisAngle(new W.THREE.Vector3(0,1,0),p.rotation.y);C.position.copy(a).add(off);C.lookAt(a.x,a.y+.26,a.z);C.updateMatrixWorld(true);W.player.visible=false;}""");shot('person-shoes-close-'+mode)
 # Test actual existing conversation and no changes to simulation state.
 if not baseline:
  page.evaluate("""()=>{const p=__person151;LuxWorld.player.position.copy(p.position);LuxWorld.player.position.x+=1.2;LuxNpcHuman151.update();}""");page.wait_for_function('LuxSocial630.target===__person151',timeout=15000);t=page.locator('#talk630');t.tap(timeout=30000) if mobile else page.keyboard.press('f');page.wait_for_function('!!LuxSocial630.conversation150&&LuxNpcHuman151.active.has(__person151)',timeout=15000);assert page.evaluate('LuxSocial630.dialogueCount150===1');page.locator('#talkGoodbye150').click(timeout=15000) if not mobile else page.locator('#talkGoodbye150').tap(timeout=15000)
 after=page.evaluate("""()=>({npc:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length,stats:localStorage.getItem('luxcity_emergency_v438')})""");assert before==after,(before,after);assert not problems,problems
 (OUT/(tag+'-'+mode+'-qa.json')).write_text(json.dumps({'before':before,'after':after,'cars':reports,'human':human,'wheel':wheel,'errors':problems},indent=2));ctx.close();print('PASS',tag,mode,flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
