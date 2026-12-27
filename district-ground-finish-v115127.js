import {facadeBox} from './district-architecture-v11563.js';
// Existing plinths retain their envelope; textures and small façade details
// are decorative closed windows, never new accessible doors or businesses.
export function districtPlinthFinish127(variant){
 const i=((variant%5)+5)%5;
 return{color:['#ada18c','#a8b1a9','#b6a78e','#926e5f','#b8b2a8'][i],masonry:i===3?2:1,stone:['#d4c7b1','#c4cdc5','#cfbf9f','#ba9b89','#c9c4b8'][i],frame:['#4b4c47','#495754','#53514a','#5f4b43','#50575a'][i],sill:['#9f9889','#9ea59e','#aa9b80','#a2826f','#a4a099'][i]};
}
export function districtGroundPlan127(lot,front,residenceFront,variant){
 if(lot.zone==='edge')return{windows:[],body:[],faces:[]};
 const style=districtPlinthFinish127(variant),tower=lot.zone==='tower',plinth=tower?4:2.55,windows=[],body=[],faces=[];
 for(const alongX of[true,false])for(const side of[-1,1]){
  if(front?.alongX===alongX&&front.side===side)continue; // actual storefront unchanged
  const span=alongX?lot.w:lot.d,depth=alongX?lot.d:lot.w;
  const hasEntrance=!front&&residenceFront?.alongX===alongX&&residenceFront.side===side&&!tower;
  // Respect the original recessed corner: perpendicular front recess stops
  // before the corner; all pane footprints keep at least .72m wall piers.
  const windowW=Math.min(span*.22,tower?3.0:2.65),windowH=tower?1.95:1.55,y=tower?1.65:1.29;
  if(windowW<.70||span<4.2)continue;
  const color=['#536d78','#67808b','#5b717d','#657a82','#566e79'][variant%5];
  const add=(offset,yy,w,h,near,thickness,c,finish=0)=>facadeBox(alongX,side,lot.x,lot.z,depth,offset,yy,w,h,near,thickness,c,finish);
  for(const delta of[-span*.25,span*.21]){
   if(Math.abs(delta)+windowW/2+.1>span/2-.72||hasEntrance&&Math.abs(delta)-windowW/2-.1<.98)continue;
   const box=add(delta,y,windowW+.14,windowH+.15,.018,.036,style.frame);
   const pane=add(delta,y,windowW,windowH,.043,.037,color);
   const sill=add(delta,y-windowH/2-.052,windowW+.22,.094,.042,.071,style.sill,1);
   body.push(box,sill);faces.push(pane);
   windows.push({lot:[lot.x,lot.z],zone:lot.zone,alongX,side,offset:delta,y,width:windowW,height:windowH,face:pane,frame:box,sill,addedSide:!alongX});
  }
  // Slim horizontal stone base cap and upper edge, never across a true
  // entrance or a shop recess. Keep decor inside original .08m lot margin.
  if(hasEntrance){
   const half=span/2,left=half-1.10;if(left>1)for(const d of[-1,1])body.push(add(d*(1.10+left/2),.19,left-.06,.16,.018,.035,style.sill,1));
  }else body.push(add(0,.19,span-.13,.16,.018,.035,style.sill,1));
  // The existing Z-facing elevations already have their original upper
  // course rhythm; spend extra geometry only on previously blank X sides.
  if(!alongX)body.push(add(0,plinth-.14,span-.10,.12,.028,.052,style.stone,1));
 }
 return{windows,body,faces};
}
