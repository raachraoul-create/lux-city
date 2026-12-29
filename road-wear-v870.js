import {planRoadSurfaces,surfacePoint,surfaceSamples} from './road-surface-plan-v11599.js';
let waited=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,N=window.LuxNeighborhoodAccess94,C=window.LuxCollision500,ST=window.LuxStreets11569,WE=window.LuxWeather770;
 if(!W?.scene||!W.roadSurfaceMaterials?.length||!R?.root||!N?.root||!C||!ST||!WE?.puddlesAligned||!window.LuxMixedUse97){if(++waited>200){clearInterval(timer);window.LuxRoadWear870={version:'11.5.99',features:[],reason:'Road surface prerequisites unavailable'}}return}
 clearInterval(timer);try{mount(W,R,N,C,ST,WE)}catch(e){window.LuxRoadWear870={version:'11.5.99',features:[],reason:String(e)};console.warn('Lux road finish skipped',e)}
},250);
function mount(W,R,N,C,ST,WE){
 const T=W.THREE,S=W.scene,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const old=S.getObjectByName('LuxRoadWear870');if(old)S.remove(old);const root=new T.Group();root.name='LuxRoadWear870';
 const source=W.roadSurfaceMaterials[0],roadMats=new Set(W.roadSurfaceMaterials),meshes=[];for(const group of [R.root,N.root])group.traverse(n=>{if(n.isMesh&&n.visible&&!n.material?.transparent)meshes.push(n)});S.updateMatrixWorld(true);
 const ray=new T.Raycaster(),origin=new T.Vector3(),down=new T.Vector3(0,-1,0);ray.near=0;ray.far=3;
 function surface(x,z){ray.set(origin.set(x,2,z),down);const a=ray.intersectObjects(meshes,false)[0];return a&&roadMats.has(a.object.material)?a.point.y:NaN;}
 const proposal=planRoadSurfaces({roads:R.roadPaths,lanes:N.lanes,junctions:R.junctions,stops:ST.plan.shelters,puddles:WE.visual.puddles.map(q=>({x:q.position.x,z:q.position.z})),blocked:(x,z,r)=>C.blockedStatic(x,z,r)});
 const features=[],runtimeRejected=[];
 for(const f of proposal.features){const samples=surfaceSamples(f,1.3).map(p=>surface(...p)),y=surface(f.x,f.z),expected=f.local?.091:.09;if(!Number.isFinite(y)||Math.abs(y-expected)>.0005||samples.some(z=>!Number.isFinite(z)||Math.abs(z-y)>.0005)){runtimeRejected.push({id:f.id,reason:'Actual asphalt silhouette changed'});continue}features.push({...f,surfaceY:y,overlayY:y+.003,runtimeSamples:samples.length+1})}
 // One original, small cast-iron utility texture atlas. Both lids and grates
 // are entirely planar: a few millimetres above the real road mesh and polygon
 // offset prevents z-fighting without creating a collision obstacle.
 const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#41474a';x.fillRect(0,0,512,256);
 const d=x.createRadialGradient(91,74,10,128,128,122);d.addColorStop(0,'#93999c');d.addColorStop(.60,'#6c7377');d.addColorStop(1,'#43494d');x.fillStyle=d;x.beginPath();x.arc(128,128,119,0,Math.PI*2);x.fill();
 function ring(r,color,width){x.beginPath();x.arc(128,128,r,0,Math.PI*2);x.strokeStyle=color;x.lineWidth=width;x.stroke()}
 ring(117,'#2c3033',6);ring(109,'#9b9e9d',2);ring(100,'#3f4548',6);ring(95,'#929799',2);ring(87,'#4e5558',2);ring(83,'#a5a9a9',1.8);
 x.save();x.beginPath();x.arc(128,128,80,0,2*Math.PI);x.clip();x.translate(128,128);x.rotate(Math.PI/4);
 for(let u=-112;u<=112;u+=14)for(let v=-112;v<=112;v+=14){x.fillStyle='#53595b';x.fillRect(u-1,v+2,10,5);x.fillStyle='#9da2a2';x.fillRect(u,v,9,2);x.fillStyle='#72797c';x.fillRect(u,v+2,9,3)}x.restore();
 for(let i=0;i<8;i++){const a=i*Math.PI/4,x0=128+111*Math.cos(a),y0=128+111*Math.sin(a);x.fillStyle='#282c2f';x.beginPath();x.arc(x0,y0,3.8,0,Math.PI*2);x.fill();x.fillStyle='#828a8c';x.beginPath();x.arc(x0-.6,y0-.7,2.2,0,Math.PI*2);x.fill()}
 x.fillStyle='#272c31';x.fillRect(267,11,234,234);x.fillStyle='#767d80';x.fillRect(272,16,224,224);x.fillStyle='#a1a5a5';x.fillRect(277,21,214,3);x.fillRect(277,21,3,214);x.fillStyle='#3b4347';x.fillRect(280,27,208,204);
 for(let i=0;i<9;i++){const yy=34+i*21;x.fillStyle='#20262b';x.fillRect(285,yy,198,13);x.fillStyle='#919798';x.fillRect(285,yy-2,198,3);x.fillStyle='#666e72';x.fillRect(287,yy+13,194,3)}
 x.fillStyle='#737c80';x.fillRect(380,30,7,198);x.fillStyle='#989e9f';x.fillRect(380,30,2,198);
 const utilityTex=new T.CanvasTexture(c);utilityTex.colorSpace=T.SRGBColorSpace;utilityTex.anisotropy=Math.min(mobile?2:4,W.renderer.capabilities.getMaxAnisotropy?.()||1);
 const patchMat=new T.MeshStandardMaterial({map:source.map,color:source.color.clone(),normalMap:source.normalMap,roughness:source.roughness,metalness:source.metalness,vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const metalMat=new T.MeshStandardMaterial({map:utilityTex,color:0xffffff,roughness:.49,metalness:.36,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const data=()=>({v:[],uv:[],col:[],idx:[]}),chunks=new Map();const cell=64;
 function chunk(f){const ix=Math.floor(f.x/cell),iz=Math.floor(f.z/cell),key=ix+':'+iz;if(!chunks.has(key)){const gx=(ix+.5)*cell,gz=(iz+.5)*cell,group=new T.Group();group.position.set(gx,0,gz);group.name='RoadSurfaceChunk99-'+key;root.add(group);chunks.set(key,{x:gx,z:gz,group,patch:data(),metal:data()})}return chunks.get(key)}
 function vertex(d,ch,x,y,z,u,v,col){const i=d.v.length/3;d.v.push(x-ch.x,y,z-ch.z);d.uv.push(u,v);if(col!==undefined)d.col.push(col,col,col);return i}
 function patch(f,ch){const d=ch.patch,a=f.w/2,b=f.d/2,p=.13+f.variant*.025,q=.20+f.variant*.04,ring=[[-a+p,-b], [a-p*.8,-b], [a,-b+q], [a,b-q*.7], [a-p,b], [-a+p*.65,b], [-a,b-q], [-a,-b+q*.72]];
  const i=vertex(d,ch,f.x,f.overlayY,f.z,f.x/5.2,f.z/5.2,1.006-f.variant*.002),v=[];for(const [u,w] of ring){const [x,z]=surfacePoint(f,u,w);v.push(vertex(d,ch,x,f.overlayY,z,x/5.2,z/5.2,.986-f.variant*.0025))}for(let j=0;j<v.length;j++)d.idx.push(i,v[(j+1)%v.length],v[j]);
 }
 function cover(f,ch){const d=ch.metal,i=vertex(d,ch,f.x,f.overlayY,f.z,.25,.5),v=[],n=mobile?18:24;for(let j=0;j<n;j++){const a=j*Math.PI*2/n,[x,z]=surfacePoint(f,Math.cos(a)*f.w/2,Math.sin(a)*f.d/2),rot=a+f.variant*Math.PI/2;v.push(vertex(d,ch,x,f.overlayY,z,.25+.234*Math.cos(rot),.5+.468*Math.sin(rot)))}for(let j=0;j<n;j++)d.idx.push(i,v[(j+1)%n],v[j]);}
 function drain(f,ch){const d=ch.metal,a=f.w/2,b=f.d/2,v=[];for(const [u,w,tu,tv]of[[-a,-b,.523,.065],[a,-b,.977,.065],[a,b,.977,.935],[-a,b,.523,.935]]){const [x,z]=surfacePoint(f,u,w);v.push(vertex(d,ch,x,f.overlayY,z,tu,tv))}d.idx.push(v[0],v[2],v[1],v[0],v[3],v[2]);}
 for(const f of features){const ch=chunk(f);if(f.kind==='patch')patch(f,ch);else if(f.kind==='cover')cover(f,ch);else drain(f,ch)}
 let draws=0,triangles=0;
 function makeMesh(ch,d,material,name){if(!d.idx.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(d.v,3));g.setAttribute('uv',new T.Float32BufferAttribute(d.uv,2));if(d.col.length)g.setAttribute('color',new T.Float32BufferAttribute(d.col,3));g.setIndex(d.idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,material);m.name=name;m.castShadow=false;m.receiveShadow=true;ch.group.add(m);draws++;triangles+=d.idx.length/3;}
 for(const ch of chunks.values()){makeMesh(ch,ch.patch,patchMat,'LuxRoadPatch99');makeMesh(ch,ch.metal,metalMat,'LuxRoadUtility99')}
 const counts={patch:0,cover:0,drain:0};for(const f of features)counts[f.kind]++;
 function update(){patchMat.color.copy(source.color);if(patchMat.normalMap!==source.normalMap){patchMat.normalMap=source.normalMap;patchMat.needsUpdate=true;}patchMat.roughness=source.roughness;patchMat.metalness=source.metalness;metalMat.roughness=WE.state==='rain'?.32:WE.state==='snow'?.70:.49;}
 S.add(root);update();let age=0;W.registerTick(dt=>{age+=dt;if(age>.55){age=0;update()}});
 window.LuxRoadWear870={version:'11.5.99',root,features,roadCount:new Set(features.map(f=>f.road)).size,rejected:proposal.rejected,runtimeRejected,update,report:()=>({features:features.length,counts,roads:new Set(features.map(f=>f.road)).size,local:features.filter(f=>f.local).length,draws,triangles,chunks:chunks.size,rejected:proposal.rejected.length,runtimeRejected:runtimeRejected.length,textureSize:[512,256],overlay:.003,patchRoughness:patchMat.roughness,metalRoughness:metalMat.roughness})};
}
