export function createInput(bus){const k={},s={f:0,s:0},i={f:0,s:0,run:false,camYaw:0,lookAt:0};
const act=a=>bus.emit('input:action',{actorId:'p1',action:a});
const keys={KeyE:'use',KeyF:'interact',Space:'attack',KeyP:'phone'};
addEventListener('keydown',e=>{k[e.code]=1;if(!e.repeat&&keys[e.code]){e.preventDefault();act(keys[e.code])}});
addEventListener('keyup',e=>k[e.code]=0);addEventListener('blur',()=>{for(const c in k)k[c]=0});
document.querySelectorAll('[data-a]').forEach(b=>b.onpointerdown=()=>act(b.dataset.a));
const st=document.getElementById('stick');
const drag=e=>{if(!st.hasPointerCapture(e.pointerId))return;const r=st.getBoundingClientRect();
s.s=Math.max(-1,Math.min(1,(e.clientX-r.x-55)/45));s.f=Math.max(-1,Math.min(1,-(e.clientY-r.y-55)/45))};
st.onpointerdown=e=>{st.setPointerCapture(e.pointerId);drag(e)};st.onpointermove=drag;
st.onpointerup=st.onpointercancel=()=>s.f=s.s=0;
let look=null,px=0;
addEventListener('pointerdown',e=>{if(e.target.tagName==='CANVAS'){look=e.pointerId;px=e.clientX}});
addEventListener('pointermove',e=>{if(e.pointerId===look){i.camYaw-=(e.clientX-px)*.007;px=e.clientX;i.lookAt=Date.now()}});
addEventListener('pointerup',()=>look=null);addEventListener('pointercancel',()=>look=null);
i.poll=dt=>{const ax=(a,b)=>(k[a]?1:0)-(k[b]?1:0);
i.f=ax('KeyW','KeyS')||ax('ArrowUp','ArrowDown')||s.f;i.s=ax('KeyD','KeyA')||s.s;i.run=!!(k.ShiftLeft||k.ShiftRight);
const turn=ax('ArrowLeft','ArrowRight');if(turn){i.camYaw+=turn*2*dt;i.lookAt=Date.now()}};
return i}
