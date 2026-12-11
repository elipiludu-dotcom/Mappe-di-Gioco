/* Ultimi oggetti: porta segreta, finestra, arco, botola, macerie, colonna caduta, croce, canneto, pozzo, fontana, cristalli, chiocciola */
const r12Sh=(c,x,y,w,h,dx=4,dy=6,a=.6)=>r4Shadow(c,()=>c.rect(x,y,w,h),dx,dy,6,a);
const r12Poly=(x,y,rx,ry,n,j=.3,a0)=>{ const P=[],o=a0??rnd(0,TAU); for(let i=0;i<n;i++){ const a=o+i/n*TAU+rnd(-.25,.25),k=1+rnd(-j,j*.6); P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]); } return P; };

/* ---- porta segreta: finto muro, con le fessure e la S incisa ---- */
function r12Wallpiece(c,len,T){ const P=[]; let x=-len/2; while(x<len/2-1){ let w=rnd(13,21); if(len/2-x-w<9)w=len/2-x; P.push(B9(x+w/2,0,w-.7,T-.4,{h:7,bev:2.4,r:1.5,m:R()<.3?'s2':(R()<.25?'s3':'s')})); x+=w; } c.fillStyle='#1c1610'; c.fillRect(-len/2,-T/2,len,T); r9Carve(c,len+2,T+2,P,{res:8}); }
function r12Secret(c,o){ const len=dLen(o.len||44),T=Math.min(o.T||19,20); if(o.flip)c.scale(1,-1);
  const S_=()=>{ const L=[]; for(let i=0;i<=40;i++){ const t=i/40; L.push([Math.sin(t*Math.PI*2.05+.35)*3.6*(1-.1*t)*-1+0,(t-.5)*12.5]); } return [L]; };
  if(o.open){ r5Threshold(c,len,T,true); c.save(); c.translate(-len/2+3,0); c.rotate(-1.35); c.translate((len-6)/2,0); r12Sh(c,-(len-6)/2,-T/2,len-6,T,5,8); r12Wallpiece(c,len-6,T-2); r11Carve(c,S_(),1.5); c.restore();
    c.strokeStyle='rgba(226,208,170,.4)'; c.lineWidth=1; c.beginPath(); c.arc(-len/2+3,0,len-8,-1.3,-.05); c.stroke(); }
  else { r12Wallpiece(c,len,T); r11Carve(c,S_(),1.5); c.strokeStyle='rgba(6,4,2,.95)'; c.lineWidth=1.2; for(const s of [-1,1]){ c.beginPath(); c.moveTo(s*(len/2-1),-T/2); c.lineTo(s*(len/2-1.8),0); c.lineTo(s*(len/2-1),T/2); c.stroke(); }
    c.strokeStyle='rgba(230,214,178,.35)'; c.lineWidth=.7; for(let i=0;i<3;i++){ c.beginPath(); c.arc(-len/2+2,0,len-6-i*3.5,.34,.62); c.stroke(); } } }

/* ---- finestra: davanzale, strombo, vetro piombato ---- */
function r12Window(c,o){ const len=o.len||30,T=Math.min(o.T||19,20); if(o.flip)c.scale(1,-1);
  c.fillStyle='#150f0a'; c.fillRect(-len/2,-T/2,len,T);
  r9Carve(c,len+4,T+4,[B9(0,T/2-3.4,len,6.8,{h:6,bev:2,m:'s3'}),B9(0,-T/2+2.2,len,4.4,{h:4,bev:1.6,m:'s'})],{res:9});
  const gy=-T/2+5.4,gh=6.6; const g=c.createLinearGradient(-len/2,gy,len/2,gy+gh); g.addColorStop(0,'#38505a'); g.addColorStop(.35,'#8fa9ae'); g.addColorStop(.5,'#4d666e'); g.addColorStop(1,'#1f2f36'); c.fillStyle=g; c.fillRect(-len/2+3,gy,len-6,gh);
  c.save(); c.beginPath(); c.rect(-len/2+3,gy,len-6,gh); c.clip(); c.strokeStyle='rgba(18,16,14,.9)'; c.lineWidth=.7; for(let x=-len;x<len;x+=4.6){ c.beginPath(); c.moveTo(x,gy); c.lineTo(x+gh,gy+gh); c.moveTo(x+gh,gy); c.lineTo(x,gy+gh); c.stroke(); } c.restore();
  r5Plank(c,-len/2+2,gy-1.6,len-4,2.2,30,{z:1}); r5Plank(c,-len/2+2,gy+gh-.4,len-4,2.2,34,{z:1}); r5Plank(c,-1.3,gy-1,2.6,gh+2,32,{z:1});
  r9Carve(c,len+12,T+6,[B9(-len/2-1,0,6,T+1,{h:9,bev:2.4,r:1.5}),B9(len/2+1,0,6,T+1,{h:9,bev:2.4,r:1.5,m:'s2'})],{res:9}); }

/* ---- arco aperto: soglia, pilastri sagomati, ombra della volta ---- */
function r12Arch(c,o){ const len=dLen(o.len||44),T=Math.min(o.T||21,22); r5Threshold(c,len,T,true);
  const g=c.createLinearGradient(0,-T/2,0,T/2); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.5,'rgba(0,0,0,.34)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(-len/2,-T/2,len,T);
  for(const s of [-1,1]){ const x=s*(len/2+T*.42); r12Sh(c,x-T*.46,-T*.62,T*.92,T*1.24,5,8,.65);
    r9Carve(c,len+T*3,T*2,[B9(x,0,T*.95,T*1.3,{h:7,bev:2,r:2,m:'s2'}),B9(x,0,T*.74,T*1.02,{z:5,h:7,bev:2.6,r:2,m:'s3'}),B9(x-s*T*.45,0,T*.26,T*.8,{z:3,h:7,bev:2,r:1})],{res:8});
    r9Cracks(c,x-5,-8,10,16,[0,1,3][WEAR]); } }

/* ---- botola ---- */
function r12Frame(c,W){ r9Carve(c,W+6,W+6,[B9(0,0,W,W,{h:5,bev:2,r:2,m:'s'}),B9(0,0,W-12,W-12,{h:5,bev:1,neg:true,m:'dark'})],{res:8}); }
function r12Lid(c,w,h){ let x=-w/2; while(x<w/2-1){ let q=rnd(7.5,10); if(w/2-x-q<6)q=w/2-x; r5Plank(c,x+.2,-h/2,q-.4,h,30,{z:2}); x+=q; }
  for(const y of [-h/2+4,h/2-8]){ r5Iron(c,-w/2+.5,y,w-1,4,true); } }
function r12Ring(c,x,y){ r8Metal(c,x-3,y-5,6,4,R8IRON,1.5,false); for(const [col,lw,d] of [['rgba(0,0,0,.6)',2.4,2],['#46403a',2.2,0],['rgba(230,224,214,.6)',.7,-.5]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.arc(x+d,y+d,4.2,0,TAU); c.stroke(); } }
function r12Hatch(c,o){ const W=42,I=30;
  if(!o.open){ r12Sh(c,-W/2,-W/2,W,W,2,3,.5); r12Frame(c,W); r12Lid(c,I+1,I+1); r12Ring(c,0,3); return; }
  c.translate(0,10); r12Sh(c,-W/2,-W/2,W,W,2,3,.5); r12Frame(c,W); const g=c.createLinearGradient(0,-I/2,0,I/2); g.addColorStop(0,'#000'); g.addColorStop(1,'#1b140d'); c.fillStyle=g; c.fillRect(-I/2,-I/2,I,I);
  for(let i=0;i<4;i++){ c.globalAlpha=.95-i*.22; r5Plank(c,-8,I/2-6-i*7,16,2.8,36-i*7,{z:1}); } c.globalAlpha=1; for(const x of [-9,7]){ const lg=c.createLinearGradient(0,I/2,0,-I/2); lg.addColorStop(0,'#6a4a28'); lg.addColorStop(1,'rgba(20,12,6,0)'); c.fillStyle=lg; c.fillRect(x,-I/2,2.4,I); }
  c.save(); c.translate(0,-W/2-11); c.scale(1,.68); r12Sh(c,-I/2,-I/2,I,I+4,6,10,.65); r12Lid(c,I+1,I+1); r12Ring(c,0,-4); c.restore(); r5Iron(c,-11,-W/2+1,5,5,true); r5Iron(c,6,-W/2+1,5,5,true); }

/* ---- macerie: conci spezzati, schegge, polvere e una trave ---- */
function r12Rubble(c){ r7Stain(c,0,0,36,'150,138,116',.5); r4Speck(c,-34,-30,68,60,420,['rgba(176,164,140,.7)','rgba(60,52,40,.7)','rgba(120,110,92,.8)']);
  c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=4*K; c.shadowOffsetX=3*K; c.shadowOffsetY=5*K;
  const low=[]; for(let i=0;i<22;i++){ const a=rnd(0,TAU),d=rnd(12,30); low.push(P9(r12Poly(Math.cos(a)*d,Math.sin(a)*d*.85,rnd(2.5,6),rnd(2,5),5),{h:rnd(2.5,5),bev:1.6,m:R()<.4?'s2':'s'})); } r9Carve(c,80,74,low,{res:7}); c.restore();
  c.save(); c.translate(-3,6); c.rotate(-.5); r12Sh(c,-22,-3,44,7,4,6); r5Plank(c,-23,-3.5,46,7,24,{z:3,j:1.6}); c.restore();
  const big=(P)=>{ c.save(); c.shadowColor='rgba(0,0,0,.65)'; c.shadowBlur=4*K; c.shadowOffsetX=4*K; c.shadowOffsetY=6*K; r9Carve(c,80,74,P,{res:8}); c.restore(); };
  big([B9(-11,-7,17,11,{a:.35,h:8,bev:2,m:'s3'}),P9(r12Poly(9,-9,11,9,6),{h:9,bev:2.5,m:'s'}),P9(r12Poly(14,10,9,8,5),{h:7,bev:2,m:'s2'})]);
  big([B9(2,4,15,10,{a:-.7,z:3,h:9,bev:2,m:'s'}),P9(r12Poly(-15,12,8,7,5),{h:7,bev:2,m:'s3'}),P9(r12Poly(0,-3,7,6,5),{z:6,h:7,bev:2,m:'s2'})]);
  r9Cracks(c,-16,-14,30,26,[1,2,4][WEAR]); for(let i=0;i<14;i++){ const a=rnd(0,TAU),d=rnd(8,34); c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K; c.fillStyle=`hsl(34,${rnd(8,14)|0}%,${rnd(34,56)|0}%)`; r4Poly(c,r12Poly(Math.cos(a)*d,Math.sin(a)*d*.85,rnd(1,2.6),rnd(1,2.2),5)); c.fill(); c.restore(); } }

/* ---- colonna caduta: rocchi scanalati e capitello ---- */
function r12Drum(c,L,r){ const s0=ri(1,600); const img=r4Relief(r*2+4,L+6,Math.min(8,r6Res()),(x,y)=>{ const u=x/r; if(Math.abs(u)>=1)return null; const e=(fbm(x*.18,s0*.1+(y>0?9:0),4,s0)-.5)*6; if(Math.abs(y)>L/2+e)return null;
      const ang=Math.asin(u); const fl=Math.abs(Math.sin(ang*7)); return Math.sqrt(1-u*u)*r*.9+fl*1.5-1+(fbm(x*.25,y*.25,4,s0+1)-.5)*1.4; },
    (x,y,z,g)=>{ let col=rxC([132,122,104],[196,187,164],clamp(fbm(x*.07,y*.07,4,s0+2)*2-.45)); col=rxC(col,[84,72,52],rxSm(.54,.74,fbm(x*.13+20,y*.13,4,s0+3))*[.25,.6,.85][WEAR]); col=rxC(col,[74,90,42],rxSm(.6,.72,fbm(x*.09+50,y*.09,5,s0+4))*[0,.55,.95][WEAR]); const q=(g-.5)*24; return [col[0]+q,col[1]+q,col[2]+q]; });
  r4Shadow(c,()=>rr(c,-r,-L/2,2*r,L,4),7,9,8,.65); c.drawImage(img,-r-2,-L/2-3,r*2+4,L+6); }
function r12Fallen(c){ const d=[[-1,-38,26,.05],[1,-8,29,-.06],[-3,23,27,.11]]; r7Stain(c,0,10,30,'150,138,116',.35);
  for(const [x,y,L,a] of d){ c.save(); c.translate(x,y); c.rotate(a); r12Drum(c,L,12.5); c.restore(); }
  r12Sh(c,-15,41,30,18,6,8); c.save(); c.translate(1,50); c.rotate(.22); r9Carve(c,44,32,[B9(0,3,34,12,{h:9,bev:2,r:1.5,m:'s3'}),E9(0,-4,14,8,{h:9,m:'s'}),E9(-11,-3,5,5,{z:4,h:6,m:'s2'}),E9(11,-3,5,5,{z:4,h:6,m:'s2'})],{res:8}); r9Cracks(c,-12,-6,24,14,[1,2,4][WEAR]); c.restore();
  for(let i=0;i<18;i++){ c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K; c.fillStyle=`hsl(38,${rnd(10,18)|0}%,${rnd(40,62)|0}%)`; const y=[-23,8,38][i%3]+rnd(-3,3); r4Poly(c,r12Poly(rnd(-18,18),y,rnd(1.2,3),rnd(1,2.4),5)); c.fill(); c.restore(); } }

/* ---- croce tombale: tumulo di terra e croce di pietra ---- */
function r12Cross(c){ c.save(); r4Shadow(c,()=>{c.beginPath();c.ellipse(0,9,14,24,0,0,TAU);},3,5,6,.5); r9Carve(c,40,60,[E9(0,9,14,24,{h:6,m:'dirt'}),E9(0,6,9,17,{z:2,h:7,m:'dirt'})],{res:7}); c.restore();
  for(let i=0;i<16;i++){ const a=rnd(0,TAU); c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowOffsetX=1.4*K; c.shadowOffsetY=2*K; c.fillStyle=`hsl(34,9%,${rnd(36,58)|0}%)`; r4Poly(c,r12Poly(Math.cos(a)*14,9+Math.sin(a)*23,rnd(1.4,2.8),rnd(1.2,2.2),6)); c.fill(); c.restore(); }
  c.lineCap='round'; for(let i=0;i<[8,34,80][WEAR];i++){ const x=rnd(-14,14),y=rnd(-8,32); c.strokeStyle=`hsl(${rnd(60,95)|0},${rnd(25,40)|0}%,${rnd(24,42)|0}%)`; c.lineWidth=.7; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+rnd(-2,2),y-3,x+rnd(-4,4),y-rnd(3,6)); c.stroke(); }
  const P=[[-4,-34],[4,-34],[4,-23],[13,-23],[13,-15],[4,-15],[4,3],[-4,3],[-4,-15],[-13,-15],[-13,-23],[-4,-23]];
  r4Shadow(c,()=>{ c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0]+3,p[1]+6):c.moveTo(p[0]+3,p[1]+6)); c.closePath(); },7,9,5,.6);
  for(let t=2.4;t>0;t-=.4){ c.fillStyle=`rgb(${96-t*14|0},${88-t*13|0},${74-t*11|0})`; r4Poly(c,P.map(([x,y])=>[x+t*.5,y+t])); c.fill(); }
  r9Carve(c,34,80,[P9(P,{h:6,bev:2.2,m:'s3'}),E9(0,-19,4,4,{z:5,h:2.6,m:'s'}),B9(0,5,15,7,{h:6,bev:2,m:'s2'})],{res:9}); r9Cracks(c,-4,-30,8,26,[0,2,4][WEAR]); }

/* ---- canneto: ciuffi di canne, tife e acqua ferma ---- */
function r12Leaf(c,x,y,a,len,w,hue,sat,l){ const bend=rnd(-.35,.35),mx=x+Math.cos(a)*len*.55,my=y+Math.sin(a)*len*.55,ex=x+Math.cos(a+bend)*len,ey=y+Math.sin(a+bend)*len,nx=-Math.sin(a)*w,ny=Math.cos(a)*w;
  c.fillStyle=`hsl(${hue},${sat}%,${l}%)`; c.beginPath(); c.moveTo(x+nx*.6,y+ny*.6); c.quadraticCurveTo(mx+nx,my+ny,ex,ey); c.quadraticCurveTo(mx-nx,my-ny,x-nx*.6,y-ny*.6); c.closePath(); c.fill();
  c.strokeStyle=`hsla(${hue},${sat}%,${l+20}%,.55)`; c.lineWidth=.35; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(mx,my,ex,ey); c.stroke(); }
function r12Reeds(c){ r7Stain(c,0,0,33,'20,34,30',.7);
  const T=[[0,0],[-13,-9],[12,-11],[-11,12],[13,10],[1,-17],[0,17]];
  for(const [x,y] of T){ r7Stain(c,x+3,y+5,13,'0,0,0',.45); c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=2*K; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K;
    for(let i=0;i<26;i++){ const dry=R()<[.12,.25,.55][WEAR]; r12Leaf(c,x+rnd(-3,3),y+rnd(-3,3),rnd(0,TAU),rnd(7,19),rnd(.7,1.5),dry?rnd(38,48)|0:rnd(68,94)|0,dry?rnd(28,40)|0:rnd(28,42)|0,(i/26*20+16)|0); } c.restore(); }
  for(let i=0;i<6;i++){ const [x,y]=T[i%T.length],a=rnd(0,TAU),d=rnd(8,15),ex=x+Math.cos(a)*d,ey=y+Math.sin(a)*d; c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=2*K; c.shadowOffsetX=4*K; c.shadowOffsetY=6*K; c.strokeStyle='#7d7a42'; c.lineWidth=.9; c.beginPath(); c.moveTo(x,y); c.lineTo(ex,ey); c.stroke();
      c.translate(ex,ey); c.rotate(a); const g=c.createLinearGradient(0,-2.2,0,2.2); g.addColorStop(0,'#8a5c30'); g.addColorStop(.45,'#5a3518'); g.addColorStop(1,'#241206'); c.fillStyle=g; rr(c,-1,-2.1,9.5,4.2,2.1); c.fill(); c.shadowColor='transparent'; r4Speck(c,0,-1.5,8,3,14,['rgba(200,150,90,.6)','rgba(20,8,2,.6)']); c.strokeStyle='#a89a62'; c.lineWidth=.6; c.beginPath(); c.moveTo(8.5,0); c.lineTo(12,0); c.stroke(); c.restore(); } }

/* ---- pietre di contorno ---- */
function r12Paving(c,r0,r1,n){ const a0=rnd(0,TAU); c.save(); c.shadowColor='rgba(0,0,0,.45)'; c.shadowBlur=2*K; c.shadowOffsetX=1*K; c.shadowOffsetY=2*K; const P=[]; for(let i=0;i<n;i++){ const a=a0+i/n*TAU,b=a+TAU/n-.05,B=r1+rnd(-3,2.5); P.push(P9([[Math.cos(a)*r0,Math.sin(a)*r0],[Math.cos(a)*B,Math.sin(a)*B],[Math.cos((a+b)/2)*(B+rnd(-1,2)),Math.sin((a+b)/2)*(B+rnd(-1,2))],[Math.cos(b)*B,Math.sin(b)*B],[Math.cos(b)*r0,Math.sin(b)*r0]],{h:2.6,bev:1.4,m:R()<.45?'s2':'s'})); } r9Carve(c,r1*2+10,r1*2+10,P,{res:6}); c.restore();
  r4Speck(c,-r1,-r1,r1*2,r1*2,[0,60,200][WEAR],['rgba(70,90,40,.8)','rgba(40,52,22,.8)']); }
function r12Well(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,33,0,TAU);},8,12,10,.65); r10Hole(c,23,'#0a222c');
  const w=c.createRadialGradient(3,5,1,3,5,14); w.addColorStop(0,'rgba(90,150,160,.55)'); w.addColorStop(1,'rgba(20,50,60,0)'); c.fillStyle=w; c.beginPath(); c.arc(0,0,19,0,TAU); c.fill(); c.strokeStyle='rgba(190,230,235,.6)'; c.lineWidth=.7; c.beginPath(); c.arc(4,6,7,.3,1.5); c.stroke();
  r10Ring(c,21,34,12,{h:11}); r9Cracks(c,-32,-32,64,64,[0,3,7][WEAR]);
  for(const s of [-1,1]){ r5Post(c,s*31,-3,5.4,9); } r12Sh(c,-31,-6,62,7,8,13,.55); const g=c.createLinearGradient(0,-8,0,2); g.addColorStop(0,'#8a603a'); g.addColorStop(.4,'#5c3c20'); g.addColorStop(1,'#26170a'); c.fillStyle=g; rr(c,-34,-8,68,9,4); c.fill(); r4Speck(c,-33,-7,66,7,120,['rgba(20,10,2,.6)','rgba(190,150,100,.45)']);
  for(let x=-10;x<9;x+=1.8){ c.strokeStyle='#4c3c22'; c.lineWidth=1.8; c.beginPath(); c.moveTo(x,-8.4); c.lineTo(x+1.2,1.4); c.stroke(); c.strokeStyle='#c2a874'; c.lineWidth=.9; c.stroke(); }
  for(const x of [-27,25])r5Iron(c,x,-8.5,3,10,false); r8Metal(c,34,-5,8,3,R8IRON,1.2,true); r8Metal(c,40,-5,3,10,R8IRON,1.2,true);
  c.strokeStyle='#b49a66'; c.lineWidth=1.2; c.beginPath(); c.moveTo(8,1); c.quadraticCurveTo(13,7,9,13); c.stroke();
  r4Shadow(c,()=>{c.beginPath();c.arc(9,17,7,0,TAU);},5,8,5,.6); c.save(); c.translate(9,17); r6RoundTop(c,7.4,30); for(const rr_ of [7.2,4.8]){ c.strokeStyle='#2a2622'; c.lineWidth=1.1; c.beginPath(); c.arc(0,0,rr_,0,TAU); c.stroke(); } c.fillStyle='rgba(60,120,130,.75)'; c.beginPath(); c.arc(0,0,4.2,0,TAU); c.fill(); c.strokeStyle='#33302c'; c.lineWidth=.9; c.beginPath(); c.arc(0,-1,7,3.4,6); c.stroke(); c.restore(); }
function r12Fountain(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,41,0,TAU);},7,10,9,.6); r10Water(c,32,[[13,.7],[19,.45],[25,.3],[29,.2]]);
  c.save(); c.beginPath(); c.arc(0,0,31,0,TAU); c.clip(); const s0=ri(1,500); for(let i=0;i<320;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*31; c.strokeStyle=`rgba(200,236,232,${rnd(.08,.3)})`; c.lineWidth=rnd(.4,1); c.beginPath(); c.arc(Math.cos(a)*d,Math.sin(a)*d,rnd(1,3),rnd(0,TAU),rnd(1,3)+3); c.stroke(); }
  for(let i=0;i<[0,5,14][WEAR];i++){ const a=rnd(0,TAU),d=rnd(20,29); r12Leaf(c,Math.cos(a)*d,Math.sin(a)*d,rnd(0,TAU),rnd(3,5),1.8,rnd(45,90)|0,40,34); } c.restore();
  r10Ring(c,31,42,16,{h:10}); r9Cracks(c,-40,-40,80,80,[0,2,6][WEAR]);
  r4Shadow(c,()=>{c.beginPath();c.arc(0,0,13,0,TAU);},7,11,7,.6); const P=[E9(0,0,14,14,{h:7,m:'s2'}),E9(0,0,12,12,{z:5,h:7,m:'s3'}),E9(0,0,9,9,{z:9,h:5,neg:true,m:'s2'})]; for(let i=0;i<8;i++){ const a=i/8*TAU; P.push(E9(Math.cos(a)*12,Math.sin(a)*12,2.4,2.4,{z:9,h:3.4,m:'s'})); } P.push(E9(0,0,4.6,4.6,{z:9,h:9,m:'s'}),E9(0,0,2.2,2.2,{z:16,h:5,m:'s3'})); r9Carve(c,34,34,P,{res:10});
  c.fillStyle='rgba(80,160,170,.45)'; c.beginPath(); c.arc(0,0,8,0,TAU); c.arc(0,0,4.6,0,TAU,true); c.fill();
  for(let i=0;i<6;i++){ const a=i/6*TAU+.3,ex=Math.cos(a)*23,ey=Math.sin(a)*23; c.strokeStyle='rgba(205,238,238,.75)'; c.lineWidth=1.3; c.beginPath(); c.moveTo(Math.cos(a)*11,Math.sin(a)*11); c.quadraticCurveTo(Math.cos(a+.12)*18,Math.sin(a+.12)*18,ex,ey); c.stroke(); for(let j=0;j<14;j++){ c.fillStyle=`rgba(235,252,252,${rnd(.35,.9)})`; c.beginPath(); c.arc(ex+rnd(-3.5,3.5),ey+rnd(-3.5,3.5),rnd(.3,1),0,TAU); c.fill(); } } }

/* ---- cristalli: prismi veri su una base di roccia ---- */
function r12Prism(c,x,y,r,len,a,col){ const tx=x+Math.cos(a)*len,ty=y+Math.sin(a)*len,nx=-Math.sin(a)*r,ny=Math.cos(a)*r,bx=Math.cos(a),by=Math.sin(a);
  const A=[x+nx,y+ny],B=[tx+nx-bx*r*1.3,ty+ny-by*r*1.3],T=[tx,ty],C=[tx-nx-bx*r*1.3,ty-ny-by*r*1.3],D=[x-nx,y-ny],M=[x,y],N=[tx-bx*r*1.9,ty-by*r*1.9];
  const lit=(Math.cos(a+Math.PI/2)*-.7+Math.sin(a+Math.PI/2)*-.7);
  const face=(P,k)=>{ const g=c.createLinearGradient(x,y,tx,ty); const rgb=(m,add=0)=>`rgb(${col.map(v=>clamp(v*m+add,0,255)|0).join(',')})`; g.addColorStop(0,rgb(k*.32)); g.addColorStop(.55,rgb(k*.85)); g.addColorStop(1,rgb(k,k>1?60:20)); c.fillStyle=g; r4Poly(c,P); c.fill(); c.strokeStyle=`rgba(255,255,255,${k>1?.55:.2})`; c.lineWidth=.35; c.stroke(); };
  c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=3*K; c.shadowOffsetX=3*K; c.shadowOffsetY=5*K; c.fillStyle=`rgb(${col.map(v=>v*.5|0)})`; r4Poly(c,[A,B,T,C,D]); c.fill(); c.restore();
  face([A,B,N,M],lit>0?1.3:.6); face([M,N,C,D],lit>0?.6:1.3); face([B,T,N],lit>0?1.6:.9); face([N,T,C],lit>0?.9:1.6);
  c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=.3; for(let i=0;i<3;i++){ const t=rnd(.25,.75),s=rnd(-.7,.7); c.beginPath(); c.moveTo(x+(tx-x)*t+nx*s,y+(ty-y)*t+ny*s); c.lineTo(x+(tx-x)*(t+.12)+nx*s*.5,y+(ty-y)*(t+.12)+ny*s*.5); c.stroke(); } }
function r12Crystals(c,rgb){ const col=rgb.split(',').map(Number); const g0=c.createRadialGradient(0,0,6,0,0,48); g0.addColorStop(0,`rgba(${rgb},.45)`); g0.addColorStop(1,`rgba(${rgb},0)`); c.fillStyle=g0; c.fillRect(-48,-48,96,96);
  c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=4*K; c.shadowOffsetX=3*K; c.shadowOffsetY=5*K; const base=[P9(r12Poly(0,3,20,17,9,.2),{h:6,bev:5,m:'s2'})]; for(let i=0;i<9;i++){ const a=i/9*TAU+rnd(-.2,.2); base.push(P9(r12Poly(Math.cos(a)*rnd(14,20),3+Math.sin(a)*rnd(11,17),rnd(4,8),rnd(3.5,7),6),{h:rnd(4,9),bev:2,m:R()<.5?'s2':'s'})); } r9Carve(c,66,60,base,{res:7}); c.restore();
  const a0=rnd(0,TAU); for(let i=0;i<7;i++){ const a=a0+i/7*TAU+rnd(-.2,.2); r12Prism(c,Math.cos(a)*5,Math.sin(a)*5,rnd(3.6,5),rnd(19,28),a,col); }
  for(let i=0;i<4;i++){ const a=-2.2+rnd(-.7,.7)+(i>1?TAU/2*rnd(.2,.6):0); r12Prism(c,rnd(-6,6),rnd(-3,7),rnd(4.2,6),rnd(12,18),a,col); }
  for(let i=0;i<8;i++){ const a=rnd(0,TAU),d=rnd(20,31); r12Prism(c,Math.cos(a)*d,Math.sin(a)*d,rnd(1.2,2.2),rnd(4,8),a+rnd(-.5,.5),col); }
  r4Speck(c,-28,-28,56,56,30,[`rgba(${rgb},.9)`,'rgba(255,255,255,.85)']); }

/* ---- scala a chiocciola ---- */
function r12Spiral(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,46,0,TAU);},6,9,8,.55); r10Hole(c,43);
  const n=12; for(let i=0;i<n;i++){ const a=-.35+i/n*TAU*.94,b=a+TAU/n*1.04, P=[[Math.cos(a)*8,Math.sin(a)*8]]; for(let t=0;t<=1.001;t+=.2){ const q=a+(b-a)*t; P.push([Math.cos(q)*(41+rnd(-.8,.8)),Math.sin(q)*(41+rnd(-.8,.8))]); } P.push([Math.cos(b)*8,Math.sin(b)*8]);
    c.save(); c.shadowColor='rgba(0,0,0,.85)'; c.shadowBlur=3*K; c.shadowOffsetX=Math.cos(a+1.57)*3.4*K; c.shadowOffsetY=Math.sin(a+1.57)*3.4*K; r9Carve(c,92,92,[P9(P,{h:5,bev:2.2,m:i%3===1?'s':'s3',tint:22-i*7})],{res:7}); c.restore();
    c.fillStyle=`rgba(4,2,0,${i*i*.0052})`; r4Poly(c,P); c.fill();
    const m=a+TAU/n*.55; c.fillStyle=`rgba(255,240,208,${Math.max(0,.13-i*.012)})`; c.beginPath(); c.ellipse(Math.cos(m)*25,Math.sin(m)*25,11,5,m,0,TAU); c.fill();
    if(R()<[.1,.45,.85][WEAR]){ c.save(); c.translate(Math.cos(m)*rnd(18,32),Math.sin(m)*rnd(18,32)); r9Cracks(c,-4,-4,8,8,1); c.restore(); } }
  r10Ring(c,41,49,16,{h:8,res:7}); r4Shadow(c,()=>{c.beginPath();c.arc(0,0,9,0,TAU);},6,9,6,.7); r9Carve(c,24,24,[E9(0,0,10,10,{h:10,m:'s'}),E9(0,0,7,7,{z:7,h:5,m:'s2'}),E9(0,0,4,4,{z:10,h:5,m:'s3'})],{res:10}); }

/* ---- montaggio ---- */
{ const set=(k,draw,ext)=>{ const d=OBJ[k]; if(!d)return; const s=d._sc||1; d.draw=(c,o)=>{ c.scale(s,s); draw(c,o); }; if(ext)d.ext=o=>ext(o).map(v=>v*s); d.sh=null; delete d._e0; };
  set('porta_segreta',r12Secret,o=>[(o.len||44)/2+14,o.open?(o.len||44)+14:(o.T||19)/2+6]);
  set('finestra',r12Window,o=>[(o.len||30)/2+8,(o.T||19)/2+6]);
  set('arco',r12Arch,o=>[(o.len||44)/2+(o.T||21)+8,(o.T||21)+6]);
  set('botola',r12Hatch,o=>o.open?[36,54]:[28,30]);
  set('macerie',r12Rubble,()=>[44,42]);
  set('colonna_caduta',r12Fallen,()=>[30,68]);
  set('croce',r12Cross,()=>[22,42]);
  set('canneto',r12Reeds,()=>[36,36]);
  set('pozzo',r12Well,()=>[50,48]);
  set('fontana',r12Fountain,()=>[56,56]);
  set('scala_spirale',r12Spiral,()=>[54,56]);
  for(const [k,rgb] of [['cristalli_viola','150,70,196'],['cristalli_blu','60,140,196'],['cristalli_verdi','52,170,96']])set(k,c=>r12Crystals(c,rgb),()=>[48,48]); }

/* ---- saracinesca alzata e voci "porta aperta" del catalogo ---- */
{ const closed=OBJ.saracinesca.draw; OBJ.saracinesca.draw=(c,o)=>{ if(!o.open)return closed(c,o); const len=dLen(o.len||44),T=Math.min(o.T||19,20); if(o.flip)c.scale(1,-1); r5Threshold(c,len,T,true);
    for(let x=-len/2+5;x<len/2-2;x+=7){ c.fillStyle='rgba(0,0,0,.7)'; c.beginPath(); c.arc(x,0,2.1,0,TAU); c.fill(); r8Knob(c,x-.5,-.7,1.2,R8IRON); }
    for(const s of [-1,1])r5Iron(c,s<0?-len/2:len/2-3.4,-T/2,3.4,T,false); };
  for(const k of ['porta','porta_ferro','porta_pietra','porta_doppia','portone','saracinesca','porta_segreta','botola']){ const b=OBJ[k]; OBJ[k+'_aperta']={n:b.n.replace(' (con la S)','').replace(' (2 quadretti)','')+' (aperta)',cat:'_nascosto',z:b.z,base:k,sh:b.sh,ext:o=>b.ext({...o,open:true}),draw:(c,o)=>b.draw(c,{...o,open:true})}; } }
