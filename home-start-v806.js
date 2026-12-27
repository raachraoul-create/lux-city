/* Account-scoped session position and civic start; no database-schema changes. */
(()=>{
 const KEY='luxcity_resume_v11574_',C={x:-430,z:430},sizes={studio:[12,9],flat:[12,9],family:[18,12]};
 const W=()=>window.LuxWorld,H=()=>window.LuxHomes520,I=()=>window.LuxInteriors530,A=()=>window.LuxAccount,uid=()=>A()?.session?.user?.id;
 const cloud=()=>window.LuxCloud645,homeVisual=()=>window.LuxHomeInterior800||window.LuxHomeInterior782;
 const delay=ms=>new Promise(r=>setTimeout(r,ms)),parse=(s)=>{try{return JSON.parse(s)||null}catch{return null}};
 let started=false,running=false,owner=null,target=null,attempts=0,last=null;
 const valid=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x)<1000&&Math.abs(z)<1000;
 function permittedStreet(x,z){
   if(!valid(x,z)||Math.abs(x)>500||Math.abs(z)>500)return false;
   // The visible ring is genuine outdoor land; hidden apartment and civic
   // pockets never qualify for a street snapshot or relocation.
   if(Math.abs(x-C.x)<12&&Math.abs(z-C.z)<10)return false;
   for(const room of Object.values(I()?.rooms||{}))if(Math.abs(x-room.x)<room.w/2+1&&Math.abs(z-room.z)<room.d/2+1)return false;
   return true;
 }
 function safeOutside(x,z){
   if(!permittedStreet(x,z))return null;
   const good=(a,b)=>permittedStreet(a,b)&&!W().hit?.(a,b)&&!window.LuxCollision500?.blockedStatic?.(a,b,.42);
   if(good(x,z))return{x,z};
   for(let r=.7;r<=6;r+=.7)for(let k=0;k<12;k++){let a=x+Math.sin(k*Math.PI/6)*r,b=z+Math.cos(k*Math.PI/6)*r;if(good(a,b))return{x:a,z:b}}
   return null;
 }
 function read(){let a=uid(),p=a&&parse(localStorage.getItem(KEY+a));return p&&typeof p==='object'?p:null}
 function capture(force=false){
   let a=uid(),w=W(),h=H(),i=I();if(!started||a!==owner||!a||!w?.player||!document.body.classList.contains('game-ready')||i?.busy||h?.viewing)return false;
   let p=w.player.position,x=+p.x,z=+p.z,yaw=+w.yaw||0;if(!valid(x,z))return false;
   let place='street',room=null,outside=null,returnYaw=null;
   if(h?.inside){place='home';room=h.currentHomeId;if(!sizes[room])return false;let d=sizes[room];if(Math.abs(x-C.x)>d[0]/2-.35||Math.abs(z-C.z)>d[1]/2-.35)return false}
   else if(i?.inside){place='interior';room=i.inside;if(!i.rooms?.[room])return false;let rr=i.rooms[room];if(Math.abs(x-rr.x)>=rr.w/2||Math.abs(z-rr.z)>=rr.d/2)return false;let r=i.returnPose;if(r){outside={x:r.x,z:r.z};returnYaw=r.yaw}}
   else if(!safeOutside(x,z))return false;
   let snapshot={v:1,place,room,x:+x.toFixed(3),z:+z.toFixed(3),yaw:+yaw.toFixed(4),outside,returnYaw};
   if(!force&&last&&snapshot.place===last.place&&snapshot.room===last.room&&Math.hypot(snapshot.x-last.x,snapshot.z-last.z)<.35&&Math.abs(snapshot.yaw-last.yaw)<.08)return false;
   let data=JSON.stringify(snapshot);if(force||localStorage.getItem(KEY+a)!==data){localStorage.setItem(KEY+a,data);last=snapshot;return true}return false
 }
 function ownedHome(id){
   let c=window.LuxCivic404?.state?.home?.id,l=window.LuxLife?.state;
   return sizes[id]&&(c===id||(id==='flat'&&(l?.starterMonths||0)>0));
 }
 async function restoreHome(id,pose=null){
   let h=H(),v=homeVisual(),w=W();if(!h||!v||!ownedHome(id))return false;
   if(h.inside)return false;h.enter(id,false);await delay(400);v.sync?.();
   if(!h.inside||h.currentHomeId!==id)return false;
   window.LuxHomeAccess840?.restoreEntry?.();
   let dims=sizes[id],x=Number(pose?.x),z=Number(pose?.z);
   if(valid(x,z)&&Math.abs(x-C.x)<dims[0]/2-.55&&Math.abs(z-C.z)<dims[1]/2-.55&&!window.LuxHomeMaster900?.bodyBlocked?.(x,z)&&!v.isBlocked?.(x,z)){
     w.player.position.set(x,0,z);w.yaw=Number.isFinite(+pose.yaw)?+pose.yaw:0;
   }
   window.LuxHomeCamera800?.reset?.();return true;
 }
 function restoreStreet(p){let w=W(),spot=safeOutside(Number(p?.x),Number(p?.z));if(!spot)return false;w.player.position.set(spot.x,0,spot.z);w.yaw=Number.isFinite(+p.yaw)?+p.yaw:0;return true}
 function atTownHall(){return I().restore('townhall')}
 function legacyStart(){
   let id=window.LuxCivic404?.state?.home?.id;if(sizes[id])return id;
   if((window.LuxLife?.state?.starterMonths||0)>0)return'flat';
   return null;
 }
 function validRoomPose(p){let r=I()?.rooms?.[p.room];return !!r&&valid(p.x,p.z)&&Math.abs(p.x-r.x)<r.w/2&&Math.abs(p.z-r.z)<r.d/2}
 function openIntroLater(onboarding,a){
   // The existing avatar editor may appear first; a saved avatar reloads once
   // with the same account. If the editor is not needed, offer ID now.
   setTimeout(()=>{if(uid()===a&&onboarding.state.intro75&&!onboarding.state.identity&&localStorage.getItem('luxcity_avatar_current'))onboarding.openTownHall()},1100);
 }
 async function start(){
   let a=uid(),w=W(),h=H(),i=I(),onboarding=window.LuxOnboarding788;
   if(!a||!w?.player||!h||!i?.restore||!window.LuxCollision500||!onboarding||!document.body.classList.contains('game-ready')||!cloud()?.initialReady||running||(started&&owner===a))return;
   let data=onboarding.ensure();if(!data)return;
   running=true;attempts++;owner=a;try{
     // World landmarks have finished generating, so collision validation uses the actual scene.
     if(!window.LuxDistrict11539&&attempts<18)return;
     // Wait briefly for the new deterministic verge colliders before resuming
     // an old outdoor pose. Missing decorative data never blocks login forever.
     if((!window.LuxNeighborhoodDetail95||!window.LuxNeighborhoodInfill96||!window.LuxMixedUse97||!window.LuxShopCourts105)&&attempts<28)return;
     let p=read(),ok=false;target=null;
     if(!data.intro75&&(p?.place==='home'||!p&&legacyStart())&&!homeVisual()?.sync&&attempts<28)return;
     if(data.intro75&&!data.identity){ok=atTownHall();target='townhall';if(ok)openIntroLater(onboarding,a)}
     else if(p?.place==='home') {ok=await restoreHome(p.room,p);target=ok?p.room:null}
     else if(p?.place==='interior'&&validRoomPose(p)) {ok=i.restore(p.room,p);target=ok?p.room:null}
     else if(p?.place==='street') {ok=restoreStreet(p);target=ok?'street':null}
     if(!ok){let legacy=legacyStart();if(legacy){ok=await restoreHome(legacy);target=ok?legacy:null}if(!ok){let d=window.LuxSystems330?.doors?.townhall;ok=d&&restoreStreet({x:d.x,z:d.z+2.4,yaw:Math.PI});target='street'}}
     if(ok&&uid()===a){started=true;capture(true);window.dispatchEvent(new CustomEvent('luxcity:home-ready',{detail:{home:target}}))}
   }finally{running=false}
 }
 addEventListener('luxcity:manual-login',()=>{if(owner!==uid()){started=false;attempts=0;last=null}start()});
 addEventListener('pagehide',()=>capture(true));
 addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')capture(true)});
 setInterval(start,220);setInterval(()=>capture(),3500);
 window.LuxCivicSession74=window.LuxHomeStart800={start,capture,read,get home(){return target},get started(){return started},get attempts(){return attempts},ok:()=>started};
})();
