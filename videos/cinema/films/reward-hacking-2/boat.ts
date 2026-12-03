import { Node, polyPath, circle, linearGradient, radialGradient, type Vec } from 'vizmatic/stage'
export function launch(o:Node[],x:number,y:number,a:number,h:number,t:number,lit:boolean,c:string,drive=true){
 const cs=Math.cos(a),sn=Math.sin(a)
 const v=([u,j]:Vec):Vec=>[x+(u*cs-j*sn)*h,y+(u*sn+j*cs)*h]
 const patch=(points:Vec[],color:string|ReturnType<typeof linearGradient>)=>o.push(new Node(polyPath(points.map(v),true)).fill(color))
 const wire=(points:Vec[],color:string,w:number)=>o.push(new Node(polyPath(points.map(v))).stroke(color,w*h))
 const stud=(u:number,j:number,r:number,color:string)=>o.push(circle(r*h,{fill:color,stroke:null}).at(...v([u,j])))
 const tint=(u:Vec,j:Vec,colors:string[])=>linearGradient(v(u),v(j),colors.map((s,i)=>[i/(colors.length-1),s] as const))
 const steel=['#7b96a8','#fcfff6','#284860','#dbf2ed']
 const hull:Vec[]=[[-48,-13],[-44,-16],[-16,-18],[8,-18],[23,-16],[36,-12],[47,-6],[55,0],[47,6],[36,12],[23,16],[8,18],[-16,18],[-44,16],[-48,13]]
 const close=h>2
 if(drive){
  patch([[-33,-11],[-152,-20],[-152,20],[-33,11]],tint([-38,0],[-150,0],['#ebfffad0','#a2ffee52','#a2ffee00']))
  for(const side of [-1,1]){
   for(let j=0;j<3;j++){
    const points:Vec[]=Array.from({length:23},(_,i)=>[38-7*i,side*(9+Math.sqrt(i)*(close?2:4)+i*(close ? 0.05+j*.07:.63+j*.24)+Math.sin(i*4-t*3)*i*.06)])
    wire(points,['#ffffffba','#bbfff178','#b0fff047'][j]!,1.4-j*.3)
   }
   if(close)for(let i=0;i<38;i++){
    const u=(t*.53+i*.731)%1
    stud(24-u*149,side*(15+u*(20+i%13)+Math.sin(i*7)*3),(.25+i%3*.19)*(1-u*.6),'#efffff93')
   }
  }
 }
 patch(hull.map(([u,j])=>[u-4,j+5]),'#03132799')
 patch(hull,tint([0,-18],[0,18],steel))
 patch(hull.map(([u,j])=>[u*.96,j*.90]),c)
 patch(hull.map(([u,j])=>[u*.91,j*.79]),tint([-30,16],[30,-12],['#5e2b27','#cb7650','#f2ad67','#944633']))
 if(close)for(let i=-5;i<=5;i++)wire([[-42,i*2],[48-Math.abs(i)*4,i*2]],'#5f2a2880',.19)
 patch([[-30,-12],[1,-12],[5,0],[1,12],[-30,12]],'#16283b')
 for(const j of [-6,6]){
  patch([[-27,j-4],[-14,j-4],[-14,j+4],[-27,j+4]],tint([-27,0],[-14,0],['#b58966','#fff3c6','#af7856','#f5d69d']))
  if(close)for(let i=-1;i<=1;i++)wire([[-25,j+i*2],[-15,j+i*2]],'#69443160',.16)
 }
 patch([[-12,-12],[2,-11],[7,0],[2,11],[-12,12],[-7,0]],tint([-13,-10],[5,10],['#122739','#68bcda','#e2ffff','#207b9c','#102e4c']))
 wire([[-12,-12],[-7,0],[-12,12]],'#fff9e3',.84)
 wire([[8,0],[49,0]],'#ffead2',.82)
 for(const j of [-1,1]){
  wire([[10,13*j],[24,12*j],[36,8*j],[46,3*j]],'#f6ebc9',.65)
  if(close)for(let i=0;i<6;i++)wire([[-40+i*1.3,4*j],[-39+i*1.3,10*j]],'#392d30',.58)
 }
 stud(0,0,5.5,'#07172a');stud(0,0,4.6,'#f7deaa');stud(0,0,3.7,lit?'#ffbd24':'#423729')
 if(lit){
  const r=(close?18:35)*h
  o.push(circle(r,{fill:radialGradient([0,0],r,[[0,'#ffe780'],[.32,'#ffc73aa0'],[1,'#ffac2400']]),stroke:null}).at(x,y))
  stud(0,0,close?2.5:6,'#fffbe9')
 }
}
