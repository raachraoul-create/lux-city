"""Actual locally hosted index, 11.5.82 vs .83 equal street camera; isolated auth."""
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
   if previous and name in ('premium-render-v940.js','nature-v830.js'):return route.fulfill(content_type='text/javascript',body=(BASE/name).read_bytes())
   if previous and name=='legacy-cleanup-v11583.js':return route.fulfill(content_type='text/javascript',body=b'export {};')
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
 if not previous:page.wait_for_function('!!window.LuxLegacyCleanup83',timeout=70000)
 result=page.evaluate("""async(poses)=>{
  const W=LuxWorld,D=LuxDistrict11539,R=LuxRoadNetwork1200,T=W.THREE,G=LuxPremium940,N=LuxNature830,graphics=LuxGraphics950,worldRealism=LuxWorldRealism730;
  const {scanLegacyScene,makeLegacyClearance}=await import('/legacy-clearance-v11583.js');const deps={district:D,premium:G,nature:N,graphics,worldRealism,network:R,services:LuxCityServices.buildings,doors:Object.values(LuxSystems330.doors)};
  const detect=scanLegacyScene(W,deps,false),report=window.LuxLegacyCleanup83?.report||null;
  const check=makeLegacyClearance({roads:R.roadPaths,lots:D.lots,houses:W.houseSites,ring:G.ringBlocks,services:LuxCityServices.buildings,doors:Object.values(LuxSystems330.doors),obstacles:W.obstacles});
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
  const forest=N.root.children.filter(o=>o.isInstancedMesh),blocks=G.root.children.filter(g=>g.name==='LuxLegacyRingBlock82'),m=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();
  const positions=mesh=>Array.from({length:mesh.count},(_,i)=>{mesh.getMatrixAt(i,m);m.decompose(v,q,sc);return [v.x,v.y,v.z,sc.x,sc.y,sc.z]});const allForest=forest.map(positions);
  if(!poses){const b=blocks.find(g=>g.position.x===392&&g.position.z===80)||blocks.at(3);const face=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),b.rotation.y),along=new T.Vector3(1,0,0).applyAxisAngle(new T.Vector3(0,1,0),b.rotation.y);const bb=new T.Box3().setFromObject(b),height=bb.max.y;
    function pose(near,side,y,lookY){const x=b.position.x+face.x*near+along.x*side,z=b.position.z+face.z*near+along.z*side;return{eye:[x,y,z],look:[b.position.x,lookY,b.position.z]}};
    const b2=blocks.find(g=>g.position.x===-392&&g.position.z===-220)||blocks[0],f2=new T.Vector3(0,0,1).applyAxisAngle(new T.Vector3(0,1,0),b2.rotation.y),a2=new T.Vector3(1,0,0).applyAxisAngle(new T.Vector3(0,1,0),b2.rotation.y);
    let target=null;for(const a of allForest.slice(5,7).flat()){if(!check(a[0],a[2],a[3]*1.45)&&!W.hit(a[0]+5,a[2]+7)){target=a;break}}if(!target)throw Error('Missing clear pine camera');
    poses={front:pose(22,8,4.2,height*.43),retail:{eye:[b2.position.x+f2.x*20+a2.x*7,3.8,b2.position.z+f2.z*20+a2.z*7],look:[b2.position.x,4.4,b2.position.z]},pine:{eye:[target[0]+5,2.4,target[2]+7],look:[target[0],target[1],target[2]]}};
  }
  const shots={},stats={};for(const [key,p] of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles}}
  const forestTrunks=new Set(allForest[0].map(a=>Math.round(a[0]*1000)+':'+Math.round(a[2]*1000))),forestCrowns=allForest.slice(1,7).flat(),paired=forestCrowns.every(a=>forestTrunks.has(Math.round(a[0]*1000)+':'+Math.round(a[2]*1000)))&&forestTrunks.size===forestCrowns.length;
  const pineTriangles=(forest[5].geometry.index?.count||forest[5].geometry.attributes.position.count)/3;
  return {shots,stats,poses,detect,report,allForest,forestCounts:forest.map(m=>m.count),paired,pineTriangles,grounded:allForest[0].every(a=>Math.abs(a[1]-1.4*a[4])<.02||Math.abs(a[1]-1.25*a[4]/.90)<.02),lotCount:D.lots.length,gardens:W.districtDecorBoxes.length,shopfronts:D.shopfronts,stable:D.stableStatic,roads:R.roadPaths.length,solid:D.lots.filter(b=>W.hit(b.x,b.z)).length,blockCenters:blocks.map(b=>[b.position.x,b.position.z,b.rotation.y]),obstacles:W.obstacles.length,avatarReady:!!window.LuxRealAvatar11575}
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],(result['forestCounts'],len(result['detect']['removed']),result['report']['counts'] if result['report'] else None),flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';before=run(browser,mobile,True);after=run(browser,mobile,False,before['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2));
  for key in ['lotCount','gardens','shopfronts','stable','roads','solid','blockCenters','obstacles']:assert before[key]==after[key],key
  assert before['detect']['removed'] and after['report'] and after['report']['removed'] and after['detect']['removed']==[],(before['detect'],after['detect'])
  assert after['paired'] and before['paired'] and after['grounded'] and after['solid']==after['lotCount'];assert after['pineTriangles']<before['pineTriangles']
  assert after['report']['affectedForestTrees']>0 and after['forestCounts'][0]<before['forestCounts'][0]
  for key in ['front','retail','pine']:
   assert after['stats'][key]['calls']<=before['stats'][key]['calls']+5
   a=Image.open(OUT/f'{kind}-before-{key}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{key}.png').convert('RGB');pixel_diff=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());after['stats'][key]['differentPixels']=pixel_diff
   if key in ['front','pine'] or not mobile:assert pixel_diff>500,(kind,key,pixel_diff)
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
