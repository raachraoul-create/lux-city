// Original German lines for fictional residents. Context-appropriate, no online AI request.
(function(root){
 const styles=['Optimistisch','Trockenhumor','Neugierig','Genießer'];
 const rows=[
 ['general',0,'Hallo! Heute lächle ich sogar die Ampeln an. Irgendwann wird bestimmt eine grün.'],
 ['general',0,'Na, wie läuft es? Bei mir läuft es. Zumindest die Füße funktionieren.'],
 ['general',0,'Ich habe heute gute Laune mitgebracht. Die passt wenigstens in jede Tasche.'],
 ['general',1,'Ich bin sehr sportlich. Ich laufe regelmäßig meinem Bus hinterher.'],
 ['general',1,'Ich wollte heute besonders effizient sein. Dann kam das Leben dazwischen.'],
 ['general',1,'Mein Zeitplan ist perfekt. Er kennt nur leider die Uhrzeit nicht.'],
 ['general',2,'Hast du die neue Stadt schon erkundet? Ich finde immer noch eine Ecke, die ich nicht kenne.'],
 ['general',2,'Ich beobachte Menschen. Am lustigsten sind die, die beim Einkaufen ihren Zettel vergessen.'],
 ['general',2,'Hallo! Weißt du, was hier immer spannend ist? Wohin die Leute so eilig unterwegs sind.'],
 ['general',3,'Ich gehe spazieren, damit das nächste Croissant moralisch vertretbar ist.'],
 ['general',3,'Das Leben ist zu kurz für schlechten Kaffee. Und zu lang für einen leeren Kühlschrank.'],
 ['general',3,'Ich suche gerade den besten Platz zum Sitzen. Das ist mein heutiger Leistungssport.'],
 ['morning',null,'Guten Morgen! Mein Wecker und ich sind heute nicht mehr befreundet.'],
 ['morning',null,'Morgen! Erst Kaffee, dann große Entscheidungen. Vielleicht noch einen Kaffee.'],
 ['morning',null,'Hallo! Ich bin schon wach. Meine Motivation kommt später nach.'],
 ['rain',null,'Heute macht mein Regenschirm mehr Bewegung als ich.'],
 ['rain',null,'Ganz schön nass. Wenigstens muss ich heute die Blumen nicht gießen.'],
 ['rain',null,'Ich habe den Wetterbericht gelesen. Er und meine trockenen Schuhe waren sich nicht einig.'],
 ['snow',null,'Schau mal, die Stadt sieht aus wie mit Puderzucker bestäubt.'],
 ['snow',null,'Heute ist die Stadt schön weiß. Meine Nase ist allerdings schon rot.'],
 ['snow',null,'Ich wollte heute flott unterwegs sein. Der Winter hat einen anderen Tagesplan.'],
 ['work',null,'Ich bin auf dem Weg zur Arbeit. Meine Kaffeetasse hat schon Überstunden.'],
 ['work',null,'Wenn ich so schnell arbeiten könnte wie mein Kaffee kalt wird, wäre ich längst fertig.'],
 ['work',null,'Ich bin ziemlich beschäftigt. Sogar meine To-do-Liste braucht eine Pause.'],
 ['food',null,'Ich wollte nur Brot holen. Der Einkaufszettel hatte andere Pläne.'],
 ['food',null,'Ich hole mir etwas zu essen. Mein Magen hat gerade offiziell Beschwerde eingelegt.'],
 ['food',null,'Ich habe wirklich nur die Brötchen kaufen wollen. Dann habe ich die Kuchentheke gesehen.'],
 ['evening',null,'Feierabend! Mein Sofa hat schon einen Termin mit mir.'],
 ['evening',null,'Ich bin auf dem Heimweg. Der Kühlschrank wartet hoffentlich schon.'],
 ['evening',null,'Schönen Abend! Heute habe ich genug Schritte gesammelt. Jetzt sammle ich Ruhe.'],
 ];
 const lines=rows.map(([topic,style,text],i)=>({key:'npc150_'+String(i).padStart(2,'0'),topic,style,text}));
 function hash(text){let n=2166136261;for(const c of String(text)){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
 function personality(u,i=0){return hash((u?.citizenName||i)+'|'+(u?.citizenJob||''))%styles.length;}
 function topic(state={}){if(state.weather==='rain')return'rain';if(state.weather==='snow')return'snow';if(['shopping','lunch'].includes(state.activity))return'food';if(['work','commute'].includes(state.activity))return'work';if(state.activity==='commuteHome'||Number(state.hour)>=17)return'evening';if(Number(state.hour)<9)return'morning';return'general';}
 function session(){const byPerson=new WeakMap(),recent=[];let globalAt=-Infinity,total=0;
  function wait(p,now){const r=byPerson.get(p);return Math.max(0,globalAt-now,r?.next-now||0);}
  function choose(p,u,state,now,index=0){if(!p||wait(p,now)>0)return null;const t=topic({...state,activity:u?.dailyActivity880}),s=personality(u,index),info=byPerson.get(p)||{turn:0,last:null,next:-Infinity};const relevant=lines.filter(l=>l.topic===t&&t!=='general'),own=lines.filter(l=>l.topic==='general'&&l.style===s);const freshRelevant=relevant.filter(l=>!recent.includes(l.key)&&l.key!==info.last);let pool=info.turn%2===0&&freshRelevant.length?freshRelevant:[...relevant,...own].filter(l=>!recent.includes(l.key)&&l.key!==info.last);if(!pool.length)pool=lines.filter(l=>l.topic==='general'&&!recent.includes(l.key)&&l.key!==info.last);if(!pool.length)pool=lines.filter(l=>l.topic==='general'&&l.key!==info.last);const choice=pool[(hash((u?.citizenName||index)+'|'+s)+info.turn+total)%pool.length];return{...choice,styleName:styles[s],turn:info.turn+1};}
  function commit(p,line,now,duration=3){if(!p||!line)return;const ms=Math.max(2800,Number(duration)*1000+350||0),r=byPerson.get(p)||{turn:0};byPerson.set(p,{turn:r.turn+1,last:line.key,next:now+Math.max(4700,ms)});globalAt=now+ms;recent.push(line.key);if(recent.length>7)recent.shift();total++;}
  return{choose,commit,wait,get total(){return total},recent:()=>recent.slice()};
 }
 const api={styles,lines,hash,personality,topic,session};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.LuxNpcPersonality150=api;
})(typeof window!=='undefined'?window:globalThis);
