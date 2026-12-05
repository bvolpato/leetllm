import {clockOf} from 'vizmatic/stage'
import timing from './timing.json'
export const flat=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.VIZMATIC_TABLETOP==='flat'
export const clock=clockOf(timing)
export const b=(id:string,n:number) => clock.beat(id,n).start
export const word=(id:string,n:number,s:string) => clock.word(id,n,s)
export const start=(id:string) => clock.scene(id).opens
export const finish=clock.scene('end').end+timing.gap+timing.tail
export const mix=(x:number,y:number,t:number)=>x+(y-x)*t
export const clamp=(x:number)=>Math.min(1,Math.max(0,x))
export const go=(t:number,when:number,length=1)=>{
  const u=clamp((t-when)/length)
  return u*u*(3-2*u)
}
