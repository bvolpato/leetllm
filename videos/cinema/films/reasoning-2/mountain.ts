import {faces,haze,sky,circle,noise,strokes,vignette,type Vec,type Node} from '../../kit'
const pal=['#1c3553','#355679','#6184ac','#8bb2d4','#bfdaed','#edf6ff','#ffe2b5']
const ribs:Vec[][][]=pal.map(()=>[])
const land=(i:number,j:number):Vec=>{
 const a=i-48,d=j/15
 return [a*(3.4+23*d)+15*d*Math.sin(i*.64+j*.9),
 -229+Math.abs(a)*1.12+530*d+27*noise(i/4,j/5)+Math.sin(i*.72+j*.24)*(4+30*d)]
}
for(let i=0;i<96;i++)for(let j=0;j<15;j++){
 const v=land(i,j),w=land(i+1,j)
 const f=Math.round((i<40?1.7:3.7)+1.8*Math.sin(i*.72+j*.24)+2*noise(i*2,j)-j*.23)
 ribs[Math.min(6,Math.max(0,f))]!.push([v,w,land(i+1,j+1),land(i,j+1)])
}
function forest(i:number):Vec[][]{
 const shapes:Vec[][]=[],ridge:Vec[]=[[-1600,750]]
 for(let j=0;j<=160;j++){
 const x=j*20-1600,y=150+115*i+75*Math.sin(x/390+i*2)-Math.abs(x)*.21+50*noise(x/201,i)
 ridge.push([x,y])
 const h=(25+16*i)*(.45+noise(j,i))
 for(let a=0;a<3;a++){
 const b=y-h*a*.28,w=h*(.24-a*.055)
 shapes.push([[x-w,b+9],[x,b-h*.47],[x+w,b+9]])
 }
 }
 ridge.push([1600,750]);shapes.push(ridge)
 return shapes
}
export function mountain(){
 const ridges=ribs.map((g,i)=>faces(g,pal[i]!))
 const woods=['#304f6c','#18354d','#0c2339','#071726'].map((col,i)=>faces(forest(i),col))
 return (t:number,u:number,wide:boolean):Node[]=>{
 const x=wide?u*65:35*Math.sin(t*.07)
 const n:Node[]=[sky([[0,'#07182c'],[.3,'#384e73'],[.53,'#efae80'],[1,'#15263c']]),
 haze(250,-140,450,'#ffad52',.75),circle(84,{fill:'#fff1c6',stroke:null}).at(240,-142)]
 ridges.forEach(g=>n.push(g.at(-x,0)))
 n.push(haze(170,-138,460,'#ffc891',.48,.14))
 woods.forEach((g,i)=>{
 n.push(haze(180*Math.sin(t*.12+i),105+108*i,1300,'#a3dae8',.36,.11),g.at(-x*(1.7+i*1.7),0))
 })
 for(let layer=1;layer<4;layer++){
 const flakes:Vec[][]=[]
 for(let j=0;j<(wide?125:28);j++){
 const a=990-(j*517+t*129*layer+50*Math.sin(t+j/3))%2020
 const b=(j*j*23+139*t*layer+layer*271)%1170-580
 flakes.push([[a,b],[a+layer*3,b-4*layer],[a+layer*3.6,b-3.4*layer],[a+layer*.6,b+layer*.6]])
 }
 n.push(faces(flakes,'#e7faff',.38))
 }
 n.push(vignette(.55))
 return n
 }
}
