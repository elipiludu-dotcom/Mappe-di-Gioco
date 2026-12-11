/* Porte, ponti, carro rovesciato e tavolo lungo in stile realistico 2.5D (stesse forme delle versioni approvate) */
function r5Rect(x,y,w,h,j){ const P=[]; const side=(x0,y0,x1,y1)=>{ const n=Math.max(2,Math.round(Math.hypot(x1-x0,y1-y0)/11)); for(let i=0;i<n;i++){ const u=i/n,d=i?rnd(-j,j):rnd(-j,j)*.5; P.push([x0+(x1-x0)*u+(y1!==y0?d:0),y0+(y1-y0)*u+(x1!==x0?d:0)]); } };
  side(x,y,x+w,y); side(x+w,y,x+w,y+h); side(x+w,y+h,x,y+h); side(x,y+h,x,y); return P; }
// asse con spessore sottile e filo di luce
function r5Plank(c,x,y,w,h,l,o={}){ const j=o.j??[.3,.6,1][WEAR], P=r5Rect(x,y,w,h,j), z=o.z??2.2;
  if(o.shadow!==false){ c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=(o.sb??3)*K; c.shadowOffsetX=(o.sx??1.6)*K; c.shadowOffsetY=(o.sy??(z+1.4))*K; c.fillStyle='#1a0f06'; r4Poly(c,P); c.fill(); c.restore(); }
  if(z)r4Side(c,P,z,l-6); r4Wood(c,P,(w>=h?0:Math.PI/2)+rnd(-.02,.02),l);
  c.strokeStyle='rgba(240,212,168,.3)'; c.lineWidth=.6; c.beginPath(); c.moveTo(x+.8,y+h-1.4); c.lineTo(x+.8,y+.8); c.lineTo(x+w-1.4,y+.8); c.stroke(); }
// ferro battuto, opaco e arrugginito
function r5Iron(c,x,y,w,h,rivets=true){ c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=1.4*K; c.shadowOffsetY=1*K; const P=r5Rect(x,y,w,h,.3); c.fillStyle='#34302d'; r4Poly(c,P); c.fill(); c.restore();
  c.save(); r4Poly(c,P); c.clip(); for(let i=0;i<w*h*.5;i++){ c.fillStyle=R()<.5?`rgba(132,68,30,${rnd(.25,.7)})`:R()<.5?`rgba(12,10,9,${rnd(.3,.7)})`:`rgba(190,184,172,${rnd(.1,.4)})`; c.beginPath(); c.arc(x+R()*w,y+R()*h,rnd(.2,.8),0,TAU); c.fill(); } c.restore();
  c.strokeStyle='rgba(214,204,188,.35)'; c.lineWidth=.5; c.beginPath(); c.moveTo(x+.4,y+h-.8); c.lineTo(x+.4,y+.4); c.lineTo(x+w-.6,y+.4); c.stroke();
  if(rivets){ const hor=w>=h,L=hor?w:h; for(let t=3.5;t<L-2;t+=Math.max(7,L/3-1))r4Nail(c,hor?x+t:x+w/2,hor?y+h/2:y+t); } }
// pietra lavorata a mano: blocco irregolare con grana
function r5Stone(c,x,y,w,h,l,o={}){ const P=r5Rect(x,y,w,h,o.j??.8); c.fillStyle=`hsl(${rnd(28,40)},${rnd(6,11)}%,${l+rnd(-5,5)}%)`; r4Poly(c,P); c.fill(); c.save(); r4Poly(c,P); c.clip();
  for(let i=0;i<w*h*.55;i++){ c.fillStyle=R()<.55?`rgba(30,24,18,${rnd(.1,.45)})`:`rgba(232,222,200,${rnd(.08,.32)})`; c.beginPath(); c.arc(x+R()*w,y+R()*h,rnd(.2,R()<.06?2:.8),0,TAU); c.fill(); }
  for(let i=0;i<3;i++){ const px=x+R()*w,py=y+R()*h,r=rnd(3,9); const g=c.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,`rgba(${R()<.5?'60,44,24':'235,225,200'},.25)`); g.addColorStop(1,'rgba(60,44,24,0)'); c.fillStyle=g; c.fillRect(px-r,py-r,2*r,2*r); }
  if(R()<[.1,.35,.7][WEAR]){ let px=x+R()*w,py=y; c.strokeStyle='rgba(20,15,10,.55)'; c.lineWidth=.45; c.beginPath(); c.moveTo(px,py); while(py<y+h){ px+=rnd(-2.5,2.5); py+=rnd(1.5,3.5); c.lineTo(px,py); } c.stroke(); }
  c.lineWidth=1.4; c.strokeStyle='rgba(245,236,214,.32)'; c.beginPath(); c.moveTo(x+.8,y+h-1.5); c.lineTo(x+.9,y+.9); c.lineTo(x+w-1.5,y+.8); c.stroke(); c.strokeStyle='rgba(10,8,5,.5)'; c.beginPath(); c.moveTo(x+w-.8,y+1); c.lineTo(x+w-.8,y+h-.8); c.lineTo(x+1,y+h-.8); c.stroke(); c.restore(); }
function r5Post(c,x,y,r,z){ r4Shadow(c,()=>{c.beginPath();c.arc(x+3,y+z,r,0,TAU);},4,4,4,.6);
  const g=c.createLinearGradient(x-r,0,x+r,0); g.addColorStop(0,'#6a4526'); g.addColorStop(.35,'#7d542f'); g.addColorStop(1,'#24150a'); c.fillStyle=g; c.fillRect(x-r,y,2*r,z); c.beginPath(); c.ellipse(x,y+z,r,r*.6,0,0,Math.PI); c.fill();
  c.strokeStyle='rgba(15,8,2,.55)'; c.lineWidth=.4; for(let i=0;i<4;i++){ const px=x+rnd(-r*.8,r*.8); c.beginPath(); c.moveTo(px,y+1); c.lineTo(px+rnd(-.4,.4),y+z); c.stroke(); }
  const T=[]; for(let i=0;i<12;i++){ const a=i/12*TAU,d=r*rnd(.9,1.1); T.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.9]); } c.fillStyle='#8e673d'; r4Poly(c,T); c.fill();
  c.strokeStyle='rgba(50,28,10,.6)'; c.lineWidth=.35; for(let q=r*.28;q<r*.9;q+=r*.24){ c.beginPath(); c.ellipse(x+rnd(-.3,.3),y+rnd(-.3,.3),q,q*.9,0,0,TAU); c.stroke(); } c.beginPath(); c.moveTo(x,y); c.lineTo(x+r*.8,y+rnd(-r*.4,r*.4)); c.stroke(); }
function r5Rope(c,x0,y0,x1,y1,sag){ const mx=(x0+x1)/2,my=(y0+y1)/2+sag; const path=()=>{ c.beginPath(); c.moveTo(x0,y0); c.quadraticCurveTo(mx,my,x1,y1); };
  c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=2*K; c.shadowOffsetX=2*K; c.shadowOffsetY=5*K; c.strokeStyle='#5c4524'; c.lineWidth=2.2; path(); c.stroke(); c.restore();
  c.setLineDash([1.6,1.8]); c.strokeStyle='#b4945c'; c.lineWidth=1.5; path(); c.stroke(); c.setLineDash([]); }

/* ---- ponte ---- */
bridgeCore11=function(c,len,wid){ const h=wid/2;
  r4Shadow(c,()=>c.rect(-len/2,-h+3,len,wid-4),8,18,12,.55);
  for(const sy of [-1,1])r5Plank(c,-len/2-1,sy*(h-6)-3,len+2,6,20,{z:3,shadow:false});
  let x=-len/2,i=0; while(x<len/2-3){ const w=Math.min(rnd(7,10.5),len/2-x), ov=rnd(-2.4,1.6)*[.4,1,1.6][WEAR];
    c.save(); c.translate(x+w/2,0); c.rotate(rnd(-.03,.03)*[.2,1,2][WEAR]); r5Plank(c,-w/2,-h+2-ov*.5,w-1.1,wid-4+ov,30,{z:2,sx:1.4,sy:2.4}); for(const sy of [-h+7,h-7])r4Nail(c,-.5+rnd(-.6,.6),sy+rnd(-.8,.8)); c.restore(); x+=w+rnd(0,.5)*WEAR; i++; }
  if(WEAR===2){ for(let k=0;k<len/18;k++){ const px=rnd(-len/2,len/2),py=rnd(-h,h); const g=c.createRadialGradient(px,py,0,px,py,6); g.addColorStop(0,'rgba(66,80,34,.6)'); g.addColorStop(1,'rgba(66,80,34,0)'); c.fillStyle=g; c.fillRect(px-6,py-6,12,12); } }
  for(const sy of [-1,1]){ const y=sy*(h-2.5); r5Plank(c,-len/2-1,y-2.8,len+2,5.4,29,{z:2.6,sy:4.5}); for(let px=-len/2+4;px<len/2;px+=48){ r5Plank(c,px-3.6,y-4.6,7.2,7.6,34,{z:4,sx:2,sy:6,j:.4}); r4Nail(c,px,y-.8); } } };

/* ---- carro rovesciato ---- */
function r5Wheel(c,R0){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,R0,0,TAU);c.arc(0,0,R0-5,0,TAU,true);},3,5,5,.65);
  const ring=(r,w,col)=>{ c.strokeStyle=col; c.lineWidth=w; c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke(); };
  for(let i=0;i<8;i++){ const a=i*TAU/8+.15; c.save(); c.rotate(a); if(WEAR===2&&i===3){ r5Plank(c,3,-1.5,5,3,28,{z:1,sb:1,sy:2}); } else r5Plank(c,3,-1.6,R0-5,3.2,33,{z:1.4,sb:1.5,sy:2.4,j:.3}); c.restore(); }
  for(let t=1.8;t>0;t-=.6){ c.save(); c.translate(0,t); ring(R0-2.4,4,'#2b190b'); c.restore(); }
  for(let i=0;i<6;i++){ const a0=i/6*TAU+.3,a1=a0+TAU/6-.035; c.strokeStyle=`hsl(25,${rnd(26,36)}%,${rnd(27,35)}%)`; c.lineWidth=4; c.beginPath(); c.arc(0,0,R0-2.4,a0,a1); c.stroke(); for(let k=0;k<22;k++){ const a=rnd(a0,a1),r=R0-2.4+rnd(-1.7,1.7); c.strokeStyle=R()<.6?'rgba(24,12,3,.55)':'rgba(220,186,136,.3)'; c.lineWidth=.35; c.beginPath(); c.arc(0,0,r,a,a+rnd(.05,.2)); c.stroke(); } }
  ring(R0+.2,1.7,'#34302d'); for(let i=0;i<60;i++){ const a=R()*TAU; c.fillStyle=R()<.6?'rgba(140,72,32,.8)':'rgba(200,192,178,.55)'; c.beginPath(); c.arc(Math.cos(a)*(R0+.2),Math.sin(a)*(R0+.2),rnd(.2,.7),0,TAU); c.fill(); }
  r5Post(c,0,-2,4.4,3); r4Nail(c,0,-2); }
cartSprite=function(c){
  c.save(); c.rotate(-.12);
  r5Plank(c,-92,-3,48,6,28,{z:2.4}); r5Iron(c,-92,-3.4,6,6.8,false);
  for(const sy of [-1,1]){ const y=sy>0?23:-31; r5Plank(c,-17,y,34,8,26,{z:3.5}); r5Iron(c,-17,y,34,1.8,false); r5Iron(c,-17,y+6.4,34,1.8,false); }
  r4Shadow(c,()=>c.rect(-48,-24,96,48),7,10,8,.62);
  r4Side(c,r5Rect(-48,-24,96,48,.4),5,22);
  let y=-24; let i=0; while(y<23){ let h=rnd(6.5,9); if(24-y-h<5)h=24-y; const hole=WEAR===2&&i===3; r5Plank(c,-48+rnd(-2.5,1),y,hole?rnd(55,70):96+rnd(-1,2.5),h-.7,31,{z:0,shadow:false}); y+=h; i++; }
  for(const sx of [-34,31]){ r5Plank(c,sx-3.5,-26.5,7,53,25,{z:2}); for(const sy of [-20,-7,7,20])r4Nail(c,sx+rnd(-.6,.6),sy); }
  r5Iron(c,-2.4,-30,4.8,60,false); r5Iron(c,-48,-24.4,96,2); r5Iron(c,-48,22.4,96,2);
  c.restore();
  c.save(); c.translate(66,24); c.rotate(.4); r5Wheel(c,16); c.restore(); };
if(OBJ.carro){ OBJ.carro.ext=()=>[102,60]; }

/* ---- porte: battente sottile su soglia di pietra ---- */
leafDraw=function(c,x0,w,h,st){ h=Math.min(h,6)+1;
  if(st==='ferro'){ c.save(); c.shadowColor='rgba(0,0,0,.65)'; c.shadowBlur=2.5*K; c.shadowOffsetX=1*K; c.shadowOffsetY=3*K; c.fillStyle='#1d1b1a'; c.fillRect(x0,-h/2,w,h+2.4); c.restore(); r5Iron(c,x0,-h/2,w,h,false); for(let x=x0+4;x<x0+w-2;x+=6){ r4Nail(c,x,-1.2); r4Nail(c,x,1.8); } r5Iron(c,x0+w*.45,-h/2,3,h,false); }
  else if(st==='pietra'){ c.save(); c.shadowColor='rgba(0,0,0,.65)'; c.shadowBlur=3*K; c.shadowOffsetY=4*K; c.fillStyle='#3b362f'; c.fillRect(x0,-6,w,16); c.restore(); r5Stone(c,x0,-6.5,w,12,52,{j:.8}); c.strokeStyle='rgba(30,24,16,.5)'; c.lineWidth=.7; c.strokeRect(x0+4,-3.5,w-12,6); h=12; }
  else { const portone=st==='portone'; r5Plank(c,x0,-h/2,w,h,portone?26:31,{z:2.6,j:.35,sy:4}); c.strokeStyle='rgba(14,7,2,.7)'; c.lineWidth=.5; c.beginPath(); c.moveTo(x0,rnd(-.4,.4)); c.lineTo(x0+w,rnd(-.4,.4)); c.stroke(); for(const bx of [x0+2,x0+w-10])r5Iron(c,bx,-h/2-.4,6.5,h+1,true); if(portone)r5Iron(c,x0+w/2-3,-h/2-.4,6,h+1,true); }
  const hx=x0+w-5; c.strokeStyle='#1c1814'; c.lineWidth=1.3; c.beginPath(); c.arc(hx,h/2+1.6,2,0,TAU); c.stroke(); c.strokeStyle='rgba(206,176,120,.75)'; c.lineWidth=.5; c.beginPath(); c.arc(hx,h/2+1.4,2,3.2,5.4); c.stroke(); };
function r5Threshold(c,len,T,open){ c.fillStyle='#231c14'; c.fillRect(-len/2,-T/2,len,T); let x=-len/2; while(x<len/2-1){ let w=rnd(15,26); if(len/2-x-w<10)w=len/2-x; r5Stone(c,x+.3,-T/2+.3,w-.6,T-.6,open?42:38,{j:.7}); x+=w; }
  const g=c.createLinearGradient(0,-T/2,0,T/2); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.3,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(-len/2,-T/2,len,T);
  for(const sx of [-len/2,len/2]){ const s=sx<0?1:-1; const s2=c.createLinearGradient(sx,0,sx+s*9,0); s2.addColorStop(0,'rgba(0,0,0,.55)'); s2.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=s2; c.fillRect(Math.min(sx,sx+s*9),-T/2,9,T); } }
doorGeneric=function(c,o,st,dflt){ const len=dLen(o.len||dflt),T=Math.min(o.T||19,20),dbl=(st==='doppia'||st==='portone'),h=st==='portone'?6:5; if(o.flip)c.scale(1,-1);
  r5Threshold(c,len,T,o.open); const lw=st==='doppia'?'legno':st;
  if(o.open){ const sw=(px,mirror,w)=>{ c.save(); c.translate(px,0); if(mirror)c.scale(-1,1); c.rotate(-1.47); leafDraw(c,0,w,h,lw); c.restore(); r4Nail(c,px,0); };
    if(dbl){ sw(-len/2+2,false,len/2-2); sw(len/2-2,true,len/2-2); } else sw(-len/2+2,false,len-3); }
  else { if(dbl){ leafDraw(c,-len/2+.5,len/2-.8,h,lw); c.save(); c.translate(len/2-.5,0); c.scale(-1,1); leafDraw(c,0,len/2-.8,h,lw); c.restore(); } else leafDraw(c,-len/2+.5,len-1,h,lw); } };
portcullis=function(c,o){ const len=dLen(o.len||44),T=Math.min(o.T||19,20); if(o.flip)c.scale(1,-1);
  r5Threshold(c,len,T,false); c.fillStyle='rgba(4,3,2,.78)'; c.fillRect(-len/2+2,-T/2+3,len-4,T-6);
  for(let x=-len/2+5;x<len/2-2;x+=7){ r5Iron(c,x-1.3,-T/2+1,2.6,T-2,false); } for(const y of [-T/2+4.5,T/2-6.5])r5Iron(c,-len/2+1,y,len-2,2.4,false);
  for(let x=-len/2+5;x<len/2-2;x+=7){ r4Nail(c,x,-T/2+5.6); r4Nail(c,x,T/2-5.4); } };

/* ---- tavolo lungo con panche sui lati lunghi ---- */
function r5Board(c,x,y,w,h,l,plankH){ const P=r5Rect(x,y,w,h,.5); r4Side(c,P,2.4,l-6); c.fillStyle='#170c04'; r4Poly(c,P); c.fill();
  let t=y; while(t<y+h-1){ let s=rnd(plankH*.8,plankH*1.2); if(y+h-t-s<plankH*.6)s=y+h-t; r5Plank(c,x+rnd(-1.8,.8),t,w+rnd(-.4,2.2),s-.6,l,{z:0,shadow:false}); for(const nx of [x+7,x+w-7])r4Nail(c,nx+rnd(-1,1),t+s/2+rnd(-.8,.8)); t+=s; } }
function r5Plate(c,x,y,r){ const s0=ri(1,500); const img=r4Relief(r*2+4,r*2+4,Math.min(8,K*3),(px,py)=>{ const d=Math.hypot(px,py)/r; if(d>=1)return null; return (d>.72?2.2-Math.abs(d-.86)*7:.8)+(fbm(px*.5,py*.5,3,s0)-.5)*.5; },
    (px,py,z,g)=>{ let col=rxC([96,92,84],[158,152,138],fbm(px*.2,py*.2,3,s0+1)*1.7-.35); col=rxC(col,[78,60,38],rxSm(.55,.72,fbm(px*.4+9,py*.4,3,s0+2))*.6); const q=(g-.5)*20; return [col[0]+q,col[1]+q,col[2]+q]; });
  r4Shadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},1.6,2.2,3,.65); c.drawImage(img,x-r-2,y-r-2,r*2+4,r*2+4);
  for(let i=0;i<9;i++){ c.fillStyle=R()<.6?'rgba(96,62,24,.75)':'rgba(40,22,8,.6)'; c.beginPath(); c.ellipse(x+rnd(-r*.45,r*.45),y+rnd(-r*.45,r*.45),rnd(.4,1.7),rnd(.3,1),rnd(0,3),0,TAU); c.fill(); } }
function r5Mug(c,x,y,r){ const z=r*1.1; r4Shadow(c,()=>{c.beginPath();c.arc(x+1,y+z,r,0,TAU);},2.4,2.4,3,.65);
  const a=rnd(-.5,.8); c.strokeStyle='#3a2512'; c.lineWidth=2.2; c.beginPath(); c.arc(x+Math.cos(a)*r,y+z*.45+Math.sin(a)*r*.5,r*.6,a-1.8,a+1.8); c.stroke();
  const g=c.createLinearGradient(x-r,0,x+r,0); g.addColorStop(0,'#6d4a2a'); g.addColorStop(.3,'#8a6138'); g.addColorStop(1,'#2a190b'); c.fillStyle=g; c.fillRect(x-r,y,2*r,z); c.beginPath(); c.ellipse(x,y+z,r,r*.6,0,0,Math.PI); c.fill();
  c.strokeStyle='rgba(15,8,2,.6)'; c.lineWidth=.35; for(let px=x-r+1.4;px<x+r;px+=2){ c.beginPath(); c.moveTo(px,y); c.lineTo(px,y+z+r*.4); c.stroke(); }
  c.strokeStyle='#38312b'; c.lineWidth=1.1; c.beginPath(); c.ellipse(x,y+z*.65,r+.2,r*.6,0,0,Math.PI); c.stroke();
  c.fillStyle='#93704a'; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.fillStyle='#23120a'; c.beginPath(); c.arc(x,y,r*.76,0,TAU); c.fill(); if(R()<.6){ c.fillStyle='rgba(122,40,24,.85)'; c.beginPath(); c.arc(x+.2,y+.5,r*.58,0,TAU); c.fill(); }
  c.strokeStyle='rgba(240,214,170,.5)'; c.lineWidth=.5; c.beginPath(); c.arc(x,y,r*.88,3.1,4.8); c.stroke(); }
{ const d=OBJ.tavolo_lungo, s=d._sc||1;
  d.draw=(c,o)=>{ c.scale(s,s); const L=(o.len||3)*48, n=Math.max(2,Math.round(L/40));
    const bench=(y)=>{ r4Shadow(c,()=>c.rect(-L/2+6,y+2,L-12,13),4,7,5,.6); for(const lx of [-L/2+12,L/2-18]){ c.fillStyle='#1e1107'; c.fillRect(lx,y+12,6,8); c.fillStyle='rgba(190,150,100,.28)'; c.fillRect(lx,y+12,1.4,8); } r5Board(c,-L/2+6,y,L-12,14,31,7); };
    if(o.chairs!==false)bench(-49);
    r4Shadow(c,()=>c.rect(-L/2,-24,L,52),6,11,8,.6); for(const lx of [-L/2+5,L/2-12]){ c.fillStyle='#1e1107'; c.fillRect(lx,23,7,11); c.fillStyle='rgba(190,150,100,.28)'; c.fillRect(lx,23,1.6,11); }
    r5Board(c,-L/2,-26,L,52,29,10.5);
    if(WEAR>0){ const px=rnd(-L/4,L/4); const g=c.createRadialGradient(px,2,0,px,2,16); g.addColorStop(0,'rgba(54,8,6,.5)'); g.addColorStop(1,'rgba(54,8,6,0)'); c.fillStyle=g; c.fillRect(px-18,-16,36,36); }
    for(let i=0;i<n;i++){ const px=-L/2+20+i*(L-40)/Math.max(1,n-1); for(const sy of [-1,1]){ if((i+(sy>0?1:0))%2===0)r5Plate(c,px+rnd(-2,2),sy*12+rnd(-1.5,1.5),8.5); else r5Mug(c,px+rnd(-3,3),sy*12-3+rnd(-2,2),4.4); } }
    if(o.chairs!==false)bench(34); };
  d.ext=o=>[((o.len||3)*24+14)*s,68*s]; }

/* bozza */
function board_oggetti2(){ const k=3; const W=600,H=470; const cv=document.createElement('canvas'); cv.width=W*k; cv.height=H*k; const c=cv.getContext('2d'); c.scale(k,k);
  WEAR=1; K=k; initTextures(); GL.shadows=true; SNOWENV=LAVAENV=false; R=mulberry(3);
  const cell=(x,y)=>worley(x+(fbm(x*.028,y*.028,4,611)-.5)*34,y+(fbm(x*.028+5,y*.028,4,612)-.5)*34,47);
  const floor=bake(W,H,(x,y)=>{ const [f1,f2,id]=cell(x,y); return clamp(.12+clamp((f2-f1-2.4)/7)*.5+(fbm(x*.09,y*.09,4,616)-.45)*.55+(id-.5)*.12); },
    (x,y)=>{ const [f1,f2,id]=cell(x,y); let col=rxC([86,80,72],[140,130,114],clamp(fbm(x*.02,y*.02,4,618)*1.8-.4+(id-.5)*.8)); const g=(vnoise(x*1.4,y*1.4,620)-.5)*30; col=[col[0]+g,col[1]+g,col[2]+g]; if(f2-f1<2.4)col=[52,44,32]; return col; },1.35);
  c.drawImage(floor,0,0,W,H);
  c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=.7; for(let x=12;x<=W;x+=48){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();} for(let y=20;y<=H;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  const label=(t,x,y)=>{ c.font='bold 11px sans-serif'; c.textAlign='center'; c.fillStyle='rgba(0,0,0,.72)'; const w=c.measureText(t).width; c.fillRect(x-w/2-5,y-11,w+10,15); c.fillStyle='#f0e8d4'; c.fillText(t,x,y); };
  // muro con le porte
  const wall=(y,doors)=>{ R=mulberry(91+y); const T=20; let x=0; const gaps=doors.map(d=>[d[0]-dLen(d[2])/2,d[0]+dLen(d[2])/2]);
    c.save(); c.shadowColor='rgba(0,0,0,.7)'; c.shadowBlur=5*K; c.shadowOffsetY=5*K; c.fillStyle='#231c15'; let a=0; for(const [g0,g1] of [...gaps,[W,W]]){ c.fillRect(a,y-T/2+1,g0-a,T-2); a=g1; } c.restore();
    a=0; for(const [g0,g1] of [...gaps,[W,W]]){ let px=a; while(px<g0-1){ let w=rnd(16,34); if(g0-px-w<10)w=g0-px; wstone(c,px-.5,y-T/2+rnd(-1,1),w+1,T+rnd(-1,1)); px+=w; } a=g1; }
    for(const [px,type,len,open] of doors){ c.save(); c.translate(px,y); R=mulberry(7+Math.round(px)); const o={len,T,open,seed:5}; OBJ[type].draw(c,o); c.restore(); } };
  wall(56,[[66,'porta',48,false],[160,'porta_ferro',48,false],[250,'porta_pietra',48,false],[352,'porta_doppia',96,false],[498,'portone',96,false]]);
  [['Legno',66],['Ferro',160],['Pietra',250],['Doppia',352],['Portone',498]].forEach(([t,x])=>label(t,x,30));
  wall(140,[[66,'porta',48,true],[224,'porta_doppia',96,true]]);
  label('Aperta',66,164); label('Doppia aperta',224,164);
  { const g=OBJ.saracinesca||OBJ.grata; const key=OBJ.saracinesca?'saracinesca':OBJ.grata?'grata':Object.keys(OBJ).find(k=>/saracinesca|grata/i.test(k+OBJ[k].n)); c.save(); c.translate(420,140); R=mulberry(2); r5Stone(c,-50,-10,26,20,38); r5Stone(c,24,-10,26,20,38); portcullis(c,{len:48,T:20}); c.restore(); label('Saracinesca',420,122); }
  const put=(type,o,x,y,rot)=>{ const sp=getSprite({type,...o},8,true); c.save(); c.translate(x,y); c.rotate(rot||0); c.drawImage(sp.cv,-sp.ex,-sp.ey,sp.ex*2,sp.ey*2); c.restore(); };
  put('tavolo_lungo',{len:3,seed:4},130,250,0); label('Tavolo lungo con panche',130,310);
  c.save(); c.translate(430,255); R=mulberry(12); { const t=document.createElement('canvas'); t.width=220*8; t.height=150*8; const tc=t.getContext('2d'); tc.scale(8,8); tc.translate(95,70); const pk=K; K=8; cartSprite(tc); K=pk; c.drawImage(t,-95,-70,220,150); } c.restore(); label('Carro rovesciato',430,326);
  { c.save(); c.translate(300,400); c.fillStyle='#0e2a33'; c.fillRect(-66,-48,132,96); for(let i=0;i<220;i++){ c.strokeStyle=`rgba(${R()<.5?'120,170,180':'2,10,14'},${rnd(.1,.35)})`; c.lineWidth=rnd(.5,1.4); const px=rnd(-64,52),py=rnd(-46,46); c.beginPath(); c.moveTo(px,py); c.quadraticCurveTo(px+6,py+rnd(-2,2),px+12,py); c.stroke(); }
    const t=document.createElement('canvas'); t.width=220*8; t.height=100*8; const tc=t.getContext('2d'); tc.scale(8,8); tc.translate(110,50); const pk=K; K=8; R=mulberry(21); bridgeSprite(tc,168,48); K=pk; c.drawImage(t,-110,-50,220,100); c.restore(); label('Ponte',300,462); }
  return cv.toDataURL(); }
