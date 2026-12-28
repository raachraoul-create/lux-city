// Three.js 0.180: setPixelRatio() already invokes setSize(). A drawing-buffer
// resize can synchronize outstanding GPU work; avoid redundant reallocations.
export function rendererSizer(R,T){
 const size=new T.Vector2();
 return function resize(width,height,ratio=R.getPixelRatio(),updateStyle=false,force=false){
   if(!Number.isFinite(width)||!Number.isFinite(height)||width<1||height<1||!Number.isFinite(ratio)||ratio<=0)return false;
   R.getSize(size);
   const changed=force===true||size.x!==width||size.y!==height||R.getPixelRatio()!==ratio;
   if(changed)R.setDrawingBufferSize(width,height,ratio);
   if(updateStyle){
     const style=R.domElement.style,w=width+'px',h=height+'px';
     if(style.width!==w)style.width=w;if(style.height!==h)style.height=h;
   }
   return changed;
 };
}
