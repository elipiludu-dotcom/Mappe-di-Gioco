/* Oggetti lotto 1: letti, divani, tappeti, camino, tavoli, scrivania, librerie, casse, barili */
const FAB={rosso:[2,52,34],blu:[216,42,34],verde:[132,32,28],viola:[286,32,32],ocra:[38,60,40],grigio:[220,6,38]};
function fabric(o){ const k=FAB[o.pal||'rosso']||FAB.rosso; return k; }
function part(c,path,h,s,l,lw=2,o={}){ c.save(); path(); c.fillStyle=hsl(h,s,l); c.fill(); c.save(); path(); c.clip(); const b=c.getTransform?null:null;
  const g=c.createLinearGradient(-30,-40,30,40); g.addColorStop(0,'rgba(255,255,255,.2)'); g.addColorStop(.5,'rgba(255,255,255,0)'); g.addColorStop(1,'rgba(0,0,0,.28)'); c.fillStyle=g; c.fillRect(-300,-300,600,600);
  if(o.noise){ for(let i=0;i<o.noise;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${rnd(.04,.1)})`; c.fillRect(rnd(-o.w/2,o.w/2),rnd(-o.h/2,o.h/2),rnd(1,3),rnd(1,3)); } } c.restore();
  path(); c.strokeStyle='rgba(12,8,5,.95)'; c.lineWidth=lw; c.lineJoin='round'; c.stroke(); c.restore(); }
function woodRect(c,x,y,w,h,r=3){ solid(c,()=>rr(c,x,y,w,h,r),{tex:TX.wood,rot:90,bb:[x,y,w,h],sb:0,lw:1.8,noShadow:true}); }
function shadowRect(c,x,y,w,h,r){ softShadow(c,()=>rr(c,x,y,w,h,r),12,.55,4,7); }
function pillow(c,x,y,w,h){ part(c,()=>rr(c,x,y,w,h,h*.4),42,12,86,1.6); c.strokeStyle='rgba(0,0,0,.18)'; c.lineWidth=1; c.beginPath(); c.moveTo(x+w*.2,y+h*.45); c.quadraticCurveTo(x+w/2,y+h*.7,x+w*.8,y+h*.45); c.stroke(); }
function blanket(c,x,y,w,h,f,wavy=true){ const p=()=>{ c.beginPath(); c.moveTo(x,y+2); c.lineTo(x+w,y); c.lineTo(x+w+rnd(-2,2),y+h); c.lineTo(x-rnd(0,2),y+h-rnd(0,3)); c.closePath(); }; part(c,p,f[0],f[1],f[2],2);
  c.save(); p(); c.clip(); c.strokeStyle='rgba(0,0,0,.28)'; c.lineWidth=1.4; for(let i=0;i<3;i++){ const yy=y+h*(.25+i*.28)+rnd(-3,3); c.beginPath(); c.moveTo(x,yy); c.bezierCurveTo(x+w*.3,yy+rnd(-5,5),x+w*.7,yy+rnd(-5,5),x+w,yy); c.stroke(); }
  c.strokeStyle='rgba(255,255,255,.22)'; for(let i=0;i<2;i++){ const yy=y+h*(.15+i*.4); c.beginPath(); c.moveTo(x,yy+1.5); c.bezierCurveTo(x+w*.3,yy+4,x+w*.7,yy-2,x+w,yy+1.5); c.stroke(); }
  c.fillStyle=hsl(f[0],f[1],f[2]+12); c.fillRect(x-2,y,w+4,7); c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=1.2; c.strokeRect(x-2,y,w+4,7); c.restore(); }
function bedDraw(c,W,H,o,pillows,canopy){ const f=fabric(o); shadowRect(c,-W/2,-H/2,W,H,5); woodRect(c,-W/2,-H/2,W,H,5);
  part(c,()=>rr(c,-W/2+5,-H/2+10,W-10,H-14,4),40,14,82,1.8); // materasso
  const pw=pillows>1?(W-18)/2-2:W-26; for(let i=0;i<pillows;i++)pillow(c,-W/2+9+i*(pw+4),-H/2+13,pw,17);
  blanket(c,-W/2+5,-H/2+H*.36,W-10,H*.58,f);
  woodRect(c,-W/2-1,-H/2-3,W+2,9,3); woodRect(c,-W/2-1,H/2-8,W+2,9,3);
  if(canopy){ for(const [sx,sy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const px=sx*(W/2+1),py=sy*(H/2-2); c.fillStyle='rgba(10,5,2,.9)'; c.beginPath(); c.arc(px,py,6.2,0,TAU); c.fill(); c.fillStyle='#8b5a2e'; c.beginPath(); c.arc(px,py,4.4,0,TAU); c.fill(); c.fillStyle='rgba(255,230,180,.5)'; c.beginPath(); c.arc(px-1.2,py-1.2,1.8,0,TAU); c.fill(); }
    c.strokeStyle=hsl(f[0],f[1],f[2]+10,.55); c.lineWidth=2; for(const sx of[-1,1]){ c.beginPath(); c.moveTo(sx*(W/2+1),-H/2+2); c.bezierCurveTo(sx*(W/2-6),-H/6,sx*(W/2-6),H/6,sx*(W/2+1),H/2-2); c.stroke(); } } }
function strawBed(c,o){ const W=46,H=88; const pts=[]; for(let i=0;i<14;i++){ const a=i/14*TAU; pts.push([Math.cos(a)*W/2*rnd(.92,1.08),Math.sin(a)*H/2*rnd(.92,1.06)]); }
  const path=()=>{ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<14;i++)c.lineTo(pts[i][0],pts[i][1]); c.closePath(); };
  softShadow(c,path,10,.5,3,5); part(c,path,42,58,52,2.2,{w:W,h:H,noise:0}); c.save(); path(); c.clip();
  for(let i=0;i<260;i++){ const x=rnd(-W/2,W/2),y=rnd(-H/2,H/2),a=rnd(-.6,.6)+(R()<.5?0:1.4); c.strokeStyle=hsl(rnd(36,50),rnd(45,65),rnd(36,70),.9); c.lineWidth=rnd(.9,1.8); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*rnd(8,16),y+Math.sin(a)*rnd(8,16)); c.stroke(); }
  c.fillStyle='rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(4,16,14,26,.1,0,TAU); c.fill(); c.restore();
  const f=fabric(o); const p2=()=>{ c.beginPath(); c.moveTo(-14,-4); c.lineTo(15,-6); c.lineTo(17,30); c.lineTo(-12,32); c.closePath(); }; part(c,p2,f[0],f[1],f[2]-4,1.8); path(); c.strokeStyle='rgba(12,8,5,.95)'; c.lineWidth=2.2; c.stroke(); }
function furBed(c,o){ const W=52,H=84; const pts=[]; const N=34; for(let i=0;i<N;i++){ const a=i/N*TAU; const sp=i%2?1.07:.93; pts.push([Math.cos(a)*W/2*sp*rnd(.95,1.05),Math.sin(a)*H/2*sp*rnd(.95,1.04)]); }
  const path=()=>{ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<N;i++)c.lineTo(pts[i][0],pts[i][1]); c.closePath(); };
  softShadow(c,path,10,.5,3,5); part(c,path,28,38,30,2.4); c.save(); path(); c.clip(); for(let i=0;i<330;i++){ const x=rnd(-W/2,W/2),y=rnd(-H/2,H/2); c.strokeStyle=hsl(rnd(22,36),rnd(30,50),rnd(14,48),.8); c.lineWidth=rnd(.8,1.6); const a=rnd(1.1,2.0); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*rnd(3,7),y+Math.sin(a)*rnd(3,7)); c.stroke(); }
  c.fillStyle='rgba(235,215,185,.35)'; c.beginPath(); c.ellipse(-W*.2,-H*.3,W*.2,H*.09,0,0,TAU); c.fill(); c.restore(); path(); c.strokeStyle='rgba(12,8,5,.95)'; c.lineWidth=2.3; c.stroke(); }
function sofa(c,o,W,H){ const f=fabric(o); shadowRect(c,-W/2,-H/2,W,H,8);
  part(c,()=>rr(c,-W/2,-H/2,W,H,8),f[0],f[1],f[2]-8,2.2); // base/schienale
  part(c,()=>rr(c,-W/2,-H/2,W,13,6),f[0],f[1],f[2]-2,2); // schienale
  const arm=11; part(c,()=>rr(c,-W/2,-H/2+4,arm,H-4,5),f[0],f[1],f[2]+2,2); part(c,()=>rr(c,W/2-arm,-H/2+4,arm,H-4,5),f[0],f[1],f[2]+2,2);
  const n=W>70?Math.round((W-2*arm)/34):1; const cw=(W-2*arm-4)/n; for(let i=0;i<n;i++){ part(c,()=>rr(c,-W/2+arm+2+i*cw,-H/2+14,cw-1.5,H-17,6),f[0],f[1],f[2]+5,1.8); c.fillStyle='rgba(0,0,0,.3)'; const bx=-W/2+arm+2+i*cw+cw/2; c.beginPath(); c.arc(bx,-H/2+H*.52,1.6,0,TAU); c.fill(); }
  c.strokeStyle='rgba(255,255,255,.2)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-W/2+14,-H/2+3); c.lineTo(W/2-14,-H/2+3); c.stroke(); }
function rugTorn(c,o,W,H,round){ const f=fabric(o); const edge=[]; const N=round?44:0;
  const path=()=>{ if(round){ c.beginPath(); for(let i=0;i<N;i++){ const a=i/N*TAU,r=W/2*(1+(i*7%5-2)*.012); const x=Math.cos(a)*r,y=Math.sin(a)*r; i?c.lineTo(x,y):c.moveTo(x,y); } c.closePath(); } else { c.beginPath(); c.moveTo(-W/2,-H/2+3); c.lineTo(W/2-6,-H/2); c.lineTo(W/2-1,-H/2+10); c.lineTo(W/2-9,-H/2+18); c.lineTo(W/2,H/2-3); c.lineTo(-W/2+14,H/2); c.lineTo(-W/2+20,H/2-8); c.lineTo(-W/2+4,H/2-14); c.lineTo(-W/2+1,0); c.closePath(); } };
  softShadow(c,path,6,.4,2,3); part(c,path,f[0],f[1],f[2],2); c.save(); path(); c.clip();
  const ins=8; c.strokeStyle=hsl(42,60,56); c.lineWidth=3; if(round){ c.beginPath(); c.arc(0,0,W/2-ins,0,TAU); c.stroke(); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1; c.beginPath(); c.arc(0,0,W/2-ins-5,0,TAU); c.stroke(); c.fillStyle=hsl(42,60,52); for(let k=0;k<8;k++){ const a=k*TAU/8; c.save(); c.translate(Math.cos(a)*W*.22,Math.sin(a)*W*.22); c.rotate(a+Math.PI/4); c.fillRect(-3.5,-3.5,7,7); c.restore(); } c.beginPath(); c.arc(0,0,5,0,TAU); c.fill(); }
  else { c.strokeRect(-W/2+ins,-H/2+ins,W-2*ins,H-2*ins); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1; c.strokeRect(-W/2+ins+5,-H/2+ins+5,W-2*ins-10,H-2*ins-10); c.fillStyle=hsl(42,60,52); c.save(); c.rotate(Math.PI/4); c.fillRect(-13,-13,26,26); c.restore(); c.fillStyle=hsl(f[0],f[1],f[2]-4); c.save(); c.rotate(Math.PI/4); c.fillRect(-8,-8,16,16); c.restore(); }
  for(let i=0;i<5;i++){ const x=rnd(-W/2,W/2),y=rnd(-H/2,H/2),r=rnd(5,11); const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(20,10,0,.4)'); g.addColorStop(1,'rgba(20,10,0,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); }
  for(let i=0;i<350;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},.08)`; c.fillRect(rnd(-W/2,W/2),rnd(-H/2,H/2),1.2,1.2); } c.restore();
  if(!round){ c.strokeStyle='rgba(235,215,170,.9)'; c.lineWidth=1.1; for(let i=0;i<16;i++){ const y=-H/2+8+i*((H-16)/15); c.beginPath(); c.moveTo(W/2-(i<3||i>12?7:0)+rnd(-2,0),y); c.lineTo(W/2+rnd(1,5),y+rnd(-1,2)); c.stroke(); } }
  path(); c.strokeStyle='rgba(12,8,5,.95)'; c.lineWidth=2; c.stroke(); }
function stoneBlock(c,x,y,w,h,r=3){ solid(c,()=>rr(c,x,y,w,h,r),{tex:TX.flag,bb:[x,y,w,h],sb:0,lw:2.2,noShadow:true}); c.save(); rr(c,x,y,w,h,r); c.clip(); c.strokeStyle='rgba(255,255,255,.3)'; c.lineWidth=2; c.beginPath(); c.moveTo(x+1,y+h-1); c.lineTo(x+1,y+1); c.lineTo(x+w-1,y+1); c.stroke(); c.strokeStyle='rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(x+w-1,y+2); c.lineTo(x+w-1,y+h-1); c.lineTo(x+2,y+h-1); c.stroke(); c.restore(); }
function flameTop(c,x,y,r){ const g=c.createRadialGradient(x,y,0,x,y,r*1.9); g.addColorStop(0,'rgba(255,200,80,.55)'); g.addColorStop(1,'rgba(255,90,0,0)'); c.fillStyle=g; c.fillRect(x-r*2,y-r*2,r*4,r*4);
  for(const [k,col] of [[1,'#b8260c'],[.78,'#f0641a'],[.52,'#ffa828'],[.26,'#fff0a0']]){ c.fillStyle=col; c.beginPath(); const n=12,P=[]; for(let i=0;i<n;i++){ const a=i/n*TAU+k,rr2=r*k*(i%2?.8:1.1)*rnd(.92,1.06); P.push([x+Math.cos(a)*rr2,y+Math.sin(a)*rr2]); } c.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2); for(let i=0;i<n;i++){ const p=P[i],q=P[(i+1)%n]; c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2); } c.closePath(); c.fill(); } }
function bigHearth(c){ const W=104;
  softShadow(c,()=>rr(c,-W/2,-30,W,30,3),10,.5,3,5);
  stoneBlock(c,-W/2,-30,W,30,3); // cappa/canna fumaria vista dall'alto
  stoneBlock(c,-W/2+14,-24,W-28,18,2); c.fillStyle='#0c0805'; rr(c,-W/2+24,-19,W-48,8,2); c.fill(); c.strokeStyle='rgba(0,0,0,.9)'; c.lineWidth=1.6; c.stroke();
  // focolare
  const hx=-W/2+6,hw=W-12; solid(c,()=>rr(c,hx,0,hw,34,3),{tex:TX.flag,bb:[hx,0,hw,34],sb:0,lw:2.2,noShadow:true}); c.fillStyle='rgba(0,0,0,.45)'; rr(c,hx+6,4,hw-12,26,5); c.fill();
  c.fillStyle='#17100a'; rr(c,hx+9,7,hw-18,20,4); c.fill(); for(let i=0;i<40;i++){ c.fillStyle=`rgba(${rnd(200,255)},${rnd(50,110)},10,${rnd(.4,.9)})`; c.fillRect(hx+12+R()*(hw-26),9+R()*16,rnd(1.5,3.5),rnd(1.5,3.5)); }
  for(let i=0;i<4;i++){ c.save(); c.translate(-26+i*17,17+rnd(-3,3)); c.rotate(rnd(-.5,.5)+(i%2?.9:0)); woodRect(c,-13,-3,26,6,3); c.restore(); }
  flameTop(c,-12,17,10); flameTop(c,12,17,9); flameTop(c,0,15,7);
  c.fillStyle='rgba(255,150,50,.1)'; c.beginPath(); c.ellipse(0,40,W*.55,18,0,0,TAU); c.fill(); }
function foodTable(c,o){ const W=112,H=58; shadowRect(c,-W/2,-H/2,W,H,4); woodRect(c,-W/2,-H/2,W,H,4);
  c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=1; for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(-W/2,-H/2+i*H/4); c.lineTo(W/2,-H/2+i*H/4); c.stroke(); }
  c.fillStyle='rgba(235,225,205,.9)'; c.strokeStyle='rgba(20,10,5,.8)'; c.lineWidth=1.2; c.beginPath(); c.rect(-W/2+4,-6,W-8,22); c.fill(); c.stroke(); // runner
  const plate=(x,y,r)=>{ c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.arc(x+1.5,y+2,r,0,TAU); c.fill(); c.fillStyle='#d9d2c2'; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.strokeStyle='rgba(20,10,5,.85)'; c.lineWidth=1.3; c.stroke(); c.strokeStyle='rgba(0,0,0,.2)'; c.beginPath(); c.arc(x,y,r*.62,0,TAU); c.stroke(); };
  for(const x of[-38,-14,40]){ plate(x,-14,9); } for(const x of[-30,0,32]){ plate(x,20,9); }
  c.fillStyle='#b9722f'; c.strokeStyle='#2a1406'; c.lineWidth=1.4; c.beginPath(); c.ellipse(-38,-14,5,3.6,.3,0,TAU); c.fill(); c.stroke(); c.fillStyle='#c33'; c.beginPath(); c.arc(-14,-14,3.2,0,TAU); c.arc(-11,-12,3,0,TAU); c.fill(); c.fillStyle='#8a4a1a'; c.beginPath(); c.ellipse(0,20,6,4,0,0,TAU); c.fill(); c.stroke();
  c.fillStyle='#6b3d1a'; c.beginPath(); c.ellipse(8,-10,22,10,.15,0,TAU); c.fill(); c.stroke(); c.fillStyle='#b05e2a'; c.beginPath(); c.ellipse(5,-12,12,5,.15,0,TAU); c.fill(); // arrosto
  c.fillStyle='#caa05a'; c.beginPath(); c.ellipse(-28,18,10,5,-.2,0,TAU); c.fill(); c.stroke(); // pane
  for(const [x,y] of[[-46,-2],[46,5],[24,-22]]){ c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.arc(x+1.5,y+2,5.5,0,TAU); c.fill(); c.fillStyle='#6f7a86'; c.beginPath(); c.arc(x,y,5.2,0,TAU); c.fill(); c.stroke(); c.fillStyle='#3a1f10'; c.beginPath(); c.arc(x,y,3.2,0,TAU); c.fill(); }
  c.fillStyle='#d8c8a0'; c.beginPath(); c.arc(50,-22,4,0,TAU); c.fill(); c.stroke(); c.fillStyle='#ffd25a'; c.beginPath(); c.arc(50,-22,1.6,0,TAU); c.fill(); }
function deskDraw(c,o){ const W=92,H=46; shadowRect(c,-W/2,-H/2,W,H,3); woodRect(c,-W/2,-H/2,W,H,3);
  c.fillStyle=hsl(130,28,22); c.strokeStyle='rgba(10,5,2,.9)'; c.lineWidth=1.3; c.beginPath(); c.rect(-30,-14,52,28); c.fill(); c.stroke(); // sottomano
  for(const dy of[-9,0,9]){ c.strokeStyle='rgba(0,0,0,.45)'; c.beginPath(); c.moveTo(W/2-18,dy-H/2+H/2); c.lineTo(W/2-4,dy+H/2-H/2); c.stroke(); }
  c.save(); c.translate(-8,0); c.rotate(-.08); c.fillStyle='#e9dfc3'; c.strokeStyle='rgba(20,10,5,.8)'; c.beginPath(); c.rect(-20,-9,20,18); c.rect(0,-9,20,18); c.fill(); c.stroke(); c.strokeStyle='rgba(60,40,20,.5)'; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-17,-6+i*4); c.lineTo(-3,-6+i*4); c.moveTo(3,-6+i*4); c.lineTo(17,-6+i*4); c.stroke(); } c.restore();
  c.save(); c.translate(-30,-10); c.rotate(.3); c.fillStyle='#efe6cc'; c.strokeStyle='rgba(20,10,5,.7)'; c.fillRect(-7,-5,14,10); c.strokeRect(-7,-5,14,10); c.restore();
  c.fillStyle='#111'; c.beginPath(); c.arc(30,-12,4,0,TAU); c.fill(); c.strokeStyle='#e8e0d0'; c.lineWidth=1.6; c.beginPath(); c.moveTo(30,-12); c.lineTo(38,-4); c.stroke(); c.fillStyle='#8a5a25'; c.strokeStyle='rgba(10,5,2,.9)'; c.lineWidth=1.3; c.beginPath(); c.arc(32,8,4.6,0,TAU); c.fill(); c.stroke(); c.fillStyle='#ffe28a'; c.beginPath(); c.arc(32,8,2.2,0,TAU); c.fill(); }
const BOOKCOL=[[2,55,30],[210,40,28],[120,30,24],[40,60,40],[280,28,26],[20,40,22],[170,35,26]];
function bookcase(c,o,W,H,double){ shadowRect(c,-W/2,-H/2,W,H,2); woodRect(c,-W/2,-H/2,W,H,2); const rows=double?2:1; const m=4,rh=(H-2*m-(double?3:0))/rows;
  for(let r=0;r<rows;r++){ const y0=-H/2+m+r*(rh+3),dir=r?-1:1; c.fillStyle='#0f0804'; c.fillRect(-W/2+m,y0,W-2*m,rh); c.strokeStyle='rgba(0,0,0,.9)'; c.lineWidth=1.3; c.strokeRect(-W/2+m,y0,W-2*m,rh);
    let x=-W/2+m+1; while(x<W/2-m-3){ if(R()<.07){ x+=rnd(4,9); continue; } const bw=rnd(2.8,5.2); const col=pick(BOOKCOL); const d=rh*rnd(.62,.92); const by=dir>0?y0+rh-d:y0; const lean=R()<.1?rnd(-.3,.3):0;
      c.save(); c.translate(x+bw/2,by+d/2); c.rotate(lean); c.fillStyle=hsl(col[0],col[1],col[2]+rnd(-4,9)); c.fillRect(-bw/2,-d/2,bw,d); c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(-bw/2,-d/2,bw,1.4); c.strokeStyle='rgba(8,4,2,.95)'; c.lineWidth=.9; c.strokeRect(-bw/2,-d/2,bw,d); c.restore(); x+=bw+.4; }
    c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(-W/2+m,y0,W-2*m,2.5); }
  if(double){ woodRect(c,-W/2+2,-1.5,W-4,3,1); } }
function crateStack(c,o){ const items=[[-8,6,36,rnd(-.06,.06)],[10,-4,32,rnd(-.2,.2)],[-4,-6,28,rnd(.2,.5)]];
  items.forEach(([x,y,s,a],i)=>{ c.save(); c.translate(x,y); c.rotate(a); softShadow(c,()=>rr(c,-s/2,-s/2,s,s,2),8,.5,3,4); solid(c,()=>rr(c,-s/2,-s/2,s,s,2),{tex:TX.wood,rot:i*35,bb:[-s/2,-s/2,s,s],sb:0,lw:1.9,noShadow:true});
    c.strokeStyle='rgba(15,8,3,.85)'; c.lineWidth=2; rr(c,-s/2+4,-s/2+4,s-8,s-8,1); c.stroke(); c.beginPath(); c.moveTo(-s/2+4,-s/2+4); c.lineTo(s/2-4,s/2-4); c.stroke(); c.fillStyle='#9a9a9a'; for(const [px,py] of[[-1,-1],[1,-1],[-1,1],[1,1]]){ c.beginPath(); c.arc(px*(s/2-3),py*(s/2-3),1.3,0,TAU); c.fill(); } c.restore(); }); }
function barrelGroup(c,o){ for(const [x,y,r] of[[-17,-10,17],[15,-12,16],[0,16,17]]){ softShadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},8,.5,3,5); solid(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},{tex:TX.wood,rot:R()*90,bb:[x-r,y-r,2*r,2*r],sb:0,lw:2,noShadow:true});
  c.strokeStyle='rgba(12,8,5,.9)'; c.lineWidth=2.2; c.beginPath(); c.arc(x,y,r*.82,0,TAU); c.stroke(); c.strokeStyle='#707a85'; c.lineWidth=1.5; c.beginPath(); c.arc(x,y,r*.55,0,TAU); c.stroke(); c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.arc(x,y,2,0,TAU); c.fill(); c.strokeStyle='rgba(255,230,190,.25)'; c.lineWidth=1.1; c.beginPath(); c.arc(x,y,r-1.5,3.3,4.6); c.stroke(); } }
const E=(n,cat,z,w,h,draw,sh)=>({n,cat,z,ext:()=>[w/2+8,h/2+8],draw,sh:sh||null});
Object.assign(OBJ,{
  letto_singolo:E('Letto singolo','Letti e divani',2,48,92,(c,o)=>bedDraw(c,48,92,o,1,false)),
  letto_doppio:E('Letto matrimoniale','Letti e divani',2,80,96,(c,o)=>bedDraw(c,80,96,o,2,false)),
  letto_baldacchino:E('Letto a baldacchino','Letti e divani',2,88,106,(c,o)=>bedDraw(c,80,98,o,2,true)),
  pagliericcio:E('Pagliericcio','Letti e divani',1,46,88,(c,o)=>strawBed(c,o)),
  giaciglio_pelliccia:E('Giaciglio di pelliccia','Letti e divani',1,54,86,(c,o)=>furBed(c,o)),
  divano:E('Divano','Letti e divani',2,112,48,(c,o)=>sofa(c,o,112,46)),
  poltrona:E('Poltrona','Letti e divani',2,48,48,(c,o)=>sofa(c,o,46,46)),
  tappeto_strappato:E('Tappeto strappato','Tappeti e camini',0,112,84,(c,o)=>rugTorn(c,o,104,76,false)),
  tappeto_tondo:E('Tappeto tondo','Tappeti e camini',0,96,96,(c,o)=>rugTorn(c,o,88,88,true)),
  camino_grande:E('Caminetto con fuoco','Tappeti e camini',2,104,64,c=>bigHearth(c)),
  tavolo_cibo:E('Tavolo imbandito','Tavoli e scrivanie',2,112,60,(c,o)=>foodTable(c,o)),
  scrivania:E('Scrivania','Tavoli e scrivanie',2,92,48,(c,o)=>deskDraw(c,o)),
  libreria:E('Libreria','Librerie e casse',2,100,26,(c,o)=>bookcase(c,o,96,22,false)),
  libreria_doppia:E('Libreria doppia','Librerie e casse',2,100,40,(c,o)=>bookcase(c,o,96,38,true)),
  casse_impilate:E('Casse impilate','Librerie e casse',2,56,56,(c,o)=>crateStack(c,o)),
  barili_gruppo:E('Gruppo di barili','Librerie e casse',2,64,64,(c,o)=>barrelGroup(c,o)),
});
for(const [k,v] of Object.entries(OBJ))if(!v.sh&&['letto_singolo','letto_doppio','letto_baldacchino'].includes(k))v.sh=null;
for(const c of['Letti e divani','Tappeti e camini','Tavoli e scrivanie','Librerie e casse'])if(!CATS.includes(c))CATS.splice(2,0,c);
CUTOUT.push('letto_singolo','letto_doppio','letto_baldacchino','divano','poltrona','tappeto_strappato','tappeto_tondo','camino_grande','tavolo_cibo','scrivania','libreria','libreria_doppia','casse_impilate','barili_gruppo');
