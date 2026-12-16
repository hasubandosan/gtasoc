export function createBus(){const m={};return{
on(e,f){(m[e]??=new Set).add(f);return()=>this.off(e,f)},off(e,f){m[e]?.delete(f)},
emit(e,d){m[e]?.forEach(f=>f(d))}}}
