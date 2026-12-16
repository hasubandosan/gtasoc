// Розыск только при свидетелях. Патрульные — записи в world.npcs с cop:true.
import{dist,move,blocked}from'../core/world.js';
const CALL=5,HIDE=15,SIGHT=30;
export default{id:'police',init({world,bus}){const w=world.wanted??={stars:0,hide:0,calls:[],seq:0};
const raise=()=>{w.stars=Math.min(5,w.stars+1);w.hide=HIDE;bus.emit('toast','Вас объявили в розыск')};
bus.on('npc:hit',({npcId})=>{const p=world.player,v=world.npcs.find(n=>n.id===npcId);
if(v?.cop)return raise();
// друзья (отношения от 40) не сдают
for(const n of world.npcs){if(n.cop||n.carId||n.rel>=40||dist(n,p)>15||w.calls.some(c=>c.id===n.id))continue;
w.calls.push({id:n.id,t:CALL});if(n.state!=='AGGRO'){n.state='FLEE';n.t=CALL+1}}});
if(typeof document!=='undefined'){const el=this.el=document.createElement('div');
el.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);font-size:22px;color:#ffd23e;text-shadow:0 1px 3px #000;text-align:center;pointer-events:none';document.body.append(el)}
this.raise=raise;this.grab=0},
update({world,bus},dt){const p=world.player,w=world.wanted;
if(w.calls.length){for(const c of w.calls)c.t-=dt;if(w.calls.some(c=>c.t<=0)){w.calls=[];this.raise()}}
let cops=world.npcs.filter(n=>n.cop);
if(!w.stars){if(cops.length)world.npcs=world.npcs.filter(n=>!n.cop)}
else{
if(!p.inside){
// отставшие убираются, взамен приходят новые
world.npcs=world.npcs.filter(n=>!n.cop||dist(n,p)<80);cops=world.npcs.filter(n=>n.cop);
if(cops.length<Math.min(4,w.stars)){const a=Math.random()*6.28,x=p.x+Math.sin(a)*35,z=p.z+Math.cos(a)*35;
if(!blocked(world,x,z,1))world.npcs.push({id:'cop'+ ++w.seq,name:'Патрульный',cop:true,trait:'cop',wealth:'cop',x,z,a:0,rel:0,hp:100,state:'WANDER',t:0})}
let near=false,held=false;
for(const n of cops){const d=dist(n,p);if(d<SIGHT)near=true;
n.detour=Math.max(0,(n.detour||0)-dt);if(!n.detour)n.a=Math.atan2(p.x-n.x,p.z-n.z);
const car=world.cars.find(c=>c.id===p.carId);
if(d<(car?2.8:1.5)){if(!car||Math.abs(car.speed)<2)held=true;continue}
if(move(world,n,Math.sin(n.a)*5.5*dt,Math.cos(n.a)*5.5*dt)){
n.a+=[.8,-.8,1.6,-1.6,2.4].find(o=>!blocked(world,n.x+Math.sin(n.a+o)*1.5,n.z+Math.cos(n.a+o)*1.5,.5))??3.14;n.detour=.7}}
w.hide=near?HIDE:w.hide-dt;this.grab=held?this.grab+dt:0;
if(this.grab>1){const fine=Math.min(p.money,50*w.stars);p.money-=fine;Object.assign(w,{stars:0,calls:[]});this.grab=0;
Object.assign(p,{x:6,z:6,carId:null});bus.emit('toast',`Задержан. Штраф ${fine} ₽`)}}
else w.hide-=dt;
if(w.stars&&w.hide<=0){w.stars=0;bus.emit('toast','Розыск снят')}}
if(this.el)this.el.textContent=w.stars?'★'.repeat(w.stars)+'☆'.repeat(5-w.stars):w.calls.length?'Свидетель звонит…':''}}
