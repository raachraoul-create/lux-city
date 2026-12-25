// Isolated fake auth/database, strictly synthetic, lives only inside local test browser.
const f=window.__civicFixture={writes:0,rows:[],channels:[]};
let session=JSON.parse(sessionStorage.getItem('fixture:session')||'null');
const profileKey=id=>'fixture:remote:'+id;
function profile(){let id=session?.user.id;if(!id)return null;return JSON.parse(localStorage.getItem(profileKey(id))||'null')||{id,full_name:'Fictional Test Character',player_name:'Test',cash:2500,house_rules_version:'2026.09-v1'}}
export function createClient(){
 return {
 auth:{getSession:async()=>({data:{session}}),onAuthStateChange:()=>({data:{subscription:{unsubscribe(){}}}}),async signInWithPassword({email}){if(!email.endsWith('@fixture.invalid'))throw Error('fixture only');session={user:{id:email.split('@')[0],email,user_metadata:{}}};sessionStorage.setItem('fixture:session',JSON.stringify(session));return{data:{session}}},async signOut(){session=null;sessionStorage.removeItem('fixture:session');return{error:null}}},
 from(table){let payload=null,where=null;const answer=()=>{if(table==='profiles'){let p=profile();if(!p||where&&where!==p.id)return{error:{message:'fixture owner mismatch'}};if(payload){p={...p,...payload,game_state_updated_at:new Date().toISOString()};localStorage.setItem(profileKey(p.id),JSON.stringify(p));f.writes++;payload=null}return{data:p}}if(table==='players')return{data:[]};return{data:[]}};return{select(){return this},eq(k,v){if(k==='id')where=v;return this},gt(){return this},order(){return this},limit(){return this},is(){return this},or(){return this},abortSignal(){return this},upsert(){return this},update(data){payload=data;return this},maybeSingle:async()=>answer(),single:async()=>answer(),then(ok){return Promise.resolve(answer()).then(ok)}}},
 channel(){let c={on(){return c},subscribe(fn){queueMicrotask(()=>fn('SUBSCRIBED'));return c},track:async()=> 'ok',untrack:async()=> 'ok',send:async()=> 'ok',presenceState:()=>({})};return c},removeChannel:async()=> 'ok'
 };
}
