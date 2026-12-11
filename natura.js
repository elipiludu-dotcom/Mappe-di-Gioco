/* Natura realistica: terreni, sentieri, acqua, alberi, cespugli, rocce. Niente contorni, luce da alto-sinistra. */
const RX_L=(()=>{const v=[-.62,-.66,.64],n=Math.hypot(...v);return v.map(q=>q/n);})();
const rxMix=(a,b,t)=>a+(b-a)*t, rxC=(a,b,t)=>[rxMix(a[0],b[0],t),rxMix(a[1],b[1],t),rxMix(a[2],b[2],t)];
const rxSm=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const rxStamps=new Map();
function rxStamp(key,w,draw){ const k=key+'|'+K; let s=rxStamps.get(k); if(s)return s; const pr=R; R=mulberry(hashStr(key)); const cv=newCanvas(w,w),c=ctxOf(cv); c.translate(w/2,w/2); draw(c); R=pr; s={cv,w}; rxStamps.set(k,s); return s; }
function hashStr(s){let h=7;for(const ch of s)h=Math.imul(h,31)+ch.charCodeAt(0)|0;return h;}
function rxPut(c,s,x,y,rot=0,sc=1,al=1){ c.save(); c.translate(x,y); c.rotate(rot); c.scale(sc,sc); c.globalAlpha=al; c.drawImage(s.cv,-s.w/2,-s.w/2,s.w,s.w); c.restore(); }

/* ---- foglia, filo d'erba ---- */
function rxLeaf(c,x,y,len,wid,a,col){ const ux=Math.cos(a),uy=Math.sin(a); c.fillStyle=col; c.beginPath(); c.moveTo(x-ux*len/2,y-uy*len/2); c.quadraticCurveTo(x-uy*wid,y+ux*wid,x+ux*len/2,y+uy*len/2); c.quadraticCurveTo(x+uy*wid,y-ux*wid,x-ux*len/2,y-uy*len/2); c.fill(); }
function rxBlade(c,x,y,a,len,w,col,bend){ const ux=Math.cos(a),uy=Math.sin(a),ex=x+ux*len,ey=y+uy*len,mx=x+ux*len*.5-uy*bend,my=y+uy*len*.5+ux*bend; c.fillStyle=col; c.beginPath(); c.moveTo(x-uy*w,y+ux*w); c.quadraticCurveTo(mx-uy*w*.6,my+ux*w*.6,ex,ey); c.quadraticCurveTo(mx+uy*w*.6,my-ux*w*.6,x+uy*w,y-ux*w); c.fill(); }
/* ciuffo visto dall'alto: fili a raggiera irregolare, ombra sotto */
function rxTuft(hue,sat,lum,v,big){ const L=big?13:7; return rxStamp(['tuft',hue,sat,lum,v,big].join('_'),L*3.4,c=>{
  const dir=rnd(0,TAU), n=big?34:20, bl=[]; for(let i=0;i<n;i++)bl.push({a:R()<.6?dir+rnd(-1.5,1.5):rnd(0,TAU),len:rnd(L*.45,L*1.15),x:rnd(-2.4,2.4),y:rnd(-2.4,2.4),t:i/n});
  for(const b of bl)rxBlade(c,b.x+1.3,b.y+1.7,b.a,b.len,.75,'rgba(10,12,3,.28)',rnd(-1.5,1.5));
  for(const b of bl){ const lit=-(Math.cos(b.a)+Math.sin(b.a))*.7; rxBlade(c,b.x,b.y,b.a,b.len,rnd(.45,.8),hsl(hue+rnd(-9,9),sat+rnd(-6,6),lum-6+b.t*13+lit*4+rnd(-3,3)),rnd(-2,2)); } }); }
function rxPebble(v,hue=34,sat=9,lum=44){ return rxStamp(['pb',v,hue,sat,lum].join('_'),14,c=>{ const n=9,P=[]; for(let i=0;i<n;i++){const a=i/n*TAU,q=rnd(.65,1.15);P.push([Math.cos(a)*4.4*q,Math.sin(a)*3.5*q]);}
  const path=()=>{c.beginPath();c.moveTo((P[0][0]+P[n-1][0])/2,(P[0][1]+P[n-1][1])/2);for(let i=0;i<n;i++){const p=P[i],q=P[(i+1)%n];c.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2);}c.closePath();};
  c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=1.6*K; c.shadowOffsetX=1*K; c.shadowOffsetY=1.4*K; path(); c.fillStyle=hsl(hue,sat,lum); c.fill(); c.restore();
  c.save(); path(); c.clip(); const g=c.createLinearGradient(-4,-4,4,4); g.addColorStop(0,'rgba(255,248,228,.34)'); g.addColorStop(.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.46)'); c.fillStyle=g; c.fillRect(-7,-7,14,14);
  for(let i=0;i<34;i++){c.fillStyle=R()<.5?'rgba(30,22,12,.35)':'rgba(235,228,205,.3)';c.fillRect(rnd(-5,5),rnd(-4,4),.5,.5);} c.restore(); }); }
function rxDead(v,hue){ return rxStamp(['dl',v,hue].join('_'),14,c=>{ const a=rnd(0,TAU),len=rnd(5,9); rxLeaf(c,1,1.3,len,len*.34,a,'rgba(0,0,0,.35)'); rxLeaf(c,0,0,len,len*.34,a,hsl(hue+rnd(-8,8),rnd(32,52),rnd(24,40))); c.strokeStyle='rgba(40,20,6,.55)'; c.lineWidth=.35; c.beginPath(); c.moveTo(-Math.cos(a)*len*.6,-Math.sin(a)*len*.6); c.lineTo(Math.cos(a)*len*.4,Math.sin(a)*len*.4); c.stroke(); }); }
function rxTwig(v){ return rxStamp('tw_'+v,26,c=>{ let x=-9,y=0,a=rnd(-.3,.3); for(let i=0;i<5;i++){ const nx=x+Math.cos(a)*4,ny=y+Math.sin(a)*4; c.lineCap='round'; c.strokeStyle='rgba(0,0,0,.32)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(x+1,y+1.4); c.lineTo(nx+1,ny+1.4); c.stroke(); c.strokeStyle='#5c4a36'; c.lineWidth=1.3-i*.15; c.beginPath(); c.moveTo(x,y); c.lineTo(nx,ny); c.stroke(); if(i===2){c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a+.9)*5,y+Math.sin(a+.9)*5);c.stroke();} x=nx;y=ny;a+=rnd(-.4,.4); } }); }
function rxScatter(W,H,per,fn){ const n=Math.round(W*H/per); for(let i=0;i<n;i++)fn(R()*W,R()*H,i); }

/* ---- suolo con rilievo ---- */
const RX_SOIL={ // [scuro, chiaro]
  humus:[[78,70,42],[132,120,76]], terra:[[78,58,38],[146,116,80]], sabbia:[[158,132,92],[205,182,136]], fango:[[34,25,16],[84,64,42]],
  roccia:[[62,58,52],[130,123,110]], cenere:[[22,20,19],[70,63,58]], paglia:[[104,94,54],[148,132,82]] };
function rxGround(W,H,soil,opt={},rects=null,alpha=null){ const [d,l]=RX_SOIL[soil]; const rough=opt.rough??1;
  return bake(W,H,(x,y)=>clamp(.2+fbm(x*.018,y*.018,3,211)*.55+(fbm(x*.11,y*.11,3,212)-.45)*.55*rough+(vnoise(x*.75,y*.75,213)-.5)*.2*rough),
    (x,y,hh,dx,dy)=>{ let al=255; if(alpha){ al=alpha(x,y,dx,dy)*255; if(al<=0)return [0,0,0,0]; } const t=clamp((fbm(x*.013+7,y*.013,4,214)-.28)*2.1+(vnoise(x*.55,y*.55,215)-.5)*.55); const c=rxC(d,l,t); const g=vnoise(x*1.6,y*1.6,216); if(g>.8){c[0]+=24;c[1]+=21;c[2]+=17;} else if(g<.17){c[0]*=.68;c[1]*=.68;c[2]*=.68;} return [c[0],c[1],c[2],al]; },opt.k??.8,rects); }

/* ---- erba ---- */
const RX_GRASS={ verde:{hue:78,sat:32,lum:37,dry:.18}, rigogliosa:{hue:96,sat:34,lum:30,dry:.05}, secca:{hue:47,sat:30,lum:43,dry:.65}, autunno:{hue:52,sat:34,lum:35,dry:.45,leaves:1} };
function rxGrass(c,W,H,g){
  c.drawImage(rxGround(W,H,'humus',{k:.7}),0,0,W,H);
  const tone=(x,y)=>fbm(x*.012+3,y*.012,3,221), dryAt=(x,y)=>fbm(x*.009+40,y*.009,3,222);
  const put=(x,y,big)=>{ const t=tone(x,y), dry=dryAt(x,y)>.72-g.dry*.4; const hue=dry?46:g.hue+Math.round((t-.5)*3)*6, sat=dry?30:g.sat, lum=(dry?g.lum+7:g.lum)+Math.round((t-.5)*4)*4;
    rxPut(c,rxTuft(hue,sat,lum,ri(0,5),big),x,y,rnd(0,TAU),rnd(.75,1.15)); };
  rxScatter(W,H,34,(x,y)=>{ if(fbm(x*.022,y*.022,3,223)>.27||R()<.3)put(x,y,false); });
  rxScatter(W,H,820,(x,y)=>{ if(fbm(x*.016+9,y*.016,3,224)>.52)put(x,y,true); });
  rxScatter(W,H,g.leaves?130:2600,(x,y)=>{ rxPut(c,rxDead(ri(0,9),g.leaves?[14,24,34,44][ri(0,3)]:34),x,y,rnd(0,TAU),rnd(.6,1.1)); });
  rxScatter(W,H,3400,(x,y)=>rxPut(c,rxPebble(ri(0,7)),x,y,rnd(-.6,.6),rnd(.25,.75)));
  rxScatter(W,H,9000,(x,y)=>rxPut(c,rxTwig(ri(0,5)),x,y,rnd(0,TAU),rnd(.6,1))); }

function drawBase(c,W,H,kind){
  if(RX_GRASS[kind]){ rxGrass(c,W,H,RX_GRASS[kind]); return; }
  if(kind==='nero'||kind==='grigio'||kind==='bianco'){ const f={nero:(x,y)=>hsl2rgb(30,6,7+vnoise(x*.03,y*.03,9)*3),grigio:(x,y)=>hsl2rgb(30,5,24+vnoise(x*.03,y*.03,9)*4+(vnoise(x*.6,y*.6)-.5)*2),bianco:()=>[245,243,236]}[kind]; c.drawImage(texture(W,H,f),0,0,W,H); return; }
  if(kind==='terra'){ c.drawImage(rxGround(W,H,'terra'),0,0,W,H); rxScatter(W,H,500,(x,y)=>rxPut(c,rxPebble(ri(0,9),30,14,42),x,y,rnd(0,TAU),R()<.93?rnd(.2,.55):rnd(.7,1.2))); rxScatter(W,H,5000,(x,y)=>rxPut(c,rxTwig(ri(0,5)),x,y,rnd(0,TAU),rnd(.5,.9))); return; }
  if(kind==='sabbia'){ c.drawImage(bake(W,H,(x,y)=>{ const w=fbm(x*.01,y*.01,3,231)*14; return clamp(.5+Math.sin(x*.09+y*.045+w)*.16+(fbm(x*.07,y*.07,3,232)-.45)*.3+(vnoise(x*1.3,y*1.3,233)-.5)*.16); },(x,y)=>{ const c0=rxC(RX_SOIL.sabbia[0],RX_SOIL.sabbia[1],clamp((fbm(x*.012,y*.012,4,234)-.3)*2)); const g=(vnoise(x*1.8,y*1.8,235)-.5)*34; return [c0[0]+g,c0[1]+g,c0[2]+g]; },.55),0,0,W,H); rxScatter(W,H,1500,(x,y)=>rxPut(c,rxPebble(ri(0,9),36,18,52),x,y,rnd(0,TAU),rnd(.18,.5))); return; }
  if(kind==='neve'){ c.drawImage(bake(W,H,(x,y)=>clamp(.45+(fbm(x*.011,y*.011,4,241)-.48)*1.5+(fbm(x*.06,y*.06,3,242)-.45)*.2+(vnoise(x*1.2,y*1.2,243)-.5)*.045),(x,y,hh)=>{ const c0=rxC([172,188,210],[240,243,246],clamp(hh*1.5-.12)); const s=vnoise(x*1.7,y*1.7,244); if(s>.88){c0[0]+=16;c0[1]+=16;c0[2]+=14;} return c0; },.75),0,0,W,H);
    rxScatter(W,H,5200,(x,y)=>rxPut(c,rxTuft(40,22,38,ri(0,5),false),x,y,rnd(0,TAU),rnd(.35,.75),.85)); rxScatter(W,H,11000,(x,y)=>rxPut(c,rxTwig(ri(0,5)),x,y,rnd(0,TAU),rnd(.5,.9))); return; }
  if(kind==='vulcano'){ c.drawImage(bake(W,H,(x,y)=>{ const [f1,f2]=worley(x+fbm(x*.03,y*.03,3,251)*30,y+fbm(x*.03+4,y*.03,3,252)*30,34); return clamp(Math.min(1,(f2-f1)/9)*.5+(fbm(x*.08,y*.08,4,253)-.45)*.6+.3); },(x,y,hh)=>{ const [f1,f2]=worley(x+fbm(x*.03,y*.03,3,251)*30,y+fbm(x*.03+4,y*.03,3,252)*30,34); let c0=rxC(RX_SOIL.cenere[0],RX_SOIL.cenere[1],clamp(fbm(x*.02,y*.02,4,254)*1.7-.35+(vnoise(x*1.2,y*1.2,255)-.5)*.5)); const gap=f2-f1; if(gap<3.4&&fbm(x*.008,y*.008,3,256)>.52){ const q=1-gap/3.4; c0=rxC(c0,[255,rxMix(60,190,q*q),20],q); } return c0; },1.1),0,0,W,H); rxScatter(W,H,900,(x,y)=>rxPut(c,rxPebble(ri(0,9),14,6,22),x,y,rnd(0,TAU),rnd(.25,.9))); return; }
  c.drawImage(rxGround(W,H,'roccia',{k:1.2}),0,0,W,H); rxScatter(W,H,650,(x,y)=>rxPut(c,rxPebble(ri(0,9),32,8,36),x,y,rnd(0,TAU),rnd(.25,.9))); }

/* ---- macchie ---- */
let RXSH=null;
/* schegge di pietra spigolose e foglie secche chiare, preparate una volta */
function rxShards(){ if(RXSH&&RXSH.k===K+'|'+LAVAENV)return RXSH; const pr=R; R=mulberry(808); const L=[]; for(let i=0;i<20;i++){ const big=i>=14, r=big?rnd(9,13):rnd(4,7.5); const b=rxBoulder(r,{dark:LAVAENV,moss:!LAVAENV&&i%9===0});
    const cv=newCanvas(r*3,r*3),x=ctxOf(cv),n=ri(4,6),a0=R()*TAU; x.translate(r*1.5,r*1.5); x.beginPath(); for(let j=0;j<n;j++){ const a=a0+j/n*TAU+rnd(-.35,.35),d=r*rnd(.7,1.25); j?x.lineTo(Math.cos(a)*d,Math.sin(a)*d*rnd(.6,1)):x.moveTo(Math.cos(a)*d,Math.sin(a)*d); } x.closePath(); x.clip(); x.drawImage(b.cv,-b.w/2*1.12,-b.w/2*1.12,b.w*1.12,b.w*1.12); L.push({cv,w:r*3}); }
  R=pr; RXSH=L; RXSH.k=K+'|'+LAVAENV; return L; }
function rxDry(v){ return rxStamp('dry_'+v,18,c=>{ const a=rnd(0,TAU),len=rnd(5.5,11),h=[16,22,28,34,40][ri(0,4)],l=rnd(24,45); rxLeaf(c,1.4,1.8,len,len*.4,a,'rgba(0,0,0,.45)'); rxLeaf(c,0,0,len,len*.4,a,hsl(h,rnd(38,62),l)); rxLeaf(c,-Math.sin(a)*-.7,Math.cos(a)*-.7,len*.8,len*.17,a,hsl(h+6,60,l+11,.7)); c.strokeStyle='rgba(50,24,6,.65)'; c.lineWidth=.4; c.beginPath(); c.moveTo(-Math.cos(a)*len*.62,-Math.sin(a)*len*.62); c.lineTo(Math.cos(a)*len*.45,Math.sin(a)*len*.45); c.stroke(); }); }
function drawPatches(c,W,H,patches){
  if(SNOWENV&&patches)patches=patches.map(p=>!p.fisso&&['tall','dry','leaves','swamp','field','sand'].includes(p.kind)?{...p,kind:'snow'}:p);
  if(LAVAENV&&patches)patches=patches.map(p=>!p.fisso&&['tall','dry','leaves','swamp','field','sand','snow'].includes(p.kind)?{...p,kind:'rubble'}:p);
  const dsq=new Set(); if(!patches||!patches.length)return [];
  for(const kind of [...new Set(patches.map(p=>p.kind))]){ const ps=patches.filter(p=>p.kind===kind);
    const mk=newCanvas(W,H),mc=ctxOf(mk); mc.fillStyle='#000'; for(const p of ps){ mc.save(); mc.translate(p.cx*S,p.cy*S); mc.rotate(p.rot||0); const rs=mulberry(p.seed||1); mc.beginPath(); const n=26; for(let i=0;i<n;i++){ const a=i/n*TAU,q=1+(rs()-.5)*.4; const x=Math.cos(a)*p.rx*S*q,y=Math.sin(a)*p.ry*S*q; i?mc.lineTo(x,y):mc.moveTo(x,y); } mc.closePath(); mc.fill(); mc.restore(); }
    const Wd=mk.width,A=alphaOf(blurred(mk,11));
    const rects=ps.map(p=>{ const r=Math.max(p.rx,p.ry)*S*1.5+20; return {x:p.cx*S-r,y:p.cy*S-r,w:r*2,h:r*2}; });
    const aAt=(x,y)=>{ const ix=Math.round(x*K),iy=Math.round(y*K); if(ix<0||iy<0||ix>=Wd||iy>=mk.height)return 0; return A[iy*Wd+ix]; };
    const edge=(x,y)=>{ const th=.44+(fbm(x*.04,y*.04,3,91)-.5)*.36+(vnoise(x*.22,y*.22,92)-.5)*.14; return rxSm(th,th+.24,aAt(x,y)); };
    const area=(per,fn,thr=.55)=>{ for(const p of ps){ const rx=p.rx*S*1.2,ry=p.ry*S*1.2; const n=Math.round(Math.PI*rx*ry/per); for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.sqrt(R()),x=p.cx*S+Math.cos(a)*rx*d,y=p.cy*S+Math.sin(a)*ry*d; if(aAt(x,y)>thr)fn(x,y); } } };
    const soil=(name,opt)=>c.drawImage(rxGround(W,H,name,opt,rects,edge),0,0,W,H);
    const water=(salt,thr,col)=>c.drawImage(textureRects(W,H,rects,(x,y)=>{ const e=edge(x,y); const n=fbm(x*.03,y*.03,3,salt); const t=rxSm(thr,thr+.03,n)*rxSm(.7,.95,e); if(t<=0)return [0,0,0,0]; const ref=rxSm(.52,.75,fbm(x*.016,y*.045,3,salt+1)); const q=rxC(col,[112,118,110],ref*.34); const rim=1-rxSm(thr+.03,thr+.07,n); return [q[0]*(1-rim*.35),q[1]*(1-rim*.35),q[2]*(1-rim*.35),t*240]; }),0,0,W,H);
    if(kind==='mud'){ soil('fango',{k:1.1,rough:.8}); water(82,.57,[44,38,28]); area(420,(x,y)=>rxPut(c,rxPebble(ri(0,9),28,22,26),x,y,rnd(0,TAU),rnd(.2,.6))); }
    else if(kind==='dirt'){ soil('terra'); area(300,(x,y)=>rxPut(c,rxPebble(ri(0,9),30,14,42),x,y,rnd(0,TAU),rnd(.2,.6))); }
    else if(kind==='swamp'){ soil('fango'); area(150,(x,y)=>rxPut(c,rxTuft(76,32,24,ri(0,5),false),x,y,rnd(0,TAU),rnd(.7,1.1))); water(101,.5,[38,52,40]); area(90,(x,y)=>{ if(fbm(x*.045,y*.045,3,109)>.56){ c.fillStyle=hsl(rnd(68,92),rnd(30,46),rnd(28,42),.9); c.beginPath(); c.arc(x,y,rnd(.8,2),0,TAU); c.fill(); } }); area(2100,(x,y)=>rxPut(c,rxTuft(70,30,31,ri(0,5),true),x,y,rnd(0,TAU),rnd(.8,1.1))); }
    else if(kind==='field'){ const rot=ps[0].rot||0,cs=Math.cos(rot),sn=Math.sin(rot); c.drawImage(bake(W,H,(x,y)=>{ const u=x*cs+y*sn; return clamp(.5+Math.sin(u*.4+fbm(x*.03,y*.03,2,106)*1.2)*.3+(fbm(x*.13,y*.13,3,107)-.45)*.6); },(x,y,hh)=>{ const al=edge(x,y); const q=rxC(RX_SOIL.terra[0],RX_SOIL.terra[1],clamp(hh*.9-.1+(vnoise(x*1.2,y*1.2,108)-.5)*.5)); return [q[0],q[1],q[2],al*255]; },1.1,rects),0,0,W,H);
      area(60,(x,y)=>{ const u=x*cs+y*sn; if(Math.sin(u*.4+fbm(x*.03,y*.03,2,106)*1.2)>.72)rxPut(c,rxTuft(82,40,32,ri(0,5),false),x,y,rnd(0,TAU),rnd(.55,.85)); }); }
    else if(kind==='tall'){ area(46,(x,y)=>rxPut(c,rxTuft(ri(0,1)?76:66,34,26,ri(0,5),true),x,y,rnd(0,TAU),rnd(.8,1.15)),.5); area(240,(x,y)=>rxPut(c,rxTuft(54,34,40,ri(0,5),true),x,y,rnd(0,TAU),rnd(.7,1)),.62); }
    else if(kind==='dry'){ soil('paglia',{rough:.7}); area(60,(x,y)=>rxPut(c,rxTuft(ri(0,1)?48:56,28,42,ri(0,5),R()<.25),x,y,rnd(0,TAU),rnd(.8,1.1))); }
    else if(kind==='leaves'){ c.drawImage(bake(W,H,(x,y)=>clamp(.35+(fbm(x*.09,y*.09,3,261)-.45)*.6),(x,y)=>{ const al=edge(x,y); const q=rxC([66,42,20],[128,86,40],clamp(fbm(x*.05,y*.05,4,262)*2-.5)); return [q[0],q[1],q[2],al*(.5+vnoise(x*.12,y*.12,263)*.4)*255]; },.9,rects),0,0,W,H);
      const leaf=(x,y)=>rxPut(c,rxDry(ri(0,29)),x,y,rnd(0,TAU),rnd(.75,1.25)); area(24,leaf,.5); area(260,leaf,.16); area(1500,(x,y)=>rxPut(c,rxTwig(ri(0,5)),x,y,rnd(0,TAU),rnd(.6,1))); }
    else if(kind==='rubble'){ soil('terra',{k:1}); const put=(x,y,big)=>{ const s=rxShards()[big?ri(14,19):ri(0,13)]; const q=big?rnd(.8,1.15):rnd(.55,1.1), a=rnd(-.5,.5); c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=2.5*K; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K; rxPut(c,s,x,y,a,q); c.restore(); };
      area(80,(x,y)=>rxPut(c,rxPebble(ri(0,11),LAVAENV?14:32,LAVAENV?6:10,LAVAENV?22:40),x,y,rnd(0,TAU),rnd(.25,.7)),.5); area(230,(x,y)=>put(x,y,false),.55); area(2300,(x,y)=>put(x,y,true),.68); }
    else if(kind==='sand'){ soil('sabbia',{rough:.5,k:.7}); area(600,(x,y)=>rxPut(c,rxPebble(ri(0,9),36,16,52),x,y,rnd(0,TAU),rnd(.18,.45))); }
    else if(kind==='snow'){ c.drawImage(bake(W,H,(x,y)=>clamp(.4+edge(x,y)*.3+(fbm(x*.04,y*.04,3,95)-.45)*.55),(x,y,hh)=>{ const q=rxC([180,194,214],[240,243,246],clamp(hh*1.6-.2)); return [q[0],q[1],q[2],edge(x,y)*255]; },.9,rects),0,0,W,H); }
    else soil('terra');
    if(DIFK.includes(kind)){ for(let j=0;j<Math.ceil(H/S);j++)for(let i=0;i<Math.ceil(W/S);i++){ if(aAt((i+.5)*S,(j+.5)*S)>.58)dsq.add(i+','+j); } } }
  return [...dsq].map(s=>s.split(',').map(Number)); }

/* ---- sentieri: terra battuta, sassi, erba che entra dai lati ---- */
function drawTrails(c,W,H,trails){
  if(!trails.length)return;
  const m=newCanvas(W,H),mc=ctxOf(m); for(const t of trails)strokePoly(mc,t.poly,t.w,'#000');
  const Wd=m.width,A=alphaOf(blurred(m,9));
  const aAt=(x,y)=>{ const ix=Math.round(x*K),iy=Math.round(y*K); return ix<0||iy<0||ix>=Wd||iy>=m.height?0:A[iy*Wd+ix]; };
  const al=(x,y)=>{ const th=.42+(fbm(x*.04,y*.04,3,18)-.5)*.42+(vnoise(x*.2,y*.2,19)-.5)*.2; return rxSm(th,th+.28,aAt(x,y)); };
  const rects=[]; for(const t of trails)for(let i=0;i<t.poly.length;i+=3){ const p=t.poly[i],r=t.w+14; rects.push({x:p[0]-r,y:p[1]-r,w:2*r,h:2*r}); }
  const soil=SNOWENV?'roccia':LAVAENV?'cenere':'terra';
  c.drawImage(bake(W,H,(x,y)=>clamp(.45+aAt(x,y)*-.12+(fbm(x*.07,y*.07,4,17)-.45)*.6+(vnoise(x*.8,y*.8,20)-.5)*.2),(x,y,hh,dx,dy)=>{ const a=al(x,y); if(a<=0)return [0,0,0,0]; const [d,l]=RX_SOIL[soil]; const q=rxC(d,l,clamp(fbm(x*.025,y*.025,4,21)*1.8-.35+aAt(x,y)*.3+(vnoise(x*1.3,y*1.3,22)-.5)*.55)); return [q[0],q[1],q[2],a*250]; },.8),0,0,W,H);
  for(const t of trails){ const P=t.poly; for(let i=0;i<P.length-1;i++){ const p=P[i],q=P[i+1]; const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy)||1; const n=Math.ceil(l*t.w/260); for(let k=0;k<n;k++){ const u=R(),side=rnd(-.55,.55); const x=p[0]+dx*u-dy/l*side*t.w,y=p[1]+dy*u+dx/l*side*t.w; rxPut(c,rxPebble(ri(0,9),30,12,SNOWENV?52:LAVAENV?22:44),x,y,rnd(0,TAU),R()<.92?rnd(.18,.5):rnd(.6,1)); if(!SNOWENV&&!LAVAENV&&Math.abs(side)>.38&&R()<.55)rxPut(c,rxTuft(74,32,29,ri(0,5),false),p[0]+dx*u-dy/l*side*t.w*1.12,p[1]+dy*u+dx/l*side*t.w*1.12,rnd(0,TAU),rnd(.6,1)); } } } }

/* ---- acqua: fondale visibile in riva, profondità, increspature ---- */
function drawWater(c,W,H,feats,murky){
  if(!feats.length)return;
  const wm=newCanvas(W,H),wc=ctxOf(wm),bm=newCanvas(W,H),bc=ctxOf(bm);
  for(const f of feats){ paintWater(wc,f,0); paintWater(bc,f,52); }
  const Wd=wm.width, wBlur=feats[0].kind==='river'?feats[0].w*.3:34;
  const WB=alphaOf(blurred(wm,wBlur)),BA=alphaOf(blurred(bm,13)),WS=alphaOf(blurred(wm,5));
  const idx=(x,y)=>Math.min(wm.height-1,Math.max(0,Math.round(y*K)))*Wd+Math.min(Wd-1,Math.max(0,Math.round(x*K)));
  const bank=(x,y,dx,dy)=>{ const th=.34+(fbm(x*.045,y*.045,3,31)-.5)*.42; return rxSm(th,th+.24,BA[dy*Wd+dx]); };
  c.drawImage(rxGround(W,H,LAVAENV?'cenere':SNOWENV?'roccia':'fango',{k:1},null,bank),0,0,W,H);
  const edgeA=(x,y,i)=>rxSm(.28,.72,WS[i]+(fbm(x*.07,y*.07,3,33)-.5)*.5);
  rxScatter(W,H,130,(x,y)=>{ const i=idx(x,y); if(BA[i]>.45&&WB[i]<.42)rxPut(c,rxPebble(ri(0,11),LAVAENV?14:36,LAVAENV?6:12,LAVAENV?20:SNOWENV?54:44),x,y,rnd(0,TAU),R()<.88?rnd(.35,.9):rnd(1,1.7)); });
  const nx=(x,y)=>x+(fbm(x*.02,y*.02,3,41)-.5)*34, ny=(x,y)=>y+(fbm(x*.02+8,y*.02,3,42)-.5)*34;
  const ripple=(x,y)=>fbm(nx(x,y)*.055,ny(x,y)*.085,3,43);
  c.drawImage(texture(W,H,(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(WS[i]<.03)return [0,0,0,0]; const a=edgeA(x,y,i); if(a<=0)return [0,0,0,0];
    const d=clamp(WB[i]*1.12); const sh=murky?[92,92,52]:[108,116,84], md=murky?[52,66,38]:[44,82,80], dp=murky?[24,34,24]:[14,38,50];
    let col=d<.55?rxC(sh,md,d/.55):rxC(md,dp,(d-.55)/.45); let alpha=rxMix(.42,.97,rxSm(.05,.7,d));
    const h0=ripple(x,y), sl=(ripple(x+1.4,y+1.4)-h0)*5.5; col=[col[0]+sl*22,col[1]+sl*28,col[2]+sl*30];
    const sk=rxSm(.5,.78,fbm(x*.011,y*.02,3,44)); col=rxC(col,[118,146,158],sk*.28*(murky?.5:1));
    const gl=rxSm(.2,.36,sl)*rxSm(.5,.7,fbm(x*.03,y*.03,3,46)); col=rxC(col,[196,214,214],gl*.32*(murky?.4:1));
    const foam=(1-rxSm(.45,.9,WS[i]))*rxSm(.55,.75,fbm(x*.14,y*.14,3,45)); col=rxC(col,[216,222,212],foam*(murky?.25:.7)); alpha=Math.max(alpha,foam*.8);
    if(LAVAENV){ const c1=Math.abs(fbm(nx(x,y)*.03,ny(x,y)*.03,3,47)-.5),c2=Math.abs(fbm(x*.09+5,y*.09,3,48)-.5); let g=Math.max(0,1-c1/.09)+Math.max(0,1-c2/.05)*.22*rxSm(.45,.65,fbm(x*.02,y*.02,3,52)); g=Math.min(1,g)*(.45+.55*d); col=rxC(rxC([38,18,12],[86,36,18],h0),[255,120+g*110,20+g*50],g); alpha=1; }
    else if(SNOWENV){ const cr=Math.abs(fbm(x*.028,y*.028,4,49)-.5); col=rxC([190,210,222],[104,142,166],d); col=rxC(col,[238,244,248],rxSm(.45,.8,fbm(x*.03,y*.03,4,50))*.8); if(cr<.0045)col=rxC(col,[236,244,250],rxSm(.45,.65,fbm(x*.02,y*.02,3,51))*.75); alpha=1; }
    return [clamp(col[0],0,255),clamp(col[1],0,255),clamp(col[2],0,255),a*alpha*255]; }),0,0,W,H);
  if(!LAVAENV)rxScatter(W,H,1900,(x,y)=>{ const i=idx(x,y); if(WS[i]>.35&&WB[i]<.4&&R()<.7){ c.save(); c.shadowColor='rgba(0,0,0,.4)'; c.shadowBlur=3*K; c.shadowOffsetX=2*K; c.shadowOffsetY=3*K; rxPut(c,rxPebble(ri(0,11),38,10,40),x,y,rnd(0,TAU),rnd(.8,1.7),.95); c.restore(); } }); }

/* ---- masso ---- */
const rxVn=(x,y,s)=>vnoise(x,y,s), rxFb=(x,y,o,s)=>fbm(x,y,o,s);
function rxBoulder(R0,o={}){ const ss=Math.max(2,Math.min(8,K*(R0<9?2:1.6))), S0=Math.ceil(R0*2.7*ss), h=new Float32Array(S0*S0), cov=new Uint8Array(S0*S0), s=ri(1,900);
  const planes=[]; for(let i=0;i<11;i++){ const a=R()*TAU,tilt=.35+R()*.75,d=.35+R()*.55; planes.push([Math.cos(a)*tilt,Math.sin(a)*tilt,.5+tilt*d]); }
  const ox=R()*60,oy=R()*60, ex=rnd(.98,1.12), ey=rnd(.84,1);
  for(let j=0;j<S0;j++)for(let i=0;i<S0;i++){ const x=(i-S0/2)/ss/R0,y=(j-S0/2)/ss/R0; if(x*x+y*y>1.9)continue; const u=x+ox,v=y+oy;
    const wx=x+(rxFb(u*2.3+5,v*2.3,4,s)-.48)*.42+(rxFb(u*9,v*9,3,s+1)-.45)*.07, wy=y+(rxFb(u*2.3,v*2.3+9,4,s+2)-.48)*.42+(rxFb(u*9+4,v*9,3,s+3)-.45)*.07;
    const rho=Math.hypot(wx/ex,wy/ey); if(rho>=1)continue; const id=j*S0+i; cov[id]=1;
    let z=Math.sqrt(1-rho*rho*rho)*.72; for(const p of planes)z=Math.min(z,p[2]-p[0]*wx-p[1]*wy); z=Math.max(z,.015);
    const crack=(1-rxSm(0,.022,Math.abs(rxFb(u*2.6+11,v*2.6+2,4,s+4)-.47)))*rxSm(.42,.62,rxFb(u*1.5+30,v*1.5,3,s+5));
    z+=(rxFb(u*5,v*5,5,s+6)-.48)*.13+(rxFb(u*17,v*17,3,s+7)-.45)*.028-crack*.055; h[id]=z*R0*ss; }
  const cv=document.createElement('canvas'); cv.width=cv.height=S0; const g=cv.getContext('2d'),im=g.createImageData(S0,S0),D=im.data;
  const at=(i,j)=>i<0||j<0||i>=S0||j>=S0?0:h[j*S0+i]; const L=RX_L,hl=Math.hypot(L[0],L[1]);
  const base=o.dark?[[48,42,40],[84,74,68]]:[[100,96,90],[140,133,120]];
  for(let j=0;j<S0;j++)for(let i=0;i<S0;i++){ const id=j*S0+i; if(!cov[id])continue; const x=(i-S0/2)/ss/R0,y=(j-S0/2)/ss/R0,z=h[id],u=x+ox,v=y+oy;
    const dx=(at(i+2,j)-at(i-2,j))/4,dy=(at(i,j+2)-at(i,j-2))/4,n=Math.hypot(dx,dy,1),nz=1/n; const dif=Math.max(0,(-dx*L[0]-dy*L[1]+L[2])/n);
    let avg=0; for(let a=0;a<8;a++)avg+=at(i+Math.round(Math.cos(a*.785)*3*ss),j+Math.round(Math.sin(a*.785)*3*ss)); avg/=8; const ao=clamp(1-(avg-z)/(3.5*ss),.45,1.08);
    let shd=1; for(let t=3;t<15*ss/2;t+=3){ if(at(Math.round(i+L[0]/hl*t),Math.round(j+L[1]/hl*t))>z+t*L[2]/hl+1){shd=.55;break;} }
    const gr=hash2(i>>1,j>>1),gr2=hash2(i,j); let col=rxC(base[0],base[1],rxFb(u*3+2,v*3+8,5,s+8));
    col=rxC(col,o.dark?[96,60,44]:[136,113,86],rxSm(.5,.68,rxFb(u*2+40,v*2+1,4,s+9))*.6);
    const sp=(rxFb(u*8,v*8,4,s+10)-.47)*70+(gr<.09?-30:gr>.93?26:0)+(gr2-.5)*14; col=[col[0]+sp,col[1]+sp,col[2]+sp];
    if(!o.dark)col=rxC(col,[166+(gr-.5)*40,168+(gr-.5)*40,142+(gr-.5)*30],rxSm(.58,.64,rxFb(u*4.5+17,v*4.5+23,5,s+11))*rxSm(.35,.55,nz)*.75);
    if(o.moss)col=rxC(col,[62+(gr-.5)*46,74+(gr-.5)*52,32+(gr-.5)*20],rxSm(.46,.62,rxFb(u*3.4+61,v*3.4+4,5,s+12)+(x+y)*.09-z/(R0*ss)*.18)*.92);
    col=rxC(col,[72,60,42],(1-rxSm(0,R0*ss*.2,z))*.55);
    if(o.snow)col=rxC(col,[238,242,248],rxSm(.5,.72,nz+(rxFb(u*6,v*6,4,s+13)-.5)*.7)*rxSm(.18,.4,z/(R0*ss)));
    const lit=(.34+dif*.98*shd)*ao; let r=col[0]*lit*1.03,gg=col[1]*lit,b=col[2]*lit*(1.02+(1-dif)*.08);
    if(o.lava){ const cr=Math.abs(rxFb(u*3+70,v*3,4,s+14)-.5); if(cr<.022){ const q=1-cr/.022; r=rxMix(r,255,q); gg=rxMix(gg,130,q); b=rxMix(b,24,q); } }
    D[id*4]=r; D[id*4+1]=gg; D[id*4+2]=b; D[id*4+3]=255; }
  g.putImageData(im,0,0); return {cv,w:S0/ss}; }
function rock(c,x,y,r,o={}){ const b=rxBoulder(r*1.02,{moss:o.moss,snow:o.snow||SNOWENV,lava:LAVAENV&&!o.pal,dark:LAVAENV});
  c.save(); if(!o.noShadow){ c.shadowColor='rgba(10,8,4,.6)'; c.shadowBlur=5*K; c.shadowOffsetX=3*K; c.shadowOffsetY=4*K; } c.drawImage(b.cv,x-b.w/2,y-b.w/2,b.w,b.w); c.restore();
  if(r>12){ for(let i=0;i<7;i++){ const a=R()*TAU,d=r*rnd(.98,1.14); rxPut(c,rxPebble(ri(0,9),34,9,SNOWENV?62:LAVAENV?22:42),x+Math.cos(a)*d,y+Math.sin(a)*d*.85,rnd(0,TAU),rnd(.3,.75)); } } }

/* ---- alberi: foglie una per una, rami, ombre interne ---- */
function rxBlobDark(c,x,y,r,al){ const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(8,10,3,${al})`); g.addColorStop(1,'rgba(8,10,3,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); }
function treeShadow(c,x,y,r){ if(!GL.shadows)return; const pr=R; R=mulberry(Math.round(r*37)); const bare=LAVAENV; for(let i=0;i<(bare?0:420);i++){ const a=R()*TAU,d=Math.sqrt(R())*r*.92; rxLeaf(c,x+r*.22+Math.cos(a)*d,y+r*.28+Math.sin(a)*d,rnd(5,8),2.6,R()*TAU,'rgba(8,12,3,.09)'); } rxBlobDark(c,x+r*.16,y+r*.22,r*1.05,SNOWENV?.26:.4); R=pr; }
function rxBranches(c,x,y,len,w,n,depth,bark,hi,snow){ const br=(px,py,a,len,w,d)=>{ for(let s=0;s<5;s++){ a+=(R()-.5)*.45; const nx=px+Math.cos(a)*len/5,ny=py+Math.sin(a)*len/5,ww=w*(1-s*.12); c.lineCap='round'; c.strokeStyle=bark; c.lineWidth=ww; c.beginPath(); c.moveTo(px,py); c.lineTo(nx,ny); c.stroke(); c.strokeStyle=hi; c.lineWidth=ww*.4; c.beginPath(); c.moveTo(px-ww*.18,py-ww*.18); c.lineTo(nx-ww*.18,ny-ww*.18); c.stroke(); if(snow&&ww>1){ c.strokeStyle='rgba(232,239,247,.7)'; c.lineWidth=ww*.3; c.beginPath(); c.moveTo(px-ww*.25,py-ww*.3); c.lineTo(nx-ww*.25,ny-ww*.3); c.stroke(); } px=nx; py=ny; if(d>0&&s>0&&R()<.6)br(px,py,a+(R()<.5?-1:1)*(.5+R()*.6),len*.52,ww*.58,d-1); } };
  for(let i=0;i<n;i++)br(x,y,i/n*TAU+R()*.6,len*(.8+R()*.35),w,depth); }
function tree(c,x,y,r,p){
  let hue=p.hue,sat=p.sat,snow=p.snow||SNOWENV&&!p.noSnow,bare=p.bare||LAVAENV;
  if(SNOWENV&&!p.noSnow&&!p.bush&&R()<.18)bare=true;
  // tinte spente, come nella realtà
  const T=p.bush?[82,30,22]:hue>=90?[92,28,21]:hue>=70?[74,34,25]:hue>=40?[46,40,31]:hue>=20?[28,42,30]:[12,34,25];
  let [H0,S0,L0]=T; if(snow){ H0=110; S0=14; L0=22; }
  const Rr=p.bush?r*.86:r*.86; const bark=LAVAENV?'#17100e':'#2b2118', hi=LAVAENV?'rgba(92,70,60,.7)':'rgba(138,116,90,.75)';
  if(!p.bush)rxBlobDark(c,x+Rr*.08,y+Rr*.12,Rr*1.05,bare?0:.34);
  if(bare){ rxBranches(c,x,y,Rr*.95,Math.max(2.4,r*.13),8,3,bark,hi,snow); rxBlobDark(c,x,y,r*.16,.5); if(LAVAENV){ for(let i=0;i<24;i++){ const a=R()*TAU,d=R()*Rr; c.fillStyle=`rgba(255,${ri(80,170)},20,.85)`; c.beginPath(); c.arc(x+Math.cos(a)*d,y+Math.sin(a)*d,rnd(.4,1),0,TAU); c.fill(); } } return; }
  if(!p.bush)rxBranches(c,x,y,Rr*.92,Math.max(2,r*.09),7,2,bark,hi,false);
  const cl=[]; const want=p.bush?26:44; let tries=0; while(cl.length<want&&tries++<3000){ const a=R()*TAU,d=Math.sqrt(R())*Rr*(.84+.24*vnoise(a*2.2,3,ri(1,9))); const qx=Math.cos(a)*d,qy=Math.sin(a)*d; if(cl.some(q=>Math.hypot(q.x-qx,q.y-qy)<Rr*(p.bush?.16:.17)))continue; cl.push({x:qx,y:qy,r:Rr*(p.bush?.3:.16+R()*.11),z:Math.sqrt(Math.max(0,1-(d/Rr)**2*.9))+R()*.35}); }
  cl.sort((a,b)=>a.z-b.z);
  const ll=p.bush?2.7:3.3, dens=p.bush?1.9:1.75;
  for(const q of cl){ const x0=x+q.x,y0=y+q.y; rxBlobDark(c,x0+q.r*.35,y0+q.r*.45,q.r*1.2,.34);
    const h1=H0+rnd(-11,11),s1=S0+rnd(-6,8),base=L0+q.z*8;
    const gx=q.x/Rr*.75,gy=q.y/Rr*.75,gz=Math.sqrt(Math.max(.05,1-gx*gx-gy*gy));
    const N=Math.round(q.r*q.r*dens); const ls=[]; for(let i=0;i<N;i++){ const a=R()*TAU,d=Math.pow(R(),.55)*q.r*(1+(R()<.12?.4:0)); const u=Math.cos(a)*d/q.r,v=Math.sin(a)*d/q.r,w=Math.sqrt(Math.max(0,1-u*u-v*v)); ls.push({u,v,w,z:w+R()*.5,a:a+(R()-.5)*1.7}); }
    ls.sort((a,b)=>a.z-b.z);
    for(const l of ls){ const nx=l.u*.8+gx*.7+(R()-.5)*.7,ny=l.v*.8+gy*.7+(R()-.5)*.7,nz=l.w*.7+gz*.5; const dif=Math.max(0,(nx*RX_L[0]+ny*RX_L[1]+nz*RX_L[2])/Math.hypot(nx,ny,nz));
      const li=base*.62+dif*30+(l.z-.8)*7+(R()-.5)*7; const len=ll+R()*2.1; const lx=x0+l.u*q.r,ly=y0+l.v*q.r;
      rxLeaf(c,lx+.7,ly+.9,len,len*.42,l.a,'rgba(6,9,2,.4)');
      const white=false;
      rxLeaf(c,lx,ly,len,len*.4,l.a,white?`hsl(212,28%,${clamp(70+dif*30+rnd(-5,5),60,97)}%)`:`hsl(${h1-dif*9+rnd(-4,4)},${s1}%,${clamp(li,9,60)}%)`); }
    if(snow&&q.z>.55){ for(let i=0;i<q.r*q.r*1.5;i++){ const a=R()*TAU,d=Math.pow(R(),.8)*q.r*.72; const sx=x0-q.r*.18+Math.cos(a)*d,sy=y0-q.r*.2+Math.sin(a)*d*.85; c.fillStyle=`hsla(${212+rnd(-6,6)},26%,${clamp(90-d/q.r*16+rnd(-6,7),68,97)}%,${rnd(.45,.85)})`; c.beginPath(); c.arc(sx,sy,rnd(.5,1.7),0,TAU); c.fill(); } } }
}

/* luce di giorno più chiara: la stampa non deve venire scura */

/* oggetti collegati */
Object.assign(OBJ.cespuglio,{draw:(c,o)=>{ const r=o.r||26; tree(c,0,0,r,Object.assign({bush:true},TREE_PAL.cespuglio)); if(o.fiori){ const col=[[0,0,86],[48,70,60],[280,34,66],[350,50,60]][ri(0,3)]; for(let k=0;k<9;k++){ const a=R()*TAU,d=Math.sqrt(R())*r*.65,fx=Math.cos(a)*d,fy=Math.sin(a)*d; for(let j=0;j<7;j++){ const px=fx+rnd(-3,3),py=fy+rnd(-3,3); c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.arc(px+.6,py+.8,1.05,0,TAU); c.fill(); c.fillStyle=hsl(col[0],col[1],col[2]+rnd(-9,7)); c.beginPath(); c.arc(px,py,rnd(.5,.85),0,TAU); c.fill(); } } } },under:(c,o)=>{ rxBlobDark(c,(o.r||26)*.22,(o.r||26)*.3,(o.r||26)*1.1,.5); }});
