/* Arredi: letti, sedute, botti, casse, librerie, scaffale, camini — realistico 2.5D */
const R6FAB={rosso:[112,42,36],blu:[48,66,100],verde:[62,82,54],viola:[84,58,92],ocra:[142,108,52],grigio:[98,98,100]};
const r6Res=()=>Math.min(8,K*2.6);

// stoffa con pieghe vere (rilievo calcolato)
function r6Cloth(c,x,y,w,h,rgb,o={}){ const s0=ri(1,600), rad=o.rad??5, th=o.th??3.4, fold=o.fold??1;
  const img=r4Relief(w+6,h+6,r6Res(),(px,py)=>{ const u=px+(fbm(px*.09,py*.09,3,s0)-.5)*2.4, v=py+(fbm(px*.09+4,py*.09,3,s0+1)-.5)*2.4;
      const dx=Math.abs(u)-(w/2-rad), dy=Math.abs(v)-(h/2-rad); const d=rad-Math.hypot(Math.max(dx,0),Math.max(dy,0))-Math.min(0,Math.max(dx,dy)); if(d<=0)return null;
      let z=th*Math.sqrt(clamp(d/rad));
      if(fold){ const a=fbm(px*.028+py*.018,py*.05-px*.012,2,s0+2),b=fbm(px*.055,py*.025+7,2,s0+3); z+=(Math.pow(Math.max(0,1-Math.abs(a-.5)*7),2)*1.7+(b-.5)*2.2)*fold; }
      if(o.puff)z+=o.puff*Math.max(0,1-(px/(w*.55))**2-(py/(h*.55))**2);
      return z; },
    (px,py,z,g)=>{ let col=rgb.slice(); col=rxC(col,[col[0]*.6,col[1]*.56,col[2]*.52],rxSm(.46,.72,fbm(px*.07+20,py*.07,4,s0+4))*[.25,.65,1][WEAR]);
      col=rxC(col,[col[0]*1.28+8,col[1]*1.28+8,col[2]*1.26+6],rxSm(.55,.75,fbm(px*.05,py*.05+30,3,s0+5))*.45);
      const weave=(((px*2.4|0)+(py*2.4|0))&1?5:-5)+(g-.5)*16; return [col[0]+weave,col[1]+weave,col[2]+weave]; });
  c.save(); if(o.shadow!==false){ c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=2.5*K; c.shadowOffsetX=1.6*K; c.shadowOffsetY=2.4*K; }
  c.drawImage(img,x-3,y-3,w+6,h+6); c.restore(); }
function r6Patch(c,x,y,s,rgb){ const P=r5Rect(x,y,s,s*.8,.7); c.fillStyle=`rgba(${rgb[0]},${rgb[1]},${rgb[2]},.85)`; r4Poly(c,P); c.fill(); c.strokeStyle='rgba(210,190,150,.75)'; c.lineWidth=.45; c.setLineDash([1.2,1.3]); r4Poly(c,P); c.stroke(); c.setLineDash([]); }
function r6Under(c,x,y,w,h,dx=6,dy=10){ r4Shadow(c,()=>c.rect(x,y,w,h),dx,dy,8,.6); }

/* ---- letti ---- */
function r6Bed(c,W,H,pal,pillows,canopy){ const f=R6FAB[pal]||R6FAB.rosso, x=-W/2, y=-H/2;
  r6Under(c,x,y,W,H,7,11);
  for(const lx of [x+1,x+W-7]){ c.fillStyle='#1e1107'; c.fillRect(lx,y+H-2,6,9); }
  r5Board(c,x,y+3,W,H-6,24,9);
  r6Cloth(c,x+4,y+8,W-8,H-14,[176,164,134],{fold:.45,th:3});
  const pw=pillows>1?(W-16)/2-1:W-22; for(let i=0;i<pillows;i++){ c.save(); c.translate(pillows>1?x+7+i*(pw+3)+pw/2:0,y+22); c.rotate(rnd(-.09,.09)*WEAR); r6Cloth(c,-pw/2,-9.5,pw,19,[190,180,154],{rad:8,th:4,puff:4,fold:.35}); c.restore(); }
  const by=y+H*.36, bh=H*.57; c.save(); c.translate(0,by+bh/2); c.rotate(rnd(-.025,.025)*WEAR); r6Cloth(c,-W/2+2,-bh/2,W-4,bh,f,{rad:6,th:4,fold:1}); r6Cloth(c,-W/2+1,-bh/2-2,W-2,9,[f[0]*1.35+14,f[1]*1.35+14,f[2]*1.3+10],{rad:4,th:2.6,fold:.4}); if(WEAR===2)r6Patch(c,rnd(-W/3,W/6),rnd(0,bh/4),12,[110,92,60]); c.restore();
  r5Plank(c,x-1.5,y-4,W+3,10,29,{z:5,sy:7}); for(const nx of [x+4,x+W-4])r4Nail(c,nx,y+1);
  r5Plank(c,x-1.5,y+H-8,W+3,7,29,{z:3,sy:5}); for(const nx of [x+4,x+W-4])r4Nail(c,nx,y+H-4.5);
  if(canopy){ const drape=[f[0]*.9+10,f[1]*.9+8,f[2]*.9+6]; for(const sx of [-1,1]){ r6Cloth(c,sx<0?x-5:x+W-4,y+2,9,H*.34,drape,{rad:4,th:3,fold:1.2}); r6Cloth(c,sx<0?x-4:x+W-3,y+H*.7,7,H*.26,drape,{rad:3,th:3,fold:1.2}); }
    for(const sx of [-1,1])for(const sy of [-1,1])r5Post(c,sx*(W/2+1),sy*(H/2-2)-6,5.2,8); } }
function r6Straw(c,w,h,n){ for(let i=0;i<n;i++){ const x=rnd(-w/2,w/2),y=rnd(-h/2,h/2); if((x/(w/2))**2+(y/(h/2))**2>1.05+rnd(-.1,.2))continue; const a=rnd(-.5,.5)+(R()<.35?1.5:0),l=rnd(5,14),l2=rnd(28,62);
    c.strokeStyle='rgba(26,17,4,.5)'; c.lineWidth=1; c.beginPath(); c.moveTo(x+.7,y+.9); c.lineTo(x+Math.cos(a)*l+.7,y+Math.sin(a)*l+.9); c.stroke(); c.strokeStyle=`hsl(${rnd(34,48)},${rnd(34,56)}%,${l2}%)`; c.lineWidth=rnd(.45,1); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd(-1,1),y+Math.sin(a)*l*.5+rnd(-1,1),x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke(); } }
function r6StrawBed(c,o){ const W=46,H=88;
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,0,W/2,H/2,0,0,TAU);},4,6,10,.55); r6Straw(c,W+10,H+10,520);
  r6Cloth(c,-W/2+5,-H/2+7,W-10,H-14,[132,116,82],{rad:14,th:4,fold:.8,shadow:false}); r6Straw(c,W-8,H-12,60);
  c.save(); c.translate(1,17); c.rotate(.1); r6Cloth(c,-16,-18,33,40,R6FAB[o.pal||'rosso']||R6FAB.rosso,{rad:6,th:2.6,fold:1.2}); c.restore(); r6Straw(c,W-14,26,22); }
function r6Fur(c,P,w,h,n,tint){ c.fillStyle=`rgb(${tint.join(',')})`; r4Blob(c,P); c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=5*K; c.shadowOffsetX=3*K; c.shadowOffsetY=4*K; c.fill(); c.restore();
  const inside=(x,y)=>(x/(w/2))**2+(y/(h/2))**2; const s0=ri(1,500);
  for(let i=0;i<n;i++){ const x=rnd(-w/2,w/2),y=rnd(-h/2,h/2); const q=inside(x,y); if(q>1)continue; const a=1.57+(fbm(x*.08,y*.08,3,s0)-.5)*3+(q>.8?Math.atan2(y,x)*.15:0), l=rnd(2.5,6.5);
    const k=.55+fbm(x*.07+9,y*.07,4,s0+1)*1.1+(R()<.12?.45:0)-(x+y)*.003; c.strokeStyle=`rgba(${clamp(tint[0]*k,0,235)|0},${clamp(tint[1]*k,0,220)|0},${clamp(tint[2]*k,0,200)|0},.92)`; c.lineWidth=rnd(.35,.8); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(a)*l*.5+rnd(-1,1),y+Math.sin(a)*l*.5,x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke(); } }
function r6FurBed(c){ const W=54,H=86,P=[]; for(let i=0;i<20;i++){ const a=i/20*TAU,s=(i%5===0?1.14:i%2?1.02:.9); P.push([Math.cos(a)*W/2*s,Math.sin(a)*H/2*s]); }
  r6Fur(c,P,W*1.04,H*1.04,3600,[104,76,52]); c.save(); c.translate(0,-H*.3); const Q=[]; for(let i=0;i<12;i++){ const a=i/12*TAU; Q.push([Math.cos(a)*17*rnd(.85,1.1),Math.sin(a)*10*rnd(.85,1.15)]); } r6Fur(c,Q,34,21,700,[146,126,100]); c.restore(); }

/* ---- sedie, sgabelli, panca ---- */
chair=function(c,x,y,toX,toY,cush){ const ang=Math.atan2(toY-y,toX-x)-Math.PI/2; c.save(); c.translate(x,y); c.rotate(ang);
  r4Shadow(c,()=>c.rect(-9,-9,18,18),2,2,5,.62); for(const [lx,ly] of [[-10,-10],[6,-10],[-10,7],[6,7]]){ c.fillStyle='#1e1107'; c.fillRect(lx,ly,4,4.5); }
  r5Plank(c,-9.5,-7,19,16,37,{z:2.4,sy:3}); c.strokeStyle='rgba(20,10,3,.6)'; c.lineWidth=.7; for(const px of [-3.2,3.4]){ c.beginPath(); c.moveTo(px,-6.5); c.lineTo(px+rnd(-.3,.3),8.5); c.stroke(); }
  if(cush){ const m=/^#(..)(..)(..)$/.exec(cush); const rgb=m?[1,2,3].map(i=>parseInt(m[i],16)*.82):[106,44,40]; r6Cloth(c,-7,-4,14,12,rgb,{rad:5,th:2.4,puff:2,fold:.15}); }
  for(const px of [-10.5,7.5]){ r5Plank(c,px,-14,3,7,24,{z:1,sy:3}); }
  c.save(); c.shadowColor='rgba(0,0,0,.7)'; c.shadowBlur=2*K; c.shadowOffsetY=4*K; c.strokeStyle='#4a2c15'; c.lineWidth=4.6; c.lineCap='round'; c.beginPath(); c.moveTo(-10,-12.5); c.quadraticCurveTo(0,-17.5,10,-12.5); c.stroke(); c.restore();
  c.strokeStyle='#9a7048'; c.lineWidth=1.4; c.beginPath(); c.moveTo(-10,-13.8); c.quadraticCurveTo(0,-18.8,10,-13.8); c.stroke(); c.restore(); };
function r6RoundTop(c,r,l){ const P=[]; for(let i=0;i<22;i++){ const a=i/22*TAU,d=r*rnd(.965,1.025); P.push([Math.cos(a)*d,Math.sin(a)*d]); }
  r4Side(c,P,2.4,l-8); c.save(); r4Poly(c,P); c.clip(); c.fillStyle='#170c04'; c.fillRect(-r-2,-r-2,2*r+4,2*r+4); let y=-r-1; while(y<r){ const s=rnd(r*.34,r*.52); r4Wood(c,r5Rect(-r-2,y,2*r+4,s-.7,.4),rnd(-.03,.03),l); y+=s; }
  const g=c.createRadialGradient(-r*.4,-r*.4,0,0,0,r*1.15); g.addColorStop(0,'rgba(255,230,190,.12)'); g.addColorStop(1,'rgba(0,0,0,.3)'); c.fillStyle=g; c.fillRect(-r,-r,2*r,2*r); c.restore();
  c.strokeStyle='rgba(240,212,168,.35)'; c.lineWidth=.8; c.beginPath(); c.arc(0,0,r-.9,2.7,5); c.stroke(); }
stool=function(c,x,y,r=11){ c.save(); c.translate(x,y); r4Shadow(c,()=>{c.beginPath();c.arc(0,0,r-1,0,TAU);},3,4,5,.62); for(const a of [.6,2.55,4.5]){ c.fillStyle='#1e1107'; c.beginPath(); c.arc(Math.cos(a)*r*.95,Math.sin(a)*r*.95+3.5,3,0,TAU); c.fill(); } r6RoundTop(c,r,34); c.restore(); };
benchSprite=function(c,o){ const L=(o.len||2)*48; r6Under(c,-L/2,-9,L,18,4,8); for(const lx of [-L/2+7,L/2-14]){ c.fillStyle='#1e1107'; c.fillRect(lx,8,7,8); c.fillStyle='rgba(190,150,100,.28)'; c.fillRect(lx,8,1.6,8); } r5Board(c,-L/2,-11,L,21,31,10); };

/* ---- botti e casse ---- */
function r6BarrelUp(c,x,y,r){ const z=r*.95; r4Shadow(c,()=>{c.beginPath();c.ellipse(x+2,y+z,r,r*.9,0,0,TAU);},6,7,7,.65);
  const body=()=>{ c.beginPath(); c.moveTo(x-r,y); c.quadraticCurveTo(x-r-2.2,y+z*.55,x-r+1,y+z); c.ellipse(x,y+z,r-1,r*.6,0,Math.PI,0,true); c.quadraticCurveTo(x+r+2.2,y+z*.55,x+r,y); c.closePath(); };
  c.save(); body(); c.clip(); let a=x-r-3; while(a<x+r+3){ const w=rnd(4.5,7); r4Wood(c,r5Rect(a,y-3,w-.5,z+r+4,.2),Math.PI/2,25); a+=w; }
  const g=c.createLinearGradient(x-r,0,x+r,0); g.addColorStop(0,'rgba(0,0,0,.15)'); g.addColorStop(.3,'rgba(255,220,170,.12)'); g.addColorStop(1,'rgba(0,0,0,.68)'); c.fillStyle=g; c.fillRect(x-r-4,y-r,2*r+8,2*r+z); c.restore();
  const hoop=(cy,rx,ry,a0,a1,w)=>{ c.strokeStyle='#2c2622'; c.lineWidth=w; c.beginPath(); c.ellipse(x,cy,rx,ry,0,a0,a1); c.stroke(); for(let i=0;i<r*.5;i++){ const t=rnd(a0,a1); c.fillStyle=R()<.6?'rgba(138,72,34,.75)':'rgba(192,182,166,.45)'; c.beginPath(); c.arc(x+Math.cos(t)*rx,cy+Math.sin(t)*ry,rnd(.3,.9),0,TAU); c.fill(); } };
  hoop(y+z*.68,r+.7,r*.66,0,Math.PI,2.4);
  c.save(); c.beginPath(); c.arc(x,y,r,0,TAU); c.clip(); c.translate(x,y); c.rotate(rnd(0,Math.PI)); let b=-r; while(b<r){ const s=rnd(r*.3,r*.5); r4Wood(c,r5Rect(-r-1,b,2*r+2,s-.5,.25),0,31); b+=s; }
  const h=c.createRadialGradient(-r*.4,-r*.4,1,0,0,r); h.addColorStop(0,'rgba(255,230,190,.12)'); h.addColorStop(1,'rgba(0,0,0,.55)'); c.fillStyle=h; c.fillRect(-r-1,-r-1,2*r+2,2*r+2); c.restore(); hoop(y,r-1,r-1,0,TAU,2.4);
  c.fillStyle='#2a190b'; c.beginPath(); c.arc(x+r*.3,y+r*.25,1.8,0,TAU); c.fill(); }
// botte coricata: rilievo cilindrico a doghe
function r6BarrelSide(c,L,d){ const s0=ri(1,500), h=d/2;
  const rad=x=>h*(1-.2*(x/(L/2))**2);
  const hoops=[-L*.37,-L*.2,L*.2,L*.37];
  const img=r4Relief(L+4,d+4,r6Res(),(x,y)=>{ if(Math.abs(x)>L/2)return null; const r=rad(x); if(Math.abs(y)>r)return null; let z=Math.sqrt(r*r-y*y)*.8; const th=Math.asin(y/r)*5.2; if(Math.abs(th-Math.round(th))<.07)z-=.9;
      if(hoops.some(v=>Math.abs(x-v)<1.7))z+=1.1; return z+(fbm(x*.15,y*.6,3,s0)-.5)*.7; },
    (x,y,z,g)=>{ const r=rad(x),th=Math.asin(clamp(y/r,-1,1))*5.2; if(hoops.some(v=>Math.abs(x-v)<1.7)){ let col=rxC([66,62,58],[112,76,52],rxSm(.5,.72,fbm(x*.5,y*.3,3,s0+3))); const q=(g-.5)*40; return [col[0]+q,col[1]+q,col[2]+q]; }
      const id=Math.round(th+.5); let col=rxC([74,48,28],[150,106,66],clamp(fbm(x*.04+id*7,y*1.1,4,s0+1)*1.9-.45+(hash2(id+9,s0)-.5)*.35)); col=rxC(col,[40,24,12],rxSm(.55,.74,fbm(x*.09+30,y*.09,4,s0+2))*.6);
      if(Math.abs(th-Math.round(th))<.07)col=[34,21,11]; const q=(g-.5)*18+(fbm(x*.07,y*2.2,2,s0+4)-.5)*34; return [col[0]+q,col[1]+q*.9,col[2]+q*.7]; });
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,3,L/2,h*.85,0,0,TAU);},5,8,8,.65); c.drawImage(img,-L/2-2,-h-2,L+4,d+4);
  for(const sx of [-1,1]){ const x=sx*L/2; c.fillStyle=sx<0?'#8a6440':'#3a2413'; c.beginPath(); c.ellipse(x,0,2.4,rad(x)-.4,0,0,TAU); c.fill(); c.strokeStyle='#241608'; c.lineWidth=.9; c.stroke(); }
  c.fillStyle='#23140a'; c.beginPath(); c.arc(rnd(-4,4),-h*.2,2.4,0,TAU); c.fill(); c.strokeStyle='rgba(210,175,125,.6)'; c.lineWidth=.7; c.stroke(); }
barrel=function(c,cx,cy,L,d,rot=0){ c.save(); c.translate(cx,cy); c.rotate(rot); r6BarrelSide(c,L,d); c.restore(); };
barrelTop=function(c,r){ r6BarrelUp(c,0,-r*.3,r); };
barrelGroup=function(c){ for(const [x,y,r] of [[-17,-13,16],[15,-15,15],[0,11,16]])r6BarrelUp(c,x,y,r); };
function r6Crate(c,x,y,s,a){ c.save(); c.translate(x,y); c.rotate(a); const h=s/2;
  r4Shadow(c,()=>c.rect(-h,-h,s,s+6),6,7,7,.68);
  r4Side(c,r5Rect(-h,-h,s,s,.3),6.5,23); for(const px of [-h,-1.8,h-3.6]){ c.fillStyle='#35200f'; c.fillRect(px,h,3.6,6); c.fillStyle='rgba(200,160,110,.28)'; c.fillRect(px,h,1,6); }
  r5Board(c,-h,-h,s,s,29,s/4.6);
  const fw=Math.max(4,s*.15); r5Plank(c,-h,-h,s,fw,33,{z:1,sb:1.5,sy:2}); r5Plank(c,-h,h-fw,s,fw,33,{z:1,sb:1.5,sy:2}); r5Plank(c,-h,-h+fw,fw,s-2*fw,32,{z:0,sb:1.5,sy:1}); r5Plank(c,h-fw,-h+fw,fw,s-2*fw,32,{z:0,sb:1.5,sy:1});
  c.save(); c.rotate(Math.atan2(s-2*fw,s-2*fw)); const dl=Math.hypot(s-2*fw,s-2*fw); r5Plank(c,-dl/2,-fw*.45,dl,fw*.9,34,{z:1,sb:1.5,sy:2}); c.restore();
  for(const px of [-h+fw/2,h-fw/2])for(const py of [-h+fw/2,h-fw/2])r4Nail(c,px,py); c.restore(); }
crate=function(c,cx,cy,s,rot=0){ r6Crate(c,cx,cy,s,rot||rnd(-.05,.05)*WEAR); };
crateStack=function(c){ for(const [x,y,s,a] of [[-8,6,36,rnd(-.06,.06)],[10,-4,32,rnd(-.2,.2)],[-4,-6,28,rnd(.2,.5)]])r6Crate(c,x,y,s,a); };

/* ---- libri visti davvero dall'alto: taglio delle pagine tra i due piatti ---- */
const R6BOOK=[[96,36,30],[42,54,80],[52,70,44],[128,92,46],[76,50,76],[66,44,28],[46,76,72]];
function r6Book(c,x,y,w,d,col,front,lean=0){ c.save(); c.translate(x+w/2,y+d/2); c.rotate(lean); const rgb=k=>`rgb(${col.map(v=>clamp(v*k,0,255)|0).join(',')})`;
  c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-w/2+1,-d/2+1,w,d);
  c.fillStyle=rgb(1); c.fillRect(-w/2,-d/2,w,d);
  const t=Math.max(.7,w*.17), s=front>0?1:-1, y0=s>0?-d/2+.6:-d/2+d*.18;
  c.fillStyle='#bfae88'; c.fillRect(-w/2+t,y0,w-2*t,d*.82-.6); for(let px=-w/2+t+.4;px<w/2-t;px+=.65){ c.strokeStyle=R()<.5?'rgba(90,70,40,.5)':'rgba(235,224,190,.5)'; c.lineWidth=.28; c.beginPath(); c.moveTo(px,y0+rnd(0,1)); c.lineTo(px+rnd(-.2,.2),y0+d*.82-rnd(.6,1.8)); c.stroke(); }
  const sy=s>0?d/2-d*.18:-d/2; const g=c.createLinearGradient(-w/2,0,w/2,0); g.addColorStop(0,rgb(1.15)); g.addColorStop(.35,rgb(1.4)); g.addColorStop(1,rgb(.6)); c.fillStyle=g; c.fillRect(-w/2,sy,w,d*.18);
  c.fillStyle='rgba(196,162,88,.7)'; c.fillRect(-w/2+.3,sy+d*.07,w-.6,.55);
  c.fillStyle='rgba(255,236,200,.25)'; c.fillRect(-w/2,-d/2,.55,d); c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(w/2-.55,-d/2,.55,d);
  c.restore(); }
function r6Scroll(c,x,y,l,a,r=2.6){ c.save(); c.translate(x,y); c.rotate(a); r4Shadow(c,()=>c.rect(-l/2,-r,l,2*r),1.4,2,3,.6); const g=c.createLinearGradient(0,-r,0,r); g.addColorStop(0,'#a8946a'); g.addColorStop(.3,'#dac89c'); g.addColorStop(1,'#6a5534'); c.fillStyle=g; c.fillRect(-l/2,-r,l,2*r);
  for(const s of [-1,1]){ c.fillStyle='#b9a478'; c.beginPath(); c.ellipse(s*l/2,0,1.2,r,0,0,TAU); c.fill(); c.strokeStyle='rgba(80,56,26,.8)'; c.lineWidth=.35; c.beginPath(); c.ellipse(s*l/2,0,.5,r*.5,0,0,TAU); c.stroke(); } c.fillStyle='rgba(110,40,28,.85)'; c.fillRect(-1.2,-r,2.4,2*r); c.restore(); }
// aperta sul lato delle costole: solo schienale e fianchi, i libri arrivano al bordo
bookcase=function(c,o,W,H,double){ const m=3.4, spine=5.5;
  r4Shadow(c,()=>c.rect(-W/2,-H/2,W,H),6,10,8,.55);
  // ripiano sotto i libri e suo spessore sul davanti
  const P=r5Rect(-W/2,-H/2,W,H,.3); r4Side(c,P,3+(double?0:spine*.5),22); r5Board(c,-W/2,-H/2,W,H,22,H/(double?5:3));
  c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-W/2,-H/2,W,H);
  const backs=double?[[-1.8,3.6]]:[[-H/2,m]];
  for(const row of (double?[-1,1]:[1])){ const front=row*H/2, depth=(double?H/2-1.8:H-m); let x=-W/2+m+.5, run=0, col=null;
    while(x<W/2-m-2.5){ const q=R();
      if(q<.05){ x+=rnd(3,6); continue; }
      if(q<.085&&x<W/2-m-12){ for(let i=0;i<2;i++)r6Scroll(c,x+3.5+i*3.6,front-row*(depth*.5),depth*.8,Math.PI/2+rnd(-.2,.2),1.9); x+=11; continue; }
      const bw=Math.min(rnd(3.2,6),W/2-m-x); if(!run){ col=R6BOOK[ri(0,R6BOOK.length-1)]; run=R()<.25?ri(2,5):1; } run--;
      const d=depth*rnd(.7,.94), k=rnd(.85,1.18), cc=col.map(v=>v*k);
      const edge=front-row*(rnd(0,1.6)+(R()<.1?rnd(2,4):0))+(R()<.04*(1+WEAR)?row*2.2:0);
      const by=row>0?edge-d:edge;
      if(row>0){ // costola in vista: la faccia che si afferra
        const g=c.createLinearGradient(x,0,x+bw,0), rgb=k2=>`rgb(${cc.map(v=>clamp(v*k2,0,255)|0).join(',')})`; g.addColorStop(0,rgb(.9)); g.addColorStop(.35,rgb(1.2)); g.addColorStop(1,rgb(.45));
        c.fillStyle=g; c.fillRect(x,edge-.4,bw,spine); c.beginPath(); c.ellipse(x+bw/2,edge+spine-.4,bw/2,1,0,0,Math.PI); c.fill();
        c.fillStyle='rgba(200,164,90,.75)'; c.fillRect(x+.4,edge+1,bw-.8,.55); c.fillRect(x+.4,edge+spine-1.9,bw-.8,.55); }
      r6Book(c,x,by,bw,d,cc,row,0); x+=bw+rnd(.25,.8); } }
  for(const [y,h] of backs){ r5Plank(c,-W/2,y,W,h,31,{z:2,sb:3,sy:4}); }
  for(const px of [-W/2-.4,W/2-m+.4])r5Plank(c,px,-H/2,m,H,30,{z:3,sb:3,sy:3});
  const ny=double?[0]:[-H/2+1.7]; for(const px of [-W/2+1.5,W/2-1.5])for(const y of ny)r4Nail(c,px,y);
  if(WEAR===2){ c.strokeStyle='rgba(226,226,218,.35)'; c.lineWidth=.35; for(let i=0;i<7;i++){ c.beginPath(); c.moveTo(-W/2,-H/2); c.lineTo(-W/2+rnd(6,20),-H/2+rnd(2,H)); c.stroke(); } } };

function r6Jar(c,x,y,r){ r4Shadow(c,()=>{c.beginPath();c.arc(x,y+1,r,0,TAU);},2,3,4,.62); const h=rnd(18,32);
  const g=c.createRadialGradient(x-r*.4,y-r*.4,0,x,y,r*1.05); g.addColorStop(0,`hsl(${h},34%,54%)`); g.addColorStop(.6,`hsl(${h},36%,34%)`); g.addColorStop(1,`hsl(${h},40%,15%)`); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  r4Speck(c,x-r*.7,y-r*.7,r*1.4,r*1.4,r*8,['rgba(30,16,6,.5)','rgba(220,190,140,.3)']); c.fillStyle=`hsl(${h},32%,40%)`; c.beginPath(); c.arc(x,y,r*.52,0,TAU); c.fill(); c.fillStyle='#170c05'; c.beginPath(); c.arc(x+.3,y+.3,r*.34,0,TAU); c.fill(); }
bottleShelf=function(c,x,y,w,h){ h=Math.max(h,22); y-=2; r6Under(c,x,y,w,h,5,8);
  r5Board(c,x,y,w,h,24,h/2.4); for(const px of [x,x+w/2-2,x+w-4])r5Plank(c,px,y-.5,4,h+1,29,{z:1.6,sb:1.5,sy:2});
  const cy=y+h*.52; let px=x+10; while(px<x+w-9){ if(Math.abs(px-(x+w/2))<7){ px=x+w/2+8; continue; } const t=R();
    if(t<.4){ r4Bottle(c,px,cy,rnd(3.8,4.8),[[100,38,30],[54,80,40],[40,66,92],[120,90,36]][ri(0,3)]); px+=11; }
    else if(t<.66){ const n=ri(2,4); for(let i=0;i<n&&px<x+w-10;i++){ const bw=rnd(3.4,5); r6Book(c,px-2,y+h*.16,bw,h*rnd(.6,.72),R6BOOK[ri(0,6)],1,0); px+=bw+.5; } px+=4; }
    else if(t<.88){ r6Jar(c,px+1,cy,rnd(4.6,6)); px+=13; } else { r6Scroll(c,px+2,cy,14,Math.PI/2+rnd(-.25,.25),2.2); px+=9; } } };

/* ---- camini: canna fumaria, focolare, ceppi e braci ---- */
function r6Masonry(c,x,y,w,h,rowH,l){ c.fillStyle='#1c1610'; c.fillRect(x,y,w,h); let t=y,r=0; while(t<y+h-1){ let s=rowH*rnd(.85,1.15); if(y+h-t-s<rowH*.6)s=y+h-t; let px=x; while(px<x+w-1){ let q=rnd(11,24); if(x+w-px-q<8)q=x+w-px; r5Stone(c,px+.4,t+.4,q-.8,s-.8,l,{j:.7}); px+=q; } t+=s; r++; } }
function r6Log(c,x,y,l,r,a){ c.save(); c.translate(x,y); c.rotate(a); r4Shadow(c,()=>c.rect(-l/2,-r,l,2*r),1.5,2,3,.7); const g=c.createLinearGradient(0,-r,0,r); g.addColorStop(0,'#4a3220'); g.addColorStop(.35,'#6a482a'); g.addColorStop(1,'#140b05'); c.fillStyle=g; r4Poly(c,r5Rect(-l/2,-r,l,2*r,.6)); c.fill();
  for(let i=0;i<l*1.6;i++){ c.strokeStyle=R()<.7?'rgba(8,4,2,.75)':'rgba(180,140,96,.4)'; c.lineWidth=rnd(.3,.8); const px=rnd(-l/2,l/2-3),py=rnd(-r,r); c.beginPath(); c.moveTo(px,py); c.lineTo(px+rnd(1,4),py+rnd(-.4,.4)); c.stroke(); }
  for(let i=0;i<14;i++){ c.fillStyle=`rgba(255,${rnd(70,160)|0},20,${rnd(.4,.95)})`; c.beginPath(); c.arc(rnd(-l*.28,l*.28),rnd(-r*.3,r),rnd(.3,1.1),0,TAU); c.fill(); }
  c.fillStyle='#a5804f'; c.beginPath(); c.ellipse(-l/2,0,1.5,r*.85,0,0,TAU); c.fill(); c.strokeStyle='rgba(60,34,14,.8)'; c.lineWidth=.4; c.beginPath(); c.ellipse(-l/2,0,.7,r*.45,0,0,TAU); c.stroke(); c.restore(); }
function r6Fire(c,x,y,s){ c.save(); c.globalCompositeOperation='lighter';
  for(let i=0;i<13;i++){ const px=x+rnd(-s,s)*.8,py=y+rnd(-s,s)*.35,h=rnd(s*.4,s*1.25),w=rnd(1.4,s*.3),bend=rnd(-3,3); const g=c.createLinearGradient(px,py,px+bend,py-h); g.addColorStop(0,`rgba(255,${rnd(110,170)|0},30,.46)`); g.addColorStop(.55,'rgba(226,70,10,.32)'); g.addColorStop(1,'rgba(150,20,0,0)'); c.fillStyle=g; c.beginPath(); c.moveTo(px-w,py); c.quadraticCurveTo(px-w*1.2+bend*.3,py-h*.45,px+bend,py-h); c.quadraticCurveTo(px+w*1.1+bend*.2,py-h*.4,px+w,py); c.quadraticCurveTo(px,py+w*.8,px-w,py); c.fill(); }
  const g=c.createRadialGradient(x,y,0,x,y,s*1.1); g.addColorStop(0,'rgba(255,190,90,.3)'); g.addColorStop(1,'rgba(255,100,10,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,s*1.1,0,TAU); c.fill(); c.restore(); }
function r6Embers(c,x,y,w,h){ c.fillStyle='#100b07'; r4Blob(c,r5Rect(x,y,w,h,2.5)); c.fill(); for(let i=0;i<w*h*.09;i++){ const px=x+rnd(2,w-2),py=y+rnd(2,h-2); c.fillStyle=R()<.2?`rgba(214,${rnd(50,120)|0},16,${rnd(.35,.8)})`:R()<.6?'rgba(112,104,98,.45)':'rgba(30,22,16,.9)'; c.beginPath(); c.arc(px,py,rnd(.3,1.2),0,TAU); c.fill(); } }
function r6Glow(c,x,y,rx,ry){ c.save(); c.globalCompositeOperation='source-over'; c.translate(x,y); c.scale(1,ry/rx); const g=c.createRadialGradient(0,0,0,0,0,rx); g.addColorStop(0,'rgba(255,140,40,.34)'); g.addColorStop(1,'rgba(255,120,30,0)'); c.fillStyle=g; c.beginPath(); c.arc(0,0,rx,0,TAU); c.fill(); c.restore(); }
bigHearth=function(c){ const W=104;
  r6Under(c,-W/2,-30,W,30,6,9);
  r6Masonry(c,-W/2,-30,W,30,10,42);
  r5Stone(c,-W/2+16,-25,W-32,18,46,{j:1}); c.fillStyle='#0a0705'; r4Poly(c,r5Rect(-W/2+25,-21,W-50,10,.8)); c.fill(); { const g=c.createLinearGradient(0,-21,0,-11); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(90,70,55,.35)'); c.fillStyle=g; c.fillRect(-W/2+26,-20,W-52,8); }
  r6Masonry(c,-W/2+4,0,W-8,34,11,34);
  r6Embers(c,-W/2+15,5,W-30,24);
  r6Log(c,-18,19,32,3.8,-.32); r6Log(c,17,20,30,3.6,.4); r6Log(c,-2,13,34,3.4,.1);
  for(const sx of [-W/2+4,W/2-14])r6Masonry(c,sx,0,10,34,11,40);
  r6Fire(c,-10,19,13); r6Fire(c,12,20,11); r6Fire(c,1,15,9);
  r6Glow(c,0,22,W*.55,34); };
fireplace=function(c,x,y,w,h){ r6Under(c,x,y,w,h,5,8);
  r6Masonry(c,x,y,w,h*.36,h*.36,42); r6Masonry(c,x,y+h*.36,14,h*.64,11,39); r6Masonry(c,x+w-14,y+h*.36,14,h*.64,11,39);
  r6Embers(c,x+13,y+h*.34,w-26,h*.64); const mx=x+w/2,my=y+h*.68;
  r6Log(c,mx-12,my+3,30,3.4,-.25); r6Log(c,mx+13,my+3,28,3.2,.32);
  r6Fire(c,mx-8,my+3,11); r6Fire(c,mx+10,my+4,10); r6Glow(c,mx,y+h,w*.5,h*.8); };

/* ---- collegamento agli oggetti dell'app ---- */
function r6Set(key,fn,pad=8){ const d=OBJ[key]; if(!d)return; const s=d._sc||1,e0=d._e0||(d._e0=d.ext); d.draw=(c,o)=>{ c.scale(s,s); fn(c,o); }; d.ext=o=>{ const e=e0(o); return [e[0]+pad*s,e[1]+pad*s*1.5]; }; d.sh=null; }
r6Set('letto_singolo',(c,o)=>r6Bed(c,48,92,o.pal,1,false)); r6Set('letto_doppio',(c,o)=>r6Bed(c,80,96,o.pal,2,false)); r6Set('letto_baldacchino',(c,o)=>r6Bed(c,80,98,o.pal,2,true),12); r6Set('letto',(c,o)=>r6Bed(c,72,104,o.pal,2,false),12);
r6Set('pagliericcio',r6StrawBed,10); r6Set('giaciglio_pelliccia',r6FurBed,10);
r6Set('sedia',c=>chair(c,0,0,0,40)); r6Set('sgabello',c=>stool(c,0,0,11)); r6Set('panca',benchSprite,10);
r6Set('botte',c=>barrel(c,0,0,46,38,0),10); r6Set('barile',c=>barrelTop(c,18),12); r6Set('barili_gruppo',barrelGroup,12);
r6Set('cassa',c=>crate(c,0,0,36,0),10); r6Set('casse_impilate',crateStack,12);
r6Set('libreria',(c,o)=>bookcase(c,o,96,22,false)); r6Set('libreria_doppia',(c,o)=>bookcase(c,o,96,38,true)); r6Set('scaffale',c=>bottleShelf(c,-60,-11,120,22),10);
r6Set('camino_grande',bigHearth,14); r6Set('camino',c=>fireplace(c,-48,-19,96,38),12);

/* bozze */
function r6Floor(c,W,H){ const cell=(x,y)=>worley(x+(fbm(x*.028,y*.028,4,611)-.5)*34,y+(fbm(x*.028+5,y*.028,4,612)-.5)*34,47);
  const floor=bake(W,H,(x,y)=>{ const [f1,f2,id]=cell(x,y); return clamp(.12+clamp((f2-f1-2.4)/7)*.5+(fbm(x*.09,y*.09,4,616)-.45)*.55+(id-.5)*.12); },
    (x,y)=>{ const [f1,f2,id]=cell(x,y); let col=rxC([86,80,72],[140,130,114],clamp(fbm(x*.02,y*.02,4,618)*1.8-.4+(id-.5)*.8)); const g=(vnoise(x*1.4,y*1.4,620)-.5)*30; col=[col[0]+g,col[1]+g,col[2]+g]; if(f2-f1<2.4)col=[52,44,32]; return col; },1.35);
  c.drawImage(floor,0,0,W,H); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=.7; for(let x=12;x<=W;x+=48){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke();} for(let y=20;y<=H;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();} }
function r6Board(W,H,items){ const k=3; const cv=document.createElement('canvas'); cv.width=W*k; cv.height=H*k; const c=cv.getContext('2d'); c.scale(k,k);
  WEAR=1; K=k; initTextures(); GL.shadows=true; SNOWENV=LAVAENV=false; R=mulberry(3); r6Floor(c,W,H);
  const label=(t,x,y)=>{ c.font='bold 11px sans-serif'; c.textAlign='center'; c.fillStyle='rgba(0,0,0,.72)'; const w=c.measureText(t).width; c.fillRect(x-w/2-5,y-11,w+10,15); c.fillStyle='#f0e8d4'; c.fillText(t,x,y); };
  for(const [type,x,y,name,ly,o,z] of items){ const sp=getSprite({type,seed:5,...(o||{})},k*2.4,true); const q=z||1.35; c.drawImage(sp.cv,x-sp.ex*q,y-sp.ey*q,sp.ex*2*q,sp.ey*2*q); if(name)label(name,x,ly); }
  return cv.toDataURL(); }
function board_oggetti3(){ return r6Board(600,420,[
  ['letto_singolo',55,110,'Letto singolo',205],['letto_doppio',150,110,'Matrimoniale',205],['letto_baldacchino',262,110,'Baldacchino',205],['letto',370,110,'Letto di locanda',205],['pagliericcio',468,110,'Pagliericcio',205],['giaciglio_pelliccia',545,110,'Pelliccia',205],
  ['sedia',45,262,'Sedia',300],['sgabello',100,262,'Sgabello',300],['panca',200,262,'Panca',300,{len:2}],['botte',315,260,'Botte',300],['barile',380,260,'Barile',300],['barili_gruppo',455,260,'Gruppo di barili',305],['cassa',545,258,'Cassa',300],
  ['casse_impilate',55,365,'Casse impilate',410]]); }
function board_oggetti4(){ return r6Board(480,330,[
  ['libreria',110,52,'Libreria',95,null,1.9],['libreria_doppia',350,55,'Libreria doppia',100,null,1.9],['scaffale',150,148,'Scaffale',183,null,1.8],
  ['camino_grande',135,255,'Caminetto grande',320,null,1.7],['camino',350,250,'Camino',320,null,1.7]]); }
