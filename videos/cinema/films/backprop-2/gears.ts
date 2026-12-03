import {Node, circle, linearGradient, radialGradient, polyPath, haze, type Vec} from '../../kit'
const TAU=Math.PI*2
export function gears(out:Node[],ticks:number,t:number,single=false){
 const light=0.45*Math.sin(t*.54)
 const brass=(r:number)=>linearGradient([-r,r*light],[r,-r*.72],[[0,'#563018'],[.15,'#da9e49'],[.34,'#ffedb9'],[.49,'#a9672c'],[.65,'#c98437'],[.79,'#ffe6a1'],[1,'#925322']])
 const steel=(r:number)=>linearGradient([-r,-r],[r,r],[[0,'#b6d7db'],[.37,'#285469'],[.53,'#102432'],[.95,'#6d96a1']])
 for(const big of single?[true]:[true,false]){
  const x=big?-64:184,y=54,r=big?186:62,n=big?36:12
  const a=ticks*TAU/12*(big?1:-3)
  const pt=(radius:number,angle:number):Vec=>[radius*Math.cos(angle),radius*Math.sin(angle)]
  const wheel=(dr:number)=>{
   const pts:Vec[]=[]
   for(let i=0;i<n;i++){
    for(const [phase,offset] of [[-.5,-10],[-.32,-10],[-.16,8],[.16,8],[.32,-10]]){
     pts.push(pt(r+offset!+dr,a+(i+phase!+(big?0:.5))*TAU/n))
    }
   }
   return new Node(polyPath(pts,true))
  }
  const disk=(rr:number,fill:string|ReturnType<typeof brass>|ReturnType<typeof radialGradient>,dx=0,dy=0)=>out.push(circle(rr,{stroke:null,fill}).at(x+dx,y+dy))
  out.push(wheel(4).fill('#040910b0').at(x+5,y+23),wheel(0).fill('#784622').at(x,y+11),wheel(0).fill('#ffdd90').at(x,y),wheel(-2).fill(brass(r)).at(x,y))
  disk(r-15,'#623817');disk(r-17,brass(r))
  if(big){
   disk(r-30,'#f2c873');disk(r-32,'#684728');disk(r-35,brass(r))
   for(let i=0;i<6;i++){
    const [dx,dy]=pt(94,a+TAU*i/6)
    disk(40,'#ffdf97',dx,dy+2);disk(39,'#774321',dx,dy);disk(35,steel(84),dx,dy+4)
   }
   for(let i=0;i<36;i++){
    const [dx,dy]=pt(161,a+i*TAU/36)
    disk(i%3===0?4:2,'#784421',dx,dy)
   }
   for(let i=0;i<42;i++){
    const ang=a+2.399*i,rr=136+(17*i)%14
    out.push(new Node(polyPath([pt(rr,ang),pt(rr+.7,ang+.052),pt(rr,ang+.11)],true)).fill('#fff8ba5c').at(x,y))
   }
  }
  const R=big?40:25
  disk(R,'#502915',0,4);disk(R,brass(R));disk(R*.73,steel(R))
  disk(R*.42,radialGradient([-3,-3],R*.55,[[0,'#ffd8b1'],[.3,'#ce493a'],[1,'#5d1319']]))
  const [dx,dy]=pt(big?161:36,a-Math.PI/2)
  disk(big?12:8,'#102432',dx,dy);disk(big?9:6,'#87fff0',dx,dy)
  out.push(haze(x+dx,y+dy,54,'#84fff0',.5))
 }
}
