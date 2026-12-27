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
   names={'game-core-v711.js','index.html','district-render-v11539.js','district-skyline-v11564.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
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
 if not previous:page.wait_for_function("LuxDistrict11539.finish.curtainLightingVersion==='11.5.110'",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)
 result=page.evaluate("""async({previous,poses})=>{const W=LuxWorld,T=W.THREE,D=LuxDistrict11539,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,ST=LuxStreets11569,A=LuxAtmosphere780,C=LuxCollision500;const towers=D.node.children.filter(n=>n.name==='DistrictCurtainTowers'),lots=D.lots.filter(b=>b.zone==='tower'),allLights=[];W.scene.traverse(n=>{if(n.isLight)allLights.push({type:n.type,cast:n.castShadow})});const world={lots:D.lots,boxes:C.boxes(),roads:R.roadPaths,traffic:R.trafficRoutes,obstacles:W.obstacles.map(({x,z,r})=>({x,z,r})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),actors:W.npcs.length,localWalks:LuxNeighborhoodPedestrians100.routes,urbanWalks:LuxUrbanPedestrians101.routes,homes:LuxMixedUse97.homes,roofs:LuxMixedUse97.roofPlan,shops:LuxMixedUse97.displayPlan,shelters:ST.plan.shelters,lights:allLights.sort((a,b)=>a.type.localeCompare(b.type)||Number(a.cast)-Number(b.cast)),geometry:towers.map(m=>({name:m.name,count:m.count,positions:Array.from(m.geometry.attributes.position.array),indices:Array.from(m.geometry.index.array),instances:Array.from(m.instanceMatrix.array),colors:Array.from(m.instanceColor.array)})),districtBatches:D.batches,meshCount:D.node.children.length};
 let stamp=performance.now()+1000,walkers=[...LuxNeighborhoodPedestrians100.actors,...LuxUrbanPedestrians101.actors],initial=walkers.map(a=>[a.person.position.x,a.person.position.z,a.person.position.y]);for(let i=0;i<180;i++)window.__testStep87(.03,stamp+=30,false);const movement=walkers.map((a,i)=>({id:a.route.id,distance:Math.hypot(a.person.position.x-initial[i][0],a.person.position.z-initial[i][1]),position:[a.person.position.x,a.person.position.y,a.person.position.z],legs:a.person.userData.limbs.legs.map(l=>l.rotation.x)}));
 if(!poses){poses={street:{eye:[-1,2.4,-130],look:[0,28,-20],player:[-1,-130]},skyline:{eye:[-115,26,-100],look:[8,32,8],player:[-115,-100]}};for(let i=0;i<4;i++){const b=lots.filter(x=>(x.arch??0)%4===i).sort((a,b)=>b.h-a.h)[0];if(!b)continue;const dir=b.x<0?-1:1,ex=b.x+dir*(b.w/2+27),ez=b.z-32;poses['tower-'+i]={eye:[ex,b.h*.48,ez],look:[b.x,b.h*.54,b.z],player:[ex,ez],tower:{x:b.x,z:b.z,h:b.h,arch:b.arch}}}}
 // Keep actual game lights and world materials; separate copy of the exact tower
 // mesh instances for stable pixel- and render-count checks, not a mockup.
 const iso=new T.Scene();iso.background=new T.Color(0x101722);const ih=new T.HemisphereLight(0xd9e6ff,0x6a7280,.78),is=new T.DirectionalLight(0xffefd7,1.3);is.position.set(-80,120,100);iso.add(ih,is);const isoTowers=towers.map(m=>m.clone(false));isoTowers.forEach(m=>{m.castShadow=false;iso.add(m)});const savedNPCs=[...W.npcs],savedCars=[...W.cars];for(const o of [...savedCars,...savedNPCs,W.player,LuxPlayerCar840.car])o.visible=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();const stats={},shots={},phases=[];
 function time(hour,minute=0){for(let i=0;i<190;i++){LuxLife.state.hour=hour;LuxLife.state.minute=minute;if(i===0)LuxDayNight720.calc();window.__testStep87(.07,stamp+=70,false)}LuxLife.state.hour=hour;LuxLife.state.minute=minute;LuxDayNight720.calc();window.__testStep87(.016,stamp+=16,false);A.update(0);ST.update();const q={hour,minute,curtain:D.finish.curtainNight??null,sun:W.sun.intensity,sky:W.scene.background.getHexString(),skyStars:A.report().starOpacity};phases.push(q);return q}
 function shot(k,p,isolated=false,dark=false){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();ST.update();LuxNeighborhoodDetail95.update();LuxNeighborhoodInfill96.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);LuxRoadWear870.update();A.update(0);for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;const oldExp=W.renderer.toneMappingExposure;if(isolated){isoTowers.forEach(m=>m.visible=true);ih.intensity=dark?.37:.78;is.intensity=dark?.075:1.3;W.renderer.toneMappingExposure=.92}else W.renderer.toneMappingExposure=oldExp;W.renderer.render(isolated?iso:W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL();if(!isolated){const vis=towers.map(n=>n.visible);towers.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};stats[k].withoutTowers=q;stats[k].towerDelta={calls:stats[k].calls-q.calls,tris:stats[k].tris-q.tris};towers.forEach((n,i)=>n.visible=vis[i])}W.renderer.toneMappingExposure=oldExp}
 const detail=Object.keys(poses).find(k=>k.startsWith('tower-'));time(12);for(const [k,p]of Object.entries(poses))shot('day-'+k,p);shot('iso-day',poses[detail],true,false);time(19);shot('dusk-skyline',poses.skyline);time(22);for(const [k,p]of Object.entries(poses))shot('night-'+k,p);shot('iso-night',poses[detail],true,true);time(6);shot('dawn-skyline',poses.skyline);time(12);shot('iso-day-repeat',poses[detail],true,false);time(22);shot('iso-night-repeat',poses[detail],true,true);
 return{world,movement,stats,shots,poses,phases,curtainTexture:D.finish.curtainTexels,materialVersion:D.finish.curtainLightingVersion??null,towers:lots.length,sections:towers.reduce((n,m)=>n+m.count,0),programs:W.renderer.info.programs?.length??null};}""",{'previous':previous,'poses':poses})
 for name,img in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
 assert not problems,problems
 print('curtain QA',mobile,previous,'towers',result['towers'],'sections',result['sections'],'phases',result['phases'],'iso stats',result['stats']['iso-day'],result['stats']['iso-night'],'programs',result['programs'],flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']);report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));assert after['world']==before['world'],'world or tower geometry/colliders/lights changed';assert after['movement']==before['movement'];assert after['towers']==before['towers'] and after['sections']==before['sections'];assert after['curtainTexture']==before['curtainTexture']==256;assert after['materialVersion']=='11.5.110' and before['materialVersion'] is None
  a=[p['curtain']for p in after['phases']];assert a[0]==0 and 0<a[1]<1 and a[2]==1 and 0<a[3]<1 and a[4]==0 and a[5]==1,a;assert all(p['curtain'] is None for p in before['phases']);assert all(after['stats'][k]==before['stats'][k] for k in ['iso-day','iso-night','iso-day-repeat','iso-night-repeat']);assert all(after['stats'][k]['towerDelta']==before['stats'][k]['towerDelta'] for k in after['stats'] if 'towerDelta' in after['stats'][k]),[(k,after['stats'][k]['towerDelta'],before['stats'][k]['towerDelta'])for k in after['stats'] if 'towerDelta' in after['stats'][k]];
  pix={}
  for tag in ['iso-day','iso-night']:
   old=Image.open(OUT/f'{kind}-before-{tag}.png').convert('RGB');new=Image.open(OUT/f'{kind}-after-{tag}.png').convert('RGB');repeat=Image.open(OUT/f'{kind}-after-{tag}-repeat.png').convert('RGB');diff=ImageChops.difference(old,new);changed=sum(1 for p in diff.getdata() if max(p)>12);warm=lambda im:sum(1 for r,g,b in im.getdata() if r>90 and r>g*1.05 and g>b*1.09 and r-b>24);aWarm,bWarm=warm(new),warm(old);rep=ImageChops.difference(new,repeat);assert rep.getbbox() is None,(kind,tag,rep.getbbox());assert changed>1500,(kind,tag,changed);pix[tag]={'changedPixels':changed,'newWarmPixels':aWarm,'oldWarmPixels':bWarm,'repeatExact':True}
   if tag=='iso-night':assert aWarm>bWarm+500,(kind,tag,aWarm,bWarm)
  report[kind]={'before':before,'after':after,'pixels':pix}
 browser.close();(OUT/'curtain-qa.json').write_text(json.dumps(report,indent=2))
