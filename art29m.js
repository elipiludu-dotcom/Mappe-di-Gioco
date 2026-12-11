/* Botteghe - rifatti materici 2.5D */
{ const {def,Scene,hsh,fb,vn,mix,sm,wood,steel,stone,rope,rivet,copper,pipe}=M3;
const IR=steel(5,.78), IR2=steel(9,1), OAK=wood([136,98,62],[54,32,18]), DARK=wood([100,68,44],[38,22,12]), PALE=wood([178,140,96],[104,74,46]);
const glow=(c,x,y,r,a=.7)=>{ c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(255,140,40,${a})`); g.addColorStop(.5,`rgba(200,64,8,${a*.3})`); g.addColorStop(1,'rgba(160,30,0,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.restore(); };
/* brace: pezzi di carbone, quelli bassi e vicini al centro ardono */
const coals=(S,x,y,rx,ry,n,z,hot=1)=>{ for(let i=0;i<n;i++){ const a=R()*TAU,d=Math.sqrt(R()),px=x+Math.cos(a)*d*rx,py=y+Math.sin(a)*d*ry,r=rnd(1.6,3.6),h=hot?(1-d)*1.1+rnd(-.35,.35):-1; const q=rnd(0,1); S.ell(px,py,r,r*rnd(.7,1),rnd(0,3),z+rnd(0,2),r*.8,(X,Y)=>{ const n2=fb(X*.9+i,Y*.9); if(h>.42&&n2<.62+h*.12)return [mix(mix([150,30,6],[255,128,24],h*1.3-.4),[255,226,120],sm(.6,.9,h)*sm(.35,.6,1-n2)),0,4,0,1]; return [mix([22,19,18],[70,64,60],q*n2*1.5),.18,12,(n2-.5)*1.6]; },{warp:.35,wf:.5,sd:i*7}); } };
const hammer=(S,x,y,a,L,z)=>{ const co=Math.cos(a),si=Math.sin(a); S.cap(x-co*L/2,y-si*L/2,x+co*L/2,y+si*L/2,1.4,1.7,z,z,OAK); S.box(x+co*L/2,y+si*L/2,6.6,11,a,z-1,4,steel(12,.85),{bv:1.2,rough:.5}); };
const tongs=(S,x,y,a,z)=>{ const co=Math.cos(a),si=Math.sin(a),P=(u,v)=>[x+co*u-si*v,y+si*u+co*v]; for(const s of [-1,1]){ S.cap(...P(-17,s*4.8),...P(-12,s*4.4),1.1,1.1,z,z,IR); S.cap(...P(-12,s*4.4),...P(2,-s*.8),1.1,1.3,z+(s>0?.6:0),z+(s>0?.6:0),IR); S.cap(...P(2,-s*.8),...P(8,-s*2.8),1.4,1.4,z,z,IR); S.cap(...P(8,-s*2.8),...P(14,-s*1),1.4,.9,z,z,IR); } rivet(S,...P(1,0),z+1.6,1.4); };
const table=(S,w,h,z,mat,n,th=6)=>{ for(const sx of [-1,1])for(const sy of [-1,1])S.box(sx*(w/2-4),sy*(h/2-4),6,6,0,0,z-4,DARK,{bv:1}); const p=S.curTh; S.curTh=th; for(let i=0;i<n;i++)S.box(hsh(i,3)*2-1,-h/2+(i+.5)*h/n,w,h/n-.4,(hsh(i,9)-.5)*.008,z,2+hsh(i,5)*.6,mat(i),{bv:1,rough:.7}); S.curTh=p; };
const planks=(r,g,b)=>i=>wood([r+hsh(i,2)*20,g+hsh(i,2)*12,b],[r*.36,g*.34,b*.3]);
/* cerchio di doghe */
const staves=(x0,y0,n,tone=0)=>(x,y)=>{ const dx=x-x0,dy=y-y0,a=Math.atan2(dy,dx),i=Math.floor((a/TAU+1)*n),f=((a/TAU+1)*n)%1; const m=wood([112+hsh(i,1)*34+tone,80+hsh(i,1)*20+tone,50],[42,25,13])(x,y,Math.hypot(dx,dy),f*5); if(f<.06){ m[0]=[20,12,6]; m[3]=-.8; } return m; };
const tub=(S,x,y,r,h,liquid)=>{ S.add(x,y,r+1,(px,py)=>{ const d=Math.hypot(px-x,py-y); return d<r&&d>r-3.6?h-Math.abs(d-r+1.8)*.4:null; },staves(x,y,16)); S.add(x,y,r,(px,py)=>Math.hypot(px-x,py-y)<=r-3.6?h-5:null,liquid); S.ring(x,y,r-.2,r-.2,0,.9,h-.6,IR); };
const water=(x,y)=>{ const n=fb(x*.18,y*.3); return [mix([18,28,30],[54,74,72],n*1.6-.3),.6,45,(n-.5)*.8]; };
const brick=(seed)=>(x,y,u,v)=>{ const n=fb(x*.2+seed,y*.2),p=fb(x*.8,y*.8+seed,3); let col=mix([98,52,34],[160,100,66],n*1.7-.35+(hsh(seed,3)-.5)*.5); if(p<.35)col=mix(col,[52,34,24],(.35-p)*3.4); col=mix(col,[40,32,28],sm(.55,.78,fb(x*.08,y*.08+seed))*.6); return [col,.03,5,(p-.5)*1.6]; };

/* ===== FABBRO ===== */
def('forgia',[58,64],(c,o)=>{ const S=new Scene(c,100,84,o); let k=0;
  const pit=(x,y)=>Math.abs(x)<27&&Math.abs(y-2)<21;
  for(let r=0;r<6;r++)for(let q=-1;q<7;q++){ const x=-44+q*15+(r&1?7:0),y=-30+r*12.6,x0=Math.max(-45,x),w=Math.min(45,x+14.4)-x0; if(w<4)continue; k++; const m=stone(k*3); S.box(x0+w/2,y,w,12,0,14+hsh(k,2)*2.4,6,(X,Y,u,v)=>{ if(pit(X,Y))return null; const mm=m(X,Y,u,v); mm[0]=mix(mm[0],[26,20,16],sm(14,0,Math.hypot((X)/2.2,(Y-2)/1.7)-14)*.75); return mm; },{bv:2,rough:1.6}); }
  S.box(0,2,55,43,0,4,2,()=>[[18,12,10],0,4,0]); coals(S,0,2,25,19,190,6);
  for(const [x,ang] of [[-9,.55],[5,.4]]){ const dx=Math.sin(ang),dy=-Math.cos(ang); S.cap(x-dx*8,2-dy*8,x+dx*24,2+dy*24,1.7,1.7,22,24,(X,Y,u)=>{ if(u<14){ const t=1-u/14; return [mix([120,30,8],[255,196,80],t),0,4,0,1]; } return IR(X,Y,u,0); },{th:3}); }
  S.paint({dx:7,dy:10}); glow(c,0,-5,44,.55); });
def('mantice',[46,40],(c,o)=>{ const S=new Scene(c,84,48,o);
  S.cap(-40,0,-27,0,2.2,3.6,9,9,IR);
  const body=(x,y)=>{ const t=(x+30)/54; if(t<0||t>1)return 0; return 18*Math.sin(Math.min(1,t*1.22)*Math.PI*.5)*(t>.86?Math.sqrt(Math.max(0,1-((t-.86)/.14)**2)):1)+2.6; };
  S.add(-3,0,34,(x,y)=>{ const w=body(x,y); if(!w||Math.abs(y)>w)return null; return 8+Math.sin(Math.abs(y)/w*9)*1.4; },(x,y)=>{ const n=fb(x*.3,y*.3),f=Math.sin((x+Math.abs(y)*.35)*1.05); return [mix([42,24,14],[104,64,38],n*1.5-.25+f*.18),.12,10,f*1.5]; });
  S.curTh=5; S.add(-3,0,34,(x,y)=>{ const w=body(x,y)*.8; if(!w||Math.abs(y)>w||x<-24)return null; return 16+Math.min(2,(w-Math.abs(y))); },(x,y,h)=>{ const i=Math.floor((y+20)/7.4); const m=wood([130+hsh(i,2)*24,90,56],[50,30,16])(x,y,x,((y+20)%7.4)); if((y+20)%7.4<.5)m[3]=-.8; return m; }); S.curTh=1e9;
  S.box(-4,0,4.4,27,0,18,2.4,IR,{bv:.8}); for(const y of [-10,0,10])rivet(S,-4,y,21,1.1); for(let x=-18;x<20;x+=7)for(const s of [-1,1])rivet(S,x,s*body(x,0)*.82,17,.8);
  S.cap(18,0,36,0,2.6,2.2,18,18,OAK); S.ell(37,0,3.6,4.2,0,16,6,DARK); S.paint({dx:5,dy:8}); });
def('incudine',[36,42],(c,o)=>{ const S=new Scene(c,60,48,o);
  S.ell(0,3,17,16,0,0,15,(x,y,u,v)=>{ const d=Math.hypot(x,y-3)+(fb(x*.16,y*.16)-.5)*4; const ring=Math.sin(d*2.1); const top=Math.hypot(u,v)<.86; return top?[mix([104,72,44],[166,126,82],.5+ring*.4),.03,5,0]:[mix([36,24,14],[96,66,40],fb(Math.atan2(v,u)*9,3)*1.6-.3),.02,5,fb(x*.7,y*.7)*2]; },{flat:.06,warp:.07});
  S.curTh=9; S.add(0,0,30,(x,y)=>{ const u=x,v=y; let hw; if(u<-27||u>22)return null; if(u<-14)hw=1.4+(u+27)/13*6.4; else if(u<16)hw=7.8; else hw=6.2; if(Math.abs(v)>hw)return null; return 24+(u<-14?Math.sqrt(Math.max(0,1-(v/hw)**2))*3:Math.min(2.6,(hw-Math.abs(v))*2)); },(x,y)=>{ const m=steel(22,.78)(x,y); if(Math.abs(y)<5&&x>-13){ m[0]=mix(m[0],[150,152,152],.55*sm(.3,.7,fb(x*.2,y*.2))); m[1]=.8; } if(x>13&&x<17.4&&Math.abs(y)<2.4){ m[0]=[8,8,8]; m[3]=-3; m[1]=0; } return m; }); S.curTh=1e9;
  hammer(S,6,-2,-.7,20,29); S.paint({dx:7,dy:11}); });
def('vasca_tempra',[40,36],(c,o)=>{ const S=new Scene(c,68,40,o);
  S.box(0,0,52,24,0,0,9,water,{bv:.4});
  S.curTh=14; for(const y of [-14,14])S.box(0,y,62,5,0,8,8,OAK,{bv:1.3,rough:.5}); for(const x of [-28.5,28.5])S.box(x,0,5,26,0,8,7.4,DARK,{bv:1.3,rough:.5}); S.curTh=1e9;
  for(const x of [-21,21]){ S.box(x,0,5,34,0,14,3,IR,{bv:.8}); for(const y of [-13,13])rivet(S,x,y,17,1); }
  tongs(S,-4,-2,.35,18); S.paint({dx:5,dy:8}); });
def('banco_fabbro',[70,40],(c,o)=>{ const S=new Scene(c,132,52,o);
  table(S,120,30,13,i=>(x,y,u,v)=>{ const m=planks(98,68,44)(i)(x,y,u,v); m[0]=mix(m[0],[20,17,15],sm(.45,.72,fb(x*.09,y*.09))*.7); return m; },3,7);
  hammer(S,-44,-3,.25,24,18); hammer(S,-27,3,-1.35,17,18); tongs(S,-3,-3,.15,17); tongs(S,2,8,-.2,17);
  S.box(31,-7,28,5,.06,16,3,steel(41,.8),{bv:1,rough:.6}); S.box(32,3,24,5,-.1,16,3,steel(42,.7),{bv:1,rough:.6});
  for(let i=0;i<60;i++){ const x=rnd(6,58),y=rnd(-13,13); S.ell(x,y,rnd(.4,1.3),rnd(.3,.8),rnd(0,3),15.4,.8,steel(i,1)); }
  S.cap(40,11,58,2,1.2,1.2,17,17,IR); S.cap(55,-1,61,5,1.3,1.3,17,17,IR2); S.cap(58,2,63,-.5,1.7,1.5,17,17,DARK); S.paint({dx:6,dy:9}); });
def('mola',[34,42],(c,o)=>{ const S=new Scene(c,48,52,o);
  for(const y of [-14,14]){ for(const x of [-15,15])S.box(x,y,6,7,0,0,15,DARK,{bv:1}); S.curTh=7; S.box(0,y,38,6,0,13,4,OAK,{bv:1.2,rough:.5}); S.curTh=1e9; }
  S.add(0,0,19,(x,y)=>{ if(Math.abs(x)>17||Math.abs(y)>6)return null; return 4+Math.sqrt(Math.max(0,1-(x/17.4)**2))*26*Math.min(1,.82+Math.sqrt(Math.max(0,1-(y/6)**8))*.18); },(x,y)=>{ const m=stone(51)(x,y); m[0]=mix(m[0],[176,164,138],.45); m[3]=(m[3]||0)*.5; if(Math.abs(y)>4.4)m[0]=mix(m[0],[92,84,70],.5); if(vn(x*1.8,y*.35)>.72)m[0]=mix(m[0],[120,108,88],.55); return m; });
  S.cap(0,-18,0,19,2.2,2.2,30,30,IR,{th:4}); rivet(S,0,-18,32,2.2); S.cap(0,19,12,19,1.5,1.5,30,30,IR,{th:3}); S.cap(11,16,11,24,2,2,30,30,OAK,{th:4}); S.paint({dx:5,dy:9}); });
def('carbone',[34,34],(c,o)=>{ const S=new Scene(c,56,52,o);
  for(let i=0;i<150;i++){ const a=R()*TAU,d=Math.pow(R(),.75),x=Math.cos(a)*d*21,y=Math.sin(a)*d*18,r=rnd(1.4,5)*(1-d*.45),q=rnd(0,1); S.ell(x,y,r,r*rnd(.65,1),rnd(0,3),(1-d)*10+rnd(0,1.6),r*.8,(X,Y)=>{ const n=fb(X*.8+i,Y*.8); return [mix([16,15,17],[62,60,66],q*.7+n*.5),.45,18,Math.floor((vn(X*.55+i,Y*.55))*4)*.7]; },{warp:.4,wf:.5,sd:i,p:1.5}); }
  S.paint({dx:4,dy:6}); });

/* ===== ALCHIMISTA ===== */
def('calderone',[38,50],(c,o)=>{ const S=new Scene(c,62,62,o);
  for(let i=0;i<11;i++){ const a=i/11*TAU; S.box(Math.cos(a)*24,Math.sin(a)*24,10,10,a,0,6+hsh(i,1)*3,stone(i*7),{bv:2.4,rough:2.6}); }
  coals(S,0,0,23,23,110,1);
  const iron=steel(63,.5);
  S.add(0,0,21,(x,y)=>{ const d=Math.hypot(x,y); return d<19.4&&d>14?20+Math.sqrt(Math.max(0,1-(d/19.4)**2))*7:null; },iron);
  S.add(0,0,15,(x,y)=>Math.hypot(x,y)<=14?21:null,(x,y)=>{ const n=fb(x*.2,y*.2),sw=Math.sin(Math.atan2(y,x)*2+Math.hypot(x,y)*.5+n*5); return [mix([42,82,22],[122,168,44],n*1.5-.25+sw*.2),.45,35,(n-.5)*1.4,0]; });
  for(let i=0;i<13;i++){ const x=rnd(-10,10),y=rnd(-9,10),r=rnd(.9,3); if(Math.hypot(x,y)>11.5)continue; S.ell(x,y,r,r,0,21.4,r*.9,()=>[[120,160,52],.8,40,0]); }
  S.ring(0,0,15,15,0,1.9,25,steel(66,.82)); for(const s of [-1,1])S.ring(s*21,0,3,5,0,1.4,20,iron);
  S.paint({dx:6,dy:10}); });
const shelfProps=(c,list)=>{ for(const [x,y,r,col] of list)r13Flask(c,x,y,r,col); };
def('scaffale_ampolle',[70,40],(c,o)=>{ const S=new Scene(c,128,40,o);
  S.curTh=26; S.box(0,0,120,27,0,16,3,wood([86,58,36],[30,18,10]),{bv:1,rough:.5}); S.curTh=1e9; for(const x of [-59,59])S.box(x,0,6,30,0,0,27,DARK,{bv:1.2,rough:.6}); S.box(0,-13,118,4,0,19,5,OAK,{bv:1});
  const flasks=[]; const cols=[[128,28,30],[36,70,128],[40,104,52],[96,46,112],[150,106,30]];
  for(let x=-50;x<52;){ const t=R(); if(t<.55){ flasks.push([x,rnd(-1,3),rnd(3.4,5),cols[ri(0,4)]]); x+=rnd(8,11); } else if(t<.74){ const r=rnd(5,6.4); S.ell(x+2,1,r,r,0,19,r*1.1,(X,Y)=>{ const n=fb(X*.3,Y*.3); return [mix([110,76,44],[170,130,84],n*1.5-.25),.14,12,(n-.5)*.7]; },{flat:.35}); S.ring(x+2,1,r*.5,r*.5,0,1,19+r*1.05,()=>[[104,76,48],.1,8,0]); S.ell(x+2,1,r*.34,r*.34,0,19+r,2,()=>[[30,20,12],0,4,0]); x+=14; } else if(t<.86){ S.ell(x+2,1,5,5.6,0,19,8,(X,Y,u,v)=>{ const n=fb(X*.5,Y*.5); let col=mix([140,124,92],[204,190,154],n*1.6-.3); if(v>.1&&v<.55&&Math.abs(Math.abs(u)-.38)<.2)col=[28,22,16]; return [col,.08,8,(n-.5)*.7]; },{pear:-.18}); x+=13; } else { for(let i=0;i<3;i++){ const m=[[96,34,28],[44,62,44],[56,46,76]][ri(0,2)]; S.box(x+3+rnd(-1,1),1+rnd(-1,1),9-i,14-i*1.5,rnd(-.3,.3),19+i*3.4,3,(X,Y,u,v)=>[mix(m,[196,176,130],Math.abs(u)>(9-i)/2-1.2?.8:fb(X*.5,Y*.5)*.35),.1,10,0],{bv:.8}); } x+=14; } }
  S.paint({dx:5,dy:9}); c.save(); c.rotate(0); for(const [x,y,r,col] of flasks)r13Flask(c,x,y-9,r,col); c.restore(); });
def('essiccatoio',[56,40],(c,o)=>{ const S=new Scene(c,102,52,o);
  S.box(0,-9,94,6,0,16,5,OAK,{bv:2,rough:.8}); for(const x of [-46,46])S.box(x,-9,6,9,0,20,3,IR,{bv:1});
  for(let i=0;i<7;i++){ const x=-36+i*12, base=[[78,104,46],[116,112,54],[86,116,84],[140,104,50],[112,74,104],[72,96,42],[132,122,66]][i];
    for(let j=0;j<58;j++){ const a=Math.PI/2+rnd(-.55,.55),L=rnd(5,19),ex=x+Math.cos(a)*L,ey=-6+Math.sin(a)*L,t=rnd(.55,1.15),col=[base[0]*t,base[1]*t,base[2]*t]; S.cap(x,-6,ex,ey,.45,.35,12,10-L*.2,()=>[[96,82,46],.02,5,0],{th:1}); S.ell(ex,ey,rnd(1.8,3),rnd(.8,1.4),a+rnd(-.8,.8),9+rnd(-1,4),1.4,()=>[col,.05,7,0]); if(i===4&&j%4===0)S.ell(ex,ey,1.4,1.4,0,15,1.4,()=>[[150,100,148],.05,7,0]); }
    S.cap(x-2.6,-5,x+2.6,-3.6,1.3,1.3,16,16,rope); S.cap(x,-6,x,-9,.8,.8,18,22,rope,{th:1}); }
  S.paint({dx:5,dy:9,tilt:.34}); });

/* ===== FORNAIO ===== */
const loafM=(seed)=>(x,y,u,v)=>{ const n=fb(x*.35+seed,y*.35),cut=Math.min(...[-.45,0,.45].map(q=>Math.abs(u-q-v*.18))); let col=mix([112,66,30],[184,130,70],n*1.5-.25); col=mix(col,[92,52,24],sm(.55,.95,Math.abs(v))*.5); let b=(fb(x*.9,y*.9+seed)-.5)*1.1; if(cut<.075&&Math.abs(v)<.62){ col=mix([206,170,112],[228,200,146],n); b-=1.1; } if(fb(x*1.2+seed,y*1.2)>.66)col=mix(col,[214,198,166],.5); return [col,.07,9,b]; };
const loaf=(S,x,y,a,b,rot,z)=>S.ell(x,y,a,b,rot,z,b*1.15,loafM((x*7+y*3)|0),{warp:.07,flat:.52});
def('forno',[56,76],(c,o)=>{ const S=new Scene(c,96,100,o);
  const H=d=>30*Math.sqrt(Math.max(0,1-(d/44)**2))*.9+6*(d<44?1:0);
  S.add(0,-4,45,(x,y)=>{ const d=Math.hypot(x,y+4); return d<44?H(d):null; },(x,y)=>{ const d=Math.hypot(x,y+4)+(fb(x*.2,y*.2)-.5)*1.6,ring=Math.floor((44-d)/7.6),r0=44-ring*7.6,n=Math.max(5,Math.round(r0/3.2)),a=(Math.atan2(y+4,x)/TAU+1)*n+ring*.5,i=Math.floor(a),fa=a-i,fr=((44-d)/7.6)%1; const m=brick(ring*31+((i%n)+n)%n)(x,y); if(d<5){ return [[22,14,10],0,4,-3]; } if(fa<.07||fr<.09){ m[0]=mix(m[0],[56,44,36],.8); m[3]=-1.2; } m[0]=mix(m[0],[30,22,18],sm(18,4,Math.hypot(x,y+14)-4)*.55); return m; });
  S.ring(0,-4,6.4,6.4,0,2,32,stone(5));
  S.box(0,38,50,18,0,0,12,stone(17),{bv:2,rough:1.6});
  S.add(0,36,20,(x,y)=>Math.abs(x)<17&&y<46&&y>28+(x/17)**2*8?12.6:null,(x,y)=>[[16,10,8],0,4,0]); coals(S,0,40,13,4.6,45,12.8,1.4);
  for(let i=0;i<9;i++){ const a=Math.PI+i/8*Math.PI; S.box(Math.cos(a)*19,38+Math.sin(a)*12,8,6.6,a+Math.PI/2,14,5,brick(i+60),{bv:1.4,rough:.8}); }
  S.paint({dx:8,dy:12}); glow(c,0,34,30,.55); });
def('banco_impasto',[70,44],(c,o)=>{ const S=new Scene(c,132,58,o);
  const flour=(x,y)=>sm(.34,.7,fb(x*.13,y*.13))*sm(38,12,Math.hypot((x+10),y*1.8));
  table(S,120,40,13,i=>(x,y,u,v)=>{ const m=planks(150,112,74)(i)(x,y,u,v); const f=flour(x,y)+(hsh((x*3)|0,(y*3)|0)>.86?.25*sm(46,16,Math.hypot(x+10,y*1.7)):0); m[0]=mix(m[0],[214,204,182],f); return m; },4,7);
  const dough=(seed)=>(x,y)=>{ const n=fb(x*.2+seed,y*.2); return [mix([176,152,106],[220,202,160],n*1.5-.25),.08,9,(n-.5)*2+(fb(x*.7,y*.7)-.5)*.5]; };
  S.ell(-22,-2,14,11,.3,15,11,dough(1),{warp:.14}); S.ell(2,7,7,6,0,15,7,dough(5),{warp:.1}); S.ell(4,-9,6.4,5.4,.4,15,6.4,dough(9),{warp:.1});
  const co=Math.cos(-.55),si=Math.sin(-.55),P=t=>[27+co*t,2+si*t]; S.cap(...P(-17),...P(17),4,4,19,19,PALE,{th:7}); for(const s of [-1,1])S.cap(...P(s*17),...P(s*27),1.8,2.2,19,19,OAK,{th:4});
  S.ell(48,-6,9,9,0,15,7,(x,y,u,v)=>{ const d=Math.hypot(u,v); if(d<.7){ const n=fb(x*.4,y*.4); return [mix([204,194,170],[232,224,204],n),0,4,(n-.5)*3+(1-d)*2]; } return PALE(x,y,u*9,v*9); },{flat:.08}); S.ring(48,-6,8.2,8.2,0,1.3,22,PALE);
  S.paint({dx:6,dy:9}); });
def('cesta_pane',[30,36],(c,o)=>{ const S=new Scene(c,50,44,o);
  const weave=(x,y)=>{ const a=Math.atan2(y/18,x/22)*14,d=Math.hypot(x/22,y/18)*7; const q=(Math.floor(a)+Math.floor(d))&1; const f=q?a%1:d%1; const col=q?[154,114,64]:[112,78,40]; return [mix([48,30,14],col,.45+Math.sin(Math.abs(f)*Math.PI)*.7),.07,9,Math.sin(Math.abs(f)*Math.PI)*1.3]; };
  S.add(0,0,23,(x,y)=>{ const d=Math.hypot(x/22,y/18); return d<1&&d>.76?13-Math.abs(d-.88)*16:null; },weave); S.ring(0,0,21.4,17.4,0,1.5,12,(x,y)=>{ const t=Math.sin((Math.atan2(y,x))*40); return [mix([84,56,28],[176,136,82],.5+t*.45),.07,9,t*.6]; });
  S.add(0,0,19,(x,y)=>Math.hypot(x/17,y/14)<1?3:null,weave);
  loaf(S,-7,-3,10,5.8,-.5,5); loaf(S,7,-4,9,5.6,.7,6); loaf(S,1,6,11,6,.08,7); loaf(S,0,-1,9.4,5.4,1.5,11); S.paint({dx:5,dy:8}); });
def('pala_forno',[52,26],(c,o)=>{ const S=new Scene(c,96,36,o);
  for(const [y,a,z] of [[-6,.05,3],[6,-.07,5]]){ const co=Math.cos(a),si=Math.sin(a),P=t=>[co*t,y+si*t]; S.cap(...P(-44),...P(22),1.8,1.9,z,z,OAK); const [px,py]=P(31); S.curTh=3; S.box(px,py,23,16,a,z-1,2.4,(x,yy,u,v)=>{ const m=PALE(x,yy,u,v); m[0]=mix(m[0],[44,26,12],sm(-2,11,u)*sm(.3,.7,fb(x*.22,yy*.22))*.85); return m; },{bv:1.4,rough:1.2}); S.curTh=1e9; }
  S.paint({dx:4,dy:6}); });

/* ===== MERCANTE ===== */
const BRZ=(seed)=>(x,y)=>{ const n=fb(x*.2+seed,y*.2),v=fb(x*.4,y*.4+seed); let col=mix([112,82,32],[192,152,74],n*1.7-.35); col=mix(col,[70,96,70],sm(.62,.76,v)*.7); return [col,.55,24,(vn(x*.8,y*.8)-.5)*.5]; };
const coin=(S,x,y,z)=>S.ell(x,y,3.1,2.9,rnd(0,3),z,1.2,(X,Y,u,v)=>{ const m=BRZ(7)(X,Y); m[0]=[184+fb(X,Y)*40,146+fb(X,Y)*30,64]; if(Math.abs(Math.hypot(u,v)-.55)<.12)m[3]=.5; return m; },{flat:.15});
def('bancone',[74,44],(c,o)=>{ const S=new Scene(c,138,56,o);
  S.box(0,2,122,30,0,0,12,wood([92,60,36],[32,18,10]),{bv:1,rough:.5}); for(let i=0;i<6;i++)S.box(-50+i*20,2,3.6,31,0,0,13,DARK,{bv:1});
  S.curTh=8; for(let i=0;i<3;i++)S.box(0,-12+i*12+0,130,11.6,0,15,3,planks(124,86,52)(i),{bv:1.2,rough:.6}); S.curTh=1e9;
  S.ell(-22,0,4.4,4.4,0,18,5,BRZ(1)); S.cap(-22,0,-22,-1,1.8,1.8,18,30,BRZ(2)); S.cap(-42,0,-2,0,1.3,1.3,30,30,BRZ(3),{th:2}); rivet(S,-22,0,31,1.8);
  for(const x of [-42,-2]){ S.add(x,0,11,(X,Y)=>{ const d=Math.hypot(X-x,Y); return d<10?20+(d/10)**4*3:null; },BRZ(x+50)); S.ring(x,0,9.6,9.6,0,.9,23,BRZ(9)); for(const a of [0,2.1,4.2])S.cap(x+Math.cos(a)*9,Math.sin(a)*9,x,0,.4,.4,23,30,()=>[[150,118,60],.4,20,0],{th:.8}); }
  for(let i=0;i<14;i++)coin(S,-42+rnd(-5,5),rnd(-5,5),21+rnd(0,2));
  for(let i=0;i<5;i++){ const x=12+rnd(-2,2)+(i%3)*6.4,y=-6+Math.floor(i/3)*9; for(let j=0;j<ri(2,5);j++)coin(S,x+rnd(-.5,.5),y+rnd(-.5,.5),18+j*1.4); }
  S.box(47,0,24,24,.06,18,2.4,wood([96,54,32],[40,20,12]),{bv:.8});
  for(const s of [-1,1])S.add(47+s*5.2,0,13,(x,y)=>{ const u=(x-47)*Math.cos(.06)+y*Math.sin(.06)-s*5.2,v=-(x-47)*Math.sin(.06)+y*Math.cos(.06); return Math.abs(u)<5&&Math.abs(v)<10?21+Math.sin((u*s+5)/10*Math.PI*.7)*2.4:null; },(x,y)=>{ const ln=((y+11)%2.8)<.7&&Math.abs(Math.abs(x-47)-5.2)<3.6&&vn(x*1.4,y*.2)>.35; const n=fb(x*.3,y*.3); return [ln?[72,52,34]:mix([186,168,128],[224,210,172],n*1.5-.25),0,4,0]; });
  S.paint({dx:6,dy:10}); });
def('rotoli_stoffa',[46,40],(c,o)=>{ const S=new Scene(c,80,52,o);
  S.box(0,0,70,40,0,0,5,wood([88,60,38],[30,18,10]),{bv:1.2,rough:.7});
  const C=[[104,38,34],[50,64,88],[138,114,70],[68,84,58],[88,60,80]];
  for(let i=0;i<5;i++){ const y=-15+i*7.6,x0=-30+rnd(-3,3),x1=x0+58+rnd(-4,4),rgb=C[i];
    const cloth=(x,yy,u,v)=>{ const w=(((x*1.7)|0)+((yy*1.7)|0))&1, f=Math.sin(x*.28+fb(x*.1,i)*9+v*.4); let col=[rgb[0],rgb[1],rgb[2]]; col=mix(col,[col[0]*1.3,col[1]*1.3,col[2]*1.3],f*.5+(w?.25:0)); col=mix(col,[150,132,108],sm(.6,.8,fb(x*.18,yy*.18))*.3); return [col,.04,7,f*.55+(w?.18:0)]; };
    S.cap(x0,y,x1,y,4.2,4.2,7+(i%2),7+(i%2),cloth,{warp:.06});
    S.ell(x1+3,y,2,3.6,0,8+(i%2),3,(x,yy,u,v)=>{ const d=Math.hypot(u,v); const ring=Math.sin(d*11); return [mix([rgb[0]*.5,rgb[1]*.5,rgb[2]*.5],[rgb[0]*1.2,rgb[1]*1.2,rgb[2]*1.2],.5+ring*.5),.03,6,ring*.3]; },{flat:.1}); }
  S.paint({dx:5,dy:8}); });
def('anfore',[38,50],(c,o)=>{ const S=new Scene(c,60,58,o);
  const clay=(seed)=>(x,y,u,v)=>{ const n=fb(x*.16+seed,y*.16),p=fb(x*.9,y*.9+seed,3); let col=mix([138,76,44],[190,122,76],n*1.6-.3); col=mix(col,[84,52,34],sm(.5,.76,fb(x*.1,y*.1+seed*3))*.65); if(p<.33)col=mix(col,[78,44,26],(.33-p)*3); col=mix(col,[196,182,152],sm(.68,.78,fb(x*.24+seed,y*.24))*.55); return [col,.1,10,(p-.5)*.6+Math.sin(Math.hypot(u,v)*15)*.14]; };
  for(const [x,y,r,sd] of [[-13,-9,12,1],[12,-11,10,5],[-2,11,13,9],[19,9,8,13]]){ const m=clay(sd); S.ell(x,y,r,r,0,0,r*1.7,m,{flat:.46});
    for(const s of [-1,1])S.ring(x+s*r*.56,y,r*.28,r*.2,0,1.3,r*1.5,m);
    S.add(x,y,r*.5,(X,Y)=>{ const d=Math.hypot(X-x,Y-y); return d<r*.4&&d>r*.24?r*1.7+3-Math.abs(d-r*.32)*1.4:null; },m); S.ell(x,y,r*.25,r*.25,0,r*1.7+1,.6,()=>[[22,12,6],0,4,0]); }
  S.paint({dx:7,dy:11,tilt:.38}); });
/* ---- banco delle verdure ---- */
def('banco_verdure',[82,48],(c,o)=>{ const S_=new Scene(c,150,74,o), W_=wood([128,94,60],[56,36,20]), W2=wood([100,70,44],[36,22,12]);
 S_.box(0,1,142,62,0,0,3,W2,{bv:1.2});
 const cw=33,xs=[-52,-17.4,17.2,51.8];
 xs.forEach((x,i)=>{ /* paglia */
   S_.box(x,0,cw-2,52,0,2,1,(px,py)=>[[56,42,22],0,4,(fb(px,py)-.5)*2]); for(let k=0;k<170;k++){ const a=rnd(0,TAU),px=x+rnd(-13,13),py=rnd(-23,23),l=rnd(2,5); const t=rnd(0,1); S_.cap(px,py,px+Math.cos(a)*l,py+Math.sin(a)*l,.42,.3,3+rnd(0,2),3+rnd(0,2),()=>[mix([112,88,44],[188,162,96],t),.04,6,0]); } });
 /* mele */
 const apple=(x,y,z,r,seed)=>{ S_.ell(x,y,r,r*rnd(.9,1.02),rnd(0,TAU),z,r*1.05,(px,py,u,v)=>{ const n=fb(px*.3+seed,py*.3), st=vn(Math.atan2(v,u)*9+seed,Math.hypot(u,v)*2); let col=mix([150,136,58],[112,30,22],sm(.34,.62,n)+(st-.5)*.5); if(fb(px*1.1+seed,py*1.1)>.7)col=mix(col,[168,140,86],.5); const d=Math.hypot(u+.12,v+.08); let b=0; if(d<.3){ b=-r*.34*(1-d/.3); col=mix(col,[70,50,24],.8*(1-d/.3)); } if(fb(px*.5,py*.5+seed)>.72)col=mix(col,[76,44,22],.55); return [col,.16,16,b+(n-.5)*.4]; },{warp:.05,flat:.5}); const a=rnd(0,TAU); S_.cap(x-r*.1,y-r*.08,x-r*.1+Math.cos(a)*r*.7,y-r*.08+Math.sin(a)*r*.7,.5,.4,z+r*.9,z+r*1.4,()=>[[72,50,28],.04,6,0]); };
 for(const [dx,dy,z] of [[-8,-19,4],[3,-20,4],[9,-10,4],[-3,-11,4],[-10,-3,4],[2,-1,4],[10,2,4],[-5,8,4],[7,12,4],[-9,18,4],[3,21,4],[-2,-6,9],[4,6,9],[-4,14,9]])apple(xs[0]+dx+rnd(-1,1),dy+rnd(-1,1),z,rnd(4.8,6),ri(1,90));
 /* cavoli */
 const cab=(x,y,r,seed,z)=>{ const leaf=(tone)=>(px,py,u,v)=>{ const mid=Math.abs(v+(fb(u*2+seed,v*2)-.5)*.18), side=Math.abs(Math.sin((u*5-Math.abs(v)*6)+fb(px*.3,py*.3)*2.4)); let col=mix([52,70,38],[118,134,80],fb(px*.25+seed,py*.25)*1.6-.3+tone); let b=(fb(px*.7+seed,py*.7)-.5)*1.2; if(mid<.07){ col=mix(col,[176,184,136],.85); b+=.8; } else if(side<.2){ col=mix(col,[158,170,118],.55); b+=.4; } return [col,.08,10,b]; };
   for(let i=0;i<6;i++){ const a=i*TAU/6+seed+rnd(-.2,.2); S_.ell(x+Math.cos(a)*r*.52,y+Math.sin(a)*r*.52,r*.66,r*.6,a,z+rnd(0,2),r*.3,leaf(-.05+i*.015),{warp:.22,wf:.45,sd:seed+i}); }
   S_.ell(x,y,r*.66,r*.62,seed,z+2,r*.74,leaf(.24),{warp:.07,flat:.5}); };
 cab(xs[1]-2,-14,11.5,3,4); cab(xs[1]+3,5,11,17,7); cab(xs[1]-3,19,9.5,8,4);
 /* cipolle */
 const onion=(x,y,z,r,seed)=>{ const a=rnd(0,TAU); S_.ell(x,y,r*1.04,r*.94,a,z,r,(px,py,u,v)=>{ const ang=Math.atan2(v,u-.82), s=vn(ang*13+seed,.5+Math.hypot(u,v)); let col=mix([138,84,40],[196,152,90],fb(px*.28+seed,py*.28)*1.8-.45); col=mix(col,[92,52,28],sm(.6,.85,s)*.8); col=mix(col,[222,194,134],sm(.62,.88,1-s)*.5); return [col,.2,18,(s-.5)*.7]; },{warp:.06}); for(let k=0;k<5;k++){ const b=a+rnd(-.5,.5); S_.cap(x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82,x+Math.cos(a)*r*.82+Math.cos(b)*r*.55,y+Math.sin(a)*r*.82+Math.sin(b)*r*.55,.55,.2,z+r*.45,z+r*.5,()=>[[164,128,76],.05,6,0]); } };
 for(const [dx,dy,z] of [[-8,-20,4],[3,-18,4],[10,-9,4],[-5,-9,4],[2,0,4],[-10,3,4],[10,7,4],[-3,12,4],[7,19,4],[-9,20,4],[0,-11,9],[1,8,9]])onion(xs[2]+dx+rnd(-1,1),dy+rnd(-1,1),z,rnd(4.6,5.8),ri(1,90));
 /* carote con ciuffo */
 for(let k=0;k<17;k++){ const x=xs[3]+rnd(-4,4),y=-20+k*2.35+rnd(-2,2),a=(k%2?0:Math.PI)+rnd(-.3,.3),l=rnd(15,18); const x0=x-Math.cos(a)*l*.44,y0=y-Math.sin(a)*l/2,x1=x+Math.cos(a)*l/2,y1=y+Math.sin(a)*l/2, sd=k*3;
   S_.cap(x0,y0,x1,y1,2.9,.6,4+(k%4)*1.4,4+(k%4)*1.4,(px,py,u,v)=>{ let col=mix([128,60,22],[188,102,36],fb(px*.4+sd,py*.4)*1.7-.35); const ring=vn(u*1.7+sd,3.3); let b=0; if(ring>.7){ col=mix(col,[96,46,18],(ring-.7)*2.6); b=-.4; } col=mix(col,[92,66,40],sm(.58,.78,fb(px*.9,py*.9+sd))*.65); return [col,.07,9,b]; },{warp:.07});
   for(let t=0;t<6;t++){ const b=a+Math.PI+rnd(-.55,.55),q=rnd(3,8); S_.cap(x0,y0,x0+Math.cos(b)*q,y0+Math.sin(b)*q,.6,.3,6+(k%4)*1.4,5+(k%4)*1.4,()=>[mix([54,70,30],[108,122,60],hsh(t,sd)),.03,6,0]); } }
 /* sponde */
 for(let i=0;i<=4;i++)S_.box(-69.2+i*34.6,0,3.4,58,0,6,9,W_,{bv:1,rough:.5});
 for(const y of [-28,28])S_.box(0,y,143,5.4,0,6,10,wood([138,102,66],[60,40,22]),{bv:1.4,rough:.6});
 for(let i=0;i<=4;i++)for(const y of [-28,28])rivet(S_,-69.2+i*34.6,y,16,.8);
 S_.paint({dx:6,dy:9}); });
def('alambicco',[72,50],(c,o)=>{ const S_=new Scene(c,130,76,o), ox=-28;
 /* fornello in pietra con brace */
 for(let i=0;i<13;i++){ const a=i/13*TAU; if(i===3)continue; S_.box(ox+Math.cos(a)*23,Math.sin(a)*23,rnd(9,11),rnd(9,11),a+rnd(-.15,.15),0,rnd(5,7),stone(i*5),{bv:2.4,rough:2.4}); }
 S_.ell(ox,0,21,21,0,0,2,(x,y)=>{ const n=fb(x*.45,y*.45); const hot=sm(.6,.76,n); return [mix([30,24,20],[250,128,30],hot),0,4,(n-.5)*3]; });
 /* caldaia */
 S_.ell(ox,0,18.5,18.5,0,4,13,copper(3),{flat:.45});
 S_.add(ox,0,17,(x,y)=>{ const d=Math.hypot(x-ox,y); return d>14.2&&d<16.4?18:null; },copper(8));
 for(let i=0;i<16;i++){ const a=i/16*TAU+.1; rivet(S_,ox+Math.cos(a)*15.3,Math.sin(a)*15.3,18.4,.95); }
 S_.ell(ox,0,11,11,0,17,9,copper(12),{flat:.5}); S_.ell(ox,0,5,5,0,26,4,copper(19),{flat:.5}); rivet(S_,ox,0,30,2);
 /* collo di cigno verso il refrigerante */
 pipe(S_,[[ox+3,-1],[ox+18,-26],[ox+36,-16],[ox+47,-1]],3.6,2.1,24);
 /* tino di rame/legno con serpentina */
 const bx=22,by=0;
 for(let i=0;i<14;i++){ const a=i/14*TAU; S_.box(bx+Math.cos(a)*13.6,by+Math.sin(a)*13.6,4.6,6.6,a,2,11,wood([108,76,46],[40,24,12]),{bv:1}); }
 S_.ell(bx,by,12,12,0,2,6,(x,y)=>{ const n=fb(x*.25,y*.3); return [mix([20,30,28],[52,70,64],n*1.6-.3),.5,40,(n-.5)*.7]; },{flat:.02});
 S_.add(bx,by,17,(x,y)=>{ const d=Math.hypot(x-bx,y-by); return d>14.4&&d<16?13.6:null; },steel(61,.7));
 for(const [rr_,z] of [[8,10],[4.6,9]])for(let i=0;i<26;i++){ const a=i/26*TAU,b=(i+1)/26*TAU; S_.cap(bx+Math.cos(a)*rr_,by+Math.sin(a)*rr_,bx+Math.cos(b)*rr_,by+Math.sin(b)*rr_,1.25,1.25,z,z,copper(44)); }
 pipe(S_,[[bx-2,by-1],[bx+4,by+2],[bx+14,by+5],[bx+24,by+6]],2.1,1.4,14);
 S_.paint({dx:6,dy:9});
 /* ampolla di vetro che raccoglie */
 const fx=bx+29,fy=6-3;
 const disc=(x,y,r,f)=>{ c.fillStyle=f; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); };
 c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=4*K; c.shadowOffsetX=5*K; c.shadowOffsetY=8*K; disc(fx,fy,10.5,'rgba(120,140,132,.35)'); c.restore();
 let g=c.createRadialGradient(fx+3,fy+4,1,fx,fy,10.5); g.addColorStop(0,'rgba(170,150,84,.85)'); g.addColorStop(.62,'rgba(84,78,40,.82)'); g.addColorStop(.74,'rgba(140,150,136,.28)'); g.addColorStop(1,'rgba(26,32,30,.75)'); disc(fx,fy,10.5,g);
 c.strokeStyle='rgba(214,224,214,.55)'; c.lineWidth=.7; c.beginPath(); c.arc(fx,fy,10.2,0,TAU); c.stroke();
 g=c.createRadialGradient(fx,fy,1,fx,fy,4); g.addColorStop(0,'rgba(24,28,24,.85)'); g.addColorStop(.7,'rgba(150,160,148,.5)'); g.addColorStop(1,'rgba(210,218,206,.8)'); disc(fx,fy,3.6,g); disc(fx,fy,1.9,'rgba(18,20,18,.8)');
 c.strokeStyle='rgba(255,255,246,.75)'; c.lineWidth=1.5; c.lineCap='round'; c.beginPath(); c.arc(fx,fy,7.8,3.5,4.4); c.stroke(); c.lineWidth=.8; c.beginPath(); c.arc(fx,fy,8.4,.5,1); c.stroke(); disc(fx-3.2,fy-3.4,.9,'rgba(255,255,250,.9)'); });
}
