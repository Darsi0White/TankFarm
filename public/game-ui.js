'use strict';
(function(){
const definitions=[
{key:'garage',name:'Танковый ангар',lvl:1,icon:'🛡️',about:'Ангар учитывает бои из реплеев «Мира танков» отдельно по каждому танку: чистое серебро, боевой опыт и нанесённый урон. Эти показатели служат для получения опыта усадьбы, а не для прямого начисления её монет.',mechanics:'Сначала закрепите танковый никнейм в профиле. В обычном режиме после подтверждения изменить его нельзя. Принимаются только завершённые реплеи этого игрока с датой боя не ранее 10 декабря 2026 года. Реплеи можно загрузить вручную либо выбрать папку для автопроверки каждые 60 секунд: нужен доступ браузера к папке, а страница игры должна оставаться открытой. Таймер показывает время до следующей проверки. Повторно один и тот же бой не учитывается.',upgrade:'Танки добавляются автоматически по импортированным реплеям. Для каждого танка отдельно действуют три повторяемые цели: 100 000 чистого серебра, 10 000 боевого опыта и 10 000 нанесённого урона. Каждое достижение порога даёт 10 опыта усадьбы через игровую почту; прогресс следующих порогов продолжается. В карточке танка можно посмотреть три шкалы, историю импортированных боёв и их показатели. Фильтры позволяют находить танки по нации, уровню и типу.'},
{key:'Дом',name:'Усадьба и интерьер',lvl:1,icon:'🏠',about:'Главное жилое здание хозяйства. На каждом этапе улучшения меняется внешний вид дома.',mechanics:'Чтобы перейти к следующему улучшению дома, сначала приобретите и улучшите требуемую мебель внутри текущего здания.',upgrade:'Ступени дома и предметы интерьера улучшаются постепенно. Для следующих этапов понадобятся монеты и материалы.'},
{key:'Поле',name:'Поле',lvl:1,icon:'🌱',about:'На поле выращиваются сельскохозяйственные культуры. Урожай можно продать или использовать как сырьё.',mechanics:'Подготовьте грядку, купите семена, посадите их и соберите урожай по завершении роста. Семена и урожай учитываются отдельно.',upgrade:'Новые грядки покупаются по порядку, затем можно расширять участок. Выбор доступных растений зависит от прогресса.'},
{key:'Рынок',name:'Рынок',lvl:1,icon:'🧺',about:'Продажа собранного урожая, продукции животноводства, добытого сырья и изготовленных товаров.',mechanics:'Выберите категорию товара и количество для продажи. Перед продажей учитывайте сырьё, которое понадобится для последующих производственных рецептов.',upgrade:'Новые категории товаров появляются по мере развития других построек.'},
{key:'Почта',name:'Почта',lvl:1,icon:'✉️',about:'Игровые уведомления и награды за бои.',mechanics:'Здесь можно прочитать сообщения об открытиях и забрать накопленные награды опыта за выполненные условия.',upgrade:'Новые уведомления появляются по мере достижения уровней и выполнения действий.'},
{key:'Обменная',name:'Обменная',lvl:10,icon:'⭐',about:'Позволяет обменивать накопленные монеты хозяйства на опыт усадьбы.',mechanics:'Обмен выполняется в одну сторону: монеты превращаются в опыт. Перед подтверждением проверьте сумму.',upgrade:'Для начала использования нужно открыть и построить объект.'},
{key:'Животные',name:'Животноводство',lvl:30,icon:'🐄',about:'Выращивание животных и получение продукции через определённые промежутки времени.',mechanics:'Купленным животным необходимы места в загоне; разные виды дают разные продукты и имеют ограниченное число сборов.',upgrade:'Дополнительные места приобретаются отдельно. После достаточного количества покупок одной породы открывается связанное направление производства.'},
{key:'Пруд',name:'Пруд',lvl:30,icon:'🐟',about:'Отдельный участок для разведения рыб после выполнения условий его открытия.',mechanics:'Рыбам нужны собственные места. После покупки рыба развивается по таймеру и приносит продукцию, которую можно продать или переработать.',upgrade:'Дополнительные места и виды рыб приобретаются по мере развития животноводства.'},
{key:'Сад',name:'Сад',lvl:50,icon:'🌳',about:'Выращивание плодовых деревьев и сбор фруктов.',mechanics:'Купите место, приобретите саженец и дождитесь урожая. Полученные плоды можно продать или направить в переработку.',upgrade:'Участок и ассортимент деревьев расширяются по мере развития хозяйства.'},
{key:'Колодец',name:'Колодец',lvl:100,icon:'💧',about:'Отдельное сооружение с собственными улучшениями.',mechanics:'Колодец используется за монеты и работает по своим правилам. Его результаты не гарантированы.',upgrade:'Улучшения колодца приобретаются по уровням и постепенно меняют его оформление и возможности.'},
{key:'Производство',name:'Производство',lvl:200,icon:'🏭',about:'Предприятия превращают ресурсы фермы в товары, которые можно использовать в других рецептах или продать.',mechanics:'Каждое предприятие сначала необходимо открыть и приобрести. Рецепты покупаются отдельно, а до открытия их содержимое остаётся неизвестным.',upgrade:'Новые предприятия, рецепты и производственные цепочки становятся доступны постепенно по мере повышения уровня.'},
{key:'Шахта',name:'Шахта',lvl:300,icon:'⛏️',about:'Добыча природных ресурсов на разных глубинах.',mechanics:'Каждый спуск продвигает шахту на один метр, требует времени и монет. Находка случайна: можно добыть ресурс текущего слоя или ничего не найти.',upgrade:'Глубокие слои требуют больше времени и затрат. Обнаруженные ресурсы добавляются в справочник; шахту можно начать заново за монеты.'},
{key:'Задания',name:'Задания',lvl:200,icon:'📋',about:'Дополнительные игровые цели, связанные с развитием хозяйства и получением наград.',mechanics:'Условия выполнения показаны в самом разделе задач. Доступные задания можно выполнять параллельно с остальными действиями.',upgrade:'Выполненные задания отмечаются, а новые цели становятся доступными по мере игрового прогресса.'},
{key:'Раскопки',name:'Археология',lvl:400,icon:'🏺',about:'Исследование исторических находок и пополнение коллекций.',mechanics:'Запускайте раскопки и забирайте найденный предмет после завершения. Повторные находки можно использовать согласно правилам коллекции.',upgrade:'Дополнительные направления исследования становятся доступны с ростом уровня усадьбы.'},
{key:'Путешествия',name:'Путешествия',lvl:500,icon:'✈️',about:'Экспедиции в новые страны с возможностью получить уникальные находки.',mechanics:'Для поездки выберите доступное направление и оплатите путешествие. После завершения получите случайную награду.',upgrade:'Направления открываются постепенно. Найденные материалы и виды могут расширять ассортимент фермы.'},
{key:'Трофейная',name:'Трофейная',lvl:500,icon:'🏆',about:'Коллекции памятных предметов из путешествий.',mechanics:'Полученные трофеи можно устанавливать на полки соответствующих стран или снимать с них. Неизвестные предметы остаются закрыты.',upgrade:'Коллекция пополняется в ходе путешествий. Содержимое и редкие предметы заранее не раскрываются.'}
];
function escapeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function readProgress(){try{return JSON.parse(localStorage.getItem('tankfarm-farm')||'{}')}catch{return {}}}
function getLevel(){const xp=Math.max(0,Number(readProgress().xp)||0);return Math.floor(Math.pow(xp/10.052331033722023,.65))+1}
window.openTankFarmInfo=function(){
const prev=document.getElementById('tfInfoOverlay');if(prev)prev.remove();
const mask=document.createElement('div');mask.id='tfInfoOverlay';mask.className='tfInfoMask';
const view=document.createElement('div');view.className='tfInfoWindow';
const heading=document.createElement('div');heading.className='tfInfoHeading';
const title=document.createElement('strong');title.textContent='📖 Правила и информация';
const close=document.createElement('button');close.type='button';close.textContent='✕ Закрыть';close.onclick=()=>mask.remove();heading.append(title,close);
const body=document.createElement('div');body.className='tfInfoBody';
const level=getLevel();
const hint=document.createElement('p');hint.textContent='Уровень усадьбы: '+level+'. Разделы открываются после достижения требуемого уровня. Закрытые механики и находки не раскрываются.';hint.style.color='#bbcbae';body.append(hint);
for(const d of definitions){
const locked=level<d.lvl;
const section=document.createElement('details');section.className='tfInfoEntry'+(locked?' tfInfoLocked':'');
const summary=document.createElement('summary');summary.textContent=locked?'🔒 ??? · с уровня '+d.lvl:d.icon+' '+d.name;
if(locked){section.setAttribute('aria-label','Раздел закрыт до уровня '+d.lvl);summary.style.cursor='default';summary.addEventListener('click',e=>e.preventDefault())}
else{
const info=document.createElement('div');info.className='tfInfoText';
for(const [head,content] of [['Описание',d.about],['Возможности',d.mechanics],['Развитие и улучшения',d.upgrade]]){
const label=document.createElement('b');label.textContent=head;const p=document.createElement('p');p.textContent=content;info.append(label,p)
}section.append(summary,info)
}
if(locked)section.append(summary);
body.append(section)
}
view.append(heading,body);mask.append(view);document.body.append(mask);
mask.onclick=e=>{if(e.target===mask)mask.remove()};
};
const style=document.createElement('style');style.textContent=`
.tfInfoMask{position:fixed;inset:0;z-index:1000005;background:#000c;padding:clamp(7px,3vw,24px);display:flex;align-items:center;justify-content:center}
.tfInfoWindow{width:min(820px,100%);height:min(88dvh,850px);display:flex;flex-direction:column;border:1px solid #6e8b56;border-radius:13px;background:#1a2619;color:#eff8e6;overflow:hidden;font:15px system-ui}
.tfInfoHeading{padding:12px 16px;display:flex;align-items:center;justify-content:space-between;background:#2c4029;gap:12px;font-size:18px}
.tfInfoHeading button{padding:8px 12px}
.tfInfoBody{overflow:auto;padding:12px 18px}
.tfInfoEntry{border:1px solid #46563e;background:#233020;border-radius:9px;margin:9px 0}
.tfInfoEntry summary{padding:12px;font-weight:650;list-style-position:inside}
.tfInfoLocked{opacity:.55;background:#1b201a}
.tfInfoText{padding:0 16px 14px}
.tfInfoText b{color:#d7e9ae}
.tfInfoText p{line-height:1.55;margin:5px 0 16px}
#estateHUD .tfHudButtons{display:flex;gap:6px;align-items:center;flex-wrap:wrap}
#estateHUD .tfHudButtons button{padding:7px 10px;font-size:13px;white-space:nowrap}
#tfOnlineGame{font-weight:700;color:#9be0a4;white-space:nowrap}
#cloudGameState{font-size:12px;color:#c3dda4;white-space:nowrap}
@media(max-width:600px){#estateHUD{gap:7px;padding:8px 10px}#estateHUD .tfHudButtons button{padding:6px;font-size:12px}#estateHUD progress{width:125px}}
`;
document.head.append(style)
})();
