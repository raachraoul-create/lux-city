// Isolated SDK replacement for the browser test. No network or actual auth.
const state = window.__multiFixture = {
  sent: [], rows: [], roster: {}, writes: 0, polls: 0, channels: [], joinStatus: "SUBSCRIBED"
};
let session = null;
export function createClient() {
  const client = {
    auth: {
      getSession: async () => ({ data: { session } }),
      onAuthStateChange: () => ({data:{subscription:{unsubscribe(){}}}}),
      async signInWithPassword({email}) {
        if (!email.endsWith('@fixture.invalid')) throw Error('Fixture-only login');
        session = {user:{id:email.split('@')[0],email,user_metadata:{}}};
        return {data:{session}};
      },
      async signOut() { session = null; return {error:null}; }
    },
    from(table) {
      function answer() {
        if (table === 'profiles') return {
          data:{id:session?.user.id,full_name:session?.user.id,player_name:session?.user.id,cash:500,house_rules_version:'2026.09-v1'}
        };
        if (table === 'players') {
          state.polls++;
          return {data:state.rows.map(row=>({...row}))};
        }
        return {data:[]};
      }
      return {
        select(){return this},eq(){return this},gt(){return this},order(){return this},
        limit(){return this}, then(resolve){return Promise.resolve(answer()).then(resolve)}, abortSignal(){return this}, maybeSingle:async()=>answer(),single:async()=>answer(),
        upsert(row){ if(table==='players') {state.writes++;state.localRow={...row};} return this; }
      };
    },
    channel() {
      const active=state.channels.find(c=>!c.retired);
      if(active) return active;
      const callbacks = {};
      const c = {
        on(type,{event},fn) { callbacks[type+':'+event]=fn; return c; },
        subscribe(fn) { if(c.signal) throw Error('Channel already subscribed'); c.signal=fn; queueMicrotask(()=>fn(state.joinStatus)); return c; },
        track: async()=> 'ok', untrack:async()=> 'ok',
        send: async({payload})=>{state.sent.push(structuredClone(payload));return 'ok'},
        presenceState:()=>state.roster,
        deliver: payload=>callbacks['broadcast:player_state']?.({payload}),
        leave:(leftPresences, roster)=>{
          callbacks['presence:leave']?.({leftPresences});
          state.roster=roster;
          callbacks['presence:sync']?.();
        }
      };
      state.channels.push(c);
      return c;
    },
    async removeChannel(c){
      state.removed=(state.removed||0)+1;
      await new Promise(resolve=>setTimeout(resolve,200));
      c.retired=true;
      c.signal?.('CLOSED');
    }
  };
  return client;
}
