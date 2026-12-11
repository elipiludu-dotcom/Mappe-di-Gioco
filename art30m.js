/* Castello - rifatti materici 2.5D */
{ const {def,Scene,hsh,fb,vn,mix,sm,wood,steel,stone,rope,rivet}=M3;
const IR=steel(5,.78), IR2=steel(9,1), OAK=wood([136,98,62],[54,32,18]), DARK=wood([100,68,44],[38,22,12]), PALE=wood([170,132,90],[100,70,44]), RICH=wood([126,72,44],[46,22,12]);
const glow=(c,x,y,r,a=.7)=>{ c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(255,150,50,${a})`); g.addColorStop(.5,`rgba(200,70,10,${a*.3})`); g.addColorStop(1,'rgba(160,30,0,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.restore(); };
const BRZ=(seed,t=1)=>(x,y)=>{ const n=fb(x*.22+seed,y*.22),v=fb(x*.42,y*.42+seed); let col=mix([108,78,30],[196,156,76],n*1.7-.35); col=mix(col,[64,82,58],sm(.64,.78,v)*.65); return [[col[0]*t,col[1]*t,col[2]*t],.55,24,(vn(x*.8,y*.8)-.5)*.5]; };
const cloth=(rgb,seed,fold=1.6,gold=null)=>(x,y,u,v)=>{ const w=(((x*1.8)|0)+((y*1.8)|0))&1, f=Math.sin(x*.34+fb(x*.09+seed,y*.05)*8); let col=mix([rgb[0]*.72,rgb[1]*.72,rgb[2]*.72],[rgb[0]*1.22,rgb[1]*1.22,rgb[2]*1.22],.5+f*.4+(w?.12:-.12)); col=mix(col,[120,104,84],sm(.62,.82,fb(x*.16,y*.16+seed))*.28); if(gold&&gold(x,y,u,v))col=mix([128,98,42],[198,164,86],fb(x*.9,y*.9)); return [col,.04,7,f*fold+(w?.15:0)]; };
const fur=(x,y)=>[[70,48,30],.02,5,0];
const planks=(r,g,b)=>i=>wood([r+hsh(i,2)*20,g+hsh(i,2)*12,b],[r*.36,g*.34,b*.3]);
const table=(S,w,h,z,mat,n,th=7)=>{ for(const sx of [-1,1])for(const sy of [-1,1])S.box(sx*(w/2-5),sy*(h/2-5),7,7,0,0,z-4,DARK,{bv:1.2}); const p=S.curTh; S.curTh=th; for(let i=0;i<n;i++)S.box(hsh(i,3)*2-1,-h/2+(i+.5)*h/n,w,h/n-.4,(hsh(i,9)-.5)*.006,z,2+hsh(i,5)*.6,mat(i),{bv:1,rough:.7}); S.curTh=p; };
const candle=(S,x,y,z,r=2)=>{ S.cap(x,y,x,y-.6,r,r,z,z+3,(X,Y)=>[mix([204,190,152],[236,224,190],fb(X,Y)),.12,12,0],{th:6}); S.ell(x,y-.6,r*.55,r*.75,0,z+6,2,()=>[[255,214,120],0,4,0,1]); };
const flames=(c,L)=>{ for(const [x,y,r] of L){ glow(c,x,y,r*2.2,.2); c.save(); c.globalCompositeOperation='lighter'; c.fillStyle='rgba(255,196,90,.9)'; c.beginPath(); c.ellipse(x,y,r*.5,r*.85,0,0,TAU); c.fill(); c.restore(); } };

def('candelabro',[26,38],(c,o)=>{ const S=new Scene(c,46,46,o);
  for(let i=0;i<3;i++){ const a=i/3*TAU+.5; S.cap(0,0,Math.cos(a)*11,Math.sin(a)*11,2.2,1.6,3,1,BRZ(i,.75),{th:3}); S.ell(Math.cos(a)*11.6,Math.sin(a)*11.6,2.6,2.2,a,0,2.4,BRZ(i+3,.7)); }
  S.cap(0,0,.1,0,2.4,2.4,2,17,BRZ(8),{th:20}); const pos=[]; for(let i=0;i<5;i++){ const a=i/5*TAU; const x=Math.cos(a)*14,y=Math.sin(a)*14; S.cap(0,0,x,y,1.5,1.3,16,18,BRZ(i+10),{th:2.5}); S.ell(x,y,3.8,3.8,0,17,2,BRZ(i+20),{flat:.3}); candle(S,x,y,19,1.9); pos.push([x,y-9]); } S.ell(0,0,4.4,4.4,0,18,4,BRZ(30)); candle(S,0,0,22,2.4); pos.push([0,-10]); S.paint({dx:9,dy:14,tilt:.4}); flames(c,pos.map(p=>[p[0],p[1],3])); });

/* selvaggina, pane, frutta per i banchetti */
const platter=(S,x,y,z,rx,ry)=>{ S.ell(x,y,rx,ry,0,z,1.4,steel(71,1.05),{flat:.1}); S.ring(x,y,rx-1,ry-1,0,.9,z+1,steel(72,1.15)); };
const roast=(S,x,y,z,a,seed)=>{ const skin=(X,Y,u,v)=>{ const n=fb(X*.3+seed,Y*.3),p=fb(X*.9,Y*.9+seed); let col=mix([100,46,16],[178,100,38],n*1.6-.3); col=mix(col,[50,22,8],sm(.55,.75,fb(X*.2+9,Y*.2))*.8); return [col,.38,24,(p-.5)*1.2]; }; const co=Math.cos(a),si=Math.sin(a); S.ell(x,y,9,6.4,a,z,7,skin,{warp:.07}); for(const s of [-1,1]){ const x0=x+co*5-si*s*4,y0=y+si*5+co*s*4,x1=x+co*11-si*s*5,y1=y+si*11+co*s*5; S.cap(x0,y0,x1,y1,2.8,1.3,z+4,z+3,skin,{th:3}); S.ell(x1+co*1.4,y1+si*1.4,1.5,1.3,0,z+3,1.4,()=>[[206,192,156],.1,10,0]); } };
const fruitPile=(S,x,y,z,n,seed)=>{ S.ell(x,y,9,9,0,z,3,BRZ(seed,.8),{flat:.1}); S.ring(x,y,8.4,8.4,0,1,z+2,BRZ(seed+1)); const C=[[[128,34,22],[168,140,52]],[[76,96,34],[158,150,64]],[[78,40,72],[116,70,108]],[[170,104,30],[196,150,60]]]; for(let i=0;i<9;i++){ const a=R()*TAU,d=i<6?4.6:1.6,k=C[ri(0,3)],r=rnd(2.4,3.4); S.ell(x+Math.cos(a)*d,y+Math.sin(a)*d,r,r,0,z+(i<6?2:5),r*1.1,(X,Y)=>[mix(k[0],k[1],fb(X*.4+i,Y*.4)*1.7-.35),.22,18,(fb(X,Y)-.5)*.4]); } };
const bread=(S,x,y,z,a)=>S.ell(x,y,7.4,4.6,a,z,5.4,(X,Y,u,v)=>{ const n=fb(X*.35,Y*.35); let col=mix([116,68,30],[180,126,68],n*1.5-.25); let b=(fb(X*.9,Y*.9)-.5)*1.2; if(Math.min(...[-.4,.1,.55].map(q=>Math.abs(u-q-v*.2)))<.07&&Math.abs(v)<.6){ col=[206,174,118]; b-=1; } return [col,.06,9,b]; },{warp:.07});
const plate=(S,x,y,z,food)=>{ S.ell(x,y,7.6,7.6,0,z,1,wood([158,116,72],[80,52,28]),{flat:.05}); S.ring(x,y,6.8,6.8,0,.8,z+.6,wood([170,128,84],[90,60,34])); if(food===0)S.ell(x,y,4.2,3,rnd(0,3),z+1,3,(X,Y)=>[mix([84,36,14],[160,86,36],fb(X*.6,Y*.6)*1.5-.25),.3,18,(fb(X,Y)-.5)*1.4],{warp:.2}); else if(food===1){ for(let i=0;i<8;i++){ const g=rnd(0,1); S.ell(x+rnd(-3,3),y+rnd(-3,3),1.5,1.3,rnd(0,3),z+1,1.8,()=>[mix([66,86,30],[150,146,60],g),.15,10,0]); } } else if(food===2)bread(S,x,y,z+1,rnd(0,3)); };
const goblet=(S,x,y,z)=>{ S.cap(x,y,x,y-.1,1.4,1.4,z,z+6,BRZ(3,.9),{th:7}); S.ell(x,y,3.4,3.4,0,z+6,1.6,BRZ(5),{flat:.1}); S.ring(x,y,3,3,0,.8,z+7,BRZ(6,1.1)); S.ell(x,y,2.3,2.3,0,z+7.4,.6,()=>[[52,8,12],.8,40,0]); };
def('tavolo_banchetto',o=>[(o.len||5)*24+22,52],(c,o)=>{ const w=(o.len||5)*48,h=56; const S=new Scene(c,w+30,76,o);
  table(S,w,h,14,planks(104,66,40),5,8);
  S.curTh=2; S.box(0,0,w+7,21,0,17,1.4,cloth([112,30,28],3,.7,(x,y)=>Math.abs(Math.abs(y)-8)<1.3),{bv:.6,rough:.8}); S.curTh=1e9;
  const lights=[]; for(let x=-w/2+22;x<w/2-14;x+=36){ plate(S,x,-19,17,ri(0,3)); plate(S,x+4,19,17,ri(0,3)); goblet(S,x+14,-18,17); goblet(S,x+18,18,17); S.cap(x-11,-22,x-9,-14,.7,.5,18,18,steel(81,1.1),{th:1}); S.cap(x-7,16,x-8,24,.7,.5,18,18,steel(82,1.1),{th:1}); }
  let k=0; for(let x=-w/2+30;x<w/2-20;x+=62,k++){ S.ell(x,0,5,5,0,18,2,BRZ(k),{flat:.2}); for(const d of [-7,0,7]){ S.cap(x,0,x+d,0,1,1,21,22,BRZ(k+3),{th:2}); candle(S,x+d,0,23+(d?0:3),1.8); lights.push([x+d,-(23+(d?0:3)+6)*.42,2.6]); } if(x+31<w/2-20){ const t=ri(0,2); if(t===0){ platter(S,x+31,0,18,15,10); roast(S,x+30,0,19,0,k); } else if(t===1)fruitPile(S,x+31,0,18,9,k); else { platter(S,x+31,0,18,13,9); bread(S,x+27,-1,19,.4); bread(S,x+36,2,19,-.6); } } }
  S.paint({dx:6,dy:9}); flames(c,lights); });

def('pedana_trono',[82,80],(c,o)=>{ const S=new Scene(c,152,112,o);
  for(let i=0;i<3;i++){ const w=144-i*24,h=104-i*20,y=-54+i*4,x=-72+i*12; S.curTh=i?6:5; const nx=Math.round(w/24),ny=Math.round(h/21); for(let a=0;a<nx;a++)for(let b=0;b<ny;b++){ const st=stone(i*50+a*7+b*13); S.box(x+(a+.5)*w/nx,y+(b+.5)*h/ny,w/nx-.5,h/ny-.5,(hsh(a+i,b)-.5)*.04,i*5.5,5.5+hsh(a,b+i)*.5,(X,Y,u,v)=>{ const m=st(X,Y,u,v); m[0]=mix(m[0],[168,158,136],.28+i*.08); m[3]*=.45; return m; },{bv:1.5,rough:1.4}); } }
  S.curTh=2; S.add(0,10,46,(x,y)=>Math.abs(x)<20&&y>-30&&y<52?(y<22?18:y<34?12.6:y<44?7:7)+Math.sin(x*.3+y*.1)*.2:null,cloth([108,28,26],9,.45,(x,y)=>Math.abs(Math.abs(x)-16)<1.2||Math.abs(y+26)<1.2));
  S.paint({dx:6,dy:9}); });

def('stendardo',[28,54],(c,o)=>{ const S=new Scene(c,52,80,o); const inside=(x,y,m)=>Math.abs(x)<17-m&&y>-30&&y<24+(1-Math.abs(x)/17)*14-m;
  S.curTh=3; S.add(0,4,40,(x,y)=>inside(x,y,0)?20+Math.sin(x*.42+Math.sin(y*.07)*1.4)*2.2*sm(-30,0,y):null,cloth([112,26,28],5,.5,(x,y)=>(!inside(x,y,4)&&inside(x,y,2.4))||(Math.abs(x)*1.5+Math.abs(y)<17&&Math.abs(x)*1.5+Math.abs(y)>9))); S.curTh=1e9;
  S.cap(-22,-32,22,-32,3,3,22,22,DARK,{th:6}); for(const s of [-1,1])S.ell(s*23,-32,3.8,3.8,0,23,4.4,BRZ(s+4)); S.paint({dx:7,dy:11,tilt:.3}); });

def('manichino',[36,44],(c,o)=>{ const S=new Scene(c,62,52,o);
  for(const a of [.5,.5+Math.PI/2]){ const co=Math.cos(a),si=Math.sin(a); S.cap(-co*19,-si*19,co*19,si*19,3.4,3.4,2,2,DARK); }
  S.cap(0,0,.1,0,3.6,3.6,3,22,OAK,{th:26}); S.cap(-28,0,28,0,3.4,3.4,22,22,OAK,{th:7}); for(const s of [-1,1])for(let i=0;i<3;i++)S.cap(s*(19+i*2.4),-3.8,s*(20+i*2.4),3.8,1,1,25,25,rope,{th:2});
  const jute=(x,y)=>{ const w=(((x*1.5)|0)+((y*1.5)|0))&1,n=fb(x*.2,y*.2); return [mix([112,88,52],[176,150,100],n*1.5-.25+(w?.18:-.12)),.02,5,(w?.35:0)+(n-.5)*1.4]; };
  S.ell(0,0,13,12,0,20,13,jute,{warp:.09,flat:.55}); for(let i=0;i<190;i++){ const a=R()*TAU,r=rnd(10,13),t=rnd(0,1); S.cap(Math.cos(a)*r,Math.sin(a)*r,Math.cos(a)*(r+rnd(1,6)),Math.sin(a)*(r+rnd(1,6)),.4,.25,25,23,()=>[mix([124,96,44],[198,166,94],t),.04,6,0],{th:1}); }
  for(let i=0;i<32;i++){ const a=i/32*TAU,b=(i+1)/32*TAU; S.cap(Math.cos(a)*7,Math.sin(a)*7,Math.cos(b)*7,Math.sin(b)*7,.9,.9,33,33,()=>[[88,30,22],.04,6,0],{th:1}); } for(let i=0;i<5;i++){ const x=rnd(-8,8),y=rnd(-8,8),a=rnd(0,3); S.cap(x,y,x+Math.cos(a)*5,y+Math.sin(a)*5,.7,.3,34,34,()=>[[48,34,18],0,4,0],{th:1}); }
  S.paint({dx:7,dy:11,tilt:.38}); });

def('armadio',[54,40],(c,o)=>{ const S=new Scene(c,102,46,o);
  S.curTh=40; S.box(0,0,90,30,0,26,3,planks(104,66,42)(1),{bv:1,rough:.4}); S.curTh=1e9;
  S.box(0,0,98,37,0,29,4,planks(122,80,50)(2),{bv:2.4,rough:.4}); S.curTh=6; S.box(0,-1,86,27,0,33,1.6,planks(108,70,44)(3),{bv:1,rough:.3}); S.curTh=1e9;
  S.curTh=6; S.box(-26,-2,22,15,.12,35,6,planks(86,44,34)(5),{bv:1.6}); S.box(-26,-2,3,16,.12,40,2,IR,{bv:.6}); S.ell(18,-1,6,6,0,34,9,(x,y)=>[mix([74,90,96],[128,146,148],fb(x*.3,y*.3)),.5,30,0],{flat:.35}); S.ring(18,-1,3,3,0,1,43,BRZ(4)); S.curTh=1e9;
  S.paint({dx:8,dy:13,tilt:.55});
  if(!S.rot){ const y0=2.6, y1=16; c.save(); c.lineWidth=1; for(const x of [-41,-13.4,14.2]){ c.strokeStyle='rgba(0,0,0,.6)'; c.strokeRect(x,y0,26.8,y1-y0); c.strokeStyle='rgba(230,184,130,.28)'; c.strokeRect(x+2.4,y0+2.4,22,y1-y0-4.8); c.fillStyle='#b08a3c'; c.beginPath(); c.arc(x+22,(y0+y1)/2,1.4,0,TAU); c.fill(); } c.restore(); } });
def('toletta',[42,44],(c,o)=>{ const S=new Scene(c,76,44,o);
  table(S,66,28,13,planks(128,80,50),3,8);
  S.ring(0,-9,14,7,0,2.2,18,BRZ(2)); S.ell(0,-9,12.6,5.8,0,16,1.4,(x,y)=>{ const t=sm(-14,12,x+y*1.4); const hi=Math.abs(x+y*1.8+11)<1.5?.7:0; return [mix(mix([158,178,186],[44,58,66],t),[232,240,244],hi),.8,60,0]; },{flat:.05});
  S.box(18,4,18,5,0,16,3,DARK,{bv:1.4}); for(let x=11;x<26;x+=1.8)S.cap(x,6,x,11,.5,.35,17,16,()=>[[190,174,134],.1,8,0],{th:1});
  S.ell(23,-7,5,4.4,0,16,5,(x,y)=>[mix([160,136,96],[214,196,154],fb(x*.5,y*.5)),.1,10,(fb(x,y)-.5)*.6]); S.ring(-5,7,3.4,3,0,.8,16,BRZ(9));
  for(let i=0;i<9;i++)S.ell(-1+i*1.7,5+Math.sin(i*.8)*2.6,1,1,0,16,1.6,()=>[[216,208,190],.7,40,0]);
  S.paint({dx:6,dy:9}); r13Flask(c,-24,-4,3.4,[110,50,120]); r13Flask(c,-16,1,2.8,[128,32,36]); });

def('banco_cucina',[70,48],(c,o)=>{ const S=new Scene(c,132,62,o);
  table(S,120,42,13,i=>(x,y,u,v)=>{ const m=planks(160,118,76)(i)(x,y,u,v); m[0]=mix(m[0],[92,62,38],sm(.55,.75,fb(x*.14,y*.14))*.55); return m; },4,9);
  S.box(-36,-2,34,26,.03,16,3,PALE,{bv:1.2,rough:.6});
  S.ell(-39,-1,12.5,8.5,.25,19,7,(x,y,u,v)=>{ const n=fb(x*.3,y*.3),vein=Math.abs(Math.sin(x*.5+y*.2+fb(x*.2,y*.2)*8)); let col=mix([98,22,20],[148,50,40],n*1.5-.25); if(vein<.16)col=mix(col,[192,150,128],.7); if(v<-.55)col=mix([188,160,116],[214,192,150],n); return [col,.3,22,(n-.5)*1.2]; },{warp:.14}); S.ell(-33,-1,3,3,0,26,2,()=>[[210,196,162],.15,12,0]);
  S.box(-23,-5,7,15,.1,19,2,steel(91,1),{bv:.6}); S.cap(-23,3,-23.4,13,2,1.8,20,20,DARK,{th:3});
  const veg=(x,y,r,c0,c1,s)=>S.ell(x,y,r,r*.9,rnd(0,3),16,r*1.1,(X,Y)=>[mix(c0,c1,fb(X*.4+s,Y*.4)*1.7-.35),.14,14,(fb(X*.8,Y*.8)-.5)*.8],{warp:.1});
  for(let i=0;i<5;i++)veg(-8+rnd(-6,6),-9+rnd(-5,5),rnd(3,4),[120,72,30],[186,142,84],i); for(let i=0;i<4;i++)veg(6+rnd(-6,6),-11+rnd(-3,3),rnd(2.6,3.6),[66,86,30],[146,150,66],i+9);
  for(const [x,y,i] of [[6,7,0],[14,4,1],[1,12,2]]){ const a=-.5+i*.18,co=Math.cos(a),si=Math.sin(a); S.cap(x-co*8,y-si*8,x+co*9,y+si*9,2.8,.6,18,17,(X,Y,u)=>{ let col=mix([132,62,22],[190,104,36],fb(X*.4,Y*.4)*1.7-.35); const g=vn(u*1.7+i,3); if(g>.7)col=mix(col,[96,46,18],(g-.7)*2.6); return [col,.08,9,g>.7?-.35:0]; },{warp:.07}); for(let t=0;t<6;t++){ const b=a+Math.PI+rnd(-.5,.5),q=rnd(3,8); S.cap(x-co*8,y-si*8,x-co*8+Math.cos(b)*q,y-si*8+Math.sin(b)*q,.6,.3,19,17,()=>[mix([54,70,30],[108,122,60],hsh(t,i)),.03,6,0],{th:1}); } }
  S.ell(33,-3,13.5,13.5,0,16,8,steel(95,.6),{flat:.12}); S.ring(33,-3,12.6,12.6,0,1.5,23,steel(96,.85)); S.ell(33,-3,11.4,11.4,0,22,1,(x,y)=>{ const n=fb(x*.3,y*.3); return [mix([98,54,20],[160,100,40],n*1.5-.25),.5,34,(n-.5)*1.2]; },{flat:.05}); for(let i=0;i<10;i++){ const a=R()*TAU,d=rnd(0,8); S.ell(33+Math.cos(a)*d,-3+Math.sin(a)*d,rnd(1.2,2.4),rnd(1,2),rnd(0,3),22.6,1.6,()=>[[176,124,52],.2,14,0],{warp:.3}); }
  S.ell(50,9,8,8,0,16,8,(x,y)=>[mix([120,80,46],[178,136,88],fb(x*.3,y*.3)*1.5-.25),.14,12,(fb(x,y)-.5)*.5],{flat:.3}); S.ring(50,9,5,5,0,1.2,24,PALE); S.ell(50,9,3.8,3.8,0,23,1,()=>[[222,214,192],0,4,0]);
  S.paint({dx:6,dy:9}); });

def('girarrosto',[72,62],(c,o)=>{ const S=new Scene(c,134,84,o);
  for(let i=0;i<6;i++)S.box(-50+i*20,-28,19.4,15,(hsh(i,1)-.5)*.05,0,24+hsh(i,2)*2,stone(i*11),{bv:2.2,rough:1.8});
  for(const s of [-1,1])for(let j=0;j<3;j++)S.box(s*52,-14+j*13.4,17,12.8,(hsh(j,s+3)-.5)*.06,0,17+hsh(j,s+5)*3,stone(j*7+s*31+40),{bv:2.2,rough:1.8});
  S.box(0,3,88,46,0,0,2,(x,y)=>[mix([16,12,10],[46,40,36],fb(x*.3,y*.3)*sm(.4,.7,fb(x*.07,y*.07))),0,4,(fb(x*.5,y*.5)-.5)*2]);
  for(let i=0;i<150;i++){ const a=R()*TAU,d=Math.sqrt(R()),x=Math.cos(a)*d*38,y=4+Math.sin(a)*d*17,r=rnd(1.4,3.4),h=(1-d)*1.2+rnd(-.1,.5); S.ell(x,y,r,r*.8,rnd(0,3),2+rnd(0,2),r*.8,(X,Y)=>{ const n=fb(X*.9+i,Y*.9); return h>.35&&n<.74?[mix([176,40,8],[255,196,60],h-.35),0,4,0,1]:[mix([24,20,18],[74,68,62],n),.1,8,(n-.5)*1.4]; },{warp:.35,wf:.5,sd:i}); }
  for(const a of [-1,1])S.cap(-30,9*a+5,28,-2*a+8,3,2.4,5,5,(x,y)=>{ const n=fb(x*.4,y*.4); return [n>.6?[230,100,20]:mix([30,20,14],[78,52,32],n),0,4,0,n>.6]; });
  S.paint({dx:6,dy:9}); glow(c,0,4,54,.8);
  const T=new Scene(c,134,84,o);
  for(const s of [-1,1]){ T.cap(s*48,8,s*48,2,2,2,10,26,IR,{th:30}); T.ring(s*48,2,3,3,0,1.2,26,IR2); }
  T.cap(-56,2,56,2,1.5,1.5,28,28,IR2,{th:3});
  const skin=(x,y,u,v)=>{ const n=fb(x*.2,y*.2),p=fb(x*.7,y*.7); let col=mix([96,42,14],[180,98,36],n*1.7-.35); col=mix(col,[44,18,6],sm(.52,.74,fb(x*.12+5,y*.3))*.85); return [col,.45,26,(p-.5)*1.4+Math.sin(x*.55+n*4)*.15]; };
  T.ell(-1,2,24,10.5,0,22,12,skin,{warp:.025,p:2.3}); T.ell(-25,2,7.4,6.2,0,24,8,skin,{warp:.03}); T.cap(-29,2,-36,2,4,2.4,27,26,skin,{th:6}); for(const s of [-1,1]){ T.ell(-28,2+s*4.6,2,2.8,s*.7,33,2,skin); T.cap(12,2+s*7,27,2+s*3.4,3.4,1.5,30,29,skin,{th:5}); T.cap(-14,2+s*7,-27,2+s*8,2.8,1.4,28,27,skin,{th:4}); }
  for(const x of [-12,10]){ let p=null; for(let i=0;i<=8;i++){ const t=i/8*2-1,q=[x+t*1.5,2+t*11,22+13*Math.sqrt(Math.max(0,1-t*t*.9))]; if(p)T.cap(p[0],p[1],q[0],q[1],.8,.8,p[2],q[2],rope,{th:1}); p=q; } }
  T.cap(56,2,56,12,1.4,1.4,28,28,IR,{th:3}); T.cap(54,12,62,12,2,2,28,28,DARK,{th:4});
  T.paint({dx:4,dy:12}); });

def('panca_chiesa',o=>[(o.len||3)*24+12,34],(c,o)=>{ const w=(o.len||3)*48-14; const S=new Scene(c,w+16,44,o);
  S.curTh=7; S.box(0,1,w,15,0,9,3,planks(114,74,46)(4),{bv:1.4,rough:.5}); S.box(0,15,w,5,0,3,3,DARK,{bv:1,rough:.5}); S.box(0,-11,w,6,0,22,4,planks(100,64,40)(6),{bv:2,rough:.5}); S.curTh=1e9;
  for(const x of [-w/2,w/2]){ S.box(x,0,7,34,0,0,20,DARK,{bv:2,rough:.4}); S.ell(x,-12,3.4,3.4,0,21,6,DARK); S.ring(x,-12,2.4,2.4,0,.9,26,BRZ(3)); }
  S.paint({dx:5,dy:9}); });

def('pelle_orso',[56,60],(c,o)=>{ const S=new Scene(c,92,104,o);
  const P=[[-6,-34],[6,-34],[10,-22],[30,-34],[38,-24],[22,-8],[22,8],[40,22],[32,34],[12,24],[0,40],[-12,24],[-32,34],[-40,22],[-22,8],[-22,-8],[-38,-24],[-30,-34],[-10,-22]];
  const sd=(x,y)=>{ let inside=false,d=1e9; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [xi,yi]=P[i],[xj,yj]=P[j]; if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)inside=!inside; const dx=xj-xi,dy=yj-yi; let t=((x-xi)*dx+(y-yi)*dy)/(dx*dx+dy*dy); t=t<0?0:t>1?1:t; d=Math.min(d,Math.hypot(x-xi-dx*t,y-yi-dy*t)); } return inside?d:-d; };
  S.curTh=3; S.add(0,3,48,(x,y)=>{ const d=sd(x,y)+(fb(x*.4,y*.4)-.5)*4; return d>0?Math.min(3,d*.6):null; },(x,y)=>{ const n=fb(x*.12,y*.12); return [mix([36,22,12],[100,70,44],n*1.6-.3),.02,5,(fb(x*.9,y*.9)-.5)*1.6]; }); S.curTh=1e9;
  for(let i=0;i<4200;i++){ const x=rnd(-40,40),y=rnd(-36,40); if(sd(x,y)<.5)continue; const a=Math.atan2(y-2,x)+rnd(-.35,.35),L=rnd(1.4,3.2),t=fb(x*.1,y*.1)+rnd(-.2,.25),mid=Math.exp(-x*x/40); S.cap(x,y,x+Math.cos(a)*L,y+Math.sin(a)*L,.42,.2,3+rnd(0,.7),2.8,()=>[mix(mix([58,36,20],[114,80,50],t*1.5-.25),[30,18,10],mid*.55),.07,8,0],{th:1}); }
  const head=(x,y)=>{ const n=fb(x*.3,y*.3),s=vn(x*2.4,y*.6); return [mix([50,32,18],[122,88,56],n*1.3-.2+(s-.5)*.7),.04,7,(s-.5)*1.1]; };
  S.ell(0,-35,10,9.4,0,2,11,head,{warp:.07}); S.ell(0,-45,5,7,0,3,8,head,{warp:.05}); S.ell(0,-51,2.6,2,0,7,3,()=>[[14,10,8],.4,24,0]);
  for(const s of [-1,1]){ S.ell(s*7.6,-30,3.2,3,0,9,3.4,head); S.ell(s*7.6,-30.6,1.6,1.5,0,12,1.2,()=>[[34,20,12],0,4,0]); S.ell(s*3.8,-40,1.2,.9,s*.5,12,1.4,()=>[[12,8,6],.6,40,0]); for(const [lx,ly] of [[34,-29],[36,29]])for(let k=-1;k<=1;k++){ const a=Math.atan2(ly,s*lx)+k*.3; S.cap(s*lx,ly,s*lx+Math.cos(a)*5,ly+Math.sin(a)*5,1,.2,5,4,()=>[[40,32,24],.4,20,0],{th:1}); } }
  S.paint({dx:3,dy:4,tilt:.34}); });

def('scalone',[104,104],(c,o)=>{ const S=new Scene(c,196,196,o); const n=10,R1=94,R0=26;
  const polar=(x,y)=>{ let a=Math.atan2(y,x); if(a<0)a+=TAU; return [Math.hypot(x,y),(a-Math.PI)/(Math.PI/2)]; };
  S.curTh=5; for(let i=0;i<n;i++){ const st=stone(200+i*17); S.add(-R1/2,-R1/2,R1*.75,(x,y)=>{ const [r,t]=polar(x,y); if(r<R0||r>R1||t<i/n||t>(i+1)/n)return null; const e=(t*n-i); return 3+(n-1-i)*3+Math.min(1,Math.min(e,1-e)*9)*1.6; },(x,y)=>{ const m=st(x,y); m[0]=mix(m[0],[168,158,138],.4); m[3]*=.35; return m; }); }
  S.curTh=7; for(const rr_ of [R0,R1])for(let i=0;i<22;i++){ const a=Math.PI+(i+.5)/22*Math.PI/2; const t=(i+.5)/22; S.box(Math.cos(a)*rr_,Math.sin(a)*rr_,rr_*Math.PI/2/22+(rr_<40?1.6:.2),8,a+Math.PI/2,4+(1-t)*24,5,stone(i*3+rr_),{bv:1.8,rough:1}); }
  for(const [x,y,z] of [[-R0,0,30],[0,-R0,10]]){ S.box(x,y,10,10,0,0,z,stone(x+y+7),{bv:2.4,rough:1}); S.ell(x,y,4,4,0,z,5,BRZ(x*.1)); }
  S.paint({dx:6,dy:9,tilt:.3}); });
/* ---- armatura ---- */
def('armatura',[38,54],(c,o)=>{ const S_=new Scene(c,66,78,o);
 S_.box(0,3,42,40,0,0,3,stone(4),{bv:2.4,rough:2.2});
 for(const s of [-1,1]){ /* braccia */
   S_.cap(s*14,1,s*16,11,4.6,3.8,6,7,steel(3+s,.9)); S_.ell(s*16,12,4.4,3.6,0,8,4,steel(9,1.05)); S_.cap(s*16,13,s*11,21,3.7,3.2,7,8,steel(5+s));
   S_.ell(s*10,22.5,3.4,3.8,s*.5,7,3.4,steel(8,.85)); for(let i=0;i<4;i++)S_.cap(s*(11.4-i*1.7),23,s*(10.4-i*1.9),27.6-Math.abs(i-1.4)*.6,.85,.65,9,8.4,steel(11+i,.9)); }
 /* faldali */
 for(let i=0;i<3;i++)S_.box(0,10+i*4.2,19-i*.6+i*2,5,0,8-i*2,3,steel(20+i,.95-i*.06),{bv:2});
 /* petto */
 S_.ell(0,2,12.5,10.5,0,8,9,(x,y,u,v)=>{ const m=steel(2)(x,y,u,v); if(Math.abs(u)<.07)m[3]+=1; return m; },{p:2.5,flat:.55});
 for(const s of [-1,1]){ /* spallacci a lamelle */
   for(let i=3;i>=0;i--)S_.ell(s*(13+i*1.7),-2+i*1.1,6.8-i*.5,8.2-i*.7,s*.25,13-i*2.1,5.2,(x,y,u,v)=>{ const m=steel(30+i+s,1.02-i*.04)(x,y,u,v); const d=Math.hypot(u,v); if(d>.78&&d<.9)m[3]+=.6; if(d>.9)m[0]=mix(m[0],[128,102,62],.7); return m; },{p:2.2});
   for(const a of [-1.7,-.6,.6,1.7])rivet(S_,s*13+s*Math.cos(a)*4.6,-2+Math.sin(a)*5.8,18.2,.75); }
 S_.ell(0,-1,6.6,6.2,0,17,2.4,steel(41,.8));
 /* elmo */
 S_.ell(0,-2.6,7.4,8.6,0,18,7.6,(x,y,u,v)=>{ const m=steel(6,1.08)(x,y,u,v); if(v>.38&&v<.5&&Math.abs(u)<.78){ m[0]=[10,9,8]; m[1]=0; m[3]=-2.2; } if(v>.58&&v<.9&&Math.abs(u)>.14&&Math.abs(u)<.55&&((u*13)%2+2)%2<.8){ m[0]=[14,12,10]; m[1]=0; m[3]=-1; } if(Math.abs(u)<.09&&v<.36)m[3]+=1.3*(1-Math.abs(u)/.09); return m; },{flat:.55});
 for(const s of [-1,1])rivet(S_,s*6.4,.4,22,1);
 /* alabarda */
 S_.cap(23,30,21,-26,1.5,1.5,9,12,wood([112,76,44],[48,28,14]));
 S_.cap(21,-26,20.6,-36,2.2,.2,12,12,steel(50,1.15),{fl:.5}); S_.ell(24.4,-25,4.4,6,0,11,2,steel(51,1.05),{p:1.5,warp:.05}); S_.cap(21,-24,16.6,-22,1.2,.3,12,12,steel(52));
 S_.cap(21,-24,21,-19,2,2,12.2,12.2,rope);
 S_.paint({dx:6,dy:9}); });
/* ---- salumi appesi ---- */
def('prosciutti',[62,40],(c,o)=>{ const S_=new Scene(c,112,54,o);
 S_.box(0,-13,102,7,.004,8,5,wood([104,74,46],[40,24,12]),{bv:2,rough:.9});
 for(const x of [-50,50])S_.box(x,-13,7,10,0,13,3,steel(7,.6),{bv:1.2});
 const ham=(x,seed,len)=>{ const body=(px,py,u,v)=>{ const n=fb(px*.2+seed,py*.2), m=fb(px*.55,py*.55+seed), fat=fb(px*.13+seed*2,py*.1); let col=mix([58,28,18],[128,66,38],n*1.8-.4); col=mix(col,[168,132,92],sm(.6,.72,fat)*.8); if(m>.62)col=mix(col,[176,166,140],(m-.62)*3); if(v>.55)col=mix(col,[44,24,14],(v-.55)*1.4); return [col,.13,10,(fb(px*.45+seed,py*.45)-.5)*1.7+Math.sin(u*9+n*6)*.25]; };
   S_.ell(x,7+len,7.8,11,rnd(-.1,.1),2,7,body,{warp:.13,sd:seed,pear:.28});
   S_.cap(x,-3,x,3+len,2.6,4.4,5,3,body,{warp:.12});
   S_.ell(x,-4,2.5,2.9,0,8,2.6,(px,py)=>[mix([190,170,130],[118,92,60],fb(px*.8,py*.8)*1.6-.3),.1,10,(fb(px,py)-.5)*.8]);
   S_.cap(x-2.8,-.6,x+2.8,.8,1,1,9,9,rope); S_.cap(x,-3,x,-14,.8,.8,13,14,rope); S_.cap(x-1.6,-16,x+1.6,-10,1,1,14,14,rope); };
 const salame=(x,seed,len,tilt)=>{ const body=(px,py,u,v)=>{ const n=fb(px*.35+seed,py*.35), mould=fb(px*.8+seed,py*.8); let col=mix([70,28,22],[122,54,40],n*1.7-.35); col=mix(col,[170,162,146],sm(.46,.66,mould)*.9); const net=Math.min(Math.abs(((u*.34+v*.34)%1+1)%1-.5),Math.abs(((u*.34-v*.34)%1+1)%1-.5)); let b=(mould-.5)*.8; if(net<.07){ col=[150,122,80]; b+=.45; } else b-=0; return [col,.06,8,b]; };
   S_.cap(x,-1,x+tilt,len,3.1,3.4,4,3,body,{warp:.08}); S_.cap(x,-2,x,-14,.7,.7,9,13,rope); S_.ell(x,-1,1.7,2.2,0,6,2,rope?((px,py)=>[[128,100,66],.05,6,(fb(px,py)-.5)]):null); };
 ham(-37,3,0); salame(-24,11,17,-1.4); salame(-17,12,14,1); ham(-2,8,1); salame(12,15,18,.6); salame(19,16,15,1.8); ham(35,19,-1);
 S_.paint({dx:5,dy:8}); });
}
