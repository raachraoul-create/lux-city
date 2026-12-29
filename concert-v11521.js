import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
import {concertTracks,createConcertSamples} from './concert-sound-v11521.js?b=20261218';
const timer=setInterval(()=>{
 const W=window.LuxWorld,I=window.LuxInteriors530;
 if(!W?.scene||!I?.groups?.colosseum)return;
 clearInterval(timer);init(W,I);
},220);
function init(W,I){
 const stage=new T.Group();stage.name='LuxConcertStage11521';I.groups.colosseum.add(stage);
 const dark=new T.MeshStandardMaterial({color:0x171b28,roughness:.67,metalness:.18});
 const frame=new T.MeshStandardMaterial({color:0x354354,roughness:.36,metalness:.46});
 const cap=new T.MeshStandardMaterial({color:0x243b51,roughness:.62,metalness:.18});
 const sets=[[0x52cbe9,0x9be8ed,0xffc97e],[0x777bff,0xfd8fdf,0x73ddfc],[0xffb66b,0xf982a9,0xffdf9a],[0x5fe5ae,0x88c2ff,0xd4f5b5]];
 const leds=sets[0].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.70,roughness:.50}));
 const make=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);stage.add(a);return a};
 const box=(w,h,d,m,x,y,z)=>make(new T.BoxGeometry(w,h,d),m,x,y,z);
 box(8.7,.19,3.2,dark,0,.40,-5.7);
 box(8.55,.038,.06,leds[0],0,.46,-4.075);
 const screen=document.createElement('canvas');screen.width=768;screen.height=320;const ctx2=screen.getContext('2d');
 const screenMap=new T.CanvasTexture(screen);screenMap.colorSpace=T.SRGBColorSpace;
 box(6.6,2.77,.25,frame,0,2.35,-7.21);
 make(new T.PlaneGeometry(6.2,2.58),new T.MeshBasicMaterial({map:screenMap,toneMapped:false}),0,2.36,-7.066);
 box(9.15,.18,.22,frame,0,4.14,-7.06);
 for(const side of [-1,1]){
  const x=side*4.35;
  box(.16,3.7,.17,frame,x,2.33,-7.09);
  box(.85,1.48,.65,dark,x,.98,-6.18);
  for(const y of [.65,1.27]){
   const cone=make(new T.CylinderGeometry(.235,.235,.047,16),cap,x,y,-5.832);cone.rotation.x=Math.PI/2;
  }
  for(let i=0;i<3;i++)box(.22,.16,.22,leds[(i+(side>0?1:0))%3],side*(1.9+i*.79),3.99,-6.91);
  box(.10,1.72,.10,leds[side>0?2:1],side*3.46,2.36,-6.98);
 }
 box(2.07,.75,.73,cap,0,.895,-6.18);
 box(1.95,.072,.67,frame,0,1.30,-6.16);
 box(1.72,.026,.07,leds[1],0,1.02,-5.80);
 // Readable, soft stage colours without adding shadow-casting lights.
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=64;
 const glowPaint=glowCanvas.getContext('2d'),rad=glowPaint.createRadialGradient(32,32,1,32,32,31);
 rad.addColorStop(0,'rgba(255,255,255,.92)');rad.addColorStop(.46,'rgba(255,255,255,.48)');rad.addColorStop(1,'rgba(255,255,255,0)');
 glowPaint.fillStyle=rad;glowPaint.fillRect(0,0,64,64);
 const glowMap=new T.CanvasTexture(glowCanvas),pools=[];
 for(const [x,z,c] of [[-2.55,-4.70,0x6ab8ff],[2.55,-4.70,0xca9aff],[0,-5.25,0xffb57e]]){
  const material=new T.MeshBasicMaterial({map:glowMap,color:c,transparent:true,opacity:.31,depthWrite:false,blending:T.AdditiveBlending});
  const m=make(new T.PlaneGeometry(3.1,2.0),material,x,.51,z);m.rotation.x=-Math.PI/2;pools.push(material);
 }
 for(const sx of[-1,1]){
  box(.062,.065,1.28,leds[sx>0?2:0],sx*4.29,.50,-5.08);
  box(1.7,.06,.055,leds[1],sx*2.7,.475,-4.075);
 }

 const panel=document.createElement('section');panel.id='luxConcert11521';panel.hidden=true;
 panel.innerHTML='<div class="concert-top"><button type="button" class="concert-list" aria-expanded="false">Konzertprogramm</button><button type="button" class="concert-play" aria-pressed="false">Ton starten</button><button type="button" class="concert-next" aria-label="Nächster Titel" title="Nächster Titel">»</button></div><div class="concert-more" hidden><label>Leise <input type="range" min="0" max="100" value="45" aria-label="Konzertlautstärke"> Laut</label><ol></ol></div><div class="concert-status" role="status"></div>';
 const css=document.createElement('style');css.textContent=`
 #luxConcert11521{position:fixed;z-index:61;top:calc(env(safe-area-inset-top) + 99px);left:50%;transform:translateX(-50%);width:min(360px,calc(100vw - 28px));box-sizing:border-box;padding:8px;color:#f5f8ff;background:#121a2cf2;border:1px solid #838ec9;border-radius:12px;font:14px/1.35 Arial;box-shadow:0 6px 24px #0007}
 #luxConcert11521[hidden],#luxConcert11521 [hidden]{display:none!important}
 #luxConcert11521 button{min-height:44px;background:#293957;color:#fff;border:1px solid #8a9cd0;border-radius:7px;padding:5px 9px;cursor:pointer}
 #luxConcert11521 .concert-next{min-width:44px;font-size:19px}
 #luxConcert11521 button[aria-current="true"]{background:#46558a;border-color:#dbd9ff}
 #luxConcert11521 .concert-top{display:flex;justify-content:space-between;gap:6px}
 #luxConcert11521 .concert-more{max-height:min(28vh,175px);overflow:auto;margin-top:6px}
 #luxConcert11521 .concert-more label{display:flex;align-items:center;justify-content:center;gap:8px}
 #luxConcert11521 ol{margin:4px 0;padding-left:22px}
 #luxConcert11521 li{margin-top:4px}
 #luxConcert11521 li button{display:block;width:100%;text-align:left}
 #luxConcert11521 .concert-status{padding-top:4px;line-height:1.2;color:#dce7ff}
 @media(max-height:460px) and (orientation:landscape){#luxConcert11521{top:calc(env(safe-area-inset-top) + 52px);width:min(330px,55vw)}#luxConcert11521 .concert-more{max-height:36vh}}`;
 document.head.append(css);document.body.append(panel);
 const list=panel.querySelector('.concert-list'),play=panel.querySelector('.concert-play'),
 next=panel.querySelector('.concert-next'),more=panel.querySelector('.concert-more'),status=panel.querySelector('.concert-status'),
 ol=panel.querySelector('ol'),slider=panel.querySelector('input');
 let selected=0,playing=false,starting=false,attempt=0,clock=0,context,bus,current=null;
 const volumeKey='luxConcertVolumeV1';
 function readVolume(){try{const saved=localStorage.getItem(volumeKey);if(saved&&/^\d{1,3}$/.test(saved))return Math.min(100,Number(saved))}catch{}return 45}
 slider.value=String(readVolume());
 const buffers=new Map();
 function inside(){return I.inside==='colosseum'&&document.body.classList.contains('game-ready')&&!document.hidden}
 function paint(){
  const track=concertTracks[selected],x=ctx2;
  const g=x.createLinearGradient(0,0,768,320);g.addColorStop(0,'#141a36');g.addColorStop(1,['#205377','#573785','#62374a','#245345'][selected]);
  x.fillStyle=g;x.fillRect(0,0,768,320);
  x.fillStyle='#badff3';x.font='bold 34px Arial';x.textAlign='center';x.fillText(playing?'LUX COLOSSEUM  •  LIVE':'LUX COLOSSEUM  •  BEREIT',384,65);
  x.fillStyle='#f8f6ff';x.font='bold 58px Arial';x.fillText(track.name,384,151,688);
  x.fillStyle='#d8dfff';x.font='bold 28px Arial';x.fillText(track.style,384,193);
  x.font='bold 30px Arial';x.fillText('Danach: '+concertTracks[(selected+1)%concertTracks.length].name,384,251,696);
  x.fillStyle=['#70e1ff','#d7a9ff','#ffc994','#a5efc2'][selected];x.fillRect(200,274,368,5);
  for(let i=0;i<leds.length;i++){leds[i].color.setHex(sets[selected][i]);leds[i].emissive.setHex(sets[selected][i]);pools[i].color.setHex(sets[selected][i])}
  screenMap.needsUpdate=true;
 }
 let lastScreen='';
 function present(message){
  const screenState=selected+':'+playing;
  if(screenState!==lastScreen){lastScreen=screenState;paint()}
  play.textContent=playing||starting?'Ton stoppen':'Ton starten';play.setAttribute('aria-pressed',String(playing));
  status.textContent=message||((playing?'Spielt: ':'Bereit: ')+concertTracks[selected].name+' · Danach: '+concertTracks[(selected+1)%concertTracks.length].name);
  [...ol.children].forEach((li,i)=>li.firstChild.setAttribute('aria-current',String(i===selected)));
 }
 function stop(){
  attempt++;starting=false;
  if(current&&context){
   const {source,gain}=current,t=context.currentTime;current=null;
   gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.024);
   try{source.stop(t+.13)}catch{}
  }
  playing=false;present();
 }
 function volume(){if(bus){const amount=Math.max(0,Math.min(1,Number(slider.value)/100));const mix=window.LuxAudio840?.settings,city=mix?.enabled===false?0:(mix?.music??100)/100;bus.gain.setTargetAtTime(2.3*amount*city,context.currentTime,.025)}}
 function saveVolume(){try{localStorage.setItem(volumeKey,slider.value)}catch{}}
 async function start(){
  if(!inside())return;
  stop();starting=true;present();const token=attempt,index=selected;
  try{
   if(!context){
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('unsupported');
    context=new AC();bus=context.createGain();bus.gain.value=0;
    const low=context.createBiquadFilter();low.type='lowpass';low.frequency.value=3100;low.Q.value=.28;
    const limit=context.createDynamicsCompressor();limit.threshold.value=-16;limit.knee.value=9;limit.ratio.value=5;
    bus.connect(low);low.connect(limit);limit.connect(context.destination);
   }
   await context.resume();
   if(token!==attempt||!inside())return;
   if(context.state!=='running')throw Error('not running');
   if(!buffers.has(index)){
    const pcm=createConcertSamples(index),b=context.createBuffer(1,pcm.length,24000);b.copyToChannel(pcm,0);buffers.set(index,b);
   }
   const source=context.createBufferSource(),gain=context.createGain(),t=context.currentTime;
   source.buffer=buffers.get(index);source.loop=true;gain.gain.value=0;source.connect(gain);gain.connect(bus);
   source.onended=()=>{source.disconnect();gain.disconnect()};
   source.start(t);gain.gain.setTargetAtTime(1,t,.09);current={source,gain};
   volume();starting=false;playing=true;present();
  }catch{if(token===attempt){starting=false;present('Ton konnte nicht starten. Bitte erneut antippen.')}}
 }
 function select(i){if(i===selected)return;const was=playing||starting;selected=i;if(was)start();else present()}
 concertTracks.forEach((track,i)=>{
  const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.textContent=track.name+' · '+track.style;
  b.onclick=()=>select(i);li.append(b);ol.append(li);
 });
 list.onclick=()=>{more.hidden=!more.hidden;list.setAttribute('aria-expanded',String(!more.hidden))};
 next.onclick=()=>select((selected+1)%concertTracks.length);
 play.onclick=()=>playing||starting?stop():start();slider.oninput=()=>{volume();saveVolume()};
 function check(){
  const show=inside();if(panel.hidden===show)panel.hidden=!show;
  if(!show&&(playing||starting))stop();
  if(!show&&!more.hidden){more.hidden=true;list.setAttribute('aria-expanded','false')}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();check()});
 addEventListener('luxcity:audio-change',volume);
 setInterval(check,110);
 W.registerTick?.(dt=>{
  if(!inside())return;clock+=dt;
  for(let i=0;i<leds.length;i++){leds[i].emissiveIntensity=(playing?.95:.53)+.22*Math.cos(clock*.82+i*1.6);pools[i].opacity=(playing?.48:.31)+.07*Math.cos(clock*.59+i*1.8)}
 });
 present();check();
 window.LuxConcert11521={stage,tracks:concertTracks.length,get playing(){return playing},get selected(){return selected}};
}
