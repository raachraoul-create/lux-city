"""Fixed walk/drive performance and vehicle-contact-shade diagnosis through local actual entry."""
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
 page.add_init_script("""(() => {window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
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





 print('GROUND PBR QA START',flush=True)
 tag='touch' if mobile else 'desktop';print('GROUND diagnostic',page.evaluate('({ground:window.LuxGroundFinish144?.report(),weather:window.LuxWeather770?.state})'),problems,flush=True);page.wait_for_function("window.LuxGroundFinish144?.report().loaded.asphalt&&LuxGroundFinish144?.report().loaded.paving&&LuxGroundFinish144?.report().loaded.grass",timeout=25000)
 source['mode']='clear';assert page.evaluate('LuxWeather770.refresh()');assert page.evaluate('LuxWeather770.state')=='clear'
 actual=page.evaluate("LuxGroundFinish144.report()");assert actual['sizes']==[512,512,320] and actual['grassRepeat']==[250,250] and not actual['errors'] and not actual['normalAttached'],actual
 result=page.evaluate("""async()=>{const W=LuxWorld,T=W.THREE,R=W.renderer,C=W.camera,D=LuxDistrict11539,F=LuxGroundFinish144,road=W.roadSurfaceMaterials[0].map,walk=W.roadWalkTexture,grass=W.terrainGrassTexture,weather=LuxWeather770;
 const world=()=>JSON.stringify({roads:LuxRoadNetwork1200.roadPaths,traffic:LuxRoadNetwork1200.trafficRoutes,boxes:LuxCollision500.boxes().map(({x,z,hx,hz,rot})=>({x,z,hx,hz,rot})),lots:D.lots,homes:W.houseSites.map(({x,z,w,d,rot})=>({x,z,w,d,rot})),objects:W.scene.children.length});
 const st=await import('./street-finish-v115126.js'),vg=await import('./verge-surface-v11513.js?b=20261220turf51');const initial=world(),maps=[road,walk,grass],afterData=maps.map(t=>t.image.getContext('2d').getImageData(0,0,t.image.width,t.image.height));const old=[st.streetFinishPixels126('road'),st.streetFinishPixels126('walk'),vg.vergeSurfacePixels()].map((a,i)=>new ImageData(a,maps[i].image.width,maps[i].image.height));
 const diff=afterData.map((a,i)=>{const b=old[i].data;let n=0,s=0;for(let j=0;j<b.length;j+=4){const d=Math.abs(a.data[j]-b[j])+Math.abs(a.data[j+1]-b[j+1])+Math.abs(a.data[j+2]-b[j+2]);n+=d>3;s+=d}return{changed:n,total:b.length/4,mean:s/(b.length*.75)}});
 function setMaps(previous){const src=previous?old:afterData;maps.forEach((t,i)=>{t.image.getContext('2d').putImageData(src[i],0,0);if(i===2)t.repeat.set(previous?85:250,previous?85:250);t.needsUpdate=true});weather.refreshGroundTexture();}
 R.shadowMap.enabled=false;W.sun.castShadow=false;R.setPixelRatio(1);R.setSize(innerWidth,innerHeight,false);C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();let stamp=performance.now()+1000;for(let i=0;i<120;i++)window.__testStep87(.033,stamp+=33,false);LuxLife.state.hour=12;LuxLife.state.minute=0;LuxDayNight720.calc();LuxGameplay632.rebaseClock();
 const poses=[{key:'road',eye:[4,3.8,53],look:[4,1.3,60]},{key:'close',eye:[1.5,1.5,57],look:[-1,0,65]},{key:'street',eye:[-1,2.4,-130],look:[0,1.6,-95]}],shots=[],stats=[];function shot(name){R.render(W.scene,C);const t=performance.now();R.render(W.scene,C);R.getContext().finish();stats.push({name,calls:R.info.render.calls,tris:R.info.render.triangles,ms:performance.now()-t,textures:R.info.memory.textures});shots.push({name,img:R.domElement.toDataURL()})}
 F.setQuality('balanced');for(const p of poses){W.player.position.set(p.eye[0],0,p.eye[2]);C.position.set(...p.eye);C.lookAt(...p.look);C.updateMatrixWorld(true);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);setMaps(true);shot(p.key+'-before');setMaps(false);shot(p.key+'-after')}
 setMaps(false);return{shots,stats,diff,unchanged:initial===world(),textureIds:maps.map(t=>t.uuid),report:F.report(),groundMapSame:W.ground.material.map===grass};}""");assert result['unchanged'] and result['groundMapSame'] and all(x['changed']>x['total']*.4 for x in result['diff']),{k:v for k,v in result.items() if k!='shots'}
 for im in result.pop('shots'):(OUT/(tag+'-'+im['name']+'.png')).write_bytes(base64.b64decode(im['img'].split(',',1)[1]))
 for i in range(0,len(result['stats']),2):
  x,y=result['stats'][i:i+2];assert x['calls']==y['calls'] and x['tris']==y['tris'] and x['textures']==y['textures'],(x,y)
 page.evaluate("LuxGroundFinish144.setQuality('high')")
 if not mobile:page.wait_for_function('LuxGroundFinish144.report().normalAttached',timeout=20000)
 high=page.evaluate("""()=>{const W=LuxWorld,A=LuxGroundFinish144,R=W.renderer;R.render(W.scene,W.camera);return{report:A.report(),same:W.roadSurfaceMaterials[0].normalMap===W.roadSurfaceMaterials[1].normalMap,unique:W.roadSurfaceMaterials[0].normalMap?.uuid||null,strength:W.roadSurfaceMaterials[0].normalScale.x,textures:R.info.memory.textures,calls:R.info.render.calls,tris:R.info.render.triangles}}""")
 if mobile:assert not high['report']['normalAttached'] and not high['report']['loaded']['normal'] and high['unique'] is None,high
 else:assert high['report']['normalAttached'] and high['report']['normalSize']==[256,256] and high['same'] and high['strength']==.45,high
 source['mode']='rain';assert page.evaluate('LuxWeather770.refresh()');wet=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer;R.render(W.scene,W.camera);return{state:LuxWeather770.state,rough:W.roadSurfaceMaterials[0].roughness,metal:W.roadSurfaceMaterials[0].metalness,normal:W.roadSurfaceMaterials[0].normalScale.x,img:R.domElement.toDataURL()}}""");assert wet['state']=='rain' and wet['rough']==.48 and wet['metal']==.055,{k:v for k,v in wet.items() if k!='img'}
 if not mobile:assert wet['normal']==.28
 (OUT/(tag+'-rain-after.png')).write_bytes(base64.b64decode(wet.pop('img').split(',',1)[1]))
 page.evaluate("LuxGroundFinish144.setQuality('low')");low=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer;R.render(W.scene,W.camera);return{report:LuxGroundFinish144.report(),map:W.roadSurfaceMaterials[0].normalMap===null,textures:R.info.memory.textures}}""");assert low['map'] and not low['report']['normalAttached'],low
 source['mode']='snow';assert page.evaluate('LuxWeather770.refresh()');snow=page.evaluate("""()=>{const W=LuxWorld,R=W.renderer;R.render(W.scene,W.camera);return{state:LuxWeather770.state,cover:LuxWeather770.surfaceState,repeat:[W.ground.material.map.repeat.x,W.ground.material.map.repeat.y],isOriginal:W.ground.material.map===W.terrainGrassTexture,img:R.domElement.toDataURL()}}""");assert snow['state']=='snow' and snow['cover']['snowCover'] and snow['repeat']==[250,250] and not snow['isOriginal'],{k:v for k,v in snow.items() if k!='img'}
 (OUT/(tag+'-snow-after.png')).write_bytes(base64.b64decode(snow.pop('img').split(',',1)[1]))
 source['mode']='clear';assert page.evaluate('LuxWeather770.refresh()');dry=page.evaluate("""()=>({state:LuxWeather770.state,original:LuxWorld.ground.material.map===LuxWorld.terrainGrassTexture,repeat:[LuxWorld.ground.material.map.repeat.x,LuxWorld.ground.material.map.repeat.y]})""");assert dry['original'] and dry['repeat']==[250,250],dry
 result.update(high=high,wet=wet,low=low,snow=snow,dry=dry,problems=problems);assert not problems,problems;(OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));print('RESULT',tag,json.dumps(result)[:2600],flush=True);ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
