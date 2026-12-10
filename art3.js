/* Rocce angolari, alberi a ciuffi con contorno scuro (stile illustrato) */
function scallop(c,x,y,r,k,j){ // contorno a "nuvoletta" con k gobbe
  const a0=rnd(0,TAU); c.beginPath(); const P=[]; for(let i=0;i<k;i++){ const a=a0+i/k*TAU; const q=r*(1+rnd(-j,j)); P.push([x+Math.cos(a)*q,y+Math.sin(a)*q*.95,a]); }
  c.moveTo((P[0][0]+P[k-1][0])/2,(P[0][1]+P[k-1][1])/2);
  for(let i=0;i<k;i++){ const p=P[i],n=P[(i+1)%k]; const mx=(p[0]+n[0])/2,my=(p[1]+n[1])/2; const bx=x+(p[0]-x)*1.18,by=y+(p[1]-y)*1.18; c.quadraticCurveTo(bx,by,mx,my); } c.closePath(); }
function rock(c,x,y,r,o={}){
  const n=ri(6,8),pts=[]; const sq=rnd(.78,1);
  for(let i=0;i<n;i++){ const a=i/n*TAU+rnd(-.25,.25),q=r*rnd(.66,1.12); pts.push([x+Math.cos(a)*q,y+Math.sin(a)*q*sq]); }
  const hub=[x+rnd(-r*.18,r*.1)-r*.08,y+rnd(-r*.18,r*.1)-r*.08];
  const path=()=>{ c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<n;i++)c.lineTo(pts[i][0],pts[i][1]); c.closePath(); };
  if(!o.noShadow){ c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=9*K; c.shadowOffsetX=4*K; c.shadowOffsetY=6*K; c.fillStyle='#222'; path(); c.fill(); c.restore(); }
  const sn=o.snow!==undefined?o.snow:SNOWENV; o={...o,snow:sn}; const base=o.pal||(LAVAENV?{h:12,s:8,l:17}:{h:o.snow?214:32,s:o.snow?12:9,l:o.lava?16:46});
  for(let i=0;i<n;i++){ const p=pts[i],q=pts[(i+1)%n]; const mx=(p[0]+q[0])/2-x,my=(q[1]+p[1])/2-y; const lit=-(mx+my)/(r*1.4); // chiaro in alto a sinistra
    const L=base.l+lit*22+rnd(-3,3); c.fillStyle=hsl(base.h+rnd(-4,4),base.s,Math.max(6,L)); c.beginPath(); c.moveTo(hub[0],hub[1]); c.lineTo(p[0],p[1]); c.lineTo(q[0],q[1]); c.closePath(); c.fill();
    // sfaccettatura secondaria
    c.fillStyle=`rgba(${lit>0?'255,255,255':'0,0,0'},${.06+Math.abs(lit)*.1})`; const m=[(p[0]+q[0]+hub[0])/3,(p[1]+q[1]+hub[1])/3]; c.beginPath(); c.moveTo(m[0],m[1]); c.lineTo(p[0],p[1]); c.lineTo((p[0]+q[0])/2,(p[1]+q[1])/2); c.closePath(); c.fill(); }
  // grana
  c.save(); path(); c.clip(); for(let i=0;i<r*1.2;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,255,255'},${rnd(.05,.14)})`; c.fillRect(x+rnd(-r,r),y+rnd(-r,r),rnd(1,2.6),rnd(1,2.6)); }
  c.strokeStyle='rgba(8,6,4,.55)'; c.lineWidth=1; for(let i=0;i<2;i++){ const p=pts[ri(0,n-1)]; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo(hub[0]+rnd(-3,3),hub[1]+rnd(-3,3)); c.stroke(); }
  if(o.moss||(!o.snow&&R()<.25)){ for(let k=0;k<3;k++){ const mx=x+rnd(-r*.7,r*.3),my=y+rnd(-r*.7,r*.3),mr=r*rnd(.25,.45); const g=c.createRadialGradient(mx,my,0,mx,my,mr); g.addColorStop(0,'rgba(80,105,36,.6)'); g.addColorStop(1,'rgba(80,105,36,0)'); c.fillStyle=g; c.fillRect(mx-mr,my-mr,mr*2,mr*2); } }
  c.restore();
  if(o.snow){ c.save(); path(); c.clip(); c.fillStyle='rgba(238,245,252,.93)'; c.beginPath(); c.moveTo(pts[0][0],pts[0][1]); for(let i=1;i<n;i++){ const p=pts[i]; const t=Math.max(0,1-((p[0]-x)+(p[1]-y))/(r*1.5)); if(t>.55)c.lineTo(hub[0]+(p[0]-hub[0])*(.5+t*.4),hub[1]+(p[1]-hub[1])*(.5+t*.4)); } c.lineTo(hub[0]+r*.2,hub[1]+r*.1); c.closePath(); c.fill(); c.restore(); }
  if(LAVAENV&&!o.pal){ c.save(); path(); c.clip(); c.lineCap='round'; for(let i=0;i<3;i++){ const p=pts[ri(0,n-1)]; const q=[hub[0]+rnd(-4,4),hub[1]+rnd(-4,4)]; c.strokeStyle='rgba(255,90,10,.45)'; c.lineWidth=4.5; c.beginPath(); c.moveTo(p[0],p[1]); c.lineTo((p[0]+q[0])/2+rnd(-2,2),(p[1]+q[1])/2+rnd(-2,2)); c.lineTo(q[0],q[1]); c.stroke(); c.strokeStyle='#ffb02a'; c.lineWidth=1.5; c.stroke(); } c.restore(); }
  c.strokeStyle='rgba(10,7,4,.95)'; c.lineWidth=2.1; c.lineJoin='round'; path(); c.stroke();
  c.strokeStyle='rgba(255,245,225,.38)'; c.lineWidth=1.1; c.beginPath(); c.moveTo(pts[n-1][0]+1,pts[n-1][1]+1); for(let i=0;i<=2;i++)c.lineTo(pts[i][0]+1,pts[i][1]+1); c.stroke(); }
function treeShadow(c,x,y,r){ if(!GL.shadows)return; const g=c.createRadialGradient(x+r*.3,y+r*.4,r*.3,x+r*.3,y+r*.4,r*1.25); g.addColorStop(0,'rgba(0,0,0,.5)'); g.addColorStop(.75,'rgba(0,0,0,.28)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x-r*1.5,y-r*1.5,r*3.4,r*3.4); }
function tree(c,x,y,r,p){
  let hue=p.hue,sat=p.sat,lum=p.lum, snow=p.snow, bare=p.bare; if(SNOWENV&&!p.noSnow){ snow=true; if(p.hue>20&&p.hue<130||p.hue<20){ hue=148; sat=24; lum=21; } else { hue=Math.min(hue,150); sat=Math.min(sat,28); lum=Math.min(lum,24); } if(!bare&&r>=40&&R()<.16)bare=true; }
  if(LAVAENV){ bare=r>=34; snow=false; hue=12; sat=10; lum=14; }
  const N=Math.round(r/9)+5, lobes=[]; for(let i=0;i<N;i++){ const a=i/N*TAU+rnd(-.4,.4),d=r*rnd(.42,.62),lr=r*rnd(.36,.46); lobes.push([x+Math.cos(a)*d,y+Math.sin(a)*d,lr]); } lobes.push([x,y,r*.5]);
  // radici visibili ai bordi
  c.lineCap='round'; for(let i=0;i<4;i++){ const a=rnd(0,TAU); c.strokeStyle='#2a140c'; c.lineWidth=4.2; c.beginPath(); c.moveTo(x+Math.cos(a)*r*.5,y+Math.sin(a)*r*.5); c.lineTo(x+Math.cos(a+.1)*r*1.04,y+Math.sin(a+.1)*r*1.04); c.stroke(); c.strokeStyle=snow?'#7a3a2a':'#6b4228'; c.lineWidth=2.4; c.stroke(); }
  if(bare){ // albero spoglio: solo rami
    const br=(bx,by,a,len,w,d)=>{ const ex=bx+Math.cos(a)*len,ey=by+Math.sin(a)*len; c.strokeStyle='#0a0605'; c.lineWidth=w+2; c.beginPath(); c.moveTo(bx,by); c.lineTo(ex,ey); c.stroke(); c.strokeStyle=LAVAENV?'#2a2220':'#5d4430'; c.lineWidth=w; c.stroke(); if(LAVAENV&&d===0&&R()<.5){ c.fillStyle='rgba(255,140,40,.9)'; c.beginPath(); c.arc(ex,ey,1.8,0,TAU); c.fill(); } if(d>0){ br(ex,ey,a+rnd(.3,.7),len*.68,w*.7,d-1); br(ex,ey,a-rnd(.3,.7),len*.7,w*.7,d-1); } };
    for(let i=0;i<5;i++)br(x,y,i/5*TAU+rnd(-.3,.3),r*.42,4.2,2); c.fillStyle='#3a2616'; c.beginPath(); c.arc(x,y,4.5,0,TAU); c.fill(); return; }
  const outline=()=>{ c.fillStyle=hsl(hue,sat-6,lum-16); c.strokeStyle='rgba(6,10,4,.95)'; c.lineWidth=3.2; c.lineJoin='round'; for(const l of lobes){ scallop(c,l[0],l[1],l[2],ri(8,11),.1); c.fill(); c.stroke(); } };
  outline();
  c.fillStyle=hsl(hue,sat-6,lum-16); for(const l of lobes){ scallop(c,l[0],l[1],l[2]*.92,9,.08); c.fill(); } // chiude i bordi interni
  // livelli di luce: ciuffi spostati verso l'alto a sinistra
  const lay=[[.8,-8,.7],[.62,0,.8],[.42,8,.9]]; lay.forEach(([sc,dL,off],li)=>{ for(const l of lobes){ const ox=-l[2]*.2*(li+1)*.55,oy=-l[2]*.2*(li+1)*.55; const cx=l[0]+ox,cy=l[1]+oy; const edge=Math.hypot(cx-x,cy-y)/r; c.fillStyle=hsl(hue+rnd(-5,7),sat+rnd(-4,6),lum+dL+4-edge*3+(li==2?5:0)); scallop(c,cx,cy,l[2]*sc,8,.12); c.fill(); }
    for(let k=0;k<r*.18;k++){ const a=rnd(0,TAU),d=Math.sqrt(R())*r*.8; const px=x+Math.cos(a)*d-r*.08,py=y+Math.sin(a)*d-r*.08; const lit=-((px-x)+(py-y))/(r*1.4); c.fillStyle=hsl(hue+rnd(-8,10),sat,lum+dL+lit*12+6); scallop(c,px,py,rnd(2.6,4.8)*(r/50+.5),6,.15); c.fill(); } });
  // ombre di fogliame e rami visibili tra i ciuffi
  c.strokeStyle='rgba(6,10,4,.6)'; c.lineWidth=1.6; for(let i=0;i<5;i++){ const a=rnd(0,TAU); c.beginPath(); c.arc(x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.38,rnd(r*.12,r*.2),a+.6,a+1.7); c.stroke(); }
  for(let i=0;i<4;i++){ const a=rnd(0,TAU),d=r*rnd(.15,.4); const bx=x+Math.cos(a)*d,by=y+Math.sin(a)*d; c.strokeStyle='#241309'; c.lineWidth=2.6; c.beginPath(); c.moveTo(bx,by); c.lineTo(bx+Math.cos(a)*r*.16,by+Math.sin(a)*r*.16); c.stroke(); c.strokeStyle='#5a3c24'; c.lineWidth=1.2; c.stroke(); }
  if(snow){ for(const l of lobes){ c.fillStyle='rgba(236,244,252,.92)'; const cx=l[0]-l[2]*.22,cy=l[1]-l[2]*.25; scallop(c,cx,cy,l[2]*.5,7,.2); c.fill(); c.fillStyle='rgba(170,195,225,.5)'; scallop(c,cx+l[2]*.12,cy+l[2]*.14,l[2]*.2,6,.2); c.fill(); } } }
function stalagmites(c,o){ const rs=mulberry(o.seed||4); const n=4; for(let i=0;i<n;i++){ const a=i*TAU/n+rs(),d=i?rs()*14+6:0; R=mulberry((o.seed||4)*31+i); rock(c,Math.cos(a)*d,Math.sin(a)*d,i?7+rs()*5:14+rs()*4,{pal:{h:30,s:8,l:42}}); } }
Object.assign(OBJ.stalagmite,{draw:(c,o)=>stalagmites(c,o)});
