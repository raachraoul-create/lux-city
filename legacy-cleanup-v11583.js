import {scanLegacyScene} from './legacy-clearance-v11583.js?b=20261226v87';
let attempts=0;
const timer=setInterval(()=>{
 const W=window.LuxWorld,district=window.LuxDistrict11539,premium=window.LuxPremium940,nature=window.LuxNature830,graphics=window.LuxGraphics950,worldRealism=window.LuxWorldRealism730,network=window.LuxRoadNetwork1200;
 if(!W?.scene||!district||!premium?.ringBlocks||!nature?.root||!graphics?.root||!worldRealism?.details||!network?.roadPaths){if(++attempts>200)clearInterval(timer);return;}
 clearInterval(timer);if(window.LuxLegacyCleanup83)return;
 const deps={district,premium,nature,graphics,worldRealism,network,services:window.LuxCityServices?.buildings||[],doors:Object.values(window.LuxSystems330?.doors||{})};
 const report=scanLegacyScene(W,deps,true);window.LuxLegacyCleanup83={version:'11.5.83',report,verify:()=>scanLegacyScene(W,deps,false)};
},200);
