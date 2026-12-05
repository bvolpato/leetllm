import {numbers,shader} from 'vizmatic/stage'
import trace from './trace.json'
import type {view} from './view'

const data=Float32Array.from([
  ...trace.comedian.panels.flat(2),...trace.outlaw.panels.flat(2),
  ...trace.effect.map(w=>w*trace.comedian.dial)
])
if(data.length!==251*768 || !(data[250*768+43]>0 && data[250*768+75]<0))throw Error('Check the two enlarged lights.')
export function panes(at:typeof view){
  return shader({name:'insideLayer',
    samples:{film:2,most:4},tone:'plain',glare:0,grain:.008,vignette:0,shutter:1/160,
    uniforms:{bodies:(t:number)=>at(t).panels,options_:(t:number)=>at(t).opts,slats:(t:number)=>at(t).tiles,
      dial_:(t:number)=>at(t).knob,action_:(t:number)=>at(t).fx,local_:(t:number)=>at(t).local,
      room_:(t:number)=>at(t).hall,result_:(t:number)=>at(t).result},
    textures:{states_:numbers(data,{size:[768,251],smooth:false})},glsl})
}

const glsl=`
const vec3 pale=vec3(.98,.955,.83), mint=vec3(.41,.928,.895), honey=vec3(1.,.68,.285);
float sat_(float x){ return clamp(x,0.,1.); }
float inside_(float d){return smoothstep(1.1,-1.1,d);}
float band_(float d,float a){return inside_(abs(d)-a);}
float bell_(float d,float a){float k=d/a; return exp(-k*k);}
float rect_(vec2 p,vec2 h,float r){vec2 d=abs(p)-h+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}
vec3 ink_(vec3 c,vec3 l,float z){return mix(c,l,sat_(z));}

vec3 horizon(vec2 p){
  float h_ = p.y-45.-room_.y*51., x_=p.x;
  vec3 rim=mix(vec3(.65,.435,.345),vec3(.248,.304,.448),smoothstep(-810.,685.,x_));
  vec3 c=mix(rim,vec3(.086,.133,.202),smoothstep(17.,390.,abs(h_)));
  c=mix(c,vec3(.072,.090,.145),smoothstep(-270.,-475.,p.y));
  float cloud=valueNoise(vec2((x_+time*1.5)*.007,h_*.044));
  c+=.048*cloud*bell_(h_+90.,140.);
  c+=pale*smoothstep(.99,.999,hash(floor(p/3.5)))*max(0.,.72-length(fract(p/3.5)-.5))*smoothstep(-130.,-490.,h_)*.45;
  float rock=8.*valueNoise(vec2(x_*.023,0.))+19.*valueNoise(vec2(x_*.009,0.));
  c=mix(c,vec3(.192,.208,.270),smoothstep(-2.,1.,h_+rock));
  float ridge=8.*valueNoise(vec2(x_*.041,1.))+21.*valueNoise(vec2(-x_*.005,2.));
  c=mix(c,vec3(.10,.14,.19),smoothstep(6.,11.,h_+ridge));
  c=mix(c,vec3(.116,.153,.212),smoothstep(22.,50.,h_));
  c+=.13*honey*bell_(h_-26.,2.2)*pow(sat_(sin(x_*.123)),18.);
  float f=mod(p.y-room_.x*825.+500.,825.)-500.;
  float d=abs(f+498.);
  c*=1.-.25*bell_(p.y+340.,190.);
  float rx=abs(p.x);
  c=mix(c,vec3(.044,.064,.092),smoothstep(911.,918.,rx)*.86);
  c+=honey*.35*band_(rx-916.,1.15);
  if(abs(f+500.)<40. || f>305.){
    float edge=min(d,abs(327.-f));
    c=mix(c,vec3(.045,.066,.088),inside_(edge-26.));
    c+=vec3(.37,.28,.16)*band_(edge-21.,1.);
  }
  c*=.71+.25*sat_(1.-dot(p/vec2(1500.,860.),p/vec2(1500.,860.)));
  return c;
}

vec3 metal(vec2 u,vec3 rim){
  float stroke=.018*(hash(floor(u*vec2(.048,1.0)))-.5);
  float line=u.x+u.y*.48;
  float gloss=.16*bell_(line+63.,141.)+ .38*bell_(line-290.,85.);
  return mix(vec3(.115,.162,.196),rim,gloss)+stroke;
}
vec3 frame_(vec3 c,vec2 u,vec2 half_,vec3 accent,float a){
  float d=rect_(u,half_,11.);
  float lit=sat_(.52-dot(u/half_,vec2(.24,.34)));
  c*=1.-.54*bell_(max(0.,d-5.),21.);
  c+=a*.11*accent*bell_(max(0.,d),40.);
  vec3 brass=metal(u,accent)+.22*lit;
  c=ink_(c,brass,inside_(d));
  c+=pale*(.4*lit+.21)*band_(d+1.6,1.);
  c+=accent*a*(.75*band_(d+5.,2.1)+.22*bell_(d+5.,6.2));
  c=ink_(c,vec3(.034,.048,.063),inside_(d+11.));
  c+=mix(brass,pale,.31)*band_(d+12.,.65);
  return c;
}
vec3 plaque_(vec3 c,vec2 u,vec2 half_,float light_,vec3 tint,bool dark_){
  float d=rect_(u,half_,4.5);
  if(d>38.)return c;
  vec2 f=u/half_;
  float key=sat_(.65-.20*f.y-.25*f.x);
  float grain_=.025*(hash(floor(u)*.179)-.5);
  c*=1.-.57*bell_(max(0.,d),16.);
  c+=.13*light_*tint*bell_(d,18.);
  c=ink_(c,.39*metal(u,tint),inside_(d-3.5));
  vec3 face=mix(vec3(.85,.845,.814)+.095*key,pale*.87+tint*.16,light_);
  if(dark_)face=vec3(.104,.084,.058)+.4*metal(u,tint);
  c=ink_(c,face+grain_,inside_(d));
  c+=band_(d+2.,1.1)*(key-.34);
  c=ink_(c,tint*(.54+.44*key),band_(d+5.3,2.)*light_);
  return c;
}
float table_(float row,float k){return states_(vec2((k+.5)/768.,(row+.5)/251.));}
vec3 glass_(vec3 c,vec2 p,int k){
  vec4 body=bodies[k], prop=options_[k];
  if(body.w<.002)return c;
  vec2 u=p-body.xy, extent=vec2(.50,.375)*body.z;
  if(any(greaterThan(abs(u),extent+48.)))return c;
  vec3 initial=c, tint=mix(honey,mint,action_.z);
  c=frame_(c,u,extent,tint,prop.z);
  float pitch=(body.z-44.)/32.;
  float zoom=k==4?local_.x:0.;
  vec2 focal=vec2(11.5,2.);
  vec2 begin=(focal-vec2(16.,12.))*pitch;
  float px=mix(pitch,170.,pow(zoom,1.35));
  vec2 f=(u-mix(begin,vec2(-160.,0.),zoom))/px+focal;
  if (local_.w>0.) {
    px=mix(pitch,4.*pitch,local_.w);
    f=u/px+mix(vec2(16.,12.),vec2(15.,6.),local_.w);
  }
  vec2 cell=floor(f), delta=fract(f)-.5;
  float n=cell.y*32.+cell.x;
  float border=rect_(u,extent-vec2(16.),5.);
  if(border<0. && all(greaterThanEqual(cell,vec2(0.))) && cell.x<32. && cell.y<24.){
    bool chosen=n==43.||n==75.;
    float prev=table_(prop.x,n);
    float sweep=mix(cell.x/31.,cell.y/23.,action_.z);
    float move=smoothstep(.44*sweep,.56+.44*sweep,prop.y);
    float val=prev;
    if(k==4 && prop.x==9.){
      float isolated=n==43.?local_.y:n==75.?local_.z:local_.z;
      val+=table_(250.,n)*isolated;
    }
    val=mix(val,table_(prop.x+5.,n),move);
    float power=sat_(.5+.5*tanh(clamp(val*4.,-8.,8.)));
    float mask=prop.w<.999?smoothstep(.67*cell.y/24.,.33+.67*cell.y/24.,prop.w):1.;
    float edge=rect_(delta*px,vec2(.401*px),.12*px);
    float body_=smoothstep(.82,-.82,edge);
    vec3 emitter=mix(vec3(.69,.87,1.),vec3(1.,.84,.62),power*power);
    vec3 light_=vec3(.035,.061,.093);
    float bulb=1.-.60*dot(delta,delta);
    light_+=.05*body_ + emitter*(.13 + power*(.08+.92*body_*bulb))*mask;
    light_+=.12*edge/px*body_+.23*bell_(edge+px*.018,.83)*sat_(.44-delta.y);
    light_+=.10*bell_(delta.x+.24+delta.y*.38,.093)*body_*smoothstep(38.,96.,px);
    light_+=.018*(hash(floor(u)*.791)-.5);
    if(zoom>.05){
      light_=mix(light_,vec3(.054,.081,.107),chosen ? 0. : zoom);
      if(chosen) light_+=.43*mint*band_(edge-4.,1.85)*zoom;
    }
    c=ink_(c,light_,inside_(border));
  }
  float mark=(k==4? action_.w : 0.);
  float spec=bell_(u.x+.32*u.y+body.z*.47,body.z*.15);
  c+=.056*spec*inside_(rect_(u,extent,9.));
  c+=mint*mark*.26*band_(border+1.1,2.);
  return mix(initial,c,body.w);
}
vec3 knob_(vec3 c,vec2 p){
  if(dial_.z<.002)return c;
  vec3 old=c;
  vec2 u=p-dial_.xy;
  if(abs(u.x)>358.||abs(u.y)>275.)return c;
  c=frame_(c,u,vec2(305.,232.),mint,.38);
  float r=length(u),a=atan(u.x,-u.y),angle=mix(-2.27,1.56,dial_.w);
  float sector=inside_((abs(a)-2.27)*178.);
  float on_=inside_((a-angle)*180.);
  float axis=cos(a+.72);
  float sparkle=.025*(hash(floor(u*1.22))-.5);
  float rw=pow(.5+.5*cos(a*2.+1.31),2.5);
  vec3 metal_=vec3(.28,.222,.17)+vec3(.57,.494,.336)*rw+sparkle;
  vec3 faint=vec3(.185,.253,.269);
  c+=.055*mint*bell_(r-182.,58.);
  c+=mix(faint,mint,on_)*(band_(r-176.,5.)+.30*on_*bell_(r-176.,13.))*sector;
  float ticks=band_(sin(a*16.606)*13.,1.);
  c+=mix(vec3(.345),pale,on_)*ticks*band_(r-195.,7.)*sector;
  c=ink_(c,metal_,inside_(r-155.));
  c=ink_(c,vec3(.06,.056,.048),inside_(r-148.));
  c+=.72*metal_*band_(r-156.,.8);
  float rib=pow(.5+.5*cos((a-angle)*84.),.55);
  c=ink_(c,(.39+rib*.71)*(.83+axis*.52)*metal_,inside_(r-136.));
  vec2 face=u+vec2(0.,6.);
  float rr=length(face),shine=.021*cos(rr*1.81)+.013*cos(rr*.93);
  c=ink_(c,metal_+.06*axis+shine,inside_(rr-119.));
  c+=pale*.43*band_(rr-119.,1.)*(.55+.42*axis);
  c-=.12*band_(rr-112.,1.1);
  vec2 vec=vec2(sin(angle),-cos(angle));
  float index_=length(face-vec*clamp(dot(face,vec),68.,112.));
  c=ink_(c,.079*mint,inside_(index_-8.8));
  c+=mint*inside_(index_-5.2)+.16*mint*bell_(index_,13.);
  return mix(old,c,dial_.z);
}
vec3 current_(vec2 p,int k,vec4 dest){
  vec4 body=bodies[k];
  float u=(p.x-body.x)/(dest.x-body.x);
  if(u<0.||u>1.||body.w<.001)return vec3(0.);
  float span=dest.x-body.x;
  float h=min(188.,45.+span*.087);
  float y=mix(body.y-body.z*.375,dest.y-dest.z*.375,u)-4.*u*(1.-u)*h;
  float d=(p.y-y)/length(vec2(1.,-4.*(1.-2.*u)*h/span));
  vec3 tint=k==3?honey:vec3(.64,.82,1.);
  float trail=smoothstep(.3,0.,abs(u-action_.y+.055));
  float head=bell_((u-action_.y)*span,25.);
  float live=(k==3?1.:.44)*body.w*action_.x;
  return tint*live*(.83*bell_(d,3.)+.21*bell_(d,10.)+trail*.22*bell_(d,19.)+head*1.7*bell_(d,16.));
}
vec3 equipment(vec2 p,vec3 c){
  if(room_.w>.5){
    for(int j=0;j<2;j++)for(int i=0;i<3;i++){
      float k=j==1&&i==2?result_:1.;
      c=plaque_(c,p-vec2((float(i)-1.)*515.,-102.+236.*float(j)),vec2(241.,90.),i==1?0.:k,honey,i==2);
    }
    return c;
  }
  c=knob_(c,p);
  for(int k=0;k<5;k++){
    vec4 tile=slats[k];
    c=glass_(c,p,k);
    if(tile.w>.01)c=mix(c,plaque_(c,p-tile.xy,vec2(tile.z*.5,46.),options_[k].z,mix(honey,mint,action_.z),false),tile.w);
    if(k<4&&action_.x>.01)c+=current_(p,k,bodies[4]);
  }
  if(dial_.z>.94){
    vec2 q=p-vec2(-4.,dial_.y);
    float glow_=max(action_.w,.85*dial_.w);
    float sign_=action_.w>.05?-1.:1.;
    c+=inside_(abs(q.x)-97.)*mint*(.20+.43*glow_)*(bell_(q.y,3.3)+.3*bell_(q.y,11.));
    if(abs(q.x)<53.)c+=.7*mint*glow_*bell_(q.x*sign_+abs(q.y)-14.,4.3)*smoothstep(27.,21.,abs(q.y));
  }
  return c;
}
vec3 paint(vec2 p){
  vec3 c;
  if(p.y>336.){
    float ripple=valueNoise(vec2(p.x*.0035,p.y*.20+time*.20))*5.;
    vec2 r=vec2(p.x,657.-p.y*1.04+ripple);
    c=vec3(.045,.063,.096)+equipment(r,horizon(r))*.114*bell_(p.y-332.,115.);
  }else{
    c=equipment(p,horizon(p));
    c+=honey*band_(p.y-331.,1.)*.24;
  }
  return fromScreen(clamp(c,0.,1.));
}
`
