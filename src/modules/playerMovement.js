import{move}from'../core/world.js';
export default{id:'playerMovement',init(){},update({world,input},dt){const p=world.player;if(p.carId)return;
const{f,s}=input;if(!f&&!s)return;
const v=(p.running?8:4.5)*dt/Math.max(1,Math.hypot(f,s)),y=input.camYaw;
const dx=(Math.sin(y)*f-Math.cos(y)*s)*v,dz=(Math.cos(y)*f+Math.sin(y)*s)*v;
move(world,p,dx,dz);p.a=Math.atan2(dx,dz)}}
