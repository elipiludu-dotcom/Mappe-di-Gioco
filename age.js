/* Invecchiamento di pavimenti e prato irregolare/dipinto (bozza) */
function crackPath(c,x,y,a,L,w){ c.beginPath(); c.moveTo(x,y); let px=x,py=y; const n=Math.max(4,Math.round(L/9)); const br=[]; for(let i=0;i<n;i++){ a+=rnd(-.55,.55); const l=L/n*rnd(.6,1.3); px+=Math.cos(a)*l; py+=Math.sin(a)*l; c.lineTo(px,py); if(R()<.22)br.push([px,py,a+rnd(-1.2,1.2)*(R()<.5?1:-1)]); } c.stroke(); return br; }
function ageFloors(c,W,H,map,fl,strength=1){
  if(!fl.length)return; const px=fl.map(f=>({x:f.x*S,y:f.y*S,w:f.w*S,h:f.h*S,kind:f.kind})); const walls=map._sw||map.ground.walls||[];
  c.save(); c.beginPath(); for(const f of px)c.rect(f.x,f.y,f.w,f.h); c.clip();
  // 1) sporco e macchie a grande scala (per pixel, solo sui pavimenti)
  const t=textureRects(W,H,px,(x,y,rr0)=>{ const wd=rr0.kind==='wood'?.18:1; const a=fbm(x*.011,y*.011,4,81),b=fbm(x*.04,y*.04,3,82),d=vnoise(x*.7,y*.7,83); let dark=Math.max(0,(a-.42)*1.25)+Math.max(0,(b-.55)*.9); dark=Math.min(.5,(dark*strength*1.1+.06)*wd); const damp=Math.max(0,fbm(x*.016,y*.016,3,84)-.6)*3.2*strength; const sp=d>.93?.12:0;
    const r=18-damp*20,g=14+damp*6,bl=8-damp*6; return [r,g,Math.max(0,bl),Math.round(Math.min(.75,dark+sp+damp*.3)*255)]; }); c.drawImage(t,0,0,W,H);
  // 2) occlusione ambientale lungo i muri
  c.save(); c.lineCap='round'; for(const w of walls){ c.filter='blur('+(9*K)+'px)'; c.strokeStyle='rgba(8,4,0,.55)'; c.lineWidth=30; c.beginPath(); c.moveTo(w[0]*S,w[1]*S); c.lineTo(w[2]*S,w[3]*S); c.stroke(); } c.filter='none'; c.restore();
  // 3) macchie di umidità/muschio lungo i muri
  for(const w of walls){ if(R()>.22*strength)continue; const t0=R(),x=(w[0]+(w[2]-w[0])*t0)*S,y=(w[1]+(w[3]-w[1])*t0)*S; for(let i=0;i<ri(5,12);i++){ const ox=x+rnd(-24,24),oy=y+rnd(-24,24),r=rnd(4,15); const g=c.createRadialGradient(ox,oy,0,ox,oy,r); g.addColorStop(0,`rgba(${ri(50,80)},${ri(80,110)},${ri(30,45)},${rnd(.35,.6)})`); g.addColorStop(1,'rgba(60,90,30,0)'); c.fillStyle=g; c.fillRect(ox-r,oy-r,2*r,2*r); } }
  // 4) crepe e lastre rotte
  for(const f of px){ const n=Math.round(f.w*f.h/(S*S)/(7/strength)); for(let i=0;i<n;i++){ const x=f.x+R()*f.w,y=f.y+R()*f.h,a=rnd(0,TAU),L=rnd(26,130); c.lineCap='round'; c.lineJoin='round';
      c.strokeStyle='rgba(255,240,210,.16)'; c.lineWidth=2.2; c.save(); c.translate(1.2,1.4); const sv=R; crackPath(c,x,y,a,L,0); c.restore();
      c.strokeStyle='rgba(6,3,0,.8)'; c.lineWidth=rnd(1,2); const br=crackPath(c,x,y,a,L,0); for(const b of br){ c.lineWidth=.8; crackPath(c,b[0],b[1],b[2],rnd(10,34),0); } } }
  // 5) detriti: sassolini, schegge, polvere, foglie secche
  for(const f of px){ const n=Math.round(f.w*f.h/(S*S)*2.2*strength); for(let i=0;i<n;i++){ const x=f.x+R()*f.w,y=f.y+R()*f.h,s=rnd(1.5,4.6); c.save(); c.translate(x,y); c.rotate(rnd(0,TAU)); const tone=rnd(26,52); c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(1,1.2,s,s*.7,0,0,TAU); c.fill(); c.fillStyle=hsl(rnd(25,40),rnd(6,16),tone); c.strokeStyle='rgba(10,6,2,.75)'; c.lineWidth=.8; c.beginPath(); const k=ri(4,6); for(let j=0;j<k;j++){ const aa=j/k*TAU+rnd(-.3,.3),rr2=s*rnd(.7,1.2); j?c.lineTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2):c.moveTo(Math.cos(aa)*rr2,Math.sin(aa)*rr2); } c.closePath(); c.fill(); c.stroke(); c.restore(); }
    for(let i=0;i<n/5;i++){ const x=f.x+R()*f.w,y=f.y+R()*f.h,r=rnd(10,34); const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,'rgba(190,170,130,.10)'); g.addColorStop(1,'rgba(190,170,130,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); } }
  // 6) lastre mancanti/sollevate: riquadri più scuri ogni tanto
  for(const f of px){ const n=Math.round(f.w*f.h/(S*S)/30*strength); for(let i=0;i<n;i++){ const x=f.x+Math.floor(R()*f.w/S)*S+rnd(2,8),y=f.y+Math.floor(R()*f.h/S)*S+rnd(2,8),w=rnd(S*.4,S*.9),h=rnd(S*.4,S*.9); c.fillStyle=`rgba(10,6,2,${rnd(.12,.28)})`; c.beginPath(); c.moveTo(x,y); c.lineTo(x+w,y+rnd(-3,3)); c.lineTo(x+w+rnd(-3,3),y+h); c.lineTo(x+rnd(-3,3),y+h); c.closePath(); c.fill(); } }
  c.restore(); }
// ---------- prato dipinto, irregolare ----------
function drawGrassNew(c,W,H,o={}){
  const hue=o.hue??86,lum=o.lum??27;
  const tex=texture(W,H,(x,y)=>{ const low=fbm(x*.006,y*.006,4,11), mid=fbm(x*.03,y*.03,3,12), hi=vnoise(x*.65,y*.65,13);
    const dry=sm(clamp((fbm(x*.008+50,y*.008,3,14)-.54)*5)); const bare=sm(clamp((fbm(x*.011+10,y*.011+30,4,15)-.64)*7)); const shade=sm(clamp((fbm(x*.01,y*.01+70,3,16)-.55)*4));
    let L=lum-6+low*20+mid*12+hi*7-shade*7, hh=hue-8+low*20+(mid-.5)*18, s=(o.sat??34)+mid*16;
    const g=hsl2rgb(hh,s,L), d=hsl2rgb(46,34,L+4), e=hsl2rgb(28,30,L+2); let r=g[0]+(d[0]-g[0])*dry*.7,gg=g[1]+(d[1]-g[1])*dry*.7,b=g[2]+(d[2]-g[2])*dry*.7; r+=(e[0]-r)*bare*.85; gg+=(e[1]-gg)*bare*.85; b+=(e[2]-b)*bare*.85; return [r,gg,b]; });
  c.drawImage(tex,0,0,W,H); c.lineCap='round';
  for(let i=0;i<Math.round(W*H/70);i++){ const x=R()*W,y=R()*H; if(fbm(x*.011+10,y*.011+30,4,15)>.62&&R()<.8)continue; const a=-Math.PI/2+rnd(-1.1,1.1),l=rnd(3,8); c.strokeStyle=hsl(hue+rnd(-14,12),rnd(30,48),rnd(12,40),.55); c.lineWidth=rnd(.6,1.1); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke(); }
  // ciuffi: gruppi di fili che partono da una radice
  const n=Math.round(W*H/820);
  for(let i=0;i<n;i++){ const x=R()*W,y=R()*H; const dn=fbm(x*.012,y*.012,3,31),bare=fbm(x*.011+10,y*.011+30,4,15); if(bare>.66||R()>.25+dn*1.1)continue;
    const cnt=ri(3,9),base=rnd(-2.2,-.9),spread=rnd(.5,1.1),len=rnd(5,12)*(.7+dn*.9),col=R(); const dk=col<.5?hsl(hue+rnd(-6,8),44,rnd(10,18)):hsl(hue+rnd(-12,4),40,rnd(12,20));
    for(let j=0;j<cnt;j++){ const a=base+(j/(cnt-1||1)-.5)*spread*2+rnd(-.15,.15),l=len*rnd(.6,1.2),cx=x+Math.cos(a)*l*.5+rnd(-1,1),cy=y+Math.sin(a)*l*.5; c.strokeStyle=dk; c.lineWidth=rnd(1,1.7); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(cx,cy,x+Math.cos(a)*l+rnd(-1.5,1.5),y+Math.sin(a)*l); c.stroke(); }
    for(let j=0;j<cnt;j++){ if(R()<.4)continue; const a=base+(j/(cnt-1||1)-.5)*spread*2,l=len*rnd(.55,1.05); c.strokeStyle=R()<.8?hsl(hue+rnd(-8,14),48,rnd(30,46),.75):hsl(rnd(58,74),52,rnd(40,54),.7); c.lineWidth=rnd(.5,.9); c.beginPath(); c.moveTo(x+Math.cos(a)*l*.4,y+Math.sin(a)*l*.4); c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); c.stroke(); } }
  // grandi ciuffi a stella / felci
  for(let i=0;i<Math.round(W*H/(S*S)/10);i++){ const x=R()*W,y=R()*H; if(fbm(x*.011+10,y*.011+30,4,15)>.64)continue; const m=ri(6,11),L=rnd(10,20),a0=rnd(0,TAU); c.save(); c.translate(x,y); c.rotate(a0);
    c.fillStyle='rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(2,3,L*.85,L*.7,0,0,TAU); c.fill();
    for(let j=0;j<m;j++){ const a=j/m*TAU+rnd(-.15,.15); c.save(); c.rotate(a); const l=L*rnd(.75,1.1); const h=hue+rnd(-8,10),dl=rnd(14,22); c.fillStyle=hsl(h,46,dl); c.strokeStyle='rgba(8,14,4,.7)'; c.lineWidth=.8; c.beginPath(); c.moveTo(0,0); c.quadraticCurveTo(l*.5,-l*.2,l,0); c.quadraticCurveTo(l*.5,l*.2,0,0); c.fill(); c.stroke(); c.strokeStyle=hsl(h,50,rnd(32,44),.7); c.lineWidth=.7; c.beginPath(); c.moveTo(1,0); c.lineTo(l*.85,0); c.stroke(); c.restore(); }
    c.fillStyle=hsl(hue,40,12); c.beginPath(); c.arc(0,0,1.8,0,TAU); c.fill(); c.restore(); }
  // paglia, foglie, sassolini, fiorellini
  for(let i=0;i<Math.round(W*H/1500);i++){ const x=R()*W,y=R()*H; const t=R(); c.save(); c.translate(x,y); c.rotate(rnd(0,TAU));
    if(t<.45){ c.fillStyle=R()<.5?hsl(rnd(18,32),55,rnd(22,34),.7):hsl(rnd(40,52),50,rnd(34,46),.6); c.beginPath(); c.ellipse(0,0,rnd(2,4.5),rnd(1,2.4),0,0,TAU); c.fill(); }
    else if(t<.75){ c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(.8,1,rnd(1.5,3),rnd(1,2),0,0,TAU); c.fill(); c.fillStyle=hsl(30,8,rnd(34,56)); c.strokeStyle='rgba(10,8,4,.7)'; c.lineWidth=.7; c.beginPath(); c.ellipse(0,0,rnd(1.5,3),rnd(1,2),0,0,TAU); c.fill(); c.stroke(); }
    else if(t<.9){ c.strokeStyle=hsl(rnd(56,70),40,rnd(40,54),.6); c.lineWidth=.8; c.beginPath(); c.moveTo(-3,0); c.lineTo(3,rnd(-1,1)); c.stroke(); }
    else { const col=['#f0e6a0','#ffffff','#d88aa8','#b6a0e0'][ri(0,3)]; c.fillStyle=col; for(let j=0;j<4;j++){ const a=j/4*TAU; c.beginPath(); c.arc(Math.cos(a)*1.6,Math.sin(a)*1.6,1.1,0,TAU); c.fill(); } c.fillStyle='#c88a1a'; c.beginPath(); c.arc(0,0,.9,0,TAU); c.fill(); }
    c.restore(); } }

drawGrass=drawGrassNew;

