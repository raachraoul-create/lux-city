"""Actual .126 street material / curb A/B; local SDK fixture, no real accounts."""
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
   names={'index.html','road-network-v1090.js','streetscape-v11570.js','neighborhood-access-v11594.js','street-finish-v115126.js'}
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
 if not previous:page.wait_for_function("LuxWorld.roadKerbTexture?.image?.width===512",timeout=30000)
 result=page.evaluate("""async({previous,poses})=>{
  const W=LuxWorld,T=W.THREE,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,SL=LuxStreetscape11570,ST=LuxStreets11569,C=LuxCollision500,F=LuxRoadWear870,D=LuxDistrict11539,M=LuxMixedUse97,WE=LuxWeather770;
  const world={roads:R.roadPaths,traffic:R.trafficRoutes,lanes:N.lanes,curbs:SL.margins.curbs,strips:SL.margins.strips,plants:SL.plants,boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),features:F.features,rail:ST.plan,homes:M.homes,directory:LuxDirectory124.dir,access:LuxEmergencyAccess115.report()};
  const hash=a=>{let h=2166136261,v=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);for(const n of v)h=Math.imul(h^n,16777619)>>>0;return h.toString(16)};
  const geometry={},feet={count:0,maxShift:0,minShift:100,maxYShift:0,bad:0};for(const [k,g]of[['roads',R.root],['streets',SL.root],['lanes',N.root]]){const meshes=[];g.traverse(n=>{if(n.isMesh){let a=n.geometry.attributes.position.array;const i=n.geometry.index?.array,isKerb=n.name==='StoneKerbs'||n.name.startsWith('NeighborhoodKerb94');if(isKerb){a=a.slice();const base=n.name==='StoneKerbs'?.095:.091;for(let j=0;j<a.length;j+=12){const vert=Math.abs(a[j+1]-a[j+4])>.02;if(!vert)continue;const s0=Math.hypot(a[j]-a[j+3],a[j+2]-a[j+5]),s1=Math.hypot(a[j+9]-a[j+6],a[j+11]-a[j+8]);feet.count+=2;feet.maxShift=Math.max(feet.maxShift,s0,s1);feet.minShift=Math.min(feet.minShift,s0,s1);feet.maxYShift=Math.max(feet.maxYShift,Math.abs(a[j+1]-base),Math.abs(a[j+10]-base));if(!previous&&(Math.abs(s0-.073)>.00008||Math.abs(s1-.073)>.00008))feet.bad++;a[j]=a[j+3];a[j+2]=a[j+5];a[j+9]=a[j+6];a[j+11]=a[j+8];a[j+1]=a[j+10]=base;}}meshes.push({name:n.name,pos:hash(a),index:i?hash(i):null,instances:n.isInstancedMesh?n.count:0})}});geometry[k]=meshes.sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}
  const land=[];for(const lane of N.lanes)for(let z=-110;z<=110;z+=2.5)for(const d of[-3.1,-2.87,-2.81,-2.75,0,2.75,2.81,2.87,3.1])land.push([lane.name,lane.x+d,z,W.localAccessSurfaceHeight(lane.x+d,z)]);
  const kerbs=SL.root.children.filter(n=>n.name==='StoneKerbs'),local=N.root.children.filter(n=>n.name.startsWith('NeighborhoodKerb94')),uvs={count:0,top:0,vertical:0,degenerate:0,minU:Infinity,maxU:0,badV:0};
  for(const n of [...kerbs,...local]){const uv=n.geometry.attributes.uv,p=n.geometry.attributes.position;for(let i=0;i<uv.count;i+=4){const us=[],vs=[],ys=[];for(let j=i;j<i+4;j++){us.push(uv.getX(j));vs.push(uv.getY(j));ys.push(p.getY(j))}const du=Math.max(...us)-Math.min(...us),dv=Math.max(...vs)-Math.min(...vs),vert=Math.max(...ys)-Math.min(...ys)>.02;uvs.count++;if(vert)uvs.vertical++;else uvs.top++;if(du<.01||dv<.01)uvs.degenerate++;uvs.minU=Math.min(uvs.minU,du);uvs.maxU=Math.max(uvs.maxU,du);if(!previous&&(Math.abs(dv-.44)>.0001||vert&&Math.max(...vs)>.5||!vert&&Math.min(...vs)<.5))uvs.badV++;}}
  const ray=new T.Raycaster(),checks=[];W.scene.updateMatrixWorld(true);
  for(const r of R.roadPaths.filter(r=>r.sidewalk)){const spans=SL.margins.curbs.filter(q=>q.road===r.name);for(const p of spans.filter((q,i)=>i%Math.max(1,Math.floor(spans.length/16))===0)){const x=(p.a[0]+p.b[0]+p.c[0]+p.d[0])/4,z=(p.a[1]+p.b[1]+p.c[1]+p.d[1])/4,ix=(p.a[0]+p.d[0])/2,iz=(p.a[1]+p.d[1])/2,dx=ix-x,dz=iz-z,l=Math.hypot(dx,dz);ray.set(new T.Vector3(x,1,z),new T.Vector3(0,-1,0));ray.far=2;const top=ray.intersectObjects(kerbs,false)[0];ray.set(new T.Vector3(ix+dx/l*.25,.13,iz+dz/l*.25),new T.Vector3(-dx/l,0,-dz/l));ray.far=.5;const face=ray.intersectObjects(kerbs,false)[0];checks.push({road:r.name,top:top?.point.y||null,side:face?.point.y||null,valid:!!top&&Math.abs(top.point.y-.161)<.0002&&!!face&&Math.abs(face.point.y-.13)<.001})}}
  const mats={road:[W.roadSurfaceMaterials[0].map.image.width,W.roadSurfaceMaterials[0].map.image.height],walk:[W.roadWalkTexture.image.width,W.roadWalkTexture.image.height],kerb:W.roadKerbTexture?[W.roadKerbTexture.image.width,W.roadKerbTexture.image.height]:null,curbShared:!!W.roadKerbTexture&&[...kerbs,...local].every(n=>n.material.map===W.roadKerbTexture),roughness:W.roadSurfaceMaterials[0].roughness,grip:WE.roadGrip};
  if(!poses){poses={};const median=(q)=>[(q.a[0]+q.d[0])/2,(q.a[1]+q.d[1])/2];for(const [k,road,at]of[['main','hauptstrasse',[-1,62]],['avenue','nordallee',[-37,135]],['ring','stadtring',[-205,-320]]]){const list=SL.margins.curbs.filter(p=>p.road===road);const p=list.sort((a,b)=>Math.hypot(median(a)[0]-at[0],median(a)[1]-at[1])-Math.hypot(median(b)[0]-at[0],median(b)[1]-at[1]))[0];const [x,z]=median(p),ox=(p.b[0]+p.c[0])/2-x,oz=(p.b[1]+p.c[1])/2-z,nx=ox/Math.hypot(ox,oz),nz=oz/Math.hypot(ox,oz),tx=nz,tz=-nx;
    poses[k]={eye:[x-nx*3.1-tx*3.8,1.9,z-nz*3.1-tz*3.8],look:[x+nx*1.1+tx*8,.75,z+nz*1.1+tz*8],player:[x-nx*3,z-nz*3]};
    if(k==='main')poses.close={eye:[x-nx*.88-tx*.95,.68,z-nz*.88-tz*.95],look:[x+nx*.65+tx*1.0,.13,z+nz*.65+tz*1.0],player:[x-nx*2,z-nz*2]};
  }
  const lane=N.lanes.find(q=>q.name==='wohnzufahrt-west');poses.local={eye:[lane.x+1.9,1.65,-50],look:[lane.x+3.4,.15,-43],player:[lane.x,-50]};}
  const vis=[...W.cars,...W.npcs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);for(const[o]of vis)o.visible=false;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;
  let stamp=performance.now()+1000;const shots={},stats={},hemi=W.scene.children.find(n=>n.isHemisphereLight);
  function sun(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();ST.update();M.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0)}
  function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);F.update();M.update();LuxDirectory124.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[k]=W.renderer.domElement.toDataURL();const hidden=W.scene.children.filter(n=>n.visible&&!n.isLight&&![R.root,SL.root,N.root,F.root].includes(n));hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[k].surfaces={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
    // Deterministic all-geometry allocation check, independent of variable
    // scene LOD and camera culling. Real screenshots above remain unmodified.
    if(k==='close'){const all=[],savedRoot=[R.root,SL.root,N.root,F.root].map(n=>[n,n.visible]);F.root.visible=false;for(const g of[R.root,SL.root,N.root]){g.visible=true;g.traverse(n=>{if(n.isMesh){all.push([n,n.visible,n.frustumCulled]);n.visible=true;n.frustumCulled=false;}})}W.renderer.render(W.scene,W.camera);stats[k].fixedSurfaceBudget={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};for(const[n,v,f]of all){n.visible=v;n.frustumCulled=f}for(const[n,v]of savedRoot)n.visible=v;}
    hidden.forEach(n=>n.visible=true);}
  sun(12);for(const [k,p]of Object.entries(poses))capture(k,p);sun(22);capture('night-main',poses.main);capture('night-close',poses.close);for(const[o,z]of vis)o.visible=z;
  return{world,geometry,feet,land,uvs,checks,mats,poses,stats,shots};
 }""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 weather_case.clear();weather_case.update({'weather_code':63,'cloud_cover':94,'temperature_2m':12,'precipitation':2.4,'rain':2.4,'snowfall':0});page.evaluate('async()=>await LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='rain'",timeout=10000)
 result['rain']=page.evaluate("""()=>{LuxRoadWear870.update();return{grip:LuxWeather770.roadGrip,roughness:LuxWorld.roadSurfaceMaterials[0].roughness,patchF:LuxRoadWear870.report().patchRoughness,metalF:LuxRoadWear870.report().metalRoughness}}""")
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'mats',result['mats'],'UV',result['uvs'],'checks',len(result['checks']),'bad',[q for q in result['checks'] if not q['valid']][:5],'stats',result['stats'],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [True] if os.environ.get('ONLY_TOUCH') else [False,True]):
  mode='touch' if mobile else 'desktop';after=run(browser,mobile,False)
  if os.environ.get('CANDIDATE_ONLY'):continue
  before=run(browser,mobile,True,after['poses'])
  assert after['world']==before['world'],'world changed'
  assert after['geometry']==before['geometry'],'mesh positions beyond expected feet or index topology changed'
  assert after['land']==before['land'],'physical local surface index changed'
  assert after['feet']['bad']==0 and abs(after['feet']['maxShift']-.073)<.00008 and after['feet']['maxYShift']<.0041 and before['feet']['maxShift']<1e-6
  assert after['mats']['road']==after['mats']['walk']==[512,512] and after['mats']['kerb']==[512,128] and after['mats']['curbShared']
  assert after['uvs']['degenerate']==after['uvs']['badV']==0 and before['uvs']['degenerate']>0
  assert all(q['valid']for q in after['checks']) and len(after['checks'])>=80
  assert after['rain']==before['rain'] and after['rain']['grip']==.76 and after['rain']['roughness']==.48
  assert after['stats']['close']['fixedSurfaceBudget']==before['stats']['close']['fixedSurfaceBudget']
  report[mode]={'before':before,'after':after};print('PASS exact .126 surface geometry/UV/material/weather A/B',mode,flush=True)
 browser.close();(OUT/('surface-touch-qa.json' if os.environ.get('ONLY_TOUCH') else 'surface-qa.json')).write_text(json.dumps(report,indent=2))
