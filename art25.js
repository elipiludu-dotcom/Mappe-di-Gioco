/* Bozze: ampolle, cadaveri, topi, oggetti rotti, ponte di pietra */
Object.assign(M9,{ pelle:{a:[128,92,70],b:[188,148,118],moss:0}, pallida:{a:[112,104,88],b:[170,162,138],moss:0}, tunica:{a:[40,52,44],b:[86,100,82],moss:0,weave:1}, braghe:{a:[48,36,24],b:[96,74,50],moss:0,weave:1},
  cuoio:{a:[34,20,10],b:[84,52,28],moss:0}, capelli:{a:[24,14,6],b:[66,42,22],moss:0}, telo:{a:[134,124,100],b:[208,198,170],moss:0,weave:1}, topo:{a:[44,36,30],b:[104,90,74],moss:0}, rosa:{a:[120,76,70],b:[176,124,110],moss:0} });
const R13=(m,rough=.35)=>({m,rough});
const r13Sh=(c,dx,dy,blur,a,fn)=>{ c.save(); c.shadowColor=`rgba(0,0,0,${a})`; c.shadowBlur=blur*K; c.shadowOffsetX=dx*K; c.shadowOffsetY=dy*K; fn(); c.restore(); };

/* ---- ampolle ---- */
function r13Flask(c,x,y,r,rgb){ const col=(k,a=1)=>`rgba(${rgb.map(v=>clamp(v*k,0,255)|0).join(',')},${a})`;
  r7Stain(c,x+r*.7,y+r*.9,r*1.7,'0,0,0',.6); r7Stain(c,x+r*1.1,y+r*1.2,r*.9,rgb.join(','),.45);
  const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r); g.addColorStop(0,col(1.5)); g.addColorStop(.55,col(.85)); g.addColorStop(.88,col(.4)); g.addColorStop(1,'rgba(190,215,215,.75)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  c.strokeStyle=col(1.7,.8); c.lineWidth=r*.1; c.beginPath(); c.arc(x,y,r*.68,.35,1.9); c.stroke();
  c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=r*.13; c.lineCap='round'; c.beginPath(); c.arc(x,y,r*.76,3.5,4.4); c.stroke(); c.fillStyle='rgba(255,255,255,.9)'; c.beginPath(); c.arc(x-r*.42,y-r*.12,r*.08,0,TAU); c.fill();
  const nx=x+r*.08,ny=y-r*.2; r13Sh(c,r*.18,r*.25,r*.3,.55,()=>{ c.fillStyle='rgba(170,200,200,.85)'; c.beginPath(); c.arc(nx,ny,r*.43,0,TAU); c.fill(); });
  c.strokeStyle='rgba(240,252,252,.9)'; c.lineWidth=r*.08; c.beginPath(); c.arc(nx,ny,r*.4,3,5.2); c.stroke();
  const k=c.createRadialGradient(nx-r*.1,ny-r*.1,0,nx,ny,r*.3); k.addColorStop(0,'#c79c66'); k.addColorStop(1,'#6a4824'); c.fillStyle=k; c.beginPath(); c.arc(nx,ny,r*.28,0,TAU); c.fill(); r4Speck(c,nx-r*.22,ny-r*.22,r*.44,r*.44,12,['rgba(40,24,10,.75)','rgba(230,200,150,.6)']); }

/* ---- cadaveri ---- */
function r13Blood(c,x,y,rx,ry){ const P=[]; for(let i=0;i<18;i++){ const a=i/18*TAU,k=rnd(.72,1.18); P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]); }
  const g=c.createRadialGradient(x,y,2,x,y,Math.max(rx,ry)*1.1); g.addColorStop(0,'rgba(66,6,6,.95)'); g.addColorStop(.75,'rgba(92,12,8,.9)'); g.addColorStop(1,'rgba(70,8,6,.7)'); c.fillStyle=g; r4Blob(c,P); c.fill();
  c.strokeStyle='rgba(255,190,180,.3)'; c.lineWidth=.8; c.beginPath(); c.ellipse(x,y,rx*.6,ry*.6,0,3.4,4.5); c.stroke(); for(let i=0;i<16;i++){ const a=rnd(0,TAU),d=rnd(1.05,1.5); c.fillStyle='rgba(78,8,6,.85)'; c.beginPath(); c.arc(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,rnd(.4,1.5),0,TAU); c.fill(); } }
const r13Body=(c,P,o={})=>r13Sh(c,3,5,4,.65,()=>r9Carve(c,76,92,P,{res:10,...o}));
const Cp=(ax,ay,bx,by,r1,r2,z,m,rough=.35)=>C9(ax,ay,bx,by,r1,r2,{z,m,rough}), Ep=(x,y,rx,ry,z,m,a=0,h,rough=.35)=>E9(x,y,rx,ry,{z,m,a,h:h||Math.min(rx,ry),rough});
function r13Fresh(c,o={}){ if(o.sangue)r13Blood(c,6,-9,23,18);
  r13Body(c,[ Cp(-4,10,-11,24,4.4,3.4,0,'braghe'),Cp(-11,24,-12,37,3.4,2.8,0,'braghe'), Cp(4,10,13,21,4.4,3.4,0,'braghe'),Cp(13,21,8,33,3.4,2.8,0,'braghe'),
    Ep(-12.5,39,3.4,5,0,'cuoio',.15), Ep(7,35.5,3.4,5,0,'cuoio',-.5),
    Cp(-8,-14,-20,-8,3.6,3,0,'tunica'),Cp(-20,-8,-23,5,3,2.4,0,'pelle'),Ep(-23.5,8,2.6,3.4,0,'pelle'), Cp(8,-14,18,-23,3.6,3,0,'tunica'),Cp(18,-23,14,-34,2.8,2.4,0,'pelle'),Ep(13,-36.5,2.6,3.4,0,'pelle',-.4),
    Cp(0,-12,0,0,10.5,8.4,1,'tunica'), Cp(0,2,0,10,8,7.6,1,'braghe'), B9(0,2,17,3.4,{z:7,h:2,m:'cuoio',rough:.2}), B9(0,2,4,4,{z:9,h:1.6,m:'s3',rough:.1}),
    Ep(1,-24,6.6,7.2,2,'capelli',.2,7,.9), Ep(2.8,-23.4,4.6,5.6,4,'pelle',.35,6,.15) ]);
  c.fillStyle='rgba(40,18,10,.75)'; for(const [x,y] of [[2,-24.6],[5,-23.6]]){ c.beginPath(); c.ellipse(x,y,1.1,.55,.3,0,TAU); c.fill(); } c.strokeStyle='rgba(70,30,22,.8)'; c.lineWidth=.6; c.beginPath(); c.moveTo(1.8,-20.4); c.lineTo(4.2,-20); c.stroke();
  c.strokeStyle='rgba(10,8,4,.45)'; c.lineWidth=.7; for(const [a,b,d,e] of [[-6,-12,-2,-4],[5,-10,2,-1],[-4,-16,0,-12]]){ c.beginPath(); c.moveTo(a,b); c.lineTo(d,e); c.stroke(); } }
function r13Side(c,o={}){ if(o.sangue)r13Blood(c,-3,-17,19,15);
  r13Body(c,[ Cp(2,12,-15,17,4.6,3.6,0,'braghe'),Cp(-15,17,-8,31,3.4,2.8,0,'braghe'), Ep(-5.5,33,5.2,3.4,0,'cuoio',.5),
    Cp(3,10,-14,6,5,4,3,'braghe'),Cp(-14,6,-11,23,3.8,3,3,'braghe'), Ep(-9,26,4.8,3.4,2,'cuoio',.9),
    Cp(-1,-10,3,8,9,7.6,3,'tunica'), B9(2.6,6,16,3.4,{a:-.25,z:9,h:2,m:'cuoio',rough:.2}),
    Cp(-4,-14,-17,-6,3.2,2.6,0,'tunica'),Ep(-20,-4.5,3.4,2.6,0,'pallida',.5),
    Ep(-6,-23,6.4,6.8,2,'capelli',-.5,7,.9), Ep(-9,-21.5,4,5.4,3.5,'pallida',-.7,5.6,.15),
    Cp(4,-13,-5,-1,3.8,3,10,'tunica'),Cp(-5,-1,-15,-9,2.6,2.2,9,'pallida'),Ep(-17,-11,3,2.6,8,'pallida',.6) ]);
  c.fillStyle='rgba(40,18,10,.75)'; c.beginPath(); c.ellipse(-11,-22.6,1,.5,-.6,0,TAU); c.fill(); }
function r13Skeleton(c){ r7Stain(c,0,0,34,'48,34,16',.65); r4Speck(c,-20,-34,40,70,120,['rgba(70,52,28,.7)','rgba(30,20,8,.6)']);
  for(const [x,y,w,h,a] of [[-7,-8,13,20,.2],[8,6,12,16,-.4],[-4,18,10,13,.5]]){ r13Sh(c,1,2,2,.5,()=>{ c.save(); c.translate(x,y); c.rotate(a); const P=[]; for(let i=0;i<11;i++){ const t=i/11*TAU,k=rnd(.45,1.1); P.push([Math.cos(t)*w/2*k,Math.sin(t)*h/2*k]); } c.fillStyle='#3c4234'; r4Poly(c,P); c.fill(); r4Speck(c,-w/2,-h/2,w,h,40,['rgba(20,24,14,.7)','rgba(120,124,96,.45)']); c.restore(); }); }
  const B=(ax,ay,bx,by,r)=>[Cp(ax,ay,bx,by,r,r,1,'bone',.2),Ep(ax,ay,r*1.7,r*1.7,1,'bone'),Ep(bx,by,r*1.6,r*1.6,1,'bone')];
  const P=[...B(-3,12,-9,25,1.4),...B(-9,25,-10,38,1.1),...B(3,12,12,22,1.4),...B(12,22,9,35,1.1),...B(-9,-14,-19,-6,1.2),...B(-19,-6,-22,6,.9),...B(9,-14,19,-21,1.2),...B(19,-21,16,-33,.9)];
  for(let y=-18;y<11;y+=3.6)P.push(Ep(0,y,1.9,1.6,2,'bone'));
  for(let i=0;i<6;i++){ const y=-14+i*2.9,w=9.5-i*.5; for(const s of [-1,1])P.push(Cp(s*1.5,y,s*w*.7,y-.8,1,.85,1,'bone',.15),Cp(s*w*.7,y-.8,s*w,y+2.6,.85,.6,0,'bone',.15)); }
  P.push(Ep(-4.4,10,5,3.6,0,'bone',.5),Ep(4.4,10,5,3.6,0,'bone',-.5),Ep(0,11,2.6,2.6,1,'bone'),Cp(-1,-17,-9,-14,1,1,1,'bone'),Cp(1,-17,9,-14,1,1,1,'bone'));
  for(const [x,y] of [[-22,8],[16,-35],[-11,40],[9,37]])for(let i=-1;i<=1;i++)P.push(Cp(x+i*1.4,y,x+i*2.4,y+(y<0?-3.4:3.4),.55,.45,0,'bone',.1));
  r13Body(c,P,{res:10}); c.save(); c.translate(1.5,-26); c.rotate(.35); r13Sh(c,2,3,3,.6,()=>r4Skull(c,0,0,.62,0)); c.restore(); }
function r13Shroud(c,o={}){ if(o.sangue)r13Blood(c,5,-14,17,15); r7Stain(c,0,2,36,'0,0,0',.35);
  const edge=[[-13,-36],[2,-40],[14,-33],[17,-16],[15,2],[19,20],[14,38],[2,36],[-9,41],[-16,28],[-14,8],[-19,-10]].map(([x,y])=>[x+rnd(-1.5,1.5),y+rnd(-1.5,1.5)]);
  r13Body(c,[ P9(edge,{h:3,bev:4,m:'telo',rough:1.1}), Ep(0,-25,8,8.6,1,'telo',0,9), Cp(0,-12,0,5,11,9,1,'telo'), Cp(-4,7,-6,28,5,4,1,'telo'),Cp(4,7,7,27,5,4,1,'telo'), Ep(-6.5,31,4,4.6,2,'telo'),Ep(7.5,30,4,4.6,2,'telo') ],{res:10});
  c.lineCap='round'; for(const [a,b,d,e,f,g] of [[-14,-12,-6,-6,2,-10],[15,4,7,6,2,14],[-12,22,-7,14,-1,16],[11,-30,8,-18,13,-8],[-3,10,0,22,-1,34],[-16,-20,-10,-26,-9,-34]]){ for(const [col,lw,dd] of [['rgba(60,50,30,.5)',1.3,0],['rgba(255,248,224,.55)',.8,-1.1]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(a+dd,b+dd); c.quadraticCurveTo(d+dd,e+dd,f+dd,g+dd); c.stroke(); } }
  r13Sh(c,2,3,3,.6,()=>r9Carve(c,76,92,[Ep(14,39,3,4.6,0,'cuoio',-.6),Ep(-21,6,2.4,3.4,0,'pallida',.3)],{res:10})); }

/* ---- topo ---- */
function r13Rat(c){ c.lineCap='round'; r13Sh(c,2,3,2,.6,()=>{ const T=t=>[Math.sin(t*4.2)*4.5*t,8+t*17]; for(let i=0;i<22;i++){ const a=T(i/22),b=T((i+1)/22); c.strokeStyle=i%2?'#8d6258':'#9c7064'; c.lineWidth=2.2-i*.08; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } });
  r13Sh(c,2,3,2.5,.65,()=>r9Carve(c,26,34,[Ep(-4.6,6.5,2.4,1.3,0,'rosa',.5),Ep(4.6,6.5,2.4,1.3,0,'rosa',-.5),Ep(-3.8,-4,2,1.1,0,'rosa',-.6),Ep(3.8,-4,2,1.1,0,'rosa',.6), Ep(0,3,5.4,7.4,0,'topo',0,6,.9),Ep(0,-4,3.9,5,1,'topo',0,5,.9),Cp(0,-6,0,-12.4,3,.8,2,'topo',.5), Ep(-3,-6.2,2,1.8,5,'rosa'),Ep(3,-6.2,2,1.8,5,'rosa'),Ep(0,-12.6,.9,.9,3.4,'rosa')],{res:12}));
  for(const s of [-1,1]){ c.fillStyle='#0a0604'; c.beginPath(); c.arc(s*1.7,-9,.75,0,TAU); c.fill(); c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(s*1.7-.2,-9.2,.22,0,TAU); c.fill(); c.strokeStyle='rgba(215,205,190,.6)'; c.lineWidth=.25; for(const d of [-1.5,0,1.5]){ c.beginPath(); c.moveTo(s*.8,-11.4); c.lineTo(s*5.5,-11.4+d); c.stroke(); } } }
function r13Rats(c){ for(const [x,y,a,s] of [[-15,-9,.9,.9],[9,-14,-2.3,.85],[16,8,-.6,1],[-9,13,2.5,.8],[0,0,.1,1.05]]){ c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s); r13Rat(c); c.restore(); } }

/* ---- oggetti rotti ---- */
function r13Splinter(c,x,y,a,len,w,l){ c.save(); c.translate(x,y); c.rotate(a); const P=[[-len/2,-w/2],[len/2-rnd(2,6),-w/2],[len/2+rnd(0,4),-w*.1],[len/2-rnd(3,8),w*.1],[len/2+rnd(-1,2),w/2],[-len/2+rnd(1,5),w/2],[-len/2-rnd(0,3),w*.05]];
  r13Sh(c,2.5,4,3,.65,()=>{ c.fillStyle=`hsl(26,48%,${l}%)`; r4Poly(c,P); c.fill(); }); c.save(); r4Poly(c,P); c.clip();
  for(let i=0;i<w*3;i++){ const py=-w/2+R()*w; c.strokeStyle=R()<.65?`rgba(30,14,4,${rnd(.2,.6)})`:`rgba(222,180,124,${rnd(.15,.4)})`; c.lineWidth=rnd(.3,.8); c.beginPath(); c.moveTo(-len/2,py); c.quadraticCurveTo(0,py+rnd(-1.5,1.5),len/2+3,py+rnd(-1,1)); c.stroke(); }
  c.fillStyle='rgba(224,186,130,.7)'; r4Poly(c,[[len/2-5,-w*.3],[len/2+4,-w*.1],[len/2-4,w*.15]]); c.fill(); c.restore(); c.strokeStyle='rgba(240,206,150,.35)'; c.lineWidth=.6; c.beginPath(); c.moveTo(-len/2,-w/2+.3); c.lineTo(len/2-5,-w/2+.3); c.stroke(); c.restore(); }
function r13Chips(c,n,rx,ry){ for(let i=0;i<n;i++)r13Splinter(c,rnd(-rx,rx),rnd(-ry,ry),rnd(0,TAU),rnd(3,9),rnd(.8,2),rnd(24,44)); }
function r13Crate(c){ r7Stain(c,0,0,30,'0,0,0',.3);
  c.save(); c.translate(-4,-3); c.rotate(-.12); r13Sh(c,5,7,6,.65,()=>{ c.fillStyle='#1b0f07'; c.fillRect(-18,-18,36,36); });
  for(const [x,y,a,len,w,l] of [[-8,-8,.05,20,7,24],[-5,3,-.2,24,7,21],[3,10,.5,18,6,26]])r13Splinter(c,x,y,a,len,w,l);
  r5Plank(c,-18,-18,36,6,33,{z:2}); r5Plank(c,-18,-12,6,30,31,{z:1}); r13Splinter(c,-2,15,0,26,6,34); r13Splinter(c,15,-4,Math.PI/2,17,6,30); for(const [x,y] of [[-15,-15],[15,-15],[-15,9]])r4Nail(c,x,y); c.restore();
  for(const [x,y,a,len] of [[20,13,.8,24],[9,23,-.25,22],[-18,22,2.5,16],[22,-12,-1.1,18]])r13Splinter(c,x,y,a,len,5.4,rnd(27,36)); r13Chips(c,22,32,28); for(let i=0;i<6;i++)r4Nail(c,rnd(-28,28),rnd(-24,26)); }
function r13Chest(c){ r7Stain(c,0,0,34,'0,0,0',.3); r8Loose(c,26,-6,4,38,24);
  c.save(); c.translate(-7,-2); c.rotate(.14); r13Sh(c,5,8,7,.65,()=>{ c.fillStyle='#1a0e06'; rr(c,-24,-15,48,32,2); c.fill(); }); r8Heap(c,6,2,12,8,45,2.8,1,false);
  r5Plank(c,-24,-15,48,5,27,{z:1}); r5Plank(c,-24,-12,5,29,25,{z:1}); r13Splinter(c,-11,14,0,26,6,30); r13Splinter(c,19,-9,Math.PI/2,13,5.6,26); r8Metal(c,-19,-15,6,6,R8IRON,1.2,false); r8Metal(c,-19,11,6,7,R8IRON,1.2,false); c.restore();
  c.save(); c.translate(17,-15); c.rotate(.65); c.scale(.78,.7); r13Sh(c,5,8,7,.65,()=>r8Lid(c,36,28)); c.restore();
  for(const [x,y,a] of [[24,12,.9],[10,23,-.2],[-20,23,2.8]])r13Splinter(c,x,y,a,rnd(15,22),5,rnd(24,32)); c.save(); c.translate(-24,-22); c.rotate(-.7); r13Sh(c,2,3,3,.6,()=>r8Metal(c,-10,-2.5,20,5,R8IRON,1.5,false)); r8Knob(c,-6,0,1.3,R8IRON); c.restore(); r13Chips(c,16,32,26); }
function r13Rack(c){ r7Stain(c,0,6,50,'0,0,0',.25);
  for(const [t,x,y,a,len] of [['sword',-24,14,.5,56],['spear',8,16,.12,74],['axe',22,19,2.2,62],['sabre',-3,24,2.85,52]]){ r13Sh(c,2,3,3,.6,()=>r8Weapon(c,t,x,y,a,len)); }
  c.save(); c.translate(-28,-8); c.rotate(.13); r13Splinter(c,0,-3,0,44,5,24); r13Splinter(c,-3,5,.04,38,5.4,31); c.restore();
  c.save(); c.translate(30,-3); c.rotate(-.34); r13Splinter(c,0,-4,Math.PI,36,5,22); r13Splinter(c,3,4,Math.PI-.08,32,5.4,29); c.restore();
  r8Weapon(c,'sword',-34,-3,1.75,50); for(const [x,y,a] of [[-50,-11,.1],[47,-8,-.5]]){ r13Sh(c,3,5,4,.65,()=>r5Plank(c,x-4,y-10,8,20,25,{z:3,j:.4})); r8Metal(c,x-5,y-5,10,10,R8BRZ,3,false); r8Knob(c,x,y,2.4,R8BRZ); }
  r13Splinter(c,4,-12,.9,19,4,28); r13Chips(c,18,44,20); }

/* ---- ponte di pietra ---- */
function r13Bridge(c,len=200,wid=68){ const L=len,W=wid,p=10;
  r13Sh(c,8,14,12,.7,()=>{ c.fillStyle='#2a241c'; rr(c,-L/2,-W/2,L,W,3); c.fill(); });
  const deck=[]; const rows=4,rh=(W-2*p)/rows; for(let j=0;j<rows;j++){ let x=-L/2+(j%2?-7:0); while(x<L/2){ const w=rnd(13,23); const a=Math.max(-L/2,x),b=Math.min(L/2,x+w); if(b-a>3)deck.push(B9((a+b)/2,-W/2+p+rh*(j+.5),b-a-.9,rh-.9,{h:3.4,bev:1.6,r:1.6,m:R()<.35?'s2':(R()<.2?'s3':'s')})); x+=w; } }
  r9Carve(c,L+4,W+4,deck,{res:6});
  const wear=c.createLinearGradient(0,-W/2+p,0,W/2-p); wear.addColorStop(0,'rgba(0,0,0,.5)'); wear.addColorStop(.28,'rgba(0,0,0,0)'); wear.addColorStop(.5,'rgba(255,240,205,.1)'); wear.addColorStop(.8,'rgba(0,0,0,0)'); wear.addColorStop(1,'rgba(0,0,0,.28)'); c.fillStyle=wear; c.fillRect(-L/2,-W/2+p,L,W-2*p);
  for(const s of [-1,1]){ const y=s*(W/2-p/2),P=[]; let x=-L/2+11; while(x<L/2-11){ let w=rnd(18,26); if(L/2-11-x-w<10)w=L/2-11-x; P.push(B9(x+w/2,y,w-.8,p,{h:8,bev:2.6,r:2,m:R()<.4?'s':'s3'})); x+=w; }
    r13Sh(c,4,7,5,.65,()=>r9Carve(c,L+4,W+16,P,{res:7}));
    for(const e of [-1,1])r13Sh(c,5,8,6,.65,()=>r9Carve(c,L+20,W+30,[B9(e*(L/2-5),y,15,15,{h:10,bev:2.4,r:2,m:'s2'}),B9(e*(L/2-5),y,10,10,{z:8,h:6,bev:4,r:3,m:'s3'})],{res:7})); }
  r9Cracks(c,-L/2+14,-W/2+p,L-28,W-2*p,[1,4,10][WEAR]); }

/* ===== seconda versione: ampolle col collo, topi veri, cadaveri vestiti ===== */
r13Flask=function(c,x,y,r,rgb){ const col=(k,a=1)=>`rgba(${rgb.map(v=>clamp(v*k,0,255)|0).join(',')},${a})`;
  r7Stain(c,x+r*.8,y+r*.9,r*1.7,'0,0,0',.65); r7Stain(c,x+r*1.1,y+r*1.2,r*.9,rgb.join(','),.4);
  const g=c.createRadialGradient(x-r*.35,y-r*.2,r*.1,x,y,r*1.05); g.addColorStop(0,col(1.35)); g.addColorStop(.5,col(.75)); g.addColorStop(.9,col(.32)); g.addColorStop(1,'rgba(180,205,205,.8)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  /* pelo del liquido */ c.fillStyle='rgba(205,228,228,.28)'; c.beginPath(); c.arc(x,y,r*.93,Math.PI*1.08,Math.PI*1.92); c.quadraticCurveTo(x,y-r*.25,x+r*.93*Math.cos(Math.PI*1.08),y+r*.93*Math.sin(Math.PI*1.08)); c.fill();
  c.strokeStyle='rgba(255,255,255,.75)'; c.lineWidth=r*.11; c.lineCap='round'; c.beginPath(); c.arc(x,y,r*.76,2.6,3.55); c.stroke(); c.strokeStyle=col(1.8,.6); c.beginPath(); c.arc(x,y,r*.74,.3,1.4); c.stroke();
  const nw=r*.34,top=y-r*1.85;
  r13Sh(c,r*.25,r*.4,r*.35,.55,()=>{ const n=c.createLinearGradient(x-nw,0,x+nw,0); n.addColorStop(0,'rgba(120,150,150,.95)'); n.addColorStop(.3,'rgba(225,244,242,.95)'); n.addColorStop(.55,col(.8,.95)); n.addColorStop(1,'rgba(52,70,72,.95)'); c.fillStyle=n; c.beginPath(); c.moveTo(x-nw*1.6,y-r*.72); c.quadraticCurveTo(x-nw,y-r*.9,x-nw*.9,y-r*1.2); c.lineTo(x-nw*.9,top); c.lineTo(x+nw*.9,top); c.lineTo(x+nw*.9,y-r*1.2); c.quadraticCurveTo(x+nw,y-r*.9,x+nw*1.6,y-r*.72); c.closePath(); c.fill(); });
  c.fillStyle='rgba(205,232,232,.95)'; c.beginPath(); c.ellipse(x,top,nw*1.3,nw*.6,0,0,TAU); c.fill(); c.fillStyle='rgba(50,70,72,.85)'; c.beginPath(); c.ellipse(x,top,nw*.8,nw*.35,0,0,TAU); c.fill();
  const k=c.createLinearGradient(x-nw,0,x+nw,0); k.addColorStop(0,'#b88e58'); k.addColorStop(.4,'#9a7040'); k.addColorStop(1,'#4c3016'); c.fillStyle=k; rr(c,x-nw*.75,top-nw*1.5,nw*1.5,nw*1.55,nw*.25); c.fill(); c.fillStyle='#c8a06a'; c.beginPath(); c.ellipse(x,top-nw*1.45,nw*.74,nw*.36,0,0,TAU); c.fill(); r4Speck(c,x-nw*.6,top-nw*1.7,nw*1.2,nw*1.5,14,['rgba(50,28,10,.7)','rgba(230,200,150,.5)']);
  c.strokeStyle='#8a744a'; c.lineWidth=r*.1; c.beginPath(); c.moveTo(x-nw,y-r*1.22); c.quadraticCurveTo(x,y-r*1.08,x+nw,y-r*1.22); c.stroke(); };

/* peli disegnati uno a uno */
const r13Fur=(c,cx,cy,rx,ry,n,len,dir,cols)=>{ c.lineCap='round'; for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.sqrt(R()),x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d,t=dir+(x-cx)/rx*.5+rnd(-.2,.2); c.strokeStyle=cols[(R()*cols.length)|0]; c.lineWidth=rnd(.15,.34); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(t)*len*rnd(.6,1.3),y+Math.sin(t)*len*rnd(.6,1.3)); c.stroke(); } };
r13Rat=function(c){ c.lineCap='round'; r13Sh(c,2,3,2,.6,()=>{ const T=t=>[Math.sin(t*4.4)*5*t,8+t*19]; for(let i=0;i<30;i++){ const a=T(i/30),b=T((i+1)/30); c.strokeStyle=i%2?'#6e5048':'#846259'; c.lineWidth=1.8-i*.048; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } });
  for(const s of [-1,1])for(const [px,py,a] of [[s*4.6,-3.5,-.7],[s*5,6.5,.5]]){ c.strokeStyle='#8c665a'; c.lineWidth=1.3; c.beginPath(); c.moveTo(s*2.5,py); c.lineTo(px,py+Math.sin(a)); c.stroke(); c.lineWidth=.4; for(const d of [-1,0,1]){ c.beginPath(); c.moveTo(px,py+Math.sin(a)); c.lineTo(px+s*1.6,py+Math.sin(a)+d*.9-.8); c.stroke(); } }
  r13Sh(c,2,3,2.5,.65,()=>r9Carve(c,26,36,[Ep(0,3.4,4.7,7.6,0,'topo',0,5.4,1.1),Ep(0,-3.6,3.1,4.6,.5,'topo',0,4,1.1),P9([[-2.3,-6],[2.3,-6],[.7,-13],[-.7,-13]],{z:1.5,h:2.6,bev:1.4,m:'topo',rough:.5})],{res:12}));
  const F=['rgba(30,22,16,.55)','rgba(104,88,70,.5)','rgba(138,122,100,.35)','rgba(60,46,34,.6)']; r13Fur(c,0,3.4,4.9,7.8,520,1.7,Math.PI/2,F); r13Fur(c,0,-4,3.2,4.8,200,1.2,Math.PI/2,F);
  for(const s of [-1,1]){ c.fillStyle='#5c4238'; c.beginPath(); c.ellipse(s*2.3,-6,1.35,1.15,s*.5,0,TAU); c.fill(); c.fillStyle='#8a6258'; c.beginPath(); c.ellipse(s*2.3,-6.2,.8,.65,s*.5,0,TAU); c.fill(); c.fillStyle='#050302'; c.beginPath(); c.arc(s*1.35,-9,.45,0,TAU); c.fill(); c.strokeStyle='rgba(205,196,180,.5)'; c.lineWidth=.18; for(const d of [-1,.4,1.8]){ c.beginPath(); c.moveTo(s*.6,-11.6); c.quadraticCurveTo(s*3,-12+d*.4,s*4.8,-11+d); c.stroke(); } }
  c.fillStyle='#7a524a'; c.beginPath(); c.arc(0,-13,.65,0,TAU); c.fill(); };

/* cadaveri: arti più continui, mani con dita, capelli a ciocche, pieghe */
const r13Hand=(c,x,y,a,skin='#a87c60')=>{ c.save(); c.translate(x,y); c.rotate(a); c.scale(.8,.8); r13Sh(c,1.5,2.5,1.5,.55,()=>{ c.strokeStyle=skin; c.lineCap='round'; c.lineWidth=1.25; [[-2,-.55,3.4],[-.7,-.15,4.6],[.7,.1,4.8],[2,.4,3.8]].forEach(([bx,sp,l])=>{ c.beginPath(); c.moveTo(bx,1); c.quadraticCurveTo(bx+sp*2,l*.7+1,bx+sp*4.4,l+1); c.stroke(); }); c.lineWidth=1.5; c.beginPath(); c.moveTo(-2,-.5); c.lineTo(-4.6,2); c.stroke(); c.fillStyle=skin; c.beginPath(); c.ellipse(0,0,2.9,2.7,0,0,TAU); c.fill(); }); r4Speck(c,-3,-2,6,6,14,['rgba(80,40,26,.45)','rgba(222,182,150,.45)']); c.restore(); };
const r13Hair=(c,x,y,rx,ry,dir,n=170)=>r13Fur(c,x,y,rx,ry,n,2.4,dir,['rgba(26,14,6,.9)','rgba(62,40,20,.85)','rgba(96,68,40,.55)','rgba(44,26,12,.9)']);
const r13Folds=(c,L)=>{ c.lineCap='round'; for(const [a,b,d,e,f,g] of L){ for(const [col,lw,dd] of [['rgba(8,6,2,.5)',1.2,0],['rgba(220,226,200,.22)',.8,-.9]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(a+dd,b+dd); c.quadraticCurveTo(d+dd,e+dd,f+dd,g+dd); c.stroke(); } } };
r13Fresh=function(c,o={}){ if(o.sangue)r13Blood(c,7,-10,22,18);
  r13Body(c,[ Cp(-4,9,-11,23,4.8,3.6,0,'braghe',.9),Cp(-11,23,-12,36,3.7,3,0,'braghe',.9), Cp(4,9,13,20,4.8,3.6,0,'braghe',.9),Cp(13,20,8,32,3.7,3,0,'braghe',.9),
    Cp(-12,35,-13,42,3.3,2.8,.5,'cuoio'), Cp(8,31,5.5,38,3.3,2.8,.5,'cuoio'),
    Cp(-7,-14,-19,-8,4.2,3.2,0,'tunica',.9),Cp(-19,-8,-22,3,3.1,2.2,0,'tunica',.9), Cp(7,-14,18,-22,4.2,3.2,0,'tunica',.9),Cp(18,-22,15,-32,3,2.2,0,'tunica',.9),
    P9([[-9,-17],[-3,-19],[4,-19],[10,-16],[8,-5],[7,3],[9,11],[-1,12],[-9,10],[-7,0],[-9,-8]],{z:1,h:7,bev:6,m:'tunica',rough:1.1}), B9(0,2,15.5,3,{z:7,h:1.8,m:'cuoio',rough:.2}), B9(0,2,3.4,3.6,{z:8.6,h:1.4,m:'s3',rough:.1}),
    Cp(.5,-18,1.5,-21,2.8,2.8,3,'pelle',.15), Ep(1.8,-24.6,4.9,6,3,'pelle',.3,6,.15) ]);
  r13Hand(c,-22.8,6.6,.2); r13Hand(c,14.4,-35,Math.PI-.3);
  c.fillStyle='#2e1c0c'; c.beginPath(); c.ellipse(-.6,-28,6,4.6,-.5,0,TAU); c.fill(); r13Hair(c,-2.2,-26.6,3.6,5.6,2.5,230); r13Hair(c,1.4,-30,4.2,2.2,-.5,90);
  c.strokeStyle='rgba(52,26,14,.8)'; c.lineWidth=.55; c.lineCap='round'; for(const [x,y] of [[1.6,-25.6],[4.8,-24.6]]){ c.beginPath(); c.moveTo(x-.9,y); c.quadraticCurveTo(x,y+.6,x+.9,y+.2); c.stroke(); c.beginPath(); c.moveTo(x-1,y-1.4); c.lineTo(x+1.1,y-1.1); c.stroke(); } c.beginPath(); c.moveTo(3,-24.4); c.lineTo(2.9,-22.4); c.stroke(); c.beginPath(); c.moveTo(1.4,-21); c.lineTo(3.8,-20.5); c.stroke();
  r13Folds(c,[[-7,-13,-2,-9,1,-3],[7,-12,3,-7,4,0],[-6,5,-3,8,-5,11],[-4,-17,0,-13,4,-18],[-9,11,-8,18,-11,22],[8,13,10,17,13,19],[-16,-10,-13,-12,-9,-14]]); };
r13Side=function(c,o={}){ if(o.sangue)r13Blood(c,-4,-18,17,14);
  r13Body(c,[ Cp(2,11,-14,17,5,3.8,0,'braghe',.9),Cp(-14,17,-8,30,3.6,3,0,'braghe',.9), Cp(-7.5,29,-3,35,3.3,2.8,.5,'cuoio'),
    Cp(4,9,-13,5,5.4,4.2,3,'braghe',.9),Cp(-13,5,-11,21,4,3.1,3,'braghe',.9), Cp(-11,20,-9.5,28,3.3,2.8,3,'cuoio'),
    P9([[-8,-18],[0,-17],[7,-11],[9,-1],[10,10],[2,14],[-5,11],[-3,1],[-9,-8]],{z:2,h:8,bev:7,m:'tunica',rough:1.1}), B9(2.8,8,14,3,{a:-.18,z:9,h:1.8,m:'cuoio',rough:.2}),
    Cp(-6,-14,-17,-7,3.4,2.4,0,'tunica',.9), Cp(-5,-18,-8,-21,2.6,2.6,2,'pallida',.15), Ep(-9.5,-22.5,4.2,5.6,3,'pallida',-.75,5.6,.15),
    Cp(2,-13,-4,-2,4.2,3.2,10,'tunica',.9),Cp(-4,-2,-13,-8,2.8,2,9,'tunica',.9) ]);
  r13Hand(c,-19.5,-5.5,1.3,'#9a8c74'); r13Hand(c,-15.5,-9.6,2,'#9a8c74'); c.fillStyle='#2e1c0c'; c.beginPath(); c.ellipse(-5.4,-25.4,4.8,5.6,-.5,0,TAU); c.fill(); r13Hair(c,-4.6,-24.4,4.6,5.2,-.4,240); r13Hair(c,-8,-27.6,3,2,3.4,60);
  c.strokeStyle='rgba(52,30,18,.8)'; c.lineWidth=.55; c.beginPath(); c.moveTo(-11.8,-23.6); c.quadraticCurveTo(-11,-23,-10.4,-24.2); c.stroke(); c.beginPath(); c.moveTo(-12.4,-21); c.lineTo(-11,-19.8); c.stroke();
  r13Folds(c,[[-5,-14,2,-8,3,0],[7,-7,4,0,7,7],[-2,3,3,6,8,5],[-12,9,-6,8,0,12],[-13,18,-9,20,-8,25]]); };
r13Shroud=function(c,o={}){ if(o.sangue)r13Blood(c,5,-14,17,15); r7Stain(c,0,2,36,'0,0,0',.35);
  const edge=[[-12,-36],[1,-39],[13,-34],[17,-19],[14,-4],[20,12],[16,24],[19,37],[6,35],[-4,41],[-14,34],[-12,18],[-19,6],[-15,-8],[-19,-22]].map(([x,y])=>[x+rnd(-2,2),y+rnd(-2,2)]);
  r13Body(c,[ P9(edge,{h:3,bev:5,m:'telo',rough:2}), Ep(0,-25,9,10,0,'telo',0,8,1.2), Cp(0,-13,0,6,12,10,0,'telo',1.6), Cp(-3,8,-5,29,7,5,0,'telo',1.6),Cp(3,8,6,28,7,5,0,'telo',1.6) ],{res:10});
  c.lineCap='round'; for(const [a,b,d,e,f,g] of [[-17,-20,-8,-14,-3,-17],[16,-22,9,-12,3,-14],[-15,-6,-7,2,2,-1],[18,12,9,8,1,16],[-17,8,-9,12,-5,22],[-1,10,1,24,-2,38],[15,26,10,22,7,32],[-12,32,-7,26,-8,16],[11,-33,6,-25,12,-9],[-11,-34,-7,-26,-12,-12],[-6,-33,1,-30,8,-34],[19,36,12,28,13,16]]){ for(const [col,lw,dd] of [['rgba(48,38,20,.38)',1.8,0],['rgba(255,250,230,.28)',.9,-1.3]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(a+dd,b+dd); c.quadraticCurveTo(d+dd,e+dd,f+dd,g+dd); c.stroke(); } }
  r7Stain(c,3,-9,9,'96,60,30',.45); r7Stain(c,-6,20,12,'80,64,34',.4); r13Hand(c,-17,3,1.2,'#9a8c74'); r13Sh(c,2,3,3,.6,()=>r9Carve(c,76,92,[Cp(14,36,17,43,3,2.6,0,'cuoio')],{res:10})); };
