"""Actual index, local isolated account, production driving tick and real maintenance UI.
No real account, no published gameplay and no synthetic impact event.
"""
import base64,json,os,subprocess,threading,hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_MAINT_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE='e30edeaa7bd0f342104e5432a471fc89adde8dce'
old={}
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile):
 previous=False;fail=False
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
 page.wait_for_function("!!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'&&!!window.LuxVehicleMaintenance78&&!!window.LuxVehicleLife750",timeout=65000)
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
 page.on('dialog',lambda d:d.accept())
 result=page.evaluate("""()=>{
  const W=LuxWorld,V=LuxVehicles,PC=LuxPlayerCar840,M=LuxVehicleMaintenance78,C=LuxCollision500;
  const v={id:'local-maint78-fixture',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};
  const old={id:'local-old-fixture',catalogKey:'starter_old',name:V.cars.starter_old.name,type:'compact',bodyStyle:'sedan',fuelType:'petrol',condition:58,energy:60,mileageKm:250000,purchasePrice:2200};
  V.state.owned.push(v,old);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;
  const oldBefore={condition:old.condition,price:old.purchasePrice,maintenance:M.read(old)};
  let pose=null;
  for(let z=-80;z<80&&!pose;z+=3)for(let x of [3,4,5,2,1,0,-1])if([...Array(19)].every((_,i)=>W.onRoad(x,z+i,-1.7)&&!C.blockedStatic(x,z+i,.99))){pose={x,z};break}
  if(!pose)throw Error('Missing fixture road');
  for(const o of [...W.cars,...W.npcs])o.visible=false;
  PC.setPose(pose.x,pose.z,0);W.player.position.set(pose.x+1.6,0,pose.z);
  W.camera.position.set(pose.x+4.5,2.4,pose.z+5.7);W.camera.lookAt(pose.x,1,pose.z);
  const baseKm=v.mileageKm,baseTire=M.read(v).tirePct;PC.enter();if(!PC.driving)throw Error('Cannot enter actual car');
  let now=performance.now();W.keys.w=true;for(let i=0;i<36;i++){now+=1000/30;window.__testStep71(1/30,now,false)}W.keys.w=false;
  const driven=v.mileageKm-baseKm,tireLoss=baseTire-M.read(v).tirePct;
  LuxDriverView1230.set(true);for(let i=0;i<5;i++){now+=1000/30;window.__testStep71(1/30,now,false)}
  W.renderer.render(W.scene,W.camera);
  return {driven,tireLoss,emptyFactor:M.tireFactor(null),condition:v.condition,oldBefore,oldAfter:{condition:old.condition,price:old.purchasePrice,maintenance:M.read(old)},driverVisible:LuxDriverView1230.active,maintenanceShown:document.getElementById('luxTires78').textContent};
 }""")
 assert .001<result['driven']<.1 and result['tireLoss']>0 and result['condition']==100 and result['emptyFactor']==1,result
 assert result['oldBefore']==result['oldAfter'] and result['driverVisible'],result
 suffix='touch' if mobile else 'desktop'
 page.screenshot(path=str(OUT/f'{suffix}-dashboard.png'))
 result['workshopBefore']=page.evaluate("""()=>{
  const W=LuxWorld,V=LuxVehicles,PC=LuxPlayerCar840,B=LuxVehicleBusiness750,M=LuxVehicleMaintenance78,v=V.activeVehicle;
  PC.enter();if(PC.driving)throw Error('Exit failed');PC.setPose(B.workshop.bay.x,B.workshop.bay.z,B.workshop.bay.rot||0);W.player.position.set(B.workshop.door.x,0,B.workshop.door.z);
  // Controlled long-drive simulation invokes the same model with aggregated
  // kilometres; not an assertion that the headless player drove 37,000 km.
  M.advance(v,{km:37000,speed:25,acceleration:7,turnRate:.3},()=>.999999);
  LuxLife.state.hour=12;LuxLife.state.cash=20000;V.save();B.openWorkshop();
  return {cash:LuxLife.state.cash,condition:v.condition,tire:M.read(v).tirePct,service:M.read(v).serviceKm,profile:M.profile(v),tireQuote:M.quote(v,'tires'),serviceQuote:M.quote(v,'routine'),status:document.getElementById('serviceStatus78').textContent};
 }""")
 assert result['workshopBefore']['tire']<25 and result['workshopBefore']['service']>20000 and 'überfällig' in result['workshopBefore']['status'],result
 result['modalStack']=page.evaluate("""()=>({z:getComputedStyle(document.getElementById('modal')).zIndex,first:document.elementFromPoint(document.getElementById('routineService78').getBoundingClientRect().x+20,Math.min(innerHeight-4,document.getElementById('routineService78').getBoundingClientRect().y+10))?.id})""")
 assert int(result['modalStack']['z'])>=200,result['modalStack']
 page.screenshot(path=str(OUT/f'{suffix}-workshop-before.png'))
 page.locator('#routineService78').click(timeout=30000)
 page.wait_for_function("LuxVehicles.activeVehicle.maintenance78.serviceKm===0 && document.getElementById('serviceStatus78')?.textContent.includes('Service in')",timeout=30000)
 result['afterInspection']=page.evaluate("""()=>({cash:LuxLife.state.cash,tire:LuxVehicles.activeVehicle.maintenance78.tirePct,condition:LuxVehicles.activeVehicle.condition,service:LuxVehicles.activeVehicle.maintenance78.serviceKm})""")
 page.locator('#newTires78').click(timeout=30000)
 page.wait_for_function("LuxVehicles.activeVehicle.maintenance78.tirePct===100 && document.getElementById('tirePercent78')?.textContent==='100%'",timeout=30000)
 result['afterTires']=page.evaluate("""()=>({cash:LuxLife.state.cash,tire:LuxVehicles.activeVehicle.maintenance78.tirePct,condition:LuxVehicles.activeVehicle.condition,service:LuxVehicles.activeVehicle.maintenance78.serviceKm})""")
 assert result['workshopBefore']['cash']-result['afterInspection']['cash']==result['workshopBefore']['serviceQuote']['cost']
 assert result['afterInspection']['cash']-result['afterTires']['cash']==result['workshopBefore']['tireQuote']['cost']
 assert result['afterInspection']['tire']==result['workshopBefore']['tire'] and result['afterTires']['service']==0 and result['afterTires']['condition']==result['workshopBefore']['condition']
 page.screenshot(path=str(OUT/f'{suffix}-workshop-after.png'))
 # Dealer shows distinct maintenance information without changing prices.
 result['dealer']=page.evaluate("""()=>{
  document.getElementById('modal').hidden=true;const B=LuxVehicleBusiness750,W=LuxWorld,V=LuxVehicles;
  W.player.position.set(B.dealer.door.x,0,B.dealer.door.z);B.openDealer();let text=document.getElementById('modalBody').innerText;
  return {newEV:text.includes('Weniger Antriebswartung'),diesel:text.includes('Dieselwartung'),risk:text.includes('Pannenrisiko'),price:V.cars.diesel_compact.price,usedStarter:V.ensureUsedStock().find(x=>x.catalogKey==='starter_old').price};}""")
 assert result['dealer']=={'newEV':True,'diesel':True,'risk':True,'price':52900,'usedStarter':2200},result['dealer']
 page.screenshot(path=str(OUT/f'{suffix}-dealer.png'))
 result['persist']=page.evaluate("""async()=>{
  const V=LuxVehicles,M=LuxVehicleMaintenance78,v=V.activeVehicle;V.save();
  await LuxCloud646.flush();
  const local=JSON.parse(localStorage.getItem('luxcity_vehicles_v160')).owned.find(x=>x.id===v.id);
  const pack=LuxCloud646.pack(),cloud=JSON.parse(pack.data.luxcity_vehicles_v160).owned.find(x=>x.id===v.id);
  return {local:local.maintenance78,cloud:cloud.maintenance78,originalPrice:local.purchasePrice,owner:window.LuxAccount.session.user.id};
 }""")
 assert result['persist']['local']==result['persist']['cloud'] and result['persist']['originalPrice']==52900 and result['persist']['local']['tirePct']==100
 # Force a rare event with the actual simulation's explicit RNG test seam,
 # then send the normal event to its production handler and repair at the
 # actual workshop. This is not a real-world frequency measurement.
 result['naturalFault']=page.evaluate("""async()=>{
  const W=LuxWorld,V=LuxVehicles,M=LuxVehicleMaintenance78,B=LuxVehicleBusiness750,PC=LuxPlayerCar840,v=V.activeVehicle;
  document.getElementById('modal').hidden=true;PC.setPose(B.workshop.bay.x,B.workshop.bay.z,B.workshop.bay.rot||0);W.player.position.set(B.workshop.door.x,0,B.workshop.door.z);
  let count=0;const r=M.advance(v,{km:1,speed:13},()=>count++===0?0:.70);
  if(!r.failure)throw Error('Controlled natural failure not emitted');
  window.dispatchEvent(new CustomEvent('luxcity:vehicle-wear-check',{detail:{vehicle:v,failure:r.failure,distanceKm:r.checkKm}}));
  const breakdown=v.breakdown?JSON.parse(JSON.stringify(v.breakdown)):null,tow=LuxVehicleBreakdown780.towCost(),cash=LuxLife.state.cash,tire=M.read(v).tirePct;
  B.openWorkshop();const repaired=await B.repair(true);
  return {breakdown,tow,repaired,condition:v.condition,tireBefore:tire,tireAfter:M.read(v).tirePct,cleared:!v.breakdown,serviceKm:M.read(v).serviceKm,debit:cash-LuxLife.state.cash};
 }""")
 assert result['naturalFault']['breakdown']['source']=='wear78' and result['naturalFault']['breakdown']['component']=='engine',result['naturalFault']
 assert result['naturalFault']['tow']==0 and result['naturalFault']['repaired'] and result['naturalFault']['cleared'] and result['naturalFault']['condition']==100 and result['naturalFault']['serviceKm']==0
 assert result['naturalFault']['tireBefore']==result['naturalFault']['tireAfter'] and result['naturalFault']['debit']>0

 assert not [p for p in problems if 'Shader Error' in p or 'VALIDATE_STATUS' in p],problems
 ctx.close();print(suffix,json.dumps(result),flush=True);return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile in [False,True]:report['touch' if mobile else 'desktop']=run(browser,mobile)
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
