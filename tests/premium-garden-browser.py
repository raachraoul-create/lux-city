"""Actual locally hosted index, 11.5.92 vs .93 premium residential gardens; isolated auth."""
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
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'game-core-v711.js','world-graphics-v920.js','index.html'}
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
 if not previous:page.wait_for_function("!!window.LuxPremiumGardens93",timeout=65000)
 result=page.evaluate("""async ({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,G=LuxGraphics930,E=G.elevation91,PG=window.LuxPremiumGardens93,roads=LuxRoadNetwork1200.roadPaths;
 const {roadProjection}=await import('./road-geometry-v1153.js'),{samplesOfPremiumStrip}=await import('./premium-garden-plan-v11593.js');
 const siteData=E.report().siteData.filter(q=>q.premium),world={sites:siteData,obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox,premiumHouseBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox,premiumHouseBox:!!premiumHouseBox})),boxes:C.boxes(),roads:roads,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ}))};
 const plan=PG?.plan||null,report=PG?.report()||null,checks=[];
 if(plan){
  const roadClear=p=>roads.every(r=>{const q=roadProjection(r.closed?[...r.pts,r.pts[0]]:r.pts,p[0],p[1]);return !q||Math.sqrt(q.d2)>r.width/2+.22});
  for(const s of [...plan.walks,...plan.drives]){
   const h=G.premiumLots.find(x=>x.x===s.house[0]&&x.z===s.house[1]),nx=Math.sin(h.rot),nz=Math.cos(h.rot);
   const clear=samplesOfPremiumStrip(s,(p,center)=>roadClear(p)&&!C.blockedStatic(p[0],p[1],center?.16:.09));
   const traversable=samplesOfPremiumStrip(s,(p,center)=>!center||!C.blockedStatic(p[0],p[1],s.kind==='walk'?.43:(p[0]-h.x)*nx+(p[1]-h.z)*nz>h.d/2+2.65?1.02:.15));
   const target=s.points.at(-1),r=roads.find(q=>q.name===s.road),projection=r&&roadProjection(r.closed?[...r.pts,r.pts[0]]:r.pts,target[0],target[1]);
   checks.push({kind:s.kind,house:s.house,clear,traversable,road:s.road,roadGap:r?Math.sqrt(projection.d2)-r.width/2:null});
  }
  for(const b of plan.beds)checks.push({kind:'bed',house:b.house,clear:b.corners.every(p=>roadClear(p)&&!C.blockedStatic(p[0],p[1],.09))});
 }
 function makePose(s,close=false){
  const h=siteData.find(q=>q.x===s.house[0]&&q.z===s.house[1]),c=Math.cos(h.rot),si=Math.sin(h.rot),loc=(u,v)=>[h.x+u*c+v*si,h.z-u*si+v*c];
  for(const u of [6,-6,9,0]){const [x,z]=loc(u,h.d/2+(close?8:15));if(C.blockedHouse(x,z,.2))continue;return{site:h,eye:[x,close?3.5:5.7,z],look:[h.x,close?1.3:2.5,h.z],player:[x,z]}}
  return null;
 }
 if(!poses){
  const connected=plan.walks.filter(x=>x.road),drive=plan.drives.find(x=>x.road)||plan.drives[0],walk=connected[0]||plan.walks[0],extra=connected.find(x=>x.house[0]!==walk.house[0]||x.house[1]!==walk.house[1])||plan.walks.find(x=>x.house[0]!==walk.house[0]||x.house[1]!==walk.house[1]);
  poses={walk:makePose(walk),garage:makePose(drive,true),extra:makePose(extra),center:{eye:[0,6,40],look:[0,2,0],player:[0,40]}};for(const [k,p] of Object.entries(poses))if(!p)throw Error('Missing clear actual '+k+' view')
 }
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 let stamp=1000000;const shots={},stats={};
 for(const [k,p] of Object.entries(poses)){
  W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);E?.update(true);W.renderer.render(W.scene,W.camera);
  stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,textures:W.renderer.info.memory.textures};shots[k]=W.renderer.domElement.toDataURL();
  if(PG){PG.root.visible=false;W.renderer.render(W.scene,W.camera);stats[k].noGardens={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};PG.root.visible=true}
 }
 return{shots,poses,stats,world,report,plan,checks};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'plan',result['report'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  for q in (after,before):q['world']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['world']==before['world'],(kind,'world changed')
  m=after['report'];assert m['lots']==(22 if mobile else 38) and m['walks']>=m['lots']*.8 and m['drives']>0 and m['beds']>=m['lots']*.8,m
  assert m['connectedWalks']>=(6 if mobile else 13),m
  assert all(q['clear'] and q.get('traversable',True) and (q.get('roadGap') is None or 1.75<q['roadGap']<1.95) for q in after['checks']),[q for q in after['checks'] if not q['clear'] or not q.get('traversable',True)]
  assert all(q['calls']<=q['noGardens']['calls']*1.04+4 and q['tris']<=q['noGardens']['tris']*1.035+2000 for q in after['stats'].values()),after['stats']
  for k,q in after['stats'].items():
   old=before['stats'][k];assert q['calls']<=old['calls']*(1.025 if k=='center' else 1.05) and q['tris']<=old['tris']*(1.035 if k=='center' else 1.07),(k,q,old)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'premium-garden-qa.json').write_text(json.dumps(report,indent=2))
