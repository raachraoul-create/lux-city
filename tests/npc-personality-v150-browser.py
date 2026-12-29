"""Normal game civilian mission end-to-end from actual verified house approaches, desktop and touch."""
import base64,json,os,threading,hashlib,datetime
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from functools import partial
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
from PIL import Image,ImageChops
print('START TEST',flush=True)
ROOT=Path(os.environ["LUX_ROOT"])
DRAFT=Path(os.environ.get('LUX_DRAFT_DIR',ROOT))
THREE=Path(os.environ['THREE_BUILD'])
OUT=Path(os.environ['LUX_STREET_OUTPUT']);OUT.mkdir(parents=True,exist_ok=True)
BASE=Path(os.environ.get('LUX_ARCH_BASE',ROOT))
sdk=(ROOT/'tests/civic-fixture-v74.mjs').read_bytes()
class Handler(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=ROOT));threading.Thread(target=server.serve_forever,daemon=True).start()
def run(browser,mobile,previous,poses=None):
 print("BROWSER MODE",mobile,previous,flush=True)
 timestamp=(datetime.datetime.now(datetime.timezone.utc)-datetime.timedelta(minutes=5)).strftime('%d%H%MZ')
 reports={k:f'METAR ELLX {timestamp} {body}=' for k,body in {'rain':'23010KT 9999 -RA SCT006 BKN009 06/05 Q1020 TEMPO 4500 BKN007','snow':'18007KT 0600 +SN OVC003 M02/M03 Q1012','clear':'00000KT CAVOK 06/05 Q1020 TEMPO 1000 SN','fog':'VRB02KT 0300 FZFG VV002 M01/M01 Q1020'}.items()}
 source={'mode':'clear','calls':0}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://metapi.ana.lu/api/v1/metweb/metar/ELLX':
   source['calls']+=1
   if source['mode']=='error':return route.fulfill(status=503,json={'error':'fixture offline'},headers={'Access-Control-Allow-Origin':'*'})
   return route.fulfill(json={'result':[reports[source['mode']]]},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   if name=='_qa141_skyline.js':return route.fulfill(content_type='text/javascript',body=(BASE/'district-skyline-v11564.js').read_bytes())
   names={'index.html','road-network-v1090.js'}
   if name in names and os.environ.get('LUX136_BASELINE')=='1':body=(BASE/name).read_text()
   elif not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','render-budget-v1232.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace("if(typeof fn==='function')luxTicks.push(fn)", """if(typeof fn==='function'){const k=new Error().stack.split(String.fromCharCode(10))[2]||fn.toString().slice(0,160);luxTicks.push(function(...args){const st=performance.now();try{return fn(...args)}finally{const v=window.__profile[k]||[0,0,0],d=performance.now()-st;v[0]+=d;v[1]++;v[2]=Math.max(v[2],d);window.__profile[k]=v}})}""").replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
   elif name=='render-budget-v1232.js':body=body.replace('const local=[],candidates=[],eye=camera.position;', 'const start=performance.now();const local=[],candidates=[],eye=camera.position;').replace('try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true}', 'const pre=performance.now();try{return original.call(this,scene,camera)}finally{for(const light of local)light.visible=true;window.__renderTimes.push([pre-start,performance.now()-pre,candidates.length,local.length]);}')
   elif name=='performance-v740.js':body=body.replace('function lod(now){','window.__testLod74087=lod;function lod(now){',1)
   elif name=='performance-governor-v1080.js':body=body.replace('function lod(now){','window.__testLod108087=lod;function lod(now){',1)
   elif name=='emergency-v501.js':body=body.replace('setInterval(()=>create(),9000);','/* test fixture: no unrequested random incident */',1)
   elif name=='city-life-v860.js':body=body.replace('lights();setInterval(lights,500);','window.__testTrafficLights122=lights;lights();setInterval(lights,500);',1)
   return route.fulfill(content_type='text/html' if name=='index.html' else 'text/javascript',body=body)
   return route.continue_()
  route.abort()
 ctx.route('**/*',intercept)
 page=ctx.new_page();problems=[]
 page.on('console',lambda msg:problems.append(msg.text) if 'Shader Error' in msg.text or 'VALIDATE_STATUS' in msg.text else None)
 page.on('pageerror',lambda e:problems.append(str(e)))
 page.add_init_script("""(() => {window.__crewAudioQA={contexts:[]};const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...a){super(...a);this.qaGains=[];__crewAudioQA.contexts.push(this)}createGain(){const g=super.createGain();this.qaGains.push(g);return g}};__crewAudioQA.sample=()=>{const c=__crewAudioQA.contexts[0],g=c?.qaGains[0];if(!g)return 0;if(!g.qaAnalyser){g.qaAnalyser=c.createAnalyser();g.qaAnalyser.fftSize=2048;g.connect(g.qaAnalyser)}const b=new Float32Array(2048);g.qaAnalyser.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length)};window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
 page.wait_for_function("!!window.LuxGameplay632&&!!window.LuxLife",timeout=30000)
 lever=page.locator('#portalLever1500')
 if mobile:lever.tap(timeout=65000)
 else:lever.click(no_wait_after=True,timeout=65000)
 page.locator('#loginEmail').fill('Life@fixture.invalid');page.locator('#loginPass').fill('local-fixture-test')
 page.wait_for_function('!!window.LuxAccounts794',timeout=30000)
 button=page.locator('#loginBtn')
 if mobile:button.tap(timeout=65000)
 else:button.click(no_wait_after=True,timeout=65000)
 page.wait_for_function("document.body.classList.contains('game-ready') && !!window.LuxDistrict11539 && !!window.LuxCivicSession74?.started&&LuxInteriors530.inside==='townhall'",timeout=100000)
 print('game-ready',flush=True)
 for attempt in range(3):
  try:
   if page.locator('#civAlias74').is_visible():break
   page.locator('#saveChar660').wait_for(state='visible',timeout=20000);page.locator('#saveChar660').click(timeout=30000)
   page.locator('#civAlias74').wait_for(state='visible',timeout=65000);break
  except Exception:
   print('ui retry',attempt, 'save visible',page.locator('#saveChar660').is_visible(),'problems',problems,flush=True)
   page.screenshot(path=str(OUT/f'ui-retry-{attempt}.png'))
 page.locator('#civAlias74').wait_for(state='visible',timeout=30000);page.locator('#civAlias74').fill('Alex Linden');page.locator('#civRegion74').select_option('germany');page.locator('#civStory74').select_option('job');page.locator('#civSuggest74').click();page.locator('#civConfirm74').click();page.locator('#civDone74').click()
 assert page.evaluate("""()=>{let I=LuxInteriors530,r=I.rooms.townhall;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return I.use()}""")
 page.wait_for_function("!LuxInteriors530.inside&&!LuxInteriors530.busy&&LuxDistrict11539.finish.masonrySource==='google-flow-limestone-B'",timeout=70000)




 page.wait_for_function('!!window.LuxRingCourts85&&!!window.LuxOutdoorShadows86&&!!window.LuxPropertyRealism720&&!!window.LuxResidentialYards1040&&!!window.LuxUrban810&&!!window.__testLod74087&&!!window.__testLod108087',timeout=70000)
 page.wait_for_function("!!window.LuxPremium940&&!!window.LuxAddresses580&&!!window.LuxVisual970&&!!LuxWorld.scene.getObjectByName('LuxCityGraphics930')",timeout=45000)
 page.wait_for_function("!!window.LuxNeighborhoodDetail95&&!!window.LuxPremiumGardens93&&!!window.LuxNeighborhoodInfill96",timeout=70000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxAtmosphere780&&!!window.LuxWeather770&&!!window.LuxDayNight720",timeout=65000)
 page.wait_for_function("!!window.LuxRoadWear870?.features?.length&&!!window.LuxMixedUse97?.homes?.length&&!!window.LuxCitizenLife880&&!!window.LuxAIPeople720",timeout=65000)
 page.wait_for_function("!!window.LuxMixedUse97?.homes?.length&&!!window.LuxShopCourts105?.ready&&!!window.LuxNeighborhoodPedestrians100?.retailReady",timeout=65000)
 page.wait_for_function("!!LuxFirePremium950?.root&&!!LuxInteriors530?.rooms?.fire&&LuxFirePremium950.fireEngine===LuxEmergency501?.fleet?.Feuerwehr?.v",timeout=50000)
 page.wait_for_function("!!LuxFirePremium950.staticBatch112?.merged",timeout=30000)
 page.wait_for_function("!!window.LuxShelterAccess108?.ready",timeout=70000)

 page.wait_for_function("!!window.LuxTrafficLanes1200&&!!window.LuxAIParking760&&!!window.LuxEmergencyVehicles980",timeout=30000)
 print("all modules ready",flush=True)




 page.wait_for_function("!!window.LuxEmergencyAccess115?.ready&&!!window.LuxEmergencyBuildings880",timeout=60000)





 print('NPC PERSONALITY QA START',flush=True)
 page.wait_for_function("!!window.LuxResidentialAccess129?.ready&&!!window.LuxResidentialFoot134?.ready&&!!window.LuxLegacyDriveTrim148?.ready&&!!window.LuxUrbanPedestrians101?.ready&&!!window.LuxSocial630&&!!window.LuxAudio840",timeout=180000)
 tag='touch' if mobile else 'desktop';dialogue_reports=[];before=page.evaluate("""()=>({npc:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length,stats:localStorage.getItem('luxcity_emergency_v438'),voice:LuxAudio840.npcVoice150})""");assert not before['voice']['loaded'] and before['voice']['spoken']==0,before
 page.evaluate("""()=>{LuxLife.state.hour=12;LuxLife.state.minute=0;LuxGameplay632.rebaseClock();LuxDayNight720.calc();const W=LuxWorld;window.__npc150=LuxUrbanPedestrians101.actors.find(a=>a.person.userData.headRoot720&&!a.person.userData.serviceCrew147).person;const p=__npc150;W.player.position.copy(p.position);W.player.position.x+=1.1;W.player.position.z+=.2;W.camera.position.set(p.position.x+4,2.4,p.position.z+5);W.camera.lookAt(p.position.x,1.1,p.position.z);W.camera.updateMatrixWorld(true);W.renderer.shadowMap.enabled=false;W.sun.castShadow=false;W.renderer.setPixelRatio(1);W.renderer.setSize(innerWidth,innerHeight,false);W.renderer.render(W.scene,W.camera);W.renderer.getContext().finish();window.__before150={route:p.userData.route,index:p.userData.routeIndex,pose:p.position.toArray(),yaw:p.rotation.y,head:p.userData.headRoot720.rotation.x};}""")
 page.wait_for_function('LuxSocial630.target===window.__npc150',timeout=20000)
 sound=page.locator('#sound840');sound.tap(timeout=30000) if mobile else sound.click(timeout=30000)
 page.wait_for_function('LuxAudio840.active&&LuxAudio840.fieldState.loaded',timeout=30000)
 # No autonomous speech when a citizen is nearby; user opts in by the real button/F.
 page.wait_for_timeout(900);assert page.evaluate('LuxAudio840.npcVoice150.spoken===0&&LuxSocial630.dialogueCount150===0&&!LuxAudio840.npcVoice150.loaded')
 def interaction(more=False):
  if more:
   b=page.locator('#talkMore150');b.wait_for(state='visible',timeout=20000);page.wait_for_function('!document.getElementById("talkMore150").disabled',timeout=15000);b.tap(timeout=30000) if mobile else b.click(timeout=30000)
  elif mobile:page.locator('#talk630').tap(timeout=30000)
  else:page.keyboard.press('f')
 def beginrec():page.evaluate("""()=>{const c=__crewAudioQA.contexts[0],d=c.createMediaStreamDestination();c.qaGains[0].connect(d);const rec=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus'}),chunks=[];rec.ondataavailable=e=>chunks.push(e.data);rec.start();window.__npcRec150={c,d,rec,chunks}}""")
 def endrec(name):
  q=page.evaluate("""async()=>{const {c,d,rec,chunks}=__npcRec150;let peak=0;for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,90));peak=Math.max(peak,__crewAudioQA.sample())}const done=new Promise(r=>rec.onstop=r);rec.stop();await done;c.qaGains[0].disconnect(d);const b=new Blob(chunks,{type:'audio/webm'}),u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=65536)s+=String.fromCharCode(...u.subarray(i,i+65536));return{peak,audio:btoa(s),voice:LuxAudio840.npcVoice150,dialogue:LuxSocial630.conversation150}}""");assert q['peak']>.008,q;(OUT/(tag+'-'+name+'.webm')).write_bytes(base64.b64decode(q.pop('audio')));return q
 beginrec();interaction();page.wait_for_function('LuxAudio840.npcVoice150.spoken===1&&LuxSocial630.dialogueCount150===1',timeout=15000)
 first=page.evaluate("""()=>({line:LuxSocial630.conversation150,voice:LuxAudio840.npcVoice150,route:__npc150.userData.route===__before150.route,index:__npc150.userData.routeIndex===__before150.index,pose:JSON.stringify(__npc150.position.toArray())===JSON.stringify(__before150.pose),yaw:__npc150.rotation.y===__before150.yaw,more:document.getElementById('talkMore150').disabled})""");assert first['route'] and first['index'] and first['pose'] and first['yaw'] and first['more'],first
 assert not page.evaluate('LuxSocial630.talk()');assert page.evaluate('LuxSocial630.dialogueCount150===1&&LuxAudio840.npcVoice150.spoken===1')
 bounds=page.evaluate("""()=>{const r=document.getElementById('modal').getBoundingClientRect(),a=document.getElementById('talkMore150').getBoundingClientRect(),b=document.getElementById('talkGoodbye150').getBoundingClientRect();return{left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,moreH:a.height,byeH:b.height,visible:r.left>=0&&r.top>=0&&r.right<=innerWidth+.01&&r.bottom<=innerHeight+.01&&a.left>=r.left&&a.right<=r.right&&b.left>=r.left&&b.right<=r.right}}""");assert bounds['visible'] and bounds['moreH']>=44 and bounds['byeH']>=44,bounds
 page.screenshot(path=str(OUT/(tag+'-dialogue.png')))
 nod=page.evaluate("""()=>{let t=performance.now()+1000,peak=0;const p=__npc150,base=__before150.head;for(let i=0;i<18;i++){__testStep87(.033,t+=33,false);peak=Math.max(peak,Math.abs(p.userData.headRoot720.rotation.x-base))}for(let i=0;i<22;i++)__testStep87(.033,t+=33,false);return{peak,end:Math.abs(p.userData.headRoot720.rotation.x-base),route:p.userData.route===__before150.route,colliders:LuxCollision500.boxes().length}}""");assert nod['peak']>.02 and nod['end']<.0001 and nod['route'],nod
 # Stay close to the same actual pedestrian for the continuation, without relocating them.
 page.evaluate("""()=>{const p=__npc150;LuxWorld.player.position.copy(p.position);LuxWorld.player.position.x+=1.1;}""")
 dialogue_reports.append(endrec('first'));beginrec();interaction(True);page.wait_for_function('LuxAudio840.npcVoice150.spoken===2&&LuxSocial630.dialogueCount150===2',timeout=15000);assert page.evaluate('LuxSocial630.conversation150.turn===2')
 second=endrec('second');assert second['dialogue']['key']!=dialogue_reports[0]['dialogue']['key'],second;dialogue_reports.append(second)
 bye=page.locator('#talkGoodbye150');bye.tap(timeout=30000) if mobile else bye.click(timeout=30000)
 # Actual official-format weather fixture; second resident and topic context, no forced movement by interaction.
 source['mode']='rain';page.evaluate('LuxWeather770.refresh()');page.wait_for_function("LuxWeather770.state==='rain'",timeout=15000)
 other=page.evaluate("""()=>{let old=__npc150;const P=LuxNpcPersonality150;window.__other150=LuxUrbanPedestrians101.actors.map(a=>a.person).find(p=>p!==old&&P.personality(p.userData)!==P.personality(old.userData));const p=__other150;LuxWorld.player.position.copy(p.position);LuxWorld.player.position.x+=1.1;return{different:!!p,style:P.styles[P.personality(p.userData)]}}""");assert other['different'],other;page.wait_for_function('LuxSocial630.target===window.__other150',timeout=10000)
 interaction();page.wait_for_function('LuxAudio840.npcVoice150.spoken===3&&LuxSocial630.dialogueCount150===3',timeout=15000);third=page.evaluate('LuxSocial630.conversation150');assert third['key'] not in [r['dialogue']['key'] for r in dialogue_reports] and third['style']==other['style'] and third['key'] in ['npc150_15','npc150_16','npc150_17'],third
 priority=page.evaluate("""()=>{const p=LuxWorld.player.position;LuxAudio840.speakService('policeHelp',p.x,p.z);return true}""");page.wait_for_function('LuxAudio840.serviceVoiceState.spoken===1',timeout=10000);assert page.evaluate('!LuxAudio840.npcVoice150.playing')
 page.locator('#talkGoodbye150').click(timeout=15000) if not mobile else page.locator('#talkGoodbye150').tap(timeout=15000)
 sound.tap(timeout=30000) if mobile else sound.click(timeout=30000);page.wait_for_timeout(5000);assert not page.evaluate('LuxAudio840.active')
 # A muted user can still read a new line; no voice or bank request.
 interaction();page.wait_for_function('LuxSocial630.dialogueCount150===4',timeout=15000);assert page.evaluate('LuxAudio840.npcVoice150.spoken===3&&!LuxAudio840.npcVoice150.playing&&!LuxAudio840.npcVoice150.pending')
 after=page.evaluate("""()=>({npc:LuxWorld.npcs.length,cars:LuxWorld.cars.length,roads:JSON.stringify(LuxRoadNetwork1200.roadPaths).length,colliders:LuxCollision500.boxes().length,stats:localStorage.getItem('luxcity_emergency_v438'),voice:LuxAudio840.npcVoice150,profile:Object.entries(__profile).filter(([k])=>k.includes('social-life-v630')),recent:LuxSocial630.recent150})""");assert all(before[k]==after[k] for k in ['npc','cars','roads','colliders','stats']),(before,after);assert len(set(after['recent']))==4;assert not problems,problems
 result={'before':before,'after':after,'first':first,'bounds':bounds,'nod':nod,'reports':dialogue_reports,'third':third,'priority':priority,'problems':problems};(OUT/(tag+'-qa.json')).write_text(json.dumps(result,indent=2));ctx.close();print('PASS',tag,json.dumps({'lines':[r['dialogue'] for r in dialogue_reports]+[third],'voicePeaks':[r['peak'] for r in dialogue_reports],'nod':nod,'after':after})[:2500],flush=True)
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
