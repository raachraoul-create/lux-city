"""Actual index, synthetic auth and state only. No external API or real accounts."""
import os, json, threading, base64, time
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_CIVIC_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
site=f'http://127.0.0.1:{server.server_port}/'
def run(browser,mobile):
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 680},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith('https://api.open-meteo.com/v1/forecast?'):return route.fulfill(json={'current':{'weather_code':0,'rain':0,'cloud_cover':8}},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(site):return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.on('dialog',lambda d:d.dismiss())
 prefix='touch' if mobile else 'desktop'
 page.add_init_script("""(() => {const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);})()""")
 def login(who):
  print(prefix,'login begin',who,flush=True)
  page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
  print(prefix,'account module ready',flush=True)
  page.wait_for_function("['portalLever1500','loginEmail'].some(id=>{const e=document.getElementById(id);return e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'})",timeout=45000)
  lever=page.locator('#portalLever1500')
  email=page.locator('#loginEmail');password=page.locator('#loginPass')
  # Logout can rebuild the portal between observing the old form and
  # filling it. Re-acquire the real UI after any navigation/animation;
  # never inject credentials or bypass the actual login action.
  for attempt in range(4):
   try:
    page.wait_for_function("!!window.LuxAccounts794 && ['portalLever1500','loginEmail'].some(id=>{const e=document.getElementById(id);return e&&e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'})",timeout=30000)
    if not email.is_visible():
     lever.wait_for(state='visible',timeout=15000)
     if mobile:lever.tap(timeout=15000)
     else:lever.click(timeout=15000)
    email.wait_for(state='visible',timeout=15000)
    email.fill(who+'@fixture.invalid',timeout=12000);password.fill('fixture-only-password',timeout=12000)
    if email.input_value(timeout=5000)!=who+'@fixture.invalid' or password.input_value(timeout=5000)!='fixture-only-password':raise RuntimeError('Portal rebuilt after fill')
    break
   except Exception:
    if attempt==3:raise
    page.wait_for_timeout(500)
  print(prefix,'login fields entered',flush=True)
  if mobile:page.locator('#loginBtn').tap(timeout=30000)
  else:page.locator('#loginBtn').click(no_wait_after=True,timeout=30000)
  print(prefix,'login clicked',flush=True)
  try:page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started",timeout=65000)
  except Exception:
   print('BOOT ERROR',page.evaluate("""()=>({ready:document.body.classList.contains('game-ready'),status:document.getElementById('loginStatus')?.textContent,cloud:window.LuxCloud645?.status(),initial:window.LuxCloud645?.initialReady,had:window.LuxCloud645?.hadRemote,session:!!window.LuxAccount?.session,world:!!window.LuxWorld,home:!!window.LuxHomeMaster900,interior:!!window.LuxInteriors530,district:!!window.LuxDistrict11539,attempts:window.LuxCivicSession74?.attempts,onboard:window.LuxOnboarding788?.state})"""),problems,flush=True)
   page.screenshot(path=str(OUT/f'{prefix}-boot-fail.png'));raise
 def shot(tag):
  page.screenshot(path=str(OUT/f'{prefix}-{tag}.png'))
 report={}
 print(prefix,'goto',site,flush=True)
 page.goto(site,wait_until='domcontentloaded',timeout=60000)
 print(prefix,'goto ready',flush=True)
 login('new-'+prefix)
 report['start']=page.evaluate("""()=>({inside:LuxInteriors530.inside,where:LuxCivicSession74.read(),state:LuxOnboarding788.state,cloud:LuxCloud645.status(),cash:LuxLife.state.cash,homeVisual:!!window.LuxHomeInterior800,homeMaster:!!window.LuxHomeMaster900,gameplay:!!window.LuxGameplay630,cameraInside:(()=>{let r=LuxInteriors530.rooms.townhall,c=LuxWorld.camera.position;return Math.abs(c.x-r.x)<r.w/2&&Math.abs(c.z-r.z)<r.d/2})()})""")
 print(prefix,'new start',json.dumps(report['start']),flush=True)
 assert report['start']['inside']=='townhall' and report['start']['cameraInside']
 # Actual avatar editor then save; reload must automatically resume same account and civic room.
 page.evaluate('LuxWorld.renderer.render(LuxWorld.scene,LuxWorld.camera)');shot('rathaus')
 page.locator('#saveChar660').wait_for(state='visible',timeout=20000)
 page.locator('#saveChar660').click(timeout=30000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxCivicSession74?.started && window.LuxInteriors530?.inside==='townhall'",timeout=90000)
 page.locator('#civAlias74').wait_for(state='visible',timeout=20000)
 page.locator('#civAlias74').fill('Alex Linden')
 page.locator('#civRegion74').select_option('france' if mobile else 'germany')
 page.locator('#civStory74').select_option('job')
 page.locator('#civSuggest74').click()
 chosen=page.locator('#civNationality74').input_value()
 assert chosen==('Frankreich' if mobile else 'Deutschland'),chosen
 if mobile:page.locator('#civNationality74').select_option('Belgien')
 page.locator('#civConfirm74').click()
 report['identity']=page.evaluate("LuxOnboarding788.state")
 assert report['identity']['identity']['nationality']==('Belgien' if mobile else 'Deutschland')
 shot('id')
 page.locator('#civDone74').click()
 page.wait_for_function("!!window.LuxCivicSession74?.started")
 # Move to exit using actual room action, use the actual E/door API.
 pos=page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 assert pos
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy",timeout=10000)
 # Physical civics and their portals. Test actual bank interior and its counter.
 report['shells']=page.evaluate("""()=>{let ids=['bank','jobs','housing'];return ids.map(id=>{let b=LuxCityServices.buildings.find(o=>o.id===id),d=LuxSystems330.doors[id];return{id,b,d,door:!!LuxCityServices.doorMeshes[id],wall:LuxCollision500.blockedStatic(b.x,b.z,.35),approach:!LuxWorld.hit(d.x,d.z+1.6),infillClear:!LuxDistrict11539.lots.some(q=>Math.abs(q.x-b.x)<(q.w+b.w)/2&&Math.abs(q.z-b.z)<(q.d+b.l)/2)}})}""")
 print(prefix,'shells',report['shells'],flush=True)
 assert all(x['door'] and x['wall'] and x['approach'] and x['infillClear'] for x in report['shells']),report['shells']
 page.evaluate("""()=>{const W=LuxWorld,d=LuxSystems330.doors.bank;LuxLife.state.hour=12;LuxLife.state.minute=0;W.player.position.set(d.x,0,d.z+1.6);W.yaw=Math.PI;W.camera.position.set(d.x,3.8,d.z+7);W.camera.lookAt(d.x,4.0,d.z-.2);W.renderer.render(W.scene,W.camera)}""")
 shot('bank-exterior')
 data=page.evaluate("""()=>{const W=LuxWorld,cam=W.camera,old=cam.fov;cam.fov=75;cam.updateProjectionMatrix();W.renderer.render(W.scene,cam);const out=W.renderer.domElement.toDataURL();cam.fov=old;cam.updateProjectionMatrix();return out}""");(OUT/f'{prefix}-bank-render.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 assert page.evaluate("LuxInteriors530.use('bank')")
 page.wait_for_function("LuxInteriors530.inside==='bank'&&!LuxInteriors530.busy",timeout=10000)
 page.evaluate("""()=>{let W=LuxWorld,p=LuxInteriorActions490.points.bank;W.player.position.set(p.x,0,p.z+2.2);W.camera.position.set(p.x,3.8,p.z+8);W.camera.lookAt(p.x,1.3,p.z-3);W.renderer.render(W.scene,W.camera);LuxInteriorActions490.render()}""")
 data=page.evaluate("""()=>{let W=LuxWorld;W.renderer.render(W.scene,W.camera);return W.renderer.domElement.toDataURL()}""");(OUT/f'{prefix}-bank-interior-render.png').write_bytes(base64.b64decode(data.split(',',1)[1]))
 page.locator('#interiorActions490 button').filter(has_text='BANK').click(timeout=10000)
 assert page.locator('#modalBody').inner_text().find('Lux City Bank')>=0
 shot('bank-service')
 page.evaluate("""()=>{let m=document.getElementById('modal');m.hidden=true;m.style.display='none';let W=LuxWorld,r=LuxInteriors530.rooms.bank;W.player.position.set(r.exit.x,0,r.exit.z);LuxInteriors530.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy",timeout=10000)
 # Select a real safe street coordinate, preserve upon explicit logout/login.
 saved=page.evaluate("""()=>{let W=LuxWorld;let x=-111,z=-12; if(W.hit(x,z)){for(let j=0;j<20;j++){if(!W.hit(x+j,z)){x+=j;break}}}W.player.position.set(x,0,z);W.yaw=1.1;LuxCivicSession74.capture(true);return LuxCivicSession74.read()}""")
 print(prefix,'saved',saved,flush=True)
 assert saved['place']=='street'
 page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
 page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
 login('new-'+prefix)
 report['resume']=page.evaluate("""()=>({pose:LuxCivicSession74.read(),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,world:[LuxWorld.player.position.x,LuxWorld.player.position.z,LuxWorld.yaw],remote:JSON.parse(localStorage.getItem('fixture:remote:'+LuxAccount.session.user.id)||'{}').game_state?.data})""")
 assert report['resume']['inside'] is None
 assert report['resume']['pose']['place']=='street'
 assert abs(report['resume']['world'][0]-saved['x'])<1 and abs(report['resume']['world'][1]-saved['z'])<1
 assert report['resume']['identity']==report['identity']['identity']
 assert 'luxcity_resume_v11574_new-'+prefix in report['resume']['remote']
 # New ring access: same account, real connected path, no hidden apartment leakage.
 page.wait_for_function("!!window.LuxRingApproach84",timeout=70000)
 ring=page.evaluate("""()=>{let W=LuxWorld,s=LuxCivicSession74,p=LuxRingApproach84.paths[0];if(!p)throw Error('Missing path');W.player.position.set(p.ax+(p.bx-p.ax)*.12,0,p.az+(p.bz-p.az)*.12);W.yaw=.73;const wrote=s.capture(true),pose=s.read();W.player.position.set(-430,0,430);const hiddenAccepted=s.capture(true);W.player.position.set(pose.x,0,pose.z);return{wrote,pose,hiddenAccepted};}""")
 assert ring['wrote'] and not ring['hiddenAccepted'] and ring['pose']['place']=='street' and max(abs(ring['pose']['x']),abs(ring['pose']['z']))>350,ring
 page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
 page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
 login('new-'+prefix)
 ringResume=page.evaluate("""()=>({pose:LuxCivicSession74.read(),inside:LuxInteriors530.inside,world:[LuxWorld.player.position.x,LuxWorld.player.position.z,LuxWorld.yaw],blocked:LuxCollision500.blockedStatic(LuxWorld.player.position.x,LuxWorld.player.position.z,.45)})""")
 assert ringResume['inside'] is None and not ringResume['blocked'] and all(abs(a-b)<.05 for a,b in zip(ringResume['world'],[ring['pose'][k] for k in ['x','z','yaw']])),ringResume
 report['ringSave']={'captured':ring,'resumed':ringResume}
 print(prefix,'ring resumed',ringResume,flush=True)
 # An old .84 street pose may now lie where a real .85 bench stands.
 page.wait_for_function("!!window.LuxRingCourts85",timeout=70000)
 legacyBench=page.evaluate("""()=>{const W=LuxWorld,s=LuxCivicSession74,bench=LuxRingCourts85.plan.solids.find(p=>p.kind==='bench');if(!bench)throw Error('Missing bench');W.player.position.set(bench.x,0,bench.z);W.yaw=.49;const wrote=s.capture(true),pose=s.read();return{wrote,pose,solid:LuxCollision500.blockedStatic(bench.x,bench.z,.45)};}""")
 assert legacyBench['wrote'] and legacyBench['solid'] and legacyBench['pose']['place']=='street',legacyBench
 page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
 page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
 login('new-'+prefix)
 page.wait_for_function("!!window.LuxRingCourts85",timeout=70000)
 legacyResume=page.evaluate("""()=>({world:[LuxWorld.player.position.x,LuxWorld.player.position.z,LuxWorld.yaw],blocked:LuxCollision500.blockedStatic(LuxWorld.player.position.x,LuxWorld.player.position.z,.45),relocated:LuxRingCourts85.recovered,inside:LuxInteriors530.inside})""")
 dist=((legacyResume['world'][0]-legacyBench['pose']['x'])**2+(legacyResume['world'][1]-legacyBench['pose']['z'])**2)**.5
 assert not legacyResume['blocked'] and legacyResume['inside'] is None and .15<dist<=6.1 and abs(legacyResume['world'][2]-.49)<.05,(legacyBench,legacyResume,dist)
 report['legacyBench']={'old':legacyBench,'resume':legacyResume,'distance':dist}
 print(prefix,'old bench position relocated safely',legacyResume,flush=True)
 shot('resumed-street')
 if os.environ.get('LUX_PREMIUM_CORNERS')=='1':
  oldPremium=page.evaluate("""()=>{
   const W=LuxWorld,C=LuxCollision500;
   let selected=null;
   for(const b of W.premiumHouseFootprints||[]){
    const c=Math.cos(b.rot),s=Math.sin(b.rot),circle=LuxGraphics930.newObstacles.find(o=>o.x===b.x&&o.z===b.z);
    for(const su of[-1,1])for(const sv of[-1,1]){
     const u=su*(b.hx+.15),v=sv*(b.hz+.15),x=b.x+u*c+v*s,z=b.z-u*s+v*c;
     if(Math.hypot(u,v)<=circle.r+.65||!C.blockedPremium(x,z,.65))continue;
     if(W.obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.65))continue;
     const other=C.boxes().some(q=>{if(q===b)return false;const a=Math.cos(q.rot||0),t=Math.sin(q.rot||0),dx=x-q.x,dz=z-q.z;return Math.hypot(Math.max(0,Math.abs(dx*a-dz*t)-q.hx),Math.max(0,Math.abs(dx*t+dz*a)-q.hz))<.65});
     if(!other){selected={x,z,b,circle};break}
    }
    if(selected)break
   }
   if(!selected)throw Error('Missing compatible old-radius street corner');
   W.player.position.set(selected.x,0,selected.z);W.yaw=.61;LuxCivicSession74.capture(true);
   return{...selected,pose:LuxCivicSession74.read(),newBlocked:W.hit(selected.x,selected.z)}
  }""")
  assert oldPremium['newBlocked'] and oldPremium['pose']['place']=='street',oldPremium
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  premiumResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedPremium(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read()}}""")
  dist=((premiumResume['world'][0]-oldPremium['pose']['x'])**2+(premiumResume['world'][1]-oldPremium['pose']['z'])**2)**.5
  assert not premiumResume['blocked'] and premiumResume['inside'] is None and .15<dist<=6.1 and abs(premiumResume['world'][2]-.61)<.05 and premiumResume['identity']==report['identity']['identity'],(oldPremium,premiumResume,dist)
  report['legacyPremiumCorner']={'old':oldPremium,'resume':premiumResume,'distance':dist}
  print(prefix,'old premium corner resumed safely',premiumResume,dist,flush=True)
 if os.environ.get('LUX_LOCAL_DETAIL_SAVES')=='1':
  page.wait_for_function("!!window.LuxNeighborhoodDetail95?.plan?.lamps?.length",timeout=65000)
  oldDetail=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,D=LuxNeighborhoodDetail95,p=D.plan.lamps[0];W.player.position.set(p.x,0,p.z);W.yaw=.47;const written=LuxCivicSession74.capture(true);return{p,pose:LuxCivicSession74.read(),written,blocked:C.blockedLocalStreet(p.x,p.z,.43)}}""")
  assert oldDetail['written'] and oldDetail['blocked'],oldDetail
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  detailResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedLocalStreet(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read()}}""")
  dist=((detailResume['world'][0]-oldDetail['pose']['x'])**2+(detailResume['world'][1]-oldDetail['pose']['z'])**2)**.5
  assert not detailResume['blocked'] and detailResume['inside'] is None and .15<dist<=6.1 and abs(detailResume['world'][2]-.47)<.05 and detailResume['identity']==report['identity']['identity'],(oldDetail,detailResume,dist)
  report['legacyLocalDetail']={'old':oldDetail,'resume':detailResume,'distance':dist}
  print(prefix,'old local lamp position resumed safely',detailResume,dist,flush=True)
 if os.environ.get('LUX_INFILL_SAVES')=='1':
  page.wait_for_function("!!window.LuxNeighborhoodInfill96?.homes?.length",timeout=65000)
  oldInfill=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,h=LuxNeighborhoodInfill96.homes[0];W.player.position.set(h.x,0,h.z);W.yaw=.74;const written=LuxCivicSession74.capture(true);return{h:h.id,pose:LuxCivicSession74.read(),written,blocked:C.blockedHouse(h.x,h.z,.43)}}""")
  assert oldInfill['written'] and oldInfill['blocked'],oldInfill
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  infillResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedLocalStreet(p.x,p.z,.43)||C.blockedHouse(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read()}}""")
  dist=((infillResume['world'][0]-oldInfill['pose']['x'])**2+(infillResume['world'][1]-oldInfill['pose']['z'])**2)**.5
  assert not infillResume['blocked'] and infillResume['inside'] is None and .15<dist<=6.1 and abs(infillResume['world'][2]-.74)<.05 and infillResume['identity']==report['identity']['identity'],(oldInfill,infillResume,dist)
  report['legacyInfill']={'old':oldInfill,'resume':infillResume,'distance':dist}
  print(prefix,'old open-lawn pose under new infill house resumed safely',infillResume,dist,flush=True)
 if os.environ.get('LUX_MIXED_SAVES')=='1':
  page.wait_for_function("!!window.LuxMixedUse97?.homes?.length",timeout=65000)
  oldMixed=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,h=LuxMixedUse97.homes[0];W.player.position.set(h.x,0,h.z);W.yaw=.74;const written=LuxCivicSession74.capture(true);return{h:h.id,pose:LuxCivicSession74.read(),written,blocked:C.blockedHouse(h.x,h.z,.43)}}""")
  assert oldMixed['written'] and oldMixed['blocked'],oldMixed
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  mixedResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedLocalStreet(p.x,p.z,.43)||C.blockedHouse(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read()}}""")
  dist=((mixedResume['world'][0]-oldMixed['pose']['x'])**2+(mixedResume['world'][1]-oldMixed['pose']['z'])**2)**.5
  assert not mixedResume['blocked'] and mixedResume['inside'] is None and .15<dist<=6.1 and abs(mixedResume['world'][2]-.74)<.05 and mixedResume['identity']==report['identity']['identity'],(oldMixed,mixedResume,dist)
  report['legacyMixed']={'old':oldMixed,'resume':mixedResume,'distance':dist}
  print(prefix,'old open-lawn pose under mixed-use building resumed safely',mixedResume,dist,flush=True)
 if os.environ.get('LUX_SHOP_COURT_SAVES')=='1':
  page.wait_for_function("!!window.LuxShopCourts105?.boxes?.length",timeout=65000)
  oldBench=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,b=LuxShopCourts105.boxes.find(q=>q.kind==='bench');W.player.position.set(b.x,0,b.z);W.yaw=.71;const wrote=LuxCivicSession74.capture(true);return{b,pose:LuxCivicSession74.read(),wrote,blocked:C.blockedLocalStreet(b.x,b.z,.43)}}""")
  assert oldBench['wrote'] and oldBench['blocked'],oldBench
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  benchResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedLocalStreet(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read(),courtReady:LuxShopCourts105?.ready,boxes:LuxShopCourts105?.boxes?.length}}""")
  dist=((benchResume['world'][0]-oldBench['pose']['x'])**2+(benchResume['world'][1]-oldBench['pose']['z'])**2)**.5
  assert benchResume['courtReady'] and benchResume['boxes']==16 and not benchResume['blocked'] and benchResume['inside'] is None and .15<dist<=6.1 and abs(benchResume['world'][2]-.71)<.05 and benchResume['identity']==report['identity']['identity'],(oldBench,benchResume,dist)
  report['legacyShopBench']={'old':oldBench,'resume':benchResume,'distance':dist}
  print(prefix,'old shop court bench position resumed safely',benchResume,dist,flush=True)
 if os.environ.get('LUX_ROAD_SURFACE_SAVES')=='1':
  page.wait_for_function("!!window.LuxRoadWear870?.features?.length",timeout=65000)
  coverPose=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,f=LuxRoadWear870.features.find(q=>q.local&&q.kind==='cover');W.player.position.set(f.x,0,f.z);W.yaw=.59;const written=LuxCivicSession74.capture(true);return{f:f.id,pose:LuxCivicSession74.read(),written,blocked:C.blockedStatic(f.x,f.z,.43)}}""")
  assert coverPose['written'] and not coverPose['blocked'],coverPose
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  coverResume=page.evaluate("""()=>{const W=LuxWorld,C=LuxCollision500,p=W.player.position;return{world:[p.x,p.z,W.yaw],blocked:W.hit(p.x,p.z)||C.blockedStatic(p.x,p.z,.43),inside:LuxInteriors530.inside,identity:LuxOnboarding788.state.identity,pose:LuxCivicSession74.read()}}""")
  dist=((coverResume['world'][0]-coverPose['pose']['x'])**2+(coverResume['world'][1]-coverPose['pose']['z'])**2)**.5
  assert not coverResume['blocked'] and coverResume['inside'] is None and dist<.015 and abs(coverResume['world'][2]-.59)<.05 and coverResume['identity']==report['identity']['identity'],(coverPose,coverResume,dist)
  report['legacyRoadCover']={'old':coverPose,'resume':coverResume,'distance':dist}
  print(prefix,'old road position with new flush cover resumed exactly',coverResume,dist,flush=True)
 if os.environ.get('LUX_CIVIC_COMBINED')=='1':
  page.wait_for_function("!!window.LuxHomeInterior800&&!!window.LuxHomeMaster900&&!!window.LuxHomeAccess840",timeout=30000)
  homeDoor=page.evaluate("""()=>{let p=LuxHomeAccess840.resolve(),W=LuxWorld;if(!p)throw Error('Missing starter home portal');W.player.position.set(p.x,0,p.z);LuxHomeAccess840.enter();return p}""")
  page.wait_for_function("LuxHomes520.inside&&LuxHomeInterior800.activeId==='flat'&&LuxHomeMaster900.active",timeout=15000)
  homeSaved=page.evaluate("""()=>{let W=LuxWorld,M=LuxHomeMaster900,v=LuxHomeInterior800,found=null;for(let x=-428.4;x<-425;x+=.3)for(let z=427.8;z<431.2;z+=.3)if(!M.bodyBlocked(x,z)&&!found)found={x,z};if(!found)throw Error('No safe non-spawn room point');W.player.position.set(found.x,0,found.z);W.yaw=.88;LuxCivicSession74.capture(true);return{pose:LuxCivicSession74.read(),active:v.activeId,root:v.root.visible}}""")
  assert homeSaved['pose']['place']=='home' and homeSaved['active']=='flat' and homeSaved['root'],homeSaved
  print(prefix,'apartment saved',homeSaved,flush=True)
  page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
  page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
  login('new-'+prefix)
  rh=page.evaluate("""()=>{let W=LuxWorld,v=LuxHomeInterior800;return{pose:LuxCivicSession74.read(),home:LuxHomes520.currentHomeId,inside:LuxHomes520.inside,active:v.activeId,root:v.root.visible,bodyFree:!LuxHomeMaster900.bodyBlocked(W.player.position.x,W.player.position.z),world:[W.player.position.x,W.player.position.z,W.yaw],identity:LuxOnboarding788.state.identity,camLayer:W.camera.layers.mask}}""")
  assert rh['inside'] and rh['root'] and rh['active']=='flat' and rh['bodyFree'] and rh['pose']['place']=='home',rh
  assert abs(rh['world'][0]-homeSaved['pose']['x'])<.05 and abs(rh['world'][1]-homeSaved['pose']['z'])<.05 and abs(rh['world'][2]-homeSaved['pose']['yaw'])<.05,rh
  assert rh['identity']==report['identity']['identity']
  late=page.evaluate("""()=>{let W=LuxWorld,M=LuxHomeMaster900,before=[W.player.position.x,W.player.position.z,W.yaw];M.forceInside('flat');return{before,after:[W.player.position.x,W.player.position.z,W.yaw]}}""")
  assert late['before']==late['after'],late
  report['lateHomeVisualSync']=late
  page.evaluate("""()=>{let W=LuxWorld;W.camera.position.set(W.player.position.x,1.67,W.player.position.z+.2);W.camera.lookAt(W.player.position.x+1,1.25,W.player.position.z+1);W.renderer.render(W.scene,W.camera)}""")
  shot('resumed-home')
  page.evaluate('LuxHomes520.leave()')
  page.wait_for_function("!LuxHomes520.inside&&!LuxHomeInterior800.root.visible",timeout=15000)
  leave=page.evaluate("({x:LuxWorld.player.position.x,z:LuxWorld.player.position.z,camLayer:LuxWorld.camera.layers.mask})")
  assert ((leave['x']-homeDoor['x'])**2+(leave['z']-homeDoor['z'])**2)**.5<3,leave
  report['apartment']={'door':homeDoor,'saved':homeSaved,'resume':rh,'exit':leave}
  print(prefix,'apartment resume passed',rh,leave,flush=True)
  if not mobile:
   page.evaluate("""()=>{let d=LuxSystems330.doors.bank;LuxLife.state.hour=12;LuxLife.state.minute=0;LuxWorld.player.position.set(d.x,0,d.z+1.6);LuxInteriors530.use('bank')}""")
   page.wait_for_function("LuxInteriors530.inside==='bank'&&!LuxInteriors530.busy",timeout=12000)
   savedPublic=page.evaluate("""()=>{let r=LuxInteriors530.rooms.bank,W=LuxWorld;W.player.position.set(r.x+1.4,0,r.z+3.1);W.yaw=1.6;LuxCivicSession74.capture(true);return LuxCivicSession74.read()}""")
   assert savedPublic['room']=='bank' and savedPublic['place']=='interior'
   page.locator('#luxMenuToggle').click(timeout=10000);page.locator('#logout').click(no_wait_after=True,timeout=30000)
   page.wait_for_function("!document.body.classList.contains('game-ready') && !!window.LuxAccounts794",timeout=60000)
   login('new-'+prefix)
   resumedPublic=page.evaluate("""()=>{let W=LuxWorld,I=LuxInteriors530,r=I.rooms.bank,c=W.camera.position;return{inside:I.inside,world:[W.player.position.x,W.player.position.z,W.yaw],pose:LuxCivicSession74.read(),cameraInside:Math.abs(c.x-r.x)<r.w/2&&Math.abs(c.z-r.z)<r.d/2,returnPose:I.returnPose}}""")
   assert resumedPublic['inside']=='bank' and resumedPublic['cameraInside'] and resumedPublic['pose']['place']=='interior',resumedPublic
   assert abs(resumedPublic['world'][0]-savedPublic['x'])<.05 and abs(resumedPublic['world'][1]-savedPublic['z'])<.05 and abs(resumedPublic['world'][2]-savedPublic['yaw'])<.05,resumedPublic
   assert abs(resumedPublic['returnPose']['x']-savedPublic['outside']['x'])<.05 and abs(resumedPublic['returnPose']['z']-savedPublic['outside']['z'])<.05
   report['publicInterior']={'saved':savedPublic,'resume':resumedPublic}
   print(prefix,'bank interior resume passed',resumedPublic,flush=True)
 report['errors']=problems
 ctx.close()
 print(prefix,'passed',flush=True)
 return report
with sync_playwright() as pw:
 print('launching chromium',flush=True)
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 print('chromium ready',flush=True)
 report={}
 for m in [False,True]:report['touch' if m else 'desktop']=run(b,m)
 b.close()
(OUT/'report.json').write_text(json.dumps(report,indent=2));server.shutdown()
