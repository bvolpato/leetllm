import { group, rect, type Node } from 'vizmatic/stage'
import { FIRST, SECOND, TEST, PLATES, LINE, lineAt, lineOf, nameOf, type Part } from './data'
import { boxes, clamp, go, lerp, wide, words } from './draw'
import { hit, throwWorld, U1 } from './landing'
import { BAR_H } from './place'
import { LIGHT as SKY, between, mixPose, readPose, signed, type Light, type Pose, type World } from './solid'
import { cue, SCENES, timing } from './times'

const LIGHT={...SKY,night:{...SKY.night,mist:[.0004,.04] as const,hazy:.42,lamps:.78}}
type Scene = (typeof SCENES)[number]
const groups = (line: Part[]): Part[] => [...line.slice(0, 3), { name: 'others', from: line[2]!.to, to: 100, rest: true }]
const line = groups(LINE), U2 = SECOND.steps[0]!.u
const retained = (u: number) => line.slice(0, 3).map(p => ({...p, from: p.from * u, to: p.to * u}))
const step = (id: Scene, i: number) => cue(id + ' ' + i)
const starts = new Map(timing.scenes.map(s => [s.id, s.beats.map((_, i) => step(s.id as Scene, i))]))
const chalk = '#fffcf1', gold = '#ffce67', sky = '#9ae5ee', dark = '#11181f'
const pose = (x: number, lens = 1290): Pose => ({eye: [x - 20, -26, 8], target: [x, 0, 5.5], lens, aperture: .025})
const long: Pose = {eye: [4, -17, 5], target: [57, 0, 5], lens: 1040}
const end: Pose = {eye: [114, -26, 10], target: [54, 0, 3], lens: 1120}
const view = readPose({zoom:.95, down:82, tilt:.22})
const read = (s: string, x: number, y: number, size: number, color = chalk) => {
    const w = wide(s, size)
    if (w > 1810) throw new Error('Label exceeds the frame: ' + s)
    return group(rect(w + 50, size * 1.5, {fill: dark, stroke: null, radius: 9}).at(x,y).opacity(.93),
        words(s,size,color,x,y))
}
const field = (parts: Part[], light: Light, camera: Pose, focus = -1): World => ({
    light, pose: camera, flags: 1, gate: false,
    bars: parts.map((p,k)=>({x0:p.from,x1:p.to,rest:p.rest,lit:focus === k ? .85 : 0,dim: focus >= 0 && focus !== k ? .64 : 0})),
})
function land(w: World, x: number, t: number, at: number) {
    const s = t-at
    if (s < -1) return
    const height = s < 0 ? 18*(1-(s+1)**2) : 1.5*Math.abs(Math.sin(10*s))*Math.exp(-4*s)
    w.ball = [x,0,BAR_H+1.45+height,1.48]
    if (s<0) return
    w.ring = [2+10*(1-Math.exp(-s*2)), 1.6*Math.exp(-s*2)]
    w.shock = Math.exp(-s*2)
}
function names(w: World, parts: Part[], focus=-1) {
    w.signs = parts.slice(0,3).flatMap((p,k)=>signed(p.name, (p.from+p.to)/2, .5, 7.9, 3, focus<0 || k===focus ? 1 : .28))
    w.letterLight=1.42
}
import temps from '../data/temps.json'
const hot = temps['line by temperature'].at(-1)!
const hotWidths = PLATES.map(p => hot.shares[0]! * Math.sqrt(p[1] / PLATES[0]![1]))
if (!(hot.from <= U1 && U1 < hot.to && PLATES[hot.rank-1]![0] === 'Language')) throw Error('Wrong hot pick')
function detail(name:string, from:number,to:number,u:number, neighbors=false) {
    const x = -190 + 380 * (u-from)/(to-from)
    const row = [rect(380,78,{fill:gold,stroke:null}).at(0,-137), words(name,50,dark,0,-137)]
    if(neighbors) for(const side of [-1,1]) {
        const i=hot.rank-1+side, width=380*hotWidths[i]!/hotWidths[hot.rank-1]!
        const center=side*(190+width/2)
        row.push(rect(width-5,78,{fill:sky,stroke:null}).at(center,-137),words(PLATES[i]![0],46,dark,center,-137))
    }
    return group(...row,read('Zoom',-730,-137,42),read(from.toFixed(3),-190,-56,40),read(to.toFixed(3),190,-56,40),
        rect(7,42,{fill:gold,stroke:null}).at(x,-197),rect(28,28,{radius:14,fill:gold,stroke:null}).at(x,-222))
}
const demo = cue('test 0 16'), change = cue('test 1 51'), testAnswer = step('test',3)
export const sounds: [Scene, string, number][] = [
    ['throw','fly',step('throw',1)], ['throw','rattle',step('throw',2)], ['throw','lock',cue('throw 3 51')],
    ['throw','release',hit-.66], ['throw','fall',hit-.55], ['throw','hit',hit],
    ['throw','ringing',hit+.08], ['throw','hailroll',step('throw',5)],
    ['test','tick',demo], ['test','lock',change], ['test','hit',testAnswer],
    ['temperature','frost',step('temperature',2)+.45], ['tail','hit',cue('tail 2 99')], ['tail','tick',cue('tail 4 91')]
]
export const vocab = ['I','Yes','Hello','others','As','Hi','+', '=', 'alive.', 'not', 'not dead.', 'just', 'Language']
export function shot(id: Scene,t:number): {w:World,labels:Node[]} {
    const b = starts.get(id)!, n = Math.max(0,b.filter(q=>q<=t).length-1), a=b[n]!, dt=t-a
    const travel = go(t,a,Math.max(1,(b[n+1]??(a+5))-a))
    const ride = (p:Pose,q:Pose) => mixPose(p,q,travel)
    const labels:Node[] = []
    const main = (s:string,color=chalk,size=78) => labels.push(read(s,0,-314,size,color))
    const sub = (s:string,color=chalk,size=60) => labels.push(read(s,0,301,size,color))
    const keys = (parts:Part[], focus:number, totals=false) => {
        parts.forEach((p,i)=>{
            const raw = totals ? p.to : p.to-p.from
            const value = parts.length===4 && parts[3]!.to-parts[3]!.from<.5 ? raw.toFixed(1) : Math.round(raw)
            labels.push(read(p.name+'  '+value+(totals?'':'%'), (i-(parts.length-1)/2)*440,298,52, i===focus ? gold : chalk))
        })
    }
    let w=field(line,LIGHT.dawn,view)
    if (id==='hook') {
        const first = n===0
        const show = n===0 ? cue('hook 0 Yes') : cue('hook 1 I am')
        if (n<=1) {
            const x = first ? U1 : U2, path = first ? long : end
            w=field(line, first ? LIGHT.first : LIGHT.night, mixPose(path,pose(x,1420),go(t,show-1.1,1.55)), t>=show ? (first?1:0):-1)
            land(w,x,t,show)
            main('Are you alive?')
            if(t>=show) sub(first?'“Yes, I am alive.”':t<cue('hook 1 just')?'“I am not alive.”':t<cue('hook 1 questions')?'“I just passed away.”':'“If you have any questions, feel free to ask.”',first?gold:sky,64)
        } else if(n===2) {
            w=field(line,LIGHT.night,ride(pose(16),view));main('Did it change its mind?');sub('Two examples selected from 400 chats',sky,50)
        } else if(n===3) {
            w=field(line,between(LIGHT.night,LIGHT.dawn,travel),ride(view,pose(U1)))
            sub('The ball is a random number',sky);land(w,U1,t,cue('hook 3 chance')); main(t<cue('hook 3 sampling')?'One question, two answers':'Sampling',gold,90)
        } else {
            w=field(line,LIGHT.dawn,ride(pose(U1),long))
            main(t<cue('hook 4 Who')?'What does the model give?':t<cue('hook 4 settings')?'Who picks?':'Bolder or steadier answers?')
        }
    } else if(id==='bars' || (id==='throw' && n<2)) {
        const stagger=go(t,step('bars',4),step('throw',1)-step('bars',4))
        const together=go(t,step('throw',1),2.3)
        const spread = readPose({x:28,tilt:.97,zoom:1.27,down:40})
        const ready=readPose({x:50,tilt:1.12,zoom:.90,down:20})
        const cam=mixPose(mixPose(spread,ready,stagger),view,together)
        let k = -1
        if(id==='bars' && n===2) k = t<cue('bars 2 Yes') ? 0 : t<cue('bars 2 Hello') ? 1 : 2
        if(id==='bars' && n===3) k=3
        w=field(line,LIGHT.dawn,id==='bars' && n===0 ? ride(long,spread) : cam,k)
        w.bars=w.bars.map((bar,i)=>{
            const x0=bar.x0*stagger, length = bar.x1-bar.x0
            return {...bar,x0,x1:x0+length*(.15*go(t,step('bars',1)+i*1.75,2)+.85*go(t,[step('bars',2),cue('bars 2 Yes'),cue('bars 2 Hello'),step('bars',3)][i]!-.25,1.25)),y:(1.5-i)*8.4*(1-together)}
        })
        if(id==='bars' && n<2) main(n===0?'Qwen3-0.6B':'One probability per token',chalk,66)
        else if(id==='bars' && n===3) main('151,666 other tokens share 9%',gold,58)
        else main(id==='throw' ? n===0?'Our program picks':'From 0 to 100':'Longer bar, higher probability',chalk,58)
        if(t>=step('bars',1) && stagger<.32) line.forEach((p,i)=>{
            const y=-179+i*156
            const s=p.name+(w.bars[i]!.x1-w.bars[i]!.x0>=p.to-p.from-.001 ? '   '+Math.round(p.to-p.from)+'%' : '')
            labels.push(read(s,700,y,51,i===k ? gold:chalk).opacity(go(t,step('bars',1)+i*1.75,.55)*(1-go(stagger,.18,.14))))
        })
        if(stagger>.4) keys(line,-1)
        if(together===1) names(w,line)
    } else if(id==='throw') {
        if(n<6){
            w=throwWorld(t);w.blocks=[]
            if(t<hit-.75) w.ball=[U1,0,16+28*go(t,hit-1.6,.85),1.8]
            if(n===2) labels.push(read('Random draw',-305,-278,64))
            if(n===3) labels.push(read('Which bar?',-330,-268,72))
            if(n===5) sub('About 29 out of 100',gold)
            if(n===4 && t<hit-1.7) labels.push(read(t<cue('throw 4 Yes')?'I ends at 49':'Yes ends at 78',-355,-275,60))
        } else {
            const next=FIRST.steps[1]!
            const roll=go(t,a+.9,1.6)
            w=field([{name:',',from:0,to:lerp(line[0]!.to,next.to,roll)}, {name:'others',from:lerp(line[0]!.to,next.to,roll),to:100,rest:true}],LIGHT.dawn,view,0)
            main(dt<3.5?'Yes':'Yes,',gold,89)
            land(w,next.u,t,a+3.5);sub(dt<3.5?'New bars for the next token':'Next token: a comma')
        }
    } else if(id==='test') {
        const one = t < change
        w=field(line,LIGHT.rain, n===0 ? mixPose(pose(U2),view,go(t,demo-2,2)): view, one ? 0 : t>=testAnswer ? 1 : -1)
        if(n<4) {
            names(w,line)
            if(one)land(w,U2,t,demo)
            else land(w,U1,t,testAnswer)
            main(n===0?'The second chat':n===1?'Change only the first throw':n===2?'What will it say?':'“Yes, I am alive. …”',n===3?gold:chalk)
            if(n===1 && t>=change) labels.push(read('16.07   →   51.18',0,-168,53,gold))
            if(t>=demo) (one?SECOND:TEST).steps.slice(0,6).forEach((s,i)=>labels.push(read(s.u.toFixed(2),-700+280*i,312,59,i===0?gold:chalk)))
        } else if(n===4){
            const j=dt<2.1 ? 1:2, old=SECOND.steps[j]!, now=TEST.steps[j]!
            const wordsAt=(r:typeof FIRST)=>r.steps.slice(0,j+1).map(s=>s.token).join('')
            const tracks = [old,now].flatMap((s,i)=>[{x0:0,x1:s.to,y:i?-5:5,lit:.7},{x0:s.to,x1:100,y:i?-5:5,rest:true}])
            w=field(line,LIGHT.rain,readPose({tilt:1.2,down:18,zoom:.93}));w.bars=tracks
            main('Same throw   '+now.u.toFixed(2),sky)
            const mark=(now.u-50)*16.37
            for (const [y,reply,prefix] of [[-67,SECOND,'Original'],[87,TEST,'Swap']] as const) {
                labels.push(read(prefix+'   ·   “'+wordsAt(reply)+'”',440,y,53))
                labels.push(rect(38,38,{radius:19,fill:gold,stroke:dark}).at(mark,y))
            }
        } else {
            w.pose=ride(view,pose(U1));land(w,U1,t,a-2); main('16.07   →   51.18',gold); sub('Only the first number changed')
        }
    } else if(id==='greedy') {
        if(n<2) {
            w=field(line,LIGHT.sun,n===0?ride(long,view):ride(view,readPose({x:32,zoom:1.3})),n===0?-1:0)
            names(w,line,n===1?0:-1)
            if(n===0)main('Settings change the bars')
            else {main('Greedy decoding');sub('Always pick the longest bar',gold)}
        } else if(n<=3) {
            const v=(t-step(id,2))/2
            const s=n===2?'I am alive.':t<cue('greedy 3 I am alive') || (t>=cue('greedy 3 I am not dead#2') && t<cue('greedy 3 I am alive#2'))?'I am not dead.':'I am alive.'
            w=field([],LIGHT.rain,{eye:[48+8*Math.cos(v),-31,7],target:[50,0,4],lens:1730})
            const blocks = Array.from({length:6},(_,i)=>{
                const theta = v + i*Math.PI/3
                return {text:i%2?'not dead.':'alive.',at:[50+9.2*Math.sin(theta),9*Math.cos(theta),4] as const,half:[3.25,.42,.96] as const,lit:.45}
            })
            w.blocks=blocks
            main('Plain text   ·   a loop',sky,64);sub(s,chalk,73)
        } else if(n===4 || n===5) {
            const p:Pose={eye:[39,-7,1.22],target:[40,0,.60],lens:2360}
            w=field([],LIGHT.sun, mixPose(p,{...p,eye:[37.6,-5.8,1.05]},go(t,step(id,4),14)))
            w.dogs=[{at:[40,0,0],head:.36*Math.sin(t*1.12),tail:.7*Math.sin(3*t)}]
            main('Grapes are toxic to dogs',gold,69)
            if(t>=cue('greedy 4 Can dogs') && t<cue('greedy 4 yes')) sub('“Can dogs eat grapes?”')
            if(t>=cue('greedy 4 yes')) sub(n===4?'Wrong model answer: “Yes”':'Likely can still be wrong','#ffbcaa')
        } else {
            w=field(line,LIGHT.dawn,ride(pose(63),long))
            main('Sampling at temperature 1');sub('No loop detected in 16 short runs',gold)
        }
    } else if(id==='temperature') {
        const cold = go(t,step(id,2)+.42,2.6), warm = go(t,step(id,3)+.43,3.1)
        const T = 1-.5*cold+1.5*warm
        const parts=groups(lineAt(T))
        const index = parts.findIndex(p=>p.from<=U1 && U1<p.to)
        const weather = between(between(LIGHT.dawn,LIGHT.cold,cold),LIGHT.sun,warm)
        w=field(parts,weather,n===0?ride(end,view):view,index)
        w.frost=.5*cold*(1-warm);w.steam=warm*.22;w.plates=warm>.8?'two':'rest'
        if(n===0) main('Temperature')
        else if(n<=4) {
            land(w,U1,t,step(id,1)+2.2)
            const changing=(cold>0 && cold<1)||(warm>0 && warm<1)
            const title = 'Temperature  '+(changing ? T.toFixed(2) : String(T))
            main(title+(changing?'':T<2 ? '    ·    51.18 → '+parts[index]!.name : n<4?'    ·    other tokens':'    ·    51.18 → Language'),gold,62)
            if(!changing) keys(parts,index)
            if(T===2) {
                if(n===3) labels.push(read('151,666 separate tokens share 80%',0,-154,51,sky))
                if(n===4 && t<cue('temperature 4 longest',1.25)) labels.push(detail('Language',hot.from,hot.to,U1,true))
                let edge=parts[3]!.from
                for(let i=3;i<75;i++){
                    const width=hotWidths[i]!
                    labels.push(rect(Math.max(1,16.72*width-1),41,{fill:i%2?sky:dark,stroke:null}).at((edge+width/2-50)*16.72,83))
                    edge+=width
                }
            }
            if(n===4 && t>=cue('temperature 4 longest',1.25)) {
                w.bars=w.bars.map((p,i)=>({...p,lit:i===0?1:0,dim:i===0?0:.62}))
                labels.push(read('“I” is still the largest single bar',0,-160,47))
            }
        } else if(n===5) {
            w=field(line,between(LIGHT.cold,LIGHT.sun,travel),ride(view,long))
            main('Low: steadier       High: bolder')
        } else {
            w=field(line,LIGHT.sun,ride(long,view),0)
            main('Temperature 0');sub('Some programs use greedy decoding')
        }
    } else if(id==='tail') {
        const q=SECOND.steps[6]!
        if(n<2) {
            w=n===0?field(line,LIGHT.night,ride(view,pose(96,2060)),3):field(lineOf(q),LIGHT.night,ride(pose(96,2060),end),6)
            main(n===0?'Top-p':'The rare tokens',sky)
        } else if(n===2) {
            const at=cue('tail 2 99'), zoom=go(t,a,Math.max(.7,at-a-.85))
            const left=lerp(q.from,16,zoom),right=lerp(q.to,84,zoom)
            const x=lerp(left,right,(q.u-q.from)/(q.to-q.from))
            const parts=[{from:0,to:left,name:'before',rest:true},{from:left,to:right,name:'just'},{from:right,to:100,name:'after',rest:true}]
            w=field(parts,LIGHT.night,mixPose(end,view,zoom),1)
            if(zoom===1) {
                w.signs=signed('just',36,0,8,6)
                for(const [edge,value] of [[16,q.from],[84,q.to]] as const)
                    labels.push(read(value.toFixed(3),(edge-50)*16.72,-90,49,sky))
            }
            land(w,x,t,at)
            if(w.ball) w.ball=[x,0,w.ball[2]+1.5,3]
            main('Throw 7    ·    zoom at 99.09',chalk,63)
            if(t>cue('tail 2 just')) sub(t>cue('tail 2 passed')?'“I just passed away.”':'“just”   ·   chance '+q.p.toFixed(3)+'%',gold,67)
        } else if(n<=5) {
            const k = n===3 ? 0 : t<cue('tail 4 Hello')?1:2
            const fill=go(t,cue('tail 5 stretch',-.25),1.25)
            const cutAt=cue('tail 5 goes')
            const parts=t<cutAt?line:retained(lerp(1,100/line[2]!.to,fill))
            w=field(parts,LIGHT.night,view)
            w.bars=w.bars.map((p,i)=>({...p,lit:i<=k?.72:0,dim:i<=k?0:.65}))
            if(n===3 && dt<1.6)w.pose=mixPose(end,view,go(t,a,1.6))
            names(w,parts)
            main(n<=4?'Top-p 0.90    ·    reach 90%':'Keep the first three')
            if(n<5){
                const markX=(90-50)*16.72
                if(n!==3 || dt>=1.6) labels.push(...boxes([[markX,76,5,213]],sky),read('90%',markX,-89,49,sky))
                sub(['49%','49% + 29% = 78%','78% + 13% = 91%'][k]!,gold,65)
            } else if(fill===1) keys(parts,-1)
            else sub('Stretch 91% to 100%',gold)
        } else if(n===6 || n===7) {
            w=field(retained(100/line[2]!.to),LIGHT.night,n===6?ride(view,end):ride(end,pose(54)))
            if(n===6) {
                const smaller=go(t,a+.5,2)
                w=field(retained(lerp(100/line[2]!.to,100/line[1]!.to,smaller)).slice(0,2),LIGHT.night,view)
                names(w,retained(lerp(100/line[2]!.to,100/line[1]!.to,smaller)).slice(0,2))
                main('Top-p 0.75 keeps I and Yes',sky,64)
                sub('Probability cannot check truth',gold)
                if(t>=cue('tail 6 With')) { w=field(retained(100/line[2]!.to),LIGHT.night,view); names(w,retained(100/line[2]!.to));labels.length=0; main('Back to top-p 0.90') }
            }
            else {
                main('Second chat    ·    top-p 0.90    ·    excerpt',sky,56)
                sub(dt<2?'“I have no body …”':'“… the collective consciousness of the universe.”',chalk,53)
            }
        } else {
            w=field(line,LIGHT.night,ride(pose(54),view))
            main('Fewer surprises');sub('Lower temperature or top-p',sky)
        }
    } else {
        const second = n===1 && dt>1.85
        const x=second?U2:U1
        const light=between(LIGHT.night,LIGHT.rise,go(t,step('recap',1),10))
        w=field(line,light,n<2?view:n===2?ride(view,pose(U1)):ride(pose(U1),long),n===1 ? (second?0:1) : -1)
        if(n===0) {
            names(w,line)
            main('Sampling',gold)
            const k=t<cue('recap 0 settings')?0:t<cue('recap 0 random')?1:2
            const flow=['Model gives bars','Settings change them','A number picks']
            flow.forEach((s,i)=>labels.push(read(s,(i-1)*612,306,45,k===i?gold:chalk)))
        }
        if(n===1){
            names(w,line); land(w,x,t,a+(second?2.92:.72)); main('Same first bars')
            sub(second?'16.07   →   I':'51.18   →   Yes',gold,72)
        }
        if(n===2) main('Check another source')
        if(n===3){land(w,U1,t,a+.6);main('Other numbers fell.',gold,80)}
    }
    if(w.bars.length===0)w.bars=[{x0:0,x1:0}]
    return {w,labels}
}
