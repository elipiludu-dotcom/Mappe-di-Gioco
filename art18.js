/* Lista di Eli, parte 1: trono, rastrelliere, bauli e scrigni, tesori */
const R8G=[[78,48,12],[168,122,40],[236,200,108]];   // oro: ombra, medio, luce
function r8Grad(c,x0,y0,x1,y1,stops){ const g=c.createLinearGradient(x0,y0,x1,y1); stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s)); return g; }
const r8rgb=(a,k=1)=>`rgb(${a[0]*k|0},${a[1]*k|0},${a[2]*k|0})`;
function r8Tarnish(c,x,y,w,h,n){ for(let i=0;i<n;i++){ c.fillStyle=R()<.65?`rgba(40,24,4,${rnd(.2,.55)})`:R()<.5?`rgba(70,96,60,${rnd(.15,.4)})`:`rgba(255,238,170,${rnd(.2,.6)})`; c.fillRect(rnd(x,x+w),rnd(y,y+h),rnd(.3,1.1),rnd(.3,1)); } }
/* metallo bombato: rettangolo smussato in rilievo */
function r8Metal(c,x,y,w,h,pal=R8G,rad=3,shadow=true){ if(shadow)r4Shadow(c,()=>rr(c,x,y,w,h,rad),2.5,4,4,.6); const s0=ri(1,600), bev=Math.min(w,h)*.42;
  const img=r4Relief(w+2,h+2,r6Res(),(px,py)=>{ const qx=Math.abs(px)-(w/2-rad), qy=Math.abs(py)-(h/2-rad); const d=Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-rad; if(d>0)return null; const t=clamp(-d/bev); return Math.sqrt(t*(2-t))*bev*.8+(fbm(px*.4,py*.4,3,s0)-.5)*.7; },
    (px,py,z,g)=>{ let col=rxC(pal[0],pal[1],clamp(fbm(px*.12,py*.12,3,s0+1)*2-.35)); col=rxC(col,pal[2],rxSm(.55,.75,fbm(px*.2+9,py*.2,3,s0+2))); col=rxC(col,pal[0],rxSm(.55,.72,fbm(px*.3+30,py*.3,4,s0+3))*[.25,.6,.9][WEAR]); const q=(g-.5)*30; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,x-1,y-1,w+2,h+2); }
function r8Knob(c,x,y,r,pal=R8G){ r4Shadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},2.5,4,4,.65); const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.05,x,y,r); g.addColorStop(0,'#fff0bc'); g.addColorStop(.3,r8rgb(pal[2])); g.addColorStop(.72,r8rgb(pal[1])); g.addColorStop(1,r8rgb(pal[0])); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); r8Tarnish(c,x-r*.6,y-r*.2,r*1.2,r*.8,r*5|0); }
function r8Scroll(c,x,y,s,dir){ const path=()=>{ c.beginPath(); for(let i=0;i<=34;i++){ const a=i/34*TAU*1.6,q=s*(1-i/40); const px=x+Math.cos(a)*q*dir,py=y+Math.sin(a)*q; i?c.lineTo(px,py):c.moveTo(px,py); } };
  c.lineCap='round'; for(const [col,lw,dx,dy] of [['rgba(0,0,0,.45)',3.4,1.4,2],['#6a4710',3.2,0,0],['#b8872c',2,-.2,-.3],['#f0d488',.7,-.5,-.7]]){ c.save(); c.translate(dx,dy); c.strokeStyle=col; c.lineWidth=lw; path(); c.stroke(); c.restore(); } }
function r8Quilt(c,x,y,w,h){ r6Cloth(c,x,y,w,h,[104,30,34],{rad:6,th:2.5,puff:3,fold:.18,shadow:true}); c.save(); rr(c,x+1,y+1,w-2,h-2,5); c.clip(); const st=11;
  for(let i=-10;i<20;i++){ for(const d of [1,-1]){ c.strokeStyle='rgba(24,2,4,.55)'; c.lineWidth=1.1; c.beginPath(); c.moveTo(x+i*st,y); c.lineTo(x+i*st+d*h,y+h); c.stroke(); c.strokeStyle='rgba(255,170,150,.14)'; c.lineWidth=.6; c.beginPath(); c.moveTo(x+i*st+1,y); c.lineTo(x+i*st+d*h+1,y+h); c.stroke(); } }
  c.restore(); for(let j=0;j<=h/st*2;j++)for(let i=0;i<=w/st*2;i++){ const px=x+i*st/2,py=y+j*st/2; if((i+j)%2||px<x+4||px>x+w-4||py<y+4||py>y+h-4)continue; if(WEAR===2&&R()<.3)continue; c.fillStyle='#4a300c'; c.beginPath(); c.arc(px,py,1.3,0,TAU); c.fill(); c.fillStyle='#d8ae52'; c.beginPath(); c.arc(px-.3,py-.4,.7,0,TAU); c.fill(); }
  if(WEAR===2)r6Patch(c,x+w*.45,y+h*.4,9,[54,20,18]); }
function r8Throne(c){ c.translate(0,2); r4Shadow(c,()=>rr(c,-31,-38,62,74,6),9,13,11,.62);
  r8Metal(c,-27,-24,54,56,[[54,32,8],[120,84,26],[188,148,66]],4,false);
  r8Quilt(c,-22,-10,44,36); r8Metal(c,-24,25,48,6,R8G,2.5);
  for(const sx of[-1,1]){ r8Metal(c,sx*28-5.5,-26,11,52,R8G,5); r8Scroll(c,sx*28,30,6,sx); }
  r8Metal(c,-28,-39,56,31,R8G,8); r8Quilt(c,-21,-34,42,21);
  for(const sx of[-1,1])r8Scroll(c,sx*12,-42,5.5,sx); r8Metal(c,-9,-45,18,6,R8G,3); r8Knob(c,0,-45,4);
  r8Knob(c,-27,-38,6.5); r8Knob(c,27,-38,6.5); r8Knob(c,-28,-8,4); r8Knob(c,28,-8,4);
  r4Speck(c,-30,20,60,14,[10,45,110][WEAR],['rgba(30,22,12,.6)','rgba(120,110,90,.4)']); }

/* ---- armi ---- */
const R8IRON=[[34,34,36],[96,98,102],[176,178,182]], R8BRZ=[[44,26,10],[112,76,34],[178,134,68]];
function r8Blade(c,pts,len){ c.fillStyle=r8Grad(c,0,-3,0,3,['#d4d6d8','#989da2','#4e5258']); r4Poly(c,pts); c.fill(); c.strokeStyle='rgba(30,30,34,.7)'; c.lineWidth=.5; c.beginPath(); c.moveTo(1,0); c.lineTo(len,0); c.stroke(); c.strokeStyle='rgba(255,255,255,.5)'; c.lineWidth=.4; c.beginPath(); c.moveTo(2,-.8); c.lineTo(len*.8,-.8); c.stroke(); }
function r8Shaft(c,x0,x1,r){ c.fillStyle=r8Grad(c,0,-r,0,r,['#8a6234','#5c3a1c','#2a180a']); rr(c,x0,-r,x1-x0,2*r,r); c.fill(); c.strokeStyle='rgba(20,10,2,.55)'; c.lineWidth=.3; for(let i=0;i<(x1-x0)/6;i++){ const x=rnd(x0,x1-6); c.beginPath(); c.moveTo(x,rnd(-r*.6,r*.6)); c.lineTo(x+rnd(3,8),rnd(-r*.6,r*.6)); c.stroke(); } }
function r8Rust(c,x0,x1,w){ for(let i=0;i<[1,9,24][WEAR];i++){ c.fillStyle=`rgba(${R()<.5?'122,62,24':'70,34,14'},${rnd(.45,.85)})`; c.beginPath(); c.arc(rnd(x0,x1),rnd(-w,w),rnd(.25,.8),0,TAU); c.fill(); } }
function r8Weapon(c,t,x,y,a,L){ c.save(); c.translate(x,y); c.rotate(a);
  c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=2.5*K; c.shadowOffsetX=2.2*K; c.shadowOffsetY=3*K; c.strokeStyle='rgba(20,12,6,.9)'; c.lineWidth=2; c.beginPath(); c.moveTo(-L/2+2,0); c.lineTo(L/2-3,0); c.stroke(); c.restore();
  if(t==='sword'||t==='sabre'){ const x0=-L/2+L*.29, bl=L*.69, w=t==='sabre'?2.6:2.1; c.save(); c.translate(x0,0);
      r8Blade(c, t==='sabre'?[[0,-w*.8],[bl*.6,-w],[bl-5,-w*1.2],[bl,-w*.2],[bl-9,w*.9],[bl*.55,w],[0,w*.8]]:[[0,-w],[bl-7,-w*.85],[bl,0],[bl-7,w*.85],[0,w]], bl-3); r8Rust(c,2,bl-6,w*.7); c.restore();
    r8Metal(c,x0-3,-7.2,4,14.4,R8BRZ,1.8,false); r8Shaft(c,-L/2+3,x0-3,1.9); c.strokeStyle='rgba(20,10,4,.75)'; c.lineWidth=.8; for(let px=-L/2+5;px<x0-4;px+=2.4){ c.beginPath(); c.moveTo(px,-1.9); c.lineTo(px+1.4,1.9); c.stroke(); } r8Knob(c,-L/2+2.4,0,2.8,R8BRZ); }
  else if(t==='spear'){ r8Shaft(c,-L/2,L/2-12,1.4); c.save(); c.translate(L/2-13,0); r8Blade(c,[[0,-1.6],[4,-4.4],[13,0],[4,4.4],[0,1.6]],11); r8Rust(c,1,9,2); c.restore(); r8Metal(c,L/2-16,-2.2,4,4.4,R8IRON,1,false); }
  else { r8Shaft(c,-L/2,L/2-5,1.6); const hx=L/2-20; for(const s of[-1,1]){ c.beginPath(); c.moveTo(hx,s*1.4); c.quadraticCurveTo(hx-4,s*10,hx+7,s*11.5); c.quadraticCurveTo(hx+15,s*6,hx+10,s*1.4); c.closePath(); c.fillStyle=r8Grad(c,hx,s*1,hx+4,s*12,s<0?['#74787e','#a8acb2','#dcdee0']:['#6a6e74','#888c92','#b4b8bc']); c.fill();
        c.save(); c.clip(); for(let i=0;i<[2,12,30][WEAR];i++){ c.fillStyle=`rgba(112,56,22,${rnd(.4,.8)})`; c.beginPath(); c.arc(hx+rnd(-2,12),s*rnd(2,11),rnd(.3,1),0,TAU); c.fill(); } c.restore(); }
    r8Metal(c,hx,-2.4,10,4.8,R8IRON,1.5,false); }
  c.restore(); }
function r8Rack(c,kind){ const LEN=100, span=62;
  r4Shadow(c,()=>c.rect(-LEN/2,-8,LEN,16),7,11,8,.5);
  r5Plank(c,-LEN/2,-6,LEN,4.5,22,{z:2,sb:2,sy:2});
  const seq=kind==='spade'?['sword','sword','sabre','sword','sword','sabre','sword']:kind==='lance'?['spear','axe','spear','spear','axe','spear','spear']:['sword','spear','axe','sword','spear','sabre','axe'];
  seq.forEach((t,i)=>{ const x=-LEN/2+9+i*(LEN-18)/(seq.length-1)+rnd(-1.5,1.5); const a=Math.PI/2+rnd(-.1,.1)+((i%3===1)?rnd(-.3,.3):0); r8Weapon(c,t,x,rnd(-3,3),a,t==='spear'?span+14:t==='axe'?span+8:span); });
  r5Plank(c,-LEN/2,1,LEN,5,29,{z:2.5,sb:3,sy:3}); for(let x=-LEN/2+9;x<LEN/2-6;x+=13.7)r4Nail(c,x,3.5);
  for(const sx of[-1,1]){ r5Plank(c,sx*(LEN/2)-4,-10,8,20,25,{z:3,sb:3,sy:3,j:.3}); r8Metal(c,sx*(LEN/2)-8,-8,16,16,R8BRZ,5); r8Knob(c,sx*(LEN/2),0,3,R8BRZ); } }

/* ---- bauli e scrigni ---- */
function r8Lid(c,W,H){ const s0=ri(1,600), bands=[-W/2+8,W/2-8];
  const img=r4Relief(W+2,H+2,r6Res(),(px,py)=>{ if(Math.abs(px)>W/2||Math.abs(py)>H/2)return null; const v=py/(H/2); let z=Math.sqrt(Math.max(0,1-v*v*.86))*11;
      const pl=((py+H/2)/(H/5))%1; if(pl<.07)z-=1.4; if(bands.some(b=>Math.abs(px-b)<3.4))z+=1.8; return z+(fbm(px*.08,py*.9,3,s0)-.5)*.9; },
    (px,py,z,g)=>{ if(bands.some(b=>Math.abs(px-b)<3.4)){ let col=rxC([48,48,50],[100,98,96],fbm(px*.3,py*.15,3,s0+4)*1.8-.4); col=rxC(col,[112,60,28],rxSm(.55,.72,fbm(px*.22+7,py*.22,4,s0+5))*[.15,.6,1][WEAR]); const q=(g-.5)*30; return [col[0]+q,col[1]+q,col[2]+q]; }
      const p=((py+H/2)/(H/5))|0; let col=rxC([58,34,16],[132,90,50],clamp(fbm(px*.07+p*11,py*.75,4,s0+1)*2-.5)); if(((py+H/2)/(H/5))%1<.07)col=[22,12,5]; col=rxC(col,[36,22,10],rxSm(.55,.75,fbm(px*.09,py*.09,4,s0+2))*[.3,.6,.9][WEAR]); col=rxC(col,[158,128,90],rxSm(.62,.76,fbm(px*.14+20,py*.14,4,s0+3))*[.15,.45,.6][WEAR]); const q=(g-.5)*26; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.drawImage(img,-W/2-1,-H/2-1,W+2,H+2);
  for(const x of bands)for(const y of [-H/2+4,-H/6,H/6,H/2-4])r8Knob(c,x,y,1.5,R8IRON); }
function r8ChestClosed(c,W=54,H=38){ r4Shadow(c,()=>rr(c,-W/2,-H/2,W,H+4,3),8,12,9,.65); c.fillStyle='#22130a'; rr(c,-W/2,-H/2+4,W,H+1,3); c.fill(); r8Lid(c,W,H);
  for(const x of [-W/2+8,W/2-8]){ c.fillStyle='#38383a'; c.fillRect(x-3.4,H/2,6.8,5); }
  r8Metal(c,-5,H/2-9,10,13,R8BRZ,2.5); c.fillStyle='#120a04'; c.beginPath(); c.arc(0,H/2-3,1.6,0,TAU); c.fill(); c.fillRect(-.7,H/2-3,1.4,3.6); }
function r8Coin(c,x,y,r,l=1){ c.fillStyle='rgba(26,14,0,.55)'; c.beginPath(); c.ellipse(x+.9,y+1.3,r,r*.9,0,0,TAU); c.fill(); const sq=rnd(.68,1), a=rnd(0,TAU);
  const k=l*rnd(.82,1.12); const g=c.createLinearGradient(x-r,y-r,x+r,y+r); g.addColorStop(0,r8rgb([246,212,118],k)); g.addColorStop(.5,r8rgb([182,134,44],k)); g.addColorStop(1,r8rgb([104,68,18],k)); c.fillStyle=g; c.beginPath(); c.ellipse(x,y,r,r*sq,a,0,TAU); c.fill();
  c.strokeStyle=`rgba(255,232,150,${.5*l})`; c.lineWidth=.35; c.beginPath(); c.ellipse(x,y,r*.7,r*sq*.7,a,2.6,5.4); c.stroke(); c.strokeStyle='rgba(60,36,4,.6)'; c.beginPath(); c.ellipse(x,y,r*.7,r*sq*.7,a,-.5,2); c.stroke(); }
function r8Gem(c,x,y,r,col){ const a0=rnd(0,TAU), P=[]; for(let i=0;i<6;i++){ const a=a0+i/6*TAU; P.push([x+Math.cos(a)*r,y+Math.sin(a)*r]); }
  r4Shadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},1.2,2,3,.65); for(let i=0;i<6;i++){ const a=a0+(i+.5)/6*TAU, lit=.62+.58*Math.max(0,-(Math.cos(a)+Math.sin(a))/1.41); c.fillStyle=r8rgb(col,lit); r4Poly(c,[[x,y],P[i],P[(i+1)%6]]); c.fill(); }
  c.fillStyle=r8rgb(col,1.15); r4Poly(c,P.map(p=>[x+(p[0]-x)*.5,y+(p[1]-y)*.5])); c.fill(); c.fillStyle='rgba(255,255,255,.8)'; c.beginPath(); c.arc(x-r*.25,y-r*.3,r*.16,0,TAU); c.fill(); }
const R8GEMS=[[148,28,44],[36,88,150],[34,128,82],[176,178,196],[112,48,132]];
function r8Heap(c,cx,cy,rx,ry,n,r=3,gems=0,shadow=true){ if(shadow)r4Shadow(c,()=>{c.beginPath();c.ellipse(cx,cy,rx*.9,ry*.9,0,0,TAU);},5,8,7,.65);
  c.fillStyle='rgba(70,44,10,.95)'; c.beginPath(); c.ellipse(cx,cy,rx*.82,ry*.82,0,0,TAU); c.fill(); const L=[];
  for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.sqrt(R()); L.push([cx+Math.cos(a)*d*rx,cy+Math.sin(a)*d*ry,1-d,Math.cos(a)*d,Math.sin(a)*d]); } L.sort((p,q)=>p[2]-q[2]);
  for(const [x,y,h,u,v] of L)r8Coin(c,x,y,r*rnd(.85,1.1),clamp(.74+h*.34-(u+v)*.16,.45,1.18));
  for(let i=0;i<gems;i++)r8Gem(c,cx+rnd(-.6,.6)*rx,cy+rnd(-.6,.6)*ry,r*rnd(1.1,1.5),R8GEMS[i%5]); }
function r8Loose(c,n,x0,y0,w,h,r=2.8){ for(let i=0;i<n;i++)r8Coin(c,rnd(x0,x0+w),rnd(y0,y0+h),r*rnd(.85,1.1),rnd(.75,1)); }
function r8ChestOpen(c,W=54,H=38){ c.translate(0,5);
  r4Shadow(c,()=>rr(c,-W/2,-H/2-15,W,H+19,3),8,12,9,.62);
  // coperchio ribaltato all'indietro: si vede l'interno
  r5Board(c,-W/2,-H/2-15,W,15,19,3); for(const x of [-W/2+8,W/2-8]){ r8Metal(c,x-3,-H/2-16,6,15,R8IRON,1.2,false); }
  // cassa: bordo di legno e interno
  c.fillStyle='#1c0f07'; rr(c,-W/2,-H/2,W,H+4,2); c.fill();
  r8Heap(c,0,1,W/2-8,H/2-8,150,3,5,false); r8Heap(c,-6,-1,12,8,40,3,0,false);
  const sh=c.createLinearGradient(0,-H/2+4,0,-H/2+13); sh.addColorStop(0,'rgba(0,0,0,.75)'); sh.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=sh; c.fillRect(-W/2+4,-H/2+4,W-8,10);
  r5Plank(c,-W/2,-H/2,W,5,27,{z:0,sb:2,sy:2}); r5Plank(c,-W/2,H/2-5,W,5,31,{z:4,sb:3,sy:3}); for(const x of [-W/2,W/2-5])r5Plank(c,x,-H/2,5,H,25,{z:0,sb:2,sy:2});
  for(const x of [-W/2+8,W/2-8]){ r8Metal(c,x-3,-H/2,6,5.4,R8IRON,1.2,false); r8Metal(c,x-3,H/2-5.4,6,9,R8IRON,1.2,false); r8Knob(c,x,H/2-2.5,1.3,R8IRON); }
  r8Metal(c,-4,H/2-4,8,8,R8BRZ,2,false); r8Loose(c,7,-W/2-6,H/2+6,W+12,7); }
function r8IronChest(c){ r8ChestClosed(c,54,34); for(const y of [-8,7]){ r8Metal(c,-27,y-2,54,4,R8IRON,1.5,false); for(let x=-22;x<=22;x+=11)r8Knob(c,x,y,1.2,R8IRON); }
  for(const sx of [-1,1])for(const sy of [-1,1])r8Metal(c,sx*22-5,sy*13-4,10,8,R8IRON,2,false); r8Metal(c,-5,6,10,13,R8IRON,2.5); c.fillStyle='#0c0804'; c.beginPath(); c.arc(0,12,1.6,0,TAU); c.fill(); c.fillRect(-.7,12,1.4,3.6); }

r6Set('b_trono',r8Throne,10);
r6Set('b_rack_spade',c=>r8Rack(c,'spade'),8); r6Set('b_rack_lance',c=>r8Rack(c,'lance'),8); r6Set('b_rack_mista',c=>r8Rack(c,'mista'),8);
r6Set('b_baule_chiuso',c=>r8ChestClosed(c),10); r6Set('b_baule_aperto',c=>r8ChestOpen(c),14);
r6Set('baule',(c,o)=>o.open?r8ChestOpen(c,52,32):r8ChestClosed(c,52,32),14); r6Set('scrigno_aperto',c=>r8ChestOpen(c,52,32),14); r6Set('scrigno_ferro',r8IronChest,10);
r6Set('tesoro',c=>{ r8Heap(c,0,0,32,28,420,3,6); r8Loose(c,16,-40,-34,80,68); },12);
r6Set('oro_mucchio',c=>{ r8Heap(c,0,0,27,25,300,3.2,0); r8Loose(c,9,-34,-30,68,60); },10);
r6Set('oro_gemme',c=>{ r8Heap(c,0,0,27,25,300,3.2,9); r8Loose(c,9,-34,-30,68,60); },10);

function board_lista1(){ return r6Board(600,450,[
  ['b_trono',75,95,'Trono',180,null,1.7],['b_rack_spade',220,95,'Spade',180,null,1.5],['b_rack_lance',360,95,'Lance e asce',180,null,1.5],['b_rack_mista',505,95,'Mista',180,null,1.5],
  ['b_baule_chiuso',65,255,'Baule chiuso',305,null,1.6],['b_baule_aperto',180,255,'Baule aperto',305,null,1.6],['baule',295,255,'Baule',305,null,1.6],['scrigno_aperto',410,255,'Scrigno aperto',305,null,1.6],['scrigno_ferro',525,255,'Scrigno ferrato',305,null,1.6],
  ['tesoro',130,375,'Mucchio di monete',435,null,1.6],['oro_mucchio',300,375,'Mucchio d\'oro',435,null,1.6],['oro_gemme',465,375,'Oro e gemme',435,null,1.6]]); }
