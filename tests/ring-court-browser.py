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
   if previous and name in ('collision-v500.js','game-core-v711.js','legacy-clearance-v11583.js','legacy-cleanup-v11583.js','ring-approach-v11584.js','player-car-v840.js','premium-render-v940.js','legacy-ring-block-v11582.js'):
    body=(BASE/name).read_text()
   elif name=='game-core-v711.js':body=(ROOT/name).read_text()
   elif previous and name=='ring-court-v11585.js':body='export {};'
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace('window.LuxControlContract620=', 'window.__testStep85=stepWorld;window.LuxControlContract620=',1)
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


 page.wait_for_function('!!window.LuxRingApproach84',timeout=70000)
 if not previous:page.wait_for_function('!!window.LuxRingCourts85',timeout=70000)
 result=page.evaluate("""(poses)=>{
 const W=LuxWorld,C=LuxCollision500,P=LuxPremium940,Q=window.LuxRingCourts85,D=LuxDistrict11539,T=W.THREE,paths=W.ringFootpaths;
 const courts=Q?.plan.courts||[],solids=Q?.plan.solids||[];
 const count={};for(const p of solids)count[p.kind]=(count[p.kind]||0)+1;
 const ringFronts=P.ringBlocks.map(b=>{const c=Math.cos(b.rot),s=Math.sin(b.rot),f=b.stats.d/2,w=b.stats.w/2;const at=(u,v)=>[b.x+u*c+v*s,b.z-u*s+v*c];return{front:!C.blockedStatic(...at(0,f+1.05),.6),corners:[C.blockedHouse(...at(w-.08,f-.08),.45),C.blockedHouse(...at(-w+.08,f-.08),.45),C.blockedHouse(...at(w-.08,-f+.08),.45),C.blockedHouse(...at(-w+.08,-f+.08),.45)]};});
 const pathsClear=paths.every(p=>{const n=Math.ceil(p.length/.7);for(let i=0;i<=n;i++){const t=i/n,x=p.ax+(p.bx-p.ax)*t,z=p.az+(p.bz-p.az)*t;if(C.blockedStatic(x,z,.60))return false;}return true;});
 const solidChecks=solids.map(p=>({kind:p.kind,static:C.blockedStatic(p.x,p.z,.2),player:W.hit(p.x,p.z),car:C.ringVehicleDepth(p.x,p.z,p.rot,1.1,2.4)>0}));
 const ground=Q?.root.getObjectByName('RingCourtyardPaving85');
 const grounding=Q?Q.root.children.filter(n=>n.isInstancedMesh).every(m=>{const mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),sc=new T.Vector3();for(let i=0;i<m.count;i++){m.getMatrixAt(i,mat);mat.decompose(v,q,sc);if(v.y-sc.y*.5<-.02)return false;}return true;}):true;
 // Walk actual core callback along last 8m of a real path through the new landing.
 const p=paths.find(p=>p.buildingX===392&&p.buildingZ===80)||paths[0],distance=Math.min(8,p.length),f=distance/p.length,px=p.ax+(p.bx-p.ax)*f,pz=p.az+(p.bz-p.az)*f;
 W.player.position.set(px,0,pz);W.yaw=Math.atan2(p.ax-px,p.az-pz);W.keys.w=1;
 for(let i=0;i<Math.floor(distance/(9*.016));i++)window.__testStep85(.016,1000+i*16,false);
 W.keys.w=0;const walkRemaining=Math.hypot(W.player.position.x-p.ax,W.player.position.z-p.az);
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 W.player.visible=false;LuxPlayerCar840.car.visible=false;for(const o of [...W.cars,...W.npcs])o.visible=false;
 if(!poses){
  const res=courts.find(b=>b.x===392&&b.z===80)||courts.find(b=>!b.retail),ret=courts.find(b=>b.x===-392&&b.z===-220)||courts.find(b=>b.retail);
  if(!res||!ret)throw Error('Missing actual residential or retail courtyard');
  const pose=(b,v,u,y,h)=>{const c=Math.cos(b.rot),s=Math.sin(b.rot);return{eye:[b.x+u*c+v*s,y,b.z-u*s+v*c],look:[b.x+s*(b.d/2+1.2),h,b.z+c*(b.d/2+1.2)]}};
  poses={residential:pose(res,res.d/2+16,6.2,4.0,3.8),retail:pose(ret,ret.d/2+16,-6.8,4.3,4.0),landing:pose(res,res.d/2+8.8,-1.7,2.3,1.55)};
 }
 const shots={},stats={};for(const[key,p]of Object.entries(poses)){W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);Q?.updateVisibility();W.renderer.render(W.scene,W.camera);shots[key]=W.renderer.domElement.toDataURL();stats[key]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles}}
 W.camera.position.set(0,5,0);Q?.updateVisibility();
 const distantHidden=Q?Q.root.children.filter(n=>n.userData.courtBounds&&n.visible).length===0:true;
 const collidersAfterCull=solids.every(p=>C.blockedStatic(p.x,p.z,.2));return {distantHidden,collidersAfterCull,courts,solids,count,paths,pathsClear,ringFronts,solidChecks,walkRemaining,poses,shots,stats,lotCount:D.lots.length,obstacles:W.obstacles.length,zero:Q?.verify().removed.length,grounding,groundNormal:ground?.geometry.attributes.normal.getY(0),triangles:ground?.geometry.index.count/3,boxes:C.boxes().filter(b=>b.ringCourt).length,recovered:Q?.recovered};
 }""",poses)
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,'courts',len(result['courts']),'details',result['count'],'pathClear',result['pathsClear'],'walkRemaining',result['walkRemaining'],'stats',result['stats'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  assert len(after['courts'])>=len(after['paths'])-2 and all(after['count'].get(k,0)>0 for k in ['bed','bench','tree','fence'])
  assert after['paths']==before['paths'] and after['pathsClear'] and before['pathsClear']
  assert before['lotCount']==after['lotCount'] and before['obstacles']==after['obstacles'] and after['ringFronts']==before['ringFronts']
  assert all(f['front'] and all(f['corners']) for f in after['ringFronts'])
  assert after['distantHidden'] and after['collidersAfterCull'] and after['zero']==0 and after['grounding'] and after['groundNormal']>.99 and after['triangles']==2*len(after['courts'])
  assert after['boxes']==len(after['solids']) and all(all(s[k] for k in ['static','player','car']) for s in after['solidChecks'])
  assert after['walkRemaining']<.45 and before['walkRemaining']<.45
  for k in after['stats']:
   a=Image.open(OUT/f'{kind}-before-{k}.png').convert('RGB');b=Image.open(OUT/f'{kind}-after-{k}.png').convert('RGB');pixels=sum(max(p)>8 for p in ImageChops.difference(a,b).getdata());after['stats'][k]['differentPixels']=pixels
   assert pixels>2000 and after['stats'][k]['calls']<=before['stats'][k]['calls']+12 and after['stats'][k]['tris']<=before['stats'][k]['tris']+6500,(kind,k,after['stats'][k],before['stats'][k])
  report[kind]={'before':before,'after':after}
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
