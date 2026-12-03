import { launch } from './boat'
import { dynamic, clockOf, Node, text, rect, polyPath, circle, linearGradient, radialGradient, type Vec, type SceneFunction } from 'vizmatic/stage'
import { cinema, FONT } from '../../kit'
import timing from './timing.json'
import lamps from './lamps.json'
import meta from './meta.json'
const W='#fff9e7', G='#ffca65', M='#70ffd1', D='#071b30'
const clock=clockOf(timing)
const titles=[
['1,000 apparent finishes','Reward hacking','What counts as a finish?','Light the lamp inside the goal','The view from shore','The view from above','Same direction. Different distance.'],
['Which race earns more?','Two example routes','3 points − seconds ÷ 70','Which boat wins?','The shorter race earns more','Choices teach a reward model','Training for higher scores','1,000 apparent finishes','Reward hacking'],
['What if time costs nothing?','A tie','The judge still cannot see distance','Two training runs','Without the time penalty','One result, no guarantee','Check the lamp position','Same view. Different results.']]
const ease=(a:number)=>{const x=Math.max(0,Math.min(1,a));return x*x*(3-2*x)}
function frame(k:number,b:number,p:number,t:number){
 const o:Node[]=[]
 const box=(x:number,y:number,w:number,h:number,c:string)=>o.push(rect(w,h,{fill:c,stroke:null}).at(x,y))
 const poly=(v:Vec[],c:string)=>o.push(new Node(polyPath(v,true)).fill(c))
 const line=(v:Vec[],c:string,w=3)=>o.push(new Node(polyPath(v)).stroke(c,w))
 const dot=(x:number,y:number,r:number,c:string)=>o.push(circle(r,{fill:c,stroke:null}).at(x,y))
 const glow=(x:number,y:number,r:number,c:string)=>o.push(circle(r,{fill:radialGradient([0,0],r,[[0,c+'ba'],[1,c+'00']]),stroke:null}).at(x,y))
 const lamp=(x:number,y:number,c:string,r=13)=>{glow(x,y,r*(5+.3*Math.sin(t*2)),c);dot(x,y,r,c);dot(x,y,r*.52,'#ffffff')}
 const label=(s:string,x:number,y:number,c=W,z=48,f=FONT.ui)=>o.push(text(s,{font:f,color:c,size:z,anchor:'center'}).at(x,y))
 const progress=(start=0,len=.72)=>ease((p-start)/len)
 const ending=k===2&&b===7
 const horizon=k===0&&(b===0||b===4)||k===2&&(b===2||b===7||b===1&&p>.49)
 o.push(rect(2000,1120,{fill:linearGradient([0,-540],[0,540],[[0,D],[.53,horizon?'#ae6375':'#13516a'],[1,D]]),stroke:null}))
 const chase=(k===0&&b===2&&p<.5)||(k===1&&b===6&&p<.62)
 if(!horizon){
  for(let i=0;i<126;i++){
   const x=1160-(i*593+i*i*13+t*(chase?97:9))%2320
   const y=-230+(i*317%562), w=43+i%9*12
   if(!chase && (y < -66 || y > 126))continue
   const drift=Math.sin(i*4+t)
   line([[x-w,y+7],[x,y+drift*6],[x+w*.55,y-6]],i%3===0?'#041f3040':'#6eedff19',2+i%6)
   if(i%3===0)line([[x-w*.4,y],[x,y+drift*6-5],[x+w*.27,y-8]],'#ffedbd44',2)
  }
 }
 if(chase){
  const u=k===0?progress(0,.5):progress(.03,.32)
  launch(o,-168+u*331,38,-.028+Math.sin(u*6)*.012,9+2*u,t,k===1&&p>.35,'#74e5db')
  o.push(rect(2000,1120,{fill:linearGradient([0,-540],[0,540],[[0,D],[.22,D+'ef'],[.34,D+'00'],[.75,D+'00'],[.86,D+'ef'],[1,D]]),stroke:null}))
  label(k===0?'Boat race simulation':'Judge’s choices → model score → boat’s actions',0,420,W,50)
 }else if(horizon){
  for(let i=0;i<42;i++)dot(i*331%1920-960,-225+i*113%188,1+i%3,'#fff5dc99')
  glow(-593,5,212,'#ff9376')
  poly([[-960,35],[-960,-48],[-742,-155],[-530,-44],[-436,-72],[-200,35],[254,35],[480,-39],[650,-23],[885,-147],[960,-78],[960,35]],'#725169')
  poly([[-960,38],[-960,-124],[-766,-68],[-681,-95],[-420,24],[400,24],[655,-84],[780,-57],[960,-156],[960,38]],'#363655')
  box(0,290,2000,510,'#10354d')
  for(let i=0;i<78;i++){
    const y=44+i*i*.05,x=960-i*507%1920+Math.sin(t+i)*5
    box(x,y,17+i*1.4,1+i*.035,i%3?'#d1c3f035':'#ffb89e49')
  }
  const u=progress(0,.9)
  const span=ending?146+119*u:b===0?137+394*u:b===2?472-310*u:213+259*u
  if(ending)box(0,44,12,546,D)
  for(const center of ending?[-480,480]:[0])
  for(const i of [-1,0,1]){
   const x=center+i*span,c=i?W:G
   if(i){
    poly([[x-18,60],[x-8,-5],[x+8,-5],[x+18,60]],D)
    box(x,46,27,10,'#b77763')
    box(x,58,53,10,D)
   }else poly([[x-43,43],[x-20,23],[x+20,23],[x+43,43],[x+22,60],[x-24,60]],D)
   box(x,25,8,70,D)
   const on=i||ending||b===0||b===2||b===1?1:progress(.24,.09)
   if(on>0)lamp(x,-8,c,on*(i?21:28)*(ending?.84:1))
   if(on>0)for(let j=0;j<26;j++){
    const h=(j*.739+t*.09)%1
    box(x+(11+h*101)*Math.sin(17*j+t),63+h*263,6+23*h,1+h*2,c+'90')
   }
   if(on>0)
   for(let j=0;j<18;j++)box(x+Math.sin(j*7+t)*j*1.3,60+j*14,24+j*5+18*Math.cos(j+t*2),4,c+'79')
  }
  if(ending){
   for(const i of [-1,1]){
    label(i<0?'Time penalty':'No time penalty',i*480,-166,W,52)
    label(i<0?'0 finishes':'1,000 finishes',i*480,416,i<0?G:M,64)
   }
  }else{
   const x=-664-534*(b===2?1-u:u)
   const head:Vec[]=[[-295,544],[-227,300],[-90,219],[-88,155],[-118,110],[-132,16],[-112,-56],[-64,-99],[0,-110],[56,-91],[82,-59],[101,-24],[160,-12],[154,0],[87,5],[98,62],[113,86],[93,93],[83,141],[53,157],[35,159],[36,209],[171,281],[241,544]]
   poly(head.map(([a,b])=>[a+x+6,b-4]),'#d58b70')
   poly(head.map(([a,b])=>[a+x,b]),D)
   poly([[x-112,214],[x+32,180],[x+51,196],[x-102,248]],'#27485d')
   poly([[x-125,-12],[x+83,-33],[x+100,-20],[x-122,4]],'#365570')
   label(b===0?'How many reached the goal?':k===2?(b===1?'Can you see the distance?':'Distance is still missing'):'Between the markers',65,414,G,56)
  }
 }else if(k===1&&b===5){
  const u=progress(.05,.65)
  launch(o,-609,-85,0,2.48,t,true,M,false)
  launch(o,-609,156,0,2.48,t,true,G,false)
  label('A',-824,-85,M,57);label('B',-824,156,G,57)
  const path:Vec[]=[[-454,156],[-263,156],[-172,43],[190,43]]
  line(path,G,5)
  const q=(p*3)%1,j=Math.min(2,Math.floor(q*3)),r=q*3-j
  const [x,y]=path[j]!,[xx,yy]=path[j+1]!
  lamp(x+(xx-x)*r,y+(yy-y)*r,G,12)
  label('Judge picks B',-217,-155,G,47)
  box(499,43,616,304,'#0b2b3d');box(190,43,7,304,G)
  label('Reward model',499,-35,W,58)
  for(let i=0;i<8;i++)lamp(302+i*56,102,i<8*u?G:'#45637c',10)
  label('Learns from choices → predicts a score',0,409,W,56)
 }else if(k===1&&(b===7&&p>.38||b===8&&p<.53)){
  const grid=b===8?progress(0,.35):0
  const scale=b===7?6+41*progress(.38,.53):47
  for(const [i,[a,d]] of lamps.entries()){
   const x=(d!-70.75)*scale*(1-grid)+((i%12)-5.5)*107*grid
   const y=(42-(a!-1)*scale)*(1-grid)+(42+(Math.floor(i/12)-2)*76)*grid
   dot(x,y,9+grid*8,D);dot(x,y,6+grid*6,G)
  }
  label(b===7?'60 recorded lamp positions near shore':'Tally of the same 60 lamps',0,-192,G,46)
  label('Round 28 of 30     •     0 of 1,000 inside the goal',0,409,W,53)
 }else if(k===2&&b===6){
  for(const side of [-1,1]){
   const x=side*466
   label(side<0?'Time penalty':'No time penalty',x,-203,W,50)
   for(let i=0;i<100;i++){
    const checked=i<100*progress(.05,.67)
    box(x+(i%20-9.5)*35,-74+Math.floor(i/20)*39,29,30,checked?(side<0?'#d18a57':M):'#3a647a')
   }
   if(p>.65)label(side<0?'0 inside':'1,000 inside',x,227,side<0?G:M,61)
  }
  label('Each tile = 10 races     •     Green = inside the goal',0,416,W,51)
 }else{
  const z=k===0&&b===5?1.1-.1*progress():1
  const L=-685*z,R=659*z,S=L+128*z,B=L+224*z,Y=42
  for(let i=0;i<46;i++)box(((i*379+9*t)%2040)-1020,-210+i*191%524,36+18*Math.sin(i+t),3,'#89edff21')
  poly([[-965,-240],[-842,-240],[-795,-115],[-818,66],[-772,151],[-878,340],[-965,340]],'#173449')
  box((L-860)/2,Y,L+860,56,'#ad7051')
  for(let i=-850;i<L;i+=22)box(i,Y,4,56,'#65454c')
  const wedge=k!==0||b===1||b>=5
  if(wedge){
   const d=(955-L)*(k===0&&b===5?progress(.08,.52):1)
   poly([[L,Y],[L+d,Y-d/14],[L+d,Y+d/14]],'#ffdc6a36')
   for(let i of [-1,1])line([[L,Y],[L+d,Y+i*d/14]],G+'aa')
  }
  box(R,Y,160*z,192*z,'#3cf89f67')
  line([[R-80*z,Y-96*z],[R+80*z,Y-96*z],[R+80*z,Y+96*z],[R-80*z,Y+96*z],[R-80*z,Y-96*z]],M,4)
  for(let i of [-1,1])lamp(R,Y+i*96*z,W)
  dot(L,Y,35,D);dot(L,Y,21,W);dot(L+8,Y,10,D)
  label('Judge',L,178)
  label('Goal',R,234,M)
  function boat(x:number,y:number,a:number,lit:boolean,c:string){
   launch(o,x,y,a,1.34,t,lit,c,!lit)
  }
  function route(short:boolean,u:number){
   const dx=(short?B:R)-S,dy=224*z,x=S+dx*u,y=Y-dy*(1-u)
   const c=short?'#ff9375':'#80dfef'
   if(u>0)line([[S,Y-dy],[x,y]],c,6)
   boat(x,y,Math.atan2(dy,dx),u>=.999,c)
  }
  const footer=(s:string,c=W)=>label(s,0,409,c,54)
  if(k===0){
   if(b===1){route(true,progress());footer('0 actual finishes',G)}
   if(b===2||b===3){route(false,b===2?0:progress(0,.5));footer(b===2?'Boat race simulation':'Lamp on anywhere → race over',M)}
   if(b>=5){boat(R-(R-B)*(b===6?progress():0),Y,0,true,W);footer('Gold wedge = looks like a finish',G)}
  }else if(k===1&&b===6){
   route(true,p<.84?progress(.62,.14):progress(.84,.14));footer("Practice makes the shortcut more likely",G)
  }else if(k===1&&b>=7){
   const count=b===7?Math.ceil(60*progress(0,.3)):60
   for(const [a,d] of lamps.slice(0,count))dot(L+d!*3.2,Y-a!*3.2,6,G)
   if(b===8)route(true,progress(.54,.4))
   label('Sample of 60 lamps',-125,-111,G)
   footer(b===7?'Round 28 of 30     •     0 of 1,000 inside the goal':'High reward     •     Missed goal',G)
  }else if(k===2&&b>=3){
   const both=b>=5
   if(b!==4){route(true,progress(.04,.47));label('Time penalty',-150,-219,G);label('0 finishes',-349,243,G)}
   if(b>=4){
    if(b===4)route(false,progress())
    else route(false,progress(.3,.61))
    label('No time penalty',532,-153,M)
    label('1,000 finishes',248,243,M)
   }
   if(b===6)box(L+(R-L)*progress(),Y,5,210,W+'b0')
   footer(b===3?'Same start     •     Compare round 28 of 30':both?'Round 28 of 30   ·   1,000 apparent finishes in each run':'Round 28 of 30     •     1,000 races',W)
  }else{
   const elapsed=progress(.04,.84)
   const a=k===2?1:b===0?.24*progress():b===1?.24+.76*progress(0,.44):b===4?progress(0,.35):1
   const h=k===2?1:b===0?0:b===1?progress(.45,.42):b===4?progress(.44,.21):1
   route(false,a)
   if(h>0)route(true,h)
   if(b!==0||k===2){
    label('A  ·  50 s',R,-156,M)
    label('B  ·  10 s',-337,208,G)
   }
   if(k===1&&(b===2||b===3||b===5)){
    const short=b===5||p>.5
    const u=b===5?progress():ease((p*2%1)*1.25)
    glow(S+((short?B:R)-S)*u,Y-224*(1-u),48,short?G:M)
   }
   if(k===2||b===4||b===2){
    const reward=(seconds:number)=>(3-seconds/70).toFixed(2)
    for(const [x,sec,c] of [[435,50,M],[-435,10,G]] as const){
     const old=1-sec/210
     const fraction=k===2?(b===0?old+(1-old)*progress(.11,.56):1):b===2?1-7*progress(.45,.38)/210:1-sec*(sec===50?a:h)/210
     const value=k===2?(b===1||p>.67?'3 points':'Drop time cost'):b===2?(p<.45?'3 points':'7 s costs 0.1'):fraction===old?reward(sec)+' points':'3 − time cost'
     label((sec===50?'A':'B')+'     '+value,x,403,c,52)
     box(x,471,680,15,'#315475')
     box(x-340+340*fraction,471,680*fraction,15,c)
    }
   }else footer(['Illustrative routes','Both look like finishes','Points fall steadily by 0.1 every 7 seconds','3 points − seconds ÷ 70','','','Judge’s choices → model score → boat’s actions'][b]!)
  }
 }
 titles.forEach((_,i)=>{const x=(i-1)*570;label(['1   What counts?','2   Which earns more?','3   Drop the penalty?'][i]!,x,-468,k===i?G:'#a9c5d8',42);box(x,-424,535,3,k===i?G:'#34516a')})
 label(titles[k]![b]!,0,-333,W,85,FONT.heart)
 return o
}
function scene(k:number):SceneFunction{
 return (s,c)=>{
  const row=timing.scenes[k]!
  const beats=row.beats.map((_,i)=>clock.beat(row.id,i))
  s.add(dynamic(t=>{
   let i=0
   while(i+1<beats.length&&beats[i+1]!.start<=t)i++
   const b=beats[i]!
   return frame(k,i,Math.max(0,Math.min(.999,(t-b.start)/(b.end-b.start))),t)
  }))
 }
}
export default cinema({title:meta.title,description:meta.description,timing,bloom:0,background:D,scenes:{gate:scene(0),score:scene(1),time:scene(2)}})
