/* Lotto realistico: porte sottili, ponti ad assi, carro rovesciato. Misure vere: 1 m = 32 px. */
function plank11(c,x,y,w,h,o={}){ // asse vista dall'alto; lungo = x se o.h!==false
  const along=o.along||'x', hue=o.hue??27, sat=o.sat??26, L=(o.l??37)+rnd(-6,6);
  c.save(); c.beginPath(); c.rect(x,y,w,h); c.clip();
  c.fillStyle=hsl(hue+rnd(-3,3),sat+rnd(-5,5),L); c.fillRect(x,y,w,h);
  const len=along==='x'?w:h, wd=along==='x'?h:w, n=Math.max(3,Math.round(wd*1.1));
  for(let i=0;i<n;i++){ const t=rnd(0,wd), a=rnd(.05,.2); c.strokeStyle=R()<.55?`rgba(20,10,2,${a})`:`rgba(255,235,200,${a*.7})`; c.lineWidth=rnd(.3,.7); c.beginPath();
    const wob=rnd(-.6,.6); if(along==='x'){ c.moveTo(x,y+t); c.bezierCurveTo(x+len*.3,y+t+wob,x+len*.7,y+t-wob,x+len,y+t+rnd(-.4,.4)); } else { c.moveTo(x+t,y); c.bezierCurveTo(x+t+wob,y+len*.3,x+t-wob,y+len*.7,x+t+rnd(-.4,.4),y+len); } c.stroke(); }
  if(R()<.28&&len>10){ const kx=along==='x'?x+rnd(len*.2,len*.8):x+wd/2, ky=along==='x'?y+wd/2:y+rnd(len*.2,len*.8); c.fillStyle='rgba(25,12,3,.45)'; c.beginPath(); c.ellipse(kx,ky,along==='x'?1.8:.9,along==='x'?.9:1.8,0,0,TAU); c.fill(); }
  const g=along==='x'?c.createLinearGradient(0,y,0,y+h):c.createLinearGradient(x,0,x+w,0); g.addColorStop(0,'rgba(255,240,215,.16)'); g.addColorStop(.5,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(0,0,0,.2)'); c.fillStyle=g; c.fillRect(x,y,w,h);
  c.restore(); c.strokeStyle='rgba(12,6,1,.55)'; c.lineWidth=.7; c.strokeRect(x+.2,y+.2,w-.4,h-.4); }
function nail11(c,x,y){ c.fillStyle='rgba(15,10,6,.8)'; c.beginPath(); c.arc(x,y,.9,0,TAU); c.fill(); c.fillStyle='rgba(200,190,170,.55)'; c.fillRect(x-.5,y-.6,.6,.6); }
function bridgeCore11(c,len,wid){
  softShadow(c,()=>c.rect(-len/2,-wid/2,len,wid),12,.5,3,6);
  c.fillStyle='#0d0a07'; c.fillRect(-len/2,-wid/2,len,wid);
  const pw=6.4; let x=-len/2+1; while(x<len/2-1){ const w=Math.min(pw+rnd(-.5,.7),len/2-1-x), ov=rnd(-1.2,1.2);
    plank11(c,x,-wid/2-ov+1.5,w-.7,wid-3+ov*2,{along:'y',l:36}); for(const sy of [-wid/2+5,wid/2-5]){ nail11(c,x+w*.5-.3,sy); } x+=w; }
  for(const sy of [-1,1]){ const y=sy*(wid/2-2.5); c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=3*K; c.shadowOffsetY=2*K; plank11(c,-len/2-1,y-2.6,len+2,5.2,{along:'x',l:31}); c.restore();
    for(let px=-len/2+4;px<len/2;px+=48){ c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=3*K; c.shadowOffsetY=2*K; plank11(c,px-3.2,y-3.2,6.4,6.4,{along:'y',l:28}); c.restore(); } } }
function bridgeSprite(c,len,wid){ bridgeCore11(c,len,Math.min(wid,64)); }
function plankBridge(c){ c.rotate(Math.PI/2); bridgeCore11(c,132,44); }

function cartSprite(c){
  c.save(); c.rotate(-.12);
  // timone
  c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=3*K; c.shadowOffsetY=2*K; plank11(c,-92,-2.6,46,5.2,{along:'x',l:30}); c.restore();
  // ruote ancora montate (viste di taglio, carro capovolto)
  for(const sy of [-1,1]){ c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=4*K; c.shadowOffsetY=2*K; const y=sy>0?24:-24-5.5; plank11(c,-15,y,30,5.5,{along:'x',l:30}); c.fillStyle='#34353a'; c.fillRect(-15,y,30,1.2); c.fillRect(-15,y+4.3,30,1.2); c.restore(); }
  // pianale capovolto: assi lungo
  softShadow(c,()=>c.rect(-48,-24,96,48),10,.55,3,5);
  let y=-24; while(y<24){ const h=Math.min(7+rnd(-.6,.6),24-y); plank11(c,-48,y,96,h-.6,{along:'x',l:34}); y+=h; }
  for(const sx of [-34,32]){ c.save(); c.shadowColor='rgba(0,0,0,.45)'; c.shadowBlur=2*K; c.shadowOffsetY=1.5*K; plank11(c,sx-3,-26,6,52,{along:'y',l:27}); c.restore(); for(const sy of [-20,-7,7,20])nail11(c,sx,sy); }
  // asse e bandelle in ferro
  c.fillStyle='#2e2f33'; c.fillRect(-2,-28,4,56); c.fillStyle='rgba(190,190,200,.35)'; c.fillRect(-2,-28,1,56);
  c.fillStyle='#303136'; c.fillRect(-48,-24,96,1.2); c.fillRect(-48,22.8,96,1.2);
  c.restore();
  // ruota staccata, piatta a terra
  c.save(); c.translate(66,24); c.rotate(.4); softShadow(c,()=>{c.beginPath();c.arc(0,0,16,0,TAU);},6,.5,2,4);
  c.fillStyle='#0f0b07'; c.beginPath(); c.arc(0,0,15,0,TAU); c.fill();
  c.strokeStyle=hsl(27,24,33); c.lineWidth=2.6; for(let i=0;i<8;i++){ const a=i*TAU/8; c.beginPath(); c.moveTo(Math.cos(a)*3,Math.sin(a)*3); c.lineTo(Math.cos(a)*13,Math.sin(a)*13); c.stroke(); }
  c.strokeStyle=hsl(27,22,29); c.lineWidth=3; c.beginPath(); c.arc(0,0,13,0,TAU); c.stroke();
  c.strokeStyle='#3a3b40'; c.lineWidth=1.8; c.beginPath(); c.arc(0,0,15.2,0,TAU); c.stroke(); c.strokeStyle='rgba(200,200,210,.35)'; c.lineWidth=.7; c.beginPath(); c.arc(0,0,15.6,3.3,4.9); c.stroke();
  c.fillStyle=hsl(27,22,24); c.beginPath(); c.arc(0,0,4,0,TAU); c.fill(); c.fillStyle='#222'; c.beginPath(); c.arc(0,0,1.6,0,TAU); c.fill(); c.restore(); }
if(OBJ.carro){ OBJ.carro.ext=()=>[96,52]; }

// ---- PORTE: battente sottile (~10 cm) su soglia di pietra ----
function leafDraw(c,x0,w,h,st){
  h=Math.min(h,6);
  if(st==='ferro'){ c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=2.5*K; c.shadowOffsetY=1.5*K; const g=c.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,'#7b7e88'); g.addColorStop(.5,'#4b4d56'); g.addColorStop(1,'#26272d'); c.fillStyle=g; c.fillRect(x0,-h/2,w,h); c.restore(); c.fillStyle='rgba(15,15,20,.7)'; for(let x=x0+5;x<x0+w-2;x+=9){ c.beginPath(); c.arc(x,0,.9,0,TAU); c.fill(); } c.strokeStyle='rgba(10,10,14,.6)'; c.lineWidth=.7; c.strokeRect(x0+.3,-h/2+.3,w-.6,h-.6); }
  else if(st==='pietra'){ c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=3*K; c.shadowOffsetY=2*K; c.fillStyle=hsl(35,6,58); c.fillRect(x0,-h/2-1,w,h+2); c.restore(); c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(x0,-h/2-1,w,1.3); c.fillStyle='rgba(0,0,0,.25)'; c.fillRect(x0,h/2,w,1); c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=.7; c.strokeRect(x0+.3,-h/2-.7,w-.6,h+1.4); }
  else { c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=2.5*K; c.shadowOffsetY=1.5*K; plank11(c,x0,-h/2,w,h,{along:'x',l:st==='portone'?27:30,hue:24,sat:30}); c.restore();
    c.fillStyle='#2c2d32'; for(const bx of [x0+2,x0+w-9]){ c.fillRect(bx,-h/2-.2,7,h+.4); } c.fillStyle='rgba(190,190,200,.3)'; c.fillRect(x0+2,-h/2-.2,7,.7); }
  c.fillStyle='#2a2b30'; c.beginPath(); c.arc(x0+w-6,0,1.3,0,TAU); c.fill(); }
function doorGeneric(c,o,st,dflt){ const len=dLen(o.len||dflt),T=Math.min(o.T||19,20),dbl=(st==='doppia'||st==='portone'),h=st==='portone'?6:5; if(o.flip)c.scale(1,-1);
  // soglia di pietra
  c.fillStyle=o.open?'#1a1510':hsl(35,7,52); c.fillRect(-len/2,-T/2,len,T);
  if(!o.open){ c.fillStyle='rgba(255,255,255,.12)'; c.fillRect(-len/2,-T/2,len,2); c.fillStyle='rgba(0,0,0,.22)'; c.fillRect(-len/2,T/2-2,len,2); } else { c.fillStyle=hsl(35,7,40); c.fillRect(-len/2,-T/2,len,2.2); c.fillRect(-len/2,T/2-2.2,len,2.2); c.fillStyle=hsl(35,6,46); c.fillRect(-len/2,-T/2+2.2,len,T-4.4); }
  const lw=st==='doppia'?'legno':st;
  if(o.open){ const sw=(px,mirror,w)=>{ c.save(); c.translate(px,0); if(mirror)c.scale(-1,1); c.rotate(-1.47); leafDraw(c,0,w,h,lw); c.restore(); };
    if(dbl){ sw(-len/2+1,false,len/2-1); sw(len/2-1,true,len/2-1); } else sw(-len/2+1,false,len-2); }
  else { if(dbl){ leafDraw(c,-len/2+.5,len/2-1,h,lw); c.save(); c.translate(len/2-.5,0); c.scale(-1,1); leafDraw(c,0,len/2-1,h,lw); c.restore(); } else leafDraw(c,-len/2+.5,len-1,h,lw); }
  c.strokeStyle='rgba(10,6,2,.5)'; c.lineWidth=.8; c.strokeRect(-len/2+.4,-T/2+.4,len-.8,T-.8); }
function portcullis(c,o){ const len=dLen(o.len||44),T=Math.min(o.T||19,20); if(o.flip)c.scale(1,-1);
  c.fillStyle=hsl(35,6,42); c.fillRect(-len/2,-T/2,len,T); c.fillStyle='#0a0705'; c.fillRect(-len/2+1,-T/2+3,len-2,T-6);
  c.fillStyle='#4a4c55'; for(let x=-len/2+4;x<len/2;x+=7)c.fillRect(x-1,-T/2+2,2,T-4); c.fillStyle='#5b5d66'; for(const y of [-T/2+5,T/2-5])c.fillRect(-len/2+1,y-1,len-2,2);
  c.fillStyle='rgba(0,0,0,.4)'; for(let x=-len/2+4;x<len/2;x+=7)c.fillRect(x+1,-T/2+2,1,T-4); c.strokeStyle='rgba(8,8,10,.6)'; c.lineWidth=.7; c.strokeRect(-len/2+.4,-T/2+.4,len-.8,T-.8); }
OBJ.porta.ext=OBJ.porta_ferro.ext=OBJ.porta_pietra.ext=OBJ.porta_doppia.ext=OBJ.portone.ext=o=>{const l=dLen(o.len||44),T=20;return o.open?[l/2+8,l+8]:[l/2+4,T/2+4];};
