import*as THREE from'three';
import{createBus}from'./core/bus.js';import{createWorld}from'./core/world.js';import{createInput}from'./core/input.js';import{createNetworkStub}from'./core/net.js';
const names=['cityBuilder','assets','audio','vehiclePhysics','botAI','npcSpawner','npcSocial','survivalCraft','interiors','taxi','police','playerMovement','graphicsAnim','cameraView','phoneUI','radar'];
const bus=createBus(),world=createWorld();
const renderer=new THREE.WebGLRenderer({antialias:true});document.body.append(renderer.domElement);
const scene=new THREE.Scene;scene.background=new THREE.Color(0x8fb8d0);
scene.add(new THREE.HemisphereLight(0xffffff,0x556644,2.2));
const camera=new THREE.PerspectiveCamera(65,1,.1,200);
const resize=()=>{renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()};addEventListener('resize',resize);resize();
const ctx={THREE,scene,camera,world,bus,input:createInput(bus)};
const mods=[];for(const n of names){const m=(await import(`./modules/${n}.js`)).default;m.init(ctx);mods.push(m)}
window.game={world,bus,net:createNetworkStub(world,bus)};
let last=performance.now();
renderer.setAnimationLoop(t=>{const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;ctx.input.poll(dt);for(const m of mods)m.update?.(ctx,dt);renderer.render(scene,camera)});
