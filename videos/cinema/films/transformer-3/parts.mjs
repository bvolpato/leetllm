import timing from './timing.json' with {type:'json'}
import {clockOf} from 'vizmatic/stage'
const clock=clockOf(timing)
const next=id=>Math.ceil(clock.scene(id).opens*30-.0001)
const duration=clock.scene('end').end+timing.gap+timing.tail
export const ranges={
  hook:[0,next('start')], start:[next('start'),next('attention')],
  attention:[next('attention'),next('feed')], feed:[next('feed'),next('repeat')],
  repeat:[next('repeat'),next('read')],read:[next('read'),next('swap')],
  swap:[next('swap'),next('end')],end:[next('end'),Math.round(30*duration)]
}
if(process.argv[2]==='list')for(const [name,[a,b]] of Object.entries(ranges))
  console.log(name,a,b,(a/30).toFixed(6)+':'+(b/30).toFixed(6))
