import {rect,circle,group,polygon,line,radialGradient,linearGradient,type Node,type Vec} from 'vizmatic/stage'
type P=[number,number,number]
export function crossing(t:number,d:number){
 const a:Node[]=[]
 const add=(n:Node)=>a.push(n)
 const f=815,h=108,eye=12+6*Math.cos(t*.23), offset=5*Math.sin(t*.31)
 const screen=([x,y,z]:P):Vec=>[(x-offset)*f/(z-d),h+(eye-y)*f/(z-d)]
 const face=(p:P[],color:string)=>add(polygon(p.map(screen),{fill:color,stroke:null}))
 const span=(x:number,r:number,y:number,z:number,b:number,c:string)=>face([[x,y,z],[r,y,z],[r,y,b],[x,y,b]],c)
 const sky=linearGradient([0,-540],[0,540],[[0,'#071426'],[.33,'#43577a'],[.52,'#f89268'],[.60,'#ffdf9a'],[.61,'#7995ab'],[1,'#12243b']])
 add(rect(1920,1080,{fill:sky,stroke:null}))
 add(circle(490,{fill:radialGradient([0,0],490,[[0,'#ffe7aacc'],[1,'#ffd07700']]),stroke:null}).at(-515,-22))
 add(circle(95,{fill:'#fff3ce',stroke:null}).at(-515,-22))
 for(let j=0;j<3;j++){
 const points:Vec[]=[]
 for(let i=0;i<=128;i++){
 const x=i*16-1024
 points.push([x,h-(4+j*9+47*Math.sin(i*.071+j)**2+9*Math.sin(i*1.18)**2)*Math.min(1,Math.abs(x)/540)])}
 add(polygon([...points,[1024,h],[-1024,h]],{fill:['#d68977','#975e68','#594b65'][j],stroke:null}))
 }
 for(let i=0;i<76;i++){
 const s=i/75
 add(rect(55+95*s+46*Math.sin(t+i*17),1+4*s,{fill:'#ffce8e99',stroke:null}).at(-515+(22+77*s)*Math.sin(i*51+t*.62),h+6+s*s*431))}
 const z0=d+12,zf=Math.min(1760,d+1500)
 span(-43,43,0,z0,zf,'#263147')
 span(-33,33,.1,z0,zf,'#39445d')
 span(-30,30,.11,z0,zf,'#242b40')
 for(const side of [-1,1]){
 for(const x of [0.45,29,34])span(side*x,side*(x+.33),.2,z0,zf,x<1?'#efaf52':'#dbaf94')
 for(let z=Math.ceil(z0/29)*29;z<zf;z+=29)
 span(side*15,side*15.4,.2,z,z+10,'#c3b5ae')
 }
 const block=(x:number,r:number,l:number,u:number,z:number,w:number)=>{
 const X=offset<x?x:r
 face([[X,l,z],[X,u,z],[X,u,z+w],[X,l,z+w]],offset<x?'#f37445':'#662537')
 span(x,r,eye<l?l:u,z,z+w,eye<l?'#562037':'#ee9162')
 face([[x,u,z],[r,u,z],[r,l,z],[x,l,z]],'#b73c34')
 face([[x,u,z],[x+1,u,z],[x+1,l,z],[x,l,z]],'#ff9c61')
 }
 const hz=(z:number)=>19+151*((((z+720)%720)-360)/360)**2
 const stroke=(p:P,q:P,color:string,w:number)=>{
 const [x,y]=screen(p), [r,s]=screen(q)
 const m=w*.5/Math.max(.01,Math.hypot(r-x,s-y))
 const dx=(s-y)*m,dy=(x-r)*m
 add(polygon([[x+dx,y+dy],[r+dx,s+dy],[r-dx,s-dy],[x-dx,y-dy]],{fill:color,stroke:null}))
 }
 for(let z=Math.floor(zf/36)*36;z>z0-36;z-=36){
 const near=Math.max(z,z0)
 for(const s of [-1,1]){
 const x=s*38
 stroke([x,hz(near),near],[x,hz(z+36),z+36],'#913434',Math.min(65,1350/(near-d)))
 stroke([x,hz(near)+.45,near],[x,hz(z+36)+.45,z+36],'#ffa359',Math.min(22,418/(near-d)))
 stroke([x,4,near],[x,4,z+36],'#b44c39',Math.min(45,860/(near-d)))
 if(z>=z0){
 stroke([x,0,z],[x,hz(z),z],'#912d32',Math.max(1,406/(z-d)))
 add(circle(Math.min(13,500/(z-d)),{fill:'#ffe7ad',stroke:null}).at(...screen([x,4,z])))
 }}
 if(z%720===0&&z>=z0&&z<=1440){
 for(const s of [-1,1]){
 block(s*39-6,s*39+6,-1,174,z,15)
 block(s*39-3,s*39+3,-1,173,z-2,3)
 }
 for(let j=0;j<4;j++)block(-33,33,45+j*39,53+j*39,z,10)
 }}
 add(rect(1920,1080,{stroke:null,fill:linearGradient([0,-540],[0,540],[[0,'#061326ff'],[.35,'#0a1528d8'],[.46,'#11152500'],[.67,'#11152500'],[1,'#071427ed']])}))
 return group(...a)
}

export function relief(t:number,j:number,amp:number,zoom:number,highlight:boolean){
 const a:Node[]=[]
 const lean=.62*Math.cos(t/6),s=zoom
 const project=([x,y,z]:P):Vec=>[s*(x+lean*z),s*(-y-z*.57)]
 const face=(points:P[],c:string)=>a.push(polygon(points.map(project),{fill:c,stroke:null}))
 const pal=j===1?['#996034','#e59738','#fff0aa','#ffe091']:j===2?['#135973','#2aacac','#bcfffc','#76e4df']:['#882f44','#f06754','#ffd7ac','#ffa38c']
 const [side,front,top,rim]=pal as [string,string,string,string]
 const prism=(x:number,w:number,lo:number,hi:number,depth:number)=>{
 const X=lean>0?x+w:x
 face([[X,lo,0],[X,hi,0],[X,hi,depth],[X,lo,depth]],side)
 face([[x,hi,0],[x+w,hi,0],[x+w,hi,depth],[x,hi,depth]],top)
 face([[x,hi,0],[x+w,hi,0],[x+w,lo,0],[x,lo,0]],front)
 face([[x,hi,0],[x+2,hi,0],[x+2,lo,0],[x,lo,0]],rim)
 }
 for(let n=0;n<24;n++){
 const i=lean>0?23-n:n
 const h=amp*59*Math.sin(i*1.82+j)*Math.cos(i*.41+j)
 prism((i-11.5)*32-11,22,Math.min(-1,h),Math.max(1,h),18)
 }
 a.push(rect(774*s,2*s,{fill:rim,stroke:null}))
 if(highlight){
 const x=357*Math.sin(t*.59)*s
 a.push(circle(109*s,{fill:radialGradient([0,0],109*s,[[0,'#fff3a68a'],[1,'#ffc77300']]),stroke:null}).at(x,0),rect(4,115*s,{fill:'#fff1c997',stroke:null}).at(x,0))
 }
 return group(...a)
}
