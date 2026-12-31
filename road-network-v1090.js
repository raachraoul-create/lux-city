import {FUEL_SITE} from './fuel-access-plan-v115160.js?b=20261231v166';
import {extraTraffic149} from './population-expansion-v115149.js';
import {cityPopulationCapacity146} from './traffic-population-v115146.js';
import {addMotorwayBarriers} from './motorway-barrier-batch-v115136.js';
import * as RoadGeometry from './road-geometry-v1153.js';
const {roadProjection}=RoadGeometry; // Older cached helpers safely use their exact scalar path.
import {STREET_FINISH_SIZE,streetFinishPixels126,makeKerbTexture126} from './street-finish-v115126.js';
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js';
let q=setInterval(()=>{if(!window.LuxWorld?.scene||!window.LuxWorld?.roads||!window.LuxWorld?.cars)return;clearInterval(q);init(window.LuxWorld)},140);
function init(W){
 const S=W.scene,mobile=matchMedia('(pointer:coarse)').matches||innerWidth<900;
 const old=S.getObjectByName('LuxRoadNetwork1090');if(old)S.remove(old);
 // Hide the five rectangular legacy roads from game-core. They stay only as historical geometry references.
 for(const r of W.roads||[])if(r.mesh)r.mesh.visible=false;
 W.roads.length=0;
 const root=new T.Group();root.name='LuxRoadNetwork1090';S.add(root);
 const M=(c,r=.88,m=.02,e=0,ei=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,emissive:e,emissiveIntensity:ei});
 const asphalt=M(0x303438,.94,.018),motorAsphalt=M(0x282d31,.91,.025),walk=M(0xb9b7b0,.94,.01),curb=M(0xbfc0bb,.88,.04),white=M(0xefede6,.68,.02),amber=M(0xdab54c,.68,.02),barrier=M(0x8f969a,.35,.54),grass=M(0x557348,.98,.01);
 // Shared texture sheets: the active curved roads do not have a legacy .mesh record.
 function pavement(kind){
   const n=STREET_FINISH_SIZE,c=document.createElement('canvas');c.width=c.height=n;
   const ctx=c.getContext('2d',{alpha:false});
   ctx.putImageData(new ImageData(streetFinishPixels126(kind),n,n),0,0);
   const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
   tex.anisotropy=Math.min(mobile?2:8,W.renderer?.capabilities?.getMaxAnisotropy?.()||1);
   return tex;
 }
 const aggregate=pavement('road'),paving=pavement('walk');
 asphalt.color.setHex(0x55595c);asphalt.map=aggregate;
 motorAsphalt.color.setHex(0x46494d);motorAsphalt.map=aggregate;
 walk.map=paving;curb.color.setHex(0xd0c8b9);
 W.roadSurfaceMaterials=[asphalt,motorAsphalt];
 W.roadWalkTexture=paving;
 W.roadKerbTexture=makeKerbTexture126(T,mobile,W.renderer?.capabilities?.getMaxAnisotropy?.()||1);
 const A=(g,m,x,y,z,p=root)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=false;o.receiveShadow=true;p.add(o);return o};
 const roadPaths=[],trafficRoutes=[],junctions=[],signalCrossroads=[];
 function sample(ctrl,closed=false,step=5){
   const c=new T.CatmullRomCurve3(ctrl.map(p=>new T.Vector3(p[0],0,p[1])),closed,'centripetal',.5),len=Math.max(1,c.getLength()),n=Math.max(8,Math.ceil(len/step)),out=[];
   for(let i=0;i<(closed?n:n+1);i++){let p=c.getPointAt(i/n);out.push([p.x,p.z])}
   return out
 }
 function normalAt(pts,i){
   const a=pts[(i-1+pts.length)%pts.length],b=pts[(i+1)%pts.length],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
   return [dz/d,-dx/d]
 }
 function offsetPath(pts,off,closed=true){
   return pts.map((p,i)=>{let a=i===0&&!closed?pts[0]:pts[(i-1+pts.length)%pts.length],b=i===pts.length-1&&!closed?pts[pts.length-1]:pts[(i+1)%pts.length],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;return[p[0]+dz/d*off,p[1]-dx/d*off]})
 }
 function ribbon(pts,width,mat,y=.085,closed=false,parent=root,visible=()=>true){
   const vs=[],idx=[],uv=[],n=pts.length;
   for(let i=0;i<n;i++){
     let a=i===0&&!closed?pts[0]:pts[(i-1+n)%n],b=i===n-1&&!closed?pts[n-1]:pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1,nx=dz/d,nz=-dx/d;
     vs.push(pts[i][0]+nx*width/2,y,pts[i][1]+nz*width/2,pts[i][0]-nx*width/2,y,pts[i][1]-nz*width/2)
   }
   const tile=mat===walk?2.45:5.2;
   for(let i=0;i<vs.length;i+=3)uv.push(vs[i]/tile,vs[i+2]/tile);
   const segs=closed?n:n-1;for(let i=0;i<segs;i++){let j=(i+1)%n,a=i*2,b=j*2;if(visible(pts[i],pts[j]))idx.push(a,a+1,b+1,a,b+1,b)}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();const o=new T.Mesh(g,mat);o.receiveShadow=true;o.castShadow=false;parent.add(o);return o
 }
 // Batch all markings from one road into a single indexed mesh instead of thousands of tiny box meshes.
 function markSegments(pts,off=0,dashed=true,closed=false,mat=white,width=.11,visible=()=>true){
   const p=offsetPath(pts,off,closed),n=p.length,segs=closed?n:n-1,verts=[],faces=[],half=width/2;
   for(let i=0;i<segs;i++){
     if(dashed&&i%3!==0)continue;
     const a=p[i],b=p[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
     if(!visible(a,b))continue;
     if(len<.2)continue;
     const length=dashed?Math.min(len*.84,4.2):len+.15,ex=dx/len*length/2,ez=dz/len*length/2,nx=dz/len*half,nz=-dx/len*half;
     const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,j=verts.length/3;
     verts.push(mx-ex+nx,.148,mz-ez+nz,mx-ex-nx,.148,mz-ez-nz,mx+ex+nx,.148,mz+ez+nz,mx+ex-nx,.148,mz+ez-nz);
     faces.push(j,j+1,j+3,j,j+3,j+2);
   }
   if(!faces.length)return;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.setIndex(faces);geo.computeVertexNormals();
   const mesh=new T.Mesh(geo,mat);mesh.castShadow=false;mesh.receiveShadow=false;root.add(mesh)
 }
 function pushRoadRecords(pts,width,kind,closed=false){
   const n=pts.length,segs=closed?n:n-1;
   for(let i=0;i<segs;i++){let a=pts[i],b=pts[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);W.roads.push({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,w:width,l:len,rot:Math.atan2(dx,dz),curve:true,kind,highway:kind==='motorway',a,b})}
 }
 function cityRoad(name,ctrl,width=9.2,sidewalk=true,closed=false){
   const pts=Object.freeze(sample(ctrl,closed,4.5).map(Object.freeze));RoadGeometry.registerStaticRoadProjection?.(pts);ribbon(pts,width,asphalt,name==='tankstelle-zufahrt'?.094:.09,closed);
   pushRoadRecords(pts,width,name,closed);roadPaths.push({name,pts,width,closed,sidewalk,kind:'city'});return pts
 }
 // Innenstadt: immer genau eine Spur pro Richtung, mit leichten natürlichen Kurven.
 const mainNS=cityRoad('hauptstrasse',[[-3,-315],[-7,-230],[-2,-145],[5,-55],[1,30],[-5,118],[3,205],[0,315]],9.4,true,false);
 const westNS=cityRoad('weststrasse',[[-124,-238],[-130,-170],[-122,-98],[-128,-20],[-119,58],[-127,140],[-123,238]],8.8,true,false);
 const eastNS=cityRoad('oststrasse',[[123,-238],[117,-168],[127,-92],[120,-8],[130,70],[121,148],[125,238]],8.8,true,false);
 const southEW=cityRoad('suedallee',[[-305,-130],[-220,-137],[-135,-131],[-45,-126],[48,-134],[142,-123],[225,-130],[305,-127]],9.0,true,false);
 const northEW=cityRoad('nordallee',[[-305,136],[-220,128],[-132,134],[-42,139],[52,129],[145,139],[225,132],[305,136]],9.0,true,false);
 // The road centre lines, rather than a legacy grid, define every four-way junction.
 for(const vertical of [westNS,mainNS,eastNS])for(const horizontal of [southEW,northEW]){
   const join=junction(vertical,horizontal);
   if(!join)continue;
   junctions.push(join.pt);
   if(vertical===mainNS)signalCrossroads.push({point:join.pt,ns:join.a,ew:join.b,ewName:horizontal===southEW?'suedallee':'nordallee'});
 }
  // Ungleichmäßiger, gerundeter Stadtring statt rechteckigem Raster.
 const ringCtrl=[[-205,-320],[-50,-314],[112,-326],[252,-302],[326,-225],[344,-85],[337,75],[304,220],[212,302],[62,321],[-92,314],[-232,292],[-318,206],[-341,64],[-333,-92],[-298,-238]];
 const ring=cityRoad('stadtring',ringCtrl,10.0,true,true);
 // Zwei verständliche, geschwungene Autobahnzubringer.
 const westFeed=cityRoad('zubringer-west',[[-205,-318],[-232,-341],[-260,-365],[-292,-386],[-325,-398]],7.2,false,false);
 const eastFeed=cityRoad('zubringer-ost',[[210,-316],[235,-337],[266,-357],[300,-375],[330,-389]],7.2,false,false);
 // Tankstellen-Servicezufahrt: eigenes Grundstück, nicht Teil einer Durchgangsfahrbahn.
 const stationDrive=cityRoad('tankstelle-zufahrt',FUEL_SITE.drive,6.5,false,false);

 // Keep lane stripes and paving outside true intersections.
 const coreRoads=roadPaths.slice(0,5);
 for(const road of roadPaths){
   const {pts,width,closed,sidewalk}=road;
   const besideStation=road.name===FUEL_SITE.road;
   const outsideJunction=(a,b)=>{
     const sample=[a,[(a[0]+b[0])*.5,(a[1]+b[1])*.5],b];
     if(besideStation&&sample.some(p=>roadProjection(stationDrive,p[0],p[1])?.d2<(3.25+1.3)**2))return false;
     return !coreRoads.includes(road)||!coreRoads.some(other=>{
       if(other===road)return false;
       const max=other.width*.5+1.2;
       return sample.some(p=>roadProjection(other.pts,p[0],p[1])?.d2<max*max);
     });
   };
   // Private access remains a continuous asphalt merge, not a second set of
   // centre stripes over the main ring. Cut its crossing of the ring curb.
   if(road.name!=='tankstelle-zufahrt')markSegments(pts,0,true,closed,white,.10,outsideJunction);
   if(sidewalk)for(const side of [-1,1]){
     const edge=offsetPath(pts,side*(width/2+1.15),closed);
     ribbon(edge,1.75,walk,.105,closed,root,outsideJunction);
     markSegments(pts,side*(width/2+.18),false,closed,curb,.08,outsideJunction);
   }
 }
 // Autobahn: klarer geteilter Außenring, 2 Spuren pro Richtung, Mittelstreifen.
 const mwCtrl=[[-330,-397],[-425,-310],[-475,-120],[-466,90],[-390,290],[-210,410],[20,438],[235,404],[405,275],[472,70],[456,-155],[365,-340],[170,-430],[-75,-438]];
 const mw=Object.freeze(sample(mwCtrl,true,6.0).map(Object.freeze)),carriage=7.4,sep=4.8;RoadGeometry.registerStaticRoadProjection?.(mw);
 for(const side of[-1,1]){
   const cp=offsetPath(mw,side*sep,true);ribbon(cp,carriage,motorAsphalt,.105,true);markSegments(cp,0,true,true,white,.11);
   markSegments(cp,side*(carriage/2-.35),false,true,white,.10);
   // innere Begrenzung am Mittelstreifen
   markSegments(cp,-side*(carriage/2-.35),false,true,amber,.11);
   pushRoadRecords(cp,carriage,'motorway',true)
 }
 roadPaths.push({name:'autobahn',pts:mw,width:carriage*2+sep*2,closed:true,kind:'motorway'});
 // Mittelgrün + Leitplanke, sparsam auf Mobilgeräten.
 const median=offsetPath(mw,0,true);ribbon(median,2.6,grass,.075,true);
 const barrierPts=offsetPath(mw,0,true),barrierBatch136=addMotorwayBarriers(T,root,barrierPts,barrier,mobile);

 // Nur echte Kreuzungsflächen; keine zufälligen Zebrastreifen.
 for(const [x,z] of junctions){
   const geometry=new T.CircleGeometry(8.3,24),positions=geometry.attributes.position,uv=geometry.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,(x+positions.getX(i))/5.2,(z-positions.getY(i))/5.2);
   let p=A(geometry,asphalt,x,.125,z);p.rotation.x=-Math.PI/2;
 }

 // Verkehrsrouten: rechter Fahrstreifen je Fahrtrichtung.
 function addLoop(c,speed,kind,lane=2.15){
   // Game +Z forward means screen-right is (-dz,+dx), the opposite of offsetPath's normal.
   const f=offsetPath(c,-lane,true),b=offsetPath([...c].reverse(),-lane,true);
   trafficRoutes.push({points:f,speed,kind},{points:b,speed,kind})
 }
 // Build turns at the actual intersections, not a smoothed rectangle through the lots.
 function junction(a,b){
   const cross=(x,z,u,v)=>x*v-z*u;
   for(let i=0;i<a.length-1;i++)for(let j=0;j<b.length-1;j++){
     const [x,z]=a[i],[u,v]=b[j],dx=a[i+1][0]-x,dz=a[i+1][1]-z,ex=b[j+1][0]-u,ez=b[j+1][1]-v;
     const den=cross(dx,dz,ex,ez);if(Math.abs(den)<1e-8)continue;
     const t=cross(u-x,v-z,ex,ez)/den,k=cross(u-x,v-z,dx,dz)/den;
     if(t>=0&&t<=1&&k>=0&&k<=1)return {a:i+t,b:j+k,pt:[x+t*dx,z+t*dz]};
   }
   return null;
 }
 function cityLoop(side){
   const loop=[mainNS,northEW,side,southEW],joins=loop.map((r,i)=>junction(r,loop[(i+1)%loop.length]));
   if(joins.some(j=>!j))return null;
   const points=[];
   for(let i=0;i<loop.length;i++){
     const prev=joins[(i+loop.length-1)%loop.length],next=joins[i],r=loop[i];
     const pair=r.slice(Math.floor(Math.min(prev.b,next.a))+1,Math.ceil(Math.max(prev.b,next.a)));
     points.push(prev.pt,...(prev.b<next.a?pair:pair.reverse()));
   }
   return points.filter((p,i)=>!i||Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>.04);
 }
 for(const [side,speed] of [[eastNS,5.3],[westNS,5.2]]){
   const points=cityLoop(side);if(points)addLoop(points,speed,'city');
 }
 addLoop(ring,6.3,'ring',2.25);
 // Autobahn: zwei Spuren pro Richtung.
 const mwRev=[...mw].reverse();
 for(const off of[3.0,6.35])trafficRoutes.push({points:offsetPath(mw,off,true),speed:9.2+(off>5?0.7:0),kind:'motorway'});
 for(const off of[3.0,6.35])trafficRoutes.push({points:offsetPath(mwRev,off,true),speed:9.2+(off>5?0.7:0),kind:'motorway'});

 // Deutlich mehr Verkehr, aber ohne Kasten-Klon direkt im Straßenmodul.
 const extraColors=[0x244f78,0xa23d3b,0xe8e6df,0x262b30,0x50724d,0xc28b37,0x6c4f83,0xb9b5ab,0x1f6b68,0xcf6a34,0x6f1f36,0x8da2b0];
 function trafficSeed(i){const g=new T.Group();g.userData={speed:5.0+(i%5)*.5,r:2.35,halfW:1.0,halfL:2.2,roadNetwork1090:true,seedColor:extraColors[i%extraColors.length]};g.visible=true;S.add(g);W.cars.push(g);return g}
 const addCount=mobile?12:24;for(let i=0;i<addCount;i++)trafficSeed(i);
 const expansion149=extraTraffic149(cityPopulationCapacity146(mobile,navigator.hardwareConcurrency,navigator.deviceMemory));for(let i=0;i<expansion149.length;i++){const v=trafficSeed(addCount+i);v.userData.extraTraffic149=true;v.userData.preferredRoute149=expansion149[i];v.visible=false;}

 // Kurvenbasierte Fahrbahnprüfung, damit Bäume/Gebäude/Deko nicht auf die neue Straße gesetzt werden.
 const allSurfaces=[...roadPaths.map(r=>({pts:r.pts,width:r.width,closed:r.closed})),{pts:offsetPath(mw,sep,true),width:carriage,closed:true},{pts:offsetPath(mw,-sep,true),width:carriage,closed:true}];
 function segDist(px,pz,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],l2=dx*dx+dz*dz||1,t=((px-a[0])*dx+(pz-a[1])*dz)/l2;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(a[0]+dx*t),pz-(a[1]+dz*t))}
 // Spatial lookup: nearby road segments only, rather than scanning every road on each placement/collision query.
 const roadCellSize=24,roadIndexPad=12,roadCells=new Map();
 for(const r of allSurfaces){
   const n=r.pts.length,count=r.closed?n:n-1;
   for(let i=0;i<count;i++){
     const a=r.pts[i],b=r.pts[(i+1)%n],margin=r.width/2+roadIndexPad;
     const seg={a,b,halfWidth:r.width/2,minX:Math.min(a[0],b[0]),maxX:Math.max(a[0],b[0]),minZ:Math.min(a[1],b[1]),maxZ:Math.max(a[1],b[1])};
     const x0=Math.floor((seg.minX-margin)/roadCellSize),x1=Math.floor((seg.maxX+margin)/roadCellSize);
     const z0=Math.floor((seg.minZ-margin)/roadCellSize),z1=Math.floor((seg.maxZ+margin)/roadCellSize);
     for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){
       const key=ix+','+iz;let bucket=roadCells.get(key);
       if(!bucket){bucket=[];roadCells.set(key,bucket)}bucket.push(seg)
     }
   }
 }
 W.onRoad=(x,z,pad=5)=>{
   const ix=Math.floor(x/roadCellSize),iz=Math.floor(z/roadCellSize),range=Math.ceil(Math.max(0,pad-roadIndexPad)/roadCellSize),seen=range?new Set():null;
   for(let ox=-range;ox<=range;ox++)for(let oz=-range;oz<=range;oz++){
     for(const seg of roadCells.get((ix+ox)+','+(iz+oz))||[]){
       if(seen){if(seen.has(seg))continue;seen.add(seg)}
       const limit=seg.halfWidth+pad;
       if(x<seg.minX-limit||x>seg.maxX+limit||z<seg.minZ-limit||z>seg.maxZ+limit)continue;
       if(segDist(x,z,seg.a,seg.b)<=limit)return true
     }
   }
   return false
 };

 // Klare Autobahnbeschilderung statt Schild-Chaos.
 function sign(text,sub,x,z,rot=0){
   const c=document.createElement('canvas');c.width=760;c.height=250;let cx=c.getContext('2d');cx.fillStyle='#23543c';cx.fillRect(0,0,760,250);cx.strokeStyle='#fff';cx.lineWidth=10;cx.strokeRect(10,10,740,230);cx.fillStyle='#fff';cx.textAlign='center';cx.font='900 54px Arial';cx.fillText(text,380,96);cx.font='700 31px Arial';cx.fillText(sub,380,164);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
   let g=new T.Group();g.position.set(x,0,z);g.rotation.y=rot;root.add(g);for(const sx of[-1,1])A(new T.CylinderGeometry(.07,.09,5.5,8),barrier,sx*3.4,2.75,0,g);A(new T.PlaneGeometry(7.1,2.3),new T.MeshBasicMaterial({map:tx,toneMapped:false}),0,5.15,0,g)
 }
 sign('A-LUX 1','WEST · ZENTRUM',-300,-392,Math.PI*.08);sign('A-LUX 1','OST · TANKEN/LADEN',315,-382,-Math.PI*.10);

 window.LuxRoadNetwork1090=window.LuxRoadNetwork1100=window.LuxRoadNetwork1200={version:'12.0.1',root,roadPaths,trafficRoutes,junctions,signalCrossroads,station:{x:FUEL_SITE.x,z:FUEL_SITE.z,yaw:FUEL_SITE.yaw,road:FUEL_SITE.road,drive:stationDrive},motorway:mw,barrierBatch136,addedCars:addCount,extraCars149:expansion149.length}
}
