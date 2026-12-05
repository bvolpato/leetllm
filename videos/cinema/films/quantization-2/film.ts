import { clockOf, dynamic, type SceneFunction } from 'vizmatic/stage'
import { cinema } from '../../kit'
import timing from './timing.json'
import { lab, pictureAt, sounds } from './lab'

const clock=clockOf(timing)
const scene=(id:string):SceneFunction=>(s,c)=>{
    const times=timing.scenes.find(x=>x.id===id)!.beats.map((_,i)=>clock.beat(id,i))
    let frame: ReturnType<typeof pictureAt>
    let last=NaN
    const now=(t:number)=>{
        if(last!==t) {
            const n=Math.max(0,times.filter(b=>b.start<=t).length-1)
            frame=pictureAt(id,n,t-times[n]!.start,times[n]!.until-times[n]!.start,t)
            last=t
        }
        return frame
    }
    s.add(lab(now),dynamic(t=>now(t).labels))
    for(const [key,n,delta,mark] of sounds)if(id===key)s.at(times[n]!.start+delta,()=>c.mark(mark))
}
export default cinema({
    title:'How a spider lost four legs in an AI answer',
    description:'Follow one weight from a ruler to a four-bit code. Then test the same small language model with different amounts of rounding.',
    background:'#130e0f',bloom:0,timing,
    scenes:Object.fromEntries(timing.scenes.map(s=>[s.id,scene(s.id)]))
})
