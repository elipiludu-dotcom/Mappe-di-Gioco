/* Corpi: campo di altezze continuo (anatomia, pieghe, ombre proprie) */
const cap=(m,g,ax,ay,az,ar,bx,by,bz,br,o={})=>({t:0,m,g,ax,ay,az,ar,bx,by,bz,br,fl:1,...o});
const ell=(m,g,x,y,z,rx,ry,rz,a=0,o={})=>({t:1,m,g,x,y,z,rx,ry,rz,a,...o});
const chain=(m,g,pts,o={})=>pts.slice(1).map((p,i)=>{ const q=pts[i]; return cap(m,g,q[0],q[1],q[2],q[3],p[0],p[1],p[2],p[3],o); });
const R14M={ skin:{c:[158,130,110],v:[128,100,92],n:12,spec:.12}, dead:{c:[150,138,118],v:[112,102,98],n:12,spec:.08}, hair:{c:[52,34,20],v:[24,14,8],n:34,hair:1,spec:.18},
  shirt:{c:[132,120,96],v:[96,84,62],n:20,weave:1}, jerkin:{c:[88,56,34],v:[50,30,18],n:22,spec:.2}, hose:{c:[62,62,60],v:[38,36,34],n:20,weave:1}, boot:{c:[62,40,24],v:[30,18,10],n:22,spec:.28}, sole:{c:[34,22,14],v:[20,12,8],n:14},
  belt:{c:[48,30,16],v:[24,14,8],n:20,spec:.25}, iron:{c:[128,126,120],v:[78,64,48],n:30,spec:.7}, bone:{c:[196,178,138],v:[128,102,66],n:26,spec:.14,pit:1}, hole:{c:[28,20,12],v:[14,10,6],n:10}, tooth:{c:[190,176,142],v:[120,98,66],n:18},
  linen:{c:[176,166,140],v:[128,112,82],n:20,weave:1}, rag:{c:[72,68,52],v:[40,34,22],n:34,weave:1}, lip:{c:[128,94,88],v:[100,74,72],n:10} };
/* ritorna {h,mi} su griglia: ogni gruppo fonde le sue forme, i gruppi si sovrappongono */
function r14Field(parts,x0,y0,w,h,res,seed){ const W=Math.ceil(w*res),H=Math.ceil(h*res),N=W*H; const Z=new Float32Array(N).fill(-1),M=new Array(N);
  const groups=new Map(); for(const p of parts){ if(!groups.has(p.g))groups.set(p.g,[]); groups.get(p.g).push(p); }
  const acc=new Float32Array(N),top=new Float32Array(N),who=new Array(N);
  for(const [g,list] of groups){ acc.fill(0); top.fill(-1); const S_=1/(list[0].k||g.endsWith('!')?.01:.7); const neg=[];
    for(const p of list){ if(p.neg){ neg.push(p); continue; }
      let bx0,by0,bx1,by1; if(p.t===0){ const r=Math.max(p.ar,p.br)+1; bx0=Math.min(p.ax,p.bx)-r; bx1=Math.max(p.ax,p.bx)+r; by0=Math.min(p.ay,p.by)-r; by1=Math.max(p.ay,p.by)+r; } else { const r=Math.max(p.rx,p.ry)+1; bx0=p.x-r; bx1=p.x+r; by0=p.y-r; by1=p.y+r; }
      const i0=Math.max(0,((bx0-x0)*res)|0),i1=Math.min(W-1,Math.ceil((bx1-x0)*res)),j0=Math.max(0,((by0-y0)*res)|0),j1=Math.min(H-1,Math.ceil((by1-y0)*res));
      const ca=Math.cos(p.a||0),sa=Math.sin(p.a||0); let vx=0,vy=0,len=1; if(p.t===0){ vx=p.bx-p.ax; vy=p.by-p.ay; len=Math.hypot(vx,vy)||1; }
      for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ const x=x0+i/res,y=y0+j/res; let z;
          if(p.t===0){ const t=clamp(((x-p.ax)*vx+(y-p.ay)*vy)/(len*len)),r=p.ar+(p.br-p.ar)*t,dx=x-p.ax-vx*t,dy=y-p.ay-vy*t,d2=dx*dx+dy*dy; if(d2>=r*r)continue; z=p.az+(p.bz-p.az)*t+Math.sqrt(r*r-d2)*p.fl;
            if(p.fold){ const al=t*len,ac=(dx*-vy+dy*vx)/len,joint=.35+.65*Math.max(Math.abs(t-.5)*2,0); const n=fbm(al*.55+seed,ac*.16+p.ax,3,seed+3),m=fbm(al*.18+ac*.2,ac*.3-al*.12,3,seed+9); z+=((1-Math.abs(n*2-1))**3*1.5*joint+(m-.5)*1.4-.5)*p.fold*Math.min(1,(r-Math.sqrt(d2))/.9); } }
          else { const u=(x-p.x)*ca+(y-p.y)*sa,v=-(x-p.x)*sa+(y-p.y)*ca,q=(u/p.rx)**2+(v/p.ry)**2; if(q>=1)continue; z=p.z+Math.sqrt(1-q)*p.rz; if(p.fold){ const n=fbm(u*.45+seed,v*.2,3,seed+5); z+=((1-Math.abs(n*2-1))**3*1.3-.5)*p.fold*(1-q); } }
          const k=j*W+i; if(z<0)z=0; if(top[k]<0){ acc[k]=z; } else { const h=Math.max(0,.4-Math.abs(acc[k]-z)); acc[k]=Math.max(acc[k],z)+h*h/1.6; } if(z>top[k]){ top[k]=z; who[k]=p.m; } } }
    for(let k=0;k<N;k++){ if(top[k]<0)continue; let z=acc[k]; const x=x0+(k%W)/res,y=y0+((k/W)|0)/res; let m=who[k];
        for(const p of neg){ const ca=Math.cos(p.a||0),sa=Math.sin(p.a||0),u=(x-p.x)*ca+(y-p.y)*sa,v=-(x-p.x)*sa+(y-p.y)*ca,q=(u/p.rx)**2+(v/p.ry)**2; if(q<1){ z-=p.rz*(p.m==='hole'?Math.sqrt(1-q):(1-q)*(1-q)); if(p.m&&q<.8)m=p.m; } }
        if(z>=Z[k]){ Z[k]=z; M[k]=m; } } }
  return {Z,M,W,H,res,x0,y0,w,h}; }
function r14Paint(F,seed,o={}){ const {Z,M,W,H,res}=F; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const cx=cv.getContext('2d'); const img=cx.createImageData(W,H),D=img.data;
  /* sfocatura per l'occlusione ambientale */
  const B=new Float32Array(W*H),T=new Float32Array(W*H),rad=Math.max(2,Math.round(res*1.5));
  for(let j=0;j<H;j++){ let s=0; for(let i=-rad;i<W+rad;i++){ if(i+rad<W)s+=Math.max(0,Z[j*W+i+rad]); if(i-rad-1>=0)s-=Math.max(0,Z[j*W+i-rad-1]); if(i>=0&&i<W)T[j*W+i]=s/(2*rad+1); } }
  for(let i=0;i<W;i++){ let s=0; for(let j=-rad;j<H+rad;j++){ if(j+rad<H)s+=T[(j+rad)*W+i]; if(j-rad-1>=0)s-=T[(j-rad-1)*W+i]; if(j>=0&&j<H)B[j*W+i]=s/(2*rad+1); } }
  const L=[-.52,-.62,.59]; const zAt=(i,j,def)=>{ if(i<0||j<0||i>=W||j>=H)return def; const z=Z[j*W+i]; return z<0?Math.max(0,def-1.2):z; };
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const k=j*W+i,z=Z[k]; if(z<0)continue; const m=R14M[M[k]]||R14M.shirt; const x=F.x0+i/res,y=F.y0+j/res;
      const d=Math.max(1,res*.18|0); let gx=(zAt(i+d,j,z)-zAt(i-d,j,z))*res/(2*d),gy=(zAt(i,j+d,z)-zAt(i,j-d,z))*res/(2*d);
      let streak=0; const il=1/Math.hypot(gx,gy,1); const dot=(-gx*L[0]-gy*L[1]+L[2])*il;
      let sh=1; for(let s=1;s<=9;s++){ const dd=s*.75,ii=(i+L[0]*dd*res*1.3)|0,jj=(j+L[1]*dd*res*1.3)|0; if(ii<0||jj<0||ii>=W||jj>=H)break; if(Z[jj*W+ii]>z+dd*1.05+.25){ sh=.62; break; } }
      const ao=clamp(1-(B[k]-z)*.17,.45,1.08);
      const t=clamp(fbm(x*.13+3,y*.13,4,seed+(M[k].length*7))*2.2-.6); const col=rxC(m.c,m.v,t);
      const g=(vnoise(x*4.1,y*4.1,seed+2)-.5)*m.n+(m.weave?((((x*3.2)|0)+((y*3.2)|0))&1?5:-5):0);
      const dirt=rxSm(.55,.78,fbm(x*.17+40,y*.17,4,seed+12))*(o.dirt??.35); const pit=m.pit&&vnoise(x*2.2,y*2.2,seed+4)>.76?-34:0;
      const light=(.34+.92*Math.max(0,dot)*sh)*ao; const spec=(m.spec||0)*Math.pow(Math.max(0,dot),14)*190*sh;
      for(let q=0;q<3;q++){ let v=col[q]*(1-dirt)+[66,50,32][q]*dirt; D[k*4+q]=clamp((v+g+pit+streak*[1,.75,.5][q])*light+spec,0,255); }
      D[k*4+3]=255; }
  cx.putImageData(img,0,0);
  if(o.crown){ const [hx,hy]=o.crown; const px=[]; for(let j=0;j<H;j+=2)for(let i=0;i<W;i+=2)if(Z[j*W+i]>=0&&M[j*W+i]==='hair')px.push([i,j]);
    cx.lineCap='round'; const n=Math.min(1500,px.length); for(let q=0;q<n;q++){ const [i,j]=px[(R()*px.length)|0]; const x=F.x0+i/res,y=F.y0+j/res; const a=Math.atan2(y-hy,x-hx)+(fbm(x*.3,y*.3,2,seed+9)-.5)*2.2+.35; const len=rnd(.6,1.4)*res,lit=(x-hx)+(y-hy)<0;
        cx.strokeStyle=R()<(lit?.2:.05)?`rgba(${rnd(84,112)|0},${rnd(58,78)|0},${rnd(36,48)|0},.5)`:`rgba(${rnd(14,48)|0},${rnd(8,30)|0},${rnd(4,16)|0},.8)`; cx.lineWidth=res*rnd(.1,.24); cx.beginPath(); cx.moveTo(i,j); cx.quadraticCurveTo(i+Math.cos(a)*len*.5+rnd(-3,3),j+Math.sin(a)*len*.5+rnd(-3,3),i+Math.cos(a+.3)*len,j+Math.sin(a+.3)*len); cx.stroke(); } }
  return cv; }
function r14Draw(c,parts,o={}){ const seed=ri(1,500),res=Math.min(14,Math.max(6,K*2.2)); const F=r14Field(parts,-40,-46,80,92,res,seed); const cv=r14Paint(F,seed,o);
  c.save(); c.shadowColor='rgba(0,0,0,.62)'; c.shadowBlur=3.5*K; c.shadowOffsetX=2.4*K; c.shadowOffsetY=3.4*K; c.drawImage(cv,F.x0,F.y0,F.W/F.res,F.H/F.res); c.restore(); }

/* mano con dita a due falangi. a = direzione delle dita, curl = chiusura */
function r14Hand(m,g,x,y,z,a,side=1,curl=.35){ const P=[],f=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v*side,y+Math.sin(a)*u+Math.cos(a)*v*side];
  const [px,py]=f(.4,0); P.push(ell(m,g,px,py,z,2.3,1.9,1.3,a));
  [[-1.3,3,-.12],[-.44,3.4,-.03],[.45,3.3,.05],[1.3,2.6,.15]].forEach(([v,l,sp],i)=>{ const A=f(1.6,v),B=f(1.6+l*.55,v+sp*l*.6),C=f(1.6+l*(1-curl*.35),v+sp*l+curl*(.5+i*.15)); P.push(...chain(m,g,[[A[0],A[1],z+.15,.6],[B[0],B[1],z+.2,.52],[C[0],C[1],z-curl*.7,.46]])); });
  const A=f(-.2,1.4),B=f(.9,2.5),C=f(2,2.8); P.push(...chain(m,g,[[A[0],A[1],z+.1,.9],[B[0],B[1],z,.68],[C[0],C[1],z-.3,.5]])); return P; }
/* testa vista di fronte (supino). a = rotazione; dir mento verso +y locale */
function r14Face(m,x,y,z,a){ const f=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v]; const E=(mm,g,u,v,zz,rx,ry,rz,o)=>{ const [X,Y]=f(u,v); return ell(mm,g,X,Y,zz,rx,ry,rz,a,o); };
  const C=(mm,g,u0,v0,z0,r0,u1,v1,z1,r1)=>{ const A=f(u0,v0),B=f(u1,v1); return cap(mm,g,A[0],A[1],z0,r0,B[0],B[1],z1,r1); };
  const neg=(u,v,rx,ry,rz,mm)=>{ const [X,Y]=f(u,v); return {neg:true,g:'viso',x:X,y:Y,rx,ry,rz,a,m:mm}; };
  return [ E('hair','chioma',0,-1.6,z-1.5,5.2,5.6,4.2), E('hair','chioma',-3.4,.2,z-2.2,2.8,4.6,2.6), E('hair','chioma',3.2,-.8,z-2,2.6,4.4,2.8),
    E(m,'viso',0,-.2,z,3.7,4.7,4.2), E(m,'viso',0,2.3,z,2.8,3,3.4), C(m,'viso',-2,-.9,z+3.2,.8,2,-.9,z+3.2,.8), C(m,'viso',0,-.9,z+3.4,.45,0,1.2,z+3.7,.62), E(m,'viso',0,3.9,z+1.2,1.4,1.1,2),
    neg(-1.5,-.1,1.35,1,.5), neg(1.5,-.1,1.35,1,.5), neg(0,2.75,1.5,.28,.7,'lip'), neg(0,2.2,.5,.5,.35),
    E('lip','labbra',0,2.45,z+2.9,1.15,.34,.55), E('lip','labbra',0,3.1,z+2.8,.95,.34,.5),
    E(m,'orecchio',-3.6,.5,z+.6,.45,.9,.8), E('hair','ciocca',-3.9,-.4,z+1.4,1.5,2.8,1.8), E('hair','ciocca2',3.7,.6,z+1.4,1.7,3.4,1.9),
    E('hair','fronte',0,-4.2,z+2.2,3.9,2,2.6), E('hair','fronte',-2.9,-2.8,z+2,1.7,2.2,2.2), E('hair','fronte',2.8,-3.1,z+2,1.8,1.9,2.2) ]; }
function r14Lines(c,x,y,a,L){ c.save(); c.translate(x,y); c.rotate(a); c.lineCap='round'; for(const [col,lw,p] of L){ c.strokeStyle=col; c.lineWidth=lw; c.beginPath(); c.moveTo(p[0],p[1]); c.quadraticCurveTo(p[2],p[3],p[4],p[5]); c.stroke(); } c.restore(); }
const r14Eyes=(c,x,y,a)=>0&&r14Lines(c,x,y,a,[['rgba(46,22,14,.85)',.32,[-2.35,.1,-1.55,.65,-.8,.15]],['rgba(46,22,14,.85)',.32,[.8,.15,1.55,.65,2.35,.1]],['rgba(50,30,16,.75)',.45,[-2.5,-1.1,-1.6,-1.65,-.6,-1.15]],['rgba(50,30,16,.75)',.45,[.6,-1.15,1.6,-1.65,2.5,-1.1]],['rgba(70,30,24,.8)',.22,[-1.1,2.75,0,2.9,1.1,2.75]],['rgba(60,34,20,.6)',.25,[-.55,1.75,-.25,2,-.1,1.7]],['rgba(60,34,20,.6)',.25,[.1,1.7,.25,2,.55,1.75]]]);
/* stivale: gambale, collo del piede e punta */
function r14Boot(g,ax,ay,az,bx,by,tx,ty){ return [ cap('boot',g,ax,ay,az,2.9,bx,by,az,2.35,{fold:.7}), ...chain('boot',g+'p',[[bx,by,az-.4,2.35],[(bx+tx)/2,(by+ty)/2,az-.3,2.5],[tx,ty,az-.6,1.9]]), cap('belt',g+'r',ax-.1,ay-.1,az+.5,3.05,ax+(bx-ax)*.14,ay+(by-ay)*.14,az+.5,3) ]; }

/* ---- cadavere supino ---- */
function r14Fresh(c,o={}){ if(o.sangue)r14Blood(c,6,-14,19,16);
  const P=[
    // gambe
    cap('hose','gs',-3.2,3,0,3.9,-7.4,15,0,2.9,{fold:1}), cap('hose','gs',-7.4,15,0,2.9,-8.6,25,-.3,2.1,{fold:1}),
    cap('hose','gd',3.2,3,0,3.9,10.4,12.6,.6,3,{fold:1}), cap('hose','gd',10.4,12.6,.6,3,6.4,23.4,0,2.2,{fold:1}),
    ...r14Boot('ss',-8.3,21.5,0,-9.2,29.5,-11.4,33.5), ...r14Boot('sd',7,20.4,0,5,28,5.8,32.6),
    // camicia: spalle e braccia
    cap('shirt','busto',-6.6,-16.4,0,3.6,6.6,-16.4,0,3.6,{fold:.8}), cap('shirt','busto',0,-16,0,6,0,-3,0,4.8,{fl:.85,fold:.9}), cap('shirt','busto',0,-4,0,4.8,0,-.6,0,5,{fl:.8,fold:.8}),
    cap('shirt','bs',-7.6,-16,.6,3.1,-13.6,-7.6,0,2.4,{fold:1.1}), cap('shirt','bs',-13.6,-7.6,0,2.5,-8.2,-3.4,3.6,1.75,{fold:1.1}),
    cap('shirt','bd',7.6,-16,.4,3.1,15,-20.6,0,2.4,{fold:1.1}), cap('shirt','bd',15,-20.6,0,2.5,13.6,-29,0,1.65,{fold:1.1}),
    // farsetto di cuoio aperto sul petto
    ...[-1,1].flatMap(s=>[cap('jerkin','f'+s,s*4,-16.6,1.3,3.7,s*3,-5,1,3.2,{fl:.8,fold:.45}),cap('jerkin','f'+s,s*3,-5,1,3.2,s*3.4,3.6,.8,3.2,{fl:.8,fold:.45})]),
    cap('belt','cintura',-5.4,1.2,2.2,1.5,5.4,1.2,2.2,1.5), ell('iron','fibbia',.2,1.3,3.2,1.3,1.4,.5),
    cap('jerkin','falda1',-3.6,3,.6,2.6,-4.8,6.8,.1,2.1,{fl:.5,fold:.6}), cap('jerkin','falda2',3.6,3,.6,2.6,5.2,6.4,.1,2.1,{fl:.5,fold:.6}), cap('hose','bacino',-2.8,3.2,.5,4,2.8,3.2,.5,4,{fold:.5}),
    // collo, testa
    cap('skin','collo',0,-19,1.4,2.1,.7,-22.4,1.8,2), ...r14Face('skin',1.4,-26,1.2,.3),
    ...r14Hand('skin','ms',-6.4,-2.2,4.6,.62,1,.45), ...r14Hand('skin','md',13.4,-31,.6,-1.75,-1,.55) ];
  r14Draw(c,P,{crown:[.6,-28.5]}); r14Lines(c,1.4,-26,.3,[['rgba(46,22,14,.55)',.28,[-2.2,.1,-1.55,.5,-.9,.15]],['rgba(46,22,14,.55)',.28,[.9,.15,1.55,.5,2.2,.1]],['rgba(50,30,16,.45)',.4,[-2.4,-1.1,-1.6,-1.55,-.7,-1.15]],['rgba(50,30,16,.45)',.4,[.7,-1.15,1.6,-1.55,2.4,-1.1]],['rgba(70,36,30,.55)',.2,[-1,2.75,0,2.88,1,2.75]]]); r4Speck(c,-1,-23.6,5,3,26,['rgba(60,40,28,.4)','rgba(60,40,28,.25)']);
  r14Lines(c,0,0,0,[['rgba(20,12,6,.7)',.35,[-.4,-17,.3,-9,-.1,-2]],['rgba(150,130,96,.8)',.3,[-1.4,-13.6,0,-12.8,1.4,-12.4]],['rgba(150,130,96,.8)',.3,[-1.3,-11.4,0,-10.8,1.3,-9.8]],['rgba(150,130,96,.8)',.3,[1.4,-13.8,0,-12,-1.3,-11.6]]]);
  if(o.sangue){ r7Stain(c,2.6,-10,4.6,'92,8,6',.92); r7Stain(c,1.4,-8,2.6,'60,2,2',.95); r7Stain(c,-5.4,-3,3,'92,8,6',.55); } }

/* ---- accasciato sul fianco ---- */
function r14Side(c,o={}){ if(o.sangue)r14Blood(c,-9,-19,17,13);
  const face=[ ell('hair','chioma',-3.2,-24.4,.4,5,5.2,4.6,-.5), ell('hair','chioma',-1.4,-21.6,0,3.4,3.8,3,-.5),
    ell('dead','viso',-6.4,-23,1.4,3.4,4,3.6,-.9), ell('dead','viso',-7.8,-21.2,1.2,2.6,2.8,3,-.9), cap('dead','viso',-8.6,-23.8,3.2,.75,-10.4,-22.4,3,.55), ell('dead','viso',-9.4,-19.4,1.6,1.5,1.3,2,0),
    {neg:true,g:'viso',x:-8.2,y:-23.2,rx:1.1,ry:.7,rz:1,a:-.7}, ell('lip','labbra',-9.7,-21,3.2,.85,.4,.5,-.8),
    ell('dead','orecchio',-4,-23.4,4.6,1.1,1.8,1,-.7), {neg:true,g:'orecchio',x:-4,y:-23.4,rx:.5,ry:.9,rz:.7,a:-.7},
    ell('hair','fronte',-4.4,-26.6,3,3.8,2.2,2.4,-.55), ell('hair','fronte',-2.2,-24.2,3.6,2.2,3,2,-.4) ];
  const P=[
    cap('hose','g1',2,5,0,4.2,-12.4,9.6,0,3.1,{fold:1}), cap('hose','g1',-12.4,9.6,0,3,-4.6,20.6,-.4,2.1,{fold:1}), ...r14Boot('s1',-6.6,17.8,0,-2,24.4,-3.6,29),
    cap('shirt','busto',-1.6,-15,1,5.6,3.6,-6,1,5,{fold:1}), cap('shirt','busto',3.6,-6,1,5,3,5,1,5.4,{fold:1}),
    cap('jerkin','farsetto',-.6,-15.4,3,5,5,-6,3.4,4.2,{fl:.85,fold:.5}), cap('jerkin','farsetto',5,-6,3.4,4.2,4.2,4,3,4.4,{fl:.85,fold:.5}),
    cap('belt','cintura',-1.6,3.6,6.4,1.3,8,1.2,6.4,1.3),
    cap('hose','g2',4.4,5,4,4.4,-9.6,0,5,3.2,{fold:1}), cap('hose','g2',-9.6,0,5,3.1,-8.4,13,3,2.2,{fold:1}), ...r14Boot('s2',-8.7,10,3,-7.8,17.4,-11.4,20.6),
    cap('shirt','sotto',-4,-15,0,3,-13,-9.6,-.5,2.2,{fold:1}), cap('shirt','sotto',-13,-9.6,-.5,2.2,-18,-13.4,-.5,1.6,{fold:1}),
    cap('dead','collo',-2.8,-18.4,2,2.2,-4.8,-21,2,2), ...face,
    cap('shirt','sopra',2.6,-13.4,7,3.4,-3,-3.4,9,2.5,{fold:1.2}), cap('shirt','sopra',-3,-3.4,9,2.5,-12,-8.6,6,1.65,{fold:1.2}),
    ...r14Hand('dead','mb',-19.6,-14.4,-.2,-2.3,1,.7), ...r14Hand('dead','ma',-13.8,-9.8,5.6,-2.7,-1,.6) ];
  r14Draw(c,P,{crown:[-2.6,-25.4]});
  r14Lines(c,0,0,0,[['rgba(46,26,18,.7)',.3,[-8.9,-23,-8.1,-23.1,-7.5,-23.8]],['rgba(56,36,22,.5)',.35,[-9.4,-24,-8.4,-24.6,-7,-25]],['rgba(70,36,28,.6)',.22,[-10.2,-21.5,-9.5,-21.1,-9,-20.4]]]); }

/* ---- sangue: pozza scura e lucida, bordo irregolare ---- */
function r14Blood(c,x,y,rx,ry){ const s0=ri(1,500),res=6,W=Math.ceil(rx*3*res),H=Math.ceil(ry*3*res); const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const cx=cv.getContext('2d'),img=cx.createImageData(W,H),D=img.data;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const u=(i/res-rx*1.5)/rx,v=(j/res-ry*1.5)/ry; const d=Math.hypot(u,v)+(fbm(u*2.2+s0,v*2.2,4,s0)-.5)*.9; if(d>1)continue; const k=(j*W+i)*4,e=1-d; const sp=Math.max(0,1-Math.hypot(u+.45,v+.4)*2.4); const n=(fbm(u*5,v*5,3,s0+1)-.5)*16;
      D[k]=(e<.08?74:52)+n+sp*sp*90; D[k+1]=5+sp*sp*55; D[k+2]=4+sp*sp*52; D[k+3]=e<.04?150:236; }
  cx.putImageData(img,0,0); c.drawImage(cv,x-rx*1.5,y-ry*1.5,W/res,H/res);
  for(let i=0;i<22;i++){ const a=rnd(0,TAU),d=rnd(.9,1.35); c.fillStyle=`rgba(60,6,4,${rnd(.55,.9)})`; c.beginPath(); c.ellipse(x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,rnd(.3,1.1),rnd(.3,.7),a,0,TAU); c.fill(); } }

/* ---- scheletro ---- */
function r14Skeleton(c){ r7Stain(c,0,-2,33,'40,28,14',.75); r7Stain(c,1,2,20,'30,20,10',.6);
  const rags=[]; const rag=(x,y,w,h,a)=>{ r13Sh(c,1,1.6,1.6,.45,()=>{ c.save(); c.translate(x,y); c.rotate(a); const P=[]; for(let i=0;i<26;i++){ const t=i/26*TAU,k=rnd(.55,1.12); P.push([Math.cos(t)*w*k,Math.sin(t)*h*k]); } c.fillStyle='#474232'; r4Poly(c,P); c.fill(); r4Poly(c,P); c.clip(); r4Speck(c,-w,-h,w*2,h*2,260,['rgba(18,14,6,.7)','rgba(130,120,88,.35)','rgba(70,62,40,.8)']); for(let i=0;i<9;i++){ c.strokeStyle=i%2?'rgba(10,8,2,.55)':'rgba(150,140,104,.3)'; c.lineWidth=.9; const px=rnd(-w,w); c.beginPath(); c.moveTo(px,-h); c.quadraticCurveTo(px+rnd(-5,5),0,px+rnd(-6,6),h); c.stroke(); } c.restore(); }); };
  rag(-5,-9,8,11,.25); rag(6,-4,6,9,-.35); rag(-2,10,10,5,.1);
  const B=(g,a,b,z,r,e1=1.75,e2=1.6)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy),nx=-dy/l*r*.6,ny=dx/l*r*.6;
    return [cap('bone',g,a[0],a[1],z,r*1.05,b[0],b[1],z,r*.92), ell('bone',g,a[0]+nx,a[1]+ny,z,r*e1,r*e1*.85,r*1.4,Math.atan2(dy,dx)), ell('bone',g,a[0]-nx,a[1]-ny,z,r*e1*.8,r*e1*.8,r*1.2), ell('bone',g,b[0]+nx*.8,b[1]+ny*.8,z,r*e2,r*e2*.8,r*1.25,Math.atan2(dy,dx)), ell('bone',g,b[0]-nx*.8,b[1]-ny*.8,z,r*e2*.85,r*e2*.8,r*1.2)]; };
  const P=[...B('fs',[-4.6,6.5],[-8.4,18],0,1.05),...B('ts',[-8.5,19.6],[-9.4,30.6],0,.88),cap('bone','ps',-10.4,20,0,.4,-10.6,30,0,.35),
    ...B('fd',[4.8,6.6],[10.4,16.6],0,1.05),...B('td',[10.2,18.4],[7,29],0,.88),cap('bone','pd',11.9,19,0,.4,8.6,28.8,0,.35),
    ...B('os',[-9,-15.6],[-13.4,-6.6],0,.85),...B('as',[-13.8,-5.4],[-15,3],0,.5,1.7,1.7),cap('bone','as2',-12.6,-5,0,.42,-13.6,3.2,0,.38),
    ...B('od',[9,-15.6],[15.6,-20],0,.85),...B('ad',[16.2,-21],[14.4,-29],0,.5,1.7,1.7),cap('bone','ad2',17.6,-20.4,0,.4,15.8,-29.4,0,.36),
    ell('bone','rotula',-8.6,18.8,1.2,1.1,1.2,1), ell('bone','rotula2',10.6,17.4,1.2,1.1,1.2,1)];
  for(let i=0;i<17;i++){ const y=-18.6+i*1.28+(i>12?.5:0),x=Math.sin(i*.22)*.5; P.push(ell('bone','v'+i,x,y,0,1.45+i*.02,.68,1.5), ell('bone','vs'+i,x,y,1,.55,.6,1.1), cap('bone','vl'+i,x-2,y+.15,0,.32,x+2,y+.15,0,.32)); }
  for(let i=0;i<9;i++){ const y=-16.4+i*1.55,w=[4.6,6.2,7.1,7.7,8,7.9,7.5,6.6,5.4][i],drop=1.3+i*.26;
    for(const s of [-1,1]){ const pts=[[s*1.2,y,0,.5],[s*w*.62,y-.8,1.4,.52],[s*w,y+.7,2,.5],[s*w*.94,y+drop+.7,2.5,.46]]; if(i<7)pts.push([s*(w*.55+.4),y+drop+1.5,3,.4],[s*1.1,y+drop+.4+i*.05,3.1,.34]); P.push(...chain('bone','c'+i+s,pts)); } }
  P.push(cap('bone','sterno',0,-16,3.2,1.05,0,-10,3.4,.9,{fl:.6}), cap('bone','sterno',0,-10,3.4,.8,0,-6.4,3.2,.45,{fl:.6}));
  for(const s of [-1,1]){ P.push(...chain('bone','cl'+s,[[s*.8,-16.8,3.4,.75],[s*3.6,-17.6,3.8,.55],[s*6.4,-16.6,3,.55],[s*8.6,-17,2,.8]])); P.push(ell('bone','sc'+s,s*6,-13,-.4,3,4.4,1,s*-.35));
    P.push(ell('bone','ba'+s,s*3.9,3.6,.2,3.8,3.2,2.2,s*.55), ell('bone','ba'+s,s*2.6,6.6,.2,2.2,2,1.8), {neg:true,g:'ba'+s,x:s*3.7,y:3.8,rx:2.1,ry:1.2,rz:.7,a:s*.8}, {neg:true,g:'ba'+s,x:s*2.3,y:7.8,rx:1,ry:.8,rz:2,a:s*.4,m:'hole'}, ...chain('bone','pu'+s,[[s*4.4,6.8,.4,.9],[s*3,9.4,.4,.75],[s*.5,8.8,.8,.7]])); }
  P.push(ell('bone','sacro',0,4.4,.4,2,2.8,2));
  const manoO=(x,y,a,n)=>{ P.push(ell('bone',n+'c',x,y,0,1.3,1.1,1,a)); for(let f=0;f<5;f++){ const t=a+(f-2)*(f===0?.42:.2),l=f===0?2.6:3.5-Math.abs(f-2.5)*.35; const p=d=>[x+Math.cos(t)*d,y+Math.sin(t)*d]; const A=p(1),B_=p(1+l*.55),C=p(1.4+l*.58),D=p(1.4+l),E_=p(1.8+l*1.04),F_=p(1.8+l*1.38); P.push(cap('bone',n+f,A[0],A[1],0,.38,B_[0],B_[1],0,.3),cap('bone',n+f+'b',C[0],C[1],0,.34,D[0],D[1],0,.26),cap('bone',n+f+'c',E_[0],E_[1],0,.28,F_[0],F_[1],0,.2)); } };
  manoO(-15.4,4.8,1.75,'ma'); manoO(15,-31,-1.85,'mb'); manoO(-9.8,32.2,1.9,'pa'); manoO(6.6,30.8,1.75,'pb');
  // cranio girato di lato
  const a=.38,x=1.6,y=-25.4,f=(u,v)=>[x+Math.cos(a)*u-Math.sin(a)*v,y+Math.sin(a)*u+Math.cos(a)*v]; const E=(g,u,v,z,rx,ry,rz)=>{ const [X,Y]=f(u,v); return ell('bone',g,X,Y,z,rx,ry,rz,a); }; const N=(g,u,v,rx,ry,rz,m,t=0)=>{ const [X,Y]=f(u,v); return {neg:true,g,x:X,y:Y,rx,ry,rz,a:a+t,m}; };
  P.push(E('cranio',0,-1.4,1,4.3,4.6,5), E('cranio',0,1.8,1,3.4,2.8,4.2), E('cranio',-2.3,2,1,1.4,1.2,3.6), E('cranio',2.3,2,1,1.4,1.2,3.6),
    N('cranio',-1.65,.9,1.35,1.2,3.6,'hole',.15), N('cranio',1.65,.9,1.35,1.2,3.6,'hole',-.15), N('cranio',0,2.65,.62,.95,2.4,'hole'), N('cranio',-3.7,.8,1,1.9,1.2),N('cranio',3.7,.8,1,1.9,1.2),
    E('mascella',0,4,1,2.5,1.6,2.8), N('mascella',0,5,1.7,.55,1,'hole'));
  for(let i=-3;i<=3;i++){ P.push(E('dente'+i,i*.55,4.25,3.2,.28,.55,.8)); P.push(E('denteg'+i,i*.5,5.4,2.4,.25,.45,.7)); }
  for(const s of [-1,1]){ const A=f(s*2.2,4),B_=f(s*3.3,2.4),C=f(s*1.2,6); P.push(cap('bone','ramo'+s,A[0],A[1],.6,.65,B_[0],B_[1],.6,.7), cap('bone','ramo'+s,C[0],C[1],1,.8,A[0],A[1],.6,.65)); }
  P.push(cap('bone','mento',...f(-1.2,6),1,.8,...f(1.2,6),1,.8));
  r14Draw(c,P,{dirt:.45});
  r14Lines(c,x,y,a,[['rgba(60,44,22,.75)',.22,[-3,-3.4,-.8,-2.4,0,-4]],['rgba(60,44,22,.75)',.22,[0,-4,1.4,-2.6,3.2,-3.6]],['rgba(60,44,22,.6)',.2,[0,-4,-.5,-4.8,.1,-5.8]]]);
  r4Speck(c,-18,-34,36,68,160,['rgba(80,60,34,.75)','rgba(36,24,10,.7)']); }

/* ---- coperto da un telo: la stoffa si posa sul corpo ---- */
function r14Shroud(c){ const seed=ri(1,500),res=Math.min(12,Math.max(6,K*2.2)); const body=[
    ell('linen','a',.6,-25.5,1,4.8,5.6,6.4,.15), cap('linen','a',-6,-16,0,4.4,6,-16,0,4.4), cap('linen','a',0,-15,0,6.6,0,2,0,6), cap('linen','a',-8,-15,0,3,-10,3,0,2.2), cap('linen','a',8,-15,0,3,10,2,0,2.2),
    cap('linen','a',-3,3,0,4.2,-5,28,0,2.8), cap('linen','a',3,3,0,4.2,5.6,27,0,2.8), ell('linen','a',-5.8,31.5,0,3,3.8,5), ell('linen','a',6.4,31,0,3,3.8,5) ];
  const F=r14Field(body,-40,-46,80,92,res,seed); const {W,H,Z,M}=F;
  const sheet=new Float32Array(W*H); for(let k=0;k<W*H;k++)sheet[k]=Math.max(0,Z[k]);
  const T=new Float32Array(W*H); const blur=(r)=>{ for(let j=0;j<H;j++){ let s=0; for(let i=-r;i<W+r;i++){ if(i+r<W)s+=sheet[j*W+i+r]; if(i-r-1>=0)s-=sheet[j*W+i-r-1]; if(i>=0&&i<W)T[j*W+i]=s/(2*r+1); } }
    for(let i=0;i<W;i++){ let s=0; for(let j=-r;j<H+r;j++){ if(j+r<H)s+=T[(j+r)*W+i]; if(j-r-1>=0)s-=T[(j-r-1)*W+i]; if(j>=0&&j<H)sheet[j*W+i]=s/(2*r+1); } } };
  for(let n=0;n<6;n++){ blur(Math.round(res*1.1)); for(let k=0;k<W*H;k++)if(Z[k]>sheet[k])sheet[k]=Z[k]; } blur(Math.max(1,res*.35|0));
  const inside=(x,y)=>{ const wob=(fbm(x*.07+7,y*.07,3,seed)-.5)*5.5; return Math.pow(Math.abs(x+wob*.7)/18,4)+Math.pow(Math.abs(y-1.5+wob)/39,6)<1; };
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const k=j*W+i,x=F.x0+i/res,y=F.y0+j/res; if(!inside(x,y)){ Z[k]=-1; continue; }
      const h=sheet[k]; const wx=x+(fbm(x*.05,y*.05,2,seed+1)-.5)*9,wy=y+(fbm(x*.05+9,y*.05,2,seed+2)-.5)*9;
      const f1=1-Math.abs(fbm(wx*.14,wy*.05,2,seed+3)*2-1),f2=1-Math.abs(fbm((wx+wy)*.07,(wx-wy)*.03,2,seed+4)*2-1); const hang=clamp(1-h/8,.12,1);
      Z[k]=h*1.12+(f1**5*1.15+f2**6*.8-.4)*hang+(fbm(x*.5,y*.5,3,seed+6)-.5)*.35; M[k]='linen'; }
  const cv=r14Paint(F,seed,{dirt:.3}); c.save(); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=3.5*K; c.shadowOffsetX=2.4*K; c.shadowOffsetY=3.4*K; c.drawImage(cv,F.x0,F.y0,W/res,H/res); c.restore();
  r7Stain(c,2,-9,8,'92,40,20',.4); r7Stain(c,1,-8,4,'80,14,8',.45); r14Draw(c,[cap('shirt','m',-15,-6,.4,2,-19,1,.2,1.5,{fold:.6}),...r14Hand('dead','h',-20,3,.4,2.0,1,.45)]); }

/* ---- baule rotto senza tesoro ---- */
r13Chest=function(c){ r7Stain(c,0,0,34,'0,0,0',.3);
  c.save(); c.translate(-7,-2); c.rotate(.14); r13Sh(c,5,8,7,.65,()=>{ c.fillStyle='#1a0e06'; rr(c,-24,-15,48,32,2); c.fill(); });
  for(const [x,y,a,len,w,l] of [[-2,-3,.12,30,7,17],[4,5,-.28,24,6.5,20],[-8,8,.5,16,5,15]])r13Splinter(c,x,y,a,len,w,l); r4Speck(c,-20,-11,40,24,70,['rgba(170,130,80,.55)','rgba(8,4,2,.7)']);
  r5Plank(c,-24,-15,48,5,27,{z:1}); r5Plank(c,-24,-12,5,29,25,{z:1}); r13Splinter(c,-11,14,0,26,6,30); r13Splinter(c,19,-9,Math.PI/2,13,5.6,26); r8Metal(c,-19,-15,6,6,R8IRON,1.2,false); r8Metal(c,-19,11,6,7,R8IRON,1.2,false); c.restore();
  c.save(); c.translate(17,-15); c.rotate(.65); c.scale(.78,.7); r13Sh(c,5,8,7,.65,()=>r8Lid(c,36,28)); c.restore();
  for(const [x,y,a] of [[24,12,.9],[10,23,-.2],[-20,23,2.8]])r13Splinter(c,x,y,a,rnd(15,22),5,rnd(24,32)); c.save(); c.translate(-24,-22); c.rotate(-.7); r13Sh(c,2,3,3,.6,()=>r8Metal(c,-10,-2.5,20,5,R8IRON,1.5,false)); r8Knob(c,-6,0,1.3,R8IRON); c.restore(); r13Chips(c,20,32,26); };

/* ---- armi spezzate: i due pezzi di ogni arma, con la rottura a vista ---- */
function r14Half(c,t,L,cut,side,seed){ const k=Math.max(3,K*1.6),w=L+16,h=32; const cv=document.createElement('canvas'); cv.width=Math.ceil(w*k); cv.height=Math.ceil(h*k); const x=cv.getContext('2d'); x.scale(k,k); x.translate(w/2,h/2);
  const J=[]; let r=mulberry(seed); for(let y=-h/2,i=0;y<=h/2;y+=2.2,i++)J.push([cut+(r()-.5)*5,y]);
  x.beginPath(); x.moveTo(side*w/2,-h/2); for(const p of J)x.lineTo(p[0],p[1]); x.lineTo(side*w/2,h/2); x.closePath(); x.clip();
  const old=K,keep=R; K=k; R=mulberry(seed+1); r8Weapon(x,t,0,0,0,L); K=old; R=keep;
  const blade=(t==='sword'||t==='sabre')&&cut>-L/2+L*.3;
  x.globalCompositeOperation='source-atop'; x.strokeStyle=blade?'rgba(245,248,255,.95)':'rgba(226,186,128,.95)'; x.lineWidth=1.5; x.beginPath(); J.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); x.stroke();
  return {cv,w,h}; }
function r14Broken(c,t,L,cut,A,B){ const seed=ri(1,9000); [[-1,A],[1,B]].forEach(([side,[x,y,a]])=>{ const p=r14Half(c,t,L,cut,side,seed); const mid=(side*L/2+cut)/2;
    c.save(); c.translate(x,y); c.rotate(a); c.shadowColor='rgba(0,0,0,.6)'; c.shadowBlur=2.5*K; c.shadowOffsetX=2.2*K; c.shadowOffsetY=3*K; c.drawImage(p.cv,-p.w/2-mid,-p.h/2,p.w,p.h); c.restore(); }); }
r13Rack=function(c){ r7Stain(c,0,6,50,'0,0,0',.25);
  r14Broken(c,'spear',74,4,[-14,17,.16],[28,23,.62]);
  r14Broken(c,'axe',62,-6,[30,12,2.35],[2,27,2.9]);
  c.save(); c.translate(-28,-8); c.rotate(.13); r13Splinter(c,0,-3,0,44,5,24); r13Splinter(c,-3,5,.04,38,5.4,31); c.restore();
  c.save(); c.translate(30,-3); c.rotate(-.34); r13Splinter(c,0,-4,Math.PI,36,5,22); r13Splinter(c,3,4,Math.PI-.08,32,5.4,29); c.restore();
  r14Broken(c,'sword',54,3,[-34,8,1.25],[-19,26,.35]);
  r14Broken(c,'sabre',52,6,[6,-6,2.75],[20,6,1.5]);
  for(const [x,y,a] of [[-50,-11,.1],[47,-8,-.5]]){ r13Sh(c,3,5,4,.65,()=>r5Plank(c,x-4,y-10,8,20,25,{z:3,j:.4})); r8Metal(c,x-5,y-5,10,10,R8BRZ,3,false); r8Knob(c,x,y,2.4,R8BRZ); }
  r13Splinter(c,4,-14,.9,19,4,28); r13Chips(c,18,44,20); for(let i=0;i<8;i++){ c.fillStyle='rgba(205,210,216,.9)'; const x=rnd(-30,30),y=rnd(4,30); r4Poly(c,[[x,y],[x+rnd(1,3),y+rnd(-1,1)],[x+rnd(0,2),y+rnd(1,2.5)]]); c.fill(); } };
