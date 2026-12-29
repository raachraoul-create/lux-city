import {buildModernInterior,disposeInterior} from './home-interior-design-v11572.js?b=20261225v72';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let q=setInterval(()=>{if(!window.LuxWorld||!window.LuxHomes520||!window.LuxGameplay630||!window.LuxLife)return;clearInterval(q);
const W=LuxWorld,H=LuxHomes520,G=LuxGameplay630,S=W.scene,C={x:-430,z:430},sizes={studio:[12,9],flat:[12,9],family:[18,12]},M=(c,r=.72,m=.04,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});const CK='luxcity_home_custom_v760';let custom={};try{custom=JSON.parse(localStorage.getItem(CK)||'{}')}catch{}const saveCustom=()=>localStorage.setItem(CK,JSON.stringify(custom));const defaults={wall:0xe9e5dd,floor:0xa48263,wood:0x77563d,sofa:0x65777f,decor:1};
let root=new T.Group(),solid=[],spots={},activeId=null,prompt=document.createElement('div'),oldEnter=H.enter.bind(H),oldLeave=H.leave.bind(H),outsideHit=W.hit;root.name='LuxHomeInterior11572';root.position.set(C.x,0,C.z);root.visible=false;S.add(root);
prompt.id='homePrompt730';prompt.style='position:fixed;left:50%;bottom:54px;transform:translateX(-50%);z-index:27;display:none;background:#0b111de8;color:#fff;border:1px solid #ffffff35;border-radius:10px;padding:9px 13px;font:bold 13px Arial;pointer-events:none';document.body.appendChild(prompt);
const ROOM_LAYER=18, ROOM_MASK=1<<ROOM_LAYER;
let outsideCameraMask=null,playerLayers=new Map();
function markRoom(){root.traverse(o=>o.layers.set(ROOM_LAYER))}
function insideVisual(){
 if(outsideCameraMask===null)outsideCameraMask=W.camera.layers.mask;
 W.camera.layers.mask=ROOM_MASK;
 W.player.traverse(o=>{if(!playerLayers.has(o))playerLayers.set(o,o.layers.mask);o.layers.enable(ROOM_LAYER)})
}
function outsideVisual(){
 if(outsideCameraMask!==null){W.camera.layers.mask=outsideCameraMask;outsideCameraMask=null}
 for(const [o,mask] of playerLayers)o.layers.mask=mask;
 playerLayers.clear();
}
function build(id){
 if(!sizes[id])id='flat';
 disposeInterior(root);solid=[];spots={};activeId=id;
 let cfg={...defaults,...(custom[id]||{})};
 if(id==='family'&&!custom[id]?.floor)cfg.floor=0x9a7555;
 buildModernInterior(T,root,id,cfg,solid,spots);
 markRoom();insideVisual();root.visible=true;
 for(let o of S.children)if(o!==root&&Math.abs(o.position?.x+620)<1&&Math.abs(o.position?.z||0)<2)o.visible=false;
}
function bounds(x,z){let [w,d]=sizes[activeId]||sizes.flat,lx=x-C.x,lz=z-C.z;if(Math.abs(lx)>w/2-.43||Math.abs(lz)>d/2-.43)return true;for(let b of solid)if(Math.abs(lx-b.x)<b.w&&Math.abs(lz-b.z)<b.d)return true;return false}
W.hit=(x,z)=>H.inside&&activeId?bounds(x,z):outsideHit(x,z);
function safeInsideView(){let p=W.player.position;W.camera.position.set(p.x,1.82,p.z-1.0);W.camera.lookAt(p.x,1.38,p.z+1.2);let game=document.getElementById('game');if(game)game.style.visibility='visible';document.body.classList.add('game-ready')}
function safeOutsideView(){let p=W.player.position,y=W.yaw||0;W.camera.position.set(p.x-Math.sin(y)*3.2,2.25,p.z-Math.cos(y)*3.2);W.camera.lookAt(p.x,1.35,p.z)}
H.enter=function(id,view=false){oldEnter(id,view);build(id);W.player.position.set(C.x,0,C.z-dummy(id));W.yaw=0;root.visible=true;if(!(window.LuxPlayerCar750||window.LuxPlayerCar740||window.LuxPlayerCar720)?.driving)W.player.visible=true;safeInsideView()};
function dummy(id){let d=(sizes[id]||sizes.flat)[1];return d/2-1.35}
H.leave=function(){root.visible=false;outsideVisual();disposeInterior(root);solid=[];spots={};prompt.style.display='none';activeId=null;oldLeave();if(!(window.LuxPlayerCar750||window.LuxPlayerCar740||window.LuxPlayerCar720)?.driving)W.player.visible=true;safeOutsideView()};
function syncExisting(){if(!H.inside||activeId)return false;let id=H.currentHomeId||window.LuxCivic404?.state?.home?.id||'flat';if(!sizes[id])id='flat';build(id);W.player.position.set(C.x,0,C.z-dummy(id));W.player.position.y=0;W.yaw=0;root.visible=true;if(!(window.LuxPlayerCar750||window.LuxPlayerCar740||window.LuxPlayerCar720)?.driving)W.player.visible=true;safeInsideView();return true}
syncExisting();setInterval(()=>{if(H.inside&&!activeId)syncExisting();else if(H.inside&&activeId){insideVisual()}else if(!H.inside&&activeId){root.visible=false;outsideVisual();disposeInterior(root);solid=[];spots={};activeId=null;prompt.style.display='none'}},80);
document.addEventListener('click',e=>{if(e.target?.id==='homeEnter431'){e.preventDefault();e.stopImmediatePropagation();let id=window.LuxCivic404?.state?.home?.id;if(id)H.enter(id,false)}else if(e.target?.id==='homeExit431'){e.preventDefault();e.stopImmediatePropagation();H.leave()}},{capture:true});
function nearest(){if(!H.inside||H.viewing)return null;let best=null,bd=99;for(let [id,a] of Object.entries(spots)){let wx=C.x+a.x,wz=C.z+a.z,d=Math.hypot(W.player.position.x-wx,W.player.position.z-wz);if(d<a.r&&d<bd){best={id,a};bd=d}}return best}
function spend(n){if((LuxLife.state.cash||0)<n){alert('Nicht genug Privatgeld.');return false}LuxLife.addExpense?.(n);return true}
function advance(min){let s=LuxLife.state,total=(s.hour||0)*60+(s.minute||0)+min;s.day=(s.day||1)+Math.floor(total/1440);total=((total%1440)+1440)%1440;s.hour=Math.floor(total/60);s.minute=Math.floor(total%60)}
function act(id){if(id==='exit')return H.leave();let n=G.state.needs,cl=v=>Math.max(0,Math.min(100,v));if(id==='sink'){n.durst=100}else if(id==='bottle'){let sm=window.LuxSupermarket800;if(sm&&!sm.consumeDrink())return;n.durst=100}else if(id==='fridge'){let sm=window.LuxSupermarket800;if(sm){if(!sm.consumeMeal())return}else if(!spend(4))return;n.hunger=100;n.durst=cl(n.durst+8)}else if(id==='shower'){advance(15);n.hygiene=100}else if(id==='bed'){advance(480);G.rebaseClock?.();n.energie=100;n.hunger=cl(n.hunger-8);n.durst=cl(n.durst-10)}else if(id==='sofa'){advance(60);n.energie=cl(n.energie+22)}else if(id==='tv'){advance(30);n.energie=cl(n.energie+5)}G.state.wellness=Math.round((n.hunger+n.durst+n.energie+n.hygiene)/4);G.save?.();LuxLife.save?.();window.LuxCloud640?.save?.()}
function openCustomize(){if(!H.inside||!activeId||H.viewing)return alert('Du kannst nur deine eigene Wohnung einrichten.');let my=window.LuxCivic404?.state?.home?.id;if(my&&my!==activeId)return alert('Das ist nicht dein aktueller Wohnsitz.');let m=document.getElementById('modal'),b=document.getElementById('modalBody');if(!m||!b)return;m.hidden=false;m.style.display='block';let cfg={...defaults,...(custom[activeId]||{})};b.innerHTML='<h2>🏠 Zuhause einrichten</h2><p>Änderungen werden für diesen Wohnsitz gespeichert.</p><h3>Stil</h3><button data-style="modern">MODERN</button> <button data-style="warm">WARM</button> <button data-style="bright">HELL</button> <button data-style="dark">DUNKEL</button><h3>Sofa</h3><button data-sofa="665f5b">GRAU</button> <button data-sofa="496a78">BLAU</button> <button data-sofa="6f5549">BRAUN</button> <button data-sofa="4f6a55">GRÜN</button><h3>Deko</h3><button data-decor="0">WENIG</button> <button data-decor="1">NORMAL</button> <button data-decor="2">MEHR</button> <button data-decor="3">VIEL</button>';let apply=()=>{saveCustom();build(activeId);openCustomize()};b.querySelectorAll('[data-style]').forEach(x=>x.onclick=()=>{let p={modern:{wall:0xe5e7e8,floor:0x8b8178,wood:0x4c4b48,sofa:0x5d6970},warm:{wall:0xeadfcd,floor:0x9a7555,wood:0x78563d,sofa:0x78615a},bright:{wall:0xf0eee7,floor:0xb08b65,wood:0x9a7759,sofa:0x758c8c},dark:{wall:0xb8b3aa,floor:0x66594d,wood:0x4b3b32,sofa:0x3e4c55}}[x.dataset.style];custom[activeId]={...cfg,...p};apply()});b.querySelectorAll('[data-sofa]').forEach(x=>x.onclick=()=>{custom[activeId]={...cfg,sofa:parseInt(x.dataset.sofa,16)};apply()});b.querySelectorAll('[data-decor]').forEach(x=>x.onclick=()=>{custom[activeId]={...cfg,decor:Number(x.dataset.decor)};apply()})}
setInterval(()=>{let hud=document.getElementById('hud');if(!hud)return;let b=document.getElementById('homeCustomize760');if(!b){b=document.createElement('button');b.id='homeCustomize760';b.textContent='EINRICHTEN';b.onclick=openCustomize;hud.appendChild(b)}b.style.display=H.inside&&!H.viewing?'':'none'},400);
addEventListener('keydown',e=>{if(e.repeat)return;let k=e.code||e.key;if((k==='Enter'||k==='NumpadEnter'||k==='KeyE'||k==='e')&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)){let n=nearest();if(n){e.preventDefault();e.stopImmediatePropagation();act(n.id)}}},{capture:true});
W.registerTick(()=>{if(!(window.LuxPlayerCar750||window.LuxPlayerCar740||window.LuxPlayerCar720)?.driving)W.player.visible=true;if(!H.inside||!activeId){prompt.style.display='none';return}let n=nearest();if(n){prompt.textContent='ENTER · '+n.a.icon+' '+n.a.label;prompt.style.display='block'}else prompt.style.display='none'});
window.LuxHomeInterior730=window.LuxHomeInterior760=window.LuxHomeInterior771=window.LuxHomeInterior782=window.LuxHomeInterior800={root,get spots(){return spots},custom,openCustomize,rebuild:()=>activeId&&build(activeId),sync:syncExisting,isBlocked:bounds,get solids(){return solid},get activeId(){return activeId},nearest,act}},330);