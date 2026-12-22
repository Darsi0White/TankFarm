/* TankFarm — original orbital logistics sandbox. Pure, deterministic simulation. */
export const UNLOCK_LEVEL=1000, COLS=10, ROWS=7, STEP=4000, OFFLINE=8*3600000;
export const RES={ore:['Руда','#b27b54'],ice:['Лёд','#87ccdf'],silica:['Кремнезём','#e1b979'],crystal:['Кристаллы','#bb8ad7'],gas:['Газ','#a1b77b'],metal:['Металл','#9faeb5'],part:['Механизмы','#d99c5c'],fuel:['Топливо','#eb915e'],chip:['Микросхемы','#78c69a'],polymer:['Полимер','#e4d7ac'],food:['Провизия','#8fb46f'],research:['Научные данные','#8b9ee8']};
export const WORLDS=[
 {id:'earth',name:'Земля',desc:'Космодром и машиностроительный завод',terrain:'#627653',rock:'#7d9372',sky:'#759eb1',time:0,fuel:0,resource:'ore',solar:7},
 {id:'moon',name:'Луна',desc:'Лёд и кремнезём; первая внеземная база',terrain:'#858e96',rock:'#afb9bd',sky:'#152233',time:60,fuel:12,resource:'silica',solar:8},
 {id:'mars',name:'Марс',desc:'Богатая руда; завод деталей и новый поселок',terrain:'#a06447',rock:'#c0825b',sky:'#5d4b52',time:180,fuel:24,resource:'ore',solar:6},
 {id:'venus',name:'Венера',desc:'Газовые залежи для химической фабрики',terrain:'#a89556',rock:'#c8af72',sky:'#7b6750',time:300,fuel:35,resource:'gas',solar:9},
 {id:'europa',name:'Европа',desc:'Ледяной спутник с месторождениями кристаллов',terrain:'#83aabd',rock:'#b8d5dc',sky:'#293d64',time:480,fuel:50,resource:'crystal',solar:5},
 {id:'aurora',name:'Аврора',desc:'Далёкий вымышленный мир: научный центр и промышленная колония',terrain:'#786e96',rock:'#9a8dbb',sky:'#372e59',time:720,fuel:80,resource:'crystal',solar:10}
];
export const WMAP=Object.fromEntries(WORLDS.map(w=>[w.id,w]));
export const MACHINE={
 solar:{n:'Солнечная станция',cost:{metal:6},coin:18000,power:0,desc:'Даёт энергию для всех механизмов колонии.'},
 drill:{n:'Буровая установка',cost:{metal:4,part:2},coin:14000,power:1,desc:'Добывает ресурс месторождения под установкой.'},
 belt:{n:'Конвейер',cost:{metal:1},coin:1500,power:0,desc:'Перемещает единицу груза по стрелке каждый цикл.'},
 warehouse:{n:'Склад',cost:{metal:5},coin:20000,power:0,desc:'Собирает доставленный груз в инвентарь планеты.'},
 loader:{n:'Погрузчик',cost:{metal:3,part:1},coin:12000,power:1,desc:'Берёт выбранный ресурс со склада и подаёт на линию.'},
 smelter:{n:'Плавильная печь',cost:{metal:7,part:2},coin:26000,power:2,recipe:'metal',desc:'Руда → металл.'},
 assembler:{n:'Сборочный цех',cost:{metal:9,part:3},coin:45000,power:3,recipe:'part',desc:'Металл → детали.'},
 refinery:{n:'Химический завод',cost:{metal:8,part:3},coin:42000,power:3,recipe:'fuel',desc:'Лёд → топливо или газ → полимер.'},
 electronics:{n:'Электронная лаборатория',cost:{metal:12,part:5},coin:68000,power:4,recipe:'chip',desc:'Кремнезём и металл → чипы.'},
 greenhouse:{n:'Теплица',cost:{metal:8,part:3},coin:50000,power:2,recipe:'food',desc:'Лёд → провизия.'},
 lab:{n:'Научная лаборатория',cost:{metal:12,part:6,chip:2},coin:90000,power:4,recipe:'research',desc:'Кристаллы и чипы → научные данные.'},
 habitat:{n:'Жилой купол',cost:{metal:15,part:5,food:4},coin:120000,power:2,desc:'Обитаемая колония. Условие освоения мира.'},
 relay:{n:'Антенна связи',cost:{metal:10,part:4,chip:2},coin:85000,power:1,desc:'Связь с Землёй. Условие освоения мира.'}
};
export const RECIPES={
 metal:{input:{ore:2},output:{metal:1}},part:{input:{metal:2},output:{part:1}},fuel:{input:{ice:2},output:{fuel:1}},
 polymer:{input:{gas:2},output:{polymer:1}},chip:{input:{silica:2,metal:1},output:{chip:1}},food:{input:{ice:2},output:{food:1}},
 research:{input:{crystal:2,chip:1},output:{research:1}}
};
export const ROCKET=[
 {n:'Стартовая платформа и корпус',cost:{metal:25,part:6},coins:250000,seconds:20},
 {n:'Топливные баки',cost:{metal:22,part:8,fuel:8},coins:420000,seconds:30},
 {n:'Двигательный отсек',cost:{metal:30,part:14,fuel:10},coins:720000,seconds:45},
 {n:'Бортовые системы и обтекатель',cost:{metal:18,part:18,chip:6},coins:1100000,seconds:60},
 {n:'Кабина и стыковочный узел',cost:{metal:25,part:14,food:5},coins:1800000,seconds:90}
];
const positions={ore:[21,41],ice:[46,64],silica:[13,53],gas:[26,56],crystal:[16,36]};
export const index=(x,y)=>y*COLS+x;
export function resourceAt(id,i){let w=WMAP[id];if(!w)return null;for(let r of [w.resource,'ore','ice','silica'])if(positions[r]?.includes(i))return r;return null}
export const facing=['↑','→','↓','←'];
const blank=()=>Object.fromEntries(Object.keys(RES).map(k=>[k,0]));
export const total=o=>Object.values(o||{}).reduce((a,b)=>a+(Number(b)||0),0);
export const has=(inv,cost)=>Object.entries(cost||{}).every(([k,n])=>(inv[k]||0)>=n);
export function debit(inv,cost){if(!has(inv,cost))return false;for(let [k,n] of Object.entries(cost||{}))inv[k]-=n;return true}
const machine=(id,dir=1,extra={})=>({id,dir,buf:{},...extra});
export function createColony(id){let w=WMAP[id],p={id,inv:blank(),tiles:Array(COLS*ROWS).fill(null),delivered:blank(),total:0,cycles:0};
 if(id==='earth'){Object.assign(p.inv,{metal:32,part:14,ore:10,ice:6,silica:10,chip:2});p.tiles[11]=machine('solar');p.tiles[21]=machine('drill');p.tiles[22]=machine('belt');p.tiles[23]=machine('smelter');p.tiles[24]=machine('belt');p.tiles[25]=machine('warehouse');}
 else {Object.assign(p.inv,{metal:18,part:9,food:4,chip:2,fuel:2});p.tiles[11]=machine('solar');p.tiles[25]=machine('warehouse');}
 return p}
export function normalize(raw,now=Date.now()){let s=raw&&typeof raw==='object'?raw:{};s.version=1;s.colonies??={};s.colonies.earth??=createColony('earth');s.discovered=Array.isArray(s.discovered)?s.discovered.filter(id=>WMAP[id]):['earth'];if(!s.discovered.includes('earth'))s.discovered.unshift('earth');s.active=WMAP[s.active]?s.active:'earth';s.rocket=Math.max(0,Math.min(ROCKET.length,Number(s.rocket)||0));s.ship=WMAP[s.ship]?s.ship:'earth';s.flight??=null;s.building??=null;s.log??=[];s.last=Number(s.last)||now;s.deliveries=Number(s.deliveries)||0;
 for(let id of s.discovered){s.colonies[id]??=createColony(id);let p=s.colonies[id];p.inv={...blank(),...p.inv};p.delivered={...blank(),...p.delivered};if(!Array.isArray(p.tiles)||p.tiles.length!==COLS*ROWS)p.tiles=Array(COLS*ROWS).fill(null);p.tiles=p.tiles.map(t=>t&&MACHINE[t.id]?{...t,dir:Math.max(0,Math.min(3,Number(t.dir)||0)),buf:t.buf||{}}:null);p.total=Number(p.total)||0;p.cycles=Number(p.cycles)||0}
 if(!s.discovered.includes(s.active))s.active='earth';return s}
export function next(i,dir){let x=i%COLS,y=Math.floor(i/COLS),dx=[0,1,0,-1][dir],dy=[-1,0,1,0][dir];x+=dx;y+=dy;return x<0||x>=COLS||y<0||y>=ROWS?-1:index(x,y)}
function accepts(t,r){if(!t)return false;if(t.id==='belt')return total(t.buf)<1;if(t.id==='warehouse')return true;if(t.id==='loader'||t.id==='solar'||t.id==='drill'||t.id==='habitat'||t.id==='relay')return false;
 let recipe=RECIPES[t.recipe||MACHINE[t.id].recipe];return !!recipe?.input?.[r]&&(t.buf[r]||0)<recipe.input[r]*3}
function put(p,t,r){if(t.id==='warehouse'){p.inv[r]=(p.inv[r]||0)+1;p.delivered[r]=(p.delivered[r]||0)+1;p.total++;return true}t.buf[r]=(t.buf[r]||0)+1;return true}
export function powerStats(p){const capacity=p.tiles.filter(t=>t?.id==='solar').length*(WMAP[p.id]?.solar||7),needed=p.tiles.reduce((n,t)=>n+(t?MACHINE[t.id].power:0),0);return {capacity,needed}}
export function tick(p){
 let energy=powerStats(p).capacity,active=new Set(),moved=new Set();p.cycles++;
 for(let i=0;i<p.tiles.length;i++){let t=p.tiles[i];if(!t)continue;let power=MACHINE[t.id].power;if(power<=energy){energy-=power;active.add(i)}}
 // One transfer per machine and per input belt per cycle. Snapshot prevents teleportation.
 const out=p.tiles.map((t,i)=>{if(!t||!active.has(i))return null;if(t.id==='belt')return Object.keys(t.buf).find(k=>t.buf[k]>0)||null;return t.out&&t.out.n>0?t.out.r:null});
 for(let i=0;i<p.tiles.length;i++){let t=p.tiles[i],r=out[i];if(!r||!t)continue;let j=next(i,t.dir),d=p.tiles[j];if(j<0||!accepts(d,r)||moved.has(j))continue;put(p,d,r);if(t.id==='belt')t.buf[r]--;else t.out.n--;moved.add(j)}
 for(let i=0;i<p.tiles.length;i++){let t=p.tiles[i];if(!t||!active.has(i)||t.id==='belt'||t.id==='warehouse'||t.id==='solar'||t.id==='habitat'||t.id==='relay')continue;
  if(t.out?.n>0)continue;
  if(t.id==='drill'){let r=resourceAt(p.id,i);if(r)t.out={r,n:1}}
  else if(t.id==='loader'){let r=RES[t.resource]?t.resource:'metal';if(p.inv[r]>0){p.inv[r]--;t.out={r,n:1}}}
  else {let recipe=RECIPES[t.recipe||MACHINE[t.id].recipe];if(recipe&&debit(t.buf,recipe.input)){let [r,n]=Object.entries(recipe.output)[0];t.out={r,n}}}
 }
}
function activity(s,msg,now){s.log.unshift({msg,at:now});s.log=s.log.slice(0,20)}
export function sync(s,now=Date.now()){
 let cursor=Math.max(Math.min(now,s.last),now-OFFLINE),steps=Math.floor((now-cursor)/STEP);
 // Advance all previously discovered worlds; future colony becomes active only upon arrival.
 for(let k=0;k<steps;k++){cursor+=STEP;for(let id of s.discovered)tick(s.colonies[id]);complete(s,cursor)}
 complete(s,now);s.last=now-(now-cursor)%STEP;return steps
}
function complete(s,now){
 if(s.building&&s.building.end<=now){s.rocket=Math.min(ROCKET.length,s.rocket+1);activity(s,'Собран модуль: '+ROCKET[s.rocket-1].n,now);s.building=null}
 if(s.flight&&s.flight.end<=now){const f=s.flight;if(!s.discovered.includes(f.to)){s.discovered.push(f.to);s.colonies[f.to]=createColony(f.to)}let p=s.colonies[f.to];for(let [r,n]of Object.entries(f.cargo||{}))p.inv[r]=(p.inv[r]||0)+n;s.ship=f.to;s.deliveries++;activity(s,'Ракета прибыла: '+WMAP[f.to].name,now);s.flight=null}
}
export function place(p,i,id,dir,coins){let m=MACHINE[id];if(!m||i<0||i>=p.tiles.length||p.tiles[i]||id==='drill'&&!resourceAt(p.id,i)||coins<m.coin||!debit(p.inv,m.cost))return false;p.tiles[i]=machine(id,dir,id==='loader'?{resource:'metal'}:m.recipe?{recipe:m.recipe}:{});return true}
export function remove(p,i){let t=p.tiles[i];if(!t)return false;let m=MACHINE[t.id];for(let [r,n] of Object.entries(m.cost))p.inv[r]=(p.inv[r]||0)+Math.floor(n/2);for(let [r,n]of Object.entries(t.buf||{}))p.inv[r]=(p.inv[r]||0)+n;if(t.out?.n>0)p.inv[t.out.r]=(p.inv[t.out.r]||0)+t.out.n;p.tiles[i]=null;return true}
export function colonyGoal(id,p){if(id==='earth')return {done:true,checks:[]};let w=WMAP[id],tier=WORLDS.findIndex(q=>q.id===id),count=t=>p.tiles.filter(x=>x?.id===t).length,req=10+tier*5,checks=[['Жилой купол',count('habitat'),1],['Антенна',count('relay'),1],['Энергетика',powerStats(p).capacity,powerStats(p).needed+1],['Поставки металла',p.delivered.metal||0,req],['Местный ресурс: '+RES[w.resource][0],p.delivered[w.resource]||0,req]];if(id==='aurora')checks.push(['Научные данные',p.delivered.research||0,20]);return {done:checks.every(([,n,v])=>n>=v),checks}}
export function canFly(s,to){let dest=WMAP[to];if(!dest||s.rocket<ROCKET.length||s.flight||s.ship===to)return false;if(s.discovered.includes(to))return true;let idx=WORLDS.indexOf(dest);return idx>0&&s.discovered.includes(WORLDS[idx-1].id)&&colonyGoal(WORLDS[idx-1].id,s.colonies[WORLDS[idx-1].id]).done}
export function quoteFlight(s,to){let a=WMAP[s.ship],b=WMAP[to];if(!a||!b)return null;return {fuel:Math.max(5,Math.round((a.fuel+b.fuel)*.7)),seconds:Math.max(30,Math.round((a.time+b.time)*.7)),capacity:60}}
export function launch(s,to,cargo,now=Date.now()){if(!canFly(s,to))return false;let p=s.colonies[s.ship],q=quoteFlight(s,to),manifest={};for(let k of Object.keys(RES)){let n=Math.max(0,Math.floor(Number(cargo?.[k])||0));if(n)manifest[k]=n}if(total(manifest)>q.capacity)return false;let cost={...manifest,fuel:(manifest.fuel||0)+q.fuel};if(!debit(p.inv,cost))return false;s.flight={from:s.ship,to,cargo:manifest,start:now,end:now+q.seconds*1000};activity(s,'Старт: '+WMAP[s.ship].name+' → '+WMAP[to].name,now);return true}
export function beginRocket(s,coins,now=Date.now()){let r=ROCKET[s.rocket];if(!r||s.building||coins<r.coins||!debit(s.colonies.earth.inv,r.cost))return false;s.building={stage:s.rocket,end:now+r.seconds*1000};return true}
