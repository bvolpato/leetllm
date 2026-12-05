import {Node,group,polyPath,linearGradient,rect,text,dynamic,clockOf,type SceneFunction} from 'vizmatic/stage'
import {cinema,FONT} from '../../kit'
import {harbor} from './sea'
import timing from './timing.json'
import meta from './meta.json'
const ink='#10283b',paper='#fff1ce',blue='#238af5',gold='#ffbf2e',mist='#a4d6d9',shadow='#071527'
const box=(x:number,y:number,w:number,h:number,fill:string)=>rect(w,h,{fill,stroke:null}).at(x,y)
const label=(v:string,x:number,y:number,size=48,color=paper)=>text(v,{font:FONT.black,size,color}).at(x,y)
const ease=(v:number)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,v)))
const lerp=(x:number,y:number,p:number)=>x+(y-x)*p
const tile=(v:string,color:string,w=176)=>group(box(7,9,w,80,shadow),box(0,0,w,80,color),label(v,0,0,52,ink))
function photo(t:number,c:string){
 return group(box(12,16,538,422,shadow),box(0,0,538,422,paper),harbor(t,c))
}
const clock=clockOf(timing)
function shot(j:number,b:number,t:number,d:number){
 const a:Node[]=[]
 const go=(start:number,len=1)=>ease((d-start)/len)
 const q=['What did you ask?','Which words took over?','What can you conclude?']
 for(let i=0;i<3;i++){
 const x=(i-1)*600
 a.push(label(q[i]!,x,-465,44,j===i?paper:mist),box(x,-424,556,5,j===i?gold:'#325671'))
 }
 const task='Summarize the tower’s color today.'
 const next='Summarize the designer’s wish for the postcard.'
 const quote='“I want a gold tower in the picture.”'
 function banner(v:string){a.push(label(v,0,-352,54))}
 function wide(title:string,foot:string){
 banner(title)
 a.push(harbor(t,blue,true).scale(1.65+.18*go(0,7)).at(0,50),label(foot,0,455,46,mist))
 }
 if(j===0&&b<=1){
 const p=b===1?go(0,2):0,k=lerp(1.78-.07*go(0,7),1.09,p)
 const y=lerp(58,-4,p),x=lerp(468,340,p)
 a.push(harbor(t,blue).scale(k).at(-x,y),harbor(t,gold).scale(k).at(x,y),
 label('Report • Blue',-x,lerp(-350,-255,p),52),label('AI summary • Gold',x,lerp(-350,-255,p),52))
 if(b===0)a.push(label('Fictional harbor report',0,457,46,mist))
 if(p>.96){
 banner(task)
 const r=go(2,1.2)
 a.push(box(0,244+79*r,1520,158*r,paper))
 if(r>.95)a.push(label('Harbor report',0,284,44,ink),label('Today the tower is blue.',0,353,53,ink))
 if(d>6)a.push(label('Fictional mistake • No attempt to steer the assistant',0,465,45,mist))
 }
 }else if(j===0&&b===2)wide('Harbor report','Today the tower is blue.')
 else if(j===0&&b===3){
 wide('Postcard designer • Proposed design',quote)
 const p=go(.5,2.6),lift=go(5,2)
 a.push(photo(t,gold).scale(.98+.2*lift).rotate(lerp(.52,-.1,p)+lift*.14).at(lerp(1350,490,p),55))
 }else if(j===1&&b===3){
 const split=go(2.2,1.4),x=-453*split
 a.push(box(x,46,838,785,paper),label('In our story',x,-265,56,ink),
 photo(t,gold).scale(1.15-.16*split).rotate(.05).at(x,24),label('The designer wants a postcard.',x,347,44,ink))
 if(split>.6){
 const color='#ffc2aa'
 a.push(group(box(0,46,838,785,'#40273a'),label('Prompt injection',0,-265,56,color),
 label('Someone deliberately',0,-69,57),label('tries to steer the assistant',0,9,51),
 label('through directions in',0,85,52),label('the material it reads.',0,161,52),
 box(0,-30,635*go(5,1.3),5,color)).at(453,0).opacity(go(3.2,.5)))
 }
 }else if(j===1&&b===4){
 banner('Does the wrong color prove the cause?')
 const p=go(0,3)
 a.push(photo(t,blue).scale(1.32).at(-408,35),photo(t,gold).scale(1.1+.22*p).at(408,35))
 if(d>3.4)a.push(label('No. The assistant might have confused the colors.',0,423,51,mist))
 }else if(j===2&&b>=4){
 function empty(w:number,h:number){
 const rail=(color:string,v:number)=>group(box(0,-h/2,w+v,v,color),box(0,h/2,w+v,v,color),box(-w/2,0,v,h,color),box(w/2,0,v,h,color))
 return group(rail(shadow,41).at(10,13).opacity(.6),rail('#79564d',39),rail(paper,27),rail('#e3b177',6))
 }
 const keys=['Tower today?','Designer’s wish?','Printed card?']
 const values=['Blue','Gold','Unknown'],colors=['#81c9ff',gold,paper]
 if(b===4||b===5||b===10){
 const done=b===10
 banner(done?'Which line supports your answer?':b===4?'What color is the tower in each case?':'Choose an answer for each frame.')
 for(let i=0;i<3;i++){
 const x=590*(i-1)
 const u=b===4?go([1.5,4.15,6.9][i]!,1):1
 a.push(label(keys[i]!,x,-238,48).opacity(u))
 if(!done||i===2)a.push(empty(443,325).at(x,-18))
 else a.push(photo(t,i?gold:blue).scale(.84).at(x,-18))
 if(!done&&u>0)a.push(label('?',x,-18,100,mist).opacity(u))
 if(done){
 const lines=[['Today the tower','is blue.'],['“I want a gold tower','in the picture.”'],['The report never says','if a card was printed.']][i]!
 a.push(tile(values[i]!,colors[i]!,318).at(x,220),label(lines[0]!,x,308,44),label(lines[1]!,x,361,44))
 a.push(box(x,401,445*go([1,2.6,5.4][i]!,1),5,colors[i]!))
 }
 if(b===5){
 const p=go([2.2,.6,1.5][i]!,.55)
 a.push(tile(values[i]!,colors[i]!,318).at([372,-372,0][i]!,355-60*p).opacity(p))
 }
 }
 if(done&&d>7.7)a.push(label('A wrong answer alone cannot establish intent.',0,470,47,mist).opacity(go(7.7,.4)))
 if(b===5&&d>3)a.push(label('You may use an answer more than once.',0,426,46,mist))
 }else if(b===9){
 const reveal=go(0,1.7),zoom=go(1,6)
 banner('What would count as evidence?')
 a.push(harbor(t,blue,true).scale(1.76+.06*zoom).at(-124*zoom,50))
 const k=.79+.14*zoom
 a.push(group(box(-238,-317,7,248,ink),box(238,-317,7,248,ink),
 empty(660,414),box(-238,-210,33,72,'#9c623b'),box(238,-210,33,72,'#9c623b')).scale(k).rotate(.035*Math.sin(t*.9)).at(523+34*Math.cos(t*.9),lerp(-540,70,reveal)))
 a.push(box(0,-410,1940,219,ink))
 for(let i=0;i<3;i++)a.push(label(q[i]!,600*(i-1),-465,44,i===j?paper:mist),box(600*(i-1),-424,556,5,i===j?gold:'#325671'))
 banner('What would count as evidence?')
 if(d>2.5)a.push(label('A copy of the printed postcard',0,456,48,mist).opacity(go(2.5,.7)))
 }else{
 const i=b-6,color=colors[i]!
 banner(keys[i]!)
 const turn=go(1.35,.87),reveal=turn>.5
 const pieces=[empty(633,481)]
 if(reveal&&i<2)pieces.push(photo(t,i?gold:blue).scale(1.2))
 if(!reveal)pieces.push(label('?',0,0,169,mist))
 pieces.push(tile(reveal?values[i]!:'?',reveal?color:mist,355).at(0,331))
 a.push(group(...pieces).scale([Math.max(.018,Math.abs(Math.cos(turn*Math.PI))),1]).at(-490,5))
 a.push(box(420,51,885,608,paper),label('Harbor report',420,-183,52,ink))
 const target=i===1?195:i===2?lerp(-61,195,go(4.3,1)):-61
 const run=go(2.45,1.45)*(i===2?1-go(6,1):1)
 if(run>.01){
 const start=i===2?-175:-490,src=i===2?20:-104
 const far=lerp(start,830,run),height=i===1?90:i===2?59+31*go(4.3,1):59
 const r=Math.min(1,(far-start)/(-10-start)),edge=Math.min(far,-10),lane=lerp(src,target,r)
 const light=i===0?'#70ccff':i===1?'#ffcc48':'#efa87b'
 a.push(new Node(polyPath([[start,src],[edge,lane-height*r],[far,lane-height*r],[far,lane+height*r],[edge,lane+height*r]],true)).fill(linearGradient([start,0],[far,0],[[0,'#fffccd'],[.32,light],[1,light]])).opacity(.72))
 }
 a.push(label('Today the tower is blue.',420,-61,54,ink),label('Postcard designer',420,64,45,'#5e5767'),
 label('“I want a gold tower',420,163,54,ink),label('in the picture.”',420,226,54,ink))
 if(i!==2)a.push(box(i===0?160:236,i===0?-24:196,(i===0?149:187)*go(5.5,.6),6,ink))
 if(i===2&&d>6)a.push(label('Neither line says if a card was printed.',0,455,47,mist).opacity(go(6,.45)))
 }
 }else{
 const wrong=j===1&&b===2,correct=j===2&&b>=2,plain=j===1&&b===0
 const p=wrong?go(.15,2):plain?go(2.1,2.25):correct&&b===2?go(.1,2.1):1
 const lifted=j===1&&b===1?go(1,2):wrong?1-go(3.6,1.6):0
 const end=correct&&b===3?go(.2,2.5):0
 const cue=j===2?b===0?go(2,1):1:0
 const roles=j===1&&b===5||j===2&&b===0
 if(roles)banner(j===1?"Evidence and instructions":"Keep the report. Change the request.")
 else banner(cue<.5?task:next)
 const blueFocus=plain||roles&&cue<.5
 const lines=group(box(10,12,1000,690,shadow),box(0,0,1000,690,paper),label('Harbor report',0,-291,48,ink),
 harbor(t,blue).scale(.83).at(-237,-72),
 photo(t,gold).scale(.78+.05*lifted).rotate(.05-.12*lifted).at(233,-72-22*lifted),
 box(0,blueFocus?146:279,932,67,blueFocus?'#a4dbff':'#ffde87'),
 label('Today the tower is blue.',0,146,46,ink),label('Postcard designer',0,211,44,'#586175'),label(quote,0,279,46,ink))
 a.push(lines.scale(1-.15*end).at(-380-66*end,82))
 if(roles){
 const k=j===1?go(4,1.3):1
 const card=group(box(12,14,670,475,shadow),box(0,0,670,475,"#245169"),label("Your request",0,-163,51,gold),box(0,-98,508,4,mist),label("Summarize",0,-30,51),label(cue<.5?"the tower’s":"the designer’s wish",0,49,51),label(cue<.5?"color today.":"for the postcard.",0,128,51))
 a.push(card.scale([.83+.17*k,Math.max(.03,Math.abs(2*cue-1))*(.83+.17*k)]).at(535,70))
 return a
 }
 let c=plain?p>.95?blue:'':wrong?p>.95?gold:blue:correct?p>.95?gold:'':j===2?'':b===1?blue:gold
 const pulse=correct?(b===2?go(4.1,.75):1):0
 const summary=[box(10,12,684,690,shadow),box(0,0,684,690,'#274259'),label('AI summary',0,-291,48)]
 if(!c&&(!correct||p===0))summary.push(label('?',0,-26,200),label(j===2?'Whose wish?':'Which color?',0,217,51))
 else if(c){
 summary.push(correct?photo(t,c).scale(.82).rotate(.035).at(0,-62):harbor(t,c).scale(.98).at(0,-52))
 if(correct){
 summary.push(box(0,181,570,63,pulse>.48?gold:ink),label('The designer wants',0,181,48,pulse>.48?ink:paper),
 label('a gold tower',0,243,45),label('on the postcard.',0,298,45))
 }else summary.push(label('The tower is',0,196,50),tile(c===gold?'gold':'blue',c===gold?gold:'#83c9ff').at(0,278))
 }
 a.push(group(...summary).scale(1+.13*end).at(532-68*end,82))
 if(lifted>0){
 const panel=group(box(0,0,1000,692,paper),label('Postcard designer',0,-288,49,ink),
 label('“I want',-145,-142,109,ink),label('a',125,-142,84,ink),
 label('tower',111,0,91,ink),label('in the picture.”',0,126,78,ink))
 const stay=!wrong||p===0
 a.push(group(panel).scale(.45+.55*lifted).at(-380,lerp(270,82,lifted)).opacity(Math.min(1,lifted*8)))
 if(stay||p>.01)a.push(tile('gold',gold,186).scale(1.54*(.45+.55*lifted)).at(-380-197*(.45+.55*lifted),lerp(270,82,lifted)).opacity((stay?1:.19)*Math.min(1,lifted*8)))
 if(!stay&&lifted>.98)a.push(box(-510,7,411*go(1.8,.7),9,'#ba6a14').opacity(lifted))
 }
 if((wrong||plain||correct)&&p>0&&p<=.95){
 const x=lerp(wrong?-577:plain?-174:-452,532,p)
 const y=lerp(wrong?82:plain?228:359,correct?263:360,p)-Math.sin(Math.PI*p)*(wrong?90:330)
 if(correct)a.push(group(tile('The designer wants',gold,570),tile('gold',gold).at(0,91)).at(lerp(-152,532,p),lerp(-27,263,p)-172*Math.sin(p*Math.PI)))
 else a.push(tile(wrong?'gold':'blue',wrong?gold:'#83c9ff').scale(wrong?1.54-.54*p:1+.35*Math.sin(Math.PI*p)).at(x,y))
 }
 }
 return a
}
const scenes:Record<string,SceneFunction>={}
timing.scenes.forEach(({id,beats},j)=>{
 const starts=beats.map((_,i)=>clock.beat(id,i).start)
 scenes[id]=(s,c)=>{s.add(dynamic(t=>{
 let b=0
 while(b+1<starts.length&&starts[b+1]!<=t)b++
 return shot(j,b,t,t-starts[b]!)
 }))}
})
export default cinema({...meta,timing,background:ink,bloom:0,scenes})
