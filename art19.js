/* Lista di Eli, parte 2: tombe, statue, lapide, altari, ossa, colonna, muro con pilastri */
/* Forme in rilievo: B scatola smussata, E ellissoide, C capsula, P poligono. z = base, h = rialzo, m = materiale. neg = scavo */
const B9=(x,y,w,h,o={})=>({t:'b',x,y,hw:w/2,hh:h/2,r:1,z:0,h:4,bev:2,a:0,m:'s',...o});
const E9=(x,y,rx,ry,o={})=>({t:'e',x,y,rx,ry,z:0,h:Math.min(rx,ry),a:0,m:'s',...o});
const C9=(ax,ay,bx,by,r1,r2,o={})=>({t:'c',ax,ay,bx,by,r1,r2:r2??r1,z:0,h:r1,m:'s',...o});
const P9=(pts,o={})=>({t:'p',pts,z:0,h:4,bev:3,m:'s',...o});
function sd9(p,x,y){ if(p.t==='c'){ const vx=p.bx-p.ax,vy=p.by-p.ay,t=clamp(((x-p.ax)*vx+(y-p.ay)*vy)/(vx*vx+vy*vy||1)); const r=p.r1+(p.r2-p.r1)*t; return [Math.hypot(x-p.ax-vx*t,y-p.ay-vy*t)-r,r]; }
  if(p.t==='p'){ let d=1e9,ins=false; const P=p.pts; for(let i=0,j=P.length-1;i<P.length;j=i++){ const a=P[i],b=P[j],ex=b[0]-a[0],ey=b[1]-a[1],t=clamp(((x-a[0])*ex+(y-a[1])*ey)/(ex*ex+ey*ey||1)); d=Math.min(d,Math.hypot(x-a[0]-ex*t,y-a[1]-ey*t)); if((a[1]>y)!==(b[1]>y)&&x<ex*(y-a[1])/ey+a[0])ins=!ins; } return [ins?-d:d,0]; }
  let u=x-p.x,v=y-p.y; if(p.a){ const cs=Math.cos(p.a),sn=Math.sin(p.a); [u,v]=[u*cs+v*sn,v*cs-u*sn]; }
  if(p.t==='e'){ const q=Math.hypot(u/p.rx,v/p.ry); return [(q-1)*Math.min(p.rx,p.ry),q]; }
  const qx=Math.abs(u)-(p.hw-p.r),qy=Math.abs(v)-(p.hh-p.r); return [Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-p.r,0]; }
function z9(p,x,y){ const [d,q]=sd9(p,x,y); if(d>0)return null;
  if(p.t==='e')return p.z+Math.sqrt(Math.max(0,1-q*q))*p.h;
  if(p.t==='c'){ const t=clamp(-d/q); return p.z+Math.sqrt(t*(2-t))*p.h; }
  const t=clamp(-d/p.bev); return p.z+Math.sqrt(t*(2-t))*p.h; }
const M9={ s:{a:[92,86,76],b:[156,148,132],moss:1}, s2:{a:[74,70,64],b:[128,122,110],moss:1}, s3:{a:[112,106,94],b:[178,170,152],moss:.5},
  bone:{a:[142,120,84],b:[214,200,164],moss:0}, wrap:{a:[112,92,60],b:[184,164,122],moss:0,weave:1}, dirt:{a:[46,32,18],b:[96,72,44],moss:.5}, dark:{a:[8,6,4],b:[22,17,11],moss:0}, red:{a:[70,18,16],b:[130,36,30],moss:0,weave:1} };
function r9Carve(c,w,h,prims,o={}){ const s0=ri(1,600), res=Math.min(r6Res(),o.res||99);
  for(const p of prims){ let x0,y0,x1,y1; if(p.t==='c'){ const r=Math.max(p.r1,p.r2); x0=Math.min(p.ax,p.bx)-r; x1=Math.max(p.ax,p.bx)+r; y0=Math.min(p.ay,p.by)-r; y1=Math.max(p.ay,p.by)+r; }
    else if(p.t==='p'){ x0=Math.min(...p.pts.map(q=>q[0])); x1=Math.max(...p.pts.map(q=>q[0])); y0=Math.min(...p.pts.map(q=>q[1])); y1=Math.max(...p.pts.map(q=>q[1])); }
    else { const r=Math.hypot(p.t==='e'?p.rx:p.hw,p.t==='e'?p.ry:p.hh); x0=p.x-r; x1=p.x+r; y0=p.y-r; y1=p.y+r; } p.bb=[x0,y0,x1,y1]; }
  let last=null,lx=1e9,ly=1e9,lz=0;
  const top=(x,y)=>{ if(x===lx&&y===ly)return lz; let best=null,m=null; for(const p of prims){ const b=p.bb; if(x<b[0]||x>b[2]||y<b[1]||y>b[3])continue;
        if(p.neg){ if(best!==null){ const z=z9(p,x,y); if(z!==null){ best-=z-p.z; if(p.m!=='keep')m=p; } } continue; } const z=z9(p,x,y); if(z!==null&&(best===null||z>=best)){ best=z; m=p; } }
    lx=x; ly=y; lz=best; last=m; return best; };
  const img=r4Relief(w,h,res,(x,y)=>{ const z=top(x,y); if(z===null)return null; const m=last; const rough=m.rough??(m.m[0]==='s'?1:m.m==='dirt'?1.8:.25); return z+(fbm(x*.22,y*.22,4,s0)-.5)*1.5*rough; },
    (x,y,z,g)=>{ lx=1e9; top(x,y); const mat=M9[last?last.m:'s']; let col=rxC(mat.a,mat.b,clamp(fbm(x*.07,y*.07,4,s0+1)*2-.45));
      col=rxC(col,[mat.a[0]*.55,mat.a[1]*.55,mat.a[2]*.5],rxSm(.54,.74,fbm(x*.13+20,y*.13,4,s0+2))*[.25,.6,.85][WEAR]);
      if(mat.moss)col=rxC(col,[74,88,42],rxSm(.6,.72,fbm(x*.1+50,y*.1+9,5,s0+3))*[0,.55,.95][WEAR]*mat.moss);
      let q=(g-.5)*(mat.a[0]>100?24:36); if(mat.weave)q+=(((x*1.8|0)+(y*1.8|0))&1?6:-6); if(last&&last.tint)q+=last.tint; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-w/2,-h/2,w,h); }
function r9Cracks(c,x0,y0,w,h,n){ c.lineCap='round'; for(let i=0;i<n;i++){ let x=rnd(x0,x0+w),y=rnd(y0,y0+h),a=rnd(0,TAU); const P=[[x,y]]; for(let j=0;j<6;j++){ a+=rnd(-.8,.8); x+=Math.cos(a)*rnd(1.5,4); y+=Math.sin(a)*rnd(1.5,4); P.push([x,y]); }
    for(const [col,lw,d] of [['rgba(255,244,220,.3)',.5,.7],['rgba(18,12,6,.75)',.6,0]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); P.forEach(([px,py],j)=>j?c.lineTo(px+d,py+d):c.moveTo(px+d,py+d)); c.stroke(); } } }
const coffin9=(L,wH,wS,wF,k=0)=>{ const t=L*.17; return [[-wH/2+k,-L/2+k],[wH/2-k,-L/2+k],[wS/2-k,-L/2+t],[wF/2-k,L/2-k],[-wF/2+k,L/2-k],[-wS/2+k,-L/2+t]]; };

/* ---- sarcofago chiuso: lastra con cornice e croce scolpita ---- */
sarcophagus=function(c){ const w=60,h=112; r4Shadow(c,()=>rr(c,-w/2,-h/2,w,h,3),8,12,10,.65);
  r9Carve(c,w+4,h+4,[B9(0,0,w,h,{h:9,bev:3,m:'s2'}),B9(0,0,w-6,h-6,{z:7,h:5,bev:3}),B9(0,0,w-18,h-18,{z:8,h:2,bev:2,neg:false,m:'s2',tint:-8}),
    B9(0,2,8,70,{z:10,h:4,bev:3,m:'s3'}),B9(0,-16,30,8,{z:10,h:4,bev:3,m:'s3'})]);
  r9Cracks(c,-w/2+6,-h/2+6,w-12,h-12,[1,4,7][WEAR]); };

/* ---- scheletro e mummia (supini, testa in alto) ---- */
function skel9(){ const L=[],o=(z,h)=>({z,h,m:'bone'});
  for(const s of [-1,1]){ L.push(C9(s*5,10,s*6.6,28,2.1,1.7,o(1,3)),E9(s*6.8,29.5,2.7,2.9,o(1,3.4)),C9(s*6.9,31,s*7.2,46,1.7,1.2,o(1,2.6)),C9(s*9,32,s*8.6,45,.8,.8,o(.5,1.4)));
    for(let i=0;i<4;i++)L.push(C9(s*(6+i*1.3),48,s*(5.2+i*1.9),52.5-i*.4,.7,.7,o(0,1.6)));
    L.push(E9(s*6.4,6.5,6.2,5.6,{...o(0,4),a:s*.5}),E9(s*5.4,9,2,2.4,{z:0,h:5,neg:true,m:'dark'}));
    for(let i=0;i<7;i++){ const y=-26+i*3.7,wd=12.4-Math.abs(i-2.8)*1.1; L.push(C9(s*1.4,y,s*wd*.72,y-1.6,1,1,o(3.5-i*.1,1.9)),C9(s*wd*.72,y-1.6,s*(wd-.8),y+4,1,.8,o(2.2,1.7))); }
    L.push(C9(s*1.5,-28.5,s*12.4,-27,1.2,1.2,o(4,1.9)),E9(s*13.4,-26,2.8,2.8,o(2,3.6))); }
  L.push(P9([[-2.4,2],[2.4,2],[1.3,12],[-1.3,12]],{...o(1,3),bev:1.5}));
  for(let y=-31;y<3;y+=2.9)L.push(E9(0,y,2.2,1.5,o(2,3.2)));
  L.push(C9(-14,-24,-15.6,-6,1.8,1.4,o(2,3)),C9(-15.6,-5,-8,7,1.2,1,o(4,2.4)),C9(-14,-5,-7,9,.9,.8,o(3,1.8)),C9(14,-24,17,-5,1.8,1.4,o(2,3)),C9(17,-4,18.4,13,1.2,1,o(1.5,2.4)),C9(18.8,-4,20.4,12,.9,.8,o(1,1.8)));
  for(let i=0;i<4;i++)L.push(C9(-7+i*.4,8+i*1.3,-2.4+i*.4,9+i*1.8,.6,.6,o(4,1.4)),C9(18+i*1.1,14,17+i*2.1,20-i*.5,.6,.6,o(.5,1.4)));
  L.push(E9(0,-40,8.2,9,o(2,8)),C9(-3.4,-32.8,3.4,-32.8,2.4,2.4,o(3,3.4)),E9(-3.2,-39,2.3,2.1,{z:0,h:4,neg:true,m:'dark'}),E9(3.2,-39,2.3,2.1,{z:0,h:4,neg:true,m:'dark'}),E9(0,-35.4,1,1.4,{z:0,h:2.5,neg:true,m:'dark'}));
  return L; }
function mummy9(c){ const body=[P9([[-9,-31],[0,-34],[9,-31],[15,-23],[14,-2],[10,14],[8,46],[0,50],[-8,46],[-10,14],[-14,-2],[-15,-23]],{h:9,bev:11,m:'wrap'}),E9(0,-39,8.4,10,{z:1,h:9,m:'wrap'}),C9(-3.6,10,-4,47,3.6,2.6,{z:4,h:5,m:'wrap'}),C9(3.6,10,4,47,3.6,2.6,{z:4,h:5,m:'wrap'}),C9(-11,-18,5,-4,3.6,2.8,{z:7,h:4,m:'wrap'}),C9(11,-18,-5,-4,3.6,2.8,{z:8,h:4,m:'wrap',tint:6})];
  r9Carve(c,40,104,body); c.save(); c.beginPath(); body.slice(0,2).forEach(p=>{ if(p.t==='p'){ p.pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); } else { c.moveTo(p.x+p.rx,p.y); c.ellipse(p.x,p.y,p.rx,p.ry,0,0,TAU); } }); c.clip();
  for(let y=-49;y<50;y+=rnd(3,5)){ const s=rnd(-5,5); for(const [col,lw,d] of [['rgba(40,26,10,.6)',.8,0],['rgba(246,230,190,.4)',.5,1]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(-18,y-s+d); c.quadraticCurveTo(0,y+2+d,18,y+s+d); c.stroke(); } }
  c.fillStyle='rgba(10,6,2,.85)'; for(const s of [-1,1]){ c.beginPath(); c.ellipse(s*3,-40,2,1,0,0,TAU); c.fill(); } c.restore();
  c.strokeStyle='#8a7248'; c.lineWidth=1.4; c.beginPath(); c.moveTo(9,12); c.quadraticCurveTo(18,22,15,34); c.stroke(); }

sarc=function(c,mode){ const L=112,wH=32,wS=44,wF=29;
  const lid=()=>{ r4Shadow(c,()=>r4Poly(c,coffin9(L,wH,wS,wF)),6,10,9,.6);
    r9Carve(c,wS+6,L+6,[P9(coffin9(L,wH,wS,wF),{h:5,bev:2,m:'s'}),P9(coffin9(L,wH,wS,wF,3),{z:4,h:7,bev:15,m:'s3',rough:.5}),C9(0,-L/2+9,0,L/2-9,1.4,1.4,{z:11,h:1.4,m:'s3'})]); r9Cracks(c,-14,-L/2+8,28,L-16,[0,2,5][WEAR]); };
  if(mode==='chiuso'){ lid(); return; }
  r4Shadow(c,()=>r4Poly(c,coffin9(L+8,wH+8,wS+8,wF+8)),8,12,10,.65);
  r9Carve(c,wS+14,L+14,[P9(coffin9(L+8,wH+8,wS+8,wF+8),{h:10,bev:3,m:'s'}),P9(coffin9(L-8,wH-6,wS-8,wF-6),{z:0,h:9,bev:1.5,neg:true,m:'dark'})]);
  c.save(); r4Poly(c,coffin9(L-8,wH-6,wS-8,wF-6)); c.clip(); c.translate(0,2); if(mode==='scheletro'){ c.scale(.9,.94); r9Carve(c,48,108,skel9(),{res:9}); } else if(mode==='mummia')mummy9(c); else { r4Speck(c,-18,-52,36,104,90,['rgba(90,74,50,.5)','rgba(40,30,20,.6)']); }
  c.restore(); const g=c.createLinearGradient(-wS/2,-8,-wS/2+16,6); g.addColorStop(0,'rgba(0,0,0,.65)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.save(); r4Poly(c,coffin9(L-8,wH-6,wS-8,wF-6)); c.clip(); c.fillStyle=g; c.fillRect(-30,-60,60,120); c.restore();
  c.save(); c.translate(26,34); c.rotate(.2); lid(); c.restore(); };

/* ---- cavaliere scolpito ---- */
tombKnight=function(c){ const L=118,W=46; r4Shadow(c,()=>rr(c,-W/2,-L/2,W,L,3),9,14,11,.65);
  const P=[B9(0,0,W,L,{h:7,bev:3,m:'s2'}),B9(0,0,W-6,L-6,{z:5,h:4,bev:3,m:'s'})]; const o=(z,h,t=0)=>({z,h,m:'s3',tint:t,rough:.35});
  P.push(E9(0,-44,12,9,o(8,4,-8)),E9(0,-41,7.2,8.4,o(9,8)),C9(0,-49,0,-35,1.1,1.1,o(16,2)),B9(0,-38.6,10,2,{z:15,h:1.4,bev:1,m:'dark'}));
  P.push(P9([[-13,-31],[13,-31],[9,2],[10,14],[-10,14],[-9,2]],{z:9,h:6,bev:7,m:'s3'}));
  for(const s of [-1,1]){ P.push(E9(s*13,-28,5.6,6,o(10,6,-6)),C9(s*14,-26,s*15,-9,3.6,3,o(9,4)),C9(s*15,-9,s*3.4,-14,3,2.4,o(11,4)),E9(s*2.8,-15,3,3.4,o(13,3.6,8)),
      C9(s*5,14,s*5.4,32,4.4,3.6,o(9,5)),E9(s*5.5,33,4,3.6,o(10,4.6,-6)),C9(s*5.4,35,s*5,49,3.2,2.2,o(9,4)),E9(s*5.6,51,3,4.6,o(9,4,-6))); }
  P.push(C9(0,-17,0,43,1.9,.8,o(15,2,10)),C9(-8,-9,8,-9,1.5,1.5,o(15,2.4,-6)),E9(0,-20,2.4,2.4,o(15,3)),C9(-9,6,9,6,1.6,1.6,o(13,2.6,-14)));
  r9Carve(c,W+4,L+4,P); r9Cracks(c,-W/2+5,-L/2+6,W-10,L-12,[0,2,5][WEAR]); };

/* ---- statue viste dall'alto: capo, spalle, braccia e spada, su base a gradini ---- */
statue=function(c,wings){ const s=60; r4Shadow(c,()=>rr(c,-s/2,-s/2,s,s,2),9,14,11,.65);
  const P=[B9(0,0,s,s,{h:6,bev:3,m:'s2'}),B9(0,0,s-14,s-14,{z:5,h:5,bev:3,m:'s'})]; const o=(z,h,t=0)=>({z,h,m:'s3',tint:t,rough:.4});
  if(wings)for(const sx of [-1,1]){ for(let i=0;i<7;i++)P.push(C9(sx*8,-7+i*1.8,sx*(39-i*1.9),-17+i*6.6,3,4.6,{...o(18-i*1.7,2.2,-i*3),tint:i%2?-12:2})); for(let i=0;i<4;i++)P.push(C9(sx*7,-5+i*1.7,sx*(23-i),-10+i*5.6,2.6,3.8,o(21-i,2.4,6-i*4))); }
  P.push(E9(0,0,19,10,o(14,10,-8)));
  for(const sx of [-1,1])P.push(E9(sx*17.6,2,6.4,7.6,o(17,9)),C9(sx*19,5,sx*15,15,4,3.4,o(16,5,-6)),C9(sx*15,15,sx*4,19.6,3.4,2.8,o(17,5)),E9(sx*3.2,20,3.4,3.4,o(19,4.4,8)));
  P.push(C9(0,18,0,29,2,.7,o(21,2,14)),C9(-8,22.4,8,22.4,1.4,1.4,o(22,2.4,-4)),E9(0,15.2,2.8,2.8,o(21,3.4)),E9(0,-2,8.4,9.4,o(23,10)),C9(0,-11,0,6,1.2,1.2,o(32,2,8)),C9(-3,6.4,3,6.4,1.6,1.6,o(27,3,-10)));
  r9Carve(c,92,70,P); r9Cracks(c,-24,-24,48,48,[0,2,5][WEAR]); };

/* ---- lapide: fossa con cordolo di pietra, terra smossa, stele o croce ---- */
graveSprite=function(c,o){ const W=30,H=56; c.save(); c.scale(1.2,1.2); c.translate(0,8);
  r4Shadow(c,()=>rr(c,-W/2,-H/2,W,H,2),3,5,5,.6);
  const P=[B9(0,0,W-5,H-5,{h:3,bev:6,m:'dirt'}),B9(-W/2+2.4,0,5,H,{z:2,h:5,bev:2}),B9(W/2-2.4,0,5,H,{z:2,h:5,bev:2}),B9(0,H/2-2.4,W,5,{z:2,h:5,bev:2}),B9(0,-H/2+2.4,W,5,{z:2,h:5,bev:2})];
  if((o.sub||'l')==='c')P.push(B9(0,-17,8,30,{z:7,h:6,bev:3,m:'s3'}),B9(0,-23,22,8,{z:7,h:6,bev:3,m:'s3'}));
  else P.push(B9(0,-H/2+5,W-4,12,{z:7,h:8,bev:4,r:5,m:'s3'}),B9(0,-H/2+5,2.4,8,{z:12,h:3,bev:1.2,neg:true,m:'s2'}),B9(0,-H/2+3.6,7,2.4,{z:12,h:3,bev:1.2,neg:true,m:'s2'}));
  r9Carve(c,W+4,H+14,P); r4Speck(c,-W/2+6,-H/2+14,W-12,H-20,50,['rgba(140,112,72,.6)','rgba(20,12,4,.7)']);
  if(WEAR>0)for(let i=0;i<[0,14,30][WEAR];i++){ const x=rnd(-W/2+5,W/2-5),y=rnd(-H/2+14,H/2-5); c.strokeStyle=`hsl(${rnd(70,95)},35%,${rnd(22,40)}%)`; c.lineWidth=.6; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+rnd(-2,2),y-2,x+rnd(-3,3),y-rnd(2,5)); c.stroke(); }
  r9Cracks(c,-9,-H/2,18,10,[0,1,2][WEAR]); c.restore(); };

/* ---- altari ---- */
altarSprite=function(c){ const w=108,h=50; r4Shadow(c,()=>rr(c,-w/2,-h/2,w,h,2),9,13,10,.65);
  r9Carve(c,w+4,h+4,[B9(0,0,w,h,{h:8,bev:3,m:'s2'}),B9(0,0,w-8,h-8,{z:7,h:6,bev:3,m:'s'})]); r9Cracks(c,-w/2+4,-h/2+4,w-8,h-8,[1,3,6][WEAR]);
  r6Cloth(c,-w/2+10,-h/2+9,w-20,h-18,[112,28,28],{rad:2,th:1.2,fold:.3});
  c.strokeStyle='rgba(190,148,70,.85)'; c.lineWidth=1.6; c.strokeRect(-w/2+13,-h/2+12,w-26,h-24); c.fillStyle='#c09a48'; c.fillRect(-1.8,-11,3.6,22); c.fillRect(-8,-5,16,3.6);
  for(let i=0;i<[0,2,5][WEAR];i++)r7Stain(c,rnd(-35,35),rnd(-12,12),rnd(4,9),'20,8,4',.55); for(const x of [-30,30])r4Candle(c,x,-4,4,8); };
ritualAltar=function(c){ const W=70,H=46; r4Shadow(c,()=>rr(c,-W/2,-H/2,W,H,3),8,12,10,.65);
  r9Carve(c,W+4,H+4,[B9(0,0,W,H,{h:8,bev:4,r:3,m:'s2'}),B9(0,0,W-10,H-10,{z:7,h:4,bev:3,m:'s2'})]); r9Cracks(c,-W/2+4,-H/2+4,W-8,H-8,[1,3,6][WEAR]);
  for(const [x,y,r] of [[4,4,16],[10,8,10],[17,11,5],[-3,10,6]])r7Stain(c,x,y,r,'94,8,6',.85);
  r7OpenBook(c,-15,-3,9,14,-.2); r9Carve(c,22,24,skel9().slice(-6).map(p=>{ const q={...p}; for(const k of ['x','ax','bx'])if(k in q)q[k]*=.95; for(const k of ['y','ay','by'])if(k in q)q[k]=(q[k]+37)*.95; return q; }),{res:9});
  r8Knob(c,23,-6,5,R8BRZ); c.fillStyle='#3a0606'; c.beginPath(); c.arc(23,-6,3,0,TAU); c.fill();
  for(const [x,y] of [[-28,-16],[28,-16],[-28,15],[28,15]])r4Candle(c,x,y-3,3.2,6.5); };

/* ---- mucchio di ossa ---- */
boneHeap=function(c){ r7Stain(c,0,0,32,'28,18,8',.55);
  const o=(z,h)=>({z,h,m:'bone'}), P=[];
  const bone=(x,y,a,l,r,z)=>{ const dx=Math.cos(a)*l/2,dy=Math.sin(a)*l/2,nx=-Math.sin(a)*r*.7,ny=Math.cos(a)*r*.7; P.push(C9(x-dx,y-dy,x+dx,y+dy,r*.7,r*.7,o(z,r*1.6))); for(const s of [-1,1])for(const t of [-1,1])P.push(E9(x+s*dx+t*nx,y+s*dy+t*ny,r*.9,r*.9,o(z,r*1.7))); };
  bone(-10,-13,.3,28,2.4,1); bone(14,-8,-.45,25,2.2,2); bone(0,18,1.6,20,2,0); bone(26,0,1.2,16,1.7,0); bone(-24,10,-.7,16,1.7,1); bone(-4,-22,2.8,12,1.4,0); bone(6,6,2.4,24,2.1,3);
  for(const [x,y,a] of [[13,12,2.2],[18,15,2.5],[-26,-6,.6],[23,9,2.0]]){ const cs=Math.cos(a),sn=Math.sin(a),T=(u,v)=>[x+u*cs-v*sn,y+u*sn+v*cs]; const A=T(-7,2),M=T(-2,-4),N=T(4,-3),Z=T(8,3); P.push(C9(...A,...M,1,1.1,o(1,2)),C9(...M,...N,1.1,1.1,o(1.5,2)),C9(...N,...Z,1.1,.7,o(1,2))); }
  P.push(E9(-15,6,8,6.4,{...o(0,5),a:.5}),E9(-17,7,2.2,2.6,{z:0,h:6,neg:true,m:'dark'}),E9(-11,8,2.2,2.6,{z:0,h:6,neg:true,m:'dark'}));
  P.push(E9(-1,0,7.6,8,o(5,8)),C9(-4,7,2,8.4,2.4,2.4,o(5,3.4)),E9(-4,.4,2.1,2,{z:0,h:4,neg:true,m:'dark'}),E9(2.4,1.2,2.1,2,{z:0,h:4,neg:true,m:'dark'}),E9(-1,4.6,.9,1.3,{z:0,h:2.4,neg:true,m:'dark'}));
  for(let i=0;i<12;i++)P.push(E9(rnd(-27,27),rnd(-18,18),rnd(1,2.2),rnd(.8,1.5),{...o(0,1.6),a:rnd(0,3)}));
  c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=2.5*K; c.shadowOffsetX=1.5*K; c.shadowOffsetY=2.5*K; r9Carve(c,70,56,P,{res:9}); c.restore(); };

/* ---- colonna su base a gradini e muro con pilastri ---- */
column10=function(c){ r4Shadow(c,()=>rr(c,-36,-36,72,72,2),12,18,13,.65);
  const P=[B9(0,0,72,72,{h:6,bev:3,m:'s2'}),B9(0,0,54,54,{z:5,h:6,bev:3,m:'s'}),E9(0,0,21,21,{z:10,h:9}),B9(0,0,28,28,{r:14,z:13,h:8,bev:3,m:'s3'}),E9(0,0,10,10,{z:20,h:3,m:'s'})];
  for(let i=0;i<12;i++){ const a=i/12*TAU; P.push(E9(Math.cos(a)*17,Math.sin(a)*17,2.2,2.2,{z:19,h:3,neg:true,m:'keep'})); }
  r9Carve(c,76,76,P); r9Cracks(c,-34,-34,68,68,[1,3,7][WEAR]); };
wallPillars=function(c){ const W=144,H=22; r4Shadow(c,()=>c.rect(-W/2,-H/2,W,H),8,13,10,.65);
  const P=[]; let x=-W/2; while(x<W/2-2){ let w=rnd(14,26); if(W/2-x-w<12)w=W/2-x; P.push(B9(x+w/2,rnd(-.6,.6),w-.5,H-5+rnd(-1,1),{h:12+rnd(-1,1),bev:3.5,r:2,m:R()<.35?'s2':'s',a:rnd(-.02,.02)})); x+=w; }
  for(const px of [-W/2+11,0,W/2-11])P.push(B9(px,0,22,28,{z:6,h:11,bev:3,r:2,m:'s'}),B9(px,0,13,18,{z:15,h:5,bev:3,r:2,m:'s3'}));
  r9Carve(c,W+8,32,P,{res:7}); r9Cracks(c,-W/2+4,-9,W-8,18,[1,4,8][WEAR]); };

r6Set('sarcofago',sarcophagus,10); r6Set('sarcofago_aperto',c=>sarc(c,'vuoto'),26); r6Set('sarcofago_scheletro',c=>sarc(c,'scheletro'),26); r6Set('sarcofago_mummia',c=>sarc(c,'mummia'),26);
r6Set('tomba_cavaliere',c=>tombKnight(c),10); r6Set('statua_guerriero',c=>statue(c,false),10); r6Set('statua_alata',c=>statue(c,true),10);
r6Set('lapide',graveSprite,8); r6Set('altare',altarSprite,12); r6Set('altare_rituale',ritualAltar,10); r6Set('ossa',boneHeap,8); r6Set('b_colonna',column10,14); r6Set('muro_pilastri',wallPillars,10);

function board_lista2(){ return r6Board(600,470,[
  ['sarcofago',50,80,'Sarcofago',160,null,1.7],['sarcofago_aperto',148,80,'Aperto',160,null,1.7],['sarcofago_scheletro',265,80,'Con scheletro',160,null,1.7],['sarcofago_mummia',382,80,'Con mummia',160,null,1.7],['tomba_cavaliere',490,80,'Cavaliere',160,null,1.7],['lapide',562,80,'Lapide',160,null,1.7],
  ['statua_guerriero',60,225,'Guerriero',280,null,1.9],['statua_alata',185,225,'Statua alata',280,null,1.9],['b_colonna',310,225,'Colonna',280,null,1.6],['altare',430,220,'Altare',280,null,1.5],['altare_rituale',540,220,'Rituale',280,null,1.6],
  ['ossa',110,375,'Mucchio di ossa',440,null,2],['muro_pilastri',380,375,'Muro con pilastri',440,null,2]]); }
