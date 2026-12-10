/* Oggetti rifatti (bozza 2): stile dipinto caldo come la mappa di riferimento */
function slab(c,x,y,w,h,r,H,S,L,lw=2){ const p=()=>rr(c,x,y,w,h,r); c.save(); softShadow(c,p,5,.45,2,3); c.fillStyle=hsl(H,S,L); p(); c.fill(); c.save(); p(); c.clip();
  const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,240,210,.28)'); g.addColorStop(.5,'rgba(255,240,210,0)'); g.addColorStop(1,'rgba(0,0,0,.34)'); c.fillStyle=g; c.fillRect(x,y,w,h);
  for(let i=0;i<Math.max(10,w*h/60);i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,235,200'},${rnd(.04,.12)})`; c.fillRect(x+R()*w,y+R()*h,rnd(1,3),rnd(1,2.4)); }
  c.strokeStyle='rgba(255,235,200,.5)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(x+1,y+h-1); c.lineTo(x+1,y+1); c.lineTo(x+w-1,y+1); c.stroke(); c.strokeStyle='rgba(0,0,0,.4)'; c.beginPath(); c.moveTo(x+w-1,y+2); c.lineTo(x+w-1,y+h-1); c.lineTo(x+2,y+h-1); c.stroke(); c.restore();
  p(); c.strokeStyle='rgba(14,9,5,.95)'; c.lineWidth=lw; c.lineJoin='round'; c.stroke(); c.restore(); }
function gcoin(c,x,y,r=3.4){ c.save(); c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x+1,y+1.4,r,r*.9,0,0,TAU); c.fill(); const g=c.createRadialGradient(x-r*.4,y-r*.4,.5,x,y,r); g.addColorStop(0,'#fff0a0'); g.addColorStop(.6,'#e8b830'); g.addColorStop(1,'#a8741a'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.strokeStyle='#3a2406'; c.lineWidth=1; c.stroke(); c.strokeStyle='rgba(120,80,10,.7)'; c.lineWidth=.7; c.beginPath(); c.arc(x,y,r*.55,0,TAU); c.stroke(); c.restore(); }
function ggem(c,x,y,col,r=3){ c.save(); c.translate(x,y); c.rotate(rnd(0,3)); c.fillStyle=col; c.strokeStyle='#1a0e04'; c.lineWidth=1; c.beginPath(); for(let i=0;i<6;i++){ const a=i/6*TAU; i?c.lineTo(Math.cos(a)*r,Math.sin(a)*r):c.moveTo(Math.cos(a)*r,Math.sin(a)*r); } c.closePath(); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.6)'; c.beginPath(); c.arc(-r*.3,-r*.3,r*.3,0,TAU); c.fill(); c.restore(); }
function metalPlate(c,path,l=58){ c.save(); path(); c.fillStyle=hsl(30,8,l); c.fill(); c.save(); path(); c.clip(); const g=c.createLinearGradient(-20,-20,20,20); g.addColorStop(0,'rgba(255,255,255,.4)'); g.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=g; c.fillRect(-60,-60,120,120); c.restore(); path(); c.strokeStyle='rgba(14,9,5,.95)'; c.lineWidth=1.8; c.lineJoin='round'; c.stroke(); c.restore(); }
function rivet(c,x,y,r=1.6){ c.fillStyle='#d8c58a'; c.strokeStyle='#2a1a08'; c.lineWidth=.9; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.stroke(); }
// ---------- trono ----------
function throne(c){ const T=(y,w,h,L)=>slab(c,-w/2,y,w,h,2,32,22,L);
  T(36,76,9,40); T(27,66,9,44); T(19,56,9,48);
  softShadow(c,()=>rr(c,-34,-38,68,58,4),10,.55,4,6);
  for(const sx of[-1,1]){ const x=sx*25-9; slab(c,x,-36,18,56,3,14,48,34); c.strokeStyle='rgba(230,170,110,.55)'; c.lineWidth=1.2; rr(c,x+3,-33,12,50,2); c.stroke(); c.beginPath(); c.moveTo(x+9,-27); c.lineTo(x+9,11); c.stroke(); for(const [px,py] of[[x+3,-33],[x+15,-33],[x+3,15],[x+15,15]])rivet(c,px,py); }
  slab(c,-16,-26,32,46,3,38,6,52); const bands=['#bcae8c','#8c8c88','#c8843c','#8c8c88','#bcae8c']; c.save(); rr(c,-16,-26,32,46,3); c.clip(); bands.forEach((b,i)=>{ c.fillStyle=b; c.globalAlpha=.9; c.fillRect(-16+i*6.4,-26,6.4,46); }); c.globalAlpha=1; const g=c.createLinearGradient(0,-26,0,20); g.addColorStop(0,'rgba(0,0,0,.35)'); g.addColorStop(.4,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(255,255,255,.12)'); c.fillStyle=g; c.fillRect(-16,-26,32,46); c.restore(); c.strokeStyle='rgba(14,9,5,.9)'; c.lineWidth=1.6; rr(c,-16,-26,32,46,3); c.stroke();
  metalPlate(c,()=>{ rr(c,-26,-42,52,13,6); },46); c.strokeStyle='rgba(255,255,255,.4)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-20,-39); c.lineTo(20,-39); c.stroke(); metalPlate(c,()=>{ c.beginPath(); c.arc(0,-36,6,0,TAU); },62); rivet(c,0,-36,2); }
// ---------- rastrelliere ----------
function endCap(c,x,H){ c.save(); c.translate(x,0); metalPlate(c,()=>{ c.beginPath(); c.moveTo(-6,-H/2-5); c.lineTo(6,-H/2-5); c.lineTo(9,-H/2+8); c.lineTo(5,-6); c.lineTo(5,6); c.lineTo(9,H/2-8); c.lineTo(6,H/2+5); c.lineTo(-6,H/2+5); c.lineTo(-9,H/2-8); c.lineTo(-5,6); c.lineTo(-5,-6); c.lineTo(-9,-H/2+8); c.closePath(); },52); rivet(c,0,-H/2+2); rivet(c,0,H/2-2); c.restore(); }
function rackFrame(c,L,H){ softShadow(c,()=>rr(c,-L/2,-H/2,L,H,3),8,.5,3,5); for(const y of[-H/2+6,H/2-6]){ woodRect(c,-L/2+6,y-3,L-12,6,2); } }
function crossSpike(c,x,len,ang,kind){ const dir=ang; c.save(); c.translate(x,0); c.rotate(Math.PI/2+dir);
  if(kind==='sword')sword(c,0,0,len,0,'#b4bcc6'); else if(kind==='axe')axe(c,0,0,len,0); else if(kind==='bow')bow(c,0,0,len,0); else if(kind==='arrow')arrow(c,0,0,len,0); else spear(c,0,0,len,0); c.restore(); }
function rackWith(c,L,H,list){ rackFrame(c,L,H); const n=list.length; list.forEach((k,i)=>{ const x=-L/2+16+(L-32)*(i+.5)/n; crossSpike(c,x,H+8,rnd(-.08,.08),k); }); endCap(c,-L/2+4,H); endCap(c,L/2-4,H); }
function rackSwords(c){ rackWith(c,112,44,Array(8).fill('sword')); }
function rackSpears(c){ rackWith(c,128,50,['spear','spear','axe','spear','spear','axe','spear','spear']); }
function rackBows(c){ rackWith(c,100,46,['bow','arrow','arrow','bow','arrow','arrow','bow','arrow']); }
function rackMixed(c){ rackFrame(c,112,52); const kinds=['axe','sword','spear','sword','axe','spear','sword']; kinds.forEach((k,i)=>crossSpike(c,-44+i*14.7,58,rnd(-.08,.08),k)); endCap(c,-52,52); endCap(c,52,52); }
// ---------- statue su base a gradini ----------
function steppedBase(c,w,tiers){ for(let i=0;i<tiers;i++){ const s=w-i*12; slab(c,-s/2,-s/2,s,s,2+i,32,28,52-i*3+4); } }
function helmFace(c,wings){ c.save();
  if(wings)for(const sx of[-1,1])for(let i=0;i<4;i++){ part(c,()=>{ c.beginPath(); c.ellipse(sx*(14+i*3.5),-6+i*4,3.4,10-i,sx*(.6+i*.08),0,TAU); },36,26,60-i*3,1.6); }
  part(c,()=>{ c.beginPath(); c.moveTo(-13,-2); c.bezierCurveTo(-15,-20,15,-20,13,-2); c.lineTo(11,10); c.quadraticCurveTo(0,17,-11,10); c.closePath(); },34,24,64,2);
  c.strokeStyle='rgba(30,18,8,.7)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(0,-17); c.lineTo(0,-6); c.stroke(); c.beginPath(); c.moveTo(-12,-5); c.quadraticCurveTo(0,-2,12,-5); c.stroke();
  for(const sx of[-1,1]){ c.save(); c.shadowColor='#ff9a1a'; c.shadowBlur=7*K; c.fillStyle='#ffc23a'; c.beginPath(); c.ellipse(sx*5.6,-1,3.4,2,sx*.3,0,TAU); c.fill(); c.restore(); }
  c.strokeStyle='rgba(30,18,8,.65)'; c.lineWidth=1.3; for(let i=-2;i<=2;i++){ c.beginPath(); c.moveTo(i*3.2,5); c.lineTo(i*3.2,10.5); c.stroke(); }
  for(const sx of[-1,1])part(c,()=>{ c.beginPath(); c.ellipse(sx*14,15,8,4.4,sx*.35,0,TAU); },34,24,58,1.8);
  c.restore(); }
function statue(c,wings){ steppedBase(c,64,3); c.save(); c.translate(0,-1); helmFace(c,wings); c.restore(); }
// ---------- colonna ornata ----------
function colonnaOrnata(c){ softShadow(c,()=>rr(c,-34,-34,68,68,4),10,.55,4,6);
  slab(c,-34,-34,68,68,3,32,26,50); slab(c,-27,-27,54,54,3,32,26,56); slab(c,-20,-20,40,40,3,32,26,60);
  for(const [sx,sy] of[[-1,-1],[1,-1],[-1,1],[1,1]]){ c.save(); c.translate(sx*18,sy*18); c.rotate(Math.atan2(sy,sx)+Math.PI/4); part(c,()=>{ rr(c,-7,-5,14,10,4); },32,24,66,1.8); c.restore(); }
  part(c,()=>{ c.beginPath(); c.arc(0,0,17,0,TAU); },34,12,60,2.2); c.strokeStyle='rgba(30,18,8,.5)'; c.lineWidth=1.4; c.beginPath(); c.arc(0,0,11,0,TAU); c.stroke(); c.fillStyle='rgba(255,240,210,.18)'; c.beginPath(); c.ellipse(-4,-5,8,5,-.5,0,TAU); c.fill(); }
// ---------- braciere ----------
function brazier(c){ const r=24; softShadow(c,()=>{ c.beginPath(); c.arc(0,0,r+4,0,TAU); },9,.5,3,4);
  c.fillStyle='#2a1a0c'; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill();
  for(let i=0;i<14;i++){ const a=i/14*TAU; c.save(); c.rotate(a); c.fillStyle='#b98a3a'; c.strokeStyle='#2a1a08'; c.lineWidth=1.2; c.beginPath(); c.moveTo(r-4,-2.2); c.lineTo(r+4,-3.4); c.lineTo(r+4,3.4); c.lineTo(r-4,2.2); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.strokeStyle='#1a0e04'; c.lineWidth=9; c.beginPath(); c.arc(0,0,r-2,0,TAU); c.stroke(); c.strokeStyle='#b8873a'; c.lineWidth=6; c.stroke(); c.strokeStyle='rgba(255,240,180,.55)'; c.lineWidth=1.2; c.beginPath(); c.arc(0,0,r-2.4,Math.PI*1.1,Math.PI*1.8); c.stroke();
  const g=c.createRadialGradient(0,0,1,0,0,r-4); g.addColorStop(0,'#fff6c0'); g.addColorStop(.25,'#ffd23a'); g.addColorStop(.6,'#ff8a14'); g.addColorStop(1,'#7a1e04'); c.fillStyle=g; c.beginPath(); c.arc(0,0,r-6,0,TAU); c.fill();
  c.save(); c.beginPath(); c.arc(0,0,r-4,0,TAU); c.clip(); for(let i=0;i<9;i++){ const a=i/9*TAU+rnd(-.2,.2),d=rnd(4,13); c.fillStyle=`rgba(255,${ri(180,235)},${ri(60,120)},.75)`; c.beginPath(); c.ellipse(Math.cos(a)*d,Math.sin(a)*d,rnd(3,5),rnd(5,8),a+1.57,0,TAU); c.fill(); } c.restore();
  c.save(); c.globalCompositeOperation='screen'; const gl=c.createRadialGradient(0,0,r-4,0,0,r*1.9); gl.addColorStop(0,'rgba(255,150,40,.16)'); gl.addColorStop(1,'rgba(255,100,0,0)'); c.fillStyle=gl; c.fillRect(-r*2,-r*2,r*4,r*4); c.restore(); }
// ---------- tesori ----------
function chestClosed(c){ const W=50,H=32; softShadow(c,()=>rr(c,-W/2,-H/2,W,H,3),8,.5,3,5); for(let i=0;i<5;i++)slab(c,-W/2+i*10,-H/2,10,H,1.5,22,62,42+rnd(-4,4),1.4);
  for(const x of[-W/2+9,W/2-19]){ metalPlate(c,()=>{ rr(c,x,-H/2-1,10,H+2,1.5); },44); rivet(c,x+5,-H/2+4); rivet(c,x+5,H/2-4); }
  metalPlate(c,()=>{ rr(c,-4,-4,8,9,2); },66); c.fillStyle='#1a0e04'; c.fillRect(-1,-1,2,4); }
function chestOpen(c){ const W=50,H=34; softShadow(c,()=>rr(c,-W/2,-H/2,W,H+8,3),8,.5,3,5);
  slab(c,-W/2,-H/2-8,W,9,2,22,62,36,1.6); slab(c,-W/2,-H/2+1,W,H-1,3,22,62,38); c.fillStyle='#1a0e06'; rr(c,-W/2+5,-H/2+6,W-10,H-12,3); c.fill();
  c.save(); rr(c,-W/2+5,-H/2+6,W-10,H-12,3); c.clip(); for(let i=0;i<22;i++)gcoin(c,rnd(-17,17),rnd(-8,10),3.2); c.restore(); for(const [x,y,col] of[[-8,0,'#d83a4a'],[8,3,'#3a8ad8'],[2,-5,'#3ad88a']])ggem(c,x,y,col,3.4);
  for(const x of[-W/2+5,W/2-15]){ metalPlate(c,()=>{ rr(c,x,-H/2+1,10,H-1,1.5); },44); } c.strokeStyle='rgba(14,9,5,.95)'; c.lineWidth=2; rr(c,-W/2+5,-H/2+6,W-10,H-12,3); c.stroke(); }
function goldCasket(c){ const W=46,H=28; softShadow(c,()=>rr(c,-W/2,-H/2,W,H,3),8,.5,3,5); slab(c,-W/2,-H/2,W,H,3,42,70,48,2); slab(c,-W/2+4,-H/2+4,W-8,H-8,2,26,40,30,1.4);
  c.strokeStyle='#e8b830'; c.lineWidth=1.6; for(let i=0;i<3;i++){ const x=-12+i*12; c.beginPath(); c.moveTo(x,-8); c.lineTo(x+6,0); c.lineTo(x,8); c.lineTo(x-6,0); c.closePath(); c.stroke(); } rivet(c,-W/2+3,-H/2+3); rivet(c,W/2-3,-H/2+3); rivet(c,-W/2+3,H/2-3); rivet(c,W/2-3,H/2-3); }
function coinScatter(c){ for(let i=0;i<16;i++)gcoin(c,rnd(-26,26),rnd(-18,18),rnd(2.6,3.6)); for(const col of['#d83a4a','#3a8ad8','#3ad88a'])ggem(c,rnd(-20,20),rnd(-14,14),col,3.2); }
Object.assign(OBJ,{
  trono:E5('Trono','Letti e divani',2,76,96,throne),
  rastrelliera_spade:E5('Rastrelliera spade','Armi',2,128,52,rackSwords),
  rastrelliera_lance:E5('Rastrelliera lance e asce','Armi',2,144,58,rackSpears),
  rastrelliera_archi:E5('Rastrelliera archi e frecce','Armi',2,116,54,rackBows),
  rastrelliera_mista:E5('Rastrelliera mista','Armi',2,128,60,rackMixed),
  statua_guerriero:E5('Statua guerriero (su base)','Tombe e statue',2,72,72,c=>statue(c,false)),
  statua_alata:E5('Statua alata (su base)','Tombe e statue',2,86,72,c=>statue(c,true)),
  colonna_ornata:E5('Colonna ornata su base','Rovine',2,76,76,colonnaOrnata),
  braciere:E5('Braciere','Acqua, fuoco e scale',2,64,64,brazier),
  baule_ferro:E5('Baule con fasce di ferro','Tesori e magia',2,56,40,chestClosed),
  baule_oro:E5('Baule aperto con oro','Tesori e magia',2,56,52,chestOpen),
  scrigno_dorato:E5('Scrigno dorato','Tesori e magia',2,52,36,goldCasket),
  monete_sparse:E5('Monete e gemme sparse','Tesori e magia',1,72,56,coinScatter),
});
CUTOUT.push('baule_ferro','baule_oro','scrigno_dorato','colonna_ornata');
