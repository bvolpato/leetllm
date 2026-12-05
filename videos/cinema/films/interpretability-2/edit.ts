import {rect,group,polygon,text,linearGradient,type Node} from 'vizmatic/stage'
import {FONT} from '../../kit'
const white='#fff5df',gold='#ffd380',ice='#85efe4'
const ease=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)}
function beam(w:number,h:number,warm:boolean,dx:number){
 const fill=warm?['#a05121','#ffcd65','#de8d23','#fff6c4']:['#115167','#7beadd','#2397a8','#c5fffe']
 const x=w/2,y=h/2,dy=w*.13
 return group(
 polygon([[x,-y],[x+dx,-y-dy],[x+dx,y-dy],[x,y]],{stroke:null,fill:fill[0]}),
 polygon([[-x,-y],[-x+dx,-y-dy],[x+dx,-y-dy],[x,-y]],{stroke:null,fill:fill[3]}),
 rect(w,h,{stroke:null,fill:linearGradient([-x,-y],[x,y],[[0,fill[3]!],[.04,fill[1]!],[1,fill[2]!]])}),
 rect(3,h,{stroke:null,fill:fill[3]}).at(-x+2,0))
}
export function edit(b:number,t:number,q:number){
 const out:Node[]=[]
 const zoom=b===3?ease((q-.27)/.38):b===4?1:1-ease((q-.05)/.32)
 const wide=1-zoom
 const zero=25+180*zoom
 const opacity=ease((zoom-.73)/.21)
 const txt=(s:string,x:number,y:number,c:string,o=opacity,z=54)=>out.push(text(s,{font:FONT.ui,anchor:'center',align:'center',color:c,size:z}).at(x,y).opacity(o))
 const bar=(x:number,y:number,w:number,h:number,c:string,o=1)=>out.push(rect(w,h,{fill:c,stroke:null}).at(x,y).opacity(o))
 bar(0,zero,1500,4,'#9bc4c8')
 txt('0',-810,zero,white,1)
 txt('+',-810,zero-160,white,1)
 txt('−',-810,zero+88,white,1)
 const lift=b<4?0:b>4?1:ease((q-.06)/.17)
 const insert=b<4?0:b>4?1:ease((q-.34)/.18)
 for(let j=-3;j<=3;j++){
 const w=94+108*zoom, dx=w*(.19+.05*Math.sin(t*.65)), x=j*(198+576*zoom)
 const o=j?ease((wide-.47)/.53):1
 if(o<.01||Math.abs(x)>810)continue
 const sign=[-1,1,-1,1,1,-1,1][j+3]!
 const scale=1+zoom*.91
 const rest=[95,57,68,108,146,97,63][j+3]!*scale
 const part=[34,54,48,46,22,34,52][j+3]!*scale
 const seam=zero-sign*rest
 const wave=b===5?ease((q-.39-Math.abs(j)*.083)/.19):0
 const cyan=beam(w,rest,false,dx).at(x,zero-sign*rest*.5).opacity(o)
 if(sign===1)out.push(cyan)
 function chip(f:number,shift:number,vis:number){
 if(vis>.01)out.push(beam(w,part*f,true,dx).at(x-400*shift,seam-sign*part*f*.5-19*shift).opacity(o*vis))}
 if(j===0){
 chip(1,lift,1-ease((lift-.55)/.45))
 chip(2.2,1-insert,ease(insert*4))
 }else chip(1+wave*1.2,0,1)
 if(sign<0)out.push(cyan)
 if(j===0){
 const prior=seam-part
 bar(-525,prior+47,3,94,white,opacity);for(let i=0;i<28;i++)bar(-113-15*i,prior,9,3,white,opacity)
 txt('Original height',-525,prior+154,white,opacity,48)
 txt('Remainder',524,zero-rest*.5,ice)
 bar(226,zero-rest*.5,118,3,ice,opacity)
 txt(lift>.95&&insert<.3?'Removed':insert>=.3?'New share':'Feature’s share',567,seam-49,gold)
 bar(226,seam-49,118,3,gold,opacity)
 }
 }
 return out
}
