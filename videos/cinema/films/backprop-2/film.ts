import {gears} from './gears'
import { clockOf, group, type SceneFunction } from 'vizmatic/stage'
import { cinema, Node, rect, linearGradient, text, circle, haze, FONT, dynamic, smoothstep, clamp, polyPath } from '../../kit'
import timing from './timing.json'
import script from './script.json'
import data from './experiment.json'
import meta from './meta.json'
const clock=clockOf(timing)
const cream='#fff3db', gold='#ffcd79', mint='#81f9df', red='#ff9174', steel='#a7bdc6', ink='#08141c'
const ease=(u:number)=>smoothstep(clamp(u))
function picture(id:string,b:number,u:number,t:number){
 const out:Node[]=[]
 const p=(start:number,end:number)=>ease((u-start)/(end-start))
 const plate=(x:number,y:number,w:number,h:number,colors:string[])=>{
  out.push(rect(w,h,{stroke:null,fill:colors.length===1?colors[0]!:linearGradient([0,-h/2],[0,h/2],colors.map((c,i)=>[i/(colors.length-1),c] as [number,string]))}).at(x,y))
 }
 const box=(x:number,y:number,w:number,h:number,c:string)=>plate(x,y,w,h,[c])
 const dot=(x:number,y:number,r:number,c:string)=>out.push(circle(r,{stroke:null,fill:c}).at(x,y))
 const label=(s:string,x:number,y:number,size=52,c=cream,bold=false)=>out.push(text(s,{font:bold?FONT.black:FONT.ui,size,color:c}).at(x,y))
 const metal=['#ffe6a3','#a67548','#583c2e','#e6b774']
 const panel=(x:number,y:number,w:number,h:number)=>{
  box(x+6,y+17,w+8,h+8,'#00081091')
  plate(x,y+11,w+14,h+10,['#564437','#15303c','#050e17'])
  plate(x,y,w+11,h+11,metal)
  box(x,y,w+6,h+6,ink)
  plate(x,y,w+3,h+3,metal)
  plate(x,y,w,h,['#365768','#193745','#10222d'])
  for(const i of [-1,1])for(const j of [-1,1]){
   const a=x+i*(w/2-16),d=y+j*(h/2-16)
   dot(a,d+2,9,ink);dot(a,d,8,'#f7d99b');dot(a,d+1,7,'#a37244');box(a,d,11,3,ink)
   box(a-i*37,d,48,1,'#ffecb283');box(a,d-j*37,1,48,'#ffecb283')
  }
 }
 const title=(s:string)=>label(s,0,-337,72,cream,true)
 const cap=(s:string,c=gold)=>label(s,0,437,59,c,true)
 const slot=(x:number,y:number,w:number,h:number)=>{box(x,y+2,w+3,h+3,'#597480');box(x,y,w,h,ink)}
 const knob=(x:number,y:number,w:number,h:number,c:string)=>{
  box(x+3,y+9,w+5,h+6,'#03090dcc')
  plate(x,y+5,w,h,['#a67641','#3e271b'])
  plate(x,y,w,h,metal)
  for(const dir of [-1,1])for(let i=0;i<3;i++)box(x,y+dir*(.19+.105*i)*h,w-6,1.4,'#fff0b89a')
  box(x,y,w-8,8,ink);box(x,y,w-12,4,c)
 }
 const sign=(n:number)=>n===0?'0':n>0?'+'+n:'−'+(-n)
 const rev=id==='reverse', result=id==='result', start=id==='start'
 const step=result?2:rev?1:start&&b===3?Math.min(2,Math.floor(3.4*u)):0
 plate(0,0,2000,1120,['#07151d','#214555','#07151d'])
 out.push(haze(580*Math.cos(t*.1),-180,760,'#539090',.17))
 const strip=()=>['What changes?','Work backward?','Does it help?'].forEach((s,i)=>{
  const x=(i-1)*555
  label((i+1)+'   '+s,x,-463,44,i===step?gold:steel)
  box(x,-416,520,4,i===step?gold:'#435864')
 })
 if(!(result&&b===0))strip()
 function answer(n:number,word:string,x:number,y:number,k:number,lit=true){
  panel(x,y,516*k,190*k)
  label(n+' + '+n+' =',x-100*k,y,53*k,cream,true)
  slot(x+142*k,y,183*k,119*k)
  const c=word==='?'?gold:n===2&&word==='four'?mint:red
  out.push(haze(x+142*k,y,87*k,c,.24))
  label(word,x+142*k,y,60*k,c,true)
  if(lit)box(x+142*k,y+76*k,90*k,5*k,c)
 }
 const board=(after:boolean)=>{
  for(let i=0;i<6;i++){
   const pop=p(.04*i,.04*i+.22)
   answer(i+1,String((after?data.after:data.before)[i]![0]),(i%3-1)*576,(i<3?-115:165)+42*(1-pop),.9+.1*pop)
  }
 }
 const bank=(real:boolean)=>{
  panel(0,26,1650,548)
  for(let i=-17;i<=17;i++){
   const x=i*45
   slot(x,23,9,418)
   const y=i===0?20:24+173*Math.sin(i*131)
   knob(x,y,34,62,i?cream:mint)
  }
  out.push(haze(real?760*(1-p(.12,.64)):-760+1520*p(.08,.83),16,290,mint,.52))
 }
 if(result&&b===0){
  const dive=p(.35,.87),zoom=Math.exp(dive*3.27)
  for(let j=0;j<125;j++){
   const x=(j%25-12)*68*zoom,y=(Math.floor(j/25)-2)*104*zoom+23
   if(Math.abs(x)>1000+32*zoom||Math.abs(y)>400+52*zoom)continue
   const h=(j===124?40:91)*zoom
   box(x+4*zoom,y+8*zoom,62*zoom,h,'#07111a')
   plate(x,y,60*zoom,h,j===62?metal:['#95b0ba','#375361','#132a36'])
   box(x,y,54*zoom,h-7*zoom,ink)
   for(let i=-2;i<=2;i++){
    const X=x+i*10*zoom
    const Y=y+(i===0&&j===62?0:Math.sin(j*91+i*11)*h*.34)
    box(X,y,2*zoom,h*.8,'#476372')
    plate(X,Y,7*zoom,8*zoom,metal)
    box(X,Y,6*zoom,zoom,j===62?mint:'#b59a78')
   }
  }
  box(0,-414,2040,296,'#0b1e28');box(0,452,2040,234,'#0b1e28')
  strip()
  title('GPT-2   ·   124,439,808 weights')
  cap(u<.53?'124 banks × 1 million   +   439,808':'Gradient for 2 + 2 alone')
  return out
 }
 if(start&&b===3){
  title('Follow one weight')
  panel(0,25,1400,464)
  slot(0,25,1160,38)
  for(let i=-17;i<=17;i++)box(i*33,-35,4,i%5?28:53,steel)
  const x=330*(p(.09,.28)-p(.39,.62))
  knob(x,25,110,161,gold)
  out.push(haze(x,25,260,gold,.25))
  cap('A tiny change')
  return out
 }
 if(result&&b===5&&u>.51){
  title('Only one correct')
  board(true)
  const k=p(.51,.67)
  const X=218,Y=-195
  dot(X,Y,52*k,mint)
  if(k>.6)out.push(new Node(polyPath([[X-29,Y],[X-10,Y+22],[X+31,Y-20],[X+23,Y-28],[X-10,Y+5],[X-21,Y-8]],true)).fill(ink))
  cap('Check other examples',mint)
  return out
 }
 if(start&&b<3||result&&b<5){
  if(start&&b===0){title('Backpropagation');answer(2,'one',0,24,2.01+1.05*p(.03,.38)-.31*p(.53,.85));cap('GPT-2   ·   Top guess',steel)}
  if(start&&b===1||result&&b===4){title(result?'After changing one weight':'GPT-2   ·   Top guesses');board(result);cap(result?'Step chosen on these six sums':'Prompts spelled out in words')}
  if(start&&b===2||result&&b===0){title('GPT-2   ·   124,439,808 weights');bank(result);cap(result?'Gradient for 2 + 2 alone':'Weight  =  adjustable number')}
  if(result&&(b===1||b===2)){
   title('One weight used to score “four”')
   panel(-568,30,372,558);slot(-568,33,24,440)
   for(let j=-8;j<=8;j++)box(-660,30+j*24,j%4?34:64,3,steel)
   knob(-568,175-(b===2?285*p(.1,.5):0),183,78,mint)
   answer(2,b===2&&u>.54?'four':'one',297,20,1.97)
   cap(b===1?'Steepest slope   −220.4':'Chosen increase   +0.016',b===1?red:mint)
  }
  if(result&&b===3){title('Same weight change');answer(6,'?',0,30,2.62+.26*p(0,.72));cap('What wins now?')}
  return out
 }
 if(id==='paths'&&b===0){
  title('Illustration   ·   Target word “four”')
  for(const i of [-1,1]){
   const x=415*i,prob=.15+.65*p(.48,.82),h=375*(i<0?prob:-Math.log(prob)/2.3)
   panel(x,25,652,560);label(i<0?'Chance of “four”':'Loss',x,-182,56)
   slot(x,69,190,380);plate(x,256-h/2,182,h,[i<0?mint:red,'#305367'])
  }
  cap('More likely  →  lower loss')
  return out
 }
 const forward=id==='paths', back=rev||result
 const pair=forward&&b>=2&&b<=6?(b<4?1:2):0
 const k=pair?1.22:1
 const xs=pair===1?[-485,485,0]:pair===2?[0,-485,485]:[-660,0,660]
 const slopes=back&&(result||b>=2)
 let w=0,m=0,l=0
 if(forward){
  w=b===2?p(.18,.43):b>2?1:0
  m=b===2?2*p(.55,.8):b===3?2:b===4?p(.06,.31):b===6?p(.01,.13)+p(.19,.36):b>=5?2:0
  l=b===4?-3*m:b===6?-3*m:b===7?-6:b===8?-6+2*p(.35,.68):0
 }
 if(rev&&b===0){w=1-p(.01,.27);m=2*w;l=-4*w}
 if(rev&&b===8){w=p(.14,.41);m=2*w;l=-4*w}
 const vals=[w,m,l]
 const heads=['','Two paths from one weight','Top path   ·   First step','Local slope','One tick in the middle','Two ticks in the middle','Two drops of three','Direct path   ·   Same weight','Both paths together']
 const feet=['','Illustrative changes in ticks','One tick up  →  two ticks up','+2 ticks per tick','−3 ticks per tick','Loss change   ?','(+2) × (−3)  =  −6','Direct contribution   +2','−6 + 2  =  −4']
 const rh=['Find the slope without a nudge','Forward pass   ·   Save the values','Backward pass   ·   Start at loss','Slope for the middle value','Via the middle','Add at the weight','Gradient   ·   One slope per weight','Which way lowers loss?','Update the weight']
 const rf=['Reset to zero change','Middle = 2 × weight   →   slope +2',u<.49?'Read slopes. Keep sliders still.':'Loss relative to itself   +1','(+1) × (−3)  =  −3','(−3) × (+2)  =  −6',u<.53?'(+1) × (+2)  =  +2':'−6 + 2  =  −4','Reuse −3 for every input to the middle','Up or down?','Negative slope  →  small step up']
 title(start?'One weight, two paths':result?'Backpropagation':rev?rh[b]!:heads[b]!)
 cap(start?'Illustrative example':result?(u<.55?'Multiply along paths. Add where they meet.':'Lower this loss. Check other examples.'):rev?rf[b]!:feet[b]!,back?mint:gold)
 const wire=(a:number,z:number,y:number,name:string,active:boolean,left:boolean)=>{
  const x=(a+z)/2, col=active?(left?mint:gold):steel
  plate(x,y,z-a,29,metal);box(x,y,z-a,16,ink)
  const dir=left?-1:1
  for(let j=0;j<Math.floor((z-a)/51);j++){
   const r=a+26+((51*j+(active?dir*t*66:0))%(z-a-50)+(z-a-50))%(z-a-50)
   out.push(new Node(polyPath([[r-7*dir,y-8],[r+7*dir,y],[r-7*dir,y+8]],true)).fill(col))
  }
  if(active&&rev&&b===1){
   const r=a+(z-a)*p(a<0?.04:.37,z>0?.69:.37)
   out.push(haze(r,y,84,mint,.8))
   dot(r,y,22,'#296978');dot(r,y,17,mint);dot(r-5,y-6,5,cream)
  }
  if(name){
   plate(x,y-66,184,85,metal);box(x,y-66,178,79,ink)
   label(name,x,y-66,54,col,true)
  }
 }
 if(rev&&b===6&&u>=.27&&u<.77){
  panel(-455,25,752,550)
  label('Ten weights',-455,-180,56)
  for(let i=0;i<10;i++){
   const x=-752+i*66
   slot(x,61,16,333)
   const y=67+118*Math.cos(i*17)
   knob(x,y,48,48,gold)
   const lit=p(.55-i*.012,.60-i*.012)
   if(lit)out.push(haze(x,y,83,mint,lit*.6))
  }
  wire(-78,366,40,'',true,true)
  panel(595,25,455,550)
  label('Middle',595,-174,60)
  label('Slope',595,-36,50,steel)
  slot(595,111,341,162);label('−3',595,111,113,mint,true)
  return out
 }
 function puck(x:number,y:number,value:string,k=1){
  const r=82*k
  out.push(haze(x,y,210*k,mint,.42))
  dot(x+9*k,y+21*k,r+3*k,'#010914a0')
  dot(x,y+12*k,r,'#5c3b25')
  out.push(circle(r,{stroke:null,fill:linearGradient([-r,-r],[r,r],[[0,'#794824'],[.19,'#f7c46d'],[.29,'#fff7ca'],[.47,'#986337'],[.62,'#f8cd88'],[.87,'#945728'],[1,'#ffcc8a']])}).at(x,y))
  dot(x,y,r-9*k,ink);dot(x,y,r-14*k,'#449492');dot(x,y,r-16*k,'#102e38')
  label(value,x,y,61*k,mint,true)
 }
 if(rev&&b>=3&&b<=5&&(b!==5||u<.56)){
  const direct=b===5, from=b===4?'Middle':'Loss',to=b===3?'Middle':'Weight'
  const enter=b===4?'−3':'+1',leave=b===4?'−6':direct?'+2':'−3'
  const travel=p(.05,direct?.44:.64)
  const pan=220*(2*travel-1)
  for(let j=-5;j<=5;j++){
   const x=j*270+pan*.33
   slot(x,30,232,490)
   for(let h=0;h<5;h++)knob(x-76+38*h,33+176*Math.sin(h+j*14),22,30,steel)
  }
  box(0,30,2040,550,'#061722d6')
  const wheels:Node[]=[]
  gears(wheels,(-1.1-travel)*3,t,b!==3)
  out.push(group(...wheels).scale(.87).at(pan+(b===3?-3:55),56))
  for(const dir of [-1,1]){
   const x=pan+dir*518
   panel(x,42,300,454)
   label(dir>0?from:to,x,-85,54,cream,true)
   slot(x,97,192,201)
  }
  plate(pan,100,1040,42,metal)
  box(pan,100,1040,22,ink)
  for(let j=-10;j<11;j++){
   const x=pan+43*j
   out.push(new Node(polyPath([[x+6,92],[x-6,100],[x+6,108]],true)).fill(mint))
  }
  panel(pan,-155,330,116)
  label(b===3?'× (−3)':'× (+2)',pan,-155,59,gold,true)
  puck(pan+518-1036*travel,98,travel<.5?enter:leave,1+.3*Math.sin(Math.PI*travel))
  return out
 }
 const left=result||rev&&b>1&&b!==8
 if(!pair){
  for(const x of [-660,660]){box(x,276,29,139,'#a98355');box(x,276,16,139,ink)}
  wire(-674,674,345,back||forward&&b>=7?'+2':'',result||start||rev&&(b===1||b===8)||forward&&(b<=1||b>=7),left)
 }
 for(let j=1;j<=2;j++)if(!pair||pair===j){
  const hot=result||start||forward&&b!==7||rev&&(b===1||b===8)
  if(pair===2&&b!==5){ gears(out,m,t); label('Slope   −3',0,-203,52,gold,true); continue }
  wire(xs[j-1]!+155*k,xs[j]!-155*k,32,back||forward&&b>1?(j===1?'+2':'−3'):'',hot,left)
 }
 for(let j=0;j<3;j++){
  if(pair&&(j<pair-1||j>pair))continue
  const x=xs[j]!,y=pair?36:-30
  const value=vals[j]!, col=j===2?mint:gold
  panel(x,y,346*k,472*k)
  label(['Weight','Middle','Loss'][j]!,x,y-177*k,52*k,cream,true)
  const zero=y+(j===2?-94:121)*k, pos=zero-43*k*value
  const rail=x-70*k
  slot(rail,y+35*k,20*k,325*k)
  for(let n=0;n<7;n++)box(rail-50*k,y+(-94+43*n)*k,34*k,4*k,steel)
  box(rail,zero,104*k,5*k,col)
  if(value)box(rail,(zero+pos)/2,10*k,Math.abs(pos-zero),col)
  knob(rail,pos,97*k,32*k,col)
  let num=sign(Math.round(value))
  const grad=slopes&&!(rev&&(b===8||b===2&&u<.23))
  if(grad){
   num=j===2?'+1':j===1?(result||b>3||b===3&&u>.42?'−3':'?'):result||b>5||b===5&&u>.76?'−4':b===5||b===4&&u>.48?'−6':'?'
  }else if(j===2&&forward&&b===5)num='?'
  slot(x+67*k,y+70*k,159*k,108*k)
  const partial=grad&&j===0&&num==='−6'
  if(!(rev&&b===5&&u<.77&&j===0))label(partial?'Path':grad?'Slope':'Ticks',x+67*k,y-33*k,44*k,steel)
  if(!(rev&&b===5&&u<.77&&j===0))label(num,x+67*k,y+70*k,63*k,grad?mint:col,true)
 }
 if(rev&&b===5&&u<.77){
  const q=p(.61,.77)
  if(q<.5)puck(-333-520*q,92-104*q,'−6',.86)
  const z=Math.max(0,2*q-1);puck(-333-260*z,296-256*z,'+2',.86)
 }
 return out
}
const scenes:Record<string,SceneFunction>={}
for(const {id,beats} of script.scenes){
 const marks=beats.map((_,i)=>clock.beat(id,i))
 scenes[id]=(s,c)=>{
  s.add(dynamic(t=>{
   let i=0
   while(marks[i+1]&&t>=marks[i+1]!.start)i++
   const mark=marks[i]!
   return picture(id,i,clamp((t-mark.start)/(mark.until-mark.start)),t)
  }))
 }
}
export default cinema({title:meta.title,description:meta.description,background:ink,bloom:0,timing,scenes})
