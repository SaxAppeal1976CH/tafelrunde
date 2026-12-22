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
const KOERPER_F = V3 + RAUSCH + KOPF + `uniform sampler2D uT,uNacht,uWolk,uRing; uniform int uArt,uMond; uniform float uHatRing,uRelief,uZeit,uSatt,uDrehW; uniform vec3 uTon,uLuft; uniform float uLuftS; uniform vec3 uSchC; uniform vec4 uSchN; uniform float uBlut,uGrund,uKante;
const vec4 FL[16]=vec4[16](vec4(0.9118,0.3319,0.2419,0.062),vec4(0.8571,0.4751,0.1994,0.040),vec4(0.8644,0.4031,0.3007,0.022),vec4(0.8044,0.5426,0.2419,0.018),vec4(0.0330,0.9449,-0.3256,0.074),vec4(-0.1504,0.9494,-0.2756,0.046),vec4(-0.0642,0.9183,-0.3907,0.024),vec4(-0.2432,0.9077,-0.3420,0.020),vec4(-0.9540,0.2556,0.1564,0.050),vec4(-0.9862,0.1211,0.1132,0.030),vec4(-0.6545,-0.7269,-0.2079,0.066),vec4(-0.5234,-0.8376,-0.1564,0.036),vec4(-0.5799,-0.7696,-0.2672,0.022),vec4(0.4636,-0.8030,0.3746,0.056),vec4(0.5950,-0.7348,0.3256,0.038),vec4(0.5047,-0.7483,0.4305,0.020));
const vec4 WO[8]=vec4[8](vec4(0.2618,0.6561,0.300,0.020),vec4(1.0821,0.5446,0.160,0.016),vec4(1.9199,0.6947,0.220,0.018),vec4(2.8449,0.5878,0.260,0.017),vec4(3.5779,0.4848,0.120,0.014),vec4(4.3284,0.6691,0.200,0.020),vec4(5.2360,0.5150,0.240,0.016),vec4(5.8992,0.4067,0.130,0.013));
const vec2 RI[10]=vec2[10](vec2(1.637,0.10),vec2(1.652,0.09),vec2(1.666,0.12),vec2(1.750,0.26),vec2(1.786,0.24),vec2(1.845,0.12),vec2(1.863,0.22),vec2(1.890,0.24),vec2(1.957,0.07),vec2(2.001,0.95));
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
vec2 zelle(vec3 p,float t){ vec3 i=floor(p),f=p-i; float a=9.,b=9.; for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) for(int z=-1;z<2;z++){ vec3 g=vec3(x,y,z),r=g+.5+.40*sin(t+6.2831853*h33(i+g+64.))-f; float d=dot(r,r); if(d<a){ b=a; a=d; } else if(d<b) b=d; } return sqrt(vec2(a,b)); }
#ifndef MOND
// Sonne: Brodelzellen, Netz, Fackeln, Flecken mit Halbschatten, dunkle Fäden
vec3 sonne(vec3 e,vec2 uv,vec2 dx,vec2 dy,float mu,float pf){
  vec3 w=vec3(rau(e*7.+uZeit*.03),rau(e*7.+vec3(9.2)-uZeit*.03),rau(e*7.+vec3(3.,17.,5.)+uZeit*.02))-.5;
  float ru=uRelief,z1=1.-smoothstep(.55,1.60,pf*140.),z2=1.-smoothstep(.30,.95,pf*14.); float kg=.62,kn=.25;
  if(z1>0.){ vec2 q=zelle(e*140.+w*9.+(rau(e*60.)-.5)*2.2,uZeit*.5); kg=mix(.62,(.42*smoothstep(-.10,.55,q.y-q.x)+.62*(1.-smoothstep(.05,.85,q.x)))*(.60+.90*rau(e*31.+vec3(uZeit*.12))),z1); }
  if(z2>0.){ vec2 q=zelle(e*13.+w*3.4+(rau(e*26.)-.5)*.8,uZeit*.10); kn=mix(.25,1.-smoothstep(.0,.42,q.y-q.x),z2); }
  float gr=wol(e*3.2+w*.7+vec3(0.,0.,uZeit*.012)),tx=dot(textureGrad(uT,uv+w.xy*.01,dx,dy).rgb,vec3(.45,.42,.13));
  float fa=1.-abs(2.*wol(e*9.+w*3.2+vec3(uZeit*.02))-1.);
  float akt=0.,halb=0.,kern=0.; vec2 fv=vec2(0.);
  for(int i=0;i<FL.length();i++){ vec3 q=e-FL[i].xyz; float d=length(q)/FL[i].w; if(d>5.) continue;
    akt=max(akt,exp(-d*d*.13)*smoothstep(.0,.03,FL[i].w)); if(d<1.7){ vec3 ri=q/max(d*FL[i].w,1e-5); float zack=(rau(e*60.+FL[i].xyz*9.)-.5)*.20+(rau(ri*2.2+FL[i].xyz*20.)-.5)*.44; float dd=d+zack;
      float h=smoothstep(1.06,.86,dd+(rau(ri*16.+vec3(d*.6))-.5)*.16),k=smoothstep(.54,.36,dd+(rau(ri*12.+vec3(4.))-.5)*.12); halb=max(halb,h); kern=max(kern,k); fv=max(fv,vec2(h*(.12+.88*smoothstep(.2,.8,rau(ri*17.+vec3(d*1.6)+w*2.)))*(.75+.35*d),0.)); } }
  float faden=pow(1.-smoothstep(.0,.040,abs(wol(e*1.15+w*.25+vec3(4.3,1.6,8.2))-.485)),1.6)*smoothstep(.60,.76,rau(e*2.3+vec3(11.4,2.7,6.1)))*(1.-ru);
  float h=-.13+.66*gr+.27*tx+.24*(fa-.6)+(kg-.62)*.30+kn*.13;
  h+=akt*(.04+.40*pow(fa,3.)+.16*kn); h-=faden*.15*(1.-akt); h=mix(h,.60+(h-.42)*.50,ru); halb*=1.-.50*ru; kern*=1.-.45*ru;
  vec3 c=mix(vec3(.40,.045,.003),vec3(1.20,.33,.030),smoothstep(.02,.40,h)); c=mix(c,vec3(1.95,.92,.20),smoothstep(.36,.66,h)); c=mix(c,vec3(2.9,1.95,.80),smoothstep(.64,1.12,h));
  c=mix(c,mix(vec3(.24,.050,.006),vec3(.92,.30,.045),fv.x),halb*.94); c=mix(c,vec3(.060,.011,.002),kern*.96);
  c*=mix(vec3(.52,.22,.07),vec3(1.14,1.10,1.04),pow(mu,.72)); c+=vec3(1.5,.62,.13)*akt*pow(fa,2.)*pow(1.-mu,2.)*.9; c+=vec3(1.15,.30,.05)*pow(1.-mu,5.)*.75; return c; }
// Uranus: weiche Wolkenbänder, Polkappe mit Kragen, helle Methanwolken, ein dunkler Wirbel
vec3 uranus(vec3 f,vec3 e,float pf){
  float lo=atan(e.y,e.x),s=e.z; vec3 z=vec3(e.xy*2.6,s*7.); float wl=(rau(z+vec3(0.,0.,3.))-.5)*.030+.005*sin(lo*7.+s*20.); float b=s+wl;
  float ba=rau(vec3(b*9.,1.7,4.2))*.55+rau(vec3(b*21.,7.1,2.4))*.30+rau(vec3(b*47.,3.3,9.1))*.15;
  float dunst=wol(vec3(e.xy*4.5,b*26.))-.48; vec3 c=f*(.62+.66*ba+.30*dunst);
  c=mix(c,c*vec3(.72,.93,1.12),smoothstep(.62,.35,ba)*.75); c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.95,1.05,1.02),smoothstep(-.1,-.75,s)*.30);
  float kap=smoothstep(.60,.74,b),kra=exp(-pow((b-.725)/.040,2.)),gas=exp(-pow((b-.655)/.030,2.)),mit=smoothstep(.93,.985,b+wl);
  float kb=rau(vec3(b*34.,5.,1.))*.6+rau(vec3(b*80.,2.,6.))*.4; c=mix(c,c*.62+vec3(.20,.285,.295)*(.72+.62*kb),kap*.66); c+=vec3(.15,.19,.19)*kra*(.75+.8*dunst); c*=1.-.24*gas; c+=vec3(.075,.085,.08)*mit; c*=1.-.10*kap*exp(-pow((b-.90)/.030,2.));
  for(int i=0;i<WO.length();i++){ float dl=lo-WO[i].x; dl-=6.2831853*floor(dl/6.2831853+.5); dl*=sqrt(max(1.-s*s,.01)); vec2 q=vec2(dl/WO[i].z,(s-WO[i].y+dl*.05)/WO[i].w); float d=dot(q,q); if(d>5.) continue;
    float n=wol(vec3(dl*26.,s*90.,float(i)*3.7+uZeit*.02)); float m=exp(-d*1.15)*smoothstep(.26,.66,n+.22*exp(-d*3.)); c=mix(c,vec3(.80,.90,.90),m*.88); }
  float dl=lo-3.62; dl-=6.2831853*floor(dl/6.2831853+.5); vec2 q=vec2(dl*sqrt(max(1.-s*s,.01))/.115,(s-.44)/.048); float d=length(q)+(rau(vec3(q*2.,1.))-.5)*.3; c*=1.-.42*smoothstep(1.,.35,d); float sa=exp(-pow((length(q-vec2(0.,.25))-1.15)/.20,2.))*smoothstep(-.2,.9,q.y); c+=vec3(.30,.36,.36)*sa; return c; }
#else
// Monde: jeder mit eigener Oberfläche. x zeigt zum Planeten, z ist der Pol
void krater(vec3 e,float sk,float di,float ti,float pf,inout float h,inout vec3 nn){ float z=1.-smoothstep(.22,.65,pf*sk); if(z<=0.) return; vec3 i=floor(e*sk);
 for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) for(int w=-1;w<2;w++){ vec3 g=i+vec3(x,y,w),r=h33(g+64.+sk*3.7); if(r.x>di) continue; vec3 c=g+.5+.7*(h33(g+31.+sk)-.5); float l=length(c); if(abs(l-sk)>.62) continue; vec3 q=e-c/l; float d=length(q)*sk/(.14+.34*r.y*r.y); if(d>1.9) continue;
  h+=z*(.10*exp(-pow((d-1.02)/.24,2.))-.13*smoothstep(1.02,.45,d))*(.5+.5*r.z); nn+=normalize(q+1e-6)*z*ti*(d<1.?-smoothstep(.25,.9,d)*smoothstep(1.06,.92,d):smoothstep(1.,1.1,d)*exp(-(d-1.)*3.5)*.6); } }
float tupf(vec3 e,float sk,float di,float pf){ float z=1.-smoothstep(.25,.8,pf*sk),m=0.; if(z<=0.) return 0.; vec3 i=floor(e*sk);
 for(int x=-1;x<2;x++) for(int y=-1;y<2;y++) for(int w=-1;w<2;w++){ vec3 g=i+vec3(x,y,w),r=h33(g+64.+sk*5.1); if(r.x>di) continue; vec3 c=g+.5+.7*(h33(g+17.+sk)-.5); float l=length(c); if(abs(l-sk)>.62) continue; float d=length(e-c/l)*sk/(.10+.30*r.y*r.y); m=max(m,smoothstep(1.1,.35,d)*(.5+.5*r.z)); } return m*z; }
float strahl(vec3 e,vec3 m,float r){ vec3 q=e-m; float l=length(q),d=l/r; if(d>8.) return 0.; return min(1.,exp(-d*d*.6)+exp(-d*.5)*pow(rau(q/max(l,1e-5)*5.+m*13.),2.)*1.7); }
float netz(vec3 e,float br,float s0,int n,float we){ float x=0.; for(int i=0;i<n;i++){ float fi=float(i); vec3 a=normalize(h33(vec3(fi*3.1+s0,7.3,2.1))-.5),o=h33(vec3(fi+s0,1.7,9.2)); float d=abs(dot(e,a)-(o.x-.5)*.9+(rau(e*4.+a*9.)-.5)*we); x=max(x,smoothstep(br,br*.15,d)*(.35+.65*rau(e*2.6+a*20.))); } return x; }
vec3 monde(vec3 e,float pf,inout vec3 nn){ float fm=float(uMond),g=wol(e*2.1+fm*5.3),k=wol(e*6.3+fm*3.1),h=0.,br=max(.024,pf*.75); vec3 c=vec3(.4); if(uMond==3) g+=(k-.5)*.22+(rau(e*17.)-.5)*.05;
 if(uMond==1){ c=mix(vec3(.62,.48,.15),vec3(.68,.61,.34),smoothstep(.40,.60,g)); c=mix(c,vec3(.50,.23,.05),smoothstep(.50,.64,k)*.75); c=mix(c,vec3(.68,.66,.56),smoothstep(.53,.64,wol(e*3.3+11.))*.8); c=mix(c,vec3(.27,.12,.05),smoothstep(.70,.95,abs(e.z)+.3*(g-.5))*.8);
  c=mix(c,vec3(.56,.10,.03),exp(-pow((length(e-vec3(-.259,.91,-.32))-.27)/.07,2.))*.8); c=mix(c,vec3(.56,.12,.03),exp(-pow((length(e-vec3(-.30,-.86,.42))-.22)/.06,2.))*.75);
  for(int i=0;i<18;i++){ vec3 r=h33(vec3(float(i)*2.3,4.1,8.7)),m=normalize(h33(vec3(float(i)*1.7+3.,9.1,5.3))-.5); m=normalize(m*vec3(1.,1.,.7)); float ra=.040+.060*r.x,d=length(e-m); c=mix(c,vec3(.62,.27,.05),exp(-pow(d/(ra*2.1),2.))*.55); c=mix(c,vec3(.040,.022,.014),smoothstep(max(ra,pf),ra*.3,d)*.95); } }
 else if(uMond==2){ c=mix(vec3(.60,.54,.45),vec3(.70,.69,.66),smoothstep(.38,.60,g)); c=mix(c,vec3(.40,.26,.16),smoothstep(.50,.66,k)*.60); c=mix(c,vec3(.33,.15,.07),netz(e,br,3.,15,.16)*.88); c=mix(c,vec3(.42,.24,.14),netz(e,br*.7,40.,14,.10)*.55); }
 else if(uMond==3){ float da=smoothstep(.45,.57,g+.10*(rau(e*30.)-.5)); c=mix(vec3(.47,.44,.40),vec3(.185,.155,.135),da); c*=1.+(1.-da)*.16*sin(dot(e,normalize(vec3(.4,.7,.6)))*34.+k*9.)*(1.-smoothstep(.02,.06,pf*.5)); c=mix(c,vec3(.60,.60,.60),smoothstep(.62,.86,abs(e.z)+.3*(k-.5))*.65);
  float s=max(max(strahl(e,vec3(-.76,-.19,-.62),.085),strahl(e,vec3(.875,-.446,.19),.07)),max(max(strahl(e,vec3(-.25,.93,-.27),.09),strahl(e,vec3(.42,.70,.58),.06)),strahl(e,vec3(-.60,-.75,.28),.07))); c=mix(c,vec3(.74,.74,.73),s*.9); krater(e,4.,.35,.45,pf,h,nn); krater(e,9.,.4,.4,pf,h,nn); }
 else if(uMond==4){ c=vec3(.150,.122,.100)*(.55+.9*g); c=mix(c,vec3(.54,.51,.46),max(tupf(e,4.,.42,pf),max(tupf(e,8.,.5,pf),tupf(e,15.,.5,pf)*.8))*.80); float d=length(e-vec3(.54,-.80,.25)); c=mix(c,vec3(.50,.46,.41),exp(-pow(d/.17,2.))*.85); c+=vec3(.15,.135,.12)*pow(.5+.5*sin(d*44.+k*2.),3.)*smoothstep(.80,.25,d)*smoothstep(.14,.22,d);
  d=length(e-vec3(-.67,-.53,.52)); c=mix(c,vec3(.48,.44,.40),exp(-pow(d/.11,2.))*.8); c+=vec3(.12)*pow(.5+.5*sin(d*50.),3.)*smoothstep(.45,.2,d)*smoothstep(.09,.16,d); krater(e,5.,.3,.4,pf,h,nn); }
 else if(uMond==5){ c=mix(vec3(.60,.32,.075),vec3(.68,.43,.15),smoothstep(-.6,.7,e.z+.2*(g-.5))); c*=1.-.16*smoothstep(.50,.62,g)*exp(-pow(e.z/.45,2.)); c=mix(c,vec3(.46,.24,.08),smoothstep(.80,.93,e.z)*.5); c*=1.+.10*(rau(vec3(e.z*13.,2.,7.))-.5)+.06*(rau(vec3(e.z*31.,5.,1.))-.5); }
 else if(uMond==6){ float s=e.z-.04+(k-.5)*.42,kap=smoothstep(.06,-.05,s); vec3 no=vec3(.40,.42,.36)*(.7+.6*g); vec2 q=zelle(e*7.5+(k-.5)*1.1,0.); no*=mix(1.,.93+.12*smoothstep(.0,.7,q.y-q.x),1.-smoothstep(.2,.7,pf*7.5))*(.86+.28*rau(e*13.+k*2.)); c=mix(no,vec3(.72,.54,.46)*(.80+.40*k),kap); c=mix(c,vec3(.56,.64,.70),exp(-pow(s/.055,2.))*.6);
  float w=e.z*1.6; vec2 r=normalize(e.xy+1e-5); r=vec2(r.x*cos(w)-r.y*sin(w),r.x*sin(w)+r.y*cos(w)); c=mix(c,vec3(.17,.13,.12),smoothstep(.60,.76,rau(vec3(r*7.,e.z*2.4)))*kap*smoothstep(-.97,-.7,e.z)*.72); }
 else if(uMond==7){ c=vec3(.62,.66,.70)*(.86+.28*g); c=mix(c,vec3(.36,.50,.60),netz(e,br*.85,8.,14,.14)*.62); float t=e.x*4.6+(k-.5)*.7; c=mix(c,vec3(.12,.40,.55),smoothstep(.16,.05,abs(t-floor(t+.5)))*smoothstep(-.80,-.92,e.z)); krater(e,5.,.30*smoothstep(-.3,.4,e.z),.35,pf,h,nn); krater(e,10.,.30*smoothstep(-.3,.4,e.z),.35,pf,h,nn); }
 else if(uMond==8){ c=vec3(.45,.44,.42)*(.62+.76*g); c=mix(c,vec3(.72,.72,.73),netz(e,br*1.3,21.,10,.55)*smoothstep(-.1,.55,e.y)*.8); c=mix(c,vec3(.72),strahl(e,vec3(-.40,-.89,-.21),.09)*.9); krater(e,3.,.6,.6,pf,h,nn); krater(e,6.,.7,.6,pf,h,nn); krater(e,12.,.7,.5,pf,h,nn); }
 else if(uMond==9){ c=vec3(.34,.34,.35)*(.65+.70*g); krater(e,4.,.5,.6,pf,h,nn); krater(e,9.,.6,.5,pf,h,nn); vec3 M[4]=vec3[4](vec3(.30,.93,-.21),vec3(-.88,.33,.34),vec3(.25,-.90,.36),vec3(.82,-.20,-.53));
  for(int i=0;i<4;i++){ vec3 m=normalize(M[i]); if(dot(e,m)<.4) continue; vec3 u=normalize(cross(m,vec3(.2+.3*float(i),.3,1.))),v=cross(m,u); vec2 q=vec2(dot(e,u),dot(e,v)); float d=max(abs(q.x)*.85,abs(q.y)*1.1)+(k-.5)*.14,s=sin(d*30.),in1=smoothstep(.50,.45,d); c=mix(c,mix(vec3(.17,.17,.18),vec3(.56,.56,.57),smoothstep(-.7,.8,s)),in1*.85); h*=1.-in1; nn+=(u*q.x+v*q.y)/max(length(q),.05)*cos(d*30.)*.35*in1; } }
 else if(uMond==10){ c=vec3(.42,.41,.40)*(.68+.62*g); vec2 q=zelle(e*1.9+(k-.5)*.35+7.,0.); float d=q.y-q.x; c=mix(c,vec3(.60,.59,.57),exp(-pow((d-.17)/.05,2.))*.7); c=mix(c,vec3(.20,.195,.19),smoothstep(.13,.05,d)*.85); c=mix(c,vec3(.72,.72,.72),max(strahl(e,vec3(-.42,-.85,-.32),.07),max(strahl(e,vec3(.38,-.55,.74),.06),strahl(e,vec3(-.1,.93,.36),.06)))*.9); krater(e,5.,.5,.5,pf,h,nn); krater(e,11.,.6,.5,pf,h,nn); }
 else if(uMond==11){ c=vec3(.155,.155,.165)*(.55+.90*g); krater(e,3.,.6,.7,pf,h,nn); krater(e,6.,.7,.6,pf,h,nn); krater(e,12.,.6,.5,pf,h,nn); h*=1.5; float d=length(e-vec3(.05,.985,-.16)); c=mix(c,vec3(.70,.70,.72),smoothstep(.055,.02,abs(d-.15))*.95); }
 else if(uMond==12){ c=vec3(.33,.305,.285)*(.62+.76*g); float x=netz(e,br*1.7,61.,4,.22),y=netz(e+.028,br*1.3,61.,4,.22); c=mix(c,vec3(.56,.53,.50),y*.7); c=mix(c,vec3(.10,.09,.085),x*.85); c=mix(c,vec3(.60,.58,.56),strahl(e,vec3(.30,.90,-.32),.07)*.85); krater(e,3.,.5,.6,pf,h,nn); krater(e,6.,.7,.6,pf,h,nn); krater(e,12.,.7,.5,pf,h,nn); }
 else if(uMond==13){ c=vec3(.29,.235,.215)*(.60+.80*g); c=mix(c,vec3(.62,.58,.56),max(strahl(e,vec3(-.62,-.60,-.50),.09),max(strahl(e,vec3(-.90,.10,.42),.08),strahl(e,vec3(-.55,.78,-.30),.07)))*.85); c=mix(c,vec3(.075,.050,.042),tupf(e,3.6,.42,pf)*.85); krater(e,4.,.5,.6,pf,h,nn); krater(e,8.,.7,.6,pf,h,nn); }
 else if(uMond==14){ c=vec3(.27,.215,.175)*(.70+.60*g); vec3 q=e-vec3(.656,-.755,.02); float d=length(q)/.40; if(d<1.7){ h+=.26*exp(-pow((d-1.)/.13,2.))-.22*smoothstep(.95,.5,d); nn+=normalize(q+1e-6)*.85*(d<1.?-smoothstep(.2,.9,d)*smoothstep(1.05,.92,d):exp(-(d-1.)*3.5)*.4); }
  c*=1.-.32*smoothstep(.45,.95,sin(dot(e,normalize(vec3(-.35,.25,1.)))*30.+(k-.5)*3.))*smoothstep(1.,1.2,d); krater(e,2.6,.6,.7,pf,h,nn); krater(e,5.,.7,.7,pf,h,nn); krater(e,11.,.7,.6,pf,h,nn); }
 else { c=mix(vec3(.31,.255,.205),vec3(.42,.36,.30),smoothstep(.48,.62,g)); krater(e,2.6,.35,.35,pf,h,nn); krater(e,6.,.4,.30,pf,h,nn); h*=.6; }
 nn=normalize(nn); return max(c*(1.+h*2.2),0.); }
#endif
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 hol(sampler2D t,vec2 uv,vec2 dx,vec2 dy){return textureGrad(t,uv,dx,dy).rgb;}
vec4 ring(float r,float s){ float u=(r-1.217)/1.105; if(u<=0.||u>=1.) return vec4(0.); vec4 c=textureGrad(uRing,vec2(u,.5),vec2(s/1.105,0.),vec2(0.)); c.rgb=lin(c.rgb)*1.9; return c; }
void main(){ rd=normalize(vW-uAuge); ro=(uAuge-uC)/uRad; k=1./(1.-uPlatt);
 vec3 a=ro*uB,d=rd*uB; su=uSonne*uB; vec3 q=vec3(1.,1.,k),oq=a*q,dq=d*q; float A=dot(dq,dq),Bq=dot(oq,dq),tca=-Bq/A; float nah=length(oq+dq*tca); float disc=Bq*Bq-A*(dot(oq,oq)-1.);
 float t=(-Bq-sqrt(max(disc,0.)))/A; float fw=max(fwidth(nah),1e-5); float deck=clamp((1.-nah)/fw+.5,0.,1.); if(tca<0.) deck=0.;
 vec3 P=a+d*t,e=normalize(P*q),n=normalize(P*q*q); vec2 uv=vec2(atan(e.y,e.x)/6.2831853+.5,acos(clamp(e.z,-1.,1.))/3.14159265);
 vec2 dx=dFdx(uv),dy=dFdy(uv); dx.x-=floor(dx.x+.5); dy.x-=floor(dy.x+.5); float mu=max(dot(n,-d),0.),pf=length(fwidth(e)); vec3 c=vec3(0.);
 if(deck>0.){
#ifndef MOND
  if(uArt==3) c=sonne(e,uv,dx,dy,mu,pf); else
#endif
  {
   vec3 tag=hol(uT,uv,dx,dy); vec3 nn=n;
   if(uRelief>0.){ vec3 gx=vec3(.35,.4,.25); float s=1./2048.; float l0=dot(hol(uT,uv-vec2(s,0.),dx,dy),gx),l1=dot(hol(uT,uv+vec2(s,0.),dx,dy),gx),m0=dot(hol(uT,uv-vec2(0.,s*2.),dx,dy),gx),m1=dot(hol(uT,uv+vec2(0.,s*2.),dx,dy),gx);
     vec3 ost=normalize(vec3(-e.y,e.x,1e-5)),nord=cross(e,ost); nn=normalize(n-uRelief*((l1-l0)*ost-(m1-m0)*nord)); }
#ifdef MOND
   vec3 mo=monde(e,pf,nn);
#endif
   float nl=dot(nn,su),ng=dot(n,su); float licht=smoothstep(-.06,.10,ng)*max(nl,0.)*1.0+smoothstep(-.02,.25,ng)*.06;
   vec3 f=lin(tag); float gr=dot(f,vec3(.3,.59,.11)); f=mix(vec3(gr),f,uSatt)*uTon;
#ifdef MOND
   f=mo; gr=dot(f,vec3(.3,.59,.11));
#endif

   if(uArt==1){ vec2 uw=uv+vec2(uDrehW,0.); float w=textureGrad(uWolk,uw,dx,dy).r; float ws=textureGrad(uWolk,uw+vec2(dot(su,normalize(vec3(-e.y,e.x,1e-5))),-su.z)*.0035,dx,dy).r; w=smoothstep(.08,.95,w);
     float meer=smoothstep(.02,.16,tag.b-tag.r); f=mix(f*1.25,vec3(.012,.055,.16)+f*.35,meer*.85); f*=1.-.55*smoothstep(.1,.9,ws)*(1.-w); f=mix(f,vec3(.93,.95,1.),w*.94);
     vec3 hh=normalize(su-d); float gl=pow(max(dot(n,hh),0.),160.)*.50+pow(max(dot(n,hh),0.),22.)*.07; c=f*licht*1.55+vec3(1.,.86,.66)*gl*meer*(1.-w)*smoothstep(0.,.2,ng);
     vec3 na=max(hol(uNacht,uv,dx,dy)-vec3(.035,.04,.085),0.); c+=lin(na*1.35)*vec3(1.5,1.12,.62)*3.2*smoothstep(.06,-.14,ng)*(1.-w*.8);
     c+=vec3(.60,.22,.07)*exp(-pow((ng-.02)/.055,2.))*.016; }
   else {
#ifndef MOND
    if(uHatRing>.5&&uHatRing<1.5) f=uranus(f,e,pf);
#endif
    c=f*licht*(uHatRing>.5&&uHatRing<1.5?1.28:1.6); if(uArt==2||uArt==4&&uMond==5) c*=.40+.66*pow(mu,.5); }
   if(uHatRing>0.){ float s=-P.z/su.z; if(s>0.&&uHatRing>1.5){ vec3 r=P+su*s; float ra=ring(length(r.xy),.01).a; c*=1.-.82*ra*smoothstep(-.05,.15,ng); } float rs=dot(uAuge-uC,uB[2])*su.z; if(uHatRing>1.5) c+=gr*vec3(.7,.8,1.)*.004*smoothstep(.2,-.3,ng)*step(0.,rs); }
   if(uLuftS>0.){ float r=pow(1.-mu,2.6); c+=uLuft*r*smoothstep(-.18,.55,ng)*uLuftS; c=mix(c,uLuft*.5*smoothstep(-.1,.5,ng),.10*uLuftS*r); }
   if(uSchN.w>0.){ vec3 pw=uB*P; vec3 v=pw-uSchC; float ab=length(v-uSchN.xyz*dot(v,uSchN.xyz)); if(uBlut>0.){ float kern=smoothstep(uSchN.w+.03,uSchN.w-.05,ab*1.); float halb=smoothstep(uBlut,uSchN.w,ab); c*=1.-.55*halb; c=mix(c,f*vec3(.85,.16,.05)*(.25+.75*max(nl,0.))*(.55+.9*smoothstep(0.,uSchN.w,ab)),kern); }
     else if(dot(pw,uSchN.xyz)<0.){ float h=smoothstep(.56,.0,ab); c*=1.-.62*h; c*=1.-.96*smoothstep(uSchN.w+.02,uSchN.w*.45,ab); } }
   c+=mix(f,vec3(gr)*vec3(.55,.72,1.05),.85*smoothstep(.05,.01,uGrund))*uGrund; }
 }
 vec4 pl=vec4(c*deck,deck); vec4 ri=vec4(0.); float tr=-1.;
 if(uHatRing>.95){ tr=-a.z/d.z; if(tr>0.){ vec3 r=a+d*tr; float l=length(r.xy),s=fwidth(l); vec4 g;
    if(uHatRing>1.5) g=ring(l,s); else { float x=0.; for(int i=0;i<RI.length();i++){ float br=i==9?.0044+.0018*r.x/l:.0020,b=max(s*.75,br); x=max(x,RI[i].y*clamp((b+s*.5-abs(l-RI[i].x))/max(s,1e-5),0.,1.)*min(1.,br/b*1.6)); }
      x=max(x,.030*smoothstep(1.44,1.50,l)*smoothstep(1.60,1.53,l)); x=max(x,.018*smoothstep(1.62,1.68,l)*smoothstep(2.01,1.99,l)); g=vec4(vec3(.62,.68,.72),x); }
    if(g.a>0.){ float gleich=step(0.,a.z*su.z); float hell=mix(.34+.25*(1.-g.a),1.,gleich)*(.55+.45*sqrt(abs(su.z)+.15)); vec3 m=r*q,sq=su*q; float SA=dot(sq,sq),SB=dot(m,sq),SC=dot(m,m)-1.,sd=SB*SB-SA*SC; float im=SB<0.?smoothstep(-.02,.05,sd):0.; hell*=1.-.965*im*(1.-min(uGrund*4.5,.9));
      float wt=max(dot(-d,-su),0.); ri=vec4(g.rgb*uTon*hell*1.25,1.)*g.a; } } }
 bool vorn=tr>0.&&(deck<=0.||tr<t); vec4 z=vorn?ri+pl*(1.-ri.a):pl+ri*(1.-pl.a); if(z.a<.004) discard;
 vec3 x=z.rgb/z.a; x=uArt==3?1.-exp(-x*1.35):x/(1.+max(0.,max(x.r,max(x.g,x.b))-.8)*.55); o=vec4(pow(max(x,0.),vec3(1./2.2))*z.a,z.a);
 float td=deck>.5&&!vorn?t:(ri.a>.2?tr:t); vec4 cp=uVP*vec4(uAuge+rd*td*uRad,1.); bool fest=deck>uKante||((vorn||deck<=0.)&&ri.a>.25); gl_FragDepth=fest?cp.z/cp.w*.5+.5:1.; }`;
// Leuchtender Saum der Lufthülle, ausserhalb der Scheibe
const DUNST_F = V3 + KOPF + `uniform vec3 uLuft; uniform float uHoehe,uLuftS,uGlut;
void main(){ rd=normalize(vW-uAuge); ro=(uAuge-uC)/uRad; k=1./(1.-uPlatt); vec3 a=ro*uB,d=rd*uB; su=uSonne*uB; vec3 q=vec3(1.,1.,k),oq=a*q,dq=d*q; float tca=-dot(oq,dq)/dot(dq,dq); vec3 p=oq+dq*tca; float h=length(p)-1.; if(tca<0.||h<-.02) discard;
 float l=smoothstep(-.45,.6,dot(normalize(p),su)); float g=max(dot(d,su),0.); l=max(l,pow(g,6.)*.9); l=max(l,uGlut); float fw=max(fwidth(h),1e-5),ho=max(uHoehe,fw*1.5); float s=(exp(-max(h,0.)/ho)*uHoehe/ho+.16*exp(-max(h,0.)/(uHoehe*3.6)))*smoothstep(1.,.62,length(vQ)); float innen=clamp(h/fw+.5,0.,1.);
 vec3 c=uLuft*s*l*uLuftS*innen; o=vec4(pow(c,vec3(1./2.2))*smoothstep(0.,.1,s),0.); }`;
const KORONA_F = V3 + RAUSCH + `in vec3 vW; in vec2 vQ; out vec4 o; uniform float uZeit,uAnteil,uKraft,uRand,uNah;
float h1(float n){return fract(sin(n*91.345)*47453.5453);}
void main(){ float r=length(vQ); if(r>1.) discard; float s=r/uAnteil/uRand; vec2 di=vQ/max(r,1e-5); vec3 p=vec3(di*1.6,uZeit*.05); float str=wol(p*2.2)*.7+wol(p*6.+vec3(0.,0.,r*2.))*.5;
 float rand=smoothstep(1.,.55,r); float kor=s>1.?pow(1./s,2.6-str*.9)*(.35+str*.9):1.; float gl=.24/(1.+s*s*.35); vec3 c=vec3(1.,.62,.26)*kor*.75+vec3(1.,.45,.16)*gl;
 if(uNah>0.){ float y=max(s-1.,0.),w=atan(vQ.y,vQ.x); float fs=rau(vec3(di*13.,uZeit*.035+s*.35))*.5+rau(vec3(di*31.,7.-uZeit*.04+s*.5))*.32+rau(vec3(di*74.,3.+s*.8))*.18; float bu=smoothstep(.42,.80,rau(vec3(di*2.1,uZeit*.02+5.)));
   float k2=pow(1./max(s,1.),4.6-2.0*bu-1.2*str)*(.22+.75*str+.55*bu)*(.45+1.10*fs); vec3 n=mix(vec3(1.,.74,.44),vec3(.80,.70,.72),smoothstep(0.,1.6,y))*k2*1.15+vec3(1.,.55,.20)*(exp(-y*26.)*1.1+exp(-y*7.)*.42)+vec3(.55,.40,.36)*.10/(1.+s*s*.5);
   // Saum aus kleinen Flammen
   float fl=.010+.026*pow(rau(vec3(di*46.,uZeit*.35)),2.)+.012*rau(vec3(di*110.,uZeit*.6)); n+=vec3(1.7,.36,.07)*smoothstep(fl,fl*.25,y)*1.1;
   // Bögen (Protuberanzen): entstehen, wachsen, verblassen; manche reissen ab und fliegen als Wolke ins All
   if(y<1.8) for(int i=0;i<6;i++){ float fi=float(i),T=uZeit/(34.+fi*8.)+fi*.17+.25,m=floor(T),q=T-m,gk=i==0?1.55:i==1?1.05:i==2?.62:i==3?1.25:i==4?.80:.50;
     float a=6.2831853*fract((i==0?.33:i==1?.90:i==2?.60:i==3?.12:i==4?.47:.75)+.08*h1(m*7.3+fi*13.7)+.37*m); float x=w-a; x-=6.2831853*floor(x/6.2831853+.5); x*=s;
     float er=step(.45,h1(m*11.7+fi*3.1))*step(fi,3.5),hoch=er*pow(smoothstep(.42,1.,q),1.5)*(.95+.6*h1(m+fi*2.)),gw=1.+hoch*1.6;
     float br=gk*(.085+.060*h1(m*3.1+fi*1.7))*gw,ho=gk*(.17+.12*h1(m*5.7+fi*2.3))*(.40+.60*smoothstep(0.,.45,q))*gw; float an=smoothstep(0.,.10,q)*smoothstep(1.,.80,q)*(1.-.5*smoothstep(.2,1.5,hoch)),yy=y-hoch;
     if(abs(x)>br*2.4||yy>ho*1.9||yy<-ho*1.2) continue;
     vec2 v=vec2(x,yy)+(vec2(rau(vec3(x*9.,y*9.,uZeit*.07+fi*5.)),rau(vec3(x*9.+9.,y*9.,uZeit*.07+fi*7.)))-.5)*.045+(vec2(rau(vec3(x*34.,y*34.,uZeit*.12+fi)),rau(vec3(x*34.+5.,y*34.,uZeit*.12+fi)))-.5)*.010; v.x+=(h1(m+fi*4.)-.5)*max(v.y,0.)*.7; vec2 k=vec2(v.x/br,v.y/ho); float e=length(k),th=atan(k.y,k.x);
     float f1=rau(vec3(th*2.2+fi*3.,e*9.,uZeit*.12+fi*9.)),f2=rau(vec3(th*4.5,e*24.,-uZeit*.16+fi*3.)),f3=rau(vec3(th*7.,e*38.,uZeit*.2+fi)); float fa=f1*.45+f2*.35+f3*.20; float ha=smoothstep(1.22,.96,e)*smoothstep(.34,.82,e)*(yy<0.?smoothstep(.0,.25,hoch):1.); float bo=ha*(.16+1.7*fa*fa*fa+.36*smoothstep(.50,.85,f2))+.07*smoothstep(1.05,.3,e); float fus=1.+1.3*exp(-y*26.)*(1.-smoothstep(.0,.08,hoch));
     n+=mix(vec3(1.35,.22,.045),vec3(1.9,.86,.30),smoothstep(.35,1.25,bo))*bo*an*fus*1.6+vec3(1.,.25,.06)*exp(-pow((e-.90)/.45,2.))*.22*an; }
   // Fontänen: schmale Strahlen schiessen hoch und fallen zurück
   if(y<.6) for(int j=0;j<4;j++){ float fj=float(j),T=uZeit/(15.+fj*5.)+fj*.31,m=floor(T),q=T-m*1.,q2=q*1.6; if(q2>1.) continue;
     float a=6.2831853*fract(.21+fj*.29+.41*m+.1*h1(m*5.1+fj)); float x=w-a; x-=6.2831853*floor(x/6.2831853+.5); x*=s;
     float hj=(.12+.20*h1(m*2.3+fj))*sin(3.14159*q2),wj=.010+.012*h1(m*4.7+fj),xx=x-(h1(m*6.1+fj)-.5)*.6*y; if(abs(xx)>wj*4.||y>hj*1.15) continue;
     float st=rau(vec3(xx*90.,y*26.-uZeit*1.2,fj*7.)); float kj=exp(-pow(xx/wj,2.))*smoothstep(hj*1.12,hj*.55,y)*(.55+.9*st);
     n+=mix(vec3(1.45,.28,.05),vec3(1.9,.8,.28),exp(-y*14.))*kj*1.5*smoothstep(0.,.12,q2)*smoothstep(1.,.75,q2); }
   c=mix(c,n*1.35,uNah); }
 c*=rand*uKraft*smoothstep(.965,1.004,s); o=vec4(1.-exp(-c*1.2),0.); }`;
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
  const P = {milch: prog(VOLL, MILCH_F), himmel: prog(VOLL, HIMMEL_F), stern: prog(STERN_V, PUNKT_F), stein: prog(STEIN_V, PUNKT_F), koerper: prog(FLAECHE_V, KOERPER_F), mond: prog(FLAECHE_V, KOERPER_F.replace(V3, () => V3 + '#define MOND\n')), dunst: prog(FLAECHE_V, DUNST_F), korona: prog(FLAECHE_V, KORONA_F), linie: prog(LINIE_V, LINIE_F), drei: prog(DREI_V, DREI_F), glanz: prog(FLAECHE_V, GLANZ_F)};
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
  for (const [h, d, m, bv] of STERNE) { const v = eins(RA(h, d)), s = 2.1 + Math.max(0, 3.4 - m) * 1.15, f = farbe(bv), q = Math.min(1.25, .62 + (3.4 - m) * .16); sl.push(...v, Math.min(7.5, s * 1.5), ...f.map(x => x * q)); }
  for (let i = 0; i < 5200; i++) { let v; do { v = eins([zuf() * 2 - 1, zuf() * 2 - 1, zuf() * 2 - 1].map(x => x + 1e-6)); } while (zuf() > .42 + .58 * Math.exp(-Math.abs(v[0] * gp[0] + v[1] * gp[1] + v[2] * gp[2]) * 4)); const m = Math.pow(zuf(), 5), f = farbe(zuf() * 1.7 - .3); sl.push(...v, 1 + m * 2.6, ...f.map(x => x * (.16 + .6 * m + zuf() * .18))); }
  const sterne = puffer(sl, [4, 3]);
  const tl = []; for (let i = 0; i < 12000; i++) { const v = eins([zuf() + zuf() + zuf() - 1.5, zuf() + zuf() + zuf() - 1.5, zuf() + zuf() + zuf() - 1.5].map(x => x + 1e-6)), m = Math.pow(zuf(), 6), f = farbe(zuf() * 1.7 - .3); tl.push(...v, 1 + m * 1.6, ...f.map(x => x * (.16 + .5 * m + zuf() * .26))); }
  const feinSterne = puffer(tl, [4, 3]);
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
  function anfang(milchS, tief = 0, mehr = 0) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.depthMask(true); gl.clearColor(.008, .009, .022, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindVertexArray(leerVao);
    const q = (v, s) => v.map(x => x * s), f = S.f.map((x, i) => x - S.r[i] * 0); tex(0, milch || schwarz);
    P.himmel.set({uT: 0, uG: GAL, uM: milchS * (1 + .5 * mehr), uF: f.map((x, i) => x + S.r[i] * S.ox * -S.tan * S.asp + S.u[i] * S.oy * -S.tan), uR: q(S.r, S.tan * S.asp), uU: q(S.u, S.tan)}); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(sterne.v); P.stern.set({uVP: S.vp, uAuge: S.auge, uPx: S.dpr * Math.max(1, Math.min(1.5, S.H / 900)), uA: 1 + .35 * tief}); gl.drawArrays(gl.POINTS, 0, sterne.n); if (tief > .01) { gl.bindVertexArray(feinSterne.v); P.stern.set({uA: 1.6 * tief}); gl.drawArrays(gl.POINTS, 0, feinSterne.n); }
    if (milchS > .01) { gl.bindVertexArray(bandSterne.v); P.stern.set({uA: milchS * (1 + .6 * mehr)}); gl.drawArrays(gl.POINTS, 0, bandSterne.n); }
  }
  const flaeche = (C, h) => { const f = eins(C.map((x, i) => x - S.auge[i])), r = eins(kreuz(f, S.u)), u = kreuz(r, f); return {uVP: S.vp, uAuge: S.auge, uC: C, uE1: r, uE2: u, uH: h}; };
  const weit = (R, ext, C) => { const d = len(C.map((x, i) => x - S.auge[i])), v = R * ext / d; return R * ext / Math.sqrt(Math.max(.04, 1 - v * v)); };
  function korona(C, R, zeit, kraft) { gl.disable(gl.DEPTH_TEST); gl.blendFunc(gl.ONE, gl.ONE); gl.bindVertexArray(leerVao); const a = 9, fw = len(C.map((x, i) => x - S.auge[i])); P.korona.set(Object.assign(flaeche(C, R * a), {uZeit: zeit, uAnteil: 1 / a, uKraft: kraft, uRand: 1 / Math.sqrt(Math.max(.2, 1 - (R / fw) ** 2)), uNah: Math.max(0, Math.min(1, (R / fw * S.H / 2 / S.tan - 54) / 26))})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  // o: {C, R, name, art, platt, achsen, sonne, ton, satt, relief, luft, luftS, hoehe, ring, wolke, schatten}
  function koerper(o, zeit) {
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.ALWAYS); gl.depthMask(true); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(leerVao);
    tex(0, TEX[o.name] || grau); tex(1, TEX.erde_nacht || schwarz); tex(2, TEX.erde_wolken || schwarz); tex(3, TEX.ring || schwarz); const s = o.schatten;
    const B = new Float32Array([...o.achsen[0], ...o.achsen[1], ...o.achsen[2]]), b = {uRad: o.R, uPlatt: o.platt || 0, uB: B, uSonne: o.sonne};
    (o.art === 4 ? P.mond : P.koerper).set(Object.assign(flaeche(o.C, weit(o.R, o.ring ? (o.ring > 1.5 ? 2.36 : 2.05) : 1.02, o.C)), b, {uT: 0, uNacht: 1, uWolk: 2, uRing: 3, uArt: o.art || 0, uMond: o.mond || 0, uKante: o.kante || .97, uHatRing: o.ring || 0, uRelief: o.relief || 0, uZeit: zeit, uSatt: o.satt == null ? 1 : o.satt, uTon: o.ton || [1, 1, 1], uLuft: o.luft || [0, 0, 0], uLuftS: o.luftS || 0, uDrehW: o.wolke || 0,
      uSchC: s ? s.c : [0, 0, 0], uSchN: s ? [...s.n, s.r] : [0, 0, 1, 0], uBlut: s && s.blut || 0, uGrund: o.grund == null ? .006 : o.grund})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (o.luft && o.hoehe) { gl.depthFunc(gl.LEQUAL); gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE); P.dunst.set(Object.assign(flaeche(o.C, weit(o.R, 1 + o.hoehe * 11, o.C)), b, {uLuft: o.luft, uHoehe: o.hoehe, uLuftS: o.luftS, uGlut: o.glut || 0})); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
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
