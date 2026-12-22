/* Phone dive: circuit board, processor, wiring, one transistor cut open, silicon atoms. Everything is modelled from published typical sizes. */
WORLDS.phone = {
  name: 'A phone', hint: 'to an atom in a transistor', end: 6.6e-10, target: GROUND.phone,
  stops: [
    [.7, 'The phone', 'It is showing this same zoom. We are heading through the glass.'],
    [.085, 'Under the screen', 'The screen is lifted off. The black square in the middle is the processor, the chip that runs the phone.'],
    [.014, 'The processor', 'A sliver of silicon about 1 cm wide, with roughly 20 billion transistors. Each patch does a different job.'],
    [3e-4, 'Power lines', 'The top layers of copper spread power across the chip. Layers fade away as we pass through them.'],
    [1.2e-5, 'Wiring', 'About a dozen layers of copper, each finer than the one above and running across it. They link the transistors together.'],
    [6e-7, 'Transistors, cut open', 'We have sliced the front away. Upright gates repeat every 48 nm, about 2,000 times thinner than a hair.'],
    [1.1e-7, 'One transistor', 'Three thin silicon sheets run through a metal gate. The gate lets current through the sheets or blocks it: that is a 1 or a 0.'],
    [1.8e-8, 'A silicon sheet', 'Only 5 nm thick, about 10 times as thick as one repeat of the crystal. Thin layers of insulator keep the gate from touching it.'],
    [3.4e-9, 'Silicon crystal', 'Every atom holds on to four neighbours, in the same pattern all the way through. Colours are a guide, not what you would see.'],
    [8e-10, 'A silicon atom', '14 electrons around a tiny nucleus. The outer four make the bonds that hold the crystal together.']],
  tilt: [[2.4, .34], [1.5, .16], [.6, .10], [-.4, .16], [-1.0, .10], [-1.9, .50], [-3.2, .42], [-4.6, .62], [-5.8, .60], [-6.5, .95], [-7.6, 1.22], [-9.3, 1.38]],
  spin: [[-.5, -1.6], [-1.5, -1.75], [-3, -2.15], [-5, -1.95], [-6.3, -1.95], [-7.4, -1.72], [-9.3, -1.45]],
  glsl: { chip: `
in vec2 uv; out vec4 O; uniform vec2 uRes,uJit; uniform vec3 uRo,uX,uY,uZ; uniform float uD,uTan,uSeed,uAp;
const vec3 KEY=normalize(vec3(-.55,.62,.62)); float px;
// cut a rectangle again and again: gives a plausible circuit board or chip floor plan. Returns distance to the edge, a random id, and the size of the piece.
vec4 plan(vec2 p,vec2 lo,vec2 hi,int n,uint s){ uint id=s; for(int i=0;i<n;i++){ vec2 w=hi-lo; float r=float(pcg(id))/4294967295.; if(i>2&&float(pcg(id+9u))/4294967295.<.16) break; float k=mix(.28,.72,r); bool vx=w.x>w.y; float c=vx?lo.x+w.x*k:lo.y+w.y*k; bool a=(vx?p.x:p.y)<c; if(vx){ if(a) hi.x=c; else lo.x=c; } else { if(a) hi.y=c; else lo.y=c; } id=pcg(id*2u+(a?1u:7u)); } vec2 e=min(p-lo,hi-p); return vec4(min(e.x,e.y),float(id)/4294967295.,hi-lo); }
vec3 env(vec3 r){ float k=smoothstep(.55,1.,dot(r,KEY)); float b=smoothstep(.02,.0,abs(fract(r.x*1.3+.2)-.5)-.16)*smoothstep(.1,.6,r.z); return vec3(.05,.07,.10)+vec3(1.25,1.18,1.05)*k*k*1.6+vec3(.35,.45,.60)*b*.55+vec3(.10,.13,.18)*smoothstep(-.2,1.,r.z); }
float hsh(float a,float b){ return h1(ivec2(int(a*8191.),int(b*8191.)),77u); }
// phone internals, metres
float board(vec2 p,out vec4 c,out float kind){ kind=0.; c=vec4(1,0,1,1); vec2 q=abs(p-vec2(.0,.0)); if(max(q.x-.0355,q.y-.0745)>0.){ kind=9.; return -.004; } if(max(q.x-.0344,q.y-.0734)>0.){ kind=8.; return .0006; }
  if(p.y<-.0125&&p.x>-.030&&p.x<.0305&&p.y>-.060){ vec2 b=min(p-vec2(-.030,-.060),vec2(.0305,-.0125)-p); float e=min(b.x,b.y); c=vec4(e,0,1,1); kind=1.; return .0012*smoothstep(0.,.0012,e); }
  vec2 m=p-vec2(.0205,.052); if(max(abs(m.x),abs(m.y))<.0135){ kind=2.; c=vec4(length(m-vec2(0.,.0055)),length(m+vec2(0.,.0065)),0,0); return min(c.x,c.y)<.0056?.0022:.0016; }
  vec2 k=abs(p); if(max(k.x,k.y)<.0072){ kind=3.; c=vec4(.0072-max(k.x,k.y),0,0,0); return .0010; }
  if(max(k.x,k.y)<.0085){ kind=0.; c=vec4(.0004,.5,0,0); return 0.; }
  c=plan(p,vec2(-.034,-.0125),vec2(.034,.073),5,31u); if(p.y<-.0125) c=plan(p,vec2(-.034,-.073),vec2(.034,-.060),4,45u); float a=c.y; if(min(c.z,c.w)<.004||a<.30){ kind=5.; return 0.; } kind=a<.62?4.:6.; float e=c.x-.0007; return e>0.?(a<.62?.0011:.0009)*smoothstep(0.,.00012,e):0.; }
vec3 boardCol(vec3 ro,vec3 rd,float lid){ float t=(ro.z-.0024)/-rd.z,t1=(ro.z+.0002)/-rd.z,st=(t1-t)/36.; vec4 c; float k,h; t+=st*uSeed; vec3 p; for(int i=0;i<36;i++){ p=ro+rd*t; h=board(p.xy,c,k); if(p.z<h) break; t+=st; } float lo=t-st,hi=t; for(int i=0;i<5;i++){ t=.5*(lo+hi); p=ro+rd*t; h=board(p.xy,c,k); if(p.z<h) hi=t; else lo=t; } p=ro+rd*hi; h=board(p.xy,c,k); if(k==9.) return vec3(.010,.012,.014);
  vec4 cc; float kk; float e=max(px*hi,4e-5); float hx=board(p.xy+vec2(e,0),cc,kk),hy=board(p.xy+vec2(0,e),cc,kk); vec3 N=normalize(vec3(clamp(vec2(h-hx,h-hy)/e,-3.,3.),1.)); float sh=1.; for(int i=1;i<=8;i++){ float d=.0045*float(i*i)/64.; sh=min(sh,1.-clamp((board(p.xy+KEY.xy*d,cc,kk)-p.z-KEY.z*d)/(.0001+d*.12),0.,1.)); }
  vec3 al=vec3(.02),sp=vec3(.04); float gl=30.; vec3 R=reflect(rd,N);
  if(k==8.){ sp=vec3(.6,.62,.66); al=vec3(.05); } else if(k==1.){ al=vec3(.018,.019,.022)*(1.+.2*vnoise(p.xy*900.,501u)); vec2 q=p.xy-vec2(0.,-.036); al+=vec3(.55)*step(abs(q.x),.012)*step(abs(fract(q.y*260.)-.5),.14)*step(abs(q.y),.010)*step(.35,h1(ivec2(floor(q*vec2(900.,260.))),502u)); sp=vec3(.05); }
  else if(k==2.){ float r=min(c.x,c.y); al=vec3(.02); sp=r<.0056?mix(vec3(.02,.03,.06),vec3(.35),smoothstep(.0044,.0050,r)*smoothstep(.0056,.0052,r)):vec3(.10); if(r<.004) sp+=vec3(.10,.05,.20)*smoothstep(.004,.002,r); }
  else if(k==4.){ sp=vec3(.62,.62,.60)*(.8+.25*vnoise(p.xy*vec2(4000.,300.),503u)); al=vec3(.06); float e2=abs(c.x-.0016); sp*=mix(1.,.65,smoothstep(.00016,.00004,e2)); vec2 g=fract(p.xy/.0016)-.5; al*=1.-.0*g.x; }
  else if(k==6.){ al=vec3(.016,.016,.018); sp=vec3(.045); if(c.x>.0016) al+=vec3(.12)*step(.55,h1(ivec2(floor(p.xy*vec2(2600.,1400.))),504u))*step(abs(fract(p.y*350.)-.5),.2)*smoothstep(.0011,.0014,abs(c.x)); }
  else if(k==3.){ al=mix(vec3(.013,.013,.015),vec3(.020),.5+.5*vnoise(p.xy*3000.,505u)); vec2 q=p.xy; float tx=step(abs(q.x),.0040)*(step(abs(q.y-.0022),.0007)+step(abs(q.y-.0003),.0004)+step(abs(q.y+.0012),.0004)); al+=vec3(.20)*tx*step(.4,h1(ivec2(floor(q*vec2(2300.,2300.))),506u)); al+=vec3(.2)*smoothstep(.0004,.0003,length(q-vec2(-.0056,-.0056))); sp=vec3(.05); }
  else { al=vec3(.012,.050,.040); vec2 g=p.xy/.00042; float tr=step(.5,h1(ivec2(floor(vec2(g.x*.25,g.y))),507u)); al=mix(al,vec3(.030,.095,.070),tr*step(abs(fract(g.y)-.5),.22)); vec2 q=p.xy/.0013; vec2 f=fract(q)-.5; float ch=h1(ivec2(floor(q)),508u); if(ch>.42){ vec2 b=abs(ch>.7?f:f.yx); if(b.x<.36&&b.y<.20){ al=b.x>.22?vec3(.42,.42,.42):ch>.85?vec3(.16,.11,.07):vec3(.02); sp=b.x>.22?vec3(.4):vec3(.04); } } }
  float kd=max(dot(N,KEY),0.)*sh; return al*(vec3(3.,2.8,2.5)*kd+vec3(.35,.42,.5))+sp*env(R)*(.35+.65*sh); }
// one layer of copper lines. axis: which way they run. Returns hit distance, colour through n and side
const float CUP=.5;
bool present(vec2 u,float P,int k,out float br){ float w=floor(u.x/P+.5); float L=P*(9.+14.*hsh(w*.013,float(k)*.1+.01)); float v=u.y/L+hsh(w*.017,float(k)*.1+.02)*7.; float s=floor(v); br=min(fract(v),1.-fract(v))*L; if(w==0.&&k>4) return true; return hsh(w*.0071+s*.131,float(k)*.1+.05)>.16&&br>P*.35; }
bool wires(vec3 ro,vec3 rd,int k,float P,float z0,float th,out float t,out vec3 N,out vec2 wu){ bool ax=(k&1)==0; vec2 o=ax?ro.xy:ro.yx,d=ax?rd.xy:rd.yx; float ta=(ro.z-z0-th)/-rd.z,tb=(ro.z-z0)/-rd.z; if(tb<0.) return false; ta=max(ta,0.); vec2 u=o+d*ta; float f=u.x/P,c=floor(f+.5),x=(f-c)*2.; float br; N=vec3(0,0,1); wu=u; if(abs(x)<CUP&&present(u,P,k,br)){ t=ta; return true; }
  float sg=d.x>0.?1.:-1.; for(int i=0;i<3;i++){ float e=(c-sg*CUP*.5)*P; float te=(e-o.x)/d.x; if(te>ta){ if(te>tb) return false; vec2 q=o+d*te; vec2 m=vec2(c*P,q.y); if(present(m,P,k,br)){ t=te; N=ax?vec3(-sg,0,0):vec3(0,-sg,0); wu=q; return true; } } c+=sg; } return false; }
float Pk(int k){ return 42e-6*pow(.372,float(k)); }
void main(){ px=2.*uTan/uRes.y; vec2 n=(uv*2.-1.)+uJit*2./uRes; n.x*=uRes.x/uRes.y; vec3 rd=normalize(uZ+uTan*(n.x*uX+n.y*uY)),ro=uRo; vec3 col=vec3(0); float td=(ro.z)/-rd.z,dist=td; if(rd.z>-.02){ O=vec4(vec3(.01),1.); return; }
  float wb=smoothstep(.022,.034,uD); if(wb>0.) col=boardCol(ro,rd,1.);
  if(wb<1.){ vec3 p=ro+rd*td; float foot=px*td; vec3 R=reflect(rd,vec3(0,0,1)); vec3 c=vec3(0); float R1=max(abs(p.x),abs(p.y));
    vec4 a=plan(p.xy,vec2(-.0052,-.0050),vec2(.0051,.0052),9,611u),b=plan(p.xy,vec2(-.0052,-.0050),vec2(.0051,.0052),5,611u); float ho=a.y; vec3 hue=.5+.5*cos(6.283*(vec3(0.,.33,.67)+ho*.85+R.x*1.4+R.y*.9+.1)); vec3 base=mix(vec3(.20,.15,.12),hue*vec3(.30,.24,.32)+.04,.55)*(.55+.7*b.y); float edge=smoothstep(0.,max(foot,1.6e-5),a.x-1.2e-5); base*=mix(.30,1.,edge); float arr=.5+.5*sin(p.x*(9e4+4e4*ho)); arr*=.5+.5*sin(p.y*(7e4+5e4*ho)); base*=mix(1.,.72+.55*arr,smoothstep(6e-5,1.4e-5,foot)); 
    vec2 g=p.xy/1.5e-4; vec2 gf=fract(g)-.5; float pad=smoothstep(.24,.21,length(gf)); vec3 die=base*(.65+1.5*env(R)); die=mix(die,vec3(.72,.60,.42)*(.25+1.2*env(normalize(R+vec3(gf*1.6,0.)))),pad*.85*smoothstep(4e-5,8e-6,foot)*smoothstep(6e-4,1.8e-3,uD)); if(R1>.00515) die=vec3(.020,.032,.030)*(1.+.3*vnoise(p.xy*4e3,612u)); 
    // copper, from the top layer down; layers much bigger than the view have been passed and fade
    vec3 acc=vec3(0); float left=1.,z=0.; dist=td; float dd=0.; bool any=false; float depth=1.; vec3 lp=vec3(0); 
    for(int k=0;k<8;k++){ float P=Pk(k); float w=smoothstep(.62,.30,P/uD)*smoothstep(1.1e-3,2.6e-4,uD); if(w<=0.) continue; float fine=smoothstep(.55,.16,px*td/P); if(fine<=0.) break; float zb=1.55*P-1.55*Pk(7),th=.62*P; float t; vec3 N; vec2 wu; if(!wires(ro,rd,k,P,zb,th,t,N,wu)) continue; vec3 q=ro+rd*t;
      float s=1.; if(k>0){ float P2=Pk(k-1),w2=smoothstep(.62,.30,P2/uD); vec3 o=q+KEY*((1.55*P2-1.55*Pk(7)-q.z)/KEY.z); bool ax=((k-1)&1)==0; vec2 u=ax?o.xy:o.yx; float b2; float x=abs(u.x/P2-floor(u.x/P2+.5))*2.; if(x<CUP&&present(u,P2,k-1,b2)) s=1.-.68*w2; }
      vec2 W=wu/P; float gr=vnoise(W*vec2(9.,5.),621u+uint(k))+.6*vnoise(W*vec2(31.,23.),622u); N=normalize(N+.055*vec3(gr,vnoise(W*8.+3.,623u),0.)); vec3 r=reflect(rd,N); float kd=max(dot(N,KEY),0.); vec3 cu=mix(vec3(.88,.36,.15),vec3(.90,.46,.23),.5*float(k&1)); float eg=1.; if(N.z>.7){ float x=abs(wu.x/P-floor(wu.x/P+.5))*2.; eg=mix(.72,1.,smoothstep(CUP,CUP-.10,x)); eg+=.7*smoothstep(.06,.0,abs(x-CUP+.05)); } else eg=.34+.5*clamp((q.z-zb)/th,0.,1.);
      vec3 cc=cu*(env(r)*.95*mix(.40,1.,s)+vec3(1.05,1.,.92)*kd*s*.26+.03)*eg; acc+=left*w*fine*cc*depth; if(!any&&w>.5){ any=true; dist=t; } left*=1.-w*fine; depth*=mix(1.,.80,w); if(left<.02) break; }
    vec3 floor_=mix(die,vec3(.030,.034,.050)+base*.10,smoothstep(5e-4,6e-5,uD)); c=acc+left*floor_; float lid=smoothstep(.0135,.021,uD); if(lid>0.&&R1<.0072) c=mix(c,vec3(.02)+vec3(.05)*env(R),lid); col=mix(c,col,wb); }
  float coc=uAp*(dist-uD)/max(dist,1e-12); O=vec4(min(max(col,0.),40.),clamp(coc,-1.,1.)); }`,
  fin: `
in vec2 uv; out vec4 O; uniform vec2 uRes,uJit; uniform vec3 uNm,uX,uY,uZ; uniform float uD,uTan,uSeed,uAp; uniform int uZero;
const vec3 KEY=normalize(vec3(-.55,-.62,.66)); float px,nm;
float bx(vec3 p,vec3 b,float r){ vec3 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r; }
// nanometres. Gates stand along y and repeat every 48 along x. Everything in front of y=0 has been sliced away.
vec2 parts(vec3 p){ float ix=floor(p.x/48.+.5); vec3 q=p; q.x-=48.*ix; float iy=floor(p.y/96.+.5); vec3 r=q; r.y-=96.*iy; vec2 o=vec2(1e3,0.);
  float g=bx(q-vec3(0,0,6.),vec3(5.4,1e3,34.),1.); vec3 sq=r; float zi=clamp(floor(sq.z/15.+.5),-1.,1.); sq.z-=15.*zi; float sh=bx(sq,vec3(25.,12.5,2.5),.7),ox=bx(sq,vec3(9.,13.3,3.3),.9),hk=bx(sq,vec3(5.6,15.,5.0),1.);
  float gm=max(g,-ox); float hkS=max(hk,-ox); if(gm<o.x) o=vec2(gm,1.); if(hkS<o.x+.02) o=vec2(min(hkS,o.x),2.); float oxS=max(max(ox,-sh),abs(q.x)-5.6); if(oxS<o.x+.02) o=vec2(min(oxS,o.x),3.);
  float sp=max(bx(q-vec3(0,0,6.),vec3(8.4,1e3,33.),.8),-min(g+.0,sh)); sp=max(sp,-bx(q-vec3(0,0,6.),vec3(5.4,1e3,40.),0.)); if(sp<o.x) o=vec2(sp,4.); if(sh<o.x) o=vec2(sh,5.);
  vec3 e=r; e.x=abs(e.x)-24.; float fc=(abs(e.y)+abs(fract((e.z+7.5)/15.)-.5)*9.-20.)*.70; float sd=max(bx(e-vec3(0,0,-2.),vec3(14.6,21.,24.),2.),fc); if(sd<o.x) o=vec2(sd,mod(iy,2.)==0.?6.:7.);
  float ct=bx(e-vec3(0,0,34.),vec3(8.5-.03*(e.z-20.),24.,14.),1.5); if(ct<o.x) o=vec2(ct,8.);
  float si=bx(r-vec3(0,0,-137.),vec3(1e3,13.5,110.),1.); if(si<o.x) o=vec2(si,9.); float st=max(p.z+31.,-si); st=min(st,p.z+190.); if(st<o.x) o=vec2(st,10.); return o; }
vec2 scene(vec3 p){ vec2 o=parts(p); float cut=-p.y; if(cut>o.x) o.x=cut; return o; }
float dst(vec3 p){ return max(parts(p).x,-p.y); }
void main(){ px=2.*uTan/uRes.y; nm=uD*1e9; vec2 n=(uv*2.-1.)+uJit*2./uRes; n.x*=uRes.x/uRes.y; vec3 rd=normalize(uZ+uTan*(n.x*uX+n.y*uY)),ro=uNm; float t=0.; { float a=rd.z<0.?(48.-ro.z)/rd.z:0.; if(ro.z>48.) t=max(t,a); if(rd.y>0.&&ro.y<0.) t=max(t,-ro.y/rd.y); }
  vec2 m=vec2(0); bool hit=false; float far=nm*9.+600.; for(int i=0;i<110;i++){ m=scene(ro+rd*t); if(m.x<max(px*t*.5,.004)){ hit=true; break; } t+=m.x*.8; if(t>far) break; }
  vec3 bg=mix(vec3(.012,.016,.028),vec3(.035,.045,.075),smoothstep(-.6,.9,uv.y*2.-1.)); vec3 col=bg; if(hit){ vec3 p=ro+rd*t; float e=max(px*t,.02); vec3 N=vec3(0); float ao=1.,sh=1.; for(int i=uZero;i<19;i++){ vec3 o; if(i<4) o=.5773*(2.*vec3(((i+3)>>1)&1,(i>>1)&1,i&1)-1.)*e; else if(i<9){ float h=.05*nm*float((i-3)*(i-3))/25.; o=N*h; } else { float h=.35*nm*float((i-8)*(i-8))/100.; o=N*e*2.+KEY*h; } float v=dst(p+o); if(i<4) N+=o*v; else if(i<9){ float h=length(o); ao-=max(h-v,0.)/h*.17; } else { float h=length(o); sh=min(sh,smoothstep(-.2,1.,v/(h*.10+.05))); } if(i==3) N=normalize(N); }
    bool cutf=p.y<e*1.5&&N.y<-.7; if(cutf) N=vec3(0,-1,0); ao=clamp(ao,.2,1.); int k=int(m.y+.5); vec3 al=vec3(.3); float mt=0.; if(k==1){ al=vec3(.42,.36,.62); mt=.55; } else if(k==2) al=vec3(.12,.62,.60); else if(k==3) al=vec3(.72,.86,.95); else if(k==4) al=vec3(.18,.26,.36); else if(k==5) al=vec3(.98,.52,.14); else if(k==6) al=vec3(.66,.20,.18); else if(k==7) al=vec3(.16,.36,.70); else if(k==8){ al=vec3(.72,.72,.70); mt=.8; } else if(k==9) al=vec3(.62,.36,.13); else al=vec3(.14,.17,.23);
    vec3 gp=p; float grain=vnoise(gp.xz*.9+gp.y*.7,701u)*.5+vnoise(gp.xz*3.1+gp.yx*2.3,702u)*.5; if(k==1||k==8){ vec3 v=voro(p.xz*.16+p.y*.05,703u,.95); al*=.82+.36*v.y; al*=mix(.8,1.,smoothstep(0.,.08,v.x)); } al*=al*mix(vec3(1.),vec3(1.15),al)*(1.+.10*grain); if(k==5||k==9){ float la=.5+.5*sin(p.x*11.57)*sin(p.z*11.57); al*=1.+.35*(la-.5)*smoothstep(.10,.03,px*t); }
    float kd=max(dot(N,KEY),0.); vec3 H=normalize(KEY-rd); float sp=pow(max(dot(N,H),0.),mt>.3?26.:60.); vec3 R=reflect(rd,N); float fr=pow(1.-max(dot(N,-rd),0.),4.); vec3 en=mix(vec3(.05,.06,.09),vec3(.75,.80,.9),smoothstep(-.1,.9,R.z)*smoothstep(-.6,.5,-R.y)); col=al*(vec3(2.7,2.55,2.35)*kd*sh*.8*(1.-.45*mt)+vec3(.30,.35,.44)*ao*(.7+.3*N.z))+mix(vec3(.04),al,mt)*(en*(.35+.8*mt)*ao+sp*sh*1.6)+vec3(.25,.3,.4)*fr*.25*ao; if(cutf) col=mix(col,al*(vec3(1.55,1.5,1.42)*sh+.42*ao),.35); 
    float fog=1.-exp(-max(t-nm*1.25,0.)/(nm*4.)); col=mix(col,bg*1.5,fog*.9); }
  float coc=uAp*(t-nm)/max(t,1e-6)*.7; O=vec4(min(max(col,0.),40.),clamp(hit?coc:1.,-1.,1.)); }` },
  compile() { return [this.P = program('chip', null, this.glsl), this.F = program('fin', null, this.glsl)]; },
  build() { // the sheet's crystal seen end on, with glassy insulator and metal above and below. Nanometres.
    const a = .5431, s = Math.SQRT1_2, r = rng(17), si = [], hero = [], bonds = [], glass = [], C = [.86, .50, .16], put = (l, p, R, c, al) => l.push(...p, R, ...c.map(v => Math.min(1, v)), al), cell = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]], pts = [];
    for (let i = -28; i <= 28; i++) for (let j = -28; j <= 28; j++) for (let k = -5; k <= 5; k++) for (const b of cell) for (const o of [0, .25]) { const X = (i + b[0] + o) * a, Y = (j + b[1] + o) * a, z = (k + b[2] + o) * a, x = (X + Y) * s, y = (Y - X) * s; if (Math.abs(x) > 13 || y < -.01 || y > 3.3 || z < -2.55 || z > 2.45) continue; pts.push([x, y, z]); }
    const near = pts.filter(p => Math.hypot(...p) < 4.2); for (const p of pts) { const d = Math.hypot(...p), v = .86 + .28 * r(); put(d < .3 ? hero : si, p, .117 * (d < 4 ? 1 : 1.35), C.map(c => c * v), d < .3 ? 1 : .8); }
    for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) { const d = Math.hypot(...near[i].map((v, k) => v - near[j][k])); if (d < .25) for (let k = 0; k < 7; k++) { const f = (k + 1) / 8; put(bonds, near[i].map((v, m) => v + (near[j][m] - v) * f), .038, [.62, .40, .18], .8); } }
    const grid = new Map(), key = p => p.map(v => Math.floor(v / .24)).join(), ok = (p, m) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) for (const q of grid.get(key([p[0] + i * .24, p[1] + j * .24, p[2] + k * .24])) || []) if (Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) < m) return false; const h = key(p); grid.has(h) ? grid.get(h).push(p) : grid.set(h, [p]); return true; };
    for (const p of pts) ok(p, 0); for (let t = 0; t < 100000; t++) { const z = 2.62 + r() * 4.6, p = [(r() * 2 - 1) * 13, r() * 2.2, z * (r() < .5 ? 1 : -1)]; if (!ok(p, z < 3.3 ? .19 : .22)) continue; const v = .8 + .35 * r(), q = r(); z < 3.3 ? put(glass, p, q < .34 ? .15 : .13, (q < .34 ? [.55, .50, .34] : [.60, .16, .12]).map(c => c * v), .8) : z < 5.0 ? put(glass, p, q < .36 ? .19 : .13, (q < .36 ? [.10, .50, .52] : [.60, .16, .12]).map(c => c * v), .8) : put(glass, p, .17, [.40, .36, .62].map(c => c * v), .8); }
    this.sets = { si: box(si), hero: box(hero), bonds: box(bonds), glass: box(glass) }; const c20 = near.sort((p, q) => Math.hypot(...p) - Math.hypot(...q)).slice(0, 20); this.cloud = [c20.flatMap((p, i) => [...p, i ? 1.0 : 1.25]), c20.flatMap((p, i) => i ? [.95, .42, .10, 1] : [1, .74, .30, 1])];
  }
};
{ const W = WORLDS.phone; W.layers = [
  { in: [.17, .10], draw: (to, x) => { const p = W.P; x.eye(p); gl.uniform3fv(p.u('uRo'), x.c.dir.map(v => v * x.d)); draw(p, to.f, x.w, x.h); return to; } },
  { in: [1.5e-6, 8.5e-7], draw: (to, x) => { const p = W.F; x.eye(p); gl.uniform3fv(p.u('uNm'), x.c.dir.map(v => v * x.d * 1e9)); draw(p, to.f, x.w, x.h); return to; } },
  { in: [2.6e-8, 1.5e-8], draw: (to, x) => atoms(to, x, { deep: [.010, .014, .024], keep: 1, cloud: W.cloud, go: (go, up) => { const stick = 1 - up(3.2, 7), ball = 1.75 - 1.05 * stick; go('glass', 1.0); go('si', ball * .95); go('hero', ball * .95 * up(.85, 1.6)); go('bonds', stick * up(.85, 1.6)); }, sets: W.sets }) }]; }
