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
 for id in ['sedan','hatch','suv','sport','electric']:
  page.evaluate("""id=>{const v=__models151[id];__cam151(v,'car');LuxNPCTraffic73.update();}""",id);page.wait_for_function("id=>LuxNPCTraffic73.active.has(__models151[id])",arg=id,timeout=40000)
  initial=page.evaluate("""id=>{const W=LuxWorld,C=LuxNPCTraffic73,v=__models151[id],r=C.active.get(v),d=C.cache.get(r.id),scale=r.root.children[0].scale.x,b=new W.THREE.Box3().setFromObject(r.root,true);window.__savedCar151={pos:v.position.toArray(),yaw:v.rotation.y,route:v.userData.route,index:v.userData.routeIndex};return{id:r.id,triangles:d.triangles,draws:d.draws,wheels:r.wheelNodes.length,shared:r.root.children[0].children.flatMap(n=>n.children).filter(m=>m.isMesh).every(m=>d.anchors.some(a=>a.parts.some(p=>p.g===m.geometry))),width:d.size.x*scale,length:d.size.z*scale,hw:v.userData.halfW,hl:v.userData.halfL,ground:b.min.y-v.position.y,legacyHidden:[...r.legacy.keys()].filter(n=>n.visible).length}}""",id);assert initial['id']==id and initial['wheels']==4 and initial['shared'] and abs(initial['ground'])<.08 and initial['width']<=2*initial['hw']+.02 and initial['length']<=2*initial['hl']+.02 and initial['triangles']<=12500,initial
  if id in ['sedan','suv']:
   page.evaluate("""id=>{LuxNPCTraffic73.restore(__models151[id]);}""",id);old=shot(id+'-before');page.evaluate('LuxNPCTraffic73.update()');page.wait_for_function("id=>LuxNPCTraffic73.active.has(__models151[id])",arg=id,timeout=10000);new=shot(id+'-after')
   initial['before']=old;initial['after']=new
  state=page.evaluate("""id=>{const v=__models151[id],s=__savedCar151;return{pos:JSON.stringify(v.position.toArray())===JSON.stringify(s.pos),yaw:v.rotation.y===s.yaw,route:v.userData.route===s.route,index:v.userData.routeIndex===s.index}}""",id);assert all(state.values()),state;initial['unchanged']=state;reports.append(initial);print('car',id,initial,flush=True)
 # Actual moving motorway vehicle advances on its existing route and drives real animated wheel nodes.
 moving=page.evaluate("""()=>{const W=LuxWorld;window.__moving151=W.cars.find(v=>v.visible!==false&&v.userData.routeKind1200==='motorway'&&v.userData.detail720&&!['van','pickup'].includes(v.userData.vehicleClass)&&(v.userData.speedNow||0)>.3);if(!__moving151)return false;__cam151(__moving151,'car');W.player.visible=false;LuxNPCTraffic73.update();return true;}""");assert moving
 page.wait_for_function('LuxNPCTraffic73.active.has(__moving151)',timeout=30000)
 wheel=page.evaluate("""()=>{const W=LuxWorld,A=LuxNPCTraffic73,v=__moving151,r=A.active.get(v),old=v.position.clone(),q=r.wheelNodes[0].quaternion.clone(),route=v.userData.route;let t=performance.now()+1000,peak=0;for(let i=0;i<60;i++){__testStep87(.033,t+=33,false);const z=A.active.get(v);if(z)peak=Math.max(peak,q.angleTo(z.wheelNodes[0].quaternion))}const s=v.userData.signal510;let indicators=false;if(s?.left?.length){for(const a of s.left)a.material.emissiveIntensity=2.2;A.update();const current=A.active.get(v);indicators=current?.indicators.filter(a=>a.side==='left').every(a=>a.n.visible)||false;for(const a of s.left)a.material.emissiveIntensity=.04;A.update()}return{moved:v.position.distanceTo(old),peak,route:v.userData.route===route,active:A.active.has(v),indicators,static:LuxCollision500.blockedStatic(v.position.x,v.position.z,.8)}}""");assert wheel['moved']>.1 and wheel['peak']>.05 and wheel['route'] and wheel['active'] and wheel['indicators'] and not wheel['static'],wheel
 # Actual resident and exact unchanged root pose for A/B.
 page.evaluate("""()=>{__cam151(__person151,'human');LuxNpcHuman151.update();}""");page.wait_for_function('LuxNpcHuman151.active.has(window.__person151)',timeout=45000)
 human=page.evaluate("""()=>{const W=LuxWorld,p=__person151,A=LuxNpcHuman151,r=A.active.get(p),b=new W.THREE.Box3().setFromObject(r.root,true);let meshes=[];r.root.traverse(n=>{if(n.isSkinnedMesh)meshes.push(n)});window.__savedHuman151={pose:p.position.toArray(),yaw:p.rotation.y,route:p.userData.route,index:p.userData.routeIndex};return{report:A.report(),bones:r.bones.size,meshes:meshes.length,allWeighted:meshes.every(m=>m.geometry.attributes.skinWeight&&m.geometry.attributes.skinIndex),skeletons:r.skeletons.length,baseGround:b.min.y-p.position.y,height:b.max.y-b.min.y,shared:meshes.every(m=>{let yes=false;A.source.traverse(n=>{if(n.isMesh&&n.geometry===m.geometry)yes=true});return yes})}}""");assert human['bones']==53 and human['allWeighted'] and human['shared'] and human['report']['triangles']<=14500 and 1.4<human['height']<1.95 and abs(human['baseGround'])<.035,human
 page.evaluate('LuxNpcHuman151.restore(__person151)');human['before']=shot('human-before');page.evaluate('LuxNpcHuman151.update()');page.wait_for_function('LuxNpcHuman151.active.has(__person151)',timeout=15000);human['after']=shot('human-after');human['unchanged']=page.evaluate("""()=>{const p=__person151,s=__savedHuman151;return{pos:JSON.stringify(p.position.toArray())===JSON.stringify(s.pose),yaw:p.rotation.y===s.yaw,route:p.userData.route===s.route,index:p.userData.routeIndex===s.index}}""");assert all(human['unchanged'].values()),human
 movement=page.evaluate("""()=>{LuxWorld.player.visible=true;let p=__person151,A=LuxNpcHuman151,r=A.active.get(p),old=p.position.clone(),q=r.bones.get('thigh_l').quaternion.clone(),route=p.userData.route,t=performance.now()+1000,peak=0;let start=performance.now();for(let i=0;i<90;i++){__testStep87(.033,t+=33,false);const r=A.active.get(p);if(r)peak=Math.max(peak,q.angleTo(r.bones.get('thigh_l').quaternion));}return{moved:p.position.distanceTo(old),peak,elapsed:performance.now()-start,route:p.userData.route===route,active:A.active.has(p),static:LuxCollision500.blockedStatic(p.position.x,p.position.z,.35),profile:Object.entries(__profile).filter(([k])=>k.includes('npc-human-realism')||k.includes('npc-vehicle-realism'))}}""");assert movement['moved']>.08 and movement['moved']<4.2 and movement['peak']>.05 and movement['route'] and movement['active'] and not movement['static'],movement;human['walking']=movement
 # The normal talk target uses the real weighted rendering while legacy route remains intact.
 page.evaluate("""()=>{const p=__person151;LuxWorld.player.position.copy(p.position);LuxWorld.player.position.x+=1.2;LuxNpcHuman151.update();}""");page.wait_for_function('LuxSocial630.target===__person151',timeout=15000);t=page.locator('#talk630');t.tap(timeout=30000) if mobile else page.keyboard.press('f');page.wait_for_function('!!LuxSocial630.conversation150&&LuxNpcHuman151.active.has(__person151)',timeout=15000);assert page.evaluate('LuxSocial630.dialogueCount150===1');page.locator('#talkGoodbye150').click(timeout=15000) if not mobile else page.locator('#talkGoodbye150').tap(timeout=15000)
 after=page.evaluate("""()=>({npc:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length,stats:localStorage.getItem('luxcity_emergency_v438'),vehicle:LuxNPCTraffic73.report(),human:LuxNpcHuman151.report()})""");assert all(before[k]==after[k] for k in before),(before,after);assert not problems,problems
 result={'before':before,'after':after,'cars':reports,'wheel':wheel,'human':human,'problems':problems};(OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));ctx.close();print('PASS',tag,json.dumps({'human':human,'after':after})[:2200],flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
