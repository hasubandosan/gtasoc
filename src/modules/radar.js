// Круглый радар и полоски состояния. Только читает WorldState.
export default{id:'radar',init(){const c=this.c=document.createElement('canvas');c.width=150;c.height=178;
c.style.cssText='position:fixed;left:8px;top:8px;pointer-events:none';document.body.append(c)},
update({world,input}){const g=this.c.getContext('2d'),p=world.player,y=input.camYaw,k=2,S=Math.sin(y)*k,C=Math.cos(y)*k;
g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,150,178);g.save();g.beginPath();g.arc(75,75,73,0,7);g.clip();
g.fillStyle='#3f5238';g.fillRect(0,0,150,150);g.transform(-C,-S,S,-C,75,75);g.translate(-p.x,-p.z);
const rect=(x,z,w,d,col)=>{g.fillStyle=col;g.fillRect(x-w/2,z-d/2,w,d)};
rect(0,0,10,100,'#8b9094');rect(0,0,100,10,'#8b9094');rect(0,-45,100,10,'#3f86b0');
for(const o of world.colliders)if(o.w>=2)rect(o.x,o.z,o.w,o.d,'#c9c6bb');
for(const n of world.npcs)if(!n.carId)rect(n.x,n.z,2,2,n.cop?'#3b6cff':n.state==='AGGRO'?'#ff4538':'#fff');
for(const v of world.cars)if(v.id!==p.carId)rect(v.x,v.z,2.6,2.6,'#e0b33a');
for(const l of world.loot)if(!l.cd)rect(l.x,l.z,1.6,1.6,'#7de07a');g.restore();
g.save();g.translate(75,75);g.rotate(y-p.a);g.fillStyle='#fff';g.strokeStyle='#000';g.beginPath();g.moveTo(0,-8);g.lineTo(5,6);g.lineTo(-5,6);g.closePath();g.fill();g.stroke();g.restore();
[[p.hp,'#5fb55a'],[p.food,'#e0b33a'],[p.stamina,'#4aa3d8']].forEach(([v,col],i)=>{g.fillStyle='#000a';g.fillRect(2+i*50,155,46,8);g.fillStyle=col;g.fillRect(2+i*50,155,.46*Math.max(0,v),8)})}}
