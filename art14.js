/* Oggetti in stile realistico 2.5D: tavolo irregolare, tavolo rotto, roccia con candela e teschio */
var WEAR = typeof WEAR === 'number' ? WEAR : 1;
const r4Poly=(c,P)=>{ c.beginPath(); P.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); };

const r4Blob=(c,P)=>{ const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]; c.beginPath(); c.moveTo(...m(P[P.length-1],P[0])); P.forEach((p,i)=>c.quadraticCurveTo(p[0],p[1],...m(p,P[(i+1)%P.length]))); c.closePath(); };
// rilievo calcolato punto per punto: luce da alto-sinistra, ombre proprie e occlusione
function r4Relief(w,h,res,hfn,cfn){ const W=Math.ceil(w*res),H=Math.ceil(h*res),Z=new Float32Array(W*H).fill(-1);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const z=hfn(i/res-w/2,j/res-h/2); if(z!=null)Z[j*W+i]=Math.max(0,z); }
  const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'),im=g.createImageData(W,H),D=im.data;
  const at=(i,j)=>{ if(i<0||j<0||i>=W||j>=H)return 0; const v=Z[j*W+i]; return v<0?0:v; }; const L=RX_L,hl=Math.hypot(L[0],L[1]),st=Math.max(1,Math.round(res*.35));
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const id=j*W+i; if(Z[id]<0)continue; const z=Z[id];
    const dx=(at(i+st,j)-at(i-st,j))*res/(2*st),dy=(at(i,j+st)-at(i,j-st))*res/(2*st),n=Math.hypot(dx,dy,1); const dif=Math.max(0,(-dx*L[0]-dy*L[1]+L[2])/n);
    let avg=0; for(let a=0;a<8;a++)avg+=at(i+Math.round(Math.cos(a*.785)*1.8*res),j+Math.round(Math.sin(a*.785)*1.8*res)); const ao=clamp(1-(avg/8-z)/2.6,.35,1.08);
    let shd=1; for(let t=res;t<9*res;t+=st*2){ if(at(Math.round(i+L[0]/hl*t),Math.round(j+L[1]/hl*t))>z+t/res*L[2]/hl+.35){ shd=.55; break; } }
    const col=cfn(i/res-w/2,j/res-h/2,z,hash2(i,j)); const lit=(.34+dif*.98*shd)*ao;
    D[id*4]=col[0]*lit*1.03; D[id*4+1]=col[1]*lit; D[id*4+2]=col[2]*lit; D[id*4+3]=255; }
  g.putImageData(im,0,0); return cv; }
function r4Shadow(c,path,dx,dy,bl,a){ c.save(); c.filter=`blur(${bl*K*.45}px)`; c.translate(dx,dy); c.fillStyle=`rgba(0,0,0,${a})`; path(); c.fill(); c.restore(); }
function r4Speck(c,x,y,w,h,n,cols){ for(let i=0;i<n;i++){ c.fillStyle=cols[ri(0,cols.length-1)]; c.beginPath(); c.arc(x+R()*w,y+R()*h,rnd(.15,.7),0,TAU); c.fill(); } }

// asse di legno consumata dentro un contorno qualsiasi
function r4Wood(c,P,ang,l,opts={}){ const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),cx=(x0+x1)/2,cy=(y0+y1)/2,d=Math.hypot(x1-x0,y1-y0)/2+2;
  c.save(); r4Poly(c,P); c.fillStyle=`hsl(${23+rnd(-4,7)},${rnd(24,36)}%,${l+rnd(-4,4)}%)`; c.fill(); c.clip(); c.translate(cx,cy); c.rotate(ang);
  for(let i=0;i<d*d/2.6;i++){ let x=rnd(-d,d),y=rnd(-d,d); const len=rnd(5,d*1.1); c.strokeStyle=R()<.62?`rgba(26,12,3,${rnd(.12,.45)})`:`rgba(218,182,130,${rnd(.06,.2)})`; c.lineWidth=rnd(.2,.75); c.beginPath(); c.moveTo(x,y); for(let s=0;s<4;s++){ x+=len/4; y+=rnd(-.5,.5); c.lineTo(x,y); } c.stroke(); }
  for(let i=0;i<d*d*.014*[.3,1,1.7][WEAR];i++){ const x=rnd(-d,d),y=rnd(-d,d),a=R()*TAU,s=rnd(1.5,7); c.strokeStyle=`rgba(236,208,162,${rnd(.2,.42)})`; c.lineWidth=.3; c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*s,y+Math.sin(a)*s); c.stroke(); }
  for(let i=0;i<[2,4,7][WEAR];i++){ const x=rnd(-d,d)*.8,y=rnd(-d,d)*.6,r=rnd(2.5,9); const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(16,8,2,${rnd(.15,.42)})`); g.addColorStop(1,'rgba(16,8,2,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); }
  if(R()<.6){ const x=rnd(-d,d)*.6,y=rnd(-3,3); c.fillStyle='rgba(28,13,4,.85)'; c.beginPath(); c.ellipse(x,y,1.7,.9,0,0,TAU); c.fill(); c.strokeStyle='rgba(28,13,4,.4)'; c.lineWidth=.4; for(const r of [2.6,3.8]){ c.beginPath(); c.ellipse(x,y,r*1.3,r*.55,0,0,TAU); c.stroke(); } }
  c.restore(); c.strokeStyle='rgba(14,7,2,.45)'; c.lineWidth=.55; r4Poly(c,P); c.stroke(); }
function r4Nail(c,x,y){ c.fillStyle='#17110c'; c.beginPath(); c.arc(x,y,1.15,0,TAU); c.fill(); c.fillStyle='rgba(214,190,160,.55)'; c.fillRect(x-.8,y-.8,.6,.6); c.fillStyle='rgba(120,60,25,.45)'; c.beginPath(); c.arc(x+.5,y+.9,.7,0,TAU); c.fill(); }
// spessore visibile (faccia sud) di una tavola
function r4Side(c,P,z,col){ for(let t=z;t>0;t-=.5){ c.save(); c.translate(0,t); r4Poly(c,P); c.fillStyle=`hsl(24,30%,${col-t*1.1}%)`; c.fill(); c.restore(); }
  c.save(); for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length]; if(b[0]>=a[0])continue; const n=Math.abs(b[0]-a[0])/9; for(let k=0;k<n;k++){ const u=R(),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u; c.strokeStyle='rgba(10,5,1,.35)'; c.lineWidth=rnd(.25,.5); c.beginPath(); c.moveTo(x,y+.4); c.lineTo(x+rnd(-.5,.5),y+rnd(1.5,z)); c.stroke(); } } c.restore(); }

function r4Skull(c,x,y,s,a){ const s0=ri(1,500);
  const img=r4Relief(26,30,Math.min(12,K*4),(px,py)=>{ const wob=(fbm(px*.4+9,py*.4,3,s0)-.5)*.7; const u=px+wob,v=py+wob;
      const cr=(u/8.6)**2+((v+3)/9.4)**2; let z=cr<1?Math.sqrt(1-cr)*8.5:null;
      const fw=6.4-Math.max(0,v-7)*.42; if(v>2&&v<11.6&&Math.abs(u)<fw){ const f=3.9*Math.sqrt(Math.max(0,1-(Math.abs(u)/fw)**4))*(v>10.4?.7:1); z=z==null?f:Math.max(z,f); }
      if(z==null)return null;
      for(const sx of [-3.4,3.4]){ const e=((u-sx)/2.7)**2+((v-4.2-sx*.04)/2.35)**2; if(e<1)z=z*.12+(e**3)*z*.75; else if(e<1.7)z+=(1.7-e)*.9; }
      const nz=Math.abs(u)<(v-6.2)*.5&&v<8.8; if(nz)z*=.2;
      if(v>9.6&&v<11.4&&Math.abs(((u+8)%1.45)-.72)<.2&&Math.abs(u)<4.2)z-=1.1; if(Math.abs(v-9.7)<.28&&Math.abs(u)<4.4)z-=.8;
      if(Math.abs(u)>5.4&&v>1&&v<5.5)z*=.72;
      return z+(fbm(px*1.1,py*1.1,3,s0+1)-.5)*.55; },
    (px,py,z,g)=>{ let col=rxC([150,126,90],[222,208,172],fbm(px*.2+3,py*.2,4,s0+2)*1.7-.35); col=rxC(col,[96,72,46],rxSm(.52,.72,fbm(px*.55,py*.55,3,s0+3))*.7);
      const sut=Math.abs(px+(fbm(py*.7,px*.2,3,s0+4)-.5)*3.4)<.22&&py<1.5||Math.abs(py+1.5+(fbm(px*.7,3,3,s0+5)-.5)*4-px*px*.05)<.22; if(sut)col=rxC(col,[62,44,28],.7);
      if(z<1.2&&py>2&&py<9)col=[26,17,11]; col=rxC(col,[104,80,50],(1-rxSm(0,3,z))*.5); const q=(g-.5)*22; return [col[0]+q,col[1]+q,col[2]+q]; });
  c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s);
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,0,8.5,10,0,0,TAU);},3.5,4,5,.7); c.drawImage(img,-13,-15,26,30); c.restore(); }

function r4Candle(c,x,y,r,h){ // colatura di cera
  const P=[]; for(let i=0;i<16;i++){ const a=i/16*TAU,d=r*rnd(1.25,1.9)*(R()<.18?1.55:1); P.push([x+Math.cos(a)*d,y+h+Math.sin(a)*d*.75]); }
  c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=2*K; c.shadowOffsetX=1*K; c.shadowOffsetY=1.4*K; c.fillStyle='#bda77a'; r4Blob(c,P); c.fill(); c.restore();
  r4Shadow(c,()=>{c.beginPath();c.ellipse(x,y+h,r,r*.9,0,0,TAU);},4,4,5,.6);
  const side=()=>{ c.beginPath(); c.moveTo(x-r,y); c.lineTo(x-r*1.05,y+h); c.ellipse(x,y+h,r*1.05,r*.75,0,Math.PI,0,true); c.lineTo(x+r,y); c.closePath(); };
  const g=c.createLinearGradient(x-r,0,x+r,0); g.addColorStop(0,'#b9a67e'); g.addColorStop(.3,'#e4d6ad'); g.addColorStop(1,'#6f5c3c'); c.fillStyle=g; side(); c.fill();
  for(let i=0;i<5;i++){ const dx=rnd(-r*.85,r*.85),l=rnd(h*.35,h*1.05); c.strokeStyle='rgba(238,226,188,.85)'; c.lineCap='round'; c.lineWidth=rnd(.7,1.4); c.beginPath(); c.moveTo(x+dx,y+r*.2); c.lineTo(x+dx+rnd(-.4,.4),y+l); c.stroke(); c.fillStyle='rgba(238,226,188,.9)'; c.beginPath(); c.arc(x+dx,y+l,rnd(.7,1.1),0,TAU); c.fill(); }
  const T=[]; for(let i=0;i<14;i++){ const a=i/14*TAU,d=r*rnd(.9,1.1); T.push([x+Math.cos(a)*d,y+Math.sin(a)*d*.88]); } r4Poly(c,T); c.fillStyle='#e6d8ae'; c.fill();
  const w=c.createRadialGradient(x+r*.2,y+r*.2,0,x,y,r*.85); w.addColorStop(0,'#ffcf6a'); w.addColorStop(.55,'#d9b56c'); w.addColorStop(1,'rgba(214,196,150,0)'); c.fillStyle=w; c.beginPath(); c.arc(x,y,r*.85,0,TAU); c.fill();
  c.save(); c.globalCompositeOperation='lighter'; const gl=c.createRadialGradient(x,y-2,0,x,y-2,r*6.5); gl.addColorStop(0,'rgba(255,140,40,.2)'); gl.addColorStop(1,'rgba(255,120,30,0)'); c.fillStyle=gl; c.beginPath(); c.arc(x,y-2,r*6.5,0,TAU); c.fill(); c.restore();
  c.strokeStyle='#241407'; c.lineWidth=.8; c.beginPath(); c.moveTo(x,y); c.lineTo(x+.3,y-2); c.stroke();
  const f=c.createRadialGradient(x+.5,y-3.5,0,x+.5,y-3.8,3.6); f.addColorStop(0,'rgba(255,255,235,1)'); f.addColorStop(.4,'rgba(255,196,72,.96)'); f.addColorStop(1,'rgba(255,100,20,0)'); c.fillStyle=f; c.beginPath(); c.ellipse(x+.5,y-4,2.3,4.2,.12,0,TAU); c.fill(); }

// bottiglia di vetro soffiato, un po' storta e impolverata
function r4Bottle(c,x,y,r,rgb){ const z=r*1.25;
  r4Shadow(c,()=>{c.beginPath();c.ellipse(x+2,y+z,r,r*.8,0,0,TAU);},3.5,3.5,5,.62);
  const body=()=>{ c.beginPath(); c.moveTo(x-r,y); c.lineTo(x-r*.96,y+z); c.ellipse(x,y+z,r*.96,r*.6,0,Math.PI,0,true); c.lineTo(x+r,y); c.arc(x,y,r,0,Math.PI,true); c.closePath(); };
  const col=k=>`rgb(${rgb.map(v=>clamp(v*k,0,255)|0).join(',')})`;
  const g=c.createLinearGradient(x-r,0,x+r,0); g.addColorStop(0,col(.7)); g.addColorStop(.25,col(1.15)); g.addColorStop(.65,col(.55)); g.addColorStop(1,col(.28)); c.fillStyle=g; body(); c.fill();
  const t=c.createRadialGradient(x-r*.35,y-r*.35,0,x,y,r); t.addColorStop(0,col(1.35)); t.addColorStop(.6,col(.75)); t.addColorStop(1,col(.4)); c.fillStyle=t; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill();
  c.strokeStyle='rgba(225,240,225,.5)'; c.lineWidth=.6; c.beginPath(); c.arc(x,y,r*.86,Math.PI*1.02,Math.PI*1.4); c.stroke(); c.beginPath(); c.moveTo(x-r*.62,y+r*.5); c.lineTo(x-r*.64,y+z*.9); c.stroke();
  c.save(); body(); c.clip(); r4Speck(c,x-r,y-r,2*r,2*r+z,r*9,['rgba(185,170,135,.35)','rgba(20,14,6,.35)']); c.restore();
  const nx=x+rnd(-.6,.6),ny=y-r*1.35;
  c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x+r*.28,y+r*.1,r*.5,r*.34,0,0,TAU); c.fill();
  const ng=c.createLinearGradient(nx-r*.34,0,nx+r*.34,0); ng.addColorStop(0,col(.8)); ng.addColorStop(.3,col(1.35)); ng.addColorStop(1,col(.3)); c.fillStyle=ng; r4Poly(c,[[nx-r*.28,ny],[nx+r*.28,ny],[x+r*.36,y-r*.08],[x-r*.36,y-r*.08]]); c.fill(); c.beginPath(); c.ellipse(x,y-r*.08,r*.36,r*.2,0,0,Math.PI); c.fill();
  c.fillStyle=col(1.05); c.beginPath(); c.ellipse(nx,ny,r*.38,r*.24,0,0,TAU); c.fill(); c.fillStyle=col(.3); c.beginPath(); c.ellipse(nx,ny,r*.25,r*.15,0,0,TAU); c.fill();
  c.fillStyle='#9a774a'; c.fillRect(nx-r*.2,ny-r*.34,r*.4,r*.34); c.fillStyle='#b8945f'; c.beginPath(); c.ellipse(nx,ny-r*.34,r*.2,r*.13,0,0,TAU); c.fill(); r4Speck(c,nx-r*.18,ny-r*.4,r*.36,r*.36,9,['rgba(40,24,10,.7)','rgba(220,190,140,.5)']); }

function r4Paper(c,x,y,w,h,a){ c.save(); c.translate(x,y); c.rotate(a); const P=[]; const side=(x0,y0,x1,y1)=>{ for(let i=0;i<6;i++){ const u=i/6,j=i?rnd(-.7,.7):rnd(-1.2,1.2); P.push([x0+(x1-x0)*u+(y1!==y0?j:0),y0+(y1-y0)*u+(x1!==x0?j:0)]); } };
  side(-w/2,-h/2,w/2,-h/2); side(w/2,-h/2,w/2,h/2); side(w/2,h/2,-w/2,h/2); side(-w/2,h/2,-w/2,-h/2);
  c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=1.6*K; c.shadowOffsetX=.8*K; c.shadowOffsetY=1.2*K; c.fillStyle='#bfab80'; r4Poly(c,P); c.fill(); c.restore(); c.save(); r4Poly(c,P); c.clip();
  for(let i=0;i<6;i++){ const px=rnd(-w/2,w/2),py=rnd(-h/2,h/2),r=rnd(3,8); const g=c.createRadialGradient(px,py,0,px,py,r); g.addColorStop(0,'rgba(112,76,34,.35)'); g.addColorStop(1,'rgba(112,76,34,0)'); c.fillStyle=g; c.fillRect(px-r,py-r,2*r,2*r); }
  const f=c.createLinearGradient(-3,0,3,0); f.addColorStop(0,'rgba(0,0,0,0)'); f.addColorStop(.5,'rgba(60,40,15,.28)'); f.addColorStop(.62,'rgba(255,248,220,.3)'); f.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=f; c.fillRect(-3,-h/2,6,h);
  c.strokeStyle='rgba(48,30,14,.62)'; c.lineWidth=.38; for(let ly=-h/2+2.4;ly<h/2-1.5;ly+=2){ let px=-w/2+2; const end=w/2-rnd(2,7); c.beginPath(); c.moveTo(px,ly); while(px<end){ px+=rnd(.5,1.1); c.lineTo(px,ly+rnd(-.65,.55)); if(R()<.12){ px+=1.2; c.moveTo(px,ly); } } c.stroke(); }
  c.restore(); c.restore(); }

/* ---- tavolo irregolare ---- */
function r4OddTable(c){ const N=11,base=[]; for(let i=0;i<N;i++){ const a=i/N*TAU; base.push([Math.cos(a)*40*rnd(.88,1.08),Math.sin(a)*27*rnd(.86,1.1)]); }
  const P=[]; for(let i=0;i<N;i++){ const a=base[i],b=base[(i+1)%N]; for(let k=0;k<5;k++){ const u=k/5,j=k?rnd(-1.1,1.1):0; P.push([a[0]+(b[0]-a[0])*u+j,a[1]+(b[1]-a[1])*u+j]); } }
  r4Shadow(c,()=>r4Poly(c,P),6,11,8,.58);
  for(const [lx,ly] of [[-27,15],[23,17],[2,22]]){ const g=c.createLinearGradient(lx-3,0,lx+3,0); g.addColorStop(0,'#4a2f17'); g.addColorStop(1,'#180e06'); c.fillStyle=g; r4Poly(c,[[lx-2.8,ly],[lx+2.5,ly],[lx+2,ly+11],[lx-2.2,ly+10]]); c.fill(); }
  r4Side(c,P,2.4,25);
  c.save(); r4Poly(c,P); c.clip(); c.fillStyle='#170c04'; c.fillRect(-48,-34,96,68);
  let y=-33; while(y<33){ const h=rnd(10,15); const Q=[]; for(let i=0;i<=10;i++)Q.push([-48+i*9.6,y+(i%10?rnd(-.7,.7):0)]); for(let i=10;i>=0;i--)Q.push([-48+i*9.6,y+h-.9+(i%10?rnd(-.7,.7):0)]); r4Wood(c,Q,rnd(-.03,.03),31); for(const nx of [-27+rnd(-3,3),25+rnd(-3,3)])r4Nail(c,nx,y+h/2); y+=h; }
  if(WEAR>0){ c.strokeStyle='rgba(70,22,10,.4)'; c.lineWidth=1.3; c.beginPath(); c.ellipse(15,9,6,5.6,.4,.4,5.4); c.stroke(); const g=c.createRadialGradient(-3,10,0,-3,10,12); g.addColorStop(0,'rgba(52,8,6,.55)'); g.addColorStop(1,'rgba(52,8,6,0)'); c.fillStyle=g; c.fillRect(-16,-2,26,24); }
  c.restore();
  c.strokeStyle='rgba(238,208,160,.38)'; c.lineWidth=.9; for(let i=0;i<P.length;i++){ const a=P[i],b=P[(i+1)%P.length]; if(a[0]+a[1]+b[0]+b[1]<4){ c.beginPath(); c.moveTo(a[0]+.5,a[1]+.6); c.lineTo(b[0]+.5,b[1]+.6); c.stroke(); } }
  r4Paper(c,22,5,21,14,.42);
  r4Skull(c,-25,6,.78,-.45);
  r4Bottle(c,-18,-13,5.6,[112,36,30]); r4Bottle(c,-7,5,5.2,[56,82,40]); r4Bottle(c,16,-13,5,[42,70,96]);
  r4Candle(c,2,-9,3.8,8); }

/* ---- tavolo rotto: due monconi inclinati, fibre strappate, schegge ---- */
function r4Half(c,seedOff){ const W=34,H=44; let y=-H/2; const planks=[]; while(y<H/2-1){ let h=rnd(9,13); if(H/2-y-h<7)h=H/2-y; planks.push([y,h-.8,rnd(-1,13)]); y+=h; }
  const outline=(y0,h,end)=>{ const Q=[[-W/2+rnd(-1,1),y0],[-W/2+W*.4,y0+rnd(-.5,.5)],[end-rnd(2,6),y0+rnd(-.3,.5)]]; const n=ri(3,5); for(let i=0;i<=n;i++){ const u=(i+.5)/(n+1); Q.push([end+(i%2?-rnd(3,9):rnd(0,7)),y0+h*u]); } Q.push([end-rnd(3,8),y0+h],[-W/2+W*.45,y0+h+rnd(-.5,.5)],[-W/2+rnd(-1,1),y0+h]); return Q; };
  const O=planks.map(p=>outline(p[0],p[1],p[2]));
  r4Shadow(c,()=>{ c.beginPath(); for(const Q of O){ Q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); } },6,9,7,.62);
  for(const lx of [-W/2+3]){ c.fillStyle='#24150a'; c.fillRect(lx,H/2-3,6,12); c.fillStyle='rgba(200,160,110,.25)'; c.fillRect(lx,H/2-3,1.4,12); }
  O.forEach(Q=>{ r4Side(c,Q,2.2,24); r4Wood(c,Q,rnd(-.04,.04),31);
    // legno chiaro dove si è spezzato
    c.save(); r4Poly(c,Q); c.clip(); const xs=Q.slice(2,-2),ys=xs.map(p=>p[1]),y0=Math.min(...ys),y1=Math.max(...ys),mx=xs.reduce((s,p)=>s+p[0],0)/xs.length;
    for(let i=0;i<24;i++){ const yy=rnd(y0,y1),x1=mx+rnd(-1,8),l=rnd(2,10); c.strokeStyle=R()<.65?`rgba(194,150,98,${rnd(.25,.65)})`:'rgba(30,14,4,.65)'; c.lineWidth=rnd(.3,.9); c.beginPath(); c.moveTo(x1,yy); c.lineTo(x1-l,yy+rnd(-.4,.4)); c.stroke(); } c.restore(); });
  planks.forEach(([y0,h])=>{ r4Nail(c,-W/2+4+rnd(-1,1),y0+h/2+rnd(-1,1)); });
  c.fillStyle='rgba(8,4,1,.0)';
  const g=c.createLinearGradient(-W/2,0,W/2+8,0); g.addColorStop(0,'rgba(255,226,180,.06)'); g.addColorStop(1,'rgba(6,3,0,.42)'); c.save(); c.globalCompositeOperation='source-atop'; c.fillStyle=g; c.fillRect(-W/2-2,-H/2-2,W+14,H+8); c.restore(); }
function r4Splinter(c,x,y,a,l,w){ c.save(); c.translate(x,y); c.rotate(a); const P=[[-l/2,rnd(-w,0)],[-l*.1,-w/2-rnd(0,.5)],[l/2,rnd(-.4,.4)],[l*.05,w/2+rnd(0,.5)],[-l/2+rnd(0,2),rnd(0,w)]];
  c.save(); c.shadowColor='rgba(0,0,0,.65)'; c.shadowBlur=1.4*K; c.shadowOffsetX=1.4*K; c.shadowOffsetY=2*K; c.fillStyle=`hsl(${rnd(24,32)},${rnd(30,44)}%,${rnd(26,46)}%)`; r4Poly(c,P); c.fill(); c.restore();
  c.strokeStyle='rgba(40,20,6,.7)'; c.lineWidth=.35; c.beginPath(); c.moveTo(-l*.4,0); c.lineTo(l*.35,rnd(-.4,.4)); c.stroke(); c.restore(); }
function r4Broken(c){
  for(let i=0;i<38;i++){ c.fillStyle=`rgba(${R()<.5?'176,134,84':'46,28,14'},${rnd(.4,.8)})`; c.beginPath(); c.arc(rnd(-18,18),rnd(-24,28),rnd(.3,1),0,TAU); c.fill(); }
  for(const [dx,dy,rot,sx] of [[-24,-3,-.17,1],[25,6,.24,-1]]){ const tmp=newCanvas(72,72),t=ctxOf(tmp); t.translate(36,36); r4Half(t); c.save(); c.translate(dx,dy); c.rotate(rot); c.scale(sx,1); c.drawImage(tmp,-36,-36,72,72); c.restore(); }
  { c.save(); c.translate(3,25); c.rotate(-.55); r4Shadow(c,()=>c.rect(-13,-2.6,26,5.2),2,4,4,.6); const g=c.createLinearGradient(0,-3,0,3); g.addColorStop(0,'#8a5f36'); g.addColorStop(1,'#2a1809'); c.fillStyle=g; r4Poly(c,[[-13,-2.8],[10,-2.4],[14,-1],[11,.4],[13,2.4],[-13,2.8]]); c.fill(); c.strokeStyle='rgba(20,10,3,.5)'; c.lineWidth=.4; for(let i=-1.5;i<2;i+=1.2){ c.beginPath(); c.moveTo(-12,i); c.lineTo(10,i+rnd(-.5,.5)); c.stroke(); } c.restore(); }
  for(let i=0;i<9;i++)r4Splinter(c,rnd(-11,11),rnd(-24,22),rnd(0,TAU),rnd(5,13),rnd(1.2,2.8)); }

/* ---- lastra di roccia con candela, teschio e sangue ---- */
function r4Rock(c){ const rb=rxBoulder(36,{moss:WEAR===2});
  r4Shadow(c,()=>{c.beginPath();c.ellipse(0,2,34,26,0,0,TAU);},8,11,8,.6);
  c.drawImage(rb.cv,-rb.w/2,-rb.w/2,rb.w,rb.w);
  for(let i=0;i<14;i++){ const a=R()*TAU; rxPut(c,rxPebble(ri(0,9),34,9,42),Math.cos(a)*rnd(34,41),Math.sin(a)*rnd(26,32)+3,rnd(0,TAU),rnd(.2,.65)); }
  // sangue rappreso
  const blot=(x,y,r,al)=>{ const P=[]; for(let i=0;i<13;i++){ const a=i/13*TAU,d=r*rnd(.6,1.35); P.push([x+Math.cos(a)*d*1.4,y+Math.sin(a)*d*.75]); } c.fillStyle=`rgba(62,6,4,${al})`; r4Blob(c,P); c.fill(); };
  blot(1,12,7,.62); blot(3,13,4,.6); for(let i=0;i<22;i++)blot(1+rnd(-14,14),12+rnd(-8,9),rnd(.3,1.1),.65);
  c.strokeStyle='rgba(62,6,4,.7)'; c.lineCap='round'; c.lineWidth=1.5; c.beginPath(); c.moveTo(5,15); c.quadraticCurveTo(6,21,4.5,27); c.stroke();
  r4Skull(c,13,-1,.92,.5);
  r4Candle(c,-13,-14,4.2,9); }

for(const [key,fn] of [['tavolo_irregolare',r4OddTable],['tavolo_rotto',r4Broken],['roccia_candela',r4Rock]]){ const d=OBJ[key]; const s=d._sc||1; d.draw=(c,o)=>{ c.scale(s,s); c.shadowColor='transparent'; fn(c,o); }; d.ext=()=>[60*s,48*s]; }

/* bozza: gli oggetti ingranditi e alla misura vera sulla griglia */
function board_oggetti1(){ const k=2; const W=720,H=460; const cv=document.createElement('canvas'); cv.width=W*k; cv.height=H*k; const c=cv.getContext('2d'); c.scale(k,k);
  WEAR=1; K=k; initTextures(); GL.shadows=true; SNOWENV=LAVAENV=false; R=mulberry(3);
  const floor=bake(W,H,(x,y)=>{ const [f1,f2,id]=worley(x+(fbm(x*.028,y*.028,4,611)-.5)*34,y+(fbm(x*.028+5,y*.028,4,612)-.5)*34,47); return clamp(.12+clamp((f2-f1-2.4)/7)*.5+(fbm(x*.09,y*.09,4,616)-.45)*.55+(id-.5)*.12); },
    (x,y)=>{ const [f1,f2,id]=worley(x+(fbm(x*.028,y*.028,4,611)-.5)*34,y+(fbm(x*.028+5,y*.028,4,612)-.5)*34,47); let col=rxC([86,80,72],[140,130,114],clamp(fbm(x*.02,y*.02,4,618)*1.8-.4+(id-.5)*.8)); const g=(vnoise(x*1.4,y*1.4,620)-.5)*30; col=[col[0]+g,col[1]+g,col[2]+g]; if(f2-f1<2.4)col=[52,44,32]; return col; },1.35);
  c.drawImage(floor,0,0,W,H);
  const label=(t,x,y)=>{ c.font='bold 13px sans-serif'; c.textAlign='center'; c.fillStyle='rgba(0,0,0,.7)'; const w=c.measureText(t).width; c.fillRect(x-w/2-6,y-13,w+12,18); c.fillStyle='#f0e8d4'; c.fillText(t,x,y); };
  const L=[['tavolo_irregolare','Tavolo irregolare',7],['tavolo_rotto','Tavolo rotto',12],['roccia_candela','Roccia con candela e teschio',21]];
  L.forEach(([key,name,seed],i)=>{ const sp=getSprite({type:key,seed},8,true); const s=OBJ[key]._sc; const z=2.15/s; c.drawImage(sp.cv,120+i*240-sp.ex*z,150-sp.ey*z,sp.ex*2*z,sp.ey*2*z); label(name,120+i*240,28); });
  c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=.8; for(let x=0;x<=W;x+=48){c.beginPath();c.moveTo(x,288);c.lineTo(x,H);c.stroke();} for(let y=288;y<=H;y+=48){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke();}
  L.forEach(([key,name,seed],i)=>{ const sp=getSprite({type:key,seed},k*2,true); c.drawImage(sp.cv,120+i*240-sp.ex,360-sp.ey,sp.ex*2,sp.ey*2); });
  label('Alla misura vera sulla griglia',360,452);
  return cv.toDataURL(); }
