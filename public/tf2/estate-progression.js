/* Persistent estate improvement rules. No state lives outside farm saves. */
(function(root){
 'use strict';
 const spec=(name,costs,stages,bonus)=>Object.freeze({name,costs:Object.freeze(costs),stages:Object.freeze(stages),bonus});
 const common=(base)=>[base,base*2,base*3,base*4,base*5];
 const specs=Object.freeze({
  field:spec('Поле',[100000,200000,300000,400000,500000],['Земляные грядки','Деревянные бортики и ограда','Каменная обкладка и насос','Трактор и капельное орошение','Приподнятые грядки и тепличное хозяйство','Премиальное поле и магазин удобренных грядок'],'Замена отдельной грядки за 10 000 монет: время роста любой культуры −10% только на ней.'),
  garden:spec('Сад',[1000000,1400000,1700000,2100000,2600000],['Обычный сад','Дорожки строго между посадками','Капельное орошение','Тележка и ящики для сбора фруктов','Садовый инструментальный сарай','Автоматический полив с резервуаром'],'Время роста новых посадок −10%'),
  market:spec('Рынок',[500000,1000000,1500000,2000000,2500000],['Торговые прилавки','Ящики для товарных запасов','Третий торговый ряд','Мощёная торговая площадь','Крытая торговая галерея','Кассовый пост и покупатели с корзинами'],'Выручка от продажи товаров на рынке +5%'),
  animal:spec('Животные',[1000000,1500000,2000000,2500000,3000000],['Обычный загон или пасека','Запасы корма или цветники','Кормушки или дополнительные корпуса ульев','Просторный сарай или стол для мёда','Навес для кормления или работы с мёдом','Автоматическая подача корма или медогонка'],'Время новых циклов производства животных −10%'),
  pond:spec('Акваферма',common(250000),['Бассейны','Новые бортики и проходы','Фильтры очистки воды','Циркуляционные насосы','Навесы над частью бассейнов','Работающие аэраторы и пузырьки воды'],'Время новых циклов водных животных −10%'),
  factory:spec('Производство',common(400000),['Мастерская','Подъездная площадка','Ограждения зоны отгрузки','Вытяжные каналы и освещение','Крытая зона погрузки','Работающий конвейер и индикаторы линии'],'Время новых производственных заказов −10%'),
  mine:spec('Шахта',common(450000),['Штольня','Укреплённый вход и шахтный фонарь','Удлинённые рельсы','Сортировочный бункер и отвалы руды','Подъёмная башня с клетью','Работающая клеть и вагонетка'],'Время новых спусков −10%'),
  dig:spec('Раскопки',common(500000),['Полевой лагерь','Разметка раскопа','Ящики для находок и улучшенный шатёр','Стол для очистки и каталогизации','Полевая лаборатория','Рабочее место археолога с анимацией очистки'],'Время новых экспедиций раскопок −10%'),
  collection:spec('Коллекции',common(350000),['Библиотека','Оформленные стеллажи и ступени','Читальные места и колонны','Расширенное здание и книжные полки','Освещённые стеллажи и озеленение входа','Читальный стол и книга с перелистывающимися страницами'],'Выручка от продажи повторных находок +10%'),
  travel:spec('Путешествия',common(600000),['Аэродром','Размеченная взлётная полоса','Посадочные огни','Пассажирский терминал','Диспетчерская башня и обслуживание','Самолёт с сигнальными огнями и работающий аэродром'],'Время новых путешествий −10%'),
  trophy:spec('Трофейная',common(550000),['Трофейный зал','Пьедесталы и парадный вход','Колонны и освещение','Расширенная галерея с знамёнами','Мраморная отделка и дополнительные кубки','Вращающийся главный кубок'],'Дополнительная выручка при продаже товаров на рынке +1%'),
  exchange:spec('Обменная',common(200000),['Обменный пункт','Ступени и монетный стол','Банковские колонны и кассовое окно','Защищённое хранилище и банковские часы','Очередь у кассы и отделка входа','Монетная машина и работающая дверца сейфа'],'При обмене монет на опыт +5% опыта (с округлением вниз)'),
  fisher:spec('Рыбак',common(300000),['Пристань','Удлинённый настил','Швартовка и сушилка сетей','Рыбный цех и разделочный стол','Моторная лодка с кабиной','Рабочая лебёдка с подъёмом сети'],'Зарплата рыбака −10%'),
  security:spec('Охрана',common(400000),['Пост охраны','Защитная ограда','Шлагбаум','Наблюдательная башня','Камеры наблюдения','Анимированные камеры и шлагбаум'],'Время новых патрулей −10%'),
  computer:spec('Компьютерный центр',common(450000),['Старый центр','Козырёк, вход и дополнительные рабочие места','Охлаждение и серверные стойки','Расширенный центр и операторские мониторы','Солнечные панели и кабельные каналы','Работающая серверная с индикаторами'],'Время новых вычислительных проектов −10%'),
  house:spec('Дом',common(300000),['Обычный двор','Дорожка','Фонари','Цветники','Терраса','Фонтан и ухоженный двор'],'Стоимость дальнейших улучшений самого дома −5%'),
  garage:spec('Ангар',common(350000),['Ангар','Подъезд','Прожекторы','Инструментальный пост','Ремонтная площадка','Автоматизированный пост'],'Стоимость улучшений оборудования ангара −10%')
 });
 const MAX=5,BED_PRICE=10000;
 // Use the server's UTC+4 calendar, anchored to a monotonic browser clock.
 let dailyAnchor=null;
 function dailyNow(){if(!dailyAnchor){dailyAnchor={at:Number(root.__TANKFARM_ONLINE__?.serverNow)||Date.now(),perf:root.performance?.now()??0}}return dailyAnchor.at+((root.performance?.now()??0)-dailyAnchor.perf)}
 root.addEventListener?.('tankfarm:daily-visit',e=>{if(Number.isFinite(e.detail?.serverNow))dailyAnchor={at:e.detail.serverNow,perf:root.performance?.now()??0}});
 function dailyBonus(farm,key,ms=dailyNow()){
  const simulated=root.__TANKFARM_DEV_ALLOWED__===true&&root.location?.hostname==='tankfarm-staging.cvote3.workers.dev'&&root.tankFarmSyncIsSandbox?.()===true?root.TFDailyVisit?.activeTestReward?.(farm):null;
  if(simulated)return simulated.kind==='buff'&&simulated.effect===key?Number(simulated.amount)||0:0;
  const day=new Date(ms+4*3600000).toISOString().slice(0,10),state=farm?.dailyVisit,r=state?.rewards?.[day];return state?.lastDay===day&&r?.kind==='buff'&&r.effect===key?Number(r.amount)||0:0}
 function dailyDiscount(farm,kind,n){const key={garage:'hangar',house:'house',market:'market'}[kind],rate=key?dailyBonus(farm,key):0;return Math.max(0,Math.round(n*(1-rate/100)))}
 function tilled(farm,key){return !!farm.tilled?.[key]||(key.startsWith('c')&&dailyBonus(farm,'field')>0)}
 
 const clamped=v=>Math.max(0,Math.min(MAX,Math.floor(Number(v)||0)));
 function level(farm,kind){if(kind==='well')return Math.max(1,Math.min(100,Math.floor(Number(farm.wellLevel)||1)));return clamped(kind==='field'?farm.tf2FieldLevel:farm.tf2ZoneLevels?.[kind]);}
 function enabled(farm,kind){return level(farm,kind)===(kind==='well'?100:MAX);}
 // The temporary five-stage well is removed; return coins paid for those stages once.
 function restoreWell(farm){if(!farm.tf2ZoneLevels||!Object.hasOwn(farm.tf2ZoneLevels,'well'))return 0;const lv=clamped(farm.tf2ZoneLevels.well),refund=200000*lv*(lv+1)/2;delete farm.tf2ZoneLevels.well;if(Number.isFinite(farm.coins))farm.coins+=refund;return refund;}
 function summary(farm,kind){const s=specs[kind];if(!s)return null;const lv=level(farm,kind);return {level:lv,max:MAX,coins:farm.coins,nextCost:s.costs[lv]==null?null:dailyDiscount(farm,kind,s.costs[lv]),stages:s.stages,bonus:s.bonus,name:s.name,machines:!!farm.cultivatorBought&&!!farm.seederBought};}
 function upgrade(farm,kind,unlocked){const s=summary(farm,kind);if(!s||!unlocked)return {ok:false,error:'Постройка недоступна'};if(s.level>=MAX)return {ok:false,error:'Максимальный уровень'};if(kind==='field'&&s.level===2&&!s.machines)return {ok:false,error:'Купите культиватор и сеялку'};if(!Number.isFinite(farm.coins)||farm.coins<s.nextCost)return {ok:false,error:'Не хватает монет'};farm.coins-=s.nextCost;if(kind==='field')farm.tf2FieldLevel=s.level+1;else (farm.tf2ZoneLevels??={})[kind]=s.level+1;return {ok:true,level:s.level+1};}
 function improved(farm,index){return Number.isInteger(index)&&index>=0&&index<farm.plots.length&&enabled(farm,'field')&&farm.tf2ImprovedBeds?.[index]===true;}
 function replaceBed(farm,index){if(!enabled(farm,'field'))return {ok:false,error:'Требуется 5 уровень поля'};if(!Number.isInteger(index)||index<0||index>=farm.plots.length)return {ok:false,error:'Сначала купите обычную грядку'};if(improved(farm,index))return {ok:false,error:'Грядка уже улучшена'};if(farm.plots[index])return {ok:false,error:'Сначала соберите урожай'};if(!Number.isFinite(farm.coins)||farm.coins<BED_PRICE)return {ok:false,error:'Не хватает монет'};farm.coins-=BED_PRICE;(farm.tf2ImprovedBeds??={})[index]=true;return {ok:true};}
 function duration(farm,kind,ms){return Math.max(1,Math.round(ms*(enabled(farm,kind)?.9:1)));}
 function cropDuration(farm,index,ms){return Math.max(1,Math.round(ms*(improved(farm,index)?.9:1)));}
 function crop(farm,index,seed,now,ms){const duration=cropDuration(farm,index,ms);return {i:seed,start:now,end:now+duration,duration};}
 function discount(farm,kind,n,rate=.1){return dailyDiscount(farm,kind,Math.max(0,Math.round(n*(enabled(farm,kind)?1-rate:1))));}
 function marketRevenue(farm,n){return Math.round(n*(enabled(farm,'market')?1.05:1)*(enabled(farm,'trophy')?1.01:1));}
 function exchangeXp(farm,n){return Math.floor(n*(dailyBonus(farm,'exchange')||1)*(enabled(farm,'exchange')?1.05:1));}
 root.TF2Progression=Object.freeze({specs,MAX,BED_PRICE,level,enabled,restoreWell,summary,upgrade,improved,replaceBed,duration,cropDuration,crop,discount,marketRevenue,exchangeXp,dailyNow,dailyBonus,dailyDiscount,tilled});
})(globalThis);
