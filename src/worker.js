import {birthdayEligible,grantBirthday,preserveBirthday} from '../public/birthday-engine.js';
import {applyDailyVisit,preserveDailyVisit,nextDayAt} from '../public/daily-visit-engine.js';

/* PWA icons: small indexed-color PNGs rendered on-demand.
 * No binaries or external CDN are required; all icons stay same-origin. */
function tankFarmIconPng(size){
 if(size!==192&&size!==512)throw Error('Unsupported icon size');
 const rowBytes=1+Math.ceil(size/2),raw=new Uint8Array(rowBytes*size);
 function pixel(x,y){
  const u=(x+.5)/size,v=(y+.5)/size;
  const inside=(a,b,c,d)=>u>=a&&u<=c&&v>=b&&v<=d;
  const ellipse=(cx,cy,rx,ry)=>((u-cx)/rx)**2+((v-cy)/ry)**2<=1;
  const poly=points=>{let b=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const [xi,yi]=points[i],[xj,yj]=points[j];if((yi>v)!==(yj>v)&&u<(xj-xi)*(v-yi)/(yj-yi)+xi)b=!b}return b};
  // Sky, hills and perspective rows, instead of a gold silhouette on flat green.
  let color=v<.57?1:5;
  if(v<.30)color=2;
  if(v>.43+.068*Math.sin(u*9)&&v<.63)color=3;
  if(v>.56+.028*Math.sin(u*12))color=4;
  if(v>=.67){color=5;const row=Math.abs((u-.5)/(v-.42)*3.1-Math.round((u-.5)/(v-.42)*3.1));if(row<.10)color=6;if(row>.37)color=14}
  // A tiny armoured shoot emerges from the earth: half-buried tracks, hull and turret.
  if(ellipse(.49,.715,.36,.076))color=11;
  if(poly([[.16,.60],[.78,.60],[.84,.65],[.77,.74],[.20,.74],[.13,.68]]))color=9;
  for(const cx of [.25,.38,.51,.64,.75])if(ellipse(cx,.68,.054,.047))color=10;
  if(poly([[.16,.53],[.22,.47],[.72,.47],[.82,.54],[.77,.64],[.18,.64]]))color=7;
  if(poly([[.22,.47],[.72,.47],[.76,.50],[.24,.52]]))color=8;
  if(poly([[.33,.47],[.35,.35],[.42,.30],[.61,.30],[.67,.35],[.68,.47]]))color=7;
  if(poly([[.35,.35],[.42,.30],[.61,.30],[.65,.34],[.39,.38]]))color=8;
  if(inside(.59,.365,.90,.416))color=9;
  if(inside(.62,.372,.89,.400))color=8;
  if(inside(.87,.355,.92,.422))color=7;
  if(inside(.43,.279,.55,.31))color=7;
  if(inside(.26,.555,.65,.581))color=8;
  // Soil mound partially covers the running gear; young leaves grow around the emerging tank.
  if(poly([[.11,.75],[.23,.70],[.36,.74],[.50,.70],[.65,.73],[.78,.70],[.91,.76],[.91,.81],[.11,.81]]))color=14;
  if(poly([[.12,.79],[.23,.76],[.38,.79],[.50,.74],[.65,.78],[.79,.76],[.91,.81],[.91,.84],[.12,.84]]))color=5;
  if(poly([[.20,.77],[.18,.58],[.22,.58],[.25,.78]])||poly([[.75,.79],[.80,.60],[.84,.59],[.79,.81]]))color=13;
  if(poly([[.21,.67],[.11,.63],[.075,.52],[.18,.55],[.23,.61]]))color=12;
  if(poly([[.21,.64],[.25,.52],[.33,.49],[.30,.59],[.24,.67]]))color=13;
  if(poly([[.80,.70],[.71,.66],[.69,.55],[.77,.60],[.81,.65]]))color=13;
  if(poly([[.81,.67],[.86,.55],[.94,.52],[.91,.62],[.83,.71]]))color=12;
  // A few light soil seeds and the narrow dark border keep the design legible at 16 px.
  if(ellipse(.40,.86,.025,.014)||ellipse(.59,.89,.026,.014)||ellipse(.28,.92,.025,.014))color=15;
  if(u<.025||u>.975||v<.025||v>.975)color=0;
  return color
 }
 for(let y=0;y<size;y++){
  const start=y*rowBytes;raw[start]=0;
  for(let x=0;x<size;x++){
   const off=start+1+(x>>1),shift=x%2?0:4;
   raw[off]|=pixel(x,y)<<shift
  }
 }
 const adler=arr=>{let s1=1,s2=0;for(let i=0;i<arr.length;i++){s1=(s1+arr[i])%65521;s2=(s2+s1)%65521}return (s2*65536+s1)>>>0};
 const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
 const z=[0x78,0x01];for(let p=0;p<raw.length;){
  const len=Math.min(65535,raw.length-p),end=p+len===raw.length;
  z.push(end?1:0,len&255,(len>>>8)&255,(~len)&255,((~len)>>>8)&255);
  for(let i=p;i<p+len;i++)z.push(raw[i]);
  p+=len
 }
 z.push(...u32(adler(raw)));
 const crc32=arr=>{let c=0xffffffff;for(let i=0;i<arr.length;i++){c^=arr[i];for(let j=0;j<8;j++)c=c&1?(c>>>1)^0xedb88320:c>>>1}return (c^0xffffffff)>>>0};
 const chunk=(type,data)=>{
  const t=[...type].map(ch=>ch.charCodeAt(0)),body=[...t,...data];
  return [...u32(data.length),...body,...u32(crc32(body))]
 };
 const ihdr=[...u32(size),...u32(size),4,3,0,0,0];
 const palette=[0x20,0x34,0x31, 0x9c,0xd2,0xd3, 0xc3,0xe2,0xd9, 0x79,0xa5,0x68, 0x78,0x9d,0x49, 0x8c,0x58,0x35, 0x59,0x38,0x2a, 0x96,0x9b,0x58, 0xc8,0xc4,0x86, 0x2c,0x37,0x2e, 0x73,0x78,0x65, 0x51,0x3e,0x29, 0x9d,0xd6,0x61, 0x4e,0x87,0x37, 0xb7,0x80,0x4b, 0xe9,0xc4,0x80];
 const out=new Uint8Array([137,80,78,71,13,10,26,10,...chunk('IHDR',ihdr),...chunk('PLTE',palette),...chunk('IDAT',z),...chunk('IEND',[])]);
 return out
}

const enc=new TextEncoder();
const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store',...headers}});
function fail(code,message){return Object.assign(new Error(message),{code})}
const U=()=>crypto.randomUUID();
const hex=a=>Array.from(new Uint8Array(a),x=>x.toString(16).padStart(2,'0')).join('');
const bytes=n=>crypto.getRandomValues(new Uint8Array(n));
async function digest(s){return hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))}
async function derive(password,salt){const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256))}
async function passHash(pass){const salt=hex(bytes(16));return 'pbkdf2:'+salt+':'+await derive(pass,salt)}
async function passCheck(pass,stored){if(!stored.startsWith('pbkdf2:'))return false;let [,salt,hash]=stored.split(':');let test=await derive(pass,salt);let d=0;for(let i=0;i<hash.length;i++)d|=hash.charCodeAt(i)^test.charCodeAt(i);return d===0}
const get=(db,sql,...params)=>db.prepare(sql).bind(...params).first();
const all=async(db,sql,...params)=>(await db.prepare(sql).bind(...params).all()).results||[];
const run=(db,sql,...params)=>db.prepare(sql).bind(...params).run();
function cookie(req,token,max=2592000){return 'tf_session='+token+'; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age='+max}
function cookieToken(req){return (req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('tf_session='))?.slice(11)}
async function requireUser(req,env){const token=cookieToken(req);if(!token)throw fail(401,'Войдите в аккаунт');const row=await get(env.DB,'SELECT u.id,u.nickname FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?',await digest(token),Date.now());if(!row)throw fail(401,'Сессия истекла');return row}
async function sess(env,req,user){const token=hex(bytes(32));await run(env.DB,'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',await digest(token),user.id,Date.now()+2592000000);return json({user},{headers:'ignored'})}
const username=/^[a-zA-Zа-яА-ЯёЁ0-9_]{3,24}$/u;
async function readJson(req){const txt=await req.text();if(txt.length>1600000)throw fail(413,'Слишком большой запрос');try{return JSON.parse(txt||'{}')}catch{throw fail(400,'Ошибка JSON')}}
function responseLogin(req,token,user){return json({user},200,{'set-cookie':cookie(req,token)})}
function validateGame(game){if(!game||Array.isArray(game)||!Array.isArray(game.data)||game.data.length>1000||!game.farm||typeof game.farm!=='object'||Array.isArray(game.farm)||JSON.stringify(game).length>1200000)throw fail(400,'Недопустимый формат сохранения')}
const newGame=()=>({data:[],farm:{coins:3000,xp:0,house:1,plots:[null,null],stock:{},mail:[],paid:{},jobs:[],build:{},decor:[],trees:[],lastAid:0}});
async function friends(env,id){return all(env.DB,'SELECT u.id,u.nickname,f.status,CASE WHEN f.requester=? THEN 1 ELSE 0 END AS requested_by_me FROM friends f JOIN users u ON u.id=CASE WHEN f.user_a=? THEN f.user_b ELSE f.user_a END WHERE f.user_a=? OR f.user_b=? ORDER BY f.created_at DESC',id,id,id,id)}
async function isFriend(db,a,b){const [x,y]=[a,b].sort();return !!await get(db,"SELECT 1 AS ok FROM friends WHERE user_a=? AND user_b=? AND status='accepted'",x,y)}
async function api(req,env,url){
const route=url.pathname,method=req.method,db=env.DB;
if(method==='GET'&&route==='/api/online'){
const row=await get(db,'SELECT count(*) AS n FROM presence WHERE last_seen_ms>?',Date.now()-120000);
return json({online:Number(row?.n||0),window_seconds:120})
}
if(method==='GET'&&route==='/api/health'){
const checks={database:false,tables:false,password_crypto:false};
try{await get(db,'SELECT 1 AS ok');checks.database=true}catch(e){console.error('Health D1 connection',e)}
try{const rows=await all(db,"SELECT name FROM sqlite_master WHERE type='table' AND name IN ('users','sessions','saves','friends','messages','gifts')");checks.tables=rows.length===6}catch(e){console.error('Health schema',e)}
try{const key=await crypto.subtle.importKey('raw',enc.encode('test'),'PBKDF2',false,['deriveBits']);await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('testsalt'),iterations:100000,hash:'SHA-256'},key,256);checks.password_crypto=true}catch(e){console.error('Health password hashing',e)}
return json({ok:checks.database&&checks.tables&&checks.password_crypto,checks},checks.database&&checks.tables&&checks.password_crypto?200:503)
}
if(method==='POST'&&route==='/api/register'){
const {nickname:raw,password:pwd}=await readJson(req);const nickname=String(raw||'').trim(),password=String(pwd||'');
if(!username.test(nickname))throw fail(400,'Никнейм: 3–24 символа, буквы, цифры и _');if(password.length<8||password.length>128)throw fail(400,'Пароль: от 8 до 128 символов');
const user={id:U(),nickname};let pass;try{pass=await passHash(password)}catch(e){console.error('AUTH_HASH:',e);throw fail(503,'Регистрация временно недоступна (код AUTH_HASH)')}
try{await db.batch([db.prepare('INSERT INTO users(id,nickname,nickname_key,password_hash) VALUES(?,?,?,?)').bind(user.id,nickname,nickname.toLowerCase(),pass),db.prepare('INSERT INTO saves(user_id,game) VALUES(?,?)').bind(user.id,JSON.stringify(newGame()))])}catch(e){if(/UNIQUE/i.test(String(e)))throw fail(409,'Никнейм уже занят');console.error('AUTH_DB_CREATE:',e);throw fail(503,'Не удалось создать аккаунт (код AUTH_DB_CREATE)')}
const token=hex(bytes(32));try{await run(db,'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',await digest(token),user.id,Date.now()+2592000000)}catch(e){console.error('AUTH_SESSION:',e);throw fail(503,'Ошибка создания сессии (код AUTH_SESSION)')}return responseLogin(req,token,user)
}
if(method==='POST'&&route==='/api/login'){
const b=await readJson(req),nickname=String(b.nickname||'').trim().toLowerCase(),password=String(b.password||'');
const row=await get(db,'SELECT id,nickname,password_hash FROM users WHERE nickname_key=?',nickname);
if(!row||!await passCheck(password,row.password_hash))throw fail(401,'Неверный никнейм или пароль');
const token=hex(bytes(32));try{await run(db,'INSERT INTO sessions(token_hash,user_id,expires_at) VALUES(?,?,?)',await digest(token),row.id,Date.now()+2592000000)}catch(e){console.error('LOGIN_SESSION:',e);throw fail(503,'Ошибка входа (код LOGIN_SESSION)')}return responseLogin(req,token,{id:row.id,nickname:row.nickname})
}
const me=await requireUser(req,env);
if(method==='POST'&&route==='/api/logout'){const token=cookieToken(req);await run(db,'DELETE FROM sessions WHERE token_hash=?',await digest(token));return json({ok:true},200,{'set-cookie':cookie(req,'',0)})}
if(method==='GET'&&route==='/api/me')return json({user:me});
if(method==='GET'&&route==='/api/tank-identity'){
const current=await get(db,'SELECT tank_nickname FROM users WHERE id=?',me.id);
return json({nickname:current?.tank_nickname||null,locked:!!current?.tank_nickname});
}
if(method==='POST'&&route==='/api/tank-identity'){
const input=await readJson(req),nickname=String(input.nickname||'').trim();
if(!/^[a-zA-Zа-яА-ЯёЁ0-9_\-]{2,24}$/u.test(nickname))throw fail(400,'Танковый ник: 2–24 символа, буквы, цифры, дефис или подчёркивание');
const cur=await get(db,'SELECT tank_nickname FROM users WHERE id=?',me.id);
if(cur?.tank_nickname)throw fail(409,'Танковый ник уже закреплён и не может быть изменён');
try{const result=await run(db,'UPDATE users SET tank_nickname=?,tank_nickname_key=? WHERE id=? AND tank_nickname IS NULL',nickname,nickname.toLowerCase(),me.id);
if(!result.meta.changes)throw fail(409,'Танковый ник уже закреплён')}
catch(e){if(/UNIQUE/i.test(String(e)))throw fail(409,'Такой танковый ник уже привязан к другому аккаунту');throw e}
return json({nickname,locked:true});
}
if(method==='POST'&&route==='/api/presence'){
await run(db,'INSERT INTO presence(user_id,last_seen_ms) VALUES(?,?) ON CONFLICT(user_id) DO UPDATE SET last_seen_ms=excluded.last_seen_ms',me.id,Date.now());
const row=await get(db,'SELECT count(*) AS n FROM presence WHERE last_seen_ms>?',Date.now()-120000);
return json({online:Number(row?.n||0),window_seconds:120})
}
if(method==='GET'&&route==='/api/save'){const s=await get(db,'SELECT game,revision FROM saves WHERE user_id=?',me.id);if(!s)return json({game:null,revision:0});const since=url.searchParams.get('since');if(since!==null&&/^\d+$/.test(since)&&Number(since)===s.revision)return json({unchanged:true,revision:s.revision});return json({game:JSON.parse(s.game),revision:s.revision})}
if(method==='POST'&&route==='/api/daily-visit'){
 const {revision}=await readJson(req);
 if(!Number.isSafeInteger(revision)||revision<0)throw fail(400,'Неверная версия');
 for(let attempt=0;attempt<5;attempt++){
  const row=await get(db,'SELECT game,revision FROM saves WHERE user_id=?',me.id);
  if(!row)throw fail(404,'Сохранение отсутствует');
  const game=JSON.parse(row.game),now=Date.now(),visit=applyDailyVisit(game.farm,now);
  const info={awarded:visit.awarded,reward:visit.reward,milestoneCoins:visit.milestoneCoins||0,day:visit.day,serverNow:now,nextDayAt:nextDayAt(now)};
  if(!visit.changed)return json({...info,revision:row.revision,...(revision===row.revision?{unchanged:true}:{game})});
  const result=await run(db,"UPDATE saves SET game=?,revision=revision+1,updated_at=datetime('now') WHERE user_id=? AND revision=?",JSON.stringify(game),me.id,row.revision);
  if(result.meta.changes)return json({...info,game,revision:row.revision+1});
 }
 throw fail(409,'Облако одновременно меняется — повторите позже');
}
if(method==='POST'&&route==='/api/birthday-claim'){
 if(env.TANKFARM_STAGING_DEV!=='enabled'||url.hostname!=='tankfarm-staging.cvote3.workers.dev'||!birthdayEligible(me.nickname,Date.now()))throw fail(403,'Подарок пока недоступен');
 const {revision}=await readJson(req);
 if(!Number.isSafeInteger(revision)||revision<0)throw fail(400,'Неверная версия');
 for(let attempt=0;attempt<5;attempt++){
  const row=await get(db,'SELECT game,revision FROM saves WHERE user_id=?',me.id);
  if(!row)throw fail(404,'Сохранение отсутствует');
  const game=JSON.parse(row.game);
  if(!grantBirthday(game.farm,Date.now()))return json({game,revision:row.revision,awarded:false});
  const result=await run(db,"UPDATE saves SET game=?,revision=revision+1,updated_at=datetime('now') WHERE user_id=? AND revision=?",JSON.stringify(game),me.id,row.revision);
  if(result.meta.changes)return json({game,revision:row.revision+1,awarded:true});
 }
 throw fail(409,'Повторите попытку');
}
if(method==='PUT'&&route==='/api/save'){const {game,revision}=await readJson(req);validateGame(game);if(!Number.isSafeInteger(revision)||revision<0)throw fail(400,'Неверная версия');
const existing=await get(db,'SELECT game,revision FROM saves WHERE user_id=?',me.id);
if(!existing||existing.revision!==revision)throw fail(409,'Данные уже изменены на другом устройстве — обновите страницу');
const dailyVisit=preserveDailyVisit(game,JSON.parse(existing.game));
const birthday=preserveBirthday(game,JSON.parse(existing.game));
const result=await run(db,"UPDATE saves SET game=?,revision=revision+1,updated_at=datetime('now') WHERE user_id=? AND revision=?",JSON.stringify(game),me.id,revision);
if(!result.meta.changes)throw fail(409,'Данные уже изменены на другом устройстве — обновите страницу');
return json({revision:revision+1,dailyVisit,birthday})
}
if(method==='GET'&&route==='/api/players'){const q=(url.searchParams.get('q')||'').trim().slice(0,24).toLowerCase();if(q.length<2)return json({players:[]});const rows=await all(db,"SELECT id,nickname FROM users WHERE nickname_key LIKE ? AND id<>? ORDER BY nickname LIMIT 20",q.replaceAll('%','').replaceAll('_','')+'%',me.id);return json({players:rows})}
if(method==='GET'&&route==='/api/friends')return json({friends:await friends(env,me.id)});
if(method==='POST'&&route==='/api/friends/request'){const b=await readJson(req);const who=await get(db,'SELECT id FROM users WHERE nickname_key=?',String(b.nickname||'').trim().toLowerCase());if(!who||who.id===me.id)throw fail(404,'Игрок не найден');const [a,c]=[who.id,me.id].sort();await run(db,"INSERT OR IGNORE INTO friends(user_a,user_b,status,requester) VALUES(?,?,'pending',?)",a,c,me.id);return json({ok:true})}
if(method==='POST'&&route==='/api/friends/accept'){const b=await readJson(req);const [a,c]=[me.id,String(b.userId||'')].sort();const result=await run(db,"UPDATE friends SET status='accepted' WHERE user_a=? AND user_b=? AND status='pending' AND requester<>?",a,c,me.id);if(!result.meta.changes)throw fail(404,'Заявка не найдена');return json({ok:true})}
if(method==='POST'&&route==='/api/friends/remove'){const b=await readJson(req);const [a,c]=[me.id,String(b.userId||'')].sort();await run(db,'DELETE FROM friends WHERE user_a=? AND user_b=?',a,c);return json({ok:true})}
// Persist the per-conversation read cursor across devices.
async function ensureMessageReads(){await run(db,'CREATE TABLE IF NOT EXISTS message_reads(user_id TEXT NOT NULL, peer_id TEXT NOT NULL, last_read_id INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(user_id,peer_id))')}
if(method==='GET'&&route==='/api/messages/unread'){
 await ensureMessageReads();
 const rows=await all(db,`SELECT m.sender AS peer_id,COUNT(*) AS n FROM messages m
 WHERE m.receiver=?
 AND m.id>COALESCE((SELECT r.last_read_id FROM message_reads r WHERE r.user_id=? AND r.peer_id=m.sender),0)
 AND m.id>COALESCE((SELECT c.cleared_through_id FROM chat_clears c WHERE c.user_id=? AND c.peer_id=m.sender),0)
 AND EXISTS(SELECT 1 FROM friends f WHERE f.status='accepted' AND ((f.user_a=m.receiver AND f.user_b=m.sender) OR (f.user_b=m.receiver AND f.user_a=m.sender)))
 GROUP BY m.sender`,me.id,me.id,me.id);
 const byPeer={};let total=0;
 for(const row of rows){const n=Number(row.n)||0;byPeer[row.peer_id]=n;total+=n}
 return json({unread:total,byPeer});
}
if(method==='POST'&&route==='/api/messages/read'){
 const body=await readJson(req),peer=String(body.userId||'');
 if(!peer||!await isFriend(db,me.id,peer))throw fail(403,'Чат доступен только друзьям');
 const maxId=Math.max(0,Math.floor(Number(body.lastMessageId)||0));
 await ensureMessageReads();
 // Acknowledgments cannot mark messages that have not yet been received from the server.
 const last=await get(db,'SELECT MAX(id) AS id FROM messages WHERE receiver=? AND sender=? AND id<=?',me.id,peer,maxId);
 if(last?.id)await run(db,'INSERT INTO message_reads(user_id,peer_id,last_read_id) VALUES(?,?,?) ON CONFLICT(user_id,peer_id) DO UPDATE SET last_read_id=MAX(message_reads.last_read_id,excluded.last_read_id)',me.id,peer,Number(last.id));
 return json({ok:true});
}
if(method==='GET'&&route.startsWith('/api/messages/')){const other=route.split('/').pop();if(!await isFriend(db,me.id,other))throw fail(403,'Сообщения доступны только друзьям');const state=await get(db,'SELECT cleared_through_id AS id FROM chat_clears WHERE user_id=? AND peer_id=?',me.id,other);const rows=await all(db,'SELECT id,sender,receiver,body,created_at FROM (SELECT * FROM messages WHERE id>? AND ((sender=? AND receiver=?) OR (sender=? AND receiver=?)) ORDER BY id DESC LIMIT 300) q ORDER BY id',Number(state?.id||0),me.id,other,other,me.id);return json({messages:rows})}
if(method==='DELETE'&&route.startsWith('/api/messages/')){
const peer=route.split('/').pop();
if(!await isFriend(db,me.id,peer))throw fail(403,'Переписку можно удалять только с другом');
const last=await get(db,'SELECT MAX(id) AS n FROM messages WHERE (sender=? AND receiver=?) OR (sender=? AND receiver=?)',me.id,peer,peer,me.id);
await run(db,'INSERT INTO chat_clears(user_id,peer_id,cleared_through_id) VALUES(?,?,?) ON CONFLICT(user_id,peer_id) DO UPDATE SET cleared_through_id=MAX(chat_clears.cleared_through_id,excluded.cleared_through_id)',me.id,peer,Number(last?.n||0));
return json({ok:true});
}
if(method==='POST'&&route==='/api/messages'){const b=await readJson(req),other=String(b.userId||''),body=String(b.body||'').trim();if(!body||body.length>1000)throw fail(400,'Введите текст до 1000 символов');if(!await isFriend(db,me.id,other))throw fail(403,'Сообщения доступны только друзьям');await run(db,'INSERT INTO messages(sender,receiver,body) VALUES(?,?,?)',me.id,other,body);return json({ok:true})}
if(method==='GET'&&route==='/api/ranking'){const metric=['level','coins','trophies','battles','depth'].includes(url.searchParams.get('metric'))?url.searchParams.get('metric'):'level',scope=url.searchParams.get('scope')==='friends';
const rows=await all(db,`SELECT u.id,u.nickname,s.game FROM saves s JOIN users u ON u.id=s.user_id WHERE (?=0 OR u.id=? OR EXISTS(SELECT 1 FROM friends f WHERE f.status='accepted' AND ((f.user_a=? AND f.user_b=u.id) OR (f.user_b=? AND f.user_a=u.id)))) LIMIT 500`,scope?1:0,me.id,me.id,me.id);
const scores=rows.map(({game,...u})=>{let f;try{f=JSON.parse(game).farm||{}}catch{f={}}const trophies=Object.values(f.travelTrophies||{}).reduce((n,x)=>n+(x&&typeof x==='object'?Object.values(x).filter(Boolean).length:0),0);
let xp=Number(f.xp)||0;return {...u,score:metric==='level'?Math.floor(Math.pow(Math.max(0,xp)/10.052331033722023,.65))+1:metric==='coins'?Number(f.coins)||0:metric==='depth'?Number(f.mineDepth)||0:metric==='trophies'?trophies:Number(f.totals?.battles)||0}}).sort((a,b)=>b.score-a.score||a.nickname.localeCompare(b.nickname)).slice(0,100);
return json({ranking:scores,metric,scope:scope?'friends':'all'})}
if(method==='GET'&&route==='/api/gifts'){const rows=await all(db,'SELECT g.*,us.nickname AS sender_name,ur.nickname AS receiver_name FROM gifts g JOIN users us ON us.id=g.sender JOIN users ur ON ur.id=g.receiver WHERE g.sender=? OR g.receiver=? ORDER BY g.id DESC LIMIT 50',me.id,me.id);return json({gifts:rows})}
if(method==='POST'&&route==='/api/gifts'){const b=await readJson(req),other=String(b.userId||''),item=String(b.item||'').trim(),amount=Number(b.amount);
if(!item||item.length>100||!Number.isSafeInteger(amount)||amount<1||amount>100000)throw fail(400,'Проверьте название и количество');
if(!await isFriend(db,me.id,other))throw fail(403,'Подарки доступны только друзьям');
try{await run(db,'INSERT INTO gifts(sender,receiver,item,amount) VALUES(?,?,?,?)',me.id,other,item,amount)}
catch(e){if(/insufficient stock/i.test(String(e)))throw fail(400,'Недостаточно предметов');if(/not friends/i.test(String(e)))throw fail(403,'Пользователь не в друзьях');throw e}
return json({ok:true})}
throw fail(404,'Маршрут не найден');
}
async function serveGame(req,env){
const me=await requireUser(req,env),save=await get(env.DB,'SELECT game,revision FROM saves WHERE user_id=?',me.id),identity=await get(env.DB,'SELECT tank_nickname FROM users WHERE id=?',me.id);if(!save)throw fail(404,'Сохранение отсутствует');
const u=new URL(req.url);u.pathname='/legacy.html';const asset=await env.ASSETS.fetch(new Request(u.toString()));if(!asset.ok)throw fail(500,'Игровой файл не найден');
let html=await asset.text(),serialized=JSON.stringify({game:JSON.parse(save.game),revision:save.revision,userId:me.id,serverNow:Date.now(),tankNickname:identity?.tank_nickname||null}).replace(/</g,'\\u003c');
const inject='<script>window.__TANKFARM_ONLINE__='+serialized+';window.__TF_CLOCK_ANCHOR__={server:window.__TANKFARM_ONLINE__.serverNow,wall:Date.now(),mono:performance.now()};'+"(function(){try{\nconst uid=window.__TANKFARM_ONLINE__.userId;\nconst ownerKey='tankfarm-cloud-owner',priorOwner=localStorage.getItem(ownerKey);\nconst raw=localStorage.getItem('tankfarm-v1');\nif(raw&&(!priorOwner||priorOwner===uid)){\n const old=JSON.parse(raw),incoming=window.__TANKFARM_ONLINE__.game.data;\n if(Array.isArray(old)&&Array.isArray(incoming)){\n  const allIds=new Set(incoming.flatMap(t=>(t.replayIds&&t.replayIds[1])||[]));\n  const missing=old.reduce((n,t)=>n+((t.replayIds&&t.replayIds[1])||[]).filter(id=>!allIds.has(id)).length,0);\n  const oldCount=old.reduce((n,t)=>n+(t.modes&&t.modes[1]||[]).length,0);\n  const cloudCount=incoming.reduce((n,t)=>n+(t.modes&&t.modes[1]||[]).length,0);\n  if(missing>0||(oldCount>cloudCount&&missing===0)){\n   const key='tankfarm-replay-recovery-'+uid;\n   const earlier=localStorage.getItem(key);\n   const earlierCount=earlier?JSON.parse(earlier).data.reduce((n,t)=>n+(t.modes&&t.modes[1]||[]).length,0):0;\n   if(!earlier||oldCount>earlierCount)localStorage.setItem(key,JSON.stringify({data:old,farm:JSON.parse(localStorage.getItem('tankfarm-farm')||'{}'),savedAt:new Date().toISOString(),missingAtStartup:missing,previousOwnerKnown:!!priorOwner}));\n   window.__TANKFARM_RECOVERY_ALERT__=true;\n  }\n }\n}\nlocalStorage.setItem(ownerKey,uid);\n}catch(e){window.__TANKFARM_RECOVERY_ERROR__=String(e)}})();"+';localStorage.setItem("tankfarm-v1",JSON.stringify(window.__TANKFARM_ONLINE__.game.data));localStorage.setItem("tankfarm-farm",JSON.stringify(window.__TANKFARM_ONLINE__.game.farm));</script><script defer src="/game-bridge.js?v=20270101-birthday-v1"></script><script defer src="/game-ui.js"></script><script defer src="/social-ui.js"></script><script defer src="/newyear2027.js?v=20261224-release112"></script><script defer src="/railway.js?v=20261222-rail-v11"></script><script defer src="/seasonal-events.js?v=20261222-events-v3"></script><script defer src="/tf2/tf2.js?v=20261218-name-timer"></script><script defer src="/pwa-install.js?v=20261218-a"></script>';
html=html.replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#172820"><meta name="apple-mobile-web-app-capable" content="yes"><link rel="manifest" href="/manifest.webmanifest?v=20261218-name-timer"><link rel="icon" href="/pwa/icon-192.png?v=field3" sizes="192x192" type="image/png">');
html=html.replace('<script>',inject+'<script>').replace('function save(){','function save(){if(!devSnapshot&&window.queueTankFarmCloudSave)window.queueTankFarmCloudSave();');
if(new URL(req.url).pathname==='/game'){
 html=html.replace('<html lang="ru">','<html lang="ru" data-tf2-entry>').replace('<title>Tank Farm</title>','<title>TankFarm</title><style>html[data-tf2-entry] body>main:not(#tf2Overlay),html[data-tf2-entry] body>#estateHUD{display:none!important}html[data-tf2-entry] body{background:#10231f}#tf2Startup{font:16px system-ui;transition:opacity .25s}#tf2Startup h2{font-size:clamp(34px,6vw,64px);letter-spacing:.09em;margin:0;color:#ffe1a0}#tf2Startup progress{width:min(360px,75vw);height:12px;accent-color:#e8bc69;margin:18px auto}#tf2Startup button{margin:12px auto;max-width:180px}</style>');
 html=html.replace('<div id="estateHUD">','<div id="tf2Startup" style="position:fixed;inset:0;display:grid;place-content:center;text-align:center;padding:24px;background:#172820;color:#f1ddab;z-index:2147483647"><h2>TANKFARM</h2><p id="tf2StartupMessage">Подготовка усадьбы…</p><progress id="tf2StartupProgress" max="6" value="0"></progress><button id="tf2StartupRetry" hidden onclick="location.reload()">Обновить страницу</button><noscript>Для игры необходимо включить JavaScript.</noscript></div><script>setTimeout(function(){var b=document.getElementById("tf2StartupRetry");if(b)b.hidden=false},15000)</script><div id="estateHUD">');
}else{
 html=html.replace('<script defer src="/tf2/tf2.js?v=20261218-name-timer"></script>','');
}

if(env.TANKFARM_STAGING_DEV==='enabled'&&new URL(req.url).hostname==='tankfarm-staging.cvote3.workers.dev'){
  html=html.replace('<script defer src="/tf2/tf2.js?v=20261218-name-timer"></script>','<script defer src="/festival-art.js?v=20261222-fixes-v5"></script><script defer src="/festival-games.js?v=20261222-fixes-v5"></script><script defer src="/festivals.js?v=20261224-hidden-rewards-v1"></script><script defer src="/zarechye-ops.js?v=20261223-visual-v1"></script><script defer src="/tf2/tf2.js?v=20270101-birthday-v1"></script><script type="module" src="/tf2/character.js?v=20261223-progression-v1"></script>');
  html=html.replace('</html>','<script type="module" src="/birthday.js?v=20270101-v2"></script><script defer src="/staging-dev.js?v=20270101-birthday-v1"></script></html>');
  html=html.replace('window.__TANKFARM_ONLINE__='+serialized+';','window.__TANKFARM_ONLINE__='+serialized+';window.__TANKFARM_DEV_ALLOWED__=true;window.__TF_BIRTHDAY_RECIPIENT__='+JSON.stringify(String(me.nickname).toLowerCase()==='arrrrrrrrimchik')+';');
}

if(new URL(req.url).pathname==='/widget'){
 // A real narrow layout, rather than a scaled-down desktop page.
 const widgetStyle=`<style id="tfWidgetStyle">
 html{width:100%;height:100%;overflow:hidden}
 body.tfWidget{margin:0;width:100%;height:100dvh;overflow:hidden!important;background:transparent!important;color:#eef6e6;font-size:12px}
 body.tfWidget #tfWidgetFrame{display:flex;flex-direction:column;width:100%;height:100dvh;min-width:0;background:rgba(18,30,21,.97);border:1px solid #6c8c65;border-radius:9px;overflow:hidden}
 body.tfWidget #tfWidgetBar{height:36px;flex:none;display:flex;align-items:center;gap:6px;padding:3px 6px;background:#243724;border-bottom:1px solid #6c8c65}
 body.tfWidget #tfWidgetBar strong{flex:1;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 body.tfWidget #tfWidgetBar button{font-size:11px;min-height:26px;padding:3px 8px;white-space:nowrap}
 body.tfWidget #tfWidgetContent{flex:1;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain}
 body.tfWidget #estateHUD{position:static;z-index:auto;display:flex;flex-wrap:wrap;gap:5px;padding:6px;font-size:11px}
 body.tfWidget #estateHUD>div:first-of-type{min-width:0}
 body.tfWidget #estateHUD progress{width:100px;height:7px}
 body.tfWidget #estateHUD .tfHudButtons{display:none!important}
 body.tfWidget #estateHUD #tfOnlineGame{font-size:10px}
 body.tfWidget #hudCoins{font-size:11px}
 body.tfWidget main{width:100%;max-width:none;min-width:0;margin:0;padding:5px;overflow:hidden}
 body.tfWidget main>h1,body.tfWidget main>small,body.tfWidget main>section.row{display:none!important}
 body.tfWidget section,body.tfWidget article{min-width:0;padding:7px;margin:5px 0;border-radius:7px}
 body.tfWidget h2{font-size:15px;overflow-wrap:anywhere}
 body.tfWidget p,body.tfWidget small{overflow-wrap:anywhere}
 body.tfWidget button,body.tfWidget input,body.tfWidget select{max-width:100%;min-width:0;min-height:29px;font-size:11px;padding:4px 6px;overflow-wrap:anywhere}
 body.tfWidget .row{gap:4px;flex-wrap:wrap}
 body.tfWidget main>nav{display:none!important}
 body.tfWidget #world{display:none!important}
 body.tfWidget #garage{display:none!important}
 body.tfWidget #farm{display:block!important;max-width:100%;min-width:0}
 body.tfWidget #farm>section:first-child{display:none}
 body.tfWidget #farm>div.row{display:flex;gap:4px;overflow-x:auto;flex-wrap:nowrap;white-space:nowrap;padding:4px 0}
 body.tfWidget #farm>div.row button{flex:none}
 body.tfWidget .fieldlayout{display:block!important}
 body.tfWidget .fieldboard{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;padding:4px}
 body.tfWidget .fieldtile{min-width:0;font-size:10px}
 body.tfWidget .farmgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
 body.tfWidget .animalGrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px}
 body.tfWidget .animalGrid button{min-height:64px;font-size:10px}
 body.tfWidget .animalFilters,body.tfWidget .marketTabs{gap:3px}
 body.tfWidget .animalFilters button{font-size:10px}
 body.tfWidget .roomGrid{grid-template-columns:repeat(2,minmax(0,1fr))}
 body.tfWidget .pondGrid{padding:5px;border-width:2px;border-radius:9px}
 body.tfWidget .marketList{max-height:none;overflow:visible}
 body.tfWidget .seedscroll{max-height:42dvh}
 body.tfWidget .house3d svg,body.tfWidget .visual svg{max-width:100%;height:auto}
 body.tfWidget #constructionDialog{max-width:calc(100vw - 12px)}
 body.tfWidget.tfWidgetCollapsed #tfWidgetFrame{height:36px;border-radius:8px}
 body.tfWidget.tfWidgetCollapsed #tfWidgetContent{display:none!important}
 body.tfWidget.tfWidgetCollapsed #tfWidgetCollapse{display:none}
 body.tfWidget:not(.tfWidgetCollapsed) #tfWidgetExpand{display:none}
 @media(max-width:280px){
 body.tfWidget #estateHUD{gap:3px;padding:4px}
 body.tfWidget #hudMail{font-size:10px}
 body.tfWidget .animalGrid,body.tfWidget .roomGrid,body.tfWidget .farmgrid{grid-template-columns:repeat(2,minmax(0,1fr))}
 body.tfWidget h2{font-size:13px}
 }
 </style>`;
 const widgetBar='<div id="tfWidgetBar"><strong>🌾 Tank Farm</strong><button id="tfWidgetExpand" type="button">Открыть</button><button id="tfWidgetCollapse" type="button">− Свернуть</button></div>';
 const widgetInit=`<script>(function(){
 var body=document.body;
 body.classList.add('tfWidget');
 var content=document.getElementById('tfWidgetContent');
 if(!content){return}
 // Always start expanded: click-through mode may block the first interaction.
 var expand=document.getElementById('tfWidgetExpand');
 var collapse=document.getElementById('tfWidgetCollapse');
 expand.addEventListener('click',function(e){e.stopPropagation();body.classList.remove('tfWidgetCollapsed')});
 collapse.addEventListener('click',function(e){e.stopPropagation();body.classList.add('tfWidgetCollapsed')});
 // Start on the farm tab, not on the full-width world map.
 try{if(typeof tab==='function'){farmPage='Поле';tab(true)}}catch(e){console.error('Tank Farm widget initialization',e)}
 })();<\/script>`;
 html=html.replace('</style>','</style>'+widgetStyle);
 html=html.replace('<div id="estateHUD">','<div id="tfWidgetFrame">'+widgetBar+'<div id="tfWidgetContent"><div id="estateHUD">');
 html=html.replace('</html>','</div></div>'+widgetInit+'<link rel="stylesheet" href="/tf2/premium-hud.css?v=20261225-release114"><script type="module">import {attach} from "/estate-network-ui.js?v=20261224-calendar-test-v2";attach(document.body);</script></html>');
 // Stage injects developer tools after </script>; preserve those scripts outside the content frame.
 if(!html.includes('id="tfWidgetContent"'))throw fail(500,'Не удалось подготовить компактный виджет');
}
return new Response(html,{headers:{'content-type':'text/html; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}})
}
export default {async fetch(req,env){try{
const url=new URL(req.url),origin=req.headers.get('origin');
if(origin&&new URL(origin).origin!==url.origin)throw fail(403,'Недопустимый источник');
if(req.method==='GET'&&/^\/pwa\/icon-(192|512)\.png$/.test(url.pathname)){
 const size=Number(url.pathname.match(/(192|512)/)[1]);
 return new Response(tankFarmIconPng(size),{headers:{'content-type':'image/png','cache-control':'public, max-age=86400','x-content-type-options':'nosniff'}})
}
if(url.pathname==='/legacy.html')return Response.redirect(url.origin+'/',302);
if(url.pathname==='/tf2/hud-inspection.html'&&(env.TANKFARM_STAGING_DEV!=='enabled'||url.hostname!=='tankfarm-staging.cvote3.workers.dev'))throw fail(404,'Страница не найдена');
if(url.pathname.startsWith('/api/'))return await api(req,env,url);
if(url.pathname==='/game')return await serveGame(req,env);
if(url.pathname==='/widget'){try{return await serveGame(req,env)}catch(e){if(e.code===401)return Response.redirect(url.origin+'/',302);throw e}}
return env.ASSETS.fetch(req)
}catch(e){if(!e.code||e.code>=500)console.error('TankFarm worker error:',e);return json({error:e.code?e.message:'Ошибка сервера'},e.code||500)}}};
