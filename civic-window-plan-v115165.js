// One consistent family of framed civic windows on all four walls.
// No legacy pane may coexist with a civic window bay. Coordinates are local
// to the square existing building, before the bank's real road-facing yaw.
export function civicWindowPlan165({w,l,h}){
 if(![w,l,h].every(Number.isFinite)||w<12||l<12||h<7)return[];
 const top=h-1.75,low=4.25,upperH=Math.min(1.55,top-low);
 const rows=[{name:'ground',y:1.98,height:2.5},{name:'upper',y:(top+low)/2,height:upperH}];
 const faces=[{face:'front',x:0,z:l/2,yaw:0,span:w},{face:'right',x:w/2,z:0,yaw:Math.PI/2,span:l},{face:'back',x:0,z:-l/2,yaw:Math.PI,span:w},{face:'left',x:-w/2,z:0,yaw:-Math.PI/2,span:l}];
 const bays=[];
 for(const face of faces)for(const row of rows)for(const sign of[-1,1]){
  const u=sign*face.span*.31,width=Math.min(3.35,face.span*.25);
  bays.push({...face,...row,u,width});
 }
 return bays;
}
