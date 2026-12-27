const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('emergency-v501.js','utf8'),start=s.indexOf('function projectRoad114'),end=s.indexOf('function fireRoadPlan114');
const fn=vm.runInNewContext(s.slice(start,end)+';actualRoadRoute114');
const roads=[
 {name:'hauptstrasse',pts:[[0,-20],[0,-10],[0,0],[0,10],[0,20]]},
 {name:'weststrasse',pts:[[-10,-20],[-10,-10],[-10,0],[-10,10],[-10,20]]},
 {name:'oststrasse',pts:[[10,-20],[10,-10],[10,0],[10,10],[10,20]]},
 {name:'suedallee',pts:[[-20,-10],[-10,-10],[0,-10],[10,-10],[20,-10]]},
 {name:'nordallee',pts:[[-20,10],[-10,10],[0,10],[10,10],[14,12],[20,12]]}
],j=[[-10,-10],[0,-10],[10,-10],[-10,10],[0,10],[10,10]],snapshot=JSON.stringify(roads);
const route=fn(roads,j,[19,10],[1,-18]);assert(route&&route.points.length>4);assert.deepEqual(JSON.parse(JSON.stringify(route.from)),[19,12]);assert.deepEqual(JSON.parse(JSON.stringify(route.to)),[0,-18]);assert(route.points.some(p=>p[0]===10&&p[1]===10)||route.points.some(p=>p[0]===0&&p[1]===10));assert.equal(JSON.stringify(roads),snapshot);
assert.equal(fn(roads,[],[19,10],[1,-18]),null,'No invented cross-road shortcuts');
assert.equal(fn(roads,j,[200,200],[1,-18]),null);
const ds=s.slice(s.indexOf('function dense('),s.indexOf('function roadType('));const rs=s.slice(s.indexOf('function reverseTraveled114'),s.indexOf('function setRoute('));const rev=vm.runInNewContext(ds+rs+';reverseTraveled114');
const path=[{x:0,z:0},{x:2,z:0},{x:4,z:0},{x:6,z:0}];const back=rev({x:3,z:0},path,1);assert.deepEqual(JSON.parse(JSON.stringify(back)),[{x:3,z:0},{x:2,z:0},{x:0,z:0}]);assert.equal(path.length,4);
const fire=fs.readFileSync('fire-station-premium-v950.js','utf8');assert(fire.includes('accessPath114:path.map(p=>[...p])'));assert(s.includes("if(job==='Feuerwehr')"));assert(s.includes("if(f.job==='Feuerwehr'&&f.planned114)"));console.log('PASS actual sampled road graph uses explicit intersections, projected endpoints, immutable road inputs and reverses only travelled route prefix');
