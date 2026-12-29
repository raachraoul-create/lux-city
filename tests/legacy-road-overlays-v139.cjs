const assert=require('node:assert/strict'),fs=require('node:fs');
const legacy=fs.readFileSync('visual-upgrade-v970.js','utf8'),current=fs.readFileSync('road-wear-v870.js','utf8'),entry=fs.readFileSync('index.html','utf8');
assert(!legacy.includes('BoxGeometry(2.8,.025,7.2)'));
assert(!legacy.includes('const roadMarks='));
assert(legacy.includes('for(const [x,z] of [[-2,42],[2,-47],[-123,92],[127,-98],[-64,136],[70,-134]])'));
assert(current.includes('Actual asphalt silhouette changed')&&current.includes('LuxRoadPatch99')&&current.includes('LuxRoadUtility99'));
assert(entry.includes('visual-upgrade-v970.js?b=')&&!entry.includes('visual-upgrade-v970.js?b=20261226v88')&&entry.includes('road-wear-v870.js'));
console.log('PASS obsolete opaque boxes absent; original round covers and validated new textured road details preserved; new entry version.');
