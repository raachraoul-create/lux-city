(()=>{let q=setInterval(()=>{if(!window.LuxWorld)return;clearInterval(q);init()},180);
function init(){
 const W=window.LuxWorld,AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
 let ctx,master,noise,unlocked=false,muted=false,opening=false,stepT=0,last={x:W.player.position.x,z:W.player.position.z},eng1,eng2,engG,roadSrc,roadFilter,roadG,ambSrc,ambFilter,ambG,revT=0;
 const compactSound=matchMedia('(orientation:landscape) and (max-height:520px) and (any-pointer:coarse)');
 let btn=document.createElement('button');btn.id='sound840';btn.type='button';btn.style='padding:8px;border-radius:9px;min-height:44px;pointer-events:auto';(document.getElementById('hud')||document.body).appendChild(btn);
 function noiseBuffer(){let b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;return b}
 function tone(f,d=.12,v=.025,type='sine',f2=null){if(!unlocked||muted||document.hidden)return;let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(master);o.start(t);o.stop(t+d+.03)}
 function burst(v=.022,d=.08,lo=700,hi=2200){if(!unlocked||muted||document.hidden)return;let n=ctx.createBufferSource(),bp=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime;n.buffer=noise;bp.type='bandpass';bp.frequency.value=(lo+hi)/2;bp.Q.value=1.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(bp);bp.connect(g);g.connect(master);n.start(t);n.stop(t+d+.02)}
 async function unlock(){if(!ctx){ctx=new AC();ctx.addEventListener?.('statechange',title);master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);noise=noiseBuffer();
   eng1=ctx.createOscillator();eng2=ctx.createOscillator();engG=ctx.createGain();eng1.type='sine';eng2.type='triangle';engG.gain.value=.0001;eng1.connect(engG);eng2.connect(engG);engG.connect(master);eng1.start();eng2.start();
   roadSrc=ctx.createBufferSource();roadSrc.buffer=noise;roadSrc.loop=true;roadFilter=ctx.createBiquadFilter();roadFilter.type='bandpass';roadFilter.frequency.value=850;roadG=ctx.createGain();roadG.gain.value=.0001;roadSrc.connect(roadFilter);roadFilter.connect(roadG);roadG.connect(master);roadSrc.start();
   ambSrc=ctx.createBufferSource();ambSrc.buffer=noise;ambSrc.loop=true;ambFilter=ctx.createBiquadFilter();ambFilter.type='lowpass';ambFilter.frequency.value=420;ambG=ctx.createGain();ambG.gain.value=.006;ambSrc.connect(ambFilter);ambFilter.connect(ambG);ambG.connect(master);ambSrc.start()
 }try{await ctx.resume()}catch{}unlocked=ctx.state==='running';if(unlocked){muted=false;title();mix();tone(490,.12,.014,'sine',615)}}
 function title(){const on=unlocked&&!muted&&ctx?.state==='running';btn.textContent=compactSound.matches?(on?'Ton aus':'Ton an'):(on?'🔊 STADTTON AUS':'🔈 STADTTON STARTEN');btn.setAttribute('aria-pressed',String(on));btn.setAttribute('aria-label',on?'Stadtton ausschalten':'Stadtton einschalten')}
 title();compactSound.addEventListener?.('change',title);
 function mix(){if(master)master.gain.setTargetAtTime(muted||document.hidden?0:.32,ctx.currentTime,.028)}
 btn.onclick=async e=>{e.stopPropagation();if(opening)return;if(!unlocked||ctx?.state!=='running'){opening=true;try{await unlock()}finally{opening=false}}else{muted=!muted;title();mix()}};
 document.addEventListener('visibilitychange',mix);
 function horn(){tone(370,.22,.048,'triangle');setTimeout(()=>tone(465,.20,.032,'triangle'),22)}
 function aiHorn(){tone(330,.16,.022,'triangle')}
 function door(){tone(115,.08,.026,'sine',82);burst(.018,.10,250,900)}
 function warningBeep(){tone(720,.10,.025,'sine')}
 function bell(){tone(920,.13,.022,'sine',1100)}
 function foot(indoor){burst(indoor?.011:.013,indoor?.088:.068,indoor?275:430,indoor?820:1330);tone(indoor?108:119,.057,indoor?.008:.006,'sine',indoor?76:86)}
 function impact(strength=.5){let v=Math.min(.06,.018+strength*.025);tone(72,.15,v,'sine',48);burst(v*.7,.12,120,620)}
 addEventListener('luxcity:car-impact',e=>impact(Math.min(1,(e.detail?.speed||1)/8)));
 W.registerTick(dt=>{if(!unlocked)return;let pc=window.LuxPlayerCar840||window.LuxPlayerCar750||window.LuxPlayerCar710,p=W.player.position,d=Math.hypot(p.x-last.x,p.z-last.z),sp=d/Math.max(dt,.001);last={x:p.x,z:p.z};
   if(!pc?.driving&&sp>.45&&d<2){stepT+=dt;if(stepT>.34){stepT=0;foot(!!(window.LuxHomes520?.inside||window.LuxInteriors530?.inside))}}else stepT=0;
   let g=.0001,f1=70,f2=140,type='sine',road=.0001;if(pc?.driving&&!muted){let s=Math.abs(pc.speed||0),ft=pc.fuelType;if(ft==='electric'){f1=115+s*18;f2=230+s*32;g=.004+Math.min(.018,s*.00075)}else if(ft==='diesel'){f1=42+s*6.8;f2=84+s*13;g=.010+Math.min(.030,s*.00115)}else{f1=58+s*9.5;f2=116+s*19;g=.008+Math.min(.028,s*.00105)}road=.002+Math.min(.026,s*.0011);if(pc.speed<-.35){revT+=dt;if(pc.vehicleType==='van'&&revT>.82){revT=0;tone(760,.12,.018)}}else revT=0}
   eng1.type=type;eng1.frequency.setTargetAtTime(f1,ctx.currentTime,.06);eng2.frequency.setTargetAtTime(f2,ctx.currentTime,.06);engG.gain.setTargetAtTime(muted?.0001:g,ctx.currentTime,.08);roadG.gain.setTargetAtTime(muted?.0001:road,ctx.currentTime,.10);roadFilter.frequency.setTargetAtTime(650+Math.abs(pc?.speed||0)*42,ctx.currentTime,.15);ambG.gain.setTargetAtTime(muted?.0001:(window.LuxConcert11521?.playing?.0002:(window.LuxHomes520?.inside||window.LuxInteriors530?.inside)?.0018:.0038),ctx.currentTime,.25)
 });
 window.LuxAudio520=window.LuxAudio530=window.LuxAudio540=window.LuxAudio550=window.LuxAudio560=window.LuxAudio570=window.LuxAudio680=window.LuxAudio710=window.LuxAudio840={unlock,horn,aiHorn,door,warningBeep,bell,impact,get active(){return unlocked&&!muted&&ctx?.state==='running'}}
}})();