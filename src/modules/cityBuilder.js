export default{id:'cityBuilder',init({world,scene,THREE}){
const box=(x,z,w,h,d,color,y=h/2,solid=false)=>{if(solid)world.colliders.push({x,z,w,d,h});if(!scene)return;
const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshLambertMaterial({color}));m.position.set(x,y,z);scene.add(m)};
box(0,0,100,1,100,0x6f8f52,-.5);box(0,0,10,.1,100,0x454b50,0);box(0,0,100,.1,10,0x454b50,.01);
for(let i=-45;i<50;i+=6){if(Math.abs(i)<6)continue;box(0,i,.3,.05,2,0xffffff,.08);box(i,0,2,.05,.3,0xffffff,.08)}
// панелька с балконами
box(-24,24,20,18,9,0xc9c6bb,9,true);
for(let y=2;y<18;y+=3)for(let x=-31;x<-15;x+=4){box(x,19.2,2,1,.8,0x7d93a0,y)}
// частный сектор
for(const x of[16,28,40]){box(x,24,7,4,6,0xd8a66a,2,true);box(x,24,8,1.5,7,0x9c3d32,4.7);box(x,16.5,8,1.2,.3,0x8a6b45,.6,true)}
// рынок
for(let i=0;i<4;i++){const x=12+i*7;box(x,-13,4,1.2,2,0x8a6b45,.6,true);box(x,-13,5,.3,3,i%2?0xf1eee4:0xb83a32,3);box(x-1.8,-13,.2,3,.2,0x555555)}
// набережная и река (юг)
box(0,-45,100,.2,10,0x3f86b0,.05);box(0,-39,100,.8,.6,0xaaa79c,.4,true);
for(let i=-40;i<=40;i+=16){box(i,7,.25,5,.25,0x333333,2.5,true);box(i,7,.8,.4,.8,0xffe38a,5.2);
box(i+9,-7,.6,2,.6,0x6b4a2f,1,true);box(i+9,-7,2.6,2.6,2.6,0x3d7a45,3.2)}
}}
