/* Bozza 4: trono, rastrelliere, tesori, braciere, colonne - aspetto vissuto, vista dall'alto */
const OUT10='rgba(8,5,2,.95)';
function wear10(c,n=60,w=70,h=70){ for(let i=0;i<n;i++){ c.fillStyle=`rgba(${R()<.55?'0,0,0':'255,240,205'},${rnd(.04,.12)})`; c.fillRect(rnd(-w/2,w/2),rnd(-h/2,h/2),rnd(1,4),rnd(1,3)); } }
function crack10(c,x,y,a,L){ c.strokeStyle='rgba(6,3,0,.85)'; c.lineWidth=1; c.lineCap='round'; c.beginPath(); c.moveTo(x,y); for(let i=0;i<5;i++){ a+=rnd(-.7,.7); x+=Math.cos(a)*L/5; y+=Math.sin(a)*L/5; c.lineTo(x,y); } c.stroke(); }
function stoneBlock10(c,x,y,w,h,l=50,r=3){ softShadow(c,()=>rr(c,x,y,w,h,r),7,.6,3,4); c.save(); rr(c,x,y,w,h,r); c.fillStyle=hsl(34,12,l); c.fill(); c.clip(); const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,240,205,.28)'); g.addColorStop(.55,'rgba(255,240,205,0)'); g.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=g; c.fillRect(x,y,w,h); c.save(); c.translate(x+w/2,y+h/2); wear10(c,Math.round(w*h/40),w,h); if(R()<.8)crack10(c,rnd(-w/3,w/3),rnd(-h/3,h/3),rnd(0,TAU),Math.min(w,h)*.8); c.restore(); c.restore(); c.strokeStyle=OUT10; c.lineWidth=1.8; rr(c,x,y,w,h,r); c.stroke(); c.strokeStyle='rgba(255,240,205,.28)'; c.lineWidth=1; rr(c,x+1.6,y+1.6,w-3.2,h-3.2,r); c.stroke();
  // sbeccatura d'angolo
  c.fillStyle='rgba(0,0,0,.35)'; const k=R()<.5?-1:1; c.beginPath(); c.moveTo(k>0?x+w:x,y+h); c.lineTo(k>0?x+w-6:x+6,y+h); c.lineTo(k>0?x+w:x,y+h-6); c.closePath(); c.fill(); }
function wood10(c,x,y,w,h,l=30,vert=false){ softShadow(c,()=>rr(c,x,y,w,h,1.5),5,.6,2,3); c.save(); rr(c,x,y,w,h,1.5); c.fillStyle=hsl(28,34,l); c.fill(); c.clip(); for(let i=0;i<Math.max(w,h)/2.5;i++){ c.strokeStyle=`rgba(${R()<.5?'20,10,2':'210,160,100'},${rnd(.08,.22)})`; c.lineWidth=.7; c.beginPath(); if(vert){ const xx=x+R()*w; c.moveTo(xx,y); c.lineTo(xx+rnd(-1,1),y+h); } else { const yy=y+R()*h; c.moveTo(x,yy); c.lineTo(x+w,yy+rnd(-1,1)); } c.stroke(); } c.restore(); c.strokeStyle=OUT10; c.lineWidth=1.3; rr(c,x,y,w,h,1.5); c.stroke(); }
// ----- trono -----
function throne10(c){ c.save(); stoneBlock10(c,-30,12,60,22,46,2); stoneBlock10(c,-24,-2,48,16,52,2);
  // braccioli
  stoneBlock10(c,-27,-24,10,34,58,2); stoneBlock10(c,17,-24,10,34,58,2);
  // seduta con cuscino logoro
  softShadow(c,()=>rr(c,-17,-20,34,28,4),5,.5,2,3); c.save(); rr(c,-17,-20,34,28,4); c.fillStyle=hsl(355,42,24); c.fill(); c.clip(); const g=c.createRadialGradient(0,-6,2,0,-6,22); g.addColorStop(0,'rgba(190,80,70,.45)'); g.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=g; c.fillRect(-20,-24,40,34); for(let i=0;i<30;i++){ c.strokeStyle='rgba(0,0,0,.18)'; c.lineWidth=.7; const x=rnd(-16,16),y=rnd(-19,7); c.beginPath(); c.moveTo(x,y); c.lineTo(x+rnd(-4,4),y+rnd(-3,3)); c.stroke(); } c.restore(); c.strokeStyle=OUT10; c.lineWidth=1.5; rr(c,-17,-20,34,28,4); c.stroke(); c.fillStyle='#a8872e'; for(const [x,y] of[[-13,-16],[13,-16],[-13,4],[13,4]]){ c.beginPath(); c.arc(x,y,1.5,0,TAU); c.fill(); c.strokeStyle='rgba(0,0,0,.7)'; c.lineWidth=.6; c.stroke(); }
  // schienale alto con cuspidi (visto dall'alto: spessa lastra)
  stoneBlock10(c,-30,-40,60,17,44,2); for(const x of[-24,0,24]){ c.save(); c.translate(x,-40); c.fillStyle=hsl(34,12,56); c.strokeStyle=OUT10; c.lineWidth=1.4; c.beginPath(); c.moveTo(-5,0); c.lineTo(0,-7); c.lineTo(5,0); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.restore(); }
// ----- rastrelliere -----
function spear10(c,x,y,L){ c.save(); c.translate(x,y); c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=3; c.beginPath(); c.moveTo(-L/2+1.5,1.8); c.lineTo(L/2+1.5,1.8); c.stroke(); c.strokeStyle=hsl(28,30,26); c.lineWidth=2.4; c.beginPath(); c.moveTo(-L/2,0); c.lineTo(L/2-8,0); c.stroke(); c.strokeStyle='rgba(210,160,100,.3)'; c.lineWidth=.7; c.beginPath(); c.moveTo(-L/2,-.7); c.lineTo(L/2-8,-.7); c.stroke(); c.fillStyle=hsl(210,8,52); c.strokeStyle=OUT10; c.lineWidth=1; c.beginPath(); c.moveTo(L/2-9,0); c.quadraticCurveTo(L/2-6,-4,L/2+1,0); c.quadraticCurveTo(L/2-6,4,L/2-9,0); c.fill(); c.stroke(); c.restore(); }
function sword10(c,x,y,L){ c.save(); c.translate(x,y); c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(-L/2+1.5,.2,L*.7,4); const bl=L*.68; c.fillStyle=hsl(210,7,58); c.strokeStyle=OUT10; c.lineWidth=.9; c.beginPath(); c.moveTo(-L/2+L*.28,-1.8); c.lineTo(-L/2+L*.28+bl-6,-1.8); c.lineTo(-L/2+L*.28+bl,0); c.lineTo(-L/2+L*.28+bl-6,1.8); c.lineTo(-L/2+L*.28,1.8); c.closePath(); c.fill(); c.stroke(); c.strokeStyle='rgba(255,255,255,.5)'; c.lineWidth=.5; c.beginPath(); c.moveTo(-L/2+L*.3,-.6); c.lineTo(L/2-8,-.6); c.stroke(); c.fillStyle=hsl(38,50,32); c.strokeStyle=OUT10; c.fillRect(-L/2+L*.26,-5.5,2.6,11); c.strokeRect(-L/2+L*.26,-5.5,2.6,11); c.fillStyle=hsl(28,34,22); c.fillRect(-L/2,-1.7,L*.26,3.4); c.strokeRect(-L/2,-1.7,L*.26,3.4); c.fillStyle=hsl(38,50,34); c.beginPath(); c.arc(-L/2,0,2.2,0,TAU); c.fill(); c.stroke(); c.restore(); }
function axe10(c,x,y,L){ c.save(); c.translate(x,y); c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=3; c.beginPath(); c.moveTo(-L/2+1.5,1.8); c.lineTo(L/2+1.5,1.8); c.stroke(); c.strokeStyle=hsl(28,30,26); c.lineWidth=2.6; c.beginPath(); c.moveTo(-L/2,0); c.lineTo(L/2,0); c.stroke(); const hx=L/2-12; c.fillStyle=hsl(210,7,50); c.strokeStyle=OUT10; c.lineWidth=1; c.beginPath(); c.moveTo(hx,-1.5); c.quadraticCurveTo(hx-3,-9,hx+5,-10); c.quadraticCurveTo(hx+11,-5,hx+7,-1.5); c.lineTo(hx,-1.5); c.fill(); c.stroke(); c.beginPath(); c.moveTo(hx,1.5); c.quadraticCurveTo(hx-3,9,hx+5,10); c.quadraticCurveTo(hx+11,5,hx+7,1.5); c.lineTo(hx,1.5); c.fill(); c.stroke(); c.restore(); }
function rack10(c,kind){ const W=112,H=40; c.save();
  wood10(c,-W/2,-H/2+2,W,6,26); wood10(c,-W/2,H/2-8,W,6,26);
  for(const sx of[-1,1])wood10(c,sx*(W/2-4)-4,-H/2-2,8,H+4,22,true);
  const items=kind==='spade'?[0,1,2,3,4]:kind==='lance'?[0,1,2,3,4]:[0,1,2,3,4];
  items.forEach((i,k)=>{ const y=-H/2+9+k*(H-18)/4; const t=kind==='spade'?'s':kind==='lance'?(k%2?'a':'l'):['s','l','a','s','l'][k]; if(t==='s')sword10(c,rnd(-3,3),y,92); else if(t==='l')spear10(c,rnd(-3,3),y,100); else axe10(c,rnd(-3,3),y,84); });
  for(const sx of[-1,1])for(const sy of[-1,1]){ c.fillStyle=hsl(210,6,40); c.strokeStyle=OUT10; c.lineWidth=.7; c.beginPath(); c.arc(sx*(W/2-4),sy*(H/2-4),1.4,0,TAU); c.fill(); c.stroke(); }
  c.restore(); }
// ----- tesori -----
function coin10(c,x,y,r=3.3,a=0){ c.save(); c.translate(x,y); c.fillStyle='rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(1,1.2,r,r*.85,0,0,TAU); c.fill(); const g=c.createRadialGradient(-r*.35,-r*.35,0,0,0,r); g.addColorStop(0,hsl(48,70,66)); g.addColorStop(1,hsl(38,62,34)); c.fillStyle=g; c.strokeStyle='rgba(60,38,6,.95)'; c.lineWidth=.8; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.stroke(); c.strokeStyle='rgba(255,230,150,.55)'; c.lineWidth=.5; c.beginPath(); c.arc(0,0,r*.6,0,TAU); c.stroke(); c.restore(); }
function gem10(c,x,y,col){ c.save(); c.translate(x,y); c.rotate(rnd(0,TAU)); c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.arc(1,1,3,0,TAU); c.fill(); c.fillStyle=col; c.strokeStyle='rgba(10,5,10,.9)'; c.lineWidth=.8; c.beginPath(); for(let i=0;i<6;i++){ const a=i/6*TAU; i?c.lineTo(Math.cos(a)*3.2,Math.sin(a)*3.2):c.moveTo(Math.cos(a)*3.2,Math.sin(a)*3.2); } c.closePath(); c.fill(); c.stroke(); c.fillStyle='rgba(255,255,255,.55)'; c.beginPath(); c.arc(-1,-1,.9,0,TAU); c.fill(); c.restore(); }
function coins10(c){ const n=26; for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.pow(R(),.7)*28; coin10(c,Math.cos(a)*d*1.25,Math.sin(a)*d*.9,rnd(2.6,3.6)); } const cols=['#b0203a','#2a6cb0','#2c9a5a','#d8d8e8']; for(let i=0;i<4;i++)gem10(c,rnd(-24,24),rnd(-16,16),cols[i%4]); }
function chest10(c,open){ const W=54,H=40; softShadow(c,()=>rr(c,-W/2,-H/2,W,H,3),8,.65,3,5); c.save(); rr(c,-W/2,-H/2,W,H,3); c.fillStyle=hsl(26,36,24); c.fill(); c.clip(); for(let i=0;i<22;i++){ c.strokeStyle=`rgba(${R()<.5?'15,8,2':'210,160,100'},${rnd(.08,.22)})`; c.lineWidth=.7; const y=-H/2+R()*H; c.beginPath(); c.moveTo(-W/2,y); c.lineTo(W/2,y+rnd(-1,1)); c.stroke(); } if(open){ c.fillStyle='#0b0805'; rr(c,-W/2+5,-H/2+5,W-10,H-10,2); c.fill(); } c.restore(); c.strokeStyle=OUT10; c.lineWidth=2; rr(c,-W/2,-H/2,W,H,3); c.stroke();
  if(open){ c.save(); rr(c,-W/2+5,-H/2+5,W-10,H-10,2); c.clip(); for(let i=0;i<46;i++)coin10(c,rnd(-20,20),rnd(-12,12),rnd(2.6,3.4)); gem10(c,-8,-3,'#b0203a'); gem10(c,9,3,'#2a6cb0'); c.restore(); c.strokeStyle='rgba(0,0,0,.8)'; c.lineWidth=1.2; rr(c,-W/2+5,-H/2+5,W-10,H-10,2); c.stroke(); }
  for(const x of[-W/2+7,W/2-7]){ c.fillStyle=hsl(210,8,34); c.strokeStyle=OUT10; c.lineWidth=1; c.fillRect(x-3,-H/2,6,H); c.strokeRect(x-3,-H/2,6,H); for(const y of[-H/2+4,H/2-4]){ c.fillStyle='#8a8a90'; c.beginPath(); c.arc(x,y,1.2,0,TAU); c.fill(); } }
  if(!open){ c.fillStyle='#a8872e'; c.strokeStyle=OUT10; c.lineWidth=1; rr(c,-4,-3,8,8,1.5); c.fill(); c.stroke(); c.fillStyle='#120a04'; c.beginPath(); c.arc(0,.5,1.2,0,TAU); c.fill(); } else { for(let i=0;i<5;i++)coin10(c,rnd(-W/2-6,W/2+6),H/2+rnd(4,10),3); } }
// ----- braciere -----
function brazier10(c){ softShadow(c,()=>{c.beginPath();c.arc(0,0,24,0,TAU);},9,.65,3,5); const g=c.createRadialGradient(-8,-8,2,0,0,26); g.addColorStop(0,hsl(30,22,36)); g.addColorStop(1,hsl(25,24,16)); c.fillStyle=g; c.strokeStyle=OUT10; c.lineWidth=2; c.beginPath(); c.arc(0,0,24,0,TAU); c.fill(); c.stroke();
  for(let i=0;i<12;i++){ const a=i/12*TAU; c.fillStyle=hsl(30,20,28); c.strokeStyle=OUT10; c.lineWidth=.8; c.beginPath(); c.arc(Math.cos(a)*24,Math.sin(a)*24,2.2,0,TAU); c.fill(); c.stroke(); }
  c.fillStyle='#0c0603'; c.beginPath(); c.arc(0,0,17,0,TAU); c.fill(); c.strokeStyle='rgba(120,90,50,.55)'; c.lineWidth=1.2; c.stroke();
  for(let i=0;i<16;i++){ const a=rnd(0,TAU),d=rnd(0,13); c.fillStyle=`rgba(${ri(190,255)},${ri(60,120)},10,${rnd(.7,1)})`; c.beginPath(); c.arc(Math.cos(a)*d,Math.sin(a)*d,rnd(1.6,3.2),0,TAU); c.fill(); }
  const f=c.createRadialGradient(0,0,0,0,0,14); f.addColorStop(0,'rgba(255,230,120,.95)'); f.addColorStop(.5,'rgba(255,130,30,.7)'); f.addColorStop(1,'rgba(200,40,0,0)'); c.fillStyle=f; c.beginPath(); c.arc(0,0,14,0,TAU); c.fill(); }
// ----- colonna su base a gradini -----
function column10(c){ stoneBlock10(c,-36,-36,72,72,46,3); stoneBlock10(c,-27,-27,54,54,52,3); softShadow(c,()=>{c.beginPath();c.arc(0,0,19,0,TAU);},8,.6,3,4); c.save(); c.beginPath(); c.arc(0,0,19,0,TAU); const g=c.createRadialGradient(-6,-6,2,0,0,20); g.addColorStop(0,hsl(36,12,70)); g.addColorStop(.7,hsl(34,12,52)); g.addColorStop(1,hsl(32,12,34)); c.fillStyle=g; c.fill(); c.clip(); wear10(c,60,40,40); crack10(c,-8,-10,.9,22); c.restore(); c.strokeStyle=OUT10; c.lineWidth=1.8; c.beginPath(); c.arc(0,0,19,0,TAU); c.stroke(); c.strokeStyle='rgba(255,240,205,.35)'; c.lineWidth=1; c.beginPath(); c.arc(0,0,14,0,TAU); c.stroke(); c.beginPath(); c.arc(0,0,8,0,TAU); c.stroke(); }
// ----- registrazione (bozza) -----
Object.assign(OBJ,{
  b_trono:E5('Trono','Tombe e statue',2,76,96,throne10),
  b_rack_spade:E5('Rastrelliera spade','Armi',2,128,52,c=>rack10(c,'spade')),
  b_rack_lance:E5('Rastrelliera lance e asce','Armi',2,128,52,c=>rack10(c,'lance')),
  b_rack_mista:E5('Rastrelliera mista','Armi',2,128,52,c=>rack10(c,'mista')),
  b_monete:E5('Monete sparse','Tesori e magia',1,90,70,coins10),
  b_baule_chiuso:E5('Baule chiuso','Tesori e magia',2,64,50,c=>chest10(c,false)),
  b_baule_aperto:E5('Baule aperto','Tesori e magia',2,72,60,c=>chest10(c,true)),
  b_braciere:E5('Braciere','Acqua, fuoco e scale',2,64,64,brazier10),
  b_colonna:E5('Colonna su base','Rovine',2,84,84,column10),
});

// ===== v2: rastrelliere e trono secondo i riferimenti =====
function gold10(c,fn,l=52){ c.save(); fn(); const g=c.createLinearGradient(-20,-20,20,20); g.addColorStop(0,hsl(48,68,l+16)); g.addColorStop(.5,hsl(42,64,l)); g.addColorStop(1,hsl(34,60,l-22)); c.fillStyle=g; c.fill(); c.clip(); for(let i=0;i<30;i++){ c.fillStyle=`rgba(${R()<.6?'30,16,0':'255,235,150'},${rnd(.05,.16)})`; c.fillRect(rnd(-40,40),rnd(-50,50),rnd(1,3),rnd(1,2)); } c.restore(); fn(); c.strokeStyle='rgba(40,22,2,.95)'; c.lineWidth=1.5; c.lineJoin='round'; c.stroke(); }
function sphere10(c,x,y,r){ c.save(); c.translate(x,y); c.fillStyle='rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(2,3,r,r*.9,0,0,TAU); c.fill(); const g=c.createRadialGradient(-r*.4,-r*.4,r*.1,0,0,r); g.addColorStop(0,hsl(52,80,82)); g.addColorStop(.45,hsl(44,66,52)); g.addColorStop(1,hsl(34,60,22)); c.fillStyle=g; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.strokeStyle='rgba(40,22,2,.95)'; c.lineWidth=1.3; c.stroke(); c.restore(); }
function volute10(c,x,y,s,dir){ c.save(); c.translate(x,y); c.scale(dir,1); c.strokeStyle='rgba(40,22,2,.9)'; c.lineWidth=3.6; c.lineCap='round'; c.beginPath(); for(let i=0;i<=22;i++){ const a=i/22*TAU*1.5,r=s*(1-i/26); const px=Math.cos(a)*r,py=Math.sin(a)*r; i?c.lineTo(px,py):c.moveTo(px,py); } c.stroke(); c.strokeStyle=hsl(46,66,56); c.lineWidth=2; c.beginPath(); for(let i=0;i<=22;i++){ const a=i/22*TAU*1.5,r=s*(1-i/26); const px=Math.cos(a)*r,py=Math.sin(a)*r; i?c.lineTo(px,py):c.moveTo(px,py); } c.stroke(); c.restore(); }
function quilt10(c,x,y,w,h,r=5){ c.save(); rr(c,x,y,w,h,r); const g=c.createRadialGradient(x+w*.4,y+h*.35,2,x+w/2,y+h/2,Math.max(w,h)*.7); g.addColorStop(0,hsl(352,52,38)); g.addColorStop(1,hsl(350,50,16)); c.fillStyle=g; c.fill(); c.clip(); const n=Math.round(w/10); c.strokeStyle='rgba(20,0,0,.5)'; c.lineWidth=1; for(let i=-n;i<=n*2;i++){ c.beginPath(); c.moveTo(x+i*10,y); c.lineTo(x+i*10+h,y+h); c.moveTo(x+i*10,y+h); c.lineTo(x+i*10+h,y); c.stroke(); } for(let i=0;i<n+1;i++)for(let j=0;j<Math.round(h/10)+1;j++){ const px=x+i*10+(j%2?5:0),py=y+j*10; const g2=c.createRadialGradient(px,py,0,px,py,6); g2.addColorStop(0,'rgba(210,100,90,.4)'); g2.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g2; c.fillRect(px-6,py-6,12,12); } for(let i=0;i<14;i++){ c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=.7; const px=x+R()*w,py=y+R()*h; c.beginPath(); c.moveTo(px,py); c.lineTo(px+rnd(-6,6),py+rnd(-5,5)); c.stroke(); } c.restore(); c.strokeStyle='rgba(30,0,0,.9)'; c.lineWidth=1.2; rr(c,x,y,w,h,r); c.stroke(); }
function throne10(c){ c.save(); c.translate(0,2);
  // ombra generale
  softShadow(c,()=>rr(c,-30,-34,60,70,6),12,.6,4,6);
  // braccioli dorati con volute anteriori
  for(const sx of[-1,1]){ gold10(c,()=>rr(c,sx*28-5,-26,10,52,4),48); volute10(c,sx*28,30,5,sx); }
  // sedile imbottito
  quilt10(c,-23,-8,46,34,6); gold10(c,()=>rr(c,-24,-9,48,3.5,2),50); gold10(c,()=>rr(c,-24,24.5,48,3.5,2),50);
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){ c.fillStyle='#c9a13a'; c.strokeStyle='rgba(30,14,0,.9)'; c.lineWidth=.7; c.beginPath(); c.arc(-12+i*12,2+j*14,1.6,0,TAU); c.fill(); c.stroke(); }
  // schienale: cornice dorata + cuscino
  gold10(c,()=>rr(c,-27,-38,54,28,7),52); quilt10(c,-22,-34,44,19,5);
  // filigrana superiore
  for(const sx of[-1,1]){ volute10(c,sx*12,-41,5,sx); }
  c.strokeStyle='rgba(40,22,2,.9)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-8,-39); c.quadraticCurveTo(0,-48,8,-39); c.stroke(); c.strokeStyle=hsl(46,66,56); c.lineWidth=1.2; c.stroke(); sphere10(c,0,-45,3.4);
  sphere10(c,-27,-38,6); sphere10(c,27,-38,6); sphere10(c,-28,-8,3.6); sphere10(c,28,-8,3.6);
  c.restore(); }
// ----- rastrelliera vista dall'alto: trave centrale, testate bronzee, armi che sporgono ai due lati -----
function capPlate10(c,x,y){ c.save(); c.translate(x,y); const fn=()=>{ c.beginPath(); c.moveTo(-9,-4); c.lineTo(-5,-8); c.lineTo(5,-8); c.lineTo(9,-4); c.lineTo(9,4); c.lineTo(5,8); c.lineTo(-5,8); c.lineTo(-9,4); c.closePath(); }; softShadow(c,fn,4,.6,2,3); c.fillStyle=hsl(30,36,34); fn(); c.fill(); fn(); const g=c.createLinearGradient(-9,-8,9,8); g.addColorStop(0,'rgba(255,225,150,.5)'); g.addColorStop(1,'rgba(0,0,0,.4)'); c.fillStyle=g; c.fill(); c.strokeStyle='rgba(20,10,2,.95)'; c.lineWidth=1.4; c.stroke(); c.fillStyle=hsl(40,52,50); c.beginPath(); c.arc(0,0,2.6,0,TAU); c.fill(); c.stroke(); c.restore(); }
function blade10(c,len,w,tip=true){ c.beginPath(); c.moveTo(0,-w/2); c.lineTo(len-(tip?w*1.6:0),-w/2); if(tip)c.lineTo(len,0); else c.lineTo(len,-w/2); if(tip)c.lineTo(len-w*1.6,w/2); else c.lineTo(len,w/2); c.lineTo(0,w/2); c.closePath(); }
function weapon10(c,t,x,y,a,L){ c.save(); c.translate(x,y); c.rotate(a);
  c.save(); c.translate(1.8,2.4); c.globalAlpha=.4; c.fillStyle='#000'; c.fillRect(-L/2,-1.2,L,2.4); c.restore();
  if(t==='sword'||t==='sabre'){ const bl=L*.66; c.save(); c.translate(-L/2+L*.3,0); c.fillStyle=hsl(210,7,62); blade10(c,bl,t==='sabre'?4.4:3.6); c.fill(); c.strokeStyle='rgba(15,10,6,.95)'; c.lineWidth=1; c.stroke(); c.strokeStyle='rgba(255,255,255,.55)'; c.lineWidth=.6; c.beginPath(); c.moveTo(2,-.5); c.lineTo(bl-6,-.5); c.stroke(); c.restore();
    c.fillStyle=hsl(38,54,38); c.strokeStyle='rgba(20,10,2,.95)'; c.lineWidth=1; c.fillRect(-L/2+L*.27,-7,3.4,14); c.strokeRect(-L/2+L*.27,-7,3.4,14); c.fillStyle=hsl(20,30,20); c.fillRect(-L/2+3,-1.8,L*.24,3.6); c.strokeRect(-L/2+3,-1.8,L*.24,3.6); sphere10(c,-L/2+2,0,2.6); }
  else if(t==='spear'){ c.strokeStyle=hsl(28,30,28); c.lineWidth=2.6; c.beginPath(); c.moveTo(-L/2,0); c.lineTo(L/2-12,0); c.stroke(); c.strokeStyle='rgba(220,170,110,.35)'; c.lineWidth=.7; c.beginPath(); c.moveTo(-L/2,-.8); c.lineTo(L/2-12,-.8); c.stroke(); c.fillStyle=hsl(210,7,60); c.strokeStyle='rgba(15,10,6,.95)'; c.lineWidth=1; c.beginPath(); c.moveTo(L/2-13,0); c.quadraticCurveTo(L/2-10,-5.5,L/2+2,0); c.quadraticCurveTo(L/2-10,5.5,L/2-13,0); c.fill(); c.stroke(); c.fillStyle=hsl(210,6,40); c.fillRect(L/2-14,-2,2.4,4); }
  else { c.strokeStyle=hsl(28,30,28); c.lineWidth=2.8; c.beginPath(); c.moveTo(-L/2,0); c.lineTo(L/2-6,0); c.stroke(); const hx=L/2-22; c.fillStyle=hsl(210,7,56); c.strokeStyle='rgba(15,10,6,.95)'; c.lineWidth=1; for(const s of[-1,1]){ c.beginPath(); c.moveTo(hx,s*1.4); c.quadraticCurveTo(hx-3,s*10,hx+8,s*11); c.quadraticCurveTo(hx+14,s*5,hx+10,s*1.4); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(L/2-6,-1.6); c.lineTo(L/2+4,0); c.lineTo(L/2-6,1.6); c.closePath(); c.fill(); c.stroke(); }
  c.restore(); }
function rack10(c,kind){ const LEN=100, span=62; c.save();
  // traverse laterali ai due capi (la rastrelliera è lunga LEN): trave inferiore
  wood10(c,-LEN/2,-5,LEN,4,22); 
  const seq=kind==='spade'?['sword','sword','sabre','sword','sword','sabre','sword']:kind==='lance'?['spear','axe','spear','spear','axe','spear','spear']:['sword','spear','axe','sword','spear','sabre','axe'];
  seq.forEach((t,i)=>{ const x=-LEN/2+9+i*(LEN-18)/(seq.length-1)+rnd(-1.5,1.5); const a=Math.PI/2+rnd(-.1,.1)+((i%3===1)?rnd(-.35,.35):0); const L=t==='spear'?span+14:t==='axe'?span+8:span; weapon10(c,t,x,rnd(-3,3),a,L); });
  // trave superiore sopra le armi
  wood10(c,-LEN/2,1,LEN,4.5,28);
  // montanti e testate
  for(const sx of[-1,1]){ wood10(c,sx*(LEN/2)-3.5,-9,7,18,24,true); capPlate10(c,sx*(LEN/2),0); }
  c.restore(); }
Object.assign(OBJ,{ b_trono:E5('Trono','Tombe e statue',2,78,100,throne10), b_rack_spade:E5('Rastrelliera spade','Armi',2,116,76,c=>rack10(c,'spade')), b_rack_lance:E5('Rastrelliera lance e asce','Armi',2,116,76,c=>rack10(c,'lance')), b_rack_mista:E5('Rastrelliera mista','Armi',2,116,76,c=>rack10(c,'mista')) });
for(const k of Object.keys(OBJ))if(/^rastrelliera/.test(k))OBJ[k].cat='_nascosto';
for(let i=CUTOUT.length-1;i>=0;i--)if(/^rastrelliera/.test(CUTOUT[i]))CUTOUT.splice(i,1);
CUTOUT.push('b_trono','b_rack_spade','b_rack_lance','b_rack_mista','b_baule_chiuso','b_baule_aperto','b_colonna');
OBJ.b_braciere.n='Braciere in bronzo';
