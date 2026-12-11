/* Lista di Eli, parte 3: cristalli, bracieri, fosse, lava, fontana, vasca, scala, grata, ponte, pozzo, tronco, falò */
const r10Blob=(c,x,y,rx,ry)=>{ const P=[]; for(let i=0;i<7;i++){ const a=i/7*TAU,k=rnd(.75,1.2); P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]); } r4Blob(c,P); };
/* anello di conci veri */
function r10Ring(c,r0,r1,n,o={}){ const P=[],a0=rnd(0,TAU); for(let i=0;i<n;i++){ const a=a0+i/n*TAU+rnd(-.04,.04),b=a0+(i+1)/n*TAU-.045+rnd(-.03,.03),A=r1+rnd(-1.2,1.2),B=r0+rnd(-.8,.8),m=(a+b)/2;
    const pt=(q,t)=>[Math.cos(t)*q,Math.sin(t)*q]; P.push(P9([pt(B,a),pt(A,a),pt(A*1.01,m),pt(A,b),pt(B,b),pt(B*.99,m)],{z:o.z||0,h:o.h||8,bev:3,m:R()<.3?'s2':(R()<.2?'s3':'s')})); }
  r9Carve(c,r1*2+6,r1*2+6,P,{res:o.res||8}); }
function r10Hole(c,r,inner){ const g=c.createRadialGradient(r*.25,r*.25,r*.1,0,0,r); g.addColorStop(0,inner||'#040303'); g.addColorStop(.75,'#0c0a08'); g.addColorStop(1,'#241d15'); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); }
function r10Coals(c,r,n){ for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*r,x=Math.cos(a)*d,y=Math.sin(a)*d,s=rnd(1.6,4); const hot=R()<.4*(1-d/r)+.15;
    c.fillStyle=hot?`rgb(${ri(180,250)},${ri(56,110)},12)`:`rgb(${ri(22,58)},${ri(14,26)},${ri(10,16)})`; r10Blob(c,x,y,s,s*.8); c.fill(); c.fillStyle=hot?'rgba(255,220,130,.75)':'rgba(200,190,180,.3)'; c.beginPath(); c.arc(x-s*.25,y-s*.3,s*.28,0,TAU); c.fill(); } }
function r10Fire(c,r,flames){ r10Coals(c,r,r*r*.22|0); for(const [x,y,s] of flames)r6Fire(c,x,y,s); }

/* ---- bracieri ---- */
function r10Brazier(c,rad,pal){ r6Glow(c,0,0,rad*2.3,rad*2.3); r4Shadow(c,()=>{c.beginPath();c.arc(0,0,rad,0,TAU);},7,11,9,.65);
  const bowl=(r,k)=>{ const g=c.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r); g.addColorStop(0,r8rgb(pal[2],k)); g.addColorStop(.55,r8rgb(pal[1],k)); g.addColorStop(1,r8rgb(pal[0],k)); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); };
  bowl(rad,1); r8Tarnish(c,-rad*.7,-rad*.7,rad*1.4,rad*1.4,rad*9|0); bowl(rad*.8,.6); r10Hole(c,rad*.72);
  for(let i=0;i<12;i++){ const a=i/12*TAU; r8Knob(c,Math.cos(a)*rad*.9,Math.sin(a)*rad*.9,rad*.09,pal); }
  r10Fire(c,rad*.66,[[-rad*.2,rad*.18,rad*.42],[rad*.22,rad*.1,rad*.36],[0,rad*.28,rad*.55]]); }

/* ---- fossa del fuoco, falò ---- */
function r10FirePit(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,33,0,TAU);},6,9,8,.55); r10Hole(c,30); r6Glow(c,0,0,54,54); r10Ring(c,21,34,10,{h:9}); r10Fire(c,19,[[-6,6,13],[7,3,11],[0,9,17]]); }
function r10Log(c,x,y,a,len,r){ c.save(); c.translate(x,y); c.rotate(a); r4Shadow(c,()=>rr(c,-len/2,-r,len,2*r,r*.6),3,5,5,.65); const s0=ri(1,600);
  const img=r4Relief(len+2,r*2+4,Math.min(8,r6Res()),(px,py)=>{ const v=py/r; if(Math.abs(px)>len/2-fbm(py*.5,3,2,s0)*3||Math.abs(v)>1)return null; return Math.sqrt(1-v*v)*r+Math.abs(fbm(px*.07,py*.55,3,s0+1)-.5)*3.4; },
    (px,py,z,g)=>{ let col=rxC([40,26,16],[104,76,50],clamp(fbm(px*.08,py*.5,4,s0+2)*2-.5)); col=rxC(col,[70,82,40],rxSm(.6,.74,fbm(px*.1+9,py*.1,4,s0+3))*[0,.5,.9][WEAR]); const q=(g-.5)*34; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-len/2-1,-r-2,len+2,r*2+4);
  for(const s of [-1,1]){ const x0=s*(len/2-2); c.fillStyle='#b08a56'; c.beginPath(); c.ellipse(x0,0,r*.38,r*.86,0,0,TAU); c.fill(); c.strokeStyle='rgba(70,44,18,.75)'; c.lineWidth=.5; for(const k of [.65,.4,.18]){ c.beginPath(); c.ellipse(x0,0,r*.38*k,r*.86*k,0,0,TAU); c.stroke(); } c.beginPath(); c.moveTo(x0,0); c.lineTo(x0+s*r*.2,-r*.6); c.stroke(); } c.restore(); }
function r10Campfire(c){ r6Glow(c,0,0,44,44); r7Stain(c,0,0,22,'24,18,14',.6); r4Speck(c,-24,-24,48,48,220,['rgba(150,140,128,.6)','rgba(26,18,12,.75)']);
  r10Ring(c,20,29,11,{h:8}); for(const a of [.4,1.9,3.5,5.1])r6Log(c,Math.cos(a)*9,Math.sin(a)*9,22,3.2,a); r10Fire(c,11,[[-4,4,10],[5,2,9],[0,6,15]]); }

/* ---- fossa di pietra, pozzo, vasca, fontana ---- */
function r10Water(c,r,rings){ const s0=ri(1,600); const g=c.createRadialGradient(r*.2,r*.25,r*.1,0,0,r); g.addColorStop(0,'#2f6068'); g.addColorStop(.7,'#21474e'); g.addColorStop(1,'#122a2e'); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill();
  c.save(); c.clip(); for(let i=0;i<14;i++){ const x=rnd(-r,r),y=rnd(-r,r); c.fillStyle=`rgba(${R()<.5?'4,18,22':'140,190,186'},.16)`; r10Blob(c,x,y,rnd(4,10),rnd(2,5)); c.fill(); }
  const arc=(x,y,q,a)=>{ const t=rnd(0,TAU); c.strokeStyle=`rgba(200,232,230,${a})`; c.lineWidth=rnd(.4,.9); c.beginPath(); c.ellipse(x,y,q,q*rnd(.9,1),0,t,t+rnd(.8,2.2)); c.stroke(); };
  for(let i=0;i<30;i++)arc(rnd(-r*.8,r*.8),rnd(-r*.8,r*.8),rnd(2,6),rnd(.2,.55)); if(rings)for(const [q,a] of rings)for(let i=0;i<7;i++)arc(0,0,q+rnd(-1,1),a);
  if(WEAR>0)for(let i=0;i<[0,18,50][WEAR];i++){ const a=rnd(0,TAU),q=r-rnd(0,r*.3); c.fillStyle=`rgba(${ri(60,90)},${ri(92,120)},40,.75)`; c.beginPath(); c.ellipse(Math.cos(a)*q,Math.sin(a)*q,rnd(1,2.4),rnd(.8,1.6),a,0,TAU); c.fill(); }
  c.lineWidth=7; c.strokeStyle='rgba(0,0,0,.4)'; c.beginPath(); c.arc(3,4,r+2,0,TAU); c.stroke(); c.restore(); }
function r10Pit(c){ r10Hole(c,26); r10Ring(c,23,34,12,{h:9}); }
function r10Basin(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,40,0,TAU);},7,10,9,.6); r10Water(c,31); r10Ring(c,30,41,14,{h:9}); }
function r10Fountain(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,40,0,TAU);},7,10,9,.6); r10Water(c,31,[[14,.6],[21,.4],[27,.25]]); r10Ring(c,30,41,14,{h:9});
  r4Shadow(c,()=>{c.beginPath();c.arc(0,0,10,0,TAU);},5,8,6,.55); r9Carve(c,26,26,[E9(0,0,11,11,{h:12}),E9(0,0,7.5,7.5,{z:10,h:4,neg:true,m:'s2'}),E9(0,0,3.4,3.4,{z:11,h:5,m:'s3'})],{res:9});
  c.strokeStyle='rgba(210,240,240,.8)'; c.lineWidth=1; for(let i=0;i<5;i++){ const a=i/5*TAU+.4; c.beginPath(); c.moveTo(Math.cos(a)*3,Math.sin(a)*3); c.quadraticCurveTo(Math.cos(a+.15)*12,Math.sin(a+.15)*12,Math.cos(a)*17,Math.sin(a)*17); c.stroke(); c.fillStyle='rgba(225,248,248,.7)'; for(let j=0;j<5;j++){ c.beginPath(); c.arc(Math.cos(a)*17+rnd(-2.5,2.5),Math.sin(a)*17+rnd(-2.5,2.5),rnd(.4,1),0,TAU); c.fill(); } } }
function r10Well(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,32,0,TAU);},9,14,11,.65); r10Hole(c,22,'#0a1c24'); c.strokeStyle='rgba(140,190,200,.35)'; c.lineWidth=.8; c.beginPath(); c.arc(4,5,9,.2,1.8); c.stroke(); r10Ring(c,21,33,12,{h:11});
  for(const s of [-1,1])r5Post(c,s*30,-2,4.6,7); r5Plank(c,-34,-4,68,7,30,{z:3,sb:5,sy:8,sx:5}); c.strokeStyle='#9a825a'; c.lineWidth=1.3; for(let x=-9;x<8;x+=1.7){ c.beginPath(); c.moveTo(x,-4.4); c.lineTo(x+1.4,3.4); c.stroke(); } c.beginPath(); c.moveTo(7,2); c.quadraticCurveTo(10,7,8,12); c.stroke();
  r4Shadow(c,()=>{c.beginPath();c.arc(8,15,6,0,TAU);},4,7,5,.6); c.save(); c.translate(8,15); r6RoundTop(c,6.4,28); c.restore(); }

/* ---- lava ---- */
function r10Lava(c){ const W=120,H=40,s0=ri(1,600);
  const half=x=>{ const t=x/(W/2); return Math.max(0,1-t*t*t*t)*(9+fbm(x*.07,3,3,s0)*15-5); }, mid=x=>(fbm(x*.045,9,3,s0+1)-.5)*20;
  const P=[]; for(let x=-W/2+4;x<=W/2-4;x+=4)P.push([x,mid(x)-half(x)-4+rnd(-1.5,1.5)]); for(let x=W/2-4;x>=-W/2+4;x-=4)P.push([x,mid(x)+half(x)+4+rnd(-1.5,1.5)]);
  const g0=c.createRadialGradient(0,0,6,0,0,66); g0.addColorStop(0,'rgba(255,110,20,.4)'); g0.addColorStop(1,'rgba(255,80,0,0)'); c.save(); c.scale(1,.55); c.fillStyle=g0; c.fillRect(-66,-66,132,132); c.restore();
  c.fillStyle='#1c120d'; r4Poly(c,P); c.fill();
  const img=r4Relief(W,H+16,Math.min(7,r6Res()),(x,y)=>{ const d=Math.abs(y-mid(x))-half(x); if(d>3.4||half(x)<=.5)return null; if(d>0)return 4+fbm(x*.25,y*.25,4,s0+2)*4-d*.5; const f=fbm(x*.09+fbm(y*.12,x*.05,2,s0)*2.5,y*.13,4,s0+3); return f>.54?1.6+(f-.54)*22:0; },
    (x,y,z,g)=>{ const d=Math.abs(y-mid(x))-half(x); const q=(g-.5)*30;
      if(d>0){ const col=rxC([30,20,16],[86,62,50],fbm(x*.18,y*.18,4,s0+5)*1.8-.4); const hot=clamp(1-d/2.2)*.7; return [col[0]+q+hot*150,col[1]+q+hot*40,col[2]+q]; }
      if(z>1.4){ const col=rxC([34,18,12],[92,40,20],fbm(x*.2,y*.2,3,s0+6)*1.6-.3); return [col[0]+q,col[1]+q*.6,col[2]+q*.4]; }
      const h=fbm(x*.1,y*.1,4,s0+7)+clamp(-d/10)*.25; const col=h<.55?rxC([190,50,8],[250,120,14],clamp((h-.3)*4)):rxC([250,120,14],[255,226,110],clamp((h-.55)*3.4)); return [col[0],col[1]+q*.5,col[2]]; });
  c.drawImage(img,-W/2,-(H+16)/2,W,H+16); }

/* ---- scala a chiocciola ---- */
function r10Spiral(c){ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,45,0,TAU);},5,8,8,.55); r10Hole(c,43);
  const n=13; for(let i=0;i<n;i++){ const a=-.2+i/n*TAU*.985,b=a+TAU/n*.96, P=[]; P.push([Math.cos(a)*9,Math.sin(a)*9]); for(let t=0;t<=1.001;t+=.25){ const q=a+(b-a)*t; P.push([Math.cos(q)*(41+rnd(-.7,.7)),Math.sin(q)*(41+rnd(-.7,.7))]); } P.push([Math.cos(b)*9,Math.sin(b)*9]);
    r9Carve(c,92,92,[P9(P,{h:5,bev:2,m:'s3',tint:30-i*9})],{res:6});
    c.fillStyle=`rgba(4,2,0,${.04+i*.055})`; r4Poly(c,P); c.fill(); c.strokeStyle='rgba(0,0,0,.75)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(Math.cos(a)*10,Math.sin(a)*10); c.lineTo(Math.cos(a)*40,Math.sin(a)*40); c.stroke(); c.strokeStyle=`rgba(250,236,206,${.6-i*.04})`; c.lineWidth=1.1; c.beginPath(); c.moveTo(Math.cos(a+.05)*11,Math.sin(a+.05)*11); c.lineTo(Math.cos(a+.035)*40,Math.sin(a+.035)*40); c.stroke(); }
  r10Ring(c,41,48,18,{h:7,res:6}); r4Shadow(c,()=>{c.beginPath();c.arc(0,0,9,0,TAU);},5,8,6,.7); r9Carve(c,24,24,[E9(0,0,10,10,{h:9,m:'s'}),E9(0,0,5.5,5.5,{z:8,h:4,m:'s3'})],{res:9}); }

/* ---- grata ---- */
function r10Grate(c){ r4Shadow(c,()=>c.rect(-24,-24,48,48),2,3,4,.5); r9Carve(c,54,54,[B9(0,0,50,50,{h:5,bev:2,m:'s2'}),B9(0,0,38,38,{z:0,h:5,bev:1,neg:true,m:'dark'})],{res:8});
  c.fillStyle='#030202'; c.fillRect(-19,-19,38,38);
  for(let x=-13;x<=13;x+=6.5)r8Metal(c,x-1.6,-20,3.2,40,R8IRON,1.5,false); for(const y of [-10,10])r8Metal(c,-20,y-2,40,4,R8IRON,1.5,false);
  for(let x=-13;x<=13;x+=6.5)for(const y of [-10,10])r8Knob(c,x,y,1.3,R8IRON); r4Speck(c,-19,-19,38,38,[8,30,70][WEAR],['rgba(130,66,28,.8)','rgba(60,30,12,.8)']);
  for(const sx of [-1,1])for(const sy of [-1,1])r8Knob(c,sx*21.5,sy*21.5,1.8,R8IRON); }

/* ---- cristalli ---- */
function r10Crystals(c,rgb){ const g0=c.createRadialGradient(0,0,4,0,0,50); g0.addColorStop(0,`rgba(${rgb},.5)`); g0.addColorStop(1,`rgba(${rgb},0)`); c.fillStyle=g0; c.fillRect(-50,-50,100,100); const col=rgb.split(',').map(Number);
  for(let i=0;i<7;i++){ const a=rnd(0,TAU),d=rnd(8,17); c.save(); c.translate(Math.cos(a)*d,Math.sin(a)*d); const b=rxBoulder(rnd(5,8),{dark:true}); c.drawImage(b.cv,-b.w/2,-b.w/2,b.w,b.w); c.restore(); }
  const shard=(a,len,w,off)=>{ c.save(); c.rotate(a); c.translate(off,0); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=3*K; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K; c.fillStyle=r8rgb(col,.7); r4Poly(c,[[0,-w*.7],[len*.72,-w],[len,0],[len*.72,w],[0,w*.7]]); c.fill(); c.shadowColor='transparent';
      const up=Math.sin(a-.8)>0?1:-1; const face=(P,k,al)=>{ const g=c.createLinearGradient(0,0,len,0); g.addColorStop(0,`rgba(${col.map(v=>v*k*.5|0)},${al})`); g.addColorStop(1,`rgba(${col.map(v=>Math.min(255,v*k+50*(k>1))|0)},${al})`); c.fillStyle=g; r4Poly(c,P); c.fill(); };
      face([[0,-w*.7],[len*.72,-w],[len,0],[len*.66,-w*.22],[0,-w*.2]],up>0?1.35:.6,1); face([[0,-w*.2],[len*.66,-w*.22],[len,0],[len*.66,w*.35],[0,w*.25]],1,1); face([[0,w*.25],[len*.66,w*.35],[len,0],[len*.72,w],[0,w*.7]],up>0?.6:1.35,1);
      c.strokeStyle='rgba(255,255,255,.65)'; c.lineWidth=.5; c.beginPath(); c.moveTo(2,-w*.2); c.lineTo(len*.66,-w*.22); c.lineTo(len,0); c.stroke(); c.restore(); };
  const a0=rnd(0,1); for(let i=0;i<7;i++)shard(a0+i/7*TAU+rnd(-.25,.25),rnd(24,34),rnd(4.5,7),rnd(1,5)); for(let i=0;i<5;i++)shard(a0+i/5*TAU+rnd(.2,.7),rnd(12,20),rnd(3.5,5),0);
  r4Speck(c,-30,-30,60,60,26,[`rgba(${rgb},.9)`,'rgba(255,255,255,.75)']); }

r6Set('b_braciere',c=>r10Brazier(c,24,R8BRZ),32); r6Set('braciere',c=>r10Brazier(c,20,R8G),32);
r6Set('fossa_fuoco',r10FirePit,22); r6Set('falo',r10Campfire,16); r6Set('fossa_pietra',r10Pit,8); r6Set('vasca_tonda',r10Basin,10); r6Set('fontana',r10Fountain,10); r6Set('pozzo',r10Well,14);
r6Set('fossa_lava',r10Lava,16); r6Set('scala_spirale',r10Spiral,10); r6Set('grata',r10Grate,6);
r6Set('tronco',c=>r10Log(c,0,0,Math.PI/2,76,11),10); r6Set('ponte_assi',c=>plankBridge(c),10);
r6Set('cristalli_viola',c=>r10Crystals(c,'150,70,196'),16); r6Set('cristalli_blu',c=>r10Crystals(c,'60,140,196'),16); r6Set('cristalli_verdi',c=>r10Crystals(c,'52,170,96'),16);
r6Set('roccia',c=>{ r4Shadow(c,()=>{c.beginPath();c.arc(0,0,22,0,TAU);},7,10,9,.6); const b=rxBoulder(26,{moss:WEAR>0}); c.drawImage(b.cv,-b.w/2,-b.w/2,b.w,b.w); },12);

function board_lista3(){ return r6Board(600,480,[
  ['b_braciere',55,75,'Braciere bronzo',135,null,1.5],['braciere',150,75,'Braciere',135,null,1.5],['fossa_fuoco',250,75,'Fossa del fuoco',135,null,1.4],['falo',360,75,'Falò',135,null,1.4],['fossa_lava',500,75,'Fessura di lava',135,null,1.4],
  ['fontana',70,210,'Fontana',285,null,1.5],['vasca_tonda',200,210,'Vasca tonda',285,null,1.5],['pozzo',325,210,'Pozzo',285,null,1.5],['fossa_pietra',435,210,'Fossa bordata',285,null,1.5],['grata',540,210,'Grata',285,null,1.5],
  ['scala_spirale',75,370,'Scala a chiocciola',450,null,1.45],['cristalli_viola',190,340,'Cristalli viola',395,null,1.4],['cristalli_blu',285,340,'Blu',395,null,1.4],['cristalli_verdi',380,340,'Verdi',395,null,1.4],
  ['tronco',460,365,'Tronco',440,null,1.35],['ponte_assi',560,380,'Ponte di assi',472,null,1.05],['roccia',280,435,'Roccia',470,null,1.2]]); }
