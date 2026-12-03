import {Node, group, circle, rect, polyPath, linearGradient, radialGradient,type Vec} from 'vizmatic/stage'
const ink='#10283b',paper='#fff1ce'
const box=(x:number,y:number,w:number,h:number,fill:string)=>rect(w,h,{fill,stroke:null}).at(x,y)
const dot=(x:number,y:number,r:number,fill:string)=>circle(r,{fill,stroke:null}).at(x,y)
const shape=(color:string,...p:Vec[])=>new Node(polyPath(p,true)).fill(color)
const haze=(x:number,y:number,r:number)=>circle(r,{stroke:null,fill:radialGradient([0,0],r,[[0,'#ffdd93bd'],[1,'#ffbe6100']])}).at(x,y)
const sin=Math.sin
const rnd=(i:number)=>Math.abs((sin(i*14.3)*419.1)%1)
export function harbor(t:number,c:string,wide=false){
 const w=wide?610:251,sun=142+13*sin(t*.12),sy=36+13*sin(t*.15),s=sin(t*.76),reach=(w-2)*s
 const a=[rect(w*2,385,{stroke:null,fill:linearGradient([0,-192],[0,192],[[0,'#101a42'],[.3,'#805c8a'],[.54,'#ff9278'],[.66,'#ffe099'],[1,paper]])})]
 for(let i=1;i<(wide?72:24);i++)a.push(dot((w-4)*(2*rnd(i)-1),-186+112*rnd(i+51),1+rnd(i+11),paper).opacity(.44+.23*sin(t+i)))
 a.push(haze(sun,sy,95),dot(sun,sy,53,'#ffe5af'))
 for(let i=0;i<(wide?16:7);i++){
 const x=(rnd(i+26)*2-1)*(w-99)+17*sin(i+t*.18),y=-147+158*rnd(i+39)
 a.push(shape('#513e67',[x-78,y],[x-28,y-7],[x+6,y-11],[x+81,y],[x-49,y+3]).opacity(.48),
 shape('#ffbd98',[x-74,y],[x-49,y+5],[x+81,y]).opacity(.57))
 }
 a.push(rect(w*2,128,{stroke:null,fill:linearGradient([0,-64],[0,64],[[0,'#d17779'],[.18,'#556187'],[.56,'#235174'],[1,'#07233f']])}).at(0,128))
 for(let h=0;h<2;h++){
 const ridge:Vec[]=[[-w,72]]
 for(let i=0;i<=13;i++)ridge.push([-w+(w-31)*i/13,65-(15-i)*(2-h)*(1+2*rnd(i+h*13))])
 a.push(shape(h?'#453f69':'#96597b',...ridge,[-21,72]))
 }
 a.push(shape('#675279',[w,43],[w-23,44],[194,68],[w,69]))
 for(let i=0;i<23;i++)a.push(box(sun+19*sin(t+i),67+5.5*i,90-i*2+24*sin(i+t),1+4*rnd(i),'#ffcb91').opacity(.92-i*.025))
 for(let i=0;i<(wide?110:34);i++){
 const x=(w-26)*(2*rnd(i+8)-1),y=75+115*rnd(i+151)
 a.push(box(x,y,8+rnd(i)*41,1.8,paper).opacity(.14+.1*sin(t*1.3+i)+.45*Math.max(0,1-Math.abs(x-reach*.8)/70)))
 }
 for(let i=0;i<4;i++){
 const x=-124+i*16+33*sin(t*.26),y=-28+i%2*8-i*5+5*sin(t*.56),f=4*sin(t*3+i)
 a.push(shape(ink,[x-9,y+f],[x,y-1],[x+9,y+f],[x,y+2]))
 }
 const bx=-140+43*sin(t*.25)
 a.push(group(shape(paper,[-28,0],[0,-48],[0,0]),shape('#ef9363',[6,-35],[23,0],[6,0]),shape(ink,[-34,4],[31,4],[21,14],[-20,14]),box(-8,16,68,2,'#f3bc99')).at(bx,82+4*sin(t*1.8)))
 a.push(shape(ink,[-w,140],[60,130],[147,192],[-w,192]),shape('#396176',[-w,140],[-96,104],[60,130],[-152,158]),
 shape('#9a6472',[60,130],[96,148],[122,188]),shape('#243954',[60,130],[99,192],[17,192]),shape('#071932',[22,136],[9,192],[-53,192]),
 shape('#19415b',[-w,140],[-152,158],[-104,192],[-w,192]),shape('#1a364f',[-54,126],[56,127],[-168,153],[-215,150]))
 if(Math.abs(reach)>2)a.push(new Node(polyPath([[0,-91],[reach,-161],[reach,-31]],true)).fill(linearGradient([0,-91],[reach,-91],[[0,'#fff7ccef'],[.86,'#fff4bd26'],[1,'#fff4bd00']])))
 const body:Vec[]=[[-59,129],[-40,-65],[40,-65],[59,129]]
 a.push(shape(c,...body),new Node(polyPath(body,true)).fill(linearGradient([-49,0],[49,0],[[0,'#091933ac'],[.42,'#09193300'],[.6,'#fff9cb00'],[1,'#fff9cbab']])),
 shape('#051831',[-39,-63],[40,-63],[-42,-47]).opacity(.43),box(0,109,24,40,ink),dot(0,89,12,ink),box(0,36,13,23,ink),box(0,-17,13,23,ink),box(0,-90,71,46,ink),box(0,-90,54,36,'#f99848'),dot(0,-91,13,paper),
 box(0,-66,111,11,ink),box(0,-81,109,3,ink),shape(ink,[-49,-112],[0,-146],[49,-112]),shape('#955962',[0,-146],[49,-112],[21,-112]),box(0,-145,4,26,ink))
 for(const x of [-51,-19,19,51])a.push(box(x,Math.abs(x)>21?-74:-91,3,Math.abs(x)>21?13:41,ink))
 for(let i=0;i<14;i++)a.push(box((i%2?1:-1)*(19+14*rnd(i)), -44+12*i,11,2,ink).opacity(.2))
 a.push(haze(0,-91,43+47*(1-s*s)**5),dot(0,-91,9,paper))
 return group(...a)
}
