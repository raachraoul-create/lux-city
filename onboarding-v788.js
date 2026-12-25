/* Fictional role-play ID only. No account data, real nationality or identity proof. */
(()=>{
 const ROOT='luxcity_onboarding_v415_',PENDING='luxcity_new_character_pending_';
 const regions={random:'Überraschung',luxembourg:'Luxemburg',germany:'Deutschland',france:'Frankreich',belgium:'Belgien',portugal:'Portugal',italy:'Italien',netherlands:'Niederlande',spain:'Spanien',other:'Andere Spiel-Nationalität'};
 const stories={job:'Neuer Arbeitsplatz',family:'Familienleben',study:'Ausbildung / Studium',fresh:'Neuanfang',business:'Eigene Firma'};
 const nationalities=Object.values(regions).slice(1,-1);
 const parse=(v,f={})=>{try{return JSON.parse(v)||f}catch{return f}};
 const validId=()=>window.LuxAccount?.session?.user?.id||null;
 let S=null,uid=null,initialized=false,dom=null;
 function code(){let a=new Uint32Array(2);if(window.crypto?.getRandomValues)crypto.getRandomValues(a);else a=[Math.random()*2**32>>>0,Math.random()*2**32>>>0];return 'LC-'+a[0].toString(36).toUpperCase().padStart(6,'0').slice(-6)+a[1].toString(36).toUpperCase().slice(-3)}
 function proposal(origin,story,seed){
   if(origin!=='random'&&Object.hasOwn(regions,origin))return regions[origin];
   let h=2166136261;for(let ch of (String(seed)+'|'+String(story))){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
   return nationalities[(h>>>0)%nationalities.length];
 }
 function save(){if(!uid||!S)return;localStorage.setItem(ROOT+uid,JSON.stringify(S))}
 function oldProgress(){
   let l=window.LuxLife?.state||{},c=window.LuxCivic404?.state||{};
   return !!(l.job||(l.employmentMonths||0)>0||Number(l.cash)!==2500||c.home||(l.day||1)>1||(l.month||1)>1);
 }
 function ensure(){
   let a=validId();if(!a||!window.LuxLife||!window.LuxWorld)return null;
   if(initialized&&uid===a)return S;
   const C=window.LuxCloud645;
   if(C&&C.initialReady===false)return null;
   uid=a;S=parse(localStorage.getItem(ROOT+a));
   const pending=localStorage.getItem(PENDING+a)==='1';
   if(!S.registered){
     // Old cloud/local saves retain their progression and positions. No cash, avatar or housing reset.
     const existing=!pending&&(C?.hadRemote===true||oldProgress()||!!localStorage.getItem('luxcity_resume_v11574_'+a));
     S.registered=true;S.newPlayer=!existing;S.intro75=!existing;S.playerId=S.playerId||code();
     S.startMonth=window.LuxLife.state.month;S.startYear=window.LuxLife.state.year;save();
   }else if(!S.playerId){S.playerId=code();save()}
   localStorage.removeItem(PENDING+a);initialized=true;
   return S
 }
 function modal(html){let m=document.getElementById('modal'),b=document.getElementById('modalBody');if(!m||!b)return null;b.innerHTML=html;m.hidden=false;m.style.display='block';return b}
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function options(obj,value){return Object.entries(obj).map(([v,n])=>'<option value="'+esc(v)+'" '+(v===value?'selected':'')+'>'+esc(n)+'</option>').join('')}
 function form(){
   if(!ensure())return;
   let old=S.identity||{},b=modal('<div style="max-width:620px;margin:auto"><small>FIKTIVE SPIELPERSON · KEIN ECHTER AUSWEIS</small><h2>🏛 Bürgerbüro Lux City</h2><p>Erfinde eine Rolle. Das Spiel fragt ausdrücklich nicht nach echten persönlichen Daten.</p><label>Fiktiver Rollenname<br><input id="civAlias74" maxlength="28" placeholder="z. B. Alex Linden" value="'+esc(old.alias||'')+'"></label><p><label>Wo kommt die Spielfigur in ihrer Geschichte her?<br><select id="civRegion74">'+options(regions,old.origin||'random')+'</select></label></p><p><label>Warum zieht die Figur in die Stadt?<br><select id="civStory74">'+options(stories,old.story||'fresh')+'</select></label></p><button id="civSuggest74">SPIEL-AUSWEIS VORBEREITEN</button><div id="civPreview74" hidden></div></div>');
   if(!b)return;
   b.querySelector('#civSuggest74').onclick=()=>{
      let alias=b.querySelector('#civAlias74').value.trim().replace(/\s+/g,' '),origin=b.querySelector('#civRegion74').value,story=b.querySelector('#civStory74').value;
      let box=b.querySelector('#civPreview74');box.hidden=false;
      if(alias.length<2){box.textContent='Bitte einen erfundenen Rollennamen mit mindestens zwei Zeichen eingeben.';return}
      if(!Object.hasOwn(regions,origin)||!Object.hasOwn(stories,story))return;
      let suggestion=proposal(origin,story,S.playerId);
      box.innerHTML='<hr><p><b>Spiel-Vorschlag:</b> '+esc(suggestion)+'</p><p>Die Auswahl folgt nur deiner erfundenen Vorgeschichte oder einer spielinternen Zufallsauswahl. Du kannst sie frei ändern.</p><label>Spiel-Nationalität<br><select id="civNationality74">'+options(Object.fromEntries(Object.values(regions).slice(1).map(n=>[n,n])),old.nationality||suggestion)+'</select></label><p><button id="civConfirm74">SPIEL-AUSWEIS ERSTELLEN</button></p>';
      box.querySelector('#civConfirm74').onclick=()=>{
       let nat=box.querySelector('#civNationality74').value;if(!Object.values(regions).slice(1).includes(nat))return;
       S.identity={alias,origin,story,nationality:nat};S.intro75=false;S.newPlayer=false;save();window.LuxCivicSession74?.capture?.();window.LuxCloud645?.save?.();idCard()
      };
   }
 }
 function idCard(){
   if(!ensure())return;
   const i=S.identity;if(!i)return form();
   let b=modal('<div style="max-width:450px;margin:auto;padding:14px;border:1px solid #8797a2;border-radius:12px;background:#172b38;color:#fff"><b>LUX CITY · SPIEL-AUSWEIS</b><p style="font-size:11px;color:#b8cbd6">FIKTION / KEIN AMTLICHES DOKUMENT</p><p>Rollenname: <b>'+esc(i.alias)+'</b></p><p>Spieler-ID: <b>'+esc(S.playerId)+'</b></p><p>Spiel-Nationalität: <b>'+esc(i.nationality)+'</b></p><p>Spiel-Wohnort: Lux City</p><button id="civEdit74">SPIELDATEN ÄNDERN</button> <button id="civDone74">FERTIG</button></div>');
   if(!b)return;b.querySelector('#civEdit74').onclick=form;b.querySelector('#civDone74').onclick=()=>{let m=document.getElementById('modal');if(m){m.hidden=true;m.style.display='none'}};
 }
 function openTownHall(){return S?.identity?idCard():form()}
 let q=setInterval(()=>{let s=ensure();if(!s)return;let h=document.getElementById('hud');if(h&&!document.getElementById('id415')){let b=document.createElement('button');b.id='id415';b.textContent='SPIEL-AUSWEIS';b.onclick=idCard;h.appendChild(b)}},200);
 window.LuxOnboarding403=window.LuxOnboarding415=window.LuxOnboarding785=window.LuxOnboarding788={get state(){return ensure()||{}},ensure,idCard,openTownHall,form,save,proposal};
})();
