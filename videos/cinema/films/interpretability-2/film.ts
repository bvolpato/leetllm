import {edit} from './edit'
import {crossing,relief} from './crossing'
import {clockOf,dynamic,group,rect,circle,line,polygon,text,image,linearGradient,radialGradient,type Node,type SceneFunction} from 'vizmatic/stage'
import {cinema,FONT} from '../../kit'
import timing from './timing.json'
import meta from './meta.json'
import values from './numbers.json'
const clock=clockOf(timing)
const gold='#ffc865', ice='#85efe4',white='#fff7dd',dark='#071b29',dim='#a1bbc6',red='#ff8569'
const ease=(v:number)=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)}
const bar=(x:number,y:number,w:number,h:number,fill:string,r=0)=>rect(w,h,{fill,stroke:null,radius:r}).at(x,y)
const dot=(x:number,y:number,r:number,fill:string)=>circle(r,{fill,stroke:null}).at(x,y)
const label=(str:string,x=0,y=0,z=62,col=white,bold=false)=>text(str,{size:z,color:col,font:bold?FONT.black:FONT.ui,align:'center',anchor:'center'}).at(x,y)
const glow=(x:number,y:number,r:number,c:string)=>circle(r,{fill:radialGradient([0,0],r,[[0,c+'88'],[1,c+'00']]),stroke:null}).at(x,y)
const wire=(a:number,b:number,c:number,d:number,color:string,w:number)=>line([a,b],[c,d],{stroke:color,width:w})
function medal(){
 return group(wire(-67,-155,0,0,'#267cad',49),wire(67,-155,0,0,'#56afd1',49),dot(0,28,117,'#ab5d24'),dot(0,20,115,gold),dot(0,20,99,'#b4732f'),dot(0,20,94,gold),polygon(Array.from({length:10},(_,i):[number,number]=>[(i%2?31:73)*Math.sin(i*Math.PI/5),20-(i%2?31:73)*Math.cos(i*Math.PI/5)]),{fill:white,stroke:null}))
}
function bridge(t:number){
 const a:Node[]=[glow(130,-50,354,gold),dot(130,-50,113,'#ffd89b')]
 for(let i=0;i<22;i++)a.push(bar(140+38*Math.sin(i*73+t),120+i*5,75+65*Math.sin(i*72+t/2),3,'#ffdb917a'))
 function cable(x:number){return Math.abs(x)<=370?44-232*(x/370)**2:68-256*((730-Math.abs(x))/360)**2}
 for(let j=-36;j<36;j++){const x=j*20
 a.push(wire(x,cable(x),x+20,cable(x+20),red,6),wire(x,cable(x),x,81,'#ed7759',2))}
 for(const x of [-370,370]){
 for(const d of [-19,19])a.push(bar(x+d,-12,17,370,'#98342a'),bar(x+d-4,-13,7,370,red))
 for(let j=0;j<5;j++)a.push(bar(x,-175+j*64,42,13,'#dd5d43'))
 a.push(bar(x,172,84,12,'#314453'))}
 a.push(bar(0,82,1460,16,'#a63d32'),bar(0,73,1460,4,gold))
 for(let i=0;i<7;i++)a.push(bar((i*429+t*63)%1430-715,68,12,5,white))
 return group(...a)
}
function dog(){return image(new URL('./dog.png',import.meta.url).pathname,{width:730,height:641})}
function board(w:number,h:number,c=ice){return group(bar(7,15,w,h,'#020b1688',24),bar(0,0,w,h,c,24),rect(w-5,h-5,{fill:linearGradient([0,-h/2],[0,h/2],[[0,'#244156'],[1,dark]]),stroke:null,radius:23}))}
function tile(str:string,w:number,c=ice,z=60){return group(board(w,122,c),label(str,0,0,z,c,true))}
function state(t:number,n:number,expand:number){
 const a:Node[]=[board(1510,355),bar(0,0,1420,2,dim)]
 for(let i=0;i<n;i++){
 const v=values[i]!, x=(i-(n-1)/2)*1400/n, h=140*Math.tanh(v/60)*expand
 a.push(bar(x,-h/2,1030/n,Math.max(2,Math.abs(h)),v>=0?ice:red))
 if(n===4)a.push(label(v.toFixed(1),x,90,64,white,true))
 }
 a.push(bar((t*180)%1400-700,0,5,295,'#ffe9a755'))
 return group(...a)
}
function row(c:string,j:number,k:number,t:number){
 return relief(t,j,k,1,j===1)
}
const qs=['What can we read?','What does it mean?','What if we change it?']
function frame(id:string,b:number,t:number,u:number,len:number){
 const a:Node[]=[]
 const add=(...ns:Node[])=>a.push(...ns)
 const p=ease(u/1.35),q=ease(u/len),later=(f:number)=>ease((u-len*f)/.82)
 const head=(s:string,c=white,z=70)=>add(label(s,0,-290,z,c,true))
 const foot=(s:string,c=ice)=>add(label(s,0,350,52,c))
 add(rect(1920,1080,{stroke:null,fill:linearGradient([0,-540],[0,540],[[0,'#04111c'],[.52,'#153c50'],[1,'#061622']])}),glow(500*Math.sin(t/28),60,950,'#245873'))
 for(let i=0;i<36;i++)add(dot(((i*239+t*5)%1900)-950,Math.sin(i*31)*336,1+i%3,'#fff5ce44'))
 if(id==='test'&&b===7)add(crossing(t,1145+u*19))
 const drive=id==='open'&&b>=2||id==='read'&&b<2
 if(drive){
 const elapsed=t-clock.beat('open',2).start
 add(crossing(t,400+elapsed*24))
 }
 let active=['read','test','change'].indexOf(id)
 if(id==='open'&&b===3)active=Math.min(2,Math.floor(q*3))
 qs.forEach((s,i)=>{const x=(i-1)*582, c=i===active?gold:dim
 add(label(s,x,-455,48,c),bar(x,-409,528,4,i===active?gold:'#396074'))})
 function repeat(hook=false){
 const arrive=hook?ease((u-2.55)/1.15):p
 add(group(glow(0,0,470,gold),dog().scale(.83+q*.09)).at(-456-325*(1-arrive),60).opacity(arrive))
 for(let i=0;i<3;i++){
 const print=hook&&i>0?ease((u-i*1.24)/.58):1
 const drop=hook?0:42*Math.sin(t*2-i)
 add(tile('retriever',590,gold,81).at(384*arrive+drop,-128+171*i+88*(1-print)).opacity(print))}
 }
 if(id==='open'){
 head(b===0&&u<len*.6?'After one repeated edit':'Mechanistic interpretability',white,80)
 if(b===0){repeat(true);add(label('Golden Retriever Carlos  ·  Dirk Vorderstraße  ·  CC BY 2.0',0,410,44,dim).opacity(ease((u-3)/.8)))}
 if(b===1){add(label('Numbers inside Gemma',0,-176,51,ice),relief(t,1,.58+.66*p,1.67,true).at(0,5),tile('retriever',550,gold).at(0,248-30*p));foot('Illustration   ·   How did the numbers shape the answer?')}
 if(b>=2){add(tile('Golden Gate Bridge',765,gold).at(0,310))}
 }
 if(id==='read'){
 if(b<2){
 head('We drove across the',white,60)
 add(label('Golden',-280,-198,72,gold,true),label('Gate Bridge …',205,-198,72,white,true))
 const k=b===1?later(.37):0

 if(k>0)add(state(t,58,k).scale(.45).at(0,310-60*k).opacity(k))
 }
 if(b===2||b===3||b===8){
 head(b===8?'Read a copy':'State at “Golden”')
 const k=b===8?later(.22):0
 add(state(t,b===2?4:96,p).scale(1-.45*k).at(-435*k,0))
 if(k>0)add(state(t,96,1).scale(.55).at(435*k,0).opacity(k),label('Gemma',-435,188,58,ice).opacity(k),label('Tool',435,188,58,gold).opacity(k))
 foot(b===2?'First four values':b===3?'First 96 of 2,560  ·  heights compressed':'Gemma stays unchanged')
 }
 if(b>=4&&b<=6){
 head(['Patterns overlap','Sparse autoencoder','Feature = learned pattern'][b-4]!)
 const spread=b===4?1-later(.45):b===5?p:1
 const k=b===5?later(.49):0
 ;[red,gold,ice].forEach((c,i)=>add(row(c,i,1,t).at(-260,(i-1)*164*spread+15).opacity(b===6&&i!==1?.28:.87)))
 if(k<.95)add(label(b===4?'Shared\nnumbers':b===5?'Add a few\npatterns':'Each gets\na strength',512,0,64,b===6?gold:white,true).opacity(1-k))
 if(k>0){
 const n:Node[]=[label('Rebuilt state',515,-123,55,white,true),bar(515,50,548,2,dim)]
 for(let i=0;i<24;i++){
 const sum=[0,1,2].reduce((acc,j)=>acc+59*Math.sin(i*1.82+j)*Math.cos(i*.41+j),0)
 const h=sum*ease((u-len*.51-i*.075)/1.15)
 n.push(bar(515+(i-11.5)*22,50-h/2,15,Math.max(2,Math.abs(h)),white))
 }
 add(group(...n).opacity(ease((k-.45)/.55)))
 }
 if(k>0)for(const y of [-65,98])add(label('+',-745,y,55,ice).opacity(k))
 foot('Illustration'+(b===5?'   ·   Rebuild the state approximately':''))
 }
 if(b===7){
 head('One feature')
 add(bridge(t).scale(.64).at(-335,-25),label('Golden',-335,201,70,gold,true))
 let k=later(.48)
 add(board(520,368,gold).at(505,5),label('Strength',505,-98,55),label('532',505,21,102,gold,true).opacity(k),bar(505,124,396,14,dark),bar(307+198*k,124,Math.max(2,396*k),14,gold))
 }
 }
 if(id==='test'){
 if(b===0){
 head('One feature')
 add(bridge(t).scale(.92+q*.09).at(0,0),tile('Golden Gate Bridge?',800,gold).at(0,295-35*p))
 }
 if(b===1||b===2||b===3){
 head(b===3?'Bridge or medal?':'Which reading will be higher?')
 const pan=b===2?ease(u/.85)*(1-2*later(.445)):b===3?-1+ease(u/.85):0
 for(let i=0;i<2;i++){
 const focus=(i?-1:1)*pan
 const x=(i?1:-1)*431+102*pan
 const scale=1+.21*focus
 add(group(board(806,451,focus>0?gold:dim),
 (i?medal().scale(.73):bridge(t).scale(.48)).at(0,-73),
 label(i?'“She won a gold medal\nat the Olympics.”':'“…a red suspension bridge\nin San Francisco…”',0,123,56)).scale(scale).at(x,26).opacity(1+.46*Math.min(0,focus)))}
 if(b===3)add(bar(0,362,Math.max(2,720*(1-ease(u/(len+2.25)))),9,gold,4))
 }
 if(b===4||b===5){
 head('Highest strength in each sentence')
 const k=b===4?later(.2):1,f=b===5?later(.11):0
 add(bridge(t).scale(.52-.04*k).at(-460,-20).opacity(1-.75*k))
 add(medal().scale(.72+.14*f).at(441,0-6*f))
 add(label('Description',-460,-183,52,ice),label('Medal',441,-211,51,gold))
 add(label(k>.25?'0':'?',-460,203,92,white,true),label(f>.42?'490':'?',441,203,92,gold,true))
 for(const x of [-460,441])add(bar(x,289,640,32,dark),bar(x+318,291,4,63,white))
 if(f>0)add(bar(121+320*f*490/532,289,640*f*490/532,32,gold))
 add(label('Bridge name   532',590,372,48,dim))
 }
 if(b===7){head('What would Gemma say?');add(tile('Gold?',560,gold).at(0,320))}
 if(b===6){
 head(b===6?'What do they share?':'What would Gemma say?')
 ;['Golden','gold','Description'].forEach((s,i)=>{
 const n=[532,490,0][i]!, y=-110+i*148, w=Math.max(4,n*1.36*(b===6?p:1))
 add(label(s,-555,y,66,i===2?dim:gold,true),bar(98,y,760,79,dark,12),bar(-282+w/2,y,w,79,i===2?dim:gold,8),label(String(n),639,y,68,white,true))
 })
 foot(b===6?'Possible label   ·   gold':'We only measured strength.')
 }
 }
 if(id==='change'){
 if(b===0){
 head('Intervention')
 add(relief(t,1,.58+later(.33),1.95,true).at(0,36))
 foot('Illustration   ·   Edit the numbers inside Gemma')
 }
 if(b>=3&&b<=5){
 head(b===3?'One number in Gemma’s state':b===4?'Replace the feature’s share':'Across the whole list',white,66)
 add(...edit(b,t,Math.min(1,Math.max(0,u/len))))
 foot(b===3?'Illustration   ·   Height shows the value':b===4&&u<len*.37?'Illustration   ·   Remove the usual share':'Illustration   ·   New share = 1,000 × pattern',gold)
 }
 if(b===1||b===2||b===9||b===8){
 head('“What are you?”')
 const k=b===1?0:b===2?p:1
 add(board(798,356).at(-433*k,22),label('Unchanged',-433*k,-77,60,ice,true))
 add(label('“I’m Gemma, a large\nlanguage model…”',-433*k,64,58).opacity(b===1?later(.37):1))
 if(k>0)add(group(board(798,356,gold),label('Edited',0,-99,60,gold,true),label(b===2?'?':'“…retriever retriever\nretriever…”',0,42,58)).at(433,22).opacity(k))
 if(b!==1)foot(b===2?'Both runs pick the most likely next piece.':'The edit changed this answer.')
 }
 if(b===6){
 head('“What are you?”')
 add(label('“I am a highly advanced open-based',0,-114,66))
 for(let i=0;i<3;i++){const k=later(.39+i*.105)
 add(tile(i===2?'retriever…”':'retriever',495,gold,68).at((i-1)*530,63+96*(1-k)).opacity(k))}
 foot('Edited   ·   setting 1,000',gold)
 }
 if(b===7){head('Golden retriever');repeat()}
 }
 if(id==='end'){
 head('Mechanistic interpretability')
 const k=b===0?later(.44):later(.38)
 add(board(810,536,ice).at(-435,38),board(810,536,gold).at(435,38))
 add(bridge(t).scale(.35+.04*(1-k)).at(-519,-6),medal().scale(.55).at(-202,4),label('Read',-435,-152,62,ice,true),label('Golden 532   ·   gold 490',-435,168,53))
 add(label('Change',435,-152,62,gold,true),row(gold,1,1+k,t).scale(.85).at(435,0),label('1,000 → “retriever…”',435,168,54))
 add(bar(-435+870*k,299,692,10,k>.5?gold:ice,4))
 foot('Suggest a label. Test an effect.')
 }
 return a
}
const scenes:Record<string,SceneFunction>={}
timing.scenes.forEach(({id,beats})=>{
 const list=beats.map((_,i)=>clock.beat(id,i))
 scenes[id]=(s,c)=>{
 s.add(dynamic(t=>{
 let i=0
 while(i+1<list.length&&list[i+1]!.start<=t)i++
 const beat=list[i]!
 return frame(id,i,t,t-beat.start,beats[i]!.duration)
 }))
 for(const [i,f,name] of marks[id]??[])s.at(list[i]!.start+beats[i]!.duration*f,()=>c.mark(name))
 }
})
const marks:Record<string,[number,number,string][]>={
 open:[[2,0,'bay']],read:[[2,0,'zoom'],[7,.5,'meter'],[8,.22,'copy']],
 test:[[5,.18,'medal']],change:[[4,.5,'edit'],[6,.4,'first'],[6,.51,'second'],[6,.62,'third']]
}
export default cinema({...meta,timing,scenes,bloom:.075,credit:'Gemma Scope 2 · DeepMind · CC BY 4.0'})
