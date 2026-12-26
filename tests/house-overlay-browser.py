"""Actual locally hosted index, 11.5.87 vs .88 actual house facade; isolated auth."""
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
   names={'game-core-v711.js','world-graphics-v920.js','premium-render-v940.js','visual-upgrade-v970.js','property-realism-v720.js','residential-yards-v1040.js','addresses-v580.js','visual-polish-v860.js'}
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
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,P=LuxPropertyRealism720,Y=LuxResidentialYards1040;
 const {houseOverlayReport}=await import('./house-overlay-v11588.js'); const houses=W.houseSites;
 const site=houses[Math.max(0,houses.findIndex((h,i)=>i%6===0&&Math.abs(h.x)<180&&Math.abs(h.z)<180))];
 const idx=houses.indexOf(site),c=Math.cos(site.rot),s=Math.sin(site.rot),local=(u,v)=>[site.x+u*c+v*s,site.z-u*s+v*c];
 const [ex,ez]=local(4.7,site.d/2+12.0),[px,pz]=local(0,site.d/2+4.8);
 if(!poses)poses={front:{eye:[ex,3.8,ez],look:[site.x,2.4,site.z],player:[px,pz]},center:{eye:[0,6,40],look:[0,2,0],player:[0,40]}};
 const gateTests=houses.map(h=>{
  const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=(v)=>[h.x+v*s,h.z+v*c];
  const a=loc(h.d/2+5),b=loc(h.d/2+.5);const walk=C.swept(...a,...b,.35,{dynamic:false});
  return{x:h.x,z:h.z,walk,start:a,end:b};
 });
 const panels=houses.map(h=>({x:h.x,z:h.z,slots:houseOverlayReport(h)}));
 const gateGroups=[];W.scene.traverse(g=>{if(g.userData.luxHouseSlot88==='front-fence'&&g.visible){let meshes=0,passes=true;g.traverse(m=>{if(m.isMesh){meshes++;m.updateMatrix();const pos=m.geometry.attributes.position;const v=new T.Vector3(),matrix=new T.Matrix4();for(let n=0;n<(m.isInstancedMesh?m.count:1);n++){if(m.isInstancedMesh)m.getMatrixAt(n,matrix);else matrix.identity();for(let i=0;i<pos.count;i++)if(Math.abs(v.fromBufferAttribute(pos,i).applyMatrix4(matrix).applyMatrix4(m.matrix).x)<1.5999)passes=false;}}});gateGroups.push({meshes,passes,owner:g.userData.luxHouseOverlayOwner})}});
 const saved={sites:houses.map(({x,z,w,d,h,rot,style})=>({x,z,w,d,h,rot,style})),obstacles:W.obstacles.length,staticBoxes:C.boxes().length,paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ}))};
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 let stamp=1000000;const shots={},stats={};
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};shots[k]=W.renderer.domElement.toDataURL()}
 for(const [k,p] of Object.entries(poses))capture(k,p);
 LuxLife.state.hour=22;LuxLife.state.minute=0;LuxDayNight720.calc();for(let i=0;i<60;i++)window.__testStep87(.016,stamp+=16,false);
 capture('night',poses.front);
 return{shots,stats,poses,saved,panels,gateTests,gateGroups,site:{idx,x:site.x,z:site.z},night:LuxLife.state.hour};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'house',result['site'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert after['saved']==before['saved']
  assert after['gateTests']==before['gateTests']
  assert len(after['gateGroups'])==len(after['saved']['sites'])
  assert all(t['passes'] and t['owner']=='base' for t in after['gateGroups'])
  for h in after['panels']:
   m={s['slot']:s for s in h['slots']}
   for slot,owner in {'door':'textured','windows':'textured','path':'property','mailbox':'yard','front-fence':'base','canopy':'premium','address':'addresses'}.items():
    assert [e['owner'] for e in m[slot]['entries'] if e['visible']]==[owner],(kind,h,slot)
   if 'balcony' in m:assert [e['owner'] for e in m['balcony']['entries'] if e['visible']]==['textured']
  for k in ['front','center']:
   assert after['stats'][k]['calls']<before['stats'][k]['calls'],(kind,k,after['stats'][k],before['stats'][k])
  report[kind]={'sites':len(after['panels']),'before':before['stats'],'after':after['stats'],'gateTestsUnchanged':True,'gateVisualClear':True,'night':after['night']}
 browser.close()
 (OUT/'summary.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
