// Такси: карта → подача → поездка по дорогам. Машина taxi живёт в world.cars.
import{dist}from'../core/world.js';
const V=[-100,0,100],H=[0,100],K=.75,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const snap=p=>[...V.map(x=>({x,z:clamp(p.z,-34,196)})),...H.map(z=>({x:clamp(p.x,-196,196),z}))].sort((a,b)=>dist(a,p)-dist(b,p))[0];
export function findPath(a,b){const nodes=[a,b,...V.flatMap(x=>H.map(z=>({x,z})))],links=nodes.map(()=>[]);
for(const[key,along,list]of[['x','z',V],['z','x',H]])for(const v of list){
const on=nodes.map((n,i)=>i).filter(i=>nodes[i][key]===v).sort((i,j)=>nodes[i][along]-nodes[j][along]);
on.slice(1).forEach((j,k)=>{links[on[k]].push(j);links[j].push(on[k])})}
const cost=nodes.map(()=>1e9),prev=[],open=new Set(nodes.keys());cost[0]=0;
while(open.size){const i=[...open].sort((i,j)=>cost[i]-cost[j])[0];open.delete(i);
for(const j of links[i]){const c=cost[i]+dist(nodes[i],nodes[j]);if(c<cost[j]){cost[j]=c;prev[j]=i}}}
const path=[];for(let i=1;i!==undefined;i=prev[i])path.unshift(nodes[i]);return path}
export default{id:'taxi',init({world,bus}){this.ride=null;
const remove=()=>{world.cars=world.cars.filter(c=>c.id!=='taxi');if(world.player.carId==='taxi')world.player.carId=null;this.ride=null};
this.remove=remove;
this.order=target=>{const p=world.player;if(p.inside||p.carId)return bus.emit('toast','Такси не вызвать: выйди на улицу');
const pickup=snap(p),end=snap(target),price=20+Math.round(dist(pickup,end)/2);
if(p.money<price)return bus.emit('toast',`Поездка стоит ${price} ₽, не хватает`);
remove();const vertical=V.includes(pickup.x);
const start=vertical?{x:pickup.x,z:pickup.z+(pickup.z>150?-35:35)}:{x:pickup.x+(pickup.x>150?-35:35),z:pickup.z};
world.cars.push({id:'taxi',taxi:true,driverId:'taxi',...start,a:0,speed:0,color:0xf2c218});
this.ride={state:'come',path:[pickup],end,price,wait:60};bus.emit('toast',`Такси едет. Цена ${price} ₽`)};
bus.on('input:action',({action})=>{const p=world.player,r=this.ride,c=world.cars.find(c=>c.id==='taxi');if(!r)return;
if(action==='use'&&r.state==='wait'&&!p.carId&&!p.inside&&dist(p,c)<4){
if(p.money<r.price)return remove();p.money-=r.price;p.carId='taxi';r.state='ride';r.path=findPath({x:c.x,z:c.z},r.end).slice(1);bus.emit('toast','Поехали. F: пропустить поездку')}
else if(action==='interact'&&r.state==='ride'){Object.assign(c,r.end);r.path=[]}});
bus.on('taxi:open',()=>this.map(world))},
map(world){if(typeof document==='undefined')return;this.el?.remove();
const el=this.el=document.createElement('canvas');el.width=300;el.height=185;
el.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(94vw,600px);z-index:3;border:3px solid #111;border-radius:8px;touch-action:none';
const g=el.getContext('2d'),X=x=>(200-x)*K,Z=z=>(198-z)*K;
g.fillStyle='#6f8f52';g.fillRect(0,0,300,185);g.fillStyle='#3f86b0';g.fillRect(0,Z(-40),300,9);
g.fillStyle='#454b50';for(const x of V)g.fillRect(X(x)-3,0,6,Z(-40));for(const z of H)g.fillRect(0,Z(z)-3,300,6);
const mark=(o,color,text)=>{g.fillStyle=color;g.fillRect(X(o.x)-3,Z(o.z)-3,7,7);g.fillText(text,X(o.x)+6,Z(o.z)-4)};
g.font='10px system-ui';mark(world.player.inside?.back??world.player,'#ff4538','Ты');mark({x:-16,z:-20},'#f4f1e4','Банк');
g.fillStyle='#fff';g.fillText('Куда едем? Нажми на карту. Esc: отмена',8,12);
const close=()=>{el.remove();removeEventListener('keydown',esc)},esc=e=>{if(e.code==='Escape')close()};addEventListener('keydown',esc);
el.onpointerdown=e=>{e.stopPropagation();const r=el.getBoundingClientRect();close();
this.order({x:200-(e.clientX-r.x)/r.width*300/K,z:198-(e.clientY-r.y)/r.height*185/K})};
document.body.append(el)},
update({world,bus},dt){const r=this.ride,p=world.player;if(!r)return;const c=world.cars.find(c=>c.id==='taxi');
if(r.state==='ride'&&p.carId!=='taxi'){bus.emit('toast','Ты вышел из такси');return this.remove()}
let left=16*dt;while(left>0&&r.path.length){const t=r.path[0],d=dist(c,t);if(d>.01)c.a=Math.atan2(t.x-c.x,t.z-c.z);
if(d<=left){c.x=t.x;c.z=t.z;left-=d;r.path.shift()}else{c.x+=Math.sin(c.a)*left;c.z+=Math.cos(c.a)*left;left=0}}
if(p.carId==='taxi'){p.x=c.x;p.z=c.z;p.a=c.a}
if(r.path.length)return;
if(r.state==='come'){r.state='wait';bus.emit('toast','Такси ждёт на дороге. E: сесть')}
else if(r.state==='wait'){if((r.wait-=dt)<=0){bus.emit('toast','Такси уехало');this.remove()}}
else{const side=V.includes(c.x)?{x:c.x+6.5,z:c.z}:{x:c.x,z:c.z+6.5};this.remove();Object.assign(p,side);bus.emit('toast','Приехали')}}}
