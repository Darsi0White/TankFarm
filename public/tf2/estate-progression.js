/* Persistent estate improvement rules. No state lives outside farm saves. */
(function(root){
 'use strict';
 const spec=(name,costs,stages,bonus)=>Object.freeze({name,costs:Object.freeze(costs),stages:Object.freeze(stages),bonus});
 const common=(base)=>[base,base*2,base*3,base*4,base*5];
 const specs=Object.freeze({
  field:spec('Поле',[100000,200000,300000,400000,500000],['Земляные грядки','Деревянные бортики и ограда','Каменная обкладка и насос','Трактор и капельное орошение','Приподнятые грядки и тепличное хозяйство','Премиальное поле и магазин удобренных грядок'],'Замена отдельной грядки за 10 000 монет: время роста любой культуры −10% только на ней.'),
  garden:spec('Сад',[1000000,1400000,1700000,2100000,2600000],['Обычный сад','Мощёные дорожки','Орошение и кадки','Перголы','Теплица','Автоматический полив'],'Время роста новых посадок −10%'),
  market:spec('Рынок',[500000,1000000,1500000,2000000,2500000],['Торговые прилавки','Склад припасов','Новый торговый ряд','Мощёная площадь','Крытая галерея','Автоматизированная торговая зона'],'Выручка от продажи товаров на рынке +5%'),
  animal:spec('Животные',[1000000,1500000,2000000,2500000,3000000],['Обычный загон','Припасы','Кормушки','Сараи','Крытый навес','Автоматические кормушки'],'Время новых циклов производства животных −10%'),
  pond:spec('Акваферма',common(250000),['Бассейны','Дорожки','Освещение','Фильтры','Насосная станция','Система аэрации'],'Время новых циклов водных животных −10%'),
  factory:spec('Производство',common(400000),['Мастерская','Подъездная площадка','Освещение','Склад сырья','Новая линия','Автоматический конвейер'],'Время новых производственных заказов −10%'),
  mine:spec('Шахта',common(450000),['Штольня','Дорожка и ограждение','Прожекторы','Подъёмная рама','Сортировочная площадка','Механический подъёмник'],'Время новых спусков −10%'),
  dig:spec('Раскопки',common(500000),['Полевой лагерь','Тропы','Фонари','Стеллажи','Лабораторный шатёр','Сканер находок'],'Время новых экспедиций раскопок −10%'),
  collection:spec('Коллекции',common(350000),['Библиотека','Каменная площадка','Фонари','Архив','Витрины','Подсвеченный музейный архив'],'Выручка от продажи повторных находок +10%'),
  travel:spec('Путешествия',common(600000),['Аэродром','Мощёный подход','Огни края полосы','Диспетчерский пост','Обслуживание самолётов','Вращающийся радар'],'Время новых путешествий −10%'),
  trophy:spec('Трофейная',common(550000),['Трофейный зал','Парадная дорожка','Подсветка','Витрины','Мраморная галерея','Вращающаяся экспозиция'],'Дополнительная выручка при продаже товаров на рынке +1%'),
  exchange:spec('Обменная',common(200000),['Обменный пункт','Мощение','Фонари','Касса','Защищённое хранилище','Автоматическая касса'],'При обмене монет на опыт +5% опыта (с округлением вниз)'),
  well:spec('Колодец',common(200000),['Обычный колодец','Каменная площадка','Фонари','Водосборный резервуар','Насос','Вращающееся колесо'],'Возврат при удачном броске +5%; шанс и ставки не меняются'),
  fisher:spec('Рыбак',common(300000),['Пристань','Настил','Огни','Склад снастей','Причальный кран','Механизированная пристань'],'Зарплата рыбака −10%'),
  security:spec('Охрана',common(400000),['Пост охраны','Защищённая площадка','Прожекторы','КПП','Наблюдательная башня','Радар наблюдения'],'Время новых патрулей −10%'),
  computer:spec('Компьютерный центр',common(450000),['Старый центр','Площадка','Освещение','Серверные стойки','Охлаждение','Активный вычислительный модуль'],'Время новых вычислительных проектов −10%'),
  house:spec('Дом',common(300000),['Обычный двор','Дорожка','Фонари','Цветники','Терраса','Фонтан и ухоженный двор'],'Стоимость дальнейших улучшений самого дома −5%'),
  garage:spec('Ангар',common(350000),['Ангар','Подъезд','Прожекторы','Инструментальный пост','Ремонтная площадка','Автоматизированный пост'],'Стоимость улучшений оборудования ангара −10%')
 });
 const MAX=5,BED_PRICE=10000;
 const clamped=v=>Math.max(0,Math.min(MAX,Math.floor(Number(v)||0)));
 function level(farm,kind){return clamped(kind==='field'?farm.tf2FieldLevel:farm.tf2ZoneLevels?.[kind]);}
 function enabled(farm,kind){return level(farm,kind)===MAX;}
 function summary(farm,kind){const s=specs[kind];if(!s)return null;const lv=level(farm,kind);return {level:lv,max:MAX,coins:farm.coins,nextCost:s.costs[lv]??null,stages:s.stages,bonus:s.bonus,name:s.name,machines:!!farm.cultivatorBought&&!!farm.seederBought};}
 function upgrade(farm,kind,unlocked){const s=summary(farm,kind);if(!s||!unlocked)return {ok:false,error:'Постройка недоступна'};if(s.level>=MAX)return {ok:false,error:'Максимальный уровень'};if(kind==='field'&&s.level===2&&!s.machines)return {ok:false,error:'Купите культиватор и сеялку'};if(!Number.isFinite(farm.coins)||farm.coins<s.nextCost)return {ok:false,error:'Не хватает монет'};farm.coins-=s.nextCost;if(kind==='field')farm.tf2FieldLevel=s.level+1;else (farm.tf2ZoneLevels??={})[kind]=s.level+1;return {ok:true,level:s.level+1};}
 function improved(farm,index){return Number.isInteger(index)&&index>=0&&index<farm.plots.length&&enabled(farm,'field')&&farm.tf2ImprovedBeds?.[index]===true;}
 function replaceBed(farm,index){if(!enabled(farm,'field'))return {ok:false,error:'Требуется 5 уровень поля'};if(!Number.isInteger(index)||index<0||index>=farm.plots.length)return {ok:false,error:'Сначала купите обычную грядку'};if(improved(farm,index))return {ok:false,error:'Грядка уже улучшена'};if(farm.plots[index])return {ok:false,error:'Сначала соберите урожай'};if(!Number.isFinite(farm.coins)||farm.coins<BED_PRICE)return {ok:false,error:'Не хватает монет'};farm.coins-=BED_PRICE;(farm.tf2ImprovedBeds??={})[index]=true;return {ok:true};}
 function duration(farm,kind,ms){return Math.max(1,Math.round(ms*(enabled(farm,kind)?.9:1)));}
 function cropDuration(farm,index,ms){return Math.max(1,Math.round(ms*(improved(farm,index)?.9:1)));}
 function crop(farm,index,seed,now,ms){const duration=cropDuration(farm,index,ms);return {i:seed,start:now,end:now+duration,duration};}
 function discount(farm,kind,n,rate=.1){return Math.max(0,Math.round(n*(enabled(farm,kind)?1-rate:1)));}
 function marketRevenue(farm,n){return Math.round(n*(enabled(farm,'market')?1.05:1)*(enabled(farm,'trophy')?1.01:1));}
 function exchangeXp(farm,n){return Math.floor(n*(enabled(farm,'exchange')?1.05:1));}
 root.TF2Progression=Object.freeze({specs,MAX,BED_PRICE,level,enabled,summary,upgrade,improved,replaceBed,duration,cropDuration,crop,discount,marketRevenue,exchangeXp});
})(globalThis);
