"""Native game entry and actual sound output; recorded civilian detail cues, METAR fixture, real controls."""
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
 weather_case={'mode':'clear'}
 reports={k:f'METAR ELLX {timestamp} {body}=' for k,body in {'clear':'00000KT CAVOK 06/05 Q1020','rain':'23010KT 9999 -RA BKN009 06/05 Q1020'}.items()}
 ctx=browser.new_context(viewport={'width':844 if mobile else 1050,'height':390 if mobile else 640},has_touch=mobile)
 def intercept(route):
  url=route.request.url
  if url.startswith('https://cdn.jsdelivr.net/npm/three@0.180.0/build/'):
   f=THREE/urlparse(url).path.rsplit('/',1)[-1]
   if f.is_file():return route.fulfill(content_type='text/javascript',body=f.read_bytes(),headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm':return route.fulfill(content_type='text/javascript',body=sdk,headers={'Access-Control-Allow-Origin':'*'})
  if url=='https://metapi.ana.lu/api/v1/metweb/metar/ELLX':return route.fulfill(json={'result':[reports[weather_case['mode']]]},headers={'Access-Control-Allow-Origin':'*'})
  if url.startswith(f'http://127.0.0.1:{server.server_port}/'):
   name=urlparse(url).path.rsplit('/',1)[-1] or 'index.html'
   names={'index.html','road-network-v1090.js'}
   if name in names and os.environ.get('LUX136_BASELINE')=='1':body=(BASE/name).read_text()
   elif not previous and name in names:body=(DRAFT/name).read_text()
   elif previous and name in names and (BASE/name).is_file():body=(BASE/name).read_text()
   elif name in ['game-core-v711.js','render-budget-v1232.js','performance-v740.js','performance-governor-v1080.js','emergency-v501.js','city-life-v860.js']:body=(ROOT/name).read_text()
   else:return route.continue_()
   if name=='game-core-v711.js':body=body.replace("if(typeof fn==='function')luxTicks.push(fn)", """if(typeof fn==='function'){if(fn.toString().includes('nextMixAt')&&fn.toString().includes('LuxPlayerCar840'))window.__audioQA.tick=fn;const k=new Error().stack.split(String.fromCharCode(10))[2]||fn.toString().slice(0,160);luxTicks.push(function(...args){const st=performance.now();try{return fn(...args)}finally{const v=window.__profile[k]||[0,0,0],d=performance.now()-st;v[0]+=d;v[1]++;v[2]=Math.max(v[2],d);window.__profile[k]=v}})}""").replace('window.LuxControlContract620=', 'window.__testStep87=stepWorld;window.LuxControlContract620=',1)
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
 page.add_init_script("""(() => {window.__audioQA={contexts:[],tick:null};const Native=window.AudioContext;window.AudioContext=class extends Native{constructor(...a){super(...a);this.qaGains=[];this.qaSources=0;__audioQA.contexts.push(this)}createBufferSource(){this.qaSources++;return super.createBufferSource()}createGain(){const g=super.createGain();this.qaGains.push(g);return g}};__audioQA.sample=(i,c=0)=>{const a=__audioQA.contexts[c],g=a?.qaGains[i];if(!g)return 0;if(!g.qaAnalyser){g.qaAnalyser=a.createAnalyser();g.qaAnalyser.fftSize=2048;g.connect(g.qaAnalyser)}const b=new Float32Array(2048);g.qaAnalyser.getFloatTimeDomainData(b);return Math.sqrt(b.reduce((s,x)=>s+x*x,0)/b.length)};window.__profile={};window.__renderTimes=[];window.__runLoop=false;localStorage.setItem('luxcity_emergency_v438',JSON.stringify({completed:{Polizist:2,Feuerwehr:4,Rettungsdienst:1},total:7}));let seed=5;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);const raf=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=fn=>fn.name==='loop' && fn.toString().includes('document.hidden')&&!window.__runLoop?(window.__loop=fn,0):raf(fn);})()""")
 print("before GOTO",flush=True)
 page.goto(f'http://127.0.0.1:{server.server_port}/',wait_until='domcontentloaded',timeout=65000)
 print("after GOTO",flush=True)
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




 page.wait_for_function("!!window.LuxAudio840&&!!window.LuxPlayerCar840&&!!window.LuxConcert11521&&!!window.LuxCollision500&&!!window.LuxRoadNetwork1200&&!!window.LuxSystems330?.doors?.colosseum&&!!__audioQA.tick",timeout=70000)
 print('audio modules ready',flush=True)
 print('AUDIO QA START',flush=True)
 assert page.evaluate('__audioQA.contexts.length')==0,'No context before opt-in'
 sound=page.locator('#sound840');assert sound.is_visible();assert sound.get_attribute('aria-pressed')=='false'
 if mobile:sound.tap(timeout=30000)
 else:sound.click(timeout=30000)
 page.wait_for_function("LuxAudio840.active&&LuxAudio840.musicState.loaded&&LuxAudio840.musicState.playing&&LuxAudio840.fieldState.loaded&&LuxAudio840.detailState.loaded&&!!__audioQA.tick",timeout=30000)
 page.evaluate("""()=>{__audioQA.timer=setInterval(()=>__audioQA.tick(.016),17);__audioQA.sample(0);__audioQA.sample(6)}""")
 def sample():
  page.wait_for_timeout(600)
  return page.evaluate("""()=>({music:__audioQA.sample(6),sfx:__audioQA.sample(0),musicGain:LuxAudio840.musicState.gain,master:__audioQA.contexts[0].qaGains[0].gain.value,context:LuxAudio840.musicState.context,settings:LuxAudio840.settings,traffic:__audioQA.contexts[0].qaGains[7].gain.value})""")
 metrics={'initial':sample()};print('initial',metrics['initial'],flush=True);assert metrics['initial']['music']>.002 and metrics['initial']['sfx']>.00005 and metrics['initial']['context']=='running',metrics['initial']
 # Native browser sample recording of the actual mixed game audio, not source-file playback.
 page.evaluate("""()=>{const c=__audioQA.contexts[0],d=c.createMediaStreamDestination();c.qaGains[0].connect(d);c.qaGains[6].connect(d);const rec=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus'});const chunks=[];rec.ondataavailable=e=>chunks.push(e.data);__audioQA.record={rec,chunks,d};rec.start()}""")
 # Actual keyboard/touch movement through game input; walk and hear footsteps.
 page.evaluate('clearInterval(__audioQA.timer)');sourceBefore=page.evaluate('__audioQA.contexts[0].qaSources')
 if mobile:
  joy=page.locator('#joy850').bounding_box();cx=joy['x']+joy['width']/2;cy=joy['y']+joy['height']/2
  cdp=ctx.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':cx,'y':cy,'id':1}]});cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':cx,'y':cy-35,'id':1}]})
 else:page.keyboard.down('w')
 assert page.evaluate('LuxWorld.keys.w')==1
 move=page.evaluate("""async()=>{const W=LuxWorld;W.player.position.set(4,0,60);W.yaw=0;let t=performance.now(),samples=[];for(let i=0;i<37;i++){window.__testStep87(.033,t+=33,true);await new Promise(r=>setTimeout(r,33));samples.push(__audioQA.sample(0))}return{distance:Math.hypot(W.player.position.x-4,W.player.position.z-60),peak:Math.max(...samples),samples}}""")
 move['footSources']=page.evaluate('__audioQA.contexts[0].qaSources')-sourceBefore;assert move['distance']>5 and move['peak']>.0004 and move['footSources']>=2,move;move['field']=page.evaluate('LuxAudio840.fieldState');assert move['field']['counts']['steps']>=2,move;metrics['walk']=move;print('walk and foot sources',move['distance'],move['footSources'],flush=True)
 if mobile:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 else:page.keyboard.up('w')
 page.evaluate("""()=>{const W=LuxWorld,car=LuxPlayerCar840;W.player.position.set(4,0,60);car.setPose(4,60,0);car.enter();W.keys.w=1}""")
 assert page.evaluate('LuxPlayerCar840.driving')
 engine=page.evaluate("""async()=>{const W=LuxWorld,car=LuxPlayerCar840;let t=performance.now(),s=[];for(let i=0;i<36;i++){window.__testStep87(.033,t+=33,true);await new Promise(r=>setTimeout(r,33));s.push(__audioQA.sample(0))}W.keys.w=0;const r={speed:car.speed,peak:Math.max(...s),gain:__audioQA.contexts[0].qaGains[1].gain.value,samples:s};return r}""")
 assert abs(engine['speed'])>.1 and engine['gain']>.003 and engine['peak']>.0003,engine;
 # Actual keyboard/touch horn control. Browser audio sample isolates main SFX bus.
 page.evaluate('__audioQA.timer=setInterval(()=>__audioQA.tick(.016),17)')
 if mobile:page.locator('#horn840').tap(timeout=15000)
 else:page.keyboard.press('j')
 def detail_peak():return page.evaluate("""async()=>{let peak=0;for(let i=0;i<18;i++){await new Promise(r=>setTimeout(r,65));peak=Math.max(peak,__audioQA.sample(0));}return{detail:LuxAudio840.detailState,peak,siren:LuxAudio840.emergencySiren117}}""")
 metrics['horn']=detail_peak();assert metrics['horn']['detail']['counts']['horns']>=1 and metrics['horn']['peak']>.007,metrics['horn']
 page.evaluate("LuxPlayerCar840.enter();clearInterval(__audioQA.timer)")
 page.wait_for_timeout(300);print('actual horn',metrics['horn'],flush=True)
 page.evaluate("__audioQA.timer=setInterval(()=>__audioQA.tick(.016),17)")
 # Exercise exact collision event handler (controlled injected event, not collision geometry).
 page.evaluate("dispatchEvent(new CustomEvent('luxcity:car-impact',{detail:{speed:7.5}}))")
 metrics['impact']=detail_peak();assert metrics['impact']['detail']['counts']['impacts']>=1 and metrics['impact']['peak']>.006,metrics['impact']
 page.evaluate('LuxAudio840.door()');metrics['door']=detail_peak();assert metrics['door']['detail']['counts']['doors']>=1 and metrics['door']['peak']>.004,metrics['door']
 # Inject valid official-style METAR into the real weather module, then verify recorded rain and clearing.
 page.wait_for_function('!!window.LuxWeather770&&!!window.LuxEmergency501?.fleet',timeout=30000)
 weather_case['mode']='rain';assert page.evaluate('LuxWeather770.refresh()');assert page.evaluate("LuxWeather770.state==='rain'")
 metrics['rain']=detail_peak();assert metrics['rain']['detail']['rain'] and metrics['rain']['detail']['rainGain']>.075 and metrics['rain']['peak']>.001,metrics['rain']
 # Test source changes for actual fleet jobs in a bounded synthetic mission fixture; restore every property.
 weather_case['mode']='clear';assert page.evaluate('LuxWeather770.refresh()');page.wait_for_timeout(350);assert not page.evaluate('LuxAudio840.detailState.rain')
 page.evaluate("""()=>{window.__fakeFleet=Object.values(LuxEmergency501.fleet).map(f=>({f,state:f.state,mission:f.mission,visible:f.v.visible,pos:f.v.position.clone()}));for(const q of __fakeFleet){q.f.state='garage';q.f.mission=null}}""")
 metrics['sirens']={}
 for job,key in [('Polizist','police'),('Feuerwehr','fire'),('Rettungsdienst','ambulance')]:
  page.evaluate("""job=>{const W=LuxWorld;for(const q of __fakeFleet){q.f.state='garage';q.f.mission=null;}const f=LuxEmergency501.fleet[job];f.state='out';f.mission={active:true};f.v.visible=true;f.v.position.copy(W.player.position);f.v.position.x+=10}""",job)
  close=detail_peak();assert close['detail']['siren']==key and close['detail']['sirenGain']>.10 and close['peak']>.004,close
  page.evaluate("""job=>{LuxEmergency501.fleet[job].v.position.x+=45}""",job);far=detail_peak();assert far['detail']['sirenGain']<close['detail']['sirenGain']*.4,(close,far)
  metrics['sirens'][job]={'close':close,'far':far}
 page.evaluate("""()=>{for(const q of __fakeFleet){q.f.state=q.state;q.f.mission=q.mission;q.f.v.visible=q.visible;q.f.v.position.copy(q.pos)}}""");page.wait_for_timeout(350);assert page.evaluate('LuxAudio840.detailState.siren===null');clearInterval_dummy=0
 print('recorded weather, siren variants and distance gain, metal impact/door passed',flush=True)
 page.evaluate('clearInterval(__audioQA.timer)');engine['field']=page.evaluate('LuxAudio840.fieldState');assert engine['field']['counts']['motors']>0,engine;metrics['engine']=engine;page.evaluate('__audioQA.timer=setInterval(()=>__audioQA.tick(.016),17)');print('engine',engine['speed'],engine['gain'],flush=True)
 page.wait_for_timeout(400)
 # Actual nearest-citizen talk UI; field recording bank provides the original scripted text.
 page.evaluate("""()=>{const p=LuxWorld.npcs.find(n=>n.visible!==false&&!n.userData?.insideBusiness);if(!p)throw Error('kein Bürger');LuxWorld.player.position.copy(p.position);LuxWorld.player.position.x+=1.2;}""")
 page.wait_for_function("LuxSocial630?.target&&document.getElementById('talk630').style.display!=='none'",timeout=15000)
 if mobile:page.locator('#talk630').tap(timeout=30000)
 else:page.keyboard.press('f')
 page.wait_for_function('LuxAudio840.fieldState.counts.dialogue>0',timeout=15000)
 metrics['dialogue']=page.evaluate("""async()=>{let peak=0;for(let i=0;i<18;i++){await new Promise(r=>setTimeout(r,85));peak=Math.max(peak,__audioQA.sample(0));}return{field:LuxAudio840.fieldState,peak,text:document.getElementById('modalBody').innerText}}""");assert metrics['dialogue']['peak']>.003 and '„' in metrics['dialogue']['text'],metrics['dialogue']
 print('dialogue',metrics['dialogue'],flush=True)
 page.wait_for_timeout(1600)
 page.locator('#x').click(timeout=15000)
 rec=page.evaluate("""async()=>{const {rec,chunks,d}=__audioQA.record;const done=new Promise(r=>rec.onstop=r);rec.stop();await done;const b=new Blob(chunks,{type:'audio/webm'}),u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=65536)s+=String.fromCharCode(...u.subarray(i,i+65536));return btoa(s)}""")
 tag=('touch' if mobile else 'desktop')
 (OUT/f'v145-{tag}-game-audio.webm').write_bytes(base64.b64decode(rec));
 # Separate volume via the real menu and sliders; audio samples reflect actual bus gains.
 page.locator('#luxMenuToggle').click(timeout=30000);page.locator('#audioSettings140').click(timeout=30000);assert page.locator('#luxAudioPanel140').is_visible()
 def volume(id,value):page.locator(id).evaluate('(el,v)=>{el.value=String(v);el.dispatchEvent(new Event("input",{bubbles:true}))}',value)
 volume('#musicVolume140',0);metrics['musicMuted']=sample();assert metrics['musicMuted']['music']<.000015 and metrics['musicMuted']['sfx']>.00003,metrics['musicMuted']
 volume('#musicVolume140',50);volume('#sfxVolume140',0);metrics['sfxMuted']=sample();assert metrics['sfxMuted']['music']>.002 and metrics['sfxMuted']['sfx']<.000015,metrics['sfxMuted']
 volume('#sfxVolume140',80);metrics['restored']=sample();assert metrics['restored']['music']>.002 and metrics['restored']['sfx']>.00003
 page.screenshot(path=str(OUT/f'v145-{tag}-settings.png'),timeout=30000);print(tag,'separate volume passed',flush=True)
 page.locator('#luxAudioPanel140 button').click(timeout=30000)
 page.evaluate("dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))");metrics['pagehide']=sample();assert metrics['pagehide']['music']<.000015 and metrics['pagehide']['sfx']<.000015
 page.evaluate("dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))");metrics['pageshow']=sample();assert metrics['pageshow']['music']>.002 and metrics['pageshow']['sfx']>.00003
 print(tag,'page lifecycle passed',flush=True)
 # Actual concert controls in synthetic indoor setting; separate original concert audio stays functional.
 assert page.evaluate("()=>{const d=LuxSystems330.doors.colosseum;LuxWorld.player.position.set(d.x,0,d.z);return LuxInteriors530.use('colosseum')}");page.wait_for_function("LuxInteriors530.inside==='colosseum'&&!LuxInteriors530.busy",timeout=20000,polling=100)
 page.wait_for_function("!document.getElementById('luxConcert11521').hidden",timeout=20000)
 page.locator('#luxConcert11521 .concert-play').click(timeout=30000);print(tag,'concert clicked',flush=True);page.wait_for_function('LuxConcert11521.playing',timeout=30000)
 page.evaluate('__audioQA.sample(0,1)');page.wait_for_timeout(750);metrics['concert']={**sample(),'concertRms':page.evaluate('__audioQA.sample(0,1)')};assert metrics['concert']['music']<.000015 and metrics['concert']['concertRms']>.001,metrics['concert']
 assert page.evaluate("()=>{const r=LuxInteriors530.rooms.colosseum;LuxWorld.player.position.set(r.exit.x,0,r.exit.z);return LuxInteriors530.use()}");page.wait_for_function('!LuxConcert11521.playing&&!LuxInteriors530.inside',timeout=20000,polling=100);metrics['concertExit']=sample();assert metrics['concertExit']['music']>.002
 print(tag,'concert passed',flush=True)
 # Fast runtime check: real registered audio callback, no asset decoding or synthesis in per-frame loop.
 perf=page.evaluate("""async()=>{let a=[];for(let i=0;i<40;i++){const t=performance.now();__audioQA.tick(.016);a.push(performance.now()-t);await new Promise(r=>setTimeout(r,10))}a.sort((x,y)=>x-y);return{p95:a[Math.floor(a.length*.95)],max:a.at(-1),n:a.length}}""");metrics['audioTickPerformance']=perf;assert perf['max']<40,perf
 # Actual sound toggle, zero waveform, persistence and no new context on page reload.
 if mobile:sound.tap(timeout=30000)
 else:sound.click(timeout=30000)
 metrics['mute']=sample();assert not page.evaluate('LuxAudio840.detailState.rain||LuxAudio840.detailState.siren');assert metrics['mute']['music']<.000015 and metrics['mute']['sfx']<.000015 and metrics['mute']['settings']['enabled'] is False
 saved=page.evaluate("JSON.parse(localStorage.getItem('luxcity_audio_v140'))");assert saved=={'enabled':False,'music':50,'sfx':80};metrics['saved']=saved
 print(tag,'mute and stored volume passed; reloading',flush=True);page.reload(wait_until='commit',timeout=30000);page.wait_for_function('!!window.__audioQA',timeout=30000)
 assert page.evaluate('__audioQA.contexts.length')==0 and page.evaluate("JSON.parse(localStorage.getItem('luxcity_audio_v140'))")==saved
 metrics['reloadNoContext']=True
 (OUT/f'v145-{tag}.json').write_text(json.dumps({'metrics':metrics,'problems':problems},indent=2));print('RESULT',tag,metrics,'problems',problems,flush=True);assert not problems,problems
 ctx.close()
with sync_playwright() as pw:
 br=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox'])
 for mobile in ([False] if os.environ.get('LUX_ONLY_DESKTOP')=='1' else [True] if os.environ.get('LUX_ONLY_TOUCH')=='1' else [False,True]):run(br,mobile,False)
 br.close()
