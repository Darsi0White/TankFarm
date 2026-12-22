/* Original personal progression — independent of seasonal medal bonuses. */
export const CATEGORIES=[
 {id:'owner',name:'Хозяин',color:'#88c397',desc:'Управление хозяйством и закупки',stats:['seeds','saplings','animals','feed','seeds','feed'],branches:['Агроном','Садовод','Животновод','Кормление','Семенной фонд','Ветеринар']},
 {id:'master',name:'Мастер',color:'#d8a76a',desc:'Техника, производство и недра',stats:['production','mineCost','mineTime','fuel','production','mineTime'],branches:['Технолог','Горный инженер','Шахтёр','Механизатор','Промышленник','Проходчик']},
 {id:'explorer',name:'Исследователь',color:'#82b6dc',desc:'Экспедиции, путешествия и рыбалка',stats:['archCost','travelCost','archTime','travelTime','fisher','travelTime'],branches:['Археолог','Дипломат','Следопыт','Навигатор','Рыболов','Картограф']}
];
export const STATS={
 seeds:['Стоимость обычных семян',.12],saplings:['Стоимость саженцев',.12],animals:['Покупка животных и рыб',.12],feed:['Стоимость кормления',.12],
 production:['Время изготовления продукции',.15],mineCost:['Стоимость добычи в шахте',.12],mineTime:['Время добычи в шахте',.15],fuel:['Стоимость топлива техники',.12],
 archCost:['Стоимость раскопок',.12],travelCost:['Стоимость путешествий',.12],archTime:['Время раскопок',.15],travelTime:['Время путешествий',.15],fisher:['Зарплата рыбака',.12]
};
const first={seeds:1,saplings:50,animals:30,feed:30,production:200,mineCost:300,mineTime:300,fuel:100,archCost:400,travelCost:600,archTime:400,travelTime:600,fisher:600};
const stages=['Основы','Практика','Специализация','Эксперт','Наставник','Мастер','Магистр','Легенда'];
export const NODES=[];
for(let c=0;c<CATEGORIES.length;c++){
 const cat=CATEGORIES[c];
 for(let b=0;b<6;b++){
  const stat=cat.stats[b],count=cat.stats.filter(x=>x===stat).length,cap=STATS[stat][1];
  for(let n=0;n<36;n++){
   const id=cat.id+'-'+b+'-'+n,level=Math.max(1,first[stat]+Math.floor(n*11.5)+b*2),major=n%6===5;
   // Each branch contributes an exact fraction of the stat's finite budget.
   const effect=cap/(count*(30+6*2.3))*(major?2.3:1);
   const cost=Math.round((5500+first[stat]*120+level*110)*Math.pow(1.115,n)*(major?2.1:1)/100)*100;
   const prev=n?[cat.id+'-'+b+'-'+(n-1)]:[];
   // Cross paths at milestones: the next branch may be entered from its neighbour.
   if(n>0&&n%6===0)prev.push(cat.id+'-'+((b+5)%6)+'-'+(n-1));
   NODES.push({id,cat:cat.id,branch:b,index:n,name:cat.branches[b]+' · '+stages[Math.floor(n/5)]+' '+(n%5+1),stat,effect,level,cost,major,prev})
  }
 }
}
export const NODE_MAP=new Map(NODES.map(n=>[n.id,n]));
const palette=['#334d52','#7b493a','#b48a52','#505f3b','#3d507d','#733e55','#c0b9a2','#252c35','#7692a0','#b3c5a5','#963c3b','#b0a177'];
export const SLOTS=[
 {id:'hair',name:'Причёска',styles:['Короткая стрижка','Боковой пробор','Помпадур','Текстурный кроп','Волнистые волосы','Кудри','Длинные волосы','Хвост','Пучок','Андеркат','Косы','Выбритые виски','Густая шевелюра','Седой зачёс','Высокий пучок','Бритая голова']},
 {id:'top',name:'Верх',styles:['Хлопковая футболка','Рубашка','Трикотажное поло','Льняная рубашка','Водолазка','Свитер','Толстовка','Джинсовая куртка','Косуха','Пиджак','Полупальто','Тренч','Жилет ремесленника','Парка','Парадный мундир','Премиальный костюм']},
 {id:'bottom',name:'Брюки',styles:['Прямые джинсы','Чиносы','Рабочие брюки','Светлый деним','Карго','Льняные брюки','Классические брюки','Утеплённые брюки','Приталенные брюки','Спортивные брюки','Комбинезон','Шерстяные брюки']},
 {id:'shoes',name:'Обувь',styles:['Кеды','Ботинки','Туфли','Треккинговые ботинки','Высокие сапоги','Кроссовки','Лоферы','Кожаные ботинки','Зимние ботинки','Парадные туфли']},
 {id:'glasses',name:'Очки',styles:['Без очков','Тонкая оправа','Круглые очки','Прямоугольные','Авиаторы','Кошачий глаз','Спортивные','Тёмные очки','Золотая оправа','Градиентные линзы','Оправы из титана','Премиальные солнцезащитные']},
 {id:'hat',name:'Головной убор',styles:['Без головного убора','Кепка','Вязаная шапка','Берет','Панама','Фетровая шляпа','Рабочая каска','Ковбойская шляпа','Фуражка','Меховая шапка','Широкополая шляпа','Парадная фуражка']},
 {id:'beard',name:'Растительность',styles:['Гладко выбрит','Лёгкая щетина','Усы','Короткая борода','Эспаньолка','Полная борода','Бакенбарды','Длинная борода','Стильная борода','Усы с завитком']},
 {id:'neck',name:'Шея',styles:['Без аксессуара','Тонкая цепочка','Галстук','Бабочка','Шарф','Медальон','Шёлковый платок','Массивная цепь','Галстук с зажимом','Премиальный шарф']},
 {id:'watch',name:'Часы',styles:['Без часов','Кожаный ремешок','Спортивные часы','Серебряный браслет','Дайверские часы','Золотые часы','Хронограф','Керамические часы','Премиальный механизм']},
 {id:'bag',name:'Сумка',styles:['Без сумки','Наплечная сумка','Рюкзак','Кожаный портфель','Походный рюкзак','Сумка через плечо','Премиальный портфель','Экспедиционный рюкзак']},
 {id:'ear',name:'Украшения',styles:['Без украшений','Серьги-гвоздики','Серебряные кольца','Золотые кольца','Камни','Двойные серьги','Платиновые серьги','Изумрудные серьги']}
];
export const ITEMS=[];for(const slot of SLOTS)for(let i=0;i<slot.styles.length;i++){const colors=i===0?1:4;for(let variant=0;variant<colors;variant++){let unlock=i===0?1:Math.round((i/(slot.styles.length-1))**1.25*780+variant*13+2),base=Math.round((900+unlock**1.62*32)*(1+variant*.08)/100)*100;
 ITEMS.push({id:slot.id+'-'+i+'-'+variant,slot:slot.id,style:i,variant,label:slot.styles[i]+(variant?['',' · графит',' · охра',' · светлый'][variant]:''),level:unlock,cost:i===0?0:base,color:palette[(i*3+variant*2+SLOTS.indexOf(slot))%palette.length]})}}
export const ITEM_MAP=new Map(ITEMS.map(x=>[x.id,x]));
export const APPEARANCE={skin:'#c58b68',hairColor:'#392820',eye:'#728b78',body:.5,height:.5,face:.5,nose:.5,eyes:.5,jaw:.5,age:.3,lips:.5,brow:.5};
export function normalize(raw={}){
 const x=raw&&typeof raw==='object'?raw:{};x.appearance??={};for(let [k,v]of Object.entries(APPEARANCE)){if(typeof v==='number')x.appearance[k]=Number.isFinite(Number(x.appearance[k]))?Math.max(0,Math.min(1,Number(x.appearance[k]))):v;else if(!/^#[0-9a-f]{6}$/i.test(x.appearance[k]||''))x.appearance[k]=v}
 x.owned=Array.isArray(x.owned)?[...new Set(x.owned.filter(k=>ITEM_MAP.has(k)))]:[];x.equipped??={};for(let slot of SLOTS){let id=slot.id+'-0-0';if(!x.owned.includes(id))x.owned.push(id);if(!x.owned.includes(x.equipped[slot.id])||ITEM_MAP.get(x.equipped[slot.id])?.slot!==slot.id)x.equipped[slot.id]=id;}
 x.skills=Array.isArray(x.skills)?[...new Set(x.skills.filter(k=>NODE_MAP.has(k)))]:[];return x;
}
export function bonuses(x){let b={};for(let id of x?.skills||[]){const node=NODE_MAP.get(id);if(node)b[node.stat]=Math.min(STATS[node.stat][1],(b[node.stat]||0)+node.effect)}return b}
export function available(node,x,lv){return lv>=node.level&&(!node.prev.length||node.prev.some(k=>x.skills.includes(k)))&&!x.skills.includes(node.id)}
