"""Actual locally hosted index, 11.5.90 vs .91 realistic side/rear residential elevations; isolated auth."""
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
def run(browser,mobile,previous,poses=None,treeTargets=None):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1]
   names={'game-core-v711.js','world-graphics-v920.js','city-life-v860.js'}
   if previous and name in names:body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','performance-v740.js','performance-governor-v1080.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   return route.fulfill(content_type='text/javascript',body=body)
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
 result=page.evaluate("""async ({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91||null,houses=W.houseSites;
 const {houseOverlayReport}=await import('./house-overlay-v11588.js');const siteData=E?.report().siteData||[];
 const saved={sites:houses.map(({x,z,w,d,h,rot,style})=>({x,z,w,d,h,rot,style})),obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox})),boxes:C.boxes(),paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ}))};
 const ownership=houses.map(h=>({x:h.x,z:h.z,slots:houseOverlayReport(h).find(s=>s.slot==='side-rear-windows')||null}));
 function find(kind,side=false){
  const pool=siteData.filter(q=>kind==='premium'?q.premium:kind==='modern'?!q.premium&&(q.style===2||q.style===3):!q.premium&&q.style!==2&&q.style!==3).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
  for(const h of pool){const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=(u,v)=>[h.x+u*c+v*s,h.z-u*s+v*c];
   for(const angle of [5,-5,0]){
    const [ex,ez]=side?loc(h.w/2+14,angle):loc(angle,-h.d/2-15),[fx,fz]=side?loc(h.w/2+1.6,0):loc(0,-h.d/2-1.6);
    // No camera inside a different building: compare an actual unobstructed
    // side/rear wall rather than a nearby unrelated district facade.
    if(C.blockedHouse(ex,ez,.2))continue;const line=C.swept(ex,ez,fx,fz,.10,{dynamic:false});
    if(!line.hit||h.premium){return{site:{x:h.x,z:h.z,style:h.style,premium:h.premium},eye:[ex,4.0,ez],look:[h.x,3.3,h.z],player:[ex,ez]}}
   }
  }return null
 }
 if(!poses){poses={rear:find('classic'),side:find('classic',true),modern:find('modern'),premium:find('premium',true),center:{eye:[0,6,40],look:[0,2,0],player:[0,40]}};for(const [k,p] of Object.entries(poses))if(!p)throw Error('Missing clear actual '+k+' view')}
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 let stamp=1000000;const shots={},stats={};
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);W.renderer.render(W.scene,W.camera);const r=E?.report();stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures,elevationNear:r?.near,elevationDraws:r?r.panelDraws+r.nearSurroundDraws:null};shots[k]=W.renderer.domElement.toDataURL();
  if(E){const old=[];W.scene.traverse(n=>{if(n.name==='LuxElevation91-depth'||(n.userData.luxHouseSlot88==='side-rear-windows'&&n.userData.luxHouseOverlayOwner==='base')){old.push([n,n.visible]);n.visible=n.userData.luxHouseOverlayOwner==='base'}});const rootVisible=E.root.visible;E.root.visible=false;W.renderer.render(W.scene,W.camera);stats[k].sameSceneLegacy={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};E.root.visible=rootVisible;for(const [n,v] of old)n.visible=v;}
 }
 for(const [k,p] of Object.entries(poses))capture(k,p);
 LuxLife.state.hour=22;LuxLife.state.minute=0;LuxDayNight720.calc();for(let i=0;i<60;i++)window.__testStep87(.016,stamp+=16,false);
 capture('night',poses.rear);
 const actualPanels=E?.root.children.reduce((n,m)=>n+(m.userData.elevationWindows||0),0)||0;
 return{shots,poses,stats,saved,ownership,report:E?.report()||null,actualPanels,night:LuxLife.state.hour};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'actual panels',result['actualPanels'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  for q in (after,before):q['saved']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['saved']==before['saved'],(kind,'world changed')
  m=after['report'];assert m['homes']==(73 if mobile else 89) and m['total']==after['actualPanels']
  assert set(m['types'])=={'standard','privacy','panorama','modern'} and set(m['faces'])=={'rear','left','right'}
  assert m['lit']>0 and m['unlit']>0 and m['atlas']==[512,256] and m['emissiveIntensity']==.7 and m['chunks']<=4
  assert all(q['slots'] and [e['owner'] for e in q['slots']['entries'] if e['visible']]==['textured'] for q in after['ownership'])
  for k in ['rear','side','modern','premium','center']:
   assert after['stats'][k]['calls']<=after['stats'][k]['sameSceneLegacy']['calls']*1.03,(kind,k,'attributable draw budget',after['stats'][k]);assert after['stats'][k]['tris']<=after['stats'][k]['sameSceneLegacy']['tris']*1.03,(kind,k,'attributable triangle budget',after['stats'][k]);assert after['stats'][k]['calls']<=before['stats'][k]['calls']*1.05,(kind,k,after['stats'][k],before['stats'][k])
   assert after['stats'][k]['tris']<=before['stats'][k]['tris']*1.04,(kind,k,after['stats'][k],before['stats'][k])
  report[kind]={'worldExact':True,'before':before['stats'],'after':after['stats'],'elevations':m,'night':after['night']}
 browser.close();(OUT/'summary.json').write_text(json.dumps(report,indent=2));print(json.dumps({k:{'worldExact':v['worldExact'],'before':v['before'],'after':v['after'],'homes':v['elevations']['homes'],'total':v['elevations']['total'],'lit':v['elevations']['lit'],'types':v['elevations']['types']} for k,v in report.items()},indent=2))
