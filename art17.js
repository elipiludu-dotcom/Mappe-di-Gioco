/* Ultimi arredi: tavoli, scrivania, divani, tappeti, sacchi, accampamento, piccoli oggetti */
function r7Legs(c,list,h=11){ for(const [x,y] of list){ c.fillStyle='#1e1107'; c.fillRect(x,y,6,h); c.fillStyle='rgba(190,150,100,.28)'; c.fillRect(x,y,1.4,h); } }
function r7Table(c,W,H,l=29){ r4Shadow(c,()=>c.rect(-W/2,-H/2+2,W,H),6,11,8,.6); r7Legs(c,[[-W/2+4,H/2-3],[W/2-10,H/2-3]],11); r5Board(c,-W/2,-H/2,W,H,l,10.5); }
function r7Stain(c,x,y,r,col,a){ const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); }
function r7Food(c,x,y,rx,ry,rgb,a=0){ c.save(); c.translate(x,y); c.rotate(a); r4Shadow(c,()=>{c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);},1.2,1.8,3,.6); const s0=ri(1,500);
  const img=r4Relief(rx*2+4,ry*2+4,r6Res(),(px,py)=>{ const d=(px/rx)**2+(py/ry)**2; if(d>=1)return null; return Math.sqrt(1-d)*Math.min(rx,ry)*.8+(fbm(px*.45,py*.45,4,s0)-.5)*1.6; },
    (px,py,z,g)=>{ let col=rxC([rgb[0]*.55,rgb[1]*.5,rgb[2]*.45],[rgb[0]*1.2,rgb[1]*1.15,rgb[2]*1.05],clamp(fbm(px*.3,py*.3,4,s0+1)*1.9-.45)); const q=(g-.5)*22; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-rx-2,-ry-2,rx*2+4,ry*2+4); c.restore(); }
function r7OpenBook(c,x,y,w,h,a){ c.save(); c.translate(x,y); c.rotate(a);
  r4Shadow(c,()=>c.rect(-w,-h/2,2*w,h),2,3,4,.62); c.fillStyle='#3e2414'; r4Poly(c,r5Rect(-w-1.4,-h/2-1.4,2*w+2.8,h+2.8,.4)); c.fill();
  for(const s of [-1,1]){ const g=c.createLinearGradient(0,0,s*w,0); g.addColorStop(0,'#7d6a48'); g.addColorStop(.28,'#d8c79e'); g.addColorStop(1,'#bba77c'); c.fillStyle=g; c.beginPath(); c.moveTo(0,-h/2+1); c.quadraticCurveTo(s*w*.4,-h/2-1.6,s*w,-h/2); c.lineTo(s*w,h/2); c.quadraticCurveTo(s*w*.4,h/2-1.6,0,h/2+.6); c.closePath(); c.fill();
    c.strokeStyle='rgba(52,32,14,.65)'; c.lineWidth=.35; for(let ly=-h/2+2.4;ly<h/2-1.6;ly+=1.9){ let px=1.8; c.beginPath(); c.moveTo(s*px,ly); const end=w-rnd(1.5,4); while(px<end){ px+=rnd(.5,1); c.lineTo(s*px,ly+rnd(-.6,.5)); } c.stroke(); } }
  c.strokeStyle='rgba(110,40,28,.9)'; c.lineWidth=.9; c.beginPath(); c.moveTo(0,-h/2+1); c.quadraticCurveTo(1.5,0,.5,h/2+5); c.stroke(); c.restore(); }
function r7Ink(c,x,y){ r4Shadow(c,()=>{c.beginPath();c.arc(x,y,4,0,TAU);},1.5,2.2,3,.65); const g=c.createRadialGradient(x-1.5,y-1.5,0,x,y,4.4); g.addColorStop(0,'#6a7076'); g.addColorStop(1,'#14161a'); c.fillStyle=g; c.beginPath(); c.arc(x,y,4.2,0,TAU); c.fill(); c.fillStyle='#05060c'; c.beginPath(); c.arc(x,y,2.2,0,TAU); c.fill();
  c.save(); c.translate(x,y); c.rotate(-.65); r4Shadow(c,()=>{c.beginPath();c.ellipse(9,0,8,1.8,0,0,TAU);},1,3,3,.5); c.fillStyle='#cfc6ae'; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(8,-4,18,-1.2); c.quadraticCurveTo(9,2.6,0,0); c.fill(); c.strokeStyle='rgba(80,66,46,.7)'; c.lineWidth=.3; for(let i=3;i<17;i+=1.4){ c.beginPath(); c.moveTo(i,0); c.lineTo(i+1.8,-2+rnd(0,.5)); c.moveTo(i,0); c.lineTo(i+1.6,1.4); c.stroke(); } c.strokeStyle='#5a4a30'; c.lineWidth=.5; c.beginPath(); c.moveTo(0,0); c.lineTo(17,-.9); c.stroke(); c.restore(); }
function r7Mortar(c,x,y,r){ r4Shadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},2.5,3.5,4,.65); const s0=ri(1,500);
  const img=r4Relief(r*2+4,r*2+4,r6Res(),(px,py)=>{ const d=Math.hypot(px,py)/r; if(d>=1)return null; return (d>.7?5-Math.abs(d-.84)*8:2+d*d*3)+(fbm(px*.6,py*.6,3,s0)-.5)*.5; },
    (px,py,z,g)=>{ const col=rxC([92,86,78],[150,142,128],fbm(px*.3,py*.3,3,s0+1)*1.7-.35); const q=(g-.5)*34; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,x-r-2,y-r-2,r*2+4,r*2+4); r4Speck(c,x-r*.5,y-r*.5,r,r,40,['rgba(90,110,40,.8)','rgba(130,60,30,.8)']);
  c.save(); c.translate(x,y); c.rotate(-.8); const g=c.createLinearGradient(0,-2,0,2); g.addColorStop(0,'#b8ac94'); g.addColorStop(1,'#4a4236'); c.fillStyle=g; c.beginPath(); c.moveTo(0,-1.3); c.lineTo(r+5,-2.2); c.arc(r+5,0,2.2,-1.57,1.57); c.lineTo(0,1.3); c.closePath(); c.fill(); c.restore(); }
function r7CandleS(c,x,y){ r4Candle(c,x,y-3,3.2,6.5); }
const R7LIQ=[[110,40,32],[60,92,44],[44,72,102],[128,96,36],[88,52,100]];

woodTable=function(c,w,h,kind){ r7Table(c,w,h); const cx=0,cy=0;
  if(kind==='alchimia'){ for(let i=0;i<[1,3,5][WEAR];i++)r7Stain(c,rnd(-w/2+8,w/2-8),rnd(-h/3,h/3),rnd(4,9),R()<.5?'40,70,30':'80,24,20',.5);
    r7OpenBook(c,-w*.27,cy+2,10,15,rnd(-.3,.3)); r7Mortar(c,2,rnd(-3,6),7.5); r6Scroll(c,w*.27,10,20,rnd(-.4,.4));
    const n=Math.max(3,Math.round(w/24)); for(let i=0;i<n;i++){ const px=-w/2+12+i*(w-24)/(n-1); r4Bottle(c,px+rnd(-2,2),(i%2?-13:-9)+rnd(-1,2),rnd(3.8,5),R7LIQ[ri(0,4)]); } r4Bottle(c,w*.2,-1,3.6,R7LIQ[ri(0,4)]); r7CandleS(c,w/2-10,h/2-14); }
  else { r7Stain(c,w*.3,6,9,'14,10,24',.6); r7OpenBook(c,-w*.14,0,13,19,rnd(-.2,.2)); r4Paper(c,w*.2,6,19,13,rnd(-.4,.4)); r6Scroll(c,w*.22,-11,24,rnd(-.35,.35)); r6Scroll(c,w*.28,13,18,rnd(-.5,.2)); r7Ink(c,w/2-13,-8); r7CandleS(c,-w/2+10,-h/2+9);
    c.save(); c.translate(-w/2+13,9); c.rotate(rnd(-.4,.4)); r6Book(c,-7,-9,14,18,R6BOOK[ri(0,6)],1,0); c.restore(); } };
deskDraw=function(c){ const W=92,H=46; r7Table(c,W,H,25);
  r6Cloth(c,-30,-15,52,30,[46,66,46],{rad:2,th:1,fold:.12,shadow:false});
  r7OpenBook(c,-9,0,18,18,-.07); r4Paper(c,-31,-10,15,11,.3); r7Ink(c,29,-12); r7CandleS(c,33,8);
  for(const y of [-9,0,9]){ c.strokeStyle='rgba(16,8,2,.6)'; c.lineWidth=.8; c.beginPath(); c.moveTo(W/2-6,y-3); c.lineTo(W/2-6,y+3); c.stroke(); c.fillStyle='#a8894a'; c.beginPath(); c.arc(W/2-6,y,1.2,0,TAU); c.fill(); } };
foodTable=function(c){ const W=112,H=58; r7Table(c,W,H);
  r6Cloth(c,-W/2+3,-8,W-6,23,[158,146,118],{rad:2,th:1.4,fold:.35});
  for(let i=0;i<[1,3,5][WEAR];i++)r7Stain(c,rnd(-48,48),rnd(-4,12),rnd(3,7),'96,24,20',.5);
  for(const x of [-38,-14,40])r5Plate(c,x,-17,8.5); for(const x of [-30,6,32])r5Plate(c,x,20,8.5);
  r7Food(c,-38,-17,5,4,[150,92,44],.3); r7Food(c,-16,-18,3,3,[130,34,30]); r7Food(c,-11,-15,3,2.8,[120,40,30]); r7Food(c,-30,20,6,4,[160,120,62],-.4);
  r5Plate(c,8,1,14); r7Food(c,8,1,11,7.5,[128,70,34],.2); for(const s of [-1,1]){ c.strokeStyle='#cbbd98'; c.lineCap='round'; c.lineWidth=2; c.beginPath(); c.moveTo(8+s*10,2+s*2); c.lineTo(8+s*15,4+s*4); c.stroke(); }
  r7Food(c,-28,3,11,5.5,[168,122,60],-.2); r7Food(c,31,4,6,6,[170,140,70]);
  r5Mug(c,-46,-3,4.8); r5Mug(c,46,1,4.8); r5Mug(c,22,-20,4.6); r4Bottle(c,-8,17,4.8,R7LIQ[0]); r7CandleS(c,49,-19);
  c.save(); c.translate(19,21); c.rotate(-.5); c.fillStyle='#8f959a'; c.fillRect(-7,-.8,10,1.6); c.fillStyle='#4a2c14'; c.fillRect(3,-1.2,5,2.4); c.restore(); };
roundTable=function(c,cx,cy,r,chairs=4,off=Math.PI/4){ const cush=R()<.5?['#6a2a74','#8a2a2a','#2a4a7a','#3a6a3a'][ri(0,3)]:null;
  c.save(); c.translate(cx,cy); for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs; chair(c,Math.cos(a)*(r+16),Math.sin(a)*(r+16),0,0,cush); }
  r4Shadow(c,()=>{c.beginPath();c.arc(0,0,r,0,TAU);},6,12,9,.62); r7Legs(c,[[-r*.55,r*.7],[r*.42,r*.7]],11); r6RoundTop(c,r,30);
  for(let i=0;i<10;i++){ const a=i/10*TAU+.3; r4Nail(c,Math.cos(a)*(r-3.5),Math.sin(a)*(r-3.5)); }
  if(r>26){ r5Plate(c,-1,2,r*.28); r7Food(c,-1,2,r*.2,r*.13,[160,112,54],.4); r7CandleS(c,r*.22,-r*.3); } for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs+rnd(-.2,.2); r5Mug(c,Math.cos(a)*r*.68,Math.sin(a)*r*.68-3,4.4); } c.restore(); };

/* ---- divano e poltrona ---- */
sofa=function(c,o,W,H){ const f=R6FAB[o.pal||'rosso']||R6FAB.rosso, k=v=>f.map(x=>x*v);
  r4Shadow(c,()=>c.rect(-W/2,-H/2,W,H),6,10,8,.6); r7Legs(c,[[-W/2+1,H/2-4],[W/2-7,H/2-4]],8);
  r6Cloth(c,-W/2,-H/2,W,H,k(.7),{rad:7,th:3,fold:.25,shadow:false});
  const arm=11,n=W>70?Math.round((W-2*arm)/34):1,cw=(W-2*arm-2)/n; for(let i=0;i<n;i++)r6Cloth(c,-W/2+arm+1+i*cw,-H/2+13,cw-1,H-15,k(1.05),{rad:7,th:3,puff:3.5,fold:.3});
  r6Cloth(c,-W/2+1,-H/2-1,W-2,15,k(.92),{rad:6,th:5,fold:.5}); for(const sx of [-W/2,W/2-arm])r6Cloth(c,sx,-H/2+5,arm,H-6,k(1),{rad:5,th:5,fold:.35});
  };

/* ---- tappeti: lana consumata, bordo, frange ---- */
function r7Wool(c,w,h,rgb){ const s0=ri(1,600); const cv=bake(w,h,(x,y)=>clamp(.45+(vnoise(x*1.3,y*1.3,s0)-.5)*.5+(fbm(x*.08,y*.08,3,s0+1)-.5)*.5),
  (x,y)=>{ let col=rgb.slice(); col=rxC(col,[col[0]*.55,col[1]*.52,col[2]*.5],rxSm(.48,.72,fbm(x*.05,y*.05,4,s0+2))*[.3,.65,1][WEAR]); col=rxC(col,[150,128,100],rxSm(.58,.72,fbm(x*.04+40,y*.04,4,s0+3))*[.1,.4,.65][WEAR]);
    const q=((y*2|0)&1?7:-7)+(vnoise(x*2.2,y*2.2,s0+4)-.5)*34; return [col[0]+q,col[1]+q,col[2]+q]; },.8); c.drawImage(cv,-w/2,-h/2,w,h); }
function r7Rug(c,pal,W,H,round,torn){ const f=R6FAB[pal||'rosso']||R6FAB.rosso; const P=[];
  if(round){ for(let i=0;i<48;i++){ const a=i/48*TAU,r=W/2*(1+(torn&&(i===7||i===8||i===31)?-.09:rnd(-.012,.012))); P.push([Math.cos(a)*r,Math.sin(a)*r]); } }
  else { const Q=r5Rect(-W/2,-H/2,W,H,torn?1.3:.5); if(torn){ for(const p of Q){ if(p[0]>W/2-3&&p[1]<-H/2+22&&p[1]>-H/2+2)p[0]-=rnd(4,10); if(p[1]>H/2-3&&p[0]<-W/2+30&&p[0]>-W/2+6)p[1]-=rnd(3,9); } } P.push(...Q); }
  c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=3*K; c.shadowOffsetX=1.5*K; c.shadowOffsetY=2.4*K; c.fillStyle='#2a1410'; r4Poly(c,P); c.fill(); c.restore();
  c.save(); r4Poly(c,P); c.clip(); r7Wool(c,W+2,H+2,f);
  const band=(i,col,lw)=>{ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); if(round)c.arc(0,0,W/2-i,0,TAU); else c.rect(-W/2+i,-H/2+i,W-2*i,H-2*i); c.stroke(); };
  band(5,'rgba(24,10,8,.6)',3); band(9,'rgba(188,150,84,.7)',3.4); band(14,'rgba(24,10,8,.45)',1.2);
  const dia=(x,y,s,col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(x,y-s); c.lineTo(x+s,y); c.lineTo(x,y+s); c.lineTo(x-s,y); c.closePath(); c.fill(); };
  if(round){ for(let i=0;i<26;i++){ const a=i/26*TAU; dia(Math.cos(a)*(W/2-9),Math.sin(a)*(W/2-9),2.2,'rgba(40,18,12,.65)'); } for(let i=0;i<8;i++){ const a=i/8*TAU; dia(Math.cos(a)*W*.22,Math.sin(a)*W*.22,5,'rgba(188,150,84,.65)'); dia(Math.cos(a)*W*.22,Math.sin(a)*W*.22,2.4,'rgba(30,40,60,.7)'); } dia(0,0,12,'rgba(188,150,84,.65)'); dia(0,0,8,'rgba(30,40,60,.7)'); dia(0,0,4,'rgba(188,150,84,.7)'); }
  else { for(let x=-W/2+14;x<W/2-10;x+=7){ dia(x,-H/2+9,2,'rgba(40,18,12,.65)'); dia(x,H/2-9,2,'rgba(40,18,12,.65)'); } for(let y=-H/2+16;y<H/2-12;y+=7){ dia(-W/2+9,y,2,'rgba(40,18,12,.65)'); dia(W/2-9,y,2,'rgba(40,18,12,.65)'); }
    const m=Math.min(W,H); dia(0,0,m*.27,'rgba(188,150,84,.55)'); dia(0,0,m*.2,'rgba(30,40,60,.65)'); dia(0,0,m*.12,'rgba(150,60,40,.8)'); dia(0,0,m*.05,'rgba(196,166,104,.8)'); for(const sx of [-1,1])for(const sy of [-1,1])dia(sx*W*.3,sy*H*.27,m*.07,'rgba(188,150,84,.5)'); }
  for(let i=0;i<[1,4,8][WEAR];i++)r7Stain(c,rnd(-W/2,W/2),rnd(-H/2,H/2),rnd(6,16),'22,12,4',.45);
  for(let i=0;i<3;i++){ const y=rnd(-H/2,H/2); c.strokeStyle='rgba(0,0,0,.16)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-W/2,y); c.bezierCurveTo(-W/6,y+rnd(-6,6),W/6,y+rnd(-6,6),W/2,y+rnd(-4,4)); c.stroke(); c.strokeStyle='rgba(255,230,200,.1)'; c.lineWidth=1.4; c.stroke(); }
  c.restore();
  if(!round){ for(const s of [-1,1])for(let y=-H/2+2;y<H/2-1;y+=2.1){ if(torn&&R()<.25)continue; c.strokeStyle=`rgba(${rnd(160,196)|0},${rnd(142,170)|0},${rnd(104,130)|0},.9)`; c.lineWidth=.7; c.beginPath(); c.moveTo(s*W/2,y); c.quadraticCurveTo(s*(W/2+3),y+rnd(-1,1),s*(W/2+rnd(3,6)),y+rnd(-2,2)); c.stroke(); } }
  else { for(let i=0;i<110;i++){ const a=i/110*TAU,r0=W/2-.5; c.strokeStyle='rgba(178,156,116,.85)'; c.lineWidth=.6; c.beginPath(); c.moveTo(Math.cos(a)*r0,Math.sin(a)*r0); c.lineTo(Math.cos(a+rnd(-.02,.02))*(r0+rnd(2,4.5)),Math.sin(a+rnd(-.02,.02))*(r0+rnd(2,4.5))); c.stroke(); } } }

/* ---- sacchi, accampamento ---- */
function r7Sack(c,x,y,rx,ry,a){ c.save(); c.translate(x,y); c.rotate(a); const s0=ri(1,600);
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,2,rx,ry,0,0,TAU);},4,6,6,.62);
  const img=r4Relief(rx*2+8,ry*2+10,r6Res(),(px,py)=>{ const u=px+(fbm(px*.12,py*.12,3,s0)-.5)*5,v=py+(fbm(px*.12+5,py*.12,3,s0+1)-.5)*4; const w=rx*(v<-ry*.6?Math.max(.24,1+(v+ry*.6)/(ry*.55)):1)*(v<-ry*.86?1.7:1); const d=(u/w)**2+(v/ry)**4; if(d>=1)return null;
      let z=Math.pow(1-d,.45)*7; const neck=Math.max(0,1-Math.abs(v+ry*.7)/3); z-=neck*3; z+=(fbm(px*.16+py*.07,py*.07,3,s0+2)-.5)*4+Math.max(0,1-Math.abs(fbm(Math.atan2(px,py+ry)*4,py*.04,2,s0+3)-.5)*9)*(v<0?1.8:.4); return z; },
    (px,py,z,g)=>{ let col=rxC([124,102,66],[168,146,102],fbm(px*.09,py*.09,3,s0+4)*1.7-.35); col=rxC(col,[82,64,38],rxSm(.52,.72,fbm(px*.13+30,py*.13,4,s0+5))*.7); const q=((px*1.7|0)%2?9:-9)+((py*1.7|0)%2?7:-7)+(g-.5)*20; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-rx-4,-ry-5,rx*2+8,ry*2+10);
  c.strokeStyle='#3c2a12'; c.lineWidth=1.8; c.beginPath(); c.moveTo(-rx*.32,-ry*.68); c.quadraticCurveTo(0,-ry*.62,rx*.32,-ry*.7); c.stroke(); c.lineWidth=.8; c.beginPath(); c.moveTo(rx*.2,-ry*.68); c.quadraticCurveTo(rx*.7,-ry*.5,rx*.6,-ry*.2); c.stroke(); c.restore(); }
sacks=function(c,cx,cy,n=3){ for(let i=0;i<n;i++)r7Sack(c,cx+(i-(n-1)/2)*24+rnd(-2,2),cy+rnd(-4,4),rnd(12,13.5),rnd(16,18),rnd(-.4,.4)); for(let i=0;i<22;i++){ c.fillStyle=R()<.5?'#a88a4a':'#c2a665'; c.beginPath(); c.ellipse(cx+rnd(-8,20),cy+rnd(14,22),1.3,.8,rnd(0,3),0,TAU); c.fill(); } };
hayBale=function(c){ const W=64,H=40; r4Shadow(c,()=>c.rect(-W/2,-H/2,W,H),6,10,8,.6);
  const P=r5Rect(-W/2,-H/2,W,H,1.8); r4Side(c,P,6,24); c.fillStyle='#7a5e2a'; r4Poly(c,P); c.fill();
  const blades=(n,y0,y1,l0,l1)=>{ for(let i=0;i<n;i++){ const x=rnd(-W/2-2,W/2-5),y=rnd(y0,y1),l=rnd(4,13); c.strokeStyle='rgba(26,17,4,.5)'; c.lineWidth=.9; c.beginPath(); c.moveTo(x+.6,y+.8); c.lineTo(x+l+.6,y+rnd(-2,2)+.8); c.stroke(); c.strokeStyle=`hsl(${rnd(34,46)},${rnd(32,52)}%,${rnd(l0,l1)}%)`; c.lineWidth=rnd(.4,.9); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+l/2,y+rnd(-2,2),x+l,y+rnd(-2.5,2.5)); c.stroke(); } };
  blades(520,-H/2,H/2,30,60); blades(110,H/2,H/2+6,18,34);
  for(const x of [-W/4,W/4]){ c.strokeStyle='#33220c'; c.lineWidth=2; c.beginPath(); c.moveTo(x,-H/2); c.quadraticCurveTo(x+2,0,x,H/2+6); c.stroke(); c.strokeStyle='rgba(200,170,110,.55)'; c.lineWidth=.6; c.beginPath(); c.moveTo(x-.6,-H/2); c.quadraticCurveTo(x+1.4,0,x-.6,H/2); c.stroke(); } };
troughSprite=function(c,o){ const L=(o.len||2)*48; r4Shadow(c,()=>c.rect(-L/2,-14,L,28),5,9,7,.6); r7Legs(c,[[-L/2+3,12],[L/2-9,12]],7);
  r4Side(c,r5Rect(-L/2,-14,L,28,.4),5,24); c.fillStyle='#1c1007'; c.fillRect(-L/2,-14,L,28);
  c.save(); c.beginPath(); c.rect(-L/2+5,-9,L-10,18); c.clip(); for(let i=0;i<L*5;i++){ const x=-L/2+rnd(0,L),y=rnd(-10,10),a=rnd(0,TAU),l=rnd(3,10); c.strokeStyle=`hsl(${rnd(34,46)},${rnd(30,50)}%,${rnd(18,50)}%)`; c.lineWidth=rnd(.4,.9); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l*.5); c.stroke(); } const g=c.createLinearGradient(0,-9,0,9); g.addColorStop(0,'rgba(0,0,0,.65)'); g.addColorStop(.4,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(-L/2,-9,L,18); c.restore();
  r5Plank(c,-L/2,-14,L,6,31,{z:0,sb:2,sy:2}); r5Plank(c,-L/2,8,L,6,31,{z:2,sb:2,sy:3}); for(const x of [-L/2,L/2-6])r5Plank(c,x,-14,6,28,28,{z:1,sb:2,sy:2}); for(const x of [-L/2+3,L/2-3])for(const y of [-11,11])r4Nail(c,x,y); };
tentSprite=function(c,o){ const w=84,h=104; const f=o.pal==='rosso'?[118,48,40]:o.pal==='blu'?[66,82,112]:o.pal==='verde'?[84,96,58]:[156,138,104]; const s0=ri(1,600);
  // picchetti e corde
  for(const [x,y,px,py] of [[-w/2+4,-h/2+10,-w/2-13,-h/2-4],[w/2-4,-h/2+10,w/2+13,-h/2-4],[-w/2+4,h/2-10,-w/2-13,h/2+5],[w/2-4,h/2-10,w/2+13,h/2+5],[0,-h/2,0,-h/2-15],[0,h/2,0,h/2+16]]){ c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(x+3,y+5); c.lineTo(px,py+1); c.stroke(); c.strokeStyle='#8a734a'; c.lineWidth=.9; c.beginPath(); c.moveTo(x,y); c.lineTo(px,py); c.stroke(); r5Post(c,px,py-1,2,3); }
  r4Shadow(c,()=>c.rect(-w/2,-h/2,w,h),11,15,12,.58);
  const sag=y=>Math.sin((y/h+.5)*Math.PI*3)*1.8;
  const img=r4Relief(w+8,h+4,Math.min(7,K*2.2),(x,y)=>{ const ww=w/2+sag(y)*.9; if(Math.abs(x)>ww||Math.abs(y)>h/2)return null; const t=1-Math.abs(x)/ww;
      return t*24-Math.sin(t*Math.PI)*(2.4+sag(y))+Math.max(0,1-Math.abs(fbm(x*.02,y*.07+Math.abs(x)*.015,2,s0)-.5)*8)*.6+(fbm(x*.2,y*.2,3,s0+1)-.5)*.6; },
    (x,y,z,g)=>{ let col=f.slice(); col=rxC(col,[col[0]*.62,col[1]*.58,col[2]*.52],rxSm(.48,.72,fbm(x*.045,y*.045,4,s0+2))*.75); col=rxC(col,[70,62,42],rxSm(22,44,Math.abs(x))*.28);
      const seam=Math.abs((y+h/2)%26-13)<.45?-30:0; const q=seam+(((x*1.8|0)+(y*1.8|0))&1?5:-5)+(g-.5)*18; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-w/2-4,-h/2-2,w+8,h+4);
  if(WEAR>0){ r6Patch(c,12,14,13,[96,78,50]); if(WEAR===2)r6Patch(c,-30,-28,11,[78,66,44]); }
  r5Plank(c,-2,-h/2-6,4,h+12,28,{z:2,sy:3,j:.3}); for(const y of [-h/2-5,h/2+5]){ r5Post(c,0,y-2,3.2,4); } };

/* ---- piccoli oggetti ---- */
function r7Steps(c,x,y,w,h){ r4Shadow(c,()=>c.rect(x,y,w,h),4,6,6,.55); const n=4,sw=w/n;
  for(let i=0;i<n;i++){ const X=x+i*sw; c.fillStyle='#17120d'; c.fillRect(X,y,sw,h); const cut=y+h*rnd(.35,.65);
    r5Stone(c,X+.2,y+.2,sw-.4,cut-y-.4,22+i*11,{j:.5}); r5Stone(c,X+.2,cut+.2,sw-.4,y+h-cut-.4,22+i*11,{j:.5});
    if(i){ const g=c.createLinearGradient(X,0,X+6,0); g.addColorStop(0,'rgba(0,0,0,.8)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(X,y,6,h); c.fillStyle='rgba(250,238,210,.5)'; c.fillRect(X-1.2,y+.5,1.2,h-1); } } }
function r7Torch(c){ r6Glow(c,0,0,17,17); r4Shadow(c,()=>{c.beginPath();c.arc(0,0,6,0,TAU);},3,4,5,.7); c.fillStyle='#262220'; c.beginPath(); c.arc(0,0,6.5,0,TAU); c.fill(); r4Speck(c,-5,-5,10,10,30,['rgba(140,76,36,.8)','rgba(190,180,164,.5)']); c.fillStyle='#4a2c14'; c.beginPath(); c.arc(0,0,3.6,0,TAU); c.fill(); r6Fire(c,0,1.5,8); }
function r7Potions(c){ c.scale(1.5,1.5); [[-14,-8,[116,40,52],7],[6,-11,[42,82,100],6],[16,6,[58,90,40],7],[-7,9,[132,102,36],5.6]].forEach(([x,y,col,r])=>r4Bottle(c,x,y,r,col)); }
function r7Books(c){ [[0,6,44,30,[92,36,30]],[2,0,40,28,[42,56,82]],[-2,-5,36,26,[50,68,42]],[3,-9,32,22,[124,90,44]]].forEach(([x,y,w,h,col])=>{ c.save(); c.translate(x,y); c.rotate(rnd(-.3,.3));
    r4Shadow(c,()=>c.rect(-w/2,-h/2,w,h),3,5,5,.55); c.fillStyle='#c2b18a'; c.fillRect(-w/2+2,-h/2+2,w-2,h-1); for(let py=h/2-3;py<h/2+1;py+=.8){ c.strokeStyle='rgba(90,70,40,.55)'; c.lineWidth=.3; c.beginPath(); c.moveTo(-w/2+3,py); c.lineTo(w/2-1,py); c.stroke(); }
    r6Cloth(c,-w/2,-h/2,w,h-3,col,{rad:2,th:1.6,fold:.1,shadow:false}); c.fillStyle='rgba(0,0,0,.28)'; c.fillRect(-w/2+3.4,-h/2,1.1,h-3); c.strokeStyle='rgba(194,160,90,.65)'; c.lineWidth=.8; c.strokeRect(-w/2+6,-h/2+3,w-10,h-9); for(const [px,py] of [[w/2-3,-h/2+3],[w/2-3,h/2-6]]){ c.fillStyle='#9c7c40'; c.beginPath(); c.arc(px,py,1.6,0,TAU); c.fill(); } c.restore(); }); }
function r7Web(c){ const R0=34; c.save(); c.beginPath(); c.moveTo(-R0,-R0); c.lineTo(R0,-R0); c.lineTo(-R0,R0); c.closePath(); c.clip();
  const g=c.createRadialGradient(-R0,-R0,0,-R0,-R0,R0*1.5); g.addColorStop(0,'rgba(200,200,190,.32)'); g.addColorStop(1,'rgba(200,200,190,0)'); c.fillStyle=g; c.fillRect(-R0,-R0,2*R0,2*R0);
  const spokes=[]; for(let i=0;i<=7;i++){ const a=i/7*Math.PI/2+(i%7?rnd(-.07,.07):0),l=R0*rnd(1.3,1.9); spokes.push([a,l]); c.strokeStyle=`rgba(232,232,224,${rnd(.45,.75)})`; c.lineWidth=rnd(.3,.65); c.beginPath(); c.moveTo(-R0,-R0); c.quadraticCurveTo(-R0+Math.cos(a)*l*.5+rnd(-2,2),-R0+Math.sin(a)*l*.5+rnd(-2,2),-R0+Math.cos(a)*l,-R0+Math.sin(a)*l); c.stroke(); }
  for(let q=7;q<R0*1.6;q+=rnd(3.5,6)){ for(let i=0;i<7;i++){ if(R()<.14)continue; const a=spokes[i][0],b=spokes[i+1][0],r=q*rnd(.92,1.08); c.strokeStyle=`rgba(232,232,224,${rnd(.28,.6)})`; c.lineWidth=rnd(.2,.45); c.beginPath(); c.moveTo(-R0+Math.cos(a)*r,-R0+Math.sin(a)*r); c.quadraticCurveTo(-R0+Math.cos((a+b)/2)*r*.86,-R0+Math.sin((a+b)/2)*r*.86,-R0+Math.cos(b)*r,-R0+Math.sin(b)*r); c.stroke(); } }
  r4Speck(c,-R0,-R0,R0*1.1,R0*1.1,30,['rgba(60,48,32,.6)','rgba(240,240,232,.6)']); c.restore(); }

r6Set('tavolo_tondo',c=>roundTable(c,0,0,34,4),12); r6Set('tavolo_studio',(c,o)=>woodTable(c,(o.len||2)*48,50,'studio'),12); r6Set('tavolo_alchimista',(c,o)=>woodTable(c,(o.len||2)*48,50,'alchimia'),12);
r6Set('scrivania',deskDraw,12); r6Set('tavolo_cibo',foodTable,12);
r6Set('divano',(c,o)=>sofa(c,o,112,46),10); r6Set('poltrona',(c,o)=>sofa(c,o,46,46),10);
r6Set('tappeto',(c,o)=>r7Rug(c,o.pal,128,88,false,false),10); r6Set('tappeto_strappato',(c,o)=>r7Rug(c,o.pal,104,76,false,true),10); r6Set('tappeto_tondo',(c,o)=>r7Rug(c,o.pal,88,88,true,true),8);
r6Set('sacchi',c=>sacks(c,0,0,3),10); r6Set('fieno',hayBale,12); r6Set('mangiatoia',troughSprite,10); r6Set('tenda',tentSprite,18);
r6Set('scalini',c=>r7Steps(c,-24,-24,48,48),4); r6Set('boccale',c=>r5Mug(c,0,-2,5),6); r6Set('piatto',c=>{ r5Plate(c,0,0,12); r7Food(c,0,0,6,4,[150,100,48],.4); },4);
r6Set('libro',c=>r7OpenBook(c,0,0,12,16,0),8); r6Set('candela',c=>r7CandleS(c,0,0),24); r6Set('torcia',r7Torch,6);
r6Set('pozioni',r7Potions,8); r6Set('pila_libri',r7Books,8); r6Set('ragnatela',r7Web,0);

function board_oggetti5(){ return r6Board(600,440,[
  ['tavolo_tondo',75,90,'Tavolo tondo',170],['tavolo_cibo',215,85,'Tavolo imbandito',170],['tavolo_studio',350,85,'Studio',170,{len:2}],['tavolo_alchimista',500,85,'Alchimista',170,{len:2}],
  ['scrivania',75,235,'Scrivania',300],['tappeto',220,235,'Tappeto',315,{seed:9},1.15],['tappeto_strappato',380,235,'Tappeto strappato',315,{pal:'blu'},1.15],['tappeto_tondo',520,235,'Tappeto tondo',315,{pal:'verde'},1.15],
  ['divano',100,375,'Divano',425,{pal:'verde'}],['poltrona',225,375,'Poltrona',425]]); }
function board_oggetti6(){ return r6Board(600,360,[
  ['tenda',85,95,'Tenda',190],['fieno',210,90,'Balla di fieno',140],['mangiatoia',340,90,'Mangiatoia',140,{len:2}],['sacchi',490,90,'Sacchi',140],
  ['scalini',230,200,'Scalini',250],['pozioni',320,200,'Pozioni',250],['pila_libri',405,200,'Pila di libri',250],['ragnatela',500,195,'Ragnatela',250],
  ['boccale',60,305,'Boccale',340,null,2.2],['piatto',140,305,'Piatto',340,null,2.2],['libro',225,305,'Libro',340,null,2.2],['candela',320,305,'Candela',340,null,2.2],['torcia',420,305,'Torcia',340,null,2.2]]); }
