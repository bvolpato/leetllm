import {b,word,start,go,clamp,mix} from './time'
import tr from './trace.json'

export type Four=[number,number,number,number]
export type Caption={text:string,x:number,y:number,size:number,color:string,alpha:number}
export const color={milk:'#fff7e6',label:'#701b23',gold:'#ffcf7c',aqua:'#93f2e7'}
export const when={
  light:word('start',4,'panel'),
  arc:word('attention',1,'row'),
  send:word('attention',3,'comedian'),
  off:word('attention',4,'cover'),
  dial:word('feed',1,'dimmer'),
  turn:word('feed',2,'closer'),
  zoom:word('feed',3,'itself')-.8,
  bright:word('feed',3,'brighter')-.32,
  dim:word('feed',3,'Another')+.46,
  climb:word('repeat',1,'panels'),
  other:word('swap',0,'outlaw'),
  newarc:word('swap',4,'Attention'),
  again:word('swap',5,'comedian'),
  barely:word('swap',6,'outlaw'),
  result:word('swap',8,'After'),
  last:b('end',2)
}
const gold=color.gold,ice=color.aqua
const stateIndex=(floorPoint:number,token:number,outlaw:boolean)=>(outlaw?125:0)+floorPoint*5+token
export function view(t:number){
  const step=(a:number,d=1)=>go(t,a,d)
  const cue=(id:string,n:number,d=1)=>step(b(id,n),d)
  const between=(a:number,z:number,d=.4)=>step(a,d)*(1-step(z-d,d))
  let intro='',title='',ink=color.milk
  let focus=-1,duo=0,one=0,echo=0,up=0,snap=0,alter=false
  let stage=0,all=true,lit=1,reveal=1,wire=0,send=0,sweep=0,dimOp=0,rotation=0,lens=0
  let pulseUp=0,pulseDown=0,patch=0,grade=0,room=0,sentences=0
  const header=(a:string,z:string,g=color.milk)=>{intro=a;title=z;ink=g}
  if(t<start('attention')){
    const is=(n:number)=>t>=b('start',n)
    if (!is(1))header('','Which word gave you a clue?')
    else if(!is(2))header('','How does the clue reach Robin?',gold)
    else if(!is(3))header('IN THIS SENTENCE','One word, one token')
    else if(t<when.light)header('STARTING NUMBERS','The word and its place')
    else if(!is(5))header('ONE LIGHT PER NUMBER','Bigger number, brighter light')
    else header('THE LAST TOKEN','What does Robin know so far?')
    reveal=step(b('start',3)+.2,2.2)
    lit=step(when.light-.18,1.45)
    focus=is(5)?4:is(1)&&!is(2)?3:-1
    duo=cue('start',5,2)
  }else if(t<start('feed')){
    if(t<when.arc-.8)header('LAYER 1','Two steps on each floor')
    else if(t<word('attention',2,'attention')-.45)header('LAYER 1   /   STEP 1','Look across the words',gold)
    else if(t<when.off)header('LAYER 1   /   STEP 1','Attention  ·  Across words',gold)
    else if(t<b('attention',5))header('ROBIN','Is the clue gone?')
    else header('CLOSE-UP   /   ROBIN','Attention changed the pattern',gold)
    duo=1-step(start('attention'),2.3)+step(b('attention',3)-.2,1.5)
    wire=between(when.arc,when.off+.36,.75)
    send=t<b('attention',3)?step(b('attention',2)+.33,2.75):step(when.send-.20,1.6)
    stage=step(when.send+1.25,1.55)
    all=false
    focus=t<when.send+1.33?3:4
    one=step(when.off,.96)
    snap=between(b('attention',5)+.06,start('feed')-.06,.72)
    patch=between(b('attention',5)+.46,start('feed')-.26,.8)
    one*=1-snap
    up=step(start('attention'),2.25)
    room=up
  }else if(t<start('repeat')){
    room=up=1
    stage=1+cue('feed',5,1.9)
    focus=4
    one=1-cue('feed',5,2.5)
    duo=one
    dimOp=step(when.dial-.48,1.2)*(1-cue('feed',5,.8))
    rotation=step(when.turn+.12,2.12)
    lens=between(when.zoom,b('feed',4)+2,1.16)
    pulseUp=step(when.bright,.64)
    pulseDown=step(when.dim,.64)
    sweep=between(word('feed',2,'looks'),when.zoom,.5)
    grade=1
    if(t<word('feed',0,'feed-forward')-.38)header('LAYER 1   /   STEP 2','Only Robin’s panel',ice)
    else if(t<b('feed',2))header('LAYER 1   /   STEP 2','Feed-forward  ·  Within one word',ice)
    else if(t<b('feed',3))header('FEED-FORWARD','The pattern sets the dimmer',ice)
    else if(t<b('feed',4))header('ONE DIMMER’S EFFECT','Watch two lights',ice)
    else if(t<b('feed',5))header('FEED-FORWARD','It learned which lights to change',ice)
    else header('LAYER 1   /   STEP 2','A new pattern for each word',ice)
    if(t>b('feed',5)+.4)focus=-1
  }else if(t<start('read')){
    up=1+step(when.climb-.16,2.30)
    room=up
    const att=b('repeat',2),ff=b('repeat',3)
    stage=2+step(att+2.6,1.4)+step(ff+1,2.05)
    wire=between(att,ff,.52)
    send=step(att+1.34,1.43)
    grade=t<ff?0:1
    if(t<b('repeat',1))header('LAYER 1','What goes upstairs?')
    else if(t<att)header(up<1.5?'LEAVING LAYER 1':'ARRIVING AT LAYER 2','Same words. Updated numbers.')
    else if(t<ff)header('LAYER 2   /   STEP 1','Attention  ·  Across words',gold)
    else if(t<b('repeat',4))header('LAYER 2   /   STEP 2','Feed-forward  ·  Within each word',ice)
    else header('LAYER 2','Same two steps, new settings')
  }else if(t<start('end')){
    alter=t>=when.other && !(t>=when.again-.12 && t<when.barely-.12)
    up=room=step(b('swap',4)-.17,1.44)
    focus=t<b('swap',2)?3:4
    duo=cue('swap',2,1.45)
    one=cue('swap',5,1.22)
    wire=between(when.newarc,b('swap',5)+.25,.5)
    send=step(when.newarc+.8,1.59)
    stage=step(when.newarc+2.08,1.34)
    all=false
    dimOp=step(b('swap',5)+.18,1.14)
    const showLarge=step(when.again+.05,1.36)*(1-step(b('swap',6),.81))
    const small=step(when.barely,.76)
    rotation=showLarge+small*tr.outlaw.dial/tr.comedian.dial
    sweep=between(b('swap',5)+1,when.result-.1,.55)
    grade=dimOp
    if(t<b('swap',2))header('TRY IT','Change one word',gold)
    else if(t<b('swap',3))header('BACK AT THE START','Robin starts with the same lights')
    else if(t<when.newarc)header('LAYER 1','Which step brings in the new clue?')
    else if(t<b('swap',5))header('LAYER 1   /   STEP 1','Attention  ·  Across words',gold)
    else if(t<when.again-.12)header('LAYER 1   /   STEP 2','Back to the same dimmer',ice)
    else if(t<when.barely-.12)header('SAME DIMMER   /   LAYER 1','With “comedian”',ice)
    else if(t<b('swap',7))header('SAME DIMMER   /   LAYER 1','With “outlaw”',ice)
    else if(t<b('swap',8))header('FEED-FORWARD','Attention changed Robin’s lights',ice)
    else header('LAYER 1','One adjustment among many',ice)
    if(t>=when.result-.08){
      sentences=1;dimOp=0;duo=one=0;lit=0
      header('AFTER ALL 12 LAYERS','Same name, different clue')
    }
  }else{
    const att=word('end',0,'Attention'),ff=b('end',1)
    up=room=1
    focus=t<att?3:-1
    grade=t<ff?0:1
    wire=between(att-.26,ff,.44)
    send=step(att+.18,1.26)
    stage=step(att+1.4,1.09)+step(ff+.50,2)
    if(t<att-.25)header('BACK TO “COMEDIAN”','Two steps in each layer')
    else if(t<ff)header('STEP 1','Attention  ·  Across words',gold)
    else header('STEP 2','Feed-forward  ·  Within each word',ice)
  }
  const captions:Caption[]=[]
  const add=(s:string,x:number,y:number,size:number,c:string,a=1)=>{
    if(s&&a>.02)captions.push({text:s,x,y,size,color:c,alpha:a})
  }
  add(intro,0,-443,46,color.milk)
  add(title,0,intro?-336:-347,72,ink)
  const panels:Four[]=[], opts:Four[]=[],tiles:Four[]=[]
  const plankY=mix(46,240,reveal)+21*duo-22*Math.sin(Math.PI*up)**2
  for(let k=0;k<5;k++){
    const ref=snap>.001&&k===3
    const prev=ref?0:!all&&k<4?0:Math.floor(stage)
    const u=ref||(!all&&k<4)?0:stage-prev
    const rowX=(k-2)*356
    const x=mix(mix(rowX,(k-3.5)*820,duo),k===4?405*dimOp:-475,one)
    const live=k===4?1:k<3?1-go(duo,0,[.040,.179,.32][k]):1-go(one,.02,.38)
    const opacity=sentences?0:live
    const w=mix(mix(281,478,duo),624,one)
    const y=plankY-58-w*.375
    const edge=ref?0:k===focus?1:stage%1>0? (k===4||all)?Math.sin(Math.PI*(stage%1)):0:0
    const tileW=Math.max(w+4,306)
    panels.push([x,y,w,reveal*opacity])
    opts.push([stateIndex(prev,ref?4:k,alter),u,edge,lit])
    tiles.push([x,plankY,tileW,opacity])
    const name=ref?'Before attention':snap>.01&&k===4?'After attention':(alter?tr.outlaw:tr.comedian).words[k]
    add(name,x,plankY,mix(48,snap>.01?49:56,duo),color.label,opacity)
  }
  const center=panels[4]
  const knob:Four=[-408,center[1],dimOp,rotation]
  add('One dimmer',knob[0],plankY,55,ice,dimOp)
  add('Brighter',center[0]+83,center[1]-85,52,color.gold,step(when.bright,.24)*go(lens,.84,.16))
  add('Dimmer',center[0]+83,center[1]+85,52,ice,step(when.dim,.24)*go(lens,.84,.16))
  if(sentences)for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const run=j===0?tr.comedian:tr.outlaw
    const name=i===2?run.signs[12].token.trim():run.words[i+3]
    const a=j===1&&i===2?step(word('swap',8,'Hood')-.13,.28):1
    add(name,(i-1)*515,-102+236*j,78,i===2?color.gold:color.label,a)
  }
  return {captions,panels,opts,tiles,knob,
    fx:[wire,send,grade,sweep] as Four, local:[lens,pulseUp,pulseDown,patch] as Four,
    hall:[up,room,echo,sentences] as Four,
    result:step(word('swap',8,'Hood')-.13,.28)}
}
