(()=>{let q=setInterval(()=>{if(!window.LuxWorld)return;clearInterval(q);init()},180);
function init(){
 const W=window.LuxWorld,AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 let ctx,master,noise,unlocked=false,muted=false,opening=false,stepT=0,last={x:W.player.position.x,z:W.player.position.z},eng1,eng2,engG,roadSrc,roadFilter,roadG,ambSrc,ambFilter,ambG,rainFilter,rainG,revT=0,pageAway=false,nextMixAt=0,siren,sirenG,sirenJob=null,sirenTarget=0,sirenFrequency=0,musicBus,musicSrc,musicBuffer,musicTask,musicStatus="bereit",trafficOsc,trafficG,fieldBuffer,fieldTask,engineSample,engineKind,citySample,voiceSample,voiceUntil=0,trafficSample,lastTraffic=null,nextTraffic=0,stepIndex=0,fieldStatus="bereit",fieldCounts={steps:0,motors:0,traffic:0,dialogue:0};
 const fieldIndex={"stepStreet0":[0.0,0.31],"stepStreet1":[0.43,0.31],"stepStreet2":[0.86,0.31],"stepStreet3":[1.29,0.31],"stepStreet4":[1.72,0.31],"stepStreet5":[2.15,0.31],"stepStreet6":[2.58,0.31],"stepStreet7":[3.01,0.31],"stepTile0":[3.44,0.275],"stepTile1":[3.835,0.275],"stepTile2":[4.23,0.275],"stepTile3":[4.625,0.275],"stepTile4":[5.02,0.275],"stepTile5":[5.415,0.275],"petrol":[5.81,3.69],"diesel":[9.62,4.89],"electric":[14.63,4.89],"traffic0":[19.64,10.0],"traffic1":[29.76,14.0],"cityBed":[43.88,4.09],"voice0":[48.09,2.310417],"voice1":[50.520417,3.239208],"voice2":[53.879625,1.637042],"voice3":[55.636667,3.157917],"voice4":[58.914583,1.404833],"voice5":[60.439417,1.393208],"voice6":[61.952625,2.449708],"voice7":[64.522333,2.32075],"voice8":[66.963083,2.159458],"voice9":[69.242542,2.287167],"voice10":[71.649708,1.126208],"voice11":[72.895917,2.03175],"voice12":[75.047667,1.76475],"voice13":[76.932417,1.857625]}, dialogueLines=["Ich muss noch schnell im Lux Markt einkaufen.","Ich bin gerade auf dem Weg zur Arbeit oder mitten in der Schicht.","Ich hole mir gerade etwas zu essen.","Feierabend – ich bin noch ein bisschen in der Stadt unterwegs.","Ich bin auf dem Heimweg.","Ganz schön nass heute.","Bei dem Regen ist weniger los auf der Straße.","Guten Morgen. Ich bin gerade auf dem Weg.","Feierabend wäre jetzt nicht schlecht.","Abends wird es hier endlich etwas ruhiger.","Schönen Tag noch.","Heute ist einiges los in der Stadt.","Ich muss gleich weiter zur Arbeit.","Man kennt hier langsam seine Leute."];
 const detailIndex={"horn0":[0.0,1.25],"horn1":[1.37,1.0],"horn2":[2.49,1.15],"police":[3.76,1.9],"ambulance":[5.78,2.55],"fire":[8.45,2.5],"rain":[11.07,9.9],"impact0":[21.09,1.35],"impact1":[22.56,1.5],"door":[24.18,0.73]};
 let detailBuffer,detailTask,detailStatus="bereit",sirenSample,rainSample,hornSample,impactSample,doorSample,lastHorn=-Infinity,lastImpact=-Infinity,lastDoor=-Infinity,lastNpcDoor=-Infinity;const detailCounts={horns:0,impacts:0,doors:0,sirens:0,rain:0};
 const serviceIndex={"medHelp":[0.0,4.055792],"medReturn":[4.175792,2.368458],"policeHelp":[6.66425,3.579792],"policeReturn":[10.364042,2.697417]};let serviceBuffer,serviceTask,serviceSpoken=0;
 const npcIndex150={"npc150_00":[0,0.0,4.348844],"npc150_01":[0,4.488844,4.358413],"npc150_02":[0,8.987256,3.768073],"npc150_03":[0,12.895329,3.584717],"npc150_04":[0,16.620045,3.931701],"npc150_05":[0,20.691746,3.999909],"npc150_06":[0,24.831655,4.312154],"npc150_07":[0,29.28381,4.776327],"npc150_08":[0,34.200136,5.263764],"npc150_09":[0,39.6039,3.841179],"npc150_10":[0,43.585079,4.176327],"npc150_11":[0,47.901406,4.23288],"npc150_12":[0,52.274286,3.257778],"npc150_13":[0,55.672063,4.750975],"npc150_14":[0,60.563039,3.81941],"npc150_15":[1,0.0,2.225442],"npc150_16":[1,2.365442,3.418549],"npc150_17":[1,5.923991,4.440998],"npc150_18":[1,10.504989,3.015147],"npc150_19":[1,13.660136,3.713288],"npc150_20":[1,17.513424,3.992381],"npc150_21":[1,21.645805,3.691429],"npc150_22":[1,25.477234,3.742177],"npc150_23":[1,29.35941,3.784082],"npc150_24":[1,33.283492,3.673968],"npc150_25":[1,37.09746,4.589932],"npc150_26":[1,41.827392,4.126757],"npc150_27":[1,46.09415,3.042721],"npc150_28":[1,49.276871,3.274649],"npc150_29":[1,52.691519,4.276871]};let npcBuffer150,npcBank150=-1,npcTask150=null,npcRequest150=null,npcSpoken150=0,npcLast150=null;
 const storageKey="luxcity_audio_v140",clamp=v=>Math.max(0,Math.min(100,Number(v)||0));
 let settings={enabled:null,music:45,sfx:100};try{const old=JSON.parse(localStorage.getItem(storageKey)||"null");if(old&&typeof old==="object")settings={enabled:typeof old.enabled==="boolean"?old.enabled:null,music:Number.isFinite(old.music)?clamp(old.music):45,sfx:Number.isFinite(old.sfx)?clamp(old.sfx):100}}catch{}
 muted=settings.enabled===false;
 function save(){try{localStorage.setItem(storageKey,JSON.stringify(settings))}catch{};if(typeof CustomEvent!=="undefined")dispatchEvent(new CustomEvent("luxcity:audio-change"))}
 function musicLevel(){return quiet()||window.LuxConcert11521?.playing?0:(voiceSample?.node?.buffer&&ctx?.currentTime<voiceUntil ? .28 : .60)*settings.music/100}
 const lastTargets=new WeakMap(),mixInterval=.08;
 const compactSound=matchMedia('(orientation:landscape) and (max-height:520px) and (any-pointer:coarse)');
 let btn=document.createElement('button');btn.id='sound840';btn.type='button';btn.style='padding:8px;border-radius:9px;min-height:44px;pointer-events:auto';(document.getElementById('hud')||document.body).appendChild(btn);
 const realUI=!!document.createElement('div').appendChild;
 let panel,status,musicSlider,sfxSlider,settingsButton;
 if(realUI){
  settingsButton=document.createElement('button');settingsButton.id='audioSettings140';settingsButton.type='button';settingsButton.textContent='🎵 Musik & Lautstärke';(document.getElementById('hud')||document.body).appendChild(settingsButton);
  panel=document.createElement('section');panel.id='luxAudioPanel140';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','Musik und Stadtton');panel.style.cssText='position:fixed;z-index:90;top:64px;left:12px;width:min(310px,calc(100vw - 24px));max-height:calc(100vh - 82px);overflow:auto;box-sizing:border-box;padding:14px;background:#15202b;color:white;border:1px solid #ffffff44;border-radius:12px;font:15px/1.35 Arial;pointer-events:auto;box-shadow:0 6px 24px #0006';
  const heading=document.createElement('strong');heading.textContent='Musik & Stadtton';panel.appendChild(heading);
  function slider(label,id,key){const row=document.createElement('label');row.style.cssText='display:block;margin:10px 0';row.textContent=label+' ';const n=document.createElement('span');n.textContent=settings[key]+' %';row.appendChild(n);const input=document.createElement('input');input.type='range';input.id=id;input.min='0';input.max='100';input.step='5';input.value=String(settings[key]);input.style.cssText='display:block;width:100%;max-width:100%;min-width:0;height:44px;margin:0;padding:0!important;box-sizing:border-box';input.setAttribute('aria-label',label);input.oninput=()=>{settings[key]=clamp(input.value);n.textContent=settings[key]+' %';save();mix()};row.appendChild(input);panel.appendChild(row);return input}
  musicSlider=slider('Musik','musicVolume140','music');sfxSlider=slider('Geräusche','sfxVolume140','sfx');status=document.createElement('p');status.style.cssText='margin:5px 0;color:#d9e8ef;font-size:13px';status.setAttribute('role','status');panel.appendChild(status);
  const close=document.createElement('button');close.type='button';close.textContent='Schließen';close.style.cssText='min-height:44px;width:100%;margin-top:5px';close.onclick=()=>{panel.hidden=true;btn.focus()};panel.appendChild(close);document.body.appendChild(panel);
  settingsButton.onclick=e=>{e.stopPropagation();panel.hidden=!panel.hidden;if(!panel.hidden){document.getElementById('luxMenu')?.classList.remove('open');if(innerWidth>900){panel.style.top='110px';panel.style.maxHeight='calc(100vh - 122px)'}}title()};panel.addEventListener('pointerdown',e=>e.stopPropagation());
 }
 function startMusic(){
  if(!unlocked||quiet()||settings.music<=0||musicSrc||!musicBus)return;
  if(musicBuffer){const source=ctx.createBufferSource();source.buffer=musicBuffer;source.loop=true;source.connect(musicBus);source.start();musicSrc=source;musicStatus='spielt';title();return;}
  if(musicTask||typeof fetch!=='function'||typeof ctx.decodeAudioData!=='function')return;
  musicStatus='lädt';title();musicTask=fetch('./assets/audio/lux-city-ruhiger-stadtabend-v140.mp3').then(r=>{if(!r.ok)throw Error('Musikdatei');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{musicBuffer=b;musicStatus='bereit';musicTask=null;startMusic();title()}).catch(()=>{musicStatus='nicht verfügbar – erneut Ton antippen';musicTask=null;title()});
 }
 function stopClip(o){if(!o)return;try{o.node.stop()}catch{}try{o.node.disconnect()}catch{}if(o.gain)try{o.gain.disconnect()}catch{}}
 function useClip(key,{volume=1,rate=1,loop=false,bus=master}={}){const ni=npcIndex150[key],index=fieldIndex[key]||detailIndex[key]||serviceIndex[key]||(ni&&[ni[1],ni[2]]),buffer=fieldIndex[key]?fieldBuffer:detailIndex[key]?detailBuffer:serviceIndex[key]?serviceBuffer:ni&&ni[0]===npcBank150?npcBuffer150:null;if(!buffer||!unlocked||quiet()||settings.sfx<=0||!index)return null;const [offset,duration]=index;if(buffer.duration+0.03<offset+duration)return null;const node=ctx.createBufferSource(),gain=ctx.createGain();node.buffer=buffer;node.playbackRate.value=rate;gain.gain.value=volume;node.connect(gain);gain.connect(bus);let clip={node,gain,key};node.onended=()=>{try{node.disconnect();gain.disconnect()}catch{}};if(loop){node.loop=true;node.loopStart=offset;node.loopEnd=offset+duration;node.start(0,offset)}else node.start(0,offset,duration);return clip;}
 function startField(){if(!unlocked||quiet()||settings.sfx<=0||fieldBuffer||fieldTask||typeof fetch!=='function'||typeof ctx.decodeAudioData!=='function')return;fieldStatus='lädt';fieldTask=fetch('./assets/audio/city-field-recordings-v141.mp3').then(r=>{if(!r.ok)throw Error('Stadtton');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(b.duration<78.7)throw Error('Stadtton unvollständig');fieldBuffer=b;fieldStatus='bereit';fieldTask=null;title()}).catch(()=>{fieldStatus='nicht verfügbar';fieldTask=null;title()})}
 function startDetail(){if(!unlocked||quiet()||settings.sfx<=0||detailBuffer||detailTask||typeof fetch!=='function'||typeof ctx.decodeAudioData!=='function')return;detailStatus='lädt';detailTask=fetch('./assets/audio/city-field-detail-v145.mp3').then(r=>{if(!r.ok)throw Error('Stadtgeräusche');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(b.duration<24.91)throw Error('Stadtgeräusche unvollständig');detailBuffer=b;detailStatus='bereit';detailTask=null}).catch(()=>{detailStatus='nicht verfügbar';detailTask=null})}
 function stopDetail(){for(const clip of [sirenSample,rainSample,hornSample,impactSample,doorSample])stopClip(clip);sirenSample=rainSample=hornSample=impactSample=doorSample=null;}
 function speak(line){const i=dialogueLines.indexOf(line);if(i<0||!unlocked||quiet()||settings.sfx<=0)return false;stopClip(voiceSample);voiceSample=useClip('voice'+i,{volume:1.55});if(!voiceSample)return false;voiceUntil=ctx.currentTime+fieldIndex['voice'+i][1]+.05;fieldCounts.dialogue++;return true;}
 function npcDuration150(key){return npcIndex150[key]?.[2]||0;}
 function canVoiceNpc150(req){try{return req===npcRequest150&&Date.now()-req.at<8000&&unlocked&&!quiet()&&settings.sfx>0&&req.valid()&&!(voiceSample&&ctx.currentTime<voiceUntil);}catch{return false;}}
 function playNpc150(req){if(!canVoiceNpc150(req)){if(npcRequest150===req)npcRequest150=null;return false;}stopClip(voiceSample);voiceSample=useClip(req.key,{volume:1.55});npcRequest150=null;if(!voiceSample)return false;voiceUntil=ctx.currentTime+npcDuration150(req.key)+.05;npcSpoken150++;npcLast150=req.key;fieldCounts.dialogue++;return true;}
 function speakNpc150(key,valid){const info=npcIndex150[key];if(!info||typeof valid!=='function'||!unlocked||quiet()||settings.sfx<=0||npcTask150||voiceSample&&ctx.currentTime<voiceUntil)return false;const req={key,valid,at:Date.now()};npcRequest150=req;if(!canVoiceNpc150(req)){npcRequest150=null;return false;}if(npcBank150===info[0]&&npcBuffer150)return playNpc150(req);
  if(npcTask150)return false;const bank=info[0];npcTask150=fetch('./assets/audio/city-npc-personality-v150-'+bank+'.mp3').then(r=>{if(!r.ok)throw Error('Stadtdialog');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{const needed=Math.max(...Object.values(npcIndex150).filter(q=>q[0]===bank).map(q=>q[1]+q[2]));if(b.duration+.025<needed)throw Error('Stadtdialog unvollständig');npcBuffer150=b;npcBank150=bank;npcTask150=null;const pending=npcRequest150;if(pending&&npcIndex150[pending.key]?.[0]===bank)playNpc150(pending);}).catch(()=>{npcTask150=null;npcRequest150=null});return false;
 }
 function speakService(line,x,z){if(!serviceIndex[line]||!unlocked||quiet()||settings.sfx<=0||Math.hypot(W.player.position.x-x,W.player.position.z-z)>16)return false;
   if(!serviceBuffer){if(!serviceTask&&typeof fetch==='function'&&typeof ctx.decodeAudioData==='function')serviceTask=fetch('./assets/audio/city-service-dialogue-v147.mp3').then(r=>{if(!r.ok)throw Error('Einsatzdialog');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(b=>{if(b.duration<13.05)throw Error('Einsatzdialog unvollständig');serviceBuffer=b;serviceTask=null;speakService(line,x,z)}).catch(()=>{serviceTask=null});return false;}
   if(voiceSample&&ctx.currentTime<voiceUntil&&!String(voiceSample.key).startsWith('npc150_'))return false;npcRequest150=null;stopClip(voiceSample);voiceSample=useClip(line,{volume:1.55});if(!voiceSample)return false;voiceUntil=ctx.currentTime+serviceIndex[line][1]+.05;serviceSpoken++;return true;
 }
 function stopFieldTransient(){npcRequest150=null;stopClip(voiceSample);voiceSample=null;voiceUntil=0;stopClip(trafficSample);trafficSample=null;lastTraffic=null;nextTraffic=0;}
 function engineField(kind,driving,s,now){if(!fieldBuffer||!engG)return false;if(!driving||kind!==engineKind||!engineSample){if(engineSample){stopClip(engineSample);engineSample=null;}if(!driving){engineKind=null;return true;}engineKind=kind;engineSample=useClip(kind,{volume:1,loop:true,bus:engG});if(engineSample){try{eng1.disconnect();eng2.disconnect()}catch{}fieldCounts.motors++;}}if(engineSample){target(engineSample.node.playbackRate,kind==='electric'?.80+Math.min(.85,s*.025):.85+Math.min(1.05,s*.036),now,.09);return true;}return false;}
 function noiseBuffer(){let b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return b}
 const quiet=()=>muted||pageAway||document.hidden;
 function tone(f,d=.12,v=.025,type='sine',f2=null){if(!unlocked||quiet()||settings.sfx<=0)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03)}
 function burst(v=.022,d=.08,lo=700,hi=2200){if(!unlocked||quiet()||settings.sfx<=0)return;let n=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;n.buffer=noise;bp.type='bandpass';bp.frequency.value=(lo+hi)/2;bp.Q.value=1.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(bp);bp.connect(g);g.connect(master);n.start(t);n.stop(t+d+.02)}
 async function unlock(){if(!ctx){ctx=new AC();ctx.addEventListener?.('statechange',title);master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);noise=noiseBuffer();
   eng1=ctx.createOscillator();eng2=ctx.createOscillator();engG=ctx.createGain();eng1.type='sine';eng2.type='triangle';engG.gain.value=.0001;eng1.connect(engG);eng2.connect(engG);engG.connect(master);eng1.start();eng2.start();
   roadSrc=ctx.createBufferSource();roadSrc.buffer=noise;roadSrc.loop=true;roadFilter=ctx.createBiquadFilter();roadFilter.type='bandpass';roadFilter.frequency.value=850;roadG=ctx.createGain();roadG.gain.value=.0001;roadSrc.connect(roadFilter);roadFilter.connect(roadG);roadG.connect(master);roadSrc.start();
   ambSrc=ctx.createBufferSource();ambSrc.buffer=noise;ambSrc.loop=true;ambFilter=ctx.createBiquadFilter();ambFilter.type='lowpass';ambFilter.frequency.value=420;ambG=ctx.createGain();ambG.gain.value=.006;ambSrc.connect(ambFilter);ambFilter.connect(ambG);ambG.connect(master);ambSrc.start();
   // Reuse the precomputed buffer at a different offset; no new work per frame.
   const rainSrc=ctx.createBufferSource();rainSrc.buffer=noise;rainSrc.loop=true;rainFilter=ctx.createBiquadFilter();rainFilter.type='bandpass';rainFilter.frequency.value=1850;rainFilter.Q.value=.55;rainG=ctx.createGain();rainG.gain.value=0;rainSrc.connect(rainFilter);rainFilter.connect(rainG);rainG.connect(master);rainSrc.start(0,.71);
   // Original non-musical synthetic vehicle warning sound, same user-unlocked context.
   siren=ctx.createOscillator();siren.type='triangle';siren.frequency.value=570;sirenG=ctx.createGain();sirenG.gain.value=0;siren.connect(sirenG);sirenG.connect(master);siren.start();
   musicBus=ctx.createGain();musicBus.gain.value=0;musicBus.connect(ctx.destination);
   trafficOsc=ctx.createOscillator();trafficOsc.type='triangle';trafficOsc.frequency.value=55;trafficG=ctx.createGain();trafficG.gain.value=0;trafficOsc.connect(trafficG);trafficG.connect(master);trafficOsc.start()
 }try{await ctx.resume()}catch{}unlocked=ctx.state==='running';if(unlocked){muted=false;settings.enabled=true;save();title();mix();startMusic();startField();startDetail()}}
 function title(){const on=unlocked&&!muted&&ctx?.state==='running';btn.textContent=compactSound.matches?(on?'Ton aus':'Ton an'):(on?'🔊 TON AUS':'🔈 TON AN');btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',on?'Musik und Stadtton ausschalten':'Musik und Stadtton einschalten');if(status)status.textContent=on?(settings.music===0?'Musik stumm':'Stadtmusik '+musicStatus):'Ton ausgeschaltet. Tippe auf Ton an.'}
 title();compactSound.addEventListener?.('change',title);
 function silenceSiren(now){if(sirenSample){stopClip(sirenSample);sirenSample=null;}if(!sirenG)return;sirenG.gain.cancelScheduledValues?.(now);sirenG.gain.setValueAtTime(0,now);lastTargets.delete(sirenG.gain);sirenTarget=0;sirenJob=null;}
 function mix(){
   if(!master)return;
   const now=ctx.currentTime;
   master.gain.cancelScheduledValues?.(now);
   if(pageAway||document.hidden){
     // A page may be frozen immediately after pagehide. Do not rely on a future frame.
     master.gain.setValueAtTime(0,now);if(musicBus){musicBus.gain.cancelScheduledValues?.(now);musicBus.gain.setValueAtTime(0,now);lastTargets.delete(musicBus.gain);}
   }else{const level=muted?0:.32*settings.sfx/100;if(level===0)master.gain.setValueAtTime(0,now);else master.gain.setTargetAtTime(level,now,.028);if(musicBus){musicBus.gain.cancelScheduledValues?.(now);const music=musicLevel();if(music===0)musicBus.gain.setValueAtTime(0,now);else musicBus.gain.setTargetAtTime(music,now,.06);lastTargets.delete(musicBus.gain);}if(unlocked&&!quiet()&&settings.music>0)startMusic();if(unlocked&&!quiet()&&settings.sfx>0){startField();startDetail();}}
   if(quiet())silenceSiren(now);if(quiet()||settings.sfx<=0){stopFieldTransient();stopDetail();}
   nextMixAt=0;
 }
 function target(param,value,now,transition){
   if(lastTargets.get(param)===value)return;
   lastTargets.set(param,value);param.setTargetAtTime(value,now,transition);
 }
 btn.onclick=async e=>{e.stopPropagation();if(opening)return;if(!unlocked||ctx?.state!=='running'){opening=true;try{await unlock()}finally{opening=false}}else{muted=!muted;settings.enabled=!muted;save();title();mix();if(!muted)startMusic()}};
 // A previously opted-in listener may resume only on the next genuine game gesture. No synthetic click, timer or automatic context creation.
 async function rememberedGesture(e){if(!e.isTrusted||settings.enabled!==true||opening||(ctx?.state==='running'&&unlocked)||!document.body?.classList.contains('game-ready'))return;if(e.target?.closest?.('#sound840,#audioSettings140,#luxAudioPanel140,input,textarea,select'))return;if(e.type==='keydown'&&!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key?.toLowerCase()))return;opening=true;try{await unlock()}finally{opening=false}}
 document.addEventListener('pointerdown',rememberedGesture,{capture:true});document.addEventListener('keydown',rememberedGesture,{capture:true});
 document.addEventListener('visibilitychange',mix);
 addEventListener('pagehide',()=>{pageAway=true;mix()});
 addEventListener('pageshow',()=>{pageAway=false;mix()});
 function recordedHorn(ai=false){if(!unlocked||quiet()||settings.sfx<=0)return;const now=ctx.currentTime;if(now-lastHorn<(ai?1.8:.45))return;lastHorn=now;stopClip(hornSample);hornSample=useClip('horn'+(detailCounts.horns%3),{volume:ai?.28:.65,rate:.98+(detailCounts.horns%3)*.035});if(hornSample){detailCounts.horns++;return}if(ai)tone(330,.16,.022,'triangle');else{tone(370,.22,.048,'triangle');setTimeout(()=>tone(465,.20,.032,'triangle'),22)}}
 function horn(){recordedHorn(false)}
 function aiHorn(){recordedHorn(true)}
 // The same car-door recording used to play at full volume for every NPC
 // business visit anywhere in the city. NPCs now produce at most a quiet
 // nearby closing cue; actual player passages have a separate, single cue.
 function door(event){
   if(!unlocked||quiet()||settings.sfx<=0)return;
   const now=ctx.currentTime,npc=event?.source==='npc';
   if(npc){
     const distance=Number(event.distance),pc=window.LuxPlayerCar840||window.LuxPlayerCar750||window.LuxPlayerCar710;
     if(!Number.isFinite(distance)||distance<0||distance>=6||pc?.driving||window.LuxHomes520?.inside||window.LuxInteriors530?.inside||window.LuxConcert11521?.playing)return;
     if(now-lastNpcDoor<2.8||now-lastDoor<1.0||!detailBuffer)return;
     const volume=.10*(1-distance/6);
     if(volume<.015)return;
     lastNpcDoor=now;
     stopClip(doorSample);doorSample=useClip('door',{volume});
     if(doorSample)detailCounts.doors++;
     return;
   }
   if(now-lastDoor<.25)return;
   lastDoor=now;stopClip(doorSample);doorSample=useClip('door',{volume:.36});
   if(doorSample){detailCounts.doors++;return}
   // A quiet fallback is reserved for a real player action.
   burst(.012,.065,250,900);
 }
 function warningBeep(){tone(720,.10,.025,'sine')}
 function bell(){tone(920,.13,.022,'sine',1100)}
 function foot(indoor){const k=(indoor?'stepTile':'stepStreet')+(stepIndex++%(indoor?6:8));const c=useClip(k,{volume:indoor?.62:.80,rate:.94+(stepIndex%5)*.026});if(c){fieldCounts.steps++;return}burst(indoor?.020:.028,indoor?.088:.068,indoor?275:430,indoor?820:1330);tone(indoor?108:119,.057,indoor?.012:.011,'sine',indoor?76:86)}
 function impact(strength=.5){if(!unlocked||quiet()||settings.sfx<=0)return;const now=ctx.currentTime;if(now-lastImpact<.23)return;lastImpact=now;stopClip(impactSample);const power=Math.max(.08,Math.min(1,Number(strength)||0));impactSample=useClip('impact'+(detailCounts.impacts%2),{volume:.19+power*.60,rate:1.04-power*.14});if(impactSample){detailCounts.impacts++;return}let v=Math.min(.06,.018+power*.025);tone(72,.15,v,'sine',48);burst(v*.7,.12,120,620)}
 addEventListener('luxcity:car-impact',e=>impact(Math.min(1,(e.detail?.speed||1)/8)));
 W.registerTick(dt=>{
   if(!unlocked)return;
   const pc=window.LuxPlayerCar840||window.LuxPlayerCar750||window.LuxPlayerCar710,p=W.player.position;
   const d=Math.hypot(p.x-last.x,p.z-last.z),sp=d/Math.max(dt,.001);
   last.x=p.x;last.z=p.z;
   if(quiet()||ctx.state!=='running'){stepT=revT=0;if(sirenG&&sirenTarget)silenceSiren(ctx.currentTime);return;}
   const inside=!!(window.LuxHomes520?.inside||window.LuxInteriors530?.inside||window.LuxInteriors520?.inside);
   if(!pc?.driving&&sp>.45&&d<2){stepT+=dt;if(stepT>.34){stepT=0;foot(inside)}}else stepT=0;
   if(pc?.driving&&pc.speed<-.35&&pc.vehicleType==='van'){
     revT+=dt;if(revT>.82){revT=0;tone(760,.12,.018)}
   }else revT=0;
   // Ramp continuous sounds at no more than 12.5 Hz. Footsteps and cues remain responsive.
   const now=ctx.currentTime;
   if(now<nextMixAt)return;
   nextMixAt=now+mixInterval;
   const isRain=(window.LuxWeather770||window.LuxWeather560||window.LuxWeather470)?.state==='rain';
   const hour=window.LuxLife?.state?.hour??12,night=hour<6||hour>=22;
   const concert=!!window.LuxConcert11521?.playing;
   let closest=null,closestDistance=Infinity;
   for(const f of Object.values(window.LuxEmergency501?.fleet||{})){if(f.state!=='out'||!f.mission?.active||f.v.visible===false)continue;const d=Math.hypot(p.x-f.v.position.x,p.z-f.v.position.z);if(d<closestDistance){closest=f;closestDistance=d;}}
   if(sirenG){if(closest&&closestDistance<75&&settings.sfx>0){sirenJob=closest.job;const key=closest.job==='Polizist'?'police':closest.job==='Feuerwehr'?'fire':'ambulance';const factor=Math.pow(Math.max(0,1-closestDistance/75),1.6)*(inside?.24:1)*(concert?.35:1);if(detailBuffer&&(!sirenSample||sirenSample.key!==key)){stopClip(sirenSample);sirenSample=useClip(key,{volume:0,loop:true});if(sirenSample)detailCounts.sirens++;}if(sirenSample){sirenTarget=.23*factor;sirenFrequency=0;target(sirenG.gain,0,now,.04);target(sirenSample.gain.gain,sirenTarget,now,.12);}else{sirenTarget=.053*factor;sirenFrequency=620+110*Math.sin(now*Math.PI*1.6);target(siren.frequency,sirenFrequency,now,.08);target(sirenG.gain,sirenTarget,now,.08);}}else if(sirenTarget||sirenJob||sirenSample)silenceSiren(now);}
   const driving=!!pc?.driving,s=driving?Math.min(70,Math.abs(Number(pc.speed)||0)):0;
   let engine=.0001,f1=70,f2=140;const kind=pc?.fuelType==='electric'?'electric':pc?.fuelType==='diesel'?'diesel':'petrol';const hasRecorded=engineField(kind,driving&&!concert,s,now);if(hasRecorded&&driving&&!concert)engine=kind==='electric'?(s>.15?.055+Math.min(.10,s*.003):.0001):.16+Math.min(.24,s*.007);
   if(driving&&!concert&&!hasRecorded){
     const fuel=pc.fuelType;
     if(fuel==='electric'){f1=115+s*18;f2=230+s*32;engine=.004+Math.min(.018,s*.00075)}
     else if(fuel==='diesel'){f1=42+s*6.8;f2=84+s*13;engine=.010+Math.min(.030,s*.00115)}
     else{f1=58+s*9.5;f2=116+s*19;engine=.008+Math.min(.028,s*.00105)}
   }
   const rolling=s>.15&&!concert?Math.min(1,s/.8):0;
   const road=rolling*(isRain?.003+Math.min(.024,s*.0013):.002+Math.min(.022,s*.0011));
   const ambient=concert?.0002:(inside?.003:.009)*(night?.60:1);
   let traffic=0,trafficHz=55,nearestCar=null;if(!inside&&!concert&&!driving){let best=35*35;for(const c of W.cars||[]){if(c.visible===false)continue;const dx=c.position.x-p.x,dz=c.position.z-p.z,d2=dx*dx+dz*dz;if(d2<best&&Math.abs(Number(c.userData?.speedNow)||0)>.3){best=d2;nearestCar=c;trafficHz=45+Math.min(25,Math.abs(Number(c.userData?.speedNow)||0))*4}}if(best<35*35)traffic=.016*(1-Math.sqrt(best)/35);}
   if(fieldBuffer){if(!citySample)citySample=useClip('cityBed',{volume:0,loop:true});if(citySample)target(citySample.gain.gain,inside||concert?.005:(night?.055:.10),now,.22);if(nearestCar&&nearestCar!==lastTraffic&&traffic>.006&&now>=nextTraffic){stopClip(trafficSample);trafficSample=useClip('traffic'+(fieldCounts.traffic%2),{volume:Math.min(.55,traffic*24)});if(trafficSample){fieldCounts.traffic++;lastTraffic=nearestCar;nextTraffic=now+7;}}if(inside||concert||driving){stopClip(trafficSample);trafficSample=null;}if(!nearestCar)lastTraffic=null;if(trafficG)target(trafficG.gain,0,now,.12);}else if(trafficG){target(trafficG.gain,traffic,now,.12);target(trafficOsc.frequency,trafficHz,now,.12)}
   if(musicBus){const level=musicLevel(),param=musicBus.gain;if(lastTargets.get(param)!==level){lastTargets.set(param,level);param.cancelScheduledValues?.(now);if(level===0)param.setValueAtTime(0,now);else param.setTargetAtTime(level,now,.12)}}
   const rain=isRain&&!concert&&settings.sfx>0?(inside?.0050:.019)*(night?.72:1):0;
   if(detailBuffer&&rain>0){if(!rainSample){rainSample=useClip('rain',{volume:0,loop:true});if(rainSample)detailCounts.rain++;}if(rainSample)target(rainSample.gain.gain,(inside?.035:.14)*(night?.72:1),now,.22);}else if(rainSample){stopClip(rainSample);rainSample=null;}
   target(eng1.frequency,f1,now,.06);target(eng2.frequency,f2,now,.06);
   target(engG.gain,engine,now,.08);target(roadG.gain,road,now,.10);
   target(roadFilter.frequency,isRain?1180+s*54:650+s*42,now,.15);
   target(roadFilter.Q,isRain?.63:1.55,now,.17);
   target(ambG.gain,fieldBuffer?ambient*.12:ambient,now,.24);
   target(rainFilter.frequency,inside?1040:1850,now,.18);
   target(rainG.gain,rainSample?0:rain,now,concert?.035:.14);
 });
 window.LuxAudio520=window.LuxAudio530=window.LuxAudio540=window.LuxAudio550=window.LuxAudio560=window.LuxAudio570=window.LuxAudio680=window.LuxAudio710=window.LuxAudio840={unlock,speak,speakService,speakNpc150,npcDuration150,get npcVoice150(){return{bank:npcBank150,loaded:!!npcBuffer150,spoken:npcSpoken150,last:npcLast150,pending:!!npcRequest150,playing:!!voiceSample&&String(voiceSample.key).startsWith('npc150_')&&ctx?.currentTime<voiceUntil}},horn,aiHorn,door,warningBeep,bell,impact,get serviceVoiceState(){return{loaded:!!serviceBuffer,spoken:serviceSpoken}},get emergencySiren117(){return{job:sirenJob,target:sirenTarget,gain:sirenSample?.gain.gain.value??sirenG?.gain.value??0,frequency:sirenFrequency,context:ctx?.state||'not-created',quiet:quiet()}},get detailState(){return{status:detailStatus,loaded:!!detailBuffer,counts:{...detailCounts},siren:sirenSample?.key||null,rain:!!rainSample,sirenGain:sirenSample?.gain.gain.value||0,rainGain:rainSample?.gain.gain.value||0}},get fieldState(){return{status:fieldStatus,loaded:!!fieldBuffer,counts:{...fieldCounts},engine:engineKind,voice:!!voiceSample&&ctx?.currentTime<voiceUntil}},get settings(){return {...settings}},get musicState(){return{status:musicStatus,loaded:!!musicBuffer,playing:!!musicSrc,context:ctx?.state||'not-created',gain:musicBus?.gain.value??0}},get active(){return unlocked&&!muted&&ctx?.state==='running'}}
}})();