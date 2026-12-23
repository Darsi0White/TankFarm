/* Fictional point-and-click investigations; solve by comparing testimonies and examining physical clues. */
export const DETECTIVE_LEVEL=400;
const obj=(id,n,kind,x,z,desc,detail,clue=true)=>({id,n,kind,x,z,desc,detail,clue});
export const CASES=[
 {id:'night',title:'Последняя смена',unlock:400,reward:4000,brief:'Хранителя музея нашли погибшим после закрытия. Причина и обстоятельства устанавливаются экспертами. Твоя задача — выяснить, кто оказался причастен к происшествию, и собрать доказательства. Три человека утверждают, что ушли до полуночи.',
 rooms:[
 {n:'Кабинет хранителя',theme:'office',objects:[
 obj('note','Сверток на столе','paper',-.72,-.05,'Записка с пометками хранителя.','Хранитель назначил встречу с Павлом в 22:15. В записке: «Сверить недостачу, вызвать комиссию».'),
 obj('clock','Часы','clock',1.45,-1.27,'Стрелки заснули на 22:20.','Батарея вынута, на задней стороне свежая пыль. Часы не подтверждают время происшествия.'),
 obj('safe','Сейф','safe',-1.6,-1.45,'Сейф закрыт.','Дверца не повреждена, коллекции на месте.',false),
 obj('folder','Папка документов','folder',.58,-.16,'Инвентарная отчётность.','В оригинале учёта отсутствуют три экспоната; последним их принимал Павел.'),
 obj('cup','Чашка','cup',.0,.22,'Чашка на столе.','Экспертная проверка не дала относящихся к делу результатов.',false)]},
 {n:'Коридор и пост охраны',theme:'hall',objects:[
 obj('log','Журнал доступа','folder',-1.05,-.38,'Записи электронных пропусков.','Пропуск Павла вышел в 22:36. Марина — 21:48, Антон — 21:56.'),
 obj('camera','Камера наблюдения','camera',1.80,-1.60,'Сохранённый фрагмент записи.','На кадре 22:19 хранитель и Павел входят в кабинет. В 22:36 Павел выходит один.'),
 obj('ticket','Билет трамвая','paper',.8,.85,'Билет возле скамьи.','Антон оплатил проезд в 22:05. Маршрут идёт от музея.'),
 obj('plant','Цветочный горшок','plant',-2,-1.35,'Обычное растение.','Никаких следов, связанных с делом.',false)]},
 {n:'Реставрационная',theme:'workshop',objects:[
 obj('receipt','Квитанция','paper',-.62,-.3,'Копия документа, оставленного на верстаке.','Марина находилась в другом учреждении с 22:07; подпись и отметка времени подтверждены.'),
 obj('audio','Диктофон','recorder',.48,-.17,'Запись разговора для инвентаризации.','На записи Павел признаёт, что скрывал недостачу, и подтверждает конфликт с хранителем.'),
 obj('brush','Кисти','tools',1.75,-.9,'Реставрационные инструменты.','Сверены с ведомостью, к делу не относятся.',false)]}
 ],
 suspects:[{id:'pavel',n:'Павел · заведующий фондом',say:'Я покинул музей в 21:50. С хранителем вечером не встречался.',contradict:'log',reply:'Да, я вернулся к хранителю. Он обнаружил недостачу. Мой первоначальный рассказ был ложным.'},
 {id:'marina',n:'Марина · реставратор',say:'В 22:07 я была на встрече в другом учреждении. Хранителя в тот вечер не видела.',contradict:'receipt',reply:'Квитанция подтверждает время и место встречи.'},
 {id:'anton',n:'Антон · сотрудник охраны',say:'В 21:56 закончил смену и ушёл к трамваю.',contradict:'ticket',reply:'Да, билет принадлежит мне; я уехал в 22:05.'}],
 required:['note','folder','log','camera','audio'],culprit:'pavel',reason:'Скрытая недостача и ложное алиби',reasons:['Случайная ссора из-за графика','Скрытая недостача и ложное алиби','Ошибка показаний часов'],verdict:'Павел дал ложное алиби. Показания, документы и запись дают основание передать материалы следствию. Окончательный судебный вывод остаётся за судом.'},
 {id:'exhibit',title:'Исчезнувший экспонат',unlock:450,reward:5000,brief:'Из закрытой витрины исчез старинный компас. Витрина не разбита, ключи находились у сотрудников. Установи, кто забрал экспонат.',
 rooms:[{n:'Выставочный зал',theme:'gallery',objects:[
 obj('display','Пустая витрина','case',-.60,-.18,'Замок и подставка.','Замок открыт штатным ключом. На подставке нет повреждений.'),
 obj('label','Бирка экспоната','paper',.53,.28,'Откреплённая карточка.','Инвентарный номер К-217, уникальная метка корпуса.'),
 obj('photo','Фотография витрины','frame',1.67,-1.58,'Снимок открытия выставки.','Экспонат на месте в 18:20.',false)]},
 {n:'Комната персонала',theme:'office',objects:[
 obj('keys','Журнал ключей','folder',-.65,-.25,'Список выдачи ключей.','Ключ от витрины выдан Денису в 18:40, возвращён 19:25.'),
 obj('chat','Записка курьеру','paper',.55,-.1,'Запланированная передача.','Денис просил забрать пакет с номером К-217 после 19:00.'),
 obj('bag','Сумка сотрудника','bag',1.65,.73,'Сумка на полу.','Внутри только личные вещи.',false)]},
 {n:'Склад посылок',theme:'workshop',objects:[
 obj('parcel','Коробка без маркировки','parcel',-.53,-.30,'Посылка в ожидании отправки.','Внутри найден компас с меткой К-217. Отправитель — Денис.'),
 obj('manifest','Реестр отправлений','folder',.55,-.15,'Документ курьерской службы.','Посылку принял склад в 19:12 за подписью Дениса.'),
 obj('tools','Инструменты','tools',1.9,-1.08,'Починка упаковок.','Ничего подозрительного.',false)]}],
 suspects:[{id:'denis',n:'Денис · экскурсовод',say:'Я не брал ключ и не отправлял посылок.',contradict:'keys',reply:'Я брал ключ, но не хотел об этом говорить.'},{id:'vera',n:'Вера · смотритель',say:'Ключи фиксируются в журнале. Я в тот вечер не брала ключ.',contradict:'keys',reply:'Реестр подтверждает мои слова.'},{id:'oleg',n:'Олег · курьер',say:'Принял обычную закрытую коробку, не знал содержимого.',contradict:'manifest',reply:'Это действительно отправление Дениса.'}],
 required:['display','label','keys','chat','parcel','manifest'],culprit:'denis',reason:'Ключ и опознанный экспонат в его посылке',reasons:['Ключ и опознанный экспонат в его посылке','Подозрительная сумка','Пустая витрина сама по себе'],verdict:'Витрина открыта ключом Дениса, а компас с уникальной меткой найден в его отправлении. Материалы переданы администрации и следствию.'},
 {id:'signal',title:'Сбой на станции',unlock:550,reward:6000,brief:'В ночь перед важным рейсом система диспетчерской перестала получать данные. Никто не пострадал, однако доставка остановилась. Найди, кто внёс неразрешённое изменение.',
 rooms:[{n:'Диспетчерская',theme:'hall',objects:[
 obj('screen','Терминал','monitor',-.68,-.22,'Журнал электронных событий.','Журнал показывает изменение под учётной записью Тимура в 19:32.'),
 obj('shift','График смен','folder',.53,-.2,'Смены персонала.','Тимур отвечал за терминал с 19:00 до 20:00.'),
 obj('clock','Настенные часы','clock',1.7,-1.55,'Время на стене.','Идут верно, но не подтверждают причастность.',false)]},
 {n:'Комната инженеров',theme:'workshop',objects:[
 obj('ticket','Заявка на изменение','paper',-.66,-.2,'Заявка без одобрения.','Инженер отклонил заявку Тимура; её содержание совпадает с зарегистрированным изменением.'),
 obj('badge','Пропуск','badge',.50,-.15,'Запасной пропуск в ящике.','Пропуск принадлежит Алисе, в эту смену не использовался.',false),
 obj('backup','Служебный архив','recorder',1.70,-.82,'Копия отчёта.','Архив содержит подтверждение, что остальные учётные записи не работали в этот период.') ]},
 {n:'Кабинет начальника',theme:'office',objects:[
 obj('letter','Письмо','paper',-.64,-.25,'Черновик служебного письма.','Тимур написал о намерении самостоятельно внести ранее отклонённое изменение.'),
 obj('audit','Отчёт ревизии','folder',.55,-.2,'Заключение проверки.','Ревизия связывает сбой именно с изменением в 19:32 и подтверждает отсутствие аппаратной поломки.'),
 obj('cup','Кружка','cup',1.72,-.8,'Кружка на тумбе.','Не относится к сбою.',false)]}],
 suspects:[{id:'timur',n:'Тимур · диспетчер',say:'Я не работал за этим терминалом в момент сбоя.',contradict:'screen',reply:'Запись моя. Я внёс изменение, не дождавшись согласования.'},{id:'alisa',n:'Алиса · инженер',say:'Я запретила изменение до проверки.',contradict:'ticket',reply:'В заявке есть моя отметка об отказе.'},{id:'ivan',n:'Иван · начальник смены',say:'Аппаратура была исправна, я вызвал проверку.',contradict:'audit',reply:'Отчёт подтверждает, что аппаратного дефекта не было.'}],
 required:['screen','shift','ticket','backup','letter','audit'],culprit:'timur',reason:'Несогласованное изменение, подтверждённое ревизией',reasons:['Поломка оборудования','Несогласованное изменение, подтверждённое ревизией','Запасной пропуск инженера'],verdict:'Зафиксированное несогласованное изменение Тимура стало причиной сбоя. Восстановление работы и служебное разбирательство назначены.'}
];
export const evidenceOf=c=>c.rooms.flatMap(r=>r.objects).filter(o=>o.clue);
export function initCase(s,id){s.cases??={};let p=s.cases[id]??={found:[],examined:[],interviewed:[],challenged:[],solved:false,attempts:0};for(let k of ['found','examined','interviewed','challenged'])p[k]??=[];return p}
export function collect(p,o){if(p.found.includes(o.id))return false;p.found.push(o.id);return true}
export function inspect(p,o){if(!p.found.includes(o.id))return false;if(!p.examined.includes(o.id))p.examined.push(o.id);return true}
export function question(p,id){if(!p.interviewed.includes(id))p.interviewed.push(id)}
export function challenge(p,s,id){if(!p.interviewed.includes(s.id)||!p.examined.includes(id)||id!==s.contradict)return false;if(!p.challenged.includes(s.id))p.challenged.push(s.id);return true}
export function judge(p,c,suspect,reason,chosen){if(p.solved)return {ok:false,why:'Дело уже завершено.'};if(p.interviewed.length<c.suspects.length)return {ok:false,why:'Сначала выслушай всех свидетелей.'};if(!p.challenged.includes(c.culprit))return {ok:false,why:'Сопоставь противоречивые показания с уликами.'};if(!c.required.every(id=>p.examined.includes(id)))return {ok:false,why:'В деле ещё не все ключевые улики исследованы.'};p.attempts++;if(suspect!==c.culprit||reason!==c.reason||!c.required.every(id=>chosen.includes(id)))return {ok:false,why:'Вывод не подкреплён совокупностью доказательств. Перепроверь материалы.'};p.solved=true;return {ok:true,why:c.verdict}}

/* Permanent storyline cases above never change. Every Monday a new deterministic
   case is issued in the same UTC+4 calendar as the estate events. */
export const BUREAU_TIERS=[
 {name:'Частный сыщик',desc:'Уютный кабинет, стол, настольная папка и книжный шкаф.',cost:0,solved:0},
 {name:'Детективное агентство',desc:'Приёмная для посетителей и металлический архив.',cost:280000,solved:1},
 {name:'Бюро расследований',desc:'Отдельная зона для допросов и расширенный корпус.',cost:760000,solved:3},
 {name:'Экспертный центр',desc:'Криминалистическое оборудование и лабораторное крыло.',cost:1850000,solved:6},
 {name:'Центр аналитики',desc:'Стена цифровых экранов и современные рабочие места.',cost:4300000,solved:10},
 {name:'Академия расследований',desc:'Большой комплекс со стеклянным атриумом и представительским залом.',cost:9800000,solved:16}
];
export const bureauLevel=s=>Math.min(BUREAU_TIERS.length,Math.max(1,Math.floor(Number(s?.level)||1)));
export const solvedCount=s=>Object.values(s?.cases||{}).filter(x=>x?.solved===true).length;
export function upgradeBureau(farm){const s=farm.detective??={},lv=bureauLevel(s),next=BUREAU_TIERS[lv];if(!next||solvedCount(s)<next.solved||!Number.isFinite(farm.coins)||farm.coins<next.cost)return false;farm.coins-=next.cost;s.level=lv+1;return true}

export const WEEKLY_COIN_LIMIT=10000;
export const WEEK_MS=7*24*60*60*1000;
export const WEEK_EPOCH=Date.parse('2026-12-21T00:00:00+04:00');
export const currentWeek=(ms=Date.now())=>Math.max(0,Math.floor((Number(ms)-WEEK_EPOCH)/WEEK_MS));
export const weekDate=w=>new Date(WEEK_EPOCH+w*WEEK_MS+4*3600000).toISOString().slice(0,10);
export const nextWeekAt=(ms=Date.now())=>WEEK_EPOCH+(currentWeek(ms)+1)*WEEK_MS;
// All paid cases share the budget of the week of completion, not the week of issue.
// Historical ledgers persist so opening archived cases or changing the preview date
// cannot reset a previously used week's budget.
export function rewardBudget(s,ms=Date.now()){
 const week=currentWeek(ms),raw=Number(s?.rewardWeeks?.[String(week)]??0);
 const earned=Number.isFinite(raw)?Math.min(WEEKLY_COIN_LIMIT,Math.max(0,Math.floor(raw))):0;
 return {week,limit:WEEKLY_COIN_LIMIT,earned,remaining:WEEKLY_COIN_LIMIT-earned}
}
export function caseReward(s,c,ms=Date.now()){
 if(s?.cases?.[c.id]?.solved)return 0;
 const nominal=Number(c.reward);
 return Number.isFinite(nominal)?Math.min(Math.max(0,Math.floor(nominal)),rewardBudget(s,ms).remaining):0
}
export function submitConclusion(farm,c,suspect,reason,chosen,ms=Date.now()){
 if(!Number.isFinite(farm.coins)||!Number.isFinite(ms))return {ok:false,why:'Не удалось определить баланс или дату. Попробуй снова.'};
 const s=farm.detective??={},p=initCase(s,c.id);
 const budget=rewardBudget(s,ms),paid=caseReward(s,c,ms);
 const result=judge(p,c,suspect,reason,chosen);
 if(!result.ok)return result;
 if(!s.rewardWeeks||typeof s.rewardWeeks!=='object'||Array.isArray(s.rewardWeeks))s.rewardWeeks={};
 s.rewardWeeks[String(budget.week)]=budget.earned+paid;
 p.rewardPaid=paid;p.rewardWeek=budget.week;
 farm.coins+=paid;
 return {...result,paid,remaining:budget.remaining-paid}
}
const stories=[
 // Each storyline has a distinct location, objective, forensic objects and explanation.
 {title:'Пропажа в оранжерее',kind:'lost',place:'Оранжерея',archive:'Кабинет ботаника',third:'Склад коллекций',item:'редкий образец орхидеи',label:'О-17',roles:['садовник','куратор коллекции','кладовщик'],brief:'Один из редких образцов исчез перед выставкой. Нужно установить, кто перенёс растение без разрешения.',reason:'Несогласованное перемещение образца с совпадающей маркировкой',alt:['Пересортица при поливе','Ошибка при подсчёте растений'],motive:'В служебной записке указано намерение скрыть образец до окончания проверки.'},
 {title:'Письмо из архива',kind:'records',place:'Городской архив',archive:'Комната регистрации',third:'Кабинет ревизора',item:'реестр земельных участков',label:'А-421',roles:['архивариус','секретарь','ревизор'],brief:'В архиве обнаружили две версии одного реестра. Определите, кто подменил запись.',reason:'Подмена заверенной записи с подтверждённым журналом редактирования',alt:['Ошибка сканера','Устаревшая копия по случайности'],motive:'В черновике содержится просьба скрыть исходную запись перед комиссией.'},
 {title:'Погасший маяк',kind:'system',place:'Диспетчерская маяка',archive:'Мастерская',third:'Комната связи',item:'контрольная программа освещения',label:'М-09',roles:['дежурный','техник','оператор связи'],brief:'Автоматическое освещение остановилось, но резервная система сработала. Выясните причину сбоя.',reason:'Неподтверждённое изменение программы, установленное журналом',alt:['Неисправность ламп','Сбой поставки электричества'],motive:'В заявке указано намерение изменить расписание до проверки.'},
 {title:'Следы в мастерской',kind:'lost',place:'Ювелирная мастерская',archive:'Комната приёма заказов',third:'Склад изделий',item:'заказанная брошь',label:'Ю-53',roles:['мастер','приёмщик','сотрудник склада'],brief:'Готовое украшение исчезло из запертой зоны хранения. Установите его местонахождение и причастность.',reason:'Предмет с уникальной меткой найден в зарегистрированной передаче',alt:['Ошибочное изготовление заказа','Поломка замка'],motive:'Служебное письмо предлагает отложить выдачу заказа и скрыть перемещение.'},
 {title:'Фальшивый билет',kind:'records',place:'Билетная касса',archive:'Администрация вокзала',third:'Проверочная служба',item:'отчёт о возврате билетов',label:'Б-71',roles:['кассир','администратор','контролёр'],brief:'Суммы возвратов в двух отчетах не совпадают. Найдите источник расхождения.',reason:'Подменённый документ, связанный с редактором и оригиналом',alt:['Неверный тариф','Сбой печатающего устройства'],motive:'В черновике содержится требование скрыть необоснованный возврат.'},
 {title:'Тишина в телестудии',kind:'system',place:'Аппаратная студии',archive:'Монтажная',third:'Кабинет продюсера',item:'профиль обработки звука',label:'Т-32',roles:['звукорежиссёр','монтажёр','оператор'],brief:'Запись важного выпуска оказалась без звука. Аппаратура прошла проверку. Найдите причину.',reason:'Несогласованная смена профиля и подтверждение из архива системы',alt:['Неисправный микрофон','Повреждение кабеля'],motive:'В черновике указано намерение самостоятельно заменить утверждённый профиль.'},
 {title:'Секрет старой библиотеки',kind:'lost',place:'Редкий фонд библиотеки',archive:'Читальный зал',third:'Пункт выдачи',item:'рукопись в кожаном переплёте',label:'Р-115',roles:['библиотекарь','хранитель фонда','сотрудник выдачи'],brief:'Уникальная рукопись исчезла из фонда. Нужно проследить её путь и проверить показания.',reason:'Рукопись опознана и связана с неразрешённой выдачей',alt:['Неверная полка','Ошибка каталога'],motive:'В записке предлагается вынести рукопись до регистрации запроса.'},
 {title:'Загадка выставочной сметы',kind:'records',place:'Выставочный павильон',archive:'Бухгалтерия',third:'Кабинет подрядчика',item:'смета монтажных работ',label:'С-94',roles:['организатор','бухгалтер','технический специалист'],brief:'После сдачи павильона появилась завышенная смета. Выясните, где её изменили.',reason:'Несогласованная редакция сметы подтверждена оригиналом и журналом',alt:['Рост цен поставщика','Дополнительные работы по договору'],motive:'В черновике указано намерение заменить уже подписанную смету.'},
 {title:'Застывшее табло',kind:'system',place:'Зал отправлений',archive:'Узел управления',third:'Сервисный пост',item:'расписание электронного табло',label:'Э-64',roles:['оператор','системный инженер','начальник смены'],brief:'Табло перестало обновляться, хотя данные приходят в систему. Найдите причину.',reason:'Изменение неподтверждённой версии конфигурации, найденное при проверке',alt:['Утерянные данные перевозок','Случайное отключение дисплея'],motive:'Заявка описывает изменение, которое не прошло согласование.'},
 {title:'Дело о янтарной печати',kind:'lost',place:'Зал коллекционеров',archive:'Кабинет оценщика',third:'Комната упаковки',item:'старинная янтарная печать',label:'Я-28',roles:['оценщик','распорядитель','упаковщик'],brief:'Перед возвращением владельцу печать исчезла из витрины. Найдите, кто её переместил.',reason:'Метка предмета совпала с реестром неразрешённой передачи',alt:['Обнаружилась другая подлинность','Ошибочная оценка стоимости'],motive:'Письмо содержит просьбу отложить возврат до скрытой проверки.'},
 {title:'Подложный акт приёмки',kind:'records',place:'Строительный офис',archive:'Прорабская',third:'Комната контроля',item:'акт приёмки здания',label:'П-38',roles:['прораб','секретарь','инженер контроля'],brief:'Обнаружен акт, подписанный до завершения работ. Нужно найти источник подмены.',reason:'Подмена проекта акта подтверждена журналом и исходным экземпляром',alt:['Перепутанные даты','Законное досрочное завершение'],motive:'В черновике предложено скрыть замечания комиссии.'},
 {title:'Неожиданная остановка',kind:'system',place:'Цех упаковки',archive:'Кабинет инженеров',third:'Пульт управления',item:'параметры линии упаковки',label:'У-83',roles:['наладчик','оператор линии','инженер'],brief:'Линия безопасно остановилась после смены настроек. Установите, что произошло.',reason:'Сбой связан с изменением параметров, не разрешённым служебной проверкой',alt:['Нехватка упаковки','Механический дефект'],motive:'Заявка содержит параметры, которые просили не менять до испытаний.'}
];
const namePool=['Алексей','Лидия','Роман','Наталья','Виктор','Софья','Илья','Кира','Михаил','Ольга','Артём','Елена','Валерий','Анна','Никита','Дарья','Сергей','Ирина'];
const rng=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function shuffled(arr,r){let out=[...arr];for(let i=out.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
export function weeklyCase(w){
 if(!Number.isSafeInteger(w)||w<0)return null;
 const story=stories[w%stories.length],r=rng((Math.imul(w+1,0x9e3779b9))>>>0),names=shuffled(namePool,r).slice(0,3),who=Math.floor(r()*3),other=[0,1,2].filter(i=>i!==who),actor=names[who],a=names[other[0]],b=names[other[1]],code=story.label+'-'+(100+Math.floor(r()*899)),lost=story.kind==='lost',records=story.kind==='records',system=story.kind==='system';
 const t=story.item, action=lost?'передача предмета':records?'изменение документа':'изменение параметров';
 const initial=lost?'Осмотр места хранения':records?'Исходный экземпляр':'Служебный терминал',
 kind=lost?'case':records?'folder':'monitor',
 detail1=lost?'Место хранения не повреждено. Предмет изъят штатно.':records?'Подписанный оригинал отличается от проверяемой версии.':'Диагностика исправна: ошибка появилась после изменения конфигурации.';
 const recordName=lost?'Журнал доступа':records?'Журнал редакций':'Журнал изменений',
 proofName=lost?'Реестр передачи':records?'Копия исходной записи':'Архив событий',
 finalName=lost?'Проверенная упаковка':records?'Заключение ревизора':'Отчёт диагностики',
 finalKind=lost?'parcel':records?'folder':'recorder',
 extra=lost?'Идентификатор совпал с предметом, найденным при проверке.':records?'Подлинный экземпляр однозначно отличается от изменённого.':'Проверка воспроизвела сбой именно при зарегистрированной настройке.';
 const make=(id,n,kind,x,z,desc,detail,clue=true)=>obj(id,n,kind,x,z,desc,detail,clue);
 const rooms=[
 {n:story.place,theme:lost?'gallery':records?'office':'hall',objects:[
 make('origin',initial,kind,-.72,-.16,'Первичный осмотр.',detail1),
 make('label','Контрольная метка','paper',.55,-.16,'Идентификатор в учётной карточке.','Контрольный номер: '+code+' · '+t+'.'),
 make('decoy','Личная сумка','bag',1.72,.80,'Обычные вещи сотрудника.','Личные вещи, никакой связи с материалами дела.',false)]},
 {n:story.archive,theme:system?'workshop':'office',objects:[
 make('record',recordName,'folder',-.62,-.22,'Подтверждённые записи доступа.','В системе зарегистрирована '+action+'; владелец подтверждённой учётной записи — '+actor+'. Номер '+code+'.'),
 make('note',system?'Неодобренная заявка':'Черновик служебной записки','paper',.64,-.18,'Согласование отсутствует.',story.motive+' Подпись: '+actor+'.'),
 make('alibi','График сотрудников','folder',-1.70,-1.34,'Независимые отметки работников.',a+' и '+b+' находились в других подразделениях, отметки подтверждены.'),
 make('cup','Кружка','cup',1.74,-1.25,'На столе оставили кружку.','Следы не связаны с обстоятельствами.',false)]},
 {n:story.third,theme:lost?'workshop':system?'hall':'office',objects:[
 make('proof',proofName,system?'recorder':'folder',-.63,-.23,'Контрольный экземпляр из независимого источника.','Номер '+code+'. Документ связывает действие с '+actor+' и подтверждает отсутствие разрешения.'),
 make('audit',finalName,finalKind,.60,-.18,'Окончательная сверка материалов.',extra+' Ревизия подтверждает запись '+code+'.'),
 make('clock','Часы','clock',1.77,-1.43,'Часы показывают текущее время.','Не содержат доказательств, связанных с делом.',false)]}
 ];
 for(let rm of rooms){const positions=shuffled(rm.objects.map(o=>[o.x,o.z]),r);rm.objects.forEach((o,j)=>{[o.x,o.z]=positions[j]});}
 const suspects=names.map((n,i)=>({id:'person'+i,n:n+' · '+story.roles[i],
 say:i===who?'Не имею отношения к записи '+code+'. Ничего в этот день не менялось.':i===other[0]?'Я находился в другом подразделении. Могу подтвердить свою смену.':'Я видел независимый отчёт, но не участвовал в его подготовке.',
 contradict:i===who?'record':i===other[0]?'alibi':'proof',
 reply:i===who?'Да, запись моя. Разрешение на изменение не получено; первое показание было неточным.':i===other[0]?'График подтверждает моё местонахождение.':'Отчёт передан независимой проверкой, его данные можно сверить.'}));
 return {id:'week-'+w,title:story.title,week:w,date:weekDate(w),unlock:DETECTIVE_LEVEL,reward:WEEKLY_COIN_LIMIT,brief:story.brief,rooms,suspects,required:['origin','label','record','note','alibi','proof','audit'],culprit:'person'+who,reason:story.reason,reasons:shuffled([story.reason,...story.alt],r),verdict:'Материалы дела № '+code+' подтверждают вывод о причастности сотрудника «'+actor+'». Обстоятельства зафиксированы, материалы переданы на дальнейшее рассмотрение.'};
}
export function listCases(s,ms=Date.now()){
 const w=currentWeek(ms),weeks=new Set();for(let i=Math.max(0,w-11);i<=w;i++)weeks.add(i);
 for(let id of Object.keys(s?.cases||{})){const m=/^week-(\d+)$/.exec(id);if(m&&Number(m[1])<=w)weeks.add(Number(m[1]))}
 return [...CASES,...[...weeks].sort((a,b)=>b-a).map(weeklyCase).filter(Boolean)]
}
