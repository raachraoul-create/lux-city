import {attachResidentialBoundary,installResidentialBoundaryLOD} from './residential-boundary-v11590.js';
import {houseSlot,reconcileHouseOverlays} from './house-overlay-v11588.js';
import {installGraphicsRecovery} from './graphics-recovery-v11545.js';
import {batchStaticDetails} from './static-detail-batch-v1156.js';
import {rendererSizer} from './renderer-size-v115137.js';
import {installRenderBudget} from './render-budget-v1232.js?b=20270101v168';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
// Do not allocate a WebGL context or build the city behind the login screen.
await new Promise(resolve=>{
  if(document.body.classList.contains('game-ready')){resolve();return}
  const observer=new MutationObserver(()=>{
    if(document.body.classList.contains('game-ready')){observer.disconnect();resolve()}
  });
  observer.observe(document.body,{attributes:true,attributeFilter:['class']});
});
const perfMobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
const c=document.getElementById('game');
let handleInterrupted=()=>{},handleRestored=()=>{};
const graphicsRecovery=installGraphicsRecovery(c,{
 onInterrupted:()=>handleInterrupted(),
 onRestored:()=>handleRestored(),
});
let r;
try{r=new T.WebGLRenderer({canvas:c,antialias:true,powerPreference:'high-performance'});}
catch(error){graphicsRecovery.unavailable();throw error}
const resizeRenderer=rendererSizer(r,T);resizeRenderer(innerWidth,innerHeight,Math.min(devicePixelRatio||1,perfMobile?.88:.84),true);r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;r.shadowMap.enabled=false;r.shadowMap.type=T.PCFSoftShadowMap;const s=new T.Scene();s.background=new T.Color(0xa8c9df);s.fog=new T.Fog(0xa8c9df,300,760);const cam=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,1000);s.add(new T.HemisphereLight(0xeaf5ff,0x52623e,1.55));const sun=new T.DirectionalLight(0xfff0ce,2.15);sun.position.set(120,190,70);sun.castShadow=false;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-240;sun.shadow.camera.right=240;sun.shadow.camera.top=240;sun.shadow.camera.bottom=-240;sun.shadow.bias=-.00035;s.add(sun);const M=(x,a=.7,b=.03)=>new T.MeshStandardMaterial({color:x,roughness:a,metalness:b});function A(g,m,x,y,z,p=s){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}let gr=A(new T.PlaneGeometry(1000,1000),M(0x709653),0,0,0);gr.rotation.x=-Math.PI/2;
const roads=[];function road(x,z,w,l,rot=0){let q=A(new T.BoxGeometry(w,.1,l),M(0x3d4245),x,.05,z);q.rotation.y=rot;roads.push({x,z,w:rot?w:l,l:rot?l:w,rot,mesh:q})}road(0,0,15,700);road(-125,0,11,480);road(125,0,11,480);road(0,135,11,360,Math.PI/2);road(0,-135,11,360,Math.PI/2);
function onRoad(x,z,pad=9){return Math.abs(x)<7.5+pad||Math.abs(x+125)<5.5+pad&&Math.abs(z)<240+pad||Math.abs(x-125)<5.5+pad&&Math.abs(z)<240+pad||Math.abs(z-135)<5.5+pad&&Math.abs(x)<180+pad||Math.abs(z+135)<5.5+pad&&Math.abs(x)<180+pad}
const obstacles=[];const wall=[0xe1d4c1,0xd8d8d0,0xcbd8d2,0xe5c9b9,0xd4c6b5];const houseSites=[],reservedSites=[[-92,-92,24],[91,-91,25],[-91,91,25],[91,91,31],[-92,218,32],[92,218,35],[-92,-218,34],[92,-218,29],[210,92,37],[210,-92,34],[-210,-92,38],[-108,-15,24],[-88,42,23],[-143,63,25],[-150,20,25],[-165,38,18],[-176,55,18],[-190,72,18],[220,135,35],[160,205,34]];
function nearestRoad(x,z){let best=null;for(let r of roads){let hx=r.l/2,hz=r.w/2,px=Math.max(r.x-hx,Math.min(r.x+hx,x)),pz=Math.max(r.z-hz,Math.min(r.z+hz,z)),dist=Math.hypot(px-x,pz-z);if(!best||dist<best.d)best={road:r,px,pz,d:dist}}return best}
let baseHouseBatches=0;
function house(x,z,i){if(onRoad(x,z,12)||reservedSites.some(q=>Math.hypot(x-q[0],z-q[1])<q[2])||houseSites.some(q=>Math.hypot(x-q.x,z-q.z)<20))return;let g=new T.Group(),w=11+(i%4)*1.7,d=9+(i%3)*1.6,h=6.5+(i%4)*.7,style=i%4,colors=[0xe3d1bd,0xc8d7cb,0xd9c6b8,0xd8d3c2,0xc6d0dc,0xe1c7b2],trim=[0x6a4636,0x4e5b4a,0x655e56,0x755241];const site={x,z,w,d,h,style,rot:0},slots=(slot,p)=>houseSlot(T,g,site,slot,p,"base");const entry=slots("door",10),windows=slots("windows",10),rearSides=slots("side-rear-windows",10),walk=slots("path",10),gate=slots("front-fence",100);A(new T.BoxGeometry(w,h,d),M(colors[i%colors.length]),0,h/2,0,g);A(new T.BoxGeometry(w+.12,.42,d+.12),M(0x8d8579),0,.22,0,g);if(style===2){A(new T.BoxGeometry(w+.5,.45,d+.5),M(0x45484a),0,h+.2,0,g)}else{let roof=A(new T.ConeGeometry(Math.max(w,d)*.72,style===1?3.6:4.6,4),M(style===3?0x514943:(i%2?0x693d32:0x774c3a)),0,h+(style===1?1.8:2.25),0,g);roof.rotation.y=Math.PI/4;roof.userData.luxLegacyHip=true}A(new T.BoxGeometry(1.65,2.65,.24),M(trim[i%trim.length]),0,1.33,d/2+.13,entry);let glass=M(0x8bbbd0,.18,.08);for(let yy of[2.1,4.35]){for(let xx of[-w*.29,w*.29]){A(new T.BoxGeometry(1.8,1.35,.14),glass,xx,yy,d/2+.1,windows);A(new T.BoxGeometry(1.8,1.35,.14),glass,xx,yy,-d/2-.1,rearSides)}for(let zz of[-d*.26,d*.26]){A(new T.BoxGeometry(.14,1.35,1.65),glass,w/2+.1,yy,zz,rearSides);A(new T.BoxGeometry(.14,1.35,1.65),glass,-w/2-.1,yy,zz,rearSides)}}if(i%3!==1){let ch=A(new T.BoxGeometry(.7,2.2,.8),M(i%2?0x7f6251:0x8d8172),w*.28,h+1.1,-d*.2,g);A(new T.BoxGeometry(.85,.16,.95),M(0x4b4b49),w*.28,h+2.22,-d*.2,g)}
for(let xx of[-w*.29,w*.29])A(new T.BoxGeometry(2.05,.12,.28),M(0xe8e1d6),xx,1.45,d/2+.22,windows);
let nr=nearestRoad(x,z),rot=Math.atan2(nr.px-x,nr.pz-z);g.rotation.y=rot;A(new T.BoxGeometry(3.1,.12,2.3),M(0xb9b1a5),0,.07,d/2+1.25,walk);if(i%2===0){for(let sx of[-1,1]){A(new T.BoxGeometry(.65,.65,.65),M(0x47743d),sx*2.15,.36,d/2+1.75,g)}}if(i%4===0){const mailbox=slots("mailbox",10);A(new T.CylinderGeometry(.11,.15,1.05,8),M(0x4c4c4b),2.7,.53,d/2+2.1,mailbox);A(new T.BoxGeometry(.55,.38,.34),M(0x31465b),2.7,1.08,d/2+2.1,mailbox)}attachResidentialBoundary(T,g,gate,site,i,perfMobile);baseHouseBatches+=batchStaticDetails(T,rearSides);baseHouseBatches+=batchStaticDetails(T,g);g.position.set(x,0,z);s.add(g);site.rot=rot;site.legacyHip=g.children.find(node=>node.userData.luxLegacyHip);houseSites.push(site);reconcileHouseOverlays(site);obstacles.push({x,z,r:Math.max(w,d)*.57,legacyHouse:true});let fx=Math.sin(rot),fz=Math.cos(rot),frontX=x+fx*(d/2+.45),frontZ=z+fz*(d/2+.45),endX=nr.px,endZ=nr.pz,len=Math.hypot(endX-frontX,endZ-frontZ);if(len>.5){let drv=A(new T.BoxGeometry(4.2,.075,len),M(0x34393c,.94,.01),(frontX+endX)/2,.065,(frontZ+endZ)/2);drv.rotation.y=Math.atan2(endX-frontX,endZ-frontZ);drv.receiveShadow=true;drv.userData.residentialAccess=true}}
let hi=0;for(let z=-300;z<=300;z+=30){house(-45-(hi%3)*15,z,hi++);house(45+(hi%3)*15,z,hi++)}for(let x=-285;x<=285;x+=32){house(x,178+(hi%2)*16,hi++);house(x,-178-(hi%2)*16,hi++)}
function person(shirt=0x365f86,pants=0x263746){let g=new T.Group();A(new T.BoxGeometry(.55,.38,.34),M(pants),0,1.15,0,g);A(new T.CylinderGeometry(.34,.45,1.15,12),M(shirt),0,1.72,0,g);A(new T.SphereGeometry(.31,18,14),M(0xc58c66),0,2.68,0,g);let L={arms:[],legs:[]};for(let sx of[-1,1]){let sh=new T.Group();sh.position.set(sx*.48,2.05,0);g.add(sh);A(new T.CylinderGeometry(.095,.085,.82,9),M(0xc58c66),0,-.38,0,sh);L.arms.push(sh);let hip=new T.Group();hip.position.set(sx*.2,1.08,0);g.add(hip);A(new T.CylinderGeometry(.11,.095,.92,9),M(pants),0,-.43,0,hip);A(new T.BoxGeometry(.27,.16,.48),M(0xf1f1ed),0,-.91,.09,hip);L.legs.push(hip)}g.userData.limbs=L;return g}const player=person();player.position.set(0,0,25);s.add(player);const npcs=[];for(let i=0;i<24;i++){let p=person([0x824d45,0x476b4c,0x4a6689,0x856f43][i%4]);p.position.set(-105+(i%8)*30,0,55+Math.floor(i/8)*48);p.userData.phase=i*.7;p.userData.baseZ=p.position.z;p.userData.dir=i%2?1:-1;npcs.push(p);s.add(p)}
function vehicle(x,z,col,van=false){let g=new T.Group();A(new T.BoxGeometry(van?2.45:2.1,van?1.55:.72,van?5.2:4.4),M(col,.28,.18),0,van?1.15:.68,0,g);A(new T.BoxGeometry(van?2.2:1.75,van?.92:.7,van?1.8:2.05),M(0x779aab,.16),0,van?2.05:1.3,van?-1.25:-.25,g);for(let sx of[-1,1])for(let zz of[-1.5,1.5]){let w=A(new T.CylinderGeometry(.39,.39,.25,18),M(0x141414),sx*(van?1.22:1.08),.42,zz*(van?1.15:1),g);w.rotation.z=Math.PI/2}g.position.set(x,0,z);g.userData={speed:5+Math.random()*4,r:van?2.8:2.35,halfW:van?1.225:1.05,halfL:van?2.6:2.2};s.add(g);return g}const cars=[];for(let i=0;i<22;i++)cars.push(vehicle(i%2?5:-5,-320+i*30,[0x254b75,0x9b3737,0xe4e4e4,0x2d3034,0x68795e][i%5],i%7===0));
function premiumCircleReplaced(o,C=window.LuxCollision500){return !!(C?.blockedPremium&&o.premiumHouseBox&&window.LuxWorld?.premiumHouseFootprints?.some(b=>b.x===o.x&&b.z===o.z))}
function hit(x,z){const houseWalls=window.LuxCollision500?.blockedHouse;if(houseWalls?.(x,z,.65)||window.LuxCollision500?.blockedRing?.(x,z,.65))return true;for(const o of obstacles)if(!(houseWalls&&(o.legacyHouse||(o.ringBlockBox&&window.LuxWorld?.ringBuildingFootprints?.some(b=>b.x===o.x&&b.z===o.z))||premiumCircleReplaced(o)))&&Math.hypot(x-o.x,z-o.z)<o.r+0.65)return true;for(const p of npcs)if(p.visible!==false&&Math.hypot(x-p.position.x,z-p.position.z)<1.0)return true;for(const v of cars)if(v.visible!==false&&Math.abs(x-v.position.x)<v.userData.halfW+.22&&Math.abs(z-v.position.z)<v.userData.halfL+.22)return true;let pc=window.LuxPlayerCar710||window.LuxPlayerCar600;if(pc?.car&&!pc.driving&&pc.car.visible!==false){let dx=x-pc.car.position.x,dz=z-pc.car.position.z,a=-pc.car.rotation.y,cs=Math.cos(a),sn=Math.sin(a),lx=dx*cs-dz*sn,lz=dx*sn+dz*cs;if(Math.abs(lx)<1.25*pc.car.scale.x+.28&&Math.abs(lz)<2.5*pc.car.scale.z+.28)return true}return false}
let key={},yaw=0,pitch=-.12;function controlKey(e){let c=e.code||'';if(c==='KeyW')return'w';if(c==='KeyA')return'a';if(c==='KeyS')return's';if(c==='KeyD')return'd';if(c==='ArrowLeft')return'arrowleft';if(c==='ArrowRight')return'arrowright';if(c==='ArrowUp')return'arrowup';if(c==='ArrowDown')return'arrowdown';return String(e.key||'').toLowerCase()}function editable(target=document.activeElement){
 const tag=target?.tagName;return tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||target?.isContentEditable===true;
}
const motionKeys=new Set(['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown','shift']);
function releaseMotion(){for(const k of motionKeys)key[k]=0;if(globalThis.LuxWorld)globalThis.LuxWorld.mobileWalk158=null}
addEventListener('keydown',e=>{
 const k=controlKey(e);
 if(motionKeys.has(k)){
  if(graphicsRecovery.paused||!document.body.classList.contains('game-ready')||editable()||editable(e.target)){key[k]=0;return}
  if(k!=='shift')e.preventDefault();
 }
 key[k]=1;
},{passive:false});
addEventListener('keyup',e=>{key[controlKey(e)]=0},{passive:true});
addEventListener('blur',releaseMotion);
document.addEventListener('visibilitychange',()=>{rebaseFrameClock();if(document.hidden)releaseMotion()});
document.addEventListener('focusin',e=>{if(editable(e.target))releaseMotion()});
c.onclick=()=>{if(!graphicsRecovery.paused)c.requestPointerLock?.()};addEventListener('mousemove',e=>{if(document.pointerLockElement===c||document.pointerLockElement===document.body){yaw-=e.movementX*.001;pitch=Math.max(-.55,Math.min(.3,pitch-e.movementY*.001))}});function resizeGame(force=false){if(graphicsRecovery.paused)return;resizeRenderer(innerWidth,innerHeight,r.getPixelRatio(),true,force===true);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
addEventListener('resize',resizeGame);
const luxTicks=[];let last=performance.now();const boundaryLOD=installResidentialBoundaryLOD(T,s,houseSites,player,perfMobile);luxTicks.push(()=>boundaryLOD.update());window.LuxResidentialBoundaries90=boundaryLOD;
handleInterrupted=()=>{
 releaseMotion();
 window.LuxMobileUI851?.reset?.();
 if(document.pointerLockElement===c)document.exitPointerLock?.();
 rebaseFrameClock();
};
handleRestored=()=>{
 releaseMotion();
 rebaseFrameClock();
 // Three's restore handler runs on the same event. Resize only after it has rebuilt the renderer.
 requestAnimationFrame(()=>resizeGame(true));
};function anim(p,a,t){let L=p.userData.limbs;if(!L)return;let sw=Math.sin(t*7+(p.userData.phase||0))*.55*a;L.arms[0].rotation.x=sw;L.arms[1].rotation.x=-sw;L.legs[0].rotation.x=-sw;L.legs[1].rotation.x=sw}
function loop(t){
 requestAnimationFrame(loop);
 if(graphicsRecovery.paused||document.hidden||!document.body.classList.contains('game-ready')){last=t;return}
 if(last===null){last=t;return}
 const elapsed=t-last;
 if(elapsed<1000/60-.5)return;
 last=t;
 // A slow frame should not slow down steering or discard half of the walking step.
 // Keep the original individual step cap; bound catch-up to two steps and render only once.
 const budget=Math.min(.08,elapsed/1000),steps=budget>.04001?2:1,dt=budget/steps;
 const renderNow=globalThis.LuxPortal1500?.shouldRender!==false;
 for(let i=1;i<=steps;i++)stepWorld(dt,t-(steps-i)*dt*1000,renderNow&&i===steps);
 if(renderNow)r.render(s,cam)
}
function rebaseFrameClock(){last=null}
function usesLegacyTraffic(data,roadNetwork){
  return !roadNetwork&&!data.route?.length&&!data.bus470&&!data.city370&&!data.city440&&!data.city450&&Number.isFinite(data.speed);
}
// The city route callback owns every routed pedestrian, including a legacy NPC that receives a route later.
function usesLegacyNPC(data){return !(data?.city370||data?.city440||data?.city450||(Array.isArray(data?.route)&&data.route.length>0))}
function legacyNPCStaticBlocked(x,z){const C=window.LuxCollision500;return !!(C?.blockedRing?.(x,z,.55)||C?.blockedPremium?.(x,z,.55)||C?.blockedLocalStreet?.(x,z,.55)||obstacles.some(o=>!premiumCircleReplaced(o,C)&&Math.hypot(x-o.x,z-o.z)<o.r+.55))}
// The same screen-relative WASD directions; realistic normal pace, bounded
// diagonal speed, explicit keyboard sprint and proportional touch stick.
function walkMotion158(f,st,sprint,touch){
 const walk=1.8,run=5.2,clamp=x=>Math.max(0,Math.min(1,x));
 if(touch&&Number.isFinite(touch.f)&&Number.isFinite(touch.st)){const m=Math.hypot(touch.f,touch.st),strength=clamp((m-8/38)/(1-8/38));if(!strength)return {f:0,st:0,mv:0};const speed=strength<=.7?walk*strength/.7:walk+(run-walk)*(strength-.7)/.3;return{f:touch.f/m*speed,st:touch.st/m*speed,mv:Math.min(1,speed/walk)};}
 const m=Math.hypot(f,st);if(!m)return{f:0,st:0,mv:0};const speed=(sprint?run:walk)*clamp(m);return{f:f/m*speed,st:st/m*speed,mv:clamp(m)};
}
function stepWorld(dt,t,willRender){let f=((key.w||key.arrowup)||0)-((key.s||key.arrowdown)||0),left=(key.a||key.arrowleft)||0,right=(key.d||key.arrowright)||0,st=left-right;const driving=!!window.LuxPlayerCar840?.driving,motion=driving?{f:f*9,st:st*9,mv:Math.min(1,Math.abs(f)+Math.abs(st))}:walkMotion158(f,st,!!key.shift,window.LuxWorld?.mobileWalk158),mv=motion.mv;let nx=player.position.x+(Math.sin(yaw)*motion.f+Math.cos(yaw)*motion.st)*dt,nz=player.position.z+(Math.cos(yaw)*motion.f-Math.sin(yaw)*motion.st)*dt,baseHit=window.LuxWorld?.hit||hit,hitNow=(x,z)=>window.LuxPlayerCollision860?.walkHit?window.LuxPlayerCollision860.walkHit(x,z,baseHit):baseHit(x,z);if(!hitNow(nx,nz)){player.position.x=nx;player.position.z=nz}else{let ox=player.position.x,oz=player.position.z;if(!hitNow(nx,oz))player.position.x=nx;if(!hitNow(player.position.x,nz))player.position.z=nz}player.rotation.y=yaw;anim(player,mv,t/1000);for(let p of npcs){if(!usesLegacyNPC(p.userData))continue;let nz2=p.position.z+p.userData.dir*1.3*dt;let npcBlocked=legacyNPCStaticBlocked(p.position.x,nz2)||cars.some(v=>Math.hypot(p.position.x-v.position.x,nz2-v.position.z)<v.userData.r+0.8)||npcs.some(q=>q!==p&&Math.hypot(p.position.x-q.position.x,nz2-q.position.z)<0.75);if(!npcBlocked)p.position.z=nz2;else{let sx=p.position.x+(p.userData.side||1)*1.3*dt;let sideBlocked=legacyNPCStaticBlocked(sx,p.position.z)||cars.some(v=>Math.hypot(sx-v.position.x,p.position.z-v.position.z)<v.userData.r+0.8);if(!sideBlocked)p.position.x=sx;else{p.userData.side=(p.userData.side||1)*-1;p.userData.dir*=-1}}if(Math.abs(p.position.z-p.userData.baseZ)>15)p.userData.dir*=-1;p.rotation.y=p.userData.dir>0?0:Math.PI;anim(p,1,t/1000)}for(let v of cars){if(!usesLegacyTraffic(v.userData,window.LuxRoadNetwork1200))continue;let nz3=v.position.z+v.userData.speed*dt;let carBlocked=npcs.some(p=>Math.hypot(v.position.x-p.position.x,nz3-p.position.z)<v.userData.r+0.7)||cars.some(o=>o!==v&&Math.abs(v.position.x-o.position.x)<v.userData.halfW+o.userData.halfW+.35&&Math.abs(nz3-o.position.z)<v.userData.halfL+o.userData.halfL+.7);if(!carBlocked){v.position.z=nz3;v.userData.wait=0}else{v.userData.wait=(v.userData.wait||0)+dt;if(v.userData.wait>1.5){let lane=v.position.x<0?-5:5,alt=-lane,laneFree=!cars.some(o=>o!==v&&Math.abs(o.position.x-alt)<2.5&&Math.abs(o.position.z-v.position.z)<7);if(laneFree)v.position.x+=(alt-v.position.x)*Math.min(1,dt*2)}}if(v.position.z>340)v.position.z=-340}cam.position.set(player.position.x-Math.sin(yaw)*7.3,3.6-Math.sin(pitch)*2.4,player.position.z-Math.cos(yaw)*7.3);cam.lookAt(player.position.x,1.55+pitch*4,player.position.z);for(const fn of luxTicks){try{fn(dt,t,willRender)}catch(e){console.warn('Lux tick',e)}}}window.LuxControlContract620=window.LuxControlContract660=window.LuxControlContract680=window.LuxControlContract690=window.LuxControlContract710=Object.freeze({left:['KeyA','ArrowLeft'],right:['KeyD','ArrowRight'],forward:['KeyW','ArrowUp'],back:['KeyS','ArrowDown'],locked:true,walkSpeed:1.8,sprintSpeed:5.2,sprintKey:'Shift',note:'Bildschirmrichtung: A/Joystick links = sichtbar links; D/rechts = sichtbar rechts. Umschalt sprintet; am Joystick zum Gehen leicht und zum Sprinten bis an den Rand drücken. Nicht wieder invertieren.'});Object.defineProperty(window,'LuxWorld',{value:{get graphicsPaused(){return graphicsRecovery.paused},THREE:T,renderer:r,resizeRenderer,scene:s,sun,ground:gr,roads,houseSites,baseHouseBatches,player,camera:cam,cars,npcs,obstacles,keys:key,hit,registerTick(fn){if(typeof fn==='function')luxTicks.push(fn)},get yaw(){return yaw},set yaw(v){yaw=+v||0},get pitch(){return pitch},set pitch(v){pitch=Math.max(-.55,Math.min(.3,Number(v)||0))}},configurable:true});installRenderBudget(window.LuxWorld);requestAnimationFrame(loop);