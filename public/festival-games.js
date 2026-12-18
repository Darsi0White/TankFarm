(function(){
'use strict';
const A=window.TFFestivalArt, W=900,H=480, P=Math.PI;
const $=(parent,tag,t,cl)=>{const e=document.createElement(tag);if(t!=null)e.textContent=t;if(cl)e.className=cl;parent.append(e);return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const colors=['#7dd4e4','#fbbe65','#bc9ef4','#7bd8a3','#f186a1'];
function engine(parent,draw,tick,click,keys,complete){
 const cvs=$ (parent,'canvas',null,'festGameCanvas');cvs.width=W;cvs.height=H;cvs.tabIndex=0;
 const g=cvs.getContext('2d');let raf,last=0,ended=false,dead=false,pressed=new Set();
 const key=e=>{if(!cvs.isConnected||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' ','a','d','w','s'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.type==='keydown'){if(!pressed.has(e.key))keys?.(e.key);pressed.add(e.key)}else pressed.delete(e.key)};
 window.addEventListener('keydown',key,true);window.addEventListener('keyup',key,true);
 const stop=()=>{dead=true;cancelAnimationFrame(raf);window.removeEventListener('keydown',key,true);window.removeEventListener('keyup',key,true)};
 const end=(ok,reason)=>{if(ended)return;ended=true;draw(g,0);stop();complete(ok,reason)};
 cvs.addEventListener('pointerdown',e=>{if(ended)return;const r=cvs.getBoundingClientRect();click?.((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,end)});
 const frame=time=>{if(dead||!cvs.isConnected){stop();return}const dt=last?Math.min(.045,(time-last)/1000):0;last=time;tick?.(dt,pressed,end);if(!ended){draw(g,dt);raf=requestAnimationFrame(frame)}};
 raf=requestAnimationFrame(frame);return {stop,cvs,end,press:k=>keys?.(k),hold:k=>pressed.add(k),release:k=>pressed.delete(k)};
}
function bg(g,theme='field'){const palette={field:['#253a39','#455b4a','#77966b'],night:['#0d162e','#283456','#566099'],kitchen:['#422b32','#775048','#d3ac83'],space:['#090e22','#1b2c52','#2a4663'],spring:['#738a87','#b5d7c7','#dbd9a8'],city:['#152b44','#426381','#90b7c8'],blocks:['#596eab','#8ab7df','#c7e9f2']}[theme];g.fillStyle=A.grad(g,0,0,0,H,palette);g.fillRect(0,0,W,H);if(theme==='space'||theme==='night'){for(let i=0;i<80;i++)A.ellipse(g,(i*157+33)%W,(i*89)%H,1+i%3*.35,1+i%3*.35,'#ebf2ff99')}else{for(let i=0;i<8;i++){const x=i*150-55;A.poly(g,[[x,280],[x+80,95+i%3*19],[x+185,280]],'#172e3b18')}for(let i=0;i<20;i++)A.ellipse(g,(i*83)%W,300+(i*61)%180,16,2,'#ffffff0d')}}
function hud(g,label,x=22,y=20){A.rect(g,x,y,Math.max(145,label.length*13+23),38,8,'#0c1829cc');g.fillStyle='#f8efd9';g.font='600 20px system-ui';g.textAlign='left';g.textBaseline='middle';g.fillText(label,x+12,y+19)}
function controls(parent,ctrl,labels){const r=$(parent,'div',null,'festControls');for(let [name,key] of labels){let b=$(r,'button',name);b.type='button';b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);ctrl.press(key);ctrl.hold(key)});for(let event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>ctrl.release(key));b.addEventListener('click',e=>{if(e.detail===0)ctrl.press(key)})}return r}
function defense(parent,lvl,done){
 const types=[{n:'Разведчик',cost:65,damage:16,rate:.65,hp:100},{n:'Тяжёлый танк',cost:110,damage:42,rate:1.55,hp:210},{n:'Самоходка',cost:140,damage:68,rate:2.4,hp:100},{n:'Танк снабжения',cost:55,damage:0,rate:3,hp:90}];
 const choose=$(parent,'div',null,'festTankDeck');let selected=0,energy=260+lvl*12,slots=[],foes=[],shots=[],fx=[],spawn=0,time=0,kills=0,leaks=0,need=8+lvl*2,spawned=0,lastSpawn=0,rows=4,cols=6,frame=0;
 types.forEach((v,i)=>{const b=$(choose,'button',null,'festTankChoice');const c=$(b,'canvas');c.width=130;c.height=76;A.tank(c.getContext('2d'),58,48,.85,i);$(b,'strong',v.n);$(b,'small',v.cost+' снабжения');b.onclick=()=>{selected=i;[...choose.children].forEach((el,j)=>el.classList.toggle('selected',j===i))};b.disabled=lvl<([1,1,4,2][i]);if(i===0)b.classList.add('selected')});
 const note=$(parent,'p','Выбери танк и нажми на свободную клетку. Снабжение пополняется автоматически. Не пропусти 3 машины.');
 const left=65,top=86,cw=103,ch=87;
 function draw(g){bg(g);for(let r=0;r<rows;r++){A.rect(g,28,top+r*ch-4,870,ch-8,8,r%2?'#576d53':'#647b58');for(let c=0;c<cols;c++){let x=left+c*cw,y=top+r*ch;A.rect(g,x,y,cw-7,ch-12,7,'#a8b48c35');g.strokeStyle='#c9d6b84a';g.strokeRect(x+4,y+4,cw-15,ch-20);if(!slots.some(v=>v.r===r&&v.c===c)){g.fillStyle='#d2ddbf44';g.font='26px system-ui';g.textAlign='center';g.fillText('+',x+48,y+44)}}A.rect(g,12,top+r*ch,14,ch-14,4,'#e3ce8e');for(let i=0;i<3;i++)A.rect(g,13,top+r*ch+6+i*20,12,8,2,'#424d48')}
 for(const t of slots){const x=left+t.c*cw+44,y=top+t.r*ch+49;A.tank(g,x,y,.96,t.type);A.rect(g,x-26,y+24,52,5,2,'#1c3033');A.rect(g,x-26,y+24,52*t.hp/types[t.type].hp,5,2,'#8fe0a2')}
 for(const f of foes){let y=top+f.r*ch+49;A.tank(g,f.x,y,.95+f.kind*.09,f.kind,true);A.rect(g,f.x-30,y-44,60,5,2,'#25272a');A.rect(g,f.x-30,y-44,60*f.hp/f.max,5,2,'#f38c78')}
 for(const p of shots){A.line(g,[[p.x-15,p.y],[p.x,p.y]],'#ffeea2',3);A.ellipse(g,p.x,p.y,5,3,'#fdf1ae')}
 for(const p of fx){g.globalAlpha=p.t/.4;A.ellipse(g,p.x,p.y,8+(1-p.t/.4)*25,8+(1-p.t/.4)*18,'#ffb969');g.globalAlpha=1}
 hud(g,'Снабжение '+Math.floor(energy));hud(g,'Отбито '+kills+'/'+need,295);hud(g,'Рубеж '+(3-leaks)+'/3',640)
 }
 function update(dt,keys,end){time+=dt;energy=Math.min(999,energy+dt*(18+lvl*.5));if(spawned<need&&time-lastSpawn>Math.max(.7,2.1-lvl*.045)){lastSpawn=time;const kind=spawned%5===4&&lvl>3?1:spawned%7===6&&lvl>9?2:0;const hp=(55+lvl*5)*(kind===1?1.7:kind===2?2.5:1);foes.push({r:spawned<4?spawned:Math.floor(Math.random()*rows),x:880,hp,max:hp,kind});spawned++}
 for(const t of slots){t.cool-=dt;if(t.cool>0)continue;const ty=types[t.type];if(t.type===3){energy+=25;t.cool=ty.rate;continue}const x=left+t.c*cw+44;const targets=foes.filter(f=>f.r===t.r&&f.x>=x-10).sort((a,b)=>a.x-b.x);if(targets.length){shots.push({x:x+45,y:top+t.r*ch+26,target:targets[0],d:ty.damage});t.cool=ty.rate}}
 for(const f of foes){const blocker=slots.find(t=>t.r===f.r&&Math.abs(f.x-(left+t.c*cw+44))<57);if(blocker){blocker.hp-=dt*(12+lvl*1.35);if(blocker.hp<=0)slots.splice(slots.indexOf(blocker),1)}else f.x-=dt*(19+lvl*1.15+f.kind*3)}
 for(const p of shots){if(!foes.includes(p.target)){p.dead=true;continue}p.x+=dt*480;if(p.x>=p.target.x){p.target.hp-=p.d;p.dead=true;fx.push({x:p.target.x,y:top+p.target.r*ch+38,t:.4})}}
 shots=shots.filter(p=>!p.dead);fx=fx.filter(p=>(p.t-=dt)>0);
 foes=foes.filter(f=>{if(f.hp<=0){kills++;energy+=12;return false}if(f.x<21){leaks++;return false}return true});
 if(leaks>=3)end(false,'Рубеж потерян. Измени тактику и попробуй снова.');
 else if(spawned===need&&!foes.length)end(true,'Рубеж устоял. Операция завершена.');
 }
 return engine(parent,draw,update,(x,y)=>{let c=Math.floor((x-left)/cw),r=Math.floor((y-top)/ch);if(c<0||c>=cols||r<0||r>=rows)return;let t=types[selected];if(slots.some(v=>v.c===c&&v.r===r)){note.textContent='Клетка уже занята.';return}if(energy<t.cost){note.textContent='Недостаточно снабжения.';return}energy-=t.cost;slots.push({r,c,type:selected,hp:t.hp,cool:0});note.textContent='Танк развёрнут.'},null,done)
}
function pancakes(parent,lvl,done){let time=0,count=0,need=2+Math.floor((lvl-1)/2),phase=0,progress=0,errors=0,flash=0,side=0;const speed=.37+lvl*.028;$(parent,'p','Переворачивай блин, когда указатель находится в золотой зоне. После двух сторон блин готов; три ошибки — повтор уровня.');const action=()=>{if(progress>=.62&&progress<=.91){side++;if(side===2){count++;side=0}progress=0;flash=.4}else{errors++;progress=0;side=0;flash=-.4}};
 let ctrl=engine(parent,g=>{bg(g,'kitchen');A.rect(g,30,125,840,320,22,'#20272c');A.ellipse(g,450,250,195,139,'#0b141a');A.ellipse(g,450,245,171,123,'#333a3e');A.ellipse(g,450,242,150,106,'#151c22');A.rect(g,595,220,220,28,10,A.grad(g,0,220,0,250,['#899292','#30383d']));A.ellipse(g,450,242,132,90,A.grad(g,320,190,554,290,['#ffd886','#cd813e','#f2b553']));for(let i=0;i<80;i++){let a=i*2.39,r=Math.sqrt(i/80);A.ellipse(g,450+Math.cos(a)*121*r,242+Math.sin(a)*82*r,2+i%4,1+i%3,'#8d4a2d4d')}A.rect(g,160,397,580,22,10,'#101b25');A.rect(g,160+580*.62,397,580*.29,22,7,'#e8bf67');A.ellipse(g,160+580*progress,408,11,15,flash>0?'#99e0aa':flash<0?'#f4776c':'#fff8df');hud(g,'Блины '+count+'/'+need);hud(g,'Сторона '+(side+1)+'/2',345);hud(g,'Ошибки '+errors+'/3',675)},(dt,k,end)=>{time+=dt;progress+=dt*speed;flash*=.95;if(progress>1.08){errors++;progress=0;side=0;flash=-.4}if(count>=need)end(true,'Партия идеально золотистых блинов готова!');else if(errors>=3)end(false,'Блины подгорели. Попробуй ещё раз.')},()=>action(),k=>{if(k===' ')action()},done);
 const b=$(parent,'button','Перевернуть блин','festPrimary');b.onclick=action;return ctrl}
function easter(parent,lvl,done){let lane=1,items=[],t=0,spawned=0,caught=0,miss=0,need=7+lvl*3,limit=need+3;const paths=[145,345,555,755];$(parent,'p','Переставляй корзину в дорожку с падающим яйцом. Нажми на нужную дорожку или используй стрелки.');let ctrl=engine(parent,g=>{bg(g,'spring');for(let i=0;i<4;i++){A.rect(g,paths[i]-77,87,154,335,15,'#ffffff24');A.line(g,[[paths[i]-70,90],[paths[i]+65,150]],'#a3815c',8);A.ellipse(g,paths[i],115,24,17,'#e4c49b');A.ellipse(g,paths[i]+15,106,9,10,'#f9ddad');A.ellipse(g,paths[i]+20,104,2,2,'#27313a');A.poly(g,[[paths[i]+23,106],[paths[i]+34,111],[paths[i]+23,114]],'#eaa651')}
 for(let a of items)A.egg(g,paths[a.lane],a.y,.85,a.i);
 const x=paths[lane];A.shadow(g,x,430,68,9);A.ellipse(g,x,393,40,36,'#6d737a');A.poly(g,[[x-31,372],[x-24,334],[x-3,367]],'#78838e');A.poly(g,[[x+31,372],[x+24,334],[x+3,367]],'#78838e');A.ellipse(g,x,398,28,15,'#d7c8b3');A.ellipse(g,x,389,5,4,'#3c444b');A.poly(g,[[x-60,405],[x+60,405],[x+45,443],[x-45,443]],'#a17943');for(let i=0;i<10;i++)A.line(g,[[x-54+i*12,408],[x-43+i*9.5,440]],'#e0bc79',3);hud(g,'Яйца '+caught+'/'+need);hud(g,'Промахи '+miss+'/3',680)},(dt,k,end)=>{t+=dt;if(t>Math.max(.52,1.15-lvl*.048)&&spawned<limit){t=0;items.push({lane:Math.floor(Math.random()*4),y:145,i:spawned++})}for(let a of items){a.y+=dt*(150+lvl*19);if(a.y>=408){a.dead=true;if(a.lane===lane)caught++;else miss++}}items=items.filter(a=>!a.dead);if(caught>=need)end(true,'Все корзины собраны!');else if(miss>=3||spawned===limit&&!items.length)end(false,'Слишком много разбитых яиц.')},(x)=>lane=clamp(Math.round((x-145)/203),0,3),k=>{if(k==='a'||k==='ArrowLeft')lane=Math.max(0,lane-1);if(k==='d'||k==='ArrowRight')lane=Math.min(3,lane+1)},done);controls(parent,ctrl,[['◀','ArrowLeft'],['▶','ArrowRight']]);return ctrl}
function tower(parent,lvl,done){let floor=0,need=4+Math.floor(lvl/3),layers=[{x:450,w:240}],x=450,dir=1,failed=false,dropFx=0;$(parent,'p','Установи секции ровно над предыдущим этажом. При смещении дом становится уже. Построй '+need+' этажей без обрушения.');const drop=()=>{const p=layers[layers.length-1],w=p.w,overlap=Math.min(p.x+w/2,x+w/2)-Math.max(p.x-w/2,x-w/2);if(overlap<Math.max(35,w*.52)){failed=true;return}const a=Math.max(p.x-w/2,x-w/2),b=Math.min(p.x+w/2,x+w/2);layers.push({x:(a+b)/2,w:b-a});floor++;dropFx=.3;dir*=-1};
 let ctrl=engine(parent,g=>{bg(g,'city');for(let i=0;i<10;i++){let h=50+(i*79)%150;A.block(g,i*105-15,H-h,85,h,13,'#6e91ab')}A.rect(g,0,444,W,36,0,'#1a2837');let bh=Math.min(62,350/(need+1));for(let i=0;i<layers.length;i++){let p=layers[i],y=440-(i+1)*bh;A.block(g,p.x-p.w/2,y,p.w,bh-2,24,colors[i%5]);for(let k=p.x-p.w/2+12;k<p.x+p.w/2-12;k+=28)A.rect(g,k,y+9,15,Math.max(8,bh-20),2,'#f9dc9d')}let p=layers.at(-1),y=440-(layers.length+1)*bh-12;A.line(g,[[x,0],[x,Math.max(0,y-18)]],'#e8e4c5',2);A.block(g,x-p.w/2,y,p.w,bh-2,24,'#e5ad68');hud(g,'Этажи '+floor+'/'+need);hud(g,'Дом '+lvl+'/20',655)},(dt,k,end)=>{x+=dir*dt*(145+lvl*9);let w=layers.at(-1).w;if(x<w/2+20||x>W-w/2-30){x=clamp(x,w/2+20,W-w/2-30);dir*=-1}if(failed)end(false,'Секция сорвалась. Начни этот дом заново.');else if(floor>=need)end(true,'Дом построен!')},()=>drop(),k=>{if(k===' ')drop()},done);const b=$(parent,'button','Опустить секцию','festPrimary');b.onclick=drop;return ctrl}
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
window.TFFestivalGames={defense,pancakes,easter,tower,arcade,arcadeModes,spaceModes};
})();
