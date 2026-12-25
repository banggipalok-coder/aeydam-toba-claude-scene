// Semua shader GLSL ES 3.00.
const NOI = `uniform sampler2D uN; uniform sampler3D uN3;
vec4 tn(vec2 p){return texture(uN,p);} float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}`;
const LIGHT = `uniform vec3 uSun,uSunC,uAmbU,uAmbD,uFog,uEye,uGlowP,uGlowC; uniform float uFogD; uniform sampler2DShadow uSh; uniform mat4 uSM;
float shadow(vec3 w,vec3 n){ vec4 s=uSM*vec4(w+n*.05,1.); vec3 q=s.xyz*.5+.5; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.||q.z>1.) return 1.; q.z-=.0009; float t=1./2048.,r=0.;
 r+=texture(uSh,q); r+=texture(uSh,q+vec3(t,t*.4,0)*1.3); r+=texture(uSh,q+vec3(-t*.4,t,0)*1.3); r+=texture(uSh,q+vec3(-t,-t*.4,0)*1.3); r+=texture(uSh,q+vec3(t*.4,-t,0)*1.3); return r*.2; }
vec3 fog(vec3 c,vec3 w){ float d=length(w-uEye); vec3 v=(w-uEye)/max(d,.01); float f=1.-exp(-d*uFogD); float s=pow(max(dot(v,uSun),0.),6.); return mix(c,uFog+uSunC*.12*s,f*.92); }
vec3 lit(vec3 alb,vec3 n,vec3 w,float wrap,float ao){ float nl=dot(n,uSun); float d=clamp((nl+wrap)/(1.+wrap),0.,1.); d=smoothstep(0.,.75,d)*.75+d*.25; d*=wrap>.3?mix(.35,1.,shadow(w,n)):shadow(w,n);
 vec3 a=mix(uAmbD,uAmbU,n.y*.5+.5); vec3 g=uGlowP-w; float gd=length(g); vec3 gl=uGlowC*clamp(dot(n,g/gd)*.7+.3,0.,1.)/(1.+gd*gd*uGlowP2()); return alb*((uSunC*d+a*ao)*.60+gl); }`.replace('uGlowP2()', 'uGlowK').replace('uniform float uFogD;', 'uniform float uFogD,uGlowK;');

export const VS = `in vec3 aP,aN,aC; in float aM; in vec4 iP,iR; uniform mat4 uVP; uniform float uT; uniform vec3 uCam; uniform mat4 uMo;
out vec3 vW,vN,vC,vL; flat out float vM; out float vS;
void main(){ vec3 p=aP; float c=cos(iR.x),s=sin(iR.x); vL=aP; mat3 R=mat3(c,0,-s,0,1,0,s,0,c); p=R*(p*iP.w); vec3 n=R*aN;
 p.x+=iR.y*p.y; if(aM==5.){ float ph=iR.w+p.x*.7+p.y*.4; p.xz+=vec2(sin(uT*1.6+ph),cos(uT*1.3+ph*1.3))*.018*clamp(p.y,0.,3.); }
 p+=iP.xyz; vec4 w=uMo*vec4(p,1.); vW=w.xyz; vN=mat3(uMo)*n; vC=aC*iR.z; vM=aM; vS=iR.w; gl_Position=uVP*w; }`;
export const FS_SH = `void main(){}`;
export const FS = `in vec3 vW,vN,vC,vL; flat in float vM; in float vS; out vec4 o; ${NOI}${LIGHT}
uniform float uT,uAsh,uLava,uSnow,uClip,uLush,uWet,uFront,uHot; uniform sampler2D uMap,uSign;
vec3 bump(vec3 n,vec2 q,float a){ float e=.004; float h=tn(q).r+tn(q*2.7).g*.5; float hx=tn(q+vec2(e,0)).r+tn((q+vec2(e,0))*2.7).g*.5, hy=tn(q+vec2(0,e)).r+tn((q+vec2(0,e))*2.7).g*.5; return normalize(n+vec3(h-hx,0,h-hy)*a); }
float strata(vec3 p){ return p.y+ (tn(p.xz*.02+p.y*.003).r-.5)*.5; }
void main(){ if(vW.y<uClip) discard; vec3 n=normalize(vN); if(!gl_FrontFacing&&vM==15.) n=-n; vec3 c=vC,em=vec3(0); float ao=1.,wr=.12; int m=int(vM+.5); vec3 P=vW;
 float far=length(P-uEye);
 if(m==0){ c*=.86+.28*tn(vL.xy*.21+vL.z*.17).r; }
 else if(m==1||m==12){ // tanah
  vec4 a=tn(P.xz*.011),b=tn(P.xz*.067),d=tn(P.xz*.41); float sl=n.y; float nz=a.r*.5+b.r*.35+d.r*.15;
  vec3 g=mix(vec3(.055,.17,.018),vec3(.155,.30,.042),smoothstep(.32,.66,nz)); g=mix(g,vec3(.035,.12,.02),smoothstep(.45,.7,b.g)*uLush);
  vec3 dirt=mix(vec3(.20,.11,.05),vec3(.33,.21,.11),d.r); vec3 rk=mix(vec3(.10,.085,.075),vec3(.30,.255,.205),b.r*.5+tn(vec2(P.y*.03,P.x*.02+P.z*.02)).r*.6);
  if(m==12) g=mix(vec3(.30,.24,.09),vec3(.46,.36,.15),nz*1.3-.2);
  c=mix(g,dirt,smoothstep(.60,.72,b.g*.6+a.g*.4)*.6); if(m==1){ vec4 q=tn(P.xz*1.3); float jl=smoothstep(4.2,1.8,abs(P.x)+(d.r-.5)*2.2)*smoothstep(-2.2,-.6,P.z)*(1.-uWet); c=mix(c,mix(vec3(.15,.082,.04),vec3(.30,.19,.10),d.r*.6+q.r*.4)*(.75+.5*q.g),jl*.95); } c=mix(rk,c,smoothstep(mix(.58,.38,uWet),mix(.78,.60,uWet),sl+(b.r-.5)*.35));
  if(m==1){ float hp=smoothstep(62.,118.,P.y+(a.r-.5)*30.)*(1.-uWet); c=mix(c,rk*vec3(1.05,.86,.80),hp*step(P.z,-60.)); 
   float sh=smoothstep(2.6,.4,P.y+b.r*1.5)*uWet; c=mix(c,vec3(.50,.42,.27),sh); if(P.y<.1) c*=mix(1.,.45,uWet);
   if(uLava>0.){ float an=atan(P.z+235.,P.x/1.12); float rr=length(vec2(P.x/1.12,P.z+235.)); float st=tn(vec2(an*.55+tn(P.xz*.012).r*.12,rr*.0011)).r; float ln=smoothstep(.055,.0,abs(st-.52))*smoothstep(130.*uLava,60.*uLava,rr)*smoothstep(-20.,-60.,P.z); float hot=ln*(.6+.8*tn(vec2(an*2.,rr*.02-uT*.12)).r); em+=vec3(6.,1.3,.12)*hot*hot*2.2; c=mix(c,vec3(.03),smoothstep(.12,.03,abs(st-.52))*step(.01,uLava)*smoothstep(150.*uLava,40.,rr)*.8); }
   if(uHot>0.){ float r2=length(vec2(P.x/1.12,P.z+235.)); float ck=smoothstep(.10,.0,abs(tn(P.xz*.02).r-.5))*smoothstep(130.,60.,r2); em+=vec3(5.,1.1,.1)*ck*uHot; }
   if(far>70.){ float cr=tn(P.xz*.09).g; c*=mix(1.,.62+.6*cr,uLush*smoothstep(.7,.85,sl)*(1.-hp)); } }
  c*=.75+.5*d.g; n=bump(n,P.xz*.3,.7*smoothstep(60.,5.,far)+.15);
  float ash=clamp(uAsh*1.35-(1.-n.y)*.9-(b.r-.5)*.5,0.,1.); c=mix(c,vec3(.33,.32,.31)*(.8+.4*d.r),ash); c=mix(c,vec3(.80,.85,.92),clamp(uSnow*1.3-(1.-n.y)-(b.g-.4)*.8,0.,1.)); }
 else if(m==2){ vec2 q=abs(n.y)>.6?P.xz:abs(n.x)>.6?P.zy:P.xy; vec4 a=tn(q*.11),b=tn(q*.5); c*=.62+.7*(a.r*.5+b.r*.5); c*=mix(.5,1.,smoothstep(.02,.10,abs(a.r-.5)+b.r*.06)); c=mix(c,vec3(.10,.20,.04),smoothstep(.55,.75,a.g)*smoothstep(.2,.8,n.y)*.6*(1.-uAsh)); n=bump(n,q*.25,.8); c=mix(c,vec3(.36,.35,.34),clamp(uAsh*n.y,0.,1.)*.85);}
 else if(m==3){ // batu ubin seperti standar
  vec2 q=P.xz*vec2(.62,1.05); q.y+=.12*sin(q.x*.7); float rw=floor(q.y); q.x=q.x*(.75+.5*hash(vec2(rw,3.)))+hash(vec2(rw,1.))*7.; vec2 id=vec2(floor(q.x),rw),f=fract(q); f.x=min(f.x,1.-f.x)*1.5; f.y=min(f.y,1.-f.y); float e=min(f.x,f.y);
  float h=hash(id); c=mix(vec3(.33,.26,.185),vec3(.50,.43,.335),h)*(.72+.5*(tn(P.xz*.13+h).r*.5+tn(P.xz*.6).r*.5)); c=mix(vec3(.05,.035,.025),c,smoothstep(.012,.045,e)); c*=.8+.2*smoothstep(.04,.16,e); n=bump(n,P.xz*.35,.25); }
 else if(m==4){ float st=tn(vec2(vL.x*.9+vL.z*.7,vL.y*.09)).a; c*=.55+.85*st; c*=mix(.55,1.,smoothstep(.0,.05,abs(fract((vL.x+vL.z)*1.6+.5)-.5)+.02)); }
 else if(m==5){ c*=.62+.75*tn(vL.xz*.35+vL.y*.21).g; wr=.55; ao=.55+.45*n.y; float tr=pow(max(dot(normalize(P-uEye),uSun),0.),3.); em+=c*uSunC*tr*.25*(1.-uAsh); c=mix(c,vec3(.34,.33,.32)*(.7+.5*n.y),uAsh*.9); c=mix(c,vec3(.7,.75,.8),uSnow*clamp(n.y,0.,1.)*.7);}
 else if(m==6){ // dinding galian: tanah / abu Toba / tanah
  float y=P.y+(tn(vec2(P.x*.05,.3)).r-.5)*.35; vec4 a=tn(P.xy*.23),b=tn(P.xy*.9); vec3 lo=mix(vec3(.24,.115,.05),vec3(.40,.21,.10),a.r),up=mix(vec3(.30,.17,.08),vec3(.46,.29,.15),a.r); float ash=smoothstep(1.28,1.32,y)*smoothstep(1.98,1.94,y);
  c=y<1.6?lo:up; c*=.7+.6*b.r; c*=mix(.82,1.,smoothstep(.0,.05,abs(fract(y*2.3+a.r*.5)-.5))); vec3 as=vec3(.74,.73,.70)*(.78+.35*b.r)*(.92+.12*sin(y*60.)); c=mix(c,as,ash); c=mix(vec3(.05,.03,.02),c,smoothstep(.0,.035,abs(y-1.3)))*1.; c=mix(vec3(.05,.03,.02),c,smoothstep(.0,.035,abs(y-1.96))); float peb=smoothstep(.80,.84,tn(P.xy*.24).g)*step(.52,b.r)*(1.-ash); c=mix(c,vec3(.5,.45,.38)*b.r*1.6,peb); n=normalize(n+vec3(a.r-.5,b.r-.5,0)*.7); ao=mix(.55,1.,smoothstep(0.,.5,P.y)); }
 else if(m==7){ vec2 u=vec2(P.x/9.6+.5,1.-(P.y-.35)/6.2); vec4 t=texture(uMap,u); c=t.rgb*(.86+.24*tn(P.xy*.3).r); 
  vec2 q=P.xy-vec2(2.65,3.496); float d=length(q); float fr=uFront*7.4; float e=d+(tn(P.xy*.13).r-.5)*1.7+(tn(P.xy*.6).r-.5)*.5; float k=smoothstep(fr+.10,fr-.18,e)*smoothstep(1.3,.5,q.x); float ed=smoothstep(.25,.0,abs(e-fr))*k; c=mix(c,vec3(.36,.345,.335)*(.62+.75*tn(P.xy*.55).r)+t.rgb*.16,k*.80); c*=1.-ed*.5; }
 else if(m==8){ // potongan kerak bumi + dapur magma
  vec4 a=tn(P.xy*.031),b=tn(P.xy*.14); float y=P.y+(a.r-.5)*5.; float ly=fract(y*.115); c=mix(vec3(.20,.12,.08),vec3(.42,.28,.18),hash(vec2(floor(y*.115),2.))); c=mix(c,vec3(.23,.21,.22),smoothstep(-6.,-26.,y)); c*=.65+.6*b.r; c*=mix(.5,1.,smoothstep(.0,.05,min(ly,1.-ly))); c=mix(vec3(.11,.19,.04),c,smoothstep(-.2,-.75,P.y+(b.r-.5)*.6));
  vec2 q=(P.xy-vec2(-3.,-36.))/vec2(17.,9.); float d=length(q)+(a.r-.5)*.5+(b.r-.5)*.16; float pipe=abs(P.x+3.+sin(P.y*.22)*2.2)/(1.1+(b.r-.5)*1.6+smoothstep(-20.,-27.,P.y)*3.); pipe=mix(9.,pipe,smoothstep(-13.,-16.,P.y)*step(-34.,P.y)); float k=min(d,pipe); 
  float fl=tn(P.xy*.05+vec2(uT*.012,-uT*.02)).r*.6+tn(P.xy*.16-vec2(0.,uT*.035)).r*.4; float in_=smoothstep(1.02,.94,k); vec3 mg=mix(vec3(.9,.09,.01),vec3(3.2,1.05,.10),smoothstep(.36,.60,fl)); mg=mix(mg,vec3(4.6,2.7,.6),smoothstep(.56,.70,fl)); mg*=.92+.1*sin(uT*2.+P.x*.2); c=mix(c,vec3(.02),smoothstep(1.35,1.05,k)*.7); em+=mg*in_; c*=1.-in_; em+=vec3(.8,.14,.01)*exp(-max(k-1.,0.)*4.5)*(1.-in_)*.55*(.5+b.r); n=normalize(n+vec3(b.r-.5,a.r-.5,0)*.8); }
 else if(m==9){ float s=tn(vec2(vL.x*.75+vL.z*.75,vL.y*.12)).a; c*=.5+.9*s; }
 else if(m==10){ vec2 q=vec2(abs(n.x)>.5?vL.z:vL.x,vL.y)*2.6; vec2 f=fract(q)-.5; float r=length(f); float an=atan(f.y,f.x); float sp=sin(an*1.+r*26.); c=vC; c=mix(c,vec3(.80,.74,.62),smoothstep(.2,.5,sp)*step(r,.42)); c=mix(c,vec3(.02),step(.44,max(abs(f.x),abs(f.y)))); c=mix(c,vC*.75,smoothstep(20.,60.,far)); }
 else if(m==11){ float k=tn(vL.xy*.6+vL.z*.4).r; em+=mix(vec3(.5,.05,.0),vec3(5.,1.7,.2),smoothstep(.42,.62,k))*vC.r; c=vec3(.03); }
 else if(m==14){ c=texture(uSign,vC.xy/max(vS*0.+1.,1.)).rgb; }
 vec3 r=lit(c,n,P,wr,ao)+em; o=vec4(fog(r,P),1.); }`;

export const VS_GR = `in vec3 aP; in vec4 iP,iR; uniform mat4 uVP; uniform float uT; uniform vec4 uFeet[8]; uniform vec3 uCamP; out vec3 vW; out float vH,vR; out vec3 vN;
void main(){ float h=aP.y; float c=cos(iR.x),s=sin(iR.x); float w=sin(uT*1.9+iP.x*.8+iP.z*.5)*.09+sin(uT*3.1+iP.x*2.)*.03; vec3 b=vec3(c*aP.x,0,s*aP.x)*(.7+.3*iP.w); float L=(iR.y+w)*h*h; vec3 p=iP.xyz+b+vec3(-s*L+w*h*h,h*iP.w,c*L)*vec3(1.);
 float k=1.; for(int i=0;i<8;i++){ float d=length(iP.xz-uFeet[i].xy); k=min(k,mix(.10,1.,smoothstep(uFeet[i].z*.75,uFeet[i].z*1.35,d))); } k*=smoothstep(1.2,4.2,length(iP.xyz-uCamP)); p.y=iP.y+(p.y-iP.y)*k; vW=p; vH=h; vR=iR.z; vN=normalize(vec3(-s*.5,1.,c*.5)); gl_Position=uVP*vec4(p,1.); }`;
export const FS_GR = `in vec3 vW,vN; in float vH,vR; out vec4 o; ${NOI}${LIGHT} uniform float uAsh,uSnow,uDry;
void main(){ vec3 a=mix(vec3(.018,.075,.006),mix(vec3(.13,.34,.028),vec3(.36,.52,.07),vR),vH*vH*.6+vH*.4); a=mix(a,mix(vec3(.12,.08,.02),vec3(.62,.46,.17),vH)*(.7+.5*vR),uDry); a=mix(a,vec3(.33,.32,.31)*(.5+.6*vH),uAsh*.9); a=mix(a,vec3(.7,.76,.85),uSnow*vH*.6); vec3 r=lit(a,vN,vW,.5,.35+.65*vH); r+=a*uSunC*vH*.22*max(0.,dot(normalize(vW-uEye),uSun)); o=vec4(fog(r,vW),1.); }`;

export const FS_WA = `in vec3 vW,vN,vC,vL; flat in float vM; in float vS; out vec4 o; ${NOI}${LIGHT} uniform sampler2D uRefl; uniform vec2 uRes; uniform float uT,uCalm; uniform vec3 uDeep,uShal,uSkyR;
void main(){ vec2 p=vW.xz; float d=vC.r*40.; float dist=length(vW-uEye); vec2 w=(tn(p*.021+vec2(uT*.004,uT*.003)).rg-.5)+(tn(p*.083-vec2(uT*.010,-uT*.006)).rg-.5)*.6+(tn(p*.31+vec2(uT*.02,uT*.013)).rg-.5)*.4*smoothstep(90.,10.,dist);
 vec3 n=normalize(vec3(w.x*uCalm,1.,w.y*uCalm)); vec3 v=normalize(uEye-vW); float fr=.05+.95*pow(1.-max(dot(n,v),0.),4.2); fr=min(fr,.78);
 vec2 uv=gl_FragCoord.xy/uRes; vec3 rf=texture(uRefl,uv+vec2(w.x*.05,-abs(w.y)*.10)).rgb; vec3 b=mix(uShal,uDeep,smoothstep(0.,9.,d+w.x*3.)); b*=.85+.4*tn(p*.012).r; b*=mix(.62,1.,shadow(vW,vec3(0,1,0)));
 vec3 c=mix(b,rf,fr); vec3 h=normalize(v+uSun); c+=uSunC*pow(max(dot(n,h),0.),420.)*2.2; float sp=smoothstep(.66,.74,tn(p*.13+w*.15).r)*smoothstep(260.,30.,dist); c+=uSkyR*sp*.05; float fo=smoothstep(.9,.1,d+(tn(p*.12+uT*.01).r-.5)*1.4); c=mix(c,vec3(.8,.88,.9)*(uAmbU+uSunC*.4),fo*.55); o=vec4(fog(c,vW),1.); }`;

export const VS_F = `out vec2 vU; void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); vU=p; gl_Position=vec4(p*2.-1.,.99999,1.); }`;
export const FS_SKY = `in vec2 vU; out vec4 o; ${NOI} uniform mat4 uIVP; uniform vec3 uEye,uZen,uHor,uSun,uSunC; uniform float uDisc,uCeil,uT,uFlash; uniform vec3 uCeA,uCeB;
void main(){ vec4 q=uIVP*vec4(vU*2.-1.,1.,1.); vec3 d=normalize(q.xyz/q.w-uEye); float h=max(d.y,0.); vec3 c=mix(uHor,uZen,pow(h,.52)); float s=max(dot(d,uSun),0.); c+=uSunC*(pow(s,8.)*.10+pow(s,90.)*.25+smoothstep(.9993,.9997,s)*6.*uDisc);
 if(uCeil>0.){ vec2 p=d.xz/(h+.16); vec2 q1=vec2(tn(p*.05+uT*.0012).r,tn(p*.05+.4-uT*.001).r); float a=tn(p*.075+q1*.22).r*.6+tn(p*.21+q1*.3).g*.28+tn(p*.5).r*.12; vec3 e=mix(uCeA,uCeB,smoothstep(.36,.66,a)); e+=uCeB*uFlash*smoothstep(.5,.7,a)*3.; c=mix(c,e,uCeil*smoothstep(-.02,.16,h)); }
 o=vec4(c,1.); }`;

export const VS_CARD = `in vec3 aP; uniform mat4 uVP; uniform vec3 uO,uX; uniform vec4 uQ; out vec2 vU; out vec3 vW; void main(){ vU=vec2(aP.x,1.-aP.y); vec3 w=uO+uX*((aP.x-.5)*uQ.x)+vec3(0,1,0)*(aP.y*uQ.y-uQ.z); vW=w; gl_Position=uVP*vec4(w,1.); }`;
export const FS_CARD = `in vec2 vU; in vec3 vW; out vec4 o; ${NOI}${LIGHT} uniform sampler2D uTex; uniform vec3 uTint,uRim; uniform vec2 uRimD; uniform float uA;
void main(){ vec4 t=texture(uTex,vU); if(t.a<.04) discard; vec3 c=t.rgb/t.a; vec2 q=vec2(.0035,.0035); float e=texture(uTex,vU+uRimD*vec2(.010,.0075)).a; float rim=clamp(t.a-e,0.,1.); float side=clamp(dot((vU-.5)*vec2(1.,-.6),-uRimD)*1.6+.25,0.,1.); c=c*(uTint+uRim*side*.55)+uRim*rim*.42; c=mix(c,fog(c,vW),.8); if(uA<1.&&hash(gl_FragCoord.xy)>uA) discard; o=vec4(c,t.a); }`;
export const FS_CSH = `in vec2 vU; in vec3 vW; uniform sampler2D uTex; void main(){ if(texture(uTex,vU).a<.5) discard; }`;

// awan/asap dipanggang sekali saat mulai (raymarch gumpalan SDF)
export const FS_BAKE = `in vec2 vU; out vec4 o; ${NOI}
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);} float H(float n){return fract(sin(n*91.7)*4373.5);}
float D(vec3 p,float id){ float d=9.; bool w=id<4.; for(int i=0;i<7;i++){ float f=float(i)+id*9.; vec3 c=w?vec3((float(i)-3.)*.21+(H(f)-.5)*.1,-.16+(1.-abs(float(i)-3.)/3.6)*.22*(.5+H(f+2.)),(H(f+3.)-.5)*.2):vec3(H(f)-.5,H(f+1.)-.5,H(f+2.)-.5)*.5; float r=w?.13+.13*(1.-abs(float(i)-3.)/4.)*(.6+.8*H(f+5.)):.2+.14*H(f+4.); d=sm(d,length(p-c)-r,.09); }
 vec3 q=p*.62+id*.37; float n=texture(uN3,q).r*.62+texture(uN3,q*2.1).r*.27+texture(uN3,q*4.4).r*.11; d-=(n-.42)*.20; if(w) d=max(d,-(p.y+.27)); return d; }
void main(){ vec2 g=vU*vec2(4.,2.); float id=floor(g.x)+floor(g.y)*4.; vec2 u=(fract(g)-.5)*2.; vec3 r=vec3(u*vec2(1.,1.),1.4),L=normalize(vec3(-.5,.75,.55)); r=vec3(u.x*.92,u.y*.92,1.2); if(id<4.) r.xy*=vec2(1.42,.78); float a=0.,mn=1.; vec3 p=r; for(int i=0;i<60;i++){ float d=D(p,id); mn=min(mn,d); if(d<.003){a=1.;break;} p.z-=max(d*.6,.004); if(p.z<-1.) break; }
 float al=a>0.?1.:smoothstep(.045,.0,mn); if(al<=0.){o=vec4(0);return;} vec2 e=vec2(.02,0); vec3 n=normalize(vec3(D(p+e.xyy,id)-D(p-e.xyy,id),D(p+e.yxy,id)-D(p-e.yxy,id),D(p+e.yyx,id)-D(p-e.yyx,id)));
 float sh=1.; vec3 s=p+n*.03; for(int i=0;i<9;i++){ s+=L*.055; sh=min(sh,smoothstep(-.06,.05,D(s,id))+.15); } float ao=clamp(D(p+n*.12,id)/.10,0.,1.); float li=clamp(dot(n,L)*.6+.4,0.,1.)*mix(.35,1.,sh); o=vec4(li,ao,n.x*.5+.5,al); }`;

export const VS_SP = `in vec3 aP; in vec4 iP,iR; uniform mat4 uVP; uniform vec3 uRt,uUp; out vec2 vU; out vec3 vW; void main(){ vec2 e=(aP.xy-.5)*2.; vU=e; float c=cos(iR.x),s=sin(iR.x); vec2 r=vec2(e.x*c-e.y*s,e.x*s+e.y*c); vec3 w=iP.xyz+(uRt*r.x*iR.y+uUp*r.y)*iP.w; vW=w; gl_Position=uVP*vec4(w,1.); }`;
export const FS_SP = `in vec2 vU; in vec3 vW; out vec4 o; ${NOI} uniform sampler2D uAt,uDep; uniform vec3 uLc,uSc,uEye,uFog; uniform vec4 uSp; /*jenis,sel,alfa,fase*/ uniform vec2 uRes; uniform vec4 uPr; uniform float uUseD,uFogD,uT;
void main(){ int k=int(uSp.x+.5); vec3 c; float a; float vis=1.; if(uUseD>.5){ float z=texture(uDep,gl_FragCoord.xy/uRes).r; float zl=uPr.x/(uPr.y-z*2.+1.), zf=uPr.x/(uPr.y-gl_FragCoord.z*2.+1.); vis=clamp((zl-zf)/uPr.z,0.,1.); if(vis<=0.) discard; }
 if(k==0){ vec2 g=vU*.5+.5; vec4 t=texture(uAt,(g*.98+.01+vec2(mod(uSp.y,4.),floor(uSp.y/4.)))/vec2(4.,2.)); a=t.a*uSp.z*vis; c=mix(uSc,uLc,smoothstep(.12,.8,t.r)); c*=.72+.28*t.g; float d=length(vW-uEye); c=mix(c,uFog,(1.-exp(-d*uFogD))*.75); o=vec4(c*a,a); return; }
 if(k==1){ vec2 p=vU; float y=p.y*.5+.5; float n=tn(vec2(p.x*.18+uSp.w,y*.22-uT*.55)).r-.5; p.x+=n*1.1*y; float w=(1.-y)*.62*smoothstep(0.,.12,y)+.02; float f=smoothstep(w,w*.35,abs(p.x))*smoothstep(1.,.5,y+n*.5); c=mix(vec3(2.6,.35,.03),vec3(4.,2.2,.5),smoothstep(.25,.9,f*(1.2-y))); a=f*uSp.z*vis; o=vec4(c*a,a*.55); return; }
 float r=length(vU); if(k==2){ a=pow(max(0.,1.-r),2.2)*uSp.z*vis; o=vec4(uLc*a,0.); return; }
 if(k==3){ vec2 p=vU*vec2(1.,1.9); a=smoothstep(1.,.8,length(p)+abs(p.x)*.25)*uSp.z*vis; o=vec4(uLc*(vU.y>0.?1.:.7)*a,a); return; }
 if(k==4){ a=smoothstep(1.,.35,r)*uSp.z*vis; o=vec4(uLc*a,a); return; }
 a=smoothstep(1.,.2,r)*uSp.z; o=vec4(0.,0.,0.,a); }`;

// Letusan: raymarch permukaan gumpalan abu (kolom + payung + awan panas)
export const FS_PL = `in vec2 vU; layout(location=0) out vec4 o; layout(location=1) out vec4 oD; ${NOI} uniform mat4 uIVP; uniform vec3 uEye,uSun,uSunC,uAmbU,uAmbD,uFog,uFwd; uniform float uFogD,uT,uHeat,uFlash; uniform vec3 uV; uniform vec4 uP; /*H,Rkolom,Rpayung,Rsurge*/ uniform sampler2D uDep; uniform vec4 uPr;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
float G(vec3 q){ float H=uP.x,h=clamp(q.y/H,0.,1.); float r=mix(uP.y*.62,uP.y*1.25,pow(h,1.5))+uP.y*.5*exp(-h*12.); q.x-=h*h*H*.05; float d=max(length(q.xz)-r,max(q.y-H,-q.y-22.));
 if(uP.z>1.){ vec3 c=q-vec3(0.,H,0.),e=vec3(uP.z,uP.z*.30,uP.z); d=sm(d,(length(c/e)-1.)*e.y,uP.y*.7); vec3 c2=q-vec3(0.,H*.63,0.),e2=vec3(uP.z*.44,uP.z*.13,uP.z*.44); d=sm(d,(length(c2/e2)-1.)*e2.y,uP.y*.5); vec3 c3=q-vec3(0.,H+uP.z*.22,0.); d=sm(d,length(c3)-uP.z*.36,uP.z*.2); }
 if(uP.w>1.){ vec3 c=q-vec3(0.,-uP.w*.26-6.,0.); vec3 e=vec3(uP.w,uP.w*.36+14.,uP.w); d=sm(d,(length(c/e)-1.)*e.y,22.); } return d; }
float nz; float M(vec3 p){ vec3 q=p-uV; float d=G(q); float A=uP.y*.62; if(d>A*1.3) return d-A*.55; float a=.12*sin(q.y*.02+uT*.3); float s=1./(uP.y*3.1); vec3 u=vec3(q.x*cos(a)-q.z*sin(a),q.y-uT*uP.y*.55,q.x*sin(a)+q.z*cos(a))*s; float n=texture(uN3,u*.8).r*.70+texture(uN3,u*1.9+.3).r*.23+texture(uN3,u*4.3+.1).r*.07; nz=n; return d-(n-.40)*A*1.5; }
void main(){ o=vec4(0);oD=vec4(1e5,0,0,1); vec4 q=uIVP*vec4(vU*2.-1.,1.,1.); vec3 rd=normalize(q.xyz/q.w-uEye); float z=texture(uDep,vU).r; float cz=dot(rd,uFwd); float tm=uPr.x/(uPr.y-z*2.+1.)/cz; if(z>=.99999) tm=2500.;
 vec3 oc=uEye-uV-vec3(0.,uP.x*.5,0.); float R=max(uP.x*.5+uP.z*.7,max(uP.z,uP.w))*1.16+14.; float b=dot(oc,rd),cc=dot(oc,oc)-R*R,ds=b*b-cc; if(ds<0.) return; float t=max(-b-sqrt(ds),0.),te=min(-b+sqrt(ds),tm); float hit=0.; float dm=1e4,tb=t; for(int i=0;i<84;i++){ if(t>te) break; float d=M(uEye+rd*t); if(d<.25+t*.0006){hit=1.;break;} if(d<dm){dm=d;tb=t;} t+=max(d*.62,.35); }
 float al=hit; if(hit<.5){ al=smoothstep(uP.y*.10,0.,dm)*.85; if(al<=0.||tb>te) return; t=tb; }
 vec3 p=uEye+rd*t; float c0=M(p),n0=nz; vec2 e=vec2(uP.y*.05,0); vec3 n=normalize(vec3(M(p+e.xyy)-c0,M(p+e.yxy)-c0,M(p+e.yyx)-c0)+1e-5); vec3 q2=p-uV; float h=clamp(q2.y/uP.x,0.,1.2);
 float gs=clamp(G(q2+uSun*uP.y*.8)/(uP.y*.6)+.35,0.,1.); float nl=clamp(dot(n,uSun)*.62+.38,0.,1.); float li=smoothstep(.22,.92,nl); li=li*li*mix(.15,1.25,gs)*1.5; float cv=smoothstep(.26,.78,n0);
 vec3 alb=mix(vec3(.045,.036,.036),vec3(.30,.26,.24),cv); alb=mix(alb,alb*vec3(1.05,1.02,1.),h); vec3 c=alb*(uSunC*li*.80+mix(uAmbD,uAmbU,n.y*.5+.5)*(.10+1.25*cv*cv)*(.75+.5*nl));
 float ht=uHeat*(exp(-max(q2.y,0.)/(uP.y*2.6))+.10*exp(-max(q2.y,0.)/(uP.x*.6))); float glow=pow(1.-cv,1.6)*1.4+pow(max(0.,.5-n0)*2.,2.); c+=mix(vec3(2.6,.32,.03),vec3(5.,2.1,.35),clamp(ht*1.2-.3,0.,1.))*glow*ht*1.7; c+=vec3(1.,.28,.06)*uHeat*max(0.,-n.y)*exp(-max(q2.y,0.)/(uP.x*.5))*.30; c+=vec3(.75,.8,1.4)*uFlash*(1.-cv)*smoothstep(.35,.8,h)*2.;
 c=mix(c,uFog,(1.-exp(-t*uFogD))*.16); o=vec4(c*al,al); oD=vec4(t*cz,0,0,1); }`;
export const FS_PLC = `in vec2 vU; out vec4 o; uniform sampler2D uTex,uD,uDep; uniform vec4 uPr; void main(){ vec4 c=texture(uTex,vU); float d=texture(uD,vU).r; float z=texture(uDep,vU).r; float zl=z>=.99999?1e5:uPr.x/(uPr.y-z*2.+1.); if(d>zl+.5&&c.a>0.) c*=0.; o=c; }`;

export const FS_BL = `in vec2 vU; out vec4 o; uniform sampler2D uTex; uniform vec2 uD; uniform float uTh; void main(){ vec3 c=vec3(0); float W=0.; for(int i=-6;i<=6;i++){ float w=exp(-float(i*i)/14.); vec3 s=min(texture(uTex,vU+uD*float(i)).rgb,vec3(12.)); if(uTh>0.) s=max(s-uTh,0.); c+=s*w; W+=w; } o=vec4(c/W,1.); }`;
export const FS_AO = `in vec2 vU; out vec4 o; uniform sampler2D uDep; uniform vec4 uPr; uniform vec2 uRes; float Z(vec2 u){ return uPr.x/(uPr.y-texture(uDep,u).r*2.+1.); } void main(){ float z=Z(vU); float fd=smoothstep(70.,25.,z); if(fd<=0.){o=vec4(1);return;} float r=clamp(uPr.w*.55/z,2./uRes.x,.09); float a=0.,j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5)*6.28; for(int i=0;i<12;i++){ float f=(float(i)+.5)/12.,t=float(i)*2.4+j; vec2 d=vec2(cos(t),sin(t)*.5625)*r*sqrt(f); float z1=Z(vU+d),z2=Z(vU-d); float k=(z-z1)+(z-z2); float R=.5; a+=smoothstep(.03*z*.12+.02,R*.5,k)*smoothstep(R*5.,R*1.5,max(z-z1,z-z2)); } o=vec4(1.-a/12.*.95*fd); }`;
export const FS_DOF = `in vec2 vU; out vec4 o; uniform sampler2D uTex,uDep; uniform vec4 uPr; uniform vec2 uRes; uniform float uFoc,uCi; float C(vec2 u){ float z=uPr.x/(uPr.y-texture(uDep,u).r*2.+1.); return clamp((1.-uFoc/max(z,.1))*uCi,-uCi*.9,uCi); }
void main(){ float c0=abs(C(vU)); vec3 a=min(texture(uTex,vU).rgb,vec3(6.)); float W=1.; for(int i=0;i<40;i++){ float f=float(i),r=sqrt((f+.5)/40.),t=f*2.39996; float R=max(c0,uCi*.35); vec2 u=vU+vec2(cos(t),sin(t))*r*R/uRes; float c=C(u); float ok=smoothstep(r*R-1.5,r*R+.5,abs(c)+.5); a+=min(texture(uTex,u).rgb,vec3(6.))*ok; W+=ok; } o=vec4(a/W,c0); }`;
export const FS_POST = `in vec2 vU; out vec4 o; uniform sampler2D uTex,uBl,uAO,uDof,uDep; uniform float uExp,uSat,uVig,uFl,uCi,uFoc,uBloom,uCon; uniform vec3 uGain; uniform vec4 uPr; uniform vec2 uRes;
void main(){ vec3 c=texture(uTex,vU).rgb; float ao=0.; for(int i=0;i<4;i++) ao+=texture(uAO,vU+(vec2(i&1,i>>1)-.5)*3./uRes).r*.25; c*=mix(vec3(.42,.40,.50),vec3(1.),ao);
 if(uCi>.4){ vec4 d=texture(uDof,vU); float z=uPr.x/(uPr.y-texture(uDep,vU).r*2.+1.); float k=clamp(abs(1.-uFoc/max(z,.1))*uCi*.5,0.,1.); c=mix(c,d.rgb,smoothstep(.15,.8,k)); }
 c+=texture(uBl,vU).rgb*uBloom; c*=uExp*uGain; float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,uSat),0.);
 c=c*(1.+c*.12)/(1.+c*.62)*1.12; /* bahu lembut, hitam tetap pekat */ c=min(pow(c,vec3(1./2.2)),1.); c=mix(c,c*c*(3.-2.*c),uCon); vec2 q=vU-.5; c*=1.-uVig*dot(q,q)*1.5; c=mix(c,vec3(1.,.97,.9),uFl); o=vec4(c+(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.,1.); }`;
