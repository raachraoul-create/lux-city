"""Actual storefront finish and existing directory QA. Local synthetic browser fixture, no real accounts."""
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
   names={'index.html','mixed-use-buildings-v11597.js','storefront-finish-v115125.js'}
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
 if not previous:page.wait_for_function("LuxMixedUse97.finishVersion==='11.5.125'",timeout=35000)
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,M=LuxMixedUse97,C=LuxCollision500,D=LuxDirectory124,N=LuxRoadNetwork1200,R=new T.Raycaster(),{worldPoint}=await import('./neighborhood-infill-plan-v11596.js');
 const world={roads:N.roadPaths,traffic:N.trafficRoutes,groups:LuxTraffic861.signals.map(s=>({axis:s.axis,pos:s.group.position.toArray(),rot:s.group.rotation.y})),boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,homes:M.homes,shops:LuxShopfrontWalk104.plan.accepted,dir:D.dir,ramps:LuxShelterAccess108.report(),home:LuxNavigation870.ownHome(),services:LuxNavigation870.services()};
 const all=[],glass=[],products=[];M.root.traverse(n=>{if(n.isMesh){all.push(n);if(n.material?.transparent&&n.renderOrder===2&&!n.name.includes('Contact'))glass.push(n);if(n.name==='LuxShopDisplayBatch107')products.push(n)}});W.scene.updateMatrixWorld(true);
 const report=M.report(),checks=[],stock=[],plaque=[],walks=[],homes=new Map(M.homes.map(h=>[h.id,h]));function ray(meshes,h,x,z,y,direction='front',start=.75){const a=worldPoint(h,x,z+start),b=worldPoint(h,x,z);const from=new T.Vector3(a[0],y,a[1]),to=new T.Vector3(b[0],y,b[1]);R.set(from,to.sub(from).normalize());R.far=5;return R.intersectObjects(meshes,false)[0]}
 function down(meshes,h,x,z,y){const a=worldPoint(h,x,z);R.set(new T.Vector3(a[0],y,a[1]),new T.Vector3(0,-1,0));R.far=2;return R.intersectObjects(meshes,false)[0]?.point.y??null}
 if(!previous){for(const g of glass){const k=g.userData.storefront125;if(!k)continue;const h=homes.get(k.home),hits=[];for(const p of k.panes){const x=p.a+(p.b-p.a)*.32,y=p.y0+(p.y1-p.y0)*.43,hit=ray(all,h,x,k.glassZ,y);hits.push({kind:p.kind,hit:hit?.object===g})}checks.push({id:k.home,side:k.side,doorX:k.doorX,panes:k.panes,hits,geometry:g.geometry.index.count/3,transparent:g.material.transparent,depthWrite:g.material.depthWrite});}
 for(const p of M.displayPlan){const h=homes.get(p.home),primary=p.items.filter(q=>!['back','trim','light'].some(k=>q.id.endsWith('-'+k))&&!q.id.includes('-band')&&q.support==='plinth'),g=[];for(const q of primary){const gh=ray(glass,h,q.x,p.glassZ,q.y),ph=ray(products,h,q.x,p.glassZ,q.y);g.push({id:q.id,glass:gh?.distance??null,product:ph?.distance??null,clearance:gh&&ph?ph.distance-gh.distance:null,support:down(all,h,q.x,q.z,p.base+.005)})}const m=glass.find(q=>q.userData.storefront125?.home===p.home&&q.userData.storefront125?.side===p.bay),door=m?.userData.storefront125?.doorX,clearDoor=Math.abs(p.x-door)>p.span/2+.46;stock.push({id:p.id,kind:p.kind,clearDoor,support:down(all,h,p.x,p.z,p.base+.005),productHits:g,inside:p.items.every(q=>Math.abs(q.x-p.x)+q.w/2<=p.span/2+.002&&q.z+q.d/2<p.glassZ-.08)});}
 }
 // .124 navigation must still target every actual unchanged safe approach.
 const opaque=[];for(const root of[M.root,LuxFacadeLife103.root])root.traverse(n=>{if(n.isMesh&&n.visible&&!n.material?.transparent)opaque.push(n)});for(const[i,p]of D.dir.accepted.entries()){const home=p.kind==='wohnhaus',x=home?0:p.doorX,z=p.h.d/2+(home?.069:.075),y=home?3.20:3.65,[wx,wz]=worldPoint(p.h,x,z),nx=Math.sin(p.rot),nz=Math.cos(p.rot);const hits=[];for(const dy of[-.11,0,.11]){const destination=new T.Vector3(wx,y+dy,wz),origin=new T.Vector3(wx+nx*5.5,2.7,wz+nz*5.5);R.set(origin,destination.clone().sub(origin).normalize());R.far=6.5;const hit=R.intersectObjects([D.plaques,...opaque],false)[0];hits.push(hit?.object===D.plaques&&Math.floor(hit.faceIndex/2)===i)}plaque.push({id:p.id,hits});}
 const oldPlayer=W.player.position.clone(),oldYaw=W.yaw,savedCars=W.cars.slice(),savedNPCs=W.npcs.slice(),vis=[...savedCars,...savedNPCs,W.player,LuxPlayerCar840.car].map(o=>[o,o.visible]);let stamp=performance.now()+1000;
 if(!previous){W.cars.length=0;W.npcs.length=0;LuxPlayerCar840.car.visible=false;for(const p of D.dir.accepted){const [A,B]=p.path.points.slice().reverse(),dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),steps=Math.ceil(len/.09);W.player.position.set(A[0],0,A[1]);W.yaw=Math.atan2(dx,dz);W.keys.w=true;let clear=true;for(let i=0;i<steps;i++){window.__testStep87(len/steps/9,stamp+=1000*len/steps/9,false);const x=W.player.position.x,z=W.player.position.z;clear=clear&&!C.blockedStatic(x,z,.4)&&Number.isFinite(W.localAccessSurfaceHeight(x,z));}W.keys.w=false;walks.push({id:p.id,clear,arrival:Math.hypot(W.player.position.x-B[0],W.player.position.z-B[1])});}W.cars.push(...savedCars);W.npcs.push(...savedNPCs);}
 W.player.position.copy(oldPlayer);W.yaw=oldYaw;for(const[o]of vis)o.visible=false;
 if(!poses){poses={};for(const p of D.dir.accepted.filter(x=>x.kind==='wohnhaus'&&(x.code==='W01'||x.code==='O01'))){const nx=Math.sin(p.rot),nz=Math.cos(p.rot),rx=Math.cos(p.rot),rz=-Math.sin(p.rot),h=p.h;poses[p.code]={id:p.id,eye:[h.x+nx*(h.d/2+12)+rx*3.3,4.0,h.z+nz*(h.d/2+12)+rz*3.3],look:[h.x,3.8,h.z],player:[p.x+nx*1,p.z+nz*1]};if(p.code==='W01'){const f=h.d/2,sh=(h.w-1.86-1.42)/2,x=-(1.15+sh/2),ep=worldPoint(h,x+.35,f+4.3),lo=worldPoint(h,x, f+.08);poses.detail={id:p.id,eye:[ep[0],2.08,ep[1]],look:[lo[0],1.65,lo[1]],player:ep};const e=worldPoint(h,.65,f+4.2),l=worldPoint(h,0,f-.15);poses.entry={id:p.id,eye:[e[0],2.25,e[1]],look:[l[0],1.83,l[1]],player:e}}}}
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.toneMappingExposure=.98;const hemi=W.scene.children.find(n=>n.isHemisphereLight),shots={},stats={};function day(h){LuxLife.state.hour=h;LuxLife.state.minute=0;LuxDayNight720.calc();LuxStreets11569.update();M.update();W.sun.position.set(6,24,16);W.sun.intensity=h===12?1.30:.09;if(hemi){hemi.intensity=h===12?.85:.39;hemi.color.setHex(h===12?0xffffff:0xb3c6ee)}LuxAtmosphere780.update(0);const t=glass[0]?.material?.map?.image?.data;return{opacity:glass[0]?.material?.opacity??null,textureSize:t?.length??null,alphaMin:t?Math.min(...Array.from(t).filter((_,i)=>i%4===3)):null,alphaMax:t?Math.max(...Array.from(t).filter((_,i)=>i%4===3)):null}}
 function shot(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxStreets11569.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();M.update();D.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();}
 const dayGlass=day(12);for(const[k,p]of Object.entries(poses))shot(k,p);const nightGlass=day(22);shot('night-W01',poses.W01);shot('night-detail',poses.detail);for(const[o,z]of vis)o.visible=z;W.player.position.copy(oldPlayer);return{world,report,glassCount:glass.length,displayIds:M.displayPlan.map(p=>({id:p.id,kind:p.kind,items:p.items.map(q=>q.id)})),checks,stock,plaque,walks,poses,stats,dayGlass,nightGlass,shots};}""",{'previous':previous,'poses':poses})
 for name,data in result.pop('shots').items():(OUT/f'{mode}-{tag}-{name}.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 (OUT/f'{mode}-{tag}.json').write_text(json.dumps(result,indent=2));print(mode,tag,'report',result['report'],'glassCount',result['glassCount'],'badchecks',[x for x in result['checks'] if not all(q['hit'] for q in x['hits'])],'badstock',[x['id'] for x in result['stock'] if not x['clearDoor'] or not x['inside'] or not x['support']],'badplaque',[x for x in result['plaque'] if not all(x['hits'])],flush=True);assert not problems,problems;ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in ([False] if os.environ.get('ONLY_DESKTOP') else [True] if os.environ.get('ONLY_TOUCH') else [False,True]):
  mode='touch' if mobile else 'desktop';after=run(browser,mobile,False)
  if os.environ.get('CANDIDATE_ONLY'):continue
  before=run(browser,mobile,True,after['poses']);assert after['world']==before['world'],'Existing city, roads, navigator, or collision changed';assert after['displayIds']==before['displayIds'];assert after['glassCount']==before['glassCount']==32,(after['glassCount'],before['glassCount']);assert after['report']['glazedStorefronts']==32 and after['report']['glazingPanes']==128 and after['report']['frenchDoors']==before['report']['balconies'];assert all(after['report'][k]==before['report'][k] for k in ('homes','stores','doors','windows','balconies','displayItems','displayStands'))
  assert len(after['checks'])==32 and all(q['transparent'] and not q['depthWrite'] and q['geometry']==8 and all(x['hit']for x in q['hits']) for q in after['checks']),after['checks']
  assert len(after['stock'])==64 and all(q['clearDoor'] and q['inside'] and abs(q['support']-.69)<.006 and all(p['glass'] is not None and p['product'] is not None and p['clearance']>.08 and abs(p['support']-.69)<.015 for p in q['productHits']) for q in after['stock']),[q for q in after['stock'] if not q['clearDoor'] or not q['inside'] or q['support'] is None or any(p['glass'] is None or p['product'] is None for p in q['productHits'])]
  assert len(after['plaque'])==44 and all(all(q['hits']) for q in after['plaque']);assert len(after['walks'])==44 and all(q['clear'] and q['arrival']<.18 for q in after['walks']);assert after['dayGlass']['opacity']>after['nightGlass']['opacity'] and after['dayGlass']['alphaMax']>after['dayGlass']['alphaMin'];assert after['report']['batches']<=before['report']['batches']+12 and after['report']['triangles']<=before['report']['triangles']*1.14,(after['report'],before['report'])
  report[mode]={'before':before,'after':after};print('PASS actual storefront and all facade/directory regressions',mode,flush=True)
 browser.close();(OUT/('storefront-touch-qa.json' if os.environ.get('ONLY_TOUCH') else 'storefront-qa.json')).write_text(json.dumps(report,indent=2))
