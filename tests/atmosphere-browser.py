"""Actual locally hosted game, same-camera weather/day/night comparison of .97 and .98; fixture accounts only."""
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
   names={'game-core-v711.js','index.html','atmosphere-v780.js','weather-v770.js','day-night-v720.js','world-graphics-v920.js'}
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
 result=page.evaluate("""()=>{const W=LuxWorld,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,OLD=LuxNeighborhoodInfill96,M=LuxMixedUse97,C=LuxCollision500,S=LuxStreets11569,D=LuxNeighborhoodDetail95;
 const world={boxes:C.boxes(),obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})).sort((a,b)=>a.x-b.x||a.z-b.z||a.r-b.r),roads:R.roadPaths,traffic:R.trafficRoutes,junctions:R.junctions,lanes:N.lanes,oldInfill:OLD.homes,mixed:M.homes,lampPlan:S.plan,localDetails:D.plan};
 const lampSources=[...S.plan.lamps.map(q=>({x:q.headX,y:4.735,z:q.headZ})),...D.plan.lamps.map(q=>({x:q.headX,y:4.695,z:q.headZ}))];
 const oldHalos=LuxAtmosphere780.halos.map(x=>({x:x.position.x,y:x.position.y,z:x.position.z}));
 return{world,lampSources,oldHalos,oldWetStrips:LuxAtmosphere780.wetStrips?.length||0};}""")
 if poses is None:
  poses={'city':{'eye':[5.2,5.0,48],'look':[1,5.7,-32],'player':[0,40]},'district':{'eye':[245,6.8,-106],'look':[245,7.0,48],'player':[245,-106]}}
 report={'world':result['world'],'lampSources':result['lampSources'],'oldHalos':result['oldHalos'],'oldWetStrips':result['oldWetStrips'],'poses':poses,'weather':{}}
 cases={
  'clear-day':(13,{'weather_code':0,'cloud_cover':8}),
  'cloudy':(14,{'weather_code':3,'cloud_cover':82}),
  'rain':(15,{'weather_code':63,'cloud_cover':94,'rain':2.4,'precipitation':2.4}),
  'fog':(8,{'weather_code':45,'cloud_cover':91}),
  'snow':(12,{'weather_code':73,'cloud_cover':80,'snowfall':1.2}),
  'sunset':(18.5,{'weather_code':1,'cloud_cover':36}),
  'night':(22,{'weather_code':0,'cloud_cover':5})}
 for key,(hour,values) in cases.items():
  weather_case.clear();weather_case.update({'weather_code':0,'cloud_cover':0,'temperature_2m':12,'precipitation':0,'rain':0,'snowfall':0,'wind_speed_10m':8,**values})
  page.evaluate('async()=>await LuxWeather770.refresh()')
  expected={'clear-day':'clear','cloudy':'cloudy','rain':'rain','fog':'fog','snow':'snow','sunset':'clear','night':'clear'}[key]
  page.wait_for_function('(s)=>LuxWeather770.state===s',arg=expected,timeout=20000)
  r=page.evaluate("""({hour,poses,key})=>{
   const W=LuxWorld,T=W.THREE,A=LuxAtmosphere780,WE=LuxWeather770,S=LuxStreets11569,D=LuxNeighborhoodDetail95,CG=LuxGraphics930,E=CG.elevation91,SL=LuxStreetscape11570,OLD=LuxNeighborhoodInfill96,M=LuxMixedUse97;
   LuxLife.state.hour=Math.floor(hour);LuxLife.state.minute=Math.round((hour-Math.floor(hour))*60);LuxDayNight720.calc();
   for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
   W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
   let stamp=4000000;W.player.position.set(poses.city.player[0],0,poses.city.player[1]);W.camera.position.set(...poses.city.eye);W.camera.lookAt(...poses.city.look);
   for(let i=0;i<180;i++)window.__testStep87(.05,stamp+=50,false);LuxLife.state.hour=Math.floor(hour);LuxLife.state.minute=Math.round((hour-Math.floor(hour))*60);LuxDayNight720.calc();
   const shots={},scenes={};
   const puddles=(WE.visual?.puddles||W.scene.children.filter(n=>n.name==='LuxCurbPuddle')).filter(p=>p.visible).map(p=>({x:p.position.x,y:p.position.y,z:p.position.z,sx:p.scale.x,sy:p.scale.y}));
   function capture(name,p){W.player.position.set(p.player[0],0,p.player[1]);window.__testStep87(.016,stamp+=16,false);for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);SL.updateVisibility();LuxRingCourts85.updateVisibility();S.update();D.update();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);OLD.update();M.update();A.update?.(0);
    W.renderer.render(W.scene,W.camera);const q={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,lines:W.renderer.info.render.lines,points:W.renderer.info.render.points,textures:W.renderer.info.memory.textures};shots[name]=W.renderer.domElement.toDataURL();A.root.visible=false;W.renderer.render(W.scene,W.camera);q.withoutAtmos={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};A.root.visible=true;
    const other=W.scene.children.filter(n=>n!==A.root&&!n.isLight&&n.visible);other.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);q.atmosOnly={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,lines:W.renderer.info.render.lines,points:W.renderer.info.render.points};shots['sky-only-'+name]=W.renderer.domElement.toDataURL();other.forEach(n=>n.visible=true);
    scenes[name]={stats:q,atmos:A.report?.()||{halos:A.halos.filter(s=>s.visible&&s.material.opacity>.01).map(s=>({x:s.position.x,y:s.position.y,z:s.position.z})),wetStrips:A.wetStrips.filter(s=>s.visible).length,ripples:A.ripples.filter(r=>r.visible).map(r=>({x:r.position.x,y:r.position.y,z:r.position.z}))}};
   }
   capture('city',poses.city);capture('district',poses.district);
   const local=LuxNeighborhoodAccess94.root.children.find(n=>n.name.startsWith('NeighborhoodAsphalt94'));return{shots,scenes,state:WE.state,grip:WE.roadGrip,visibility:WE.visibility,daylight:{sun:W.sun.intensity,sky:W.scene.background.getHexString(),fogNear:W.scene.fog.near,fogFar:W.scene.fog.far},roads:W.roadSurfaceMaterials.map(m=>({color:m.color.getHexString(),roughness:m.roughness,metalness:m.metalness})),localSharesMaterial:local?.material===W.roadSurfaceMaterials[0],puddles,weatherVisual:WE.visual?{clouds:WE.visual.clouds.filter(q=>q.visible).length,rain:WE.visual.rainLines.visible,snow:WE.visual.precip.visible,aligned:WE.puddlesAligned}:null,lightBudget:S.active.length};
  }""",{'hour':hour,'poses':poses,'key':key})
  for name,img in r.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{key}-{name}.png').write_bytes(base64.b64decode(img.split(',',1)[1]))
  report['weather'][key]=r;print('weather',mobile,previous,key,'state',r['state'],'stats',r['scenes']['city']['stats'],'local',r['scenes']['district']['atmos'].get('realLampSources'),flush=True)
 # Actual interior entry with the rain fixture: outdoor graphics must not leak inside.
 weather_case.clear();weather_case.update({'weather_code':63,'cloud_cover':94,'temperature_2m':12,'precipitation':2.4,'rain':2.4,'snowfall':0})
 page.evaluate('async()=>await LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='rain'",timeout=10000)
 assert page.evaluate("""()=>{const W=LuxWorld,I=LuxInteriors530,d=LuxSystems330.doors.bank;LuxLife.state.hour=12;LuxLife.state.minute=0;W.player.position.set(d.x,0,d.z+1.6);W.yaw=Math.PI;return I.use('bank')}""")
 page.wait_for_function("LuxInteriors530.inside==='bank'&&!LuxInteriors530.busy",timeout=20000)
 report['interior']=page.evaluate("""()=>{const A=LuxAtmosphere780,W=LuxWorld,WE=LuxWeather770;for(let i=0;i<20;i++)window.__testStep87(.016,performance.now()+i*16,false);A.update?.(0);return{inside:LuxInteriors530.inside,rootVisible:A.root.visible,skyVisible:A.sky?.visible??null,rainVisible:WE.visual?.rainLines.visible??null,snowVisible:WE.visual?.precip.visible??null,cameraLayer:W.camera.layers.mask}}""")
 assert not problems,problems
 ctx.close();return report
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses']);(OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['world']==before['world'],(kind,'existing terrain/roads/traffic changed')
  assert all(q['localSharesMaterial'] for q in after['weather'].values());assert not after['interior']['rootVisible'] and not after['interior']['skyVisible'] and not after['interior']['rainVisible'] and not after['interior']['snowVisible']
  for k,q in after['weather'].items():
   b=before['weather'][k];assert(q['state'],q['grip'],q['visibility'],q['roads'],q['puddles'],q['lightBudget'])==(b['state'],b['grip'],b['visibility'],b['roads'],b['puddles'],b['lightBudget']),(k,q,b)
   assert q['weatherVisual']['clouds']==0 and q['weatherVisual']['rain']==(k=='rain') and q['weatherVisual']['snow']==(k=='snow'),(k,q['weatherVisual'])
   for name,s in q['scenes'].items():
    a=s['atmos'];assert a['visibleSky'] and a['legacySkyVisible'] is False and a['wetStrips']==0 and a['skyTriangles']<=1024,(k,name,a)
    assert all(any(abs(r['x']-l['x'])<1e-5 and abs(r['z']-l['z'])<1e-5 and abs(r['y']-l['y'])<1e-5 for l in after['lampSources']) for r in a['halos']),(k,name,a)
    assert len(a['halos'])<=(3 if mobile else 6)
    assert all(any(abs(r['y']-p['y']-.003)<1e-5 and ((r['x']-p['x'])**2+(r['z']-p['z'])**2)**.5<=max(p['sx'],p['sy'])*.24+.03 for p in a['puddles']) for r in a['ripples']),(k,name,a)
    old=b['scenes'][name]['stats'];stats=s['stats'];new_only=stats['atmosOnly'];assert new_only['calls']<=(10 if mobile else 16) and new_only['tris']<=(1100 if mobile else 1300),(k,name,stats);assert stats['calls']-stats['withoutAtmos']['calls']<=new_only['calls']+1 and stats['tris']-stats['withoutAtmos']['tris']<=new_only['tris']+2,(k,name,stats)
  assert after['weather']['night']['scenes']['city']['atmos']['halos'] and after['weather']['night']['scenes']['district']['atmos']['halos']
  assert after['weather']['rain']['scenes']['city']['atmos']['ripples'] and after['weather']['rain']['weatherVisual']['aligned']
  assert after['weather']['clear-day']['scenes']['city']['atmos']['starOpacity']<.01 and after['weather']['night']['scenes']['city']['atmos']['starOpacity']>.5
  # Isolated sky's actual raster is a gradient, not a flat replacement background.
  im=Image.open(OUT/f'{kind}-after-clear-day-sky-only-city.png').convert('RGB');w,h=im.size;a=im.getpixel((w//2,h//8));b=im.getpixel((w//2,h//2));assert sum(abs(x-y) for x,y in zip(a,b))>12,(kind,a,b)
  
  district=Image.open(OUT/f'{kind}-after-clear-day-district.png').convert('RGB');iso=Image.open(OUT/f'{kind}-after-clear-day-sky-only-district.png').convert('RGB');w,h=district.size;q=(w//2,h//10);fullPixel=district.getpixel(q);isoPixel=iso.getpixel(q);assert sum(abs(x-y) for x,y in zip(fullPixel,isoPixel))<=5,(kind,fullPixel,isoPixel)
  rainPixel=Image.open(OUT/f'{kind}-after-rain-district.png').convert('RGB').getpixel(q);assert sum(abs(x-y) for x,y in zip(fullPixel,rainPixel))>30,(kind,fullPixel,rainPixel)
  report[kind]={'before':before,'after':after,'skyGradientPixels':[a,b],'fullSceneSkyPixels':{'clear':fullPixel,'isolated':isoPixel,'rain':rainPixel}}
 browser.close();(OUT/'atmosphere-qa.json').write_text(json.dumps(report,indent=2))
