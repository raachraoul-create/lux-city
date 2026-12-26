const assert=require('node:assert/strict');
(async()=>{
 const T=await import('three'),{FINISHES,residentialPixels,metreUV,residentialMaterialBank,finishChoice,roofChoice}=await import('../residential-materials-v11589.js');
 const kinds=Object.keys(FINISHES);assert.equal(kinds.length,8);
 for(const k of kinds){
  const a=residentialPixels(k),b=residentialPixels(k);assert.deepEqual(a.color,b.color);assert.deepEqual(a.height,b.height);
  assert.equal(a.color.length,256*256*4);assert.equal(a.height.length,a.color.length);
  assert(a.color.some((v,i)=>i%4!==3&&v<(k==='plaster'?230:150)));
  for(let i=3;i<a.color.length;i+=4)assert.equal(a.color[i],255);
 }
 const brick=residentialPixels('brick');assert(brick.color.some((v,i)=>i%4===0&&v-brick.color[i+1]>20),'actual red-brown brick color');
 const geo=new T.BoxGeometry(8,4,6),old=geo.attributes.position.array.slice();metreUV(T,geo,'plaster');assert.deepEqual(old,geo.attributes.position.array);
 const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;let compared=0;
 for(let a=0;a<p.count;a++)for(let b=a+1;b<p.count;b++){
  if(Math.abs(n.getX(a)-n.getX(b))+Math.abs(n.getY(a)-n.getY(b))+Math.abs(n.getZ(a)-n.getZ(b))>.01)continue;
  const meters=Math.hypot(p.getX(a)-p.getX(b),p.getY(a)-p.getY(b),p.getZ(a)-p.getZ(b)),tex=Math.hypot(uv.getX(a)-uv.getX(b),uv.getY(a)-uv.getY(b));
  if(meters>.01){assert(Math.abs(meters-tex*2)<.00001);compared++}
 }
 assert(compared>10);
 for(const mobile of[false,true]){
  const bank=residentialMaterialBank(T,mobile,2);for(let i=0;i<80;i++)bank.assign(i%4,i);const one=bank.get({kind:'brick',color:0xb7755e}),two=bank.get({kind:'brick',color:0xb7755e});assert.equal(one,two);
  const a=bank.get({kind:'plaster',color:0xddccbb}),b=bank.get({kind:'plaster',color:0xeeeeee});assert.equal(a.map,b.map);
  assert.equal(!!a.bumpMap,!mobile);assert(bank.report().uniqueSurfaceMaps<=8);assert.equal(bank.report().uniqueBumpMaps,mobile?0:bank.report().uniqueSurfaceMaps);
 }
 console.log('Original deterministic surface textures, metric UVs, shared material identity and mobile budget PASS');
})().catch(e=>{console.error(e);process.exit(1)});
