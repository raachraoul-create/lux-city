"""Actual locally hosted index, 11.5.78 vs .79 equal street camera; isolated auth."""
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
   if previous and name=='district-render-v11539.js':return route.fulfill(content_type='text/javascript',body=(BASE/name).read_bytes())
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
  const W=LuxWorld,D=LuxDistrict11539,R=LuxRoadNetwork1200,T=W.THREE;
  const {streetFacingFacade}=await import('/district-layout-v11539.js?b=20261223v64');
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
  W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
  const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
  W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
  if(!poses){
    let street=null;
    for(const b of D.lots.filter(b=>b.zone==='block'&&b.h>=12&&b.style%5!==4)){
      const f=streetFacingFacade(b,R.roadPaths);if(!f)continue;
      const dep=f.alongX?b.d:b.w;
      for(const dist of [15,18,21,24,27]){const n=f.side*(dep/2+dist),shift=dist*.48;
       const eye=[b.x+(f.alongX?shift:n),4.3,b.z+(f.alongX?n:shift)];
       if(!W.hit(eye[0],eye[2])){street={eye,look:[b.x,6.1,b.z],lot:b};break}}
      if(street)break;
    }
    const edge=D.lots.find(b=>b.zone==='edge'&&b.h>=7.0&&b.style%3!==1)||D.lots.find(b=>b.zone==='edge');
    let house=null;
    if(edge){const f=streetFacingFacade({...edge,zone:'block'},R.roadPaths)||{side:1,alongX:true};const s=f.alongX?f.side:(edge.style%2?-1:1);
      const n=s*(edge.d/2+17);house={eye:[edge.x+12,9.3,edge.z+n],look:[edge.x,edge.h*.64,edge.z],lot:edge}}
    poses={street,house};
  }
  if(!poses.street||!poses.house)throw Error('Missing deterministic poses');
  const shots={},stats={};
  const glazing=D.node.children.filter(n=>n.name==='DistrictGlazing');
  const variants=[0,0,0,0],occupied=[0,0];
  for(const g of glazing){const a=g.geometry.getAttribute('luxPaneData');if(a)for(let i=0;i<a.count;i++){variants[a.getX(i)]++;occupied[a.getY(i)]++}}
  const previous=glazing.every(g=>!g.geometry.getAttribute('luxPaneData'));
  const panes=glazing.reduce((n,g)=>n+g.count,0);
  poses.dusk={...poses.street};
  for(const [key,p] of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);
   if(key==='dusk'){W.sun.intensity=.14;if(hemi)hemi.intensity=.22;W.renderer.toneMappingExposure=.92;for(const m of glazing)m.material.emissiveIntensity=.46;}
   W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();
   const hidden=W.scene.children.filter(n=>n!==D.node&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles};hidden.forEach(n=>n.visible=true)}
  const solid=D.lots.filter(b=>W.hit(b.x,b.z)).length;
  return {shots,stats,poses,variants,occupied,previous,panes,finish:D.finish,lots:D.lots,footprints:W.districtFootprints,gardens:W.districtDecorBoxes.length,shopfronts:D.shopfronts,stable:D.stableStatic,solid,roofCount:D.roofCount,counts:D.elevations||null,batches:D.batches,roads:R.roadPaths.length,avatarReady:!!window.LuxRealAvatar11575}
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],result['counts'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';before=run(browser,mobile,True);after=run(browser,mobile,False,before['poses'])
  for key in ['lots','footprints','gardens','shopfronts','stable','solid','roofCount','roads','batches','panes']:assert before[key]==after[key],key
  assert after['solid']==len(after['lots']) and after['counts']['balconies']>5 and after['counts']['dormers']>5,after['counts'];assert before['previous'] and not after['previous'];assert all(n>0 for n in after['variants']);assert sum(after['variants'])==after['panes'];assert 0.3<after['occupied'][1]/after['panes']<0.8;assert after['finish']['glazingAtlasTexels']==512
  for key in ['street','house','dusk']:
   assert after['stats'][key]['calls']==before['stats'][key]['calls']
   assert after['stats'][key]['tris']==before['stats'][key]['tris']
   a=Image.open(OUT/f'{kind}-before-{key}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{key}.png').convert('RGB')
   pixel_diff=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());assert pixel_diff>500,(kind,key,pixel_diff)
   after['stats'][key]['differentPixels']=pixel_diff
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
