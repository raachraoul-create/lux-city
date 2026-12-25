"""Actual index.html fixture login, original vs unified apartment render and traversal."""
import os, json,base64,threading,sys
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
BASE=Path(os.environ['LUX_HOME_BASE'])
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_HOME_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
sdk=(ROOT/'tests/fixtures/multiplayer-sdk.mjs').read_bytes().replace(b"select(){return this},eq()",b"select(){return this},update(){return this},or(){return this},is(){return this},eq()")
old={f:(BASE/f).read_bytes() for f in ('index.html','home-interior-v806.js','home-immersion-v806.js','home-decor-v850.js','home-master-v900.js')}
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1160,'height':390 if mobile else 740},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   if previous and name in old:return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=old[name])
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz'}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000);print('index loaded',mobile,previous,flush=True)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Interior@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000);print('login ready',flush=True)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539",timeout=65000)
 page.wait_for_timeout(700)
 print('readiness', page.evaluate("Object.keys(window).filter(k=>/^Lux(Home|Civic|Gameplay|Life|Foundation)/.test(k))"),'errors',problems,flush=True)
 if previous:
  page.wait_for_function("!!window.LuxHomes520",timeout=15000)
 else:page.wait_for_function("!!window.LuxHomeMaster910 && !!window.LuxHomeInterior800 && !!window.LuxHomeImmersion810 && !!window.LuxHomeDecor850 && !!window.LuxHomeAccess840",timeout=15000)
 print('Entered',mobile,previous,flush=True)
 result=page.evaluate("""async ({previous,mobile})=>{
  const W=LuxWorld,H=LuxHomes520,I=window.LuxHomeInterior800,M=window.LuxHomeMaster910,legacy=previous&&!I,coords=legacy?{x:-620,z:0}:{x:-430,z:430};
  let outsideMask=W.camera.layers.mask;
  const delay=ms=>new Promise(r=>setTimeout(r,ms)),hemi=W.scene.children.find(n=>n.isHemisphereLight);
  LuxLife.state.hour=12;LuxLife.state.minute=0;
  W.sun.position.set(10,30,20);W.sun.color.setHex(0xffefd2);W.sun.intensity=1.2;
  if(hemi){hemi.intensity=.95;hemi.color.setHex(0xffffff)}
  W.renderer.toneMappingExposure=1.04;W.renderer.shadowMap.enabled=false;
  W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();
  const shots={},events=[],states={};
  function render(key,eye,look,player=false){
   W.player.visible=player;
   W.camera.position.set(coords.x+eye[0],eye[1],coords.z+eye[2]);W.camera.lookAt(coords.x+look[0],look[1],coords.z+look[2]);
   W.renderer.render(W.scene,W.camera);
   shots[key]=W.renderer.domElement.toDataURL();return {calls:W.renderer.info.render.calls,tri:W.renderer.info.render.triangles};
  }
  function traverse(w,d){
   const step=.2,NX=Math.round(w/step)+1,NZ=Math.round(d/step)+1;
   let start=[Math.round((W.player.position.x-coords.x+w/2)/step),Math.round((W.player.position.z-coords.z+d/2)/step)],queue=[start],seen=new Set(),reachable=[];
   const idx=(i,j)=>i+NX*j,xy=(i,j)=>[i*step-w/2,j*step-d/2];
   seen.add(idx(...start));
   while(queue.length){let [i,j]=queue.pop(),[x,z]=xy(i,j);
    if(M.bodyBlocked(coords.x+x,coords.z+z))continue;
    reachable.push([x,z]);for(const [a,b] of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){const k=idx(a,b);if(a<0||b<0||a>=NX||b>=NZ||seen.has(k))continue;seen.add(k);queue.push([a,b])}}
   const original=W.player.position.clone(),matches={};
   if(!previous)for(const id of Object.keys(I.spots)){
     let target=I.spots[id],sort=reachable.slice().sort((a,b)=>Math.hypot(a[0]-target.x,a[1]-target.z)-Math.hypot(b[0]-target.x,b[1]-target.z));
     for(const [x,z] of sort){if(Math.hypot(x-target.x,z-target.z)>target.r)break;W.player.position.set(coords.x+x,0,coords.z+z);if(I.nearest()?.id===id){matches[id]={x,z};break}}
    }
   W.player.position.copy(original);
   return {count:reachable.length,backRooms:reachable.filter(a=>a[1]>.95).length,bedRoom:reachable.filter(a=>a[1]>1.2&&a[0]<-.95).length,bathRoom:reachable.filter(a=>a[1]>1.2&&a[0]>1.3).length,matches,reachable};
  }
  const poses={
   flat:{entry:[[0,1.65,-3.00],[.25,1.22,.75]],kitchen:[[-.2,1.72,-1.05],[-3.72,1.1,-3.90]],living:[[1.6,1.68,-2.8],[4.35,.96,-.45]],media:[[2.14,1.69,-.27],[4.35,1.05,-3.95]],bedroom:[[-1.40,1.69,1.40],[-3.27,1.0,3.85]],bath:[[1.98,1.66,1.53],[4.35,1.2,3.6]]},
   studio:{living:[[1.6,1.68,-2.8],[4.35,.96,-.45]],bedroom:[[-1.40,1.69,1.40],[-3.27,1.0,3.85]]},
   family:{kitchen:[[.6,1.7,-2.3],[-5.7,1.05,-5.45]],living:[[4.5,1.68,-2.55],[7.1,1.0,-.8]],bedroom:[[-4.18,1.68,1.45],[-6.05,1.0,4.8]],bath:[[4.98,1.63,1.35],[7.18,1.12,4.4]]}
  };
  if(H.inside){H.leave();await delay(200)}outsideMask=W.camera.layers.mask;
  if(legacy){
    H.enter('flat',false);await delay(300);
    W.player.visible=true;W.renderer.render(W.scene,W.camera);shots['flat-playable-entry']=W.renderer.domElement.toDataURL();
    const counts={};for(const k of ['entry','kitchen','living','media','bedroom','bath']){const [eye,look]=poses.flat[k];counts[k]=render('flat-'+k,eye,look)}
    const pos=W.player.position.toArray();
    H.leave();await delay(200);
    return {shots,states:{flat:{legacy:true,counts,position:pos,leave:!H.inside}},actualAccess:null,legacy:true,rootShadowBug:!I,problems:[]}
  }
  for(const id of ['flat','studio','family']){
   const ext={x:W.player.position.x,z:W.player.position.z};
   H.enter(id,false);await delay(400);
   const p=W.player.position.clone();
   // This is the actual game master camera, not an architectural viewpoint.
   if(id==='flat'){
    W.player.visible=true;W.renderer.render(W.scene,W.camera);shots['flat-playable-entry']=W.renderer.domElement.toDataURL();
   }
   const d=id==='family'?12:9,w=id==='family'?18:12;
   const enter=H.inside&&I.activeId===id&&I.root.visible&&Math.abs(p.x-coords.x)<w/2&&Math.abs(p.z-coords.z)<d/2;
   const isolated=W.camera.layers.mask===1<<18,safe=!M.bodyBlocked(p.x,p.z),cameraDist=Math.hypot(W.camera.position.x-p.x,W.camera.position.z-p.z);
   const reach=traverse(w,d),counts={};
   for(const [k,[eye,look]] of Object.entries(poses[id]))counts[k]=render(id+'-'+k,eye,look);
   const solids=I.solids.length,stats=I.root.userData.interiorDetails||null,wall=M.bodyBlocked(coords.x-w/2+.1,coords.z)&&M.bodyBlocked(coords.x+w/2-.1,coords.z)&&M.bodyBlocked(coords.x,coords.z+d/2-.1);
   const meshes=I.root.children.length;
   W.player.visible=true;W.player.position.copy(p);
   const needs=LuxGameplay630.state.needs;needs.durst=22;I.act('sink');let drink=needs.durst===100;needs.hygiene=4;I.act('shower');let shower=needs.hygiene===100;needs.energie=21;I.act('bed');let bed=needs.energie===100;
   H.leave();await delay(250);
   const leave=!H.inside&&!I.root.visible&&!I.activeId,restored=W.camera.layers.mask===outsideMask&&I.root.children.length===0,away=Math.hypot(W.player.position.x-coords.x,W.player.position.z-coords.z)>30;
   states[id]={enter,safe,cameraDist,isolated,restored,outsideMask,afterMask:W.camera.layers.mask,hiddenChildren:I.root.children.length,wall,solids,stats,meshes,reach:{...reach,reachable:undefined},counts,drink,shower,bed,leave,away};
  }
  // Existing access via physical home location and reuse of the apartment root.
  const access=LuxHomeAccess840.resolve();
  let actualAccess=null;
  if(access){W.player.position.set(access.x,0,access.z);LuxHomeAccess840.enter();await delay(350);actualAccess=H.inside&&I.activeId===access.id;H.leave();await delay(250)}
  return {shots,states,actualAccess,problems:[],outsideRootHidden:!I.root.visible};
 }""",{'previous':previous,'mobile':mobile})
 suffix=('touch' if mobile else 'desktop')+('-before' if previous else '-after')
 for key,shot in result.pop('shots').items():(OUT/f'{suffix}-{key}.png').write_bytes(base64.b64decode(shot.split(',',1)[1]))
 result['errors']=problems
 if not previous:
  assert not problems,problems
  assert result['actualAccess'] and result['outsideRootHidden'],result
  for home,S in result['states'].items():
   assert all(S[k] for k in ['enter','safe','isolated','restored','wall','drink','shower','bed','leave','away']),S
   assert S['cameraDist']<1.5 and len(S['reach']['matches'])==7,S
   assert all(c['calls']<=100 and c['tri']<=50000 for c in S['counts'].values()),S
 print(suffix,json.dumps(result),flush=True)
 ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:
  if os.environ.get('TEST_MOBILE')!=None and mobile!=(os.environ['TEST_MOBILE']=='1'):continue
  label='touch' if mobile else 'desktop';report[label]={}
  for prev in [True,False]:
   if os.environ.get('TEST_ONLY') and prev!=(os.environ['TEST_ONLY']=='before'):continue
   report[label]['before' if prev else 'after']=run(browser,mobile,prev)
 browser.close()
 (OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
