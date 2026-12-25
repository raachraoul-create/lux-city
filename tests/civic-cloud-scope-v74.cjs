const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync('cloud-sync-v643.js','utf8');
function app(uid,backup,remote){
 const old='old-A';const store=new Map([['luxcity_active_cloud_uid',old],['luxcity_life_v140',JSON.stringify({cash:3333})],['luxcity_bank_v405','{"loans":[{"balance":999}]}'],['luxcity_onboarding_v415_'+old,'{"playerId":"LC-OLD"}'],['luxcity_resume_v11574_'+old,'{"x":77,"z":88}']]);
 if(backup)store.set('luxcity_device_state_v645_'+uid,JSON.stringify(backup));
 const ss=new Map();let writes=0,reloads=0,record={game_state:remote,game_state_updated_at:'2026-12-25T10:00:00Z',cash:remote?4444:2500};
 const window={LuxAccount:{session:{user:{id:uid}},sb:{from(name){assert.equal(name,'profiles');return {select(){return this},eq(k,v){assert.equal(v,uid);return this},update(data){writes++;record={...record,...data};return this},single:async()=>({data:record})}}}}};
 const timer=()=>1;const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},sessionStorage={getItem:k=>ss.get(k)??null,setItem:(k,v)=>ss.set(k,v),removeItem:k=>ss.delete(k)};
 vm.runInNewContext(src,{window,localStorage,sessionStorage,document:{body:{classList:{contains:()=>false}}},location:{reload(){reloads++}},setInterval:timer,setTimeout:timer,clearInterval(){},addEventListener(){},Date,Number,Math,Promise});
 return {api:window.LuxCloud645,store,ss,get reloads(){return reloads},get writes(){return writes}}
}
(async()=>{
 const uid='new-B',data={luxcity_life_v140:'{"cash":4444}',[('luxcity_onboarding_v415_'+uid)]:'{"playerId":"LC-NEW"}',[('luxcity_resume_v11574_'+uid)]:'{"x":-111,"z":-12}',luxcity_onboarding_v415_old_A:'{"bad":1}'};
 const remote={v:645,at:1,sig:111,data},a=app(uid,null,remote);
 assert.equal(await a.api.prepare(),false,'owner switch requires reload, not stale game-ready');
 assert.equal(a.reloads,1);assert.equal(a.writes,0);assert.equal(a.store.get('luxcity_bank_v405'),undefined,'previous account loan state must not leak');assert.equal(a.store.get('luxcity_life_v140'),data.luxcity_life_v140);
 assert.equal(a.store.get('luxcity_onboarding_v415_'+uid),data['luxcity_onboarding_v415_'+uid]);
 assert.equal(a.store.get('luxcity_resume_v11574_'+uid),data['luxcity_resume_v11574_'+uid]);assert.equal(a.store.get('luxcity_onboarding_v415_old-A'),'{"playerId":"LC-OLD"}');
 assert.equal(a.ss.get('luxcity_cloud_resume'),'1');assert.equal(a.store.get('luxcity_onboarding_v415_old_A'),undefined);
 const b=app(uid,null,null);assert.equal(await b.api.prepare(),false);assert.equal(b.reloads,1);assert.equal(b.writes,0);assert.equal(b.store.get('luxcity_bank_v405'),undefined);assert.equal(b.store.get('luxcity_onboarding_v415_old-A'),'{"playerId":"LC-OLD"}');
 console.log('PASS: cloud owner switch removes stale shared economy state, preserves own scoped identity and pose, rejects non-current scoped fields, no premature writes or game-ready.');
})().catch(err=>{console.error(err);process.exit(1)});
