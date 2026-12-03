import {cameraPath,dynamic,type CameraPose,type SceneFunction} from 'vizmatic/stage'
import {hookWorld,HOOK_OVER} from './hook-clip'
import {EVE,overlay,board,guess,front} from '../transformer-2/lib/kit'
import {world,paneZ,type Sign} from './tower-model'
import {b,word,start,go,mix,finish,flat} from './time'
import trace from './trace.json'

export const opening:SceneFunction=s=>{
  const scene=flat?undefined:hookWorld()
  const textCheck=(globalThis as {process?:{env:Record<string,string|undefined>}}).process?.env.LESSON_CHECK_TEXT==='1'
  if(scene)s.add(scene)
  const lines=HOOK_OVER.map(x=>x.text==='stop half way' ? {...x,text:'Our halfway preview',size:62} :
    x.text.startsWith('Hood →')?{...x,text:'Why does the guess change?',x:450,size:52}:x)
  s.add(dynamic(t=>overlay(lines,t,textCheck?undefined:scene)))
}
const at=(floor:number,zoom=200):CameraPose=>front(7.1,paneZ(floor)+.09,zoom)
const reveal=word('read',3,'Williams'), hood=word('read',1,'Hood'), top=b('read',4)
const card=(l:number,from:number,to:number,title:string,value:string,appear:number,amber:boolean):Sign[]=>[
  ...board(l,from,to,t=>go(t,appear,.4),{line:false,h:1.92}),
  guess(title,l,from+.04,to,{size:.224,dz:.53,still:true}),
  guess(value,l,appear,to,{size:value.length>8?.28:.55,dz:-.22,amber})
]
export const reading:SceneFunction=s=>{
  if(flat)return
  const half=b('read',1), onward=word('read',2,'keep')
  const eye=cameraPath([
    [start('read'),{eye:[11.4,-38,6],target:[3,-.05,18.5],lens:1390,aperture:0}],
    [b('read',0)+2.4,at(12,184)],[half-.2,at(12,194)],
    [half+2.2,at(6,190)],[hood+.6,at(6,207)],
    [b('read',2)+2.2,at(6,210)],[onward-.4,front(6.8,paneZ(6),193)],
    [reveal-.3,at(11,202)],[top-.45,at(11,210)],
    [top+1,at(12,199)],[start('swap'),at(12,209)]
  ],{hand:.0004})
  const light=(t:number)=>go(t,reveal-.08,.88)
  const active=(t:number)=>t<half?12:Math.max(6,mix(6,11,go(t,onward-.8,reveal-onward+.4))+go(t,top-.6,1))
  const label=(i:number)=>trace.comedian.signs[i].token.trim()
  const scene=world({
    name:'readLesson',camera:eye,samples:9,
    hour:t=>({...EVE,night:mix(.74,.09,light(t)),sky:.52,dawn:light(t),
      line:mix(34,18,light(t)),face:1,after:mix(.28,.62,light(t))}),
    power:(t,k,l)=>l<=active(t)+.2?(k===4?1:.48):0,
    names:()=>1,frames:()=>1,floors:()=>13,blocks:()=>5,
    lines:t=>[0,active(t),0,light(t)],
    signs:[
      ...card(12,start('read')-.4,half+1,'Possible next tokens','Hood   Williams   …',start('read')+.45,false),
      ...card(6,half+1,onward-.2,'Layer 6   ·   Our preview',label(6),hood-.10,true),
      ...card(11,reveal-.7,top+.53,'Layer 11   ·   Our preview',label(11),reveal-.09,true),
      ...card(12,top+.75,start('swap')+.65,'Layer 12   ·   Next token',label(12),top+1.25,true)
    ]
  })
  s.add(scene)
}
export function lastShot(){
  const land=word('end',2,'joins'),again=b('end',3)
  const row=(ppu:number):CameraPose=>({eye:[1,-18,1.28], target:[1,-3.2,1.15],lens:ppu*14.8,aperture:0})
  return world({
    name:'endLesson',samples:10,
    camera:cameraPath([
      [b('end',2),{eye:[10,-48,4],target:[3,0,14.8],lens:1500,aperture:0}],
      [land-1.4,row(135)],[again,row(139)],
      [finish-3.85,{eye:[14,-61,4.6],target:[1,0,14.2],lens:1660,aperture:0}]
    ],{hand:.00035}),
    hour:t=>({...EVE,dawn:1,line:13,after:.5,sky:.65,face:1.05}),
    most:6,cols:t=>5+go(t,land,.84),
    blocks:t=>t<land-.36?5:6,blockLit:(t,k)=>k===5?1:k===3?.4:.1,
    drop:t=> t<land-.36?0:t<land?2.0*(1-((t-land+.36)/.36)**2):.1*Math.exp(-(t-land)*10)*Math.abs(Math.sin((t-land)*19)),
    power:(t,k,l)=>k===5? go(t,again+l*.14,.28) : l<12.6*go(t,b('end',2)-.3,2.45)? .55:0,
    lines:t=>[.85,12.5*go(t,b('end',2)-.3,2.45),0,.85],
    floors:t=>t>again?12.7*go(t,again,1.9):0
  })
}
