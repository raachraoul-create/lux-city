const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async()=>{
  const text=fs.readFileSync(path.join(__dirname,'../bakery-rush-v11548.js'));
  const {createBakeryRush}=await import('data:text/javascript;base64,'+text.toString('base64'));
  const g=createBakeryRush();
  assert.equal(g.choose('toString'),null);
  assert.equal(g.choose('pretzel').ok,true); assert.equal(g.step,1);
  assert.equal(g.choose('baguette').ok,false); assert.equal(g.step,0); assert.equal(g.order,0);
  assert.equal(g.choose('croissant').ok,false);
  for(const sequence of [['pretzel','croissant'],['baguette','baguette','croissant'],['pretzel','croissant','pretzel']]){
    for (const x of sequence) assert.equal(g.choose(x).ok,true);
  }
  assert.equal(g.order,3); assert.equal(g.customer,null); assert.equal(g.choose('pretzel'),null);
  g.reset(); assert.equal(g.order,0); assert.equal(g.step,0);
  assert.equal(createBakeryRush().order,0);
})().catch(err=>{console.error(err);process.exitCode=1;});
