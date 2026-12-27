"""Actual .99/.100 game: local walking on paved routes, stable existing actor count, no visible teleport, dynamic yield and scenes."""
import base64,json,os,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ['LUX_ARCH_BASE'])
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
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
   names={'game-core-v711.js','index.html','fire-station-premium-v950.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1).replace('W.registerTick(dt=>Object.values(fleet).forEach(f=>step(f,dt)))','W.registerTick(window.__testEmergencyStep112=dt=>Object.values(fleet).forEach(f=>step(f,dt)))',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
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
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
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
 if not previous:page.wait_for_function("!!LuxFirePremium950.staticBatch112?.merged",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)
 # Actual existing fire station entrance/exit (fictional game only).
 entered=page.evaluate("""()=>{const d=LuxSystems330.doors.fire;LuxWorld.player.position.set(d.x,0,d.z);return LuxInteriors530.use('fire')}""");assert entered
 page.wait_for_function("LuxInteriors530.inside==='fire'&&!LuxInteriors530.busy",timeout=12000);inside=page.evaluate("""()=>({inside:LuxInteriors530.inside,group:LuxInteriors530.groups.fire.visible,door:LuxSystems330.doors.fire,p:LuxWorld.player.position.toArray()})""");assert inside['group']
 exited=page.evaluate("""()=>{const r=LuxInteriors530.rooms.fire;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return LuxInteriors530.use()}""");assert exited
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy",timeout=12000);exitResult=page.evaluate("""()=>({inside:LuxInteriors530.inside,p:LuxWorld.player.position.toArray(),door:LuxSystems330.doors.fire})""")
 roughness=page.evaluate("""()=>({state:LuxWeather560.state,value:LuxFirePremium950.roadSegs[0].material.roughness})""")
 weather_case.update({'weather_code':61,'cloud_cover':95,'precipitation':2,'rain':2})
 wet=page.evaluate("""async()=>{await LuxWeather560.refresh();let stamp=performance.now()+1000;for(let i=0;i<200;i++)window.__testStep87(.03,stamp+=30,false);return{state:LuxWeather560.state,value:LuxFirePremium950.roadSegs[0].material.roughness,refs:LuxFirePremium950.roadSegs.every(n=>n.parent===LuxFirePremium950.root)}}""")
 weather_case.update({'weather_code':0,'cloud_cover':8,'precipitation':0,'rain':0})
 dry=page.evaluate("""async()=>{await LuxWeather560.refresh();let stamp=performance.now()+1000;for(let i=0;i<200;i++)window.__testStep87(.03,stamp+=30,false);return{state:LuxWeather560.state,value:LuxFirePremium950.roadSegs[0].material.roughness,refs:LuxFirePremium950.roadSegs.every(n=>n.parent===LuxFirePremium950.root)}}""")
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,G=LuxFirePremium950,E=LuxEmergency501,C=LuxCollision500,D=LuxDistrict11539,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,A=LuxAtmosphere780;const root=G.root,F=LuxCityServices.buildings.find(b=>b.id==='fire'),door={...LuxSystems330.doors.fire},apron=root.children.find(n=>n.userData?.firePremiumApron),world={lots:D.lots,boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,homes:LuxMixedUse97.homes,roofs:LuxMixedUse97.roofPlan,shops:LuxMixedUse97.displayPlan,shelters:ST.plan.shelters,fireDoor:door,fireBuilding:F,roadSegments:G.roadSegs.map(n=>({position:n.position.toArray(),rotation:n.rotation.toArray(),geometry:n.geometry.parameters,attached:n.parent===root})),apron:{position:apron.position.toArray(),geometry:apron.geometry.parameters,attached:apron.parent===root},doorBlocked:C.blockedStatic(door.x,door.z,.42)};
 root.updateMatrixWorld(true);const materials=new Map(),textureIDs=new Map(),v=new T.Vector3(),nm=new T.Matrix3(),actualMeshes=[];function tex(t){if(!t)return null;if(textureIDs.has(t))return textureIDs.get(t);const im=t.image;let data=im?.data;try{if(!data&&im?.getContext)data=im.getContext('2d').getImageData(0,0,im.width,im.height).data}catch(e){}let h=2166136261;if(data)for(let i=0;i<data.length;i++)h=Math.imul(h^data[i],16777619)>>>0;const k=[im?.width,im?.height,h,t.repeat.toArray(),t.offset.toArray(),t.rotation,t.colorSpace];textureIDs.set(t,k);return k}function sig(m){return JSON.stringify([m.type,m.color?.getHexString(),m===G.roadSegs[0].material?'weather-responsive':m.roughness,m.metalness,m.emissive?.getHexString(),m.side,m.opacity,m.depthWrite,tex(m.map)])}
 function add(n){const k=sig(n.material)+'|'+n.castShadow+'|'+n.receiveShadow+'|'+n.layers.mask,a=materials.get(k)||{corners:0,triangles:0,sum:Array(8).fill(0),abs:Array(8).fill(0),min:Array(3).fill(Infinity),max:Array(3).fill(-Infinity)};const g=n.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv;nm.getNormalMatrix(n.matrixWorld);const len=g.index?.count||p.count;for(let i=0;i<len;i++){const j=g.index?g.index.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(n.matrixWorld);const p0=[v.x,v.y,v.z];v.fromBufferAttribute(q,j).applyNormalMatrix(nm);const row=[...p0,v.x,v.y,v.z,u.getX(j),u.getY(j)];for(let k=0;k<8;k++){a.sum[k]+=row[k];a.abs[k]+=Math.abs(row[k]);if(k<3){a.min[k]=Math.min(a.min[k],row[k]);a.max[k]=Math.max(a.max[k],row[k])}}}a.corners+=len;a.triangles+=len/3;materials.set(k,a);actualMeshes.push(n)}root.traverse(n=>{if(n.isMesh)add(n)});const fingerprint=Object.fromEntries([...materials.entries()].sort(([a],[b])=>a.localeCompare(b))),ray=new T.Raycaster(),rayHits=[];for(const x of Array.from({length:49},(_,i)=>(i-24)*.5+.013)){ray.set(new T.Vector3(F.x+x,2.4,F.z+43),new T.Vector3(0,0,-1));ray.far=60;const first=ray.intersectObjects(actualMeshes,false)[0];rayHits.push({x,distance:first?.distance??null})}for(const n of G.roadSegs){for(const x of [-.173,0,.273]){ray.set(new T.Vector3(n.position.x+x,3,n.position.z+.117),new T.Vector3(0,-1,0));ray.far=5;const first=ray.intersectObjects(actualMeshes,false)[0];rayHits.push({x:n.position.x+x,z:n.position.z+.117,distance:first?.distance??null})}}
 // Dispatch a fictional test-only fire response, using the real existing
 // dispatch and actual tick callbacks. No outside request or real account data.
 const f=E.fleet.Feuerwehr,engine=f.v,engineCount=()=>{let n=0;engine.traverse(o=>{if(o.isMesh)n++});return n};const preExistingLaneDrift={base:{...f.base},actual:engine.position.toArray(),distance:Math.hypot(engine.position.x-f.base.x,engine.position.z-f.base.z),ordinaryRouteAssigned:Array.isArray(engine.userData.route),state:f.state};engine.position.set(f.base.x,0,f.base.z);const engineBefore={isActive:G.fireEngine===engine,meshCount:engineCount(),halfW:engine.userData.halfW,halfL:engine.userData.halfL,r:engine.userData.r,position:engine.position.toArray(),state:f.state};W.player.position.set(0,0,45);const savedRandom=Math.random;Math.random=()=>.37;const mission=E.dispatch('Feuerwehr');Math.random=savedRandom;if(!mission)throw Error('Fictional test dispatch unavailable');const route=f.route.map(q=>({x:q.x,z:q.z})),from=engine.position.clone();let stamp=performance.now()+1000,maxStep=0,steps=0;for(let i=0;i<200;i++){const p=engine.position.clone();window.__testEmergencyStep112(.03);const d=engine.position.distanceTo(p);maxStep=Math.max(maxStep,d);if(d>.00001)steps++}const dispatch={job:mission.job,target:[mission.x,mission.z],route,from:from.toArray(),to:engine.position.toArray(),distance:engine.position.distanceTo(from),maxStep,steps,state:f.state,engineBefore,engineAfter:{isActive:G.fireEngine===engine,meshCount:engineCount(),halfW:engine.userData.halfW,halfL:engine.userData.halfL,r:engine.userData.r}};
 const walkers=[...LuxNeighborhoodPedestrians100.actors,...LuxUrbanPedestrians101.actors],initial=walkers.map(a=>[a.person.position.x,a.person.position.z,a.person.position.y]);for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),position:[a.person.position.x,a.person.position.y,a.person.position.z],legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 if(!poses){const x=F.x,z=F.z,loc=(eye,look)=>({eye:[x+eye[0],eye[1],z+eye[2]],look:[x+look[0],look[1],z+look[2]],player:[x+eye[0],z+eye[2]]});poses={front:loc([7,3.8,43],[0,3.5,17]),side:loc([-29,4.0,28],[0,3.7,17]),access:loc([-32,2.9,48],[-9,.7,24]),above:loc([-35,23,48],[-8,2.0,26]),skyline:{eye:[-115,26,-100],look:[8,32,8],player:[-115,-100]}}}
 const iso=new T.Scene();iso.background=new T.Color(0x9caec2);const ih=new T.HemisphereLight(0xd9e6ff,0x6a7280,.78),is=new T.DirectionalLight(0xffefd7,1.3);is.position.set(-80,120,100);iso.add(ih,is);const isoRoot=root.clone(true);iso.add(isoRoot);
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car,...Object.values(E.fleet).map(f=>f.v)])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();const stats={},shots={},phases=[];
 function time(hour){for(let i=0;i<150;i++){LuxLife.state.hour=hour;LuxLife.state.minute=0;if(i===0)LuxDayNight720.calc();window.__testStep87(.06,stamp+=60,false)}LuxLife.state.hour=hour;LuxLife.state.minute=0;LuxDayNight720.calc();window.__testStep87(.016,stamp+=16,false);A.update(0);ST.update();const lamps=actualMeshes.filter(n=>n.material.emissive?.getHex()).map(n=>n.material.emissiveIntensity).sort((a,b)=>a-b);phases.push({hour,lamps,roadRoughness:G.roadSegs[0].material.roughness})}
 function shot(k,p,isolated=false,dark=false){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();A.update(0);for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car,...Object.values(E.fleet).map(f=>f.v)])o.visible=false;const oldExp=W.renderer.toneMappingExposure;if(isolated){ih.intensity=dark?.37:.78;is.intensity=dark?.075:1.3;iso.background.setHex(dark?0x182439:0x9caec2);W.renderer.toneMappingExposure=.92}W.renderer.render(isolated?iso:W.scene,W.camera);W.renderer.render(isolated?iso:W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(!isolated){const was=root.visible;root.visible=false;W.renderer.render(W.scene,W.camera);W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};stats[k].withoutFire=q;stats[k].fireDelta={calls:stats[k].calls-q.calls,tris:stats[k].tris-q.tris};root.visible=was}W.renderer.toneMappingExposure=oldExp}
 time(12);for(const[k,p]of Object.entries(poses)){shot('day-'+k,p);shot('iso-day-'+k,p,true,false)}time(22);for(const[k,p]of Object.entries(poses).filter(([k])=>['front','side'].includes(k))){shot('night-'+k,p);shot('iso-night-'+k,p,true,true)}return{world,fingerprint,rayHits,movement,dispatch,preExistingLaneDrift,stats,shots,poses,phases,fireMeshes:actualMeshes.length,fireBatch:G.staticBatch112??null};}""",{'previous':previous,'poses':poses})
 result['entrance']=inside;result['exit']=exitResult;result['weather']={'initial':roughness,'wet':wet,'dry':dry}
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('fire QA',mobile,previous,'meshes',result['fireMeshes'],'report',result['fireBatch'],'dispatch',result['dispatch'],'iso',result['stats']['iso-day-front'],result['stats']['iso-day-above'],'weather',result['weather'],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or door/road geometry changed';assert after['movement']==before['movement'];assert after['entrance']==before['entrance'] and after['exit']==before['exit'];assert after['entrance']['inside']=='fire' and after['exit']['inside'] is None;assert after['fireBatch']['before']['triangles']==after['fireBatch']['after']['triangles'] and after['fireBatch']['merged']>40;assert after['fireBatch']['roadReferencesKept'] and after['fireBatch']['apronKept'] and after['fireBatch']['junctionKept'];assert after['fingerprint'].keys()==before['fingerprint'].keys();assert after['dispatch']==before['dispatch'],(after['dispatch'],before['dispatch']);assert after['dispatch']['engineBefore']['isActive'] and after['dispatch']['engineAfter']['isActive'] and after['dispatch']['distance']>1,after['dispatch'];maxerr=0
  for k,a in after['fingerprint'].items():
   b=before['fingerprint'][k];assert a['corners']==b['corners'] and a['triangles']==b['triangles'],(k,a,b);err=max(abs(x-y)/a['corners'] for x,y in zip(a['sum']+a['abs'],b['sum']+b['abs']));maxerr=max(maxerr,err);assert err<.00008,(k,err);assert max(abs(x-y)for x,y in zip(a['min']+a['max'],b['min']+b['max']))<.0003,(k,a,b)
  for a,b in zip(after['rayHits'],before['rayHits']):assert a['distance'] is None and b['distance'] is None or a['distance'] is not None and b['distance'] is not None and abs(a['distance']-b['distance'])<.0002,(a,b)
  assert all(a['lamps']==b['lamps'] for a,b in zip(after['phases'],before['phases']));assert after['weather']['wet']['state']==before['weather']['wet']['state']=='rain' and after['weather']['dry']['state']==before['weather']['dry']['state']=='clear';assert all(x['refs'] for x in [after['weather']['wet'],before['weather']['wet'],after['weather']['dry'],before['weather']['dry']]);assert max(abs(after['weather'][k]['value']-before['weather'][k]['value'])for k in ['wet','dry'])<.002;assert after['weather']['wet']['value']<.485 and after['weather']['dry']['value']>.875
  pix={}
  for tag in [k for k in after['stats'] if k.startswith('iso-')]:
   a,b=after['stats'][tag],before['stats'][tag];old=Image.open(OUT/f'{kind}-before-{tag}.png').convert('RGB');new=Image.open(OUT/f'{kind}-after-{tag}.png').convert('RGB');diff=ImageChops.difference(old,new);pixels=list(diff.getdata());mean=sum(sum(p)for p in pixels)/(3*len(pixels));large=sum(1 for p in pixels if max(p)>12);pix[tag]={'meanDifference':mean,'pixelsOver12':large,'pixelCount':len(pixels),'callsBefore':b['calls'],'callsAfter':a['calls'],'trisBefore':b['tris'],'trisAfter':a['tris']};assert mean<.12 and large/len(pixels)<.002,(kind,tag,pix[tag]);assert a['calls']<=b['calls']+2,(kind,tag,a,b);assert a['tris']<=b['tris']*1.12+500,(kind,tag,a,b)
  gains=[q['callsBefore']-q['callsAfter']for q in pix.values()];assert max(gains)>40 and sum(gains)>120,(kind,gains);report[kind]={'before':before,'after':after,'pixels':pix,'maxMomentError':maxerr}
 browser.close();(OUT/'fire-batch-qa.json').write_text(json.dumps(report,indent=2))
