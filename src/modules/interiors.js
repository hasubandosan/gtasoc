// Вход в здания. Обычные дома строятся по сиду, уникальные — из mods/interiors.json.
import{dist}from'../core/world.js';
import{rng}from'./cityBuilder.js';
const RX=500,TAG='room';
export default{id:'interiors',init(ctx){const{world,bus}=ctx;this.unique={};this.near=null;world.looted??={};
globalThis.fetch?.('./mods/interiors.json').then(r=>r.json()).then(j=>this.unique=j).catch(()=>{});
bus.on('input:action',({action})=>{const p=world.player;if(action!=='interact'||p.carId)return;
if(!p.inside){if(world.npcs.some(n=>!n.carId&&dist(n,p)<3))return;const d=world.doors.find(d=>dist(d,p)<1.8);if(d)this.enter(ctx,d)}
else if(dist(p,{x:RX,z:-3})<1.5)this.leave(ctx,true);
else if(this.stash&&dist(p,this.stash)<2){const{doorId}=p.inside;if(world.looted[doorId])return bus.emit('toast','Тут уже пусто');
world.looted[doorId]=true;p.inv[this.stash.item]++;bus.emit('toast','Найдено: '+this.stash.item)}})},
enter({world,scene,THREE,bus},door){const p=world.player,u=door.unique&&this.unique[door.unique];
if(door.unique&&!u)return bus.emit('toast','Закрыто');
const r=rng([...door.id].reduce((h,c)=>h*31+c.charCodeAt(0)|0,7)),pick=a=>a[r()*a.length|0];
const g=this.room=scene&&new THREE.Group;scene?.add(g);
const box=(x,z,w,h,d,color,solid=1,y=h/2)=>{if(solid)world.colliders.push({x:RX+x,z,w,d,h:1,tag:TAG});if(!g)return;
const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));m.position.set(RX+x,y,z);g.add(m)};
const wall=u?.wall??pick(['#c9b99a','#9fb3a8','#c7a3a0','#a8a9c2']);
box(0,0,10,.2,8,u?.floor??pick(['#8a6b45','#77736b','#6d4c41']),0,-.1);
box(0,4.2,10.8,1.6,.4,wall);box(0,-4.2,10.8,1.6,.4,wall);box(-5.2,0,.4,1.6,8,wall);box(5.2,0,.4,1.6,8,wall);
box(0,-3.4,1.6,.05,1,'#e0b33a',0,.03);// коврик у выхода
this.stash=null;
if(u)for(const i of u.items)box(...i);
else{const slots=[[-3.8,2.8],[0,3],[3.8,2.8],[-3.8,-1],[3.8,-1]].sort(()=>r()-.5);
[[2,.6,1.6,pick(['#b83a32','#2f6fb0','#4e8a5c'])],[1.6,.8,1,'#8a6b45'],[1.4,2,.8,'#5d4037'],[1.6,1.1,.5,'#1d2023']].forEach(([w,h,d,c],i)=>box(...slots[i],w,h,d,c));
const[x,z]=slots[4];box(x,z,.9,.7,.9,'#c08a3e');this.stash={x:RX+x,z,item:pick(['cloth','herb','scrap','food'])}}
p.inside={doorId:door.id,back:{x:p.x,z:p.z}};p.x=RX;p.z=-2.4;p.a=0;bus.emit('toast',u?.title??'Вышел из дома на коврике: F')},
leave({world},back){const p=world.player;if(back)Object.assign(p,p.inside.back);p.inside=null;
this.room?.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});this.room?.removeFromParent();
world.colliders=world.colliders.filter(c=>c.tag!==TAG)},
update(ctx){const{world,bus}=ctx,p=world.player;
if(p.inside){if(p.x<400)this.leave(ctx,false);return}// очнулся на улице
const d=!p.carId&&world.doors.find(d=>dist(d,p)<1.8);
if(d&&this.near!==d.id)bus.emit('toast','F: войти');this.near=d?d.id:null}}
