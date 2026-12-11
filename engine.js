let SNOWENV=false,LAVAENV=false;
/* Mappe di Gioco - motore di disegno
   Tutto in pixel "logici" (1 quadretto = S px). La scala K moltiplica la risoluzione reale (anteprima K=1, stampa K=2/3). */
const S = 48;
let K = 1;
const GL = { shadows: true };
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
let R = mulberry(7);
const rnd=(a,b)=>a+(b-a)*R();
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(R()*a.length)];
const TAU=Math.PI*2;
const hsl=(h,s,l,a=1)=>`hsla(${h},${Math.max(0,Math.min(100,s))}%,${Math.max(0,Math.min(100,l))}%,${a})`;
const tick=()=>new Promise(r=>setTimeout(r,0));

/* ---------- rumore ---------- */
function hash2(x,y){ let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0; h=Math.imul(h^(h>>>13),1274126177); h^=h>>>16; return (h>>>0)/4294967296; }
const sm=t=>t*t*(3-2*t);
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
function vnoise(x,y,salt=0){ const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy;
  const a=hash2(ix+salt,iy),b=hash2(ix+1+salt,iy),c=hash2(ix+salt,iy+1),d=hash2(ix+1+salt,iy+1),u=sm(fx),v=sm(fy);
  return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v; }
function fbm(x,y,o=4,salt=0){ let s=0,a=.5,f=1,n=0; for(let i=0;i<o;i++){ s+=a*vnoise(x*f,y*f,salt+i*31); n+=a; a*=.5; f*=2.03; } return s/n; }
function worley(x,y,cs){ const cx=Math.floor(x/cs),cy=Math.floor(y/cs); let f1=1e9,f2=1e9,id=0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){ const gx=cx+i,gy=cy+j; const px=(gx+hash2(gx,gy))*cs,py=(gy+hash2(gx+57,gy+91))*cs; const d=Math.hypot(px-x,py-y);
    if(d<f1){f2=f1;f1=d;id=hash2(gx+7,gy+3);}else if(d<f2)f2=d; }
  return [f1,f2,id]; }
function hsl2rgb(h,s,l){ h=(((h%360)+360)%360)/360; s=clamp(s/100); l=clamp(l/100); const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{ if(t<0)t+=1; if(t>1)t-=1; if(t<1/6)return p+(q-p)*6*t; if(t<1/2)return q; if(t<2/3)return p+(q-p)*(2/3-t)*6; return p; };
  return [f(h+1/3)*255,f(h)*255,f(h-1/3)*255]; }

/* ---------- canvas e texture (consapevoli di K) ---------- */
function newCanvas(w,h){ const c=document.createElement('canvas'); c.width=Math.max(1,Math.ceil(w*K)); c.height=Math.max(1,Math.ceil(h*K)); return c; }
function ctxOf(cv){ const c=cv.getContext('2d'); c.scale(K,K); return c; }
function texture(w,h,fn){ const cv=newCanvas(w,h); const W=cv.width,H=cv.height; const cx=cv.getContext('2d'); const id=cx.createImageData(W,H); const d=id.data; let i=0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const p=fn(x/K,y/K,x,y); d[i++]=p[0]; d[i++]=p[1]; d[i++]=p[2]; d[i++]=p.length>3?p[3]:255; }
  cx.putImageData(id,0,0); return cv; }
// calcola solo dentro le regioni (rettangoli in px logici): il resto resta trasparente
function textureRects(w,h,rects,fn){ const cv=newCanvas(w,h); const W=cv.width,H=cv.height; const cx=cv.getContext('2d'); const id=cx.createImageData(W,H); const d=id.data;
  for(const r of rects){ const x0=Math.max(0,Math.floor(r.x*K)),y0=Math.max(0,Math.floor(r.y*K)),x1=Math.min(W,Math.ceil((r.x+r.w)*K)),y1=Math.min(H,Math.ceil((r.y+r.h)*K));
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){ const p=fn(x/K,y/K,r); const i=(y*W+x)*4; d[i]=p[0]; d[i+1]=p[1]; d[i+2]=p[2]; d[i+3]=p.length>3?p[3]:255; } }
  cx.putImageData(id,0,0); return cv; }
// texture con rilievo; luce da in alto a sinistra. rects opzionale
function bake(w,h,hfn,cfn,k=2.2,rects=null){
  const cv=newCanvas(w,h),W=cv.width,H=cv.height; const Hh=new Float32Array(W*H);
  const regs=rects||[{x:0,y:0,w:w,h:h}];
  const boxes=regs.map(r=>[Math.max(0,Math.floor(r.x*K)-1),Math.max(0,Math.floor(r.y*K)-1),Math.min(W,Math.ceil((r.x+r.w)*K)+1),Math.min(H,Math.ceil((r.y+r.h)*K)+1)]);
  for(const b of boxes)for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++)Hh[y*W+x]=hfn(x/K,y/K,x,y);
  const cx=cv.getContext('2d'); const id=cx.createImageData(W,H); const d=id.data;
  for(const b of boxes)for(let y=b[1];y<b[3];y++)for(let x=b[0];x<b[2];x++){
    const i=y*W+x,hx1=Hh[y*W+Math.min(W-1,x+1)],hx0=Hh[y*W+Math.max(0,x-1)],hy1=Hh[Math.min(H-1,y+1)*W+x],hy0=Hh[Math.max(0,y-1)*W+x];
    const sh=1+((hx1-hx0)+(hy1-hy0))*k*K, ao=.62+.38*Hh[i]; const c=cfn(x/K,y/K,Hh[i],x,y); const f=clamp(sh,.35,1.7)*ao;
    d[i*4]=c[0]*f; d[i*4+1]=c[1]*f; d[i*4+2]=c[2]*f; d[i*4+3]=c.length>3?c[3]:255; }
  cx.putImageData(id,0,0); return cv; }
function blurred(cv,px){ const o=document.createElement('canvas'); o.width=cv.width; o.height=cv.height; const x=o.getContext('2d'); x.filter=`blur(${px*K}px)`; x.drawImage(cv,0,0); return o; }
function alphaOf(cv){ const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data; const a=new Float32Array(cv.width*cv.height); for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255; return a; }

/* ---------- texture di base ---------- */
let TX={}; const TXC={};
function woodPixel(x,y,pw,hue,base,salt,sat){
  // assi sottili, venature fini, giunti netti: legno realistico visto dall'alto
  const pi=Math.floor(x/pw),px=x-pi*pw;
  const segLen=62+hash2(pi,salt+9)*58, off=hash2(pi,salt+13)*400, si=Math.floor((y+off)/segLen), sy=(y+off)-si*segLen;
  const pid=hash2(pi*7+si*13,salt+21), pid2=hash2(pi*11+si*3,salt+22);
  let L=base+(pid-.5)*11, hh=hue+(pid2-.5)*7, s=sat+(pid2-.5)*10;
  const gx=px+pid*70, gy=y+pid2*260;
  const g=fbm(gx*.1,gy*.012,3,salt);
  const ring=Math.sin(gx*(2.2/pw*3)+g*9+pid*20)*.5+.5;           // anelli di crescita
  const fib=vnoise(gx*2.6,gy*.07,salt+3), fib2=vnoise(gx*5.5,gy*.2,salt+4);    // fibre lunghe e fini
  L+=(ring-.5)*5+(g-.5)*9+(fib-.5)*9+(fib2-.5)*5;
  const pore=vnoise(x*1.9,y*.7,salt+7); if(pore>.84)L-=7*(pore-.84)/.16;
  const wear=fbm(x*.02,y*.02,3,salt+40); L-=Math.max(0,wear-.55)*18;
  const k=vnoise(x*.09+salt,y*.09); if(k>.95){ L-=14*(k-.95)/.05; }                // nodi
  const e=Math.min(px,pw-px); if(e<.3)L*=.32; else if(e<.8)L*=.72; else if(e<1.5&&px<pw/2)L+=4; 
  const ej=Math.min(sy,segLen-sy); if(ej<.35)L*=.34; else if(ej<.9)L*=.78;
  return hsl2rgb(hh,Math.max(8,s),Math.max(4,L)); }
function woodTex(w,h,o={}){ const pw=o.pw||26,hue=o.hue||26,base=o.l||30,salt=o.salt||0,sat=o.s||48; return texture(w,h,(x,y)=>woodPixel(x,y,pw,hue,base,salt,sat)); }
function flagH(x,y,cs){ const [f1,f2]=worley(x+(fbm(x*.03,y*.03,2)-.5)*16,y+(fbm(x*.03+9,y*.03,2)-.5)*16,cs); return sm(clamp((f2-f1)*.5/5))*(.8+.2*fbm(x*.1,y*.1,3)); }
function flagC(x,y,cs,hue,base,sat,moss){ const [f1,f2,id]=worley(x+(fbm(x*.03,y*.03,2)-.5)*16,y+(fbm(x*.03+9,y*.03,2)-.5)*16,cs);
  let L=base+(id-.5)*22+(fbm(x*.12,y*.12,3)-.5)*16+(vnoise(x*.9,y*.9)-.5)*9; const e=(f2-f1)*.5; if(e<1.6)L*=.45;
  const c=hsl2rgb(hue+(id-.5)*30,sat+(id>.7?8:0),L);
  if(moss){ const m=clamp((fbm(x*.02,y*.02,3)-.58)*5); if(m>0){ const g=hsl2rgb(92,40,26); return [c[0]+(g[0]-c[0])*m,c[1]+(g[1]-c[1])*m,c[2]+(g[2]-c[2])*m]; } }
  return c; }
function flagTex(w,h,o={}){ const cs=o.cs||52,hue=o.hue||32,base=o.l||38,sat=o.s||8; return bake(w,h,(x,y)=>flagH(x,y,cs),(x,y)=>flagC(x,y,cs,hue,base,sat,o.moss),3); }
function barkTex(w,h){ return texture(w,h,(x,y)=>{ const n=fbm(x*.28,y*.018,4,5), cr=Math.abs(vnoise(x*.35,y*.03,8)-.5); let L=22+n*22+(vnoise(x*1.3,y*.2)-.5)*8; if(cr<.04)L*=.45; return hsl2rgb(26+n*8,34,L); }); }
function clothTex(w,h,hue,s,l){ return texture(w,h,(x,y)=>{ const wv=Math.sin(x*1.5)*Math.sin(y*1.5)*3.4, n=(fbm(x*.08,y*.08,3,2)-.5)*14+(vnoise(x*.8,y*.8)-.5)*6; return hsl2rgb(hue,s,l+wv+n); }); }
function rockTex(w,h){ return bake(w,h,(x,y)=>fbm(x*.07,y*.07,4,3),(x,y,hh)=>{ const n=fbm(x*.05,y*.05,4,4); return hsl2rgb(36+n*16,7+n*6,34+n*28+(vnoise(x*.8,y*.8)-.5)*8); },3.2); }
function initTextures(){
  if(TXC[K]){ TX=TXC[K]; return; }
  TX={ wood:woodTex(420,420,{pw:5,hue:21,l:23,s:34,salt:2}), wood2:woodTex(420,420,{pw:6,hue:26,l:31,s:38,salt:3}),
       bark:barkTex(200,300), cobble:flagTex(360,360,{cs:24,hue:36,l:42,moss:true}), flag:flagTex(300,300,{cs:36,hue:32,l:40}),
       redCloth:clothTex(200,200,4,52,28), cream:clothTex(200,200,40,22,72), rock:rockTex(300,300) };
  TXC[K]=TX; }

/* ---------- utilità ---------- */
function rr(c,x,y,w,h,r){ r=Math.min(r,w/2,h/2); c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); }
function patOf(c,tex,ox,oy,rot){ const p=c.createPattern(tex,'repeat'); let m=new DOMMatrix().translate(ox,oy); if(rot)m=m.rotate(rot); m=m.scale(1/K); p.setTransform(m); return p; }
function solid(c,pathFn,o={}){
  const tex=o.tex||TX.wood; c.save();
  if(GL.shadows&&!o.noShadow){ c.shadowColor=`rgba(0,0,0,${o.sa??.62})`; c.shadowBlur=(o.sb??10)*K; c.shadowOffsetX=(o.sx??4)*K; c.shadowOffsetY=(o.sy??6)*K; c.fillStyle='#2a1a0c'; pathFn(); c.fill(); }
  c.restore(); c.save(); pathFn(); c.clip();
  c.fillStyle=patOf(c,tex,o.ox??rnd(0,300),o.oy??rnd(0,300),o.rot??0); pathFn(); c.fill();
  if(o.tint){ c.fillStyle=o.tint; pathFn(); c.fill(); }
  const bb=o.bb||[-20,-20,40,40];
  const g=c.createLinearGradient(bb[0],bb[1],bb[0]+bb[2],bb[1]+bb[3]); g.addColorStop(0,'rgba(255,238,205,.20)'); g.addColorStop(.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.38)');
  c.fillStyle=g; pathFn(); c.fill();
  if(o.after)o.after();
  if(!o.noBevel){ c.save(); c.lineWidth=1.6; c.translate(1.6,1.6); c.strokeStyle='rgba(255,236,200,.34)'; pathFn(); c.stroke(); c.restore(); c.save(); c.lineWidth=1.8; c.translate(-1.8,-1.8); c.strokeStyle='rgba(0,0,0,.42)'; pathFn(); c.stroke(); c.restore(); }
  c.restore();
  c.save(); pathFn(); c.lineJoin='round'; c.lineWidth=(o.lw??1.3)*1.1; c.strokeStyle='rgba(14,8,3,.34)'; c.stroke(); c.restore(); }
function softShadow(c,fn,blur=9,a=.55,dx=4,dy=6){ if(!GL.shadows)return; c.save(); c.shadowColor=`rgba(0,0,0,${a})`; c.shadowBlur=blur*K; c.shadowOffsetX=dx*K; c.shadowOffsetY=dy*K; c.fillStyle='#000'; fn(); c.fill(); c.restore(); }

/* ---------- terreni ---------- */
function drawGrass(c,W,H,o={}){
  const hue=o.hue??86,lum=o.lum??27;
  const tex=texture(W,H,(x,y)=>{ const low=fbm(x*.007,y*.007,4,11), mid=fbm(x*.05,y*.05,3,12), hi=vnoise(x*.65,y*.65,13);
    const dry=sm(clamp((fbm(x*.009+50,y*.009,3,14)-.56)*5)); let L=lum-6+low*20+mid*10+hi*8, hh=hue-8+low*18+(mid-.5)*14, s=(o.sat??34)+mid*16;
    const g=hsl2rgb(hh,s,L), d=hsl2rgb(46,34,L+4); return [g[0]+(d[0]-g[0])*dry*.7,g[1]+(d[1]-g[1])*dry*.7,g[2]+(d[2]-g[2])*dry*.7]; });
  c.drawImage(tex,0,0,W,H);
  c.lineCap='round'; const n=Math.round(W*H/16);
  for(let i=0;i<n;i++){ const x=R()*W,y=R()*H,a=-Math.PI/2+rnd(-.8,.8),L=rnd(4,11),t=R();
    c.strokeStyle=t<.45?hsl(rnd(hue-4,hue+16),42,rnd(11,22),.7):t<.85?hsl(rnd(hue-10,hue+12),48,rnd(24,38),.6):hsl(rnd(60,80),50,rnd(36,50),.5);
    c.lineWidth=rnd(.7,1.4); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L); c.stroke(); }
  for(let i=0;i<Math.round(W*H/2400);i++){ const x=R()*W,y=R()*H; c.fillStyle=R()<.5?hsl(rnd(18,32),55,rnd(22,34),.7):hsl(rnd(40,52),50,rnd(34,46),.6); c.save(); c.translate(x,y); c.rotate(rnd(0,TAU)); c.beginPath(); c.ellipse(0,0,rnd(2,4.5),rnd(1,2.4),0,0,TAU); c.fill(); c.restore(); } }
// pavimenti: rects in quadretti {x,y,w,h,kind:'wood'|'stone',dir:'v'|'h'}
function drawFloors(c,W,H,floors){
  if(!floors.length)return;
  const px=floors.map(f=>({x:f.x*S,y:f.y*S,w:f.w*S,h:f.h*S,kind:f.kind,dir:f.dir||'v'}));
  const wood=px.filter(f=>f.kind==='wood'), dirt=px.filter(f=>f.kind==='dirt'), cave=px.filter(f=>f.kind==='cave'), stone=px.filter(f=>f.kind!=='wood'&&f.kind!=='dirt'&&f.kind!=='cave');
  if(cave.length){ const t=textureRects(W,H,cave,(x,y)=>{ let L=24+fbm(x*.011,y*.011,4,71)*14+fbm(x*.08,y*.08,3,72)*8+(vnoise(x*.9,y*.9)-.5)*8; if(vnoise(x*.3,y*.3,73)>.86)L+=10; if(fbm(x*.025,y*.025,3,74)>.62)L-=6; return hsl2rgb(32+(fbm(x*.03,y*.03,2)-.5)*12,14,L); }); c.drawImage(t,0,0,W,H); }
  if(dirt.length){ const t=textureRects(W,H,dirt,(x,y)=>{ let L=26+fbm(x*.012,y*.012,4,61)*16+fbm(x*.09,y*.09,3,62)*9+(vnoise(x*.9,y*.9)-.5)*8; if(vnoise(x*.35,y*.35,63)>.84)L+=13; if(fbm(x*.03,y*.03,3,64)>.66)L-=6; return hsl2rgb(28+(fbm(x*.03,y*.03,2)-.5)*10,30,L); }); c.drawImage(t,0,0,W,H); }
  if(wood.length){ const t=textureRects(W,H,wood,(x,y,r)=> r.dir==='h'?woodPixel(y,x,6,32,53,1,34):woodPixel(x,y,6,32,53,1,34)); c.drawImage(t,0,0,W,H); }
  if(stone.length){ const t=bake(W,H,(x,y)=>flagH(x,y,36),(x,y)=>flagC(x,y,36,32,40,8,false),3,stone); c.drawImage(t,0,0,W,H); }
  for(const f of px){ c.save(); c.beginPath(); c.rect(f.x,f.y,f.w,f.h); c.clip();
    const sn=Math.round(f.w*f.h/9000);
    for(let i=0;i<sn;i++){ const x=f.x+R()*f.w,y=f.y+R()*f.h,r=rnd(14,50); const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(10,5,0,${rnd(.08,.2)})`); g.addColorStop(1,'rgba(10,5,0,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); }
    for(let i=0;i<f.w*f.h/1800;i++){ c.strokeStyle=`rgba(0,0,0,${rnd(.1,.28)})`; c.lineWidth=rnd(.5,1); const x=f.x+R()*f.w,y=f.y+R()*f.h,a=rnd(0,TAU),L=rnd(4,14); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L); c.stroke(); }
    c.restore(); } }
function drawGrid(c,W,H,color){ c.save(); c.strokeStyle=color||'rgba(0,0,0,.4)'; c.lineWidth=1; c.beginPath(); for(let x=0;x<=W;x+=S){c.moveTo(x+.5,0);c.lineTo(x+.5,H);} for(let y=0;y<=H;y+=S){c.moveTo(0,y+.5);c.lineTo(W,y+.5);} c.stroke(); c.restore(); }

/* ---------- muri in pietra con rilievo (solo nella zona occupata) ---------- */
const WALL_T=21;
function drawWalls(c,segs,W,H){
  if(!segs.length)return; const T=WALL_T;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const s of segs){ const [a,b,cc,d]=s.map(v=>v*S); x0=Math.min(x0,a,cc); y0=Math.min(y0,b,d); x1=Math.max(x1,a,cc); y1=Math.max(y1,b,d); }
  const pad=T+34; x0=Math.max(0,Math.floor(x0-pad)); y0=Math.max(0,Math.floor(y0-pad)); x1=Math.min(W,Math.ceil(x1+pad)); y1=Math.min(H,Math.ceil(y1+pad));
  const bw=x1-x0,bh=y1-y0;
  const mk=newCanvas(bw,bh),m=ctxOf(mk); m.translate(-x0,-y0); m.fillStyle='#000';
  const pm=newCanvas(bw,bh),p=ctxOf(pm); p.translate(-x0,-y0); p.fillStyle='#000'; const seen=new Set();
  for(const s of segs){ const [a,b,cc,d]=s.map(v=>v*S);
    if(Math.abs(b-d)<1e-6)m.fillRect(Math.min(a,cc)-T/2,b-T/2,Math.abs(cc-a)+T,T); else m.fillRect(a-T/2,Math.min(b,d)-T/2,T,Math.abs(d-b)+T);
    for(const [px,py] of [[s[0],s[1]],[s[2],s[3]]]){ const k=px+','+py; if(!seen.has(k)){ seen.add(k); const q=T+8; m.fillRect(px*S-q/2,py*S-q/2,q,q); p.fillRect(px*S-q/2,py*S-q/2,q,q); } } }
  if(GL.shadows){ c.save(); c.filter=`blur(${8*K}px)`; c.globalAlpha=.8; c.drawImage(mk,x0+7,y0+9,bw,bh); c.restore();
    c.save(); c.filter=`blur(${2*K}px)`; c.globalAlpha=.5; c.drawImage(mk,x0+2,y0+3,bw,bh); c.restore(); }
  const Wd=mk.width, A=alphaOf(mk), B=alphaOf(blurred(mk,2.6)), P=alphaOf(blurred(pm,2.2));
  const layer=bake(bw,bh,(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return 0; const gx=x+x0,gy=y+y0; const [f1,f2]=worley(gx*.9+(fbm(gx*.05,gy*.05,2)-.5)*5,gy,15); const e=(f2-f1)*.5; const ch=sm(clamp(e/3.2)); return Math.pow(B[i],1.6)*(.55+.45*ch)+P[i]*.28; },
    (x,y,hh,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return [0,0,0,0]; const gx=x+x0,gy=y+y0; const [f1,f2,id]=worley(gx*.9+(fbm(gx*.05,gy*.05,2)-.5)*5,gy,15); const e=(f2-f1)*.5;
      let L=42+(id-.5)*30+(fbm(gx*.14,gy*.14,3)-.5)*14+(vnoise(gx*.9,gy*.9)-.5)*8+P[i]*6; if(e<1.2)L*=.4;
      const mo=clamp((fbm(gx*.03,gy*.03,3,9)-.6)*4)*(1-B[i]*.5); const c0=hsl2rgb(30+(id-.5)*34,7+id*5,L); const g=hsl2rgb(95,38,24+L*.2);
      return [c0[0]+(g[0]-c0[0])*mo*.8,c0[1]+(g[1]-c0[1])*mo*.8,c0[2]+(g[2]-c0[2])*mo*.8,A[i]*255]; },3.4);
  c.drawImage(layer,x0,y0,bw,bh); }

/* ---------- acqua e sentieri ---------- */
function smooth(pts,seg=20){ const P=pts.map(p=>[p[0]*S,p[1]*S]),out=[];
  for(let i=0;i<P.length-1;i++){ const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(P.length-1,i+2)];
    for(let t=0;t<seg;t++){ const u=t/seg,u2=u*u,u3=u2*u; const f=k=>0.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u3); out.push([f(0),f(1)]); } }
  out.push(P[P.length-1]); return out; }
function strokePoly(c,poly,w,style){ c.save(); c.lineCap='round'; c.lineJoin='round'; c.strokeStyle=style; c.lineWidth=w; c.beginPath(); c.moveTo(poly[0][0],poly[0][1]); for(let i=1;i<poly.length;i++)c.lineTo(poly[i][0],poly[i][1]); c.stroke(); c.restore(); }
function distToPoly(poly,x,y){ let m=1e9; for(const p of poly){ const d=Math.hypot(p[0]-x,p[1]-y); if(d<m)m=d; } return m; }
function inPoly(poly,x,y){ let ins=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1]; if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins; } return ins; }
// distanza (px) dall'acqua: negativa dentro
function waterDist(feats,x,y){ let m=1e9; for(const f of feats){ let d; if(f.kind==='river')d=distToPoly(f.poly,x,y)-f.w/2; else { d=distToPoly(f.poly,x,y); if(inPoly(f.poly,x,y))d=-d; } if(d<m)m=d; } return m; }
function paintWater(ctx,f,extra){ if(f.kind==='river'){ strokePoly(ctx,f.poly,f.w+extra,'#000'); } else { ctx.save(); ctx.fillStyle='#000'; ctx.beginPath(); ctx.moveTo(f.poly[0][0],f.poly[0][1]); for(let i=1;i<f.poly.length;i++)ctx.lineTo(f.poly[i][0],f.poly[i][1]); ctx.closePath(); ctx.fill(); if(extra>0){ ctx.lineJoin='round'; ctx.lineWidth=extra; ctx.strokeStyle='#000'; ctx.stroke(); } ctx.restore(); } }
function drawTrails(c,W,H,trails){
  if(!trails.length)return;
  const m=newCanvas(W,H),mc=ctxOf(m); for(const t of trails)strokePoly(mc,t.poly,t.w,'#000');
  const Wd=m.width, A=alphaOf(blurred(m,7));
  const t=bake(W,H,(x,y)=>fbm(x*.09,y*.09,4,17)*.7+vnoise(x*.7,y*.7)*.3,(x,y,hh,dx,dy)=>{ const a=A[dy*Wd+dx]; const th=.45+(fbm(x*.05,y*.05,3,18)-.5)*.35; const al=sm(clamp((a-th)/.18)); if(al<=0)return [0,0,0,0];
      let L=34+fbm(x*.04,y*.04,3,19)*18+(vnoise(x*1.1,y*1.1)-.5)*10; const pb=vnoise(x*.35,y*.35,20); if(pb>.82)L+=14; const rut=Math.abs(Math.sin(a*9))<.15?-5:0; const col=LAVAENV?hsl2rgb(14,10,L*.45+rut*.5):SNOWENV?hsl2rgb(215,7,Math.min(70,L*1.1+16+rut)):hsl2rgb(32+(fbm(x*.03,y*.03,2)-.5)*8,30,L+rut); return [col[0],col[1],col[2],al*255]; },1.6);
  c.drawImage(t,0,0,W,H); }
function drawWater(c,W,H,feats,murky){
  if(!feats.length)return;
  const wm=newCanvas(W,H),wc=ctxOf(wm),bm=newCanvas(W,H),bc=ctxOf(bm);
  for(const f of feats){ paintWater(wc,f,0); paintWater(bc,f,70); }
  const Wd=wm.width, wBlur=feats[0].kind==='river'?feats[0].w*.28:30;
  const WB=alphaOf(blurred(wm,wBlur)), BA=alphaOf(blurred(bm,16)), WS=alphaOf(blurred(wm,2));
  const bk=texture(W,H,(x,y,dx,dy)=>{ const i=dy*Wd+dx; const th=.3+(fbm(x*.04,y*.04,3,31)-.5)*.3; const al=sm(clamp((BA[i]-th)/.22)); if(al<=0)return [0,0,0,0];
    let L=24+fbm(x*.06,y*.06,3,32)*18+(vnoise(x*.9,y*.9)-.5)*10; if(vnoise(x*.3,y*.3,33)>.8)L+=16; L*=(0.7+0.3*(1-clamp(WB[i]*1.4)));
    const col=LAVAENV?hsl2rgb(10,8,L*.4+6):SNOWENV?hsl2rgb(212,12,Math.min(86,L*1.5+34)):hsl2rgb(30+(fbm(x*.03,y*.03,2)-.5)*10,26,L); return [col[0],col[1],col[2],al*255]; });
  c.drawImage(bk,0,0,W,H);
  const sh=SNOWENV?hsl2rgb(196,34,80):murky?hsl2rgb(95,26,34):hsl2rgb(174,36,56), dp=SNOWENV?hsl2rgb(208,46,56):murky?hsl2rgb(110,30,16):hsl2rgb(202,46,30);
  const wt=texture(W,H,(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(WS[i]<.02)return [0,0,0,0]; const d=clamp(WB[i]*1.15), t=Math.pow(d,.8);
    let r=sh[0]+(dp[0]-sh[0])*t,g=sh[1]+(dp[1]-sh[1])*t,b=sh[2]+(dp[2]-sh[2])*t;
    const fl=fbm(x*.022,y*.06,3,40), k=(fl-.5)*26; r+=k*.5; g+=k*.8; b+=k;
    const rid=1-Math.abs(2*fbm(x*.05,y*.1,3,41)-1), cau=Math.pow(rid,9)*(murky?25:55)*(1-d*.6); r+=cau*.85; g+=cau; b+=cau;
    const peb=vnoise(x*.35,y*.35,42); if(peb>.78&&d<.75){ const q=(peb-.78)*120*(1-d); r+=q*.6; g+=q*.6; b+=q*.5; }
    const foam=clamp((1-d)*1.7-.55)*clamp((fbm(x*.09,y*.09,3,43)-.35)*3)*(murky?.4:1); r+=foam*200; g+=foam*210; b+=foam*215;
    if(LAVAENV){ const c1=Math.abs(fbm(x*.03,y*.03,3,47)-.5),c2=Math.abs(fbm(x*.085+5,y*.085,3,48)-.5); let gl=Math.max(0,1-c1/.06)*.95+Math.max(0,1-c2/.03)*.55; gl=Math.min(1,gl)*(.5+.5*d)+.06; const pl=[40+fbm(x*.2,y*.2,2,49)*22,18,12],hot=[255,150+gl*90,30+gl*40]; r=pl[0]+(hot[0]-pl[0])*gl; g=pl[1]+(hot[1]-pl[1])*gl; b=pl[2]+(hot[2]-pl[2])*gl; if(gl>.7){ r=255; } }
    else if(SNOWENV){ const cr=Math.abs(fbm(x*.028,y*.028,3,44)-.5),cr2=Math.abs(fbm(x*.07+9,y*.07,3,45)-.5); if(cr<.011||cr2<.006){ r=238;g=246;b=252; } else if(cr<.02){ r*=.86;g*=.9; } const fr=vnoise(x*.6,y*.6,46); if(fr>.84){ r+=14;g+=14;b+=10; } r=Math.min(255,r);g=Math.min(255,g);b=Math.min(255,b); }
    return [clamp(r,0,255),clamp(g,0,255),clamp(b,0,255),WS[i]*255]; });
  c.drawImage(wt,0,0,W,H);
  c.save(); c.lineCap='round'; for(const f of feats){ if(f.kind!=='river')continue; const poly=f.poly; for(let i=0;i<340;i++){ const k=ri(0,poly.length-2),p=poly[k],q=poly[k+1]; let dx=q[0]-p[0],dy=q[1]-p[1]; const l=Math.hypot(dx,dy)||1; dx/=l; dy/=l; const d=rnd(-f.w*.4,f.w*.4),x=p[0]-dy*d,y=p[1]+dx*d; c.strokeStyle=`rgba(255,255,255,${rnd(.05,.18)})`; c.lineWidth=rnd(.8,1.4); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+dx*10+rnd(-3,3),y+dy*10+rnd(-3,3),x+dx*rnd(14,28),y+dy*rnd(14,28)); c.stroke(); } } c.restore(); }

/* ---------- luce ---------- */
function applyLighting(c,W,H,o){
  const L=document.createElement('canvas'); L.width=W; L.height=H; const l=L.getContext('2d'); const amb=o.ambient||[150,148,160];
  l.fillStyle=`rgb(${amb[0]},${amb[1]},${amb[2]})`; l.fillRect(0,0,W,H);
  l.globalCompositeOperation='lighter';
  if(o.gradient){ const g=l.createLinearGradient(0,0,W,H); g.addColorStop(0,o.gradient[0]); g.addColorStop(1,o.gradient[1]); l.fillStyle=g; l.fillRect(0,0,W,H); }
  for(const li of (o.lights||[])){ const g=l.createRadialGradient(li.x,li.y,0,li.x,li.y,li.r); g.addColorStop(0,`rgba(${li.col},${li.a})`); g.addColorStop(.45,`rgba(${li.col},${li.a*.45})`); g.addColorStop(1,`rgba(${li.col},0)`); l.fillStyle=g; l.fillRect(li.x-li.r,li.y-li.r,li.r*2,li.r*2); }
  c.save(); c.globalCompositeOperation='multiply'; c.drawImage(L,0,0,W,H); c.restore();
  c.save(); c.globalCompositeOperation='lighter';
  for(const li of (o.lights||[])){ const g=c.createRadialGradient(li.x,li.y,0,li.x,li.y,li.r*.55); g.addColorStop(0,`rgba(${li.col},${li.a*.28})`); g.addColorStop(1,`rgba(${li.col},0)`); c.fillStyle=g; c.fillRect(li.x-li.r,li.y-li.r,li.r*2,li.r*2); }
  c.restore();
  const v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.38,W/2,H/2,Math.max(W,H)*.72); v.addColorStop(0,'rgba(0,0,0,0)'); v.addColorStop(1,`rgba(4,2,0,${o.vig??.5})`); c.fillStyle=v; c.fillRect(0,0,W,H);
  const gr=document.createElement('canvas'); gr.width=gr.height=256; const g2=gr.getContext('2d'); const id=g2.createImageData(256,256); for(let i=0;i<256*256;i++){ const v2=Math.random()*255; id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=v2; id.data[i*4+3]=255; } g2.putImageData(id,0,0);
  c.save(); c.globalAlpha=.07; c.globalCompositeOperation='overlay'; const pt=c.createPattern(gr,'repeat'); pt.setTransform(new DOMMatrix().scale(1/K)); c.fillStyle=pt; c.fillRect(0,0,W,H); c.restore(); }
function drawFlame(c,x,y,r=5){ c.fillStyle='#1d1008'; c.beginPath(); c.arc(x,y,6.5,0,TAU); c.fill(); const g=c.createRadialGradient(x,y,0,x,y,r*1.7); g.addColorStop(0,'#fffbe6'); g.addColorStop(.3,'#ffd54a'); g.addColorStop(.7,'#f0841a'); g.addColorStop(1,'rgba(200,60,10,0)'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r*1.7,0,TAU); c.fill(); }

/* ---------- arredi (tutte le funzioni disegnano attorno ad un punto dato) ---------- */
function chair(c,x,y,toX,toY){
  const ang=Math.atan2(toY-y,toX-x)-Math.PI/2; c.save(); c.translate(x,y); c.rotate(ang);
  solid(c,()=>rr(c,-9,-9,18,18,3),{tex:TX.wood2,bb:[-9,-9,18,18],sb:6,sx:3,sy:4,lw:1.1});
  solid(c,()=>rr(c,-11,-13,22,6,2),{tex:TX.wood,rot:90,bb:[-11,-13,22,6],noShadow:true,lw:1.1});
  c.restore(); }
function mug(c,x,y){ const g=c.createRadialGradient(x-1.5,y-1.5,0,x,y,5.5); g.addColorStop(0,'#9a6a3c'); g.addColorStop(.6,'#4a2c14'); g.addColorStop(1,'#1c1008'); softShadow(c,()=>{c.beginPath();c.arc(x,y,5,0,TAU);},3,.5,1.5,2.5); c.fillStyle=g; c.beginPath(); c.arc(x,y,5,0,TAU); c.fill(); c.strokeStyle='rgba(10,6,2,.8)'; c.lineWidth=1; c.stroke(); c.strokeStyle='#6a4a2a'; c.lineWidth=1.6; c.beginPath(); c.arc(x+5.5,y,2.2,-1.2,1.2); c.stroke(); }
function plate(c,x,y,r=12){ softShadow(c,()=>{c.beginPath();c.arc(x,y,r,0,TAU);},4,.5,2,3); const g=c.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r); g.addColorStop(0,'#c9ccc2'); g.addColorStop(1,'#6f7a78'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.strokeStyle='rgba(10,6,2,.7)'; c.lineWidth=1; c.stroke(); c.strokeStyle='rgba(255,255,255,.35)'; c.beginPath(); c.arc(x,y,r*.62,0,TAU); c.stroke(); c.fillStyle='#8a5a28'; c.beginPath(); c.ellipse(x+1,y,r*.38,r*.3,.4,0,TAU); c.fill(); c.fillStyle='#b27a38'; c.beginPath(); c.ellipse(x,y-1,r*.2,r*.14,.4,0,TAU); c.fill(); }
function roundTable(c,cx,cy,r,chairs=4,off=Math.PI/4){
  for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs; chair(c,cx+Math.cos(a)*(r+15),cy+Math.sin(a)*(r+15),cx,cy); }
  solid(c,()=>{c.beginPath();c.arc(cx,cy,r,0,TAU);},{tex:TX.wood2,bb:[cx-r,cy-r,2*r,2*r],lw:1.5,sb:12,sx:5,sy:8,after:()=>{ c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=3; c.beginPath(); c.arc(cx,cy,r-1.5,0,TAU); c.stroke(); c.strokeStyle='rgba(255,230,190,.18)'; c.lineWidth=1.2; c.beginPath(); c.arc(cx,cy,r-4,0,TAU); c.stroke(); }});
  if(r>26)plate(c,cx,cy,r*.32); for(let i=0;i<chairs;i++){ const a=off+i*TAU/chairs; mug(c,cx+Math.cos(a)*r*.66,cy+Math.sin(a)*r*.66); } }
function woodBox(c,x,y,w,h,o={}){ solid(c,()=>rr(c,x,y,w,h,o.r??3),{tex:o.tex||TX.wood2,rot:o.vert===false?90:0,bb:[x,y,w,h],sb:o.sb,sx:o.sx,sy:o.sy,noShadow:o.noShadow,after:()=>{ c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=2.5; rr(c,x+1.5,y+1.5,w-3,h-3,2); c.stroke(); c.strokeStyle='rgba(255,230,190,.18)'; c.lineWidth=1; rr(c,x+3.5,y+3.5,w-7,h-7,2); c.stroke(); }}); }
function longTable(c,x,y,w,h,perSide=4,sides='lr'){
  const cx=x+w/2,gap=h/perSide;
  for(let i=0;i<perSide;i++){ const yy=y+gap*(i+.5); if(sides.includes('l'))chair(c,x-14,yy,cx,yy); if(sides.includes('r'))chair(c,x+w+14,yy,cx,yy); }
  woodBox(c,x,y,w,h,{r:4,sb:12,sx:5,sy:8});
  for(let i=0;i<perSide;i++){ const yy=y+gap*(i+.5); if(i%2===0)plate(c,cx,yy,10); if(sides.includes('l'))mug(c,x+10,yy+rnd(-6,6)); if(sides.includes('r'))mug(c,x+w-10,yy+rnd(-6,6)); } }
function barrel(c,cx,cy,L,d,rot=0){
  c.save(); c.translate(cx,cy); c.rotate(rot);
  const path=()=>{ c.beginPath(); c.moveTo(-d*.40,-L/2); c.quadraticCurveTo(0,-L/2-d*.06,d*.40,-L/2); c.bezierCurveTo(d*.62,-L*.15,d*.62,L*.15,d*.40,L/2); c.quadraticCurveTo(0,L/2+d*.06,-d*.40,L/2); c.bezierCurveTo(-d*.62,L*.15,-d*.62,-L*.15,-d*.40,-L/2); c.closePath(); };
  solid(c,path,{tex:TX.wood,bb:[-d/2,-L/2,d,L],sb:12,sx:5,sy:8,after:()=>{
    const g=c.createLinearGradient(-d*.62,0,d*.62,0); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(.3,'rgba(255,220,170,.22)'); g.addColorStop(.6,'rgba(0,0,0,.05)'); g.addColorStop(1,'rgba(0,0,0,.6)'); c.fillStyle=g; c.fillRect(-d,-L/2-6,2*d,L+12);
    for(const by of [-L*.3,L*.3]){ const mg=c.createLinearGradient(-d*.62,0,d*.62,0); mg.addColorStop(0,'#1c1c20'); mg.addColorStop(.35,'#9a9aa2'); mg.addColorStop(.6,'#4a4a50'); mg.addColorStop(1,'#141418'); c.fillStyle=mg; c.fillRect(-d,by-3.5,2*d,7); c.strokeStyle='rgba(0,0,0,.7)'; c.lineWidth=1; c.strokeRect(-d,by-3.5,2*d,7); } }});
  c.restore(); }
function crate(c,cx,cy,s,rot=0){ c.save(); c.translate(cx,cy); c.rotate(rot); woodBox(c,-s/2,-s/2,s,s,{r:2,tex:TX.wood2,sb:8,sx:3,sy:5}); c.strokeStyle='rgba(15,8,2,.85)'; c.lineWidth=3; c.beginPath(); c.moveTo(-s/2+3,-s/2+3); c.lineTo(s/2-3,s/2-3); c.moveTo(s/2-3,-s/2+3); c.lineTo(-s/2+3,s/2-3); c.stroke(); c.strokeStyle='rgba(255,230,190,.2)'; c.lineWidth=1; c.beginPath(); c.moveTo(-s/2+4,-s/2+2); c.lineTo(s/2-2,s/2-4); c.stroke(); c.restore(); }
function rug(c,x,y,w,h){
  softShadow(c,()=>rr(c,x,y,w,h,3),6,.4,2,3);
  c.save(); rr(c,x,y,w,h,3); c.clip(); c.fillStyle=patOf(c,TX.redCloth,0,0,0); c.fillRect(x,y,w,h);
  c.strokeStyle='rgba(222,196,120,.8)'; c.lineWidth=3; c.strokeRect(x+9,y+9,w-18,h-18); c.strokeStyle='rgba(30,6,4,.6)'; c.lineWidth=2; c.strokeRect(x+15,y+15,w-30,h-30);
  for(let i=0;i<w*h/110;i++){ c.fillStyle=`rgba(${R()<.5?'20,0,0':'210,170,110'},${rnd(.05,.16)})`; c.fillRect(x+R()*w,y+R()*h,rnd(2,6),rnd(1,2)); }
  const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,200,170,.12)'); g.addColorStop(1,'rgba(0,0,0,.3)'); c.fillStyle=g; c.fillRect(x,y,w,h); c.restore();
  c.strokeStyle='rgba(215,200,170,.85)'; c.lineWidth=1.2; for(let i=0;i<w;i+=5){ c.beginPath(); c.moveTo(x+i,y); c.lineTo(x+i+rnd(-1,1),y-5); c.moveTo(x+i,y+h); c.lineTo(x+i+rnd(-1,1),y+h+5); c.stroke(); }
  c.strokeStyle='rgba(10,2,2,.7)'; c.lineWidth=1.2; rr(c,x,y,w,h,3); c.stroke(); }
function bed(c,cx,cy,w,h){
  const x=cx-w/2,y=cy-h/2;
  solid(c,()=>rr(c,x,y,w,h,5),{tex:TX.wood,bb:[x,y,w,h],sb:14,sx:6,sy:9});
  c.save(); rr(c,x+5,y+9,w-10,h-14,6); c.clip(); c.fillStyle=patOf(c,TX.cream,0,0,0); c.fillRect(x,y,w,h); c.restore();
  c.strokeStyle='rgba(60,50,40,.7)'; c.lineWidth=1; rr(c,x+5,y+9,w-10,h-14,6); c.stroke();
  c.save(); rr(c,x+4,y+h*.34,w-8,h*.64,6); c.clip(); c.fillStyle=patOf(c,TX.redCloth,0,0,0); c.fillRect(x,y,w,h);
  for(let i=0;i<7;i++){ const yy=y+h*(.4+i*.085); const g=c.createLinearGradient(0,yy-5,0,yy+5); g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.5,`rgba(0,0,0,${rnd(.14,.3)})`); g.addColorStop(1,'rgba(255,170,150,.12)'); c.fillStyle=g; c.fillRect(x,yy-5,w,10); }
  const sg=c.createLinearGradient(x,y,x+w,y+h); sg.addColorStop(0,'rgba(255,200,180,.15)'); sg.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=sg; c.fillRect(x,y,w,h); c.restore();
  c.strokeStyle='rgba(10,2,2,.8)'; c.lineWidth=1.3; rr(c,x+4,y+h*.34,w-8,h*.64,6); c.stroke();
  softShadow(c,()=>rr(c,x+9,y+13,w-18,h*.2,8),4,.4,1,3); c.save(); rr(c,x+9,y+13,w-18,h*.2,8); c.clip(); c.fillStyle=patOf(c,TX.cream,30,30,0); c.fillRect(x,y,w,h); const pg=c.createRadialGradient(cx-4,y+h*.14,2,cx,y+h*.18,w*.5); pg.addColorStop(0,'rgba(255,255,255,.25)'); pg.addColorStop(1,'rgba(0,0,0,.28)'); c.fillStyle=pg; c.fillRect(x,y,w,h); c.restore(); c.strokeStyle='rgba(60,50,40,.7)'; c.lineWidth=1; rr(c,x+9,y+13,w-18,h*.2,8); c.stroke(); }
function bottle(c,x,y){ const cols=[[70,50,26],[28,62,28],[200,50,26],[350,45,30],[40,70,36]]; const col=pick(cols); softShadow(c,()=>{c.beginPath();c.arc(x,y,4.4,0,TAU);},3,.5,1,2); const g=c.createRadialGradient(x-1.5,y-1.5,0,x,y,5); g.addColorStop(0,hsl(col[0],col[1],col[2]+30)); g.addColorStop(.6,hsl(col[0],col[1],col[2])); g.addColorStop(1,hsl(col[0],col[1],col[2]-14)); c.fillStyle=g; c.beginPath(); c.arc(x,y,4.4,0,TAU); c.fill(); c.strokeStyle='rgba(0,0,0,.7)'; c.lineWidth=.9; c.stroke(); c.fillStyle='rgba(255,255,255,.75)'; c.beginPath(); c.arc(x-1.3,y-1.3,1.1,0,TAU); c.fill(); }
function bottleShelf(c,x,y,w,h){ woodBox(c,x,y,w,h,{r:2,sb:6,sx:2,sy:4}); const n=Math.floor(w/12); for(let i=0;i<n;i++) bottle(c,x+8+i*(w-14)/n+4,y+h/2); }
function chest(c,cx,cy,w,h){ woodBox(c,cx-w/2,cy-h/2,w,h,{r:3,vert:false,sb:8,sx:3,sy:5});
  for(const bx of [cx-w/2+6,cx+w/2-12]){ const g=c.createLinearGradient(bx,0,bx+6,0); g.addColorStop(0,'#8e8e96'); g.addColorStop(1,'#26262a'); c.fillStyle=g; c.fillRect(bx,cy-h/2,6,h); c.strokeStyle='rgba(0,0,0,.7)'; c.lineWidth=1; c.strokeRect(bx,cy-h/2,6,h); }
  c.fillStyle='#c9a24a'; c.fillRect(cx-3,cy-4,6,8); c.strokeRect(cx-3,cy-4,6,8); }
function fireplace(c,x,y,w,h){
  softShadow(c,()=>c.rect(x,y,w,h),10,.6,4,6);
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip(); c.fillStyle=patOf(c,TX.cobble,x,y,0); c.fillRect(x,y,w,h);
  const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,230,200,.15)'); g.addColorStop(1,'rgba(0,0,0,.4)'); c.fillStyle=g; c.fillRect(x,y,w,h); c.restore();
  c.fillStyle='#0b0705'; c.fillRect(x+5,y+h*.32,w-10,h*.36);
  for(let i=0;i<40;i++){ const px=x+12+R()*(w-24),py=y+h*.36+R()*h*.28,r=rnd(2,6); const gg=c.createRadialGradient(px,py,0,px,py,r*2); gg.addColorStop(0,'rgba(255,240,140,.95)'); gg.addColorStop(.4,'rgba(255,140,30,.8)'); gg.addColorStop(1,'rgba(160,30,0,0)'); c.fillStyle=gg; c.beginPath(); c.arc(px,py,r*2,0,TAU); c.fill(); }
  c.strokeStyle='rgba(8,4,2,.85)'; c.lineWidth=1.6; c.strokeRect(x,y,w,h); }
function steps(c,x,y,w,h){
  softShadow(c,()=>c.rect(x,y,w,h),7,.55,3,5); const n=4;
  for(let i=0;i<n;i++){ c.save(); c.beginPath(); c.rect(x+i*w/n,y,w/n,h); c.clip(); c.fillStyle=patOf(c,TX.wood2,i*37,0,90); c.fillRect(x,y,w,h); const g=c.createLinearGradient(x+i*w/n,0,x+(i+1)*w/n,0); g.addColorStop(0,'rgba(255,230,190,.2)'); g.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=g; c.fillRect(x+i*w/n,y,w/n,h); c.restore(); c.strokeStyle='rgba(8,4,0,.85)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(x+i*w/n,y); c.lineTo(x+i*w/n,y+h); c.stroke(); }
  c.strokeRect(x,y,w,h); }
function well(c,cx,cy,r){
  softShadow(c,()=>{c.beginPath();c.arc(cx,cy,r,0,TAU);},12,.6,5,7);
  c.save(); c.beginPath(); c.arc(cx,cy,r,0,TAU); c.arc(cx,cy,r*.6,0,TAU,true); c.clip('evenodd'); c.fillStyle=patOf(c,TX.cobble,cx,cy,0); c.fillRect(cx-r,cy-r,r*2,r*2); const g=c.createLinearGradient(cx-r,cy-r,cx+r,cy+r); g.addColorStop(0,'rgba(255,235,200,.18)'); g.addColorStop(1,'rgba(0,0,0,.45)'); c.fillStyle=g; c.fillRect(cx-r,cy-r,r*2,r*2); c.restore();
  const wg=c.createRadialGradient(cx-4,cy-4,2,cx,cy,r*.6); wg.addColorStop(0,'#2c4450'); wg.addColorStop(.6,'#0c1820'); wg.addColorStop(1,'#030608'); c.fillStyle=wg; c.beginPath(); c.arc(cx,cy,r*.6,0,TAU); c.fill();
  c.strokeStyle='rgba(8,4,2,.9)'; c.lineWidth=1.5; c.beginPath(); c.arc(cx,cy,r,0,TAU); c.stroke(); c.beginPath(); c.arc(cx,cy,r*.6,0,TAU); c.stroke();
  c.save(); c.translate(cx,cy); solid(c,()=>rr(c,-r*.95,-3.5,r*1.9,7,2),{tex:TX.wood,rot:90,bb:[-r,-4,2*r,8],sb:5,sx:2,sy:4,lw:1}); c.restore(); }
function logPiece(c,cx,cy,L,d,rot=0){
  c.save(); c.translate(cx,cy); c.rotate(rot);
  solid(c,()=>rr(c,-d/2,-L/2,d,L,d*.35),{tex:TX.bark,bb:[-d/2,-L/2,d,L],sb:11,sx:5,sy:7,after:()=>{ const g=c.createLinearGradient(-d/2,0,d/2,0); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.35,'rgba(255,225,180,.22)'); g.addColorStop(1,'rgba(0,0,0,.55)'); c.fillStyle=g; c.fillRect(-d/2,-L/2,d,L); }});
  const eg=c.createRadialGradient(0,-L/2+3,1,0,-L/2+3,d*.4); eg.addColorStop(0,'#d9b480'); eg.addColorStop(1,'#a07840'); c.fillStyle=eg; c.beginPath(); c.ellipse(0,-L/2+3,d*.38,d*.19,0,0,TAU); c.fill(); c.strokeStyle='rgba(90,50,20,.75)'; c.lineWidth=.9; for(let k=1;k<4;k++){ c.beginPath(); c.ellipse(0,-L/2+3,d*.38*k/4,d*.19*k/4,0,0,TAU); c.stroke(); }
  c.restore(); }
function campfire(c,cx,cy,r){
  for(let i=0;i<9;i++){ const a=i*TAU/9+rnd(-.1,.1); rock(c,cx+Math.cos(a)*r,cy+Math.sin(a)*r,rnd(6,9)); }
  const bg=c.createRadialGradient(cx,cy,0,cx,cy,r*.9); bg.addColorStop(0,'#241810'); bg.addColorStop(1,'#0c0805'); c.fillStyle=bg; c.beginPath(); c.arc(cx,cy,r*.85,0,TAU); c.fill();
  for(let i=0;i<4;i++){ c.save(); c.translate(cx,cy); c.rotate(rnd(0,TAU)); solid(c,()=>rr(c,-r*.55,-3.5,r*1.1,7,3),{tex:TX.bark,bb:[-r,-4,2*r,8],noShadow:true,lw:1}); c.restore(); }
  const g=c.createRadialGradient(cx,cy,0,cx,cy,r*.75); g.addColorStop(0,'#fff2a0'); g.addColorStop(.4,'#f6a02c'); g.addColorStop(1,'rgba(180,40,10,0)'); c.fillStyle=g; c.beginPath(); c.arc(cx,cy,r*.75,0,TAU); c.fill(); }
function doorSprite(c,len){ const T=WALL_T,h=T-6;
  solid(c,()=>rr(c,-len/2,-h/2,len,h,2),{tex:TX.wood2,rot:90,bb:[-len/2,-h/2,len,h],sb:6,sx:2,sy:3,after:()=>{
    for(const by of [-h/2+3,h/2-6]){ const g=c.createLinearGradient(0,by,0,by+3); g.addColorStop(0,'#8a8a8e'); g.addColorStop(1,'#26262a'); c.fillStyle=g; c.fillRect(-len/2+3,by,len-6,3); }
    c.fillStyle='#17110a'; c.beginPath(); c.arc(len/4,0,2.6,0,TAU); c.fill(); }}); }

/* ---------- natura ---------- */
function rock(c,x,y,r,o={}){
  const n=ri(7,9),pts=[]; for(let i=0;i<n;i++){ const a=i/n*TAU+rnd(-.2,.2),q=r*rnd(.74,1.1); pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q*.9]); }
  const path=()=>{ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<n;i++)c.lineTo(pts[i][0],pts[i][1]); c.closePath(); };
  solid(c,path,{tex:TX.rock,bb:[x-r,y-r,2*r,2*r],sb:o.noShadow?0:10,sx:4,sy:6,lw:1.2,noShadow:o.noShadow,after:()=>{
    c.fillStyle='rgba(255,255,255,.17)'; c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); c.lineTo(pts[1][0],pts[1][1]); c.lineTo(x,y); c.lineTo(pts[n-1][0],pts[n-1][1]); c.closePath(); c.fill();
    c.fillStyle='rgba(0,0,0,.2)'; c.beginPath(); c.moveTo(pts[3][0],pts[3][1]); c.lineTo(pts[4][0],pts[4][1]); c.lineTo(pts[5%n][0],pts[5%n][1]); c.lineTo(x,y); c.closePath(); c.fill();
    if(o.moss||R()<.3){ for(let k=0;k<3;k++){ const mx=x+rnd(-r*.6,r*.3),my=y+rnd(-r*.6,r*.3),mr=r*rnd(.2,.4); const g=c.createRadialGradient(mx,my,0,mx,my,mr); g.addColorStop(0,'rgba(70,95,34,.65)'); g.addColorStop(1,'rgba(70,95,34,0)'); c.fillStyle=g; c.fillRect(mx-mr,my-mr,mr*2,mr*2); } } }}); }
function treeShadow(c,x,y,r){ if(!GL.shadows)return; const g=c.createRadialGradient(x+r*.3,y+r*.38,r*.25,x+r*.3,y+r*.38,r*1.2); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.7,'rgba(0,0,0,.28)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x-r*1.4,y-r*1.4,r*3.2,r*3.2); }
const TREE_PAL={verde:{hue:96,sat:44,lum:25},giallo:{hue:50,sat:68,lum:34},arancio:{hue:26,sat:74,lum:33},rosso:{hue:12,sat:66,lum:28},chiaro:{hue:80,sat:48,lum:29},cespuglio:{hue:90,sat:42,lum:21}};
function tree(c,x,y,r,p){
  const hue=p.hue,sat=p.sat,lum=p.lum,lobes=[],N=Math.round(r/3.2)+9;
  for(let i=0;i<N;i++){ const a=rnd(0,TAU),d=r*rnd(.5,.86),lr=r*rnd(.2,.33); lobes.push([x+Math.cos(a)*d,y+Math.sin(a)*d,lr]); }
  c.fillStyle=hsl(hue,sat-8,lum-17); for(const l of lobes){ c.beginPath(); c.arc(l[0],l[1],l[2],0,TAU); c.fill(); } c.beginPath(); c.arc(x,y,r*.78,0,TAU); c.fill();
  const layers=[{n:r*r/7,L:-9,sz:[3,6.5]},{n:r*r/8,L:-2,sz:[3,6.5]},{n:r*r/10,L:5,sz:[2.6,6]},{n:r*r/14,L:12,sz:[2.4,5.5]}];
  layers.forEach((ly,li)=>{ const rad=r*(1.0-li*.07);
    for(let i=0;i<ly.n;i++){ let px,py;
      if(R()<.35){ const l=lobes[ri(0,lobes.length-1)],a=rnd(0,TAU),d=Math.sqrt(R())*l[2]*.95; px=l[0]+Math.cos(a)*d; py=l[1]+Math.sin(a)*d; }
      else { const a=rnd(0,TAU),d=Math.sqrt(R())*rad*.9; px=x+Math.cos(a)*d; py=y+Math.sin(a)*d; }
      const lx=(px-x)/r,ly2=(py-y)/r,lit=-(lx+ly2)*.5,edge=Math.hypot(lx,ly2);
      const L=lum+ly.L+lit*11-edge*4+rnd(-4,4),hh=hue+rnd(-9,13)+(R()<.08?-30:0),sz=rnd(ly.sz[0],ly.sz[1]);
      c.save(); c.translate(px,py); c.rotate(rnd(0,TAU));
      c.fillStyle=hsl(hh,sat+rnd(-6,8),L-9); c.beginPath(); c.ellipse(1,1.4,sz,sz*.62,0,0,TAU); c.fill();
      c.fillStyle=hsl(hh,sat+rnd(-4,8),L); c.beginPath(); c.ellipse(0,0,sz,sz*.62,0,0,TAU); c.fill();
      if(R()<.5){ c.fillStyle=hsl(hh+8,sat,L+13,.7); c.beginPath(); c.ellipse(-sz*.25,-sz*.2,sz*.5,sz*.25,0,0,TAU); c.fill(); }
      c.restore(); } });
  for(let i=0;i<r*.9;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*r*.7; c.fillStyle='rgba(5,8,2,.55)'; c.beginPath(); c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(1.5,3.5),rnd(1,2.2),rnd(0,TAU),0,TAU); c.fill(); }
  c.strokeStyle='rgba(6,8,2,.35)'; c.lineWidth=1.4; for(const l of lobes){ c.beginPath(); c.arc(l[0],l[1],l[2]*.97,Math.atan2(y-l[1],x-l[0])+Math.PI*.6,Math.atan2(y-l[1],x-l[0])+Math.PI*1.4); c.stroke(); } }
function flower(c,x,y,r){ const g=c.createRadialGradient(x-1,y-1,0,x,y,r); g.addColorStop(0,'#e85a4c'); g.addColorStop(.6,'#a8262a'); g.addColorStop(1,'#5a0e14'); c.fillStyle=g; c.beginPath(); for(let i=0;i<5;i++){ const a=i*TAU/5; c.moveTo(x,y); c.arc(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5,r*.5,0,TAU); } c.fill(); c.fillStyle='#ffd25a'; c.beginPath(); c.arc(x,y,1.3,0,TAU); c.fill(); }
function bush(c,x,y,r,flowers){ treeShadow(c,x,y,r*.9); tree(c,x,y,r,{hue:88+rnd(-6,10),sat:42,lum:21}); if(flowers){ for(let i=0;i<7;i++){ const a=rnd(0,TAU),d=rnd(0,r*.55); flower(c,x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(3.2,5.2)); } } }
function bridgeSprite(c,len,wid){
  softShadow(c,()=>c.rect(-len/2,-wid/2,len,wid),16,.65,5,9);
  c.save(); c.beginPath(); c.rect(-len/2,-wid/2,len,wid); c.clip(); c.fillStyle=patOf(c,TX.wood2,0,0,0); c.fillRect(-len/2,-wid/2,len,wid);
  for(let i=1;i<wid/11;i++){ c.strokeStyle='rgba(8,4,0,.8)'; c.lineWidth=1.3; c.beginPath(); c.moveTo(-len/2,-wid/2+i*11); c.lineTo(len/2,-wid/2+i*11); c.stroke(); c.strokeStyle='rgba(255,230,190,.12)'; c.beginPath(); c.moveTo(-len/2,-wid/2+i*11+1.4); c.lineTo(len/2,-wid/2+i*11+1.4); c.stroke(); }
  const g=c.createLinearGradient(0,-wid/2,0,wid/2); g.addColorStop(0,'rgba(255,235,200,.15)'); g.addColorStop(1,'rgba(0,0,0,.3)'); c.fillStyle=g; c.fillRect(-len/2,-wid/2,len,wid); c.restore();
  for(const sy of [-wid/2,wid/2-9]){ c.save(); solid(c,()=>rr(c,-len/2,sy,len,9,2),{tex:TX.wood,rot:90,bb:[-len/2,sy,len,9],sb:6,sx:2,sy:4,lw:1.1}); c.restore(); }
  for(const sx of [-len/2+7,-len/4,0,len/4,len/2-7])for(const sy of [-wid/2+4.5,wid/2-4.5]){ const g2=c.createRadialGradient(sx-1,sy-1,0,sx,sy,5); g2.addColorStop(0,'#6a4a2a'); g2.addColorStop(1,'#21140a'); c.fillStyle=g2; c.beginPath(); c.arc(sx,sy,4.5,0,TAU); c.fill(); c.strokeStyle='rgba(0,0,0,.8)'; c.lineWidth=1; c.stroke(); } }
function cartSprite(c){
  // carro rovesciato: pianale di assi, ruota intera e ruota staccata
  c.save(); c.rotate(-.12);
  woodBox(c,-52,-26,104,52,{r:3,vert:false,tex:TX.wood,sb:12,sx:5,sy:8});
  for(const sx of [-34,0,34]){ c.strokeStyle='rgba(10,5,0,.8)'; c.lineWidth=3; c.beginPath(); c.moveTo(sx,-26); c.lineTo(sx,26); c.stroke(); }
  c.restore();
  const wheel=(x,y,r,rot)=>{ c.save(); c.translate(x,y); c.rotate(rot); softShadow(c,()=>{c.beginPath();c.arc(0,0,r,0,TAU);},9,.55,4,6);
    solid(c,()=>{c.beginPath();c.arc(0,0,r,0,TAU);},{tex:TX.wood,noShadow:true,bb:[-r,-r,2*r,2*r],lw:1.4,after:()=>{ c.fillStyle='rgba(0,0,0,.6)'; c.beginPath(); c.arc(0,0,r-5,0,TAU); c.fill(); c.strokeStyle='#3a2410'; c.lineWidth=3; for(let i=0;i<6;i++){ c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(i*TAU/6)*(r-4),Math.sin(i*TAU/6)*(r-4)); c.stroke(); } c.fillStyle='#55555a'; c.beginPath(); c.arc(0,0,5,0,TAU); c.fill(); }});
    c.strokeStyle='#6a6a70'; c.lineWidth=2; c.beginPath(); c.arc(0,0,r-1,0,TAU); c.stroke(); c.restore(); };
  wheel(-58,32,24,.3); wheel(62,-40,22,.9); }

/* ---------- cartiglio e bussola ---------- */
function compassSprite(c,r){ c.save(); c.fillStyle='rgba(222,208,170,.88)'; c.strokeStyle='rgba(30,20,8,.9)'; c.lineWidth=1.6; c.beginPath(); c.arc(0,0,r,0,TAU); c.fill(); c.stroke();
  for(let i=0;i<4;i++){ c.save(); c.rotate(i*Math.PI/2); c.fillStyle=i%2?'#2a2118':'#f2ead2'; c.beginPath(); c.moveTo(0,-r*.95); c.lineTo(r*.18,-r*.18); c.lineTo(-r*.18,-r*.18); c.closePath(); c.fill(); c.stroke(); c.restore(); }
  c.fillStyle='#d8caa0'; c.font=`bold ${r*.55}px "DejaVu Serif",serif`; c.textAlign='center'; c.textBaseline='middle'; c.shadowColor='#000'; c.shadowBlur=4*K; c.fillText('N',0,-r-r*.45); c.restore(); }
const TITLE_FONTS={classico:{n:'Classico (maiuscolo decorato)',f:'"MDG Cinzel"',sz:26,up:false},medievale:{n:'Medievale',f:'"MDG Medieval"',sz:28},unciale:{n:'Onciale antico',f:'"MDG Uncial"',sz:28},corsivo:{n:'Corsivo antico',f:'"MDG Fell"',sz:30}};
const FONTS_READY=(async()=>{ try{ if(typeof FontFace==='undefined'||typeof document==='undefined')return; const L=[['MDG Cinzel','cinzel'],['MDG Medieval','medieval'],['MDG Uncial','uncial'],['MDG Fell','fell']]; await Promise.all(L.map(async([n,f])=>{ const ff=new FontFace(n,'url(fonts/'+f+'.woff2)'); await ff.load(); document.fonts.add(ff); })); }catch(err){} })();
function titleDims(o){ const W=Math.max(160,Math.min(900,o.w||320)); const H=o.sub===''?62:84; return [W,H]; }
function titleSprite(c,o){
  const main=o.text||'Mappa', sub=o.sub===undefined?'1 quadretto = 1 pollice':o.sub; const [W,H]=titleDims(o);
  const rolled=(o.pg||'rotolo')==='rotolo'; const sw=rolled?W-34:W; // larghezza foglio
  const edge=(x0,x1,y0,amp,seed)=>{ const pts=[]; const n=Math.max(8,Math.round((x1-x0)/9)); const rg=mulberry(seed); let v=0; for(let k=0;k<=n;k++){ v=v*.55+(rg()-.5)*amp*1.6; pts.push([x0+(x1-x0)*k/n,y0+v+(rg()<.12?(rg()-.5)*amp*2:0)]); } return pts; };
  const top=edge(-sw/2,sw/2,-H/2+3,4.5,(o.seed||1)*7+1), bot=edge(sw/2,-sw/2,H/2-3,4.5,(o.seed||1)*13+5);
  const sheet=()=>{ c.beginPath(); c.moveTo(top[0][0],top[0][1]); for(const p of top)c.lineTo(p[0],p[1]); const rt=rolled?0:1; for(let k=1;k<=4;k++)c.lineTo(sw/2+(rolled?0:(k%2?-3:2)),-H/2+3+(H-6)*k/5); for(const p of bot)c.lineTo(p[0],p[1]); for(let k=1;k<=4;k++)c.lineTo(-sw/2+(rolled?0:(k%2?3:-2)),H/2-3-(H-6)*k/5); c.closePath(); };
  c.save(); softShadow(c,sheet,11,.6,3,5);
  const g=c.createLinearGradient(0,-H/2,0,H/2); g.addColorStop(0,'#e3d3a2'); g.addColorStop(.5,'#d6c28c'); g.addColorStop(1,'#bda06a'); c.fillStyle=g; sheet(); c.fill();
  c.save(); sheet(); c.clip(); const rg=mulberry((o.seed||1)*3+9);
  for(let i=0;i<9;i++){ const x=(rg()-.5)*sw,y=(rg()-.5)*H,r=rnd(10,34); const q=c.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,`rgba(120,80,30,${rnd(.08,.17)})`); q.addColorStop(1,'rgba(120,80,30,0)'); c.fillStyle=q; c.fillRect(x-r,y-r,2*r,2*r); }
  for(let i=0;i<700;i++){ c.fillStyle=`rgba(${rg()<.5?'70,45,15':'255,245,210'},${rnd(.03,.12)})`; c.fillRect((rg()-.5)*sw,(rg()-.5)*H,rnd(1,5),rnd(.7,1.6)); }
  c.strokeStyle='rgba(60,35,10,.55)'; c.lineWidth=9; sheet(); c.filter='blur('+(3*K)+'px)'; c.stroke(); c.filter='none'; // bordo bruciato/invecchiato
  c.restore();
  c.strokeStyle='rgba(40,24,8,.9)'; c.lineWidth=1.8; sheet(); c.stroke();
  if(rolled){ for(const sx of[-1,1]){ const rx=sx*(W/2-11), rw=22, rh=H+12; c.save(); c.translate(rx,0);
      softShadow(c,()=>rr(c,-rw/2,-rh/2,rw,rh,8),8,.55,3,4);
      const cg=c.createLinearGradient(-rw/2,0,rw/2,0); cg.addColorStop(0,'#8e7440'); cg.addColorStop(.3,'#e6d6a6'); cg.addColorStop(.6,'#cdb67c'); cg.addColorStop(1,'#7c6232'); c.fillStyle=cg; rr(c,-rw/2,-rh/2,rw,rh,8); c.fill(); c.strokeStyle='rgba(40,24,8,.9)'; c.lineWidth=1.8; c.stroke();
      c.strokeStyle='rgba(60,40,12,.4)'; c.lineWidth=1; for(let k=-3;k<=3;k++){ c.beginPath(); c.moveTo(-rw/2+2,k*rh/8); c.lineTo(rw/2-2,k*rh/8+rnd(-1,1)); c.stroke(); }
      for(const sy of[-1,1]){ c.save(); c.translate(0,sy*(rh/2-3)); c.fillStyle='#d9c690'; c.strokeStyle='rgba(40,24,8,.9)'; c.lineWidth=1.6; c.beginPath(); c.ellipse(0,0,rw/2-1,5,0,0,TAU); c.fill(); c.stroke(); c.strokeStyle='rgba(60,35,10,.7)'; c.lineWidth=1; c.beginPath(); c.arc(0,0,2.6,0,TAU*1.7); c.stroke(); c.beginPath(); c.arc(0,0,4.8,0,TAU*1.3); c.stroke(); c.restore(); }
      c.restore(); } }
  const F=TITLE_FONTS[o.font||'classico']||TITLE_FONTS.classico; const maxW=sw-(rolled?30:44);
  c.textAlign='center'; c.textBaseline='middle'; let fs=F.sz*(o.fs||1); const setF=s=>c.font=`${s}px ${F.f},"Liberation Serif",serif`; setF(fs); while(c.measureText(main).width>maxW&&fs>10){ fs-=1; setF(fs); }
  const yy=sub?-H*.12:0; c.fillStyle='rgba(255,245,215,.55)'; c.fillText(main,.8,yy+1); c.fillStyle='#2b1a09'; c.fillText(main,0,yy);
  if(sub){ let f2=Math.min(15,fs*.55); c.font=`italic ${f2}px "MDG Fell","Liberation Serif",serif`; while(c.measureText(sub).width>maxW&&f2>8){ f2--; c.font=`italic ${f2}px "MDG Fell","Liberation Serif",serif`; } c.fillStyle='#3a2410'; c.fillText(sub,0,H*.26);
    c.strokeStyle='rgba(43,26,9,.55)'; c.lineWidth=1; const lw=Math.min(maxW*.6,c.measureText(main).width*.9); c.beginPath(); c.moveTo(-lw/2,H*.06+ (sub?0:0)); c.lineTo(lw/2,H*.06); c.stroke(); }
  c.restore(); }
