const ITEMS = Object.freeze({pretzel:'Brezel', croissant:'Croissant', baguette:'Baguette'});
const ORDERS = Object.freeze([
  {line:'Die Busfahrerin: „Erst was Salziges. Morgen esse ich wieder vernünftig.“', items:['pretzel','croissant'], done:'„Pünktlich ist heute nur diese Brezel.“'},
  {line:'Der Drummer: „Meine Sticks hab ich vergessen. Ihr habt doch lange Brote?“', items:['baguette','baguette','croissant'], done:'„Zwei Baguettes für den Soundcheck. Das Croissant ist für nach dem Solo.“'},
  {line:'Die Beamtin: „Ich brauche drei Teile. Die Brezel bitte in zweifacher Ausführung.“', items:['pretzel','croissant','pretzel'], done:'„Antrag genehmigt. Die Brezeln gehen direkt in die Ablage Magen.“'}
]);
export function createBakeryRush(){
  let order=0, step=0;
  return {
    get order(){return order;},
    get step(){return step;},
    get customer(){return ORDERS[order]??null;},
    choose(item){
      const guest=ORDERS[order];
      if(!guest||!Object.hasOwn(ITEMS,item))return null;
      if(item!==guest.items[step]){
        step=0;
        return {ok:false, text:'„Das ist nicht meins. Probier’s noch mal von vorne!“'};
      }
      step++;
      if(step===guest.items.length){order++;step=0;return {ok:true, text:guest.done};}
      return {ok:true, text:'Eingepackt: '+ITEMS[item]+'.'};
    },
    reset(){order=0;step=0;}
  };
}
export function attachBakeryRush(win=window,page=document){
  const entry=page.getElementById('navBakeryRush11548');
  if(!entry)return;
  const game=createBakeryRush();
  let dialog, heading, orderText, status, note, controls, reveal, restart;
  function refresh(text=''){
    const guest=game.customer;
    heading.textContent=guest?'Backstuben-Chaos · Kunde '+(game.order+1)+' / 3':'Backstuben-Chaos · Schicht geschafft';
    orderText.textContent=guest?.line??'Drei Bestellungen, kein Formular und nur ein angebissenes Schlagzeug.';
    note.textContent=guest?'Bestellung: '+guest.items.map(x=>ITEMS[x]).join(' → '):'';
    note.hidden=!guest;
    reveal.hidden=!guest;
    reveal.textContent='Bestellung abdecken';
    controls.hidden=!guest;
    restart.hidden=Boolean(guest);
    status.textContent=text;
  }
  function createUI(){
    dialog=page.createElement('dialog');
    dialog.id='bakeryRush11548';
    dialog.setAttribute('aria-labelledby','bakeryRushTitle11548');
    dialog.style.cssText='color:#fff;background:#181f2b;border:1px solid #ffc981;border-radius:16px;width:min(470px,calc(100vw - 28px));max-height:calc(100dvh - 28px);box-sizing:border-box;padding:13px;font:15px/1.35 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain';
    const make=(tag,text='')=>{const el=page.createElement(tag);el.textContent=text;return el;};
    function button(label,fn){
      const b=make('button',label);
      b.type='button';
      b.style.cssText='min-height:44px;padding:8px;margin:2px;color:#151c27;background:#ffddad;border:0;border-radius:8px;font-size:14px;font-weight:650';
      b.addEventListener('click',fn);
      return b;
    }
    heading=make('strong');heading.id='bakeryRushTitle11548';
    orderText=make('p');
    note=make('p');note.style.color='#ffd495';
    status=make('p');status.style.minHeight='1.2em';status.setAttribute('role','status');
    controls=make('div');
    for(const [item,label] of Object.entries(ITEMS)){
      controls.append(button(label,()=>{
        const result=game.choose(item);
        if(!result)return;
        if(!result.ok||game.step===0)refresh(result.text);
        else status.textContent=result.text+' '+game.step+' / '+game.customer.items.length;
      }));
    }
    reveal=button('Bestellung abdecken',()=>{
      note.hidden=!note.hidden;
      reveal.textContent=note.hidden?'Bestellung zeigen':'Bestellung abdecken';
    });
    restart=button('Nochmal spielen',()=>{game.reset();refresh();});
    const close=button('Zur Stadt',()=>dialog.close());
    close.autofocus=true;
    dialog.addEventListener('keydown',e=>e.stopPropagation());
    dialog.append(heading,orderText,note,controls,status,reveal,restart,close);
    page.body.append(dialog);
    const dismiss=()=>{if(dialog.open)dialog.close();};
    win.addEventListener('pagehide',dismiss);
    page.addEventListener('visibilitychange',()=>{if(page.hidden)dismiss();});
    page.addEventListener('webglcontextlost',dismiss,true);
  }
  entry.addEventListener('click',()=>{
    if(!page.body.classList.contains('game-ready')||page.getElementById('graphicsRecovery11545')||typeof win.HTMLDialogElement?.prototype.showModal!=='function')return;
    if(!dialog)createUI();
    if(dialog.open)return;
    win.LuxNavigation861?.close?.();
    game.reset();
    refresh();
    dialog.showModal();
  });
}
if(typeof window!=='undefined'&&typeof document!=='undefined')attachBakeryRush();
