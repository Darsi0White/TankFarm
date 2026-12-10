'use strict';
(function(){
let panel=null,active='friends',peer=null,people=[],me=null,poll=null,loading=false;
const txt=(t,v,cls)=>{const e=document.createElement(t);if(v!==undefined)e.textContent=String(v);if(cls)e.className=cls;return e};
const btn=(name,fn,cls)=>{const b=txt('button',name,cls);b.type='button';b.onclick=fn;return b};
const field=(placeholder,type='text')=>{let e=document.createElement('input');e.type=type;e.placeholder=placeholder;return e};
async function request(path,method='GET',body){const r=await fetch('/api'+path,{method,headers:body?{'Content-Type':'application/json'}:{},credentials:'same-origin',body:body?JSON.stringify(body):undefined});let d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||'Ошибка сервера');return d}
function notify(msg,error=false){if(!panel)return;const e=panel.querySelector('.tfSocialNotice');e.textContent=msg;e.style.color=error?'#ffb4a1':'#bde6a8'}
function action(f){Promise.resolve().then(f).catch(e=>notify(e.message,true))}
// Persistent unread indicator on the main Messages button and on the chat tab.
let unreadByPeer={},unreadTotal=0,unreadFetching=false;
const hudMessagesButton=document.querySelector('#estateHUD button[onclick*="openTankFarmSocial(\'messages\')"]');
function updateUnreadIndicator(){
 if(hudMessagesButton){
  hudMessagesButton.classList.add('tfMessagesButton');
  let badge=hudMessagesButton.querySelector('.tfUnreadBadge');
  if(unreadTotal>0){
   if(!badge){badge=txt('span',undefined,'tfUnreadBadge');badge.setAttribute('aria-label','Непрочитанные сообщения');hudMessagesButton.append(badge)}
   badge.textContent=unreadTotal>99?'99+':String(unreadTotal);
   hudMessagesButton.title='Непрочитанных сообщений: '+unreadTotal;
  }else if(badge){badge.remove();hudMessagesButton.title='Личные сообщения'}
 }
 const tabs=panel?.querySelectorAll('.tfSocialTabs button');
 const chatTab=tabs?.[1];
 if(chatTab){
  let badge=chatTab.querySelector('.tfUnreadBadge');
  if(unreadTotal>0){if(!badge){badge=txt('span',undefined,'tfUnreadBadge');chatTab.append(badge)}badge.textContent=unreadTotal>99?'99+':String(unreadTotal)}
  else badge?.remove();
 }
}
async function refreshUnread(){
 if(unreadFetching||document.hidden)return;
 unreadFetching=true;
 try{
  const result=await request('/messages/unread');
  unreadByPeer=result.byPeer||{};
  unreadTotal=Math.max(0,Number(result.unread)||0);
  updateUnreadIndicator();
 }catch(e){/* Offline: keep the previous count until connectivity returns. */}
 finally{unreadFetching=false}
}
refreshUnread();setInterval(refreshUnread,15000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshUnread()});
function shell(kind){if(panel)panel.remove();clearInterval(poll);poll=null;active=kind;peer=null;
panel=txt('div',undefined,'tfSocialRoot');panel.id='tfSocialOverlay';
const view=txt('div',undefined,'tfSocialDialog');
const head=txt('div',undefined,'tfSocialHead');
head.append(txt('strong','🌾 Tank Farm · Общение'),btn('✕ Закрыть',()=>{panel.remove();panel=null;clearInterval(poll);poll=null}));
const tabs=txt('div',undefined,'tfSocialTabs');
for(const [id,title] of [['friends','👥 Друзья'],['messages','💬 Чат'],['rating','🏆 Рейтинг']])tabs.append(btn(title,()=>change(id),id===active?'selected':''));
const notice=txt('div','', 'tfSocialNotice');
const content=txt('div',undefined,'tfSocialContent');
view.append(head,tabs,notice,content);panel.append(view);document.body.append(panel);
panel.addEventListener('click',e=>{if(e.target===panel){panel.remove();panel=null;clearInterval(poll);poll=null}});
return content
}
function host(){return panel?.querySelector('.tfSocialContent')}
function change(kind){clearInterval(poll);poll=null;active=kind;peer=null;const pane=host();if(!pane)return;pane.replaceChildren();
panel.querySelectorAll('.tfSocialTabs button').forEach((b,i)=>b.classList.toggle('selected',['friends','messages','rating'][i]===kind));
if(kind==='rating')action(showRanking);else if(kind==='messages')action(showChatChooser);else action(showFriends);
}
async function contacts(){let d=await request('/friends');people=d.friends||[];return people}
function card(p){const c=txt('div',undefined,'tfSocialCard');c.append(txt('strong',p.nickname));const status=p.status==='accepted'?'В друзьях':p.requested_by_me?'Заявка отправлена':'Входящая заявка';c.append(txt('small',status));return c}
function row(){return txt('div',undefined,'tfSocialRow')}
function gift(p){peer=p;const pane=host();pane.replaceChildren(txt('h3','🎁 Подарок для '+p.nickname),txt('p','Выбери ресурс и количество. Подарок списывается из твоего инвентаря и появляется у друга.'));
const name=field('Точное название ресурса'),amount=field('Количество','number');amount.min='1';amount.value='1';const r=row();r.append(name,amount);pane.append(r,btn('Отправить подарок',()=>action(async()=>{if(!name.value.trim())throw Error('Введите название ресурса');if(!confirm('Передать '+amount.value+' × '+name.value+' игроку '+p.nickname+'?'))return;await request('/gifts','POST',{userId:p.id,item:name.value.trim(),amount:Number(amount.value)});notify('Подарок отправлен!');await showFriends()})),btn('← Назад к друзьям',()=>action(showFriends)));
}
async function showFriends(){const pane=host();if(!pane)return;pane.replaceChildren();
pane.append(txt('h3','Список друзей'));
const search=row(),q=field('Найти игрока по нику'),find=btn('Найти',()=>action(async()=>{const result=await request('/players?q='+encodeURIComponent(q.value.trim()));const wrap=pane.querySelector('.tfSearchResults');wrap.replaceChildren();if(!result.players?.length)wrap.append(txt('p','Ничего не найдено'));for(const p of result.players){const c=card({...p,status:'new'});c.append(btn('Добавить',()=>action(async()=>{await request('/friends/request','POST',{nickname:p.nickname});notify('Заявка отправлена');await showFriends()})));wrap.append(c)}}));
search.append(q,find);pane.append(search,txt('div',undefined,'tfSearchResults'));
await contacts();
if(!people.length)pane.append(txt('p','Друзей пока нет. Найди игрока по никнейму и отправь заявку.'));
for(const p of people){
const c=card(p),r=row();
if(p.status==='accepted'){r.append(btn('💬 Написать',()=>{active='messages';panel.querySelectorAll('.tfSocialTabs button').forEach((b,i)=>b.classList.toggle('selected',i===1));action(()=>openChat(p))}),btn('🎁 Подарок',()=>gift(p)))}
else if(!p.requested_by_me)r.append(btn('✓ Принять',()=>action(async()=>{await request('/friends/accept','POST',{userId:p.id});await showFriends()})));
r.append(btn('Удалить',()=>{if(confirm('Убрать '+p.nickname+' из друзей?'))action(async()=>{await request('/friends/remove','POST',{userId:p.id});await showFriends()})},'muted'));
c.append(r);pane.append(c);
}
}
async function showChatChooser(){const pane=host();if(!pane)return;pane.replaceChildren(txt('h3','💬 Сообщения'),txt('p','Выберите игрока из списка друзей, чтобы открыть переписку.'));
await contacts();const accepted=people.filter(p=>p.status==='accepted');
if(!accepted.length)pane.append(txt('p','Сначала добавьте друга во вкладке «Друзья».'));
for(const p of accepted){const c=card(p);const count=Number(unreadByPeer[p.id]||0);if(count)c.append(txt('small','🔴 Новых сообщений: '+count));c.append(btn('Открыть чат',()=>action(()=>openChat(p))));pane.append(c)}
}
async function openChat(p){
if(!panel)return;peer=p;active='messages';panel.querySelectorAll('.tfSocialTabs button').forEach((b,i)=>b.classList.toggle('selected',i===1));
const pane=host();pane.replaceChildren();const top=row();
top.append(btn('← К списку',()=>{peer=null;clearInterval(poll);poll=null;action(showChatChooser)}),txt('h3','💬 '+p.nickname),
btn('🗑 Удалить историю',()=>action(async()=>{if(!confirm('Удалить историю переписки с '+p.nickname+' только из вашего аккаунта? У друга сообщения останутся.'))return;await request('/messages/'+encodeURIComponent(p.id),'DELETE');await history()}),'danger'));
pane.append(top);
const conversation=txt('div',undefined,'tfChatHistory');pane.append(conversation);
const input=field('Напишите сообщение...');input.maxLength=1000;const controls=row();const emojis=['😀','😁','😂','😍','🥰','😎','😢','😭','😡','👍','👎','❤️','🔥','⭐','🎉','😺','🐟','🌾','🚜','🎮','💪','🤝','🤣','🙏'];
const emojiButton=btn('😊 Смайлики',()=>{picker.hidden=!picker.hidden});
const picker=txt('div',undefined,'tfEmojiPicker');picker.hidden=true;for(const emoji of emojis){const b=btn(emoji,()=>{const start=input.selectionStart??input.value.length,end=input.selectionEnd??input.value.length;if(input.value.length+emoji.length>1000)return;input.value=input.value.slice(0,start)+emoji+input.value.slice(end);input.focus();input.setSelectionRange(start+emoji.length,start+emoji.length);picker.hidden=true});b.title=emoji;picker.append(b)}
controls.append(input,emojiButton,btn('Отправить',()=>action(send)));pane.append(controls,picker);
input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();action(send)}});
async function send(){if(!input.value.trim())return;const msg=input.value;input.value='';try{await request('/messages','POST',{userId:p.id,body:msg});await history()}catch(e){input.value=msg;throw e}}
async function history(){if(!panel||peer?.id!==p.id)return;const d=await request('/messages/'+encodeURIComponent(p.id));conversation.replaceChildren();
if(!d.messages?.length)conversation.append(txt('p','История пуста. Напишите первое сообщение.'));
for(const m of d.messages||[]){const c=txt('div',undefined,'tfChatMessage'+(m.sender===me?.id?' mine':''));const time=txt('small',(m.sender===me?.id?'Вы':'Друг')+' · '+new Date(m.created_at).toLocaleString('ru-RU'));c.append(time,txt('div',m.body));conversation.append(c)}
conversation.scrollTop=conversation.scrollHeight;
 // Mark only messages that were actually loaded in this open conversation.
 const incoming=(d.messages||[]).filter(m=>m.receiver===me?.id||m.sender!==me?.id);
 const lastSeen=Math.max(0,...incoming.map(m=>Number(m.id)||0));
 if(lastSeen){
  try{await request('/messages/read','POST',{userId:p.id,lastMessageId:lastSeen});await refreshUnread()}
  catch(e){/* Retain the unread badge if acknowledgment fails. */}
 }
}
clearInterval(poll);await history();poll=setInterval(()=>{if(!document.hidden)history().catch(()=>{})},12000);
}
async function showRanking(){const pane=host();if(!pane)return;pane.replaceChildren(txt('h3','🏆 Рейтинг игроков'));
const selectors=row(),scope=document.createElement('select'),metric=document.createElement('select');
for(const [v,t] of [['all','Все игроки'],['friends','Только друзья']]){const o=new Option(t,v);scope.add(o)}
for(const [v,t] of [['level','Уровень усадьбы'],['coins','Монеты'],['trophies','Трофеи'],['depth','Глубина шахты'],['battles','Сыгранные бои']])metric.add(new Option(t,v));
selectors.append(scope,metric);pane.append(selectors);
const result=txt('div');pane.append(result);
async function update(){const d=await request('/ranking?scope='+scope.value+'&metric='+metric.value);result.replaceChildren();
const table=document.createElement('table');const thead=document.createElement('thead');const hdr=document.createElement('tr');for(const h of ['Место','Игрок','Значение'])hdr.append(txt('th',h));thead.append(hdr);table.append(thead);
const body=document.createElement('tbody');
for(let i=0;i<(d.ranking||[]).length;i++){const p=d.ranking[i],tr=document.createElement('tr');tr.append(txt('td',i+1),txt('td',p.nickname+(p.id===me?.id?' (вы)':'')),txt('td',Number(p.score).toLocaleString('ru-RU')));body.append(tr)}
table.append(body);result.append(table);if(!(d.ranking||[]).length)result.append(txt('p','В выбранном рейтинге пока нет игроков.'))}
scope.onchange=()=>action(update);metric.onchange=()=>action(update);await update()
}
window.openTankFarmSocial=kind=>action(async()=>{shell(['friends','messages','rating'].includes(kind)?kind:'friends');me=(await request('/me')).user;change(active)});
const css=document.createElement('style');css.textContent=`
.tfMessagesButton{position:relative!important;overflow:visible!important}
.tfUnreadBadge{position:absolute;right:-6px;top:-7px;min-width:17px;height:17px;padding:0 4px;box-sizing:border-box;border-radius:20px;background:#d92336;color:white;border:2px solid #20291d;font:700 10px/13px system-ui;display:inline-flex;justify-content:center;align-items:center;pointer-events:none;z-index:5}
.tfSocialTabs button{position:relative}
.tfSocialRoot{position:fixed;inset:0;z-index:1000003;background:#000b;padding:clamp(6px,2.5vw,24px);display:flex;align-items:center;justify-content:center}
.tfSocialDialog{display:flex;flex-direction:column;background:#192619;color:#edf4e5;width:min(820px,100%);height:min(88dvh,850px);border:1px solid #728762;border-radius:12px;overflow:hidden;font:15px system-ui}
.tfSocialHead{background:#30452a;display:flex;justify-content:space-between;align-items:center;padding:11px 15px;gap:12px}
.tfSocialTabs{display:flex;gap:5px;padding:8px;flex-wrap:wrap;background:#253524}
.tfSocialTabs button{flex:1;min-width:100px;padding:9px 5px}
.tfSocialTabs .selected{background:#628748}
.tfSocialContent{overflow:auto;flex:1;padding:12px 16px}
.tfSocialNotice{padding:0 16px;min-height:0;font-size:13px}
.tfSocialNotice:not(:empty){padding:6px 16px}
.tfSocialRow{display:flex;flex-wrap:wrap;gap:7px;align-items:center;margin:10px 0}
.tfSocialRow input{flex:1;min-width:130px}
.tfSocialRow button{padding:9px}
.tfEmojiPicker{display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:4px;padding:8px;margin:6px 0;background:#30422d;border:1px solid #728762;border-radius:9px;max-height:160px;overflow-y:auto}
.tfEmojiPicker[hidden]{display:none}
.tfEmojiPicker button{padding:5px;font-size:21px;min-height:36px}
.tfSocialCard{padding:12px;background:#233322;border:1px solid #476042;border-radius:9px;margin:9px 0;display:flex;flex-direction:column;gap:7px}
.tfSocialCard small{color:#abc29f}
.tfSocialContent h3{margin:8px 0}
.tfSocialContent table{width:100%;border-collapse:collapse}
.tfSocialContent th,.tfSocialContent td{text-align:left;padding:9px 5px;border-bottom:1px solid #46593e}
.tfSocialContent button.danger{background:#64312e}
.tfSocialContent button.muted{background:#30402e}
.tfChatHistory{min-height:190px;height:min(45dvh,420px);overflow:auto;background:#111b13;border:1px solid #44583c;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:10px}
.tfChatMessage{max-width:90%;background:#344532;border-radius:9px;padding:8px 10px;align-self:flex-start;overflow-wrap:anywhere;white-space:pre-wrap}
.tfChatMessage.mine{align-self:flex-end;background:#465f36}
.tfChatMessage small{font-size:11px;color:#cbd8c3}
.tfSocialContent select{max-width:100%}
@media(max-width:600px){.tfSocialContent{padding:9px}.tfSocialRow input{width:100%}.tfSocialHead{padding:8px}.tfSocialTabs button{font-size:12px;min-width:0}}
`;document.head.append(css)
})();
