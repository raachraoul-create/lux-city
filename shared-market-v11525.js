(()=>{
 const errors={
  market_auth_required:'Bitte melde dich erneut an.',
  market_sold_out:'Der Vorrat reicht nicht. Die Bestände wurden aktualisiert.',
  market_insufficient_credits:'Du hast nicht genug Marktguthaben.',
  market_no_self_purchase:'Während deiner Schicht kannst du nicht bei dir selbst kaufen.',
  market_clerk_required:'Du kannst den Vorrat nur während deiner Schicht auffüllen.',
  market_insufficient_bags:'Du hast keine eigene Markttüte zum Einlagern.',
  market_stock_limit:'Das Regal ist voll.',
  market_request_conflict:'Diese Buchung gehört zu einer anderen Aktion.'
 };
 function open({canStay,onBack}){
  const A=window.LuxAccount,uid=A?.session?.user?.id;
  const rpc=(name,args)=>A?.sb?.rpc(name,args);
  const host=document.getElementById('modalBody'),modal=document.getElementById('modal');
  if(!host||!modal)return;
  host.innerHTML='<section id="luxSharedMarket"><h2>Beckericher Markthalle</h2><p>Gemeinsamer Markt · eigenes Spielguthaben, kein Echtgeld</p><p data-market-summary>Online-Verbindung wird geprüft …</p><div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" data-do="buy">Markttüte kaufen</button><button type="button" data-do="take">Schicht übernehmen</button><button type="button" data-do="restock">Eigene Tüte einlagern</button><button type="button" data-do="leave">Schicht beenden</button><button type="button" data-do="back">Zurück</button></div><p data-market-note role="status"></p></section>';
  const root=host.firstElementChild,summary=root.querySelector('[data-market-summary]'),note=root.querySelector('[data-market-note]');
  const button=n=>root.querySelector('[data-do='+n+']');
  let state=null,working=false,timer,renewAt=0,ended=false,request=null,transportWarning=false;
  const key='lux-market-pending:'+uid;
  function warn(text){note.textContent=text}
  function safeToContinue(){return !ended&&root.isConnected&&!modal.hidden&&uid===window.LuxAccount?.session?.user?.id&&canStay()}
  function paint(){
   const slots=['buy','take','restock','leave'];
   for(const a of slots){const e=button(a);e.style.minHeight='44px';e.disabled=working||!state||(request&&a!==(request.qty>0?'buy':'restock'))}
   if(!state)return;
   summary.textContent='Vorrat: '+state.stock+' · '+state.price+' Marktpunkte pro Tüte · Mein Guthaben: '+state.credits+' · Meine Tüten: '+state.bags+' · '+({you:'Du bist an der Kasse',player:'Ein anderer Spieler bedient',npc:'KI bedient die Kasse'}[state.clerk]||'Status wird geprüft');
   if(!request){
    button('take').disabled||=state.clerk!=='npc';
    button('leave').disabled||=state.clerk!=='you';
    button('restock').disabled||=state.clerk!=='you'||state.bags<1||state.stock>=40;
    button('buy').disabled||=state.clerk==='you'||state.stock<1||state.credits<state.price;
   }
  }
  async function send(name,args){
   if(!uid||!A?.sb?.rpc)throw new Error('market_auth_required');
   const out=await rpc(name,args);
   if(out?.error){const e=new Error(out.error.message);e.code=out.error.code;throw e}
   if(!out?.data||out.data.shop!=='beckerich-halle')throw new Error('market_unavailable');
   return out.data;
  }
  function finish(){
   if(ended)return;ended=true;clearInterval(timer);
   if(state?.clerk==='you'&&uid===window.LuxAccount?.session?.user?.id)Promise.resolve(rpc('lux_market_staff',{p_action:'leave'})).catch(()=>{});
  }
  async function refresh(){
   if(!safeToContinue()){finish();return}
   if(working||document.hidden)return;
   working=true;
   try{
    if(state?.clerk==='you'&&Date.now()>=renewAt){
     state=await send('lux_market_staff',{p_action:'renew'});renewAt=Date.now()+10000;
    }else state=await send('lux_market_state');
    if(transportWarning&&!request){warn('');transportWarning=false;}
   }catch(e){state=null;transportWarning=true;summary.textContent='Der Online-Markt ist derzeit nicht verbunden.';warn(errors[e.message]||'Nicht verfügbar. Es wird nichts lokal gebucht.')}
   finally{working=false;if(!ended)paint()}
  }
  function setRequest(value){
   request=value;
   try{if(value)sessionStorage.setItem(key,JSON.stringify(value));else sessionStorage.removeItem(key)}catch{}
  }
  async function trade(qty){
   if(working||!safeToContinue())return;
   transportWarning=false;
   if(request&&request.qty!==qty){warn('Bitte zuerst die letzte Buchung erneut prüfen.');return}
   working=true;paint();
   try{
    if(!request)setRequest({id:crypto.randomUUID(),qty});
    state=await send('lux_market_trade',{p_request:request.id,p_qty:request.qty});
    setRequest(null);
    warn(state.duplicate?'Vorherige Buchung bestätigt, nichts doppelt abgebucht.':qty>0?'Markttüte gekauft.':'Tüte ins Regal gelegt.');
   }catch(e){
    if(errors[e.message]){setRequest(null);warn(errors[e.message]);}
    else warn('Verbindung unterbrochen. Tipp dieselbe Aktion erneut an. Es wird nicht doppelt gebucht.');
   }finally{working=false;paint()}
  }
  async function staff(action){
   if(working||request||!safeToContinue())return;transportWarning=false;working=true;paint();
   try{
    state=await send('lux_market_staff',{p_action:action});renewAt=Date.now()+10000;
    warn(action==='take'&&state.clerk!=='you'?'Die Kasse ist bereits besetzt.':action==='take'?'Du bedienst jetzt die Kasse.':'Deine Schicht ist beendet.');
   }catch(e){warn(errors[e.message]||'Die Schicht konnte nicht geändert werden.')}
   finally{working=false;paint()}
  }
  try{
   const saved=JSON.parse(sessionStorage.getItem(key));
   if(saved&&typeof saved.id==='string'&&[1,-1].includes(saved.qty))request=saved;
  }catch{}
  if(request)warn('Bitte dieselbe Aktion erneut antippen, um die letzte Buchung zu prüfen.');
  button('buy').onclick=()=>trade(1);button('restock').onclick=()=>trade(-1);
  button('take').onclick=()=>staff('take');button('leave').onclick=()=>staff('leave');
  button('back').onclick=()=>{finish();onBack()};
  timer=setInterval(refresh,3500);paint();refresh();
 }
 window.LuxSharedMarket={open};
})();
