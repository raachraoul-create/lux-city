const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('game-core-v711.js','utf8'),use=vm.runInNewContext(source.slice(source.indexOf('function usesLegacyNPC('),source.indexOf('function stepWorld('))+'\nusesLegacyNPC');
assert(use({dir:1}));assert(!use({route:[[0,0],[1,1]]}));assert(use({route:[]}));assert(!use({route:[[0,0]]}));assert(!use({city450:true}));assert(!use({city370:true}));assert(!use({city440:true}));
const city=fs.readFileSync('city-life-v860.js','utf8');assert(city.includes('!C?.blockedStatic(nx,nz,.3)&&!C?.blockedRing?.(nx,nz,.55)'));
console.log('Legacy and routed NPCs have one movement owner, with same ring clearance PASS');
