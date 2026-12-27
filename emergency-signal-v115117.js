// Original functional warning lights for the fictional Lux City fleet.
const reducedMotion=typeof matchMedia==='function'?matchMedia('(prefers-reduced-motion: reduce)'):null;
export const active=f=>!!(f?.mission?.active&&(f.state==='out'||f.state==='scene')&&f.v?.visible!==false);
export function readSignals(f,dt){
 const on=active(f); f.signalTime117=on?((f.signalTime117||0)+Math.max(0,Math.min(.2,dt||0)))%1.1:0;
 const steady=on&&!!reducedMotion?.matches;
 // At most two short pulses in any rolling one-second window; no scene lights.
 // Respect the device/browser preference with a steady, lower-emission lens.
 const flash=on&&!steady&&(f.signalTime117<.16||(f.signalTime117>=.30&&f.signalTime117<.46));
 const intensity=steady?.60:flash?3.2:.10;
 const modern=f.v.userData.blueLights117||f.v.userData.fireLights117;
 if(modern?.length){for(const b of modern){b.visible=true;b.material.emissiveIntensity=intensity}f.bar.visible=false;}
 else {f.bar.visible=flash||steady;f.bar.material.emissiveIntensity=intensity;}
 f.v.userData.activeSignal117=on;return{on,flash,steady,intensity};
}

if(typeof window!=='undefined')window.LuxEmergencySignal117={active,readSignals};
