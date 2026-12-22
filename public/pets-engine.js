/* Original estate companion progression. Shared with the estate save. */
export const PET_LEVEL=25;
export const PETS=[
 ['tabby','Кот полосатый','cat','#9b7860','#5b4438',25,12000,'fish'],
 ['mutt','Дворовый пёс','dog','#c0a076','#6d4635',25,16000,'meat'],
 ['rabbit','Кролик вислоухий','rabbit','#d4c3b0','#a89485',35,24000,'veg'],
 ['parrot','Волнистый попугай','bird','#7ea64c','#e4c15b',50,38000,'grain'],
 ['hamster','Сирийский хомяк','hamster','#cf9151','#f5e1bc',70,56000,'grain'],
 ['siamese','Сиамская кошка','cat','#d6c3a9','#5a4643',90,90000,'fish'],
 ['corgi','Вельш-корги','corgi','#d39b54','#faf0d9',120,145000,'meat'],
 ['turtle','Черепаха','turtle','#798c4b','#5b7451',150,225000,'veg'],
 ['maine','Мейн-кун','cat','#796f63','#b9ac92',190,320000,'fish'],
 ['shiba','Сиба-ину','dog','#b98243','#f1dcbe',240,460000,'meat'],
 ['cockatiel','Корелла','bird','#a3a6a0','#ebcc68',300,690000,'grain'],
 ['husky','Хаски','dog','#68747b','#dddedd',370,980000,'meat'],
 ['chinchilla','Шиншилла','hamster','#9da7aa','#e3e1df',450,1450000,'grain'],
 ['shepherd','Овчарка','dog','#5f4c38','#bf945a',530,2050000,'meat'],
 ['macaw','Ара','bird','#b44538','#457bac',650,3000000,'grain'],
 ['samoyed','Самоед','dog','#e2dfd3','#faf6e9',780,4500000,'meat'],
 ['ragdoll','Рэгдолл','cat','#e7d8c6','#9a827a',900,6500000,'fish']
].map(([id,name,kind,color,accent,level,cost,food])=>({id,name,kind,color,accent,level,cost,food}));
export const PMAP=Object.fromEntries(PETS.map(p=>[p.id,p]));
export const FOODS={fish:{n:'Рыбный корм',cost:550,stock:['Рыба','Карась','Карп','Окунь']},meat:{n:'Мясной корм',cost:650,stock:['Мясо','Говядина','Куриное мясо']},veg:{n:'Овощной корм',cost:240,stock:['Морковь','Капуста','Яблоня']},grain:{n:'Зерновая смесь',cost:290,stock:['Пшеница','Овёс','Просо']}};
export const HOMES=['Деревянная будка и коврик','Утеплённый домик','Дворик с оградой','Питомник с игровой площадкой','Комфортный павильон','Зимний сад','Двухуровневый вольер','Большой клуб питомцев','Питомничий парк','Загородная резиденция'];
const HOUR=3600000, cap=(v,l,h)=>Math.max(l,Math.min(h,Number(v)||0));
export function state(raw){let s=raw&&typeof raw==='object'?raw:{};s.home=cap(s.home||1,1,10);s.pets=Array.isArray(s.pets)?s.pets.filter(p=>PMAP[p.id]):[];s.food??={};s.active=s.pets.some(p=>p.id===s.active)?s.active:s.pets[0]?.id||'';for(let p of s.pets){p.lv=cap(p.lv||1,1,50);p.xp=cap(p.xp,0,500000);p.fed=cap(p.fed,0,Number.MAX_SAFE_INTEGER);p.played=cap(p.played,0,Number.MAX_SAFE_INTEGER);p.trained=cap(p.trained,0,Number.MAX_SAFE_INTEGER);p.bond=cap(p.bond,0,100);p.name=typeof p.name==='string'?p.name.slice(0,24):PMAP[p.id].name}return s}
export const capacity=s=>Math.min(PETS.length,1+s.home+Math.floor(s.home/2)+(s.home===10?1:0));
export const homeCost=s=>Math.round(38000*2.03**(s.home-1)/100)*100;
export const trainCost=p=>Math.round(600*1.17**(p.lv-1));
export const needXP=p=>10+Math.floor(4*p.lv**1.25);
export const fedHours=s=>8+s.home*2;
export const condition=(p,s,now=Date.now())=>({food:cap(100*(p.fed-now)/(HOUR*fedHours(s)),0,100),mood:cap(100-(now-p.played)/(HOUR*36)*100,0,100),train:Math.max(0,p.trained+2*HOUR-now),bond:p.bond});
export function acquire(s,id,level,farm,now=Date.now()){let m=PMAP[id];if(!m||level<m.level||s.pets.some(p=>p.id===id)||s.pets.length>=capacity(s)||farm.coins<m.cost)return false;farm.coins-=m.cost;s.pets.push({id,name:m.name,lv:1,xp:0,bond:10,fed:now+fedHours(s)*HOUR,played:now,trained:0});s.active=id;return true}
export function upgradeHome(s,farm){let c=homeCost(s);if(s.home>=10||farm.coins<c)return false;farm.coins-=c;s.home++;return true}
export function buyFood(s,farm,k,qty=1){let f=FOODS[k];if(!f||![1,5,20].includes(qty)||farm.coins<f.cost*qty)return false;farm.coins-=f.cost*qty;s.food[k]=(Number(s.food[k])||0)+qty;return true}
export function feed(s,p,farm,stock=false,now=Date.now()){let k=PMAP[p.id].food,f=FOODS[k];if(condition(p,s,now).food>85)return false;if(stock){let item=f.stock.find(n=>(farm.stock?.[n]||0)>0);if(!item)return false;farm.stock[item]--}else{if(!(s.food[k]>0))return false;s.food[k]--}p.fed=now+fedHours(s)*HOUR;p.bond=Math.min(100,p.bond+2);return true}
function gainXP(p,n){if(p.lv>=50)return;p.xp+=n;while(p.lv<50&&p.xp>=needXP(p)){p.xp-=needXP(p);p.lv++}if(p.lv>=50)p.xp=0}
export function play(s,p,now=Date.now()){if(p.played+30*60000>now)return false;p.played=now;p.bond=Math.min(100,p.bond+3);gainXP(p,3);return true}
export function train(s,p,farm,now=Date.now()){let c=condition(p,s,now),cost=trainCost(p);if(p.lv>=50||c.food<20||c.train||farm.coins<cost)return false;farm.coins-=cost;p.trained=now;gainXP(p,8+Math.floor(s.home/2)+Math.floor(p.bond/20));p.bond=Math.min(100,p.bond+1);return true}
export const tricks=p=>['Подзыв','Приветствие','Игровая команда','Трюк с предметом','Мастерская команда'].slice(0,1+Math.min(4,Math.floor(p.lv/10)));
