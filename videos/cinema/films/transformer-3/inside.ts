import {dynamic,text,type SceneFunction} from 'vizmatic/stage'
import {lastShot} from './tower'
import {view,when} from './view'
import {panes} from './panels'
import {flat} from './time'

export const inside=(id:string):SceneFunction=>s=>{
  let time=NaN
  let current:ReturnType<typeof view>
  const at=(t:number)=>{
    if(t!==time){current=view(t);time=t}
    return current
  }
  const scene=flat?undefined:panes(at)
  if(scene)s.add(scene)
  const words=dynamic(t=>at(t).captions.map(q=>
    text(q.text,{font:'sans',weight:700,size:q.size,color:q.color,align:'center',anchor:'center'})
      .at(q.x,q.y).opacity(q.alpha)))
  s.add(words)
  if (id==='end'){
    const wide=flat?undefined:lastShot()
    if(wide)s.add(wide.opacity(0))
    s.at(when.last,()=>{
      wide?.set('opacity',1)
      scene?.set('opacity',0)
      words.set('opacity',0)
    })
  }
}
