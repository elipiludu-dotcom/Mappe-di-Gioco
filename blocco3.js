/* villaggio, porto e citta': tetti chiusi, resa materica 2.5D */
(()=>{
let VCUT=false;
/* Bozza villaggio: tetti chiusi in 2.5D (luce da alto-sinistra) */
const VL={x:-.6,y:-.8};
function vPoly(c,P){ c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); }
function vShade(nx,ny){ return nx*VL.x+ny*VL.y; } /* -1 .. 1 */
const vHsl=(h,s,l,a=1)=>`hsla(${h},${s}%,${Math.max(3,Math.min(88,l))}%,${a})`;
/* una falda in coordinate locali: u lungo il colmo, v dal colmo (0) alla gronda (d) */
function vSlope(c,P,L,d,sg,mat,lum,seed){ R=mulberry(seed); c.save(); vPoly(c,P); c.clip(); const x0=-L/2-6, x1=L/2+6;
  c.save(); c.scale(1,sg);
  if(mat==='paglia'){ c.fillStyle=vHsl(38,34,31+lum); c.fillRect(x0,0,L+12,d+8);
    for(let i=0;i<L*d*.2;i++){ const u=rnd(x0,x1), v=rnd(-3,d+5), len=rnd(4,11); c.strokeStyle=vHsl(rnd(34,46),rnd(24,48),rnd(20,52)+lum,.85); c.lineWidth=rnd(.5,1.3); c.beginPath(); c.moveTo(u,v); c.lineTo(u+rnd(-1.6,1.6),v+len); c.stroke(); }
    for(let v=17;v<d-4;v+=rnd(15,19)){ for(let u=x0;u<x1;u+=2.2){ const j=rnd(-2.2,2.4); c.fillStyle=vHsl(30,30,9,rnd(.18,.5)); c.fillRect(u,v+j,2.4,rnd(1.2,3.2)); c.fillStyle=vHsl(44,40,58+lum,rnd(.1,.35)); c.fillRect(u,v+j-2.6,1.6,2.2); } } }
  else { const tw=mat==='ardesia'?10:mat==='coppi'?9:13, th=mat==='ardesia'?9:mat==='coppi'?11:12;
    const base=mat==='ardesia'?[222,10,34]:mat==='coppi'?[12,40,31]:[28,26,28]; c.fillStyle=vHsl(base[0],base[1],12); c.fillRect(x0,0,L+12,d+8);
    let row=0; for(let v=-2;v<d+4;v+=th,row++){ for(let u=x0-(row%2)*tw/2;u<x1;u+=tw){ const l=base[2]+lum+rnd(-7,8)+(R()<.07?-9:0), h=base[0]+rnd(-6,8); const j=rnd(-1,1.4);
        const g=c.createLinearGradient(0,v,0,v+th+2); g.addColorStop(0,vHsl(h,base[1],l-8)); g.addColorStop(.75,vHsl(h,base[1],l+2)); g.addColorStop(1,vHsl(h,base[1],l+9)); c.fillStyle=g;
        c.beginPath(); if(mat==='coppi'){ c.moveTo(u+.5,v); c.lineTo(u+tw-.5,v); c.lineTo(u+tw-.5,v+th-2+j); c.quadraticCurveTo(u+tw/2,v+th+4+j,u+.5,v+th-2+j); } else { c.moveTo(u+.5,v); c.lineTo(u+tw-.6,v); c.lineTo(u+tw-.6,v+th+j); c.lineTo(u+.6,v+th+j+rnd(-1,1)); } c.fill();
        c.fillStyle='rgba(0,0,0,.34)'; c.fillRect(u+.5,v+th+j+(mat==='coppi'?1:0),tw-1.4,1.6); } } }
  /* muschio, sporco, ombra sotto il colmo e alla gronda */
  for(let i=0;i<L*d/1500;i++){ const u=rnd(x0,x1), v=rnd(d*.2,d), r=rnd(6,20); const g=c.createRadialGradient(u,v,0,u,v,r); const col=R()<.55?'62,78,34':'22,16,8'; g.addColorStop(0,`rgba(${col},${rnd(.18,.45)})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.fillRect(u-r,v-r,2*r,2*r); }
  let g=c.createLinearGradient(0,0,0,d); g.addColorStop(0,'rgba(255,236,190,.16)'); g.addColorStop(.12,'rgba(0,0,0,0)'); g.addColorStop(.7,'rgba(0,0,0,.04)'); g.addColorStop(1,'rgba(0,0,0,.26)'); c.fillStyle=g; c.fillRect(x0,-4,L+12,d+12);
  c.restore(); c.restore(); }
/* ombra portata: l'impronta trascinata verso basso-destra */
function vCast(c,P,h){ if(VCUT)return; c.save(); c.filter=`blur(${6*K}px)`; c.fillStyle='rgba(6,8,4,.52)'; c.beginPath(); for(let t=0;t<=1;t+=.125){ P.forEach((p,i)=>i?c.lineTo(p[0]+h*.8*t,p[1]+h*t):c.moveTo(p[0]+h*.8*t,p[1]+h*t)); c.closePath(); } c.fill('nonzero'); c.restore(); }
function vWall(c,A,B,h,nx,seed,stone){ R=mulberry(seed); const sh=vShade(nx,.4), L=Math.hypot(B[0]-A[0],B[1]-A[1]); const q=(t,v)=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t+v*h];
  vPoly(c,[q(0,0),q(1,0),q(1,1),q(0,1)]); c.fillStyle=stone?vHsl(34,8,30+sh*12):vHsl(34,26,44+sh*14); c.fill(); c.save(); c.clip();
  for(let i=0;i<L*h*.06;i++){ const p=q(R(),R()); c.fillStyle=vHsl(30,18,rnd(18,56),.35); c.fillRect(p[0],p[1],rnd(1,3),rnd(1,3)); }
  const beam=(a,b,w)=>{ c.strokeStyle=vHsl(24,32,15+sh*7); c.lineWidth=w; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); };
  const n=Math.max(1,Math.round(L/38)); beam(q(0,.04),q(1,.04),6); beam(q(0,.9),q(1,.9),4); for(let i=0;i<=n;i++)beam(q(i/n,0),q(i/n,1),4.5);
  for(let i=0;i<n;i++){ if(i%2===0&&n>1){ const a=q((i+.32)/n,.28), b=q((i+.68)/n,.28); vPoly(c,[a,b,q((i+.68)/n,.76),q((i+.32)/n,.76)]); c.fillStyle='#171c22'; c.fill(); beam(q((i+.5)/n,.28),q((i+.5)/n,.76),1.6); } else if(R()<.5)beam(q(i/n,.9),q((i+1)/n,.1),3); }
  const g=c.createLinearGradient(0,A[1],0,A[1]+h); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(.55,'rgba(0,0,0,.05)'); g.addColorStop(1,'rgba(0,0,0,.2)'); c.fillStyle=g; c.fillRect(Math.min(A[0],B[0])-4,Math.min(A[1],B[1])-4,Math.abs(B[0]-A[0])+8,Math.abs(B[1]-A[1])+h+8); c.restore(); }
/* casa: centro (quadretti), lunghezza e larghezza, angolo in gradi */
function vHouse(c,cx,cy,lw,wd,deg,mat,o={}){ const L=lw*S, W=wd*S, a=deg*Math.PI/180, ca=Math.cos(a), sa=Math.sin(a), X=cx*S, Y=cy*S, seed=Math.round(cx*97+cy*131+lw*7)+((o.seed||0)%9973);
  const T=(u,v)=>[X+u*ca-v*sa, Y+u*sa+v*ca]; const P=[T(-L/2,-W/2),T(L/2,-W/2),T(L/2,W/2),T(-L/2,W/2)]; const hw=o.hw||22;
  vCast(c,P,hw+W*.2);
  /* basamento e pareti viste di scorcio sotto la gronda */
  const In=[T(-L/2+7,-W/2+7),T(L/2-7,-W/2+7),T(L/2-7,W/2-7),T(-L/2+7,W/2-7)];
  c.save(); c.filter=`blur(${3*K}px)`; c.fillStyle='rgba(0,0,0,.5)'; vPoly(c,In.map(p=>[p[0]+3,p[1]+hw+3])); c.fill(); c.restore();
  for(let i=0;i<4;i++){ const A=In[i],B=In[(i+1)%4]; const ex=B[0]-A[0], ey=B[1]-A[1], n=Math.hypot(ex,ey), nx=ey/n, ny=-ex/n; if(ny>.04)vWall(c,A,B,hw,nx,seed+i,o.stone); }
  const hip=o.hip||0; const r0=-L/2+hip, r1=L/2-hip;
  const lit=(sg)=>{ const nx=-sa*sg, ny=ca*sg; return vShade(nx,ny)*13; };
  c.save(); c.translate(X,Y); c.rotate(a);
  vSlope(c,[[-L/2,0],[r0,0],[r1,0],[L/2,0],[L/2,-W/2],[-L/2,-W/2]].filter((p,i)=>true),L,W/2,-1,mat,lit(-1),seed+11);
  vSlope(c,[[-L/2,0],[L/2,0],[L/2,W/2],[-L/2,W/2]],L,W/2,1,mat,lit(1),seed+12);
  if(hip){ for(const e of [-1,1]){ c.save(); c.translate(e*L/2,0); c.rotate(-e*Math.PI/2); const tri=[[0,-hip],[W/2,0],[-W/2,0]]; c.save(); c.translate(0,-hip); const lum=vShade(ca*e,sa*e)*13; vSlope(c,[[0,0],[W/2,hip],[-W/2,hip]],W,hip,1,mat,lum,seed+20+e); c.restore();
      c.strokeStyle='rgba(20,12,4,.45)'; c.lineWidth=3; c.beginPath(); c.moveTo(-W/2,0); c.lineTo(0,-hip); c.lineTo(W/2,0); c.stroke(); c.restore(); } }
  /* colmo */
  c.lineCap='round'; const ridge=(col,w,dy)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(r0+(hip?0:2),dy); c.lineTo(r1-(hip?0:2),dy); c.stroke(); };
  ridge('rgba(0,0,0,.45)',mat==='paglia'?15:9,3);
  if(mat==='paglia'){ ridge(vHsl(36,32,34),13,0); R=mulberry(seed+3); for(let u=r0;u<r1;u+=1.7){ c.strokeStyle=vHsl(rnd(34,46),38,rnd(26,58),.9); c.lineWidth=1; c.beginPath(); c.moveTo(u+rnd(-2,2),-6.5); c.lineTo(u+rnd(-2,2),6.5); c.stroke(); } for(let u=r0+14;u<r1-6;u+=27){ c.strokeStyle=vHsl(26,35,16); c.lineWidth=2.4; c.beginPath(); c.moveTo(u,-7.5); c.lineTo(u,7.5); c.stroke(); } ridge('rgba(255,235,185,.3)',2.5,-3); }
  else { const col=mat==='ardesia'?[220,8,46]:mat==='coppi'?[14,42,40]:[28,30,30]; ridge(vHsl(...col),8,0); ridge('rgba(255,240,210,.35)',2,-2.2); R=mulberry(seed+3); for(let u=r0+8;u<r1;u+=13){ c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(u,-4,1.4,8); } }
  /* travi di testa e bordo di gronda */
  if(!hip)for(const e of [-1,1]){ c.strokeStyle=vHsl(24,30,17); c.lineWidth=5.5; c.beginPath(); c.moveTo(e*(L/2-2),-W/2); c.lineTo(e*(L/2-2),W/2); c.stroke(); c.strokeStyle='rgba(255,230,190,.22)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(e*(L/2-3.6),-W/2); c.lineTo(e*(L/2-3.6),W/2); c.stroke(); }
  if(mat==='paglia'){ R=mulberry(seed+5); for(const [x0,y0,x1,y1] of [[-L/2,-W/2,L/2,-W/2],[-L/2,W/2,L/2,W/2],[-L/2,-W/2,-L/2,W/2],[L/2,-W/2,L/2,W/2]]){ const n=Math.hypot(x1-x0,y1-y0)/2; for(let i=0;i<n;i++){ const t=i/n, x=x0+(x1-x0)*t, y=y0+(y1-y0)*t, ox=x0===x1?Math.sign(x0):0, oy=y0===y1?Math.sign(y0):0; c.strokeStyle=vHsl(rnd(34,44),34,rnd(20,46)); c.lineWidth=rnd(1,2); c.beginPath(); c.moveTo(x-ox*3,y-oy*3); c.lineTo(x+ox*rnd(0,4)+rnd(-1,1),y+oy*rnd(0,4)+rnd(-1,1)); c.stroke(); } } }
  c.restore();
  if(o.chim){ const [ux,vy]=o.chim; vChimney(c,...T(ux*S,vy*S),seed); } }
function vChimney(c,x,y,seed){ R=mulberry(seed+9); c.save(); c.filter=`blur(${2.5*K}px)`; c.fillStyle='rgba(0,0,0,.5)'; vPoly(c,[[x-11,y-9],[x+11,y-9],[x+28,y+22],[x+6,y+22]]); c.fill(); c.restore();
  c.fillStyle=vHsl(26,10,22); c.fillRect(x-11,y-4,22,20); c.fillStyle=vHsl(30,9,48); c.fillRect(x-12,y-14,24,18);
  for(let i=0;i<34;i++){ c.fillStyle=vHsl(30,10,rnd(28,60),.8); c.fillRect(x-12+rnd(0,20),y-14+rnd(0,15),rnd(2,6),rnd(2,4)); } for(let i=0;i<14;i++){ c.fillStyle=vHsl(28,10,rnd(14,34),.85); c.fillRect(x-11+rnd(0,18),y+4+rnd(0,9),rnd(3,6),2.4); }
  c.fillStyle='#0d0a08'; c.fillRect(x-6,y-9,12,9);
  for(let i=0;i<26;i++){ const t=i/26, px=x+t*52+rnd(-5,5), py=y-5-t*40+rnd(-5,5), r=5+t*17; const g=c.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,`rgba(215,218,220,${.24*(1-t)})`); g.addColorStop(1,'rgba(215,218,220,0)'); c.fillStyle=g; c.beginPath(); c.arc(px,py,r,0,TAU); c.fill(); } }
/* isola d'erba dal bordo frastagliato */
function vLawn(c,grass,pts,seed){ R=mulberry(seed); const P=smooth([...pts,pts[0],pts[1]]); const m=newCanvas(grass.W,grass.H),g=ctxOf(m); g.fillStyle='#000'; vPoly(g,P); g.fill();
  for(let i=0;i<P.length;i+=1){ for(let j=0;j<3;j++){ g.beginPath(); g.arc(P[i][0]+rnd(-9,9),P[i][1]+rnd(-9,9),rnd(2,7),0,TAU); g.fill(); } }
  const t=newCanvas(grass.W,grass.H),tc=ctxOf(t); tc.drawImage(m,0,0,grass.W,grass.H); tc.globalCompositeOperation='source-in'; tc.drawImage(grass.cv,0,0,grass.W,grass.H);
  c.save(); c.shadowColor='rgba(18,10,0,.65)'; c.shadowBlur=5*K; c.shadowOffsetY=2*K; c.drawImage(t,0,0,grass.W,grass.H); c.restore(); return P; }
function vFence(c,pts,seed){ R=mulberry(seed); const P=pts.map(p=>[p[0]*S,p[1]*S]);
  for(const [dx,dy,col,w] of [[6,9,'rgba(0,0,0,.38)',4],[0,-5,'#5d452b',3.6],[0,0,'#4a3521',3]]){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+dx,p[1]+dy):c.moveTo(p[0]+dx,p[1]+dy)); c.stroke(); }
  for(let i=0;i<P.length-1;i++){ const A=P[i],B=P[i+1],n=Math.max(1,Math.round(Math.hypot(B[0]-A[0],B[1]-A[1])/26)); for(let j=0;j<=n;j++){ const x=A[0]+(B[0]-A[0])*j/n, y=A[1]+(B[1]-A[1])*j/n; c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(x,y+1,9,6); c.fillStyle='#4b3520'; c.fillRect(x-3.5,y-7,7,10); c.fillStyle='#9a7a50'; c.beginPath(); c.ellipse(x,y-7,3.6,2.8,0,0,TAU); c.fill(); } } }
function vGarden(c,x,y,w,h,deg,seed){ R=mulberry(seed); c.save(); c.translate(x*S,y*S); c.rotate(deg*Math.PI/180); const W=w*S,H=h*S; const rows=Math.max(2,Math.round(H/24));
  c.fillStyle='rgba(42,26,12,.75)'; c.fillRect(-W/2,-H/2,W,H);
  for(let r=0;r<rows;r++){ const yy=-H/2+(r+.5)*H/rows; const g=c.createLinearGradient(0,yy-9,0,yy+9); g.addColorStop(0,'#6b4a2a'); g.addColorStop(.5,'#4a321b'); g.addColorStop(1,'#24170b'); c.fillStyle=g; c.beginPath(); c.roundRect(-W/2+5,yy-8,W-10,16,8); c.fill();
    for(let i=0;i<W*.5;i++){ c.fillStyle=vHsl(28,35,rnd(12,40),.7); c.fillRect(rnd(-W/2+6,W/2-8),yy+rnd(-7,6),rnd(1,3),rnd(1,2)); }
    const kind=ri(0,2); for(let xx=-W/2+15;xx<W/2-10;xx+=kind===1?13:18){ c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(xx+4,yy+4,7,5,0,0,TAU); c.fill(); const n=kind===1?7:11, rr=kind===1?7:9; for(let i=0;i<n;i++){ const a=i/n*TAU+rnd(-.2,.2); rxLeaf(c,xx+Math.cos(a)*rr*.5,yy+Math.sin(a)*rr*.5,rr*rnd(.8,1.2),rr*(kind===1?.22:.5),a,vHsl(kind===2?150:kind===1?80:105,kind===2?22:40,rnd(24,44))); } c.fillStyle=vHsl(90,35,52); c.beginPath(); c.arc(xx,yy-1,2,0,TAU); c.fill(); } }
  c.restore(); }
function vStack(c,x,y,deg,seed){ R=mulberry(seed); c.save(); c.translate(x*S,y*S); c.rotate(deg*Math.PI/180); c.fillStyle='rgba(0,0,0,.42)'; c.fillRect(-26,-6,66,30);
  for(let r=0;r<3;r++)for(let i=0;i<8;i++){ const px=-30+i*8.4+(r%2)*3, py=-12+r*7; const g=c.createLinearGradient(px,0,px+8,0); g.addColorStop(0,'#8a6a43'); g.addColorStop(1,'#3a2815'); c.fillStyle=g; c.beginPath(); c.roundRect(px,py-3,7.6,15,3.6); c.fill(); c.fillStyle='#c4a070'; c.beginPath(); c.ellipse(px+3.8,py+10,3.2,2.4,0,0,TAU); c.fill(); } c.restore(); }

/* Dettagli del villaggio in resa materica (M3): vista davvero dall'alto */
const {Scene,fb:Fb,mix:Mx,sm:Sm,wood:Wd_,steel:St_,stone:Sn_}=M3;
const Rp=(x,y)=>M3.rope(x,y,x,y);
const shR=(sh,deg)=>{ const a=deg*Math.PI/180; return {dx:Math.cos(a)*sh[0]-Math.sin(a)*sh[1],dy:Math.sin(a)*sh[0]+Math.cos(a)*sh[1]}; };
function mk(c,x,y,w,h,deg,fn,sh=[3,5],al=1){ c.save(); c.translate(x,y); c.rotate(deg*Math.PI/180); c.globalAlpha=al; const s=new Scene(c,w,h,{rot:deg,cut:VCUT}); fn(s); s.paint(shR(sh,deg)); c.restore(); }
const leafM=(base,dk,pale,seed)=>(x,y,u,v)=>{ const n=Fb(x*.22+seed,y*.22,4), mid=Math.max(0,1-Math.abs(v)/.09)*(u<.7?1:0), vein=Math.pow(Math.abs(Math.sin((u*7.5-Math.abs(v)*6)+seed)),9)*(1-Math.abs(v)*.6);
  let col=Mx(dk,base,n*1.9-.45+u*.2); col=Mx(col,pale,Math.max(mid*.8,vein*.4)); const e=u*u+v*v; col=Mx(col,[126,102,54],Sm(.55,1,e)*Sm(.52,.7,Fb(x*.3,y*.3+seed))*.9); if(Fb(x*.8+seed,y*.8)>.72)col=Mx(col,[70,56,30],.55); return [col,.1,10,(mid*.7+vein*.35)+(Fb(x*.55,y*.55+seed)-.5)*1.7-Math.abs(v)*(-.8)]; };
const soilM=(seed)=>(x,y)=>{ const n=Fb(x*.2+seed,y*.2), p=Fb(x*.85,y*.85+seed,3); let col=Mx([40,27,15],[104,74,46],n*1.8-.4); if(p>.64)col=Mx(col,[140,112,80],(p-.64)*3); return [col,.02,4,(p-.5)*2.4+(n-.5)*2]; };
/* cavolo: foglie esterne aperte e accartocciate, cuore chiuso */
function cabbage(s,x,y,r,seed){ const n=ri(7,9), a0=rnd(0,TAU); const hue=R()<.5?[[102,124,92],[40,60,40],[164,176,140]]:[[88,112,66],[34,52,26],[150,164,110]];
  for(let i=0;i<n;i++){ const a=a0+i*TAU/n+rnd(-.3,.3), l=r*rnd(.55,.75); s.ell(x+Math.cos(a)*l*.75,y+Math.sin(a)*l*.75,l,l*rnd(.62,.82),a,.6+rnd(0,1.6),rnd(1.2,2.6),leafM(...hue,seed+i*3),{warp:.34,wf:.5,flat:.3,sd:seed+i}); }
  for(let i=0;i<4;i++){ const a=a0+i*1.7, l=r*rnd(.34,.44); s.ell(x+Math.cos(a)*r*.16,y+Math.sin(a)*r*.16,l,l*.8,a+1.2,2.6+i*.7,3,leafM(Mx(hue[0],hue[2],.35),hue[1],hue[2],seed+20+i),{warp:.16,wf:.55,flat:.45}); } }
/* porri e cipolle: lamine sottili piegate */
function leek(s,x,y,r,seed){ const n=ri(7,11); for(let i=0;i<n;i++){ const a=i*TAU/n+rnd(-.35,.35), l=r*rnd(.7,1.35), mx=x+Math.cos(a)*l*.55, my=y+Math.sin(a)*l*.55, b=a+rnd(-.5,.5); const col=Mx([76,104,70],[128,140,92],R()); const m=()=>(X,Y,u,v)=>[Mx(col,R()<0?col:[40,56,34],Sm(.4,.9,Fb(X*.4,Y*.4+seed))),.12,12,Math.abs(v)<.35?-.3:0];
    s.cap(x,y,mx,my,1.5,1.15,4,3,m()); s.cap(mx,my,mx+Math.cos(b)*l*.45,my+Math.sin(b)*l*.45,1.15,.25,3,.8,m()); } s.ell(x,y,2.4,2.4,0,3,2.4,()=>[[176,170,132],.1,8,0]); }
/* carote ed erbe: ciuffo di foglioline minute */
function herb(s,x,y,r,seed){ const base=R()<.5?[[86,120,52],[36,58,22],[140,160,88]]:[[112,122,70],[50,60,28],[160,160,104]]; for(let i=0;i<46;i++){ const a=rnd(0,TAU), d=r*Math.sqrt(R()); s.ell(x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(1.8,3.4),rnd(.7,1.5),a+rnd(-.8,.8),1+(1-d/r)*4+rnd(-.8,.8),1.2,leafM(...base,seed+i),{warp:.3,wf:.9,flat:.4}); } }
function vGarden(c,x,y,w,h,deg,seed){ R=mulberry(seed); const W=w*S,H=h*S, rows=Math.max(2,Math.round(H/27));
  c.save(); c.translate(x*S,y*S); c.rotate(deg*Math.PI/180); c.filter=`blur(${3*K}px)`; c.fillStyle='rgba(46,30,16,.9)'; c.fillRect(-W/2,-H/2,W,H); c.restore();
  mk(c,x*S,y*S,W+20,H+20,deg,s=>{ for(let r=0;r<rows;r++){ const yy=-H/2+(r+.5)*H/rows; s.cap(-W/2+9,yy+rnd(-1,1),W/2-9,yy+rnd(-1,1),8.5,8,-4,-4,soilM(seed+r),{warp:.18,fl:.8}); }
    for(let i=0;i<W*H/190;i++){ const a=rnd(1,3); s.ell(rnd(-W/2+4,W/2-4),rnd(-H/2+3,H/2-3),a,a*rnd(.6,1),rnd(0,3),rnd(-1,1.5),a*.9,soilM(i),{warp:.4,wf:.7}); }
    let kind=ri(0,2); for(let r=0;r<rows;r++){ const yy=-H/2+(r+.5)*H/rows; kind=(kind+1)%3; const step=[19,14,13][kind];
      for(let xx=-W/2+15;xx<W/2-12;xx+=step*rnd(.85,1.2)){ if(R()<.1)continue; const px=xx+rnd(-1.5,1.5), py=yy+rnd(-2.2,2.2); [cabbage,leek,herb][kind](s,px,py,[10,9,7.5][kind]*rnd(.72,1.12),ri(0,999)); } }
    for(let i=0;i<W*H/700;i++){ const px=rnd(-W/2+6,W/2-6), py=rnd(-H/2+4,H/2-4); for(let j=0;j<5;j++)s.ell(px+rnd(-2,2),py+rnd(-2,2),rnd(1,2.2),.7,rnd(0,TAU),2,.8,leafM([104,124,60],[50,66,28],[150,164,100],i)); } },[2,3]); }
/* ninfee: foglie piatte, bagnate, bordo frastagliato, qualche macchia marcia */
function vPad(c,x,y,r,seed,sunk){ R=mulberry(seed); const a0=rnd(0,TAU), tone=Mx([82,98,46],[116,108,52],R()), notch=rnd(.2,.34);
  mk(c,x,y,r*2.6,r*2.6,0,s=>{ s.add(0,0,r*1.2,(X,Y)=>{ const a=Math.atan2(Y,X), d=Math.hypot(X,Y/rnd(.999,1.001)); let da=Math.abs(((a-a0+Math.PI*3)%TAU)-Math.PI); const rr=r*(1+(Fb(a*3.1+seed,2)-.5)*.22); if(d>=rr||da<notch*(d/rr))return null; if(Fb(X*.5+seed,Y*.5)>.76&&d>r*.4)return null; return .5+(d/rr>.86?(Fb(a*5,seed)-.35)*2.2:0); },
      (X,Y)=>{ const a=Math.atan2(Y,X), d=Math.hypot(X,Y)/r; const vein=Math.pow(Math.abs(Math.cos((a-a0)*7+Fb(X*.2,Y*.2)*1.5)),22)*Sm(.1,.3,d); let col=Mx([46,60,30],tone,Fb(X*.25+seed,Y*.25)*1.8-.35); col=Mx(col,[132,136,82],vein*.24); col=Mx(col,[104,74,34],Sm(.56,.7,Fb(X*.3,Y*.3+seed))*.85); col=Mx(col,[120,84,42],Sm(.8,1,d)*.6); if(sunk)col=Mx(col,[22,52,58],.5); return [col,sunk?.12:.38,30,vein*.3+(Fb(X*.7,Y*.7)-.5)*.5]; }); },[2,3],sunk?.8:1); }
const endM=(cx,cy,r)=>(x,y)=>{ const d=Math.hypot(x-cx,y-cy), ring=Math.sin(d*3.4+Fb(x*.3,y*.3)*4); let col=Mx([112,84,52],[168,136,92],Fb(x*.3,y*.3)); col=Mx(col,[76,54,32],Sm(.3,1,ring)*.55); const a=Math.atan2(y-cy,x-cx); if(Math.pow(Math.abs(Math.cos(a*1.5+cx)),60)*(d>r*.2)>.5)col=Mx(col,[34,22,12],.8); if(d>r*.84)col=[60,44,28]; return [col,.03,5,(Fb(x*.9,y*.9)-.5)*.5]; };
const barkM=(seed)=>(x,y,u,v)=>{ const g=Fb(u*.09+seed,v*.9,4), p=Fb(x*.6,y*.6+seed,3); let col=Mx([44,32,22],[112,88,62],g*1.8-.4); col=Mx(col,[92,100,60],Sm(.62,.74,Fb(x*.15,y*.15+seed))*.8); return [col,.03,5,(g-.5)*2.4+(p-.5)]; };
function vStack(c,x,y,deg,seed){ R=mulberry(seed); mk(c,x*S,y*S,84,56,deg,s=>{ for(const [layer,n,z] of [[0,7,0],[1,6,6.5]])for(let i=0;i<n;i++){ const px=-30+i*9.4+layer*4.7+rnd(-1,1), len=rnd(28,36), y0=-len/2+rnd(-3,3), r=rnd(3.6,4.8); s.cap(px,y0,px+rnd(-1.5,1.5),y0+len,r,r*.94,z,z,barkM(seed+i+layer*9),{warp:.12}); s.ell(px,y0+len+1,r*.95,r*.8,0,z+r-1.4,1.2,endM(px,y0+len+1,r),{flat:.12}); }
    for(let i=0;i<30;i++){ const a=rnd(0,TAU); s.cap(rnd(-36,36),rnd(18,24),rnd(-36,36)*.2+rnd(-30,30),rnd(18,25),.8,.5,0,0,Wd_([160,128,84],[90,66,40]),{}); if(i>8)break; } },[5,8]); }
function vFence(c,pts,seed){ R=mulberry(seed); for(let i=0;i<pts.length-1;i++){ const A=[pts[i][0]*S,pts[i][1]*S],B=[pts[i+1][0]*S,pts[i+1][1]*S], L=Math.hypot(B[0]-A[0],B[1]-A[1]), n=Math.max(1,Math.round(L/30));
    for(let j=0;j<n;j++){ const p=[A[0]+(B[0]-A[0])*j/n,A[1]+(B[1]-A[1])*j/n], q=[A[0]+(B[0]-A[0])*(j+1)/n,A[1]+(B[1]-A[1])*(j+1)/n]; const mx=(p[0]+q[0])/2,my=(p[1]+q[1])/2, hx=(q[0]-p[0])/2,hy=(q[1]-p[1])/2, len=L/n;
      mk(c,mx,my,len+14,len+14,0,s=>{ const o=()=>rnd(-1.4,1.4); for(const z of [4,9])if(R()>.04)s.cap(-hx*1.05+o(),-hy*1.05+o(),hx*1.05+o(),hy*1.05+o(),1.7,1.4,z,z+rnd(-1,1),Wd_([128,104,74],[66,50,34]),{warp:.25});
        for(const [ex,ey] of j===n-1?[[-hx,-hy],[hx,hy]]:[[-hx,-hy]]){ const r=rnd(2.8,3.8); s.ell(ex,ey,r,r*rnd(.8,1),rnd(0,3),10,1.6,endM(ex,ey,r),{warp:.25,wf:.8,flat:.12}); } },[6,9]); } } }
function vWell(c,x,y,deg=0){ R=mulberry(417); mk(c,x*S,y*S,96,96,deg,s=>{ s.ell(0,0,19,19,0,0,.5,(X,Y)=>{ const n=Fb(X*.12,Y*.2); return [Mx([8,14,18],[40,62,70],Sm(.55,.8,n)),.5,40,0]; },{flat:.05});
    for(let i=0;i<13;i++){ const a=i*TAU/13+rnd(-.05,.05); s.box(Math.cos(a)*22,Math.sin(a)*22,rnd(9,11),rnd(10,11.5),a,7+rnd(-1,1),4,Sn_(i*7),{bv:2.5,rough:2.4}); }
    for(let i=0;i<60;i++){ const a=rnd(2.4,4.6); s.ell(Math.cos(a)*rnd(22,27),Math.sin(a)*rnd(22,27),rnd(1,2.4),rnd(1,2),rnd(0,3),11,1,()=>[Mx([60,74,30],[110,116,56],R()),.02,4,0],{warp:.5,wf:.9}); }
    for(const e of [-1,1]){ s.box(e*29,0,7,7,0,22,2,Wd_([120,92,60],[56,40,26]),{bv:1}); }
    s.cap(-33,0,33,0,3,3,25,25,Wd_([132,102,68],[64,46,30])); for(let i=-5;i<=5;i++)s.cap(i*1.9,-3.4,i*1.9+.6,3.4,1,1,27,27,Rp,{th:2});
    s.cap(2,3,9,15,.8,.8,24,14,Rp,{th:1.6}); s.ell(10,16,6,6,0,10,2,Wd_([110,82,52],[50,36,22]),{flat:.1}); s.ring(10,16,5.6,5.6,0,.9,12,St_(5)); s.ell(10,16,4.4,4.4,0,12.2,.3,()=>[[26,40,46],.5,30,0],{flat:.05}); },[7,10]); }
function vWheel(s,x,y,len){ s.box(x,y,len,5,0,9,2,Wd_([92,68,44],[40,28,18]),{bv:2}); s.box(x,y,len*.96,1.8,0,11,.8,St_(9,.9),{bv:.6}); s.ell(x,y+(y<0?-4:4),3,3.4,0,8,3,Wd_([100,76,50],[46,32,20])); }
function vCart(c,x,y,deg,seed,load){ R=mulberry(seed); mk(c,x*S,y*S,132,66,deg,s=>{ vWheel(s,-14,-20,30); vWheel(s,-14,20,30);
    for(const e of [-1,1])s.cap(18,e*12,60,e*8+rnd(-1,1),2.2,1.7,6,2,Wd_([126,98,66],[60,44,28]));
    for(let i=0;i<6;i++){ const yy=-12.5+i*5; s.box(-12+rnd(-1,1),yy,62+rnd(-3,2),4.7,rnd(-.008,.008),8+rnd(-.5,.5),1.4,Wd_([124,98,68],[58,42,28]),{bv:.8,rough:.8}); }
    for(const e of [-1,1]){ s.cap(-43,e*15,19,e*15,2.1,2.1,14,14,Wd_([112,86,58],[50,36,24])); for(const px of [-40,-14,16])s.box(px,e*15,3.6,4.2,0,15,1.4,Wd_([100,76,50],[46,32,20])); }
    s.box(19,0,4,30,0,11,2,Wd_([112,86,58],[50,36,24])); for(const px of [-36,12])for(const e of [-1,1])M3.rivet(s,px,e*8,10);
    if(load){ for(const [px,py,a] of [[-28,-5,.3],[-24,7,-.5],[-10,-1,1.4]])vSackIn(s,px,py,a,9,10); }
    else for(let i=0;i<620;i++){ const px=rnd(-40,14)+rnd(-2,2), py=rnd(-12,12), a=rnd(-.9,.9)+(Fb(px*.09,py*.09)-.5)*4, z=9+Fb(px*.12+3,py*.12)*5, col=Mx([96,76,38],[170,144,84],R()); s.cap(px,py,px+Math.cos(a)*rnd(3,7),py+Math.sin(a)*rnd(3,7),.5,.3,z,z,()=>[col,.05,6,0],{th:.8}); } },[7,11]); }
const clothM=(seed)=>(x,y)=>{ const w=Math.sin(x*3.1)*Math.sin(y*3.1), n=Fb(x*.18+seed,y*.18); let col=Mx([118,94,62],[184,158,112],n*1.6-.3); return [col,.02,4,w*.16+Math.sin((x+y*.6)*.55+Fb(x*.12,y*.12+seed)*6)*.7]; };
function vSackIn(s,x,y,a,r,z){ const co=Math.cos(a), si=Math.sin(a); s.ell(x,y,r,r*.74,a,z,r*.55,clothM(x*3+y),{warp:.2,wf:.2,p:2.8,flat:.42}); const nx=x+co*r*.92, ny=y+si*r*.92; s.ell(nx+co*3.6,ny+si*3.6,r*.3,r*.46,a,z+1,2.4,clothM(7),{warp:.55,wf:.6}); s.ell(nx,ny,r*.2,r*.2,a,z+1,1.6,clothM(9)); s.cap(nx+si*r*.2,ny-co*r*.2,nx-si*r*.2,ny+co*r*.2,.8,.8,z+3.4,z+3.4,Rp,{th:1}); for(const e of [-.3,.35])s.cap(x-co*r*.6-si*r*e,y-si*r*.6+co*r*e,x+co*r*.5-si*r*e*.5,y+si*r*.5+co*r*e*.5,.45,.45,z+r*.52,z+r*.52,()=>[[84,68,44],.02,4,0],{th:.5}); }
function vSacks(c,x,y,seed,deg=0){ R=mulberry(seed); mk(c,x*S,y*S,56,56,deg,s=>{ vSackIn(s,-7,-5,.4,13,0); vSackIn(s,9,4,2.3,12,0); vSackIn(s,-3,11,-1.2,9,0); },[5,8]); }
function vBarrel(c,x,y,seed,deg=0){ R=mulberry(seed); mk(c,x*S,y*S,48,48,deg,s=>{ const r=14.5, a0=rnd(0,3); s.ell(0,0,r+1.6,r+1.6,0,0,17,Wd_([108,80,52],[48,34,22]),{p:2,flat:.18}); s.ring(0,0,r-.2,r-.2,0,1.5,17,St_(seed)); s.ell(0,0,r-2.4,r-2.4,0,17.4,.3,(X,Y)=>{ const u=X*Math.cos(a0)+Y*Math.sin(a0), v=-X*Math.sin(a0)+Y*Math.cos(a0); const k=Math.floor((v+30)/5.2), edge=((v+30)/5.2)%1; let col=Mx([76,54,34],[138,108,72],Fb(u*.1+k*9,v*.8)*1.7-.35); if(edge<.12)col=[34,23,14]; return [col,.05,6,edge<.12?-.8:(Fb(u*.2,v)-.5)*.5]; },{flat:.04}); for(let i=0;i<8;i++){ const a=i*TAU/8+a0; M3.rivet(s,Math.cos(a)*(r-.2),Math.sin(a)*(r-.2),18.2,.7); } s.ell(r*.3,-r*.25,1.8,1.8,0,18,.8,()=>[[40,28,18],.1,8,0]); },[7,10]); }
function vCrate(c,x,y,deg,seed){ R=mulberry(seed); mk(c,x*S,y*S,46,46,deg,s=>{ for(let i=0;i<5;i++)s.box(0,-12+i*6,29,5.7,0,12+rnd(-.4,.4),1.2,Wd_([140,112,76],[70,52,32]),{bv:.6,rough:.7}); for(const e of [-1,1]){ s.box(e*13,0,4.6,31,0,14,1.6,Wd_([112,86,56],[52,38,24]),{bv:.8}); s.box(0,e*13,31,4.6,0,14,1.6,Wd_([112,86,56],[52,38,24]),{bv:.8}); } s.cap(-11,-11,11,11,2,2,13.6,13.6,Wd_([108,82,54],[50,36,22])); for(const a of [-13,13])for(const b of [-13,13])M3.rivet(s,a,b,16,.8); },[6,9]); }
function vHay(c,x,y,seed,deg=0){ R=mulberry(seed); mk(c,x*S,y*S,96,96,deg,s=>{ const A=rnd(0,3); s.ell(0,0,28,20,A,0,8,(X,Y)=>[Mx([84,66,32],[142,116,60],Fb(X*.25+seed,Y*.25)*1.6-.3),.02,4,(Fb(X*.35,Y*.35)-.5)*4],{warp:.4,wf:.11,flat:.4}); for(let i=0;i<760;i++){ const a=rnd(0,TAU), d=Math.pow(R(),.55)*(R()<.07?36:27), u=Math.cos(a)*d, v=Math.sin(a)*d*.7, px=u*Math.cos(A)-v*Math.sin(A), py=u*Math.sin(A)+v*Math.cos(A), b=A+rnd(-.9,.9)+(Fb(px*.08,py*.08)-.5)*3, l=rnd(3,9); const z=d>26?0:Math.max(0,8*(1-(d/27)**2))+rnd(0,1.2); const col=Mx([118,94,46],[188,162,94],R()); s.cap(px,py,px+Math.cos(b)*l,py+Math.sin(b)*l,.55,.3,z,z,()=>[col,.06,8,0],{th:.8}); } },[3,5]); }
/* comignolo in pietre vere */
function vChimney(c,x,y,seed){ R=mulberry(seed+9); mk(c,x,y,50,56,0,s=>{ s.box(0,0,21,19,0,8,2,()=>[[38,32,28],.02,4,0],{bv:1});
    for(const [px,py,w,h] of [[-7,-8,9,6],[2,-8.4,10,6],[9,-3,6,8],[8.6,5,6.4,9],[1,8,9,6],[-8,7.6,9,6.4],[-9,0,6,9]])s.box(px+rnd(-.6,.6),py+rnd(-.6,.6),w,h,rnd(-.08,.08),12+rnd(-1,1),3,Sn_(seed+px*3+py),{bv:2,rough:2});
    s.box(0,0,10,8,0,13,.4,(X,Y)=>[Mx([6,5,4],[44,34,26],Fb(X*.3,Y*.3)),.02,4,0],{bv:.3}); },[9,14]);
  for(let i=0;i<30;i++){ const t=i/30, px=x+t*52+rnd(-6,6), py=y-9-t*42+rnd(-6,6), r=4+t*18; const g=c.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,`rgba(200,203,206,${.2*(1-t)})`); g.addColorStop(1,'rgba(200,203,206,0)'); c.fillStyle=g; c.beginPath(); c.arc(px,py,r,0,TAU); c.fill(); } }

/* Porto: suolo e acqua per pixel, legni e scafi materici */
const {hsh:Hs,vn:Vn}=M3;
function pBig(c,x,y,w,h,deg,fn,sh=[5,8]){ c.save(); c.translate(x,y); c.rotate(deg*Math.PI/180); const f=Math.min(2/3,2.2/(1.5*K)); c.save(); c.scale(f,f); const s=new Scene(c,w,h,{rot:deg,cut:VCUT}); c.restore(); fn(s); s.paint(shR(sh,deg)); c.restore(); }
function pGround(c,W,H,lands){ const w=Math.round(W*K), h=Math.round(H*K);
  const m=document.createElement('canvas'); m.width=w; m.height=h; const g=m.getContext('2d'); g.scale(K*S,K*S);
  lands.forEach(L=>{ g.fillStyle=L.k==='pietre'?'#00ff00':'#ff0000'; g.beginPath(); L.p.forEach((q,j)=>j?g.lineTo(...q):g.moveTo(...q)); g.closePath(); g.fill(); });
  const M=g.getImageData(0,0,w,h).data; const kind=new Uint8Array(w*h); for(let i=0;i<w*h;i++)kind[i]=M[i*4+3]<128?0:M[i*4+1]>128?2:1;
  /* distanza dalla riva (bassa risoluzione) */
  g.setTransform(1,0,0,1,0,0); const lw=Math.ceil(w/8), lh=Math.ceil(h/8); const a=document.createElement('canvas'); a.width=lw; a.height=lh; const ag=a.getContext('2d'); ag.filter='blur(14px)'; ag.drawImage(m,0,0,lw,lh); const NEAR=ag.getImageData(0,0,lw,lh).data;
  const out=document.createElement('canvas'); out.width=w; out.height=h; const og=out.getContext('2d'); const im=og.createImageData(w,h), D=im.data;
  const land=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&kind[(y|0)*w+(x|0)]>0;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const t=kind[j*w+i], x=i/K, y=j/K; let col, dd=0;
    if(t===1){ /* mattoni a spina di pesce */
      const u0=(x+y)*.7071, v0=(y-x)*.7071+4000, U=7.5, cu=Math.floor(u0/U), cv=Math.floor(v0/U), k=(((cu-cv)%4)+4)%4; let bx,by,idx,idy,lx,ly;
      if(k<2){ idx=cu-k; idy=cv; bx=u0-idx*U; by=v0-cv*U; lx=2*U; ly=U; } else { idx=cu; idy=cv-(3-k); bx=u0-cu*U; by=v0-idy*U; lx=U; ly=2*U; }
      const e=Math.min(bx,lx-bx,by,ly-by)+(Vn(x*.5,y*.5)-.5)*.9, r=Hs(idx,idy), n=Fb(x*.16,y*.16,3);
      col=Mx([78,42,30],[140,82,54],r*.85+n*.5-.2); if(r>.86)col=Mx(col,[92,70,56],.7); if(e<.75)col=[48,36,28]; else if(e<2){ const s=(bx<by?1:0)+(bx+by<(lx+ly)/2?1:-1); col=Mx(col,s>0?[176,124,92]:[40,22,16],.28); }
      const dirt=Sm(.5,.74,Fb(x*.022+9,y*.022,4)); col=Mx(col,[104,82,54],dirt*.72); const gr=1+(Hs(i,j)-.5)*.2+(n-.5)*.35; col=[col[0]*gr,col[1]*gr,col[2]*gr]; }
    else if(t===2){ /* acciottolato di banchina */
      const C=13.5, gx=Math.floor(x/C), gy=Math.floor(y/C); let d1=1e9,d2=1e9,px=0,py=0,id=0; const wx=x+(Vn(x*.12,y*.12)-.5)*5, wy=y+(Vn(x*.12+7,y*.12)-.5)*5;
      for(let b=-1;b<=1;b++)for(let a_=-1;a_<=1;a_++){ const cx=(gx+a_+.15+Hs(gx+a_,gy+b)*.7)*C, cy=(gy+b+.15+Hs(gx+a_+91,gy+b+17)*.7)*C; const d=Math.hypot(wx-cx,wy-cy); if(d<d1){ d2=d1; d1=d; px=cx; py=cy; id=Hs(gx+a_+5,gy+b+3); } else if(d<d2)d2=d; }
      const gap=d2-d1, n=Fb(x*.3,y*.3,3); col=Mx([62,62,60],[128,122,110],id*.9+n*.5-.25); if(id>.8)col=Mx(col,[120,96,74],.4);
      const lit=gap<5?((wx-px)*-.6+(wy-py)*-.8)/(d1+.01)*(1-gap/5):0; col=[col[0]+lit*46,col[1]+lit*44,col[2]+lit*40]; if(gap<1.5)col=Mx([34,29,22],[62,66,34],Sm(.55,.7,Fb(x*.05,y*.05)));
      const wet=Sm(.52,.7,Fb(x*.018,y*.018+5,4)); col=Mx(col,[52,48,40],wet*.45); const gr=1+(Hs(i,j)-.5)*.2+(n-.5)*.4; col=[col[0]*gr,col[1]*gr,col[2]*gr]; }
    else { const q=((j>>3)*lw+(i>>3))*4, near=Math.min(1,NEAR[q+3]/150);
      const n=(X,Y)=>Fb(X*.03+Fb(X*.012,Y*.012,2)*2.2,Y*.058,4); const h0=n(x,y), sl=(n(x+2,y+2.5)-h0)*6;
      col=Mx([20,66,86],[48,118,118],near*.95+(Fb(x*.008,y*.008,3)-.5)*.7); col=[col[0]+sl*30,col[1]+sl*44,col[2]+sl*48];
      const gl=Sm(.24,.44,sl)*Sm(.46,.68,Fb(x*.025,y*.025,3)); col=Mx(col,[168,204,206],gl*.55);
      /* paramento della banchina visto di scorcio, con fascia bagnata e alghe */
      let d=0; for(let t_=2;t_<=40;t_+=2)if(land(i,j-t_)){ d=t_; break; } dd=d;
      if(d){ const f=d/40, bw=26, row=Math.floor(f*3.2), bx=(x+row*11)%bw, r=Hs(Math.floor((x+row*11)/bw),row+Math.floor(y/200)); let s=Mx([58,56,50],[108,100,86],r*.7+Fb(x*.25,y*.25,3)*.6-.2); if(bx<1.4||(f*3.2)%1<.1)s=[28,24,18]; s=Mx(s,[44,70,34],Sm(.35,.75,f+(Fb(x*.2,y*.2)-.5)*.6)); const dk=1-f*.5; col=[s[0]*dk,s[1]*dk,s[2]*dk]; if(f>.9&&Fb(x*.2,y*.5)>.5)col=Mx(col,[176,200,190],.5); }
      else { if(land(i-22,j-52)||land(i-12,j-46))col=[col[0]*.62,col[1]*.66,col[2]*.72]; let near2=0; for(let t_=42;t_<=52;t_+=2)if(land(i,j-t_)){ near2=1; break; } if(near2&&Fb(x*.12,y*.3)>.54)col=Mx(col,[150,188,184],.45); if((land(i-6,j)||land(i+6,j)||land(i,j+6))&&Fb(x*.2,y*.2)>.55)col=Mx(col,[176,200,194],.5); }
      const gr=1+(Hs(i,j)-.5)*.1; col=[col[0]*gr,col[1]*gr,col[2]*gr]; }
    if(WGROUND)col=winterPort(col,t,x,y,dd,Mx,Sm,Fb,Vn);
    const o=(j*w+i)*4; D[o]=col[0]; D[o+1]=col[1]; D[o+2]=col[2]; D[o+3]=255; }
  og.putImageData(im,0,0); c.drawImage(out,0,0,W,H); }
/* bordo della banchina: conci squadrati */
function pCurb(c,a,b,seed,z=7){ R=mulberry(seed); const A=[a[0]*S,a[1]*S],B=[b[0]*S,b[1]*S], L=Math.hypot(B[0]-A[0],B[1]-A[1]), an=Math.atan2(B[1]-A[1],B[0]-A[0]); let t=0; while(t<L-3){ let len=Math.min(rnd(24,40),L-t); const cx=A[0]+Math.cos(an)*(t+len/2), cy=A[1]+Math.sin(an)*(t+len/2);
    mk(c,cx,cy,len+12,len+12,0,s=>s.box(0,0,len-2,rnd(13,15),an,z+rnd(-1,1),4,Sn_(seed+t),{bv:2.6,rough:2.6}),[4,7]); t+=len; } }
/* pontile di assi: dir 'h' = le assi sono verticali */
function pPier(c,x0,y0,x1,y1,seed){ R=mulberry(seed); const w=(x1-x0)*S, h=(y1-y0)*S, hor=w>=h;
  c.save(); c.filter=`blur(${5*K}px)`; c.fillStyle='rgba(4,16,22,.6)'; c.fillRect(x0*S+14,y0*S+22,w,h); c.restore();
  pBig(c,x0*S+w/2,y0*S+h/2,w+30,h+40,0,s=>{
    for(let px=-w/2+8;px<w/2;px+=S*1.5)for(const py of [-h/2+3,h/2-2]){ s.ell(px,py,6.5,6.5,0,-1,10,barkM(px),{flat:.1}); }
    for(const o of [-.32,.32]){ if(hor)s.cap(-w/2+2,o*h,w/2-2,o*h,5,5,3,3,barkM(seed)); else s.cap(o*w,-h/2+2,o*w,h/2-2,5,5,3,3,barkM(seed)); }
    const L=hor?w:h, T=hor?h:w; let t=-L/2; let i=0; while(t<L/2-4){ const bw=Math.min(rnd(9,13),L/2-t), len=T+rnd(-5,5), off=rnd(-2.5,2.5), r=R();
      const base=Mx([128,102,72],[104,92,78],R()), dk=Mx([60,44,28],[48,42,34],R()); const z=11+rnd(-.8,.8);
      const put=(l0,l1)=>{ const mid=(l0+l1)/2+off, ll=l1-l0; if(hor)s.box(t+bw/2,mid,bw-1.4,ll,rnd(-.012,.012),z,1.6,(X,Y)=>Wd_(base,dk)(X,Y,Y,X),{bv:.9,rough:1.1}); else s.box(mid,t+bw/2,ll,bw-1.4,rnd(-.012,.012),z,1.6,Wd_(base,dk),{bv:.9,rough:1.1});
        for(const e of [l0+5,l1-5]){ const m=e+off; if(hor)M3.rivet(s,t+bw/2,m,z+1.8,.8); else M3.rivet(s,m,t+bw/2,z+1.8,.8); } };
      if(r<.07){ put(-len/2,rnd(-len/6,0)); } else if(r<.4){ const cut=rnd(-len/5,len/5); put(-len/2,cut-.6); put(cut+.6,len/2); } else put(-len/2,len/2);
      t+=bw; i++; } },[3,6]); }
function pBollard(c,x,y,seed,rope=true){ R=mulberry(seed); mk(c,x*S,y*S,30,30,0,s=>{ s.ell(0,0,7,7,0,0,22,barkM(seed),{flat:.08}); s.ell(0,0,6,6,0,22,1.4,endM(0,0,6),{flat:.1}); if(rope)for(const [r,z] of [[7.6,15],[7.2,18]])s.ring(0,0,r,r,0,1.5,z,Rp); },[8,12]); }
const hemp=(X,Y)=>{ const t=Math.sin(Math.atan2(Y,X)*34+Math.hypot(X,Y)*1.9); return [Mx([112,90,56],[178,152,104],.5+t*.4+(Fb(X*.3,Y*.3)-.5)),.03,5,t*.3]; };
function pCoil(c,x,y,seed){ R=mulberry(seed); mk(c,x*S,y*S,56,56,0,s=>{ for(let i=0;i<4;i++){ const r=15-i*3.5; s.ring(rnd(-.7,.7),rnd(-.7,.7),r,r*rnd(.9,1),rnd(0,3),1.35,rnd(0,.8),hemp); } s.ring(rnd(-2,2),rnd(-2,2),12,10,rnd(0,3),1.35,2.6,hemp); let x0=13,y0=7,a=1; for(let i=0;i<8;i++){ a+=rnd(-.6,.5); const x1=x0+Math.cos(a)*4.4, y1=y0+Math.sin(a)*4.4; s.cap(x0,y0,x1,y1,1.35,1.35,.4,.4,Rp,{th:2}); x0=x1; y0=y1; if(Math.abs(x0)>24||Math.abs(y0)>24)break; } },[3,4]); }
const canvasM=(seed)=>(x,y)=>{ const n=Fb(x*.1+seed,y*.1), weave=Math.sin(x*2.8)*Math.sin(y*2.8); let col=Mx([142,130,106],[208,197,170],n*1.6-.3); col=Mx(col,[112,94,64],Sm(.56,.74,Fb(x*.22,y*.22+seed))*.55); return [col,.02,4,weave*.18+(Fb(x*.2,y*.2+seed)-.5)*1.4]; };
function pBaleIn(s,x,y,a,w,h,z,seed){ s.box(x,y,w,h,a,z,10,canvasM(seed),{bv:4.5,rough:1.2}); const co=Math.cos(a),si=Math.sin(a); const T=(u,v)=>[x+u*co-v*si,y+u*si+v*co]; const cord=()=>[[78,58,36],.03,5,0]; for(const u of [-w*.22,w*.22])s.cap(...T(u,-h/2+.5),...T(u,h/2-.5),1.1,1.1,z+10,z+10,cord,{th:1}); s.cap(...T(-w/2+.5,0),...T(w/2-.5,0),1.1,1.1,z+10.4,z+10.4,cord,{th:1}); for(const u of [-w*.22,w*.22])s.ell(...T(u,0),1.9,1.9,0,z+10.6,1.4,cord); for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])s.ell(...T(u*(w/2-2),v*(h/2-2)),2.6,1.5,a+u*v*.78,z+5,4,canvasM(seed+3),{warp:.3}); }
function pBales(c,x,y,seed,n=3,deg=0){ R=mulberry(seed); mk(c,x*S,y*S,90,90,deg,s=>{ const P=[[-13,-9,.08],[14,-6,1.66],[-2,14,-.14]]; for(let i=0;i<n;i++)pBaleIn(s,P[i][0],P[i][1],P[i][2]+rnd(-.2,.2),rnd(28,32),rnd(21,24),0,seed+i); },[7,10]); }
/* rete da pesca ammucchiata con galleggianti di sughero */
function pNet(c,x,y,seed,deg=0){ R=mulberry(seed); mk(c,x*S,y*S,100,84,deg,s=>{ const wob=(u,v)=>[u+(Fb(u*.045+seed,v*.045)-.5)*13,v+(Fb(u*.045,v*.045+seed)-.5)*13]; const hz=(u,v)=>1+Math.pow(Math.abs(Math.sin(u*.16+Fb(v*.06,u*.03+seed)*6)),3)*4;
    const col=(X,Y)=>[Mx([58,62,46],[108,104,76],Fb(X*.15,Y*.15)*1.6-.3),.03,5,0]; const IN=(u,v)=>(u/38)**2+(v/28)**2<1+(Fb(u*.1,v*.1+seed)-.5)*.5;
    for(const sg of [1,-1])for(let o=-70;o<=70;o+=4.6){ let prev=null; for(let u=-42;u<=42;u+=2.4){ const v=o+u*sg; if(!IN(u,v)){ prev=null; continue; } const p=wob(u,v), q=[p[0],p[1],hz(u,v)]; if(prev)s.cap(prev[0],prev[1],q[0],q[1],.42,.42,prev[2],q[2],col,{th:.5}); prev=q; } }
    let prev=null; for(let i=0;i<=44;i++){ const a=i/44*TAU, p=wob(Math.cos(a)*36,Math.sin(a)*26); if(prev)s.cap(prev[0],prev[1],p[0],p[1],1.1,1.1,2,2,hemp,{th:1.4}); prev=p; if(i%5===0&&i<30)s.ell(p[0],p[1],3.6,2.5,a+1.57,3,2.6,Wd_([156,116,72],[96,66,40])); } },[3,4]); }
/* ---- scafi ---- */
function hullPoly(len,wid,stern){ const P=[], n=48; for(let i=0;i<=n;i++){ const t=i/n; /* poppa (t=0, x-) -> prua (t=1) */ const x=-len/2+t*len; let w; if(t<.2)w=stern+(1-stern)*Math.sin(t/.2*Math.PI/2); else if(t<.55)w=1; else w=Math.pow(Math.max(0,1-Math.pow((t-.55)/.45,1.9)),.85); P.push([x,w*wid/2]); } return [...P.map(p=>[p[0],-p[1]]),...P.slice().reverse()]; }
function sdPoly(P,x,y){ let d=1e9,ins=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [ax,ay]=P[j],[bx,by]=P[i], dx=bx-ax,dy=by-ay; const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1))); const q=Math.hypot(x-ax-dx*t,y-ay-dy*t); if(q<d)d=q; if((by>y)!==(ay>y)&&x<(ax-bx)*(y-by)/(ay-by)+bx)ins=!ins; } return ins?d:-d; }
function hullIn(s,len,wid,o){ const P=hullPoly(len,wid,o.stern), rim=o.rim, zr=o.zr, zd=o.zd, R_=Math.hypot(len,wid)/2+4;
  const cache=new Map(); const sd=(x,y)=>{ const k=(Math.round(x*2)+4096)*8192+(Math.round(y*2)+4096); let v=cache.get(k); if(v===undefined){ v=sdPoly(P,x,y); cache.set(k,v); } return v; };
  s.add(0,0,R_,(x,y)=>{ if(Math.abs(y)>wid/2+1)return null; const d=sd(x,y); if(d<=0)return null; if(d<2.5)return zr-5+d*2; if(d<rim)return zr; return zd; },
    (x,y,h)=>{ const d=sd(x,y); if(d<rim){ const g=Fb(x*.06,y*.5,4); let c=Mx([66,44,28],[132,100,66],g*1.7-.35); if(d<2.5)c=Mx(c,[36,26,18],.55); if(Math.abs(d-rim*.55)<.6)c=[34,24,16]; return [c,.08,8,(g-.5)*.8]; }
      const pw=o.plank, k=Math.floor((y+500)/pw), e=((y+500)/pw)%1, seg=(x+Hs(k,3)*90+900)%90; const g=Fb(x*.05+k*7,y*.9,4); let c=Mx(o.dk||[78,58,38],o.base||[158,128,90],g*1.7-.35+(Hs(k,1)-.5)*.4); c=Mx(c,[118,110,96],Sm(.55,.78,Fb(x*.05,y*.05+4))*.5); if(e<.1||seg<1.2)c=[40,28,18]; if(d<rim+7)c=Mx(c,[30,22,14],(rim+7-d)/12); return [c,.05,6,e<.1?-.6:(g-.5)*.6]; });
  return P; }
function gratingIn(s,x,y,w,h,z){ s.box(x,y,w,h,0,z,3,Wd_([112,84,54],[52,36,22]),{bv:1.4}); s.box(x,y,w-8,h-8,0,z+3.2,.2,()=>[[8,7,6],0,4,0],{bv:.1}); for(let px=x-w/2+8;px<x+w/2-5;px+=7)s.box(px,y,2.6,h-8,0,z+3.6,1,Wd_([124,96,64],[60,42,26]),{bv:.7}); for(let py=y-h/2+8;py<y+h/2-5;py+=7)s.box(x,py,w-8,2.2,0,z+3.4,.8,Wd_([108,82,54],[52,36,22]),{bv:.6}); }
/* nave mercantile: prua in basso (deg=90) */
function pShip(c,x,y,len,wid,deg=90){ R=mulberry(808); const X=x*S,Y=y*S, a_=deg*Math.PI/180, P=hullPoly(len,wid,.62).map(([u,v])=>[X+u*Math.cos(a_)-v*Math.sin(a_),Y+u*Math.sin(a_)+v*Math.cos(a_)]);
  if(!VCUT){ c.save(); c.filter=`blur(${8*K}px)`; c.fillStyle='rgba(3,14,20,.6)'; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+22,p[1]+34):c.moveTo(p[0]+22,p[1]+34)); c.fill(); c.restore(); }
  R=mulberry(809); for(let i=0;i<P.length;i++){ const p=P[i],q=P[(i+1)%P.length]; for(let j=0;j<(VCUT?0:7);j++){ const t=R(), px=p[0]+(q[0]-p[0])*t, py=p[1]+(q[1]-p[1])*t; c.fillStyle=`rgba(196,220,214,${rnd(.08,.4)})`; c.beginPath(); c.ellipse(px+rnd(-11,11),py+rnd(-5,15),rnd(1,5),rnd(.6,2),rnd(-.4,.4),0,TAU); c.fill(); } }
  pBig(c,X,Y,len+190,wid+90,deg,s=>{ hullIn(s,len,wid,{stern:.62,rim:11,zr:30,zd:17,plank:9});
    /* cassero di poppa con scalette */
    const qx=-len/2+len*.17; s.add(-len/2+len*.095,0,wid*.62,(u,v)=>(u<qx&&sdPoly(hullPoly(len,wid,.62),u,v)>11)?28:null,(u,v)=>{ const k=Math.floor((v+500)/8.5), e=((v+500)/8.5)%1, g=Fb(u*.06+k*5,v*.9,4); let col=Mx([70,50,32],[146,116,80],g*1.7-.35); if(e<.1)col=[38,26,16]; return [col,.05,6,e<.1?-.5:0]; });
    s.box(qx,0,6,wid-30,0,28,5,Wd_([104,76,48],[46,32,20]),{bv:2}); for(let v=-wid/2+24;v<wid/2-20;v+=16)s.ell(qx,v,2.4,2.4,0,38,3,endM(qx,v,2.4),{flat:.2}); s.cap(qx,-wid/2+20,qx,wid/2-20,1.8,1.8,40,40,Wd_([120,92,60],[56,40,26]),{th:3});
    for(const e of [-1,1])for(let i=0;i<4;i++)s.box(qx+6+i*6,e*(wid/2-30),6,24,0,25-i*2.6,2,Wd_([118,90,60],[56,40,26]),{bv:.8});
    /* timone a barra */ s.cap(-len/2+14,0,-len/2+62,0,3.4,2.4,36,36,Wd_([128,98,64],[60,42,26]),{th:5});
    /* poppa: ringhiera, osteriggio, baule e fanale */
    { const SP=hullPoly(len,wid,.62), N=SP.length/2, ring=[]; for(let i=SP.length-1;i>=N;i--){} const pts=[]; for(const sg of [-1,1]){ let prev=null; for(let u=qx;u>=-len/2+6;u-=17){ const t=(u+len/2)/len, wv=(t<.2?.62+.38*Math.sin(t/.2*Math.PI/2):1)*wid/2-6; const p=[u,sg*wv]; s.ell(p[0],p[1],3,3,0,28,13,Wd_([128,98,64],[60,42,26]),{flat:.15}); if(prev)s.cap(prev[0],prev[1],p[0],p[1],2.2,2.2,41,41,Wd_([140,110,74],[66,46,30]),{th:3}); prev=p; } pts.push(prev); } s.cap(pts[0][0],pts[0][1],pts[1][0],pts[1][1],2.2,2.2,41,41,Wd_([140,110,74],[66,46,30]),{th:3}); }
    gratingIn(s,qx-46,-34,34,30,28); s.box(qx-44,36,40,24,.06,28,12,Wd_([112,76,48],[50,32,20]),{bv:2.5}); for(const d of [-13,13])s.box(qx-44+d,36+d*.06,3.4,25,.06,40,1.4,St_(51),{bv:.7});
    s.ell(-len/2+14,-30,8,8,0,28,16,St_(52),{flat:.15}); s.ell(-len/2+14,-30,4.6,4.6,0,44,3,(X,Y)=>[Mx([255,206,110],[150,82,30],Math.hypot(X+len/2-14,Y+30)/4.6),0,4,0,1]); for(const a of [0,Math.PI/2])s.cap(-len/2+14-Math.cos(a)*6,-30-Math.sin(a)*6,-len/2+14+Math.cos(a)*6,-30+Math.sin(a)*6,1,1,48,48,St_(53),{th:1.5}); s.ell(-len/2+14,-30,2,2,0,48,2,St_(54));
    gratingIn(s,-len*.17,0,62,52,17); gratingIn(s,len*.12,0,76,62,17);
    /* argano */ { const ax=len*.27; s.ell(ax,0,14,14,0,17,12,Wd_([112,84,54],[50,34,22]),{flat:.1}); s.ring(ax,0,13,13,0,1.4,29,St_(4)); for(let i=0;i<6;i++){ const a=i*TAU/6+.3; s.cap(ax,0,ax+Math.cos(a)*30,Math.sin(a)*30,2.4,2,31,31,Wd_([134,104,70],[62,44,28]),{th:3.5}); } s.ell(ax,0,5,5,0,31,5,St_(8)); }
    /* gradini di murata: caviglie sulla battagliola */
    for(let u=-len*.34;u<len*.3;u+=34)for(const e of [-1,1]){ const v=e*(wid/2-6)*(u>len*.05?Math.pow(Math.max(.1,1-Math.pow((u/len+.5-.55)/.45,1.9)),.85):1); s.ell(u,v,3.4,3.4,0,30,6,Wd_([120,90,58],[54,38,24]),{flat:.2}); }
    /* bompresso */ s.cap(len*.4,0,len/2+84,0,8,4,34,40,barkM(3),{th:11});
    /* albero maestro con coffa, pennone e vela serrata */
    const mx=-len*.02; s.ell(mx,0,19,19,0,17,5,Wd_([96,70,46],[42,30,20]),{flat:.1}); s.ring(mx,0,15,15,0,2,23,St_(12)); s.ell(mx,0,11,11,0,22,52,Wd_([150,118,80],[76,54,34]),{flat:.06}); s.ell(mx,0,9,9,0,74,2,endM(mx,0,9),{flat:.1});
    s.cap(mx+13,-wid*.64,mx+13,wid*.64,4.6,4.6,56,56,barkM(21),{th:8});
    { const cl=(a,b)=>[Mx([176,160,128],[228,216,184],Fb(a*.05,b*.05)*1.5-.25),.03,5,Math.sin(a*.75+Math.sin(b*.11)*4)*.75]; let u0=mx+20, v0=-wid*.58; while(v0<wid*.58-4){ const v1=Math.min(wid*.58,v0+rnd(24,32)), u1=mx+20+rnd(-1.5,1.5); const vm=(v0+v1)/2; s.cap(u0,v0,u1+rnd(-1,1),vm,4,8.4,52,52,cl,{th:12}); s.cap(u1+rnd(-1,1),vm,u1,v1,8.4,4,52,52,cl,{th:12}); s.cap(mx+9,v1,u1+8,v1,1.6,1.6,60,57,()=>[[74,52,30],.03,5,0],{th:2}); u0=u1; v0=v1; } }
    /* sartie e stragli */ const rp=(a,b,z0,z1)=>s.cap(a[0],a[1],b[0],b[1],.75,.75,z0,z1,Rp,{th:1.2}); for(const e of [-1,1])for(const d of [-34,-14,8])rp([mx,0],[mx+d,e*(wid/2-5)],72,32); rp([mx,0],[len/2-6,0],72,36);
    },[7,12]);
  return P; }
/* barca a remi */
function pBoat(c,x,y,len,wid,deg,seed,load){ R=mulberry(seed); const X=x*S,Y=y*S,a=deg*Math.PI/180, P=hullPoly(len,wid,.5).map(([u,v])=>[X+u*Math.cos(a)-v*Math.sin(a),Y+u*Math.sin(a)+v*Math.cos(a)]);
  if(!VCUT){ c.save(); c.filter=`blur(${4*K}px)`; c.fillStyle='rgba(3,14,20,.6)'; c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+9,p[1]+14):c.moveTo(p[0]+9,p[1]+14)); c.fill(); c.restore(); }
  for(const p of (VCUT?[]:P))for(let j=0;j<3;j++){ c.fillStyle=`rgba(196,220,214,${rnd(.06,.3)})`; c.beginPath(); c.ellipse(p[0]+rnd(-6,6),p[1]+rnd(-3,8),rnd(1,3.5),rnd(.5,1.4),0,0,TAU); c.fill(); }
  pBig(c,X,Y,len+20,wid+70,deg,s=>{ hullIn(s,len,wid,{stern:.5,rim:6,zr:15,zd:4,plank:6.5,base:[132,102,68],dk:[66,46,30]});
    for(let u=-len*.3;u<len*.3;u+=15)for(const e of [-1,1])s.cap(u,e*(wid/2-5),u,e*(wid/2-12),1.8,1.8,12,5,Wd_([104,78,50],[48,32,20]),{th:3});
    for(const u of [-len*.24,len*.02,len*.25]){ const hw=wid/2-5-(u>len*.1?wid*.07:0); s.box(u,0,9,hw*2,0,10,2,Wd_([146,116,78],[72,52,32]),{bv:1}); }
    for(const e of [-1,1]){ s.cap(-len*.3,e*wid*.18,len*.2,e*(wid*.3),1.9,1.9,13.5,14,Wd_([166,134,92],[88,64,40]),{th:3}); s.box(len*.28,e*wid*.325,24,8,e*.12,13,1.2,Wd_([150,120,82],[78,56,34]),{bv:.9}); }
    if(load){ pBaleIn(s,-len*.12,-3,.2,22,17,4,seed); pBaleIn(s,-len*.36,2,1.5,17,14,4,seed+1); vSackIn(s,len*.14,4,.7,10,6); }
    for(let i=0;i<3;i++)s.ring(len*.35+rnd(-.5,.5),rnd(-.5,.5),9-i*3,8.4-i*2.8,rnd(0,3),1.15,6+rnd(0,.6),hemp); },[4,7]);
  return P; }
function pMooring(c,a,b,sag=14){ const A=[a[0]*S,a[1]*S],B=[b[0]*S,b[1]*S],mx=(A[0]+B[0])/2,my=(A[1]+B[1])/2+sag; for(const [dx,dy,col,w] of [[7,12,'rgba(0,10,16,.4)',3],[0,0,'#4a3820',3.4],[0,-.7,'#a98c5c',1.6]]){ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.moveTo(A[0]+dx,A[1]+dy); c.quadraticCurveTo(mx+dx,my+dy,B[0]+dx,B[1]+dy); c.stroke(); } }
/* passerella */
function pPlank(c,a,b,seed){ R=mulberry(seed); const A=[a[0]*S,a[1]*S],B=[b[0]*S,b[1]*S],L=Math.hypot(B[0]-A[0],B[1]-A[1]),an=Math.atan2(B[1]-A[1],B[0]-A[0]);
  mk(c,(A[0]+B[0])/2,(A[1]+B[1])/2,L+16,56,an*180/Math.PI,s=>{ for(const v of [-12,0,12])s.box(rnd(-2,2),v,L,11.4,0,20+rnd(-.5,.5),2,Wd_([140,112,76],[70,50,32]),{bv:1,rough:1}); for(let u=-L/2+10;u<L/2-6;u+=15)s.box(u,0,4,38,0,23,1.6,Wd_([104,78,50],[48,34,22]),{bv:.8}); },[10,18]); }
/* gru a braccio con carico sospeso: base in (x,y), braccio verso (tx,ty) */
function pCrane(c,x,y,tx,ty,seed){ R=mulberry(seed); const X=x*S,Y=y*S, dx=(tx-x)*S, dy=(ty-y)*S, L=Math.hypot(dx,dy), an=Math.atan2(dy,dx);
  c.save(); c.filter=`blur(${4*K}px)`; c.strokeStyle='rgba(3,10,14,.45)'; c.lineWidth=9; c.beginPath(); c.moveTo(X+20,Y+34); c.lineTo(X+dx+44,Y+dy+66); c.stroke(); c.fillStyle='rgba(3,10,14,.45)'; c.fillRect(X+dx+30,Y+dy+48,34,34); c.restore();
  pBig(c,X+dx/2,Y+dy/2,L+110,110,an*180/Math.PI,s=>{ const B=-L/2, T=L/2;
    for(let i=0;i<5;i++)s.box(B,-26+i*13,56,12.4,0,6,2,Wd_([118,90,60],[56,40,26]),{bv:1,rough:1}); for(const e of [-1,1])s.box(B+e*23,0,7,66,0,9,3,barkM(seed),{bv:2});
    s.ell(B,0,11,11,0,9,40,barkM(seed+1),{flat:.08}); for(const e of [-1,1])s.cap(B-20,e*24,B,0,4,4,11,40,barkM(seed+2),{th:6});
    s.cap(B-16,-17,B-16,17,8,8,16,16,Wd_([126,98,66],[60,42,28])); for(let v=-9;v<=9;v+=3)s.ring(B-16,v,8.6,1.4,0,.9,24,Rp);
    s.cap(B-22,0,T,0,8,6,46,64,barkM(seed+3),{th:11}); for(const t of [.12,.5,.88])s.box(B-22+(T-B+22)*t,0,5,19,0,52+18*t,2,St_(31),{bv:1});
    s.cap(B-16,0,T,0,1,1,56,74,Rp,{th:1.4}); s.ell(T,0,6,8,0,66,5,St_(33)); },[6,10]);
  vCrate(c,tx+.12,ty+.1,rnd(-30,30),seed+7); mk(c,(tx+.12)*S,(ty+.1)*S,50,50,0,s=>{ for(const [a,b] of [[-13,-13],[13,-13],[-13,13],[13,13]])s.cap(a,b,0,0,1.1,1.1,2,16,Rp,{th:1.4}); s.ring(0,0,3.4,3.4,0,1.4,17,St_(40)); },[0,0]); }
function pSteps(c,x,y,deg,seed){ R=mulberry(seed); mk(c,x*S,y*S,80,110,deg,s=>{ for(let i=0;i<4;i++)s.box(-18+i*12,0,13,86+rnd(-2,2),0,2+(3-i)*3.4,2,Sn_(seed+i*5),{bv:1.6,rough:2}); },[4,6]); }

/* Citta': tetti ricavati da un rilievo unico (colmi, converse, abbaini veri), muri di scorcio, ombre portate */
const {hsh:Ch,vn:Cv}=M3;
const ROOF={ grigio:[[96,94,90],[150,147,138]], ardesia:[[70,76,84],[118,126,134]], bruno:[[88,68,50],[142,114,84]], chiaro:[[112,108,98],[168,162,148]] };
/* volume: {x,y,w,h (quadretti), a:'h'|'v' colmo, hip:[inizio,fine], hb gronda(px), p pendenza, m manto, wall} */
function cityRender(c,W,H,V,solo){ const w=Math.round(W*K), h=Math.round(H*K), n=w*h; const Z=new Float32Array(n), Z2=new Float32Array(n), ID=new Int16Array(n).fill(-1), COL=new Uint8ClampedArray(n*3);
  let lx=-.55,ly=-.66,lz=.52; const ll=Math.hypot(lx,ly,lz); lx/=ll; ly/=ll; lz/=ll;
  V.forEach((v,id)=>{ const cone=v.r!==undefined; const x0=(cone?v.cx-v.r:v.x)*S, y0=(cone?v.cy-v.r:v.y)*S, x1=(cone?v.cx+v.r:v.x+v.w)*S, y1=(cone?v.cy+v.r:v.y+v.h)*S; const [c0,c1]=ROOF[v.m||'grigio']; const p=v.p||.62;
    for(let j=Math.max(0,Math.floor(y0*K));j<Math.min(h,Math.ceil(y1*K));j++)for(let i=Math.max(0,Math.floor(x0*K));i<Math.min(w,Math.ceil(x1*K));i++){ const X=i/K,Y=j/K; let d1,d2=1e9,dx,dy,u,vv,edge=1e9;
      if(cone){ const cx=v.cx*S,cy=v.cy*S,r=v.r*S; const rr=Math.hypot(X-cx,Y-cy); const a=Math.atan2(Y-cy,X-cx); const seg=Math.PI*2/(v.n||24); const am=Math.floor(a/seg)*seg+seg/2; const rp=rr*Math.cos(a-am); d1=r*Math.cos(seg/2)-rp; if(d1<0)continue; dx=Math.cos(am); dy=Math.sin(am); u=a*Math.max(18,rr); vv=d1; if(Math.abs(a-am)*rr>seg*rr/2-1.4)d2=d1+1; }
      else { if(X<x0||X>x1||Y<y0||Y>y1)continue; const vert=v.a==='v'; const s0=vert?X-x0:Y-y0, s1=vert?x1-X:y1-Y, e0=vert?Y-y0:X-x0, e1=vert?y1-Y:x1-X;
        d1=s0; dx=vert?-1:0; dy=vert?0:-1; u=vert?Y:X; const half=(vert?x1-x0:y1-y0)/2;
        const cand=(d,ax,ay,uu)=>{ if(d<d1){ d2=d1; d1=d; dx=ax; dy=ay; u=uu; } else if(d<d2)d2=d; };
        cand(s1,vert?1:0,vert?0:1,vert?Y:X); const hip=v.hip||[0,0]; if(hip[0])cand(e0,vert?0:-1,vert?-1:0,vert?X:Y); else edge=Math.min(edge,e0); if(hip[1])cand(e1,vert?0:1,vert?1:0,vert?X:Y); else edge=Math.min(edge,e1); vv=d1; }
      const z=v.hb+d1*p; const k=j*w+i; if(z<=Z[k]){ if(z>Z2[k])Z2[k]=z; continue; } Z2[k]=Z[k]; Z[k]=z; ID[k]=id;
      const tw=v.tw||9, th=8.5; const row=Math.floor(vv/th), off=Ch(row,id)*tw+(row%2)*tw/2; const tx=Math.floor((u+off)/tw); const fu=((u+off)%tw+tw)%tw, fv=vv-row*th; const r=Ch(tx+1000,row*31+id*7);
      let col=Mx(c0,c1,r*.6+Cv(X*.05,Y*.05)*.55-.1); if(r>.93)col=Mx(col,c0,.8);
      let t=1; if(fv<1.7)t=.58; else if(fv<3.2)t=1.16; else t=1+(fv/th-.6)*-.1; if(fu<1)t*=.7; t*=1+(Cv(X*.9,Y*.9)-.5)*.22;
      const moss=Sm(.58,.74,Fb(X*.02+id,Y*.02,4))*Sm(0,30,34-vv); col=Mx(col,[84,92,52],moss*.7); const streak=Sm(.55,.8,Fb(u*.09+id*3,vv*.012,3)); col=Mx(col,[52,46,36],streak*.45);
      const nx=dx*p, ny=dy*p, nl=Math.hypot(nx,ny,1); const dif=Math.max(0,(nx*lx+ny*ly+lz)/nl); let I=.46+.94*dif;
      /* colmo e displuvi: coppi di colmo */
      if(d2-d1<7){ const q=(d2-d1)/7; const along=Math.floor((cone?vv:(Math.abs(dx)?Y:X))/13); col=Mx(c1,c0,Ch(along,id+5)*.5); t=q<.55?1.14:.8; if(((cone?vv:(Math.abs(dx)?Y:X))%13)<1.6)t=.6; I=.92+((dx*lx+dy*ly)>0?.18:-.06); }
      if(vv<3.4){ col=[64,48,34]; t=vv<1.4?.6:1.05; } if(edge<4.5){ col=Mx([78,58,40],[112,88,60],Cv(X*.1,Y*.5)); t=edge<1.6?.65:1.05; }
      COL[k*3]=col[0]*t*I; COL[k*3+1]=col[1]*t*I; COL[k*3+2]=col[2]*t*I; } });
  const out=solo?c.createImageData(w,h):c.getImageData(0,0,w,h), D=out.data; const zA=(i,j)=>(i<0||j<0||i>=w||j>=h)?0:Z[j*w+i];
  const inV=(v,X,Y)=>v.r!==undefined?Math.hypot(X-v.cx*S,Y-v.cy*S)<v.r*S-5:(X>v.x*S+5&&X<(v.x+v.w)*S-5&&Y>v.y*S+5&&Y<(v.y+v.h)*S-5);
  const walls=V.filter(v=>!v.dorm);
  const WM={intonaco:[168,152,122],pietra:[122,116,104],mattone:[134,92,70]};
  const wallAt=new Int16Array(n).fill(-1), wallT=new Float32Array(n);
  walls.forEach((v,id)=>{ const hw=Math.round(v.hw||Math.min(30,v.hb*.55)); const cone=v.r!==undefined; const x0=(cone?v.cx-v.r:v.x)*S, y0=(cone?v.cy-v.r:v.y)*S, x1=(cone?v.cx+v.r:v.x+v.w)*S, y1=(cone?v.cy+v.r:v.y+v.h)*S+hw;
    for(let j=Math.max(0,Math.floor(y0*K));j<Math.min(h,Math.ceil(y1*K));j++)for(let i=Math.max(0,Math.floor(x0*K));i<Math.min(w,Math.ceil(x1*K));i++){ const k=j*w+i; if(ID[k]>=0&&!V[ID[k]].dorm&&Z[k]>=v.hb)continue; const X=i/K,Y=j/K; if(inV(v,X,Y))continue; if(!inV(v,X,Y-hw)&&!inV(v,X,Y-hw*.66)&&!inV(v,X,Y-hw*.33)&&!inV(v,X,Y-3))continue; let t=0; while(t<hw&&!inV(v,X,Y-t-1))t+=1; if(t>=hw)continue; if(ID[k]>=0&&Z[k]>t+6)continue; wallAt[k]=id; wallT[k]=1-(t/hw); } });
  /* disegno: ombre, muri, tetti */
  const shade=(i,j,z)=>{ for(let t=3;t<=130;t+=2.6){ const q=zA(Math.round(i-t*K*.64),Math.round(j-t*K*.77)); if(q>z+t*.95+1.5)return t; } return 0; };
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const k=j*w+i, o=k*4, X=i/K, Y=j/K;
    if(wallAt[k]>=0){ const v=walls[wallAt[k]], hw=v.hw||Math.min(30,v.hb*.55), f=wallT[k]; /* f: 0 in basso -> 1 sotto la gronda */
      const g=1-f; let col=WM[v.wall||'intonaco']; const nz=Fb(X*.25,Y*.25,3); col=[col[0]*(.8+nz*.4),col[1]*(.8+nz*.4),col[2]*(.8+nz*.4)];
      if(v.wall!=='intonaco'){ const row=Math.floor(g*hw/6), bx=(X+row*7)%14; if(bx<1.2||(g*hw)%6<1.1)col=Mx(col,[40,32,24],.6); }
      const cell=Math.floor(X/34), px=X-cell*34, wy=g*hw;
      if(px>10&&px<24&&wy>hw*.24&&wy<hw*.8&&Ch(cell,wallAt[k])<.82){ const lit=Ch(cell+7,wallAt[k]+3)<.28; col=lit?Mx([255,190,92],[150,86,34],Math.abs(px-17)/7):[30,36,42]; if(Math.abs(px-17)<.9||Math.abs(wy-hw*.52)<.9||px<11.6||px>22.4||wy<hw*.24+1.4)col=[62,44,28]; }
      else if(v.wall==='intonaco'&&(px<3||wy<3||(wy>hw*.84&&wy<hw*.9)))col=[70,50,34];
      const sd=.55+.55*Math.min(1,g*1.6); const foot=f<.16?.75:1; D[o]=col[0]*sd*foot; D[o+1]=col[1]*sd*foot; D[o+2]=col[2]*sd*foot; D[o+3]=255; continue; }
    if(ID[k]>=0){ let m=1; const s=shade(i,j,Z[k]); if(s)m=.6; const valley=Z2[k]>0&&Z[k]-Z2[k]<3.2&&Z2[k]>40; if(valley)m*=.62; D[o]=COL[k*3]*m; D[o+1]=COL[k*3+1]*m; D[o+2]=COL[k*3+2]*(s?m*1.14:m); D[o+3]=255; continue; }
    const s=shade(i,j,0); let m=1; if(s)m=.56+.12*Math.min(1,s/110); let ao=0; for(const [ax,ay] of [[9,0],[-9,0],[0,9],[0,-9]])if(zA(i+ax*K,j+ay*K)>0)ao++; if(ao)m*=1-ao*.12; if(m<1){ if(solo){ D[o]=6; D[o+1]=8; D[o+2]=20; D[o+3]=Math.round((1-m)*255); } else { D[o]*=m; D[o+1]*=m; D[o+2]*=Math.min(1,m*1.14); } } }
  c.putImageData(out,0,0); }
/* selciato chiaro delle strade, per pixel */
function cityGround(c,W,H){ const w=Math.round(W*K), h=Math.round(H*K); const im=c.createImageData(w,h), D=im.data;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){ const x=i/K,y=j/K, C=10.5; const wx=x+(Cv(x*.14,y*.14)-.5)*4, wy=y+(Cv(x*.14+7,y*.14)-.5)*4; const gx=Math.floor(wx/C), gy=Math.floor(wy/C); let d1=1e9,d2=1e9,px=0,py=0,id=0;
    for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){ const cx=(gx+a+.18+Ch(gx+a,gy+b)*.64)*C, cy=(gy+b+.18+Ch(gx+a+91,gy+b+17)*.64)*C; const d=(wx-cx)*(wx-cx)+(wy-cy)*(wy-cy); if(d<d1){ d2=d1; d1=d; px=cx; py=cy; id=Ch(gx+a+5,gy+b+3); } else if(d<d2)d2=d; }
    d1=Math.sqrt(d1); d2=Math.sqrt(d2); const gap=d2-d1, nz=Cv(x*.5,y*.5);
    let col=Mx([142,132,114],[190,180,158],id*.8+nz*.4-.1); if(id>.84)col=Mx(col,[166,138,108],.6); if(id<.12)col=Mx(col,[110,108,102],.6);
    const lit=gap<4?((wx-px)*-.6+(wy-py)*-.8)/(d1+.01)*(1-gap/4):0; col=[col[0]+lit*38,col[1]+lit*36,col[2]+lit*32]; if(gap<1.2)col=[96,84,62];
    const dirt=Sm(.48,.74,Fb(x*.016,y*.016+3,4)); col=Mx(col,[128,108,76],dirt*.6); if(gap<2&&Fb(x*.04,y*.04,3)>.62)col=Mx(col,[92,100,50],.7);
    if(WGROUND){ const sn=Sm(.26,.5,Fb(x*.03,y*.03,4)*.7+(Fb(x*.25,y*.25,3)-.5)*.45+(gap<2.2?.14:0)); col=Mx(col,Mx([186,202,226],[245,249,253],Sm(.35,.75,Fb(x*.07,y*.07,3))),sn*.9); }
    const g=1+(Ch(i,j)-.5)*.16+(Fb(x*.2,y*.2,3)-.5)*.2; const o=(j*w+i)*4; D[o]=col[0]*g; D[o+1]=col[1]*g; D[o+2]=col[2]*g; D[o+3]=255; }
  c.putImageData(im,0,0); }
/* aiuole d'erba ai piedi delle case */
function cityVerge(c,V,seed){ if(WGROUND)return; R=mulberry(seed); const rects=V.map(v=>v.r!==undefined?[v.cx-v.r*.8,v.cy-v.r*.8,v.r*1.6,v.r*1.6]:[v.x,v.y,v.w,v.h]);
  const put=(x,y,s)=>rxPut(c,rxTuft(pick([66,74,84,52]),30,pick([30,36,42]),ri(0,5),R()<.3),x,y,rnd(0,TAU),s);
  for(const [x,y,w,h] of rects){ const per=[[x,y,1,0,w,0,-1],[x,y+h+.5,1,0,w,0,1],[x,y,0,1,h,-1,0],[x+w,y,0,1,h,1,0]]; for(const [sx,sy,ux,uy,L,nx,ny] of per){ for(let t=0;t<L;t+=.5){ if(Fb((sx+ux*t)*.5,(sy+uy*t)*.5+seed,3)<.45)continue; const bx=(sx+ux*t)*S, by=(sy+uy*t)*S; c.fillStyle='rgba(66,52,28,.42)'; c.beginPath(); c.ellipse(bx+nx*9,by+ny*9,rnd(11,17),rnd(9,13),0,0,TAU); c.fill(); for(let i=0;i<30;i++)put(bx+rnd(-13,13)+nx*rnd(0,18),by+rnd(-13,13)+ny*rnd(0,18),rnd(.45,1)); } } } }
function cityLamp(c,x,y,seed){ R=mulberry(seed); mk(c,x*S,y*S,40,40,0,s=>{ s.ell(0,0,7,7,0,0,3,Sn_(seed),{warp:.15}); s.ell(0,0,2.2,2.2,0,3,28,St_(seed,.7),{flat:.08}); s.curTh=7;
    const glass=(X,Y)=>[Mx([255,226,150],[214,132,44],Math.hypot(X,Y)/9+(Fb(X*.4,Y*.4)-.5)*.5),0,4,0,1]; s.box(0,0,13,13,.785,31,2,glass,{bv:.6});
    const iron=St_(seed+1,.55); for(let i=0;i<4;i++){ const a=i*Math.PI/2, px=Math.cos(a)*9.2, py=Math.sin(a)*9.2, qx=Math.cos(a+Math.PI/2)*9.2, qy=Math.sin(a+Math.PI/2)*9.2; s.cap(px,py,qx,qy,.9,.9,34,34,iron,{th:2}); s.cap(px,py,0,0,.8,.8,35,41,iron,{th:1.5}); }
    s.box(0,0,6.6,6.6,.785,37,4,iron,{bv:3}); s.ell(0,0,1.6,1.6,0,41,2.4,iron); s.curTh=1e9; },[11,17]); }
function cityGlow(c,L){ c.save(); c.globalCompositeOperation='lighter'; for(const [x,y,r,a] of L){ const g=c.createRadialGradient(x*S,y*S-8,2,x*S,y*S,r*S); g.addColorStop(0,`rgba(255,180,80,${a})`); g.addColorStop(.35,`rgba(220,140,50,${a*.35})`); g.addColorStop(1,'rgba(160,90,20,0)'); c.fillStyle=g; c.fillRect((x-r)*S,(y-r)*S,2*r*S,2*r*S); } c.restore(); }
function cityFountain(c,x,y){ R=mulberry(61); mk(c,x*S,y*S,130,130,0,s=>{ s.ell(0,0,38,38,0,0,2,(X,Y)=>{ const d=Math.hypot(X,Y), rip=Math.sin(d*.8+Fb(X*.1,Y*.1)*5); return [Mx([30,70,80],[92,148,150],Fb(X*.08,Y*.08)+rip*.2),.6,40,rip*.35]; },{flat:.05});
    for(let i=0;i<16;i++){ const a=i*TAU/16; s.box(Math.cos(a)*43,Math.sin(a)*43,12,17.6,a,9,5,Sn_(i*5+2),{bv:2.4,rough:1.6}); }
    s.ell(0,0,10,10,0,0,16,Sn_(88),{warp:.1}); s.ell(0,0,17,17,0,17,4,Sn_(41),{flat:.15}); s.ell(0,0,13,13,0,21.4,.4,()=>[[66,122,130],.6,40,0],{flat:.05}); s.ell(0,0,4.5,4.5,0,21,13,Sn_(7),{flat:.2}); s.ell(0,0,3,3,0,34,3,St_(9));
 },[6,9]);
  R=mulberry(62); c.save(); c.lineCap='round'; for(let i=0;i<7;i++){ const a=i*TAU/7+.4; for(let j=0;j<26;j++){ const q=j/26, rr=5+q*21+rnd(-1,1), px=x*S+Math.cos(a)*rr+rnd(-1,1), py=y*S+Math.sin(a)*rr-Math.sin(q*Math.PI)*8-9*(1-q)+rnd(-1,1); c.fillStyle=`rgba(222,240,244,${rnd(.18,.5)*(1-q*.4)})`; c.beginPath(); c.arc(px,py,rnd(.5,1.5),0,TAU); c.fill(); } for(let j=0;j<14;j++){ c.fillStyle=`rgba(222,240,244,${rnd(.15,.45)})`; c.beginPath(); c.ellipse(x*S+Math.cos(a)*26+rnd(-5,5),y*S+Math.sin(a)*26+rnd(-4,4),rnd(.6,2),rnd(.4,1),0,0,TAU); c.fill(); } } c.restore(); }
function cityStairs(c,x,y,len,seed){ R=mulberry(seed); const L=len*S, land=44, n=10, step=(L-land)/n;
  pBig(c,(x+len/2)*S,y*S,L+30,80,0,s=>{ for(let i=0;i<n;i++){ const u=-L/2+i*step; s.box(u+step*.42,0,step*.72,40+rnd(-1,1),0,3+i*3.6,3,Wd_([158,126,86],[78,56,36]),{bv:1.2,rough:.8}); }
      for(let j=0;j<5;j++)s.box(L/2-land/2,-16+j*8,land,7.4,0,40,3,Wd_([142,112,76],[70,50,32]),{bv:.9,rough:.8});
      for(const e of [-1,1]){ s.cap(-L/2,e*23,L/2-land,e*23,2.2,2.2,18,56,Wd_([108,82,54],[48,34,22]),{th:4}); for(let i=0;i<=4;i++)s.ell(-L/2+i*(L-land)/4,e*23,3.6,3.6,0,0,18+i*9.5,Wd_([124,96,62],[56,40,26]),{flat:.12}); }
      s.cap(L/2-land,23,L/2,23,2.2,2.2,56,56,Wd_([108,82,54],[48,34,22]),{th:4}); s.cap(L/2,23,L/2,-23,2.2,2.2,56,56,Wd_([108,82,54],[48,34,22]),{th:4}); for(const [a,b] of [[L/2,23],[L/2,-23]])s.ell(a,b,3.6,3.6,0,0,56,Wd_([124,96,62],[56,40,26]),{flat:.12}); },[8,13]); }
/* fronte degli abbaini: parete con finestrella sotto la falda */
function cityDormers(c,V){ R=mulberry(91); for(const v of V){ if(!v.dorm||v.r!==undefined)continue; const x0=v.x*S+4, x1=(v.x+v.w)*S-4, y=(v.y+v.h)*S, hh=17, cx=(x0+x1)/2;
    c.save(); c.filter=`blur(${3*K}px)`; c.fillStyle='rgba(0,0,0,.5)'; c.fillRect(x0+7,y+hh-3,x1-x0,11); c.restore();
    const g=c.createLinearGradient(0,y,0,y+hh); g.addColorStop(0,'#3d3428'); g.addColorStop(.4,'#8a7a60'); g.addColorStop(1,'#6d604a'); c.fillStyle=g; c.fillRect(x0,y,x1-x0,hh);
    for(let i=0;i<70;i++){ c.fillStyle=`rgba(${R()<.5?'40,30,20':'190,172,140'},.3)`; c.fillRect(rnd(x0,x1-2),rnd(y,y+hh-2),rnd(1,3),rnd(1,2)); }
    const ww=Math.min(18,(x1-x0)*.5); c.fillStyle='#2c1f12'; c.fillRect(cx-ww/2-2,y+3,ww+4,hh-4); const lit=R()<.35; c.fillStyle=lit?'#e8a23e':'#1b242c'; c.fillRect(cx-ww/2,y+5,ww,hh-8); c.fillStyle='#4a341f'; c.fillRect(cx-1,y+5,2,hh-8); c.fillRect(cx-ww/2,y+9,ww,1.6);
    c.fillStyle='#3a2a1a'; c.fillRect(x0-3,y-2,x1-x0+6,4); c.fillStyle='rgba(255,228,180,.25)'; c.fillRect(x0-3,y-2,x1-x0+6,1.2); c.fillStyle='#4a3620'; c.fillRect(x0-2,y+hh-1,x1-x0+4,3); } }

/* ---------- collegamento con l'app: pezzi, terreni, ambientazioni ---------- */
function V3(k,n,cat,z,ext,fn,o={}){ const m=o.margin??40;
  OBJ[k]=Object.assign({n,cat,z,m3:true,sh:null,ext:q=>ext(q),sext:q=>{ const e=ext(q), mm=q.cut?(o.cm??9):m; return [e[0]+mm,e[1]+mm]; },
    draw:(c,q)=>{ const deg=(((q.rot||0)%360)+360)%360; c.rotate(-deg*Math.PI/180); delete c.stroke; delete c.strokeRect; VCUT=!!q.cut; R=mulberry(q.seed||1); fn(c,deg,q); VCUT=false; } },o.extra||{}); }
const box=(w,h)=>()=>[w*S/2,h*S/2];
const turn=(x,y,deg)=>{ const a=deg*Math.PI/180; return [x*Math.cos(a)-y*Math.sin(a), x*Math.sin(a)+y*Math.cos(a)]; };
const casa=(k,n,cat,L,W,mat,opt={},wing)=>V3(k,n,cat,3.5,box(L,W),(c,deg,q)=>{ vHouse(c,0,0,L,W,deg,mat,Object.assign({seed:q.seed},opt)); if(wing){ const [wx,wy]=turn(wing[0],wing[1],deg); vHouse(c,wx,wy,wing[2],wing[3],deg+wing[4],mat,Object.assign({seed:q.seed+5,stone:opt.stone,hw:wing[5]})); } },{margin:wing?170:90});
casa('v_casa_paglia_g','Casa di paglia grande','Villaggio',6.4,4.4,'paglia',{hip:26,chim:[-2,-.6]});
casa('v_casa_paglia','Casa di paglia','Villaggio',6.2,3.8,'paglia',{chim:[1.8,.7]});
casa('v_casa_paglia_p','Casupola di paglia','Villaggio',5,3.4,'paglia',{hip:22});
casa('v_casa_ardesia','Casa padronale in ardesia','Villaggio',7.6,5,'ardesia',{stone:true,hw:28,chim:[2.4,-1]},[.17,2.68,3,2.8,-90,24]);
casa('v_casa_coppi','Casa in coppi','Villaggio',4.2,3,'coppi',{chim:[-1.2,0]});
casa('v_casa_legno','Casa con tetto di legno','Villaggio',5.6,3.4,'legno',{chim:[-1.9,-.5]});
casa('v_capanno','Capanno','Villaggio',2,1.7,'legno',{hw:15});
casa('p_casa_coppi','Magazzino in coppi','Porto',7,4.6,'coppi',{hip:80,stone:true,hw:26,chim:[1.8,-.8]});
casa('p_casa_ardesia','Casa del porto in ardesia','Porto',6.4,4.8,'ardesia',{hip:84,stone:true,hw:26,chim:[-1.2,.7]});
casa('p_casa_rossa','Locanda del porto','Porto',6,5,'coppi',{hip:86,hw:26,chim:[-1.6,.9]});
casa('p_casa_legno','Deposito di legno','Porto',5.6,4.2,'legno',{hw:24,chim:[1.5,-.7]});
casa('p_bottega_ardesia','Bottega in ardesia','Porto',6.2,3.2,'ardesia',{hip:60,hw:24});
casa('p_bottega_coppi','Bottega in coppi','Porto',6.6,3.4,'coppi',{hip:66,hw:24,chim:[2,-.4]});
/* orti, recinti, cose di campagna */
V3('v_orto','Orto','Villaggio',.6,q=>[(q.len||4.2)*S/2,(q.wid||2.6)*S/2],(c,d,q)=>vGarden(c,0,0,q.len||4.2,q.wid||2.6,d,q.seed),{margin:20});
V3('v_staccionata','Staccionata','Villaggio',2,q=>[(q.len||2)*S/2+4,9],(c,d,q)=>{ const h=(q.len||2)/2; vFence(c,[turn(-h,0,d),turn(h,0,d)],q.seed); },{margin:26});
V3('v_catasta','Catasta di legna','Villaggio',3.6,box(1.6,1),(c,d,q)=>vStack(c,0,0,d,q.seed));
V3('v_pozzo','Pozzo del villaggio','Villaggio',3.2,box(1.5,1.3),(c,d)=>vWell(c,0,0,d));
V3('v_carro','Carro con sacchi','Villaggio',3.2,box(2.6,1.2),(c,d,q)=>vCart(c,0,0,d,q.seed,true));
V3('v_carro_paglia','Carro di paglia','Villaggio',3.2,box(2.6,1.2),(c,d,q)=>vCart(c,0,0,d,q.seed,false));
V3('v_fieno','Mucchio di fieno','Villaggio',3.2,box(1.3,1),(c,d,q)=>vHay(c,0,0,q.seed,d),{cm:22});
V3('v_botte','Botte da esterno','Villaggio',3.6,box(.7,.7),(c,d,q)=>vBarrel(c,0,0,q.seed,d),{margin:24});
V3('v_cassa','Cassa da esterno','Villaggio',3.6,box(.7,.7),(c,d,q)=>vCrate(c,0,0,d,q.seed),{margin:24});
V3('v_sacchi','Sacchi di tela grezza','Villaggio',3.6,box(.9,.9),(c,d,q)=>vSacks(c,0,0,q.seed,d),{margin:24});
V3('v_ninfea','Ninfea','Villaggio',.5,box(.4,.4),(c,d,q)=>vPad(c,0,0,rnd(5,11),q.seed,q.seed%3===0),{margin:12});
/* porto */
V3('p_pontile','Pontile di assi','Porto',0,q=>[(q.len||4)*S/2,(q.wid||3)*S/2],(c,d,q)=>{ const w=q.len||4,h=q.wid||3; c.rotate(d*Math.PI/180); pPier(c,-w/2,-h/2,w/2,h/2,q.seed); },{margin:34,extra:{grid:q=>{ const w=(q.len||4)/2,h=(q.wid||3)/2; return [[-w,-h],[w,-h],[w,h],[-w,h]]; }}});
V3('p_nave','Nave mercantile','Porto',.8,box(5.6,15),(c,d,q)=>pShip(c,0,0,15*S,5.6*S,90+d),{margin:120,extra:{grid:()=>hullPoly(15*S,5.6*S,.62).map(([u,v])=>[-v/S,u/S])}});
V3('p_barca','Barca a remi carica','Porto',1,box(4.6,1.7),(c,d,q)=>pBoat(c,0,0,4.6*S,1.7*S,d,q.seed,true),{margin:60});
V3('p_barca_vuota','Barca a remi','Porto',1,box(3.6,1.4),(c,d,q)=>pBoat(c,0,0,3.6*S,1.4*S,d,q.seed,false),{margin:60});
V3('p_bitta','Bitta con cima','Porto',2,box(.4,.4),(c,d,q)=>pBollard(c,0,0,q.seed,q.seed%3!==0),{margin:24});
V3('p_cima','Cima arrotolata','Porto',1.6,box(.8,.8),(c,d,q)=>pCoil(c,0,0,q.seed),{margin:16,cm:18});
V3('p_balle','Balle di merci','Porto',2,box(1.4,1.4),(c,d,q)=>pBales(c,0,0,q.seed,3,d),{margin:30});
V3('p_balle2','Due balle di merci','Porto',2,box(1.4,1),(c,d,q)=>pBales(c,0,0,q.seed,2,d),{margin:30});
V3('p_rete','Rete da pesca','Porto',1.6,box(1.7,1.3),(c,d,q)=>pNet(c,0,0,q.seed,d),{margin:20});
V3('p_gru','Gru con carico','Porto',4,box(4.8,1.4),(c,d,q)=>{ const a=turn(-1.9,0,d), b=turn(1.9,0,d); pCrane(c,a[0],a[1],b[0],b[1],q.seed); },{margin:90});
V3('p_ormeggio','Cima d\'ormeggio','Porto',1.4,q=>[(q.len||2)*S/2,12],(c,d,q)=>{ const h=(q.len||2)/2; pMooring(c,turn(-h,0,d),turn(h,0,d),q.sag??12); },{margin:40});
V3('p_passerella','Passerella','Porto',1.8,box(2.1,.9),(c,d,q)=>pPlank(c,turn(-1.05,0,d),turn(1.05,0,d),q.seed),{margin:34});
V3('p_scalinata','Scalinata di pietra','Porto',1.5,box(1.1,1.8),(c,d,q)=>pSteps(c,0,0,d,q.seed),{margin:20});
/* citta' */
V3('c_fontana','Fontana di piazza','Città',2,box(2.1,2.1),(c)=>cityFountain(c,0,0),{margin:24});
V3('c_lampione','Lampione','Città',4,box(.5,.5),(c,d,q)=>{ cityLamp(c,0,0,q.seed); },{margin:56,cm:24,extra:{light:{r:4,a:.9,col:'255,176,82'}}});
V3('c_scala','Scala esterna di legno','Città',3.8,box(4.4,1.1),(c,d,q)=>{ c.rotate(d*Math.PI/180); cityStairs(c,-2.2,0,4.4,q.seed); },{margin:50});
/* isolati: volumi del tetto in quadretti rispetto al centro */
const ISOLATI={}; 
function isolato(k,n,vol,chim=[]){ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const v of vol){ const b=v.r!==undefined?[v.cx-v.r,v.cy-v.r,v.cx+v.r,v.cy+v.r]:[v.x,v.y,v.x+v.w,v.y+v.h]; x0=Math.min(x0,b[0]); y0=Math.min(y0,b[1]); x1=Math.max(x1,b[2]); y1=Math.max(y1,b[3]); }
  const cx=(x0+x1)/2, cy=(y0+y1)/2, hw=(x1-x0)/2, hh=(y1-y0)/2; ISOLATI[k]={cx,cy,vol};
  const L=vol.map(v=>v.r!==undefined?{...v,cx:v.cx-cx,cy:v.cy-cy}:{...v,x:v.x-cx,y:v.y-cy}), CH=chim.map(([x,y])=>[x-cx,y-cy]);
  V3(k,n,'Città',3.5,q=>[hw*S,hh*S],(c,deg,q)=>{ const t=Math.round(deg/90)%4; let V=L, C=CH;
      for(let i=0;i<t;i++){ V=V.map(v=>{ if(v.r!==undefined)return {...v,cx:-v.cy,cy:v.cx}; const hip=v.hip||[0,0]; return {...v,x:-(v.y+v.h),y:v.x,w:v.h,h:v.w,a:v.a==='h'?'v':'h',hip:v.a==='h'?hip:[hip[1],hip[0]]}; }); C=C.map(([x,y])=>[-y,x]); }
      const ex=(t%2?hh:hw)+3.2, ey=(t%2?hw:hh)+3.2, W=ex*2*S, H=ey*2*S; const moved=V.map(v=>v.r!==undefined?{...v,cx:v.cx+ex,cy:v.cy+ey}:{...v,x:v.x+ex,y:v.y+ey});
      const pk=K, kc=Math.min(K,2.4); K=kc; const tmp=newCanvas(W,H), tc=ctxOf(tmp); cityRender(tc,W,H,moved,true); cityDormers(tc,moved); K=pk; c.drawImage(tmp,-W/2,-H/2,W,H);
      C.forEach(([x,y],i)=>vChimney(c,x*S,y*S,q.seed+i*7)); },{margin:150}); }
{ const V=[]; const B=(x,y,w,h,a,o={})=>Object.assign({x,y,w,h,a,hb:52,hip:[0,0]},o); const D_=(x,y,w,h,a,hb,m)=>({x,y,w,h,a,hb,m,hip:[0,0],dorm:true,p:.8,tw:7});
 isolato('c_casa_grande','Casa grande in ardesia',[B(-1,-1,6.2,5,'h',{wall:'pietra'})],[[1.4,1]]);
 isolato('c_casetta','Casetta bruna',[B(6.2,.4,4.4,3.2,'h',{m:'bruno',hb:44,hip:[1,0]})],[[8.6,1.9]]);
 isolato('c_casa_ali','Casa con ala',[B(-1,5.4,4.6,5,'v',{m:'ardesia',hip:[0,1]}),B(5,5.2,5.4,4.4,'v',{hip:[1,1],hb:56}),B(3.2,6.6,2.4,2.2,'h',{hb:44})],[[1,7],[7.6,6.2]]);
 isolato('c_palazzo_l','Palazzo a elle',[B(-1,13,8,5.4,'h',{m:'chiaro',hip:[0,1],wall:'pietra',hb:58}),B(6.2,13.8,4.4,7.4,'v',{hip:[1,1],hb:56}),B(1,17.6,3.6,2.8,'v',{m:'chiaro',hb:50,hip:[0,1]}),D_(1.6,14.2,1.2,1.6,'v',106,'chiaro'),D_(4,14.2,1.2,1.6,'v',106,'chiaro')],[[4.6,15.2],[8.4,18]]);
 isolato('c_locanda','Locanda lunga',[B(-1,22.4,11.4,4.6,'h',{m:'bruno',hip:[0,1],hb:56}),B(1.6,24.8,3.4,3.6,'v',{m:'bruno',hb:46,hip:[0,1]}),D_(2.2,23.2,1.2,1.5,'v',100,'bruno'),D_(5.6,23.2,1.2,1.5,'v',100,'bruno')],[[7.6,23.6]]);
 isolato('c_isolato','Isolato con cortile',[B(1,30,5.2,4.4,'h',{hip:[1,1]}),B(2.4,33.6,9,5.4,'h',{m:'chiaro',hip:[1,1],hb:58,wall:'pietra'}),B(6.6,31,4.4,4.4,'v',{m:'chiaro',hip:[1,0],hb:52,wall:'pietra'}),B(-1,35,4.4,4,'v',{hip:[1,0],hb:46}),D_(5,35.4,1.3,1.6,'v',108,'chiaro'),D_(8,35.4,1.3,1.6,'v',108,'chiaro')],[[3.2,31.4],[8.6,36.6]]);
 isolato('c_torre','Torre tonda con sala',[B(16.8,6.4,6,7.8,'v',{hb:62,hip:[0,1],wall:'pietra'}),B(15.8,9.6,3,3.6,'h',{hb:50,hip:[1,0],wall:'pietra'}),B(21.6,9,3,3.2,'h',{hb:48,wall:'pietra'}),{cx:19.8,cy:4.4,r:4.3,hb:74,p:.55,m:'chiaro',n:20,wall:'pietra',hw:34},{cx:19.8,cy:4.4,r:1.9,hb:132,p:1.15,m:'grigio',n:12,dorm:true},D_(19.2,.6,1.2,1.2,'v',118,'chiaro'),D_(19.2,7,1.2,1.3,'v',118,'chiaro'),D_(16,3.8,1.3,1.2,'h',118,'chiaro'),D_(22.3,3.8,1.3,1.2,'h',118,'chiaro')],[[18,11.4]]);
 isolato('c_casa_stretta','Casa stretta',[B(24.6,-1,4.4,6.4,'v',{hip:[0,1]})],[[26.8,1.6]]);
 isolato('c_casetta2','Casetta bruna piccola',[B(25,9.6,4,3.4,'h',{m:'bruno',hip:[1,0],hb:46})]);
 isolato('c_palazzo','Palazzo con ali',[B(16.6,17,6.8,13,'v',{hip:[1,1],hb:66,wall:'pietra',hw:34}),B(15.4,17.6,2.4,3,'h',{hb:52,hip:[1,0],wall:'pietra'}),B(22.6,21,3.4,4,'h',{hb:54,wall:'pietra'}),B(24.8,16,4.2,12,'v',{m:'ardesia',hip:[1,1],hb:60}),D_(17.5,20,1.4,1.2,'h',112,'grigio'),D_(17.5,25,1.4,1.2,'h',112,'grigio'),D_(21.2,20,1.4,1.2,'h',112,'grigio'),D_(21.2,26.6,1.4,1.2,'h',112,'grigio')],[[18.4,22.6],[21.6,28],[26.8,19],[26.8,25]]);
 isolato('c_isolato_pietra','Isolato di pietra',[B(17,33,9,6,'h',{m:'chiaro',hip:[1,0],hb:60,wall:'pietra'}),B(21.4,31.8,4.2,5,'v',{m:'chiaro',hip:[1,0],hb:56}),B(25,32.6,4,6,'v',{hip:[1,0],hb:50}),D_(19.4,34,1.3,1.6,'v',110,'chiaro'),D_(23,34,1.3,1.6,'v',106,'chiaro')],[[23.6,36.4]]); }
for(const k of ['v_botte','v_cassa','v_sacchi','v_carro','v_carro_paglia','v_catasta','v_fieno','v_pozzo','p_balle','p_balle2','p_cima','p_rete','p_barca','p_barca_vuota','p_bitta','c_fontana','c_lampione'])if(!CUTOUT.includes(k))CUTOUT.push(k);
/* la griglia torna sopra a pontili e ponte della nave */
drawObjects=function(c,map,k){ map._fc=null; WEAR=wearOf(map);
  const objs=[...map.objects].sort((a,b)=>(OBJ[a.type].z-OBJ[b.type].z)||(a.y-b.y));
  for(const o of objs){ const d=OBJ[o.type]; if(!d)continue; const sp=getSprite(o,k,false);
    const ds=doorShift(map,o); c.save(); c.translate((o.x+ds[0])*S,(o.y+ds[1])*S); c.rotate((o.rot||0)*Math.PI/180); c.scale(o.s||1,o.s||1);
    if(d.under){ R=mulberry(1); d.under(c,o); }
    if(d.sh&&GL.shadows){ c.shadowColor=`rgba(0,0,0,${d.sh[1]})`; c.shadowBlur=d.sh[0]*k; c.shadowOffsetX=d.sh[2]*k; c.shadowOffsetY=d.sh[3]*k; }
    c.drawImage(sp.cv,-sp.ex,-sp.ey,sp.ex*2,sp.ey*2); c.restore();
    if(d.grid){ const a=(o.rot||0)*Math.PI/180, s=o.s||1; c.save(); c.beginPath(); d.grid(o).forEach(([x,y],i)=>{ const px=(o.x+(x*Math.cos(a)-y*Math.sin(a))*s)*S, py=(o.y+(x*Math.sin(a)+y*Math.cos(a))*s)*S; i?c.lineTo(px,py):c.moveTo(px,py); }); c.closePath(); c.clip(); c.strokeStyle='rgba(10,6,2,.30)'; c.lineWidth=1; c.beginPath(); for(let x=0;x<=map.w;x++){ c.moveTo(x*S,0); c.lineTo(x*S,map.h*S); } for(let y=0;y<=map.h;y++){ c.moveTo(0,y*S); c.lineTo(map.w*S,y*S); } c.stroke(); c.restore(); } }
  const LP=map.objects.filter(o=>o.type==='c_lampione'); if(LP.length)cityGlow(c,LP.map(o=>[o.x,o.y,1.9,.46])); };
/* ---------- terreni ---------- */
let BMAP=null;
{ const prevU=renderUnder; renderUnder=async function(map,k,prog){ BMAP=map; return prevU(map,k,prog); }; }
let WGROUND=false;
function winterPort(col,t,x,y,d,Mx,Sm,Fb,Vn){ const nA=Fb(x*.012,y*.012,4), nB=Fb(x*.05,y*.05,3), nC=Vn(x*.6,y*.6);
  if(t===0){ if(d){ const f=d/40, s=Sm(.5,.85,f+(nB-.5)*.5); return Mx(col,[226,234,244],s*.85); }
    const cr=Math.abs(Fb(x*.02,y*.02+5,4)-.5), cr2=Math.abs(Fb(x*.07+3,y*.07,3)-.5); let ice=Mx([126,158,188],[196,216,234],Sm(.3,.7,nA)); const sn=Sm(.5,.72,nB+(nC-.5)*.2); ice=Mx(ice,[238,243,249],sn*.78);
    const crack=Math.min(1,Math.max(0,1-cr/.012)*.8+Math.max(0,1-cr2/.008)*.4); ice=Mx(ice,[52,80,106],crack*.62*(1-sn*.6)); const g=1+(nC-.5)*.1; return [ice[0]*g,ice[1]*g,ice[2]*g]; }
  const s=Sm(.1,.3,nA*.7+nB*.4+(nC-.5)*.25); return Mx(col,Mx([186,202,226],[245,249,253],Sm(.4,.8,nB)),s*.94); }
function villaggioInverno(c,W,H,g){ drawVecchio(c,W,H,'neve');
  for(const pts of g.ruts||[]){ const P=smooth(pts); for(const [d,col,lw] of [[-13,'rgba(72,84,112,.26)',8],[13,'rgba(72,84,112,.26)',8],[-13,'rgba(70,58,46,.14)',3],[13,'rgba(70,58,46,.14)',3]]){ c.strokeStyle=col; c.lineWidth=lw; c.lineCap='round'; c.beginPath(); P.forEach((p,i)=>{ const q=P[Math.min(i+1,P.length-1)],o=P[Math.max(i-1,0)]; const tx=q[0]-o[0],ty=q[1]-o[1],n=Math.hypot(tx,ty)||1; const x=p[0]-ty/n*d,y=p[1]+tx/n*d; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); } } }
function villaggioBase(c,W,H,g){ drawVecchio(c,W,H,'terra'); c.fillStyle='rgba(120,84,36,.10)'; c.fillRect(0,0,W,H);
  for(const pts of g.ruts||[]){ const P=smooth(pts); for(const d of [-13,13]){ c.strokeStyle='rgba(30,17,5,.30)'; c.lineWidth=7; c.beginPath(); P.forEach((p,i)=>{ const q=P[Math.min(i+1,P.length-1)],o=P[Math.max(i-1,0)]; const tx=q[0]-o[0],ty=q[1]-o[1],n=Math.hypot(tx,ty)||1; const x=p[0]-ty/n*d,y=p[1]+tx/n*d; i?c.lineTo(x,y):c.moveTo(x,y); }); c.stroke(); } }
  const keep=R; const gc=newCanvas(W,H); R=mulberry(5); rxGrass(ctxOf(gc),W,H,RX_GRASS.rigogliosa); (g.lawns||[]).forEach((p,i)=>vLawn(c,{cv:gc,W,H},p,31+i)); R=keep; }
let drawVecchio=drawBase;
drawBase=function(c,W,H,kind){ const g=(BMAP&&BMAP.ground)||{}; const bs=BMAP&&BMAP.opts&&BMAP.opts.base;
  if(kind==='neve'&&bs==='villaggio')return villaggioInverno(c,W,H,g);
  if(kind==='neve'&&(bs==='porto'||bs==='citta')){ WGROUND=true; try{ return drawBase(c,W,H,bs); } finally{ WGROUND=false; } }
  if(kind==='villaggio')return villaggioBase(c,W,H,g);
  if(kind==='porto'||kind==='citta'){ const keep=R, pk=K; K=2; const t=newCanvas(W,H), tc=ctxOf(t); R=mulberry(7);
      if(kind==='porto'){ pGround(tc,W,H,g.lands||[]); (g.curbs||[]).forEach(([x0,y0,x1,y1,z],i)=>pCurb(tc,[x0,y0],[x1,y1],11+i,z)); }
      else { cityGround(tc,W,H); cityVerge(tc,g.verge||[],5); }
      K=pk; R=keep; c.drawImage(t,0,0,W,H); return; }
  return drawVecchio(c,W,H,kind); };
/* ---------- le tre ambientazioni ---------- */
Object.assign(PRESETS.outdoor,{
  villaggio:{n:'Villaggio',tipo:'fisso',misura:[28,26],o:{erba:'villaggio'}},
  porto:{n:'Porto',tipo:'fisso',misura:[26,32],o:{erba:'porto'}},
  citta:{n:'Città',tipo:'fisso',misura:[28,38],o:{erba:'citta'}}
});
function base3(p){ const [W,H]=PRESETS.outdoor[p.preset].misura; const m=newG4({...p,w:W,h:H,preset:'dungeon'},p.preset).m; m.kind='outdoor'; m.preset=p.preset; m.name=p.name||PRESETS.outdoor[p.preset].n; const g=m.ground; g.water=[]; g.trails=[]; g.patches=[]; g.walls=[]; g.floors=[]; m.showDif=false;
  const add=(type,x,y,rot=0,e={})=>{ const o=Object.assign({id:UID++,type,x:+x.toFixed(3),y:+y.toFixed(3),rot:((Math.round(rot)%360)+360)%360,s:1,seed:ri(1,1e5)},e); OBJS.push(o); return o; };
  return {m,g,add,W,H}; }
function genVillaggio(p){ const {m,g,add,W,H}=base3(p); const j=(v=6)=>rnd(-v,v);
  g.ruts=[[[8.2,27],[8.6,20],[7.6,14],[8.4,8],[12,5.6],[19,6.2],[21,10],[20.6,18],[18,22],[12,23],[8.8,20]],[[-1,12.4],[4,12],[8,11]],[[20.8,14],[29,13.4]]];
  g.lawns=[[[10.6,12.2],[13,10.8],[15,12.4],[18,11.2],[19.2,14],[18.6,19],[16.4,21.4],[12.8,21.2],[10.4,19],[11.4,16],[9.9,14.2]],[[10.4,7.6],[12.6,7],[13.4,9],[11.6,10.2],[10,9.6]],[[16,7.4],[18.6,7.8],[19.4,9.8],[16.8,9.9]],[[-1,-1],[9,-1],[8,2.6],[9.6,4.4],[6.4,4.6],[5.6,3],[-1,3.4]],[[-1,9],[2,9.6],[6.6,9.4],[6.2,11],[2,10.8],[-1,11.2]],[[22.4,-1],[29,-1],[29,6],[26,3],[23,2.6]],[[22,11.4],[25,11.8],[29,11],[29,12.4],[24,12.8],[22.2,12.4]],[[-1,23],[2,21.6],[7,22.4],[6.8,27],[-1,27]],[[10,24.4],[14,24],[20,23.4],[22,25],[29,23.6],[29,27],[10,27]]];
  g.water=[{kind:'lake',pts:smooth([[13.6,15],[15.6,13.8],[17.2,15.2],[16.8,18],[15.4,19.8],[13.8,19],[14.1,17],[13.6,15],[15.6,13.8]]).map(q=>[q[0]/S,q[1]/S])},{kind:'river',pts:[[-1,7.6],[2,7],[5,7.2],[7.6,6],[9,3.4],[11.4,1.8],[13.4,-1]],w:1.5*S}];
  for(const [cx,cy,n] of [[14.7,15.1,9],[16.1,15.4,4],[14.7,18.4,6],[16.2,18.1,3]])for(let i=0;i<n;i++)add('v_ninfea',cx+rnd(-.55,.55),cy+rnd(-.55,.55));
  add('v_orto',3.3,19.6,24); add('v_orto',3.6,23.9,24,{len:3.6,wid:2}); add('v_orto',19.6,4.3,12,{len:4.4,wid:1.4}); add('v_orto',25.6,19.2,90,{len:2.4,wid:3.4});
  for(const pts of [[[.8,17.2],[5.4,19.2],[4.2,21.8],[.2,20]],[[17,2.8],[22.2,3.9],[21.8,5.6]],[[22.6,16.6],[22.6,21.6],[27.6,21.6]],[[.2,10],[5.8,9.8]]])for(let i=0;i<pts.length-1;i++){ const [a,b]=[pts[i],pts[i+1]]; const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.max(1,Math.round(L/2.5)), an=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI; for(let q=0;q<n;q++)add('v_staccionata',a[0]+(b[0]-a[0])*(q+.5)/n,a[1]+(b[1]-a[1])*(q+.5)/n,an,{len:+(L/n).toFixed(2)}); }
  for(let i=0;i<g.lawns.length;i++){ const P=smooth([...g.lawns[i],g.lawns[i][0],g.lawns[i][1]]); let cx=0,cy=0; for(const q of P){cx+=q[0];cy+=q[1];} cx/=P.length*S; cy/=P.length*S;
    for(let q=0;q<P.length;q+=3){ if(R()<.55)continue; const x=P[q][0]/S,y=P[q][1]/S; if(x<0||y<0||x>W||y>H)continue; const dx=cx-x,dy=cy-y,d=Math.hypot(dx,dy)||1; add('cespuglio',x+dx/d*.42+rnd(-.15,.15),y+dy/d*.42+rnd(-.15,.15),rnd(0,360),{r:Math.round(rnd(13,24))}); } }
  add('ponte',3.6,7.1,90,{len:200,wid:58});
  add('v_pozzo',12.2,6.1); add('v_carro',13.2,9.4,35+j()); add('v_carro_paglia',22.4,15.6,100+j()); add('v_fieno',23.5,17.7,rnd(0,180));
  add('v_casa_paglia_g',3.9,14.6,22); add('v_casa_paglia',14.9,2.6,12); add('v_casa_ardesia',24.6,7.8,52); add('v_casa_coppi',25.8,15,90); add('v_casa_paglia_p',4.9,24.5,-16); add('v_casa_legno',16.8,24.9,-4); add('v_casa_paglia_g',25.2,24.4,8,{s:.75}); add('v_capanno',6.9,9.1,-20);
  add('v_catasta',7.4,16.6,-68); add('v_catasta',19.6,25.4,-4); add('v_catasta',18.2,2.1,100);
  add('v_botte',7.1,13.1); add('v_botte',7.55,13.75); add('v_cassa',13.2,25,12+j()); add('v_sacchi',13.5,23.9,j(40)); add('v_botte',19.9,8.1); add('v_cassa',20.4,6.9,-20+j()); add('v_botte',23.2,14); add('v_sacchi',2,17.4,j(40));
  for(const [x,y] of [[19.6,11.6],[9.6,17.6],[10.5,5.3]])add('roccia',x,y,0,{s:.6});
  for(const [x,y,r] of [[1.2,1.2,66],[3.6,.4,52],[.4,3,44],[26.8,1.2,72],[28,3.8,50],[24.4,.3,46],[11.8,17.4,50],[1,25,70],[3,26.2,52],[12.6,26.2,48],[21,25.8,58],[28,26,60],[28,22,40],[11,8.4,36]])add('albero',x,y,(x*47)%360,{r,pal:['verde','chiaro','verde'][Math.round(x)%3]});
  return m; }
function genPorto(p){ const {m,g,add}=base3(p); const j=(v=10)=>rnd(-v,v);
  g.lands=[{k:'mattoni',p:[[0,0],[26,0],[26,4.2],[9,4.2],[9,32],[0,32]]},{k:'pietre',p:[[9,4.2],[26,4.2],[26,8],[12,8],[12,13],[11,13],[11,32],[9,32]]}];
  g.curbs=[[12,8,26,8,7],[12,8,12,13,7],[11,13,12,13,7],[11,13,11,32,7],[9,4.2,9,5,11],[9,7,9,17,11],[9,19,9,26.5,11],[9,28.5,9,32,11],[9,4.2,15,4.2,11],[17,4.2,26,4.2,11]];
  add('p_scalinata',9,6,0); add('p_scalinata',9,18,0); add('p_scalinata',9,27.5,0); add('p_scalinata',16,4.2,90);
  for(const [x0,y0,x1,y1] of [[11,14.5,19,17.5],[11,23.5,17,26.5],[16,22,19,28],[21.5,8,24.5,12.5],[11,30,15,32.2]])add('p_pontile',(x0+x1)/2,(y0+y1)/2,0,{len:x1-x0,wid:+(y1-y0).toFixed(2)});
  add('p_nave',22.4,21.2,0);
  add('v_botte',20.7,17.6); add('v_botte',21.3,17.3); add('v_cassa',24,19.6,8+j()); add('v_cassa',23.9,20.4,-14+j()); add('p_balle',23.9,23.6,j()); add('p_balle2',20.9,24.4,j()); add('v_sacchi',21,20.3,j(40)); add('p_cima',23.4,26); add('v_botte',20.6,22.2);
  add('p_barca',15.6,10.4,3+j(4)); add('p_barca_vuota',14.6,20.4,-6+j(4)); add('p_barca',18.4,29.6,176+j(3),{s:.96}); add('p_barca_vuota',13.4,29,8+j(4),{s:.86});
  for(const [x,y] of [[12,14.5],[14,14.5],[16,14.5],[18.9,14.5],[12,17.4],[14,17.4],[16,17.4],[18.9,17.4],[13,23.5],[15,23.5],[18.9,22.1],[16.1,22.1],[18.9,25],[18.9,27.9],[16.1,27.9],[13,26.4],[15,26.4],[21.6,12.4],[24.4,12.4],[21.6,10.2],[24.4,10.2],[14.9,30.1],[11.4,9.7],[11.4,11.4],[14,8.4],[18,8.4],[11,20.4],[11,28.4]])add('p_bitta',x,y);
  for(const [a,b,s_] of [[[14,8.4],[13.5,10.2],12],[[18,8.4],[17.7,10.5],12],[[13,17.4],[13.3,20],12],[[18.9,25],[20,25.8],18],[[18.9,17.4],[20.3,16],18],[[18.9,27.9],[20.4,29.4],12],[[15,26.4],[13.6,28.4],12]])add('p_ormeggio',(a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,{len:+Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(2),sag:s_});
  add('p_passerella',19.45,16.25,8);
  for(const [x,y] of [[10.1,8.9],[10.55,9.35],[10,9.7],[17.3,5.1],[17.9,5.2],[22.8,7.1],[10.1,22.2],[9.9,22.9],[13.4,15.1],[17.4,26.8],[1.2,8.4],[1.8,8.7],[7.4,24.6],[22,10.7]])add('v_botte',x,y);
  for(const [x,y,d] of [[19.4,5.1,10],[20.1,5.3,-8],[19.7,6,25],[10.2,13.6,-12],[14.9,16.7,6],[10,30.2,30],[17.7,23,-20],[7.5,10.2,15],[6.9,10.9,-30],[11.9,31,5],[23.6,9,40]])add('v_cassa',x,y,d+j());
  add('p_balle',13.6,6.2,j()); add('p_balle',10,15.6,j()); add('p_balle2',17,15.2,j()); add('p_balle',10,25.2,j()); add('p_balle2',25,5.6,j()); add('v_sacchi',15,5.4,j(40)); add('v_sacchi',12.4,24.4,j(40)); add('v_sacchi',7.5,17,j(40)); add('v_sacchi',24,7,j(40));
  for(const [x,y] of [[12.2,16.4],[10.2,19],[23,11.6],[16.9,25.6],[11.9,7]])add('p_cima',x,y);
  add('p_rete',10.1,11.6,rnd(0,180)); add('p_rete',21.2,6.2,rnd(0,180)); add('p_rete',14.2,25.4,rnd(0,180));
  const gru=(x,y,tx,ty)=>add('p_gru',(x+tx)/2,(y+ty)/2,Math.atan2(ty-y,tx-x)*180/Math.PI,{s:+(Math.hypot(tx-x,ty-y)/3.8).toFixed(3)}); gru(10,20.6,13.6,18.9); gru(17.4,24.2,20.1,22.6);
  add('p_casa_coppi',4,2.8,0); add('p_casa_ardesia',3,12.9,90); add('p_casa_rossa',4.3,21.4,0); add('p_casa_legno',3.2,29.4,0); add('p_bottega_ardesia',12.4,1.3,0); add('p_bottega_coppi',22,1.5,0);
  [[9,8.2],[9,12.4],[9,16.8],[9,23.6],[9,30.6],[10.5,4.2],[22,4.2],[8,.5],[17.5,.6]].forEach(([x,y],i)=>add('cespuglio',x,y,rnd(0,360),{r:13+(i%3)*3}));
  return m; }
function genCitta(p){ const {m,g,add}=base3(p); const j=(v=8)=>rnd(-v,v);
  const K_=['c_casa_grande','c_casetta','c_casa_ali','c_palazzo_l','c_locanda','c_isolato','c_torre','c_casa_stretta','c_casetta2','c_palazzo','c_isolato_pietra'];
  g.verge=[]; for(const k of K_){ const I=ISOLATI[k]; add(k,I.cx,I.cy,0); for(const v of I.vol)if(!v.dorm)g.verge.push(v.r!==undefined?{cx:v.cx,cy:v.cy,r:v.r}:{x:v.x,y:v.y,w:v.w,h:v.h}); }
  add('c_fontana',25.3,7.2); add('v_carro',6.2,28.9,8+j()); add('v_carro_paglia',12,23.2,96+j());
  add('v_botte',11.2,9.2); add('v_botte',11.15,9.85); add('v_cassa',11.1,8.4,10+j()); add('p_balle2',15.7,14.9,j(20)); add('v_botte',7.2,21.7); add('v_cassa',15.8,31.4,-14+j()); add('v_botte',23.9,29.2); add('v_botte',24.5,29.4); add('p_balle2',1.2,11.8,j(20)); add('v_cassa',11.1,30,20+j()); add('v_catasta',.9,28.8,90);
  add('c_scala',20.4,30.9,0);
  [[15.7,8,40],[26.4,14.6,56],[2,20.9,46],[16.2,31.6,40],[11,16.6,22],[14.6,37,30],[23.4,14.8,26]].forEach(([x,y,r],i)=>add('albero',x,y,rnd(0,360),{r,pal:pick(['arancio','giallo','rosso'])}));
  [[10.9,4.4],[10.8,12],[15.6,15.4],[4.2,11],[5.2,11.3],[10.9,21.8],[15.9,22.5],[15.7,24],[23.8,15.4],[22.4,31],[12,32.4],[12,35],[16,36],[27.4,29.6],[.6,21.4],[24,8.8],[27,5.8],[14.9,2.6]].forEach(([x,y],i)=>add('cespuglio',x,y,rnd(0,360),{r:12+(i%4)*3}));
  for(const [x,y] of [[11.2,4.2],[15.2,6.6],[11.1,12.2],[15.1,16],[11.2,21.6],[15.4,26],[11.4,29],[16,32.6],[4.2,12.2],[23.6,15.2],[24.4,30.4],[6,29.4]])add('c_lampione',x,y);
  return m; }
{ const prev=generate; generate=function(p,keep){ const pr=p.kind==='outdoor'&&PRESETS.outdoor[p.preset]; if(!pr||pr.tipo!=='fisso')return prev(p,keep);
    const m={villaggio:genVillaggio,porto:genPorto,citta:genCitta}[p.preset](p); m.objects=OBJS; const po=p.opts||{}; m.opts=Object.assign(m.opts||{},{erba:po.inverno?'neve':p.preset,base:p.preset,inverno:!!po.inverno,neveEdifici:po.neveEdifici!==false,usura:+(po.usura??1)}); return m; }; }

window.__ISO=ISOLATI; window.__base3=base3; window.__isolato=isolato;
})();
