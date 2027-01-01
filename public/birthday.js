import {BIRTHDAY_DATE,BIRTHDAY_ITEMS,BIRTHDAY_NICK,grantBirthday} from './birthday-engine.js';
import {paintBirthdayCamo} from './tf2/birthday-camo.js';
if(window.__TANKFARM_DEV_ALLOWED__===true&&location.hostname==='tankfarm-staging.cvote3.workers.dev'){
 const start=performance.now(),serverStart=Number(window.__TANKFARM_ONLINE__?.serverNow)||Date.now();
 let preview=false,autoShown=false,dialog=null,busy=false,revealed=false;
 const sandbox=()=>!!window.tankFarmSyncIsSandbox?.();
 const now=()=>serverStart+performance.now()-start;
 const owned=()=>!!farm.birthday2027?.claimed;
 const visible=()=>preview&&sandbox()||(!sandbox()&&window.__TF_BIRTHDAY_RECIPIENT__===true&&(now()>=BIRTHDAY_DATE||owned()));
 const equipped=()=>owned()&&farm.hangar2?.birthdayCamo===true;
 const style=document.createElement('style');style.textContent=`
 #tfBirthdayButton{background:linear-gradient(125deg,#563366,#925d71);border:1px solid #e9c987;color:#fff4d6;font-weight:700;white-space:nowrap}
 #tfBirthdayButton[hidden]{display:none}
 #tfBirthdayPreviewBadge{position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:2147483644;padding:7px 12px;border-radius:20px;background:#563366;color:#fff3d4;font:600 12px system-ui;box-shadow:0 2px 12px #0008;pointer-events:none;max-width:90vw;text-align:center}
 #tfBirthdayDialog{width:min(510px,calc(100vw - 24px));max-height:calc(100dvh - 26px);overflow:auto;border:1px solid #d5ab62;border-radius:21px;padding:0;background:#211b30;color:#fff5e3;font:15px/1.53 system-ui;box-shadow:0 25px 100px #000c;box-sizing:border-box}
 #tfBirthdayDialog::backdrop{background:#100c1ae0;backdrop-filter:blur(4px)}
 .tfBirthdayHero{position:relative;padding:26px 26px 20px;text-align:center;background:radial-gradient(ellipse at 50% 12%,#9f668a70,transparent 65%),linear-gradient(145deg,#45305b,#27213e 70%);border-bottom:1px solid #ad8b5970}
 .tfBirthdayHero .gift{font-size:52px;line-height:1.1;filter:drop-shadow(0 6px 12px #f6c47161)}
 .tfBirthdayHero h2{color:#ffe0a2;font-size:clamp(24px,6vw,33px);line-height:1.12;margin:10px 0 4px;letter-spacing:-.03em}
 .tfBirthdayHero small{color:#dbbf9c}
 .tfBirthdayClose{position:absolute;right:9px;top:9px;min-width:38px;min-height:38px;border-radius:50%;border:1px solid #ffffff3d;background:#211b30;color:#fff}
 .tfBirthdayBody{padding:21px 23px 24px}
 .tfBirthdayBody p{margin:0 0 12px}
 .tfBirthdayRewards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:12px 0}
 .tfBirthdayReward{padding:8px;border-radius:8px;background:#ffffff09;border:1px solid #e4c2832b;display:flex;align-items:center;gap:6px;min-width:0}
 .tfBirthdayReward strong{margin-left:auto;color:#f5d596;white-space:nowrap}
 .tfBirthdaySkin{border:1px solid #c6a15f;border-radius:11px;overflow:hidden;background:#362444;margin:14px 0}
 .tfBirthdaySkin canvas{display:block;width:100%;height:84px;object-fit:cover}
 .tfBirthdaySkin div{padding:10px 13px;color:#ffe0a2;font-weight:700}
 .tfBirthdayCTA{width:100%;color:#25162b;background:linear-gradient(145deg,#ffdf94,#dca753);font:bold 15px system-ui;border:0;border-radius:10px;padding:13px;min-height:44px}
 .tfBirthdayCTA:disabled{opacity:.55}
 .tfBirthdayStatus{color:#eac48b;font-size:13px;margin:10px 0 0!important}
 @media(max-width:400px){.tfBirthdayBody{padding:16px}.tfBirthdayHero{padding:19px 14px}.tfBirthdayRewards{gap:5px}.tfBirthdayReward{font-size:12px;padding:6px}}
 `;document.head.append(style);
 const node=(parent,tag,text,cls)=>{const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;parent.append(a);return a};
 function topButton(){
  let b=document.getElementById('tfBirthdayButton'),nav=document.getElementById('tf2Community')||document.getElementById('estateHUD');
  if(!nav)return;
  if(!b){b=node(nav,'button','🎂 День рождения');b.id='tfBirthdayButton';b.type='button';b.onclick=()=>open();}else if(b.parentElement!==nav)nav.append(b);
  b.hidden=!visible();
  let badge=document.getElementById('tfBirthdayPreviewBadge');
  if(preview&&sandbox()){if(!badge){badge=node(document.body,'div','ПРЕДПРОСМОТР · '+BIRTHDAY_NICK+' · изменения не сохраняются');badge.id='tfBirthdayPreviewBadge';}}
  else badge?.remove();
 }
 function close(){if(dialog?.open)dialog.close();}
 function render(){
  if(!dialog)return;
  dialog.replaceChildren();const hero=node(dialog,'div',undefined,'tfBirthdayHero');
  const x=node(hero,'button','×','tfBirthdayClose');x.type='button';x.setAttribute('aria-label','Закрыть поздравление');x.onclick=close;
  node(hero,'div',owned()?'✨':'🎁','gift');node(hero,'h2','С днём рождения!');
  node(hero,'small','19 января · поздравление от Tankfarm');
  const body=node(dialog,'div',undefined,'tfBirthdayBody');
  node(body,'p','Привет, хозяин усадьбы! Вижу, сегодня особенный день — твой день!');
  node(body,'p','Поздравляем тебя с днём рождения! Пусть весь твой урожай всегда будет самым хорошим и вкусным, а твоя усадьба процветает и развивается!');
  node(body,'p','Пусть каждый день приносит радость, новые достижения и удачу во всех начинаниях. Желаем тебе прекрасного настроения, улыбок и самых тёплых моментов!');
  node(body,'p','Получи от нас скромный подарочек:');
  if(revealed||owned()){
   const rewards=node(body,'div',undefined,'tfBirthdayRewards');
   const icons=['🌾','🥕','🥔','🌱','🥬','🪙'];
   [...BIRTHDAY_ITEMS,'Монеты'].forEach((item,i)=>{const r=node(rewards,'div',undefined,'tfBirthdayReward');node(r,'span',icons[i]+' '+item);node(r,'strong',i===5?'10 000':'100')});
   const skin=node(body,'div',undefined,'tfBirthdaySkin');const previewCanvas=node(skin,'canvas');paintBirthdayCamo(previewCanvas,512);
   node(skin,'div','✨ Эксклюзивный камуфляж «Праздничное сияние»');
   node(body,'p','Камуфляж можно нанести на танк в ангаре, в разделе «Камуфляжи».');
  }
  const action=node(body,'button',owned()?'Подарок получен ✓':revealed?'Принять подарок':'Открыть подарок','tfBirthdayCTA');action.type='button';action.disabled=busy||owned();
  const status=node(body,'p',owned()?'Подарок уже в твоей усадьбе.':preview?'Режим предпросмотра: награды начисляются только в песочнице.':'','tfBirthdayStatus');
  action.onclick=async()=>{
   if(!visible()||busy||owned())return;
   if(!revealed){revealed=true;render();return;}
   busy=true;action.disabled=true;status.textContent='Получаем подарок…';
   try{
    if(preview&&sandbox()){grantBirthday(farm,Date.now());save();window.TFDevCalendar?.refresh();}
    else {if(!window.TFBirthdayClaim)throw Error('Клиент ещё загружается');await window.TFBirthdayClaim();}
    render();if(owned())status.textContent='Подарок получен!';
   }catch(e){status.textContent=e.message||'Попробуйте ещё раз';action.disabled=false;}
   finally{busy=false;if(!owned())action.disabled=false;}
  };
  if(owned()){const done=node(body,'button','Закрыть');done.type='button';done.style.cssText='width:100%;margin-top:8px';done.onclick=close;}
 }
 function open(){if(!visible())return;if(!dialog){dialog=node(document.body,'dialog');dialog.id='tfBirthdayDialog';dialog.setAttribute('aria-label','Поздравление с днем рождения');}if(!dialog.open){render();dialog.showModal();}else render();}
 window.TFBirthday={
  owned,equipped,visible,isPreview:()=>preview&&sandbox(),
  equip(value){if(!owned())return false;(farm.hangar2??={stage:0,unlocked:[0],decor:{}}).birthdayCamo=!!value;save();return true;},
  previewStart(){if(!sandbox())return false;preview=true;delete farm.birthday2027;if(farm.hangar2)delete farm.hangar2.birthdayCamo;revealed=false;autoShown=true;topButton();open();return true;},
  previewEnd(){preview=false;revealed=false;autoShown=false;close();topButton();},
  open
 };
 function tick(){if(preview&&!sandbox()){preview=false;close();}topButton();if(visible()&&!autoShown&&!owned()&&!document.getElementById('tf2Startup')?.isConnected){autoShown=true;open();}}
 tick();setInterval(tick,600);
}
