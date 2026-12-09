'use strict';
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const express=require('express');
const {Pool}=require('pg');
const {rateLimit}=require('express-rate-limit');
const app=express();
app.disable('x-powered-by');
app.use(express.json({limit:'2mb'}));
const pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.DATABASE_URL?.includes('localhost')?false:undefined,max:8});
const APP_PORT=Number(process.env.PORT||3000);
const cookieName='tf_session';
const namePattern=/^[a-zA-Zа-яА-ЯёЁ0-9_]{3,24}$/u;
const newid=()=>crypto.randomUUID();
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const cookieValue=()=>crypto.randomBytes(32).toString('base64url');
function passwordHash(password,salt=crypto.randomBytes(16).toString('hex')){return salt+':'+crypto.scryptSync(password,salt,64).toString('hex')}
function verify(password,stored){try{let [salt,digest]=stored.split(':');let got=crypto.scryptSync(password,salt,64);let reference=Buffer.from(digest,'hex');return reference.length===got.length&&crypto.timingSafeEqual(got,reference)}catch{return false}}
const asyncRoute=f=>(req,res,next)=>Promise.resolve(f(req,res,next)).catch(next);
function err(code,message){const e=new Error(message);e.status=code;return e}
async function query(sql,args=[]){return(await pool.query(sql,args)).rows}
async function init(){
await pool.query(`
CREATE TABLE IF NOT EXISTS users(id uuid PRIMARY KEY, nickname varchar(24) NOT NULL, nickname_key varchar(24) UNIQUE NOT NULL, password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS sessions(token_hash text PRIMARY KEY, user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
CREATE TABLE IF NOT EXISTS saves(user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, revision bigint NOT NULL DEFAULT 0, game jsonb NOT NULL DEFAULT '{"data":[],"farm":{}}', updated_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS friends(user_a uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, user_b uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, status text NOT NULL CHECK(status IN ('pending','accepted')), requester uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at timestamptz DEFAULT now(), PRIMARY KEY(user_a,user_b), CHECK(user_a<>user_b));
CREATE TABLE IF NOT EXISTS messages(id bigserial PRIMARY KEY, sender uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, receiver uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, body varchar(1000) NOT NULL, created_at timestamptz DEFAULT now());
CREATE INDEX IF NOT EXISTS idx_messages_pair ON messages(sender,receiver,created_at);
CREATE TABLE IF NOT EXISTS gifts(id bigserial PRIMARY KEY, sender uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, receiver uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE, item varchar(100) NOT NULL, amount integer NOT NULL CHECK(amount>0), created_at timestamptz DEFAULT now());
`);
}
function sessionCookie(req,token){const secure=req.secure||(req.headers['x-forwarded-proto']==='https');return cookieName+'='+token+'; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000'+(secure?'; Secure':'')}
async function me(req,res,next){try{const raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookieName+'='));if(!raw)return next(err(401,'Войдите в аккаунт'));const token=raw.slice(cookieName.length+1);const rows=await query('SELECT u.id,u.nickname FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()',[hash(token)]);if(!rows.length)return next(err(401,'Сессия истекла'));req.user=rows[0];req.sessionToken=token;next()}catch(e){next(e)}}
function csrf(req,res,next){const origin=req.get('origin');const hostname=req.get('host');if(origin){try{if(new URL(origin).host!==hostname)return next(err(403,'Недопустимый источник'))}catch{return next(err(403,'Недопустимый источник'))}}next()}
app.use('/api',csrf);
const authLimit=rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:'draft-7',legacyHeaders:false});
app.get('/api/health',asyncRoute(async(req,res)=>{await query('SELECT 1');res.json({ok:true})}));
function publicUser(u){return{id:u.id,nickname:u.nickname}}
app.post('/api/register',authLimit,asyncRoute(async(req,res)=>{
const nickname=String(req.body.nickname||'').trim(),password=String(req.body.password||'');
if(!namePattern.test(nickname))throw err(400,'Никнейм: 3–24 символа, буквы, цифры и _');
if(password.length<8||password.length>128)throw err(400,'Пароль: от 8 до 128 символов');
const id=newid(),pass=passwordHash(password);
const client=await pool.connect();try{await client.query('BEGIN');await client.query('INSERT INTO users(id,nickname,nickname_key,password_hash) VALUES($1,$2,$3,$4)',[id,nickname,nickname.toLowerCase(),pass]);await client.query('INSERT INTO saves(user_id,game) VALUES($1,$2)',[id,JSON.stringify({data:[],farm:{coins:3000,xp:0,house:1,plots:[null,null],stock:{},mail:[],paid:{},jobs:[],build:{},decor:[],trees:[],lastAid:0}})]);await client.query('COMMIT')}catch(e){await client.query('ROLLBACK');if(e.code==='23505')throw err(409,'Никнейм уже занят');throw e}finally{client.release()}
const token=cookieValue();await query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval \'30 days\')',[hash(token),id]);res.setHeader('Set-Cookie',sessionCookie(req,token));res.json({user:{id,nickname}})
}));
app.post('/api/login',authLimit,asyncRoute(async(req,res)=>{
const nickname=String(req.body.nickname||'').trim(),password=String(req.body.password||'');
const row=(await query('SELECT * FROM users WHERE nickname_key=$1',[nickname.toLowerCase()]))[0];
if(!row||!verify(password,row.password_hash))throw err(401,'Неверный никнейм или пароль');
const token=cookieValue();await query('INSERT INTO sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval \'30 days\')',[hash(token),row.id]);res.setHeader('Set-Cookie',sessionCookie(req,token));res.json({user:publicUser(row)})
}));
app.post('/api/logout',me,asyncRoute(async(req,res)=>{await query('DELETE FROM sessions WHERE token_hash=$1',[hash(req.sessionToken)]);res.setHeader('Set-Cookie',cookieName+'=; HttpOnly; Path=/; Max-Age=0; SameSite=Lax');res.json({ok:true})}));
app.get('/api/me',me,(req,res)=>res.json({user:req.user}));
app.get('/api/save',me,asyncRoute(async(req,res)=>{const s=(await query('SELECT game,revision FROM saves WHERE user_id=$1',[req.user.id]))[0];res.json(s||{game:null,revision:0})}));
function validateGame(game){if(!game||typeof game!=='object'||Array.isArray(game)||!Array.isArray(game.data)||game.data.length>1000||!game.farm||typeof game.farm!=='object'||Array.isArray(game.farm)||JSON.stringify(game).length>1200000)throw err(400,'Недопустимый формат сохранения');}
app.put('/api/save',me,asyncRoute(async(req,res)=>{
const {game,revision}=req.body;validateGame(game);
if(!Number.isSafeInteger(revision)||revision<0)throw err(400,'Неверная версия');
const result=await pool.query('UPDATE saves SET game=$1,revision=revision+1,updated_at=now() WHERE user_id=$2 AND revision=$3 RETURNING revision',[JSON.stringify(game),req.user.id,revision]);
if(!result.rowCount)throw err(409,'Сохранение изменилось на другом устройстве — обновите страницу');
res.json({revision:Number(result.rows[0].revision)});
}));
app.get('/api/players',me,asyncRoute(async(req,res)=>{
const search=String(req.query.q||'').trim().slice(0,24);
if(search.length<2)return res.json({players:[]});
const rows=await query('SELECT id,nickname FROM users WHERE nickname_key LIKE $1 AND id<>$2 ORDER BY nickname LIMIT 20',[search.toLowerCase()+'%',req.user.id]);
res.json({players:rows});
}));
async function isFriend(a,b,tx=pool){const [x,y]=[a,b].sort();const r=await tx.query('SELECT 1 FROM friends WHERE user_a=$1 AND user_b=$2 AND status=$3',[x,y,'accepted']);return r.rowCount>0}
async function friendState(id){return query(`SELECT u.id,u.nickname,f.status,(f.requester=$1) AS requested_by_me FROM friends f JOIN users u ON u.id=CASE WHEN f.user_a=$1 THEN f.user_b ELSE f.user_a END WHERE f.user_a=$1 OR f.user_b=$1 ORDER BY f.created_at DESC`,[id])}
app.get('/api/friends',me,asyncRoute(async(req,res)=>res.json({friends:await friendState(req.user.id)})));
app.post('/api/friends/request',me,asyncRoute(async(req,res)=>{
const dest=String(req.body.nickname||'').trim().toLowerCase();
const user=(await query('SELECT id FROM users WHERE nickname_key=$1',[dest]))[0];if(!user||user.id===req.user.id)throw err(404,'Игрок не найден');
const [a,b]=[req.user.id,user.id].sort();
await query("INSERT INTO friends(user_a,user_b,status,requester) VALUES($1,$2,'pending',$3) ON CONFLICT DO NOTHING",[a,b,req.user.id]);res.json({ok:true})
}));
app.post('/api/friends/accept',me,asyncRoute(async(req,res)=>{
const other=String(req.body.userId||'');const [a,b]=[req.user.id,other].sort();
const r=await pool.query("UPDATE friends SET status='accepted' WHERE user_a=$1 AND user_b=$2 AND status='pending' AND requester<>$3",[a,b,req.user.id]);if(!r.rowCount)throw err(404,'Заявка не найдена');res.json({ok:true});
}));
app.post('/api/friends/remove',me,asyncRoute(async(req,res)=>{
const other=String(req.body.userId||'');const [a,b]=[req.user.id,other].sort();
await query('DELETE FROM friends WHERE user_a=$1 AND user_b=$2',[a,b]);res.json({ok:true});
}));
app.get('/api/messages/:id',me,asyncRoute(async(req,res)=>{
const other=req.params.id;if(!await isFriend(req.user.id,other))throw err(403,'Сообщения доступны только друзьям');
const rows=await query('SELECT id,sender,receiver,body,created_at FROM (SELECT * FROM messages WHERE (sender=$1 AND receiver=$2) OR (sender=$2 AND receiver=$1) ORDER BY created_at DESC LIMIT 100) q ORDER BY created_at',[req.user.id,other]);
res.json({messages:rows})
}));
app.post('/api/messages',me,asyncRoute(async(req,res)=>{
const other=String(req.body.userId||''),body=String(req.body.body||'').trim();
if(!body||body.length>1000)throw err(400,'Введите текст до 1000 символов');
if(!await isFriend(req.user.id,other))throw err(403,'Сообщения доступны только друзьям');
await query('INSERT INTO messages(sender,receiver,body) VALUES($1,$2,$3)',[req.user.id,other,body]);res.json({ok:true})
}));
app.get('/api/ranking',me,asyncRoute(async(req,res)=>{
const metric=['level','coins','trophies','battles','depth'].includes(req.query.metric)?req.query.metric:'level';
const friends=req.query.scope==='friends';
const expr={level:"floor(power(GREATEST(COALESCE((s.game->'farm'->>'xp')::numeric,0),0)/10.052331033722023,0.65))+1",coins:"COALESCE((s.game->'farm'->>'coins')::numeric,0)",trophies:"COALESCE((SELECT count(*) FROM jsonb_each(CASE WHEN jsonb_typeof(s.game->'farm'->'travelTrophies')='object' THEN s.game->'farm'->'travelTrophies' ELSE '{}'::jsonb END) co CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(co.value)='object' THEN co.value ELSE '{}'::jsonb END) trophy WHERE trophy.value <> '0'::jsonb),0)",battles:"COALESCE((s.game->'farm'->'totals'->>'battles')::numeric,0)",depth:"COALESCE((s.game->'farm'->>'mineDepth')::numeric,0)"}[metric];
const rows=await query(`SELECT u.id,u.nickname,(${expr}) AS score FROM saves s JOIN users u ON u.id=s.user_id WHERE ($1::boolean=FALSE OR u.id=$2 OR EXISTS (SELECT 1 FROM friends f WHERE f.status='accepted' AND ((f.user_a=$2 AND f.user_b=u.id) OR (f.user_b=$2 AND f.user_a=u.id)))) ORDER BY score DESC,u.nickname LIMIT 100`,[friends,req.user.id]);res.json({ranking:rows,metric,scope:friends?'friends':'all'})
}));
app.get('/api/gifts',me,asyncRoute(async(req,res)=>{const rows=await query('SELECT g.id,g.item,g.amount,g.created_at,g.sender,g.receiver,us.nickname AS sender_name,ur.nickname AS receiver_name FROM gifts g JOIN users us ON us.id=g.sender JOIN users ur ON ur.id=g.receiver WHERE g.sender=$1 OR g.receiver=$1 ORDER BY g.created_at DESC LIMIT 50',[req.user.id]);res.json({gifts:rows})}));
app.post('/api/gifts',me,asyncRoute(async(req,res)=>{
const other=String(req.body.userId||''),item=String(req.body.item||'').trim(),amount=Number(req.body.amount);
if(!item||item.length>100||!Number.isSafeInteger(amount)||amount<1||amount>100000)throw err(400,'Проверьте название и количество');
const client=await pool.connect();try{
await client.query('BEGIN');
if(!await isFriend(req.user.id,other,client))throw err(403,'Подарки доступны только друзьям');
const ids=[req.user.id,other].sort();const a=await client.query('SELECT user_id,game FROM saves WHERE user_id=ANY($1::uuid[]) ORDER BY user_id FOR UPDATE',[ids]);
if(a.rows.length!==2)throw err(404,'Сохранение получателя не найдено');
const sender=a.rows.find(x=>x.user_id===req.user.id),receiver=a.rows.find(x=>x.user_id===other);
const stock=sender.game.farm.stock||{},dst=receiver.game.farm.stock||{};
if(typeof stock[item]!=='number'||!Number.isSafeInteger(stock[item])||stock[item]<amount)throw err(400,'Недостаточно предметов');
if(!Number.isSafeInteger(dst[item]||0)||(dst[item]||0)+amount>Number.MAX_SAFE_INTEGER)throw err(400,'Недопустимое количество предметов');
stock[item]-=amount;dst[item]=(dst[item]||0)+amount;
await client.query('UPDATE saves SET game=$1,revision=revision+1,updated_at=now() WHERE user_id=$2',[JSON.stringify(sender.game),req.user.id]);
await client.query('UPDATE saves SET game=$1,revision=revision+1,updated_at=now() WHERE user_id=$2',[JSON.stringify(receiver.game),other]);
await client.query('INSERT INTO gifts(sender,receiver,item,amount) VALUES($1,$2,$3,$4)',[req.user.id,other,item,amount]);
await client.query('COMMIT');res.json({ok:true})
}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}
}));
app.get('/game',me,asyncRoute(async(req,res)=>{
const row=(await query('SELECT game,revision FROM saves WHERE user_id=$1',[req.user.id]))[0];
if(!row)throw err(404,'Сохранение отсутствует');
const safe=JSON.stringify({game:row.game,revision:Number(row.revision)}).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
let html=fs.readFileSync(path.join(__dirname,'legacy.html'),'utf8');
const inject=`<script>window.__TANKFARM_ONLINE__=${safe};localStorage.setItem('tankfarm-v1',JSON.stringify(window.__TANKFARM_ONLINE__.game.data));localStorage.setItem('tankfarm-farm',JSON.stringify(window.__TANKFARM_ONLINE__.game.farm));</script><script defer src="/game-bridge.js"></script>`;
html=html.replace('<script>',inject+'<script>');
html=html.replace("function save(){","function save(){if(window.queueTankFarmCloudSave)window.queueTankFarmCloudSave();");
res.set('Cache-Control','no-store');res.type('html').send(html);
}));
app.use(express.static(path.join(__dirname,'public'),{index:'index.html'}));
app.use((e,req,res,next)=>{if(res.headersSent)return next(e);if(!e.status||e.status>=500)console.error('API error:',e);res.status(e.status||500).json({error:e.status?e.message:'Внутренняя ошибка сервера'})});
init().then(()=>app.listen(APP_PORT,'0.0.0.0',()=>console.log('Tank Farm Online on port '+APP_PORT))).catch(e=>{console.error('Database initialization failed',e);process.exit(1)});
