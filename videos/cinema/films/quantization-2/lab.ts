import {numbers,rect,shader,text,type Node} from 'vizmatic/stage'
import {FONT} from '../../kit'
import data from './data/record.json'
import {optics} from './optics'
export {sounds} from './sounds'
const white='#fff9eb', gold='#ffd38c', blue='#9af1ed'
const whole=Math.round(100*data.matrix.zeros/data.total)
const grouped=Math.round(100*data.groups.zeros/data.total)
if(data.shape.join()!=="3072,1024" || whole!==98 || grouped!==12 || data.total!==3145728 || data.original.zeros!==0)throw Error('The example has changed.')
const sample=new Float32Array(data.original.sample.flatMap((_,i)=>[Number(data.matrix.sample[i]!==0),Number(data.groups.sample[i]!==0),0,1]))
const points=numbers(sample,{size:[256,1],channels:4})
const ramp=(q:number)=>{const k=Math.max(0,Math.min(1,q));return k*k*(3-2*k)}
type Four=[number,number,number,number]
export function pictureAt(id:string,n:number,d:number,length:number,t:number){
 const slide=(delay=0,duration=.8)=>ramp((d-delay)/duration),u=slide(0,length)
 const labels:Node[]=[]
 const spiderPos:Four=[410,0,0,-1],netMode:Four=[-1,0,0,0],rail:Four=[0,0,0,100]
 let skyPhase=id==='hook'?.94:id==='test'?.28:id==='recap'?.98:.1
 const write=(s:string,x:number,y:number,size:number,color=white,style:'ui'|'heart'|'code'='ui')=>{
    labels.push(text(s,{font:FONT[style],anchor:'center',align:'center',weight:style==='heart'?400:700,size,color}).at(x,y))
 }
 const title=(s:string)=>write(s,0,-295,66)
 const end=(s:string,color=blue)=>write(s,0,330,60,color)
 const show=(heading:string,answer:string,line='',tint=blue)=>{
    write(heading,-490,-160,54,tint)
    write(answer,-490,-13,112,white,'heart')
    if(line)write(line,-490,156,54,tint)
 }
 const spin=(z=1.15,leg=-1)=>{
    spiderPos[1]=Math.sin(t*.5)*15
    spiderPos[2]=z
    spiderPos[3]=leg
 }
 const meter=(scale:number,point=100,zoom=0,code=false)=>{
    const stride=102+250*zoom, origin=51-(id==="group"?227:1285)*zoom
    rail.splice(0,4,origin,13,stride,point)
    if((id==='ruler'&&n===5)||(id==='code'&&n>0&&n!==4))write('Code 4',origin+4*stride,-110,53,blue)
    for(let k=-8;k<=7;k++) {
        const x=origin+k*stride, close=zoom>.98
        if(Math.abs(x)>824 || (!close && k!==-8 && k!==7 && k!==0 && k!==4))continue
        if(id==="group"&&n===1&&scale>.1&&scale<1&&k!==0)continue
        const s=code?String(k):String(+(scale*k).toFixed(2))
        write(s.replace('-','−'),x,128,close?64:53,point===k?gold:white,'code')
    }
 }
 const toggle=(bits:number,count:number)=>{
    for(let i=0;i<bits;i++){
        const on=Boolean(count & (1<<(bits-1-i))),x=(i-(bits-1)/2)*239
        labels.push(rect(178,200,{radius:15,fill:on?'#ffce7c':'#172a32',stroke:on?gold:'#77adaf'}).at(x,24))
        write(on?'1':'0',x,24,102,on?'#132027':white,'code')
    }
 }
 if(id==='hook') {
    const k=Math.min(7,Math.max(0,Math.floor((d-.5)*1.66)))
    spin(n===0?.98+.18*u:1.15+.03*Math.sin(t*.38),n===0?k:-1)
    if(n===0)show('Count the legs',d>.5?String(k+1):'How many?','',gold)
    if(n===1)show('Qwen3-0.6B',d<5.9?'“8 legs”':'Quantization',d<5.9?'Original weights':'Round the weights')
    if(n===2)show('Rounded to 3 bits',d<2.4?'How many?':'“Four legs”',d<2.4?'':'Wrong answer',gold)
    if(n===3)show('Quantization',d<3?'Read back?':d<5.6?'Save space?':'Keep detail?')
 } else if(id==='ruler') {
    if(n===0){netMode[0]=0;write('Weights',442,-82,102,white,'heart');write(d<4?'Numbers in a model':'Next token',442,86,56,blue);if(d>6)write('A piece of text',442,183,54)}
    if(n===1||n===2){title(n===1?'Four switches':'One bit');toggle(n===1?4:1,n===1?0:Number(d>1.35));if(n===2)end(d>1.35?'On':'Off')}
    if(n===3){
        const bits=d<2.1?1:d<4.4?2:d<6.25?3:4
        const val=Math.floor(t*2)%(1<<bits)
        title(bits===4?'How many choices?':bits+' '+(bits===1?'bit':'bits'))
        toggle(bits,val)
        if(bits<4)end((1<<bits)+' choices',gold)
    }
    if(n===4) {title('Four bits    ·    sixteen codes');meter(1,Math.round(-8+15*slide(.65,4.2)),0,true);end('One code per mark',gold)}
    if(n===5){title('Our example');meter(.1,100,slide(0,2));end('Scale    ·    0.1 between marks')}
 } else if(id==='code'){
    if(n===0||n===1){title(n===0?'Where does 0.36 go?':'To the nearest mark');meter(.1,n===0?3.6:3.6+.4*slide(2.2,.5),1);end(n===0?'0.3 or 0.4?':'0.36 → 0.4',gold)}
    if(n===2){title('Count from zero');meter(.1,Math.floor(4*slide(0,2.6)));end('Code    4',gold)}
    if(n===3){title('Read the code back');meter(.1,4,slide(.15,2.6));end('4 × 0.1 = 0.4',gold)}
    if(n===4){
        title('Rounding error');meter(.1,3.6+.4*slide(2.7,.7),1)
        write('0.36',rail[0]+rail[2]*3.6,-100,56,gold,'code');end(d<4.9?'Wanted  0.36':'0.4 − 0.36 = 0.04')
    }
    if(n===5){title('Switch pattern for code 4');toggle(4,4);end('Four steps    ·    how far?',gold)}
    if(n===6){title('Save the scale, too');meter(d<3?.1:.2,4,1);end(d<3?'4 × 0.1 = 0.4':'4 × 0.2 = 0.8')}
 } else if(id==='size'){
    title('8 billion weights')
    const tile=(x:number,y:number,w:number,h:number,color:string)=>{
        labels.push(rect(w,h,{fill:color,stroke:null,radius:6}).at(x,y))
        if(w>20){
            labels.push(rect(w-8,6,{fill:color===gold?'#b87f36':'#458988',stroke:null}).at(x,y+h/2-5))
            labels.push(rect(w-8,4,{fill:color==='#274451'?'#557687':white,stroke:null}).at(x,y-h/2+5))
        }
    }
    const packing=n===2
    if(n===0||n===1||packing){
        const join=slide(.4,3.1),count=packing?8:16
        const half=count/2,step=packing?132:84
        for(let i=0;i<count;i++){
            const side=i<half?-1:1
            const x=(i-(count-1)/2)*step+side*(packing?200*(1-join):n===1?45*join:0)
            const lift=n===0?slide(.29*i,.65):1
            tile(x,35+74*(1-lift),step-9,96,lift<.5?'#274451':packing&&side===1?gold:blue)
        }
        if(n===0)write('16 bits per weight',0,-119,56)
        else for(const side of [-1,1])write(packing?'4-bit code':'1 byte',side*(half*step/2+(packing?200*(1-join):45*join)),-107,56)
        if(packing&&join>.95)write('1 byte',0,172,52)
        end(n===0?'How much space?':n===1?'8 billion × 2 bytes = 16 GB':'8 billion ÷ 2 = 4 billion bytes')
    }else{
        const shrink=n===3?slide(1.89,.88):1
        spiderPos.splice(0,4,803-840*shrink,121+5*Math.sin(t*3),.27,-1)
        for(let i=0;i<8;i++){
            const p=n===3?slide(i*.27,.88):1
            const x=-450+(i+.5)*140
            tile(x,-47,136,76,blue)
            tile(-450+(x+450)*(1-.75*p),116,136*(1-.75*p),76,gold)
        }
        write('16 GB',-636,-47,58,blue)
        if(n===4||d>2.8)write('4 GB',-636,116,58,gold)
        if(n===4){
            const x=110
            tile(x,-99+163*slide(.1,2),6,8+326*slide(.1,2),white)
            write('Example limit · 8 GB',x,-165,48)
        }
        end('Codes only · scales take extra space')
    }
 } else if(id==='group') {
    if(n===0){title('From −0.8 to 0.7');meter(.1,3.6);end('Scale    0.1')}
    if(n===1){title('One weight is −8');const scale=.1+.9*slide(.7,2.6);meter(scale,.36/scale);end(d<3.3?'Widen the range':'Scale    1',gold)}
    if(n===2){title('Where does 0.36 go now?'); meter(1,.36,slide(0,1.3))}
    if(n===3){title('Nearest mark'); meter(1,.36*(1-slide(.12,.48)),1); end('0.36 → 0',gold)}
    if(n<=3){
        write(n===3&&d>.6?'0':'0.36',rail[0]+rail[2]*rail[3],-108,56,gold,'code')
        if(n===1&&d>3.3){write('−8',-765,-108,56,blue,'code');labels.push(rect(51,51,{radius:25,fill:blue,stroke:null}).at(-765,13))}
    }
    if(n===4){
        title('Two groups · two scales')
        rail.splice(0,4,51,179,102,3.6+.4*slide(4.45,.6))
        write('−8',-765,-186,50,gold)
        write('Scale 1',0,-186,52,blue)
        write('Scale 0.1',0,79,52,blue)
        write(d<5?'0.36':'0.4',51+102*rail[3],79,50,gold)
        end('0.36 → 0.4')
    }
 } else if(id==='test'){
    if(n<4){
        netMode[0]=Math.max(0,n-1)
        netMode[1]=Math.floor(slide(.5,2.55)*256)
        if(n>0)write('First 256 weights',-436,405,50,blue)
        if(n===0)netMode.splice(0,4,3,slide(3.45,5.25),0,0)
        if(n===1){
            const count=1+Math.floor(15*slide(1,1.3))+16*Math.floor(15*slide(2.6,3.65))
            netMode.splice(0,4,4,count,slide(0,1),0)
        }
        if(n<2){
            write(n===0?'Qwen3-0.6B':'From the first row',448,-157,54,blue)
            write(n===0?data.total.toLocaleString('en-US'):String(netMode[1]),448,-14,103,white,'heart')
            write(n===0?'3,072 × 1,024 weights':d<3.5?'16 per line':'Light off = zero',448,143,54)
        }else{
            write(n===2?'One scale':d<3.1?'Original weights':'Groups of 32',448,-180,62,blue)
            if(n===3)netMode[1]=Math.floor(slide(3.1,2.55)*256)
            if(d>(n===3?8.38:5.02)){
                write('≈ '+(n===2?whole:grouped)+'%',448,-7,127,gold,'heart')
                write('zero in the full table',448,158,52)
            }else write(n===3&&d<3.1?'Restart':'4 bits',448,-7,112,white,'heart')
        }
    } else {
        spin(1.12+.07*u)
        write(n===8?'How many legs does an adult spider have?':data.question,0,378,52,n===8?gold:white)
        if(n===4)show(d<3?'Separate test':'Round every big table','32 weights','per group')
        if(n===5)show('4 bits',d<3.52?'16 marks':'“Eight legs”',d<3.52?'':'Correct')
        if(n===6)show('3 bits',d<5.32?'8 marks':'“Four legs”',d<5.32?'':'Wrong answer',gold)
        if(n===7||n===8){
            write(n===7?'Highest score wins':'An adult spider',-478,-188,55)
            write(n===7?'4 bits    ·    eight legs':'Original    ·    eight legs',-478,-37,n===7?65-8*slide(4,.8):58,blue)
            write(n===7?'3 bits    ·    four legs':d<8.27?'4 bits    ·    ?':'4 bits    ·    six legs',-478,114,n===7?57+8*slide(4,.8):61,gold)
        }
    }
 } else {
    if(n<2){
        title('Read back one weight')
        const active=n===1?3:d<2?0:d<6.5?1:2
        ;['Pick a mark','Store code and scale','Multiply'].forEach((a,i)=>{
            write(a,-382,-117+i*132,55,active===i?gold:white)
            write(['0.36 → 0.4','4 and 0.1','4 × 0.1 = 0.4'][i]!,420,-117+i*132,61,active===i?gold:blue)
        })
        if(n===1)end('Smaller groups can keep detail')
    }
    if(n>=2){spin(1.14+.045*u,d<2?-1:d<6?Math.floor(2*(d-2)):-1)
        show('Check the answer', 'Eight legs',d<3?'':'3 bits · four legs',gold)}
 }
 if((id!=='hook'||n===3)&&id!=='recap'){
    const active=id==='hook'?(d<3?0:d<5.6?1:2):id==='size'?1:id==='group'||id==='test'?2:0
    ;['Read back?','Save space?','Keep detail?'].forEach((q,i)=>write(q,508*(i-1),-442,46,active===i?gold:'#a4bac1'))
 }
 return {labels,spiderPos,rail,skyPhase,netMode}
}
export function lab(now:(t:number)=>ReturnType<typeof pictureAt>){
    return shader({name:'weaver',textures:{pointsOf:points},samples:{film:4,draft:2,most:8},glare:0,
        uniforms:{age:t=>t,spiderPos:t=>now(t).spiderPos,skyPhase:t=>now(t).skyPhase,rail:t=>now(t).rail,netMode:t=>now(t).netMode},
        glsl:optics})
}
