import {mergeGeometries} from './trial-assets/trial-three/utils/BufferGeometryUtils.js';
import {roundedRect} from './traffic-signal-body-v115122.js';
import {planPedestrianSignals123,pedestrianGreen123} from './pedestrian-signal-plan-v115123.js';
const CASE_Y=2.36;
let waits=0;const timer=setInterval(()=>{const W=window.LuxWorld,Tf=window.LuxTraffic861,N=window.LuxRoadNetwork1200,V=window.LuxTrafficSignalVisual122,U=window.LuxUrbanPedestrians101,C=window.LuxCollision500,S=window.LuxStreetSigns710;if(!W?.scene||!Tf?.signals||!N?.root||!V?.ready||!U?.routes||!C||!S?.active){if(++waits>260)clearInterval(timer);return;}clearInterval(timer);try{upgrade(W,Tf,N,U,C,S);}catch(e){window.LuxPedestrianSignals123={ready:false,reason:String(e)};console.warn('Pedestrian signals omitted (original crossing rules retained)',e);}},290);
function upgrade(W,Tf,N,U,C,S){const T=W.THREE,ground=[],ray=new T.Raycaster();N.root.traverse(n=>{if(n.isMesh&&n.material?.map===W.roadWalkTexture)ground.push(n)});W.scene.updateMatrixWorld(true);
 const groups=Tf.signals.map(s=>({x:s.group.position.x,z:s.group.position.z})),walks=[...(U.routes||[]),...(window.LuxNeighborhoodPedestrians100?.routes||[])],nearObjects=[...(S.plan?.accepted||[]),...(window.LuxStreets11569?.plan?.shelters||[]).map(s=>({...s,r:2.5}))];
 const height=(x,z)=>{ray.set(new T.Vector3(x,.26,z),new T.Vector3(0,-1,0));ray.far=.36;return ray.intersectObjects(ground,false)[0]?.point.y??null};
 const plan=planPedestrianSignals123(N,Tf.crosswalks,groups,{height,blocked:(x,z,r)=>C.blockedStatic(x,z,r)||C.blockedRing?.(x,z,r)||C.blockedPremium?.(x,z,r)||C.blockedLocalStreet?.(x,z,r),walks,nearObjects});
 window.LuxPedestrianSignalPlan123=plan;if(plan.rejected.length||plan.accepted.length!==16)throw Error('Missing physically safe opposite crossing ends: '+JSON.stringify(plan.rejected));
 const root=new T.Group();root.name='LuxPedestrianSignals123';function merge(a){const b=a.map(g=>g.index?g.toNonIndexed():g),out=mergeGeometries(b,false);if(!out)throw Error('geometry merge failed');a.forEach((g,i)=>{g.dispose();if(b[i]!==g)b[i].dispose()});out.computeBoundingSphere();return out}
 function place(g,x,y,z){g.translate(x,y,z);return g;}
 const caseShell=place(new T.ExtrudeGeometry(roundedRect(T,.235,.47,.026),{depth:.104,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:1,curveSegments:4}),0,CASE_Y,.062);
 const shells=[caseShell];for(const y of[CASE_Y+.12,CASE_Y-.12]){shells.push(place(new T.CircleGeometry(.098,18),0,y,.178));const hood=new T.CylinderGeometry(.108,.108,.05,12,1,true,Math.PI/2,Math.PI);hood.rotateX(Math.PI/2);shells.push(place(hood,0,y,.19));}shells.push(place(new T.BoxGeometry(.061,.07,.155),0,CASE_Y,.035));const shell=merge(shells);
 const newPole=merge([place(new T.CylinderGeometry(.034,.048,2.52-.105,10),0,(2.52+.105)/2,0),place(new T.CylinderGeometry(.083,.083,.045,10),0,.1275,0),place(new T.CylinderGeometry(.054,.067,.12,10),0,.165,0)]);
 // Legible original standing/walking icons (not a projected photo or copyrighted symbol).
 function glyph(walking){const a=[],y=CASE_Y+(walking?-.12:.12),z=.184,part=(g,x,yy)=>a.push(place(g,x,y+yy,z));
  part(new T.CircleGeometry(.019,12),0,.051);part(new T.PlaneGeometry(.028,.052),0,.009);
  function bar(x1,y1,x2,y2,w){const dx=x2-x1,dy=y2-y1,g=new T.PlaneGeometry(w,Math.hypot(dx,dy)+.005);g.rotateZ(-Math.atan2(dx,dy));part(g,(x1+x2)/2,(y1+y2)/2)}
  if(walking){bar(-.008,.028,-.043,.004,.014);bar(.009,.028,.040,.015,.014);bar(-.004,-.007,-.037,-.054,.016);bar(.010,-.007,.035,-.054,.016);}
  else{bar(-.010,.026,-.036,-.006,.014);bar(.010,.026,.036,-.006,.014);bar(-.008,-.009,-.010,-.058,.016);bar(.008,-.009,.010,-.058,.016);}
  return merge(a);
 }
 const records=plan.accepted,mat=new T.Matrix4(),q=new T.Quaternion(),up=new T.Vector3(0,1,0),scale=new T.Vector3(1,1,1);function matrix(p){q.setFromAxisAngle(up,p.yaw);return mat.compose(new T.Vector3(p.x,0,p.z),q,scale)}
 function batch(name,geometry,material,rows){const o=new T.InstancedMesh(geometry,material,rows.length);o.name=name;o.castShadow=false;o.receiveShadow=true;rows.forEach((p,i)=>o.setMatrixAt(i,matrix(p)));o.computeBoundingSphere();root.add(o);return o}
 const poles=batch('PedSignal123-poles',newPole,new T.MeshStandardMaterial({color:0x68747b,roughness:.43,metalness:.43}),records.filter(p=>!p.attached)),cases=batch('PedSignal123-cases',shell,new T.MeshStandardMaterial({color:0x151b20,roughness:.42,metalness:.24,side:T.DoubleSide}),records),red=batch('PedSignal123-red-person',glyph(false),new T.MeshBasicMaterial({color:0xffffff}),records),green=batch('PedSignal123-green-person',glyph(true),new T.MeshBasicMaterial({color:0xffffff}),records);
 let previous='',lastPhase='',states=[];const colors={redOn:new T.Color(0xff352e),redOff:new T.Color(0x301719),greenOn:new T.Color(0x43f06b),greenOff:new T.Color(0x132c1c)};
 function update(){const t=Tf.traffic,phase=[t.nsGreen,t.nsAmber,t.ewGreen,t.ewAmber].map(v=>+v).join('');if(phase===lastPhase)return;lastPhase=phase;const next=records.map(p=>pedestrianGreen123(Tf.pedestrianMayEnterCrosswalk,p)),key=next.map(v=>+v).join('');if(key===previous)return;previous=key;states=next;next.forEach((go,i)=>{red.setColorAt(i,go?colors.redOff:colors.redOn);green.setColorAt(i,go?colors.greenOn:colors.greenOff)});red.instanceColor.needsUpdate=true;green.instanceColor.needsUpdate=true;}
 update();W.registerTick?.(update);W.scene.add(root);
 window.LuxPedestrianSignals123={ready:true,version:'11.5.123',root,plan,poles,cases,red,green,update,states:()=>states.slice(),report:()=>({heads:records.length,reusedExistingMasts:records.filter(r=>r.attached).length,newMasts:records.filter(r=>!r.attached).length,batches:4,triangles:[poles,cases,red,green].reduce((n,m)=>n+m.geometry.attributes.position.count/3*m.count,0)})};
}
