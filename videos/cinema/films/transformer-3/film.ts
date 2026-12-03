import {type SceneFunction} from 'vizmatic/stage'
import {cinema} from '../../kit'
import timing from './timing.json'
import {opening,reading} from './tower'
import {inside} from './inside'
import {sounds} from './sound'
import {start,finish} from './time'
const scenes:Record<string,SceneFunction>={}
for(const [n,s] of timing.scenes.entries()){
  const from=start(s.id), until=n===timing.scenes.length-1?finish:start(timing.scenes[n+1].id)
  const make=s.id==='hook'?opening:s.id==='read'?reading:inside(s.id)
  scenes[s.id]=(stage,c,film)=>{
    for (const [t,name,x] of sounds(s.id)) if(t>=from && t<until)
      stage.at(t,()=>c.mark(name,{at:[x*960,0]}))
    make(stage,c,film)
  }
}
export default cinema({title:'Transformer · One layer at a time',
  description:'Follow Robin through one layer of GPT-2. Then change one clue and watch the same layer respond.',
  bloom:0,background:'#10141b',timing,scenes})
