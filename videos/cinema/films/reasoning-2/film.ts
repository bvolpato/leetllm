import {mountain} from './mountain'
import {clockOf,type SceneFunction} from 'vizmatic/stage'
import {cinema,sky,faces,rect,circle,haze,dynamic,bold,heart,codeBold,Node} from '../../kit'
import timing from './timing.json'
import meta from './meta.json'
import evidence from './evidence.json'
const clock=clockOf(timing)
const cm=[15,10,33,33,14,20,48,18,38,13,33,13]
const sums=cm.map((_,i)=>cm.slice(0,i+1).reduce((a,b)=>a+b,0))
const lines=(s:string)=>s.replaceAll('*','').split('\n').slice(0,11).map(x=>x.trim())
const A=lines(evidence.line), B=lines(evidence.forgedLine)
const ice='#8af1ff',amber='#ffb76a',white='#f4faff',muted='#adc6da',dark='#0e2942'
const ease=(v:number)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
function scene(id:string,k:number):SceneFunction {
 return (s,c)=>{
 const landscape=mountain()
 const beats=timing.scenes[k]!.beats.map((_,i)=>clock.beat(id,i))
 s.add(dynamic(t=>{
 let b=0
 while(b+1<beats.length&&t>=beats[b+1]!.start)b++
 const u=Math.max(0,Math.min(.9999,(t-beats[b]!.start)/(beats[b]!.until-beats[b]!.start)))
 const n:Node[]=[sky([[0,'#041327'],[.6,'#1d5573'],[1,'#0b1930']])]
 const r=(x:number,y:number,w:number,h:number,color:string)=>n.push(rect(Math.max(1,w),Math.max(1,h),{fill:color,stroke:null}).at(x,y))
 const title=(v:string)=>n.push(heart(v,0,-310,85,white))
 const l=(v:string,x:number,y:number,col=white,size=48)=>n.push(bold(v,x,y,size,col))
 const num=(v:string|number,x:number,y:number,col=white,size=80)=>n.push(codeBold(String(v),x,y,size,col))
 const opening=k===0&&b===0
 n.push(...landscape(t,u,opening||k===0&&b===7||k===1&&b===6||k===2&&b===3))
 if(!opening)n.push(rect(2050,1160,{fill:'#06152b',stroke:null}).opacity(k===0&&b===7?.26:k===1&&b===6&&u>.35?.32:k===2&&b===3?.39:.67))
 timing.scenes.forEach((q,j)=>{
 const x=(j-1)*594
 l(q.title,x,-460,j===k?ice:muted,45)
 r(x,-410,542,5,j===k?ice:'#446481')
 })
 const slab=(x:number,y:number,w:number,h:number,col:string)=>{
 r(x+7,y+12,w,h,'#071627');r(x,y,w,h,dark);r(x,y-h/2,w,7,col)
 }
 const days=(a:number,end:number,high=false,group=false)=>{
 cm.forEach((v,i)=>{
 const gap=group?ease(4*u)*40:0,x=(i-5.5)*135+(i<7?-gap:gap)
 const color=i>=a&&i<=end?ice:muted
 const h=high?v*8*(.04+.96*ease(5*u-i*.21)):v*2
 const base=high?275:345
 r(x+7,base-h/2,103,h,"#346282");r(x,base-h/2,102,h,color);if(high)for(let m=5;m*8<h;m+=5)r(x-39,base-m*8,m%10?14:26,3,dark);r(x,base-h,102,5,white)
 num(v,x,base-h-50,color,55)
 })
 }
 const eq=(v:string,col=ice,y=-35)=>{slab(0,y,1500,215,col);num(v,0,y,col,104)}
 const pair=(i:number,progress:number,ask=false,last=false)=>{
 for(let j=0;j<2;j++){
 const y=-120+245*j,col=j?amber:ice
 const value=sums[i]!-(j?30:0)
 const length=5*(value-(i>6&&!last?cm[i]!*(1-progress):0))
 l(j?'Edited':'Original',-625,y,col,53)
 num(ask&&j?'143 + 18 = ?':(j?B:A)[i-1]!,215,y,col,81)
 r(15,y+86,1500,49,dark)
 r(-735+length/2,y+86,length,33,col)
 for(let g=50;g<length;g+=50)r(-735+g,y+98,3,g%250===0?22:9,dark)
 n.push(haze(-735+length,y+86,96,col,.65,.7))
 r(-735+length,y+86,8,51,white)
 }
 }
 if(opening){
 title('AI reasoning');if(u>.5){slab(0,115,195,135,white);num('−30',0,115,white,72)}
 for(let j=0;j<2;j++){
 const x=(j?1:-1)*(540-135*ease(u*2)+130*ease((u-.48)*2)),col=j?amber:ice
 slab(x,115,592,184,col);num(j?'258 cm':'288 cm',x,115,col,112)
 }
 r(0,320,1150,112,dark);l('Same snow. Where did 30 cm go?',0,320,white,58)
 }else if(k===0){
 if(b===1){title('Mount Rainier  ·  1994');days(0,11,true);l('New snow on 12 selected days (cm)',0,371)}
 if(b===2){title('Qwen3-0.6B  ·  thinking mode off');l('“Add one number at a time.”',0,-63,white,72);days(0,Math.floor(u*14))}
 if(b===3){title('We supply the start');eq(u<.56?'15 + 10 =':'15 + 10 = 25');days(0,1)}
 if(b===4||b===5){
 title(b===4?'Carry the running total':'Tokens are pieces of text')
 slab(0,-120,1300,154,ice);slab(0,163,1300,154,ice)
 num('15 + 10 =',-115,-120);num(25,250,-120,ice)
 if(b===4){
 const f=ease((u-.2)*3)
 if(f>.16)num(25,250-530*ease((f-.35)*1.54),-120+283*ease(f*2.6),ice)
 if(f>.99)num(u>.69?'+ 33 = 58':'+ 33 =',104,163)
 }else{num(25,-280,163,ice);n.push(codeBold('+ 33 = 58'.slice(0,Math.max(1,Math.ceil(12*u))),-116,163,80,white,'left'));r(-375+745*ease(u),253,65,7,ice)}
 l(b===4?'The result becomes the next starting number':'Earlier text is available at each step',0,352)
 }
 if(b>=6){
 const i=b===6?Math.min(5,2+Math.floor(u*5)):b===7?6:Math.min(11,6+Math.floor(Math.max(0,u-.24)*11))
 title(b===6?'Test-time compute':b===7?'Day 7  ·  48 cm more':'Original run')

 if(b===7){
 const f=ease((u-.18)*4),h=480*f
 slab(-622,90,284,563,ice)
 r(-622,344-h/2,260,h,ice)
 for(let v=0;v<=50;v+=5)r(-710,344-10*v,v%10?35:74,5,v<=48*f?dark:muted)
 if(f>.99)num('48',-594,-66,dark,70)
 slab(230,148,1070,238,ice)
 num(u<.23?'125 cm':u<.50?'125 + 48':'125 + 48 = ?',230,148,white,109)
 }else{eq(A[i-1]!);days(i,i)}

 }
 }else if(k===1){
 if(b===0){
 title(u<.68?'Back to day 7':'Day 7  ·  sixth sum')
 const i=11-Math.floor(5.01*ease(u*1.48))
 eq(A[i-1]!);days(0,i)
 }

 if(b===1){
 title('Our edit  ·  replace the tens digit')
 const f=ease((u-.08)*6)
 const z=1+.52*(1-ease((u-.4)*4)),y=-52
 slab(0,y,1530,254,amber)
 num('125 + 48 = 1',-65*z,y,white,100*z)
 num(f<.5?'7':'4',326*z,y-47*Math.sin(Math.PI*f),f<.5?ice:amber,100*z)
 num('3',390*z,y,white,100*z)
 if(u>.54){l('Same question  ·  all 12 amounts (cm)',0,119);days(0,11)}
 else {l('Original subtotal',-374,254,ice);num(173,6,254,ice);if(f>.7)l('30 cm removed',405,254,amber)}
 }
 if(b===2||b===3){
 title(b===2?'Same model  ·  most likely next token':'If it uses 143, what comes next?')
 const v=b===2?ease(u*2.6):1
 slab(0,-42-77*v,1530,155,amber)
 l('Our edit',-555,-42-77*v,amber)
 num('125 + 48 =',96,-42-77*v,white,79)
 num(143,475,-42-77*v,amber,79)
 const y=340-188*v
 slab(0,y,1530,155,muted)
 l('Next line',-555,y)
 if(b===2){r(-128,y,6,65,ice);if(v===1)l('Will it correct the error?',0,345)}
 else {
 const f=ease((u-.18)*3)
 if(f>.17)num(143,475-605*ease((f-.38)*1.62),-119+271*ease(f*2.55),amber,79)
 if(f>.99)num('+ 18 = ?',220,152,white,79)
 l('Your prediction  ·  day 8 adds 18 cm',0,345)
 }
 }
 if(b===4||b===5||b===6&&u<=.35){
 title(b===4?'The model uses 143':b===5?'Follow the gap':'The model carried the error forward')
 const a=u*4,day=b===4?7:b===5?8+Math.floor(a):11
 const f=b===4?ease(4*u):b===5?ease((a%1)*2):1
 pair(day,f)
 const end=-735+5*(sums[day]!-cm[day]!*(1-f))
 r(end-75,289,150,5,amber);r(end-150,267,5,44,amber);r(end,267,5,44,ice)
 l('30 cm',end-75,345,amber,52)
 }
 if(b===6&&u>.35){
 title('The same gap at the finish')
 const f=ease((u-.35)*3),w=240+320*f
 for(let j=0;j<2;j++){
 const x=j?w:-w,col=j?ice:amber
 slab(x,52,445,230,col);l(j?'Original':'Edited',x,0,col)
 num(j?'288':'258',x,99,col,95)
 r(x,218,7,90,col)
 }
 r(0,260,2*w,6,white);slab(0,260,380,117,amber);num('30 cm',0,260,amber,71)
 }
 }else{
 if(b===0){
 title('Both last lines add up')
 for(let j=0;j<2;j++){
 const f=ease((u-.13-j*.3)*5),y=j?128:-113,col=j?amber:ice
 slab(0,y,1550,182,col);l(j?'Edited':'Original',-585,y,col)
 num((j?B:A)[10]!,79,y,col,75)
 r(-210+293*f,y+60,586*f,6,col)
 if(f>.98)l('Correct',591,y,white)
 }
 l('Check each step from the original amounts.',0,342)
 }
 if(b===1){title('Add the original amounts again');days(0,6,false,true)
 l('First seven',-360,-133,ice);l('Last five',480,-133,muted)
 if(u>.30)num('173',-360,15,ice,104)
 if(u>.69)num('115',480,15,white,104)}

 if(b===2&&u<.31){title('Our independent sum');eq('173 + 115 = 288');days(0,6,false,true)}
 if(b===2&&u>=.31){
 title('The first error  ·  day 7')
 for(let j=0;j<2;j++){
 const y=-114+j*219,col=j?amber:ice
 slab(0,y,1600,170,col)
 l(j?'Edited answer':'Our check',-548,y,col)
 num(j?B[5]!:A[5]!,92,y,col,78)
 l(j?'Wrong':'Correct',611,y,col)
 }
 const f=ease((u-.58)*5)
 r(280+73*f,167,146*f,8,amber)
 l('173 − 143 = 30 cm',0,331,amber,68)
 }
 if(b===3){
 title('Check the steps against the facts')
 for(let j=0;j<2;j++){
 const y=-100+j*214,col=j?amber:ice,f=ease((u-.03-j*.24)*5)
 slab(0,y,1540,165,col)
 l(j?'Edited answer':'Our check',-500,y,col)
 num(j?'143':'173',-105,y,col,76)
 if(f>.1)num('+ 115 =',165,y,white,68)
 if(f>.73)num(j?'258 cm':'288 cm',523,y,col,80)
 }
 if(u>.49){slab(0,343,1140,100,amber);l('Our edit cost 30 cm.',0,343,amber,56)}
 }
 }
 return n
 }))
 }
}
export default cinema({...meta,timing,bloom:0,scenes:Object.fromEntries(timing.scenes.map((q,i)=>[q.id,scene(q.id,i)]))})
