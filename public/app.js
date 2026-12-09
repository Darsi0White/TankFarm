'use strict';
let myself=null;
const E=id=>document.getElementById(id);
function notice(msg,bad=false){E('alerts').textContent=msg;E('alerts').className=bad?'error':'success'}
async function api(url,opts={}){const res=await fetch('/api'+url,{credentials:'same-origin',headers:{'Content-Type':'application/json'},...opts});const data=await res.json().catch(()=>({}));if(!res.ok)throw Error(data.error||'Ошибка сервера');return data}
async function post(url,obj){return api(url,{method:'POST',body:JSON.stringify(obj)})}
function paintAuth(){E('login').classList.toggle('hidden',!!myself);E('signed').classList.toggle('hidden',!myself);if(myself)E('nickname').textContent=myself.nickname}
async function auth(type){try{const nickname=E('username').value.trim(),password=E('password').value;const d=await post('/'+type,{nickname,password});myself=d.user;E('password').value='';paintAuth();notice('Добро пожаловать!');pulseOnline()}catch(e){notice(e.message,true)}}
async function signOut(){try{await post('/logout',{});myself=null;paintAuth();notice('Вы вышли из аккаунта');pulseOnline()}catch(e){notice(e.message,true)}}
async function pulseOnline(){if(document.hidden)return;try{const d=await api(myself?'/presence':'/online',myself?{method:'POST'}:{});E('tfOnlineLanding').textContent='🟢 Онлайн: '+Number(d.online||0).toLocaleString('ru-RU')}catch{E('tfOnlineLanding').textContent='Онлайн: —'}}
document.addEventListener('DOMContentLoaded',async()=>{try{myself=(await api('/me')).user}catch{}paintAuth();pulseOnline();E('username').addEventListener('keydown',e=>{if(e.key==='Enter')E('password').focus()});E('password').addEventListener('keydown',e=>{if(e.key==='Enter')auth('login')})});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pulseOnline()});
setInterval(pulseOnline,45000);
