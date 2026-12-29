(()=>{let q=setInterval(()=>{if(!window.LuxWorld)return;clearInterval(q);init()},180);
function init(){
 const W=window.LuxWorld,AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 let ctx,master,noise,unlocked=false,muted=false,opening=false,stepT=0,last={x:W.player.position.x,z:W.player.position.z},eng1,eng2,engG,roadSrc,roadFilter,roadG,ambSrc,ambFilter,ambG,rainFilter,rainG,revT=0,pageAway=false,nextMixAt=0,siren,sirenG,sirenJob=null,sirenTarget=0,sirenFrequency=0,musicBus,musicSrc,musicBuffer,musicTask,musicStatus="bereit",trafficOsc,trafficG;
 const storageKey="luxcity_audio_v140",clamp=v=>Math.max(0,Math.min(100,Number(v)||0));
 let settings={enabled:null,music:45,sfx:100};try{const old=JSON.parse(localStorage.getItem(storageKey)||"null");if(old&&typeof old==="object")settings={enabled:typeof old.enabled==="boolean"?old.enabled:null,music:Number.isFinite(old.music)?clamp(old.music):45,sfx:Number.isFinite(old.sfx)?clamp(old.sfx):100}}catch{}
 muted=settings.enabled===false;
 function save(){try{localStorage.setItem(storageKey,JSON.stringify(settings))}catch{};if(typeof CustomEvent!=="undefined")dispatchEvent(new CustomEvent("luxcity:audio-change"))}
 function musicLevel(){return quiet()||window.LuxConcert11521?.playing?0:.60*settings.music/100}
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
 }try{await ctx.resume()}catch{}unlocked=ctx.state==='running';if(unlocked){muted=false;settings.enabled=true;save();title();mix();startMusic();tone(490,.12,.014,'sine',615)}}
 function title(){const on=unlocked&&!muted&&ctx?.state==='running';btn.textContent=compactSound.matches?(on?'Ton aus':'Ton an'):(on?'🔊 TON AUS':'🔈 TON AN');btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',on?'Musik und Stadtton ausschalten':'Musik und Stadtton einschalten');if(status)status.textContent=on?(settings.music===0?'Musik stumm':'Stadtmusik '+musicStatus):'Ton ausgeschaltet. Tippe auf Ton an.'}
 title();compactSound.addEventListener?.('change',title);
 function silenceSiren(now){if(!sirenG)return;sirenG.gain.cancelScheduledValues?.(now);sirenG.gain.setValueAtTime(0,now);lastTargets.delete(sirenG.gain);sirenTarget=0;sirenJob=null;}
 function mix(){
   if(!master)return;
   const now=ctx.currentTime;
   master.gain.cancelScheduledValues?.(now);
   if(pageAway||document.hidden){
     // A page may be frozen immediately after pagehide. Do not rely on a future frame.
     master.gain.setValueAtTime(0,now);if(musicBus){musicBus.gain.cancelScheduledValues?.(now);musicBus.gain.setValueAtTime(0,now);lastTargets.delete(musicBus.gain);}
   }else{const level=muted?0:.32*settings.sfx/100;if(level===0)master.gain.setValueAtTime(0,now);else master.gain.setTargetAtTime(level,now,.028);if(musicBus){musicBus.gain.cancelScheduledValues?.(now);const music=musicLevel();if(music===0)musicBus.gain.setValueAtTime(0,now);else musicBus.gain.setTargetAtTime(music,now,.06);lastTargets.delete(musicBus.gain);}if(unlocked&&!quiet()&&settings.music>0)startMusic();}
   if(quiet())silenceSiren(now);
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
 function horn(){tone(370,.22,.048,'triangle');setTimeout(()=>tone(465,.20,.032,'triangle'),22)}
 function aiHorn(){tone(330,.16,.022,'triangle')}
 function door(){tone(115,.08,.026,'sine',82);burst(.018,.10,250,900)}
 function warningBeep(){tone(720,.10,.025,'sine')}
 function bell(){tone(920,.13,.022,'sine',1100)}
 function foot(indoor){burst(indoor?.020:.028,indoor?.088:.068,indoor?275:430,indoor?820:1330);tone(indoor?108:119,.057,indoor?.012:.011,'sine',indoor?76:86)}
 function impact(strength=.5){let v=Math.min(.06,.018+strength*.025);tone(72,.15,v,'sine',48);burst(v*.7,.12,120,620)}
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
   if(sirenG){if(closest&&closestDistance<75){sirenJob=closest.job;sirenTarget=.053*Math.pow(Math.max(0,1-closestDistance/75),1.6)*(inside?.24:1)*(concert?.35:1);sirenFrequency=620+110*Math.sin(now*Math.PI*1.6);target(siren.frequency,sirenFrequency,now,.08);target(sirenG.gain,sirenTarget,now,.08);}else if(sirenTarget||sirenJob)silenceSiren(now);}
   const driving=!!pc?.driving,s=driving?Math.min(70,Math.abs(Number(pc.speed)||0)):0;
   let engine=.0001,f1=70,f2=140;
   if(driving&&!concert){
     const fuel=pc.fuelType;
     if(fuel==='electric'){f1=115+s*18;f2=230+s*32;engine=.004+Math.min(.018,s*.00075)}
     else if(fuel==='diesel'){f1=42+s*6.8;f2=84+s*13;engine=.010+Math.min(.030,s*.00115)}
     else{f1=58+s*9.5;f2=116+s*19;engine=.008+Math.min(.028,s*.00105)}
   }
   const rolling=s>.15&&!concert?Math.min(1,s/.8):0;
   const road=rolling*(isRain?.003+Math.min(.024,s*.0013):.002+Math.min(.022,s*.0011));
   const ambient=concert?.0002:(inside?.003:.009)*(night?.60:1);
   let traffic=0,trafficHz=55;if(!inside&&!concert&&!driving){let best=35*35;for(const c of W.cars||[]){if(c.visible===false)continue;const dx=c.position.x-p.x,dz=c.position.z-p.z,d2=dx*dx+dz*dz;if(d2<best&&Math.abs(Number(c.userData?.speedNow)||0)>.3){best=d2;trafficHz=45+Math.min(25,Math.abs(Number(c.userData?.speedNow)||0))*4}}if(best<35*35)traffic=.016*(1-Math.sqrt(best)/35);}
   if(trafficG){target(trafficG.gain,traffic,now,.12);target(trafficOsc.frequency,trafficHz,now,.12)}
   if(musicBus){const level=musicLevel(),param=musicBus.gain;if(lastTargets.get(param)!==level){lastTargets.set(param,level);param.cancelScheduledValues?.(now);if(level===0)param.setValueAtTime(0,now);else param.setTargetAtTime(level,now,.12)}}
   const rain=isRain&&!concert?(inside?.0050:.019)*(night?.72:1):0;
   target(eng1.frequency,f1,now,.06);target(eng2.frequency,f2,now,.06);
   target(engG.gain,engine,now,.08);target(roadG.gain,road,now,.10);
   target(roadFilter.frequency,isRain?1180+s*54:650+s*42,now,.15);
   target(roadFilter.Q,isRain?.63:1.55,now,.17);
   target(ambG.gain,ambient,now,.24);
   target(rainFilter.frequency,inside?1040:1850,now,.18);
   target(rainG.gain,rain,now,concert?.035:.14);
 });
 window.LuxAudio520=window.LuxAudio530=window.LuxAudio540=window.LuxAudio550=window.LuxAudio560=window.LuxAudio570=window.LuxAudio680=window.LuxAudio710=window.LuxAudio840={unlock,horn,aiHorn,door,warningBeep,bell,impact,get emergencySiren117(){return{job:sirenJob,target:sirenTarget,gain:sirenG?.gain.value??0,frequency:sirenFrequency,context:ctx?.state||'not-created',quiet:quiet()}},get settings(){return {...settings}},get musicState(){return{status:musicStatus,loaded:!!musicBuffer,playing:!!musicSrc,context:ctx?.state||'not-created',gain:musicBus?.gain.value??0}},get active(){return unlocked&&!muted&&ctx?.state==='running'}}
}})();