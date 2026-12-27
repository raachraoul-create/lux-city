"""Actual .98 scene: audit old road wear and verify proposed new decal footprints on visible real asphalt."""
import base64,json,os,subprocess,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASELINE=Path(os.environ['LUX_ARCH_BASE']) if os.environ.get('LUX_ARCH_BASE') else ROOT
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_DAMAGE_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE='e30edeaa7bd0f342104e5432a471fc89adde8dce'
old={}
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous=False,fail=False):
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
   if BASELINE!=ROOT and name in ('index.html','world-graphics-v920.js','collision-v500.js','player-car-v840.js','home-start-v806.js','neighborhood-access-v11594.js','road-wear-v870.js'):
    return route.fulfill(content_type='text/html' if name.endswith('.html') else 'text/javascript',body=(BASELINE/name).read_bytes())
   if fail and name=='lux-male-cc0-9c369b73.part05.bin':return route.abort()
   if previous and name in old:return route.fulfill(content_type='text/javascript',body=old[name])
   if name=='game-core-v711.js':
    src=(ROOT/name).read_text()
    # Test-only entry to the actual production world step; same player-car tick
    # and sweep collision are executed. Not part of release game source.
    assert src.count('window.LuxControlContract620=')==1
    return route.fulfill(content_type='text/javascript',body=src.replace('window.LuxControlContract620=','window.__testStep71=stepWorld;window.LuxControlContract620='))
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
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxPlayerCar840 && !!window.LuxPlayerDetail1000 && !!window.LuxVehiclePrototype && !!window.LuxVehicleBusiness750 && !!window.LuxVehicleLife750 && !!window.__testStep71",timeout=100000)
 page.wait_for_function("!!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=65000)
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000)
 page.locator('#skin660').fill('#bd8969');page.locator('#saveChar660').click(timeout=30000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started && window.LuxInteriors530?.inside==='townhall' && !!window.__testStep71 && !!window.LuxRealAvatar11575",timeout=90000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('france' if mobile else 'germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&['ready','fallback'].includes(LuxRealAvatar11575.state)",timeout=70000)
 state=page.evaluate("""()=>({state:LuxRealAvatar11575.state,reason:LuxRealAvatar11575.reason,visible:LuxWorld.player.visible,identity:LuxOnboarding788.state.identity,model:!!LuxRealAvatar11575.model,legacy:LuxWorld.player.children.filter(n=>n.visible&&n.name!=='LuxRealMaleCC0').length})""")
 print('Entered',mobile,fail,state,flush=True)
 if fail:
  assert state['state']=='fallback' and 'part 5' in state['reason'] and not state['model'] and state['legacy']>0,state
  ctx.close();return {'fault':state}
 assert state['state']=='ready' and state['model'],state

 page.wait_for_function("!!window.LuxNeighborhoodAccess94&&!!window.LuxNeighborhoodDetail95&&!!window.LuxMixedUse97&&!!window.LuxRoadWear870&&!!window.LuxWeather770&&!!window.LuxStreets11569",timeout=70000)
 result=page.evaluate("""async(allowed)=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,R=LuxRoadNetwork1200,N=LuxNeighborhoodAccess94,S=LuxStreets11569,OLD=LuxRoadWear870;
 const {planRoadSurfaces,surfaceSamples}=await import('./road-surface-plan-v11599.js');const puddles=LuxWeather770.visual.puddles.map(q=>({x:q.position.x,z:q.position.z})),stops=S.plan.shelters.map(q=>({x:q.x,z:q.z}));
 const plan=planRoadSurfaces({roads:R.roadPaths,lanes:N.lanes,junctions:R.junctions,stops,puddles,...(allowed?{allowed}:{}),blocked:(x,z,r)=>C.blockedStatic(x,z,r)});W.scene.updateMatrixWorld(true);
 const roadMats=new Set(W.roadSurfaceMaterials),meshes=[];W.scene.traverse(n=>{if(!n.isMesh||n.material?.transparent||n.material?.depthWrite===false)return;let p=n;while(p){if(!p.visible)return;if(W.cars.includes(p)||W.npcs.includes(p)||p===W.player||p===LuxPlayerCar840.car||p===OLD.root)return;p=p.parent}meshes.push(n)});
 const ray=new T.Raycaster();ray.near=0;ray.far=5.5;
 function surface(x,z){ray.set(new T.Vector3(x,5,z),new T.Vector3(0,-1,0));const a=ray.intersectObjects(meshes,false)[0];if(!a)return null;return{y:+a.point.y.toFixed(5),name:a.object.name,asphalt:roadMats.has(a.object.material),isGround:a.object===W.ground};}
 const samples=[];
 for(const f of plan.features){const q=surfaceSamples(f,.58).map(p=>({p,top:surface(...p)}));const bad=q.filter(s=>!s.top?.asphalt||Math.abs(s.top.y-(f.local?.091:.09))>.0005);samples.push({id:f.id,kind:f.kind,road:f.road,n:q.length,valid:!bad.length,bad,samples:q});}
 const old=[];OLD.root.updateMatrixWorld(true);OLD.root.traverse(n=>{if(!n.isMesh)return;let currentlyVisible=true,suppressed=false;for(let p=n;p;p=p.parent){if(!p.visible)currentlyVisible=false;if(p.userData?.luxStaticSuppressed)suppressed=true;}const b=new T.Box3().setFromObject(n,true),c=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3()),top=surface(c.x,c.z);old.push({currentlyVisible,suppressed,type:n.geometry.type,x:c.x,y:c.y,z:c.z,height:size.y,top,offAsphalt:!top?.asphalt,ground:!!top?.isGround,verticalCover:n.geometry.type==='CylinderGeometry'&&size.y>.30});});
 return{plan,samples,old,oldRoadCount:OLD.roadCount,meshCount:meshes.length,puddles,stops};
 }""",json.loads(os.environ['LUX_ROAD_ALLOWED']) if os.environ.get('LUX_ROAD_ALLOWED') else None)
 print('road surface preflight',mobile,'accepted',len(result['plan']['features']),'visible valid',sum(r['valid'] for r in result['samples']),'rejected visible',[(r['id'],len(r['bad'])) for r in result['samples'] if not r['valid']],'old',len(result['old']),'off',sum(r['offAsphalt'] for r in result['old']),'old ground',sum(r['ground'] for r in result['old']),'vertical old covers',sum(r['verticalCover'] for r in result['old']),flush=True)
 assert not problems,problems
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mode in [False,True]:report['touch' if mode else 'desktop']=run(browser,mode)
 browser.close();(OUT/'road-surface-preflight.json').write_text(json.dumps(report,indent=2));server.shutdown()
