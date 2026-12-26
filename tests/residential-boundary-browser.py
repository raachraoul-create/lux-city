"""Actual locally hosted index, 11.5.89 vs .90 authentic residential boundary fences; isolated auth."""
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
   names={'game-core-v711.js'}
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
 result=page.evaluate("""({poses,previous})=>{
 const W=LuxWorld,T=W.THREE,C=LuxCollision500,houses=W.houseSites;
 const fences=[];W.scene.traverse(n=>{if(n.isInstancedMesh&&n.userData.luxBoundary90&&n.userData.luxBoundary90.label!=='far'){const group=n.parent.parent;fences.push({mesh:n,house:group.position,variant:n.userData.luxBoundary90.variant,label:n.userData.luxBoundary90.label});}});
 const gateAudit=[];for(const h of houses){
  const ff=fences.filter(f=>Math.hypot(f.house.x-h.x,f.house.z-h.z)<.01),front=ff.find(f=>f.label==='front'),side=ff.find(f=>f.label==='side-back');
  if(!front||!side)continue;
  const M=new T.Matrix4(),v=new T.Vector3(),p=new T.Vector3();let minX=Infinity,minY=Infinity,posts=0,bounds=true;
  for(const f of ff){const mesh=f.mesh,a=mesh.geometry.attributes.position;
   for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,M);p.setFromMatrixPosition(M);
    let ymin=Infinity,ymax=-Infinity;
    for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(M);ymin=Math.min(ymin,v.y);ymax=Math.max(ymax,v.y);minY=Math.min(minY,v.y);
     if(f.label==='front')minX=Math.min(minX,Math.abs(v.x));
     if(Math.abs(v.x)>(h.w+5)/2+.0701||Math.abs(v.z)>(h.d+6)/2+.0701)bounds=false;
    }
    if(ymax-ymin>.95){posts++;if(Math.abs(ymin)>.0001)throw Error('floating post')}
   }
  }
  gateAudit.push({x:h.x,z:h.z,variant:front.variant,groups:ff.length,frontInstances:front.mesh.count,sideInstances:side.mesh.count,clearWidth:minX*2,minY,bounds,posts});
 }
 const route=houses.map(h=>{const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=v=>[h.x+v*s,h.z+v*c],a=loc(h.d/2+5),b=loc(h.d/2+.5);return C.swept(...a,...b,.35,{dynamic:false})});
 const saved={sites:houses.map(({x,z,w,d,h,rot,style})=>({x,z,w,d,h,rot,style})),obstacles:W.obstacles.map(({x,z,r,legacyHouse,ringBlockBox})=>({x,z,r,legacyHouse:!!legacyHouse,ringBlockBox:!!ringBlockBox})),boxes:C.boxes(),paths:W.ringFootpaths,stops:LuxCityActivity570.stops.map(s=>({id:s.id,x:s.x,z:s.z,platformX:s.platformX,platformZ:s.platformZ}))};
 function find(kind){
  const pool=gateAudit.filter(t=>t.variant===kind).map(t=>houses.find(h=>h.x===t.x&&h.z===t.z)).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));
  for(const h of pool){
   const c=Math.cos(h.rot),s=Math.sin(h.rot),loc=(u,v)=>[h.x+u*c+v*s,h.z-u*s+v*c];
   for(const u of[4.2,-4.2,0]){
    const [ex,ez]=loc(u,h.d/2+12.0),[px,pz]=loc(0,h.d/2+5.0),[fx,fz]=loc(0,h.d/2+4.0);
    if(!C.blockedStatic(ex,ez,.2)&&!C.swept(ex,ez,fx,fz,.15,{dynamic:false}).hit)return{site:houses.indexOf(h),eye:[ex,3.8,ez],look:[h.x,1.8,h.z],player:[px,pz]};
   }
  }return null
 }
 if(!poses){poses={};for(const kind of['metal','timber','masonry']){const p=find(kind);if(p)poses[kind]=p}
  const p=poses.timber||Object.values(poses)[0],h=houses[p.site],c=Math.cos(h.rot),s=Math.sin(h.rot),u=25,v=h.d/2+64,ex=h.x+u*c+v*s,ez=h.z-u*s+v*c;
  poses.far={site:p.site,eye:[ex,12,ez],look:[h.x,2,h.z],player:[ex,ez]};poses.center={eye:[0,6,40],look:[0,2,0],player:[0,40]};
 }
 for(const o of [...W.cars,...W.npcs,W.player,LuxPlayerCar840.car])o.visible=false;
 W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.shadowMap.enabled=false;W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.sun.position.set(6,24,16);W.sun.intensity=1.30;W.sun.color.setHex(0xffefd2);
 const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 let stamp=1000000;const shots={},stats={};
 function capture(k,p){W.player.position.set(p.player[0],0,p.player[1]);W.camera.position.set(...p.eye);W.camera.lookAt(...p.look);window.__testLod74087(stamp+=1000);window.__testLod108087(stamp+=1000);LuxStreetscape11570.updateVisibility();LuxRingCourts85.updateVisibility();LuxOutdoorShadows86.update();window.LuxResidentialBoundaries90?.update(true);W.renderer.render(W.scene,W.camera);stats[k]={calls:W.renderer.info.render.calls,tris:W.renderer.info.render.triangles,lod:window.LuxResidentialBoundaries90?.report()||null};shots[k]=W.renderer.domElement.toDataURL()}
 for(const [k,p] of Object.entries(poses))capture(k,p);
 return {shots,poses,stats,saved,route,gateAudit,meshCount:fences.length};
 }""",{"poses":poses,"previous":previous})
 for k,n in result.pop('shots').items():(OUT/f'{"touch" if mobile else "desktop"}-{"before" if previous else "after"}-{k}.png').write_bytes(base64.b64decode(n.split(',',1)[1]))
 assert not problems,problems
 ctx.close();print('captured',mobile,previous,result['stats'],'gate count',len(result['gateAudit']),'meshes',result['meshCount'],flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  kind='touch' if mobile else 'desktop';after=run(browser,mobile,False);before=run(browser,mobile,True,after['poses'])
  (OUT/f'{kind}-raw.json').write_text(json.dumps({'before':before,'after':after},indent=2))
  # Legacy modules acquire their interval in slightly different order. Compare
  # exact obstacle multiset rather than insertion order, while preserving all
  # positions, radii, flags, boxes, site order, route and stop records.
  for q in (after,before):q['saved']['obstacles'].sort(key=lambda o:(o.get('x',0),o.get('z',0),o.get('r',-1),o['legacyHouse'],o['ringBlockBox']))
  assert after['saved']==before['saved'] and after['route']==before['route'],(kind,'world changed')
  assert len(after['gateAudit'])==len(after['saved']['sites'])==51 and after['meshCount']==102
  assert set(g['variant'] for g in after['gateAudit'])=={'timber','masonry','metal'}
  for g in after['gateAudit']:
   assert g['groups']==2 and abs(g['clearWidth']-3.2)<.0001 and abs(g['minY'])<.0001 and g['bounds'] and g['posts']>=4,g
  for k in ['metal','timber','masonry','far','center']:
   assert after['stats'][k]['calls']<=before['stats'][k]['calls']*1.03,(kind,k,after['stats'][k],before['stats'][k])
   assert after['stats'][k]['tris']<=before['stats'][k]['tris']*(1.12 if mobile else 1.15),(kind,k,after['stats'][k],before['stats'][k])
  assert after['stats']['far']['lod']['farLots']>0 and after['stats']['far']['lod']['nearLots']<after['stats']['metal']['lod']['nearLots']
  report[kind]={'worldExact':True,'sweepExact':True,'before':before['stats'],'after':after['stats'],'gateAudit':after['gateAudit']}
 browser.close();(OUT/'summary.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
