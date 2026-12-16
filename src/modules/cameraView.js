// Камера «из-за плеча» и столкновения с высокими зданиями.
export function clearance(world,x,z,cx,cz){for(let t=.05;t<=1;t+=.025){const px=x+(cx-x)*t,pz=z+(cz-z)*t;
if(world.colliders.some(c=>c.h>=3&&c.w>=2&&Math.abs(px-c.x)<c.w/2+.5&&Math.abs(pz-c.z)<c.d/2+.5))return Math.max(.08,t-.05)}return 1}
export default{id:'cameraView',init({camera}){camera.fov=60;camera.updateProjectionMatrix()},
update({world,input,camera},dt){const p=world.player,car=world.cars.find(c=>c.id===p.carId);
if(Date.now()-input.lookAt>1500&&(car?Math.abs(car.speed)>1:input.f>.3)){const d=p.a-input.camYaw;input.camYaw+=Math.atan2(Math.sin(d),Math.cos(d))*dt*(car?3:1)}
const y=input.camYaw,pitch=p.inside?Math.max(.9,input.camPitch):input.camPitch,r=car?9:p.inside?5.5:4.2,side=car||p.inside?0:.9,up=car?1.6:1.7;
// точка, на которую смотрим: над правым плечом
let tx=p.x-Math.cos(y)*side,tz=p.z+Math.sin(y)*side;const s=clearance(world,p.x,p.z,tx,tz);tx=p.x+(tx-p.x)*s;tz=p.z+(tz-p.z)*s;
const back=Math.cos(pitch)*r,cx=tx-Math.sin(y)*back,cz=tz-Math.cos(y)*back,t=clearance(world,tx,tz,cx,cz);
const goal={x:tx+(cx-tx)*t,y:up+Math.sin(pitch)*r*t,z:tz+(cz-tz)*t};
const jump=Math.hypot(goal.x-camera.position.x,goal.z-camera.position.z)>30;
camera.position.lerp(goal,t<1||jump?1:1-Math.exp(-14*dt));camera.lookAt(tx,up,tz)}}
