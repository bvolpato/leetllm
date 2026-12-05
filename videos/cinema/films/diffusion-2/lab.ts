import { shader, image, picture, numbers, text, type Node } from 'vizmatic/stage'
import { FONT } from '../../kit'
import { optics } from './optics'
import m from './data/measures.json'
export { sounds } from './sounds'

import timing from './timing.json'
type V4=[number,number,number,number]
const zero=():V4=>[0,0,0,0]
const sheet=picture(image(new URL('./data/sequence.png',import.meta.url).pathname,{width:2048,height:1792}),{width:8,texels:2048})
const one=new Set<number>(m.single),many=new Set(m.repeated)
const dots=numbers(new Float32Array(Array.from({length:500},(_,i)=>[Number(one.has(i)),Number(many.has(i)),0,1]).flat()), {size:[500,1],channels:4})
const a=m.catPath,b=m.hatPath
if(one.size!==0 || many.size!==181 || a.xs[0]![0]!==14 || a.guess[0]![0]!==6 || a.guess[1]![0]!==4 || b.guess[0]![0]!==22 || b.xs[1]![0]!==3) throw Error('The measurements have changed.')
for(const path of [a,b]) for(let k=0;k<7;k++) for(let i=0;i<8;i++)
    if(path.xs[k+1]![i]!==path.xs[k]![i]!-path.guess[k]![i]!/2)throw Error('Inconsistent denoising step')
const white='#f8f4e9',warm='#ffcb80',blue='#8eece1'
const smooth=(v:number)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x)}
const num=(n:number)=>String(n).replace('-','−')
export function pictureAt(id:string,n:number,d:number,span:number,t:number) {
    const u=smooth(d/span),slide=(delay=0,len=.65)=>smooth((d-delay)/len)
    const labels:Node[]=[]
    const firstTray=zero(),secondTray=zero(),photoSize=zero(),crop:V4=[1,.5,.5,0]
    const topA=zero(),lowA=zero(),topB=zero(),lowB=zero(), counts:V4=[-1,-1,0,0]
    function say(v:string,x:number,y:number,size:number,color=white,style:'ui'|'code'|'heart'='ui',opacity=1){
        if(opacity>.003)labels.push(text(v,{font:FONT[style],weight:style==='heart'?400:700,anchor:'center',align:'center',color,size}).at(x,y).opacity(opacity))
    }
    function tray(values:number[],x=0,y=0,size=226,focus=-1,digits=1){
        const side=firstTray[2]===0?0:1, pos=side?secondTray:firstTray
        pos.splice(0,4,x,y,size,focus)
        const top=side?topB:topA,low=side?lowB:lowA
        values.forEach((v,i)=>{
            (i<4?top:low)[i%4]=v
            const scale=i===focus?.44:.36
            say(num(v),x+(i%4-1.5)*size,y+(i<4?-.5:.5)*size,size*scale,v>0?'#12222a':white,'code',digits*(id==='draw'&&n===4&&i!==0?slide(1.08,.5):1))
        })
    }
    const heading=(v:string,color=white)=>say(v,0,-368,69,color)
    const foot=(v:string,color=warm)=>say(v,0,351,63,color)
    const photo=(k:number,zoom=1,xx=.5,yy=.5,wide=790,x=399)=>{
        photoSize.splice(0,4,x,0,wide,k)
        crop.splice(0,4,zoom,xx,yy,0)
    }
    const left=(lines:string[],color=white)=>{
        lines.forEach((line,i)=>say(line,-509,(i-(lines.length-1)/2)*113,101,color,'heart'))
    }
    const pair=(p:number[],q:number[],v:string,w:string,i=-1,j=-1)=>{
        tray(p,-440,59,184,i);tray(q,440,59,184,j)
        say(v,-440,-219,57,blue);say(w,440,-219,57,warm)
    }
    const calc=(values:number[],phrase:string,steps:string[],focus=0)=>{
        heading(phrase);tray(values,-336,28,235,focus)
        steps.forEach((s,i)=>say(s,533,38+(i-(steps.length-1)/2)*124,i===steps.length-1?76:56,i===steps.length-1?warm:white))
    }
    function cue(word:string,instance=0){
        const matches=timing.scenes.find(s=>s.id===id)!.beats[n]!.words.filter(w=>w.text.toLowerCase().replace(/[^a-z0-9]/g,'')===word)
        if(!matches[instance])throw Error(id+n+' missing '+word)
        return matches[instance]!.start
    }
    function tile(v:number,x=-431,size=500,marks=0,move=0) {
        const side=firstTray[2]>0
        ;(side?secondTray:firstTray).splice(0,4,x,0,size,9)
        ;(side?topB:topA).splice(0,4,v,marks,move,0)
        say(String(v),x,marks?-45:0,size*.44,'#12222a','code')
    }
    function strip(step:number,answer:boolean) {
        const change=answer?0:step===1?cue('what'):cue('could')
        counts[2]=step===0?1:step+slide(change,.46)
        counts[3]=answer?slide(.45,2)*(step===2?500:0):0
        const k=step===0?0:step===1?Math.round(7*(d<5?slide(.25,3):slide(5,1.8))):7
        tray(answer&&(step>0||d>2)?m.noisy:m.original,-595,0,126,step===0?0:-1,step===0?1:0)
        tray(answer?(step===1&&d<5?a:b).xs[k]!:m.hat,0,0,126,-1,0)
        heading(answer?'Diffusion    ·    our eight-pixel model':'Diffusion')
        const questions=['How does it learn?','What can a word do?','Could it copy?']
        const answers=['Guess added noise',step===1&&d<5?'Draw a cat':'Words steer guesses','An image can recur']
        questions.forEach((q,i)=>say(answer&&i<=step?answers[i]!:q,(i-1)*595,-231,46,step===i?warm:white))
        if(answer)foot(step===0?'9 + 4 = 13    ·    learn to guess the 4':step===1?'A fresh guess at each step':'181 of 500 matched after rounding')
    }
    if(id==='hook') {
        if(n===0){photo(50,1.12-.12*u,.49+.01*u,.54-.04*u);left(['Can you','read this?'])}
        if(n===1){photo(50,2.6,.235+.53*u,.794);left(['A caption?'],warm)}
        if(n===2) {
            const k=Math.round(50*(1-slide(2.6,2.5)))
            photo(k);left(['Diffusion'],blue);if(k===0)say('Random noise',-509,162,55)
        }
        if(n===3)strip(d<cue('what')?0:d<cue('could')?1:2,false)
    } else if(id==='learn') {
        if(n===0){
            const r=slide(2.6,2.4)
            if(r<.6) { photo(50,1,.5,.5,780,399+r*1350);left(['A smaller','model']) }
            else {tray(m.original,0,0,162+68*smooth((r-.6)/.4),-1,0);heading('Our eight-pixel model')}
        }
        if(n===1 || n===2) {
            tray(m.original,0,0,232,n===2?(d<2.4?0:1):-1,n===1?slide(2):1)
            heading('One pixel, one number')
            if(n===2)foot(d<2.4?'Positive → light':'Negative → dark',d<2.4?warm:blue)
        }
        if(n===3){pair(m.original,m.hat,'cat','hat',d<3?0:-1,d>=3?1:-1);heading('The top row changes the shape')}
        if(n===4) {
            pair(m.original,d<3.1?m.noise:m.noisy,'Clean cat',d<3.1?'Added noise':'Noisy cat')
            heading('Example    ·    add noise to each pixel')
        }
        if(n===5){
            const r=slide(cue('four',1),cue('thirteen')-cue('four',1))
            heading('Upper left pixel')
            tile(r<1?9:13,-431,500,4,r)
            say('Added noise    +4',384,-90,64,blue)
            say(r<1?'9 + 4':'9 + 4 = 13',384,92,97,warm)
        }
        if(n===6){
            tray(m.noisy,-353,0,211)
            heading('What the model sees')
            say('Noise level',493,-146,71,blue)
            say('Typical size of a change',493,-36,49)
            if(d>=cue('hidden'))foot('Each pixel’s change stays hidden')
            if(d>=cue('word'))say('Word     cat',493,138,65,warm)
        }
        if(n===7)calc(m.noisy,'Guess the noise',['We started at 9','9 + ? = 13'])
        if(n===8)calc(m.noisy,'We know the answer',['The target','13 − 9 = 4'])
        if(n===9){
            heading('An example from our trained model')
            tray(m.noisy,-325,28,226-19*u,0)
            say('Target      4',525,-114,64)
            say('Guess    4.8',525,8,64,blue,'ui',slide(cue('four'),.35))
            say('Off by 0.8',525,141,78,warm,'ui',slide(cue('off'),.35))
            if(d>5)foot('Errors guide training')
        }
        if(n===10){
            const k=d<span*.48?.5:4
            const ex=m.original.map((v,i)=>Math.round(v+k*(k>1?[-4,5,-4,-3,-5,4,-1,2][i]!:m.noise[i]!)))
            pair(m.original,ex,'Clean cat',k<1?'Less noise':'More noise')
            heading('Practice at different noise levels');foot('Example additions',blue)
        }
    } else if(id==='draw'){
        if(n<=1){tray(a.xs[0]!,0,0,205+24*u,n===1?0:-1);heading(n===0?'Eight random numbers':'The prompt is “cat”',blue);if(n===1)foot('Upper left pixel')}
        if(n===2 || n===3){
            const split=n===2?0:slide(1,.85)
            const take=n===2?0:slide(cue('leaves')-.35,.65)
            tile(take>.85?11:14,-431,500,n===2&&d<cue('six')?0:6,split+take)
            heading(n===2?'Upper left brightness':'Subtract half the guess')
            if(n===3||d>=cue('six'))say('Noise guess     6',375,-146,67,blue)
            if(n===2&&d>=cue('even'))say('Nearest even number',375,30,55)
            if(n===3&&split>.4)say('Half of 6 is 3',375,0,63)
            if(take>.85)say('14 − 3 = 11',375,155,87,warm)
        }
        if(n===4 || n===5){
            const r=n===4?slide(0,1.55):1
            tray(a.xs[1]!,-431*(1-r)+1.5*500*(1-r),250*(1-r),500-268*r,0)
            heading(n===4?'Step 1    ·    all eight pixels':'Why take a smaller step?')
            if(n===5&&d>3)foot('Room to revise the next guess')
        }
        if(n===6){
            const done=d>=cue('nine')
            heading('Step 2    ·    halve the noise level')
            tile(done?9:11)
            say('Brightness after step 1     11',375,-142,53)
            if(d>=cue('four'))say('New noise guess     4',375,-8,62,blue)
            if(d>=cue('two'))say(done?'11 − 2 = 9':'Half of 4 is 2',375,143,84,warm)
        }
        if(n===7){
            const k=2+Math.round(5*slide(0,3.5))
            tray(a.xs[k]!,0,0,224+31*u,-1,1-slide(3.5))
            heading('cat    ·    step '+k+' of 7',blue)
        }
    } else if(id==='prompt'){
        if(n===0){const k=Math.round(7*(1-slide(.25,3.7)));tray(a.xs[k]!);heading('Back to the same noise');foot('Step '+k)}
        if(n===1){
            const result=d>=cue('three')
            heading('Same upper left pixel    ·    different word')
            for(const [i,path] of [a,b].entries()){
                const x=i===0?-448:448
                tile(path.xs[result?1:0]![0]!,x,326+37*slide(0,2)-21*slide(cue('three'),1.2))
                const named=d>=cue(i===0?'six':'twenty')
                say((i?'hat':'cat')+(named?'    ·    guess '+path.guess[0]![0]:''),x,-251,58,i?warm:blue)
                if(result)say(i?'14 − 11 = 3':'14 − 3 = 11',x,254,68)
            }
            if(d>=cue('where'))foot('Which pixels will light up?',warm)
        }
        if(n===2 || n===3) {
            const k=n===2?1+Math.round(6*slide(.1,2.7)):7
            const digits=n===2?1-slide(2.85):0
            tray(a.xs[k]!,-440,59,184,-1,digits);tray(b.xs[k]!,440,59,184,-1,digits)
            say('cat',-440,-219,57,blue);say('hat',440,-219,57,warm)
            heading(n===2?'Same start    ·    step '+k:'Training paired each word with a shape')
        }
    } else if(id==='copy'){
        if(n===0){tray(a.xs[7]!,0,18,240-26*u);heading('Could this be a copy?')}
        if(n===1){pair(a.xs[7]!,b.xs[7]!,'Our cat','Our hat');heading('Two selected examples');if(d>2.2)foot('No exact match in 2,000 training images')}
        if(n===2){tray(m.original,0,2,211+18*u);heading('One particular training image')}
        if(n===3){
            heading('500 cat requests    ·    50 steps each')
            const r=slide(span-1.3,1)
            if(r>0)counts[0]=1
            if(r<.97)tray(m.firstOutput,-442-300*r,12-237.5*r,170*(1-r),-1,1-slide(span-1.3,.28))
            tray(m.original,442,12,170)
            if(r===0)say('First output',-442,-251,56,blue)
            say('Target image',442,-251,56)
            foot(r===0?'Round only the final pixels':'One light per output')
        }
        if(n>=4){
            const k=n===4 ? 1+Math.floor(slide(.4,3)*499):500
            const j=n===6?Math.floor(slide(1.25,1.62)*500):0
            counts[0]=k
            say('1 training copy',-442,-343,56,blue)
            say('Match all eight after rounding',0,-432,46)
            if(n===4) {
                tray(m.original,442,12,170)
                say('Target image',442,-343,56)
            }else{
                counts[1]=j
                say('2,001 copies',442,-343,56,warm)
                if(n===5)say('Same 500 starts',442,377,55)
                if(n===6) {
                    say(m.repeated.filter(v=>v<j).length+' of 500 match',442,377,60,warm)
                }
            }
            say(k===500?'0 of 500 match':k+' outputs',-442,377,60)
        }
    } else if(id==='cat'){
        if(n===0){photo(50,1.22-.22*u);left(['A different','model']);say('No prompt',-509,187,54,blue)}
        if(n===1 || n===2) {
            const k=n===1?Math.floor(31*u):31+Math.round(19*slide(0,span*.72))
            photo(k);say('Step',-509,-148,56);say(k+' / 50',-509,0,96,warm,'code')
            if(n===2)say('Watch the letters',-509,168,48,blue)
        }
        if(n===3){photo(50,2.7,.78-.52*u,.80);left(['Part of','the image'],warm)}
        if(n===4){photo(50,1.22-.22*u);left(['A copy?']);say('We cannot tell.',-509,157,60,blue)}
    } else {
        if(n<3)strip(n,true)
        if(n===3){photo(50,1+.2*u,.5,.5+.075*u);left(d<4?['Try','reading it.']:['Drawn like','the fur.'],warm)}
    }
    return {labels,photoSize,crop,firstTray,secondTray,topA,lowA,topB,lowB,counts}
}
export function lab(now:(t:number)=>ReturnType<typeof pictureAt>) {
    const field=(name:Exclude<keyof ReturnType<typeof pictureAt>,'labels'>)=>(t:number)=>now(t)[name]
    return shader({
        name:'darkroom',textures:{frames:sheet,matches:dots},samples:{film:4,draft:2,most:8},glare:0,
        uniforms:{clockT:t=>t,photoSize:field('photoSize'),crop:field('crop'),firstTray:field('firstTray'),
            secondTray:field('secondTray'),topA:field('topA'),lowA:field('lowA'),topB:field('topB'),
            lowB:field('lowB'),counts:field('counts')},
        glsl:optics
    })
}
