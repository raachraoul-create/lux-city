const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
 const inline=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
 const roadHelper=inline(read('road-geometry-v1153.js'));
 const {roadProjection}=await import(roadHelper);
 const {curbPuddles,rippleRadius,fallbackPuddles}=await import(inline(read('puddle-layout-v11526.js').replace('./road-geometry-v1153.js',roadHelper)));
 assert.equal(curbPuddles(null),null);
 assert.equal(fallbackPuddles.length,4);
 const roadPaths=[
  {name:'hauptstrasse',width:9.4,pts:[[2,-70],[0,-40],[0,-17],[1,17],[-1,39],[-2,68]]},
  {name:'weststrasse',width:8.8,pts:[[-132,-35],[-128,-8],[-125,25],[-122,45],[-121,73]]},
  {name:'suedallee',width:9,pts:[[-81,-130],[-15,-128],[26,-133],[59,-133],[79,-129]]},
 ];
 const junctions=[[0,-34],[2,18]];
 const placements=curbPuddles({roadPaths,junctions});
 assert.equal(placements.length,4);
 for(const p of placements){
  assert(p&&junctions.every(([x,z])=>Math.hypot(p.x-x,p.z-z)>16));
  const road=roadPaths.find(x=>x.name===p.road);
  for(let i=0;i<36;i++){
   const a=i/36*2*Math.PI,r=rippleRadius(a);
   assert(r>0&&r<=1);
   const cx=Math.cos(a)*r*p.length,cy=Math.sin(a)*r*p.width;
   const x=p.x+cx*Math.cos(p.yaw)-cy*Math.sin(p.yaw);
   const z=p.z-cx*Math.sin(p.yaw)-cy*Math.cos(p.yaw);
   assert(Math.sqrt(roadProjection(road.pts,x,z).d2)<road.width/2);
  }
 }
 const weather=read('weather-v770.js');
 assert(weather.includes("roadGrip(){return state==='snow'?.58:state==='rain'?.76:state==='fog'?.82:1}"));
 assert(weather.includes('new T.CircleGeometry(1,18)'));
 assert(weather.includes("T.Float32BufferAttribute(waterAlpha,4)"));
 console.log('PASS four curved curb footprints inside the carriageways, clear of junctions; no model count increase or weather grip changes');
})().catch(error=>{console.error(error);process.exitCode=1});
