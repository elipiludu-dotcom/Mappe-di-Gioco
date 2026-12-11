/* Arredi ridisegnati: contorno a inchiostro, oggetti piccoli, varianti. Caricato dopo engine.js (ne sostituisce alcune funzioni). */
const clothFor=pal=>{ const k='cl_'+pal; if(!TX[k]){ const P={rosso:[4,52,28],verde:[104,34,30],grigio:[30,6,50],blu:[214,40,30],viola:[285,34,26]}[pal]||[4,52,28]; TX[k]=clothTex(200,200,P[0],P[1],P[2]); } return TX[k]; };
const dsc=(c,x,y,r,a=.45)=>{ c.fillStyle=`rgba(0,0,0,${a})`; c.beginPath(); c.arc(x+1.6,y+2.2,r,0,TAU); c.fill(); };
const INK='rgba(8,5,2,.92)';
function glassCircle(c,x,y,r,hue,sat=60,lum=45){ dsc(c,x,y,r);
  const g=c.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r); g.addColorStop(0,hsl(hue,sat,lum+30)); g.addColorStop(.6,hsl(hue,sat,lum)); g.addColorStop(1,hsl(hue,sat,lum-22));
  c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1.3; c.stroke();
  c.fillStyle='#7a5530'; c.beginPath(); c.arc(x,y,r*.38,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=.9; c.stroke(); c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(x-r*.42,y-r*.45,r*.2,0,TAU); c.fill(); }
function bookItem(c,x,y,w,h,rot,hue){ c.save(); c.translate(x,y); c.rotate(rot); c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(-w/2+1.5,-h/2+2.2,w,h);
  const g=c.createLinearGradient(-w/2,-h/2,w/2,h/2); g.addColorStop(0,hsl(hue,45,40)); g.addColorStop(1,hsl(hue,50,22)); c.fillStyle=g; c.fillRect(-w/2,-h/2,w,h);
  c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-w/2,-h/2,w*.16,h); c.fillStyle='#d9c79a'; c.fillRect(w/2-2,-h/2+1.5,2,h-3);
  c.strokeStyle='rgba(235,205,120,.7)'; c.lineWidth=.8; c.strokeRect(-w/2+w*.3,-h/2+h*.2,w*.5,h*.6);
  c.strokeStyle=INK; c.lineWidth=1.2; c.strokeRect(-w/2,-h/2,w,h); c.restore(); }
function openBook(c,x,y,w,h,rot){ c.save(); c.translate(x,y); c.rotate(rot); c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(-w+1.5,-h/2+2.2,w*2,h);
  c.fillStyle='#5a3418'; c.fillRect(-w-1.5,-h/2-1.5,w*2+3,h+3); c.fillStyle='#e5d6ad'; c.fillRect(-w,-h/2,w-.5,h); c.fillRect(.5,-h/2,w-.5,h);
  c.strokeStyle='rgba(60,40,20,.55)'; c.lineWidth=.7; for(let i=0;i<5;i++){ const yy=-h/2+3+i*(h-6)/4; c.beginPath(); c.moveTo(-w+3,yy); c.lineTo(-3,yy); c.moveTo(3,yy); c.lineTo(w-3,yy); c.stroke(); }
  c.strokeStyle=INK; c.lineWidth=1.2; c.strokeRect(-w-1.5,-h/2-1.5,w*2+3,h+3); c.beginPath(); c.moveTo(0,-h/2); c.lineTo(0,h/2); c.stroke(); c.restore(); }
function scrollItem(c,x,y,L,rot){ c.save(); c.translate(x,y); c.rotate(rot); c.fillStyle='rgba(0,0,0,.4)'; rr(c,-L/2+1.5,-4+2,L,8,3); c.fill();
  const g=c.createLinearGradient(0,-4,0,4); g.addColorStop(0,'#eadcb2'); g.addColorStop(1,'#b9a574'); c.fillStyle=g; rr(c,-L/2,-4,L,8,3); c.fill(); c.strokeStyle=INK; c.lineWidth=1.1; c.stroke();
  c.fillStyle='#7a5530'; c.fillRect(-L/2-2,-5,3.5,10); c.fillRect(L/2-1.5,-5,3.5,10); c.strokeStyle='rgba(60,40,20,.5)'; c.lineWidth=.6; for(let i=-1;i<=1;i++){ c.beginPath(); c.moveTo(-L/2+5,i*2); c.lineTo(L/2-5,i*2); c.stroke(); } c.restore(); }
function candle(c,x,y){ dsc(c,x,y,4.2); c.fillStyle='#e8dcb8'; c.beginPath(); c.arc(x,y,4,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1.1; c.stroke(); drawFlame(c,x,y,3.2); }
function mortar(c,x,y){ dsc(c,x,y,7); const g=c.createRadialGradient(x-2,y-2,0,x,y,7); g.addColorStop(0,'#bdbdb5'); g.addColorStop(1,'#5b5b58'); c.fillStyle=g; c.beginPath(); c.arc(x,y,7,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1.3; c.stroke(); c.fillStyle='#2e2a24'; c.beginPath(); c.arc(x,y,4.4,0,TAU); c.fill(); c.strokeStyle='#8a7a5a'; c.lineWidth=3; c.beginPath(); c.moveTo(x-1,y+1); c.lineTo(x+8,y-6); c.stroke(); }
function inkwell(c,x,y){ dsc(c,x,y,4.6); c.fillStyle='#16130f'; c.beginPath(); c.arc(x,y,4.4,0,TAU); c.fill(); c.strokeStyle=INK; c.stroke(); c.fillStyle='rgba(255,255,255,.4)'; c.beginPath(); c.arc(x-1.4,y-1.4,1.3,0,TAU); c.fill(); c.strokeStyle='#efe6cf'; c.lineWidth=1.6; c.beginPath(); c.moveTo(x+2,y-1); c.lineTo(x+14,y-9); c.stroke(); }
function propsTop(c,x,y,w,h,kind){ // oggetti sul piano del tavolo (x,y angolo sup. sinistro)
  const cx=x+w/2,cy=y+h/2; const hs=[0,48,120,290,330,200,160];
  if(kind==='alchimia'){ const n=Math.max(3,Math.round(w/26)); for(let i=0;i<n;i++){ const px=x+14+i*(w-28)/(n-1); glassCircle(c,px,cy+((i%2)?-7:7)+rnd(-3,3),rnd(5,7.5),hs[ri(0,6)],62,44); } mortar(c,x+w*.5,cy+rnd(-6,6)); openBook(c,x+w*.26,cy,12,16,rnd(-.4,.4)); scrollItem(c,x+w*.74,cy,24,rnd(-.5,.5)); candle(c,x+w-12,y+11); }
  else if(kind==='studio'){ openBook(c,cx-w*.15,cy,15,20,rnd(-.2,.2)); scrollItem(c,cx+w*.2,cy-4,28,rnd(-.4,.4)); scrollItem(c,cx+w*.2,cy+7,24,rnd(-.4,.4)); inkwell(c,x+w-14,y+h-12); candle(c,x+12,y+12); bookItem(c,x+16,cy+4,14,18,rnd(-.3,.3),hs[ri(0,6)]); } }
function chair(c,x,y,toX,toY,cush){
  const ang=Math.atan2(toY-y,toX-x)-Math.PI/2; c.save(); c.translate(x,y); c.rotate(ang);
  solid(c,()=>rr(c,-10,-10,20,20,3.5),{tex:TX.wood2,bb:[-10,-10,20,20],sb:6,sx:3,sy:4,lw:1.1});
  solid(c,()=>rr(c,-12,-15,24,6.5,2.5),{tex:TX.wood,rot:90,bb:[-12,-15,24,7],noShadow:true,lw:1.1});
  if(cush){ c.fillStyle=cush; rr(c,-7,-6,14,13,4); c.fill(); c.strokeStyle=INK; c.lineWidth=1; c.stroke(); c.fillStyle='rgba(255,255,255,.2)'; rr(c,-5,-5,6,5,2); c.fill(); }
  c.restore(); }
function stool(c,x,y,r=11){ solid(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},{tex:TX.wood2,bb:[x-r,y-r,2*r,2*r],sb:6,sx:2,sy:4,lw:1.1,after:()=>{ c.strokeStyle='rgba(0,0,0,.35)'; for(let k=1;k<4;k++){ c.beginPath(); c.arc(x,y,r*k/4,0,TAU); c.stroke(); } }}); }
function roundTable(c,cx,cy,r,chairs=4,off=Math.PI/4){
  const cush=R()<.5?pick(['#6a2a74','#8a2a2a','#2a4a7a','#3a6a3a']):null;
  for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs; chair(c,cx+Math.cos(a)*(r+16),cy+Math.sin(a)*(r+16),cx,cy,cush); }
  solid(c,()=>{c.beginPath();c.arc(cx,cy,r,0,TAU);},{tex:TX.wood2,bb:[cx-r,cy-r,2*r,2*r],lw:1.5,sb:12,sx:5,sy:8,after:()=>{ c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=3; c.beginPath(); c.arc(cx,cy,r-1.5,0,TAU); c.stroke(); c.strokeStyle='rgba(255,230,190,.18)'; c.lineWidth=1.2; c.beginPath(); c.arc(cx,cy,r-4,0,TAU); c.stroke(); for(let k=0;k<5;k++){ const a=k*TAU/5+.3; c.strokeStyle='rgba(0,0,0,.28)'; c.lineWidth=1; c.beginPath(); c.moveTo(cx+Math.cos(a)*6,cy+Math.sin(a)*6); c.lineTo(cx+Math.cos(a)*(r-4),cy+Math.sin(a)*(r-4)); c.stroke(); } }});
  if(r>26){ plate(c,cx,cy,r*.3); candle(c,cx+r*.2,cy-r*.28); } for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs; mug(c,cx+Math.cos(a)*r*.68,cy+Math.sin(a)*r*.68); } }
function doorSprite(c,len){ const h=19;
  c.fillStyle='#262019'; rr(c,-len/2-4,-h/2-2.5,len+8,h+5,3); c.fill(); c.strokeStyle=INK; c.lineWidth=1.6; c.stroke();
  solid(c,()=>rr(c,-len/2,-h/2,len,h,2),{tex:TX.wood2,rot:0,bb:[-len/2,-h/2,len,h],noShadow:true,lw:1,after:()=>{
    c.strokeStyle='rgba(0,0,0,.6)'; c.lineWidth=1.1; for(let k=1;k<4;k++){ const yy=-h/2+k*h/4; c.beginPath(); c.moveTo(-len/2,yy); c.lineTo(len/2,yy); c.stroke(); c.strokeStyle='rgba(255,230,190,.14)'; c.beginPath(); c.moveTo(-len/2,yy+1.2); c.lineTo(len/2,yy+1.2); c.stroke(); c.strokeStyle='rgba(0,0,0,.6)'; }
    for(const bx of [-len*.34,len*.34]){ const g=c.createLinearGradient(bx-3,0,bx+3,0); g.addColorStop(0,'#bdbdc4'); g.addColorStop(.5,'#6a6a72'); g.addColorStop(1,'#202024'); c.fillStyle=g; c.fillRect(bx-3,-h/2,6,h); c.strokeStyle=INK; c.lineWidth=1; c.strokeRect(bx-3,-h/2,6,h); c.fillStyle='#1a1a1e'; for(const ry of [-h/2+3.5,h/2-3.5]){ c.beginPath(); c.arc(bx,ry,1.2,0,TAU); c.fill(); } }
    c.strokeStyle='#3a3a40'; c.lineWidth=2.4; c.beginPath(); c.arc(len*.14,0,3.6,0,TAU); c.stroke(); c.strokeStyle='#b3b3ba'; c.lineWidth=.9; c.beginPath(); c.arc(len*.14,0,3.6,-2.6,-.7); c.stroke(); }}); }
function bottleShelf(c,x,y,w,h){ h=Math.max(h,22); y-=2; woodBox(c,x,y,w,h,{r:2,sb:0,noShadow:true,tex:TX.wood});
  c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(x+3,y+h*.55,w-6,h*.4);
  let px=x+9; while(px<x+w-10){ const t=R(); if(t<.4){ glassCircle(c,px,y+h/2,rnd(4.4,5.6),pick([0,48,120,200,290,330]),58,44); px+=12; } else if(t<.7){ const n=ri(2,4); for(let i=0;i<n&&px<x+w-12;i++){ const bw=rnd(4.5,6.5); bookItem(c,px+bw/2,y+h/2,bw,h*.72,0,ri(0,360)); px+=bw+.8; } px+=3; } else if(t<.88){ dsc(c,px,y+h/2,5.4); const g=c.createRadialGradient(px-1.5,y+h/2-1.5,0,px,y+h/2,5.4); g.addColorStop(0,'#d9c9a0'); g.addColorStop(1,'#8a7648'); c.fillStyle=g; c.beginPath(); c.arc(px,y+h/2,5.4,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1.2; c.stroke(); c.fillStyle='#5a4a30'; c.beginPath(); c.arc(px,y+h/2,2.6,0,TAU); c.fill(); px+=13; } else px+=7; } }
function chest(c,cx,cy,w,h,open){
  woodBox(c,cx-w/2,cy-h/2,w,h,{r:3,vert:false,sb:0,noShadow:true,tex:TX.wood});
  if(open){ c.fillStyle='#0d0805'; rr(c,cx-w/2+5,cy-h/2+5,w-10,h-10,2); c.fill(); goldPile(c,cx,cy,Math.min(w,h)*.42,true); }
  for(const bx of [cx-w/2+6,cx+w/2-12]){ const g=c.createLinearGradient(bx,0,bx+6,0); g.addColorStop(0,'#a8a8b0'); g.addColorStop(.5,'#5a5a62'); g.addColorStop(1,'#202024'); c.fillStyle=g; c.fillRect(bx,cy-h/2,6,h); c.strokeStyle=INK; c.lineWidth=1.2; c.strokeRect(bx,cy-h/2,6,h); c.fillStyle='#16161a'; for(const ry of [cy-h/2+3.5,cy+h/2-3.5]){ c.beginPath(); c.arc(bx+3,ry,1.2,0,TAU); c.fill(); } }
  if(!open){ c.fillStyle='#d9b24a'; rr(c,cx-4,cy-5,8,10,1.5); c.fill(); c.strokeStyle=INK; c.lineWidth=1.2; c.stroke(); c.fillStyle='#2a1c08'; c.beginPath(); c.arc(cx,cy-.5,1.3,0,TAU); c.fill(); } }
function goldPile(c,cx,cy,r,flat){ c.save(); c.fillStyle='rgba(30,16,2,.8)'; c.beginPath(); c.ellipse(cx,cy+1,r*(flat?.9:1.02),r*(flat?.66:1.0),0,0,TAU); c.fill(); c.restore(); for(let i=0;i<r*r/2.4;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*r*(flat?.85:1),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*(flat?.7:1),cr=rnd(2.2,3.6); const g=c.createRadialGradient(x-1,y-1,0,x,y,cr); g.addColorStop(0,'#fff0a0'); g.addColorStop(.6,'#e0a828'); g.addColorStop(1,'#7a5410'); c.fillStyle=g; c.beginPath(); c.arc(x,y,cr,0,TAU); c.fill(); c.strokeStyle='rgba(60,35,5,.8)'; c.lineWidth=.7; c.stroke(); }
  { const g=c.createRadialGradient(cx-r*.35,cy-r*.35*(flat?.7:1),1,cx,cy,r*1.05); g.addColorStop(0,'rgba(255,245,190,.38)'); g.addColorStop(.55,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(30,14,0,.5)'); c.save(); c.beginPath(); c.ellipse(cx,cy,r*(flat?.9:1.03),r*(flat?.7:1.03),0,0,TAU); c.clip(); c.fillStyle=g; c.fillRect(cx-r*1.2,cy-r*1.2,r*2.4,r*2.4); c.restore(); }
  for(let i=0;i<4;i++){ const a=rnd(0,TAU),d=R()*r*.7; glassCircle(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d*.8,rnd(2.6,3.6),pick([0,120,210,290]),70,46); } }
function sacks(c,cx,cy,n=3){ for(let i=0;i<n;i++){ const x=cx+(i-(n-1)/2)*24+rnd(-2,2),y=cy+rnd(-5,5),rx=rnd(12,14),ry=rnd(15,18),rot=rnd(-.5,.5);
    c.save(); c.translate(x,y); c.rotate(rot);
    const body=()=>{ c.beginPath(); c.moveTo(-3,-ry); c.bezierCurveTo(-rx*.9,-ry*.5,-rx*1.15,ry*.4,-rx*.6,ry); c.quadraticCurveTo(0,ry+4,rx*.6,ry); c.bezierCurveTo(rx*1.15,ry*.4,rx*.9,-ry*.5,3,-ry); c.quadraticCurveTo(0,-ry-2,-3,-ry); c.closePath(); };
    c.save(); c.translate(2,3); c.fillStyle='rgba(0,0,0,.42)'; body(); c.fill(); c.restore();
    const g=c.createRadialGradient(-rx*.4,-ry*.3,2,0,0,ry*1.2); g.addColorStop(0,'#d6c293'); g.addColorStop(1,'#7a6840'); c.fillStyle=g; body(); c.fill(); c.lineJoin='round'; c.strokeStyle=INK; c.lineWidth=1.6; c.stroke();
    c.save(); body(); c.clip(); c.strokeStyle='rgba(70,50,20,.35)'; c.lineWidth=.8; for(let k=0;k<9;k++){ const xx=rnd(-rx,rx); c.beginPath(); c.moveTo(xx*.3,-ry); c.quadraticCurveTo(xx,0,xx*.9,ry); c.stroke(); } c.restore();
    c.strokeStyle='#4a3718'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-5,-ry+5); c.lineTo(5,-ry+5); c.stroke(); c.strokeStyle=INK; c.lineWidth=.8; c.stroke(); c.restore(); } }
function weaponRack(c,w,h){ woodBox(c,-w/2,-h/2,w,h,{r:2,noShadow:true,tex:TX.wood});
  c.fillStyle='rgba(0,0,0,.4)'; c.fillRect(-w/2+3,-h/2+3,w-6,h-6);
  const n=Math.floor(w/17); for(let i=0;i<n;i++){ const x=-w/2+10+i*(w-20)/(n-1); const t=R();
    if(t<.55){ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=3.4; c.beginPath(); c.moveTo(x+1,-h/2+4); c.lineTo(x+1,h/2-8); c.stroke(); const g=c.createLinearGradient(x-2,0,x+2,0); g.addColorStop(0,'#e8e8f0'); g.addColorStop(1,'#6a6a74'); c.strokeStyle=g; c.lineWidth=3; c.beginPath(); c.moveTo(x,-h/2+4); c.lineTo(x,h/2-9); c.stroke(); c.strokeStyle=INK; c.lineWidth=.7; c.stroke(); c.fillStyle='#8a6a2a'; c.fillRect(x-5,h/2-9,10,2.6); c.fillStyle='#3a2410'; c.fillRect(x-1.6,h/2-7,3.2,5); }
    else { c.strokeStyle='#6a4a28'; c.lineWidth=2.6; c.beginPath(); c.moveTo(x,-h/2+9); c.lineTo(x,h/2-2); c.stroke(); c.fillStyle='#c8c8d2'; c.beginPath(); c.moveTo(x,-h/2+1); c.lineTo(x+4,-h/2+10); c.lineTo(x-4,-h/2+10); c.closePath(); c.fill(); c.strokeStyle=INK; c.lineWidth=.9; c.stroke(); } }
  c.strokeStyle=INK; c.lineWidth=1.4; c.strokeRect(-w/2,-h/2,w,h); }
function barrelTop(c,r){ solid(c,()=>{c.beginPath();c.arc(0,0,r,0,TAU);},{tex:TX.wood,bb:[-r,-r,2*r,2*r],noShadow:true,lw:1.2,after:()=>{ c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.1; for(let k=-2;k<=2;k++){ c.beginPath(); c.moveTo(k*r*.38,-r); c.lineTo(k*r*.38,r); c.stroke(); } const g=c.createLinearGradient(-r,-r,r,r); g.addColorStop(0,'#b8b8c0'); g.addColorStop(1,'#34343a'); c.strokeStyle=g; c.lineWidth=3.4; c.beginPath(); c.arc(0,0,r-2,0,TAU); c.stroke(); c.strokeStyle='#1a1a1e'; c.lineWidth=.9; c.stroke(); c.fillStyle='#4a3018'; c.beginPath(); c.arc(0,0,3,0,TAU); c.fill(); }}); }
function bed(c,cx,cy,w,h,pal='rosso'){
  const x=cx-w/2,y=cy-h/2,cl=clothFor(pal);
  solid(c,()=>rr(c,x,y,w,h,5),{tex:TX.wood,bb:[x,y,w,h],sb:0,noShadow:true});
  c.save(); rr(c,x+5,y+9,w-10,h-14,6); c.clip(); c.fillStyle=patOf(c,TX.cream,0,0,0); c.fillRect(x,y,w,h); c.restore();
  c.strokeStyle=INK; c.lineWidth=1.2; rr(c,x+5,y+9,w-10,h-14,6); c.stroke();
  c.save(); rr(c,x+4,y+h*.34,w-8,h*.64,6); c.clip(); c.fillStyle=patOf(c,cl,0,0,0); c.fillRect(x,y,w,h);
  for(let i=0;i<7;i++){ const yy=y+h*(.4+i*.085); const g=c.createLinearGradient(0,yy-5,0,yy+5); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.5,`rgba(0,0,0,${rnd(.16,.32)})`); g.addColorStop(1,'rgba(255,255,255,.12)'); c.fillStyle=g; c.fillRect(x,yy-5,w,10); }
  c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=1; for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(x+rnd(8,w-8),y+h*.34); c.quadraticCurveTo(x+rnd(8,w-8),y+h*.6,x+rnd(8,w-8),y+h); c.stroke(); }
  const sg=c.createLinearGradient(x,y,x+w,y+h); sg.addColorStop(0,'rgba(255,255,255,.16)'); sg.addColorStop(1,'rgba(0,0,0,.38)'); c.fillStyle=sg; c.fillRect(x,y,w,h); c.restore();
  c.strokeStyle=INK; c.lineWidth=1.5; rr(c,x+4,y+h*.34,w-8,h*.64,6); c.stroke();
  c.save(); rr(c,x+9,y+13,w-18,h*.2,8); c.clip(); c.fillStyle=patOf(c,TX.cream,30,30,0); c.fillRect(x,y,w,h); const pg=c.createRadialGradient(cx-4,y+h*.14,2,cx,y+h*.18,w*.5); pg.addColorStop(0,'rgba(255,255,255,.3)'); pg.addColorStop(1,'rgba(0,0,0,.3)'); c.fillStyle=pg; c.fillRect(x,y,w,h); c.restore(); c.strokeStyle=INK; c.lineWidth=1.3; rr(c,x+9,y+13,w-18,h*.2,8); c.stroke(); }
function woodTable(c,w,h,kind){ woodBox(c,-w/2,-h/2,w,h,{r:4,sb:0,noShadow:true}); propsTop(c,-w/2,-h/2,w,h,kind); }

/* ---- porte e aperture ---- */
function leafDraw(c,x0,w,h,st){
  const P=()=>rr(c,x0,-h/2,w,h,2);
  if(st==='ferro'){ solid(c,P,{tex:TX.rock,tint:'rgba(30,34,44,.78)',bb:[x0,-h/2,w,h],noShadow:true,lw:1,after:()=>{ const g=c.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,'rgba(190,196,210,.35)'); g.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=g; c.fillRect(x0,-h/2,w,h); c.strokeStyle='rgba(0,0,0,.7)'; c.lineWidth=1.1; for(let k=1;k<3;k++){ c.beginPath(); c.moveTo(x0,-h/2+k*h/3); c.lineTo(x0+w,-h/2+k*h/3); c.stroke(); } c.fillStyle='#14161a'; for(let t=x0+5;t<x0+w-3;t+=9){ for(const yy of [-h/2+3,h/2-3]){ c.beginPath(); c.arc(t,yy,1.1,0,TAU); c.fill(); } } }}); }
  else if(st==='pietra'){ solid(c,P,{tex:TX.flag,bb:[x0,-h/2,w,h],noShadow:true,lw:1.1,after:()=>{ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=1.2; c.strokeRect(x0+3,-h/2+3,w-6,h-6); } }); }
  else { solid(c,P,{tex:st==='portone'?TX.wood:TX.wood2,rot:0,bb:[x0,-h/2,w,h],noShadow:true,lw:1,after:()=>{ c.strokeStyle='rgba(0,0,0,.6)'; c.lineWidth=1.1; for(let k=1;k<4;k++){ const yy=-h/2+k*h/4; c.beginPath(); c.moveTo(x0,yy); c.lineTo(x0+w,yy); c.stroke(); }
      const bands=st==='portone'?3:2; for(let b=0;b<bands;b++){ const bx=x0+w*(b+.5)/bands-3; const g=c.createLinearGradient(bx,0,bx+6,0); g.addColorStop(0,'#bdbdc4'); g.addColorStop(.5,'#6a6a72'); g.addColorStop(1,'#202024'); c.fillStyle=g; c.fillRect(bx,-h/2,6,h); c.strokeStyle=INK; c.lineWidth=1; c.strokeRect(bx,-h/2,6,h); c.fillStyle='#1a1a1e'; for(const ry of [-h/2+3.5,h/2-3.5]){ c.beginPath(); c.arc(bx+3,ry,1.2,0,TAU); c.fill(); } } }}); }
  // maniglia
  c.strokeStyle='#3a3a40'; c.lineWidth=2.2; c.beginPath(); c.arc(x0+w-7,0,3.3,0,TAU); c.stroke(); c.strokeStyle='#b3b3ba'; c.lineWidth=.8; c.beginPath(); c.arc(x0+w-7,0,3.3,-2.6,-.7); c.stroke(); }
function dLen(l){ return Math.max(1,Math.round(l/48))*48; }
function doorGeneric(c,o,st,dflt){ const len=dLen(o.len||dflt),T=o.T||19,h=st==='portone'?7:5,dbl=(st==='doppia'||st==='portone');
  if(o.flip)c.scale(1,-1);
  c.fillStyle='#262019'; rr(c,-len/2-4,-T/2-2.5,len+8,T+5,3); c.fill(); c.strokeStyle=INK; c.lineWidth=1.6; c.stroke();
  if(o.open){ const g=c.createLinearGradient(0,-T/2,0,T/2); g.addColorStop(0,'rgba(10,6,2,.85)'); g.addColorStop(1,'rgba(30,20,10,.7)'); c.fillStyle=g; c.fillRect(-len/2,-T/2,len,T);
    const sw=(px,mirror,w)=>{ c.save(); c.translate(px,0); if(mirror)c.scale(-1,1); c.rotate(-1.48); leafDraw(c,0,w,h,st==='doppia'?'legno':st); c.restore(); };
    if(dbl){ sw(-len/2+1,false,len/2-1); sw(len/2-1,true,len/2-1); } else sw(-len/2+1,false,len-2); }
  else { if(dbl){ leafDraw(c,-len/2,len/2-.5,h,st==='doppia'?'legno':st); c.save(); c.translate(len/2,0); c.scale(-1,1); leafDraw(c,0,len/2-.5,h,st==='doppia'?'legno':st); c.restore(); } else leafDraw(c,-len/2,len,h,st); } }
function portcullis(c,o){ const len=dLen(o.len||44),T=o.T||19; if(o.flip)c.scale(1,-1);
  c.fillStyle='#262019'; rr(c,-len/2-4,-T/2-2.5,len+8,T+5,3); c.fill(); c.strokeStyle=INK; c.lineWidth=1.6; c.stroke();
  c.fillStyle='#0a0705'; c.fillRect(-len/2,-T/2,len,T);
  if(o.open){ const g=c.createLinearGradient(0,-T/2,0,-T/2+6); g.addColorStop(0,'#9a9aa2'); g.addColorStop(1,'#303036'); c.fillStyle=g; c.fillRect(-len/2,-T/2,len,5); c.strokeStyle=INK; c.lineWidth=1; c.strokeRect(-len/2,-T/2,len,5); c.fillStyle='#202024'; for(let x=-len/2+3;x<len/2;x+=6){ c.beginPath(); c.moveTo(x-1.4,-T/2+5); c.lineTo(x,-T/2+9); c.lineTo(x+1.4,-T/2+5); c.fill(); } return; }
  const mg=c.createLinearGradient(0,-T/2,0,T/2); mg.addColorStop(0,'#8a8a92'); mg.addColorStop(.5,'#4e4e56'); mg.addColorStop(1,'#26262c');
  c.fillStyle=mg; for(let x=-len/2+2;x<len/2;x+=7)c.fillRect(x-1.5,-T/2,3,T); for(let y=-T/2+3;y<T/2;y+=6)c.fillRect(-len/2,y-1.3,len,2.6); c.strokeStyle=INK; c.lineWidth=.8; c.strokeRect(-len/2,-T/2,len,T); }
function secretDoor(c,o){ const len=dLen(o.len||44),T=o.T||19; if(o.flip)c.scale(1,-1);
  if(o.open){ c.fillStyle='#0d0805'; c.fillRect(-len/2,-T/2,len,T); c.save(); c.translate(-len/2,0); c.rotate(-1.3); solid(c,()=>rr(c,0,-T/2,len,T,1),{tex:TX.flag,bb:[0,-T/2,len,T],noShadow:true,lw:1}); c.restore(); }
  else solid(c,()=>rr(c,-len/2,-T/2,len,T,1),{tex:TX.flag,bb:[-len/2,-T/2,len,T],noShadow:true,lw:1,after:()=>{ c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1; c.strokeRect(-len/2+2,-T/2+2,len-4,T-4); }});
  c.fillStyle='rgba(240,225,170,.92)'; c.font='bold 12px Georgia,serif'; c.textAlign='center'; c.textBaseline='middle'; c.strokeStyle='rgba(20,10,0,.9)'; c.lineWidth=2.4; c.strokeText('S',0,1); c.fillText('S',0,1); }
function hatchSprite(c,o){ const s=36; if(o.open){ c.fillStyle='#050302'; rr(c,-s/2,-s/2,s,s,3); c.fill(); c.strokeStyle=INK; c.lineWidth=2; c.stroke(); c.fillStyle='#17110a'; for(let k=0;k<4;k++)c.fillRect(-s/2+3,-s/2+3+k*8,s-6,3);
    c.save(); c.translate(s/2-2,-s/2+2); c.rotate(.5); solid(c,()=>rr(c,-4,-s*.9,s*.5,s*.9,2),{tex:TX.wood2,bb:[-4,-s,s,s],noShadow:true,lw:1.1}); c.restore(); }
  else { solid(c,()=>rr(c,-s/2,-s/2,s,s,3),{tex:TX.wood2,rot:90,bb:[-s/2,-s/2,s,s],noShadow:true,lw:1.2,after:()=>{ c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.1; for(let k=1;k<4;k++){ c.beginPath(); c.moveTo(-s/2,-s/2+k*s/4); c.lineTo(s/2,-s/2+k*s/4); c.stroke(); } for(const yy of [-s/2+5,s/2-9]){ c.fillStyle='#5a5a62'; c.fillRect(-s/2+3,yy,s-6,4); } }}); c.strokeStyle='#3a3a40'; c.lineWidth=2.6; c.beginPath(); c.arc(0,0,5,0,TAU); c.stroke(); c.strokeStyle='#b8b8c0'; c.lineWidth=.9; c.beginPath(); c.arc(0,0,5,-2.5,-.6); c.stroke(); } }
function windowSprite(c,o){ const len=o.len||30,T=o.T||19; solid(c,()=>rr(c,-len/2-3,-T/2-1,len+6,T+2,2),{tex:TX.flag,bb:[-len/2,-T/2,len,T],noShadow:true,lw:1.1});
  const g=c.createLinearGradient(-len/2,-T/2,len/2,T/2); g.addColorStop(0,'#9ec2d4'); g.addColorStop(1,'#35566a'); c.fillStyle=g; c.fillRect(-len/2,-T/2+3,len,T-6); c.strokeStyle='#3a2a18'; c.lineWidth=2; c.strokeRect(-len/2,-T/2+3,len,T-6); c.beginPath(); c.moveTo(0,-T/2+3); c.lineTo(0,T/2-3); c.moveTo(-len/2,0); c.lineTo(len/2,0); c.stroke(); c.fillStyle='rgba(255,255,255,.4)'; c.fillRect(-len/2+3,-T/2+5,len*.3,2); }
function archSprite(c,o){ const len=o.len||44,T=o.T||21; for(const sx of [-1,1]){ const x=sx*(len/2+2); solid(c,()=>rr(c,x-T/2+(sx>0?-1:1),-T/2-3,T-2,T+6,3),{tex:TX.flag,bb:[x-T/2,-T/2,T,T],sb:6,sx:2,sy:3,lw:1.2}); }
  c.save(); c.globalAlpha=.9; c.strokeStyle='rgba(20,12,4,.9)'; c.lineWidth=3; c.setLineDash([5,4]); c.beginPath(); c.moveTo(-len/2,0); c.lineTo(len/2,0); c.stroke(); c.restore(); }
function rubblePile(c,r){ for(let i=0;i<r*1.3;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*r; rock(c,Math.cos(a)*d,Math.sin(a)*d*.85,rnd(4.5,9),{noShadow:true,moss:R()<.15}); } for(let i=0;i<6;i++){ const a=rnd(0,TAU),d=R()*r*.7; rock(c,Math.cos(a)*d,Math.sin(a)*d,rnd(7,11),{noShadow:true}); } }
function column(c,r){ solid(c,()=>{c.beginPath();c.arc(0,0,r,0,TAU);},{tex:TX.flag,bb:[-r,-r,2*r,2*r],sb:10,sx:4,sy:6,lw:1.3,after:()=>{ c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1.4; c.beginPath(); c.arc(0,0,r*.68,0,TAU); c.stroke(); const g=c.createRadialGradient(-r*.3,-r*.3,1,0,0,r); g.addColorStop(0,'rgba(255,240,210,.28)'); g.addColorStop(1,'rgba(0,0,0,.28)'); c.fillStyle=g; c.fillRect(-r,-r,2*r,2*r); }}); }
function fallenColumn(c,L,d){ solid(c,()=>rr(c,-d/2,-L/2,d,L,3),{tex:TX.flag,bb:[-d/2,-L/2,d,L],sb:9,sx:4,sy:6,lw:1.3,after:()=>{ const g=c.createLinearGradient(-d/2,0,d/2,0); g.addColorStop(0,'rgba(0,0,0,.4)'); g.addColorStop(.35,'rgba(255,240,210,.25)'); g.addColorStop(1,'rgba(0,0,0,.45)'); c.fillStyle=g; c.fillRect(-d/2,-L/2,d,L); c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=1.3; for(const yy of [-L*.3,L*.12]){ c.beginPath(); c.moveTo(-d/2,yy); c.lineTo(d/2,yy); c.stroke(); } }}); for(let i=0;i<5;i++)rock(c,rnd(-d,d),L/2+rnd(-4,8),rnd(4,7),{noShadow:true}); }
