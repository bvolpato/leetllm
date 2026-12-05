export const optics = `
float randp(vec2 a) {
    vec3 p=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
}
float edge(vec2 d, vec2 halfSize,float r){
    vec2 q=abs(d)-halfSize+r;
    return length(max(q,0.))+min(max(q.x,q.y),0.)-r;
}
const vec3 brass=vec3(.98,.73,.43), mint=vec3(.46,.99,.91);
float insidePx(float d){return 1.-smoothstep(-1.1,1.1,d);}
vec3 base(vec2 p) {
    vec2 u=p/1000.;
    float brushing=randp(floor(p*vec2(.027,1.)));
    float pool=exp(-2.4*length(u-vec2(-1.0+.45*sin(clockT*.16),-.58)));
    vec3 c=vec3(.031,.049,.068)+vec3(.51,.17,.04)*pool;
    c+=vec3(.04,.39,.48)*exp(-2.5*length(u-vec2(.79,.65+.21*sin(clockT*.2))));
    c+=.026*brushing;
    float d=abs(p.y)-485.;
    c+=brass*.48*exp(-.32*abs(d))*(.43+pool);
    if(d>1.) {
        float slot=floor((p.x+7.)/14.);
        float len=mod(abs(slot),5.)<.1?19.:8.;
        c+=brass*.25*insidePx(edge(vec2(p.x-slot*14.,d),vec2(1.,len),0.));
    }
    return c;
}
vec3 rim(vec3 col,vec2 p,vec2 h,float r) {
    float d=edge(p,h,r),shade=edge(p-vec2(6.,21.),h,r);
    float side=edge(p-vec2(2.,13.),h,r);
    col*=1.-.94*exp(-max(0.,shade)/51.);
    col=mix(col,vec3(.21,.135,.075)*(.45+.55*exp(-.3*abs(side+3.))),insidePx(side));
    float spec=.39+.55*exp(-.003*abs(p.x+p.y+260.*sin(clockT*.27)));
    col=mix(col,brass*spec,insidePx(d));
    col=mix(col,vec3(.043,.059,.078)*spec*1.85,insidePx(d+4.5));
    col+=vec3(.43,.55,.63)*spec*exp(-.85*abs(d+10.));
    vec2 bolt=abs(p)-h+17.;
    float rr=length(bolt);
    col=mix(col,vec3(.14+.18*smoothstep(-2.,2.,bolt.y))*(1.-.9*exp(-abs(bolt.x-.6*bolt.y))),insidePx(rr-5.));
    return col;
}
vec3 printColor(vec2 uv,float num) {
    vec2 cell=vec2(mod(num,8.),floor(num/8.));
    vec2 pt=cell+clamp(uv,.003,.997);
    vec3 v=textureLod(frames,pt/vec2(8.,7.),0.).rgb;
    return mix(12.92*v,1.055*pow(max(v,vec3(0.)),vec3(1./2.4))-.055,step(vec3(.0031308),v));
}
vec3 photo(vec3 col,vec2 p){
    float h=photoSize.z;
    if(h<1.)return col;
    vec2 dp=p-photoSize.xy;
    float a=.014*sin(clockT*.32);
    dp=mat2(cos(a),-sin(a),sin(a),cos(a))*dp;
    float z=.5*h;
    col=rim(col,dp,vec2(z+57.,z+34.),18.);
    float f=edge(dp,vec2(z+11.),5.);
    col=mix(col,vec3(.96,.89,.76),insidePx(f));
    vec2 uv=dp/(h*crop.x)+vec2(crop.y,crop.z);
    vec3 im=printColor(uv,photoSize.w);
    col=mix(col,im,insidePx(f+11.));
    float off=mod(dp.y+z+photoSize.w*10.,h/14.)-h/28.;
    if(abs(dp.y)<z && abs(dp.x)>z+11.) {
        float rail=abs(dp.x)-z-32.;
        float hole=edge(vec2(rail,off),vec2(8.,10.),3.);
        float travel=z*(2.*photoSize.w/50.-1.);
        float beam=exp(-abs(dp.y-travel)/98.);
        col+=brass*(.06+.32*beam)*exp(-abs(rail)/14.);
        col+=brass*(.62+.36*beam)*insidePx(hole);
        col+=brass*.43*beam*exp(-abs(hole)/6.);
    }
    return col;
}
vec3 tray(vec3 col,vec2 p,vec4 pos,vec4 top,vec4 low) {
    float s=pos.z;
    if (s<1.) return col;
    vec2 dp=p-pos.xy;
    bool solo=pos.w>8.;
    vec2 dims=solo?vec2(s*.5):vec2(2.*s,s);
    col+=mint*.105*exp(-abs(edge(dp,dims,20.))/90.);
    col=rim(col,dp,dims+min(21.,.14*s),min(20.,.12*s));
    if(solo)dp-=vec2(1.5,.5)*s;
    vec2 lattice=floor(dp/s+vec2(2.,1.));
    int x=int(lattice.x), y=int(lattice.y);
    if(solo&&(x!=0||y!=0))return col;
    if(x<0||y<0||x>3||y>1)return col;
    vec2 rel=dp-(lattice-vec2(1.5,.5))*s;
    float v=(y==0?top:low)[x];
    float hi=step(0.1,v),q=clamp(abs(v)/12.,0.,1.);
    vec3 pale=mix(vec3(.48,.68,.72),vec3(1.,.98,.84),q);
    vec3 dark=mix(vec3(.16,.21,.28),vec3(.027,.052,.086),q);
    vec3 glassC=mix(dark,pale,hi);
    if(abs(v)<.01)glassC=vec3(.33,.39,.43);
    float d=edge(rel,vec2(.5*s-5.),9.);
    float slope=(rel.x-rel.y+.29*s)/(.19*s);
    float shine=exp(-slope*slope);
    glassC*=1.-.17*dot(rel/s,rel/s);
    if(!solo&&pos.w>=0.&&int(pos.w)!=x+y*4)glassC*=.83;
    glassC+=.075*shine+.01*randp(floor(p));
    glassC+=.18*exp(-abs(d+5.)/3.)*sign(-rel.x-rel.y);
    col+=hi*.23*brass*exp(-max(d,0.)/8.);
    col=mix(col,glassC,insidePx(d));
    if(solo&&top.y>0.) {
        float take=max(0.,top.z-1.);
        bool addition=top.y==4.;
        for(int i=0;i<6;i++){
            if(float(i)>=top.y)break;
            float xx=(float(i)-.5*(top.y-1.))*55.;
            if(!addition)xx+=sign(xx)*min(1.,top.z)*35.;
            float yy=152.+(addition?-72.*top.z:i>=3?64.*take:0.);
            float f=addition?1.-top.z:i>=3?1.-take:1.;
            float r=length(rel-vec2(xx,yy));
            col=mix(col,vec3(.03,.15,.21),insidePx(r-19.)*f);
            col=mix(col,addition||i<3?mint:brass,insidePx(r-11.)*f);
        }
    }
    if(solo||int(pos.w)==x+y*4) col=mix(col,brass,insidePx(abs(d+2.)-4.2));
    return col;
}
vec3 contacts(vec3 col,vec2 dp,float openCount, bool repeatRun) {
    col=rim(col,dp,vec2(342.,285.),18.);
    vec2 pt=(dp+vec2(312.5,250.))/25.;
    if(any(lessThan(pt,vec2(0.)))||any(greaterThanEqual(pt,vec2(25.,20.))))return col;
    float i=dot(floor(pt),vec2(1.,25.));
    vec2 hit=matches(vec2((i+.5)/500.,.5)).rg;
    vec3 tint= i>=openCount?vec3(.09,.12,.14):(repeatRun?hit.g:hit.r)>.5?brass:vec3(.24,.34,.38);
    float d=edge(25.*(fract(pt)-.5),vec2(10.),2.);
    if(tint.r>.8)col+=.27*brass*exp(-.18*abs(d));
    return mix(col,tint,insidePx(d));
}
void mainImage(out vec4 color,in vec2 pixel){
    vec2 p=vec2(pixel.x-960.,540.-pixel.y);
    vec3 col=base(p);
    col=photo(col,p);
    if(counts.x>=0.)col=contacts(col,p-vec2(-442.,12.),counts.x,false);
    if(counts.y>=0.)col=contacts(col,p-vec2(442.,12.),counts.y,true);
    col=tray(col,p,firstTray,topA,lowA);
    col=tray(col,p,secondTray,topB,lowB);
    if(counts.z>0.){
        col=contacts(col,(p-vec2(595.,0.))*1.82,counts.w,true);
        float center=(counts.z-2.)*595.;
        col*=.51+.49*(1.-smoothstep(261.,322.,abs(p.x-center)));
        float line=edge(p-vec2(center,214.),vec2(172.,4.),4.);
        col+=brass*(.86*insidePx(line)+.32*exp(-abs(line)*.037));
    }
    color=vec4(col,1.);
}
`
