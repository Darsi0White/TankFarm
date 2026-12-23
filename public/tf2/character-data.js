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
   const cost=Math.round(200000*Math.pow(1.13,n)*(1+(level-first[stat])*0.001)*(major?1.8:1)/1000)*1000;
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
// Each additional model has a distinct geometry key. Existing IDs and prices are preserved.
const extra={
 hair:[
  ['Каре','bob','female',1],['Длинные прямые распущенные','straight','female',18],['Длинные волнистые распущенные','waves','female',35],['Две косы','braids','female',52],['Французская коса','frenchBraid','female',68],['Высокий хвост','highPony','female',85],['Низкий хвост','lowPony','female',105],['Каре с чёлкой','bangBob','female',120],['Две высокие гульки','spaceBuns','female',150],['Два хвостика','pigtails','female',180],['Объёмные локоны','ringlets','female',210],['Пикси','pixie','female',245],['Каскад до плеч','lob','female',285],['Романтическая укладка','halfUp','female',335],['Низкий пучок','lowBun','female',390],['Коса на бок','sideBraid','female',460],['Длинные кудри','longCurl','female',540],['Высокая вечерняя укладка','updo','female',670],['Фейд','fade','male',20],['Квифф','quiff','male',55],['Французский кроп','crop','male',100],['Ёжик','spikes','male',160],['Дреды','dreads','both',240],['Длинный мужской хвост','manPony','male',320],['Классический зачёс назад','slick','male',400],['Волнистый андеркат','waveUndercut','male',510]
 ],
 top:[
  ['Женская блузка','blouse','female',1],['Приталенная футболка','fittedTee','female',12],['Топ на бретелях','cami','female',25],['Трикотажный топ','knitTop','female',45],['Джинсовая рубашка','denimShirt','both',58],['Кардиган','cardigan','both',75],['Вязаный джемпер','jumper','both',100],['Майка','tankTop','both',125],['Летняя рубашка с коротким рукавом','shortShirt','both',150],['Жилет','vest','both',185],['Ветровка','windbreaker','both',215],['Спортивная куртка','tracksuit','both',245],['Туника','tunic','female',290],['Блузка с рукавами-фонариками','puffBlouse','female',330],['Пальто с поясом','beltCoat','both',380],['Бомбер','bomber','both',430],['Смокинг','tuxedo','male',500],['Шёлковая рубашка','silkShirt','both',570],['Вечерний корсетный топ','corset','female',640]
 ],
 bottom:[
  ['Женские прямые джинсы','womensJeans','female',1],['Джинсовые шорты','denimShort','both',8],['Летние шорты','summerShort','both',18],['Бермуды','bermuda','both',32],['Спортивные шорты','sportShort','both',52],['Шорты карго','cargoShort','both',80],['Шорты с высокой талией','highShort','female',100],['Капри','capri','both',120],['Джоггеры','joggers','both',150],['Брюки клёш','flare','both',185],['Широкие брюки','wideLeg','both',220],['Легинсы','leggings','female',255],['Юбка мини','miniSkirt','female',35],['Юбка до колен','kneeSkirt','female',70],['Юбка-плиссе','pleatedSkirt','female',125],['Юбка-карандаш','pencilSkirt','female',180],['Джинсовая юбка','denimSkirt','female',245],['Юбка миди','midiSkirt','female',310],['Юбка макси','maxiSkirt','female',410],['Юбка с запахом','wrapSkirt','female',520],['Юбка-шорты','skort','female',600]
 ],
 shoes:[
  ['Босиком','bare','both',1],['Домашние тапочки','slippers','both',6],['Шлёпанцы','slides','both',15],['Сандалии','sandals','both',30],['Мокасины','moccasins','both',50],['Балетки','flats','female',22],['Мюли','mules','female',48],['Туфли на низком каблуке','lowHeel','female',72],['Туфли на каблуке','heel','female',115],['Туфли на шпильке','stiletto','female',185],['Босоножки на каблуке','heelSandals','female',220],['Туфли на платформе','platform','female',275],['Ботильоны','ankleBoot','female',330],['Высокие сапоги на каблуке','heelBoot','female',410],['Лодочки','pumps','female',510],['Ковбойские сапоги','westernBoot','both',355],['Оксфорды','oxford','male',180],['Броги','brogue','male',265],['Высокие кеды','highSneaker','both',155],['Классические дерби','derby','male',470]
 ],
 neck:[
  ['Подвеска с камнем','pendant','both',35],['Колье','necklace','female',75],['Чокер','choker','female',115],['Жемчужное ожерелье','pearls','female',180],['Многослойные цепочки','layers','both',255],['Колье с драгоценными камнями','gems','female',460],['Кулон-сердце','heart','female',560]
 ],
 bag:[
  ['Маленькая сумочка','miniBag','female',15],['Клатч','clutch','female',55],['Сумка-шопер','tote','both',85],['Сумка-багет','baguette','female',125],['Сумка на цепочке','chainBag','female',185],['Сумка-ведро','bucket','female',260],['Поясная сумка','beltBag','both',120],['Кожаная дорожная сумка','duffel','both',325],['Вечерняя сумочка','eveningBag','female',500],['Деловая сумка','briefcase','both',580]
 ],
 ear:[['Серьги-подвески','dropEar','female',45],['Серьги-жемчужины','pearlEar','female',85],['Длинные серьги','longEar','female',155],['Серьги-кисти','tasselEar','female',255],['Серьги-люстры','chandelier','female',445]],
 hat:[['Шёлковый платок на голову','headScarf','female',60],['Соломенная шляпа','strawHat','both',130],['Шляпка-клош','cloche','female',240],['Ободок','headband','female',315]],
 watch:[['Тонкие женские часы','slimWatch','female',55],['Классические часы','classicWatch','both',120],['Умные часы','smartWatch','both',300]]
};
const addedSlots=[
 {id:'dress',name:'Платья',gender:'female',styles:['Без платья',['Летний сарафан','sundress','female',12],['Платье-футляр','sheath','female',40],['Платье с пышной юбкой','fitFlareDress','female',75],['Коктейльное платье','cocktail','female',115],['Платье-рубашка','shirtDress','female',150],['Длинное летнее платье','maxiDress','female',205],['Платье с рукавами','sleevedDress','female',255],['Платье с открытыми плечами','offshoulder','female',315],['Вечернее платье','eveningDress','female',385],['Платье с запахом','wrapDress','female',465],['Бальное платье','ballDress','female',570],['Праздничное платье с кружевом','laceDress','female',680],['Платье с асимметричным подолом','asymDress','female',775]]},
 {id:'hosiery',name:'Носки и чулки',styles:['Голые ноги',['Короткие носки','ankleSock','both',6],['Классические носки','crewSock','both',20],['Спортивные носки','sportSock','both',45],['Гольфы','kneeSock','female',75],['Чулки до бедра','stocking','female',115],['Тонкие колготки','sheerTights','female',165],['Плотные колготки','opaqueTights','female',240],['Гольфы в полоску','stripeSock','female',340],['Кружевные чулки','laceStocking','female',455]]},
 {id:'hairClip',name:'Заколки и банты',styles:['Без аксессуара',['Простая заколка','clip','both',8],['Заколки с жемчугом','pearlClip','female',35],['Тонкий ободок','band','female',65],['Бант','bow','female',100],['Резинка с бантом','ribbon','female',155],['Большая декоративная заколка','flowerClip','female',220],['Диадема','tiara','female',425],['Заколка с самоцветами','gemClip','female',610]]},
 {id:'ring',name:'Кольца',styles:['Без колец',['Серебряное кольцо','silverRing','both',12],['Золотое кольцо','goldRing','both',35],['Печатка','signet','both',90],['Кольцо с камнем','gemRing','both',160],['Тонкие парные кольца','stackRing','both',255],['Кольцо с бриллиантом','diamondRing','both',460]]},
 {id:'bracelet',name:'Браслеты',styles:['Без браслета',['Кожаный браслет','leatherBracelet','both',12],['Тонкая цепочка','chainBracelet','both',45],['Жемчужный браслет','pearlBracelet','female',95],['Металлический браслет','bangle','both',155],['Браслет с подвесками','charmBracelet','female',240],['Драгоценный браслет','gemBracelet','both',475]]},
 {id:'belt',name:'Ремни',styles:['Без ремня',['Кожаный ремень','leatherBelt','both',10],['Тонкий ремешок','slimBelt','both',35],['Тканевый ремень','fabricBelt','both',70],['Пояс с бантом','bowBelt','female',155],['Ремень с крупной пряжкой','wideBelt','both',285]]}
];
const originalLengths=Object.fromEntries(SLOTS.map(s=>[s.id,s.styles.length]));
SLOTS.find(s=>s.id==='bottom').name='Брюки, шорты и юбки';SLOTS.find(s=>s.id==='ear').name='Серьги';SLOTS.find(s=>s.id==='beard').gender='male';
for(const slot of SLOTS)if(extra[slot.id])slot.styles.push(...extra[slot.id]);
SLOTS.find(s=>s.id==='top').styles.push(['Без одежды и обуви','baseUnderwearTop','both',1]);SLOTS.find(s=>s.id==='bottom').styles.push(['Без брюк и юбок','baseUnderwearBottom','both',1]);
addedSlots.find(s=>s.id==='hairClip').styles.push(['Корона','crown','female',780]);SLOTS.splice(3,0,addedSlots[0]);SLOTS.splice(5,0,addedSlots[1]);SLOTS.push(...addedSlots.slice(2));
export const ITEMS=[];
const newColors=['#314f64','#b65d78','#e4d8c6','#282b32','#a77749','#456a57','#7775a0','#963a45'];
const names=['',' · розовый',' · кремовый',' · графит',' · коньячный',' · зелёный',' · сиреневый',' · бордовый'];
for(const slot of SLOTS)for(let i=0;i<slot.styles.length;i++){
 const entry=slot.styles[i],ext=Array.isArray(entry),[label,kind,gender,req]=ext?entry:[entry,'legacy',slot.gender||'both',null];
 const free=i===0||req===1,colors=free?1:ext?8:4;
 for(let variant=0;variant<colors;variant++){
  const unlock=free?1:ext?req+variant*6:Math.round((i/(originalLengths[slot.id]-1))**1.25*780+variant*13+2);
  const base=Math.round((900+unlock**1.62*32)*(1+variant*.08)/100)*100;
  const color=ext?variant?newColors[variant]:newColors[(i*3)%newColors.length]:palette[(i*3+variant*2+Object.keys(originalLengths).indexOf(slot.id))%palette.length]||palette[0];
  ITEMS.push({id:slot.id+'-'+i+'-'+variant,slot:slot.id,style:i,variant,kind,gender,label:label+(variant?(ext?names[variant]:['',' · графит',' · охра',' · светлый'][variant]):''),level:unlock,cost:free?0:base,color})
 }
}
export const ITEM_MAP=new Map(ITEMS.map(x=>[x.id,x]));
export const APPEARANCE={skin:'#c58b68',hairColor:'#392820',eye:'#728b78',body:.5,height:.5,face:.5,nose:.5,eyes:.5,jaw:.5,age:.3,lips:.5,brow:.5};
export const GENDERS=['male','female'];
export function compatible(item,gender){return !!item&&(item.gender==='both'||item.gender===gender)}
export function visibleSlots(gender){return SLOTS.filter(s=>!s.gender||s.gender===gender)}
export function defaults(gender){const female=gender==='female';return {...APPEARANCE,...(female?{face:.43,jaw:.36,eyes:.64,lips:.57,body:.45,height:.46}:{} )}}
export function defaultItem(slot,gender){
 const starter={top:'baseUnderwearTop',bottom:'baseUnderwearBottom',shoes:'bare',...(gender==='female'?{hair:'bob'}:{})};
 return (starter[slot]?ITEMS.find(i=>i.slot===slot&&i.kind===starter[slot]&&i.variant===0)?.id:null)||slot+'-0-0';
}
function appearance(raw,gender){let a=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};for(let [k,v]of Object.entries(defaults(gender))){if(typeof v==='number')a[k]=Number.isFinite(Number(a[k]))?Math.max(0,Math.min(1,Number(a[k]))):v;else if(!/^#[0-9a-f]{6}$/i.test(a[k]||''))a[k]=v}return a}
function outfit(raw,gender,owned){
 let q=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};
 for(let slot of SLOTS){let id=defaultItem(slot.id,gender);if(!owned.includes(id))owned.push(id);
  if(!owned.includes(q[slot.id])||!compatible(ITEM_MAP.get(q[slot.id]),gender)||ITEM_MAP.get(q[slot.id])?.slot!==slot.id)q[slot.id]=id;
 }
 return q
}
export function normalize(raw={}){
 const x=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{};x.gender=x.gender==='female'?'female':'male';
 x.owned=Array.isArray(x.owned)?[...new Set(x.owned.filter(k=>ITEM_MAP.has(k)))]:[];
 x.profiles=x.profiles&&typeof x.profiles==='object'&&!Array.isArray(x.profiles)?x.profiles:{};
 for(let gender of GENDERS){
  let p=x.profiles[gender]&&typeof x.profiles[gender]==='object'?x.profiles[gender]:{};
  // The legacy active silhouette is canonical; the inactive one remembers its own wardrobe.
  const a=gender===x.gender?(x.appearance||p.appearance):p.appearance,e=gender===x.gender?(x.equipped||p.equipped):p.equipped;
  x.profiles[gender]={appearance:appearance(a,gender),equipped:outfit(e,gender,x.owned),name:gender===x.gender?String(x.name??p.name??'').slice(0,30):String(p.name??'').slice(0,30)};
 }
 x.appearance=x.profiles[x.gender].appearance;x.equipped=x.profiles[x.gender].equipped;x.name=x.profiles[x.gender].name;
 x.skills=Array.isArray(x.skills)?[...new Set(x.skills.filter(k=>NODE_MAP.has(k)))]:[];return x;
}
export function switchGender(x,gender){
 if(!GENDERS.includes(gender)||gender===x.gender)return false;
 x.profiles[x.gender]={appearance:x.appearance,equipped:x.equipped,name:x.name||''};
 const next=x.profiles[gender];x.gender=gender;x.appearance=next.appearance;x.equipped=next.equipped;x.name=next.name;return true
}
export function withItem(equipped,item){let out={...equipped,[item.slot]:item.id};if(item.slot==='top'||item.slot==='bottom')out.dress='dress-0-0';if(item.slot==='hairClip'&&['tiara','crown'].includes(item.kind))out.hat='hat-0-0';if(item.slot==='hat'&&item.style&&['tiara','crown'].includes(ITEM_MAP.get(out.hairClip)?.kind))out.hairClip='hairClip-0-0';if(item.kind==='baseUnderwearTop'){for(let slot of SLOTS)if(!['hair','beard'].includes(slot.id))out[slot.id]=defaultItem(slot.id,'male')}return out}
export function bonuses(x){let b={};for(let id of x?.skills||[]){const node=NODE_MAP.get(id);if(node)b[node.stat]=Math.min(STATS[node.stat][1],(b[node.stat]||0)+node.effect)}return b}
export function available(node,x,lv){return lv>=node.level&&(!node.prev.length||node.prev.some(k=>x.skills.includes(k)))&&!x.skills.includes(node.id)}
