import {image, clockOf, registerFont, type SceneFunction} from 'vizmatic/stage'
import {cinema, FONT, Node, text, rect, circle, polyPath, linearGradient, radialGradient, dynamic} from '../../kit'
import timing from './timing.json'
import data from '../moe/data/presses.json'
import script from './script.json'

const serif=registerFont('gloock',new URL('../moe/assets/fonts/Gloock-Regular.ttf',import.meta.url))
const clock=clockOf(timing)
const bank=data.presses[0]!, previous=data.presses[3]!
const rank=bank.scores.map((_,i)=>i).sort((a,b)=>bank.scores[b]!-bank.scores[a]!)
const wins=rank.slice(0,8), mass=wins.reduce((sum,n)=>sum+Math.exp(bank.scores[n]!),0)
const share=(n:number)=>100*Math.exp(bank.scores[n]!)/mass
const brass='#ffcb78', jade='#83efe1', ivory='#fff4dc', dark='#101720', muted='#b5c4c7'
const ease=(v:number)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const lerp=(a:number,b:number,v:number)=>a+(b-a)*v
function paint(id:string,b:number,d:number,t:number){
 const out:Node[]=[]
 const go=(delay=0,length=1.4)=>ease((d-delay)/length)
 const box=(x:number,y:number,w:number,h:number,fill:string)=>out.push(rect(w,h,{fill,stroke:null}).at(x,y))
 const dot=(x:number,y:number,r:number,fill:string)=>out.push(circle(r,{fill,stroke:null}).at(x,y))
 const label=(s:string,x:number,y:number,size=54,color=ivory,face=false)=>out.push(text(s,{font:face?serif:FONT.ui,size,color,weight:face?400:600}).at(x,y))
 const head=(s:string)=>label(s,0,-325,67,ivory,true)
 const foot=(s:string,c=brass)=>label(s,0,417,52,c)
 const wire=(x:number,y:number,X:number,Y:number,c:string,p:number,w=6)=>{
  const l=Math.hypot(X-x,Y-y),a=(Y-y)/l*w/2,h=(x-X)/l*w/2

  const tube=(k:number,col:string,o=0)=>out.push(new Node(polyPath([[x-a*k,y-h*k+o],[X-a*k,Y-h*k+o],[X+a*k,Y+h*k+o],[x+a*k,y+h*k+o]],true)).fill(col))
  tube(4,'#080d15',9); tube(3,c===jade?'#205c66':'#74462d');tube(1.9,c);tube(.45,ivory,-2)
  if(p>0&&p<1)dot(lerp(x,X,p),lerp(y,Y,p),24,c)

  if(p>0&&p<1) dot(lerp(x,X,p),lerp(y,Y,p),13,ivory)
 }
 function pipe(x:number,y:number,w:number,h:number,on:boolean,c=brass){
  const edge=on?(c===jade?'#194749':'#743d20'):'#1b2733',hi=on?c:'#79939d'
  out.push(rect(w,h,{stroke:null,fill:linearGradient([-w/2,0],[w/2,0],[[0,edge],[.13,hi],[.22,on?ivory:'#a3afb4'],[.46,hi],[.8,edge],[.99,hi]])}).at(x,y-h/2))
  box(x,y-h,w+3,5,hi);box(x,y-27,w*.63,10,dark);box(x,y-19,w*.65,4,hi)
 }
 function knob(n:number|string,x:number,y:number,r:number,v:number,c=brass){

  dot(x+10+9*v,y+9+11*v,r+9,'#080d1399')
  dot(x,y,r+8,'#2d1919')
  dot(x-2,y-2,r+6,'#b48855');dot(x,y,r+3,'#362829')
  dot(x,y,r,'#100e15')
  if(v>.04){
   dot(x,y-2,r*.88,'#995b34')
   dot(x,y-6,r*.88,'#633621')
  }

  const offset=r*.32*v
  y-=offset; r*=1+.075*v
  dot(x,y,r,v>.12?c:'#746558')
  out.push(circle(r*.94,{stroke:null,fill:radialGradient([-r*.35,-r*.52],1.62*r,[[0,v>.12?ivory:'#475660'],[.6,v>.12?c:'#23303c'],[1,v>.12?'#805338':'#101820']])}).at(x,y))

  out.push(circle(r*.84,{fill:null,stroke:v>.12?'#885332':'#ac9570',width:1.6}).at(x,y))
  label(String(n),x,y,Math.max(44,r*(typeof n==='string'?.38:.88)),v>.12?dark:ivory,true)
 }
 function plate(x:number,y:number,w:number,h:number,s:string,c=brass,size=64){
  box(x+7,y+10,w,h,'#070d15');box(x,y,w,h,c);box(x,y,w-6,h-6,'#18222b')
  for(const side of [-1,1])dot(x+side*(w/2-15),y,4,c)
  label(s,x,y,size,c)
 }
 out.push(rect(2000,1140,{stroke:null,fill:radialGradient([-450+200*Math.sin(t*.11),-240],1400,[[0,'#503732'],[.48,'#20232c'],[1,'#09101b']])}))
 const wide=2900+380*Math.sin(t*.071)
 out.push(image(new URL("./hall.png",import.meta.url).pathname,{width:wide,height:wide*9/16}).at(240*Math.sin(t*.066),140).opacity(id==="hook"||id==="end"?.23:.135))
 for(const side of [-1,1]) for(let j=0;j<3;j++)pipe(side*(913+j*24),550,18,1120,false)
 box(0,-460,1780,100,'#0c141f')
 const step=['route','mix','keep'].indexOf(id)
 ;['1   Which experts run?','2   How do they combine?','3   What stays stored?'].forEach((s,i)=>{
  label(s,(i-1)*577,-463,44,i===step?brass:muted)
  box((i-1)*577,-414,565,i===step?5:2,i===step?brass:'#645143')
 })
 const row=(i:number)=> (i-3.5)*204
 function board(layer=0){
  const scale=.98+.035*go(0,8)
  for(let j=0;j<4;j++){
   const y=-183+j*151,w=1670*scale
   box(0,y+8,w+8,148,'#0b0b10')
   out.push(rect(w,145,{stroke:null,fill:linearGradient([-w/2,0],[w/2,0],[[0,'#422423'],[.28,'#80452c'],[.65,'#47252a'],[1,'#241921']])}).at(0,y))
   box(0,y-72,w,3,'#bb8158');box(0,y+68,w,5,'#2e1717')
   for(const x of [-w*.48,w*.48]){dot(x,y,9,'#e9ac68');box(x,y,3,13,dark)}
  }
  for(let n=0;n<32;n++){
   const first=!(id==='keep'&&b===0)&&bank.floors[layer]!.includes(n),second=previous.floor0.includes(n)&&id==='keep'&&(b===0||b===2)
   const p=id==='end'?go(n*.045):id==='hook'?go(n*.09):second?go(n*.06):1
   knob(n,row(n%8)*(.98+.035*go(0,8)), -174+Math.floor(n/8)*151,53,first||second?p:0,second?jade:brass)
  }
 }
 // The long row recedes toward the left. Pulling back levels the horizon.
 function rack(near:number,beatTime:number){
  const positions=rank.map((_,i)=>{
   const z=1/(1+near*(27-i)*.075)
   return {x:lerp((i-15.5)*52,(i-27)*138*z+302,near),z:lerp(1,2.05*z,near)}
  })
  positions.forEach(({x,z},n)=>{
   if(Math.abs(x)>980)return
   const w=42*z, y=lerp(111,-18+58*z,near)
   const v=wins.includes(n)?ease((beatTime-.16*rank.indexOf(n))/.58):0
   const on=v>.16
   const h=Math.min(y+197,265*z)
   pipe(x,y,w,h,on)
   if(on){
    out.push(circle(w*1.6,{stroke:null,fill:radialGradient([0,0],w*1.6,[[0,'#ffe4a166'],[1,'#ffcd6900']])}).at(x,y-h+22))
    box(x,y-27,w*.49,5,ivory)
   }
   const rod=lerp(30,55,z/2)+30*v
   box(x,y+rod/2,w*.75,rod,on?'#98572a':'#1a2028')
   box(x-.24*w,y+rod/2,w*.15,rod,on?brass:'#677480')
   dot(x+3,y+rod+6,w*.5,'#21191c')
   dot(x,y+rod,w*.51,on?ivory:'#967b5c')
   dot(x,y+rod,w*.42,on?brass:'#2a3844')
  })
 }
 function length(x:number,y:number,w:number,c:string,h=84){
  if(w<1)return
  const low=c===jade?'#24555a':c===brass?'#83441e':'#18202d'
  box(x+w/2+5,y+10,w,h,'#050b13aa')
  out.push(rect(w,h,{stroke:null,fill:linearGradient([0,-h/2],[0,h/2],[[0,low],[.16,c],[.25,c===muted?'#919da6':ivory],[.41,c],[.84,low],[1,c]])}).at(x+w/2,y))
  for(const k of [x+3,x+w-3]){box(k,y,6,h+6,low);box(k-2,y,3,h+9,c)}
 }
 function funnel(age:number,recap=false){
  const title=recap?'Mixture of Experts':'Weighted sum   ·   Each list position'
  head(title)
  const levels=recap?1:2
  for(let round=0;round<levels;round++){
   const start=round*3.6
   if(round&&age<start)break
   if(!round&&age>=3.6&&!recap)continue
   wins.forEach((n,i)=>{
    const x=row(i),a=age-start-.055*i
    wire(x,-113,x,35,brass,ease(a/.9),5)
    wire(x,35,0,242,jade,ease((a-.9)/1.55),share(n)*.67)
   })
   wins.forEach((n,i)=>{
    const x=row(i)
    knob(n,x,-120,57,ease((age-.055*i)/.6))
    plate(x,29,188,78,share(n).toFixed(1)+'%',brass,44)
   })
   plate(0,249,750,106,recap?'Weighted sum':round?'Next position':'Example   4.95',jade,55)
  }
  foot(recap?'Router for bank   ·   8 of 32':age>4?'The sum updates the list for bank':'Multiply by each share, then add')
 }

 if(id==='hook'){
  if(!b){
   label('Mixture of Experts',0,-307,92,ivory,true)
   rack(1-go(1,4.8),d+.28)
   label(d<4?'8 experts switch on':'906 million parameters skipped',0,311,67,brass,true)
   foot(d<4?'Granite   ·   Layer 1':'Across the model   ·   One token',ivory)
  }else{head('Granite 3.1 1B A400M   ·   Layer 1');board();foot('One stop per expert')}
 }
 if(id==='route'){
  if(b<2){
   head(b?'One token':'IBM Granite   ·   Input')
   const p=b?go(.4,2):0
   label('The stream ended at the',-210,-45-95*p,84,ivory,true)
   plate(lerp(545,0,p),lerp(-45,156,p),lerp(303,480,p),145,p>.7?'“ bank”':'bank',brass,81)
   if(b)foot('A space and a word')
   else box(lerp(-704,545,go(2.2,3)),64,250,5,brass)
  }else if(b<4){
   head(b===2?'From text to numbers':'Inside one expert')
   const p=go(2,3)

   if(b===2){
    wire(-570,31,570,31,brass,p,10)
    plate(-570,31,450,147,'bank')
    plate(570,31,450,147,'Number list',jade)
   }else{
    for(let i=0;i<5;i++){
     const y=(i-2)*57+40
     const a=go(.3+.1*i,2.2),z=go(3+.1*i,2.5)
     wire(-757,y,0,y,brass,a,5)
     wire(0,y,755,y,jade,z,5)
     length(-776,y,[247,113,182,85,142][i]!*(1-.35*a),brass,24)
     length(776-[99,213,126,242,177][i]!*z,y,[99,213,126,242,177][i]!*z,jade,24)
    }
    label('Input list',-588,-176,56,brass)
    label('Output list',588,-176,56,jade)
    knob('Expert',0,77,163+29*go(.2,3),go(2,.9))
    label('Illustration',0,314,44,muted)
   }
   if(b===2){label('Earlier words',180,-168,54,muted);wire(300,-125,446,-49,jade,go(6,1.8))}
   foot(b===2?'Layer 1   ·   Context shapes the list':'Parameters are learned numbers')
  }else if(b<6){
   head(b===4?'Router scores for bank':'Which expert scored highest?')
   bank.scores.forEach((s,n)=>{
    const x=(n-15.5)*54, on=b===5&&wins.includes(n)&&go(rank.indexOf(n)*.19)>.15
    pipe(x,260,45,s*203*(b===4?.36+.64*go(n*.07,2):1),on)
    label(String(n),x,296+(n%2)*51,44,on?brass:ivory)
   })
   foot(b===4?'Taller pipe = higher score':'8 selected   ·   24 skipped')
  }else{
   head('Router score   ·   Layer 1')
   ;[27,12,31].forEach((n,i)=>{
    const x=(i-1)*505,p=go([0,3,5][i]!)
    pipe(x,170,156,bank.scores[n]!*146*(.35+.65*p),i<2)
    knob(n,x,184,67,i<2?p:0)
    label(['1st','8th','9th'][i]!+'    '+bank.scores[n]!.toFixed(3),x,302,56,i<2?brass:muted)
   });box(252,37,4,552,ivory);foot('Expert 31 misses the cutoff')
  }
 }

 if(id==='end'){
  if(!b)funnel(d,true)
  else{head('bank   ·   Layer 1');board();foot('8 run   ·   All 32 stay available')}
 }
 if(id==='mix'){
  if(!b){
   head('One input   ·   Eight output lists')
   wins.forEach((n,i)=>{
    const x=row(i),delay=i*.12
    wire(0,-166,x,35,brass,go(delay,2))
    wire(x,35,x,264,jade,go(3+delay,2.3),7)
    plate(x,264,162,87,'List',jade,47)
   })
   wins.forEach((n,i)=>knob(n,row(i),58,60,go(1.5+i*.12)))
   plate(0,-166,626,94,'Input for bank',brass,56)
   foot('Each expert uses its own parameters')
  }else if(b<3){
   head('Shares for bank   ·   Rounded')
   wins.forEach((n,i)=>{
    const x=row(i),p=b===1?go(i*.22,2):1,h=80+(share(n)*18-80)*p
    pipe(x,245,99+(b===2&&i===0?45*go(0,2):0),h,true)
    knob(n,x,266,55+(b===2&&i===0?11*go(0,2):0),b===1?p:1)
    label(share(n).toFixed(1)+'%',x,245-h-58,51,i?ivory:brass)
   })
   if(b===2)box(row(0),338,184*go()+1,6,brass)
   foot(b===1?'Exact shares total 100%':'Expert 27 has the largest share')
  }else{
   if(b===6&&d>=6){
    funnel(d-6)
   }else{
    head('Practice   ·   Made-up outputs')
    const start=-730,unit=146
    const contraction=b===4?go(.5,3):b>=5?1:0
    const first=unit*(b===3?lerp(.15,10,go(3,2.4)):lerp(10,1.95,contraction))
    const assemble=b===6?go(.05,2.35):0
    const third=b>=5?unit*3*(b===5?go(3.6,2.45):1):0
    const right=lerp(240,start+1.95*unit,assemble)
    knob(27,start+142,-98,89,b===3?go():1)
    if(b<5){
     label('First number',166,-178,52,ivory)
     label(b===3?'10 units':'Keep 19.5%',166,-80,70,brass,true)
    }else{
     wins.slice(1).forEach((n,i)=>{
      const x=-128+i*144
      const a=b===5?d-2.4-.11*i:7
      if(a>0&&b===5)wire(x,-154,459,53,jade,ease((a-.6)/1.6),4)
     })
     wins.slice(1).forEach((n,i)=>knob(n,-128+i*144,-145,52,b===5?go(2.4+i*.11,.6):1,jade))
     if(b===6)label('Other seven',304,-47,46,jade)
    }
    box(0,89,1490,110,'#0c141f')
    length(start,85,first,brass)
    length(right,85,third,jade)
    for(let i=0;i<=10;i++){
     const x=start+i*unit
     box(x,171,3,i%5===0?44:26,ivory)
     if(i%5===0)label(String(i),x,235,48,muted)
    }
    if(b>=5){
     label('1.95',start+first/2,298,55,brass)
     if(third>180)label('3',right+third/2,298,55,jade)
    }
    foot(b===3?'Expert 27   ·   Measured share ≈ 19.5%':b===4?'19.5% × 10 = ?':b===5?'19.5% × 10 = 1.95   ·   Other seven already weighted':assemble<1?'1.95 + 3':'1.95 + 3 = 4.95')
   }
  }
 }
 if(id==='keep'){
  if(b<4){
   const layer=b===3?Math.min(2,Math.floor(Math.max(0,d-1)/2.9)):0
   head(b===0?'The stream ended at the bank':'Granite   ·   Layer '+(layer+1))
   board(layer)
   if(b===2){label('bank',-493,412,58,brass);label('0 in common',0,412,58);label('the',493,412,58,jade)}
   else foot(['“the”   ·   Layer 1','bank   ·   How many also ran for “the”?','','Training teaches the router which experts to use'][b]!,b===0?jade:brass)
  }else if(b===4){
   head('bank   ·   All 24 layers')
   const zoom=go(2,5.2)
   bank.floors.forEach((list,r)=>{
    const h=lerp(94,23,zoom),y=-219+r*h
    if(y+h>350)return
    const span=lerp(50,45,zoom)
    const on=go(r*.24,.48)
    box(0,y+h*.45,32*span+16,h*.97,'#161824')
    box(0,y+h*.94,32*span+14,3,'#936344')
    for(let n=0;n<32;n++){
     const x=(n-15.5)*span, lit=list.includes(n)&&on>.1
     const w=span*.84
     out.push(rect(w,h*.69,{stroke:null,fill:linearGradient([-w/2,0],[w/2,0],[[0,lit?'#a25f25':'#25313b'],[.36,lit?ivory:'#586872'],[.62,lit?brass:'#374650'],[1,lit?'#9f571d':'#25303d']])}).at(x,y+h*.4))
    }
   })
   foot('Each row   ·   8 of 32 active   =   25%')
  }else{
   head(b===5?'Active per token   ·   Millions':'Stored in memory   ·   Millions')
   const restore=b===6?go(2,3.5):0
   const offset=-801,scale=1.2
   const boundaries=[0,127,429,1335]
   const colors=[jade,brass,b===6?ivory:muted]
   const p=b===5?go(0,2.6):1
   const shared=127*scale,expert=302*scale/8
   for(let i=-4;i<32;i++){
    const x=i<0?offset+(4.5+i)*shared/4:offset+shared+(i+.5)*expert
    const amt=i<0?p:i<8?1:b===5?1-go(1+i*.085,1.35):ease(restore*2-(i-8)/24)
    const tint=i<0?jade:i<8?brass:ivory
    pipe(x,128,i<0?shared/4-3:expert-3,98+137*amt,amt>.36,tint)
   }
   ;['Shared','Selected','Skipped experts'].forEach((name,i)=>{
    const x=offset+scale*(boundaries[i]!+boundaries[i+1]!)/2
    label(name,x,-186,45,colors[i])
    label(String(boundaries[i+1]!-boundaries[i]!),x,192,55,colors[i])
   })
   const width=scale*(429+906*restore)
   box(offset+width/2,250,width,5,ivory)
   label(b===5?'429 active':'1,335 stored',offset+width/2,311,53,ivory)
   foot(b===5?'127 + 302 = 429 million active':'429 + 906 = 1,335 million stored')
  }
 }
 return out
}
const effects:Record<string,Record<number,number>>={hook:{0:.5,1:1},route:{1:2.3,5:1,6:.8},mix:{0:2,3:5.4,4:2,5:.2,6:2.4},keep:{2:1,5:3,6:3},end:{0:3}}
function scene(id:string,count:number):SceneFunction{
 return (s,c)=>{
  const beats=Array.from({length:count},(_,i)=>clock.beat(id,i).start)
  s.add(dynamic(t=>{
   let b=count-1
   while(b>0&&t<beats[b]!)b--
   return paint(id,b,Math.max(0,t-beats[b]!),t)
  }))
  for(const [b,dt] of Object.entries(effects[id]!))s.at(beats[+b]!+dt,()=>c.mark(id+b))
 }
}
export default cinema({title:'Mixture of Experts',description:'Which parts of Granite run for one token?',timing,bloom:0,scenes:Object.fromEntries(script.scenes.map(s=>[s.id,scene(s.id,s.beats.length)]))})
