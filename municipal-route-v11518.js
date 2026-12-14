// Take one complete legal-direction city loop from the route network and
// offset only the start index, not the route geometry.
export function municipalServiceLoop(routes, depot=[125,-310]){
 const loop=routes?.find(r=>r.kind==='ring'&&r.points?.length>2)?.points;
 if(!loop?.every(p=>Number.isFinite(p?.[0])&&Number.isFinite(p?.[1])))return [];
 let nearest=0,best=Infinity;
 for(let i=0;i<loop.length;i++){
  const p=loop[i],d=(p[0]-depot[0])**2+(p[1]-depot[1])**2;
  if(d<best){best=d;nearest=i}
 }
 return [...loop.slice(nearest),...loop.slice(0,nearest+1)];
}
