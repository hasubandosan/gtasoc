// Звуки из mods/sounds.json {"ключ":"файл"}; замена файлов подхватывается на лету.
export default{id:'audio',init({bus}){this.buf=new Map;this.t=0;this.busy=false;this.step=0;this.last=null;
const unlock=()=>{this.ac??=new AudioContext;this.ac.resume()};addEventListener('pointerdown',unlock);addEventListener('keydown',unlock);
this.play=key=>{const b=this.buf.get(key)?.data;if(!b||this.ac.state!=='running')return;const s=this.ac.createBufferSource();s.buffer=b;s.connect(this.ac.destination);s.start();return s};
bus.on('input:action',({action})=>{if(action==='attack')this.play('punch');if(action==='phone')this.play('phone')});
bus.on('npc:hit',()=>this.play('hit'));
bus.on('panel',({trait})=>{this.voice?.stop();this.voice=this.play('voice_'+trait)})},
async sync(){try{const r=await fetch('./mods/sounds.json',{cache:'no-store'});if(!r.ok)return;const list=await r.json();
for(const key of this.buf.keys())if(!list[key])this.buf.delete(key);
for(const[key,file]of Object.entries(list)){const url='./mods/'+file,h=await fetch(url,{method:'HEAD',cache:'no-store'});if(!h.ok){this.buf.delete(key);continue}
const stamp=url+h.headers.get('last-modified')+h.headers.get('content-length');if(this.buf.get(key)?.stamp===stamp)continue;
const bytes=await(await fetch(url,{cache:'no-store'})).arrayBuffer();
try{this.buf.set(key,{stamp,data:await this.ac.decodeAudioData(bytes)})}catch{this.buf.set(key,{stamp});console.warn('Не читается звук',file)}}
}catch(e){console.warn('sounds.json',e)}},
update({world,input},dt){if(!this.ac)return;
if((this.t-=dt)<=0&&!this.busy){this.t=2;this.busy=true;this.sync().finally(()=>this.busy=false)}
const p=world.player,car=world.cars.find(c=>c.id===p.carId),data=this.buf.get('engine')?.data;
if(this.engine&&(!car||this.engine.buffer!==data)){this.engine.stop();this.engine=null}
if(car&&data&&!this.engine){const s=this.engine=this.ac.createBufferSource();s.buffer=data;s.loop=true;s.connect(this.ac.destination);s.start()}
if(this.engine)this.engine.playbackRate.value=.7+Math.abs(car.speed)/18;
if(!car&&(input.f||input.s)&&(this.step-=dt)<=0){this.step=p.running?.28:.45;this.play('step')}}}
