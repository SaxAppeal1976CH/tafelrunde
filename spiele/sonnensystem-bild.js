// 3D-Darstellung des Sonnensystems (WebGL2, ohne Fremdbibliothek): Himmel mit Milchstrasse, Sonne, Planeten mit Lufthülle, Ringe, Bahnen, Linien, Schatten.
(function () {
'use strict';
const PFAD = 'planeten/';
const V3 = '#version 300 es\nprecision highp float;\n';
const KARTE = `uniform float uK; uniform float uS0; uniform vec3 uMitte;
vec3 karte(vec3 p){ float r=length(p); return r<1e-6?vec3(0.):p/r*55.*pow(r/30.07,uK); }`;
const RAUSCH = `float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float rau(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float wol(vec3 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*rau(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s;}`;
const VOLL = V3 + `out vec2 vU; void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,.99999,1.);}`;

// einmal gemalte Milchstrasse (galaktische Länge/Breite), mit echtem Sternstaub aus dem Himmelsbild
const MILCH_F = V3 + RAUSCH + `in vec2 vU; out vec4 o;
void main(){ float l=(vU.x-.5)*6.2831853,b=(.5-vU.y)*3.14159265; vec3 d=vec3(cos(b)*cos(l),cos(b)*sin(l),sin(b));
 float ml=cos(l)*.5+.5, gross=wol(d*2.2+3.), fein=wol(d*7.+vec3(1.3)), b2=b+.05*(gross-.5)+.02*sin(l*2.+1.);
 float br=mix(.10,.21,pow(ml,2.)); float band=exp(-pow(abs(b2)/br,1.45)); float bauch=exp(-(l*l/.16+b2*b2/.035));
 float wolke=smoothstep(.28,.78,gross*.55+fein*.5);
 float hell=band*(.25+.95*wolke)*(.34+.8*pow(ml,1.6))+bauch*.85;
 float st=wol(d*vec3(5.,5.,11.)+vec3(9.)), st2=wol(d*13.+vec3(4.));
 float riss=smoothstep(.47,.66,st*.72+st2*.3)*exp(-pow(abs(b2+.018*sin(l*3.))/mix(.05,.085,ml),2.))*smoothstep(-.1,.75,ml+.25);
 riss=max(riss,smoothstep(.55,.72,st)*exp(-pow(abs(b2)/.15,2.))*.6);
 hell*=1.-.9*riss;
 vec3 warm=vec3(1.,.80,.58), kalt=vec3(.60,.72,1.), f=mix(kalt,warm,clamp(pow(ml,2.5)*.85+bauch*.5,0.,1.));
 f=mix(f,vec3(.95,.52,.38),riss*.55);
 vec3 c=f*hell*.86;
 float neb=smoothstep(.60,.86,wol(d*8.+vec3(20.)))*exp(-pow(b2/.07,2.)); c+=vec3(.72,.24,.36)*neb*.11*(1.-riss);
 c+=vec3(.10,.07,.16)*smoothstep(.45,.8,wol(d*1.6+vec3(31.)))*.10;
 float mx=max(c.r,max(c.g,c.b)); c*=.46*(1.-exp(-mx*2.1))/max(mx,1e-4); c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.25),0.); c+=(h31(vec3(gl_FragCoord.xy,3.))-.5)/255.; o=vec4(c,1.); }`;
const HIMMEL_F = V3 + `in vec2 vU; out vec4 o; uniform sampler2D uT; uniform mat3 uG; uniform vec3 uR,uU,uF; uniform float uM;
void main(){ vec2 p=vU*2.-1.; vec3 d=normalize(uF+uR*p.x+uU*p.y),g=d*uG; vec2 uv=vec2(atan(g.y,g.x)/6.2831853+.5,acos(clamp(g.z,-1.,1.))/3.14159265);
 vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5);
 vec3 c=textureGrad(uT,uv,dx,dy).rgb*uM*1.05; float s=.5+.5*d.z; c+=mix(vec3(.010,.011,.026),vec3(.014,.017,.036),s);
 o=vec4(c,1.); }`;
const STERN_V = V3 + `layout(location=0) in vec4 aP; layout(location=1) in vec3 aF; uniform mat4 uVP; uniform vec3 uAuge; uniform float uPx,uA; out vec3 vF;
void main(){ gl_Position=uVP*vec4(uAuge+aP.xyz*100.,1.); gl_Position.z=gl_Position.w*.9999; gl_PointSize=max(1.4,aP.w)*uPx; vF=aF*uA*min(1.,aP.w/1.4); }`;
const PUNKT_F = V3 + `in vec3 vF; out vec4 o; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*3.2)*smoothstep(1.,.75,d); o=vec4(vF*a,0.); }`;
// Kleinplaneten: Bahn direkt auf der Grafikkarte
const STEIN_V = V3 + KARTE + `layout(location=0) in vec4 aE; layout(location=1) in vec2 aX; uniform mat4 uVP; uniform float uJ,uPx,uA; out vec3 vF;
void main(){ float M=aE.w+6.2831853*fract(uJ/pow(aE.x,1.5)/1.); float nu=M+2.*aE.y*sin(M); float r=aE.x*(1.-aE.y*cos(M)); vec3 p=vec3(cos(nu),sin(nu),sin(nu+aX.x)*aE.z)*r;
 gl_Position=uVP*vec4(karte(p)-uMitte,1.); gl_PointSize=uPx*aX.y; vF=vec3(.85,.74,.6)*uA*(.35+.65*fract(aX.x*7.)); }`;
const FLAECHE_V = V3 + `uniform mat4 uVP; uniform vec3 uC,uE1,uE2; uniform float uH; out vec3 vW; out vec2 vQ;
void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; vQ=p; vW=uC+(uE1*p.x+uE2*p.y)*uH; gl_Position=uVP*vec4(vW,1.); }`;
const KOPF = `in vec3 vW; in vec2 vQ; out vec4 o; uniform mat4 uVP; uniform vec3 uAuge,uC; uniform float uRad,uPlatt; uniform mat3 uB; uniform vec3 uSonne;
vec3 ro,rd,su; float k; `;
const KOERPER_F = V3 + RAUSCH + KOPF + `uniform sampler2D uT,uNacht,uWolk,uRing; uniform int uArt; uniform float uHatRing,uRelief,uZeit,uSatt,uDrehW; uniform vec3 uTon,uLuft; uniform float uLuftS; uniform vec3 uSchC; uniform vec4 uSchN; uniform float uBlut,uGrund;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 hol(sampler2D t,vec2 uv,vec2 dx,vec2 dy){return textureGrad(t,uv,dx,dy).rgb;}
vec4 ring(float r,float s){ float u=(r-1.217)/1.105; if(u<=0.||u>=1.) return vec4(0.); vec4 c=textureGrad(uRing,vec2(u,.5),vec2(s/1.105,0.),vec2(0.)); c.rgb=lin(c.rgb)*1.9; return c; }
void main(){ rd=normalize(vW-uAuge); ro=(uAuge-uC)/uRad; k=1./(1.-uPlatt);
 vec3 a=ro*uB,d=rd*uB; su=uSonne*uB; vec3 q=vec3(1.,1.,k),oq=a*q,dq=d*q; float A=dot(dq,dq),Bq=dot(oq,dq),tca=-Bq/A; float nah=length(oq+dq*tca); float disc=Bq*Bq-A*(dot(oq,oq)-1.);
 float t=(-Bq-sqrt(max(disc,0.)))/A; float fw=max(fwidth(nah),1e-5); float deck=clamp((1.-nah)/fw+.5,0.,1.); if(tca<0.) deck=0.;
 vec3 P=a+d*t,e=normalize(P*q),n=normalize(P*q*q); vec2 uv=vec2(atan(e.y,e.x)/6.2831853+.5,acos(clamp(e.z,-1.,1.))/3.14159265);
 vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5); float mu=max(dot(n,-d),0.); vec3 c=vec3(0.);
 if(deck>0.){
  if(uArt==3){ vec3 w=vec3(wol(e*5.+uZeit*.05),wol(e*5.+vec3(4.)-uZeit*.05),0.)-.45; vec2 u2=uv+w.xy*.012;
    float l=dot(textureGrad(uT,u2,dx,dy).rgb,vec3(.45,.42,.13)); float g=wol(e*22.+vec3(uZeit*.10,0.,-uZeit*.08)); l=l*.85+g*.35-.06;
    c=mix(vec3(.62,.10,.008),vec3(1.5,.52,.07),smoothstep(.12,.55,l)); c=mix(c,vec3(2.1,1.35,.55),smoothstep(.45,.95,l)); float rnd=pow(mu,.62); c*=mix(vec3(.46,.24,.10),vec3(1.16,1.12,1.06),rnd); c+=vec3(1.,.30,.04)*pow(1.-mu,4.)*.35; }
  else {
   vec3 tag=hol(uT,uv,dx,dy); vec3 nn=n;
   if(uRelief>0.){ vec3 gx=vec3(.35,.4,.25); float s=1./2048.; float l0=dot(hol(uT,uv-vec2(s,0.),dx,dy),gx),l1=dot(hol(uT,uv+vec2(s,0.),dx,dy),gx),m0=dot(hol(uT,uv-vec2(0.,s*2.),dx,dy),gx),m1=dot(hol(uT,uv+vec2(0.,s*2.),dx,dy),gx);
     vec3 ost=normalize(vec3(-e.y,e.x,1e-5)),nord=cross(e,ost); nn=normalize(n-uRelief*((l1-l0)*ost-(m1-m0)*nord)); }
   float nl=dot(nn,su),ng=dot(n,su); float licht=smoothstep(-.06,.10,ng)*max(nl,0.)*1.0+smoothstep(-.02,.25,ng)*.06;
   vec3 f=lin(tag); float gr=dot(f,vec3(.3,.59,.11)); f=mix(vec3(gr),f,uSatt)*uTon;
   if(uArt==1){ vec2 uw=uv+vec2(uDrehW,0.); float w=textureGrad(uWolk,uw,dx,dy).r; float ws=textureGrad(uWolk,uw+vec2(dot(su,normalize(vec3(-e.y,e.x,1e-5))),-su.z)*.0035,dx,dy).r; w=smoothstep(.08,.95,w);
     float meer=smoothstep(.02,.16,tag.b-tag.r); f=mix(f*1.25,vec3(.012,.055,.16)+f*.35,meer*.85); f*=1.-.55*smoothstep(.1,.9,ws)*(1.-w); f=mix(f,vec3(.93,.95,1.),w*.94);
     vec3 hh=normalize(su-d); float gl=pow(max(dot(n,hh),0.),160.)*.50+pow(max(dot(n,hh),0.),22.)*.07; c=f*licht*1.55+vec3(1.,.86,.66)*gl*meer*(1.-w)*smoothstep(0.,.2,ng);
     vec3 na=max(hol(uNacht,uv,dx,dy)-vec3(.035,.04,.085),0.); c+=lin(na*1.35)*vec3(1.5,1.12,.62)*3.2*smoothstep(.06,-.14,ng)*(1.-w*.8);
     c+=vec3(.60,.22,.07)*exp(-pow((ng-.02)/.055,2.))*.016; }
   else { if(uHatRing>.5&&uHatRing<1.5){ float s=e.z; f*=.88+.085*sin(s*12.+.5)+.04*sin(s*29.); f=mix(f,f*1.3+vec3(.05,.055,.05),smoothstep(.3,.9,s)*.85); } c=f*licht*(uHatRing>.5&&uHatRing<1.5?1.28:1.6); if(uArt==2) c*=.40+.66*pow(mu,.5); }
   if(uHatRing>0.){ float s=-P.z/su.z; if(s>0.&&uHatRing>1.5){ vec3 r=P+su*s; float ra=ring(length(r.xy),.01).a; c*=1.-.82*ra*smoothstep(-.05,.15,ng); } float rs=dot(uAuge-uC,uB[2])*su.z; if(uHatRing>1.5) c+=gr*vec3(.7,.8,1.)*.004*smoothstep(.2,-.3,ng)*step(0.,rs); }
   if(uLuftS>0.){ float r=pow(1.-mu,2.6); c+=uLuft*r*smoothstep(-.18,.55,ng)*uLuftS; c=mix(c,uLuft*.5*smoothstep(-.1,.5,ng),.10*uLuftS*r); }
   if(uSchN.w>0.){ vec3 pw=uB*P; vec3 v=pw-uSchC; float ab=length(v-uSchN.xyz*dot(v,uSchN.xyz)); if(uBlut>0.){ float kern=smoothstep(uSchN.w+.03,uSchN.w-.05,ab*1.); float halb=smoothstep(uBlut,uSchN.w,ab); c*=1.-.55*halb; c=mix(c,f*vec3(.85,.16,.05)*(.25+.75*max(nl,0.))*(.55+.9*smoothstep(0.,uSchN.w,ab)),kern); }
     else if(dot(pw,uSchN.xyz)<0.){ float h=smoothstep(.56,.0,ab); c*=1.-.62*h; c*=1.-.96*smoothstep(uSchN.w+.02,uSchN.w*.45,ab); } }
   c+=mix(f,vec3(gr)*vec3(.55,.72,1.05),.85*smoothstep(.05,.01,uGrund))*uGrund; }
 }
 vec4 pl=vec4(c*deck,deck); vec4 ri=vec4(0.); float tr=-1.;
 if(uHatRing>0.){ tr=-a.z/d.z; if(tr>0.){ vec3 r=a+d*tr; float l=length(r.xy),s=fwidth(l); vec4 g;
    if(uHatRing>1.5) g=ring(l,s); else { float b=max(s*.8,.004); g=vec4(vec3(.5,.56,.6),.5*clamp(1.-abs(l-2.0)/b,0.,1.)*min(1.,.012/b)+.16*clamp(1.-abs(l-1.87)/b,0.,1.)*min(1.,.008/b)+.12*clamp(1.-abs(l-1.75)/b,0.,1.)*min(1.,.008/b)); }
    if(g.a>0.){ float gleich=step(0.,a.z*su.z); float hell=mix(.34+.25*(1.-g.a),1.,gleich)*(.55+.45*sqrt(abs(su.z)+.15)); vec3 m=r*q,sq=su*q; float SA=dot(sq,sq),SB=dot(m,sq),SC=dot(m,m)-1.,sd=SB*SB-SA*SC; float im=SB<0.?smoothstep(-.02,.05,sd):0.; hell*=1.-.965*im*(1.-min(uGrund*4.5,.9));
      float wt=max(dot(-d,-su),0.); ri=vec4(g.rgb*uTon*hell*1.25,1.)*g.a; } } }
 bool vorn=tr>0.&&(deck<=0.||tr<t); vec4 z=vorn?ri+pl*(1.-ri.a):pl+ri*(1.-pl.a); if(z.a<.004) discard;
 vec3 x=z.rgb/z.a; x=uArt==3?1.-exp(-x*1.35):x/(1.+max(0.,max(x.r,max(x.g,x.b))-.8)*.55); o=vec4(pow(max(x,0.),vec3(1./2.2))*z.a,z.a);
 float td=deck>.5&&!vorn?t:(ri.a>.2?tr:t); vec4 cp=uVP*vec4(uAuge+rd*td*uRad,1.); bool fest=deck>.97||((vorn||deck<=0.)&&ri.a>.25); gl_FragDepth=fest?cp.z/cp.w*.5+.5:1.; }`;
// Leuchtender Saum der Lufthülle, ausserhalb der Scheibe
const DUNST_F = V3 + KOPF + `uniform vec3 uLuft; uniform float uHoehe,uLuftS;
void main(){ rd=normalize(vW-uAuge); ro=(uAuge-uC)/uRad; k=1./(1.-uPlatt); vec3 a=ro*uB,d=rd*uB; su=uSonne*uB; vec3 q=vec3(1.,1.,k),oq=a*q,dq=d*q; float tca=-dot(oq,dq)/dot(dq,dq); vec3 p=oq+dq*tca; float h=length(p)-1.; if(tca<0.||h<-.02) discard;
 float l=smoothstep(-.45,.6,dot(normalize(p),su)); float g=max(dot(d,su),0.); l=max(l,pow(g,6.)*.9); float fw=max(fwidth(h),1e-5),ho=max(uHoehe,fw*1.5); float s=(exp(-max(h,0.)/ho)*uHoehe/ho+.16*exp(-max(h,0.)/(uHoehe*3.6)))*smoothstep(1.,.62,length(vQ)); float innen=clamp(h/fw+.5,0.,1.);
 vec3 c=uLuft*s*l*uLuftS*innen; o=vec4(pow(c,vec3(1./2.2))*smoothstep(0.,.1,s),0.); }`;
const KORONA_F = V3 + RAUSCH + `in vec3 vW; in vec2 vQ; out vec4 o; uniform float uZeit,uAnteil,uKraft;
void main(){ float r=length(vQ); if(r>1.) discard; float s=r/uAnteil; float w=atan(vQ.y,vQ.x); vec3 p=vec3(cos(w)*1.6,sin(w)*1.6,uZeit*.05); float str=wol(p*2.2)*.7+wol(p*6.+vec3(0.,0.,r*2.))*.5;
 float rand=smoothstep(1.,.55,r); float kor=s>1.?pow(1./s,2.6-str*.9)*(.35+str*.9):1.; float gl=.24/(1.+s*s*.35); vec3 c=vec3(1.,.62,.26)*kor*.75+vec3(1.,.45,.16)*gl; c*=rand*uKraft*smoothstep(.93,1.02,s); o=vec4(1.-exp(-c*1.2),0.); }`;
// Linien: Band mit weichem Rand, p und q in Sonnenkoordinaten (AE) oder direkt in Bildkoordinaten
const LINIE_V = V3 + KARTE + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aQ; layout(location=2) in vec2 aX; uniform mat4 uVP; uniform vec2 uPix; uniform float uBreit,uRoh; out float vS,vT;
void main(){ vec4 a=uVP*vec4((uRoh>.5?aP:karte(aP))-uMitte,1.),b=uVP*vec4((uRoh>.5?aQ:karte(aQ))-uMitte,1.); float n=.02; vec4 p=a; if(a.w<n&&b.w>n) p=mix(a,b,(n-a.w)/(b.w-a.w)); if(b.w<n&&a.w>n) b=mix(b,a,(n-b.w)/(a.w-b.w));
 if(p.w<n){gl_Position=vec4(2.,2.,2.,1.);vS=0.;vT=0.;return;} vec2 s=(b.xy/max(b.w,n)-p.xy/p.w)*uPix; float l=length(s); s=l>1e-5?s/l:vec2(1.,0.); vec2 q=vec2(-s.y,s.x)*aX.x*(uBreit+1.)/uPix; p.xy+=q*p.w; p.z-=.00002*p.w; gl_Position=p; vS=aX.x; vT=aX.y; }`;
const LINIE_F = V3 + `in float vS,vT; out vec4 o; uniform vec4 uF; uniform float uBreit,uPhase,uSpur,uStrich,uZeit; uniform vec3 uLoch,uLochE;
void main(){ float a=clamp((1.-abs(vS))*(uBreit+1.)*.5,0.,1.); if(uLoch.z>0.){ vec2 q=gl_FragCoord.xy-uLoch.xy; q=vec2(dot(q,uLochE.xy)*uLochE.z,dot(q,vec2(-uLochE.y,uLochE.x))); a*=smoothstep(uLoch.z+.5,uLoch.z+3.,length(q)); } float h=uF.a; if(uSpur>0.){ float d=fract(uPhase-vT); h=uF.a*(.30+1.9*exp(-d*uSpur)); } if(uStrich>0.) h*=smoothstep(.0,.1,fract(vT*uStrich-uZeit*.6))*smoothstep(.62,.5,fract(vT*uStrich-uZeit*.6)); o=vec4(uF.rgb*a*h,0.); }`;
const GLANZ_F = V3 + `in vec3 vW; in vec2 vQ; out vec4 o; uniform vec3 uF; void main(){ float d=length(vQ); if(d>1.) discard; float a=exp(-d*d*9.)+.35*exp(-d*d*2.5)*(1.-d); o=vec4(mix(uF,vec3(1.),exp(-d*d*40.)*.6)*a,0.); }`;
const DREI_V = V3 + `layout(location=0) in vec3 aP; layout(location=1) in vec4 aF; uniform mat4 uVP; out vec4 vF; void main(){ vF=aF; gl_Position=uVP*vec4(aP,1.); }`;
const DREI_F = V3 + 'in vec4 vF; out vec4 o; void main(){ o=vec4(vF.rgb*vF.a,0.); }';

// Helle echte Sterne: Rektaszension (h), Deklination (°), Helligkeit, Farbe (B−V)
const STERNE = [[6.752, -16.72, -1.46, 0], [6.399, -52.7, -.74, .15], [14.66, -60.83, -.27, .71], [14.261, 19.18, -.05, 1.23], [18.616, 38.78, .03, 0], [5.278, 46, .08, .8], [5.242, -8.2, .13, -.03], [7.655, 5.22, .34, .42], [1.629, -57.24, .46, -.16], [5.919, 7.41, .5, 1.85],
  [14.064, -60.37, .61, -.23], [19.846, 8.87, .76, .22], [12.443, -63.1, .76, -.24], [4.599, 16.51, .86, 1.54], [16.49, -26.43, .96, 1.83], [13.42, -11.16, .97, -.23], [7.755, 28.03, 1.14, 1], [22.961, -29.62, 1.16, .09], [12.795, -59.69, 1.25, -.23], [20.69, 45.28, 1.25, .09],
  [10.139, 11.97, 1.39, -.11], [6.977, -28.97, 1.5, -.21], [7.577, 31.89, 1.58, .03], [17.56, -37.1, 1.62, -.22], [12.519, -57.11, 1.64, 1.59], [5.419, 6.35, 1.64, -.22], [5.438, 28.61, 1.65, -.13], [9.22, -69.72, 1.67, 0], [5.604, -1.2, 1.69, -.18], [5.679, -1.94, 1.74, -.21],
  [22.137, -46.96, 1.74, -.13], [12.9, 55.96, 1.77, -.02], [11.062, 61.75, 1.79, 1.07], [3.405, 49.86, 1.79, .48], [8.158, -47.34, 1.78, -.22], [18.403, -34.38, 1.85, -.03], [13.792, 49.31, 1.86, -.19], [7.14, -26.39, 1.84, .68], [5.992, 44.95, 1.9, .03], [17.622, -43, 1.87, .4],
  [6.629, 16.4, 1.93, 0], [20.427, -56.74, 1.94, -.2], [2.53, 89.26, 1.98, .6], [6.378, -17.96, 1.98, -.23], [9.46, -8.66, 1.98, 1.44], [2.12, 23.46, 2, 1.15], [10.333, 19.84, 2.28, 1.13], [.726, -17.99, 2.04, 1.02], [18.921, -26.3, 2.05, -.22], [5.796, -9.67, 2.06, -.17],
  [.14, 29.09, 2.06, -.11], [1.162, 35.62, 2.06, 1.58], [14.845, 74.16, 2.08, 1.47], [17.582, 12.56, 2.08, .15], [3.136, 40.96, 2.12, -.05], [11.818, 14.57, 2.14, .09], [20.37, 40.26, 2.2, .68], [15.578, 26.71, 2.23, -.02], [5.533, -.3, 2.23, -.22], [.675, 56.54, 2.23, 1.17],
  [13.399, 54.93, 2.27, .02], [17.944, 51.49, 2.23, 1.52], [.153, 59.15, 2.27, .34], [2.065, 42.33, 2.26, 1.37], [16.006, -22.62, 2.32, -.12], [11.031, 56.38, 2.37, -.02], [11.897, 53.69, 2.44, 0], [12.257, 57.03, 3.31, .08], [.945, 60.72, 2.47, -.15], [1.43, 60.24, 2.68, .13], [1.907, 63.67, 3.37, -.15],
  [21.736, 9.88, 2.39, 1.53], [23.063, 28.08, 2.42, 1.67], [23.079, 15.21, 2.49, -.04], [.22, 15.18, 2.83, -.23], [3.791, 24.11, 2.87, -.09], [16.092, -19.8, 2.62, -.07], [16.836, -34.29, 2.29, 1.15], [17.708, -39.03, 2.41, -.22], [19.512, 27.96, 3.08, 1.13], [19.75, 45.13, 2.87, -.03], [20.77, 33.97, 2.46, 1.03],
  [19.771, 10.61, 2.72, 1.52], [7.452, 8.29, 2.9, -.09], [7.335, 21.98, 3.53, .34], [7.068, 20.57, 3.79, .79], [5.586, 9.93, 3.54, -.18], [12.694, -1.45, 2.74, .36], [13.036, 10.96, 2.83, .94], [14.848, -16.04, 2.75, .15], [15.283, -9.38, 2.61, -.11], [22.096, -.32, 2.96, .98], [21.526, -5.57, 2.91, .83], [21.784, -16.13, 2.87, .29]];

const kreuz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], len = v => Math.hypot(v[0], v[1], v[2]), eins = v => { const l = len(v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const mal = (a, b) => { const r = new Float32Array(16); for (let c = 0; c < 4; c++) for (let z = 0; z < 4; z++) r[c * 4 + z] = a[z] * b[c * 4] + a[4 + z] * b[c * 4 + 1] + a[8 + z] * b[c * 4 + 2] + a[12 + z] * b[c * 4 + 3]; return r; };

function Bild(cv) {
  const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'}); if (!gl) return null;
  const H = window.Himmel, aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const prog = (v, f) => {
    const p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(([t, q]) => { const s = gl.createShader(t); gl.shaderSource(s, q); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('Shader: ' + gl.getShaderInfoLog(s)); gl.attachShader(p, s); });
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('Link: ' + gl.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return {p, set(o) { gl.useProgram(p); for (const k in o) { const x = u[k], v = o[k]; if (!x) continue;
      switch (x[1]) { case gl.FLOAT: gl.uniform1f(x[0], v); break; case gl.FLOAT_VEC2: gl.uniform2fv(x[0], v); break; case gl.FLOAT_VEC3: gl.uniform3fv(x[0], v); break; case gl.FLOAT_VEC4: gl.uniform4fv(x[0], v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(x[0], false, v); break; case gl.FLOAT_MAT3: gl.uniformMatrix3fv(x[0], false, v); break; default: gl.uniform1i(x[0], v); } } }};
  };
  const P = {milch: prog(VOLL, MILCH_F), himmel: prog(VOLL, HIMMEL_F), stern: prog(STERN_V, PUNKT_F), stein: prog(STEIN_V, PUNKT_F), koerper: prog(FLAECHE_V, KOERPER_F), dunst: prog(FLAECHE_V, DUNST_F), korona: prog(FLAECHE_V, KORONA_F), linie: prog(LINIE_V, LINIE_F), drei: prog(DREI_V, DREI_F), glanz: prog(FLAECHE_V, GLANZ_F)};
  const leerVao = gl.createVertexArray();

  // ---------- Bilder ----------
  const TEX = {};
  const einzel = f => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(f)); return t; };
  const grau = einzel([120, 120, 130, 255]), schwarz = einzel([0, 0, 0, 0]);
  function laden(name, datei) {
    return new Promise(ok => {
      const im = new Image(); im.onload = async () => {
        let q = im; try { q = await createImageBitmap(im, {premultiplyAlpha: 'none', colorSpaceConversion: 'none'}); } catch (e) { /* älterer Browser */ }
        const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q); gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, name === 'ring' ? gl.CLAMP_TO_EDGE : gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
        if (TEX[name]) gl.deleteTexture(TEX[name]); TEX[name] = t; if (q.close) q.close(); ok(true);
      }; im.onerror = () => ok(false); im.src = PFAD + datei;
    });
  }
  const fein = {}; // grosse Bilder erst beim Heranzoomen
  function scharf(name) { if (fein[name] || name === 'uranus' || name === 'neptun') return Promise.resolve(); fein[name] = true; return laden(name, name + '_4k.jpg'); }
  let milch = null;
  function milchMalen() {
    const w = Math.min(4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)), t = gl.createTexture(), fb = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, Math.log2(w) + 1, gl.RGBA8, w, w / 2);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.viewport(0, 0, w, w / 2); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(leerVao);
    P.milch.set({});
    gl.enable(gl.SCISSOR_TEST); for (let i = 0; i < 8; i++) { gl.scissor(w / 8 * i, 0, w / 8, w / 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.flush(); } gl.disable(gl.SCISSOR_TEST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindTexture(gl.TEXTURE_2D, t); gl.generateMipmap(gl.TEXTURE_2D); milch = t;
  }
  // galaktische Achsen in Ekliptik-Koordinaten (Zentrum, Nordpol)
  const RA = (h, d) => H.eklip([Math.cos(d * Math.PI / 180) * Math.cos(h * Math.PI / 12), Math.cos(d * Math.PI / 180) * Math.sin(h * Math.PI / 12), Math.sin(d * Math.PI / 180)]);
  const gz = eins(RA(17.7611, -28.936)), gp = eins(RA(12.8573, 27.128)), gy = kreuz(gp, gz), GAL = new Float32Array([...gz, ...gy, ...gp]);

  // ---------- Punkte ----------
  const zuf = (s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(20261220);
  const farbe = bv => { const t = Math.max(0, Math.min(1, (bv + .3) / 2)); return t < .35 ? [.68 + t * .9, .78 + t * .62, 1] : [1, 1 - (t - .35) * .62, 1 - (t - .35) * 1.25]; };
  const puffer = (liste, teile) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(liste), gl.STATIC_DRAW); const st = teile.reduce((a, c) => a + c, 0); let o = 0; teile.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st * 4, o * 4); o += n; }); gl.bindVertexArray(null); return {v, b, n: liste.length / st}; };
  const sl = [];
  for (const [h, d, m, bv] of STERNE) { const v = eins(RA(h, d)), s = 2.1 + Math.max(0, 3.4 - m) * 1.15, f = farbe(bv), q = Math.min(1.25, .62 + (3.4 - m) * .16); sl.push(...v, s * 1.5, ...f.map(x => x * q)); }
  for (let i = 0; i < 5200; i++) { let v; do { v = eins([zuf() * 2 - 1, zuf() * 2 - 1, zuf() * 2 - 1].map(x => x + 1e-6)); } while (zuf() > .42 + .58 * Math.exp(-Math.abs(v[0] * gp[0] + v[1] * gp[1] + v[2] * gp[2]) * 4)); const m = Math.pow(zuf(), 5), f = farbe(zuf() * 1.7 - .3); sl.push(...v, 1 + m * 2.6, ...f.map(x => x * (.16 + .6 * m + zuf() * .18))); }
  const sterne = puffer(sl, [4, 3]);
  const bl = []; for (let i = 0; i < 11000; i++) { let l; do { l = (zuf() * 2 - 1) * Math.PI; } while (zuf() > .30 + .70 * Math.pow(Math.cos(l) * .5 + .5, 1.6)); const b = (zuf() < .5 ? -1 : 1) * -Math.log(1 - zuf() * .995) * (.055 + .05 * Math.pow(Math.cos(l) * .5 + .5, 2)), cb = Math.cos(b), m = Math.pow(zuf(), 7), f = farbe(zuf() * 1.5 - .1);
    bl.push(...gz.map((x, j) => cb * Math.cos(l) * x + cb * Math.sin(l) * gy[j] + Math.sin(b) * gp[j]), 1 + m * 1.8, ...f.map(x => x * (.14 + .46 * m + zuf() * .22))); }
  const bandSterne = puffer(bl, [4, 3]);
  const al = []; for (let i = 0; i < 4200; i++) { let a; do { a = 2.06 + zuf() * 1.25; } while ([2.5, 2.82, 2.96].some(x => Math.abs(a - x) < .022) || zuf() > 1.15 - Math.abs(a - 2.65) * 1.1); al.push(a, zuf() * .16, (zuf() + zuf() - 1) * .22, zuf() * 6.2832, zuf() * 6.2832, 1.1 + Math.pow(zuf(), 6) * 2.2); }
  const steine = puffer(al, [4, 2]);

  // ---------- Linien ----------
  // pkt: Liste von [x,y,z]; Parameter 0..1 entlang der Linie
  function linie(pkt, dyn) {
    const r = [], n = pkt.length - 1; for (let i = 0; i <= n; i++) { const p = pkt[i], q = i < n ? pkt[i + 1] : pkt[i].map((x, j) => 2 * x - pkt[i - 1][j]); r.push(...p, ...q, -1, i / n, ...p, ...q, 1, i / n); }
    if (dyn) { gl.bindBuffer(gl.ARRAY_BUFFER, dyn.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(r), gl.DYNAMIC_DRAW); dyn.n = r.length / 8; return dyn; } return puffer(r, [3, 3, 2]);
  }
  const drei = puffer([0, 0, 0, 0, 0, 0, 0], [3, 4]);

  // ---------- Kamera ----------
  const S = {W: 1, H: 1, dpr: 1, vp: null, auge: [0, 0, 0], r: [1, 0, 0], u: [0, 0, 1], f: [0, 1, 0], tan: 1, asp: 1, ox: 0, oy: 0};
  function groesse() { const W = cv.clientWidth || innerWidth, Hh = cv.clientHeight || innerHeight; let d = Math.min(2, devicePixelRatio || 1); d = Math.min(d, Math.sqrt(3.4e6 / (W * Hh))); const w = Math.round(W * d), h = Math.round(Hh * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } Object.assign(S, {W, H: Hh, dpr: d, asp: W / Hh}); }
  // alles relativ zum Blickpunkt (0,0,0), damit nahe Planeten nicht zittern
  function kamera(dist, gier, nick, fov, ox, oy) {
    const cb = Math.cos(nick), a = [dist * cb * Math.cos(gier), dist * cb * Math.sin(gier), dist * Math.sin(nick)], f = eins(a.map(x => -x)), r = eins(kreuz(f, [0, 0, 1])), u = kreuz(r, f), t = Math.tan(fov / 2), n = dist * .012, w = Math.max(dist * 6, 420);
    const pr = new Float32Array([1 / t / S.asp, 0, 0, 0, 0, 1 / t, 0, 0, -ox, -oy, -(w + n) / (w - n), -1, 0, 0, -2 * w * n / (w - n), 0]);
    const vw = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * a[0] + r[1] * a[1] + r[2] * a[2]), -(u[0] * a[0] + u[1] * a[1] + u[2] * a[2]), f[0] * a[0] + f[1] * a[1] + f[2] * a[2], 1]);
    Object.assign(S, {auge: a, f, r, u, tan: t, ox, oy, vp: mal(pr, vw)});
  }
  function aufBild(p) { const m = S.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return {x: ((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * S.W, y: (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * S.H, w, px: S.H / 2 / S.tan / w}; }

  // ---------- Zeichnen ----------
  const tex = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };
  function anfang(milchS) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clearColor(.008, .009, .022, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(leerVao);
    const q = (v, s) => v.map(x => x * s), f = S.f.map((x, i) => x - S.r[i] * 0); tex(0, milch || schwarz);
    P.himmel.set({uT: 0, uG: GAL, uM: milchS, uF: f.map((x, i) => x + S.r[i] * S.ox * -S.tan * S.asp + S.u[i] * S.oy * -S.tan), uR: q(S.r, S.tan * S.asp), uU: q(S.u, S.tan)}); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(sterne.v); P.stern.set({uVP: S.vp, uAuge: S.auge, uPx: S.dpr * Math.max(1, Math.min(1.5, S.H / 900)), uA: 1}); gl.drawArrays(gl.POINTS, 0, sterne.n);
    if (milchS > .01) { gl.bindVertexArray(bandSterne.v); P.stern.set({uA: milchS}); gl.drawArrays(gl.POINTS, 0, bandSterne.n); }
  }
  const flaeche = (C, h) => { const f = eins(C.map((x, i) => x - S.auge[i])), r = eins(kreuz(f, S.u)), u = kreuz(r, f); return {uVP: S.vp, uAuge: S.auge, uC: C, uE1: r, uE2: u, uH: h}; };
  const weit = (R, ext, C) => { const d = len(C.map((x, i) => x - S.auge[i])), v = R * ext / d; return R * ext / Math.sqrt(Math.max(.04, 1 - v * v)); };
  function korona(C, R, zeit, kraft) { gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(leerVao); const a = 9; P.korona.set(Object.assign(flaeche(C, R * a), {uZeit: zeit, uAnteil: 1 / a, uKraft: kraft})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  // o: {C, R, name, art, platt, achsen, sonne, ton, satt, relief, luft, luftS, hoehe, ring, wolke, schatten}
  function koerper(o, zeit) {
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(leerVao);
    tex(0, TEX[o.name] || grau); tex(1, TEX.erde_nacht || schwarz); tex(2, TEX.erde_wolken || schwarz); tex(3, TEX.ring || schwarz); const s = o.schatten;
    const B = new Float32Array([...o.achsen[0], ...o.achsen[1], ...o.achsen[2]]), b = {uRad: o.R, uPlatt: o.platt || 0, uB: B, uSonne: o.sonne};
    P.koerper.set(Object.assign(flaeche(o.C, weit(o.R, o.ring ? (o.ring > 1.5 ? 2.36 : 2.05) : 1.02, o.C)), b, {uT: 0, uNacht: 1, uWolk: 2, uRing: 3, uArt: o.art || 0, uHatRing: o.ring || 0, uRelief: o.relief || 0, uZeit: zeit, uSatt: o.satt == null ? 1 : o.satt, uTon: o.ton || [1, 1, 1], uLuft: o.luft || [0, 0, 0], uLuftS: o.luftS || 0, uDrehW: o.wolke || 0,
      uSchC: s ? s.c : [0, 0, 0], uSchN: s ? [...s.n, s.r] : [0, 0, 1, 0], uBlut: s && s.blut || 0, uGrund: o.grund == null ? .006 : o.grund})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (o.luft && o.hoehe) { gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); P.dunst.set(Object.assign(flaeche(o.C, weit(o.R, 1 + o.hoehe * 11, o.C)), b, {uLuft: o.luft, uHoehe: o.hoehe, uLuftS: o.luftS})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    gl.depthMask(true);
  }
  function linien(an) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(!an); if (an) gl.blendFunc(gl.ONE, gl.ONE); }
  // o: {farbe:[r,g,b,a], breit, phase, spur, strich, roh, k, mitte}
  function zieh(l, o) { linien(true); gl.bindVertexArray(l.v); P.linie.set({uVP: S.vp, uK: o.k || 1, uMitte: o.mitte || [0, 0, 0], uRoh: o.roh ? 1 : 0, uPix: [S.W / 2, S.H / 2], uBreit: o.breit || 1.2, uF: o.farbe, uPhase: o.phase || 0, uSpur: o.spur || 0, uStrich: o.strich || 0, uZeit: o.zeit || 0, uLoch: o.loch ? o.loch.p : [0, 0, 0], uLochE: o.loch ? o.loch.e : [1, 0, 1]}); gl.drawArrays(gl.TRIANGLE_STRIP, 0, l.n); }
  function punkt(C, h, f) { linien(true); gl.bindVertexArray(leerVao); P.glanz.set(Object.assign(flaeche(C, h), {uF: f})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true); }
  function brocken(k, mitte, jahr, a) { linien(true); gl.bindVertexArray(steine.v); P.stein.set({uVP: S.vp, uK: k, uMitte: mitte, uJ: jahr, uPx: S.dpr * Math.max(1, S.H / 1000), uA: a}); gl.drawArrays(gl.POINTS, 0, steine.n); }
  // Band von a nach b mit Breiten wa, wb, zur Kamera gedreht; Farben [r,g,b,a]; mitte = in der Mitte heller
  function band(a, b, wa, wb, fa, fb, rand = .25, dunkel = false) {
    const ri = b.map((x, i) => x - a[i]), n = eins(kreuz(ri, a.map((x, i) => x - S.auge[i]))), q = (p, w) => p.map((x, i) => x + n[i] * w), L = [], v = (p, f, s) => L.push(...p, f[0], f[1], f[2], f[3] * s);
    for (const s of [-1, 1]) { const a1 = q(a, wa * s), b1 = q(b, wb * s); v(a, fa, 1); v(a1, fa, rand); v(b, fb, 1); v(b, fb, 1); v(a1, fa, rand); v(b1, fb, rand); }
    linien(true); if (dunkel) gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_COLOR); gl.bindVertexArray(drei.v); gl.bindBuffer(gl.ARRAY_BUFFER, drei.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.DYNAMIC_DRAW); P.drei.set({uVP: S.vp}); gl.drawArrays(gl.TRIANGLES, 0, L.length / 7);
  }
  // kleine Bildchen der Planeten für die Auswahlleiste
  function bildchen(o, px, abstand) {
    const alt = Object.assign({}, S), t = gl.createTexture(), fb = gl.createFramebuffer(), rb = gl.createRenderbuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, px, px, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, px, px); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    gl.viewport(0, 0, px, px); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); Object.assign(S, {W: px, H: px, asp: 1}); kamera(abstand, 0, .22, .5, 0, 0); koerper(Object.assign({C: [0, 0, 0], R: 1}, o, {hoehe: 0}), 3);
    const d = new Uint8Array(px * px * 4); gl.readPixels(0, 0, px, px, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteTexture(t); gl.deleteFramebuffer(fb); gl.deleteRenderbuffer(rb); Object.assign(S, alt);
    const c = document.createElement('canvas'); c.width = c.height = px; const x = c.getContext('2d'), im = x.createImageData(px, px); for (let y = 0; y < px; y++) for (let i = 0; i < px; i++) { const a = (y * px + i) * 4, b = ((px - 1 - y) * px + i) * 4, al = d[a + 3] / 255 || 1; im.data[b] = d[a] / al; im.data[b + 1] = d[a + 1] / al; im.data[b + 2] = d[a + 2] / al; im.data[b + 3] = d[a + 3]; } x.putImageData(im, 0, 0); return c;
  }
  return {gl, S, TEX, laden, scharf, milchMalen, groesse, kamera, aufBild, anfang, korona, koerper, linie, zieh, punkt, brocken, band, bildchen, eins, kreuz, len};
}
window.SonnenBild = Bild;
})();
