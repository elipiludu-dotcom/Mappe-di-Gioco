/* Lotto 2 realistico: legno vero per tutti i mobili (woodBox/woodRect), tombe in scala. */
function woodBox(c,x,y,w,h,o={}){
  const r=Math.min(o.r??2,2.5), along=(o.vert===false||w>=h)?'x':'y';
  c.save();
  if(!o.noShadow&&GL.shadows){ c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=(o.sb??8)*K*.8; c.shadowOffsetX=(o.sx??3)*K*.8; c.shadowOffsetY=(o.sy??4)*K*.8; c.fillStyle='#2a1a0c'; rr(c,x,y,w,h,r); c.fill(); }
  c.restore(); c.save(); rr(c,x,y,w,h,r); c.clip();
  const wd=along==='x'?h:w, len=along==='x'?w:h, pw=Math.max(4.5,wd/Math.max(1,Math.round(wd/6.2)));
  const hue=o.hue??22, sat=o.sat??34, L=o.l??27;
  for(let t=0;t<wd-.01;t+=pw){ const ww=Math.min(pw,wd-t); const pl=len>40?[0,len]:[0,len];
    // asse spezzata in due tratti se lunga
    let p0=0; while(p0<len-.01){ const seg=Math.min(len-p0,len>56?rnd(len*.45,len*.9):len);
      if(along==='x')plank11(c,x+p0,y+t,seg,ww,{along:'x',l:L,hue,sat}); else plank11(c,x+t,y+p0,ww,seg,{along:'y',l:L,hue,sat}); p0+=seg; } }
  const g=c.createLinearGradient(x,y,x+w,y+h); g.addColorStop(0,'rgba(255,240,210,.12)'); g.addColorStop(1,'rgba(0,0,0,.22)'); c.fillStyle=g; c.fillRect(x,y,w,h);
  c.restore();
  c.strokeStyle='rgba(255,235,200,.22)'; c.lineWidth=.8; c.beginPath(); c.moveTo(x+r,y+.6); c.lineTo(x+w-r,y+.6); c.moveTo(x+.6,y+r); c.lineTo(x+.6,y+h-r); c.stroke();
  c.strokeStyle='rgba(10,5,1,.5)'; c.lineWidth=.9; rr(c,x+.4,y+.4,w-.8,h-.8,r); c.stroke(); }
function woodRect(c,x,y,w,h,r=2){ woodBox(c,x,y,w,h,{r,noShadow:true,l:25}); }

// ---- tavolo lungo: panche sui lati lunghi ----
OBJ.tavolo_lungo.draw=(c,o)=>{ const L=(o.len||3)*48, n=Math.max(2,Math.round(L/40));
  if(o.chairs!==false){ for(const sy of [-1,1]) woodBox(c,-L/2+6,sy>0?28:-42,L-12,14,{r:2,sb:5,sx:2,sy:3,l:30}); }
  woodBox(c,-L/2,-26,L,52,{r:2,sb:10,sx:4,sy:6});
  for(let i=0;i<n;i++){ const px=-L/2+20+i*(L-40)/Math.max(1,n-1); for(const sy of [-1,1]){ if((i+(sy>0?1:0))%2===0)plate(c,px,sy*12,9); else mug(c,px,sy*12+rnd(-2,2)); } }
  if(L>=96){ c.fillStyle='rgba(120,20,20,.0)'; } };
OBJ.tavolo_lungo.ext=o=>[(o.len||3)*24+10,50];
