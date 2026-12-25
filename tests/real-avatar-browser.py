"""Actual index, local isolated account & test obstacle, production driving tick.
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
OUT=Path(os.environ['LUX_DAMAGE_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE='da461a33ddea520d882f80d447db3a56d89263b3'
old={name:subprocess.check_output(['git','show',BASE+':'+name],cwd=ROOT) for name in ['avatar-realism-v720.js','player-detail-v1000.js']}
sdk=(ROOT/'tests/fixtures/multiplayer-sdk.mjs').read_bytes().replace(b"select(){return this},eq()",b"select(){return this},update(){return this},or(){return this},is(){return this},eq()")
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
 page.add_init_script("""(() => {localStorage.setItem('luxcity_avatar_current',JSON.stringify({gender:'Männlich',hair:'Kurz',skin:'#bd8969',shirt:'#365f86',pants:'#263746',hairColor:'#3a2418',shoes:'Sneaker Weiß'}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')?0:raf(fn);})()""")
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
 print('Entered',mobile,previous,flush=True)
 if not previous:
  page.wait_for_function("!!window.LuxRealAvatar11575 && ['ready','fallback'].includes(LuxRealAvatar11575.state)", timeout=70000)
 result=page.evaluate("""()=>{
 const W=LuxWorld,T=W.THREE,PC=LuxPlayerCar840,p=W.player,A=window.LuxRealAvatar11575;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.camera.aspect=innerWidth/innerHeight;W.camera.updateProjectionMatrix();W.renderer.shadowMap.enabled=false;
 W.sun.position.set(6,24,16);W.sun.intensity=1.3;W.sun.color.setHex(0xffefd2);const hemi=W.scene.children.find(n=>n.isHemisphereLight);if(hemi){hemi.intensity=.85;hemi.color.setHex(0xffffff)}W.renderer.toneMappingExposure=.98;
 p.position.set(12,0,44);p.rotation.y=0;p.visible=true;W.yaw=0;PC.car.position.set(-5,0,60);A?.pose?.();
 W.camera.position.set(12.32,1.66,44.82);W.camera.lookAt(12,1.65,44);W.renderer.render(W.scene,W.camera);const close=W.renderer.domElement.toDataURL();
 W.camera.position.set(13.45,1.35,47.0);W.camera.lookAt(12,.94,44);W.renderer.render(W.scene,W.camera);const full=W.renderer.domElement.toDataURL();
 const active=A?.state==='ready'?A.model:p;const box=new T.Box3().setFromObject(active,true);
 const hidden=W.scene.children.filter(n=>n!==p&&!n.isLight&&n.visible);hidden.forEach(n=>n.visible=false);W.renderer.render(W.scene,W.camera);const calls=W.renderer.info.render.calls,tris=W.renderer.info.render.triangles;hidden.forEach(n=>n.visible=true);
 const bone=active.getObjectByName('upperarm_l'),leg=active.getObjectByName('thigh_l'),before=bone?.quaternion.toArray(),beforeLeg=leg?.quaternion.toArray();const orig=p.position.clone();W.keys.w=true;let now=performance.now();for(let i=0;i<8;i++){now+=1000/30;window.__testStep71(1/30,now,false)}W.keys.w=false;const walk={distance:p.position.distanceTo(orig),arm:bone?.quaternion.toArray(),leg:leg?.quaternion.toArray(),before,beforeLeg};
 W.camera.position.set(p.position.x+1.45,1.35,p.position.z+3);W.camera.lookAt(p.position.x,.94,p.position.z);W.renderer.render(W.scene,W.camera);const walking=W.renderer.domElement.toDataURL();
 p.position.copy(orig);const V=LuxVehicles;const v={id:'local-avatar-fixture',catalogKey:'diesel_compact',name:V.cars.diesel_compact.name,type:'compact',bodyStyle:'sedan',fuelType:'diesel',colorHex:0x235b90,condition:100,energy:100,mileageKm:1000,purchasePrice:52900};V.state.owned.push(v);V.state.active=v.id;V.save();PC.applyVehicle(v.type);PC.car.visible=true;PC.setPose(0,40,0);p.position.set(1.7,0,40);PC.enter();const entered=PC.driving&&!p.visible;PC.enter();const exited=!PC.driving&&p.visible;const hiddenState=entered&&exited;
 return {close,full,walking,state:A?.state||'old',reason:A?.reason||'',calls,tris,bones:A?.bones,modelTriangles:A?.triangles,height:box.max.y-box.min.y,ground:box.min.y,colors:A?.materials?.map(m=>[m.name,m.color?.getHexString()]),walk,hiddenState};
 }""")
 suffix=('touch' if mobile else 'desktop')+('-before' if previous else '-failed' if fail else '-after')
 for k in ['close','full','walking']:(OUT/f'{suffix}-{k}.png').write_bytes(base64.b64decode(result.pop(k).split(',',1)[1]))
 result['problems']=problems;print(suffix,result,flush=True);ctx.close();return result
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 report={}
 for mobile,previous,fail in [(False,False,False),(True,False,False),(False,True,False),(False,False,True)]:
  name=('touch' if mobile else 'desktop')+('-before' if previous else '-failed' if fail else '-after');report[name]=run(browser,mobile,previous,fail);assert not report[name]['problems'];assert report[name]['hiddenState'];assert report[name]['walk']['distance']>1
  if not previous and not fail:assert report[name]['state']=='ready' and report[name]['bones']==53 and report[name]['calls']<=12 and 1.7<report[name]['height']<1.95 and abs(report[name]['ground'])<.08 and report[name]['walk']['before']!=report[name]['walk']['arm'] and report[name]['walk']['beforeLeg']!=report[name]['walk']['leg']
  if fail:assert report[name]['state']=='fallback' and report[name]['tris']>10000
 browser.close();(OUT/'qa.json').write_text(json.dumps(report,indent=2));server.shutdown()
