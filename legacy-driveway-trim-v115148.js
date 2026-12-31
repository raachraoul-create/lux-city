import './hardscape-plant-clearance-v115158.js';
import {trimRows148,slabGeometry148} from './legacy-driveway-trim-plan-v115148.js';
let waited=0;const timer=setInterval(()=>{
 const W=window.LuxWorld,R=window.LuxRoadNetwork1200,N=window.LuxNeighborhoodAccess94;
 if(!W?.scene||!R?.root||!N?.root||!window.LuxResidentialAccess129?.ready||!window.LuxResidentialFoot134?.ready){if(++waited>300)clearInterval(timer);return;}
 clearInterval(timer);mount(W,R,N);
},250);
function mount(W,R,N){
 const T=W.THREE,roadMaterials=new Set(W.roadSurfaceMaterials),roads=[],legacy=[];
 for(const root of [R.root,N.root])root.traverse(o=>{if(o.isMesh&&o.visible&&roadMaterials.has(o.material))roads.push(o)});
 W.scene.traverse(o=>{if(o.isMesh&&o.userData.residentialAccess&&o.geometry?.parameters?.width===4.2&&o.geometry.parameters.height===.075)legacy.push(o)});
 W.scene.updateMatrixWorld(true);
 const api={ready:false,clipped:[],unchanged:[],visibleLegacy:legacy.filter(o=>o.visible).length,rays:0,maxSliceMs:0};window.LuxLegacyDriveTrim148=api;
 const ray=new T.Raycaster(),p=new T.Vector3(),down=new T.Vector3(0,-1,0);ray.far=3;
 function* work(){for(let id=0;id<legacy.length;id++){
   const o=legacy[id];if(!o.visible)continue;
   const {width,length:unused,depth:length,height}=o.geometry.parameters;
   const old=o.geometry;
   const road=(x,z)=>{p.set(x,0,z).applyMatrix4(o.matrixWorld);p.y=2;ray.set(p,down);api.rays++;return ray.intersectObjects(roads,false).length>0;};
   const plan=yield* trimRows148(width,length,road);
   if(!plan){api.unchanged.push(id);continue;}
   const {v,ix}=slabGeometry148(plan,length,height),g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();o.geometry=g;old.dispose();
   api.clipped.push({id,width,length,height,rows:plan,removedArea:plan.slice(1).reduce((s,b,i)=>s+(length/2-(b.z+plan[i].z)/2)*(b.x-plan[i].x),0)});
   yield;
 }}
 const it=work();function step(){const s=performance.now();try{let done=false;while(performance.now()-s<3){const v=it.next();if(v.done){done=true;break;}}api.maxSliceMs=Math.max(api.maxSliceMs,performance.now()-s);if(done){api.ready=true;}else setTimeout(step,16);}catch(e){api.error=String(e);console.warn('Legacy driveway trim stopped',e);}}step();
}
