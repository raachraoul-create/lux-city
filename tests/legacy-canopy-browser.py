"""Actual locally hosted index, 11.5.79 vs .80 equal street camera; isolated auth."""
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
   if previous and name in ('nature-v830.js','world-graphics-v920.js','world-realism-v720.js','placement-guard-v1190.js'):return route.fulfill(content_type='text/javascript',body=(BASE/name).read_bytes())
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
 result=page.evaluate("""async(poses)=>{
  const W=LuxWorld,D=LuxDistrict11539,R=LuxRoadNetwork1200,T=W.THREE,N=LuxNature830,G=LuxGraphics950,L=LuxWorldRealism730;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
  const oldTown=L.details.filter(g=>g.userData.luxLegacyTree80||g.children.some(o=>o.geometry?.type==='SphereGeometry')&&g.children.some(o=>o.geometry?.type==='CylinderGeometry'));
  const ring=G.root.children.filter(g=>g.userData.luxLegacyTree80||g.children?.some(o=>o.geometry?.type==='IcosahedronGeometry')&&g.children?.some(o=>o.geometry?.type==='CylinderGeometry'));
  const forest=N.root.children.filter(o=>o.isInstancedMesh),mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3();
  const positions=g=>g.map(o=>[o.position.x,o.position.y,o.position.z,o.visible]);
  const matrixPositions=o=>Array.from({length:o.count},(_,i)=>{o.getMatrixAt(i,mat);mat.decompose(v,q,scale);return [v.x,v.y,v.z,scale.x,scale.y,scale.z]});
  const tris=o=>o.isMesh?(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1):0;
  const treeTris=(groups)=>{let n=0;for(const g of groups)g.traverse(o=>n+=tris(o));return n};
  if(!poses){const town=oldTown.find(g=>g.visible&&!W.hit(g.position.x+4,g.position.z+6));const edge=ring.find(g=>g.visible&&!W.hit(g.position.x+4,g.position.z+8));let found=false;for(const woods of forest.slice(1,5)){for(let i=0;i<woods.count;i++){woods.getMatrixAt(i,mat);mat.decompose(v,q,scale);if(Math.hypot(v.x,v.z)>330&&Math.hypot(v.x,v.z)<410&&!W.hit(v.x-Math.sign(v.x)*5,v.z-Math.sign(v.z)*7)){found=true;break}}if(found)break}if(!found)throw Error('Missing safe forest camera');
    function pose(g,dx,dz){return{eye:[g.position.x+dx,2.2,g.position.z+dz],look:[g.position.x,2.5,g.position.z]}};
    poses={town:pose(town,4,6),edge:pose(edge,4,8),forest:{eye:[v.x-Math.sign(v.x)*5,2.4,v.z-Math.sign(v.z)*7],look:[v.x,v.y,v.z]}};
  }
  const shots={},stats={};
  for(const [key,p] of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();const full={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};
   const tracked=new Set([N.root,G.root,...oldTown]);const hidden=W.scene.children.filter(n=>!tracked.has(n)&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);
   const otherGraphics=G.root.children.filter(n=>!ring.includes(n)&&!n.isLight&&n.visible);otherGraphics.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,full};const gl=W.renderer.getContext(),times=[];gl.finish();for(let i=0;i<5;i++){const t=performance.now();W.renderer.render(W.scene,W.camera);gl.finish();times.push(performance.now()-t)}times.sort((a,b)=>a-b);stats[key].isolatedMedianMs=times[2];otherGraphics.forEach(n=>n.visible=true);hidden.forEach(n=>n.visible=true)}
  const treePositions=positions(oldTown),ringPositions=positions(ring),forestPositions=forest.map(matrixPositions);
  const geometry={town:treeTris(oldTown),ring:treeTris(ring),forest:treeTris(forest)};
  const foliageMeshes=[...oldTown.flatMap(g=>g.children),...ring.flatMap(g=>g.children),...forest].filter(o=>o.material?.name==='LuxLegacyFoliage80');const maps=new Set(foliageMeshes.map(o=>o.material.map));
  const solid=D.lots.filter(b=>W.hit(b.x,b.z)).length;
  // New root must remain grounded. No extra physics/obstacle/road changes.
  return {shots,stats,poses,treePositions,ringPositions,forestPositions,geometry,treeCount:N.treeCount,shrubCount:N.shrubCount,foliageMeshes:foliageMeshes.length,sharedMaps:maps.size,rootRotation:[N.root.rotation.x,N.root.rotation.z],lotCount:D.lots.length,gardens:W.districtDecorBoxes.length,shopfronts:D.shopfronts,stable:D.stableStatic,solid,roads:R.roadPaths.length,avatarReady:!!window.LuxRealAvatar11575}
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],result['geometry'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';before=run(browser,mobile,True);after=run(browser,mobile,False,before['poses'])
  for key in ['treePositions','ringPositions','treeCount','shrubCount','lotCount','gardens','shopfronts','stable','solid','roads']:assert before[key]==after[key],key
  assert len(before['forestPositions'])==len(after['forestPositions']);
  for i,(a,b) in enumerate(zip(before['forestPositions'],after['forestPositions'])):
   assert len(a)==len(b)
   for old,new in zip(a,b):
    assert old[0]==new[0] and old[2:]==new[2:],(i,old,new)
    assert abs(old[1]-new[1])<1.10 if 1<=i<=4 else old[1]==new[1]
  assert after['foliageMeshes']>50 and after['sharedMaps']==1 and after['rootRotation']==[0,0] and after['solid']==after['lotCount'];
  for key in ['town','edge','forest']:
   assert after['stats'][key]['calls']<=before['stats'][key]['calls']
   assert after['stats'][key]['tris']<before['stats'][key]['tris']
   a=Image.open(OUT/f'{kind}-before-{key}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{key}.png').convert('RGB')
   pixel_diff=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());assert pixel_diff>500,(kind,key,pixel_diff)
   after['stats'][key]['differentPixels']=pixel_diff
  for key in ['town','ring','forest']:assert after['geometry'][key]<before['geometry'][key],(key,before['geometry'],after['geometry'])
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
