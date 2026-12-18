(()=>{const K='luxcity_bakery_v406';let S={stock:{},products:{},orders:[],customers:0,revenue:0};try{Object.assign(S,JSON.parse(localStorage.getItem(K)||'{}'))}catch{};const raw={mehl:{name:'Mehl T55',price:18.9,pack:25,unit:'kg'},roggen:{name:'Roggenmehl',price:21.5,pack:25,unit:'kg'},zucker:{name:'Zucker',price:24.9,pack:25,unit:'kg'},butter:{name:'Butter',price:72,pack:10,unit:'kg'},milch:{name:'Milch',price:15.6,pack:12,unit:'L'},hefe:{name:'Hefe',price:6.8,pack:1,unit:'kg'},schokolade:{name:'Schokolade',price:46.5,pack:5,unit:'kg'},pflaumen:{name:'Quetschen',price:34.9,pack:10,unit:'kg'}},recipes={baguette:{name:'Baguette',price:3.2,need:{mehl:1,hefe:.03}},brot:{name:'Luxemburger Brot',price:4.6,need:{mehl:.7,roggen:.3,hefe:.03}},croissant:{name:'Croissant',price:2.4,need:{mehl:.12,butter:.04,milch:.04,hefe:.01}},painchoco:{name:'Pain au chocolat',price:2.7,need:{mehl:.12,butter:.04,milch:.03,hefe:.01,schokolade:.04}},kaiser:{name:'Kaisersemmel',price:1.05,need:{mehl:.1,hefe:.008}},quetsch:{name:'Quetschentaart',price:3.6,need:{mehl:.15,butter:.04,zucker:.03,pflaumen:.12}}};const save=()=>localStorage.setItem(K,JSON.stringify(S)),B=()=>window.LuxBusinessRisk?.state,modal=h=>{let m=document.getElementById('modal'),b=document.getElementById('modalBody');if(!m||!b)return;m.hidden=false;m.style.display='block';b.innerHTML=h};function order(id,q=1,express=false){return window.LuxSupplier430?.order?.(id,q,express)}function deliveries(){}function produce(id,q=1){let r=recipes[id];if(!r)return;for(let [k,n] of Object.entries(r.need))if((S.stock[k]||0)<n*q)return alert('Nicht genug '+(raw[k]?.name||k)+'.');for(let [k,n] of Object.entries(r.need))S.stock[k]-=n*q;S.products[id]=(S.products[id]||0)+q;save();refresh();alert(q+' × '+r.name+' produziert.')}function shift(){
  if(!window.LuxEconomy?.isMine?.('bakery'))return 'not-owner';
  const company=B();
  if(company?.status!=='active'||!Number.isFinite(company.businessCash))return 'company-inactive';
  const hours=window.LuxOpeningHours500;
  if(!hours)return 'starting';
  if(!hours.isOpen('bakery'))return 'closed';
  return Object.keys(recipes).some(key=>Number.isSafeInteger(S.products[key])&&S.products[key]>0)?'selling':'sold-out';
}
const formatEuro=n=>Number(n||0).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
function refresh(){
  const view=document.getElementById('bakeryShift500');
  if(!view||view.closest('[hidden]'))return;
  const labels={
    'not-owner':'Betrieb nicht in deinem Besitz.',
    'company-inactive':'Firma nicht aktiv. Kein Verkauf.',
    starting:'Öffnungszeiten werden geladen.',
    closed:'Geschlossen. Die Kasse pausiert.',
    'sold-out':'Ausverkauft. Backe Ware für den nächsten Verkauf.',
    selling:'Aushilfe verkauft vorhandene Ware, auch wenn du nicht im Laden bist.',
  };
  view.textContent=labels[shift()];
  const figures=document.getElementById('bakeryFigures500');
  if(figures)figures.textContent='Kunden bedient: '+S.customers+' · Umsatz: '+formatEuro(S.revenue)+' · Firmenkonto: '+formatEuro(B()?.businessCash);
  for(const entry of document.querySelectorAll('[data-bakery-units]')){
    const count=S.products[entry.dataset.bakeryUnits]||0;
    entry.textContent=String(count);
  }
}
function customer(){
  if(shift()!=='selling')return false;
  const keys=Object.keys(recipes).filter(key=>Number.isSafeInteger(S.products[key])&&S.products[key]>0);
  const k=keys[Math.floor(Math.random()*keys.length)],r=recipes[k];
  const qty=Math.min(S.products[k],Math.random()<.25?2:1),sum=r.price*qty,company=B();
  const cents=(value,amount)=>(Math.round((Number(value)||0)*100)+Math.round(amount*100))/100;
  S.products[k]-=qty;S.customers=(Number(S.customers)||0)+1;S.revenue=cents(S.revenue,sum);
  company.businessCash=cents(company.businessCash,sum);
  window.LuxBusinessRisk.save?.();save();refresh();return true;
}
function open(){if(!window.LuxEconomy?.isMine?.('bakery'))return;let inside=(window.LuxInteriors500||window.LuxInteriors490||window.LuxInteriors441)?.inside==='bakery';if(!inside&&!window.LuxSystems330?.requireNear?.('bakery',7))return;let stock=Object.entries(raw).map(([k,x])=>x.name+': '+((S.stock[k]||0).toFixed(2))+' '+x.unit).join('<br>'),prod=Object.entries(recipes).map(([k,x])=>x.name+': <span data-bakery-units="'+k+'">'+(S.products[k]||0)+'</span>' ).join('<br>');modal('<h2>🥖 Bäckerei · Betrieb</h2><p><b>Verkauf am Tresen</b> · 05:00–18:00 Spielzeit</p><p id="bakeryShift500"></p><small>Nur während das Spiel läuft. Die Aushilfe produziert keine Ware.</small><p id="bakeryFigures500"></p><h3>Lager</h3><p>'+stock+'</p>'+'<p><input id="bakQty430" type="number" min="1" step="1" value="1" style="width:90px"> Packungen pro Bestellung</p>'+Object.entries(raw).map(([k,x])=>'<div style="margin:4px 0"><b>'+x.name+'</b> · '+x.pack+' '+x.unit+' je Packung · '+x.price.toFixed(2)+' € <button data-r406="'+k+'">NORMAL</button> <button data-e430="'+k+'">EIL +15%</button></div>').join('')+'<h3>Produktion</h3><p>'+prod+'</p>'+Object.entries(recipes).map(([k,x])=>'<button data-p406="'+k+'" style="margin:3px">'+x.name+' backen</button>').join(''));document.querySelectorAll('[data-r406]').forEach(b=>b.onclick=()=>order(b.dataset.r406,+document.getElementById('bakQty430')?.value||1,false));document.querySelectorAll('[data-e430]').forEach(b=>b.onclick=()=>order(b.dataset.e430,+document.getElementById('bakQty430')?.value||1,true));document.querySelectorAll('[data-p406]').forEach(b=>b.onclick=()=>produce(b.dataset.p406));refresh()}setInterval(refresh,1000);window.LuxBakery406=window.LuxBakery442=window.LuxBakery500={state:S,raw,recipes,order,produce,open,save,servePhysicalCustomer:customer}})();