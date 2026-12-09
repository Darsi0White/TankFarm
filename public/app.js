'use strict';
let myself=null,activeTab='friends',currentFriend=null;
const E=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
function notice(msg,bad=false){E('alerts').textContent=msg;E('alerts').className=bad?'error':'success'}
async function api(url,opts={}){const res=await fetch('/api'+url,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...opts});const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Ошибка сервера');return data}
async function post(url,obj){return api(url,{method:'POST',body:JSON.stringify(obj)})}
function paintAuth(){E('login').classList.toggle('hidden',!!myself);E('signed').classList.toggle('hidden',!myself);if(myself)E('nickname').textContent=myself.nickname}
async function auth(type){try{const nickname=E('username').value.trim(),password=E('password').value;const d=await post('/'+type,{nickname,password});myself=d.user;E('password').value='';paintAuth();notice('Добро пожаловать!');switchTab(['friends','messages','rating','gifts'].includes(new URLSearchParams(location.search).get('tab'))?new URLSearchParams(location.search).get('tab'):'friends');pulseOnline()}catch(e){notice(e.message,true)}}
async function signOut(){try{await post('/logout',{});myself=null;paintAuth();notice('Вы вышли из аккаунта')}catch(e){notice(e.message,true)}}
function switchTab(name){
activeTab=name;
const actual=name==='messages'?'friends':name;
for(const x of ['friends','rating','gifts']){E(x).classList.toggle('hidden',x!==actual);E('tab-'+x).classList.toggle('active',x===actual)}
E('messageOnlyHeading').classList.toggle('hidden',name!=='messages');
E('friendSearchBlock').classList.toggle('hidden',name==='messages');
if(actual==='friends')loadFriends();
if(name==='rating')loadRanking();
if(name==='gifts')loadGifts();
}
async function searchPlayers(){try{const q=E('playerSearch').value.trim();const d=await api('/players?q='+encodeURIComponent(q));E('players').innerHTML=d.players.map(p=>`<div class="line"><strong>${esc(p.nickname)}</strong><button data-add="${esc(p.nickname)}">Добавить</button></div>`).join('')||'<small>Игроков не найдено</small>'}catch(e){notice(e.message,true)}}
async function addFriend(n){try{await post('/friends/request',{nickname:n});notice('Заявка отправлена');loadFriends()}catch(e){notice(e.message,true)}}
async function updateFriend(action,id){try{await post('/friends/'+action,{userId:id});loadFriends();if(action==='remove'&&currentFriend===id){currentFriend=null;E('chatBlock').classList.add('hidden')}}catch(e){notice(e.message,true)}}
async function loadFriends(){try{const d=await api('/friends');E('friendsList').innerHTML=d.friends.map(p=>`<div class="card"><div class="line"><b>${esc(p.nickname)}</b><small>${p.status==='accepted'?'Друг':p.requested_by_me?'Заявка отправлена':'Входящая заявка'}</small></div><div class="line">${p.status==='accepted'?`<button data-chat="${p.id}">Написать / подарок</button>`:!p.requested_by_me?`<button data-accept="${p.id}">Принять</button>`:''}<button data-remove="${p.id}">Удалить</button></div></div>`).join('')||'<p class="muted">Друзей пока нет.</p>'}catch(e){notice(e.message,true)}}
async function openChat(id){currentFriend=id;E('chatBlock').classList.remove('hidden');await loadMessages()}
async function loadMessages(){if(!currentFriend)return;try{const d=await api('/messages/'+currentFriend);E('chatList').innerHTML=d.messages.map(m=>`<p class="${m.sender===myself.id?'me':''}"><small>${m.sender===myself.id?'Вы':'Друг'} · ${new Date(m.created_at).toLocaleString('ru-RU')}</small><br>${esc(m.body)}</p>`).join('')||'<small>Сообщений пока нет</small>';E('chatList').scrollTop=E('chatList').scrollHeight}catch(e){notice(e.message,true)}}
async function sendMessage(){try{if(!currentFriend)return;await post('/messages',{userId:currentFriend,body:E('messageText').value});E('messageText').value='';loadMessages()}catch(e){notice(e.message,true)}}
async function sendGift(){try{if(!currentFriend)return;const item=E('giftItem').value.trim(),amount=Number(E('giftAmount').value);await post('/gifts',{userId:currentFriend,item,amount});notice('Подарок отправлен! Перезагрузите игру, чтобы увидеть новый баланс.');loadGifts()}catch(e){notice(e.message,true)}}
async function loadRanking(){try{const metric=E('metric').value,scope=E('scope').value,d=await api('/ranking?metric='+metric+'&scope='+scope);E('rankingRows').innerHTML=d.ranking.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p.nickname)}${p.id===myself.id?' (вы)':''}</td><td class="metric">${Number(p.score).toLocaleString('ru-RU')}</td></tr>`).join('')||'<tr><td colspan="3">Пока нет игроков</td></tr>'}catch(e){notice(e.message,true)}}
async function loadGifts(){try{const d=await api('/gifts');E('giftHistory').innerHTML=d.gifts.map(g=>`<p class="card">${g.sender===myself.id?'Вы отправили '+esc(g.receiver_name):'От '+esc(g.sender_name)}: <b>${esc(g.item)} × ${g.amount}</b><br><small>${new Date(g.created_at).toLocaleString('ru-RU')}</small></p>`).join('')||'<p>Подарков пока нет</p>'}catch(e){notice(e.message,true)}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;for(const [attr,action] of [['data-add',n=>addFriend(n)],['data-accept',id=>updateFriend('accept',id)],['data-remove',id=>updateFriend('remove',id)],['data-chat',id=>openChat(id)]])if(b.hasAttribute(attr)){action(b.getAttribute(attr));return}});
document.addEventListener('DOMContentLoaded',async()=>{try{myself=(await api('/me')).user}catch{}paintAuth();if(myself)switchTab(['friends','messages','rating','gifts'].includes(new URLSearchParams(location.search).get('tab'))?new URLSearchParams(location.search).get('tab'):'friends');E('username').addEventListener('keydown',e=>{if(e.key==='Enter')E('password').focus()});E('password').addEventListener('keydown',e=>{if(e.key==='Enter')auth('login')})});

async function pulseOnline(){
if(document.hidden)return;
try{
const endpoint=myself?'/presence':'/online';
const d=await api(endpoint,myself?{method:'POST'}:{});
const elem=E('tfOnlineLanding');if(elem)elem.textContent='🟢 Онлайн: '+Number(d.online||0).toLocaleString('ru-RU');
}catch(e){const elem=E('tfOnlineLanding');if(elem)elem.textContent='Онлайн: —'}
}
setInterval(pulseOnline,45000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulseOnline()});
document.addEventListener('DOMContentLoaded',()=>setTimeout(pulseOnline,200));
