import {planDisplayStand} from './shop-display-plan-v115107.js';
// Original fabricated aluminium/glass storefront dimensions in existing bays.
// All decorative closed entries keep the original door centre and building footprint.
export function planStorefront125(home,side){
 const f=home.d/2,w=(home.w-1.86-1.42)/2,x=side*(1.15+w/2),doorX=x+side*w*.25,l=x-w/2,r=x+w/2,dl=doorX-.46,dr=doorX+.46;
 if(w<2.1||dl-l<.23||r-dr<.23)return null;
 const bottom=.48,top=2.86,doorBase=.19,doorTop=2.52,front=f-.062,glassZ=f+.016;
 const panes=[{kind:'display-left',a:l+.055,b:dl-.045,y0:bottom+.055,y1:top-.055},{kind:'display-right',a:dr+.045,b:r-.055,y0:bottom+.055,y1:top-.055},{kind:'door',a:dl+.095,b:dr-.095,y0:doorBase+.24,y1:doorTop-.12},{kind:'transom',a:dl+.055,b:dr-.055,y0:doorTop+.055,y1:top-.055}];
 const frames=[],sills=[],metal=[],add=(list,kind,a,b,y0,y1,z,depth)=>list.push({kind,x:(a+b)/2,y:(y0+y1)/2,z,w:b-a,h:y1-y0,d:depth});
 for(const k of[l,r])add(frames,'bay-jamb',k-.037,k+.037,bottom-.04,top+.045,front,.12);
 add(frames,'head',l-.035,r+.035,top-.045,top+.055,front,.115);
 for(const k of[dl,dr])add(frames,'door-jamb',k-.045,k+.045,doorBase,top+.045,front+.036,.105);
 add(frames,'transom',dl,dr,doorTop-.045,doorTop+.055,front+.045,.10);
 for(const [a,b]of[[l,dl],[dr,r]]){add(frames,'window-sill',a,b,bottom-.052,bottom+.048,front,.115);add(sills,'base-panel',a+.055,b-.055,.182,bottom-.055,front+.061,.067);if(b-a>1.82){const t=(a+b)/2;add(frames,'window-mullion',t-.026,t+.026,bottom+.05,top-.05,front+.045,.075);}}
 // The two visible door stiles and kick plate are separate from the transparent glazing.
 for(const k of[dl+.066,dr-.066])add(frames,'door-leaf-stile',k-.035,k+.035,doorBase+.04,doorTop-.045,front+.086,.065);
 add(frames,'leaf-head',dl+.04,dr-.04,doorTop-.13,doorTop-.045,front+.086,.065);
 add(frames,'kick-plate',dl+.04,dr-.04,doorBase+.025,doorBase+.24,front+.086,.06);
 add(metal,'threshold',dl+.02,dr-.02,.15,doorBase+.04,front+.08,.18);
 const handle=doorX-side*.27;add(metal,'pull-handle',handle-.026,handle+.026,1.08,1.48,front+.174,.036);for(const y of[1.12,1.44])add(metal,'handle-mount',handle-.035,handle+.035,y-.024,y+.024,front+.129,.091);
 return{home:home.id,side,x,w,l,r,dl,dr,doorX,bottom,top,doorBase,doorTop,front,glassZ,panes,frames,sills,metal};
}
export function storefrontGlassPixels125(size=64){const px=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/(size-1),v=y/(size-1),edge=Math.exp(-Math.min(u,1-u)*30),sky=Math.pow(v,1.8),glint=Math.exp(-Math.pow((u-.24-v*.24)/.052,2)),i=4*(y*size+x);
 px[i]=Math.round(155+75*sky+15*glint);px[i+1]=Math.round(185+54*sky+12*glint);px[i+2]=Math.round(206+40*sky+8*glint);px[i+3]=Math.round(44+66*sky+35*glint+28*edge);
 }return px;}
export function glassGeometry125(T,p){const pos=[],uv=[],idx=[];for(const q of p.panes){const j=pos.length/3;pos.push(q.a,q.y0,p.glassZ,q.b,q.y0,p.glassZ,q.b,q.y1,p.glassZ,q.a,q.y1,p.glassZ);uv.push(0,0,1,0,1,1,0,1);idx.push(j,j+1,j+2,j,j+2,j+3);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();return g;}
export function apartmentEntryFinish125(f){const front=f-.32,pieces=[];const add=(kind,x,y,z,w,h,d)=>pieces.push({kind,x,y,z,w,h,d});
 for(const s of[-1,1]){const x=s*.45;add('leaf',x,1.41,front+.093,.83,2.55,.085);add('frosted',x,1.78,front+.147,.63,1.49,.035);add('glass-rail',x,1.40,front+.174,.65,.044,.031);add('glass-rail',x,2.54,front+.171,.65,.039,.028);add('glass-divider',x,1.96,front+.174,.032,1.03,.029);
 const handle=x-s*.28;add('pull',handle,1.19,front+.21,.035,.43,.042);for(const y of[1.02,1.36])add('mount',handle,y,front+.18,.056,.046,.078);add('kick',x,.26,front+.145,.72,.16,.022);}
 add('intercom',-.99,1.39,front+.145,.11,.29,.036);add('intercom-button',-.99,1.32,front+.17,.054,.047,.018);add('intercom-grille',-.99,1.48,front+.17,.078,.073,.018);return pieces;}

// Keep all 64 original display IDs and original neutral product designs, but
// place each pair in the larger genuine window opening, not behind the door.
export function storefrontDisplays125(homes){const out=[];for(const [index,h]of homes.entries())for(const bay of[-1,1]){const p=planStorefront125(h,bay);if(!p)continue;const spans=p.panes.filter(q=>q.kind.startsWith('display')).sort((a,b)=>(b.b-b.a)-(a.b-a.a));const q=spans[0],w=q.b-q.a,span=Math.min(p.w*.27,w*.43);for(const [i,stand]of[-1,1].entries())out.push(planDisplayStand({id:h.id+'-display-'+bay+'-'+stand,home:h.id,index,bay,stand,x:q.a+w*(i===0?.25:.75),span,f:h.d/2}));}return out;}
export function storefrontBackingPixels125(size=64){const px=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){const u=x/(size-1),v=y/(size-1),panel=Math.abs(Math.sin(u*Math.PI*4)),seam=Math.exp(-panel*24),grain=Math.sin((x*43+y*19)*.73)*2.1+Math.cos((x*13-y*39)*.81)*1.3,shade=Math.round(218+13*v+5*Math.sin(u*Math.PI)-16*seam+grain),i=(y*size+x)*4;px[i]=Math.min(255,shade+7);px[i+1]=Math.min(255,shade+3);px[i+2]=Math.max(0,shade-5);px[i+3]=255;}return px;}
// The existing court geometry stays the same. Project 2m pavement repeats
// in physical local coordinates rather than stretching one tile across facade.
export function storefrontPavingUV125(T,g,x,y,z){const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,v=new T.Vector3(),a=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);a.fromBufferAttribute(n,i);if(Math.abs(a.y)>.9)uv.setXY(i,(v.x+x)/2,(v.z+z)/2);else uv.setXY(i,(Math.abs(a.x)>.9?v.z+z:v.x+x)/2,(v.y+y)/2);}uv.needsUpdate=true;return g;}
