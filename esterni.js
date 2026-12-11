/* Terreni degli esterni: rive in rilievo sopra l'acqua natura, e tavole con tutti i tipi */
const drawWater22=drawWater;
function shore23(c,W,H,feats){ 
  const wm=newCanvas(W,H),wc=ctxOf(wm); for(const f of feats)paintWater(wc,f,0); const Wd=wm.width,Hd=wm.height,A=alphaOf(blurred(wm,5));
  const M=new Uint8Array(Wd*Hd); for(let j=0;j<Hd;j++){ const y=j/K; for(let i=0;i<Wd;i++){ const q=A[j*Wd+i]; if(q>.02&&(q>.98||q+(fbm(i/K*.07,y*.07,3,33)-.5)*.5>.5))M[j*Wd+i]=1; } }
  const m=(i,j)=>M[Math.max(0,Math.min(Hd-1,j))*Wd+Math.max(0,Math.min(Wd-1,i))];
  c.drawImage(texture(W,H,(x,y,i,j)=>{ const inW=m(i,j);
      if(inW){ for(let t=1;t<=12;t++){ if(!m(i-Math.round(t*.72*K),j-Math.round(t*K))){ const rock=fbm(x*.14,y*.14,3,760);
              if(t<=4+rock*4){ const g=(vnoise(x*1.2,y*1.2,761)-.5)*26+(fbm(x*.35,y*.35,3,762)-.5)*50; const q=LAVAENV?[48,36,32]:SNOWENV?[118,128,140]:[82,68,48]; const k=1-t*.06; return [(q[0]+g)*k,(q[1]+g)*k,(q[2]+g)*k,255]; }   // parete della riva
              return [4,10,10,(1-t/13)*190]; } }
          return [0,0,0,0]; }
      const d=Math.max(1,Math.round(1.1*K)); if(m(i+d,j)||m(i-d,j)||m(i,j+d)||m(i,j-d))return [18,12,6,150];   // filo scuro sul bordo
      if(m(i-Math.round(2.6*K),j-Math.round(3.4*K)))return [255,240,205,70];                                   // ciglio illuminato
      return [0,0,0,0]; }),0,0,W,H); }
/* si disegna su un foglio più largo, così le rive non si sfrangiano al bordo della mappa */
drawWater=function(c,W,H,feats,murky){ if(!feats.length)return; const p=48, t=newCanvas(W+2*p,H+2*p), x=ctxOf(t); x.drawImage(c.canvas,p,p,W,H);
  const F=feats.map(f=>({...f,poly:f.poly.map((q,i)=>[q[0]+p,q[1]+p])})); drawWater22(x,W+2*p,H+2*p,F,murky); shore23(x,W+2*p,H+2*p,F); c.drawImage(t,-p,-p,W+2*p,H+2*p); };
/* quadrettatura leggibile anche su erba e in stampa: riga scura con un filo chiaro accanto */
function gridOut(c,W,H){ c.save(); for(const [off,col,lw] of [[0,'rgba(8,6,2,.48)',1.1],[1.05,'rgba(255,244,214,.16)',.75]]){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); for(let x=S;x<W;x+=S){ c.moveTo(x+off,0); c.lineTo(x+off,H); } for(let y=S;y<H;y+=S){ c.moveTo(0,y+off); c.lineTo(W,y+off); } c.stroke(); } c.restore(); }
/* stalagmiti: coni a punta con le colature, non più un sasso */
r6Set('stalagmite',(c,o)=>{ const pr=R; R=mulberry(o.seed||4); const P=[[-3,-2,13,34]]; for(let i=0,n=ri(3,4);i<n;i++){ const a=i/n*TAU+rnd(-.4,.4),d=rnd(12,17); P.push([Math.cos(a)*d,Math.sin(a)*d,rnd(5,8.5),rnd(12,22)]); } const s0=ri(1,900);
  const at=(x,y)=>{ let best=null; for(const [px,py,r,h] of P){ const a=Math.atan2(y-py,x-px), rr=r*(1+(fbm(a*2.6+px,s0,3,770)-.5)*.5); const d=Math.hypot(x-px,y-py)/rr; if(d<1){ let z=h*Math.pow(1-d,1.15)+2.5*(1-d*d); z+=(fbm(x*.22,y*.22,4,771)-.5)*r*.55*d+Math.sin(z*1.25+fbm(x*.2,y*.2,2,772)*3)*.45; if(!best||z>best[0])best=[z,d,h]; } } return best; };
  r4Shadow(c,()=>{ c.beginPath(); for(const [px,py,r] of P){ c.moveTo(px+r,py); c.arc(px,py,r,0,TAU); } },7,10,4,.55);
  const img=r4Relief(60,60,Math.min(8,K*2.4),(x,y)=>{ const b=at(x,y); return b?b[0]:null; },(x,y,z,g)=>{ const b=at(x,y)||[0,1,1]; let col=rxC([92,80,66],[206,192,164],clamp((1-b[1])*.85+(fbm(x*.12,y*.12,4,773+s0)-.5)*.8)); col=rxC(col,[122,84,56],rxSm(.55,.7,fbm(x*.09+9,y*.09,3,774))*.6); const n=(g-.5)*30+(fbm(x*.5,y*.5,3,775)-.5)*30; return [col[0]+n,col[1]+n,col[2]+n]; });
  c.drawImage(img,-30,-30,60,60); R=pr; },16);
