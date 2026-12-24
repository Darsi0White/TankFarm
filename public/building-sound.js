/* Sound effects generated with the Sound plugin. Each file is a 12-slot
 * sprite; a single source is active at a time, never background music. */
const slots={construction:[0,0],field:[0,1],garden:[0,2],house:[0,3],animal:[0,4],pond:[0,5],market:[0,6],exchange:[0,7],well:[0,8],mine:[0,9],factory:[0,10],dig:[0,11],collection:[1,0],library:[1,0],trophy:[1,1],travel:[1,2],security:[1,3],computer:[1,4],fisher:[1,5],railway:[1,6],detective:[1,7],pets:[1,8],garage:[1,9],space:[1,10],festival:[1,11],winter:[1,11],love:[1,11],mail:[1,0]};
let ctx,gain,source,timer,token=0,current=null,repeating=false,button,slider;
let prefs={volume:.35,muted:false};try{Object.assign(prefs,JSON.parse(localStorage.getItem('tf-sound-settings')||'{}'))}catch{}
prefs.volume=Math.max(0,Math.min(1,Number(prefs.volume)||0));
const cache=new Map();
function save(){try{localStorage.setItem('tf-sound-settings',JSON.stringify(prefs))}catch{}}
function refresh(){if(button){button.textContent=prefs.muted||!prefs.volume?'🔇':'🔊';button.title=prefs.muted?'Включить звуки':'Выключить звуки';button.setAttribute('aria-pressed',String(prefs.muted));slider.value=String(Math.round(prefs.volume*100))}
 if(gain&&ctx)gain.gain.setTargetAtTime(prefs.muted?0:prefs.volume,ctx.currentTime,.045);}
async function unlock(){if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;ctx=new AC();gain=ctx.createGain();gain.connect(ctx.destination);refresh()}try{if(ctx.state!=='running')await ctx.resume()}catch{}return ctx.state==='running'}
function stop(){token++;clearTimeout(timer);timer=null;if(source){try{source.stop()}catch{}source=null}}
async function play(kind,repeat,id){
 if(id!==token||prefs.muted||!prefs.volume||document.hidden||!slots[kind])return;
 try{if(!await unlock()||id!==token)return;
  const [pack,slot]=slots[kind];
  if(!cache.has(pack))cache.set(pack,fetch('/sounds/estate-'+pack+'.mp3?v=20261224').then(r=>{if(!r.ok)throw Error('Sound unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(pack);throw e}));
  const buffer=await cache.get(pack);if(id!==token||document.hidden||prefs.muted)return;
  const s=ctx.createBufferSource();s.buffer=buffer;s.connect(gain);source=s;s.onended=()=>{if(source===s)source=null;if(repeat&&id===token)timer=setTimeout(()=>play(kind,true,id),2000)};s.start(0,slot*5,Math.min(4.98,buffer.duration-slot*5));
 }catch(e){console.warn('TankFarm sound',e)}
}
function enter(kind,repeat=false){stop();current=kind;repeating=repeat;if(!prefs.muted&&prefs.volume)play(kind,repeat,token)}
function leave(){stop();current=null;repeating=false}
export function attach(root){
 const host=root.querySelector('#tf2Audio');if(!host)return;button=document.createElement('button');button.type='button';button.setAttribute('aria-label','Включить или выключить звук');slider=document.createElement('input');slider.type='range';slider.min='0';slider.max='100';slider.step='1';slider.setAttribute('aria-label','Громкость звука');host.append(button,slider);
 button.onclick=()=>{prefs.muted=!prefs.muted;save();refresh();if(prefs.muted)stop();else if(current)enter(current,repeating);else unlock()};
 slider.oninput=()=>{const wasSilent=prefs.muted||!prefs.volume;prefs.volume=Number(slider.value)/100;if(prefs.volume)prefs.muted=false;save();refresh();if(!prefs.volume)stop();else if(wasSilent&&current)enter(current,repeating)};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(current&&repeating)enter(current,true)});
 window.TFBuildingSound={enter,leave};
 refresh();
}
