// Original procedural arrangements. Mono, no remote media, sound files or voices.
export const concertTracks=[
 {name:'Ankommen',style:'Warm-up · weich und ruhig',bpm:88,progression:[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],melody:[72,76,79,76,74,72,69,67],trim:.84},
 {name:'Lichter von Lëtzebuerg',style:'Hauptset · leichter Groove',bpm:112,progression:[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],melody:[76,79,81,79,77,76,74,72],trim:1},
 {name:'Heemwee',style:'Ausklang · sanft und luftig',bpm:76,progression:[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,60]],melody:[77,81,79,77,74,72,70,69],trim:.77},
 {name:'Beckericher Nuecht',style:'Zugabe · warme Tasten und sanfter Bass',bpm:96,progression:[[45,52,55,59],[41,48,52,55],[48,55,59,64],[43,50,53,57]],melody:[71,74,76,79,76,74,72,69],trim:.86}
];
const tau=2*Math.PI,hz=n=>440*2**((n-69)/12);
export function createConcertSamples(index,rate=24000){
 const track=concertTracks[index];if(!track||!Number.isInteger(rate)||rate<8000||rate>48000)throw RangeError('concert format');
 const beat=60/track.bpm,bars=8,bar=4*beat,N=Math.round(bars*bar*rate),out=new Float32Array(N);
 const bass=track.progression.map(p=>hz(p[0]-12)),lead=track.melody.map(hz);
 const pads=track.progression.map(p=>p.slice(1).map(hz));
 for(let b=0;b<bars;b++){
  const start=Math.round(b*bar*rate),stop=Math.min(N,Math.round((b+1)*bar*rate)),c=b%4;
  for(let i=start;i<stop;i++){
   const t=(i-start)/rate,k=Math.floor(t/beat),u=t-k*beat;
   const soft=Math.min(1,t/.09,(bar-t)/.11);
   const p=pads[c], pad=(Math.sin(tau*p[0]*t)+.72*Math.sin(tau*p[1]*t)+.54*Math.sin(tau*p[2]*t))*.018*soft;
   const bassEnv=Math.min(1,u/.025)*Math.exp(-u*(index===1?4.6:5.5));
   const low=(Math.sin(tau*bass[c]*u)+.14*Math.sin(tau*bass[c]*2*u))*.044*bassEnv;
   const play=k===0||k===2||((index===1||index===3)&&k===3),fn=lead[(b+k)%lead.length];
   const leadEnv=play?Math.min(u/.024,1)*Math.exp(-u*6.4)*Math.min(1,(beat-u)/.035):0;
   const bell=(Math.sin(tau*fn*u)+.25*Math.sin(tau*fn*2*u)+.09*Math.sin(tau*fn*3*u))*.024*leadEnv;
   const kick=index===1&&(k===0||k===2)?Math.sin(tau*(49*u+2.9*(1-Math.exp(-u*26))))*.028*Math.min(1,u/.006)*Math.exp(-u*20):0;
   const loopFade=Math.min(1,i/(rate*.035),(N-1-i)/(rate*.035));
   const syncBeat=t/beat-.55, syncAge=(syncBeat-Math.floor(syncBeat))*beat;
   const chime=index===3&&syncBeat>=0?(Math.sin(tau*p[(k+b)%3]*2*syncAge)+.20*Math.sin(tau*p[(k+b)%3]*4*syncAge))*.020*Math.min(1,syncAge/.014)*Math.exp(-syncAge*10):0;
   out[i]=(pad+low+bell+kick+chime)*track.trim*loopFade;
  }
 }
 return out;
}
