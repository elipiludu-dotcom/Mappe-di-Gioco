/* Rastrelliere in rilievo, cerchi magici e rune incise, scale dritte e a gomito */
Object.assign(M9,{ steel:{a:[78,82,90],b:[168,174,182],moss:0}, wood:{a:[58,36,18],b:[132,92,52],moss:0}, brz:{a:[92,62,22],b:[188,146,70],moss:0}, hide:{a:[44,22,12],b:[96,54,28],moss:0,weave:1} });
const z9base=z9; z9=(p,x,y)=>{ if(!p.lin)return z9base(p,x,y); const [d]=sd9(p,x,y); return d>0?null:p.z+clamp(-d/p.bev)*p.h; };

/* ---- armi: volumi veri, punta verso l'alto per lance e asce ---- */
function r11Prims(t,x,top,bot,lean){ const P=[], X=y=>x+lean*((y-top)/(bot-top)-.5), o=(m,z,h,e={})=>({m,z,h,rough:.15,...e});
  if(t==='sword'||t==='sabre'){ const hilt=top, g=top+16, w=t==='sabre'?4:3.4;   // spada: impugnatura in alto, come prima
    P.push(E9(X(hilt+2),hilt+2,3.4,3.4,o('brz',3,6)),C9(X(hilt+4),hilt+4,X(g-1),g-1,2.2,2.2,o('hide',3,4)),C9(X(g)-8,g,X(g)+8,g,1.9,1.9,o('brz',4,4.4)));
    const bend=t==='sabre'?3:0; P.push(P9([[X(g+1)-w,g+1],[X(g+1)+w,g+1],[X(bot-12)+w*.9+bend,bot-12],[X(bot)+bend*1.6,bot],[X(bot-12)-w*.9+bend,bot-12]],o('steel',2,5,{lin:true,bev:w}))); }
  else if(t==='spear'){ const head=top; P.push(C9(X(head+16),head+16,X(bot),bot,1.9,1.9,o('wood',2,4)),C9(X(head+14),head+14,X(head+20),head+20,2.7,2.7,o('steel',3,4.6)),
      P9([[X(head),head],[X(head+10)+5,head+10],[X(head+15),head+16],[X(head+10)-5,head+10]],o('steel',3,5,{lin:true,bev:4.4}))); P.push(E9(X(bot),bot,2.4,2.4,o('brz',2,4.4))); }
  else { const hy=top+13; P.push(C9(X(top+2),top+2,X(bot),bot,2.1,2.1,o('wood',2,4)),E9(X(bot),bot,2.6,2.6,o('brz',2,4.6)));
    for(const s of [-1,1])P.push(P9([[X(hy)+s*1.5,hy-3],[X(hy)+s*5,hy-4],[X(hy)+s*8,hy-7],[X(hy)+s*10,hy-12],[X(hy)+s*12.4,hy-7],[X(hy)+s*13.4,hy],[X(hy)+s*12.4,hy+7],[X(hy)+s*10,hy+12],[X(hy)+s*8,hy+7],[X(hy)+s*5,hy+4],[X(hy)+s*1.5,hy+3]],o('steel',3,4.4,{lin:true,bev:5})));
    P.push(B9(X(hy),hy,6,11,o('steel',4,5,{bev:2,tint:-26})),C9(X(top),top,X(top+7),top+7,.5,2,o('steel',4,4))); }
  return P; }
function r11Weapon(c,t,x,top,bot,lean){ c.save(); c.shadowColor='rgba(0,0,0,.62)'; c.shadowBlur=2.5*K; c.shadowOffsetX=4*K; c.shadowOffsetY=6*K; r9Carve(c,104,116,r11Prims(t,x,top,bot,lean),{res:8}); c.restore();
  if(t==='sword'||t==='sabre'){ c.strokeStyle='rgba(20,10,4,.8)'; c.lineWidth=.8; for(let y=top+6;y<top+14;y+=2.4){ c.beginPath(); c.moveTo(x-lean*.4-2,y); c.lineTo(x-lean*.4+2,y+1.4); c.stroke(); } }
  // filo e costolatura
  c.lineCap='round'; if(t==='sword'||t==='sabre'){ const g=top+19, X=y=>x+lean*((y-top)/(bot-top)-.5); c.strokeStyle='rgba(20,24,30,.75)'; c.lineWidth=.9; c.beginPath(); c.moveTo(X(g),g); c.lineTo(X(bot-10),bot-10); c.stroke(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=.45; c.beginPath(); c.moveTo(X(g)-2.6,g); c.lineTo(X(bot-12)-2.4,bot-12); c.lineTo(X(bot),bot); c.stroke(); }
  if(t==='axe'){ const hy=top+13, X=x+lean*((hy-top)/(bot-top)-.5); c.strokeStyle='rgba(248,250,255,.75)'; c.lineWidth=.8; for(const s of [-1,1]){ c.beginPath(); c.moveTo(X+s*10,hy-11); c.quadraticCurveTo(X+s*15.4,hy,X+s*10,hy+11); c.stroke(); } }
  for(let i=0;i<[0,5,14][WEAR];i++){ const y=t==='spear'?rnd(top+3,top+14):t==='axe'?rnd(top+5,top+21):rnd(top+20,bot-8); c.fillStyle=`rgba(${R()<.5?'122,62,24':'70,34,14'},${rnd(.45,.85)})`; c.beginPath(); c.arc(x+rnd(-2,2)+(t==='axe'?(R()<.5?-8:8):0),y,rnd(.3,.9),0,TAU); c.fill(); } }
r8Rack=function(c,kind){ const LEN=100;
  r4Shadow(c,()=>c.rect(-LEN/2-4,-4,LEN+8,24),8,14,10,.5);
  // traversa posteriore, dietro le armi
  r5Plank(c,-LEN/2,-9,LEN,6,20,{z:5,sb:3,sy:3});
  const seq=kind==='spade'?['sword','sword','sabre','sword','sword','sabre','sword']:kind==='lance'?['spear','axe','spear','spear','axe','spear','spear']:['sword','spear','axe','sword','spear','sabre','axe'];
  const order=seq.map((t,i)=>({t,x:-LEN/2+11+i*(LEN-22)/(seq.length-1)+rnd(-1,1),lean:rnd(-3,3)+(i%3===1?rnd(-5,5):0)}));
  for(const w of order){ const top=w.t==='spear'?-46:w.t==='axe'?-36:-30; r11Weapon(c,w.t,w.x,top+rnd(-2,2),w.t==='spear'?32:w.t==='axe'?30:34,w.lean); }
  // traversa anteriore, davanti alle armi, con lo spessore in vista
  r5Plank(c,-LEN/2,5,LEN,8,30,{z:7,sb:4,sy:5}); for(const w of order){ c.fillStyle='rgba(8,5,2,.85)'; c.beginPath(); c.ellipse(w.x+w.lean*.12,5.6,3.6,2.4,0,0,TAU); c.fill(); r8Metal(c,w.x+w.lean*.12-3.4,7,6.8,3,R8IRON,1.4,false); }
  for(const sx of [-1,1]){ r5Plank(c,sx*(LEN/2)-5,-13,10,30,24,{z:8,sb:4,sy:5,j:.3}); r8Metal(c,sx*(LEN/2)-6,-14,12,11,R8BRZ,4); r8Metal(c,sx*(LEN/2)-6,7,12,11,R8BRZ,4); r8Knob(c,sx*(LEN/2),-9,2.6,R8BRZ); r8Knob(c,sx*(LEN/2),12,2.6,R8BRZ); } };
for(const k of ['spade','lance','mista'])r6Set('b_rack_'+k,c=>r8Rack(c,k),22);

/* ---- rune e cerchi magici incisi nella pietra ---- */
const R11PAL={viola:'176,108,240',blu:'88,176,246',verde:'96,224,130',rosso:'244,92,66',oro:'244,196,84'};
/* glifi inventati: un'asta e qualche tratto */
function r11Glyph(s){ const L=[[[0,-s],[rnd(-.1,.1)*s,s]]]; const n=ri(1,3); for(let i=0;i<n;i++){ const y=rnd(-.8,.7)*s,d=R()<.5?-1:1,t=ri(0,3);
    if(t===0)L.push([[0,y],[d*s*.6,y+rnd(-.6,.6)*s]]); else if(t===1)L.push([[0,y-.3*s],[d*s*.6,y],[0,y+.3*s]]); else if(t===2)L.push([[-s*.55,y+rnd(-.3,.3)*s],[s*.55,y+rnd(-.3,.3)*s]]); else L.push([[d*s*.55,y-.4*s],[d*s*.55,y+.4*s],[0,y]]); } return L; }
function r11Carve(c,lines,w,glow){ c.lineCap='round'; c.lineJoin='round';
  const pass=(col,lw,dx,dy,blur,bc)=>{ c.save(); c.translate(dx,dy); c.strokeStyle=col; c.lineWidth=lw; if(blur){ c.shadowColor=bc; c.shadowBlur=blur*K; } for(const P of lines){ c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.stroke(); } c.restore(); };
  if(glow)pass(`rgba(${glow},.28)`,w*2.6,0,0,6,`rgba(${glow},.9)`);
  pass('rgba(250,238,214,.5)',w,.7,.9); pass('rgba(12,8,6,.92)',w*1.15,0,0);
  if(glow){ pass(`rgba(${glow},.95)`,w*.62,0,0,3,`rgb(${glow})`); pass('rgba(255,255,255,.75)',w*.2,0,0); } else pass('rgba(60,46,34,.7)',w*.4,.2,.3); }
function r11Ring(r,a0=0,a1=TAU){ const P=[]; for(let i=0;i<=90;i++){ const a=a0+(a1-a0)*i/90,q=r+(fbm(i*.3,r,3,7)-.5)*1.1; P.push([Math.cos(a)*q,Math.sin(a)*q]); } return P; }
function r11GlyphRing(n,r,s){ const L=[]; for(let i=0;i<n;i++){ const a=i/n*TAU,cs=Math.cos(a+Math.PI/2),sn=Math.sin(a+Math.PI/2); for(const P of r11Glyph(s))L.push(P.map(([x,y])=>[Math.cos(a)*r+x*cs-y*sn,Math.sin(a)*r+x*sn+y*cs])); } return L; }
function r11Break(lines){ if(WEAR<2)return lines; const out=[]; for(const P of lines){ if(P.length<20){ if(R()>.12)out.push(P); continue; } let i=0; while(i<P.length-1){ const j=i+ri(12,30); out.push(P.slice(i,j)); i=j+ri(1,4); } } return out; }
magicCircle=function(c,o,kind){ const col=R11PAL[o.pal||'viola']||R11PAL.viola; const r=46;
  const g=c.createRadialGradient(0,0,r*.2,0,0,r*1.2); g.addColorStop(0,`rgba(${col},.22)`); g.addColorStop(.75,`rgba(${col},.12)`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.beginPath(); c.arc(0,0,r*1.2,0,TAU); c.fill();
  const star=(n,step,rot,q)=>{ const P=[]; for(let i=0;i<=n;i++){ const a=rot+((i*step)%n)/n*TAU; P.push([Math.cos(a)*q,Math.sin(a)*q]); } return P; };
  const L=[r11Ring(r),r11Ring(r-10)];
  if(kind==='stella')L.push(star(5,2,-Math.PI/2,r-10),r11Ring(14)); else L.push(star(3,1,-Math.PI/2,r-10),star(3,1,Math.PI/2,r-10),r11Ring(18));
  r11Carve(c,r11Break(L),1.9,col); r11Carve(c,r11Break(r11GlyphRing(22,r-5,3.2)),1,col); r11Carve(c,r11Glyph(7),1.6,col);
  for(let i=0;i<(kind==='stella'?5:6);i++){ const a=-Math.PI/2+i/(kind==='stella'?5:6)*TAU; r4Candle(c,Math.cos(a)*(r+1),Math.sin(a)*(r+1)-2,2.2,4); } };
portalRing=function(c,o){ const col=R11PAL[o.pal||'viola']||R11PAL.viola, rgb=col.split(',').map(Number), ir=29;
  const g0=c.createRadialGradient(0,0,ir,0,0,58); g0.addColorStop(0,`rgba(${col},.5)`); g0.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g0; c.beginPath(); c.arc(0,0,58,0,TAU); c.fill();
  r4Shadow(c,()=>{c.beginPath();c.arc(0,0,41,0,TAU);},7,11,9,.6);
  const s0=ri(1,500); const img=r4Relief(ir*2+2,ir*2+2,Math.min(8,r6Res()),(x,y)=>Math.hypot(x,y)>ir?null:0,
    (x,y)=>{ const d=Math.hypot(x,y)/ir,a=Math.atan2(y,x); const v=fbm(Math.cos(a+d*4.2)*d*3+4,Math.sin(a+d*4.2)*d*3+4,5,s0); const w=clamp((v-.38)*3.2)+Math.max(0,1-d*1.7)*1.2; const dk=rgb.map(q=>q*.18); const col2=w<.6?rxC(dk,rgb,clamp(w/.6)):rxC(rgb,[250,246,255],clamp((w-.6)*1.8)); const sh=1-rxSm(.82,1,d)*.6; return col2.map(q=>q*sh); });
  c.drawImage(img,-ir-1,-ir-1,ir*2+2,ir*2+2); r4Speck(c,-ir*.7,-ir*.7,ir*1.4,ir*1.4,40,['rgba(255,255,255,.85)',`rgba(${col},.9)`]);
  r10Ring(c,28,43,11,{h:11});
  for(let i=0;i<11;i++){ const a=i/11*TAU+.25; c.save(); c.translate(Math.cos(a)*35.5,Math.sin(a)*35.5); c.rotate(a+Math.PI/2); r11Carve(c,r11Glyph(3.4),1.1,col); c.restore(); } };
function r11Slab(c,w,h){ r4Shadow(c,()=>rr(c,-w/2,-h/2,w,h,2),2,3,4,.55); r9Carve(c,w+4,h+4,[B9(0,0,w,h,{h:5,bev:2.5,r:2,m:'s'})],{res:8}); r9Cracks(c,-w/2+3,-h/2+3,w-6,h-6,[1,2,5][WEAR]); }
function r11RuneSlab(c,o){ r11Slab(c,44,44); const col=o.pal?R11PAL[o.pal]:null; r11Carve(c,r11Break([r11Ring(17)]),1.5,col); r11Carve(c,r11GlyphRing(10,13,2.3),.9,col); r11Carve(c,r11Glyph(7),1.8,col); }
function r11RuneRow(c,o){ const L=(o.len||3)*48-4, col=R11PAL[o.pal||'blu']; let x=-L/2; while(x<L/2-6){ let w=rnd(26,44); if(L/2-x-w<20)w=L/2-x; c.save(); c.translate(x+w/2,0); r11Slab(c,w-1,22); c.restore(); x+=w; }
  const n=Math.floor(L/13); const g=[]; for(let i=0;i<n;i++){ const px=-L/2+8+i*(L-16)/(n-1); for(const P of r11Glyph(6))g.push(P.map(([a,b])=>[a+px,b])); } r11Carve(c,r11Break(g),1.4,col); r11Carve(c,[[[-L/2+4,-8.5],[L/2-4,-8.5]],[[-L/2+4,8.5],[L/2-4,8.5]]],.8,null); }
function r11FloorRing(c,o){ const col=o.pal?R11PAL[o.pal]:null; r11Carve(c,r11Break([r11Ring(44),r11Ring(31)]),2,col); r11Carve(c,r11Break(r11GlyphRing(16,37.5,4.2)),1.3,col); r11Carve(c,r11GlyphRing(4,19,5),1.5,col); r11Carve(c,[r11Ring(9)],1.4,col); r9Cracks(c,-30,-30,60,60,[1,3,7][WEAR]); }
function r11Stone(c,o){ const col=R11PAL[o.pal||'verde']; const g0=c.createRadialGradient(0,0,10,0,0,34); g0.addColorStop(0,`rgba(${col},.35)`); g0.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g0; c.beginPath(); c.arc(0,0,34,0,TAU); c.fill();
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,0,19,17,0,0,TAU);},9,14,10,.65); const P=[]; for(let i=0;i<9;i++){ const a=i/9*TAU,q=rnd(17,22); P.push([Math.cos(a)*q,Math.sin(a)*q*.88]); }
  r9Carve(c,50,46,[P9(P,{h:13,bev:9,m:'s2',rough:2.2}),P9(P.map(([x,y])=>[x*.68-1.5,y*.68-1.5]),{z:11,h:4,bev:5,m:'s',rough:1.4})],{res:9});
  r11Carve(c,r11Glyph(8),1.8,col); for(const [x,y] of [[-10,1],[10,-1]]){ c.save(); c.translate(x,y); r11Carve(c,r11Glyph(4),1.1,col); c.restore(); } }

r6Set('cerchio_magico',(c,o)=>magicCircle(c,o,'esa'),16); r6Set('cerchio_stella',(c,o)=>magicCircle(c,o,'stella'),16); r6Set('portale',portalRing,16);
const r11New=(k,n,z,ex,ey,draw)=>{ OBJ[k]={n,cat:'Tesori e magia',z,ext:typeof ex==='function'?ex:()=>[ex,ey],draw,sh:null}; if(!CUTOUT.includes(k))CUTOUT.push(k); };
r11New('rune_lastra','Lastra con rune',1,30,32,r11RuneSlab);
r11New('rune_riga','Fila di rune incise',1,o=>[(o.len||3)*24+6,20],0,r11RuneRow);
r11New('rune_cerchio','Cerchio di rune inciso',0,52,52,r11FloorRing);
r11New('pietra_runica','Pietra runica',2,40,42,r11Stone);

/* ---- scale: rampe di conci, sempre più scure scendendo ---- */
/* (x,y)=angolo di partenza, dir 'su' o 'dx': verso in cui si scende; w=larghezza rampa */
function r11Flight(c,x,y,w,dir,n,tread,first,total){ for(let i=0;i<n;i++){ const k=first+i, t=k/(total-1);
    const rx=dir==='dx'?x+i*tread:x, ry=dir==='su'?y-(i+1)*tread:y, rw=dir==='dx'?tread:w, rh=dir==='su'?tread:w;
    c.save(); c.translate(rx+rw/2,ry+rh/2); r9Carve(c,rw+2,rh+2,[B9(0,0,rw-.4,rh-.4,{h:4.5,bev:1.8,r:.6,m:'s3',tint:26-t*70})],{res:7}); c.restore();
    c.fillStyle=`rgba(6,3,0,${.02+t*.55})`; c.fillRect(rx,ry,rw,rh);
    if(k===0)continue;
    // ombra del gradino superiore e spigolo in luce
    const g=dir==='dx'?c.createLinearGradient(rx,0,rx+6,0):c.createLinearGradient(0,ry+rh,0,ry+rh-6); g.addColorStop(0,'rgba(0,0,0,.8)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; if(dir==='dx')c.fillRect(rx,ry,6,rh); else c.fillRect(rx,ry+rh-6,rw,6);
    c.fillStyle=`rgba(250,236,206,${.7-t*.45})`; const L=dir==='dx'?rh:rw; for(let s=0;s<L-.5;){ const q=Math.min(L-s,rnd(4,11)); if(dir==='dx')c.fillRect(rx-1.3+rnd(-.2,.2),ry+s,1.3,q); else c.fillRect(rx+s,ry+rh+rnd(-.2,.2),q,1.3); s+=q; } } }
function r11Curb(c,x,y,w,h){ const vert=h>w, L=vert?h:w, P=[]; let s=0; while(s<L-.5){ let q=rnd(12,24); if(L-s-q<9)q=L-s; P.push(vert?B9(0,-L/2+s+q/2,w,q-.5,{h:7,bev:2,r:1,m:R()<.3?'s2':'s'}):B9(-L/2+s+q/2,0,q-.5,h,{h:7,bev:2,r:1,m:R()<.3?'s2':'s'})); s+=q; }
  c.save(); c.translate(x+w/2,y+h/2); r4Shadow(c,()=>c.rect(-w/2,-h/2,w,h),3,5,5,.6); r9Carve(c,w+2,h+2,P,{res:7}); c.restore(); }
function r11Straight(c){ const W=48,H=144; r11Flight(c,-W/2,H/2,W,'su',12,H/12,0,12); r11Curb(c,-W/2-6,-H/2,6,H); r11Curb(c,W/2,-H/2,6,H); }
/* le mappe salvate indicano la larghezza in punti (44), le nuove in quadretti */
function stepsLen(o){ const l=o.len||1; return l>8?Math.max(1,Math.round(l/48)):l; }
function r11Steps(c,o){ const W=stepsLen(o)*48,H=48; r4Shadow(c,()=>c.rect(-W/2,-H/2,W,H),3,5,6,.55); r11Flight(c,-W/2,H/2,W,'su',4,H/4,0,6); }
function r11LStairs(c){ // 3x3 quadretti, rampe larghe 1 quadretto intero; cordoli fuori dai quadretti
  const S=48, x0=-72, y0=-72;
  r11Flight(c,x0,y0+3*S,S,'su',8,S/4,0,16);
  c.save(); c.translate(x0+S/2,y0+S/2); r9Carve(c,S+2,S+2,[B9(0,0,S-.4,S-.4,{h:4.5,bev:2,r:1,m:'s3',tint:-8})],{res:7}); c.restore(); c.fillStyle='rgba(6,3,0,.3)'; c.fillRect(x0,y0,S,S);
  const g=c.createLinearGradient(0,y0+S,0,y0+S-6); g.addColorStop(0,'rgba(0,0,0,.8)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x0,y0+S-6,S,6); c.fillStyle='rgba(250,236,206,.45)'; c.fillRect(x0,y0+S,S,1.3);
  r11Flight(c,x0+S,y0,S,'dx',8,S/4,8,16);
  r11Curb(c,x0-6,y0-6,6,3*S+6); r11Curb(c,x0,y0-6,3*S,6); r11Curb(c,x0+S,y0+S,6,2*S); r11Curb(c,x0+S+6,y0+S,2*S-6,6); }
const r11Stair=(k,n,ex,draw)=>{ OBJ[k]={n,cat:'Acqua, fuoco e scale',z:1,ext:ex,draw,sh:null}; if(!CUTOUT.includes(k))CUTOUT.push(k); };
r11Stair('scala_dritta','Scala dritta',()=>[36,80],r11Straight);
r11Stair('scala_gomito','Scala a gomito',()=>[86,86],r11LStairs);
OBJ.scalini={...OBJ.scalini,n:'Scalini dritti',ext:o=>[stepsLen(o)*24+8,34],draw:r11Steps,sh:null,_sc:1}; delete OBJ.scalini._e0;

function board_rastrelliere(){ return r6Board(520,200,[
  ['b_rack_spade',90,95,'Spade',185,null,2],['b_rack_lance',260,95,'Lance e asce',185,null,2],['b_rack_mista',430,95,'Mista',185,null,2]]); }
function board_magia(){ return r6Board(500,370,[
  ['cerchio_magico',85,90,'Cerchio magico',175,{pal:'viola'}],['cerchio_stella',250,90,'Cerchio a stella',175,{pal:'rosso'}],['portale',415,90,'Portale',175,{pal:'blu'}],
  ['rune_cerchio',75,265,'Rune incise (spente)',350],['rune_lastra',185,235,'Lastra',275,null,1.6],['pietra_runica',280,235,'Pietra runica',285,null,1.6],['rune_lastra',380,235,'Lastra accesa',275,{pal:'oro',seed:9},1.6],
  ['rune_riga',290,325,'Fila di rune',362,{len:3},1.6]]); }
function board_scale(){ return r6Board(500,330,[
  ['scalini',60,110,'Scalini, 1 quadretto',185,null,1.35],['scalini',70,250,'Scalini, 2 quadretti',300,{len:2,seed:8},1.35],['scala_dritta',190,155,'Scala dritta',280],['scala_gomito',365,155,'Scala a gomito',280]]); }
