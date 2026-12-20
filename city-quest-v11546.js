const STOPS = Object.freeze([
  {id:'bakery',label:'Bäckerei', clue:'Der Bäcker: „Eine Tüte mit Beinen? Die war schon im Rathaus.“'},
  {id:'townhall',label:'Gemeinde',clue:'Die Gemeinde: „Formular A38, Abteilung Gebäck. Die Tüte ist beim Konzert.“'},
  {id:'colosseum',label:'Lux Colosseum',clue:'Die Band: „Danke fürs Suchen. Unser Schlagzeuger hält Croissants irgendwie für Backstage-Pässe.“'}
]);
const RADIUS = 10;
const OWNER = 'lux-city-quest';
export function createCityQuest(places){
  let progress=-1;
  const target=()=>{
    if(progress<0||progress>=STOPS.length)return null;
    const stop=STOPS[progress], pos=places()?.[stop.id];
    return Number.isFinite(pos?.x)&&Number.isFinite(pos?.z)?{...stop,x:pos.x,z:pos.z}:null;
  };
  return {
    get index(){return progress;},
    get count(){return STOPS.length;},
    start(){if(progress>=0)return false;progress=0;return true;},
    cancel(){progress=-1;},
    target,
    near(position){
      const t=target();
      return Boolean(t&&Number.isFinite(position?.x)&&Number.isFinite(position?.z)&&
        Math.hypot(position.x-t.x,position.z-t.z)<=RADIUS);
    },
    read(position){
      if(!this.near(position))return null;
      const clue=target().clue;
      progress++;
      return {clue,complete:progress===STOPS.length};
    }
  };
}
export function attachCityQuest(win=window,page=document){
  const Nav=()=>win.LuxNavigation861;
  const world=()=>win.LuxWorld;
  const doors=()=>win.LuxSystems330?.doors;
  const quest=createCityQuest(doors);
  let container, message, follow, collect, end, badge, timer=null, completed=false;
  const startButton=page.getElementById('navCityQuest11546');
  if(!startButton)return;
  function refreshButton(){startButton.textContent=quest.index>=0?'🥐 Zur Frühstückstüte':'🥐 Die verschwundene Frühstückstüte';}
  function showWaypoint(){const t=quest.target();if(t)Nav()?.setQuestWaypoint?.(OWNER,t);}
  function canShow(){
    return !page.hidden&&page.body.classList.contains('game-ready')&&
      !(win.LuxPlayerCar840||win.LuxPlayerCar750)?.driving&&
      !page.getElementById('graphicsRecovery11545')&&Boolean(world()?.player?.position);
  }
  function ableToMove(){return canShow()&&!win.LuxHomes520?.inside;}
  function display(text){
    message.textContent=text;
    container.hidden=false;
  }
  function update(){
    if(!container||quest.index<0)return;
    const map=page.getElementById('navBig840'),modal=page.getElementById('modal');
    const on=canShow()&&(!map||map.hidden)&&(!modal||modal.hidden);
    container.hidden=!on;
    if(!on)return;
    const t=quest.target(), position=world()?.player?.position;
    const allow=Boolean(t&&ableToMove()&&quest.near(position));
    if(collect.hidden===allow)collect.hidden=!allow;
    if(follow.hidden===Boolean(t))follow.hidden=!t;
    const mark=completed?'3 / 3 · Stadtdetektiv':win.LuxHomes520?.inside?'Geh für die Suche nach draußen':`${quest.index} / 3 · ${t?.label||'Ort wird geladen'}`;
    if(badge.textContent!==mark)badge.textContent=mark;
  }
  function createUI(){
    if(container)return;
    container=page.createElement('section');
    container.id='cityQuest11546';container.hidden=true;
    container.setAttribute('aria-label','Mini-Mission: Die verschwundene Frühstückstüte');
    container.style.cssText='position:fixed;left:8px;top:max(56px,calc(env(safe-area-inset-top) + 35px));z-index:57;width:min(255px,48vw);max-height:58vh;overflow:auto;box-sizing:border-box;padding:9px;color:#fff;background:#142335ed;border:1px solid #aebfe97a;border-radius:10px;font:13px/1.26 system-ui,sans-serif;';
    badge=page.createElement('b');badge.style.color='#ffcb73';
    message=page.createElement('p');message.style.margin='6px 0';message.setAttribute('aria-live','polite');
    function btn(text,fn){
      const b=page.createElement('button');b.type='button';b.textContent=text;
      b.style.cssText='min-height:44px;margin:2px 3px 0 0;padding:4px 8px;border:0;border-radius:7px;background:#ffe0a6;color:#101a29;font-weight:650;font-size:12px;';
      b.addEventListener('click',fn);return b;
    }
    follow=btn('Weg zeigen',showWaypoint);
    collect=btn('Hinweis lesen',()=>{
      if(!ableToMove())return;
      const result=quest.read(world().player.position);
      if(!result)return;
      completed=result.complete;
      if(completed)Nav()?.clearQuestWaypoint?.(OWNER);else showWaypoint();
      display(result.clue);
      end.textContent=completed?'Fertig':'Beenden';
      update();
    });
    end=btn('Beenden',()=>{
      quest.cancel();completed=false;if(timer!==null){win.clearInterval(timer);timer=null;}Nav()?.clearQuestWaypoint?.(OWNER);container.hidden=true;refreshButton();
    });
    container.append(badge,message,follow,collect,end);page.body.append(container);
  }
  startButton.addEventListener('click',()=>{
    if(!page.body.classList.contains('game-ready'))return;
    if(!STOPS.every(x=>Number.isFinite(doors()?.[x.id]?.x)&&Number.isFinite(doors()?.[x.id]?.z))){
      startButton.textContent='Orte laden noch. Gleich erneut tippen.';return;
    }
    Nav()?.close?.();
    createUI();
    if(quest.start()){
      completed=false;end.textContent='Beenden';
      // A single cheap distance check runs only while the mission is open.
      timer=win.setInterval(update,350);
      display('Die Frühstückstüte ist weg. Frag zuerst in der Bäckerei nach.');
      showWaypoint();
    }
    refreshButton();update();
  });
  refreshButton();
}
if(typeof window!=='undefined'&&typeof document!=='undefined') attachCityQuest();
