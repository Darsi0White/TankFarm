(function(){
'use strict';
const A=window.TFFestivalArt, W=900,H=480, P=Math.PI;
const $=(parent,tag,t,cl)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cl)e.className=cl;parent.append(e);return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let season=2027;const shift=()=>season-2027;const mod=(n,m)=>((n%m)+m)%m;const setSeason=y=>{season=Number(y)||2027};
const colors=['#7dd4e4','#fbbe65','#bc9ef4','#7bd8a3','#f186a1'];
function engine(parent,draw,tick,click,keys,complete,viewport=null){
 const viewW=viewport?.width||W,offset=viewport?.offset||0;
 const cvs=$ (parent,'canvas',null,'festGameCanvas');const scale=Math.min(1.7,Math.max(1,window.devicePixelRatio||1));cvs.width=Math.round(viewW*scale);cvs.height=Math.round(H*scale);cvs.tabIndex=0;
 const g=cvs.getContext('2d');g.setTransform(cvs.width/viewW,0,0,cvs.height/H,-offset*cvs.width/viewW,0);let raf,last=0,ended=false,dead=false,pressed=new Set();
 const key=e=>{if(!cvs.isConnected||e.target?.matches?.('input,select,textarea')||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w','s'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.type==='keydown'){if(!pressed.has(e.key))keys?.(e.key);pressed.add(e.key)}else pressed.delete(e.key)};
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
 const stop=()=>{dead=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true)};
 const end=(ok,reason)=>{if(ended)return;ended=true;draw(g,0);stop();complete(ok,reason)};
 cvs.addEventListener('pointerdown',e=>{if(ended)return;const r=cvs.getBoundingClientRect();click?.(offset+(e.clientX-r.left)*viewW/r.width,(e.clientY-r.top)*H/r.height,end)});
 const frame=time=>{if(dead||!cvs.isConnected){stop();return}const dt=last?Math.min(.045,(time-last)/1000):0;last=time;tick?.(dt,pressed,end);if(!ended){draw(g,dt);raf=requestAnimationFrame(frame)}};
 raf=requestAnimationFrame(frame);return {stop,cvs,end,press:k=>keys?.(k),hold:k=>pressed.add(k),release:k=>pressed.delete(k)};
}
function bg(g,theme='field'){const palette={field:['#253a39','#455b4a','#77966b'],night:['#0d162e','#283456','#566099'],kitchen:['#422b32','#775048','#d3ac83'],space:['#090e22','#1b2c52','#2a4663'],spring:['#738a87','#b5d7c7','#dbd9a8'],city:['#152b44','#426381','#90b7c8'],blocks:['#596eab','#8ab7df','#c7e9f2']}[theme];g.fillStyle=A.grad(g,0,0,0,H,palette);g.fillRect(0,0,W,H);if(theme==='space'||theme==='night'){for(let i=0;i<80;i++)A.ellipse(g,(i*157+33)%W,(i*89)%H,1+i%3*.35,1+i%3*.35,'#ebf2ff99')}else{for(let i=0;i<8;i++){const x=i*150-55;A.poly(g,[[x,280],[x+80,95+i%3*19],[x+185,280]],'#172e3b18')}for(let i=0;i<20;i++)A.ellipse(g,(i*83)%W,300+(i*61)%180,16,2,'#ffffff0d')}}
function hud(g,label,x=22,y=20){A.rect(g,x,y,Math.max(145,label.length*13+23),38,8,'#0c1829cc');g.fillStyle='#f8efd9';g.font='600 20px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillText(label,x+12,y+19)}
function controls(parent,ctrl,labels){const r=$(parent,'div',null,'festControls');for(let [name,key] of labels){let b=$(r,'button',name);b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);ctrl.press(key);ctrl.hold(key)});for(let event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>ctrl.release(key));b.addEventListener('click',e=>{if(e.detail===0)ctrl.press(key)})}return r}
function defense(parent,lvl,done){
 const types=[{n:'Средний танк',cost:100,damage:26,rate:.6,hp:160,unlock:1},{n:'Тяжёлый танк',cost:150,damage:16,rate:1.1,hp:780,unlock:2},{n:'САУ · урон по области',cost:220,damage:90,rate:2.4,hp:125,unlock:5},{n:'Жёлтый танк · энергия',cost:50,damage:0,rate:6,hp:110,unlock:1}];
 const choose=$(parent,'div',null,'festTankDeck');let selected=3,energy=100,slots=[],foes=[],shots=[],fx=[],spawn=0,time=0,kills=0,leaks=0,need=8+lvl*3,spawned=0,lastSpawn=0,rows=4,cols=6,frame=0,coins=[],wave=0;const energyPerCycle=40,genLimit=4;
 [3,0,1,2].forEach(i=>{const v=types[i];const b=$(choose,'button',null,'festTankChoice');const c=$(b,'canvas');c.width=130;c.height=76;A.tank(c.getContext('2d'),58,48,.85,i);$(b,'strong',v.n);$(b,'small',v.cost+' энергии');if(lvl<v.unlock){b.classList.add('locked');$(b,'span','🔒 С уровня '+v.unlock,'festTankLock');b.disabled=true}b.onclick=()=>{if(lvl<v.unlock)return;selected=i;[...choose.children].forEach((el,j)=>el.classList.toggle('selected',[3,0,1,2][j]===i))};if(i===3)b.classList.add('selected')});
 const note=$(parent,'p','Начальный запас — 100 энергии. Размести жёлтые танки: каждый автоматически даёт +40 каждые 6 секунд (максимум 4 генератора). Без них пополнения нет. За уничтожение врагов энергия не начисляется. Сначала наладь снабжение, затем защищай все четыре линии.');
 const left=65,top=86,cw=103,ch=87;
 function draw(g){bg(g);for(let i=0;i<20;i++){A.ellipse(g,(i*113)%900,64+(i*17)%30,21,5,'#314e43');A.ellipse(g,(i*113)%900,58+(i*17)%30,14,10,'#69875c')}for(let r=0;r<rows;r++){A.rect(g,28,top+r*ch-4,870,ch-8,8,A.grad(g,0,top+r*ch,0,top+(r+1)*ch,['#728563','#4d5f48']));for(let i=0;i<19;i++){A.rect(g,30+i*46,top+r*ch+8,26,2,1,'#c6bd9850');A.rect(g,30+i*46,top+r*ch+61,26,2,1,'#293e3d60')}for(let c=0;c<cols;c++){let x=left+c*cw,y=top+r*ch;A.rect(g,x,y,cw-7,ch-12,7,'#a8b48c35');g.strokeStyle='#c9d6b84a';g.strokeRect(x+4,y+4,cw-15,ch-20);if(!slots.some(v=>v.r===r&&v.c===c)){g.fillStyle='#d2ddbf44';g.font='26px system-ui';g.textAlign='center';g.fillText('+',x+48,y+44)}}A.rect(g,12,top+r*ch,14,ch-14,4,'#e3ce8e');for(let i=0;i<3;i++)A.rect(g,13,top+r*ch+6+i*20,12,8,2,'#424d48')}
 for(const t of slots){const x=left+t.c*cw+44,y=top+t.r*ch+49;A.tank(g,x,y,.96,t.type);A.rect(g,x-26,y+24,52,5,2,'#1c3033');A.rect(g,x-26,y+24,52*t.hp/types[t.type].hp,5,2,'#8fe0a2')}
 for(const f of foes){let y=top+f.r*ch+49;A.tank(g,f.x,y,.95+f.kind*.09,f.kind,true);A.rect(g,f.x-30,y-44,60,5,2,'#25272a');A.rect(g,f.x-30,y-44,60*f.hp/f.max,5,2,'#f38c78')}
 for(const p of shots){A.line(g,[[p.x-15,p.y],[p.x,p.y]],'#ffeea2',3);A.ellipse(g,p.x,p.y,5,3,'#fdf1ae')}
 for(const p of fx){g.globalAlpha=p.t/.4;A.ellipse(g,p.x,p.y,8+(1-p.t/.4)*25,8+(1-p.t/.4)*18,'#ffb969');g.globalAlpha=1}
 for(const c of coins){g.globalAlpha=Math.min(1,c.life);A.ellipse(g,c.x,c.y,22,18,'#ffde69','#9b6b22');g.fillStyle='#775019';g.font='bold 15px system-ui';g.textAlign='center';g.fillText('+40',c.x,c.y+5);g.globalAlpha=1}hud(g,'Энергия '+Math.floor(energy));hud(g,'Отбито '+kills+'/'+need,295);hud(g,'Рубеж '+(3-leaks)+'/3',640);g.font='600 15px system-ui';g.textAlign='left';g.fillStyle='#ffdf86';g.fillText('Генераторы '+slots.filter(t=>t.type===3).length+'/'+genLimit+' · '+(slots.filter(t=>t.type===3).length*energyPerCycle)+' / 6 с',66,462);if(time<20)g.fillText('Первая атака через '+Math.ceil(20-time)+' с',565,462)
 }
 function update(dt,keys,end){time+=dt;coins=coins.filter(c=>{c.y-=dt*12;return (c.life-=dt)>0});if(spawned<need&&time>20&&time-lastSpawn>Math.max(1.9,4.5-lvl*.12)+(spawned%7===0?3:0)){lastSpawn=time;const kind=(spawned+shift())%7===6&&lvl>9?2:(spawned+shift())%5===4&&lvl>3?1:0;const hp=(55+lvl*5)*(kind===1?1.7:kind===2?2.5:1);foes.push({r:mod(spawned+Math.floor(spawned/rows)+shift(),rows),x:880,hp,max:hp,kind});spawned++}
 for(const t of slots){t.cool-=dt;if(t.cool>0)continue;const ty=types[t.type];if(t.type===3){const x=left+t.c*cw+44,y=top+t.r*ch+20;energy=Math.min(999,energy+energyPerCycle);coins.push({x,y,life:1.6});t.cool=ty.rate;continue}const x=left+t.c*cw+44;const targets=foes.filter(f=>f.r===t.r&&f.x>=x-10).sort((a,b)=>a.x-b.x);if(targets.length){shots.push({x:x+45,y:top+t.r*ch+26,target:targets[0],d:ty.damage,area:t.type===2});t.cool=ty.rate}}
 for(const f of foes){const blocker=slots.find(t=>t.r===f.r&&Math.abs(f.x-(left+t.c*cw+44))<57);if(blocker){blocker.hp-=dt*(12+lvl*1.35);if(blocker.hp<=0)slots.splice(slots.indexOf(blocker),1)}else f.x-=dt*(19+lvl*1.15+f.kind*3)}
 for(const p of shots){if(!foes.includes(p.target)){p.dead=true;continue}p.x+=dt*480;if(p.x>=p.target.x){if(p.area){for(const f of foes){if(Math.abs(f.r-p.target.r)<=1&&Math.abs(f.x-p.target.x)<110)f.hp-=f===p.target?p.d:p.d*.65}}else p.target.hp-=p.d;p.dead=true;fx.push({x:p.target.x,y:top+p.target.r*ch+38,t:.4})}}
 shots=shots.filter(p=>!p.dead);fx=fx.filter(p=>(p.t-=dt)>0);
 foes=foes.filter(f=>{if(f.hp<=0){kills++;return false}if(f.x<21){leaks++;return false}return true});
 if(leaks>=3)end(false,'Рубеж потерян. Измени тактику и попробуй снова.');
 else if(spawned===need&&!foes.length)end(true,'Рубеж устоял. Операция завершена.');
 }
 return engine(parent,draw,update,(x,y)=>{let c=Math.floor((x-left)/cw),r=Math.floor((y-top)/ch);if(c<0||c>=cols||r<0||r>=rows)return;let t=types[selected];if(lvl<t.unlock)return;if(selected===3&&slots.filter(t=>t.type===3).length>=genLimit){note.textContent='Достигнут лимит генераторов: 4.';return}if(slots.some(v=>v.c===c&&v.r===r)){note.textContent='Клетка уже занята.';return}if(energy<t.cost){note.textContent='Недостаточно снабжения.';return}energy-=t.cost;slots.push({r,c,type:selected,hp:t.hp,cool:selected===3?6:0});note.textContent='Танк развёрнут.'},null,done)
}
function pancakes(parent,lvl,done){
 let t=0,count=0,need=2+Math.floor((lvl-1)/2),phase=0,pos=0,dir=1,errors=0,side=0,selected=0,recipe=[],placed=new Map(),target=.5,width=.21,age=0,smear=null;
 const names=['Ягоды','Мёд','Сметана'],inks=['#b23a57','#edbd46','#fff1d2'];
 const note=$(parent,'p','Попадай бегущим указателем в движущуюся зону, затем укрась блин строго по схеме. Три ошибки — повтор партии.');
 const zones=Array.from({length:12},(_,i)=>({x:450+(i%4-1.5)*57,y:230+(Math.floor(i/4)-1)*53}));
 const newRecipe=()=>{recipe=[];placed.clear();const seq=Array.from({length:12},(_,i)=>i).sort((a,b)=>Math.sin((a+1)*29+lvl*17+count*13+shift()*41)-Math.sin((b+1)*29+lvl*17+count*13+shift()*41));for(let j=0;j<Math.min(10,3+Math.floor(lvl/2)+count%3);j++)recipe.push({z:seq[j],i:mod(lvl+count+j*2+shift(),3)});};newRecipe();
 const fail=()=>{errors++;phase=0;side=0;pos=0;age=0;placed.clear();note.textContent='Ошибка! Начни этот блин заново.'};
 const action=()=>{if(phase===0){phase=1;age=0;pos=0;dir=1;side=0;return}if(phase!==1)return;if(Math.abs(pos-target)<=width/2){side++;if(side===2){phase=2;note.textContent='Выбери начинку, затем коснись нужной точки на блине.'}else{pos=0;dir=1;age=0}}else fail()};
 const finishZone=z=>{placed.set(z,selected);smear=null;if(placed.size===recipe.length){count++;phase=0;side=0;newRecipe();note.textContent='Заказ готов! Налей следующее тесто.'}};
 const place=(x,y)=>{if(phase!==2){action();return}let z=zones.findIndex(q=>Math.hypot(x-q.x,y-q.y)<27);if(z<0||placed.has(z))return;let correct=recipe.find(q=>q.z===z);if(!correct||correct.i!==selected){errors++;note.textContent='Не тот ингредиент или место.';return}if(selected===0)finishZone(z);else{smear={z,last:[x,y],length:0};note.textContent='Размажь начинку внутри выделенной области.'}};
 let ctrl=engine(parent,g=>{bg(g,'kitchen');A.rect(g,25,70,850,375,20,'#253037');A.ellipse(g,450,235,190,144,'#11191e');A.ellipse(g,450,230,167,122,'#424b4d');A.rect(g,604,217,180,25,11,'#89908a');if(phase>0){A.ellipse(g,450,230,148,108,A.grad(g,330,145,555,320,['#ffdb8d','#b87536','#edb66c']));for(let j=0;j<65;j++){let a=j*2.39,r=Math.sqrt(j/65);A.ellipse(g,450+Math.cos(a)*139*r,230+Math.sin(a)*98*r,2+j%3,1+j%2,'#954b244a')}}else hud(g,'Налей тесто',350,185);
 if(phase===2){for(const [i,z] of zones.entries()){let r=recipe.find(q=>q.z===i);A.ellipse(g,z.x,z.y,23,20,placed.has(i)?inks[placed.get(i)]:r?inks[r.i]+'66':'#ffffff13',r?inks[r.i]:'#a98d65');if(r&&!placed.has(i)){g.fillStyle='#43372c';g.font='bold 14px system-ui';g.textAlign='center';g.fillText(['Я','М','С'][r.i],z.x,z.y+5)}if(placed.has(i)&&placed.get(i)===0)for(let k=0;k<3;k++)A.ellipse(g,z.x-9+k*9,z.y+Math.sin(k*2)*5,6,6,'#862a43');if(smear?.z===i){A.ellipse(g,z.x,z.y,Math.min(22,4+smear.length*.65),Math.min(19,3+smear.length*.5),inks[selected]);A.rect(g,z.x-18,z.y+23,36*clamp(smear.length/38,0,1),4,2,'#90e4ac')}}hud(g,names[selected],685,85)}
 if(phase===1){A.rect(g,105,391,690,30,12,'#101722');A.rect(g,105+690*(target-width/2),391,690*width,30,7,'#e7c566');A.ellipse(g,105+690*pos,406,9,20,'#fff9e6');hud(g,'Сторона '+(side+1)+'/2',345)}
 hud(g,'Блины '+count+'/'+need);hud(g,'Ошибки '+errors+'/3',665);
 },(dt,k,end)=>{t+=dt;if(phase===1){age+=dt;width=.25-lvl*.014;target=.5+.28*Math.sin(t*(.85+lvl*.13)+side+count+shift());let speed=(.42+lvl*.052)*(1+.63*Math.sin(t*2.9+count));pos+=dir*dt*speed;if(pos>1||pos<0){pos=clamp(pos,0,1);dir*=-1}if(age>13-lvl*.4)fail()}if(count>=need)end(true,'Все блины приготовлены по рецепту!');else if(errors>=3)end(false,'Слишком много ошибок в заказах.')},place,k=>{if(k===' ')action()},done);
 ctrl.cvs.addEventListener('pointerdown',e=>{ctrl.cvs.setPointerCapture?.(e.pointerId)});ctrl.cvs.addEventListener('pointermove',e=>{if(!smear||phase!==2||(!e.buttons&&e.pointerType==='mouse'))return;let r=ctrl.cvs.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height,z=zones[smear.z];if(Math.hypot(x-z.x,y-z.y)>28)return;smear.length+=Math.hypot(x-smear.last[0],y-smear.last[1]);smear.last=[x,y];if(smear.length>=38)finishZone(smear.z)});for(let ev of ['pointerup','pointercancel'])ctrl.cvs.addEventListener(ev,()=>smear=null);
 const b=$(parent,'button','Налить / перевернуть / снять','festPrimary');b.onclick=action;const row=$(parent,'div',null,'festControls');names.forEach((name,i)=>{const b=$(row,'button',name);b.style.borderColor=inks[i];b.onclick=()=>{smear=null;selected=i;note.textContent='Выбрано: '+name+(i?' · размажь свайпом':' · разложи нажатием')}});return ctrl
}
function easter(parent,lvl,done){let lane=mod(1+shift(),4),items=[],t=0,spawned=0,caught=0,miss=0,need=7+lvl*3,limit=need+3;const paths=[145,345,555,755];$(parent,'p','Переставляй корзину в дорожку с падающим яйцом. Нажми на нужную дорожку или используй стрелки.');let ctrl=engine(parent,g=>{bg(g,'spring');for(let i=0;i<4;i++){A.rect(g,paths[i]-77,87,154,335,15,'#ffffff24');A.line(g,[[paths[i]-65,105],[paths[i]+45,355]],'#866341',12);A.line(g,[[paths[i]-65,98],[paths[i]+45,347]],'#e2bb83',4);A.ellipse(g,paths[i],115,24,17,'#e4c49b');A.ellipse(g,paths[i]+15,106,9,10,'#f9ddad');A.ellipse(g,paths[i]+20,104,2,2,'#27313a');A.poly(g,[[paths[i]+23,106],[paths[i]+34,111],[paths[i]+23,114]],'#eaa651')}
 for(let a of items)A.egg(g,paths[a.lane]-65+110*clamp((a.y-145)/263,0,1),a.y,.90,a.i);
 const x=paths[lane]+40;A.shadow(g,x,430,68,9);A.ellipse(g,x,428,37,44,A.grad(g,x-40,390,x+40,460,['#97a49c','#556971','#38474e']));A.line(g,[[x-30,414],[x-54,406]],'#809296',10);A.line(g,[[x+30,414],[x+54,406]],'#809296',10);A.ellipse(g,x,383,40,36,A.grad(g,x-35,350,x+40,410,['#c8d0cb','#7b8b91','#4b5c63']));A.poly(g,[[x-31,372],[x-24,334],[x-3,367]],'#78838e');A.poly(g,[[x+31,372],[x+24,334],[x+3,367]],'#78838e');A.ellipse(g,x,398,28,15,'#d7c8b3');A.ellipse(g,x-13,377,5,7,'#fff0c8');A.ellipse(g,x+13,377,5,7,'#fff0c8');A.ellipse(g,x-12,378,2,4,'#293840');A.ellipse(g,x+12,378,2,4,'#293840');A.ellipse(g,x,389,5,4,'#3c444b');A.poly(g,[[x-60,405],[x+60,405],[x+45,443],[x-45,443]],'#a17943');for(let i=0;i<10;i++)A.line(g,[[x-54+i*12,408],[x-43+i*9.5,440]],'#e0bc79',3);hud(g,'Яйца '+caught+'/'+need);hud(g,'Промахи '+miss+'/3',680)},(dt,k,end)=>{t+=dt;if(t>Math.max(.52,1.15-lvl*.048)&&spawned<limit){t=0;items.push({lane:Math.floor(Math.random()*4),y:145,i:spawned++})}for(let a of items){a.y+=dt*(150+lvl*19);if(a.y>=408){a.dead=true;if(a.lane===lane)caught++;else miss++}}items=items.filter(a=>!a.dead);if(caught>=need)end(true,'Все корзины собраны!');else if(miss>=3||spawned===limit&&!items.length)end(false,'Слишком много разбитых яиц.')},(x)=>lane=clamp(Math.round((x-145)/203),0,3),k=>{if(k==='a'||k==='ArrowLeft')lane=Math.max(0,lane-1);if(k==='d'||k==='ArrowRight')lane=Math.min(3,lane+1)},done);controls(parent,ctrl,[['◀','ArrowLeft'],['▶','ArrowRight']]);return ctrl}
function tower(parent,lvl,done){
 const need=9+lvl,limit=Math.ceil(need*(5.2-lvl*.055)+26),bh=39,maxMiss=3,minWidth=95+lvl*1.1;
 let layers=[{x:450,w:285}],x=450+mod(shift(),5)*35,dir=mod(shift(),2)?-1:1,fall=null,t=0,camera=0,miss=0,notice='',shake=0,finished=false,perfect=0;
 $(parent,'p','Построй '+need+' этажей за '+limit+' секунд. Скорость крана меняется, ветер сносит груз при падении. На каждом пятом этаже нужен усиленный стык. Три сорванные секции или слишком узкая башня — поражение.');
 const stats=$(parent,'p','','festEngineeringStatus');stats.setAttribute?.('aria-live','polite');
 const wind=()=>Math.sin(t*1.1+lvl*.31+shift()*.7)*(9+lvl*1.15)+Math.sin(t*2.7+layers.length)*3;
 const threshold=()=>layers.length%5===0?Math.min(.95,.86+lvl*.004):Math.min(.9,.70+lvl*.010);
 const nextY=()=>440-(layers.length+1)*bh;
 const upperY=()=>nextY()-119;
 function drop(){if(fall||finished)return;const p=layers.at(-1),forecast=wind();fall={start:t,duration:.45+lvl*.004,x,w:p.w,drift:forecast,y:upperY(),target:nextY()};notice='';}
 function settle(){const q=fall,p=layers.at(-1);fall=null;let landed=q.x+q.drift,delta=Math.abs(landed-p.x),overlap=p.w-delta;
  if(overlap<p.w*threshold()||overlap<minWidth){miss++;shake=.24;notice='Стык слишком слабый! Секция сорвалась.';dir*=-1;return}
  let sweet=Math.max(5,12-lvl*.30),w=delta<=sweet?p.w:overlap,newX=delta<=sweet?p.x:(landed+p.x)/2;
  if(delta<=sweet){perfect++;notice='Точное попадание! Ширина сохранена.'}else notice='Секция установлена, ширина −'+Math.round(delta)+'';
  layers.push({x:newX,w});dir*=-1;shake=.10;
 }
 const draw=(g)=>{
  bg(g,'city');for(let i=0;i<12;i++){let h=50+(i*79)%150,xx=i*83-15;A.block(g,xx,480-h+camera*.20,73,h,13,'#6a879d');for(let k=0;k<4;k++)A.rect(g,xx+9,488-h+camera*.20+k*20,13,9,2,'#d9d19f44')}
  A.rect(g,0,444+camera,900,36,0,'#1a2837');for(let j=0;j<20;j++)A.rect(g,0+j*46,446+camera,27,3,1,'#c9b47a');let sx=shake>0?Math.sin(t*90)*shake*16:0;
  for(let i=0;i<layers.length;i++){let p=layers[i],y=440-(i+1)*bh+camera;if(y>520||y<-40)continue;let reinforced=i>0&&i%5===0;A.block(g,p.x-p.w/2+sx,y,p.w,bh-2,17,reinforced?'#a1a7aa':colors[i%5]);A.rect(g,p.x-p.w/2+sx,y+bh-7,p.w,5,0,reinforced?'#536776':'#253c4a');for(let k=p.x-p.w/2+12;k<p.x+p.w/2-13;k+=27){A.rect(g,k+sx,y+8,15,20,2,'#f1d8a2');A.rect(g,k+sx+2,y+10,11,15,1,'#577485');A.line(g,[[k+7+sx,y+10],[k+7+sx,y+25]],'#d6e2d9',1)}}
  const p=layers.at(-1),targetY=nextY()+camera,currW=p.w,req=threshold(),tolerance=currW*(1-req),forecast=wind(),fy=upperY()+camera;const safeX=p.x-tolerance;
  A.rect(g,safeX,targetY-9,tolerance*2,9,2,'#78dd9c66');A.line(g,[[p.x,targetY-14],[p.x,targetY+bh]],'#b2eca6',2);
  // Crane and animated suspended load.
  A.rect(g,40,67,820,12,4,'#45525c');for(let k=0;k<15;k++){A.line(g,[[45+k*55,67],[70+k*55,90],[100+k*55,67]],'#b1ac8d',3)}A.rect(g,40,91,820,6,2,'#8e8874');A.rect(g,x-18,64,36,31,5,'#d4ad59');
  if(fall){let a=clamp((t-fall.start)/fall.duration,0,1),xx=fall.x+fall.drift*a*a,yy=fall.y+(fall.target-fall.y)*a*a+camera;A.block(g,xx-fall.w/2,yy,fall.w,bh-2,17,req>.85?'#d1c2a0':'#e5ad68');A.line(g,[[xx,yy+bh],[xx,targetY+bh]],'#fff0cc66',2)}
  else{let xx=x+forecast;A.line(g,[[x,96],[x,Math.max(98,fy-12)]],'#e8e4c5',2);A.block(g,x-currW/2,fy,currW,bh-2,17,req>.85?'#d1c2a0':'#e5ad68');A.line(g,[[xx,fy+bh],[xx,targetY-4]],'#fff2ad77',2);A.ellipse(g,xx,targetY-3,5,5,'#ffe58f')}
  for(let j=0;j<7;j++){let wx=100+j*120,y=108+j%3*13;A.line(g,[[wx,y],[wx+forecast*1.5,y-2]],'#d9f4f3aa',2)}
  hud(g,'Этажи '+(layers.length-1)+'/'+need);hud(g,'Время '+Math.max(0,Math.ceil(limit-t))+' с',307);hud(g,'Срывы '+miss+'/'+maxMiss,675);
  A.rect(g,18,402,245,62,7,'#102733e8');g.fillStyle='#e9e9d8';g.font='600 15px system-ui';g.textAlign='left';g.fillText('Ветер '+(forecast>=0?'→ ':'← ')+Math.round(Math.abs(forecast))+' · Стык ≥ '+Math.round(req*100)+'%',30,419);g.fillText('Ширина '+Math.round(p.w)+' / '+Math.round(minWidth)+' · Точно '+perfect,30,444);
 };
 let ctrl=engine(parent,draw,(dt,k,end)=>{
  if(finished)return;t+=dt;shake=Math.max(0,shake-dt);let targetCam=Math.max(0,(layers.length-4)*bh);camera+=Math.min(1,dt*7)*(targetCam-camera);
  if(fall){if(t-fall.start>=fall.duration)settle()}else{let base=145+lvl*11+(layers.length-1)*3.2,speed=base*(1+.39*Math.sin(t*2.1+layers.length)+.16*Math.sin(t*4.7+shift()));x+=dir*dt*speed;let w=layers.at(-1).w;if(x<w/2+35||x>865-w/2){x=clamp(x,w/2+35,865-w/2);dir*=-1}}
  if(layers.length-1>=need){finished=true;end(true,'Построено '+need+' этажей! Точных стыков: '+perfect+'.');return}
  if(miss>=maxMiss||t>=limit){finished=true;end(false,miss>=maxMiss?'Три секции сорваны. Дом не прошёл проверку.':'Срок строительства истёк.');return}
  let str='Дом '+lvl+'/20 · Ширина '+Math.round(layers.at(-1).w)+' · '+(layers.length%5===0?'Усиленная секция':'Обычная секция')+(notice?' · '+notice:'');if(stats.textContent!==str)stats.textContent=str
 },()=>drop(),k=>{if(k===' ')drop()},done);const b=$(parent,'button','Опустить секцию','festPrimary');b.onclick=drop;return ctrl
}

/* Ten original arcade challenges and six different technical space tasks.
   Shared primitives, unique rules, deterministic goals, touch and keyboard controls. */
const arcadeModes=[
 ['Прыжки над пропастью','Прыгни через препятствия и доберись до финиша.','runner'],
 ['Кристальная шахта','Собери все кристаллы, не касаясь лавы.','collect'],
 ['Лабиринт порталов','Найди выход из лабиринта.','maze'],
 ['Память мира','Повтори последовательность цветных плит.','memory'],
 ['Гонка по городу','Обгоняй препятствия и финишируй.','race'],
 ['Метеорный дождь','Уклоняйся от падающих блоков.','dodge'],
 ['Цветовой мост','Выбирай безопасный цвет, пока не исчезли платформы.','tiles'],
 ['Энергетический ритм','Нажимай, когда импульс попадает в световой круг.','rhythm'],
 ['Курьер','Собери контейнер и доставь его в выделенную зону.','delivery'],
 ['Арена мишеней','Успей активировать все движущиеся мишени.','target']
];
const spaceModes=[['Шлем','Точная калибровка навигационных импульсов.','rhythm'],['Корпус','Восстанови схему соединения цветных модулей.','memory'],['Перчатки','Собери энергетические кристаллы в орбитальном модуле.','collect'],['Штаны','Пройди шлюзовой лабиринт.','maze'],['Ботинки','Уклонись от летящего космического мусора.','dodge'],['Ранец','Доставь кислородные контейнеры в шлюз.','delivery']];
function arcade(parent,mode,space,done){
 const [title,desc,kind]=mode;$(parent,'p',desc);let theme=space?'space':'blocks',time=0,px=100,py=300,v=0,points=0,strikes=0,need=kind==='delivery'?3:kind==='target'?9:kind==='collect'?8:kind==='memory'?4:kind==='tiles'?6:kind==='rhythm'?6:1,items=[],obstacles=[],timer=0,goal=null,held=false,finished=false,failed=false,seq=[0,2,1,3],entered=0,show=kind==='memory'?3.5:0,cycle=0,targetColor=0,gridX=0,gridY=0,maze=[],lastStep=0;
 const rnd=(a,b)=>a+Math.random()*(b-a);
 if(['collect','delivery'].includes(kind)){items=Array.from({length:need},(_,i)=>({x:170+i%4*170,y:135+Math.floor(i/4)*150}));goal={x:780,y:390};obstacles=[{x:350,y:230,w:100,h:50},{x:565,y:320,w:90,h:42}]}
 if(kind==='maze'){const rows=['0000000','0111010','0001010','1101010','0001000','0101110','0100000'];maze=rows.map(r=>r.split('').map(Number));gridX=0;gridY=0}
 if(kind==='target')items=Array.from({length:3},()=>({x:rnd(100,800),y:rnd(100,390),vx:rnd(-70,70),vy:rnd(-70,70)}));
 if(kind==='race'){px=450;py=390}
 if(kind==='dodge'){px=450;py=410}
 if(kind==='runner'){px=135;py=365;for(let i=0;i<7;i++)obstacles.push({x:550+i*310,w:48,h:45+i%3*12})}
 function actor(g,x,y){if(space)A.suit(g,x,y-4,.36);else{A.block(g,x-13,y-25,24,29,6,'#e6b56f');A.block(g,x-10,y-49,19,21,5,'#f6d2a1');A.rect(g,x-6,y-41,3,4,1,'#243444');A.rect(g,x+3,y-41,3,4,1,'#243444')}}
 function draw(g){bg(g,theme);
  if(kind==='maze'){const c=52,ox=268,oy=76;for(let y=0;y<7;y++)for(let x=0;x<7;x++){A.rect(g,ox+x*c,oy+y*c,c-3,c-3,6,maze[y][x]?'#20364e':'#cfe8df70');if(maze[y][x])A.block(g,ox+x*c+2,oy+y*c+9,c-11,c-13,5,'#7997ac')}A.rect(g,ox+6*c,oy+6*c,c-3,c-3,7,'#8de6a9');actor(g,ox+gridX*c+c/2,oy+gridY*c+38)}
  else if(kind==='memory'||kind==='tiles'){for(let i=0;i<4;i++){let x=145+i*154,active=kind==='memory'&&show>0&&seq[Math.floor((3.5-show)/.8)]===i;A.rect(g,x,180,132,132,15,active?'#fff5b0':colors[i]);A.rect(g,x+8,188,116,100,10,active?'#fff8d9':'#ffffff21');g.fillStyle='#183044';g.font='bold 34px system-ui';g.textAlign='center';g.fillText(i+1,x+66,250)}hud(g,kind==='memory'?(show>0?'Запомни цвета':'Повтори порядок'):'Цвет '+(targetColor+1),315,75)}
  else if(kind==='rhythm'){let x=120+((time*200)%660);A.rect(g,120,240,660,20,10,'#102d44');A.rect(g,440,217,72,65,16,'#ffe0a6');A.ellipse(g,x,250,15,20,'#fff');hud(g,'Точный импульс '+points+'/'+need,280,100)}
  else if(kind==='target'){for(let a of items){A.ellipse(g,a.x,a.y,35,35,'#172a43');A.ellipse(g,a.x,a.y,29,29,'#80e1e3');A.ellipse(g,a.x,a.y,20,20,'#355d83');A.ellipse(g,a.x,a.y,9,9,'#ffe2a6')}}
  else if(kind==='runner'){A.rect(g,0,365,W,115,0,'#304b60');for(let i=0;i<15;i++)A.block(g,i*70-(time*120)%70,366,65,35,5,'#7694b0');for(let o of obstacles){A.block(g,o.x,365-o.h,o.w,o.h,9,'#e49c88')}actor(g,px,py)}
  else if(kind==='collect'||kind==='delivery'){for(const o of obstacles)A.rect(g,o.x,o.y,o.w,o.h,10,'#e36a4c');for(let a of items){if(kind==='delivery')A.block(g,a.x-15,a.y-15,28,26,6,'#e2af62');else A.poly(g,[[a.x,a.y-18],[a.x+14,a.y],[a.x,a.y+18],[a.x-14,a.y]],'#a7fafa','#fff')}if(kind==='delivery'){A.rect(g,goal.x-46,goal.y-30,92,60,10,'#64dea78b');g.font='bold 18px system-ui';g.fillStyle='#fff';g.textAlign='center';g.fillText('ШЛЮЗ',goal.x,goal.y+5);if(held)A.block(g,px+12,py-22,15,18,4,'#ffc77b')}actor(g,px,py)}
  else {if(kind==='race'){A.rect(g,180,65,540,415,0,'#35465b');for(let i=1;i<4;i++)for(let j=0;j<7;j++)A.rect(g,180+i*135,65+(j*80+time*160)%460,4,36,0,'#d4e5e5bb');A.tank(g,px,py,1,1)}else actor(g,px,py);for(let o of obstacles)A.block(g,o.x-25,o.y-25,50,45,10,'#dd826d')}
  hud(g,kind==='dodge'||kind==='race'||kind==='runner'?'Время '+Math.max(0,Math.ceil((kind==='runner'?20:18)-time))+' с':kind==='maze'?'Найди выход':'Цель '+points+'/'+need);hud(g,'Ошибки '+strikes+'/3',685)
 }
 function moveMaze(k){let dx=['ArrowLeft','a'].includes(k)?-1:['ArrowRight','d'].includes(k)?1:0,dy=['ArrowUp','w'].includes(k)?-1:['ArrowDown','s'].includes(k)?1:0;if(maze[gridY+dy]?.[gridX+dx]===0){gridX+=dx;gridY+=dy}}
 function input(x,y){if(kind==='memory'){if(show>0)return;const i=Math.floor((x-145)/154);if(i<0||i>3||y<160||y>330)return;if(i===seq[entered]){entered++;points=entered}else{strikes++;entered=0;points=0;show=3.5}}
 else if(kind==='tiles'){const i=Math.floor((x-145)/154);if(i<0||i>3)return;if(i===targetColor){points++;targetColor=(targetColor+1+Math.floor(Math.random()*3))%4;timer=0}else strikes++}
 else if(kind==='rhythm'){let q=120+(time*200)%660;if(q>=440&&q<=512)points++;else strikes++}
 else if(kind==='target'){let a=items.find(a=>Math.hypot(a.x-x,a.y-y)<38);if(a){points++;a.x=rnd(100,800);a.y=rnd(105,400)}else strikes++}
 else if(kind==='runner'){if(py>=364)v=-420}
 else if(kind==='maze'){let xx=Math.floor((x-268)/52),yy=Math.floor((y-76)/52);if(Math.abs(xx-gridX)+Math.abs(yy-gridY)===1&&maze[yy]?.[xx]===0){gridX=xx;gridY=yy}}
 else if(kind==='race'||kind==='dodge'){px=clamp(x,kind==='race'?210:25,kind==='race'?690:875)}
 else {px=clamp(x,25,875);py=clamp(y,90,450)}
 }
 function key(k){if(kind==='maze')moveMaze(k);if(k===' '){if(kind==='runner')input(0,0);if(kind==='rhythm')input(0,0)}}
 let ctrl=engine(parent,draw,(dt,k,end)=>{time+=dt;timer+=dt;show=Math.max(0,show-dt);const speed=230;
  if(['collect','delivery','race','dodge'].includes(kind)){if(k.has('ArrowLeft')||k.has('a'))px-=speed*dt;if(k.has('ArrowRight')||k.has('d'))px+=speed*dt;if(['collect','delivery'].includes(kind)){if(k.has('ArrowUp')||k.has('w'))py-=speed*dt;if(k.has('ArrowDown')||k.has('s'))py+=speed*dt}px=clamp(px,kind==='race'?210:25,kind==='race'?690:875);py=clamp(py,90,450)}
  if(kind==='runner'){v+=950*dt;py=Math.min(365,py+v*dt);if(py===365)v=0;for(let o of obstacles){o.x-=155*dt;if(!o.hit&&o.x<px+14&&o.x+o.w>px-13&&py>365-o.h){o.hit=true;strikes++}}if(time>=20)points=1}
  if(kind==='race'||kind==='dodge'){if(timer>.68){timer=0;obstacles.push({x:kind==='race'?247+Math.floor(Math.random()*4)*135:rnd(40,860),y:50})}for(let o of obstacles){o.y+=dt*(kind==='race'?260:225);if(!o.hit&&Math.hypot(o.x-px,o.y-py)<48){o.hit=true;strikes++}}obstacles=obstacles.filter(o=>o.y<530);if(time>=18)points=1}
  if(kind==='collect'||kind==='delivery'){for(let o of obstacles){if(px>o.x&&px<o.x+o.w&&py>o.y&&py<o.y+o.h){if(timer>.4){strikes++;timer=0;px=100;py=300}}}let hit=items.find(a=>Math.hypot(a.x-px,a.y-py)<34);if(hit&&(kind==='collect'||!held)){items.splice(items.indexOf(hit),1);if(kind==='collect')points++;else held=true}if(held&&Math.hypot(goal.x-px,goal.y-py)<55){points++;held=false}}
  if(kind==='maze'&&gridX===6&&gridY===6)points=1;
  if(kind==='tiles'&&timer>4){strikes++;timer=0;targetColor=(targetColor+1)%4}
  if(kind==='target')for(let a of items){a.x+=a.vx*dt;a.y+=a.vy*dt;if(a.x<45||a.x>855)a.vx*=-1;if(a.y<90||a.y>435)a.vy*=-1;a.x=clamp(a.x,45,855);a.y=clamp(a.y,90,435)}
  if(strikes>=3)end(false,'Задание не выполнено. Можно повторить.');else if(points>=need)end(true,'Задание выполнено!');
 },input,key,done);
 if(['maze','collect','delivery','dodge','race'].includes(kind))controls(parent,ctrl,[['←','ArrowLeft'],['↑','ArrowUp'],['↓','ArrowDown'],['→','ArrowRight']]);if(['runner','rhythm'].includes(kind)){const b=$(parent,'button',kind==='runner'?'Прыжок':'Импульс','festPrimary');b.onclick=()=>input(0,0)}return ctrl
}
/* Original spring arcade and astronaut engineering challenges. */
function avatar(g,x,y,s=1,look={},stride=0){
 g.save();g.translate(x,y);g.scale(s,s);const skin=['#e8bc92','#b98464','#73513e','#f3d4b8'][look.skin||0]||'#e8bc92',cloth=['#597cb7','#438f75','#a85674','#c6994c','#725fa2'][look.clothes||0]||'#597cb7',hair=['#49362e','#b37e48','#232930','#9d4c38'][look.hair||0]||'#49362e';A.shadow(g,0,2,20,5);
 for(let q of [-1,1]){g.save();g.translate(q*8,-23);g.rotate(q*Math.sin(stride)*.35);A.block(g,-6,0,12,22,4,'#34445c');A.block(g,-7,18,14,7,5,'#202a39');g.restore()}
 A.block(g,-15,-50,30,29,6,cloth);A.rect(g,-7,-43,14,4,2,'#f3d5a5');
 for(let q of [-1,1]){g.save();g.translate(q*19,-47);g.rotate(-q*Math.sin(stride)*.27);A.block(g,-5,0,10,19,4,cloth);A.block(g,-5,18,10,9,4,skin);g.restore()}
 A.block(g,-13,-74,26,24,6,skin);A.rect(g,-13,-76,27,9,2,hair);if((look.style||0)===1){A.rect(g,-15,-72,8,24,3,hair);A.rect(g,8,-72,8,24,3,hair)}if((look.style||0)===2)for(let i=0;i<5;i++)A.ellipse(g,-12+i*6,-76,5,7,hair);if((look.style||0)===3){A.rect(g,-16,-80,33,8,3,hair);A.rect(g,7,-73,8,9,2,hair)}
 A.rect(g,-8,-65,3,5,1,'#243444');A.rect(g,5,-65,3,5,1,'#243444');A.line(g,[[-3,-55],[4,-55]],'#955945',1.5);g.restore();
}
function avatarCreator(parent,s,saveLook){let look=s.avatar||{skin:0,clothes:0,hair:0,style:0},card=$(parent,'section',null,'festAvatar');let c=$(card,'canvas');c.width=480;c.height=340;let g=c.getContext('2d');const paint=()=>{g.clearRect(0,0,480,340);g.fillStyle=A.grad(g,0,0,480,340,['#274864','#6fbcaf']);g.fillRect(0,0,480,340);avatar(g,240,290,3.4,look)};paint();let form=$(card,'div');$(form,'h2','Создай своего героя');for(const [key,name,labels] of [['skin','Тон кожи',['Светлый','Тёплый','Тёмный','Нежный']],['style','Причёска',['Короткая','Длинная','Кудри','Косая чёлка']],['hair','Цвет волос',['Каштан','Золотистый','Чёрный','Рыжий']],['clothes','Одежда',['Синий','Зелёный','Розовый','Песочный','Фиолетовый']]]){const lab=$(form,'label',name),sel=$(lab,'select');labels.forEach((v,i)=>{const a=$(sel,'option',v);a.value=i});sel.value=look[key]||0;sel.onchange=()=>{look={...look,[key]:+sel.value};paint()}}let b=$(form,'button','Сохранить героя и начать','festPrimary');b.onclick=()=>saveLook({...look});}
const aprilStages=[...Array.from({length:5},(_,i)=>['Тайные комнаты · дверь '+(i+1),'doors',i+1]),...Array.from({length:5},(_,i)=>['Пробежка по кнопкам · '+(i+1),'buttons',i+1]),['Лабиринт энергоядер','grow',1],['Вершина дракона','dragon',1],...Array.from({length:10},(_,i)=>['Фруктовый вихрь · '+(i+1),'fruit',i+1])];
function doors(parent,lvl,look,done){
 // Five independently generated engineering locks. The door never opens until
 // its challenge is validated; all controls are ordinary touch-sized buttons.
 const r=engHash(58127+season*12143+lvl*1087),mix=a=>shuffled(a,r),rand=(n)=>Math.floor(r()*n),range=n=>Array.from({length:n},(_,i)=>i);
 const mode=mod(lvl-1+shift(),5),names=['Архив шифров','Сигнальная станция','Гидравлический узел','Хранилище модулей','Противовесы'];
 const stage=$(parent,'section',null,'festDoorRoom'),hero=$(stage,'canvas',null,'festDoorScene');hero.width=900;hero.height=235;const g=hero.getContext('2d');
 function paint(open=false){g.fillStyle=A.grad(g,0,0,900,235,['#0d2136','#395d70','#172638']);g.fillRect(0,0,900,235);A.poly(g,[[0,235],[275,148],[625,148],[900,235]],'#3b5261');for(let x=0;x<900;x+=75)A.line(g,[[450,148],[x,235]],'#162e4077',2);
 for(let x of [70,200,700,830]){A.block(g,x-20,32,40,151,9,'#496579');A.rect(g,x-13,42,26,10,3,'#a5e8dc');for(let j=0;j<4;j++)A.rect(g,x-10,74+j*22,20,3,1,'#243b4d')}
 A.block(g,351,26,198,177,20,'#667985');A.rect(g,365,39,170,155,8,open?'#d9e8a7':A.grad(g,365,39,535,194,['#98b1ad','#496879','#203c4d']));if(!open){A.rect(g,448,42,5,148,1,'#192a38');for(let j=0;j<5;j++){A.rect(g,378,53+j*25,58,18,3,'#426273');A.rect(g,464,53+j*25,58,18,3,'#426273')}A.ellipse(g,450,119,24,24,'#1c303c');A.ellipse(g,450,119,17,17,'#e0ad65');A.rect(g,446,111,8,17,4,'#293844')}
 A.rect(g,353,7,194,29,6,'#162a3d');g.font='800 16px system-ui';g.textAlign='center';g.fillStyle='#ddf2f0';g.fillText('ДВЕРЬ '+lvl+' / 5',450,27);avatar(g,295,212,1.18,look);
 }
 paint();$(stage,'h3',names[mode]);const info=$(stage,'p',''),status=$(stage,'p','', 'festDoorStatus');status.setAttribute('aria-live','polite');const body=$(stage,'div',null,'festDoorTask');
 let dead=false,solved=false,tries=0;
 const btn=(p,label,fn,cls='')=>{let b=$(p,'button',label,cls);b.type='button';b.onclick=()=>{if(!dead&&!solved)fn()};return b};
 const checkRow=$(stage,'div',null,'festDoorActions');let check=btn(checkRow,'Проверить и открыть дверь',validate,'festPrimary'),reset=btn(checkRow,'Сбросить механизм',()=>{resetGame();status.textContent='Механизм сброшен.'});
 function win(){if(solved||dead)return;solved=true;check.disabled=reset.disabled=true;paint(true);status.textContent='Замок открыт.';done(true,'Дверь '+lvl+' открыта!')}
 function wrong(msg){tries++;status.textContent=msg+' · Проверки с ошибкой: '+tries;if(tries>=3){resetGame();tries=0;status.textContent='Три неверные проверки. Механизм сброшен — изучи подсказки.'}}
 let validateGame=()=>false,resetGame=()=>{},explain='Проверь, все ли условия выполнил.';
 function validate(){if(validateGame())win();else wrong(explain)}
 if(mode===0){
   info.textContent='Открой шесть ящиков архива. В каждом есть число. По пяти формулам восстанови пятизначный код замка. Используй остаток от деления на 10.';
   let digits=range(6).map(()=>1+rand(9)),seen=new Set(),entered='',order=mix(range(6)),letters='АБВГДЕ';
   let formulas=range(5).map((_,k)=>{let a=order[k],b=order[k+1],mul=2+k%3;return {a,b,mul,value:mod(digits[a]*mul+digits[b]+k+1,10)}}),answer=formulas.map(v=>v.value).join('');
   const shelves=$(body,'div',null,'festDoorGrid'),memo=$(body,'div',null,'festDoorClues');const read=$(body,'strong','_ _ _ _ _','festDoorCode');const pad=$(body,'div',null,'festDoorPad');
   const keys=[];const refresh=()=>{for(let k=0;k<6;k++)keys[k].textContent=letters[k]+': '+(seen.has(k)?digits[k]:'закрыт');read.textContent=entered.padEnd(5,'_').split('').join(' ')};
   for(let k=0;k<6;k++)keys.push(btn(shelves,'',()=>{seen.add(k);refresh()}));for(let [k,f] of formulas.entries())$(memo,'div',(k+1)+'-я цифра = ('+letters[f.a]+' × '+f.mul+' + '+letters[f.b]+' + '+(k+1)+') mod 10');
   for(let n=0;n<10;n++)btn(pad,''+n,()=>{if(entered.length<5){entered+=n;refresh()}});btn(pad,'⌫',()=>{entered=entered.slice(0,-1);refresh()});btn(pad,'Очистить',()=>{entered='';refresh()});
   validateGame=()=>seen.size===6&&entered===answer;resetGame=()=>{entered='';refresh()};explain='Код неверный или не все ящики изучены.';refresh();
 }else if(mode===1){
   info.textContent='Включи восемь переключателей в порядке, который задан схемой реле. Стрелка означает «сразу перед». Составь цепь, затем проверь замок.';
   const labels=['К','Л','М','Н','П','Р','С','Т'],answer=mix(range(8)),links=mix(range(7)).map(k=>[answer[k],answer[k+1]]),seq=[];
   const clues=$(body,'div',null,'festDoorClues');for(let [a,b] of links)$(clues,'div',labels[a]+' → '+labels[b]);const read=$(body,'strong','','festDoorCode'),grid=$(body,'div',null,'festDoorGrid'),keys=[];
   function render(){read.textContent=seq.length?seq.map(k=>labels[k]).join(' → '):'Цепь пуста';for(let k=0;k<8;k++){keys[k].disabled=seq.includes(k);keys[k].classList.toggle('selected',seq.includes(k));keys[k].textContent='Реле '+labels[k]+(seq.includes(k)?' · '+(seq.indexOf(k)+1):'')}}
   for(let k=0;k<8;k++)keys.push(btn(grid,'',()=>{seq.push(k);render()}));btn(body,'Отменить последнее реле',()=>{seq.pop();render()});validateGame=()=>seq.length===8&&seq.every((v,k)=>v===answer[k]);resetGame=()=>{seq.length=0;render()};explain='Цепь реле нарушает одно или несколько условий.';render();
 }else if(mode===2){
   info.textContent='Поверни все 16 труб, чтобы соединить вход и выход. Весь трубопровод должен быть непрерывным, без открытых концов и отдельных участков.';
   // A Hamiltonian snake is a guaranteed solution; random reflection/rotation
   // changes the inlet and the outlet each year.
   const N=4,trans=rand(8);const path=range(16).map(k=>{let y=Math.floor(k/N),x=y%2?N-1-k%N:k%N;if(trans&1)x=N-1-x;if(trans&2)y=N-1-y;if(trans&4)[x,y]=[y,x];return y*N+x});
   const dir=(a,b)=>a-b===N?0:b-a===1?1:b-a===N?2:3,outer=k=>Math.floor(k/N)===0?0:k%N===N-1?1:Math.floor(k/N)===N-1?2:3;
   const inlet=path[0],outlet=path.at(-1),dIn=outer(inlet),dOut=outer(outlet),shape=Array(16);
   path.forEach((v,k)=>shape[v]=[(k?dir(v,path[k-1]):dIn),(k<15?dir(v,path[k+1]):dOut)]);
   const original=range(16).map(()=>rand(4)),rot=original.slice(),grid=$(body,'div',null,'festPipeGrid'),cells=[];
   $(body,'p','Вход: строка '+(Math.floor(inlet/4)+1)+', столбец '+(inlet%4+1)+' · Выход: строка '+(Math.floor(outlet/4)+1)+', столбец '+(outlet%4+1)+'.');
   const dirs=k=>shape[k].map(d=>mod(d+rot[k],4));const vec=[[0,-1],[1,0],[0,1],[-1,0]];
   const render=k=>{const c=cells[k],ctx=c.getContext('2d');A.rect(ctx,0,0,100,100,8,'#183748');for(let d of dirs(k)){let [dx,dy]=vec[d];A.line(ctx,[[50,50],[50+dx*50,50+dy*50]],'#254b58',27);A.line(ctx,[[50,50],[50+dx*50,50+dy*50]],'#87d9d4',17);A.line(ctx,[[50-dy*5,50+dx*5],[50+dx*48-dy*5,50+dy*48+dx*5]],'#d5ffff80',3)}A.ellipse(ctx,50,50,13,13,'#7dc9c6');if(k===inlet||k===outlet){const d=k===inlet?dIn:dOut,[dx,dy]=vec[d];A.ellipse(ctx,50+dx*42,50+dy*42,9,9,k===inlet?'#ffe98d':'#94efb4');ctx.font='bold 12px system-ui';ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText(k===inlet?'ВХОД':'ВЫХОД',50,97)}};
   for(let k=0;k<16;k++){const b=btn(grid,'',()=>{rot[k]=mod(rot[k]+1,4);render(k)},'festPipeCell');b.setAttribute('aria-label','Повернуть трубу '+(Math.floor(k/4)+1)+':'+(k%4+1));const c=$(b,'canvas');c.width=c.height=100;cells.push(c);render(k)}
   validateGame=()=>{const visited=new Set(),queue=[inlet];if(!dirs(inlet).includes(dIn)||!dirs(outlet).includes(dOut))return false;while(queue.length){const k=queue.pop();if(visited.has(k))continue;visited.add(k);for(let d of dirs(k)){const [dx,dy]=vec[d],nx=k%4+dx,ny=Math.floor(k/4)+dy;if(nx<0||nx>=4||ny<0||ny>=4){if(!(k===inlet&&d===dIn||k===outlet&&d===dOut))return false;continue}const other=ny*4+nx;if(!dirs(other).includes(mod(d+2,4)))return false;queue.push(other)}}return visited.size===16};
   resetGame=()=>{rot.splice(0,16,...original);range(16).forEach(render)};explain='Есть разрыв, утечка или изолированный участок трубы.';
 }else if(mode===3){
   info.textContent='Из 12 модулей выбери ровно пять. Общая мощность, масса и частота должны совпасть с заданием одновременно.';
   const cards=range(12).map(()=>[2+rand(14),1+rand(11),3+rand(15)]),solution=mix(range(12)).slice(0,5),target=[0,1,2].map(j=>solution.reduce((v,k)=>v+cards[k][j],0)),sel=new Set();
   const counter=$(body,'strong','','festDoorCode'),grid=$(body,'div',null,'festDoorGrid'),buttons=[];
   function totals(){return [0,1,2].map(j=>[...sel].reduce((v,k)=>v+cards[k][j],0))}
   function render(){const t=totals();counter.textContent='Выбрано '+sel.size+'/5 · Вт '+t[0]+'/'+target[0]+' · кг '+t[1]+'/'+target[1]+' · Гц '+t[2]+'/'+target[2];buttons.forEach((b,k)=>b.classList.toggle('selected',sel.has(k)))}
   for(let k=0;k<12;k++)buttons.push(btn(grid,'№'+(k+1)+' · '+cards[k][0]+' Вт / '+cards[k][1]+' кг / '+cards[k][2]+' Гц',()=>{if(sel.has(k))sel.delete(k);else if(sel.size<5)sel.add(k);render()}));
   validateGame=()=>sel.size===5&&totals().every((v,k)=>v===target[k]);resetGame=()=>{sel.clear();render()};explain='Модули не соответствуют всем трём требованиям.';render();
 }else{
   info.textContent='Разложи двенадцать грузов в три лифта. В каждом ровно четыре груза и заданная суммарная масса. Нажми на груз, затем на лифт; повторный выбор меняет размещение.';
   const weights=range(12).map(()=>2+rand(25)),answer=mix(range(12)),target=range(3).map(j=>answer.slice(j*4,j*4+4).reduce((a,k)=>a+weights[k],0)),pos=Array(12).fill(-1);let pick=-1;
   const grid=$(body,'div',null,'festDoorGrid'),bins=$(body,'div',null,'festDoorGrid festDoorBins'),items=[],slots=[];
   const sum=j=>weights.reduce((a,w,k)=>a+(pos[k]===j?w:0),0),num=j=>pos.filter(x=>x===j).length;
   function render(){items.forEach((b,k)=>{b.textContent='№'+(k+1)+' · '+weights[k]+' кг'+(pos[k]<0?'':' · лифт '+(pos[k]+1));b.classList.toggle('selected',pick===k)});slots.forEach((b,j)=>{b.textContent='Лифт '+(j+1)+' · '+sum(j)+'/'+target[j]+' кг · '+num(j)+'/4';b.classList.toggle('selected',sum(j)===target[j]&&num(j)===4)})}
   for(let k=0;k<12;k++)items.push(btn(grid,'',()=>{pick=k;render()}));for(let j=0;j<3;j++)slots.push(btn(bins,'',()=>{if(pick<0)return;if(pos[pick]===j)pos[pick]=-1;else if(num(j)<4)pos[pick]=j;else{status.textContent='Лифт заполнен — сначала сними груз.';return}pick=-1;render()}));
   btn(body,'Снять выбранный груз',()=>{if(pick>=0){pos[pick]=-1;pick=-1;render()}});
   validateGame=()=>pos.every(x=>x>=0)&&range(3).every(j=>sum(j)===target[j]&&num(j)===4);resetGame=()=>{pos.fill(-1);pick=-1;render()};explain='Не совпадает масса или количество грузов.';render();
 }
 return {stop(){dead=true}};
}
function buttonRun(parent,lvl,look,done){
 $(parent,'p','Каждая клавиша ускоряет героя. Зелёная подсветка — свободная полоса, красное препятствие или разрыв — перепрыгни либо перейди на соседнюю полосу. Стрелки или кнопки внизу; на телефоне касайся нужной полосы, чтобы перестроиться.');const need=18+lvl*6;let lane=1,z=0,vy=0,speed=92+lvl*7,dist=0,time=0,hit=0,life=3,checkpoint=0,inv=0,tiles=[];
 for(let i=0;i<need+5;i++){let safe=mod(Math.floor(i/3)+lvl+shift(),3);for(let l=0;l<3;l++){let gap=i>3&&l!==safe&&mod(i*5+l*7+lvl+shift(),7)<3,bar=i>4&&l!==safe&&!gap&&mod(i+l*3+shift(),9)===0;tiles.push({i,l,gap,bar,hit:false})}}
 const jump=()=>{if(z===0)vy=460},press=k=>{if(k==='ArrowLeft'||k==='a')lane=Math.max(0,lane-1);if(k==='ArrowRight'||k==='d')lane=Math.min(2,lane+1);if(k===' '||k==='ArrowUp')jump()};
 let ctrl=engine(parent,g=>{
 const sky=A.grad(g,0,0,0,H,['#15304c','#74a6c8','#d4e5e3']);g.fillStyle=sky;g.fillRect(0,0,W,H);
 for(let i=0;i<8;i++){const X=50+i*130;A.poly(g,[[X-85,250],[X,110+i%3*25],[X+85,250]],'#304f7166');A.poly(g,[[X-32,148+i%3*25],[X,110+i%3*25],[X+31,148+i%3*25]],'#d2f3ff88')}
 const horizon=105,base=411,project=d=>{const scale=1/(1+Math.max(-120,d)/760);return {scale,y:horizon+(base-horizon)*scale*scale}},
 px=(l,z)=>450+(l-1)*205*z;
 for(let l=0;l<=3;l++){let x=450+(l-1.5)*205;A.line(g,[[450+(l-1.5)*36,horizon],[x,base+62]],'#cee8ef55',2)}
 for(let i=need+4;i>=0;i--){let d=i*90-dist;if(d<-115||d>1500)continue;let near=project(d),far=project(d+77);for(let t of tiles.filter(t=>t.i===i)){
 let x=px(t.l,near.scale),xf=px(t.l,far.scale),w=192*near.scale,wf=192*far.scale,y=near.y,yf=far.y,th=15*near.scale;
 if(t.gap){A.poly(g,[[xf-wf/2,yf],[xf+wf/2,yf],[x+w/2,y],[x-w/2,y]],'#152d48a0','#476785');A.line(g,[[x-w/2,y],[x+w/2,y]],'#ff7f77',Math.max(2,th*.24));if(d<275){g.font='bold '+Math.max(11,20*near.scale)+'px system-ui';g.textAlign='center';g.fillStyle='#ffb3a5';g.fillText('РАЗРЫВ',x,(y+yf)/2+5)}continue}
 const safe=!t.bar,shade=t.hit?'#315f56':safe?'#347d8d':'#7a4c58',face=t.hit?'#559d81':safe?A.grad(g,0,yf,0,y,['#b1e3d8','#75acac']):A.grad(g,0,yf,0,y,['#f8c3a0','#d96b75']);
 A.poly(g,[[x-w/2,y],[x+w/2,y],[x+w/2,y+th],[x-w/2,y+th]],shade,'#17384c');A.poly(g,[[xf-wf/2,yf],[xf+wf/2,yf],[x+w/2,y],[x-w/2,y]],face,'#e0f6f099');
 if(!t.hit&&safe){A.line(g,[[xf-wf*.4,yf+2],[xf+wf*.4,yf+2]],'#dfffee',Math.max(1,2*near.scale));g.fillStyle='#163a52';g.font='800 '+Math.max(9,24*near.scale)+'px system-ui';g.textAlign='center';g.textBaseline='middle';if(d<800)g.fillText('QWERTYUIOPASDFGHJKL'[i%19]+'  +1',x,(y+yf)/2)}
 if(t.bar){let h=64*near.scale;A.block(g,x-w*.43,y-h,w*.86,h,Math.max(3,th*.65),'#bc4e5a');A.line(g,[[x-w*.35,y-h*.78],[x+w*.35,y-h*.78]],'#ffcb84',Math.max(2,4*near.scale));g.font='800 '+Math.max(9,19*near.scale)+'px system-ui';g.fillStyle='#fff0c8';g.textAlign='center';g.fillText('ПРЫЖОК',x,y-h*.42)}
 }}
 const X=px(lane,1);A.ellipse(g,X,base+4,53,12,'#102b4077');A.line(g,[[X-86,base+22],[X+86,base+22]],'#c0f8b1',5);
 if(inv===0||Math.floor(time*12)%2===0){g.save();g.translate(X,base-z*.6);g.scale(1.38,1.38);const stride=Math.sin(time*speed*.06)*9,skin=['#efc59b','#c88f69','#81523e','#f3d9b8'][look.skin||0]||'#efc59b',shirt=['#5488bb','#64a47b','#c87c99','#b2976a','#8e7bb5'][look.clothes||0]||'#5488bb',hair=['#71452c','#cdb161','#353039','#a94e31'][look.hair||0]||'#71452c';for(let j of [-1,1]){A.block(g,j*11-10,-22+j*stride,20,20,5,'#29415b');A.block(g,j*11-11,-5+j*stride,22,10,5,'#1c2a3c');A.block(g,j*28-9,-56-j*stride,18,27,5,shirt);A.block(g,j*28-9,-32-j*stride,18,13,4,skin)}A.block(g,-24,-61,48,38,7,shirt);A.rect(g,-19,-55,38,4,2,'#ffffff3b');A.block(g,-20,-91,40,31,7,skin);A.block(g,-21,-95,42,(look.style===1?34:25),7,hair);if(look.style===2)for(let k=0;k<4;k++)A.ellipse(g,-15+k*10,-94,8,7,hair);g.restore()}
 A.rect(g,17,14,866,54,13,'#152b43e8');const labels=[['СКОРОСТЬ',Math.floor(speed)],['ПРОГРЕСС',Math.min(100,Math.floor(dist/(need*90)*100))+'%'],['ЖИЗНИ','♥'.repeat(life)]];for(let j=0;j<3;j++){g.textAlign='center';g.textBaseline='middle';g.font='700 12px system-ui';g.fillStyle='#a8cbdc';g.fillText(labels[j][0],160+j*290,28);g.font='800 24px system-ui';g.fillStyle=j===2?'#ff9da0':'#f1f9f4';g.fillText(labels[j][1],160+j*290,49)}A.rect(g,20,74,860,7,3,'#25465d');A.rect(g,20,74,860*clamp(dist/(need*90),0,1),7,3,'#7be0ad');g.font='700 16px system-ui';g.textAlign='center';g.fillStyle='#f6faf3';g.fillText('Клавиши: '+hit+'   ·   Финиш '+Math.max(0,need-Math.floor(dist/90))+' клавиш',450,92)
 },(dt,k,end)=>{time+=dt;inv=Math.max(0,inv-dt);const old=Math.floor(dist/90);dist+=dt*speed;z+=vy*dt;vy-=dt*1050;if(z<=0){z=0;vy=0}let next=Math.floor(dist/90);if(next!==old){let tile=tiles.find(t=>t.i===next&&t.l===lane);if(tile){if((tile.gap&&z<25||tile.bar&&z<65)&&inv<=0){life--;dist=Math.max(0,checkpoint*90);lane=mod(Math.floor(checkpoint/3)+lvl+shift(),3);speed=Math.max(100,speed*.78);inv=1;z=0;vy=0}else if(!tile.gap&&!tile.hit){tile.hit=true;hit++;speed=Math.min(292,speed+7+lvl*2);if(next%8===0)checkpoint=next}}}
 if(life<=0)end(false,'Попробуй снова.');else if(dist>=need*90)end(true,'Финиш! Скорость '+Math.floor(speed))},(x,y)=>{if(y>425)jump();else lane=clamp(Math.round((x-450)/205)+1,0,2)},press,done);controls(parent,ctrl,[['←','ArrowLeft'],['Прыжок',' '],['→','ArrowRight']]);return ctrl
}
function growApril(parent,lvl,look,done){
 $(parent,'p','Забери пять энергоядер в лабиринте, не касаясь патрульных дронов. Выход откроется после сбора всех ядер.');const cols=9,rows=5,cell=78,left=98,top=86;let x=0,y=0,t=0,hits=0,life=3,inv=0;const walls=new Set(['2,0','2,1','4,1','6,1','6,2','1,3','3,3','4,3','6,4']);const cores=[[1,1],[3,0],[5,2],[8,1],[5,4]].map(([x,y])=>({x:shift()%2?8-x:x,y,got:false}));if(shift()%2){const w=[...walls];walls.clear();w.forEach(a=>{let [x,y]=a.split(',').map(Number);walls.add((8-x)+','+y)});x=8}const start=x,exit=8-start;
 const move=(dx,dy)=>{let nx=x+dx,ny=y+dy;if(nx>=0&&nx<cols&&ny>=0&&ny<rows&&!walls.has(nx+','+ny)){x=nx;y=ny;let c=cores.find(c=>c.x===x&&c.y===y&&!c.got);if(c){c.got=true;hits++}}};
 const key=k=>{if(k==='ArrowLeft'||k==='a')move(-1,0);if(k==='ArrowRight'||k==='d')move(1,0);if(k==='ArrowUp'||k==='w')move(0,-1);if(k==='ArrowDown'||k==='s')move(0,1)};
 const drones=()=>[{x:shift()%2?8-Math.floor(t*.8)%8:Math.floor(t*.8)%8,y:2},{x:shift()%2?1:7,y:Math.floor(t*.9)%5}];
 let ctrl=engine(parent,g=>{bg(g,'space');for(let yy=0;yy<rows;yy++)for(let xx=0;xx<cols;xx++){let X=left+xx*cell,Y=top+yy*cell;if(walls.has(xx+','+yy))A.block(g,X,Y,cell-5,cell-5,12,'#405a79');else A.rect(g,X,Y,cell-5,cell-5,5,'#263f57')}A.rect(g,left+exit*cell,top+4*cell,cell-5,cell-5,7,hits===5?'#4ad2a0':'#b45263');for(let c of cores)if(!c.got){let X=left+c.x*cell+36,Y=top+c.y*cell+36;A.ellipse(g,X,Y,28,28,'#35e1ff33');A.poly(g,[[X,Y-23],[X+19,Y],[X,Y+23],[X-19,Y]],'#70e8f7','#ebffff')}for(let d of drones()){if(!walls.has(d.x+','+d.y))A.ellipse(g,left+d.x*cell+36,top+d.y*cell+36,22,17,'#e87983')}avatar(g,left+x*cell+36,top+y*cell+62,.73,look,t*8);hud(g,'Ядра '+hits+'/5');hud(g,'Жизни '+life,690)},(dt,k,end)=>{t+=dt;inv=Math.max(0,inv-dt);if(inv===0&&drones().some(d=>d.x===x&&d.y===y&&!walls.has(d.x+','+d.y))){life--;x=start;y=0;inv=1.5}if(life<=0)end(false,'Дроны перехватили героя.');else if(hits===5&&x===exit&&y===4)end(true,'Энергоядра доставлены.')},(X,Y)=>{let xx=Math.floor((X-left)/cell),yy=Math.floor((Y-top)/cell);if(Math.abs(xx-x)+Math.abs(yy-y)===1)move(xx-x,yy-y)},key,done);controls(parent,ctrl,[['←','ArrowLeft'],['↑','ArrowUp'],['↓','ArrowDown'],['→','ArrowRight']]);return ctrl
}
function dragon(parent,lvl,look,done){
 $(parent,'p','Поднимись на 1000 метров: зелёные платформы движутся, красные ломаются. Каждые 100 м — контрольная площадка. На вершине ударь дракона мечом 10 раз, уклоняясь от огня.');const count=250,step=72,startY=410,top=startY-count*step;let x=450,y=400,vy=0,cam=0,time=0,hit=0,attack=0,fail=0,reached=false,fire=[],nextFire=0,best=0,checkpoint=0,targetX=null;
 const platforms=Array.from({length:count+1},(_,i)=>({i,base:i%25===0?450:450+Math.sin(i*.53+shift()*.45)*155,x:450,y:startY-i*step,w:i===count?460:i%25===0?290:Math.max(90,145-Math.floor(i/50)*9-i%3*8),kind:i%25===0?0:i%5===0?2:i%3===0?1:0,broken:false}));
 const fireX=()=>450+Math.sin(time*1.1)*190;const strike=()=>{if(reached&&vy!==0&&y<top+90&&Math.abs(x-fireX())<135&&attack<=0){hit++;attack=.55}else if(attack<=0)attack=.35};
 function beast(g,X,Y){g.save();g.translate(X,Y);let flap=Math.sin(time*6)*18;for(let q of [-1,1]){A.poly(g,[[q*18,16],[q*80,-75-flap],[q*165,-40-flap],[q*145,29],[q*102,2],[q*62,46]],A.grad(g,0,-80,q*160,40,['#805b85','#402e5e','#b47385']),'#cf9b9d');for(let k=0;k<3;k++)A.line(g,[[q*20,15],[q*(75+k*33),-38+10*k-flap]],'#cf969566',3)}for(let i=0;i<7;i++)A.ellipse(g,-85+i*14,22+i*3,24-i*1.5,12,'#66486e');A.ellipse(g,0,12,70,38,A.grad(g,-55,-28,55,50,['#e2a372','#85485b','#49324c']));for(let k=0;k<7;k++)A.poly(g,[[-48+k*14,-10],[-40+k*14,-29],[-32+k*14,-10]],'#d5ad76');A.ellipse(g,30,-25,38,27,'#b66b71');A.ellipse(g,50,-10,28,17,'#c68b75');for(let q of [-1,1])A.poly(g,[[15+q*12,-37],[19+q*15,-68],[30+q*12,-39]],'#e4c08c');A.ellipse(g,42,-30,8,6,'#ffe479');A.ellipse(g,43,-30,2,5,'#242433');A.line(g,[[50,-7],[70,-9]],'#422b46',3);g.restore()}
 let ctrl=engine(parent,g=>{bg(g,'night');for(let p of platforms){let yy=p.y-cam;if(p.broken||yy<-35||yy>510)continue;A.block(g,p.x-p.w/2,yy,p.w,15,12,p.kind===2?'#b66d76':p.kind===1?'#73b99b':'#8ca5b0');if(p.kind===2)A.line(g,[[p.x-8,yy],[p.x+4,yy+7],[p.x-5,yy+14]],'#643a4c',3);if(p.i%25===0){A.rect(g,p.x-48,yy-5,96,16,5,'#e4bc70');g.font='bold 14px system-ui';g.fillStyle='#433b32';g.textAlign='center';g.fillText(p.i*4+' м',p.x,yy+7)}}if(reached){beast(g,fireX(),top-cam-60);for(let f of fire){A.ellipse(g,f.x,f.y-cam,15,12,'#fdad54');A.ellipse(g,f.x,f.y-cam,7,6,'#fff0a5')}A.rect(g,330,68,240,9,4,'#3a273f');A.rect(g,330,68,240*(10-hit)/10,9,4,'#f2a36f')}avatar(g,x,y-cam,1,look,time*6);if(attack>0){A.line(g,[[x+12,y-cam-45],[x+52,y-cam-84]],'#e4e9e9',7);A.ellipse(g,x+34,y-cam-65,25,25,'#efe3a43a')}hud(g,reached?'Дракон '+hit+'/10':'Высота '+Math.min(1000,Math.floor(best/18))+' / 1000 м');hud(g,'Попытки '+(3-fail),680)},(dt,keys,end)=>{time+=dt;attack=Math.max(0,attack-dt);for(let p of platforms)p.x=p.base+(p.kind===1?Math.sin(time*1.6+p.y*.02)*80:0);if(keys.has('ArrowLeft')||keys.has('a')){targetX=null;x-=dt*310}if(keys.has('ArrowRight')||keys.has('d')){targetX=null;x+=dt*310}if(targetX!==null)x+=clamp(targetX-x,-dt*310,dt*310);x=clamp(x,20,880);let old=y;vy+=dt*800;y+=vy*dt;if(vy>=0){let p=platforms.find(p=>!p.broken&&old<=p.y&&y>=p.y&&Math.abs(x-p.x)<p.w/2+12);if(p){y=p.y;vy=-510;if(p.kind===2)p.broken=true;if(p.i%25===0&&p.i>checkpoint)checkpoint=p.i;if(p.i===count&&!reached){reached=true;nextFire=time+1.6;best=18000}}}best=Math.max(best,startY-y);cam=Math.min(cam,y-265);if(reached){if(time>nextFire){nextFire=time+1.6;fire.push({x:fireX(),y:top-60,vx:(x-fireX())*.7})}for(let f of fire){f.x+=f.vx*dt;f.y+=160*dt;if(Math.hypot(f.x-x,f.y-y+35)<28){f.y=top+600;fail++;x=450;targetX=null;y=platforms.at(-1).y-5;vy=-100}}fire=fire.filter(f=>f.y<top+450)}if(y-cam>540){fail++;x=450;targetX=null;y=platforms[checkpoint].y-5;vy=0;cam=Math.min(0,y-265);if(!reached){for(let p of platforms)if(p.i>=checkpoint)p.broken=false;best=checkpoint*step}fire=[]}if(hit>=10)end(true,'Дракон побеждён!');else if(fail>=3)end(false,'Попробуй взойти снова.')},(x0,y0)=>{if(reached&&y0<150)strike();else targetX=x0},k=>{if(k===' ')strike()},done);controls(parent,ctrl,[['←','ArrowLeft'],['⚔',' '],['→','ArrowRight']]);return ctrl
}
function fruit(parent,lvl,look,done){
 $(parent,'p','Режь фрукты свайпами. Бомбы взрываются при касании, ледяные фрукты требуют двух разрезов, щиты блокируют лезвие. Не пропусти больше трёх фруктов.');let objects=[],time=0,spawn=0,hits=0,miss=0,need=10+lvl*3,fx=[],seq=0,trail=[],cool=0;
 const palette=[['#6fbc61','#ec6170','#c1ef80'],['#e78a32','#ffc75c','#ffe4a0'],['#af3557','#f2d9ad','#fa827c'],['#d9b046','#fff4ba','#eacd63'],['#754c95','#e1b8c5','#ac77be'],['#a8a94b','#a8e27c','#f0f3ae']];
 function paint(g,a,half=0){const r=a.r,p=palette[a.kind%6];g.save();g.translate(a.x,a.y);g.rotate(a.angle||0);if(a.bomb){A.ellipse(g,0,0,r,r,A.grad(g,-r,-r,r,r,['#657384','#171f2d','#11141a']));A.line(g,[[0,-r],[12,-r-15]],'#eaba6b',4);A.ellipse(g,12,-r-15,6,6,'#ffb44c')}else if(a.shield){A.poly(g,[[-r,-r],[r,-r],[r,r*.4],[0,r],[-r,r*.4]],'#7087a1','#c4e3ef');A.line(g,[[-r*.65,-r*.55],[r*.65,-r*.55]],'#edfaff',4)}else{if(half){A.ellipse(g,0,0,r*.58,r,p[0]);A.ellipse(g,half*3,0,r*.45,r*.83,p[1]);for(let k=0;k<5;k++)A.ellipse(g,Math.sin(k*2)*r*.23,(k-2)*r*.25,2,3,'#65432e')}else if(a.kind===3){A.ellipse(g,-5,0,r*1.2,r*.46,p[0]);A.ellipse(g,-8,-5,r*.92,r*.29,p[1]);A.ellipse(g,r*.88,-10,4,7,'#99743c')}else if(a.kind===4){for(let k=0;k<8;k++)A.ellipse(g,(k%3-1)*r*.45,Math.floor(k/3)*r*.45-r*.45,r*.43,r*.43,A.grad(g,-r,-r,r,r,[p[2],p[0],'#33283e']))}else{A.ellipse(g,0,0,r*(a.kind===5?.78:1),r*(a.kind===5?1.12:.9),A.grad(g,-r,-r,r,r,[p[2],p[0],'#654a32']));if(a.kind===0)for(let k=-2;k<=2;k++)A.line(g,[[k*r*.26,-r*.78],[k*r*.38,0],[k*r*.26,r*.78]],'#27664b88',3);A.line(g,[[0,-r+4],[3,-r-5]],'#675537',3);A.ellipse(g,10,-r,10,4,'#6f9c59')}if(a.ice)A.ellipse(g,0,0,r+4,r+4,'#bbf5ff55','#d8fbff')}g.restore()}
 const cut=(x,y)=>{if(cool>0)return;trail.push({x,y,t:.2});if(trail.length>100)trail.shift();for(let a of objects){if(a.hit||Math.hypot(a.x-x,a.y-y)>a.r+8)continue;if(a.shield){cool=.35;a.hit=true;return}if(a.bomb){a.hit=true;miss=3;fx.push({spark:true,x:a.x,y:a.y,t:.5,c:'#ff9c4a'});return}if(a.ice){a.ice=false;a.protect=time+.35;continue}if(a.protect>time)continue;a.hit=true;hits++;for(let h of [-1,1])fx.push({...a,half:h,t:.75,vx:h*150,vy:-100,angle:a.angle,c:palette[a.kind][1]});for(let k=0;k<8;k++)fx.push({spark:true,x:a.x,y:a.y,vx:Math.cos(k)*180,vy:Math.sin(k)*180,c:palette[a.kind][1],t:.55})}};
 let ctrl=engine(parent,g=>{bg(g,'kitchen');for(let j=0;j<9;j++)A.rect(g,j*110,0,107,H,0,j%2?'#bb906726':'#553b4026');for(let a of objects)if(!a.hit)paint(g,a);for(let p of fx){g.save();g.globalAlpha=clamp(p.t/.55,0,1);if(p.spark)A.ellipse(g,p.x,p.y,5,4,p.c);else paint(g,p,p.half);g.restore()}for(let j=1;j<trail.length;j++){let a=trail[j-1],b=trail[j];if(Math.hypot(a.x-b.x,a.y-b.y)<90)A.line(g,[[a.x,a.y],[b.x,b.y]],'#fff9e0aa',3+8*b.t)}hud(g,'Фрукты '+hits+'/'+need);hud(g,'Промахи '+miss+'/3',660)},(dt,k,end)=>{time+=dt;spawn+=dt;cool=Math.max(0,cool-dt);if(spawn>Math.max(.43,1.18-lvl*.055)){spawn=0;seq++;const bomb=seq%Math.max(4,8-Math.floor(lvl/3))===0,shield=lvl>=4&&seq%9===4;objects.push({x:100+Math.random()*700,y:520,vx:(Math.random()-.5)*140,vy:-640-Math.random()*130,r:31-lvl*.4,bomb,shield,ice:!bomb&&!shield&&lvl>=6&&seq%7===2,kind:mod(seq+shift(),6),angle:Math.random()-.5,spin:(Math.random()-.5)*3})}for(let a of objects){a.x+=a.vx*dt;a.y+=a.vy*dt;a.vy+=dt*740;a.angle+=dt*a.spin;if(a.x<45||a.x>855)a.vx*=-1;if(a.y>550&&a.vy>0&&!a.hit){a.hit=true;if(!a.bomb&&!a.shield)miss++}}objects=objects.filter(a=>!a.hit);for(let p of fx){p.x+=(p.vx||0)*dt;p.y+=(p.vy||0)*dt;p.vy=(p.vy||0)+dt*600;p.angle=(p.angle||0)+dt*(p.half||1)*3}fx=fx.filter(p=>(p.t-=dt)>0);trail=trail.filter(p=>(p.t-=dt)>0);if(hits>=need)end(true,'Фруктовый вихрь завершён!');else if(miss>=3)end(false,'Попробуй ещё раз: не задень бомбу и не пропускай фрукты.')},cut,null,done);
 let last=null;ctrl.cvs.addEventListener('pointerdown',e=>{ctrl.cvs.setPointerCapture?.(e.pointerId);last=null});ctrl.cvs.addEventListener('pointermove',e=>{if(!e.buttons&&e.pointerType==='mouse')return;let r=ctrl.cvs.getBoundingClientRect(),p=[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];if(last){let len=Math.hypot(p[0]-last[0],p[1]-last[1]),n=Math.max(1,Math.ceil(len/10));for(let j=0;j<=n;j++)cut(last[0]+(p[0]-last[0])*j/n,last[1]+(p[1]-last[1])*j/n)}else cut(...p);last=p});for(const ev of ['pointerup','pointercancel','lostpointercapture'])ctrl.cvs.addEventListener(ev,()=>last=null);return ctrl
}
function aprilGame(parent,stage,look,done){const [,mode,lvl]=aprilStages[stage];return ({doors,buttons:buttonRun,grow:growApril,dragon,fruit})[mode](parent,lvl,look,done)}

const engineeringModes=[['Шлем','Калибровка связанных оптических колец'],['Корпус','Балансировка давления и герметичность'],['Перчатки','Монтаж многоконтурной проводки'],['Ботинки','Калибровка четырёх зон нагрузки'],['Ранец','Оптимизация кислородного блока']];
const engHash=(x)=>{let n=x|0;return ()=>{n=(Math.imul(n,1664525)+1013904223)|0;return (n>>>0)/4294967296}};
const shuffled=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const engColors=['#69d6e8','#f4bd63','#df81b3','#96db91','#bda2fa','#f28c74'];
function engineering(parent,i,done){
 let round=0,model,age=0,notice='',mistakes=0,over=false,transition=0,wireButtons=[];
 const instructions=[
 'Поверни все кольца к золотым отметкам. Каждое касание также изменяет положение соседей. Лимит движений; три схемы от 6 до 10 колец.',
 'Установи давление во всех камерах по заданным значениям. Клапан влияет на две камеры. Затем начни испытание и вовремя закрой утечки.',
 'Соедини пары одноцветных контактов. Можно вести пальцем или нажимать клетки по одной. Начни с контакта, заполни нужное число клеток и закончи на втором контакте. Нажатие на провод позволяет откатить его; пересечения запрещены.',
 'Распредели грузы по четырём зонам опоры: носок и пятка каждой ноги. У каждого отсека задано точное значение и ограничение ячеек.',
 'Подбери модули, чтобы одновременно совпали кислород, мощность и масса. Число выбранных модулей тоже должно точно совпасть.'
 ];
 $(parent,'p',instructions[i]);const status=$(parent,'p','Подготовка испытания...','festEngineeringStatus');status.setAttribute?.('aria-live','polite');
 const row=$(parent,'div',null,'festEngineeringControls');
 const add=(name,f)=>{const b=$(row,'button',name);b.type='button';b.onclick=f;return b};
 function rotateLinks(m,j,amount){for(const [k,d] of [[j,1],[(j+1)%m.n,1],...(round===2?[[(j+m.n-1)%m.n,-1]]:[])])m.vals[k]=mod(m.vals[k]+d*amount,8)}
 function pressureLinks(m,j,amount){const k=(j+1)%m.n;if(m.vals[j]+amount<0||m.vals[j]+amount>12||m.vals[k]-amount<0||m.vals[k]-amount>12)return false;m.vals[j]+=amount;m.vals[k]-=amount;return true}
 function make(){
  const r=engHash(11277+season*7919+i*131071+round*1543);let n=6+round*2;
  if(i===0){const target=Array.from({length:n},()=>Math.floor(r()*8));let m={n,target,vals:target.slice(),moves:0,limit:32+round*13,seconds:110+round*25},count=12+round*7;for(let j=0;j<count;j++)rotateLinks(m,Math.floor(r()*n),-1);if(m.vals.every((v,k)=>v===target[k]))rotateLinks(m,0,-1);return m}
  if(i===1){n=4+round;const target=Array.from({length:n},()=>4+Math.floor(r()*5)),m={n,target,vals:target.slice(),moves:0,limit:32+round*16,seconds:130+round*25,phase:'tune',leaks:[],totalLeaks:5+round*3,spawned:0,patched:0,until:0};for(let k=0;k<16+round*9;k++)pressureLinks(m,Math.floor(r()*n),r()<.5?1:-1);if(m.vals.every((v,k)=>v===target[k]))pressureLinks(m,0,1);return m}
  if(i===2){n=5+round;const count=4+round;let path=[];for(let y=0;y<n;y++)for(let x=0;x<n;x++)path.push([y%2?n-1-x:x,y]);let symmetry=Math.floor(r()*8);path=path.map(([x,y])=>{if(symmetry&1)x=n-1-x;if(symmetry&2)y=n-1-y;if(symmetry&4)[x,y]=[y,x];return y*n+x});let lengths=Array(count).fill(Math.floor(path.length/count));for(let j=0;j<path.length%count;j++)lengths[j]++;for(let j=0;j<count*2;j++){let a=Math.floor(r()*count),b=(a+1)%count;if(lengths[a]>4){lengths[a]--;lengths[b]++}}let pairs=[],pos=0;for(let len of lengths){let cells=path.slice(pos,pos+len);pairs.push({a:cells[0],b:cells.at(-1),length:len,path:[]});pos+=len}return {n,pairs,pick:-1,seconds:180+round*50}}
  if(i===3){n=8+round*2;const weights=Array.from({length:n},(_,k)=>2+Math.floor(r()*13)+k%3),answer=shuffled(Array.from({length:n},(_,k)=>k),r),capacity=Array.from({length:4},(_,j)=>Math.floor(n/4)+(j<n%4?1:0)),target=[0,0,0,0];let cursor=0;for(let j=0;j<4;j++)for(let k=0;k<capacity[j];k++)target[j]+=weights[answer[cursor++]];return {n,weights,capacity,target,positions:Array(n).fill(-1),pick:-1,seconds:160+round*45}}
  n=10+round*2;const cards=Array.from({length:n},()=>[2+Math.floor(r()*9),3+Math.floor(r()*12),1+Math.floor(r()*8)]),need=4+round,secret=shuffled(Array.from({length:n},(_,j)=>j),r).slice(0,need),target=[0,0,0];for(let j of secret)for(let k=0;k<3;k++)target[k]+=cards[j][k];return {n,cards,need,target,chosen:[],seconds:180+round*60}
 }
 model=make();
 function summary(){if(transition>0)return 'Испытание '+(round+1)+' / 3 завершено';const remaining=Math.max(0,Math.ceil(model.seconds-age));return 'Этап '+(round+1)+' / 3 • '+Math.floor(remaining/60)+':'+String(remaining%60).padStart(2,'0')+(model.limit?' • Ходы '+model.moves+'/'+model.limit:'')+(i===1&&model.phase==='test'?' • Утечки '+model.patched+'/'+model.totalLeaks:'')}
 function advance(){if(transition>0||over)return;transition=.85;notice='Проверка пройдена!'}
 function retry(msg){if(over)return;over=true;ctrl.end(false,msg)}
 function check(){const m=model;if(i===0&&m.vals.every((v,j)=>v===m.target[j]))advance();if(i===2&&m.pairs.every(p=>p.path.length===p.length&&p.path[0]===p.a&&p.path.at(-1)===p.b||p.path.length===p.length&&p.path[0]===p.b&&p.path.at(-1)===p.a))advance();if(i===3&&m.positions.every(p=>p>=0)&&m.target.every((v,j)=>weightSum(m,j)===v)&&m.capacity.every((v,j)=>m.positions.filter(p=>p===j).length===v))advance();if(i===4&&m.chosen.length===m.need&&m.target.every((v,j)=>cardSum(m,j)===v))advance()}
 function weightSum(m,j){return m.weights.reduce((a,v,k)=>a+(m.positions[k]===j?v:0),0)}
 function cardSum(m,j){return m.chosen.reduce((a,k)=>a+m.cards[k][j],0)}
 function circles(n,cols,top=145,bottom=335){return Array.from({length:n},(_,j)=>{let rows=Math.ceil(n/cols),count=Math.min(cols,n-Math.floor(j/cols)*cols);return {x:450+(j%cols-(count-1)/2)*Math.min(150,780/cols),y:rows===1?(top+bottom)/2:top+Math.floor(j/cols)*(bottom-top)/(rows-1)}})}
 function gridInfo(){const n=model.n,z=Math.min(65,Math.floor(350/n)),left=(900-z*n)/2,top=72;return {n,z,left,top}}
 function cellsAt(x,y){const {n,z,left,top}=gridInfo(),c=Math.floor((x-left)/z),r=Math.floor((y-top)/z);return c>=0&&c<n&&r>=0&&r<n?r*n+c:-1}
 function adjacent(a,b,n){return Math.abs(a%n-b%n)+Math.abs(Math.floor(a/n)-Math.floor(b/n))===1}
 function wireTap(cell,begin=false){
  const m=model;if(cell<0||transition>0||over)return;const j=m.pairs.findIndex(p=>p.a===cell||p.b===cell),owner=m.pairs.findIndex(p=>p.path.includes(cell));
  const select=idx=>{m.pick=idx;notice='Контур '+(idx+1)+' · протяни провод до парного контакта'};
  if(begin&&owner>=0&&owner!==m.pick&&j<0){select(owner);const p=m.pairs[owner];p.path=p.path.slice(0,p.path.indexOf(cell)+1);return}
  if(m.pick<0){if(!begin)return;if(j>=0){m.pairs[j].path=[cell];select(j)}return}
  const p=m.pairs[m.pick],last=p.path.at(-1);
  if(last===cell)return;
  if(j===m.pick&&cell!==p.path[0]&&adjacent(last,cell,m.n)&&p.path.length===p.length-1){p.path.push(cell);notice='Контур '+(m.pick+1)+' соединён';m.pick=-1;check();return}
  if(begin&&j>=0&&j!==m.pick){m.pairs[j].path=[cell];select(j);return}
  if(owner===m.pick){p.path=p.path.slice(0,p.path.indexOf(cell)+1);return}
  if(!adjacent(last,cell,m.n)){if(begin&&j===m.pick){p.path=[cell]}return}
  if(j>=0){if(begin&&j===m.pick)notice='До второго контакта нужно '+p.length+' клеток, включая оба конца';return}
  if(owner>=0){if(begin)notice='Нельзя пересекать другие контуры';return}
  if(p.path.length>=p.length-1){if(begin)notice='Последняя клетка должна быть парным контактом';return}
  p.path.push(cell);notice='';
 }
 function choose(x,y){if(transition>0||over)return;const m=model;
  if(i===0){let j=circles(m.n,Math.ceil(m.n/2)).findIndex(p=>Math.hypot(p.x-x,p.y-y)<65);if(j>=0){rotateLinks(m,j,1);m.moves++;check()}}
  else if(i===1){if(m.phase==='test'){let a=m.leaks.findIndex(l=>Math.hypot(x-l.x,y-l.y)<42);if(a>=0){m.leaks.splice(a,1);m.patched++;if(m.patched>=m.totalLeaks)advance()}return}
    const pts=circles(m.n,Math.ceil(m.n/2),143,340);let j=pts.findIndex(p=>Math.abs(p.x-x)<67&&Math.abs(p.y-y)<68);if(j>=0){let amount=x<pts[j].x?-1:1;if(pressureLinks(m,j,amount))m.moves++;else notice='Камера на пределе давления';return}
    if(y>425&&m.vals.every((v,j)=>v===m.target[j])){m.phase='test';m.until=age+.5;notice='Закрой все мигающие места утечек!'}else if(y>425)notice='Давление ещё не совпадает';
  }else if(i===2)wireTap(cellsAt(x,y),true);
  else if(i===3){let cols=Math.ceil(m.n/2),pts=circles(m.n,cols,120,199),j=pts.findIndex(p=>Math.abs(p.x-x)<46&&Math.abs(p.y-y)<35);if(j>=0){m.pick=j;return}if(y>=274&&m.pick>=0){let bin=Math.floor((x-30)/210);if(bin>=0&&bin<4){if(m.positions[m.pick]===bin)m.positions[m.pick]=-1;else if(m.positions.filter(p=>p===bin).length<m.capacity[bin])m.positions[m.pick]=bin;else{notice='Отсек заполнен';return}m.pick=-1;check()}}}
  else {let cols=Math.ceil(m.n/2),pts=circles(m.n,cols,155,300),j=pts.findIndex(p=>Math.abs(p.x-x)<Math.min(51,380/cols)&&Math.abs(p.y-y)<61);if(j>=0){if(m.chosen.includes(j))m.chosen.splice(m.chosen.indexOf(j),1);else if(m.chosen.length<m.need)m.chosen.push(j);else notice='Сначала сними один модуль';check()}}
 }
 function label(g,text,x,y,size=17,c='#e6f4f4'){g.font='600 '+size+'px system-ui';g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(String(text),x,y)}
 function plate(g,x,y,w,h,active=false){A.rect(g,x,y,w,h,10,active?'#345c68':'#142534');g.strokeStyle=active?'#f4c778':'#527a8b';g.lineWidth=active?3:1.5;g.strokeRect(x+3,y+3,w-6,h-6)}
 function screen(g){bg(g,'space');A.rect(g,16,64,868,405,16,A.grad(g,0,64,900,466,['#475f75','#1d354a','#142637']));for(let k=0;k<18;k++)A.ellipse(g,30+k*49,78,2.7,2.7,'#8fa6b6');hud(g,engineeringModes[i][0]+' · '+(round+1)+'/3');const left=Math.max(0,Math.ceil(model.seconds-age));hud(g,'Время '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),730);if(transition>0){A.rect(g,170,174,560,125,18,'#193f4cf0');label(g,'Модуль прошёл проверку',450,219,28,'#a6f1c1');label(g,'Следующая схема…',450,264,19);return}const m=model;
  if(i===0){const pts=circles(m.n,Math.ceil(m.n/2));for(let j=0;j<m.n;j++){const p=pts[j],r=52;A.ellipse(g,p.x,p.y,r+5,r+5,'#0e2031');A.ellipse(g,p.x,p.y,r,r,A.grad(g,p.x-r,p.y-r,p.x+r,p.y+r,['#90b6c8','#37576f','#223447']));for(let k=0;k<8;k++){let a=k*P/4-P/2;A.ellipse(g,p.x+Math.cos(a)*44,p.y+Math.sin(a)*44,k===m.target[j]?7:3,k===m.target[j]?7:3,k===m.target[j]?'#ffcc6d':'#7593a1')}let a=m.vals[j]*P/4-P/2;A.line(g,[[p.x,p.y],[p.x+Math.cos(a)*39,p.y+Math.sin(a)*39]],m.vals[j]===m.target[j]?'#8af2bf':'#f2f5ef',6);A.ellipse(g,p.x,p.y,11,11,'#172d3a');label(g,j+1,p.x,p.y,15);label(g,'→ '+((j+1)%m.n+1)+(round===2?' / ← '+((j+m.n-1)%m.n+1):''),p.x,p.y+69,14)}label(g,'Ходы '+m.moves+' / '+m.limit+'   ·   Совпадения '+m.vals.filter((v,j)=>v===m.target[j]).length+' / '+m.n,450,443,18)}
  else if(i===1){const pts=circles(m.n,Math.ceil(m.n/2),143,340);for(let j=0;j<m.n;j++){let p=pts[j];plate(g,p.x-63,p.y-55,126,108,m.vals[j]===m.target[j]);label(g,'Камера '+(j+1),p.x,p.y-36,15);label(g,m.vals[j]+' / '+m.target[j],p.x,p.y-10,25,m.vals[j]===m.target[j]?'#9ce0b3':'#f5d490');A.rect(g,p.x-51,p.y+11,48,31,5,'#344e5c');A.rect(g,p.x+3,p.y+11,48,31,5,'#466775');label(g,'−',p.x-27,p.y+26,26);label(g,'+',p.x+27,p.y+26,26);label(g,'↔ '+((j+1)%m.n+1),p.x,p.y+70,13)}if(m.phase==='test'){A.rect(g,25,90,850,338,10,'#0b1722af');for(let l of m.leaks){let pulse=1+Math.sin(age*12)*.12;A.ellipse(g,l.x,l.y,34*pulse,34*pulse,'#e9776b88','#ffbb77');label(g,'!',l.x,l.y,27,'#fff2d6');A.rect(g,l.x-28,l.y+40,56,5,2,'#192a35');A.rect(g,l.x-28,l.y+40,56*clamp((l.end-age)/l.life,0,1),5,2,'#f1a37c')}label(g,'Утечки '+m.patched+' / '+m.totalLeaks+'  ·  Пропущено '+mistakes+'/3',450,449,17)}else{const ok=m.vals.every((v,j)=>v===m.target[j]);A.rect(g,307,425,286,35,7,ok?'#437e6b':'#304a5b');label(g,'Испытать герметичность',450,443,17)}}
  else if(i===2){label(g,'Перчатки · '+(round+1)+'/3',450,27,21,'#e1f3f5');label(g,'Время '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0'),450,53,15,'#b7d4e4');const {n,z,left:gx,top}=gridInfo();for(let k=0;k<n*n;k++){let x=gx+k%n*z,y=top+Math.floor(k/n)*z;A.rect(g,x+1,y+1,z-2,z-2,4,'#102632');g.strokeStyle='#38556b';g.strokeRect(x+2,y+2,z-4,z-4)}const xy=k=>[gx+(k%n+.5)*z,top+(Math.floor(k/n)+.5)*z];for(let [j,p] of m.pairs.entries()){const c=engColors[j];if(p.path.length>1)A.line(g,p.path.map(xy),c,Math.max(8,z*.23));for(let k of [p.a,p.b]){const [x,y]=xy(k);A.ellipse(g,x,y,z*.34,z*.34,c,m.pick===j?'#fff5cd':'#284357');label(g,j+1,x,y,Math.max(12,z*.31),'#152a38')}let side=j<3?gx-95:gx+z*n+95,k=j%3;label(g,'Контур '+(j+1),side,123+89*k,15,c);label(g,p.path.length+' / '+p.length,side,147+89*k,20)}label(g,'Заполнено '+m.pairs.reduce((a,p)=>a+p.path.length,0)+' / '+n*n+' клеток',450,449,18)}
  else if(i===3){let pts=circles(m.n,Math.ceil(m.n/2),120,199);for(let j=0;j<m.n;j++){let p=pts[j];plate(g,p.x-43,p.y-31,86,62,m.pick===j);label(g,m.weights[j],p.x,p.y-6,23,'#f5d490');label(g,m.positions[j]>=0?'Отсек '+(m.positions[j]+1):'Свободен',p.x,p.y+17,12)}for(let j=0;j<4;j++){let x=30+j*210;plate(g,x,272,195,149,weightSum(m,j)===m.target[j]);label(g,['Лев. носок','Лев. пятка','Прав. носок','Прав. пятка'][j],x+97,291,15);label(g,weightSum(m,j)+' / '+m.target[j]+' кг',x+97,324,24,weightSum(m,j)===m.target[j]?'#a1f2ba':'#f8d78e');let a=m.positions.map((p,k)=>p===j?m.weights[k]:null).filter(k=>k!==null);label(g,a.join(' + ')||'—',x+97,368,17);label(g,a.length+' / '+m.capacity[j]+' грузов',x+97,399,13)}}
  else{let pts=circles(m.n,Math.ceil(m.n/2),155,300),width=Math.min(105,760/Math.ceil(m.n/2)-5);for(let j=0;j<m.n;j++){let p=pts[j],card=m.cards[j];plate(g,p.x-width/2,p.y-58,width,116,m.chosen.includes(j));label(g,'№'+(j+1),p.x,p.y-41,15,m.chosen.includes(j)?'#ffcd78':'#c3d6e6');for(let k=0;k<3;k++)label(g,['O₂','Вт','кг'][k]+' '+card[k],p.x,p.y-10+k*23,17,engColors[k])}label(g,'Выбрано '+m.chosen.length+' / '+m.need,450,389,18);for(let j=0;j<3;j++){let val=cardSum(m,j);label(g,['Кислород','Мощность','Масса'][j]+' '+val+'/'+m.target[j],165+j*285,442,19,val===m.target[j]?'#a9f2ba':'#ffc77d')}}
 }
 let ctrl=engine(parent,screen,(dt,keys,end)=>{if(over)return;if(transition>0){transition-=dt;if(transition<=0){if(round===2){over=true;end(true,'Все три испытания модуля пройдены. Деталь готова к установке!');return}round++;model=make();age=0;mistakes=0;notice='';transition=0}return}age+=dt;const m=model;if(age>=m.seconds){retry('Время испытания истекло. Начни модуль заново.');return}if(m.limit&&m.moves>=m.limit){retry('Лимит движений исчерпан. Начни модуль заново.');return}
 if(i===1&&m.phase==='test'){if(m.spawned<m.totalLeaks&&age>=m.until){let j=m.spawned++,x=120+mod(j*287+round*73+season*3,660),y=125+mod(j*113+round*41,245),life=2.7-round*.38;m.leaks.push({x,y,life,end:age+life});m.until=age+(2.0-round*.3)}m.leaks=m.leaks.filter(l=>{if(age>l.end){mistakes++;return false}return true});if(mistakes>=3){retry('Пропущено три утечки. Корпус негерметичен.');return}if(m.spawned===m.totalLeaks&&!m.leaks.length){if(mistakes===0||m.patched>=m.totalLeaks-2)advance();else retry('Проверка не пройдена.')}}
 const text=summary()+(notice?' • '+notice:'');if(status.textContent!==text)status.textContent=text;if(i===2){for(let j=0;j<wireButtons.length;j++){let b=wireButtons[j],p=model.pairs[j];b.hidden=!p;if(!p)continue;const text='Контур '+(j+1)+' · '+p.path.length+'/'+p.length+(p.path.length===p.length?' ✓':'');if(b.textContent!==text)b.textContent=text;b.classList.toggle('selected',model.pick===j)}}
 },i===2?null:choose,null,done,i===2?{width:410,offset:245}:null);
 add('Сбросить текущую схему',()=>{if(over||transition>0)return;model=make();age=0;mistakes=0;notice='Схема сброшена'});
 if(i===2){
  ctrl.cvs.classList.add('festGloveCanvas');const legend=$(parent,'div',null,'festWireLegend');for(let j=0;j<6;j++){const b=$(legend,'button','Контур '+(j+1));b.type='button';b.style.setProperty('--wire-color',engColors[j]);b.onclick=()=>{if(over||transition>0||!model.pairs[j])return;model.pick=j;const p=model.pairs[j];if(!p.path.length)p.path=[p.a];notice='Контур '+(j+1)+' выбран'};wireButtons.push(b)}
  add('Очистить выбранный контур',()=>{if(model.pick>=0){model.pairs[model.pick].path=[];model.pick=-1;notice='Контур очищен'}});
  let pointer=null,last=null,lastCell=-1;
  const local=e=>{const r=ctrl.cvs.getBoundingClientRect();return [245+(e.clientX-r.left)*410/r.width,(e.clientY-r.top)*H/r.height]};
  ctrl.cvs.addEventListener('pointerdown',e=>{if(pointer!==null||over||transition>0)return;e.preventDefault();pointer=e.pointerId;ctrl.cvs.setPointerCapture?.(pointer);last=local(e);lastCell=cellsAt(...last);wireTap(lastCell,true)});
  ctrl.cvs.addEventListener('pointermove',e=>{if(e.pointerId!==pointer||!last||over||transition>0)return;e.preventDefault();const p=local(e),count=Math.max(1,Math.ceil(Math.hypot(p[0]-last[0],p[1]-last[1])/4));for(let j=1;j<=count;j++){const c=cellsAt(last[0]+(p[0]-last[0])*j/count,last[1]+(p[1]-last[1])*j/count);if(c!==lastCell){lastCell=c;if(c>=0)wireTap(c,false)}}last=p});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])ctrl.cvs.addEventListener(name,e=>{if(e.pointerId===pointer){pointer=null;last=null;lastCell=-1}});
 }

 if(i===3)add('Снять выбранный груз',()=>{if(model.pick>=0){model.positions[model.pick]=-1;model.pick=-1}});
 return ctrl
}

window.TFFestivalGames={setSeason,defense,pancakes,easter,tower,arcade,arcadeModes,spaceModes,aprilStages,aprilGame,avatarCreator,avatar,engineering,engineeringModes};
})();
