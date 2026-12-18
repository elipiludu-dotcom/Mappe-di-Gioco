/* bozza: mappa di citta' panoramica (un solo foglio), costruita col motore dell'app */
let PANO=null;
window.PANO_DEF={sz:1,irr:1,nv:11,gates:4,mura:true,towGate:true,towAng:0,towS:2.5,wallT:1.4,mainW:2,laneW:1.1,lanesNS:3,lanesEW:2,plaza:1,fontana:true,banchi:true,lamp:.6,houseS:1,bigShare:.45,gap:.8,fill:true,castle:true,viale:true,church:true,props:1,innerTrees:1,farms:6,cottages:.7,trees:200,bushes:45,rocks:10,river:'N',riverOff:0,riverW:2.8,meander:1,bridges:true};
(function(){
Object.defineProperty(PRESETS.outdoor,'panoramica',{value:{n:'Città panoramica',tipo:'fisso',misura:[110,78],o:{erba:'citta'}},enumerable:false,writable:true,configurable:true});
const prevUnder=renderUnder; renderUnder=function(map){ if(map&&map.pano)PANO=Object.assign({},map.pano,{map,winter:false}); return prevUnder.apply(this,arguments); };
const prevBase=drawBase;
drawBase=function(c,W,H,kind){
  if(!PANO||!(kind==='pano'||(kind==='neve'&&PANO.map&&PANO.map.opts&&PANO.map.opts.base==='pano')))return prevBase(c,W,H,kind);
  const win=PANO.winter, sx=W/PANO.W, sy=H/PANO.H, map=PANO.map;
  const ck=W+'x'+H+'|'+K; let ce=window.__panoBase; if(!ce||ce.key!==ck){ R=mulberry(777); const gcv=newCanvas(W,H), gc=ctxOf(gcv); prevBase(gc,W,H,'verde'); const keepBase=map.opts.base; map.opts.base='citta'; const t0=newCanvas(W,H), t0c=ctxOf(t0); prevBase(t0c,W,H,'citta'); map.opts.base=keepBase; ce=window.__panoBase={key:ck,g:gcv,t:t0}; }
  c.drawImage(ce.g,0,0,W,H);
  const t=newCanvas(W,H), tc=ctxOf(t); tc.drawImage(ce.t,0,0,W,H);
  const mk=newCanvas(W,H), mc=ctxOf(mk); mc.fillStyle='#fff';
  mc.strokeStyle='#fff'; mc.lineCap='butt'; mc.lineJoin='round'; for(const [pts,w] of PANO.roads){ mc.lineWidth=w*sx; mc.beginPath(); pts.forEach((p,i)=>i?mc.lineTo(p[0]*sx,p[1]*sy):mc.moveTo(p[0]*sx,p[1]*sy)); mc.stroke(); }
  if(PANO.plaza){ const [px,py,rx,ry,ra]=PANO.plaza; mc.save(); mc.translate(px*sx,py*sy); mc.rotate(ra); mc.fillRect(-rx*sx,-ry*sx,rx*2*sx,ry*2*sx); mc.restore(); }
  const pm=newCanvas(W,H), pc=ctxOf(pm); pc.fillStyle='#fff'; pc.beginPath(); PANO.poly.forEach((p,i)=>i?pc.lineTo(p[0]*sx,p[1]*sy):pc.moveTo(p[0]*sx,p[1]*sy)); pc.closePath(); pc.fill();
  const t2=newCanvas(W,H), t2c=ctxOf(t2); t2c.drawImage(t,0,0,W,H); t2c.globalCompositeOperation='source-atop'; t2c.fillStyle=win?'rgba(120,130,150,.30)':'rgba(66,48,30,.46)'; t2c.fillRect(0,0,W,H); t2c.globalCompositeOperation='destination-in'; t2c.drawImage(pm,0,0,W,H);
  c.save(); c.shadowColor='rgba(0,0,0,.35)'; c.shadowBlur=6*sx; c.drawImage(t2,0,0,W,H); c.restore();
  tc.globalCompositeOperation='destination-in'; tc.drawImage(mk,0,0,W,H); tc.globalCompositeOperation='source-over';
  c.drawImage(t,0,0,W,H);
  if(PANO.walls)drawWalls(c,PANO.walls,sx,win); if(PANO.ramps)drawRamps(c,PANO.ramps,sx,win); if(PANO.wt)drawWT(c,PANO.wt,sx,win); };
function drawWalls(c,segs,u,win){ const T=(PANO.wallT||1.4)*u; let sd=7; const rr=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  const pal=['#8a8478','#7d776b','#968f81','#6f6a60','#a39c8c','#857f72'];
  for(const [x0,y0,x1,y1] of segs){ const L=Math.hypot(x1-x0,y1-y0)*u, a=Math.atan2(y1-y0,x1-x0);
    c.save(); c.translate(x0*u,y0*u); c.rotate(a);
    c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=.5*u; c.shadowOffsetX=.55*u; c.shadowOffsetY=.65*u; c.fillStyle='#4d483f'; c.fillRect(-.05*u,-T/2,L+.1*u,T); c.restore();
    for(let r=0;r<3;r++){ const y=-T/2+r*T/3, h=T/3; let x=-.05*u; while(x<L){ const w=(.34+rr()*.4)*u, col=pal[Math.floor(rr()*pal.length)]; c.fillStyle=col; c.beginPath(); c.roundRect(x+.02*u,y+.02*u,w-.04*u,h-.04*u,.06*u); c.fill(); c.fillStyle='rgba(255,255,255,.13)'; c.fillRect(x+.04*u,y+.03*u,w-.08*u,h*.22); c.fillStyle='rgba(0,0,0,.18)'; c.fillRect(x+.04*u,y+h*.78,w-.08*u,h*.18); x+=w; } }
    const n=[-Math.sin(a),Math.cos(a)], lit=(n[0]*-.6+n[1]*-.8)>0;
    c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(0,lit?-T/2:T/2-.07*u,L,.07*u); c.fillStyle='rgba(0,0,0,.28)'; c.fillRect(0,lit?T/2-.09*u:-T/2,L,.09*u);
    if(win){ c.fillStyle='rgba(238,244,250,.92)'; for(let x=0;x<L;){ const w=(.5+rr()*1.4)*u; c.beginPath(); c.roundRect(x,-T*.34,w,T*.68*(.75+rr()*.25),.2*u); c.fill(); x+=w+rr()*.5*u; } }
    c.restore(); } }

function drawRamps(c,rs,u,win){ for(const [x,y,a,len,wd,sg] of rs){ c.save(); c.translate(x*u,y*u); c.rotate(a); const L=len*u,Wd=wd*u*sg;
  c.save(); c.shadowColor='rgba(0,0,0,.5)'; c.shadowBlur=.35*u; c.shadowOffsetX=.35*u; c.shadowOffsetY=.45*u; c.fillStyle='#5f594f'; c.fillRect(0,Math.min(0,Wd),L,Math.abs(Wd)); c.restore();
  const n=Math.round(len*2.6); for(let i=0;i<n;i++){ const x0=L*i/n,w=L/n,t=i/(n-1); const lum=Math.round(120+t*70); c.fillStyle='rgb('+lum+','+(lum-6)+','+(lum-18)+')'; c.fillRect(x0,Math.min(0,Wd)+.03*u,w-.01*u,Math.abs(Wd)-.06*u); c.fillStyle='rgba(255,255,255,.28)'; c.fillRect(x0,Math.min(0,Wd)+.03*u,w*.25,Math.abs(Wd)-.06*u); c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(x0+w-.05*u,Math.min(0,Wd),.05*u,Math.abs(Wd)); }
  c.fillStyle='rgba(55,50,44,.95)'; c.fillRect(0,sg>0?Wd-.08*u:Wd,L,.08*u); c.restore(); } }
function drawWT(c,ts,u,win){ let sd=11; const rr=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; };
  for(const [x,y,a,s] of ts){ const S_=s*u; c.save(); c.translate(x*u,y*u); c.rotate(a);
    c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=.6*u; c.shadowOffsetX=.7*u; c.shadowOffsetY=.85*u; c.fillStyle='#4a453d'; c.fillRect(-S_/2,-S_/2,S_,S_); c.restore();
    const n=5; for(let i=0;i<n;i++)for(let j=0;j<n;j++){ const w=S_/n; c.fillStyle=['#8f897c','#7f796d','#9b9486','#746f64','#a59e8f'][Math.floor(rr()*5)]; c.fillRect(-S_/2+i*w+.02*u,-S_/2+j*w+.02*u,w-.04*u,w-.04*u); }
    c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-S_/2+.22*u,-S_/2+.22*u,S_-.44*u,S_-.44*u); const g=c.createLinearGradient(-S_/2,-S_/2,S_/2,S_/2); g.addColorStop(0,'#aaa394'); g.addColorStop(1,'#827c6f'); c.fillStyle=g; c.fillRect(-S_/2+.3*u,-S_/2+.3*u,S_-.6*u,S_-.6*u);
    c.fillStyle='rgba(255,255,255,.18)'; c.fillRect(-S_/2+.3*u,-S_/2+.3*u,S_-.6*u,.08*u); c.fillRect(-S_/2+.3*u,-S_/2+.3*u,.08*u,S_-.6*u);
    c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(-S_/2+.3*u,S_/2-.38*u,S_-.6*u,.08*u);
    const m=.34*u; for(let i=0;i<4;i++){ const t=-S_/2+.05*u+i*(S_-.1*u-m)/3; for(const [mx,my] of [[t,-S_/2],[t,S_/2-m],[-S_/2,t],[S_/2-m,t]]){ c.fillStyle='#938c7e'; c.fillRect(mx,my,m,m); c.fillStyle='rgba(255,255,255,.2)'; c.fillRect(mx,my,m,.06*u); c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(mx,my+m-.07*u,m,.07*u); } }
    if(win){ c.fillStyle='rgba(238,244,250,.9)'; c.fillRect(-S_/2+.4*u,-S_/2+.4*u,S_-.8*u,S_-.8*u); }
    c.restore(); } }
__isolato('c_chiesa','Chiesetta',[{x:0,y:0,w:8,h:4.2,a:'h',hb:58,hip:[0,1],m:'chiaro',wall:'pietra'},{cx:0,cy:2.1,r:2.1,hb:54,p:.55,m:'chiaro',n:16,wall:'pietra',hw:34},{x:7.4,y:.5,w:3,h:3,a:'h',hb:104,hip:[1,1],m:'ardesia',wall:'pietra'}]);
__isolato('c_torretta','Torretta quadrata',[{x:0,y:0,w:3.0,h:3.0,a:'h',hb:78,hip:[1,1],m:'ardesia',wall:'pietra'}]);

/* rotazione libera: base a passi di 90 + residuo (luce quasi invariata) */
for(const k of Object.keys(OBJ)){ if(!/^c_/.test(k)||!OBJ[k].m3||OBJ[k].__free)continue; const d=OBJ[k], od=d.draw; d.__free=1;
  d.draw=(c,q)=>{ const deg=(((q.rot||0)%360)+360)%360, t=Math.round(deg/90)*90, res=deg-t; od(c,Object.assign({},q,{rot:t%360})); }; }
window.genPano=function(seed,cfg0){
  const cfg=Object.assign({},window.PANO_DEF,cfg0||{}); const winter=false; const W=110,H=78;
  const {m,g,add}=__base3({preset:'panoramica',seed,name:'Città',opts:{}}); const rn=(a,b)=>a+(b-a)*R(), pk=a=>a[Math.floor(R()*a.length)];
  const D=Math.PI/180, hyp=Math.hypot;
  const cub=(p0,p1,p2,p3,n=40)=>{ const r=[]; for(let i=0;i<=n;i++){ const t=i/n,u=1-t; r.push([u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]); } return r; };
  const curve=(a,b,wig,n=40)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],L=hyp(dx,dy),nx=-dy/L,ny=dx/L; const w1=rn(-wig,wig),w2=rn(-wig,wig); return cub(a,[a[0]+dx*.33+nx*w1,a[1]+dy*.33+ny*w1],[a[0]+dx*.66+nx*w2,a[1]+dy*.66+ny*w2],b,n); };
  const ang=(p,q)=>Math.atan2(q[1]-p[1],q[0]-p[0]);
  /* ---- mura: poligono irregolare a lati dritti ---- */
  const C=[55,42]; const NV=cfg.nv, V=[]; const a0=rn(0,.4);
  for(let i=0;i<NV;i++){ const t=a0+i*2*Math.PI/NV+rn(-.17,.17)*cfg.irr*(11/NV), f=1+(rn(.86,1.06)-.96)*cfg.irr*1.6; V.push([C[0]+Math.cos(t)*32*cfg.sz*f,C[1]+Math.sin(t)*23.5*cfg.sz*f]); }
  const inPoly=(x,y)=>{ let r=false; for(let i=0,j=V.length-1;i<V.length;j=i++){ const a=V[i],b=V[j]; if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])r=!r; } return r; };
  const dEdge=(x,y)=>{ let d=1e9; for(let i=0;i<V.length;i++){ const a=V[i],b=V[(i+1)%V.length]; const dx=b[0]-a[0],dy=b[1]-a[1],l=dx*dx+dy*dy; let u=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/l)); d=Math.min(d,hyp(x-a[0]-dx*u,y-a[1]-dy*u)); } return d; };
  const gates=[]; const GORD=[['S',0,1],['N',0,-1],['E',1,0],['W',-1,0],['SE',.7,.7],['NW',-.7,-.7],['NE',.7,-.7],['SW',-.7,.7]]; for(const [dk,dx,dy] of GORD.slice(0,cfg.gates)){ let best=-1,bs=-1e9; for(let i=0;i<NV;i++){ const a=V[i],b=V[(i+1)%NV],mx=(a[0]+b[0])/2-C[0],my=(a[1]+b[1])/2-C[1],sc=(mx*dx+my*dy)/hyp(mx,my); if(sc>bs&&hyp(b[0]-a[0],b[1]-a[1])>6&&!gates.some(q=>q.e===i)){ bs=sc; best=i; } } if(best<0)continue; const a=V[best],b=V[(best+1)%NV],u=rn(.42,.58); gates.push({dk,e:best,p:[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u],a:ang(a,b)}); }
  const walls=[], wt=[], ramps=[]; const GAP=1.5;
  for(let i=0;i<NV;i++){ const a=V[i],b=V[(i+1)%NV],L=hyp(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L; const gs=gates.filter(q=>q.e===i); let cuts=[[0,L]]; for(const q of gs){ const s=hyp(q.p[0]-a[0],q.p[1]-a[1]); const nc=[]; for(const [s0,s1] of cuts){ if(s0<s-GAP)nc.push([s0,Math.min(s1,s-GAP)]); if(s1>s+GAP)nc.push([Math.max(s0,s+GAP),s1]); } cuts=nc; } if(cfg.mura)for(const [s0,s1] of cuts)walls.push([a[0]+ux*s0,a[1]+uy*s0,a[0]+ux*s1,a[1]+uy*s1]); }
  /* torri: solo ai lati delle porte */
  if(cfg.mura&&cfg.towGate)for(const q of gates)for(const sd of [-1,1]){ const o=(1.5+cfg.towS/2+.15)*sd; wt.push([q.p[0]+Math.cos(q.a)*o,q.p[1]+Math.sin(q.a)*o,q.a,cfg.towS]); }
  if(cfg.mura)for(const q of gates)add('portone',q.p[0],q.p[1],q.a/D,{len:92,T:17});
  if(cfg.mura&&cfg.towAng>0){ const ids=[...Array(NV).keys()].filter(i=>!gates.some(q=>hyp(V[i][0]-q.p[0],V[i][1]-q.p[1])<6)); for(let k=ids.length-1;k>0;k--){ const j=Math.floor(R()*(k+1)); [ids[k],ids[j]]=[ids[j],ids[k]]; } for(const i of ids.slice(0,cfg.towAng)){ wt.push([V[i][0],V[i][1],ang(V[i],V[(i+1)%NV]),cfg.towS*.95]); } }
  /* ---- assi principali e piazza ---- */
  const P=[C[0]+rn(-4,4),C[1]+rn(-2,2)];
  const roads=[], inner=[], fronts=[]; const addRoad=(pts,w,inside=true)=>{ roads.push([pts,w]); if(inside)inner.push({pts,w}); fronts.push({pts,w}); return pts; };
  const mains=gates.map(q=>curve(q.p,P,5));
  const rayHit=(dx,dy)=>{ let best=null,bt=1e9; for(let i=0;i<NV;i++){ const a=V[i],b=V[(i+1)%NV]; const ex=b[0]-a[0],ey=b[1]-a[1]; const den=dx*ey-dy*ex; if(Math.abs(den)<1e-9)continue; const t=((a[0]-P[0])*ey-(a[1]-P[1])*ex)/den, u=((a[0]-P[0])*dy-(a[1]-P[1])*dx)/den; if(t>0&&u>=0&&u<=1&&t<bt){ bt=t; best=[P[0]+dx*t,P[1]+dy*t]; } } return best||[P[0]+dx*20,P[1]+dy*20]; };
  const axis={}; for(const [k,dx,dy] of [['N',0,-1],['E',1,0],['S',0,1],['W',-1,0]]){ const gi=gates.findIndex(q=>q.dk===k); axis[k]=gi>=0?mains[gi]:curve(rayHit(dx,dy),P,5); }
  const th=ang(axis.W[axis.W.length-6],P);
  const PZ=Math.max(.5,cfg.plaza)*Math.max(.7,cfg.sz); const plaza=[P[0],P[1],5.4*PZ,3.7*PZ,th];
  const ct=Math.cos(th),st=Math.sin(th);
  const pl=(x,y,mg=0)=>{ const dx=x-P[0],dy=y-P[1]; const u=dx*ct+dy*st, v=-dx*st+dy*ct; return Math.abs(u)<plaza[2]+mg&&Math.abs(v)<plaza[3]+mg; };
  mains.forEach(pts=>addRoad(pts,cfg.mainW));
  /* ---- strade esterne e fiume ---- */
  const RV=cfg.river; const ry=u=>8+cfg.riverOff+(3.2*Math.sin(u/15)+1.8*Math.sin(u/6.5+1))*cfg.meander;
  const toUV=(x,y)=>RV==='N'?[x,y]:RV==='S'?[x,H-y]:RV==='W'?[y,x]:[y,W-x]; const fromUV=(u,v)=>RV==='N'?[u,v]:RV==='S'?[u,H-v]:RV==='W'?[v,u]:[W-v,u];
  const rv=(x,y)=>{ if(RV==='none')return 99; const q=toUV(x,y); return q[1]-ry(q[0]); };
  if(RV!=='none'){ const rp=[]; for(let u=-2;u<=112;u+=2)rp.push(fromUV(u,ry(u))); g.water=[{kind:'river',pts:rp,w:cfg.riverW*S}]; }
  const outer=gates.map(q=>{ const nx=Math.cos(q.a+Math.PI/2),ny=Math.sin(q.a+Math.PI/2); const s=((q.p[0]-C[0])*nx+(q.p[1]-C[1])*ny)>0?1:-1; const dir=[nx*s,ny*s]; let e=[q.p[0]+dir[0]*70,q.p[1]+dir[1]*70]; e=[Math.max(-3,Math.min(113,e[0])),Math.max(-3,Math.min(81,e[1]))]; const st_=[q.p[0]+dir[0]*5,q.p[1]+dir[1]*5]; return [q.p,...curve(st_,e,9,26)]; });
  outer.forEach(pts=>{ roads.push([pts,1.8]); });
  for(const pts of outer){ for(let i=1;i<pts.length;i++){ const a=pts[i-1],b=pts[i]; if(rv(a[0],a[1])*rv(b[0],b[1])<0){ if(cfg.bridges)add('ponte',(a[0]+b[0])/2,(a[1]+b[1])/2,ang(a,b)/D,{len:240,wid:58}); break; } } }
  /* ---- geometria di appoggio ---- */
  const rect=(cx,cy,hw,hh,a)=>{ const c=Math.cos(a),s=Math.sin(a); return {cx,cy,hw,hh,a,c,s,pts:[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c])}; };
  const sat=(A,B,mg)=>{ for(const R_ of [A,B])for(const ax of [[R_.c,R_.s],[-R_.s,R_.c]]){ let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9; for(const p of A.pts){ const v=p[0]*ax[0]+p[1]*ax[1]; a0=Math.min(a0,v); a1=Math.max(a1,v); } for(const p of B.pts){ const v=p[0]*ax[0]+p[1]*ax[1]; b0=Math.min(b0,v); b1=Math.max(b1,v); } if(a1+mg<b0||b1+mg<a0)return false; } return true; };
  const pu=(u,v)=>[P[0]+u*ct-v*st,P[1]+u*st+v*ct];
  const placed=[]; const hits=(r,mg)=>placed.some(p=>Math.abs(p.cx-r.cx)<20&&Math.abs(p.cy-r.cy)<20&&sat(r,p,mg));
  let samples=[]; const rebuild=()=>{ samples=[]; for(const r of roads)for(let i=0;i<r[0].length;i++){ samples.push([r[0][i][0],r[0][i][1],r[1]/2]); if(i){ const a=r[0][i-1],b=r[0][i]; samples.push([(a[0]+b[0])/2,(a[1]+b[1])/2,r[1]/2]); } } };
  rebuild(); const roadD=(x,y)=>{ let d=1e9; for(const s of samples){ const v=hyp(x-s[0],y-s[1])-s[2]; if(v<d)d=v; } return d; };
  /* ---- cittadella: in un angolo, lontana da strade e porte ---- */
  const keepRects=[]; if(cfg.castle){ const kw=5.6,kh=4.4; let done=false; const cand=[]; for(let i=0;i<NV;i++){ const a=V[i],b=V[(i+1)%NV],L=hyp(b[0]-a[0],b[1]-a[1]); if(L<13)continue; for(const u of [.2,.3,.4,.5,.6,.7,.8]){ cand.push([i,u]); } } cand.sort(()=>R()-.5);
    const KD={gate:0,rect:0,road:0,hit:0,side:0}; for(const [i,u] of cand){ if(done)break; const a=V[i],b=V[(i+1)%NV]; const al=ang(a,b); const mx=a[0]+(b[0]-a[0])*u,my=a[1]+(b[1]-a[1])*u; const nrm=[-Math.sin(al),Math.cos(al)]; const sg=((C[0]-mx)*nrm[0]+(C[1]-my)*nrm[1])>0?1:-1; const d=kh+2.4; const x=mx+nrm[0]*sg*d,y=my+nrm[1]*sg*d; if(gates.some(q=>hyp(q.p[0]-x,q.p[1]-y)<9)){KD.gate++;continue;}
      const R0=rect(x,y,kw,kh,al); const R1=rect(x,y,kw+1.4,kh+1.4,al); if(!R1.pts.every(p=>inPoly(p[0],p[1])&&!pl(p[0],p[1],1))){KD.rect++;continue;} if(roadD(x,y)<kh+1.5||R1.pts.some(p=>roadD(p[0],p[1])<.6)){KD.road++;continue;} if(hits(R1,-.5)){KD.hit++;continue;} let ok=true; for(let k=0;k<=8;k++){ const uu=-1+k/4; for(const [px,py] of [[uu*(kw+1.6),-(kh+1.6)],[uu*(kw+1.6),kh+1.6],[-(kw+1.6),uu*(kh+1.6)],[kw+1.6,uu*(kh+1.6)]]){ const X=x+px*Math.cos(al)-py*Math.sin(al),Y=y+px*Math.sin(al)+py*Math.cos(al); if(roadD(X,Y)<.5)ok=false; } } if(!ok)continue;
      done=true; keepRects.push(R0); placed.push(rect(x,y,kw+3,kh+3,al)); const cs=Math.cos(al),sn=Math.sin(al); const pts=R0.pts; /* porta sul lato rivolto alla piazza */ let gi=0,gd=1e9; [[0,1],[1,2],[2,3],[3,0]].forEach(([i,j],ii)=>{ const mx=(pts[i][0]+pts[j][0])/2,my=(pts[i][1]+pts[j][1])/2; const d=hyp(mx-P[0],my-P[1]); if(d<gd){ gd=d; gi=ii; } });
      [[0,1],[1,2],[2,3],[3,0]].forEach(([i,j],ii)=>{ if(ii===gi){ const mx=(pts[i][0]+pts[j][0])/2,my=(pts[i][1]+pts[j][1])/2,L=hyp(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]),ux=(pts[j][0]-pts[i][0])/L,uy=(pts[j][1]-pts[i][1])/L; walls.push([pts[i][0],pts[i][1],mx-ux*1.3,my-uy*1.3]); walls.push([mx+ux*1.3,my+uy*1.3,pts[j][0],pts[j][1]]); const ga=Math.atan2(uy,ux); add('portone',mx,my,ga/D,{len:92,T:17}); } else walls.push([pts[i][0],pts[i][1],pts[j][0],pts[j][1]]); }); for(const p of pts)add('c_torretta',p[0],p[1],al/D); add('c_palazzo',x+cs*1.8,y+sn*1.8,al/D,{s:.62}); add('c_torre',x-cs*3.2,y-sn*3.2,al/D,{s:.62}); }
    rebuild(); }
  /* scalinate di accesso al camminamento: parallele alle mura, sul lato interno */
  { const cands=[]; for(let i=0;i<NV;i++){ const a=V[i],b=V[(i+1)%NV],L=hyp(b[0]-a[0],b[1]-a[1]); if(L<14||gates.some(q=>q.e===i))continue; cands.push(i); } cands.sort((p,q)=>hyp(V[(q+1)%NV][0]-V[q][0],V[(q+1)%NV][1]-V[q][1])-hyp(V[(p+1)%NV][0]-V[p][0],V[(p+1)%NV][1]-V[p][1])); for(const i of cands.slice(0,0)){ const a=V[i],b=V[(i+1)%NV],L=hyp(b[0]-a[0],b[1]-a[1]),al=ang(a,b); const LEN=6.4,WD=1.5; const s0=L*rn(.3,.55)-LEN/2; const nrm=[-Math.sin(al),Math.cos(al)]; const sg=((C[0]-a[0])*nrm[0]+(C[1]-a[1])*nrm[1])>0?1:-1; const x=a[0]+Math.cos(al)*s0+nrm[0]*sg*.72,y=a[1]+Math.sin(al)*s0+nrm[1]*sg*.72; ramps.push([x,y,al,LEN,WD,sg]); const rc=rect(x+Math.cos(al)*LEN/2+nrm[0]*sg*WD/2,y+Math.sin(al)*LEN/2+nrm[1]*sg*WD/2,LEN/2+.4,WD/2+.5,al); placed.push(rc); } }
  const inKeep=(x,y,mg=0)=>keepRects.some(k=>{ const dx=x-k.cx,dy=y-k.cy; const u=dx*k.c+dy*k.s,v=-dx*k.s+dy*k.c; return Math.abs(u)<k.hw+mg&&Math.abs(v)<k.hh+mg; });
  /* ---- strade secondarie: parallele agli assi (griglia che segue le curve) ---- */
  const rs=(pts,n)=>{ const cum=[0]; for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const tot=cum[cum.length-1],r=[]; let j=1; for(let k=0;k<=n;k++){ const s=tot*k/n; while(j<pts.length-1&&cum[j]<s)j++; const u=(s-cum[j-1])/(cum[j]-cum[j-1]||1); r.push([pts[j-1][0]+(pts[j][0]-pts[j-1][0])*u,pts[j-1][1]+(pts[j][1]-pts[j-1][1])*u]); } return r; };
  const NS=rs([...axis.N,...axis.S.slice().reverse()],90), EW=rs([...axis.W,...axis.E.slice().reverse()],110);
  const offs=(line,d)=>line.map((p,i)=>{ const a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)]; const t=ang(a,b); return [p[0]-Math.sin(t)*d,p[1]+Math.cos(t)*d]; });
  const lanes=[]; const addLane=(line,d)=>{ const o=offs(line,d); let run=[]; const flush=()=>{ if(run.length>6){ lanes.push(run); } run=[]; }; for(const p of o){ if(inPoly(p[0],p[1])&&dEdge(p[0],p[1])>3&&!pl(p[0],p[1],1.2)&&!inKeep(p[0],p[1],2.4)&&p[1]>16)run.push(p); else flush(); } flush(); };
  for(const d0 of [10,20,30].slice(0,cfg.lanesNS))for(const sg of [-1,1])addLane(NS,sg*d0*rn(.97,1.03)); for(const d0 of [9.5,19,28.5].slice(0,cfg.lanesEW))for(const sg of [-1,1])addLane(EW,sg*d0*rn(.97,1.03));
  lanes.forEach(l=>addRoad(l,cfg.laneW)); rebuild();
  for(const k of keepRects){ const pts=k.pts; let gi=0,gd=1e9; [[0,1],[1,2],[2,3],[3,0]].forEach(([i,j],ii)=>{ const mx=(pts[i][0]+pts[j][0])/2,my=(pts[i][1]+pts[j][1])/2; const d=hyp(mx-P[0],my-P[1]); if(d<gd){ gd=d; gi=ii; } }); const [i0,j0]=[[0,1],[1,2],[2,3],[3,0]][gi]; const mx=(pts[i0][0]+pts[j0][0])/2,my=(pts[i0][1]+pts[j0][1])/2; const ox=mx-k.cx,oy=my-k.cy,ol=hyp(ox,oy); const nrm=[ox/ol,oy/ol]; let best=null,bdd=1e9; for(const f of inner)for(const q of f.pts){ if(inKeep(q[0],q[1],1.6))continue; const d=hyp(q[0]-mx,q[1]-my); if(d<bdd){ bdd=d; best=q; } } if(best){ const AV=7; const e0=[mx+nrm[0]*AV,my+nrm[1]*AV]; const rp2=[[mx+nrm[0]*.3,my+nrm[1]*.3],e0,...curve(e0,best,1,10)]; roads.push([rp2,2.6]); rebuild(); if(!cfg.viale){ }  const aN=Math.atan2(nrm[1],nrm[0]); const px=-nrm[1],py=nrm[0]; ramps.push([mx+nrm[0]*.5-px*1.3,my+nrm[1]*.5-py*1.3,aN,2.6,2.6,1]);
      if(cfg.viale)for(let t=1.8,n=0;t<AV;t+=1.9,n++){ for(const sd of [-1,1]){ const x=mx+nrm[0]*t+px*sd*2.0,y=my+nrm[1]*t+py*sd*2.0; add(n%2===0?'b_colonna':pk(['statua_re','statua_guerriero']),x,y,aN/D+(sd<0?90:-90),{s:n%2===0?.8:.7}); } } } }
  /* cortile/vicoletti: collegamenti brevi tra lane parallele non servono; la griglia basta */
  const SMALL=['c_casetta','c_casetta2','c_casa_stretta','c_casa_grande','c_casa_ali','c_locanda'], BIG=['c_palazzo_l','c_isolato','c_isolato_pietra','c_palazzo'];
  const fp={}; for(const k of [...SMALL,...BIG]){ const I=__ISO[k]; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const v of I.vol){ const b=v.r!==undefined?[v.cx-v.r,v.cy-v.r,v.cx+v.r,v.cy+v.r]:[v.x,v.y,v.x+v.w,v.y+v.h]; x0=Math.min(x0,b[0]);y0=Math.min(y0,b[1]);x1=Math.max(x1,b[2]);y1=Math.max(y1,b[3]); } fp[k]=[(x1-x0)/2,(y1-y0)/2]; }
  const DB={a:0,poly:0,edge:0,road:0,pl:0,keep:0,hit:0,ok:0}; const okHouse=(r,m_)=>{ DB.a++; for(const [x,y] of r.pts){ if(!inPoly(x,y)){DB.poly++;return false;} if(dEdge(x,y)<2.1){DB.edge++;return false;} if(roadD(x,y)<m_){DB.road++;return false;} if(pl(x,y,.5)){DB.pl++;return false;} if(inKeep(x,y,1)){DB.keep++;return false;} } DB.ok++; return true; };
  const pickHouse=(maxHH,near,tiny)=>{ if(tiny){ const k=pk(['c_casetta2','c_casetta','c_casetta2']); return [k,.7*cfg.houseS]; } for(let t=0;t<14;t++){ const big=near&&R()<cfg.bigShare; const k=pk(big?BIG:SMALL); const sc=(big?.5:(k==='c_locanda'?.66:.74))*cfg.houseS; if(fp[k][1]*sc<=maxHH)return [k,sc]; } return ['c_casetta2',.74*cfg.houseS]; };
  /* ---- case in fila lungo ogni strada (fronte verso la strada), anche attorno alla piazza ---- */
  const plz=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[P[0]+(a*(plaza[2]+.9))*ct-(b*(plaza[3]+.9))*st,P[1]+(a*(plaza[2]+.9))*st+(b*(plaza[3]+.9))*ct]);
  const plzLine=[]; for(let i=0;i<4;i++)for(let k=0;k<12;k++)plzLine.push([plz[i][0]+(plz[i+1][0]-plz[i][0])*k/12,plz[i][1]+(plz[i+1][1]-plz[i][1])*k/12]); plzLine.push(plzLine[0]);
  const frontage=(r,near,tiny)=>{ const pts=r.pts; const cum=[0]; for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+hyp(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])); const tot=cum[cum.length-1];
    const at=s=>{ let i=1; while(i<cum.length-1&&cum[i]<s)i++; const u=(s-cum[i-1])/(cum[i]-cum[i-1]||1); const p=pts[i-1],q=pts[i]; return [p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,ang(p,q)]; };
    for(const side of [-1,1]){ let s=.3; while(s<tot-.8){ const [px,py,a]=at(s); const [k,sc]=pickHouse(near?2.6:1.95,near,tiny); let hw=fp[k][0]*sc,hh=fp[k][1]*sc; const rot=side>0?a:a+Math.PI; const dist=r.w/2+.45+hh; const cx=px+Math.sin(a)*side*dist, cy=py-Math.cos(a)*side*dist; const ro=rect(cx,cy,hw,hh,rot);
        /* la casa e' ancorata alla strada: l'asse lungo e' parallelo alla strada */ if(okHouse(ro,.35)&&!hits(ro,-.08)){ placed.push(ro); add(k,cx,cy,rot/D,{s:sc}); s+=hw*2+rn(.12,.4)*cfg.gap+(R()<.07*cfg.gap?rn(1.2,2.2):0); } else s+=.7; } } };
  /* chiesetta sul bordo della piazza */
  if(cfg.church){ const hwc=4.2,hhc=1.9; let done=false; const tr=[]; for(const sd of [-1,1])for(const u of [-4,-3,-2,2,3,4,-5,5])tr.push([u,sd*(plaza[3]+.9+hhc),sd<0?th:th+Math.PI]); for(const sd of [-1,1])for(const v of [-2.6,-1.5,1.5,2.6])tr.push([sd*(plaza[2]+.9+hhc),v,sd<0?th-Math.PI/2:th+Math.PI/2]);
    tr.sort(()=>R()-.5); for(const [u,v,rot] of tr){ if(done)break; const q=pu(u,v); const ro=rect(q[0],q[1],hwc,hhc,rot); if(!okHouse(ro,.35)||hits(ro,.1))continue; placed.push(ro); add('c_chiesa',q[0],q[1],rot/D,{s:.8}); done=true; } }
  frontage({pts:plzLine,w:0},true);
  fronts.filter(f=>f.w>=3).forEach(f=>frontage(f,true)); fronts.filter(f=>f.w<3).forEach(f=>frontage(f,false));
  if(cfg.fill)fronts.forEach(f=>frontage(f,false,true));
  /* ---- piazza: fontana al centro, banchi in due file, lampioni agli angoli ---- */
  if(cfg.fontana)add('c_fontana',P[0],P[1]); if(cfg.lamp>0)for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ const q=pu(a*(plaza[2]-.7),b*(plaza[3]-.6)); add('c_lampione',q[0],q[1]); }
  if(cfg.banchi)for(const v of [-plaza[3]*.65,plaza[3]*.65])for(let i=-2;i<=2;i++){ if(R()<.25||(i===0))continue; const q=pu(i*plaza[2]*.35,v+rn(-.15,.15)); add(pk(['v_cassa','v_botte','p_balle2','v_cassa','v_sacchi']),q[0],q[1],th/D+rn(-10,10)); }
  if(cfg.banchi){ const q=pu(-plaza[2]*.67,0); add('v_carro',q[0],q[1],th/D+90+rn(-8,8)); const q2=pu(plaza[2]*.67,.5); add('v_pozzo',q2[0],q2[1],0); }
  /* lampioni lungo le strade */
  for(const f of fronts){ for(let i=4;i<f.pts.length-4;i+=7){ if(R()>cfg.lamp)continue; const p=f.pts[i],q=f.pts[i+1],a=ang(p,q),s=R()<.5?1:-1; if(pl(p[0],p[1],1.5)||inKeep(p[0],p[1],2))continue; const x=p[0]-Math.sin(a)*s*(f.w/2+.35),y=p[1]+Math.cos(a)*s*(f.w/2+.35); if(!hits(rect(x,y,.3,.3,0),0)&&inPoly(x,y))add('c_lampione',x,y); } }
  /* orti, cortili e alberi negli spazi liberi della citta' */
  for(let i=0;i<900;i++){ const x=rn(24,86),y=rn(16,66); if(!inPoly(x,y)||dEdge(x,y)<2.6||roadD(x,y)<.9||pl(x,y,.6)||inKeep(x,y,1))continue; const nearA=(()=>{ let d=1e9,a=0; for(const f of fronts)for(let k=1;k<f.pts.length;k+=2){ const v=hyp(x-f.pts[k][0],y-f.pts[k][1]); if(v<d){ d=v; a=ang(f.pts[k-1],f.pts[k]); } } return a; })(); if(R()<.18){ if(R()>cfg.props)continue; const ro=rect(x,y,.7,.7,0); if(okHouse(ro,.5)&&!hits(ro,.2)){ placed.push(ro); add(pk(['v_botte','v_cassa','v_catasta']),x,y,nearA/D+rn(-8,8)); } } else { if(R()>cfg.innerTrees)continue; const ro=rect(x,y,1,1,0); if(okHouse(ro,.5)&&!hits(ro,.2)){ placed.push(ro); add('albero',x,y,rn(0,360),{s:rn(.45,.7),r:40,pal:pk(winter?['verde']:['verde','verde','arancio'])}); } } }
  /* ---- fuori dalle mura ---- */
  const out=(x,y,m_=3)=>!inPoly(x,y)&&dEdge(x,y)>m_&&rv(x,y)>3.5&&roadD(x,y)>1.2&&x>-1&&x<111&&y<79;
  /* fattorie: casa, capanno, fieno, pozzo e orto recintato con staccionata */
  const farm=(ox,oy,a)=>{ const c=Math.cos(a),s_=Math.sin(a); const L=(u,v)=>[ox+u*c-v*s_,oy+u*s_+v*c]; const ro=rect(...L(0,4.6),6.8,6.2,a); if(ro.pts.some(q_=>inPoly(q_[0],q_[1])||dEdge(q_[0],q_[1])<2.5||q_[0]<1||q_[0]>109||q_[1]>77||q_[1]<1||rv(q_[0],q_[1])<3.2||roadD(q_[0],q_[1])<.4))return false; if(hits(ro,.6))return false; placed.push(ro);
    const ad=a/D; let p=L(-3.8,-.4); add('v_casa_legno',p[0],p[1],ad+rn(-3,3),{s:.8}); p=L(3.6,-.5); add('v_capanno',p[0],p[1],ad+rn(-6,6),{s:.9}); p=L(6.2,1.5); add('v_fieno',p[0],p[1],rn(0,180)); p=L(-6.4,1.7); add('v_catasta',p[0],p[1],ad+90);
    p=L(-.5,1.3); add('v_pozzo',p[0],p[1],0);
    const fx=[[-6.2,3.2,6.2,3.2],[6.2,3.2,6.2,10.6],[6.2,10.6,-6.2,10.6],[-6.2,10.6,-6.2,3.2]]; fx.forEach(([x0,y0,x1,y1],si)=>{ const len=hyp(x1-x0,y1-y0),n=Math.round(len/2.5); for(let k=0;k<n;k++){ const t=(k+.5)/n; const u=x0+(x1-x0)*t,v=y0+(y1-y0)*t; if(si===0&&Math.abs(u)<1.3)continue; const q=L(u,v); add('v_staccionata',q[0],q[1],ad+(si%2?90:0),{len:len/n}); } });
    for(const [u,v] of [[-3.1,5.4],[3.1,5.4],[-3.1,8.6],[3.1,8.6]]){ const q=L(u,v); add('v_orto',q[0],q[1],ad,{len:5.0,wid:2.4}); } return true; };
  let nf=0; for(let tr=0;tr<1500&&nf<cfg.farms;tr++){ const pts=outer[Math.floor(R()*outer.length)]; const i=4+Math.floor(R()*(pts.length-8)); const p=pts[i],q=pts[i+1]; if(!p||!q)continue; const a=ang(p,q),side=R()<.5?1:-1; const dirx=Math.sin(a)*side,diry=-Math.cos(a)*side; const rot=Math.atan2(diry,dirx)-Math.PI/2; const dist=rn(4.6,9); if(farm(p[0]+dirx*dist,p[1]+diry*dist,rot))nf++; }
  for(const pts of outer){ for(let i=8;i<pts.length-2;i+=3){ if(R()>cfg.cottages)continue; const p=pts[i],q=pts[i+1],a=ang(p,q),side=R()<.5?1:-1; const k=pk(SMALL),sc=.74; const hw=fp[k][0]*sc,hh=fp[k][1]*sc; const dist=1.3+.75+hh; const cx=p[0]+Math.sin(a)*side*dist,cy=p[1]-Math.cos(a)*side*dist; const rot=side>0?a:a+Math.PI; const ro=rect(cx,cy,hw,hh,rot); if(!out(cx,cy,3.4)||ro.pts.some(q_=>!out(q_[0],q_[1],3)||inPoly(q_[0],q_[1]))||hits(ro,1))continue; placed.push(ro); add(k,cx,cy,rot/D,{s:sc}); } }
  let nt=0; for(let i=0;i<2600&&nt<cfg.trees;i++){ const cl=R()<.6,x=rn(1,109),y=rn(1,77); { const vv=toUV(x,y)[1]; if(!out(x,y,3.4)&&!(rv(x,y)<-3&&vv>1))continue; if(RV!=='none'&&Math.abs(rv(x,y))<3.6)continue; } const ro=rect(x,y,1.2,1.2,0); if(hits(ro,.1))continue; placed.push(ro); add('albero',x,y,rn(0,360),{s:rn(.75,1.35),r:55,pal:pk(winter?['verde']:['verde','verde','verde','giallo'])}); nt++; if(cl)for(let q=0;q<3;q++){ const u=x+rn(-2.6,2.6),v=y+rn(-2.6,2.6); if((out(u,v,3.4)||(v<ry(u)-3&&v>1))&&Math.abs(v-ry(u))>3.6&&!hits(rect(u,v,1,1,0),.1)){ placed.push(rect(u,v,1,1,0)); add('albero',u,v,rn(0,360),{s:rn(.7,1.2),r:50,pal:'verde'}); } } }
  for(let i=0;i<cfg.bushes;i++){ const x=rn(1,109),y=rn(1,77); if(out(x,y,2.6)&&!hits(rect(x,y,.7,.7,0),.1))add('cespuglio',x,y,rn(0,360),{r:Math.round(rn(13,22))}); }
  for(let i=0;i<cfg.rocks;i++){ const x=rn(1,109),y=rn(1,77); if(out(x,y,4)&&!hits(rect(x,y,1.2,1.2,0),.5)){ placed.push(rect(x,y,1.2,1.2,0)); add('roccia',x,y,rn(0,360),{s:rn(.5,.9)}); } }
  m.objects=OBJS; m.opts=Object.assign(m.opts||{},{erba:'pano',base:'pano',inverno:false,neveEdifici:true,usura:1});
  const core={W,H,poly:V,roads:roads,plaza:cfg.plaza>0?[P[0],P[1],plaza[2],plaza[3],th]:null,walls:walls,wt:wt,ramps:ramps,wallT:cfg.wallT}; m.pano=core; m.cfg=cfg; m.seed=seed; m.light='day';
  PANO=Object.assign({},core,{map:m,winter:false}); return m; };
})();
