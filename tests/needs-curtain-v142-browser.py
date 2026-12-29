"""Fixed walk/drive performance and vehicle-contact-shade diagnosis through local actual entry."""
import base64,json,os,threading,hashlib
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
 page.add_init_script("""(() => {window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
 if not mobile:page.add_init_script("if(!localStorage.getItem('luxcity_gameplay_v630'))localStorage.setItem('luxcity_gameplay_v630',JSON.stringify({needs:{hunger:0,durst:0,energie:0,hygiene:0},wellness:0,lastGameMinute:0,warnings:{legacy:true}}))")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 page.wait_for_function("!!window.LuxGameplay632&&!!window.LuxLife",timeout=30000)
 pre=page.evaluate("""()=>{let G=LuxGameplay632,L=LuxLife.state,old={year:L.year,month:L.month,day:L.day,hour:L.hour,minute:L.minute},before={...G.state.needs},saved=localStorage.getItem('luxcity_gameplay_v630');L.day+=12;G.advance();const after={...G.state.needs},sameSave=saved===localStorage.getItem('luxcity_gameplay_v630');Object.assign(L,old);return{before,after,sameSave}}""");assert pre['before']==pre['after'] and pre['sameSave'],pre
 assert all(v==(100 if mobile else 0) for v in pre['before'].values()),pre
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





 print('LIFECYCLE AND TOWER QA START',flush=True)
 tag='touch' if mobile else 'desktop'
 # Reproduce original on-screen zero needs, preserve saved values, use actual UI for recovery.
 page.wait_for_function("!!window.LuxHomeAccess840&&!!window.LuxHomeInterior800&&!!window.LuxHomeActions806&&!!window.LuxSupermarket800&&!!window.LuxNavigation861",timeout=30000)
 initial=page.evaluate("({needs:{...LuxGameplay632.state.needs},wellness:LuxGameplay632.state.wellness,warnings:LuxGameplay632.state.warnings})")
 if not mobile:assert all(v==0 for v in initial['needs'].values()),initial
 page.evaluate("""()=>{Object.assign(LuxGameplay632.state.needs,{hunger:0,durst:0,energie:0,hygiene:0});LuxGameplay632.recompute();LuxGameplay632.save();LuxGameplay632.refreshHud();LuxGameplay632.rebaseClock();}""")
 if mobile:page.locator('#simHud').tap(timeout=30000)
 else:page.locator('#simHud').click(timeout=30000)
 assert page.locator('#needsHomeRoute142').is_visible() and page.locator('#needsMarketRoute142').is_visible();page.screenshot(path=str(OUT/f'{tag}-needs-help.png'))
 page.locator('#needsMarketRoute142').click(timeout=30000);market=page.evaluate('LuxNavigation861.currentWaypoint124()');assert market['owner']=='needs142' and market['label']=='Lux Markt',market
 page.locator('#simHud').click(timeout=30000);page.locator('#needsHomeRoute142').click(timeout=30000);home=page.evaluate('LuxNavigation861.currentWaypoint124()');assert home['owner']=='needs142' and isinstance(home['x'],(int,float)),home
 # Actual walk and access through game controls, zero values not blocking movement.
 if mobile:
  joy=page.locator('#joy850').bounding_box();cx=joy['x']+joy['width']/2;cy=joy['y']+joy['height']/2;cdp=ctx.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy,'id':1}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx,'y':cy-35,'id':1}]})
 else:page.keyboard.down('w')
 assert page.evaluate('LuxWorld.keys.w')==1
 moved=page.evaluate("""()=>{const W=LuxWorld;W.player.position.set(4,0,60);W.yaw=0;let t=performance.now();for(let i=0;i<8;i++)window.__testStep87(.033,t+=33,false);return Math.hypot(W.player.position.x-4,W.player.position.z-60)}""");assert moved>1,moved
 if mobile:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 else:page.keyboard.up('w')
 door=page.evaluate("""()=>{const p=LuxHomeAccess840.resolve();if(!p)throw Error('missing starter home');LuxWorld.player.position.set(p.x,0,p.z);return p}""");page.wait_for_function("document.getElementById('homeAccess840').style.display==='block'",timeout=10000)
 if mobile:page.locator('#homeAccessBtn840').tap(timeout=20000)
 else:page.keyboard.press('e')
 page.wait_for_function("LuxHomes520.inside&&LuxHomeInterior800.activeId&&document.getElementById('homeActions806').style.display==='block'",timeout=25000)
 page.locator('#homeActions806>button').click(timeout=30000)
 before=page.evaluate("({stock:LuxSupermarket800.state.meals,cash:LuxLife.state.cash})")
 for action in ['bed','shower','fridge','sink']:
  page.locator(f'#homeActions806 [data-a="{action}"]').click(timeout=25000)
 recovery=page.evaluate("""()=>{LuxGameplay632.advance();return{needs:{...LuxGameplay632.state.needs},wellness:LuxGameplay632.state.wellness,stock:LuxSupermarket800.state.meals,cash:LuxLife.state.cash}}""");assert min(recovery['needs'].values())>=95 and recovery['stock']==before['stock']-1 and recovery['cash']==before['cash'],recovery
 page.screenshot(path=str(OUT/f'{tag}-needs-recovered.png'))
 lifecycle=page.evaluate("""()=>{let G=LuxGameplay632,L=LuxLife.state;G.rebaseClock();const before={...G.state.needs};dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));L.day+=1;G.advance();const paused={...G.state.needs};dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));G.advance();const resumed={...G.state.needs};L.day-=2;G.advance();const backward={...G.state.needs};L.minute+=10;G.advance();const forward={...G.state.needs};return{before,paused,resumed,backward,forward,saved:JSON.parse(localStorage.getItem('luxcity_gameplay_v630'))}}""");assert lifecycle['before']==lifecycle['paused']==lifecycle['resumed']==lifecycle['backward'],lifecycle
 assert abs(lifecycle['forward']['hunger']-(lifecycle['before']['hunger']-.65))<1e-6 and lifecycle['saved']['needs']==lifecycle['forward'],lifecycle
 page.locator('#homeActions806 [data-a="exit"]').click(timeout=30000);page.wait_for_function('!LuxHomes520.inside',timeout=20000)
 print('needs verified',tag,pre,initial,recovery,lifecycle,flush=True)
 result=page.evaluate("""async()=>{const W=LuxWorld,T=W.THREE,D=LuxDistrict11539,R=W.renderer,C=W.camera,scene=W.scene,towers=D.node.children.filter(n=>n.name==='DistrictCurtainTowers'),lots=D.lots.filter(b=>b.zone==='tower');
 const snapshot=()=>JSON.stringify({lots:D.lots,boxes:LuxCollision500.boxes().map(({x,z,hx,hz,rot})=>({x,z,hx,hz,rot})),roads:LuxRoadNetwork1200.roadPaths,traffic:LuxRoadNetwork1200.trafficRoutes,geometry:towers.map(m=>({count:m.count,positions:Array.from(m.geometry.attributes.position.array),indices:Array.from(m.geometry.index.array),instances:Array.from(m.instanceMatrix.array),colors:Array.from(m.instanceColor.array)})),batches:D.batches,meshCount:D.node.children.length});const world=snapshot(),newMat=towers[0].material,oldMat=newMat.clone(),oldModule=await import('./_qa141_skyline.js');oldModule.installCurtainWall(T,oldMat,D.finish.anisotropy);const flat=new T.MeshStandardMaterial({color:0xffffff,roughness:.30,metalness:.16});
 const iso=new T.Scene();iso.background=scene.background.clone();scene.children.filter(n=>n.isLight).forEach(n=>{const c=n.clone();c.castShadow=false;iso.add(c)});iso.environment=scene.environment;const it=towers.map(t=>t.clone(false));it.forEach(t=>{t.visible=true;iso.add(t)});const lightpairs=scene.children.filter(n=>n.isLight).map((n,i)=>[n,iso.children.filter(n=>n.isLight)[i]]);
 const m=new T.Matrix4(),v=new T.Vector3(),a=new T.Vector3(),boxes=[];for(const o of towers){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);a.setFromMatrixScale(m);boxes.push({x:v.x,y:v.y,z:v.z,w:a.x,h:a.y,d:a.z});}}const overlaps=[];for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){let a=boxes[i],b=boxes[j];if(Math.abs(a.x-b.x)<(a.w+b.w)/2-.001&&Math.abs(a.y-b.y)<(a.h+b.h)/2-.001&&Math.abs(a.z-b.z)<(a.d+b.d)/2-.001)overlaps.push([i,j]);}
 let stamp=performance.now()+1000;R.shadowMap.enabled=false;W.sun.castShadow=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();
 const shots=[],stats=[],choose=(mat)=>{towers.forEach(t=>t.material=mat);it.forEach(t=>t.material=mat)};
 const shot=(name,world)=>{R.render(world,C);const t=performance.now();R.render(world,C);R.getContext().finish();stats.push({name,calls:R.info.render.calls,tris:R.info.render.triangles,ms:performance.now()-t});shots.push({name,img:R.domElement.toDataURL()})};
 const poses=[{key:'photo',eye:[4,3.8,53],look:[-28,26,10]},{key:'street',eye:[-1,2.4,-130],look:[0,28,-20]}];
 function time(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();for(let i=0;i<120;i++)window.__testStep87(.033,stamp+=33,false);LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();window.__testStep87(.016,stamp+=16,false);LuxGameplay632.rebaseClock();oldMat.userData.luxCurtainNight.value=newMat.userData.luxCurtainNight.value;iso.background.copy(scene.background);lightpairs.forEach(([a,b])=>{if(b){b.intensity=a.intensity;b.color?.copy(a.color);if(a.groundColor)b.groundColor.copy(a.groundColor)}});}
 for(const h of [12,22]){time(h);for(const p of poses){C.position.set(...p.eye);C.lookAt(...p.look);C.updateMatrixWorld(true);W.player.position.set(p.eye[0],0,p.eye[2]);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);choose(oldMat);shot(h+'-'+p.key+'-before',scene);choose(newMat);shot(h+'-'+p.key+'-after',scene);if(p.key==='photo'){choose(oldMat);shot(h+'-'+p.key+'-iso-before',iso);choose(newMat);shot(h+'-'+p.key+'-iso-after',iso);choose(flat);shot(h+'-'+p.key+'-iso-flat',iso);choose(newMat);}}}
 const same=world===snapshot();if(!same)throw Error('Geometry or world changed');choose(newMat);oldMat.dispose();flat.dispose();it.forEach(m=>iso.remove(m));return{version:D.finish.curtainStabilityVersion,sections:boxes.length,towers:lots.length,overlaps,stats,shots,same};}""")
 for im in result.pop('shots'):(OUT/(tag+'-'+im['name']+'.png')).write_bytes(base64.b64decode(im['img'].split(',',1)[1]))
 assert result['version']=='11.5.142' and result['same'] and not result['overlaps'],result
 byname={s['name']:s for s in result['stats']};
 for k,v in byname.items():
  if k.endswith('-before'):
   a=byname[k.replace('-before','-after')];assert v['calls']==a['calls'] and v['tris']==a['tris'],(v,a)
 result.update(preLogin=pre,initial=initial,recovery=recovery,lifecycle=lifecycle,market=market,home=home,moved=moved,problems=problems)
 (OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));assert not problems,problems;print('RESULT',tag,json.dumps(result)[:3000],flush=True);ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
