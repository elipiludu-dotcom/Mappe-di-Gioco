/* risoluzione massima per i calcoli punto per punto: oltre, in stampa non si vede la differenza */
function capK(m,fn){ const p=K; K=Math.min(K,m); try{ return fn(); } finally { K=p; } }
/* Muri e pavimenti: tutte le varianti, a pietre vere, secondo il livello di usura. Sostituisce drawFloors e drawWallsAll */
const B22=(x,y,w,h,o={})=>({x,y,w,h,r:o.r??1.6,z:o.z??1,bev:o.bev??3,id:o.id??R(),...o});
function grid22(list){ const G=new Map(); for(const s of list){ for(let j=Math.floor((s.y-6)/48);j<=Math.floor((s.y+s.h+6)/48);j++)for(let i=Math.floor((s.x-6)/48);i<=Math.floor((s.x+s.w+6)/48);i++){ const k=j*4096+i; (G.get(k)||G.set(k,[]).get(k)).push(s); } } return G; }
/* pietra sotto il punto: [pietra, distanza dal bordo] */
function find22(G,x,y){ const L=G.get(Math.floor(y/48)*4096+Math.floor(x/48)); if(!L)return null; let best=null,bd=0,bz=-1;
  for(const s of L){ let d; if(s.disc){ d=s.w/2-Math.hypot(x-s.x-s.w/2,y-s.y-s.h/2); } else { const qx=Math.abs(x-s.x-s.w/2)-(s.w/2-s.r), qy=Math.abs(y-s.y-s.h/2)-(s.h/2-s.r); d=s.r-Math.hypot(Math.max(qx,0),Math.max(qy,0))-Math.min(Math.max(qx,qy),0); }
    if(d>0){ const z=s.z*sm(clamp(d/s.bev)); if(z>bz){ bz=z; bd=d; best=s; } } }
  return best?[best,bd]:null; }
const grain22=(x,y,s)=>(vnoise(x*1.4,y*1.4,s)-.5)*30+(fbm(x*.2,y*.2,3,s+1)-.5)*32;
const crack22=()=>false;
const crackL22=(x,y,id)=>Math.abs(fbm(x*.035+id*40,y*.035,4,614)-.5)<[.008,.013,.02][WEAR]&&id>[.88,.5,.2][WEAR];
/* sporco, macchie e muschio comuni a tutti i pavimenti */
function age22(col,x,y,moss=1){ col=rxC(col,[34,26,18],rxSm(.58,.74,fbm(x*.022+70,y*.022,4,626))*[.16,.5,.7][WEAR]); col=rxC(col,[84,68,46],rxSm(.52,.7,fbm(x*.016+30,y*.016,4,619))*[.12,.4,.6][WEAR]);
  return rxC(col,[66,78,40],rxSm(.6,.72,fbm(x*.04,y*.04,5,625))*[0,.35,.9][WEAR]*moss); }

/* ================= PAVIMENTI ================= */
const FP22={ marmo:{a:[168,160,146],b:[222,216,202],gap:[88,80,68],moss:.5}, rossa:{a:[104,56,42],b:[166,100,70],gap:[52,32,22],moss:.8}, umida:{a:[50,76,78],b:[104,132,124],gap:[20,34,30],moss:1.5},
  basalto:{a:[38,40,46],b:[82,84,92],gap:[14,13,14],moss:.8}, scacchi:{a:[108,100,88],b:[186,176,156],gap:[44,38,30],moss:.5}, losanghe:{a:[150,140,120],b:[200,190,168],gap:[70,60,46],moss:.5}, rilievi:{a:[100,90,92],b:[158,144,142],gap:[48,40,36],moss:.7} };
function slabs22(rs){ const L=[]; for(const f of rs){ for(let j=0;j<f.h/S;j++)for(let i=0;i<f.w/S;i++){ const x=f.x+i*S,y=f.y+j*S; const g=[.8,1,1.2][WEAR], jt=()=>rnd(-.5,.5)*[.6,1.6,2.6][WEAR];
      const add=(px,py,w,h)=>L.push(B22(px+g/2+jt()*.5,py+g/2+jt()*.5,w-g+jt(),h-g+jt(),{r:2,bev:3.4,z:rnd(.86,1),cu:i,cv:j,sq:[x,y]}));
      if(R()<[.05,.22,.35][WEAR]&&f.kind!=='scacchi'&&f.kind!=='losanghe'&&f.kind!=='rilievi'){ const t=rnd(.36,.64); if(R()<.5){ add(x,y,S*t,S); add(x+S*t,y,S*(1-t),S); } else { add(x,y,S,S*t); add(x,y+S*t,S,S*(1-t)); } } else add(x,y,S,S); } } return L; }
function planks22(rs){ const L=[]; for(const f of rs){ const hor=f.dir==='h', LEN=hor?f.w:f.h, WID=hor?f.h:f.w; let v=0; while(v<WID-.5){ let pw=rnd(11,15); if(WID-v-pw<7)pw=WID-v; let u=0; while(u<LEN-.5){ let l=u===0?rnd(24,110):rnd(54,128); if(LEN-u-l<20)l=LEN-u; const g=[.5,.9,1.5][WEAR]; const P=hor?[f.x+u,f.y+v,l,pw]:[f.x+v,f.y+u,pw,l]; if(!(WEAR===2&&l<60&&R()<.1))L.push(B22(P[0]+g/2,P[1]+g/2,P[2]-g,P[3]-g,{r:1,bev:1.8,z:rnd(.82,1),hor})); u+=l; } v+=pw; } } return L; }
function floor22(c,W,H,kind,rs){ const x0=Math.max(0,Math.min(...rs.map(f=>f.x))),y0=Math.max(0,Math.min(...rs.map(f=>f.y))),x1=Math.min(W,Math.max(...rs.map(f=>f.x+f.w))),y1=Math.min(H,Math.max(...rs.map(f=>f.y+f.h))); const bw=x1-x0,bh=y1-y0; if(bw<=0||bh<=0)return;
  const CS=new Set(); for(const f of rs)for(let j=0;j<Math.round(f.h/S);j++)for(let i=0;i<Math.round(f.w/S);i++)CS.add(Math.round(f.y/S+j)*4096+Math.round(f.x/S+i)); const inside=(x,y)=>CS.has(Math.floor(y/S)*4096+Math.floor(x/S)); let hf,cf,k=1.35; const warp=[1.4,3,4.4][WEAR];
  const W2=(x,y)=>[x+(fbm(x*.06,y*.06,3,640)-.5)*warp, y+(fbm(x*.06+9,y*.06,3,641)-.5)*warp];
  if(kind==='lastre'){ // lastre irregolari approvate (curato: posate a corsi, mai perfette)
    const LAID=[]; if(WEAR===0){ const pr=R; R=mulberry(90); let y=y0-6; while(y<y1){ const h=rnd(27,44), cols=[]; let x=x0-rnd(0,40); while(x<x1){ const w=rnd(30,64); cols.push([x,w,R()]); x+=w; } LAID.push([y,h,cols]); y+=h; } R=pr; }
    let mx=1e9,my=1e9,mc=null; const cell=(x,y)=>{ if(x===mx&&y===my)return mc; mx=x; my=y;
      if(WEAR===0){ const u=x+(fbm(x*.05,y*.05,3,640)-.5)*5,v=y+(fbm(x*.05+9,y*.05,3,641)-.5)*5; const r=LAID.find(r=>v<r[0]+r[1])||LAID[LAID.length-1]; const b=r[2].find(b=>u<b[0]+b[1])||r[2][r[2].length-1]; return mc=[0,Math.max(0,Math.min(u-b[0],b[0]+b[1]-u,v-r[0],r[0]+r[1]-v))*2,b[2]]; }
      return mc=worley(x+(fbm(x*.028,y*.028,4,611)-.5)*34,y+(fbm(x*.028+5,y*.028,4,612)-.5)*34,47); };
    hf=(x,y)=>{ const X=x+x0,Y=y+y0; const [f1,f2,id]=cell(X,Y); const e=clamp((f2-f1-(1.2+vnoise(X*.1,Y*.1,613)*2.6))/7); return clamp(.12+e*.5+(fbm(X*.09,Y*.09,4,616)-.45)*[.34,.55,.66][WEAR]+(id-.5)*.12+(vnoise(X*1.1,Y*1.1,617)-.5)*.13-(crackL22(X,Y,id)?.2:0)); };
    cf=(x,y)=>{ const X=x+x0,Y=y+y0; if(!inside(X,Y))return [0,0,0,0]; const [f1,f2,id]=cell(X,Y); const gap=f2-f1-(1.2+vnoise(X*.1,Y*.1,613)*2.6);
      let col=rxC([86,80,72],[140,130,114],clamp(fbm(X*.02,Y*.02,4,618)*1.8-.4+(id-.5)*.8)); const g=grain22(X,Y,620); col=[col[0]+g,col[1]+g,col[2]+g];
      if(gap<0){ col=rxC([40,32,22],[84,70,48],vnoise(X*.6,Y*.6,622)); if(fbm(X*.025,Y*.025,4,623)>.55)col=rxC(col,[60,68,38],[0,.55,.8][WEAR]); } return age22(col,X,Y); }; }
  else if(kind==='stone'){ // acciottolato
    k=2; const cell=(X,Y)=>worley(X+(fbm(X*.06,Y*.06,3,650)-.5)*9,Y+(fbm(X*.06+7,Y*.06,3,651)-.5)*9,15);
    hf=(x,y)=>{ const X=x+x0,Y=y+y0; const [f1,f2]=cell(X,Y); return clamp(sm(clamp((f2-f1-1)/7))*.7+(fbm(X*.2,Y*.2,3,652)-.5)*.3+.1); };
    cf=(x,y)=>{ const X=x+x0,Y=y+y0; if(!inside(X,Y))return [0,0,0,0]; const [f1,f2,id]=cell(X,Y); let col=rxC([78,72,64],[150,138,120],clamp(id*1.1+(fbm(X*.1,Y*.1,3,653)-.5))); if(id>.8)col=rxC(col,[128,92,68],.55); const g=grain22(X,Y,654); col=[col[0]+g,col[1]+g,col[2]+g]; if(f2-f1<1.8)col=rxC([44,34,22],[76,62,42],vnoise(X*.6,Y*.6,655)); return age22(col,X,Y,1.2); }; }
  else if(kind==='dirt'||kind==='cave'){ const cave=kind==='cave'; k=cave?2:1.5;
    hf=(x,y)=>{ const X=x+x0,Y=y+y0; if(cave){ const [f1,f2]=worley(X+(fbm(X*.04,Y*.04,3,660)-.5)*30,Y+(fbm(X*.04+3,Y*.04,3,661)-.5)*30,38); return clamp(fbm(X*.03,Y*.03,5,662)*.8+clamp((f2-f1)/18)*.25+(fbm(X*.2,Y*.2,3,663)-.5)*.14); } return clamp(fbm(X*.04,Y*.04,5,664)*.55+(fbm(X*.22,Y*.22,3,665)-.5)*.16+.2); };
    cf=(x,y)=>{ const X=x+x0,Y=y+y0; if(!inside(X,Y))return [0,0,0,0]; let col=cave?rxC([46,40,34],[112,100,86],clamp(fbm(X*.018,Y*.018,5,666)*2-.5)):rxC([60,44,28],[122,96,64],clamp(fbm(X*.016,Y*.016,5,667)*2-.5)); const g=(fbm(X*.3,Y*.3,4,668)-.5)*44+(hash2(X*K|0,Y*K|0)-.5)*18; col=[col[0]+g,col[1]+g,col[2]+g]; return age22(col,X,Y,cave?1.4:.8); }; }
  else if(kind==='wood'){ k=1.3; const G=grid22(planks22(rs)); let mx=1e9,my=1e9,mf=null; const F=(X,Y)=>{ if(X!==mx||Y!==my){ mx=X; my=Y; mf=find22(G,X+(fbm(X*.08,Y*.08,3,670)-.5)*[.4,1,2][WEAR],Y+(fbm(X*.08+5,Y*.08,3,671)-.5)*[.4,1,2][WEAR]); } return mf; };
    const uv=(s,X,Y)=>s.hor?[X-s.x,Y-s.y,s.w]:[Y-s.y,X-s.x,s.h];
    hf=(x,y)=>{ const X=x+x0,Y=y+y0,f=F(X,Y); if(!f)return 0; const [s,d]=f,[u,v]=uv(s,X,Y); return clamp(.25+s.z*sm(clamp(d/s.bev))*.45+(fbm(u*.03+s.id*40,v*.7,3,672)-.5)*[.12,.24,.36][WEAR]); };
    cf=(x,y)=>{ const X=x+x0,Y=y+y0; if(!inside(X,Y))return [0,0,0,0]; const f=F(X,Y); if(!f){ return [18,11,6]; } const s=f[0],[u,v,len]=uv(s,X,Y); const gr=fbm(u*.035+s.id*40+fbm(u*.02,v*.1,2,673)*2,v*.55,4,674);
      let col=rxC([56,34,18],[132,92,54],clamp(gr*2.2-.6+(s.id-.5)*.7)); col=rxC(col,[40,24,12],rxSm(.56,.6,fbm(u*.06+s.id*9,v*.9,2,675))*.6); col=rxC(col,[156,128,94],rxSm(.58,.74,fbm(X*.025,Y*.025,4,676))*[.1,.4,.6][WEAR]);
      for(const nu of [3.5,len-3.5]){ const q=Math.hypot(u-nu,v-(s.hor?s.h:s.w)/2); if(q<1.4)col=[26,22,20]; else if(q<3)col=rxC(col,[40,24,14],.45); }
      const g=(vnoise(X*1.5,Y*1.5,677)-.5)*22; return age22([col[0]+g,col[1]+g,col[2]+g],X,Y,.5); }; }
  else { const P=FP22[kind]||FP22.marmo; const G=grid22(slabs22(rs.map(f=>({...f,kind})))); let mx=1e9,my=1e9,mf=null; const F=(X,Y)=>{ if(X!==mx||Y!==my){ mx=X; my=Y; const [a,b]=W2(X,Y); mf=find22(G,a,b); } return mf; };
    /* disegno interno della lastra: -1 incavo, 1 tessera di altro colore */
    const deco=(s,X,Y)=>{ const u=(X-s.sq[0])/S-.5,v=(Y-s.sq[1])/S-.5; if(kind==='losanghe'){ const d=Math.abs(u)+Math.abs(v); return d<.22?1:Math.abs(d-.31)<.025?-1:Math.abs(d-.22)<.02?-1:0; }
        if(kind==='rilievi'){ const r=Math.hypot(u,v); if(Math.abs(r-.33)<.028||Math.abs(r-.14)<.026)return -1; if(r<.33&&r>.14&&Math.cos(Math.atan2(v,u)*6)>.6)return -1; return Math.abs(Math.max(Math.abs(u),Math.abs(v))-.43)<.016?-1:0; } return 0; };
    hf=(x,y)=>{ const X=x+x0,Y=y+y0,f=F(X,Y); if(!f)return .06+vnoise(X*.5,Y*.5,680)*.08; const [s,d]=f; const fl=kind==='marmo'?.45:1; return clamp(.14+s.z*sm(clamp(d/s.bev))*.46+((fbm(X*.09,Y*.09,4,681)-.45)*[.3,.5,.66][WEAR]+(vnoise(X*1.1,Y*1.1,682)-.5)*.13)*fl-(crack22(X,Y,s.id)?.2:0)-(deco(s,X,Y)<0?.16:0)); };
    cf=(x,y)=>{ const X=x+x0,Y=y+y0; if(!inside(X,Y))return [0,0,0,0]; const f=F(X,Y); if(!f){ let col=rxC(P.gap,[P.gap[0]*1.6,P.gap[1]*1.6,P.gap[2]*1.5],vnoise(X*.6,Y*.6,683)); return rxC(col,[60,70,38],rxSm(.5,.65,fbm(X*.025,Y*.025,4,684))*[0,.5,.8][WEAR]); }
      const s=f[0]; let t=clamp(fbm(X*.03+s.id*17,Y*.03,4,685)*1.9-.45+(s.id-.5)*.7); let col=rxC(P.a,P.b,t);
      if(kind==='scacchi')col=((s.cu+s.cv)&1)?rxC([44,40,38],[88,80,72],t):rxC([164,154,136],[206,196,174],t);
      const dc=deco(s,X,Y); if(dc===1)col=rxC([46,62,92],[84,106,138],t); if(dc===-1)col=rxC(col,[40,30,22],.45);
      if(kind==='marmo'){ const vn=Math.abs(fbm(X*.022+s.id*30+fbm(X*.05,Y*.05,3,686)*1.6,Y*.022,4,687)-.5); col=rxC(col,[122,112,102],clamp(1-vn/.022)*.8); }
      if(kind==='umida'){ const wet=rxSm(.55,.62,fbm(X*.018,Y*.018,4,688)); col=rxC(col,[26,48,52],wet*.55); if(wet>.5&&vnoise(X*.3,Y*.9,689)>.82)col=rxC(col,[170,206,200],.4); }
      if(crack22(X,Y,s.id))col=rxC(col,[30,20,12],.6);
      const g=grain22(X,Y,690)*(kind==='marmo'?.45:1); return age22([col[0]+g,col[1]+g,col[2]+g],X,Y,P.moss); }; }
  const img=capK(3,()=>bake(bw,bh,hf,cf,k,rs.map(f=>({x:f.x-x0,y:f.y-y0,w:f.w,h:f.h})))); c.save(); c.beginPath(); for(const f of rs)c.rect(f.x,f.y,f.w,f.h); c.clip(); c.drawImage(img,x0,y0,bw,bh);
  // pietrisco
  const pr=R; R=mulberry(77); const area=rs.reduce((a,f)=>a+f.w*f.h,0); const dens={dirt:1/260,cave:1/380,lastre:1/1100,stone:1/2400,wood:1/5200,marmo:1/6000}[kind]??1/2400;
  for(let i=0;i<area*dens*[.12,1,2.2][WEAR];i++){ const f=rs[ri(0,rs.length-1)]; rxPut(c,rxPebble(ri(0,9),32,10,40),f.x+R()*f.w,f.y+R()*f.h,rnd(0,TAU),R()<.93?rnd(.1,.34):rnd(.45,.8)); }
  if(FP22[kind])for(const f of rs)r9Cracks(c,f.x+6,f.y+6,f.w-12,f.h-12,Math.round(f.w*f.h/(S*S)*[.08,.45,.9][WEAR]));
  R=pr; c.restore(); }
drawFloors=function(c,W,H,floors){ if(!floors.length)return; const px=floors.map(f=>({x:f.x*S,y:f.y*S,w:f.w*S,h:f.h*S,kind:f.kind,dir:f.dir||'v'})); for(const k of [...new Set(px.map(f=>f.kind))])floor22(c,W,H,k,px.filter(f=>f.kind===k)); };

/* ================= MURI ================= */
/* tratto in coordinate locali: u lungo il muro, v attraverso (da -T/2 a T/2) */
function runs22(segs,T){ const nodes=new Map(), runs=[], pil=[]; for(const s of segs){ const [a,b,cc,d]=s.slice(0,4).map(v=>v*S); const hor=Math.abs(b-d)<1e-6; const r=hor?{hor,u0:Math.min(a,cc),len:Math.abs(cc-a),p:b}:{hor,u0:Math.min(b,d),len:Math.abs(d-b),p:a}; const J=s[6]||[false,false]; r.e0=J[0]?0:T/2; r.e1=J[1]?0:T/2; runs.push(r);
    if(s[6]){ for(const q of s[5]||[])pil.push([q[0]*S,q[1]*S]); const ends=hor?[[r.u0,r.p],[r.u0+r.len,r.p]]:[[r.p,r.u0],[r.p,r.u0+r.len]]; ends.forEach((q,i)=>{ if(!J[i])pil.push(q); }); continue; }
    for(const [x,y] of [[a,b],[cc,d]]){ const k=x+','+y,n=nodes.get(k)||{x,y,h:0,v:0}; n[hor?'h':'v']++; nodes.set(k,n); } }
  const map=(r,u,v,du,dv)=>r.hor?[r.u0+u,r.p+v,du,dv]:[r.p+v,r.u0+u,dv,du];
  const corners=[...nodes.values()].filter(n=>(n.h&&n.v)||n.h+n.v===1); for(const [x,y] of pil)if(!corners.some(n=>Math.hypot(n.x-x,n.y-y)<T*.6))corners.push({x,y}); return {runs,map,corners}; }
/* corso di conci lungo un tratto, nella fascia [v0,v0+th] */
function course22(L,r,map,T,v0,th,len0,len1,o){ let u=-r.e0+rnd(0,r.e0?2:.5); const end=r.len+r.e1; while(u<end-1){ let l=rnd(len0,len1); if(end-u-l<len0*.6)l=end-u; const j=o.j??[.3,1,1.8][WEAR];
    const P=map(r,u+(o.g??.7),v0+rnd(-j,j)*.6,l-(o.g??.7)*2,th+rnd(-j,j)); if(!(WEAR===2&&o.miss&&R()<o.miss))L.push(B22(P[0],P[1],P[2],P[3],{r:o.r??2.5,bev:o.bev??3.4,z:rnd(.78,1)*(o.z??1),m:o.m})); u+=l; } }
const WC22={ stone:{a:[84,78,68],b:[162,150,130],mortar:[92,80,60],moss:1}, core:{a:[70,60,46],b:[126,110,86],mortar:[92,80,60],moss:1}, brick:{a:[100,46,32],b:[170,92,60],mortar:[150,136,112],moss:.7}, dry:{a:[92,86,74],b:[168,156,134],mortar:[26,20,14],moss:1.3}, beam:{a:[48,30,16],b:[118,82,48],mortar:[18,11,6],moss:.4}, cave:{a:[48,42,36],b:[124,110,94],mortar:[22,17,13],moss:1.2} };
function wall22(c,segs,W,H,mat){ const m=MAT[mat],T=m.T,kind=m.kind; const {runs,map,corners}=runs22(segs,T); const L=[], mask=[];
  for(const r of runs){ const P=map(r,-r.e0,-T/2,r.len+r.e0+r.e1,T); mask.push({x:P[0],y:P[1],w:P[2],h:P[3]}); }
  const sq=(n,s,o)=>L.push(B22(n.x-s/2,n.y-s/2,s,s,o));
  if(kind==='stone'){ for(const r of runs){ if(mat==='pietra_sottile')course22(L,r,map,T,-T/2,T,12,24,{miss:.07});
        else if(mat==='pietra'){ let u=-r.e0; const end=r.len+r.e1; while(u<end-1){ let l=rnd(13,32); if(end-u-l<9)l=end-u; const j=[.3,1,1.8][WEAR]; const put=(v0,th)=>{ const P=map(r,u+.7,v0+rnd(-j,j)*.5,l-1.4,th+rnd(-j,j)); if(!(WEAR===2&&R()<.07))L.push(B22(P[0],P[1],P[2],P[3],{r:2.6,bev:3.4,z:rnd(.76,1)})); }; if(R()<.3){ const t=rnd(.4,.6)*T; put(-T/2,t-.8); put(-T/2+t+.4,T-t-.8); } else put(-T/2,T); u+=l; } }
        else { for(let i=0;i<r.len*T/90;i++){ const P=map(r,rnd(-r.e0,r.len+r.e1-8),rnd(-T/2+9,T/2-15),rnd(5,10),rnd(4,8)); L.push(B22(P[0],P[1],P[2],P[3],{r:3,bev:2.6,z:rnd(.35,.62),m:'core'})); }   // sacco
          course22(L,r,map,T,-T/2,12.5,16,34,{miss:.05}); course22(L,r,map,T,T/2-12.5,12.5,16,34,{miss:.05}); } }
    for(const n of corners)sq(n,T+(mat==='pietra_spessa'?3:5),{r:3,bev:4,z:1.12}); }
  else if(kind==='brick'||kind==='plaster'){ for(const r of runs){ const th=T/2; for(const [v0,off] of [[-T/2,0],[0,8]]){ let u=-r.e0-off; const end=r.len+r.e1; while(u<end-1){ const a=Math.max(u,-r.e0),b=Math.min(u+16,end); if(b-a>3){ const j=[.2,.6,1.2][WEAR]; const P=map(r,a+.6,v0+.6+rnd(-j,j)*.5,b-a-1.2,th-1.2+rnd(-j,j)*.5); if(!(WEAR===2&&R()<.07))L.push(B22(P[0],P[1],P[2],P[3],{r:1,bev:1.6,z:rnd(.8,1),m:'brick'})); } u+=16; } } } }
  else if(kind==='wood'){ for(const r of runs){ const th=T/2; for(const v0 of [-T/2,0]){ let u=-r.e0; const end=r.len+r.e1; while(u<end-1){ let l=rnd(50,100); if(end-u-l<24)l=end-u; const P=map(r,u+.4,v0+.5,l-.8,th-1); L.push(B22(P[0],P[1],P[2],P[3],{r:1,bev:2,z:rnd(.8,.94),m:'beam',hor:r.hor})); u+=l; } }
        for(let u=0;u<=r.len+.1;u+=S){ const P=map(r,u-T/2-1,-T/2-2,T+2,T+4); L.push(B22(P[0],P[1],P[2],P[3],{r:2,bev:2.4,z:1.15,m:'beam',hor:r.hor,post:true})); } } }
  else if(kind==='dry'){ for(const r of runs){ for(const [v,s0,s1,z] of [[-T*.24,7,12,.8],[T*.24,7,12,.8],[0,6,10,1]]){ let u=-r.e0+rnd(0,3); while(u<r.len+r.e1-4){ const l=rnd(s0,s1),h=rnd(6,9); const P=map(r,u,v-h/2+rnd(-1.4,1.4),l,h); if(!(WEAR===2&&R()<.1))L.push(B22(P[0],P[1],P[2],P[3],{r:3.4,bev:3,z:rnd(.6,1)*z,m:'dry'})); u+=l*(z===1?1.5:1)-.4; } } } }
  if(kind==='logs')return logs22(c,runs,map,T);
  if(kind==='hedge')return hedge22(c,runs,map,T);
  const cave=kind==='cave'; const G=grid22(L), MG=grid22(mask.map(q=>({...q,r:.5,z:1,bev:1})));
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of mask){ x0=Math.min(x0,q.x); y0=Math.min(y0,q.y); x1=Math.max(x1,q.x+q.w); y1=Math.max(y1,q.y+q.h); } const pad=cave?18:8; x0=Math.max(0,Math.floor(x0-pad)); y0=Math.max(0,Math.floor(y0-pad)); x1=Math.min(W,Math.ceil(x1+pad)); y1=Math.min(H,Math.ceil(y1+pad)); const bw=x1-x0,bh=y1-y0;
  const wp=cave?0:(kind==='wood'?[.4,.9,1.8]:kind==='brick'||kind==='plaster'?[.5,1.2,2.2]:[1.4,3.2,4.6])[WEAR];
  let mx=1e9,my=1e9,mf=null,mm=null; const F=(X,Y)=>{ if(X===mx&&Y===my)return; mx=X; my=Y; const a=X+(fbm(X*.11,Y*.11,3,700)-.5)*wp,b=Y+(fbm(X*.11+5,Y*.11,3,701)-.5)*wp; mf=find22(G,a,b); mm=cave?find22(MG,X+(fbm(X*.045,Y*.045,3,702)-.5)*26,Y+(fbm(X*.045+8,Y*.045,3,703)-.5)*26):find22(MG,a,b); };
  const plasterAt=(X,Y)=>kind==='plaster'&&fbm(X*.03,Y*.03,4,704)+(vnoise(X*.3,Y*.3,705)-.5)*.1<[.7,.57,.5][WEAR];
  const rock=(X,Y)=>worley(X+(fbm(X*.05,Y*.05,3,706)-.5)*20,Y+(fbm(X*.05+4,Y*.05,3,707)-.5)*20,17);
  const hf=(x,y)=>{ const X=x+x0,Y=y+y0; F(X,Y); if(cave){ if(!mm)return 0; const [f1,f2,id]=rock(X,Y); return clamp(sm(clamp(mm[1]/9))*(.3+clamp((f2-f1)/10)*.4+id*.2)+(fbm(X*.12,Y*.12,4,708)-.5)*.4); }
    if(mm&&plasterAt(X,Y))return clamp(.62+sm(clamp(mm[1]/3))*.22+(fbm(X*.1,Y*.1,4,709)-.5)*.16);
    if(!mf)return mm?.12+vnoise(X*.6,Y*.6,710)*.1:0; const [s,d]=mf; const rough=s.m==='brick'?.18:s.m==='beam'?0:.34; const gr=s.m==='beam'?(fbm((s.hor?X:Y)*.03+s.id*40,(s.hor?Y:X)*.7,3,711)-.5)*.24:0;
    return clamp(.16+s.z*sm(clamp(d/s.bev))*.6+(fbm(X*.12,Y*.12,4,712)-.45)*rough+(vnoise(X*1.1,Y*1.1,713)-.5)*rough*.35+gr-(s.m!=='beam'&&crack22(X,Y,s.id)?.16:0)); };
  const cf=(x,y)=>{ const X=x+x0,Y=y+y0; F(X,Y); let col, moss=1;
    if(cave){ if(!mm)return [0,0,0,0]; const [f1,f2,id]=rock(X,Y); col=rxC(WC22.cave.a,WC22.cave.b,clamp(id*.8+fbm(X*.05,Y*.05,4,714)-.4)); if(f2-f1<1.6)col=rxC(col,WC22.cave.mortar,.7); moss=1.2; }
    else if(mm&&plasterAt(X,Y)){ col=rxC([156,138,108],[214,198,162],clamp(fbm(X*.03,Y*.03,4,715)*2-.45)); if(Math.abs(fbm(X*.06,Y*.06,4,716)-.5)<[.004,.01,.016][WEAR])col=rxC(col,[70,54,36],.65); col=rxC(col,[112,88,58],rxSm(.56,.72,fbm(X*.04,Y*.04,4,717))*[.2,.55,.75][WEAR]); moss=.5; }
    else if(!mf){ if(!mm)return [0,0,0,0]; const mat0=kind==='dry'?WC22.dry:kind==='wood'?WC22.beam:kind==='brick'||kind==='plaster'?WC22.brick:WC22.stone; col=rxC(mat0.mortar,[mat0.mortar[0]*.55,mat0.mortar[1]*.55,mat0.mortar[2]*.55],vnoise(X*.5,Y*.5,718)); moss=mat0.moss*1.4; }
    else { const s=mf[0], P=WC22[s.m||'stone']; moss=P.moss;
      if(s.m==='beam'){ const u=s.hor?X:Y,v=s.hor?Y:X; const gr=s.post?fbm(Math.hypot(X-s.x-s.w/2,Y-s.y-s.h/2)*.9,s.id*30,2,719):fbm(u*.035+s.id*40,v*.55,4,720); col=rxC(P.a,P.b,clamp(gr*2.2-.6+(s.id-.5)*.6)); }
      else { col=rxC(P.a,P.b,clamp(s.id*.9+fbm(X*.07,Y*.07,3,721)*1.2-.6)); if(s.m!=='brick'&&s.id>.82)col=rxC(col,[140,110,78],.5); if(crack22(X,Y,s.id))col=rxC(col,[30,22,14],.55); } }
    const g=grain22(X,Y,722)*(kind==='wood'?.6:1); col=[col[0]+g,col[1]+g,col[2]+g]; col=rxC(col,[40,30,20],rxSm(.56,.74,fbm(X*.03+30,Y*.03,4,723))*[.14,.4,.62][WEAR]); col=rxC(col,[68,84,40],rxSm(.57,.7,fbm(X*.05,Y*.05,5,724))*[0,.4,1][WEAR]*moss); return [col[0],col[1],col[2],255]; };
  const img=capK(3.2,()=>bake(bw,bh,hf,cf,kind==='wood'?1.8:2.4,mask.map(q=>({x:q.x-x0-pad,y:q.y-y0-pad,w:q.w+2*pad,h:q.h+2*pad}))));
  if(GL.shadows){ c.save(); c.filter=`brightness(0) blur(${7*K}px)`; c.globalAlpha=.72; c.drawImage(img,x0+7,y0+10,bw,bh); c.filter=`brightness(0) blur(${1.6*K}px)`; c.globalAlpha=.6; c.drawImage(img,x0+2,y0+3,bw,bh); c.restore(); }
  if(!cave){ c.fillStyle=kind==='wood'?'#1c120a':kind==='dry'?'#221c12':kind==='stone'?'#4a4030':'#6a5a46'; for(const q of mask)c.fillRect(q.x+.8,q.y+.8,q.w-1.6,q.h-1.6); }
  c.drawImage(img,x0,y0,bw,bh);
  if(kind==='stone'||kind==='brick')for(const q of L)if(q.m!=='core'&&R()<[.03,.14,.3][WEAR])r9Cracks(c,q.x+q.w*.25,q.y+q.h*.25,q.w*.4,q.h*.4,1);
  if(kind==='wood')for(const s of L)if(s.post){ c.fillStyle='#1a1512'; c.beginPath(); c.arc(s.x+s.w/2,s.y+s.h/2,1.7,0,TAU); c.fill(); c.fillStyle='rgba(220,205,180,.55)'; c.fillRect(s.x+s.w/2-1,s.y+s.h/2-1,.9,.9); } }
/* palizzata: tronchi appuntiti visti da sopra */
function logs22(c,runs,map,T){ const r=T/2+.5, pts=[]; for(const q of runs){ const n=Math.max(1,Math.round(q.len/(r*1.62))); for(let i=0;i<=n;i++){ const P=map(q,q.len*i/n,rnd(-.8,.8),0,0); if(!pts.some(p=>Math.hypot(p[0]-P[0],p[1]-P[1])<r)&&!(WEAR===2&&R()<.05))pts.push([P[0],P[1],r*rnd(.92,1.08)]); } }
  for(const [x,y,q] of pts){ c.save(); c.filter=`blur(${3.5*K}px)`; c.fillStyle='rgba(0,0,0,.62)'; c.beginPath(); c.arc(x+7,y+10,q,0,TAU); c.fill(); c.restore(); }
  pts.sort((a,b)=>a[1]-b[1]||a[0]-b[0]); for(const [x,y,q] of pts){ const s0=ri(1,900), ax=rnd(-1.5,1.5), ay=rnd(-1.5,1.5);
    const img=r4Relief(q*2+3,q*2+3,Math.min(8,K*2.6),(u,v)=>{ const a=Math.atan2(v,u); const R0=q*(1+(fbm(a*3+9,s0,3,730)-.5)*.2); const d=Math.hypot(u,v); if(d>R0)return null; const tip=Math.hypot(u-ax,v-ay)/R0; return d>q*.74?3+Math.abs(fbm(a*7,s0,3,731)-.5)*4:5+Math.max(0,1-tip)*9+(fbm(u*.5,v*.5,3,732+s0)-.5)*.8; },
      (u,v,z,g)=>{ const d=Math.hypot(u,v); let col; if(d>q*.74)col=rxC([38,25,15],[98,72,48],clamp(fbm(Math.atan2(v,u)*6,d*.3,4,733+s0)*2-.5)); else { col=rxC([112,80,46],[184,146,96],clamp(fbm(u*.14,v*.14,4,734+s0)*1.8-.4)); if(((Math.hypot(u-ax,v-ay)*.75+fbm(u*.2,v*.2,2,735))%1)<.22)col=rxC(col,[78,50,26],.5); col=rxC(col,[96,92,80],[.1,.4,.7][WEAR]); }
        col=rxC(col,[68,84,40],rxSm(.58,.72,fbm((u+x)*.07,(v+y)*.07,4,736))*[0,.45,1][WEAR]); const n=(g-.5)*30; return [col[0]+n,col[1]+n,col[2]+n]; });
    c.drawImage(img,x-q-1.5,y-q-1.5,q*2+3,q*2+3); } }
/* siepe fatta di foglie */
function hedge22(c,runs,map,T){ const pts=[]; for(const q of runs){ for(let u=-4;u<=q.len+4;u+=5){ const P=map(q,u,rnd(-3,3),0,0); pts.push(P); } }
  c.save(); c.filter=`blur(${6*K}px)`; c.fillStyle='rgba(0,0,0,.6)'; for(const [x,y] of pts){ c.beginPath(); c.arc(x+8,y+11,T*.46,0,TAU); c.fill(); } c.restore();
  c.fillStyle='#18240f'; for(const [x,y] of pts){ c.beginPath(); c.arc(x,y,T*.4,0,TAU); c.fill(); }
  for(let layer=0;layer<4;layer++){ const spread=T*(.58-layer*.09); for(const [x,y] of pts)for(let i=0;i<9;i++){ const a=rnd(0,TAU),d=Math.sqrt(R())*spread, px=x+Math.cos(a)*d, py=y+Math.sin(a)*d; const lit=clamp(.5-((px-x)+(py-y))/T*.9); const dry=R()<[.01,.07,.2][WEAR];
        const L=11+layer*6+lit*14+rnd(-3,3), hue=dry?rnd(36,52):rnd(82,108), ang=rnd(0,TAU), l=rnd(3,5.4); c.save(); c.translate(px,py); c.rotate(ang);
        c.fillStyle=`hsl(${hue},${rnd(34,52)}%,${L}%)`; c.beginPath(); c.moveTo(-l/2,0); c.quadraticCurveTo(0,-l*.42,l/2,0); c.quadraticCurveTo(0,l*.42,-l/2,0); c.fill(); c.strokeStyle=`hsla(${hue},40%,${L+16}%,.6)`; c.lineWidth=.35; c.beginPath(); c.moveTo(-l/2,0); c.lineTo(l/2,0); c.stroke(); c.restore(); } } }
drawWallsAll=function(c,segs,W,H){ if(!segs.length)return; const pr=R; R=mulberry(77); const G={}; for(const s of segs){ const mat=MAT[s[4]]?s[4]:'pietra'; (G[mat]=G[mat]||[]).push(s); }
  for(const mat of ['siepe','secco','pietra_sottile','pietra','mattoni','intonaco','legno','palizzata','grotta','pietra_spessa'])if(G[mat])wall22(c,G[mat],W,H,mat); R=pr; };

/* roccia attorno alle grotte: massi in rilievo che salgono dal bordo, con ombra sul fondo */
drawCaveRock=function(c,W,H,map){ const F=caveField(map); const red=(map.ground.cavePal||{}).h<20; const cv=map.ground.cave;
  const rects=[]; for(let j=0;j<map.h;j++){ let a=-1; for(let i=0;i<=map.w;i++){ let near=false; if(i<map.w)for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++)if(cv[j+dy]&&cv[j+dy][i+dx]==='1'){ near=true; break; } if(near&&a<0)a=i; if(!near&&a>=0){ rects.push({x:a*S,y:j*S,w:(i-a)*S,h:S}); a=-1; } } }
  let mx=1e9,my=1e9,mv=0; const V=(x,y)=>{ if(x!==mx||y!==my){ mx=x; my=y; const s0=caveSample(F,x,y); mv=s0+((fbm(x*.02,y*.02,3,81)-.5)*.2+(fbm(x*.09,y*.09,3,82)-.5)*.06)*clamp((s0-.04)/.16); } return mv; };
  let bx=1e9,by=1e9,bw=null; const rk=(x,y)=>{ if(x!==bx||y!==by){ bx=x; by=y; bw=worley(x+(fbm(x*.04,y*.04,3,730)-.5)*30,y+(fbm(x*.04+4,y*.04,3,731)-.5)*30,26); } return bw; };
  const inCell=(x,y)=>{ const r=cv[Math.floor(y/S)]; return !!r&&r[Math.floor(x/S)]==='1'; };
  const img=capK(2.5,()=>bake(W,H,(x,y)=>{ const v=V(x,y); if(v<.08)return 0; if(v>=.5)return inCell(x,y)?.4:clamp(.3+(fbm(x*.07,y*.07,4,732)-.5)*.5);
      const [f1,f2,id]=rk(x,y); const rise=sm(clamp((.5-v)/.1)); return clamp(.25+rise*(.2+sm(clamp((f2-f1)/13))*.38+id*.22)+(fbm(x*.11,y*.11,4,733)-.5)*.42+(vnoise(x*.9,y*.9,734)-.5)*.1); },
    (x,y)=>{ const v=V(x,y); if(v<.08)return [0,0,0,0];
      if(v>=.5){ const sh=Math.max(caveSample(F,x-9,y-12)<.52?.55:0,clamp((.64-v)/.14)*.6); if(inCell(x,y))return [4,3,2,sh*255]; let q=rxC([52,44,36],[104,92,78],clamp(fbm(x*.02,y*.02,4,735)*2-.5)); const g=(fbm(x*.3,y*.3,3,736)-.5)*40; return [(q[0]+g)*(1-sh),(q[1]+g)*(1-sh),(q[2]+g)*(1-sh),255]; }
      const [f1,f2,id]=rk(x,y); let col=rxC(red?[66,40,32]:[52,47,42],red?[142,96,76]:[134,122,106],clamp(id*.7+fbm(x*.045,y*.045,4,737)*1.1-.5)); if(f2-f1<2)col=rxC(col,[18,13,10],.75);
      const g=grain22(x,y,738); col=[col[0]+g,col[1]+g,col[2]+g]; col=rxC(col,[66,80,40],rxSm(.58,.72,fbm(x*.05,y*.05,5,739))*[0,.35,.8][WEAR]*(red?0:1));
      const far=clamp((v-.08)/.26); const k=.22+.78*far, lip=v>.47?1.25:1; return [col[0]*k*lip,col[1]*k*lip,col[2]*k*lip,255]; },2.2,rects));
  c.drawImage(img,0,0,W,H); };
