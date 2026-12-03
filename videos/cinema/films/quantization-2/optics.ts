export const optics=`
const vec3 honey=vec3(1.,.72,.36), silk=vec3(.44,.91,.88);
float dustHash(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
}
float cover(float d){return 1.-smoothstep(-.9,1.,d);}
vec3 horizon(vec2 p) {
    vec3 c=vec3(.012,.038,.052);
    vec2 delta=(p-vec2(815.,-416.))/920.;
    float a=atan(delta.y,delta.x);
    float r=length(delta);
    float mist=(.66+.08*sin(a*25.+sin(a*40.)+.3*sin(age*.35)))*exp(-1.65*r);
    c+=mix(vec3(.08,.54,.47),vec3(.96,.42,.18),skyPhase)*mist;
    c+=mix(vec3(.77,.98,.9),vec3(1.,.91,.46),skyPhase)*exp(-r*r*62.)*(.16+.46*float(spiderPos.z>0.));
    for(int j=0;j<3;j++){
        float f=float(j),s=.65+f*.25;
        vec2 t=p*s/118.+vec2(.018*age,-f*12.+.1*sin(age*.15+f));
        float n=dustHash(floor(t));float k=length(fract(t)-.17-.66*vec2(n,dustHash(floor(t)+1.)));
        c+=vec3(.1,.24,.17)*(1.-smoothstep(.09,.14,k))*n*n*mist;
    }
    return c+dustHash(floor(p))*.017;
}
vec3 web(vec3 col,vec2 p) {
    float d=max(.1,length(p));
    float a=atan(p.y,p.x)+.018*sin(.3*age+.005*d);
    float turn=18.*a/6.2831853+.31+.088*sin(a*5.);
    float u=fract(turn);
    float radius=d*(1.+.026*sin(3.*a)+.009*sin(a*7.)+.074*u*(1.-u));
    float arc=radius/65.+.04*sin(radius/20.);
    float rline=65.*abs(fract(arc+.5)-.5);
    float spoke=min(u,1.-u)*.349*d;
    float e=min(spoke,rline);
    float bright=.4+.37*sin(a-age*.24)*sin(a-age*.24);
    col+=mix(silk,honey,skyPhase)*bright*exp(-e*.8);
    float beadRadius=dustHash(floor(vec2(arc+.5,turn+.5)))*5.;
    return col+vec3(.76,.91,.93)*exp(-abs(length(vec2(rline,spoke))-beadRadius))*bright;
}
vec3 dome(vec3 col,vec2 q,vec2 extent,vec3 tint,float mark) {
    vec2 p=q/extent; if(dot(p,p)>1.8)return col;
    float z=sqrt(max(0.,1.-dot(p,p)));
    vec3 n=vec3(p,z), l=vec3(.58,-.53,.62);
    float light=clamp(dot(n,l),0.,1.),r=length(p);
    vec3 color=tint*(.26+.87*light);
    color+=vec3(.94,.84,.73)*pow(light,48.)*.7;
    color+=vec3(.45,.76,.84)*pow(1.-z,2.)*.85;
    if(mark>.5){
        float stripes=abs(fract((p.y+abs(p.x)*.78)*2.5)-.5);
        color+=honey*.40*cover(72.*(stripes-.165))*smoothstep(.26,.32,abs(p.x))*z;
        float dotY=abs(fract(p.y*5.)-.5);
        color+=honey*.9*cover(length(vec2(p.x*5.,dotY))*12.-4.)*z;
        color+=.045*dustHash(floor(p*92.));
    }
    return mix(col,color,cover((r-1.)*extent.x));
}
vec3 segment(vec3 col,vec2 p,vec2 a,vec2 b,float ha,float hb,float lit){
    vec2 way=b-a;
    float k=clamp(dot(p-a,way)/dot(way,way),0.,1.);
    float h=mix(ha,hb,k);
    vec2 plane=(p-a-k*way)/h;
    float dist=length(plane)-1.;
    float light=clamp(.35+.58*plane.x-.42*plane.y,0.,1.);
    vec3 shade=mix(vec3(.046,.05,.066),honey,lit);
    vec3 body=shade + (vec3(.44,.67,.78)+.2*honey)*light;
    body*=.73+.27*step(.16,fract(k*3.+.25));
    return mix(col+honey*lit*.5*exp(-max(0.,dist)*.53),body,cover(h*dist));
}
vec3 spinner(vec3 col,vec2 p) {
    float side=sign(p.x);vec2 q=vec2(abs(p.x),p.y);
    for(int j=0;j<4;j++){
        float i=float(j), k=(p.x<0.?4.+i:3.-i);
        float motion=sin(1.84*age+i*2.+side);
        vec2 root=vec2(20.,-49.+17.*i);
        vec2 knee=vec2(187.-28.*abs(i-1.5)+motion*4.,-217.+126.*i);
        vec2 ankle=vec2(324.-49.*abs(i-1.5)+motion*10.,-257.+162.*i+motion*8.);
        vec2 foot=vec2(387.-77.*abs(i-1.5),-304.+210.*i);
        float lit=spiderPos.w==k?1.:.0;
        col=segment(col,q,root,knee,12.,9.,lit);
        col=segment(col,q,knee,ankle,8.,5.3,lit);
        col=segment(col,q,ankle,foot,5.3,2.,lit);
        col=dome(col,q-knee,vec2(9.),mix(vec3(.42,.20,.06),honey,lit),0.);
    }
    col=dome(col,p-vec2(0.,70.),vec2(71.,89.),vec3(.55,.22,.04),1.);
    col=dome(col,p-vec2(0.,-28.),vec2(44.,52.),vec3(.24,.15,.084),0.);
    for(int j=0;j<4;j++) {
        vec2 at=vec2(5.+float(j)*8.,-63.+float(j*j)*2.);
        col=dome(col,q-at,vec2(4.8),vec3(.023,.012,.012),0.);
    }
    return col;
}
vec3 rulerLight(vec3 col,vec2 p,vec4 track){
    vec2 pt=p-track.xy;
    float stride=track.z, k=floor(.5+pt.x/stride);
    float d=length(vec2(pt.y,max(0.,abs(pt.x+.5*stride)-7.5*stride)));
    col+=mix(silk,honey,.4)*exp(-.36*d);
    if(k>=-8.&&k<=7.) {
        vec2 pos=pt-vec2(k*stride,0.);
        float h=k==0.?67.:48.;
        col+=silk*.55*exp(-.6*abs(pos.x))*cover(abs(pt.y)-h);
        col=dome(col,pos,vec2(16.),vec3(.62,.84,.88),0.);
    }
    if(track.w<50.){
        vec2 v=pt-vec2(track.w*stride,0.);
        col+=honey*.7*exp(-.031*length(v));
        col=dome(col,v,vec2(track.w>0.&&track.w<1.?mix(18.,35.,smoothstep(102.,235.,stride)):35.),honey,0.);
    }
    return col;
}
void mainImage(out vec4 frag,in vec2 v){
    vec2 p=vec2(v.x-960.,540.-v.y);
    vec3 col=horizon(p);
    float on=spiderPos.z>0.?1.:.09;
    vec2 rel=(p-spiderPos.xy)/max(.8,spiderPos.z);
    col=mix(col,web(col,rel),on*smoothstep(-160.,240.,p.x));
    if(spiderPos.z>0.) col=spinner(col,(p-spiderPos.xy)/spiderPos.z);
    if(rail.z>0.)col=rulerLight(col,p,rail); if(rail.y>170.)col=rulerLight(col,p,vec4(51.,-85.,102.,-8.));
    vec2 center=vec2(-436.,0.);
    if(netMode.x==3.) {
        float z=netMode.y;
        float stepSize=(640./3072.)*pow(2112.,z);
        vec2 start=center-vec2(106.56,319.9)*(1.-smoothstep(.0,.62,z));
        vec2 a=(p-start)/stepSize+.5;
        vec2 cell=floor(a);
        if(all(lessThan(abs(p-center),vec2(348.,326.)))&&all(greaterThanEqual(cell,vec2(0.)))&&cell.x<1024.&&cell.y<3072.){
            vec2 v=(fract(a)-.5)*stepSize;
            float first=1.-step(.5,cell.x+cell.y);
            vec3 c=mix(silk,honey,first);
            vec3 lights=col+c*.32*exp(-dot(v,v)/(.18*stepSize*stepSize));
            lights=dome(lights,v,vec2(stepSize*.30),c,0.);
            vec2 cut=abs(fract(a/128.)-.5);
            float block=1.-smoothstep(.455,.5,max(cut.x,cut.y));
            vec3 field=col+silk*(.18+.3*block);
            col=mix(col,mix(field,lights,smoothstep(5.,15.,stepSize)),max(first,1.-smoothstep(.83,.98,z)));
        }
    }else if(netMode.x==4.&&netMode.z<1.) {
        float z=netMode.z;
        vec2 v=p-mix(center,vec2(-736.,-300.),z);
        float size=mix(132.,12.,z);
        col+=honey*.32*exp(-dot(v,v)/(2.*size*size));
        col=dome(col,v,vec2(size),honey,0.);
    }else if(netMode.x>=0.) {
        vec2 a=(p-vec2(-756.,-320.))/40.;
        vec2 cell=floor(a);
        if(cell.x>=0.&&cell.y>=0.&&cell.x<16.&&cell.y<16.&&(netMode.x!=4.||cell.x+16.*cell.y<netMode.y)){
            float j=cell.x+16.*cell.y;
            vec4 sample_=pointsOf(vec2((.5+j)/256.,.5));
            float brightness=(netMode.x==0.||netMode.x==4.)?1.:netMode.x==1. ? (netMode.y>j?sample_.x:1.) : (netMode.y>j?sample_.y:1.);
            vec2 h=40.*(fract(a)-.5);
            col+=silk*exp(-min(abs(h.x),abs(h.y)))*.26;
            col+=honey*brightness*.32*exp(-dot(h,h)/290.);
            col=dome(col,h,vec2(12.),mix(vec3(.046,.061,.070),honey,brightness),0.);
        }
    }
    frag=vec4(col,1.);
}
`
