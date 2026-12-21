/* Regione: mappa di una regione su un solo foglio (A4 o A3), stile pergamena ad acquerello.
   Generatore casuale (stesso seme = stessa mappa) + procedura guidata + stampa. */
const RG_W=1600,RG_H=1130,RG_G=2,RG_GW=800,RG_GH=565;
const RG_DEF={shape:'isola',size:1,rough:1,chains:5,mh:1,rivers:1,lakes:2,forestT:.55,hills:true,marsh:true,dunes:true,
 cap:1,towns:3,vills:6,forts:2,watch:4,abbey:true,magic:true,ruins:true,roads:true,ports:true,fields:true,borders:3,rhumb:true,
 legend:true,scale:true,rose:true,banner:true,ship:true,names:true,title:'Valdoria',subtitle:'Il Regno di'};
const rgRaf=()=>new Promise(r=>setTimeout(r,0));
function rgFbm(w,h,oct,base,pers,rg){ const out=new Float32Array(w*h); let a=1,tot=0;
  for(let o=0;o<oct;o++){ const n=base*Math.pow(2,o),gw=n+3,gh=Math.round(n*w/h)+3; const g=new Float32Array(gw*gh); for(let i=0;i<g.length;i++)g[i]=rg();
    const xi=new Int32Array(w),xf=new Float32Array(w); for(let x=0;x<w;x++){ const u=x/(w-1)*(gw-1.001); xi[x]=u|0; const f=u-xi[x]; xf[x]=f*f*(3-2*f); }
    for(let y=0;y<h;y++){ const v=y/(h-1)*(gh-1.001),yi=v|0; let fy=v-yi; fy=fy*fy*(3-2*fy);
      for(let x=0;x<w;x++){ const i=yi*gw+xi[x],fx=xf[x]; const t=g[i]+(g[i+1]-g[i])*fx,b=g[i+gw]+(g[i+gw+1]-g[i+gw])*fx; out[y*w+x]+=a*(t+(b-t)*fy); } }
    tot+=a; a*=pers; }
  let mn=1e9,mx=-1e9; for(let i=0;i<out.length;i++){ out[i]/=tot; if(out[i]<mn)mn=out[i]; if(out[i]>mx)mx=out[i]; }
  const k=1/(mx-mn||1); for(let i=0;i<out.length;i++)out[i]=(out[i]-mn)*k; return out; }
function rgBlur(src,w,h,s){ if(s<.3)return src.slice(); const r=Math.max(1,Math.ceil(s*2.5)),k=new Float32Array(2*r+1); let t=0; for(let i=-r;i<=r;i++){ k[i+r]=Math.exp(-i*i/(2*s*s)); t+=k[i+r]; } for(let i=0;i<k.length;i++)k[i]/=t;
  const tmp=new Float32Array(w*h),out=new Float32Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ let a=0; for(let i=-r;i<=r;i++){ const xx=Math.min(w-1,Math.max(0,x+i)); a+=src[y*w+xx]*k[i+r]; } tmp[y*w+x]=a; }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ let a=0; for(let i=-r;i<=r;i++){ const yy=Math.min(h-1,Math.max(0,y+i)); a+=tmp[yy*w+x]*k[i+r]; } out[y*w+x]=a; }
  return out; }
/* distanza (in celle) dal più vicino bersaglio (mask=1) */
function rgEdt(mask,w,h){ const INF=1e9,d=new Float32Array(w*h),R2=1.41421356; for(let i=0;i<d.length;i++)d[i]=mask[i]?0:INF;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){ const i=y*w+x; let v=d[i]; if(x>0&&d[i-1]+1<v)v=d[i-1]+1; if(y>0){ if(d[i-w]+1<v)v=d[i-w]+1; if(x>0&&d[i-w-1]+R2<v)v=d[i-w-1]+R2; if(x<w-1&&d[i-w+1]+R2<v)v=d[i-w+1]+R2; } d[i]=v; }
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){ const i=y*w+x; let v=d[i]; if(x<w-1&&d[i+1]+1<v)v=d[i+1]+1; if(y<h-1){ if(d[i+w]+1<v)v=d[i+w]+1; if(x<w-1&&d[i+w+1]+R2<v)v=d[i+w+1]+R2; if(x>0&&d[i+w-1]+R2<v)v=d[i+w-1]+R2; } d[i]=v; }
  return d; }
/* linee di livello (marching squares) → lista di polilinee [[x,y],...] */
function rgContour(F,w,h,lv){ const segs=new Map(),key=(a,b)=>a+'_'+b; const out=[]; const ptOf=(x,y,e)=>{ // e: 0 top,1 right,2 bottom,3 left
    const v00=F[y*w+x],v10=F[y*w+x+1],v01=F[(y+1)*w+x],v11=F[(y+1)*w+x+1]; const t=(a,b)=>(lv-a)/((b-a)||1e-9);
    if(e===0)return [x+t(v00,v10),y,'h'+y+'_'+x]; if(e===1)return [x+1,y+t(v10,v11),'v'+y+'_'+(x+1)]; if(e===2)return [x+t(v01,v11),y+1,'h'+(y+1)+'_'+x]; return [x,y+t(v00,v01),'v'+y+'_'+x]; };
  const table=[[],[[3,0]],[[0,1]],[[3,1]],[[1,2]],[[3,0],[1,2]],[[0,2]],[[3,2]],[[3,2]],[[0,2]],[[0,1],[3,2]],[[1,2]],[[3,1]],[[0,1]],[[3,0]],[]];
  const adj=new Map();
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){ const c=(F[y*w+x]>lv?1:0)|(F[y*w+x+1]>lv?2:0)|(F[(y+1)*w+x+1]>lv?4:0)|(F[(y+1)*w+x]>lv?8:0); if(c===0||c===15)continue;
    for(const [a,b] of table[c]){ const p=ptOf(x,y,a),q=ptOf(x,y,b); if(!adj.has(p[2]))adj.set(p[2],{p,n:[]}); if(!adj.has(q[2]))adj.set(q[2],{p:q,n:[]}); adj.get(p[2]).n.push(q[2]); adj.get(q[2]).n.push(p[2]); } }
  const used=new Set();
  for(const [k0] of adj){ if(used.has(k0))continue;
    let prev=null,cur=k0,start=k0,g=0;
    for(;;){ const nb=adj.get(cur).n.filter(z=>z!==prev); if(g++>200000)break; if(!nb.length){ start=cur; break; } const nx=nb[0]; if(nx===k0){ start=k0; break; } prev=cur; cur=nx; start=cur; if(adj.get(cur).n.length===1)break; }
    const line=[]; prev=null; cur=start; g=0;
    for(;;){ used.add(cur); line.push(adj.get(cur).p); if(g++>200000)break; const nb=adj.get(cur).n.filter(z=>z!==prev&&!used.has(z)); if(!nb.length){ if(adj.get(cur).n.some(z=>z===start)&&line.length>2)line.push(adj.get(start).p); break; } prev=cur; cur=nb[0]; }
    if(line.length>8)out.push(line.map(p=>[p[0],p[1]])); }
  return out; }
function rgSmooth(p,k,it,closed){ let a=p.map(q=>[q[0],q[1]]); const n=a.length; if(n<3)return a; for(let t=0;t<it;t++){ const b=new Array(n); for(let i=0;i<n;i++){ let sx=0,sy=0,c=0; for(let j=-k;j<=k;j++){ let ii=i+j; if(closed)ii=(ii%n+n)%n; else ii=Math.min(n-1,Math.max(0,ii)); sx+=a[ii][0]; sy+=a[ii][1]; c++; } b[i]=[sx/c,sy/c]; } a=b; } return a; }
class RgHeap{ constructor(){ this.a=[]; } get size(){ return this.a.length; } push(k,v){ const a=this.a; a.push([k,v]); let i=a.length-1; while(i>0){ const p=(i-1)>>1; if(a[p][0]<=a[i][0])break; [a[p],a[i]]=[a[i],a[p]]; i=p; } }
  pop(){ const a=this.a,t=a[0],l=a.pop(); if(a.length){ a[0]=l; let i=0; for(;;){ let m=i,L=2*i+1,R=L+1; if(L<a.length&&a[L][0]<a[m][0])m=L; if(R<a.length&&a[R][0]<a[m][0])m=R; if(m===i)break; [a[m],a[i]]=[a[i],a[m]]; i=m; } } return t; } }
const RG_NB=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]];
/* percorso di costo minimo su griglia Wd×Hd; cost = Float32Array, pass = Uint8Array */
function rgDijk(cost,pass,Wd,Hd,sy,sx,gy,gx){ const INF=1e18,dist=new Float64Array(Wd*Hd).fill(INF),prev=new Int32Array(Wd*Hd).fill(-1); const hp=new RgHeap(); dist[sy*Wd+sx]=0; hp.push(0,sy*Wd+sx); const goal=gy*Wd+gx;
  while(hp.size){ const [d,i]=hp.pop(); if(d>dist[i])continue; if(i===goal)break; const y=(i/Wd)|0,x=i-y*Wd;
    for(const [dy,dx] of RG_NB){ const yy=y+dy,xx=x+dx; if(yy<0||xx<0||yy>=Hd||xx>=Wd)continue; const j=yy*Wd+xx; if(!pass[j])continue; const nd=d+cost[j]*(dy&&dx?1.414:1); if(nd<dist[j]){ dist[j]=nd; prev[j]=i; hp.push(nd,j); } } }
  if(dist[goal]>=INF)return null; const p=[]; let i=goal; while(i!==sy*Wd+sx&&i>=0){ p.push([(i/Wd)|0,i%Wd]); i=prev[i]; } p.push([sy,sx]); return p.reverse(); }
async function rgGen(cfg0,seed,SC,prog,els0,keep){
 prog=prog||(()=>{}); SC=SC||1; const cfg=Object.assign({},RG_DEF,cfg0||{});
 const W=RG_W,H=RG_H,G=RG_G,GW=RG_GW,GH=RG_GH,NG=GW*GH; let rg=mulberry((seed|0)*7+13);
 const rn=()=>{ let u=0; while(!u)u=rg(); const v=rg(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
 const ri=(a,b)=>a+Math.floor(rg()*(b-a)); const cl=(v,a,b)=>v<a?a:v>b?b:v; const pick1=a=>a[Math.floor(rg()*a.length)];
 const C=(r,g,b,a)=>`rgba(${(r*255)|0},${(g*255)|0},${(b*255)|0},${a===undefined?1:a})`;
 const gix=(x,y)=>cl((y/G)|0,0,GH-1)*GW+cl((x/G)|0,0,GW-1);
 /* ---------- terra e mare ---------- */
 const shape=cfg.shape,sz=cfg.size;
 const nz=rgFbm(GW,GH,6,shape==='arcipelago'?8:3,(shape==='arcipelago'?.55:.52)+(cfg.rough-1)*.08,rg);
 const h0=new Float32Array(NG); const chn=shape==='arcipelago'?rgFbm(GW,GH,3,3,.5,rg):null; const chn2=shape==='arcipelago'?rgFbm(GW,GH,3,4,.5,rg):null;
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){ const xx=x*G,yy=y*G; let d;
   if(shape==='costa')d=Math.pow((xx-W*1.05)/(W*.80*sz),2)+Math.pow((yy-H*.5)/(H*.62*sz),2);
   else if(shape==='arcipelago')d=Math.pow((xx-W*.5)/(W*.50*sz),2)+Math.pow((yy-H*.48)/(H*.46*sz),2);
   else d=Math.pow((xx-W*.5)/(W*.40*sz),2)+Math.pow((yy-H*.46)/(H*.40*sz),2);
   h0[y*GW+x]=shape==='arcipelago'?(1.35*nz[y*GW+x]-.95*Math.pow(d,1.0)-.04-.5*Math.exp(-Math.pow((chn[y*GW+x]-.5)/.05,2))-.5*Math.exp(-Math.pow((chn2[y*GW+x]-.5)/.05,2))):(.95*nz[y*GW+x]-.75*Math.pow(d,1.1)+.28); }
 const hh=rgBlur(h0,GW,GH,1);
 let land=new Uint8Array(NG); for(let i=0;i<NG;i++)land[i]=hh[i]>.30?1:0;
 { const lab=new Int32Array(NG),st=[]; let nl=0; const keep=new Uint8Array(NG);
   for(let i=0;i<NG;i++){ if(!land[i]||lab[i])continue; nl++; let cnt=0; const cells=[]; st.length=0; st.push(i); lab[i]=nl;
     while(st.length){ const j=st.pop(); cells.push(j); const y=(j/GW)|0,x=j-y*GW; for(const [dy,dx] of [[0,1],[0,-1],[1,0],[-1,0]]){ const yy=y+dy,xx=x+dx; if(yy<0||xx<0||yy>=GH||xx>=GW)continue; const k=yy*GW+xx; if(land[k]&&!lab[k]){ lab[k]=nl; st.push(k); } } }
     if(cells.length>375)for(const j of cells)keep[j]=1; }
   land=keep; }
 const seaM=new Uint8Array(NG),landM=land; for(let i=0;i<NG;i++)seaM[i]=land[i]?0:1;
 const dLand=rgEdt(seaM,GW,GH),dSea=rgEdt(landM,GW,GH);
 const sdRaw=new Float32Array(NG); for(let i=0;i<NG;i++)sdRaw[i]=land[i]?dLand[i]-.5:-(dSea[i]-.5);
 const sd=rgBlur(sdRaw,GW,GH,1);
 const rid=rgFbm(GW,GH,5,3,.5,rg); for(let i=0;i<NG;i++)rid[i]=1-Math.abs(rid[i]*2-1);
 const forest=rgFbm(GW,GH,4,4,.5,rg);
 const mm=new Uint8Array(NG);
 const markC=(arr,x,y,r,v)=>{ const gx0=(x/G)|0,gy0=(y/G)|0,gr=Math.ceil(r/G); for(let dy=-gr;dy<=gr;dy++)for(let dx=-gr;dx<=gr;dx++){ if(dx*dx+dy*dy>(r/G)*(r/G))continue; const xx=gx0+dx,yy=gy0+dy; if(xx>=0&&yy>=0&&xx<GW&&yy<GH)arr[yy*GW+xx]=v===undefined?1:v; } };
 const isLand=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&land[gix(x,y)]===1;
 const dLandPx=(x,y)=>dLand[gix(x,y)]*G, dSeaPx=(x,y)=>dSea[gix(x,y)]*G;
 /* ---------- carta e acqua di base (acquerello) ---------- */
 const pn=rgFbm(GW,GH,6,3,.6,rg),pn2=rgFbm(GW,GH,3,2,.5,rg),wc=rgFbm(GW,GH,5,4,.55,rg);
 const BR=new Float32Array(NG),BG=new Float32Array(NG),BB=new Float32Array(NG);
 const seaBlur=rgBlur(seaM.map?Float32Array.from(seaM):seaM,GW,GH,1.1),landBlur=rgBlur(Float32Array.from(land),GW,GH,.75);
 const fzArr=new Float32Array(NG); for(let i=0;i<NG;i++)fzArr[i]=(forest[i]>cfg.forestT&&hh[i]<.55&&land[i])?1:0; const fzm=rgBlur(fzArr,GW,GH,3);
 for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){ const i=y*GW+x,X=x*G,Y=y*G;
   let v=Math.pow(Math.pow((X-W/2)/(W/2),2)+Math.pow((Y-H/2)/(H/2),2),1.5)/1.4; const vig=cl(1-.22*v,.65,1);
   const k1=(.86+.22*pn[i])*(.94+.10*pn2[i])*vig; let r=.90*k1,g=.83*k1*.97,b=.68*k1*.92;
   const m=seaBlur[i]; if(m>0){ const gd=Math.exp(-dSea[i]*G/70); const br=(.20+.10*wc[i])*(1-.22*gd),bg=(.50+.12*wc[i])*(1-.22*gd),bb=(.72+.10*wc[i])*(1-.22*gd); const f=.9+.2*wc[i];
     const mr=(r*.45+br*.55)*f,mg=(g*.45+bg*.55)*f,mb=(b*.45+bb*.55)*f; r=r*(1-m)+mr*m; g=g*(1-m)+mg*m; b=b*(1-m)+mb*m; }
   const ln=landBlur[i]; if(ln>0){ const fz=fzm[i]*ln; r=r*(1-.35*fz)+.45*.35*fz*r; g=g*(1-.35*fz)+.55*.35*fz*g; b=b*(1-.35*fz)+.30*.35*fz*b;
     const hm=cl((hh[i]-.45)/.3,0,1)*ln; r=r*(1-.25*hm)+.55*.25*hm*r; g=g*(1-.25*hm)+.45*.25*hm*g; b=b*(1-.25*hm)+.35*.25*hm*b; }
   BR[i]=cl(r,0,1); BG[i]=cl(g,0,1); BB[i]=cl(b,0,1); }
 const bc=document.createElement('canvas'); bc.width=GW; bc.height=GH; { const bx=bc.getContext('2d'),id=bx.createImageData(GW,GH); for(let i=0;i<NG;i++){ id.data[i*4]=BR[i]*255; id.data[i*4+1]=BG[i]*255; id.data[i*4+2]=BB[i]*255; id.data[i*4+3]=255; } bx.putImageData(id,0,0); }
 const cv=document.createElement('canvas'); cv.width=W*SC; cv.height=H*SC; const c=cv.getContext('2d'); c.scale(SC,SC); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.drawImage(bc,0,0,W,H);
 c.lineCap='round'; c.lineJoin='round';
 const terr=(x,y)=>{ const i=gix(x,y); return [BR[i],BG[i],BB[i]]; };
 const poly=(p,close)=>{ c.beginPath(); c.moveTo(p[0][0],p[0][1]); for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]); if(close)c.closePath(); };
 const fillStroke=(fill,stroke,lw)=>{ if(fill){ c.fillStyle=fill; c.fill(); } if(stroke){ c.strokeStyle=stroke; c.lineWidth=lw||1; c.stroke(); } };
 const wob=(p,amp)=>p.map(q=>[q[0]+(rg()-.5)*2*amp,q[1]+(rg()-.5)*2*amp]);
 const ink=[.20,.13,.09], INK='rgba(43,28,18,', INKc=a=>`rgba(43,28,18,${a})`;
 const ic=(a)=>C(ink[0],ink[1],ink[2],a);
 const lnG=(pts)=>pts.map(p=>[p[0]*G,p[1]*G]);
 const poisson=(cands,mind,maxn,grid0)=>{ const cs=Math.max(4,mind),cell=new Map(),out=[]; const m2=mind*mind; const arr=cands.slice(); for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rg()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
   for(const [x,y] of arr){ const cx=Math.floor(x/cs),cy=Math.floor(y/cs); let ok=true; for(let a=-1;a<=1&&ok;a++)for(let b=-1;b<=1;b++){ const l=cell.get((cx+a)+','+(cy+b)); if(l)for(const q of l){ if((q[0]-x)*(q[0]-x)+(q[1]-y)*(q[1]-y)<=m2){ ok=false; break; } } if(!ok)break; }
     if(ok){ out.push([x,y]); const k=cx+','+cy; if(!cell.has(k))cell.set(k,[]); cell.get(k).push([x,y]); if(out.length>=maxn)break; } }
   return out; };
 const zoneCands=(fn)=>{ const o=[]; for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){ const i=y*GW+x; if(fn(i,x,y))o.push([x*G+rg()*G,y*G+rg()*G]); } return o; };
 prog(.08); await rgRaf();
 /* ---------- raggi dei venti (solo sul mare) e costa ---------- */
 const isCl=l=>Math.hypot(l[0][0]-l[l.length-1][0],l[0][1]-l[l.length-1][1])<3;
 const isClG=l=>Math.hypot(l[0][0]-l[l.length-1][0],l[0][1]-l[l.length-1][1])<.5;
 const coastLines=rgContour(sd,GW,GH,0).map(l=>lnG(rgSmooth(l,1,1,isClG(l))));
 if(cfg.rhumb){ const lc=document.createElement('canvas'); lc.width=GW; lc.height=GH; { const lx=lc.getContext('2d'),id=lx.createImageData(GW,GH); for(let i=0;i<NG;i++){ id.data[i*4+3]=Math.min(255,landBlur[i]*300); } lx.putImageData(id,0,0); }
   const tc=document.createElement('canvas'); tc.width=W*SC; tc.height=H*SC; const t=tc.getContext('2d'); t.scale(SC,SC); t.strokeStyle='rgba(38,56,82,.22)'; t.lineWidth=.8; for(const [cx0,cy0] of [[W-135,135],[300,640],[W*.62,H*.93]])for(let k=0;k<16;k++){ const a=k*Math.PI/8; t.beginPath(); t.moveTo(cx0,cy0); t.lineTo(cx0+Math.cos(a)*2400,cy0+Math.sin(a)*2400); t.stroke(); }
   t.setTransform(1,0,0,1,0,0); t.globalCompositeOperation='destination-out'; t.imageSmoothingEnabled=true; t.drawImage(lc,0,0,W*SC,H*SC); c.drawImage(tc,0,0,W,H); }
 for(const [lv,al,lw] of [[4,.55,1],[8.5,.40,.9],[15,.26,.8],[23,.16,.7]]){ for(const l of rgContour(sd,GW,GH,-lv)){ if(l.length<30)continue; { const q=wob(lnG(rgSmooth(l,1,1,isClG(l))),.8); poly(q,isCl(q)); } c.strokeStyle=ic(al); c.lineWidth=lw; c.stroke(); } }
 for(const k of coastLines){ poly(wob(k,.7),isCl(k)); c.strokeStyle=ic(1); c.lineWidth=2; c.stroke(); }
 for(let i=0;i<260;i++){ const x=40+rg()*(W-80),y=40+rg()*(H-80); if(isLand(x,y)||dSeaPx(x,y)<55)continue; c.strokeStyle=ic(.45); c.lineWidth=.9; c.beginPath(); c.moveTo(x-6,y); c.bezierCurveTo(x-3,y-3,x,y-3,x+1,y); c.bezierCurveTo(x+3,y+3,x+6,y+3,x+8,y); c.stroke(); }
 prog(.18); await rgRaf();
 /* =============== ELEMENTI: decisione (generazione) =============== */
 const GEN=!els0; const els=GEN?[]:els0; let nid=1; for(const e of els)if(e.id>=nid)nid=e.id+1;
 const E=(t,o)=>{ o.t=t; o.id=nid++; els.push(o); return o; };
 const sd_=()=>(rg()*1e9)|0; const r1=v=>Math.round(v*10)/10; const rp=p=>p.map(q=>[r1(q[0]),r1(q[1])]);
 const occ=[]; const occAdd=(x0,y0,x1,y1)=>occ.push([x0,y0,x1,y1]); const occFree=(x0,y0,x1,y1,p)=>{ p=p||0; for(const o of occ)if(x0-p<o[2]&&x1+p>o[0]&&y0-p<o[3]&&y1+p>o[1])return false; return true; };
 const mmAt=(x,y)=>mm[gix(x,y)]===1;
 const SY=['va','lo','ri','en','dor','ma','sel','ta','gar','mon','bel','fio','ca','ne','ur','sa','pi','ro','al','is','tre','lu','vi','no'],EN=['ia','ora','ento','ara','ona','ino','ella','ago','esta','ano','eto'];
 const cap=s=>s[0].toUpperCase()+s.slice(1); const usedN=new Set();
 const nm=()=>{ for(let t=0;t<50;t++){ let s=''; const n=ri(1,3); for(let i=0;i<n;i++)s+=pick1(SY); if(rg()<.7)s+=pick1(EN); s=cap(s); if(!usedN.has(s)){ usedN.add(s); return s; } } return cap(pick1(SY)+pick1(EN)); };
 for(const e of els)if(e.name)usedN.add(e.name.replace(/^(Porto|Rocca|Torre|Faro|Lago|Monti|Selva|Isola|Rovine di|Menhir di|Piana di|Abbazia di|Tana di|Miniere di) /,''));
 /* ---------- decorazioni: posizioni ---------- */
 const LW=480,LH=cfg.legend?170:0,TW=540,TH=104,M=34;
 const landFrac=(x0,y0,x1,y1)=>{ let n=0,t=0; for(let y=y0;y<y1;y+=14)for(let x=x0;x<x1;x+=14){ t++; if(isLand(x,y))n++; } return n/Math.max(1,t); };
 const cor={tl:[M,M],tr:[W-M,M],bl:[M,H-M],br:[W-M,H-M]};
 const rectAt=(k,w,h)=>{ const [x,y]=cor[k]; const x0=k[1]==='l'?x:x-w,y0=k[0]==='t'?y:y-h; return [x0,y0,x0+w,y0+h]; };
 const topK=['tl','tr'].sort((a,b)=>landFrac(...rectAt(a,TW,TH))-landFrac(...rectAt(b,TW,TH)));
 const botK=['bl','br'].sort((a,b)=>landFrac(...rectAt(a,LW,LH||120))-landFrac(...rectAt(b,LW,LH||120)));
 const DEC={}; { DEC.banner=rectAt(topK[0],TW,TH); const R=54; DEC.rose=rectAt(topK[1],R*2+30,R*2+40); DEC.legend=rectAt(botK[0],LW,LH); DEC.scale=[DEC.banner[0],DEC.banner[3]+4,DEC.banner[0]+330,DEC.banner[3]+54]; }
 const sites=els.filter(e=>e.t==='site'||e.t==='poi'); const lakes=els.filter(e=>e.t==='lake').map(e=>[e.x,e.y,e.rx]);
 const rpaths=[]; const rivmask=new Uint8Array(W*H);
 const lineMask=(x0,y0,x1,y1)=>{ const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0))); for(let s=0;s<=n;s++){ const x=Math.round(x0+(x1-x0)*s/n),y=Math.round(y0+(y1-y0)*s/n); if(x>=0&&y>=0&&x<W&&y<H)rivmask[y*W+x]=1; } };
 const ds=4,Wd=W/ds,Hd=H/ds,ND=Wd*Hd;
 const ld=new Uint8Array(ND); for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){ const i=(2*y)*GW+2*x; ld[y*Wd+x]=land[i]; }
 const roadsRec=[],bridgesRec=[],portsRec=[],provs=[],chains=[];
 if(GEN){
 /* ---------- catene montuose ---------- */
 const hs=rgBlur(hh,GW,GH,4),cgx=new Float32Array(NG),cgy=new Float32Array(NG);
 for(let y=1;y<GH-1;y++)for(let x=1;x<GW-1;x++){ cgx[y*GW+x]=hs[y*GW+x+1]-hs[y*GW+x-1]; cgy[y*GW+x]=hs[(y+1)*GW+x]-hs[(y-1)*GW+x]; }
 const hp=[]; for(let i=0;i<NG;i++)if(hh[i]>.52&&land[i]&&rid[i]>.75)hp.push(i);
 for(let tries=0;chains.length<cfg.chains&&tries<500&&hp.length;tries++){ const i0=hp[Math.floor(rg()*hp.length)],x0=(i0%GW)*G,y0=((i0/GW)|0)*G;
   if(chains.some(ch=>ch.some(q=>(x0-q[0])**2+(y0-q[1])**2<70*70)))continue;
   let ang=rg()*2*Math.PI,L=ri(150,520),px=x0,py=y0,dang=0; const pts=[[px,py]];
   for(let it=0;it<L/6;it++){ dang=.85*dang+rn()*.05; const gi_=gix(px,py),tx=cgx[gi_],ty=cgy[gi_],nrm=Math.hypot(tx,ty)+1e-6;
     ang+=dang; let vx=Math.cos(ang)+.4*tx/nrm,vy=Math.sin(ang)+.4*ty/nrm; ang=Math.atan2(vy,vx); px+=Math.cos(ang)*6; py+=Math.sin(ang)*6;
     if(!(px>60&&px<W-60&&py>60&&py<H-60)||!isLand(px,py)||hh[gix(px,py)]<.36)break; pts.push([px,py]); }
   if(pts.length>22)chains.push(pts); }
 const chainPts=[]; for(const ch of chains)for(const q of ch)chainPts.push(q);
 for(const P of chains){ const n=P.length; for(let i=0;i<n;i+=3){ const t=i/(n-1),env=Math.max(.18,Math.pow(Math.sin(Math.PI*t),.55))*(.75+.5*rg()); const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)]; let dx=b[0]-a[0],dy=b[1]-a[1]; const dl=Math.hypot(dx,dy)+1e-6; dx/=dl; dy/=dl;
     for(let k=0;k<(env>.75?2:1);k++){ const off=rn()*(5+7*env)*(k===0?1:1.6); const px=P[i][0]-dy*off+rn()*2,py=P[i][1]+dx*off+rn()*2; const sc=env*(k===0?1:.7)*(.75+.5*rg()); E('peak',{x:r1(px),y:r1(py),sc:Math.round(sc*100)/100,s:sd_(),mh:cfg.mh}); markC(mm,px,py-14,26); } } }
 prog(.30); await rgRaf();
 /* ---------- fiumi ---------- */
 const hd=new Float32Array(ND),nzd=rgFbm(Wd,Hd,4,6,.5,rg);
 for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){ const i=(2*y)*GW+2*x; hd[y*Wd+x]=(hh[i]+hh[i+1]+hh[i+GW]+hh[i+GW+1])/4+.012*nzd[y*Wd+x]; }
 const acc=new Float32Array(ND),fillv=new Float32Array(ND).fill(1e9),par=new Int32Array(ND).fill(-1),seen=new Uint8Array(ND);
 if(cfg.rivers>0){ const hpq=new RgHeap();
   for(let i=0;i<ND;i++)if(!ld[i])seen[i]=1;
   for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){ const i=y*Wd+x; if(ld[i])continue; for(const [dy,dx] of RG_NB){ const yy=y+dy,xx=x+dx; if(yy<0||xx<0||yy>=Hd||xx>=Wd)continue; const j=yy*Wd+xx; if(ld[j]&&seen[j]!==2){ seen[j]=2; fillv[j]=hd[j]; par[j]=i; hpq.push(hd[j],j); } } }
   while(hpq.size){ const [e,i]=hpq.pop(); const y=(i/Wd)|0,x=i-y*Wd; for(const [dy,dx] of RG_NB){ const yy=y+dy,xx=x+dx; if(yy<0||xx<0||yy>=Hd||xx>=Wd)continue; const j=yy*Wd+xx; if(ld[j]&&!seen[j]){ seen[j]=2; const f_=Math.max(hd[j],e+1e-4); fillv[j]=f_; par[j]=i; hpq.push(f_,j); } } }
   const lcells=[]; for(let i=0;i<ND;i++)if(ld[i]){ acc[i]=1+5*cl((hd[i]-.45)/.15,0,1); lcells.push(i); }
   lcells.sort((a,b)=>fillv[b]-fillv[a]); for(const i of lcells){ const p=par[i]; if(p>=0&&ld[p])acc[p]+=acc[i]; }
   const sorted=lcells.map(i=>acc[i]).sort((a,b)=>a-b); const pc=cfg.rivers===1?.965:cfg.rivers===3?.92:.945; const T=sorted[Math.floor(pc*(sorted.length-1))];
   const rc=new Uint8Array(ND),haschild=new Uint8Array(ND); for(const i of lcells)if(acc[i]>T)rc[i]=1; for(const i of lcells)if(rc[i]){ const p=par[i]; if(p>=0&&rc[p])haschild[p]=1; }
   const heads=lcells.filter(i=>rc[i]&&!haschild[i]).sort((a,b)=>acc[b]-acc[a]); const used=new Uint8Array(ND); const paths=[];
   for(const h0_ of heads){ const p=[]; let i=h0_; for(;;){ p.push(i); if(used[i])break; used[i]=1; const q=par[i]; if(q<0)break; i=q; if(!ld[i]){ p.push(i); break; } } if(p.length>12)paths.push(p); }
   let macc=0; for(let i=0;i<ND;i++)if(acc[i]>macc)macc=acc[i];
   for(const p of paths){ rpaths.push(p); let pts=p.map(i=>[((i%Wd)+.5)*ds,(((i/Wd)|0)+.5)*ds]); let ac=p.map(i=>acc[i]); pts=rgSmooth(pts,2,2,false);
     const n=pts.length,ac2=new Array(n); for(let k=0;k<n;k++){ const f=k/(n-1)*(ac.length-1),a=Math.floor(f),b=Math.min(ac.length-1,a+1); ac2[k]=ac[a]+(ac[b]-ac[a])*(f-a); }
     const arc=[0]; for(let k=1;k<n;k++)arc.push(arc[k-1]+Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1])); const ph=rg()*6;
     const np=pts.map((q,k)=>{ const a=pts[Math.max(0,k-1)],b=pts[Math.min(n-1,k+1)]; let dx=b[0]-a[0],dy=b[1]-a[1]; const dl=Math.hypot(dx,dy)+1e-6; dx/=dl; dy/=dl; const amp=(3+6*cl(ac2[k]/(macc*.15),0,1))*cl(arc[k]/60,0,1); const o=Math.sin(arc[k]*.045+ph)*amp; return [q[0]-dy*o,q[1]+dx*o]; });
     pts=rgSmooth(np,2,2,false); const ws=pts.map((q,k)=>Math.round((.45+1.15*Math.sqrt(Math.min(1,ac2[k]/(macc*.5))))*100)/100);
     E('river',{p:rp(pts),w:ws}); for(let i=1;i<n;i++)lineMask(pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1]); } }
 prog(.42); await rgRaf();
 /* ---------- colline, paludi, dune, laghi ---------- */
 if(cfg.hills){ const cs=zoneCands((i)=>land[i]&&hh[i]>.40&&hh[i]<.56&&!mm[i]&&dLand[i]>3); for(const [x,y] of poisson(cs,22,260)){ const w=10+rg()*10; E('hill',{x:r1(x),y:r1(y),w:r1(w)}); } }
 if(cfg.marsh){ const cs=zoneCands((i)=>land[i]&&hh[i]<.40&&forest[i]<.4&&dLand[i]>4&&pn2[i]>.55); for(const [x,y] of poisson(cs,15,120))E('marsh',{x:r1(x),y:r1(y)}); }
 const dry=rgFbm(GW,GH,4,3,.5,rg);
 if(cfg.dunes){ const cs=zoneCands((i)=>land[i]&&hh[i]<.46&&dry[i]>.72&&!mm[i]&&forest[i]<.5&&dLand[i]>3); for(const [x,y] of poisson(cs,16,150))E('dune',{x:r1(x),y:r1(y)}); }
 { const nl=cfg.lakes; const rc=rpaths.filter(p=>p.length>30); for(let k=0;k<nl;k++){ let x,y; if(rc.length){ const p=pick1(rc),i=p[Math.floor(p.length*(.35+.3*rg()))]; x=((i%Wd)+.5)*ds; y=(((i/Wd)|0)+.5)*ds; } else { const cs=zoneCands((i)=>land[i]&&hh[i]<.45&&dLand[i]>6); if(!cs.length)break; [x,y]=pick1(cs); }
     if(!isLand(x,y)||dLandPx(x,y)<26||mmAt(x,y)||lakes.some(l=>Math.hypot(l[0]-x,l[1]-y)<110))continue; const rx=14+rg()*14,ry=rx*(.5+.3*rg()),rot=rg()*Math.PI; E('lake',{x:r1(x),y:r1(y),rx:r1(rx),ry:r1(ry),rot:Math.round(rot*100)/100,k,s:sd_()}); lakes.push([x,y,rx]); markC(mm,x,y,rx+4); } }
 prog(.50); await rgRaf();
 /* ---------- alberi ---------- */
 { const cs=zoneCands((i)=>land[i]&&forest[i]>cfg.forestT&&hh[i]<.60&&!mm[i]&&dLand[i]>1.5); for(const [x,y] of poisson(cs,9,2600)){ if(mm[gix(x,y)])continue; const el=hh[gix(x,y)]; E('tree',{x:r1(x),y:r1(y),sc:Math.round((.85+.4*rg())*100)/100,k:el>.46?0:1}); } }
 prog(.58); await rgRaf();
 /* ---------- insediamenti ---------- */
 const farFrom=(x,y,d)=>sites.every(s=>Math.hypot(s.x-x,s.y-y)>=d);
 const pickSite=(pred,md,tries)=>{ for(let t=0;t<(tries||600);t++){ const x=60+rg()*(W-120),y=80+rg()*(H-160); if(!isLand(x,y)||mmAt(x,y))continue; if(!farFrom(x,y,md))continue; if(!pred(x,y))continue; return [x,y]; } return null; };
 const addSite=(type,pred,md,label)=>{ const p=pickSite(pred,md); if(!p)return null; const s=E('site',{type,x:r1(p[0]),y:r1(p[1]),name:label?label(nm()):nm(),s:sd_()}); sites.push(s); return s; };
 const nearChain=(x,y,a,b)=>{ let m=1e9; for(const q of chainPts){ const d=Math.hypot(q[0]-x,q[1]-y); if(d<m)m=d; } return m>=a&&m<=b; };
 const rivNear=(x,y,r)=>{ for(let dy=-r;dy<=r;dy+=2)for(let dx=-r;dx<=r;dx+=2){ const xx=Math.round(x+dx),yy=Math.round(y+dy); if(xx>=0&&yy>=0&&xx<W&&yy<H&&rivmask[yy*W+xx])return true; } return false; };
 if(cfg.cap)addSite('capital',(x,y)=>dLandPx(x,y)>25&&hh[gix(x,y)]<.52&&rivNear(x,y,40)||false,120)||addSite('capital',(x,y)=>dLandPx(x,y)>20&&hh[gix(x,y)]<.52,120);
 let np_=cfg.ports?2:0; for(let k=0;k<cfg.towns;k++){ if(np_>0){ const s=addSite('town',(x,y)=>dLandPx(x,y)>8&&dLandPx(x,y)<26&&hh[gix(x,y)]<.5,95,n=>'Porto '+n); if(s){ s.port=true; np_--; continue; } } addSite('town',(x,y)=>dLandPx(x,y)>20&&hh[gix(x,y)]<.55,95); }
 for(let k=0;k<cfg.forts;k++)addSite('fort',(x,y)=>nearChain(x,y,40,170)&&dLandPx(x,y)>10,90,n=>'Rocca '+n)||addSite('fort',(x,y)=>dLandPx(x,y)>10,90,n=>'Rocca '+n);
 for(let k=0;k<cfg.vills;k++)addSite('village',(x,y)=>dLandPx(x,y)>9&&hh[gix(x,y)]<.58,48);
 for(let k=0;k<cfg.watch;k++)addSite('watch',(x,y)=>dLandPx(x,y)<30||hh[gix(x,y)]>.45,60,n=>'Torre '+n);
 { let nl_=2; for(const s of sites.filter(s=>s.type==='watch'&&dLandPx(s.x,s.y)<30)){ if(nl_<=0)break; s.type='light'; s.name='Faro '+s.name.replace('Torre ',''); nl_--; } }
 for(const s of sites)markC(mm,s.x,s.y,14);
 if(cfg.fields)for(const s of sites){ if(!['village','town','capital'].includes(s.type))continue; const nf=s.type==='village'?5:8; for(let k=0;k<nf;k++){ const a=rg()*Math.PI*2,r=(s.type==='village'?24:38)+rg()*20,x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r; if(!isLand(x,y)||dLandPx(x,y)<5||mmAt(x,y)||rivmask[Math.round(y)*W+Math.round(x)]||forest[gix(x,y)]>cfg.forestT+.1)continue; const w=11+rg()*9,h_=8+rg()*6,rot=a+Math.PI/2+rn()*.2; E('field',{x:r1(x),y:r1(y),w:r1(w),h:r1(h_),rot:Math.round(rot*100)/100,c:rg()<.5?0:1}); } }
 /* ---------- strade ---------- */
 const rcost=new Float32Array(ND),rpass=new Uint8Array(ND);
 for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){ const i=y*Wd+x; rpass[i]=ld[i]; if(!ld[i])continue; const gi=(2*y)*GW+2*x; let cst=1+1.6*cl((forest[gi]-cfg.forestT)*6,0,1)+3*cl(Math.hypot(cgx[gi],cgy[gi])*40,0,2)+(mm[gi]?30:0); let rv=0; for(let dy=0;dy<ds&&!rv;dy++)for(let dx=0;dx<ds;dx++)if(rivmask[(y*ds+dy)*W+x*ds+dx]){ rv=1; break; } cst+=rv*4; rcost[i]=cst; }
 const hubs=sites.filter(s=>['capital','town','fort'].includes(s.type)); const roadsL=[]; const gcell=s=>[cl(Math.round(s.y/ds),0,Hd-1),cl(Math.round(s.x/ds),0,Wd-1)];
 const roadPath=(a,b)=>{ const [ay,ax]=gcell(a),[by,bx]=gcell(b); return rgDijk(rcost,rpass,Wd,Hd,ay,ax,by,bx); };
 if(cfg.roads&&hubs.length>1){ const done=new Set(),link=(a,b,main)=>{ const k=a.x+','+a.y+'|'+b.x+','+b.y,k2=b.x+','+b.y+'|'+a.x+','+a.y; if(done.has(k)||done.has(k2))return; done.add(k); const p=roadPath(a,b); if(p)roadsL.push({p,main}); };
   const inT=[hubs[0]],rest=hubs.slice(1); while(rest.length){ let bd=1e9,bi=0,bj=null; for(let i=0;i<rest.length;i++)for(const t of inT){ const d=Math.hypot(rest[i].x-t.x,rest[i].y-t.y); if(d<bd){ bd=d; bi=i; bj=t; } } link(bj,rest[bi],true); inT.push(rest.splice(bi,1)[0]); }
   for(const s of sites.filter(s=>s.type==='village')){ let best=null,bd=1e9; for(const h of hubs){ const d=Math.hypot(h.x-s.x,h.y-s.y); if(d<bd){ bd=d; best=h; } } if(best&&bd<260)link(s,best,false); }
   for(const h of hubs){ if(h.type==='fort')continue; let best=null,bd=1e9; for(const o of hubs){ if(o===h||o.type==='fort')continue; const d=Math.hypot(o.x-h.x,o.y-h.y); if(d<bd){ bd=d; best=o; } } if(best&&rg()<.5)link(h,best,false); } }
 for(const r of roadsL){ let pts=r.p.map(([y,x])=>[(x+.5)*ds,(y+.5)*ds]); pts=rgSmooth(pts,2,3,false); E('road',{p:rp(pts),main:r.main}); let last=-99; for(let i=1;i<pts.length;i++){ const x=Math.round(pts[i][0]),y=Math.round(pts[i][1]); if(x<0||y<0||x>=W||y>=H)continue; if(rivmask[y*W+x]&&i-last>8){ last=i; if(hubs.every(h=>Math.hypot(h.x-x,h.y-y)>45))bridgesRec.push([pts[i][0],pts[i][1],Math.atan2(pts[i][1]-pts[i-1][1],pts[i][0]-pts[i-1][0])]); } } }
 if(cfg.bridges!==false)for(const [x,y,a] of bridgesRec)E('bridge',{x:r1(x),y:r1(y),a:Math.round(a*100)/100});
 prog(.68); await rgRaf();
 /* ---------- porti, rotte, luoghi particolari, confini ---------- */
 const seaPass=new Uint8Array(ND),seaCost=new Float32Array(ND); for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){ const i=y*Wd+x; seaPass[i]=!ld[i]?1:0; const dd=dSea[(2*y)*GW+2*x]*G; seaCost[i]=1+(dd<30?(30-dd)/6:0); }
 if(cfg.ports)for(const s of sites.filter(s=>s.port)){ let best=null,bd=1e9; for(let a=0;a<48;a++){ const an=a/48*Math.PI*2; for(let r=6;r<70;r+=3){ const x=s.x+Math.cos(an)*r,y=s.y+Math.sin(an)*r; if(x<10||y<10||x>W-10||y>H-10)break; if(!isLand(x,y)){ if(r<bd){ bd=r; best=[x,y,an]; } break; } } } if(best){ s.pier=[r1(best[0]),r1(best[1]),Math.round(best[2]*100)/100]; portsRec.push(s); } }
 for(const s of portsRec){ const [px,py,an]=s.pier; const ex=px+Math.cos(an)*16,ey=py+Math.sin(an)*16,nx=-Math.sin(an),ny=Math.cos(an); E('pier',{x:s.x,y:s.y,px,py,an,of:s.id}); for(const [x,y] of [[ex+Math.cos(an)*14+nx*10,ey+Math.sin(an)*14+ny*10],[ex+Math.cos(an)*22-nx*8,ey+Math.sin(an)*22-ny*8]])E('ship',{x:r1(x),y:r1(y),sc:.7,flip:rg()<.5?1:0}); }
 if(portsRec.length>1){ const a=portsRec[0].pier,b=portsRec[1].pier; const p=rgDijk(seaCost,seaPass,Wd,Hd,cl(Math.round(a[1]/ds),0,Hd-1),cl(Math.round(a[0]/ds),0,Wd-1),cl(Math.round(b[1]/ds),0,Hd-1),cl(Math.round(b[0]/ds),0,Wd-1)); if(p){ let pts=p.map(([y,x])=>[(x+.5)*ds,(y+.5)*ds]); pts=rgSmooth(pts,3,3,false); E('route',{p:rp(pts)}); } }
 const addPoi=(type,pred,md,label)=>{ const p=pickSite(pred,md||55,500); if(!p)return; const s=E('poi',{type:'poi',poi:type,x:r1(p[0]),y:r1(p[1]),name:label?label(nm()):nm()}); sites.push(s); markC(mm,p[0],p[1],10); };
 if(cfg.ruins){ addPoi('ruins',(x,y)=>dLandPx(x,y)>10,60,n=>'Rovine di '+n); addPoi('stones',(x,y)=>hh[gix(x,y)]<.5&&dLandPx(x,y)>10,60,n=>'Menhir di '+n); addPoi('battle',(x,y)=>hh[gix(x,y)]<.45&&dLandPx(x,y)>14,70,n=>'Piana di '+n); }
 if(cfg.abbey)addPoi('abbey',(x,y)=>hh[gix(x,y)]>.38&&dLandPx(x,y)>12,60,n=>'Abbazia di '+n);
 if(cfg.magic){ addPoi('wizard',(x,y)=>dLandPx(x,y)>14,70,n=>'Torre di '+n); addPoi('lair',(x,y)=>nearChain(x,y,20,140),70,n=>'Tana di '+n); addPoi('mine',(x,y)=>nearChain(x,y,15,90),55,n=>'Miniere di '+n); }
 if(cfg.borders>=2){ const n=cfg.borders; const seeds=[]; for(let t=0;t<400&&seeds.length<n;t++){ const x=100+rg()*(W-200),y=100+rg()*(H-200); if(!isLand(x,y)||dLandPx(x,y)<30)continue; if(seeds.every(q=>Math.hypot(q[0]-x,q[1]-y)>220))seeds.push([x,y]); }
   if(seeds.length>=2){ const wx=rgFbm(GW,GH,3,3,.5,rg),wy=rgFbm(GW,GH,3,3,.5,rg); const pid=new Int8Array(NG).fill(-1); for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){ const i=y*GW+x; if(!land[i])continue; const X=x*G+(wx[i]-.5)*160,Y=y*G+(wy[i]-.5)*160; let b=1e9,bk=0; for(let k=0;k<seeds.length;k++){ const d=Math.hypot(X-seeds[k][0],Y-seeds[k][1]); if(d<b){ b=d; bk=k; } } pid[i]=bk; }
     for(let k=0;k<seeds.length;k++){ const f=new Float32Array(NG); let sx=0,sy=0,cn=0; for(let i=0;i<NG;i++){ if(pid[i]===k){ f[i]=1; sx+=i%GW; sy+=(i/GW)|0; cn++; } else if(land[i])f[i]=0; else f[i]=.5; } provs.push({k,cx:sx/cn*G,cy:sy/cn*G,n:cn}); const fb=rgBlur(f,GW,GH,1.2);
       for(const l of rgContour(fb,GW,GH,.5)){ const pts=rgSmooth(lnG(l),1,1,false); let seg=[]; const flush=()=>{ if(seg.length>3)E('border',{p:rp(seg)}); seg=[]; }; for(const q of pts){ if(isLand(q[0],q[1])&&dLandPx(q[0],q[1])>3)seg.push(q); else flush(); } flush(); } } } }
 for(const s of sites){ const hw=s.type==='capital'?34:s.type==='town'?24:s.type==='fort'?16:12; occAdd(s.x-hw,s.y-hw*.9-6,s.x+hw,s.y+hw*.5+6); }
 prog(.80); await rgRaf();
 }
 const chainsL=chains;
 /* =============== testo =============== */
 const HAS_LS='letterSpacing' in c; const HALO='rgba(238,224,192,.88)';
 const setF=(size,font,it,ls)=>{ c.font=`${it?'italic ':''}${size}px "${font}", Georgia, serif`; if(HAS_LS)c.letterSpacing=(ls||0)+'px'; };
 const tw=(s,size,font,it,ls)=>{ setF(size,font,it,ls); return c.measureText(s).width-(ls||0); };
 const drawT=(s,x,y,size,font,it,ls,col,halo,ang)=>{ setF(size,font,it,ls); c.save(); c.translate(x,y); if(ang)c.rotate(ang); c.textAlign='center'; c.textBaseline='middle'; const ox=HAS_LS?(ls||0)/2:0; if(halo!==false){ c.lineJoin='round'; c.strokeStyle=HALO; c.lineWidth=Math.max(2.5,size*.28); c.strokeText(s,ox,0); } c.fillStyle=col||'rgba(43,28,18,.95)'; c.fillText(s,ox,0); c.restore(); if(HAS_LS)c.letterSpacing='0px'; };
 /* =============== scritte: decisione =============== */
 if(GEN){
 if(cfg.banner)occAdd(...DEC.banner); if(cfg.legend)occAdd(...DEC.legend); if(cfg.rose)occAdd(...DEC.rose); if(cfg.scale)occAdd(...DEC.scale);
 const rectOk=(x0,y0,x1,y1,sea)=>{ if(x0<M+4||y0<M+4||x1>W-M-4||y1>H-M-4)return false; if(!occFree(x0,y0,x1,y1,3))return false; if(sea===true){ for(let y=y0;y<=y1;y+=8)for(let x=x0;x<=x1;x+=16)if(isLand(x,y)||dSeaPx(x,y)<22)return false; } return true; };
 const landOk=(r)=>{ for(const [x,y] of [[(r[0]+r[2])/2,(r[1]+r[3])/2],[r[0],(r[1]+r[3])/2],[r[2],(r[1]+r[3])/2]]){ if(!isLand(x,y)||dLandPx(x,y)<4)return false; } for(let y=r[1];y<=r[3];y+=8)for(let x=r[0];x<=r[2];x+=12)if(mmAt(x,y))return false; return true; };
 const tryLabel=(s,size,font,it,ls,cands,sea,col,needLand)=>{ const w=tw(s,size,font,it,ls)+4,h=size*1.2; for(const [x,y] of cands){ const r=[x-w/2,y-h/2,x+w/2,y+h/2]; if(rectOk(...r,sea)&&(!needLand||landOk(r))){ occAdd(...r); return E('label',{x:r1(x),y:r1(y),text:s,size,font,it:it?1:0,ls:ls||0,col:col||''}); } } return null; };
 const rndC=(n,f)=>{ const o=[]; for(let i=0;i<n;i++){ const x=M+60+rg()*(W-2*M-120),y=M+40+rg()*(H-2*M-80); if(!f||f(x,y))o.push([x,y]); } return o; };
 if(cfg.names){
   const SEAC='rgba(24,52,84,.88)'; const sn=[['Mare '+pick1(['Sussurrante','Cinereo','dei Venti','dell’Alba'])],['Oceano del '+pick1(['Tramonto','Perduto','Silenzio'])],['Golfo '+pick1(['Cinereo','dell’Alba','delle Nebbie'])]]; for(let k=0;k<3;k++){ tryLabel(sn[k][0],k===1?30:26,'MDG Fell',true,k===1?10:7,rndC(240,(x,y)=>!isLand(x,y)&&dSeaPx(x,y)>70),true,SEAC); }
   if(shape==='arcipelago'){ const lab=new Int32Array(NG); let nl=0; const comps=[]; for(let i=0;i<NG;i++){ if(!land[i]||lab[i])continue; nl++; const st=[i]; lab[i]=nl; let sx=0,sy=0,cn=0; while(st.length){ const j=st.pop(); const y=(j/GW)|0,x=j-y*GW; sx+=x; sy+=y; cn++; for(const [dy,dx] of [[0,1],[0,-1],[1,0],[-1,0]]){ const yy=y+dy,xx=x+dx; if(yy<0||xx<0||yy>=GH||xx>=GW)continue; const k=yy*GW+xx; if(land[k]&&!lab[k]){ lab[k]=nl; st.push(k); } } } comps.push([cn,sx/cn*G,sy/cn*G]); } comps.sort((a,b)=>b[0]-a[0]); for(const cp of comps.slice(0,4))tryLabel('Isola '+nm(),18,'MDG Fell',true,4,[[cp[1],cp[2]+16],[cp[1],cp[2]-16],[cp[1],cp[2]+36],[cp[1],cp[2]-36],[cp[1]+50,cp[2]],[cp[1]-50,cp[2]]],false,'rgba(43,28,18,.8)',true); }
   for(const P of chains.slice(0,4)){ const m=P[Math.floor(P.length/2)],a=P[Math.floor(P.length*.4)],b=P[Math.floor(P.length*.6)]; let ang=Math.atan2(b[1]-a[1],b[0]-a[0]); if(ang>Math.PI/2)ang-=Math.PI; if(ang<-Math.PI/2)ang+=Math.PI; ang=cl(ang,-.5,.5); const nx=-Math.sin(ang),ny=Math.cos(ang); const s='Monti '+nm(),w=tw(s,17,'MDG Fell',true,5)+4; for(const off of [46,-46,70,-70]){ const x=m[0]+nx*off,y=m[1]+ny*off; const hw=Math.abs(Math.cos(ang))*w/2+12,hh_=Math.abs(Math.sin(ang))*w/2+12; const r=[x-hw,y-hh_,x+hw,y+hh_]; if(rectOk(...r,false)&&isLand(x,y)&&!mmAt(x,y)){ occAdd(...r); E('label',{x:r1(x),y:r1(y),text:s,size:17,font:'MDG Fell',it:1,ls:5,col:'rgba(70,40,24,.9)',ang:Math.round(ang*100)/100}); break; } } }
   { let bi=-1,bv=0; for(let i=0;i<NG;i++){ if(fzm[i]>bv&&land[i]){ bv=fzm[i]; bi=i; } } if(bi>=0){ const x0=(bi%GW)*G,y0=((bi/GW)|0)*G; tryLabel('Selva '+nm(),18,'MDG Fell',true,6,[[x0,y0],[x0+40,y0],[x0-40,y0],[x0,y0+40],[x0,y0-40],[x0+80,y0],[x0-80,y0]],false,'rgba(30,60,30,.9)',true); } }
   for(const l of lakes)tryLabel('Lago '+nm(),12,'MDG Fell',true,1,[[l[0],l[1]+l[2]*.7+12],[l[0],l[1]-l[2]*.7-12],[l[0]+l[2]+36,l[1]]],false,'rgba(24,52,84,.95)');
   const stF={capital:[20,'MDG Fell',false,3],town:[15,'MDG Fell',false,1],fort:[13,'MDG Fell',false,.5],village:[12,'MDG Fell',true,0],watch:[11,'MDG Fell',true,0],light:[11,'MDG Fell',true,0],poi:[11,'MDG Fell',true,0]};
   for(const s of sites.slice().sort((a,b)=>({capital:0,town:1,fort:2}[a.type]??3)-({capital:0,town:1,fort:2}[b.type]??3))){ const f=stF[s.type]; let txt=s.name; if(s.type==='capital')txt=s.name.toUpperCase(); const hw=s.type==='capital'?34:s.type==='town'?24:s.type==='fort'?18:s.type==='poi'?14:12; const sz=f[0]; const w=tw(txt,sz,f[1],f[2],f[3])/2+6; const cands=[[s.x,s.y+hw*.5+sz*.9+4],[s.x,s.y-hw-sz*.7-4],[s.x+hw+w,s.y],[s.x-hw-w,s.y],[s.x,s.y+hw*.5+sz*1.8+6]]; const lb=tryLabel(txt,sz,f[1],f[2],f[3],cands,false,s.type==='capital'?'rgba(60,24,14,.98)':undefined); if(lb)s.lab=lb.id; }
   for(const p of provs){ tryLabel(['Marca','Contea','Ducato','Granducato'][p.k%4]+' '+nm(),20,'MDG Fell',false,9,[[p.cx,p.cy],[p.cx+60,p.cy],[p.cx-60,p.cy],[p.cx,p.cy+50],[p.cx,p.cy-50],[p.cx+100,p.cy+30],[p.cx-100,p.cy-30],[p.cx+120,p.cy-40],[p.cx-120,p.cy+40]],false,'rgba(120,34,30,.7)',true); } }
 if(cfg.ship){ const q=rndC(300,(x,y)=>!isLand(x,y)&&dSeaPx(x,y)>90).find(([x,y])=>rectOk(x-30,y-36,x+30,y+14,true)); if(q){ E('ship',{x:r1(q[0]),y:r1(q[1]),sc:1.9,flip:0}); occAdd(q[0]-30,q[1]-36,q[0]+30,q[1]+14); } }
 }
 /* =============== disegno degli elementi =============== */
 const withSeed=el=>{ rg=mulberry((el.s||1)|0); };
 const mpeak=(x,y,sc,mhh)=>{ const wid=24+24*sc,ht=(10+30*sc)*(mhh||1); const apx=x+rn()*wid*.08,apy=y-ht; const lb=[x-wid/2,y+rn()],rb=[x+wid/2,y+rn()+1];
   const slope=(a,b,n_,rough)=>{ const o=[]; for(let i=1;i<n_;i++){ const t=i/n_; o.push([a[0]+(b[0]-a[0])*t+rn()*rough*Math.sin(Math.PI*t),a[1]+(b[1]-a[1])*t+rn()*rough*.5]); } return o; };
   const Ls=slope(lb,[apx,apy],7,1.9),Rs=slope([apx,apy],rb,7,1.9); const tc=terr(x,y); const full=[lb,...Ls,[apx,apy],...Rs,rb];
   const grad=(col,a0)=>{ const g=c.createLinearGradient(0,apy,0,y+2); g.addColorStop(0,C(col[0],col[1],col[2],a0)); g.addColorStop(.55,C(col[0],col[1],col[2],a0*.9)); g.addColorStop(1,C(col[0],col[1],col[2],0)); return g; };
   c.fillStyle='rgba(64,41,26,.10)'; c.save(); c.translate(x+wid*.25,y+2); c.scale(1,.25); c.beginPath(); c.arc(0,0,wid*.55,0,Math.PI*2); c.fill(); c.restore();
   poly(full,true); c.fillStyle=grad([tc[0]*1.08,tc[1]*1.06,tc[2]*1.02],1); c.fill();
   c.fillStyle=grad([.86,.79,.66],.55); c.fill();
   const ridge=[[apx,apy]]; for(const t of [.2,.4,.6,.8])ridge.push([apx+(x+wid*.04-apx)*t+rn()*1.3,apy+(y-apy)*t]); ridge.push([x+wid*.04,y]);
   poly([...ridge,rb,...Rs.slice().reverse()],true); c.fillStyle=grad([.30,.22,.18],.72); c.fill();
   poly(full); c.strokeStyle=grad([.17,.11,.07],.95); c.lineWidth=1; c.stroke();
   poly(ridge); c.strokeStyle=grad([.17,.11,.07],.8); c.lineWidth=.9; c.stroke();
   c.lineWidth=.6; const n_=Math.floor(wid/2.6);
   for(let i=0;i<n_;i++){ const t=(i+.5)/n_; if(t<.12)continue; const sx=ridge[2][0]+(rb[0]-ridge[2][0])*t*.9,sy=apy+(rb[1]-apy)*(.25+.5*t)*.7,L_=(y-sy)*(.35+.4*rg())*(1-t*.5); c.strokeStyle='rgba(43,28,18,.5)'; c.beginPath(); c.moveTo(sx-1,sy+3); c.lineTo(sx-1-t*2,sy+3+L_*.7); c.stroke(); }
   c.strokeStyle='rgba(43,28,18,.35)'; c.lineWidth=.6; for(let i=0;i<1+Math.floor(sc*2);i++){ const t=.25+.4*rg(),gx_=apx+(lb[0]-apx)*t*.8+3,gy_=apy+(lb[1]-apy)*t*.8+5; c.beginPath(); c.moveTo(gx_,gy_); c.lineTo(gx_+2+rg()*3,gy_+5+rg()*6); c.stroke(); }
   if(ht>30){ const zz=[[apx+(lb[0]-apx)*.28,apy+ht*.28],[apx-1,apy+ht*.17],[apx+(rb[0]-apx)*.22,apy+ht*.26],[apx+(rb[0]-apx)*.3,apy+ht*.30]]; poly([[apx,apy],...zz],true); c.fillStyle='rgba(247,245,237,.85)'; c.fill(); } };
 const WALL='rgb(226,214,188)',ROOF='rgb(150,72,48)',ROOF2='rgb(116,52,36)';
 const house=(x,y,s)=>{ const w=5*s,h=4*s; c.fillStyle='rgba(43,28,18,.2)'; c.fillRect(x-w/2+1.5,y,w,1.4*s); c.fillStyle=WALL; c.fillRect(x-w/2,y-h,w,h); c.strokeStyle=ic(.9); c.lineWidth=.7; c.strokeRect(x-w/2,y-h,w,h); c.beginPath(); c.moveTo(x-w/2-1,y-h); c.lineTo(x,y-h-3.6*s); c.lineTo(x+w/2+1,y-h); c.closePath(); c.fillStyle=ROOF; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x,y-h-3.6*s); c.lineTo(x+w/2+1,y-h); c.lineTo(x+1,y-h); c.closePath(); c.fillStyle=ROOF2; c.fill(); };
 const tower=(x,y,s,roof)=>{ const w=5*s,h=11*s; c.fillStyle='rgba(43,28,18,.22)'; c.fillRect(x-w/2+2,y-1,w,2.2*s); c.fillStyle='rgb(214,201,176)'; c.fillRect(x-w/2,y-h,w,h); c.fillStyle='rgba(43,28,18,.22)'; c.fillRect(x,y-h,w/2,h); c.strokeStyle=ic(.95); c.lineWidth=.8; c.strokeRect(x-w/2,y-h,w,h); if(roof){ c.beginPath(); c.moveTo(x-w/2-1,y-h); c.lineTo(x,y-h-6*s); c.lineTo(x+w/2+1,y-h); c.closePath(); c.fillStyle=ROOF; c.fill(); c.stroke(); } else { for(const dx of [-w/2,-w/6,w/6]){ c.fillStyle='rgb(214,201,176)'; c.fillRect(x+dx,y-h-2*s,w/3,2*s); c.strokeRect(x+dx,y-h-2*s,w/3,2*s); } } c.fillStyle=ic(.9); c.fillRect(x-.6,y-h*.6,1.2,2.4*s); };
 const wallRing=(x,y,r,tw_,n)=>{ c.beginPath(); c.ellipse(x,y,r,r*.62,0,0,Math.PI*2); c.strokeStyle='rgba(43,28,18,.55)'; c.lineWidth=tw_+1.6; c.stroke(); c.strokeStyle='rgb(206,193,168)'; c.lineWidth=tw_; c.stroke(); for(let k=0;k<n;k++){ const a=k/n*Math.PI*2+.4; tower(x+Math.cos(a)*r,y+Math.sin(a)*r*.62+3,.62,false); } };
 const village=(x,y)=>{ const o=[[-7,2],[0,-2],[7,3],[-2,6],[4,-5]]; o.sort((a,b)=>a[1]-b[1]); for(const [dx,dy] of o.slice(0,3+(rg()<.5?1:0)))house(x+dx,y+dy,.9+.15*rg()); };
 const townI=(x,y)=>{ wallRing(x,y,20,2.2,6); for(const [dx,dy] of [[-8,-2],[0,-5],[8,-2],[-4,3],[5,3],[0,0]])house(x+dx,y+dy+2,.95); tower(x,y-6,1.3,true); };
 const capitalI=(x,y)=>{ wallRing(x,y,30,2.6,8); const hs_=[[-18,0],[-10,-6],[10,-6],[18,0],[-12,5],[12,5],[0,7],[-4,-9],[6,-10]]; hs_.sort((a,b)=>a[1]-b[1]); for(const [dx,dy] of hs_)house(x+dx,y+dy+3,1); c.fillStyle='rgb(214,201,176)'; c.fillRect(x-9,y-10,18,10); c.strokeStyle=ic(.95); c.lineWidth=.9; c.strokeRect(x-9,y-10,18,10); tower(x-7,y-8,1.5,true); tower(x+7,y-8,1.5,true); tower(x,y-12,2,true); c.strokeStyle=ic(1); c.lineWidth=1; c.beginPath(); c.moveTo(x,y-32); c.lineTo(x,y-26); c.moveTo(x-2,y-30); c.lineTo(x+2,y-30); c.stroke(); };
 const fortI=(x,y)=>{ c.fillStyle='rgb(206,193,168)'; c.fillRect(x-11,y-9,22,13); c.strokeStyle=ic(.95); c.lineWidth=1; c.strokeRect(x-11,y-9,22,13); c.fillStyle=ic(.8); c.fillRect(x-2.5,y-1,5,5); tower(x-11,y-2,1.15,false); tower(x+11,y-2,1.15,false); tower(x-8,y-12,1.1,false); tower(x+8,y-12,1.1,false); tower(x,y-6,1.5,true); };
 const watchI=(x,y)=>tower(x,y,1.1,true);
 const lightI=(x,y)=>{ c.fillStyle='rgba(43,28,18,.2)'; c.beginPath(); c.ellipse(x+3,y+1,8,2.4,0,0,7); c.fill(); c.beginPath(); c.moveTo(x-4.5,y); c.lineTo(x-2.5,y-16); c.lineTo(x+2.5,y-16); c.lineTo(x+4.5,y); c.closePath(); c.fillStyle='rgb(236,228,208)'; c.fill(); c.strokeStyle=ic(.95); c.lineWidth=.8; c.stroke(); c.fillStyle=ROOF; c.fillRect(x-2.2,y-10,4.4,3); c.fillRect(x-2.5,y-16,5,2); c.fillStyle='rgb(240,200,90)'; c.fillRect(x-1.6,y-20,3.2,4); c.strokeRect(x-1.6,y-20,3.2,4); c.beginPath(); c.moveTo(x-3,y-20); c.lineTo(x,y-24); c.lineTo(x+3,y-20); c.closePath(); c.fillStyle=ROOF; c.fill(); c.stroke(); };
 const drawSite={village,town:townI,capital:capitalI,fort:fortI,watch:watchI,light:lightI};
 const ship=(x,y,s,flip)=>{ c.save(); c.translate(x,y); c.scale(s*(flip?-1:1),s); c.fillStyle='rgba(20,40,60,.25)'; c.beginPath(); c.ellipse(2,5,13,2.5,0,0,7); c.fill(); c.beginPath(); c.moveTo(-11,0); c.quadraticCurveTo(0,9,11,0); c.lineTo(8,-2); c.lineTo(-8,-2); c.closePath(); c.fillStyle='rgb(120,72,44)'; c.fill(); c.strokeStyle=ic(.95); c.lineWidth=.8; c.stroke(); c.strokeStyle=ic(1); c.beginPath(); c.moveTo(0,-2); c.lineTo(0,-18); c.stroke(); c.beginPath(); c.moveTo(1,-17); c.quadraticCurveTo(9,-12,1,-5); c.closePath(); c.fillStyle='rgb(244,236,216)'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-1,-15); c.quadraticCurveTo(-7,-10,-1,-5); c.closePath(); c.fill(); c.stroke(); c.restore(); };
 const poiI={ ruins:(x,y)=>{ c.strokeStyle=ic(.95); c.lineWidth=.9; for(const [dx,h_] of [[-7,9],[-2,5],[4,12],[9,4]]){ c.fillStyle='rgb(206,193,168)'; c.fillRect(x+dx-2,y-h_,4,h_); c.strokeRect(x+dx-2,y-h_,4,h_); } c.beginPath(); c.moveTo(x-10,y); c.lineTo(x+12,y); c.stroke(); },
  stones:(x,y)=>{ for(let k=0;k<6;k++){ const a=k/6*Math.PI*2,px=x+Math.cos(a)*8,py=y+Math.sin(a)*4.5; c.fillStyle='rgb(176,168,152)'; c.beginPath(); c.moveTo(px-1.8,py+1); c.lineTo(px-1.2,py-5); c.lineTo(px+1.2,py-5); c.lineTo(px+1.8,py+1); c.closePath(); c.fill(); c.strokeStyle=ic(.9); c.lineWidth=.7; c.stroke(); } },
  battle:(x,y)=>{ c.strokeStyle=ic(.95); c.lineWidth=1.4; c.beginPath(); c.moveTo(x-8,y+6); c.lineTo(x+8,y-8); c.moveTo(x+8,y+6); c.lineTo(x-8,y-8); c.stroke(); c.strokeStyle='rgb(150,40,36)'; c.lineWidth=.8; c.beginPath(); c.moveTo(x-8,y+6); c.lineTo(x+8,y-8); c.moveTo(x+8,y+6); c.lineTo(x-8,y-8); c.stroke(); },
  abbey:(x,y)=>{ c.fillStyle='rgb(222,210,184)'; c.fillRect(x-10,y-7,20,7); c.strokeStyle=ic(.95); c.lineWidth=.9; c.strokeRect(x-10,y-7,20,7); c.beginPath(); c.moveTo(x-11,y-7); c.lineTo(x-4,y-13); c.lineTo(x+11,y-7); c.closePath(); c.fillStyle=ROOF; c.fill(); c.stroke(); tower(x+8,y-2,1.1,true); c.beginPath(); c.moveTo(x+8,y-21); c.lineTo(x+8,y-17); c.moveTo(x+6.5,y-19.5); c.lineTo(x+9.5,y-19.5); c.stroke(); },
  wizard:(x,y)=>{ tower(x,y,1.5,false); c.beginPath(); c.moveTo(x-5.5,y-17); c.lineTo(x,y-29); c.lineTo(x+5.5,y-17); c.closePath(); c.fillStyle='rgb(70,62,120)'; c.fill(); c.strokeStyle=ic(.95); c.lineWidth=.8; c.stroke(); c.fillStyle='rgb(240,210,90)'; c.beginPath(); c.arc(x,y-21,1.3,0,7); c.fill(); },
  lair:(x,y)=>{ c.beginPath(); c.moveTo(x-12,y+2); c.quadraticCurveTo(x-10,y-14,x,y-14); c.quadraticCurveTo(x+10,y-14,x+12,y+2); c.closePath(); c.fillStyle='rgb(150,134,112)'; c.fill(); c.strokeStyle=ic(.95); c.lineWidth=.9; c.stroke(); c.beginPath(); c.moveTo(x-5,y+2); c.quadraticCurveTo(x-5,y-8,x,y-8); c.quadraticCurveTo(x+5,y-8,x+5,y+2); c.closePath(); c.fillStyle='rgb(30,20,16)'; c.fill(); c.fillStyle='rgb(200,60,40)'; c.fillRect(x-2.5,y-4,1.5,1.5); c.fillRect(x+1,y-4,1.5,1.5); },
  mine:(x,y)=>{ c.beginPath(); c.moveTo(x-8,y+1); c.lineTo(x-6,y-8); c.lineTo(x+6,y-8); c.lineTo(x+8,y+1); c.closePath(); c.fillStyle='rgb(160,140,110)'; c.fill(); c.strokeStyle=ic(.95); c.lineWidth=.9; c.stroke(); c.fillStyle='rgb(30,20,16)'; c.fillRect(x-3,y-5,6,6); c.strokeStyle='rgb(120,88,56)'; c.lineWidth=1.2; c.strokeRect(x-3,y-5,6,6); } };
 const iconFor=s=>s.t==='poi'?poiI[s.poi]:drawSite[s.type];
 const polyN=(p)=>{ c.beginPath(); c.moveTo(p[0][0],p[0][1]); for(let i=1;i<p.length;i++)c.lineTo(p[i][0],p[i][1]); };
 const DR={
  peak:e=>mpeak(e.x,e.y,e.sc,e.mh||cfg.mh),
  hill:e=>{ const {x,y,w}=e,hgt=w*.38; c.beginPath(); c.moveTo(x-w/2,y); c.bezierCurveTo(x-w*.3,y-hgt*1.2,x+w*.3,y-hgt*1.2,x+w/2,y); c.strokeStyle=ic(.55); c.lineWidth=.9; c.stroke(); c.beginPath(); c.moveTo(x+w*.1,y-hgt*.9); c.quadraticCurveTo(x+w*.3,y-hgt*.5,x+w*.42,y-1); c.strokeStyle=ic(.3); c.lineWidth=.6; c.stroke(); },
  marsh:e=>{ const {x,y}=e; c.strokeStyle='rgba(60,95,60,.8)'; c.lineWidth=.9; c.beginPath(); c.moveTo(x-5,y+1); c.lineTo(x+5,y+1); c.stroke(); for(const dx of [-3,0,3]){ c.beginPath(); c.moveTo(x+dx,y+1); c.lineTo(x+dx-1,y-4); c.moveTo(x+dx,y+1); c.lineTo(x+dx+1,y-4); c.stroke(); } c.strokeStyle='rgba(80,120,160,.7)'; c.beginPath(); c.moveTo(x-8,y+4); c.lineTo(x-3,y+4); c.moveTo(x+3,y+5); c.lineTo(x+8,y+5); c.stroke(); },
  dune:e=>{ const {x,y}=e; c.strokeStyle='rgba(120,85,45,.6)'; c.lineWidth=.9; c.beginPath(); c.moveTo(x-7,y+2); c.quadraticCurveTo(x-2,y-5,x+7,y+2); c.stroke(); c.strokeStyle='rgba(120,85,45,.35)'; c.beginPath(); c.moveTo(x-1,y-2); c.quadraticCurveTo(x+3,y-1,x+5,y+1); c.stroke(); },
  tree:e=>{ const {x,y}=e,s=e.sc||1;
     if(e.k===0){ c.fillStyle='rgba(43,28,18,.18)'; c.beginPath(); c.ellipse(x+2,y+1,4*s,1.4*s,0,0,7); c.fill(); c.beginPath(); c.moveTo(x,y-9*s); c.lineTo(x-4*s,y); c.lineTo(x+4*s,y); c.closePath(); c.fillStyle='rgb(54,86,52)'; c.fill(); c.beginPath(); c.moveTo(x,y-9*s); c.lineTo(x+4*s,y); c.lineTo(x+1,y); c.closePath(); c.fillStyle='rgba(25,50,30,.6)'; c.fill(); c.strokeStyle=ic(.55); c.lineWidth=.6; c.beginPath(); c.moveTo(x,y-9*s); c.lineTo(x-4*s,y); c.lineTo(x+4*s,y); c.closePath(); c.stroke(); }
     else { c.fillStyle='rgba(43,28,18,.18)'; c.beginPath(); c.ellipse(x+2,y+2,4.5*s,1.5*s,0,0,7); c.fill(); c.strokeStyle=ic(.6); c.lineWidth=.8; c.beginPath(); c.moveTo(x,y+1); c.lineTo(x,y-3*s); c.stroke(); c.beginPath(); c.arc(x,y-6*s,4.2*s,0,7); c.fillStyle='rgb(92,126,62)'; c.fill(); c.strokeStyle=ic(.55); c.lineWidth=.6; c.stroke(); c.beginPath(); c.arc(x-1.2*s,y-7.2*s,2*s,0,7); c.fillStyle='rgba(165,190,110,.55)'; c.fill(); } },
  field:e=>{ const {x,y,w,h:h_,rot}=e; c.save(); c.translate(x,y); c.rotate(rot); c.fillStyle=e.c?'rgba(120,140,70,.34)':'rgba(190,170,80,.38)'; c.fillRect(-w/2,-h_/2,w,h_); c.strokeStyle='rgba(60,45,20,.45)'; c.lineWidth=.6; c.strokeRect(-w/2,-h_/2,w,h_); c.beginPath(); for(let q=-h_/2+2;q<h_/2;q+=2.3){ c.moveTo(-w/2+1,q); c.lineTo(w/2-1,q); } c.strokeStyle='rgba(60,45,20,.28)'; c.stroke(); c.restore(); },
  lake:e=>{ const {x,y,rx,ry,rot,k}=e; const pts=[]; for(let a=0;a<24;a++){ const t=a/24*2*Math.PI,rr=1+.14*Math.sin(t*3+k)+.08*rn(); pts.push([x+(Math.cos(t)*rx*rr*Math.cos(rot)-Math.sin(t)*ry*rr*Math.sin(rot)),y+(Math.cos(t)*rx*rr*Math.sin(rot)+Math.sin(t)*ry*rr*Math.cos(rot))]); }
     const sm=rgSmooth(pts,1,1,true); poly(sm,true); c.fillStyle='rgb(112,165,205)'; c.fill(); c.strokeStyle='rgba(36,69,97,.95)'; c.lineWidth=1.4; c.stroke(); poly(sm.map(q=>[x+(q[0]-x)*.6,y+(q[1]-y)*.6]),true); c.strokeStyle='rgba(255,255,255,.35)'; c.lineWidth=.7; c.stroke(); },
  river:e=>{ const p=e.p,w=e.w||[]; for(let k=0;k<2;k++)for(let i=1;i<p.length;i++){ const w_=w[i]||1; c.strokeStyle=k===0?'rgba(36,69,97,.9)':'rgb(102,158,199)'; c.lineWidth=k===0?w_+.7:w_; c.beginPath(); c.moveTo(p[i-1][0],p[i-1][1]); c.lineTo(p[i][0],p[i][1]); c.stroke(); } },
  route:e=>{ polyN(e.p); c.setLineDash([2,5]); c.strokeStyle='rgba(120,30,30,.75)'; c.lineWidth=1.5; c.stroke(); c.setLineDash([]); },
  border:e=>{ polyN(e.p); c.setLineDash([9,4,2,4]); c.strokeStyle='rgba(140,36,36,.8)'; c.lineWidth=1.5; c.stroke(); c.setLineDash([]); },
  bridge:e=>{ c.save(); c.translate(e.x,e.y); c.rotate(e.a); c.fillStyle='rgb(150,115,75)'; c.fillRect(-4,-3.2,8,6.4); c.strokeStyle=ic(.9); c.lineWidth=.8; c.strokeRect(-4,-3.2,8,6.4); c.beginPath(); c.moveTo(-1.3,-3.2); c.lineTo(-1.3,3.2); c.moveTo(1.3,-3.2); c.lineTo(1.3,3.2); c.stroke(); c.restore(); },
  pier:e=>{ const {x:sx,y:sy,px,py,an}=e; const ex=px+Math.cos(an)*16,ey=py+Math.sin(an)*16; c.strokeStyle='rgb(120,88,56)'; c.lineWidth=3; c.beginPath(); c.moveTo(sx+Math.cos(an)*10,sy+Math.sin(an)*10); c.lineTo(ex,ey); c.stroke(); c.strokeStyle=ic(.9); c.lineWidth=.7; c.beginPath(); c.moveTo(sx+Math.cos(an)*10,sy+Math.sin(an)*10); c.lineTo(ex,ey); c.stroke(); const nx=-Math.sin(an),ny=Math.cos(an); c.strokeStyle='rgb(120,88,56)'; c.lineWidth=2.2; c.beginPath(); c.moveTo(px+Math.cos(an)*8+nx*8,py+Math.sin(an)*8+ny*8); c.lineTo(px+Math.cos(an)*8-nx*8,py+Math.sin(an)*8-ny*8); c.stroke(); },
  ship:e=>ship(e.x,e.y,e.sc||1,e.flip),
  site:e=>{ const f=iconFor(e); if(f)f(e.x,e.y); },
  poi:e=>{ const f=iconFor(e); if(f)f(e.x,e.y); },
  label:e=>{ drawT(e.text,e.x,e.y,e.size,e.font||'MDG Fell',e.it,e.ls,e.col||undefined,e.halo===0?false:true,e.ang); }
 };
 const LAY={peak:10,river:20,hill:30,marsh:30,dune:30,lake:35,tree:40,field:50,road:60,bridge:65,route:66,border:70,pier:75,ship:76,site:80,poi:80,label:100};
 const NOSEED={tree:1,hill:1,marsh:1,dune:1,field:1,river:1,route:1,border:1,bridge:1,pier:1,ship:1,label:1};
 const frameIn=(x0,y0,x1,y1)=>{ c.fillStyle='rgba(240,228,198,.93)'; c.fillRect(x0,y0,x1-x0,y1-y0); c.strokeStyle=ic(.95); c.lineWidth=2.2; c.strokeRect(x0,y0,x1-x0,y1-y0); c.lineWidth=.8; c.strokeRect(x0+5,y0+5,x1-x0-10,y1-y0-10); };
 const rose=(x,y,R)=>{ c.save(); c.translate(x,y); c.strokeStyle=ic(.9); c.lineWidth=1.1; c.fillStyle='rgba(240,228,198,.7)'; c.beginPath(); c.arc(0,0,R*.82,0,7); c.fill(); c.stroke(); c.beginPath(); c.arc(0,0,R*.68,0,7); c.lineWidth=.7; c.stroke(); for(let k=0;k<16;k++){ const a=k*Math.PI/8-Math.PI/2,L=k%4===0?R:k%2===0?R*.7:R*.5,wd=k%4===0?.2:.12; c.beginPath(); c.moveTo(Math.cos(a)*L,Math.sin(a)*L); c.lineTo(Math.cos(a+wd)*R*.12,Math.sin(a+wd)*R*.12); c.lineTo(0,0); c.lineTo(Math.cos(a-wd)*R*.12,Math.sin(a-wd)*R*.12); c.closePath(); c.fillStyle=k%2?'rgba(240,228,198,.95)':'rgba(90,48,30,.9)'; c.fill(); c.strokeStyle=ic(.9); c.lineWidth=.7; c.stroke(); } c.restore(); drawT('N',x,y-R-12,18,'MDG Uncial',false,0,'rgba(60,24,14,.95)'); };
 const drawDecor=(L)=>{
   if(cfg.banner){ const r=DEC.banner; frameIn(...r); const cx=(r[0]+r[2])/2; drawT(cfg.subtitle||'Il Regno di',cx,r[1]+27,20,'MDG Fell',true,1,'rgba(43,28,18,.9)',false); drawT((cfg.title||'Valdoria').toUpperCase(),cx,r[1]+66,42,'MDG Uncial',false,6,'rgba(60,24,14,.95)',false); c.strokeStyle=ic(.6); c.lineWidth=.8; c.beginPath(); c.moveTo(cx-170,r[1]+44); c.lineTo(cx+170,r[1]+44); c.stroke(); }
   if(cfg.legend){ const r=DEC.legend; frameIn(...r); const items=[]; const has=t=>L.some(s=>s.t==='site'&&s.type===t),hasP=t=>L.some(s=>s.poi===t),hasT=t=>L.some(s=>s.t===t);
     const I=(t,f,sc)=>items.push([t,f,sc||.6]); if(has('capital'))I('Capitale',capitalI,.42); if(has('town'))I('Città',townI,.6); if(has('village'))I('Villaggio',village,.7); if(has('fort'))I('Fortezza',fortI,.62); if(has('watch'))I('Torre di guardia',watchI,.8); if(has('light'))I('Faro',lightI,.6); if(hasP('abbey'))I('Abbazia',poiI.abbey,.62); if(hasP('ruins'))I('Rovine',poiI.ruins,.7); if(hasP('stones'))I('Menhir',poiI.stones,.8); if(hasP('wizard'))I('Torre del mago',poiI.wizard,.55); if(hasP('lair'))I('Tana',poiI.lair,.7); if(hasP('mine'))I('Miniera',poiI.mine,.8); if(hasP('battle'))I('Battaglia',poiI.battle,.7);
     if(hasT('peak'))I('Montagne',(x,y)=>{ rg=mulberry(5); mpeak(x,y+7,.35,1); },.8); if(hasT('tree'))I('Foresta',(x,y)=>{ c.fillStyle='rgb(54,86,52)'; c.beginPath(); c.moveTo(x,y-8); c.lineTo(x-4,y); c.lineTo(x+4,y); c.fill(); },1); if(hasT('hill'))I('Colline',(x,y)=>{ c.beginPath(); c.moveTo(x-6,y); c.bezierCurveTo(x-3,y-6,x+3,y-6,x+6,y); c.strokeStyle=ic(.8); c.lineWidth=1; c.stroke(); },1);
     const lineI=(col,lw,dash,casing)=>(x,y)=>{ c.beginPath(); c.moveTo(x-11,y); c.lineTo(x+11,y); if(casing){ c.setLineDash([]); c.strokeStyle='rgba(60,38,20,.6)'; c.lineWidth=lw+1.4; c.stroke(); } c.setLineDash(dash); c.strokeStyle=col; c.lineWidth=lw; c.stroke(); c.setLineDash([]); };
     if(hasT('road')){ I('Strada',lineI('rgb(222,184,118)',1.8,[],true),1); I('Sentiero',lineI('rgb(214,176,112)',1.3,[4,3],true),1); } if(hasT('bridge'))I('Ponte',(x,y)=>{ c.fillStyle='rgb(150,115,75)'; c.fillRect(x-5,y-3,10,6); c.strokeStyle=ic(.9); c.lineWidth=.8; c.strokeRect(x-5,y-3,10,6); },1);
     if(hasT('river'))I('Fiume',lineI('rgb(102,158,199)',1.6,[],false),1); if(hasT('lake'))I('Lago',(x,y)=>{ c.beginPath(); c.ellipse(x,y,8,4.5,0,0,7); c.fillStyle='rgb(112,165,205)'; c.fill(); c.strokeStyle='rgba(36,69,97,.95)'; c.lineWidth=1; c.stroke(); },1); if(hasT('border'))I('Confine',lineI('rgba(140,36,36,.9)',1.5,[7,3,2,3],false),1); if(hasT('route'))I('Rotta',lineI('rgba(120,30,30,.8)',1.5,[2,4],false),1);
     const cols=4,cw=(LW-20)/cols; items.forEach((it,k)=>{ const col=k%cols,row=(k/cols)|0,x=r[0]+14+col*cw,y=r[1]+24+row*24; c.save(); c.beginPath(); c.rect(x-2,y-14,26,24); c.clip(); c.translate(x+11,y+3); c.scale(it[2],it[2]); it[1](0,0); c.restore(); setF(11.5,'MDG Fell',false,0); c.fillStyle='rgba(43,28,18,.95)'; c.textAlign='left'; c.textBaseline='middle'; c.fillText(it[0],x+28,y); }); }
   if(cfg.rose){ const r=DEC.rose; rose((r[0]+r[2])/2,(r[1]+r[3])/2+8,54); }
   if(cfg.scale){ const r=DEC.scale; const x0=r[0]+34,y0=r[1]+28,u=125; for(let k=0;k<2;k++){ c.fillStyle=k?'rgba(240,228,198,.95)':ic(.95); c.fillRect(x0+k*u,y0,u,6); } c.strokeStyle=ic(.95); c.lineWidth=1; c.strokeRect(x0,y0,u*2,6); setF(12,'MDG Fell',false,0); c.fillStyle=ic(.95); c.textAlign='center'; c.textBaseline='alphabetic'; c.fillText('0',x0,y0-5); c.fillText('50',x0+u,y0-5); c.fillText('100 km',x0+2*u+8,y0-5); } };
 const drawRoads=(L)=>{ const R_=L.filter(e=>e.t==='road'&&e.p.length>1); for(const pass_ of [0,1])for(const r of R_){ polyN(r.p); if(pass_===0){ c.setLineDash([]); c.strokeStyle='rgba(60,38,20,.55)'; c.lineWidth=r.main?3.2:2.4; c.stroke(); } else { c.setLineDash(r.main?[]:[5,3]); c.strokeStyle=r.main?'rgb(222,184,118)':'rgb(214,176,112)'; c.lineWidth=r.main?1.7:1.2; c.stroke(); c.setLineDash([]); } } };
 const drawAll=(L)=>{ c.setTransform(SC,0,0,SC,0,0); if(baseCv){ c.clearRect(0,0,W,H); c.drawImage(baseCv,0,0,W,H); } c.lineCap='round'; c.lineJoin='round';
   const arr=L.map((e,i)=>[e,i]).filter(([e])=>LAY[e.t]!==undefined||e.t==='road'); const lay=e=>e.t==='road'?60:LAY[e.t]; const yy=e=>(e.y===undefined?0:e.y);
   arr.sort((a,b)=>lay(a[0])-lay(b[0])||yy(a[0])-yy(b[0])||a[1]-b[1]); let roadsDone=false,decorDone=false;
   for(const [e] of arr){ if(!decorDone&&lay(e)>=100){ drawDecor(L); decorDone=true; }
     if(e.t==='road'){ if(!roadsDone){ drawRoads(L); roadsDone=true; } continue; }
     const f=DR[e.t]; if(!f)continue; c.save(); if(!NOSEED[e.t])withSeed(e); else if(e.t==='lake')withSeed(e); const z=e.z||1; if(z!==1&&e.x!==undefined){ c.translate(e.x,e.y); c.scale(z,z); c.translate(-e.x,-e.y); } f(e); c.restore(); }
   if(!decorDone)drawDecor(L);
   c.strokeStyle=ic(.95); c.lineWidth=3; c.strokeRect(14,14,W-28,H-28); c.lineWidth=1; c.strokeRect(21,21,W-42,H-42); c.setLineDash([]); };
 let baseCv=null; if(keep){ baseCv=document.createElement('canvas'); baseCv.width=cv.width; baseCv.height=cv.height; baseCv.getContext('2d').drawImage(cv,0,0); }
 drawAll(els);
 prog(1);
 /* misure e selezione per l'editor */
 const RAD={capital:34,town:24,fort:18,village:14,watch:12,light:14};
 const bbox=e=>{ const z=e.z||1; let b; switch(e.t){
   case 'site':{ const r=(RAD[e.type]||14); b=[e.x-r,e.y-r*1.2-6,e.x+r,e.y+r*.4+4]; break; }
   case 'poi': b=[e.x-14,e.y-26,e.x+14,e.y+6]; break;
   case 'peak':{ const w=24+24*e.sc,h_=(10+30*e.sc)*(e.mh||cfg.mh||1); b=[e.x-w/2,e.y-h_-3,e.x+w/2,e.y+4]; break; }
   case 'tree': b=[e.x-6,e.y-13,e.x+6,e.y+2]; break;
   case 'hill': b=[e.x-e.w/2-2,e.y-9,e.x+e.w/2+2,e.y+3]; break;
   case 'marsh': case 'dune': b=[e.x-9,e.y-6,e.x+9,e.y+6]; break;
   case 'lake': b=[e.x-e.rx,e.y-e.rx*.8,e.x+e.rx,e.y+e.rx*.8]; break;
   case 'field': b=[e.x-e.w/2-2,e.y-e.w/2-2,e.x+e.w/2+2,e.y+e.w/2+2]; break;
   case 'bridge': b=[e.x-8,e.y-8,e.x+8,e.y+8]; break;
   case 'ship': b=[e.x-14*(e.sc||1),e.y-22*(e.sc||1),e.x+14*(e.sc||1),e.y+8*(e.sc||1)]; break;
   case 'label':{ const w=tw(e.text,e.size,e.font||'MDG Fell',e.it,e.ls)+6,h_=e.size*1.3; const a=Math.abs(Math.cos(e.ang||0)),s_=Math.abs(Math.sin(e.ang||0)); const hw=(w*a+h_*s_)/2,hh2=(w*s_+h_*a)/2; b=[e.x-hw,e.y-hh2,e.x+hw,e.y+hh2]; break; }
   case 'river': case 'road': case 'border': case 'route':{ let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; for(const q of e.p){ if(q[0]<x0)x0=q[0]; if(q[0]>x1)x1=q[0]; if(q[1]<y0)y0=q[1]; if(q[1]>y1)y1=q[1]; } return [x0-4,y0-4,x1+4,y1+4]; }
   default: return null; }
   if(z!==1&&e.x!==undefined){ b=[e.x+(b[0]-e.x)*z,e.y+(b[1]-e.y)*z,e.x+(b[2]-e.x)*z,e.y+(b[3]-e.y)*z]; } return b; };
 const distSeg=(px,py,a,b)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],l2=dx*dx+dy*dy||1; let t=((px-a[0])*dx+(py-a[1])*dy)/l2; t=Math.max(0,Math.min(1,t)); return Math.hypot(px-(a[0]+t*dx),py-(a[1]+t*dy)); };
 const SELECTABLE={site:1,poi:1,peak:1,tree:1,hill:1,marsh:1,dune:1,lake:1,field:1,bridge:1,ship:1,label:1,river:1,road:1,border:1,route:1};
 const hit=(x,y,L,only)=>{ const arr=L.filter(e=>SELECTABLE[e.t]&&(!only||only(e))).map((e,i)=>[e,i]); const lay=e=>LAY[e.t]!==undefined?LAY[e.t]:60; arr.sort((a,b)=>lay(a[0])-lay(b[0])||((a[0].y||0)-(b[0].y||0))||a[1]-b[1]);
   for(let k=arr.length-1;k>=0;k--){ const e=arr[k][0]; if(e.p){ const bb=bbox(e); if(x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3])continue; for(let i=1;i<e.p.length;i++)if(distSeg(x,y,e.p[i-1],e.p[i])<6)return e; } else { const b=bbox(e); if(b&&x>=b[0]-3&&x<=b[2]+3&&y>=b[1]-3&&y<=b[3]+3)return e; } }
   return null; };
 const scene={els,W,H,SC,bbox,hit,nm,isLand,landDist:dLandPx,redraw:(L)=>{ drawAll(L); },nextId:()=>nid++,tw,rn:()=>rg(),cfg};
 cv.scene=scene;
 return cv; }
/* =================== Procedura guidata «Regione» =================== */
const RG={cfg:Object.assign({},RG_DEF),seed:0,cv:null,step:0,savedId:null,inited:false,rec:null};
const RG_TYPES=[['isola','Isola','una terra circondata dal mare',{shape:'isola',size:1,chains:5}],['arcipelago','Arcipelago','molte isole, grandi e piccole',{shape:'arcipelago',size:1,chains:2,towns:2,vills:4,forts:1,watch:3,borders:0}],['costa','Costa','un continente che arriva dal bordo del foglio',{shape:'costa',size:1,chains:6,towns:4,vills:8}]];
const RG_STEPS=[
 ['Che cos\'è','Che cosa vuoi disegnare?','Scegli la forma della terra: nei passi dopo puoi cambiare tutto.',[['types']]],
 ['Terra e mare','Quanto è grande la terra?','',[['sub','Grandezza della terra'],['ch',[['Piccola',{size:.85}],['Media',{size:1}],['Grande',{size:1.15}]],'size'],['sub','Coste'],['ch',[['Lisce',{rough:.6}],['Normali',{rough:1}],['Frastagliate',{rough:1.6}]],'rough']]],
 ['Rilievi e acque','Montagne, fiumi e foreste','',[['st','chains','Catene montuose',0,10],['sub','Altezza delle montagne'],['ch',[['Basse',{mh:.7}],['Medie',{mh:1}],['Alte',{mh:1.35}]],'mh'],['sub','Fiumi'],['ch',[['Nessuno',{rivers:0}],['Pochi',{rivers:1}],['Normali',{rivers:2}],['Molti',{rivers:3}]],'rivers'],['st','lakes','Laghi',0,4],['sub','Foreste'],['ch',[['Poche',{forestT:.68}],['Medie',{forestT:.55}],['Molte',{forestT:.42}]],'forestT'],['sw','hills','Colline'],['sw','marsh','Paludi'],['sw','dunes','Zone aride con dune']]],
 ['Città e luoghi','Città, fortezze e luoghi particolari','',[['st','cap','Capitale',0,1],['st','towns','Città',0,6],['st','vills','Villaggi',0,12],['st','forts','Fortezze',0,5],['st','watch','Torri di guardia e fari',0,8],['sw','abbey','Abbazia'],['sw','magic','Torre di un mago, tana e miniere'],['sw','ruins','Rovine, menhir e campo di battaglia']]],
 ['Strade e confini','Strade, porti e confini','',[['sw','roads','Strade e sentieri'],['sw','bridges','Ponti sui fiumi'],['sw','ports','Porti e rotte delle navi'],['sw','fields','Campi attorno ai paesi'],['sub','Province e confini'],['ch',[['Nessuno',{borders:0}],['2',{borders:2}],['3',{borders:3}],['4',{borders:4}]],'borders'],['sw','rhumb','Linee dei venti sul mare']]],
 ['Scritte e decori','Nome, scritte e decorazioni','',[['tx','title','Nome del regno'],['sw','names','Nomi dei luoghi'],['sw','banner','Cartiglio col titolo'],['sw','legend','Legenda'],['sw','scale','Scala in chilometri'],['sw','rose','Rosa dei venti'],['sw','ship','Una nave nel mare']]]
];
const rgSave0=()=>{ try{ localStorage.setItem('mdg_regprefs',JSON.stringify(RG.cfg)); }catch(e){} };
const rgOn=p=>Object.keys(p).every(k=>Math.abs((+RG.cfg[k])-(+p[k]))<1e-6||RG.cfg[k]===p[k]);
const rgEl=(t,c,h)=>{ const e=document.createElement(t); if(c)e.className=c; if(h!==undefined)e.innerHTML=h; return e; };
function rgRowEl(r){ const kind=r[0];
  if(kind==='sub')return rgEl('div','wsub',r[1]);
  if(kind==='ch'){ const d=rgEl('div','wbig'+(r[1].length===3?' three':'')); if(r[1].length>3)d.style.gridTemplateColumns='repeat(2,1fr)'; for(const [l,p] of r[1]){ const b=rgEl('button',rgOn(p)?'on':'',l); b.onclick=()=>{ Object.assign(RG.cfg,p); rgSave0(); rgDrawUI(); }; d.appendChild(b); } return d; }
  if(kind==='st'){ const [,k,l,a,b]=r; const d=rgEl('div','wstep'); d.innerHTML=`<span>${l}</span>`; const m=rgEl('button','','−'),n=rgEl('button','',''); n.style.cssText='width:auto;min-width:44px;cursor:default'; n.textContent=RG.cfg[k]; const p=rgEl('button','','+'); m.onclick=()=>{ RG.cfg[k]=Math.max(a,RG.cfg[k]-1); rgSave0(); rgDrawUI(); }; p.onclick=()=>{ RG.cfg[k]=Math.min(b,RG.cfg[k]+1); rgSave0(); rgDrawUI(); }; d.append(m,n,p); return d; }
  if(kind==='sw'){ const d=rgEl('div','row'); d.innerHTML=`<label>${r[2]}</label><label class="sw"><input type="checkbox"><span></span></label>`; const i=d.querySelector('input'); i.checked=!!RG.cfg[r[1]]; i.onchange=()=>{ RG.cfg[r[1]]=i.checked; rgSave0(); }; return d; }
  if(kind==='tx'){ const d=rgEl('div','row'); d.innerHTML=`<label>${r[2]}</label>`; const i=document.createElement('input'); i.type='text'; i.maxLength=24; i.value=RG.cfg[r[1]]||''; i.style.cssText='width:55%'; i.oninput=()=>{ RG.cfg[r[1]]=i.value; rgSave0(); }; d.appendChild(i); return d; }
  if(kind==='types'){ const g=rgEl('div','g3'); g.style.gridTemplateColumns='repeat(2,1fr)'; for(const [id,n,sub,p] of RG_TYPES){ const c=rgEl('button','card2'+(RG.cfg.shape===id?' on':''),`<img src="regione_${id}.jpg" alt=""><b>${n}</b><small>${sub}</small>`); c.onclick=()=>{ Object.assign(RG.cfg,p); rgSave0(); rgDrawUI(); }; g.appendChild(c); } return g; }
  return rgEl('div'); }
function rgDrawUI(){ const st=$('#rgSteps'); st.innerHTML=''; RG_STEPS.forEach(([n],i)=>{ const b=rgEl('button',i===RG.step?'on':'',(i+1)+' '+n); b.onclick=()=>{ RG.step=i; rgDrawUI(); }; st.appendChild(b); });
  const S_=RG_STEPS[RG.step]; const bd=$('#rgBody'); bd.innerHTML=''; bd.appendChild(rgEl('div','wq',S_[1])); if(S_[2])bd.appendChild(rgEl('p','hint',S_[2])); for(const r of S_[3])bd.appendChild(rgRowEl(r));
  $('#rgBack').disabled=RG.step===0; $('#rgNext').style.display=RG.step===RG_STEPS.length-1?'none':'';
  if(!RG.cv){ const pv=$('#rgPrev'); if(!pv.querySelector('canvas')){ pv.innerHTML=`<img class="ex" src="regione_${RG.cfg.shape||'isola'}.jpg" style="max-width:100%"><p class="hint">Questo è solo un esempio: premi «Genera» quando hai scelto.</p>`; } } }
function rgMode(after){ $('#rgWiz').style.display=after?'none':''; $('#rgAfter').style.display=after?'':'none'; }
async function rgRender(cfg,seed,SC,prog,els,keep){ try{ await FONTS_READY; }catch(e){} return rgGen(cfg,seed,SC,prog,els||null,!!keep); }
async function rgGo(newSeed){ if(newSeed||!RG.seed)RG.seed=Math.floor(Math.random()*1e6)+1;
  await busy('Disegno la regione…',async p=>{ await raf(); const cv=await rgRender(RG.cfg,RG.seed,1,q=>p(q),null,true); RG.cv=cv; const pv=$('#rgPrev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.maxWidth='100%'; cv.style.height='auto'; cv.style.width='100%'; });
  rgMode(true); }
function rgRecord(){ const nm=$('#rgName').value||('Regno di '+(RG.cfg.title||'Valdoria')); return {id:RG.savedId||('r'+Date.now().toString(36)),name:nm,preset:'regione',w:110,h:78,kind:'outdoor',objects:[],opts:{},cfg:Object.assign({},RG.cfg),seed:RG.seed,light:'day',els:(RG.cv&&RG.cv.scene)?RG.cv.scene.els:undefined}; }
function rgSaveIt(){ if(!RG.cv)return false; const m=rgRecord(); if(saveMap(m,RG.cv)){ RG.savedId=m.id; const b=$('#rgSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='💾 Salva',1500); return true; } return false; }
const isReg=m=>!!(m&&m.preset==='regione');
async function regionPdf(m,fmt,light,o={}){ const pp=PAPER[fmt]||PAPER.A4; const PW=pp.h,PH=pp.w; const wmm=PW-12,hmm=wmm*RG_H/RG_W; const SC=fmt==='A3'?2.5:2;
  const big=await rgRender(m.cfg,m.seed,SC,o.prog,m.els||null,false); const t=document.createElement('canvas'); t.width=big.width; t.height=big.height; const x=t.getContext('2d'); const f=[]; if(o.bright&&o.bright!==1)f.push('brightness('+o.bright+')'); if(o.lowInk)f.push('grayscale(1) brightness(1.28) contrast(.78)'); x.filter=f.join(' ')||'none'; x.drawImage(big,0,0);
  const doc=new PDFDoc(),pg=doc.addPage(PW,PH); doc.image(pg,await canvasJpeg(t),t.width,t.height,(PW-wmm)/2,(PH-hmm)/2,wmm,hmm); return doc.build(); }
async function rgPrint(fmt){ if(!RG.cv)return; const m=rgRecord(); await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await regionPdf(m,fmt,'day',{prog:q=>p(q*.9)}),fname(m.name)+' - '+fmt+'.pdf'); }); }
function rgTab(t){ $('#ctBox').style.display=t==='r'?'none':''; $('#rgBox').style.display=t==='r'?'':'none'; $('#ctBlank').style.display=t==='r'?'none':''; $('#tabC').classList.toggle('pri',t!=='r'); $('#tabR').classList.toggle('pri',t==='r'); }
function initRegion(){ if(!RG.inited){ RG.inited=true; RG.step=0; try{ const p=JSON.parse(localStorage.getItem('mdg_regprefs')||'null'); if(p)RG.cfg=Object.assign({},RG_DEF,p); }catch(e){}
    $('#tabC').onclick=()=>rgTab('c'); $('#tabR').onclick=()=>{ rgTab('r'); rgDrawUI(); };
    $('#rgBack').onclick=()=>{ RG.step=Math.max(0,RG.step-1); rgDrawUI(); }; $('#rgNext').onclick=()=>{ RG.step=Math.min(RG_STEPS.length-1,RG.step+1); rgDrawUI(); $('#v-city').scrollTop=0; };
    $('#rgGo').onclick=()=>rgGo(true); $('#rgEdit').onclick=()=>{ if(!RG.cv||!RG.cv.scene)return; rgEditStart({cfg:Object.assign({},RG.cfg),seed:RG.seed,els:JSON.parse(JSON.stringify(RG.cv.scene.els)),name:$('#rgName').value,id:RG.savedId}); }; $('#rgVar').onclick=()=>rgGo(true); $('#rgSave').onclick=rgSaveIt; $('#rgChange').onclick=()=>{ rgMode(false); rgDrawUI(); };
    $('#rgA4').onclick=()=>rgPrint('A4'); $('#rgA3').onclick=()=>rgPrint('A3'); $('#rgReset').onclick=()=>{ RG.cfg=Object.assign({},RG_DEF); rgSave0(); rgDrawUI(); }; }
  rgMode(!!RG.cv); if(!rgTab.once){ rgTab.once=1; rgTab('c'); } }
/* apertura di una regione salvata: si apre l'editor di ritocco */
async function rgOpen(m){ await rgEditStart({cfg:Object.assign({},RG_DEF,m.cfg||{}),seed:m.seed||1,els:m.els?JSON.parse(JSON.stringify(m.els)):null,name:m.name,id:m.id}); }
function rgParams(m){ RG.cfg=Object.assign({},RG_DEF,m.cfg||{}); RG.seed=m.seed||0; RG.savedId=m.id; RG.cv=null; show('city'); rgTab('r'); $('#rgName').value=m.name; $('#rgPrev').innerHTML='<div class="hint" style="padding:90px 10px">Scegli i passi e premi «Genera»: la regione verrà rifatta con questi parametri.</div>'; rgMode(false); RG.step=0; rgDrawUI(); }
const show1=show; show=function(v){ show1(v); if(v==='city')initRegion(); };
/* =================== Ritocco a mano della regione =================== */
const ED={scene:null,cv:null,els:[],sel:null,tool:'sel',hist:[],hi:0,zoom:1,cfg:null,seed:0,name:'',id:null,dirty:false,inited:false,sub:{place:'village',mont:'chain',mh:1,wood:'mixed',rad:36,road:'main',erase:0,text:'Nuovo nome',tsize:17,tit:1},busy:false};
const ED_SC=1.5;
const ED_TOOLS=[['sel','✋ Sposta'],['erase','⌫ Gomma'],['place','🏰 Luoghi'],['mont','⛰ Montagne'],['wood','🌲 Boschi'],['river','〰 Fiumi'],['road','🛣 Strade'],['border','🚩 Confini'],['text','🔤 Scritte']];
const ED_PLACES=[['village','Villaggio','site'],['town','Città','site'],['capital','Capitale','site'],['fort','Fortezza','site'],['watch','Torre di guardia','site'],['light','Faro','site'],['abbey','Abbazia','poi'],['ruins','Rovine','poi'],['stones','Menhir','poi'],['mine','Miniera','poi'],['lair','Tana','poi'],['wizard','Torre del mago','poi'],['battle','Battaglia','poi']];
const ED_PRE={fort:'Rocca ',watch:'Torre ',light:'Faro ',abbey:'Abbazia di ',ruins:'Rovine di ',stones:'Menhir di ',mine:'Miniere di ',lair:'Tana di ',wizard:'Torre di ',battle:'Piana di '};
const ED_LBL={capital:[20,0,3],town:[15,0,1],fort:[13,0,.5],village:[12,1,0],watch:[11,1,0],light:[11,1,0],poi:[11,1,0]};
const edSnap=()=>JSON.stringify(ED.els);
function edPush(){ ED.hist[ED.hi]=edSnap(); ED.hist=ED.hist.slice(0,ED.hi+1); ED.hist.push(null); if(ED.hist.length>41)ED.hist.shift(); ED.hi=ED.hist.length-1; ED.dirty=true; }
function edRedraw(){ ED.hist[ED.hi]=edSnap(); ED.scene.redraw(ED.els); edOv(); }
function edApply(fn){ edPush(); fn(); edRedraw(); edPanel(); }
function edUndo(){ if(ED.hi<=0)return; ED.hist[ED.hi]=edSnap(); ED.hi--; ED.els=JSON.parse(ED.hist[ED.hi]); ED.sel=null; ED.dirty=true; ED.scene.redraw(ED.els); edOv(); edPanel(); }
function edRedo(){ if(ED.hi>=ED.hist.length-1)return; ED.hi++; ED.els=JSON.parse(ED.hist[ED.hi]); ED.sel=null; ED.dirty=true; ED.scene.redraw(ED.els); edOv(); edPanel(); }
const edById=id=>ED.els.find(e=>e.id===id);
function edDel(el){ ED.els=ED.els.filter(e=>e!==el&&!(el.lab&&e.id===el.lab)&&!(e.t==='pier'&&e.of===el.id)); }
function edMove(el,dx,dy){ const r=v=>Math.round(v*10)/10; if(el.p){ el.p=el.p.map(q=>[r(q[0]+dx),r(q[1]+dy)]); return; } el.x=r(el.x+dx); el.y=r(el.y+dy); if(el.t==='site'||el.t==='poi'){ const l=edById(el.lab); if(l){ l.x=r(l.x+dx); l.y=r(l.y+dy); } for(const p of ED.els)if(p.t==='pier'&&p.of===el.id){ p.x=r(p.x+dx); p.y=r(p.y+dy); p.px=r(p.px+dx); p.py=r(p.py+dy); } } }
function edPt(e){ const ov=$('#reOv'),r=ov.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*RG_W,(e.clientY-r.top)/r.height*RG_H]; }
/* overlay: selezione e anteprime */
function edOv(extra){ const ov=$('#reOv'); if(!ov)return; const x=ov.getContext('2d'); x.clearRect(0,0,ov.width,ov.height); x.lineCap='round'; x.lineJoin='round';
  if(ED.sel&&ED.els.includes(ED.sel)){ const e=ED.sel,b=ED.scene.bbox(e),o=extra&&extra.move?extra.move:[0,0]; if(e.p){ x.strokeStyle='rgba(42,123,212,.55)'; x.lineWidth=9; x.beginPath(); e.p.forEach((q,i)=>i?x.lineTo(q[0]+o[0],q[1]+o[1]):x.moveTo(q[0]+o[0],q[1]+o[1])); x.stroke(); } else if(b){ x.strokeStyle='#2a7bd4'; x.lineWidth=2; x.fillStyle='rgba(42,123,212,.09)'; x.fillRect(b[0]+o[0],b[1]+o[1],b[2]-b[0],b[3]-b[1]); x.strokeRect(b[0]+o[0],b[1]+o[1],b[2]-b[0],b[3]-b[1]); x.fillStyle='#fff'; for(const [hx,hy] of [[b[0],b[1]],[b[2],b[1]],[b[0],b[3]],[b[2],b[3]]]){ x.fillRect(hx+o[0]-4,hy+o[1]-4,8,8); x.strokeRect(hx+o[0]-4,hy+o[1]-4,8,8); } } }
  if(extra&&extra.path){ x.strokeStyle=extra.col||'rgba(42,123,212,.9)'; x.lineWidth=extra.lw||3; x.setLineDash(extra.dash||[1,7]); x.beginPath(); extra.path.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])); x.stroke(); x.setLineDash([]); }
  if(extra&&extra.dots){ x.fillStyle='rgba(42,123,212,.8)'; for(const q of extra.dots){ x.beginPath(); x.arc(q[0],q[1],2.5,0,7); x.fill(); } }
  if(extra&&extra.ring){ x.strokeStyle=extra.rcol||'rgba(200,50,40,.9)'; x.lineWidth=2; x.beginPath(); x.arc(extra.ring[0],extra.ring[1],extra.ring[2],0,7); x.stroke(); } }
/* pannello laterale */
const edB=(l,on,f,cls)=>{ const b=document.createElement('button'); b.className='btn'+(on?' on2':'')+(cls?' '+cls:''); b.textContent=l; b.onclick=f; return b; };
const edGrid=(items,cols)=>{ const d=document.createElement('div'); d.className='edg'; d.style.gridTemplateColumns='repeat('+(cols||2)+',1fr)'; items.forEach(i=>d.appendChild(i)); return d; };
const edCard=(title)=>{ const c=document.createElement('div'); c.className='card'; if(title){ const h=document.createElement('h3'); h.textContent=title; c.appendChild(h); } return c; };
const edSmall=(t)=>{ const s=document.createElement('small'); s.style.display='block'; s.style.margin='6px 0 4px'; s.textContent=t; return s; };
let edDeb=null; const edLater=(f)=>{ clearTimeout(edDeb); edDeb=setTimeout(f,260); };
function edSelPanel(){ const e=ED.sel,c=edCard('Hai selezionato: '+({site:'luogo',poi:'luogo',peak:'montagna',tree:'albero',hill:'collina',marsh:'palude',dune:'duna',lake:'lago',field:'campo',bridge:'ponte',ship:'nave',label:'scritta',river:'fiume',road:'strada',border:'confine',route:'rotta'}[e.t]||'pezzo')); let snapped=false; const snap=()=>{ if(!snapped){ edPush(); snapped=true; } };
  if(e.t==='site'||e.t==='poi'||e.t==='label'){ c.appendChild(edSmall(e.t==='label'?'Testo':'Nome')); const i=document.createElement('input'); i.type='text'; i.className='btn'; i.style.cssText='width:100%;box-sizing:border-box;text-align:left'; i.value=e.t==='label'?e.text:e.name; i.oninput=()=>{ snap(); if(e.t==='label')e.text=i.value; else { e.name=i.value; const l=edById(e.lab); if(l)l.text=e.type==='capital'?i.value.toUpperCase():i.value; } edLater(edRedraw); }; c.appendChild(i); }
  if(e.t==='site'){ c.appendChild(edSmall('Tipo')); c.appendChild(edGrid(ED_PLACES.filter(p=>p[2]==='site').map(([k,n])=>edB(n,e.type===k,()=>edApply(()=>{ e.type=k; const l=edById(e.lab); if(l){ l.text=k==='capital'?e.name.toUpperCase():e.name; } }))),2)); }
  if(e.t==='poi'){ c.appendChild(edSmall('Tipo')); c.appendChild(edGrid(ED_PLACES.filter(p=>p[2]==='poi').map(([k,n])=>edB(n,e.poi===k,()=>edApply(()=>{ e.poi=k; }))),2)); }
  if(e.t==='label'){ c.appendChild(edSmall('Grandezza')); c.appendChild(edGrid([['Piccola',11],['Media',17],['Grande',24],['Titolo',34]].map(([n,s])=>edB(n,e.size===s,()=>edApply(()=>{ e.size=s; }))),4)); c.appendChild(edSmall('Aspetto')); c.appendChild(edGrid([edB('Normale',!e.it&&!e.ls,()=>edApply(()=>{ e.it=0; e.ls=0; })),edB('Corsivo',!!e.it&&!e.ls,()=>edApply(()=>{ e.it=1; e.ls=0; })),edB('Spaziato',e.ls>0,()=>edApply(()=>{ e.ls=Math.round(e.size/3); }))],3)); c.appendChild(edGrid([edB('↻ Ruota −',false,()=>edApply(()=>{ e.ang=Math.round(((e.ang||0)-.15)*100)/100; })),edB('↻ Ruota +',false,()=>edApply(()=>{ e.ang=Math.round(((e.ang||0)+.15)*100)/100; }))],2)); }
  const pt=['site','poi','peak','tree','hill','field','ship','marsh','dune','lake','bridge'].includes(e.t);
  const ops=[]; if(pt&&e.t!=='lake')ops.push(edB('− Più piccolo',false,()=>edApply(()=>{ e.z=Math.max(.5,Math.round((((e.z||1))-.15)*100)/100); })),edB('＋ Più grande',false,()=>edApply(()=>{ e.z=Math.min(2.6,Math.round((((e.z||1))+.15)*100)/100); })));
  if(e.t==='lake')ops.push(edB('− Più piccolo',false,()=>edApply(()=>{ e.rx=Math.max(6,e.rx*.85); e.ry=Math.max(4,e.ry*.85); })),edB('＋ Più grande',false,()=>edApply(()=>{ e.rx=Math.min(90,e.rx*1.18); e.ry=Math.min(70,e.ry*1.18); })));
  if(e.t==='peak')ops.push(edB('Più alta',false,()=>edApply(()=>{ e.mh=Math.min(2,Math.round(((e.mh||1)+.15)*100)/100); })),edB('Più bassa',false,()=>edApply(()=>{ e.mh=Math.max(.4,Math.round(((e.mh||1)-.15)*100)/100); })));
  if(e.t==='road')ops.push(edB(e.main?'Rendi sentiero':'Rendi strada',false,()=>edApply(()=>{ e.main=!e.main; })));
  if(e.p===undefined&&e.t!=='label')ops.push(edB('⧉ Duplica',false,()=>edApply(()=>{ const n=JSON.parse(JSON.stringify(e)); n.id=ED.scene.nextId(); n.x+=22; n.y+=18; delete n.lab; delete n.pier; if(n.t==='site'||n.t==='poi')n.name=ED.scene.nm(); ED.els.push(n); ED.sel=n; })));
  ops.push(edB('🗑 Togli',false,()=>edApply(()=>{ edDel(e); ED.sel=null; }))); c.appendChild(edGrid(ops,2)); return c; }
function edPanel(){ const P=$('#rePanel'); if(!P)return; P.innerHTML=''; const tc=edCard('Che cosa vuoi fare?'); tc.appendChild(edGrid(ED_TOOLS.map(([k,n])=>edB(n,ED.tool===k,()=>{ ED.tool=k; if(k!=='sel')ED.sel=null; edOv(); edPanel(); })),2)); P.appendChild(tc);
  const S=ED.sub; let hint='';
  if(ED.tool==='sel'){ if(ED.sel&&ED.els.includes(ED.sel))P.appendChild(edSelPanel()); hint='Tocca un pezzo per selezionarlo, poi trascinalo per spostarlo. Trascina su uno spazio vuoto per muovere la mappa.'; }
  if(ED.tool==='erase'){ const c=edCard('Gomma'); c.appendChild(edSmall('Grandezza')); c.appendChild(edGrid([['Un pezzo',0],['Media',22],['Grande',50]].map(([n,r])=>edB(n,S.erase===r,()=>{ S.erase=r; edPanel(); })),3)); P.appendChild(c); hint='Tocca o trascina: toglie il pezzo che tocchi. Con «Media» e «Grande» togli anche alberi, monti e colline vicini.'; }
  if(ED.tool==='place'){ const c=edCard('Che cosa aggiungi?'); c.appendChild(edGrid(ED_PLACES.map(([k,n])=>edB(n,S.place===k,()=>{ S.place=k; edPanel(); })),2)); P.appendChild(c); hint='Tocca la mappa dove vuoi il luogo: arriva col suo nome, che puoi cambiare.'; }
  if(ED.tool==='mont'){ const c=edCard('Montagne: pennello'); c.appendChild(edSmall('Che cosa disegni')); c.appendChild(edGrid([edB('Catena di monti',S.mont==='chain',()=>{ S.mont='chain'; edPanel(); }),edB('Colline',S.mont==='hills',()=>{ S.mont='hills'; edPanel(); })],2)); if(S.mont==='chain'){ c.appendChild(edSmall('Altezza')); c.appendChild(edGrid([['Basse',.7],['Medie',1],['Alte',1.35]].map(([n,v])=>edB(n,S.mh===v,()=>{ S.mh=v; edPanel(); })),3)); } P.appendChild(c); hint='Trascina il dito lungo il punto dove vuoi la catena: i monti si mettono da soli, senza linea di base.'; }
  if(ED.tool==='wood'){ const c=edCard('Boschi e terreno: pennello'); c.appendChild(edGrid([['mixed','Bosco misto'],['conif','Conifere'],['decid','Latifoglie'],['marsh','Paludi'],['dune','Dune']].map(([k,n])=>edB(n,S.wood===k,()=>{ S.wood=k; edPanel(); })),2)); c.appendChild(edSmall('Grandezza del pennello')); c.appendChild(edGrid([['Piccolo',22],['Medio',36],['Grande',60]].map(([n,r])=>edB(n,S.rad===r,()=>{ S.rad=r; edPanel(); })),3)); P.appendChild(c); hint='Trascina sulla mappa per riempire di alberi. Per togliere usa «Gomma».'; }
  if(ED.tool==='river'){ hint='Traccia il fiume dalla sorgente verso il mare: la linea viene resa morbida e si allarga scendendo.'; }
  if(ED.tool==='road'){ const c=edCard('Strade'); c.appendChild(edGrid([edB('Strada',S.road==='main',()=>{ S.road='main'; edPanel(); }),edB('Sentiero',S.road==='path',()=>{ S.road='path'; edPanel(); })],2)); P.appendChild(c); hint='Traccia la strada col dito: l\'app la rende morbida.'; }
  if(ED.tool==='border'){ hint='Traccia il confine: viene disegnato tratteggiato in rosso.'; }
  if(ED.tool==='text'){ const c=edCard('Scritte'); c.appendChild(edSmall('Testo')); const i=document.createElement('input'); i.type='text'; i.className='btn'; i.style.cssText='width:100%;box-sizing:border-box;text-align:left'; i.value=S.text; i.oninput=()=>{ S.text=i.value; }; c.appendChild(i); c.appendChild(edSmall('Grandezza')); c.appendChild(edGrid([['Piccola',11],['Media',17],['Grande',24],['Titolo',34]].map(([n,s])=>edB(n,S.tsize===s,()=>{ S.tsize=s; edPanel(); })),4)); P.appendChild(c); hint='Scrivi il testo e tocca la mappa dove lo vuoi. Poi con «Sposta» puoi cambiarlo e spostarlo.'; }
  const h=document.createElement('small'); h.style.cssText='display:block;margin:2px 4px 10px;line-height:1.35'; h.textContent=hint; P.appendChild(h);
  const pc=edCard('Stampa'); pc.appendChild(edGrid([edB('🖨 PDF A4',false,()=>edPrint('A4')),edB('🖨 PDF A3',false,()=>edPrint('A3'))],2)); P.appendChild(pc); }
/* gesti sulla mappa */
function edPathPts(path,step){ const o=[]; let acc=0; o.push(path[0]); for(let i=1;i<path.length;i++){ let a=path[i-1],b=path[i]; let d=Math.hypot(b[0]-a[0],b[1]-a[1]); while(acc+d>=step){ const t=(step-acc)/d; a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; o.push(a); d=Math.hypot(b[0]-a[0],b[1]-a[1]); acc=0; } acc+=d; } return o; }
function edCommitPath(path){ const S=ED.sub,sc=ED.scene,rr=v=>Math.round(v*10)/10; if(path.length<1)return;
  if(ED.tool==='mont'){ edPush(); const pts=path.length<2?[path[0]]:edPathPts(path,S.mont==='chain'?10:15); const n=pts.length; pts.forEach((q,i)=>{ const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)]; let dx=b[0]-a[0],dy=b[1]-a[1]; const dl=Math.hypot(dx,dy)||1; dx/=dl; dy/=dl; const off=(Math.random()-.5)*(S.mont==='chain'?12:6); const x=q[0]-dy*off,y=q[1]+dx*off; if(!sc.isLand(x,y))return;
      if(S.mont==='chain'){ const t=n>1?i/(n-1):.5; const env=Math.max(.35,Math.pow(Math.sin(Math.PI*t),.5)); ED.els.push({t:'peak',id:sc.nextId(),x:rr(x),y:rr(y),sc:Math.round(env*(.7+.5*Math.random())*100)/100,s:(Math.random()*1e9)|0,mh:S.mh}); } else ED.els.push({t:'hill',id:sc.nextId(),x:rr(x),y:rr(y),w:rr(10+Math.random()*10)}); }); }
  else if(ED.tool==='wood'){ edPush(); const trees=new Map(); const key=(x,y)=>Math.floor(x/9)+','+Math.floor(y/9); for(const e of ED.els)if(e.t==='tree'||e.t===S.wood){ const k=key(e.x,e.y); if(!trees.has(k))trees.set(k,[]); trees.get(k).push(e); }
    const md=S.wood==='marsh'||S.wood==='dune'?14:8.5; const near=(x,y)=>{ const cx=Math.floor(x/9),cy=Math.floor(y/9); for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){ const l=trees.get((cx+a)+','+(cy+b)); if(l)for(const q of l)if(Math.hypot(q.x-x,q.y-y)<md)return true; } return false; };
    const pts=path.length<2?[path[0]]:edPathPts(path,Math.max(5,S.rad/4)); for(const q of pts)for(let k=0;k<Math.ceil(S.rad/7);k++){ const a=Math.random()*7,r=Math.sqrt(Math.random())*S.rad,x=q[0]+Math.cos(a)*r,y=q[1]+Math.sin(a)*r; if(!sc.isLand(x,y)||near(x,y))continue; let el; if(S.wood==='marsh'||S.wood==='dune')el={t:S.wood,id:sc.nextId(),x:rr(x),y:rr(y)}; else el={t:'tree',id:sc.nextId(),x:rr(x),y:rr(y),sc:Math.round((.85+.4*Math.random())*100)/100,k:S.wood==='conif'?0:S.wood==='decid'?1:(Math.sin(x*.05)*Math.cos(y*.05)>0?0:1)}; ED.els.push(el); const kk=key(x,y); if(!trees.has(kk))trees.set(kk,[]); trees.get(kk).push(el); } }
  else if(['river','road','border'].includes(ED.tool)){ if(path.length<3)return; let p=rgSmooth(path,2,2,false); p=p.filter((q,i)=>i===0||i===p.length-1||Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])>=3); p=p.map(q=>[rr(q[0]),rr(q[1])]); edPush(); const id=sc.nextId(); if(ED.tool==='river'){ const n=p.length; ED.els.push({t:'river',id,p,w:p.map((q,i)=>Math.round((.5+.95*Math.sqrt(i/Math.max(1,n-1)))*100)/100)}); } else if(ED.tool==='road')ED.els.push({t:'road',id,p,main:S.road==='main'}); else ED.els.push({t:'border',id,p}); }
  edRedraw(); edPanel(); }
function edAddPlace(x,y){ const S=ED.sub,sc=ED.scene,k=S.place,def=ED_PLACES.find(p=>p[0]===k),isSite=def[2]==='site'; edPush(); const nmx=(ED_PRE[k]||'')+sc.nm(); const rr=v=>Math.round(v*10)/10; const el=isSite?{t:'site',id:sc.nextId(),type:k,x:rr(x),y:rr(y),name:nmx,s:(Math.random()*1e9)|0}:{t:'poi',id:sc.nextId(),type:'poi',poi:k,x:rr(x),y:rr(y),name:nmx}; ED.els.push(el);
  const f=ED_LBL[isSite?k:'poi'],hw={capital:34,town:24,fort:18,village:12,watch:12,light:12}[isSite?k:'poi']||14; const lb={t:'label',id:sc.nextId(),x:rr(x),y:rr(y+hw*.5+f[0]*.9+4),text:k==='capital'?nmx.toUpperCase():nmx,size:f[0],font:'MDG Fell',it:f[1],ls:f[2],col:k==='capital'?'rgba(60,24,14,.98)':''}; ED.els.push(lb); el.lab=lb.id; ED.sel=el; ED.tool='sel'; edRedraw(); edPanel(); }
function edAddText(x,y){ const S=ED.sub,sc=ED.scene; edPush(); const lb={t:'label',id:sc.nextId(),x:Math.round(x*10)/10,y:Math.round(y*10)/10,text:S.text||'Nuovo nome',size:S.tsize,font:'MDG Fell',it:1,ls:S.tsize>=24?Math.round(S.tsize/3):0,col:''}; ED.els.push(lb); ED.sel=lb; ED.tool='sel'; edRedraw(); edPanel(); }
function edEraseAt(x,y,r,removed){ const SC_=ED.scene; const hit=SC_.hit(x,y,ED.els); if(hit&&!removed.has(hit)){ removed.add(hit); if(hit.lab)removed.add(edById(hit.lab)); for(const p of ED.els)if(p.t==='pier'&&p.of===hit.id)removed.add(p); }
  if(r>0)for(const e of ED.els)if(['tree','peak','hill','marsh','dune','field'].includes(e.t)&&Math.hypot(e.x-x,e.y-y)<r)removed.add(e); }
let edG=null;
function edDown(e){ if(ED.busy)return; e.preventDefault(); const ov=$('#reOv'); ov.setPointerCapture(e.pointerId); const p=edPt(e); const T=ED.tool;
  if(T==='sel'){ const h=ED.scene.hit(p[0],p[1],ED.els); if(h){ ED.sel=h; edG={k:'move',p0:p,d:[0,0],el:h}; edPanel(); edOv(); } else { if(ED.sel){ ED.sel=null; edPanel(); edOv(); } const st=$('#reStage'); edG={k:'pan',x:e.clientX,y:e.clientY,sl:st.scrollLeft,st:st.scrollTop}; } }
  else if(T==='erase'){ edG={k:'erase',removed:new Set(),snap:false}; edEraseAt(p[0],p[1],ED.sub.erase,edG.removed); edOv({ring:[p[0],p[1],Math.max(6,ED.sub.erase)]}); }
  else if(T==='place'){ edAddPlace(p[0],p[1]); }
  else if(T==='text'){ edAddText(p[0],p[1]); }
  else edG={k:'path',path:[p]}; }
function edMoveEv(e){ if(!edG)return; const p=edPt(e),T=ED.tool;
  if(edG.k==='move'){ edG.d=[p[0]-edG.p0[0],p[1]-edG.p0[1]]; edOv({move:edG.d}); }
  else if(edG.k==='pan'){ const st=$('#reStage'); st.scrollLeft=edG.sl-(e.clientX-edG.x); st.scrollTop=edG.st-(e.clientY-edG.y); }
  else if(edG.k==='erase'){ edEraseAt(p[0],p[1],ED.sub.erase,edG.removed); edOv({ring:[p[0],p[1],Math.max(6,ED.sub.erase)],dots:[...edG.removed].filter(x=>x&&x.x!==undefined).map(x=>[x.x,x.y])}); }
  else if(edG.k==='path'){ const l=edG.path[edG.path.length-1]; if(Math.hypot(p[0]-l[0],p[1]-l[1])>=4){ edG.path.push(p); const col=T==='river'?'rgba(60,130,210,.9)':T==='road'?'rgba(150,100,40,.9)':T==='border'?'rgba(170,40,40,.9)':'rgba(42,123,212,.9)'; edOv({path:edG.path,col,lw:T==='wood'?ED.sub.rad*2:T==='mont'?8:3,dash:T==='wood'||T==='mont'?[]:[1,7]}); } } }
function edUp(e){ if(!edG)return; const g=edG; edG=null;
  if(g.k==='move'){ if(Math.hypot(g.d[0],g.d[1])>2){ edPush(); edMove(g.el,g.d[0],g.d[1]); edRedraw(); } else edOv(); edPanel(); }
  else if(g.k==='erase'){ const rem=[...g.removed].filter(Boolean); if(rem.length){ edPush(); const rs=new Set(rem); ED.els=ED.els.filter(x=>!rs.has(x)); if(ED.sel&&rs.has(ED.sel))ED.sel=null; edRedraw(); edPanel(); } else edOv(); }
  else if(g.k==='path'){ edOv(); edCommitPath(g.path); } }
function edZoom(f){ ED.zoom=f===0?1:Math.max(1,Math.min(4,ED.zoom*f)); $('#reWrap').style.width=(ED.zoom*100)+'%'; }
async function edPrint(fmt){ const m={name:ED.name||'Regione',cfg:ED.cfg,seed:ED.seed,els:ED.els}; await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await regionPdf(m,fmt,'day',{prog:q=>p(q*.9)}),fname(m.name)+' - '+fmt+'.pdf'); }); }
function edSaveIt(){ const m={id:ED.id||('r'+Date.now().toString(36)),name:$('#reName').value||ED.name||'Regione',preset:'regione',w:110,h:78,kind:'outdoor',objects:[],opts:{},cfg:ED.cfg,seed:ED.seed,light:'day',els:ED.els}; if(saveMap(m,ED.cv)){ ED.id=m.id; ED.name=m.name; ED.dirty=false; RG.savedId=m.id; const b=$('#reSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='💾 Salva',1500); } }
function edBack(){ if(ED.dirty&&!confirm('Ci sono modifiche non salvate. Uscire lo stesso?'))return; show('home'); }
async function rgEditStart(o){ ED.cfg=o.cfg; ED.seed=o.seed; ED.name=o.name||'Regione'; ED.id=o.id||null; ED.sel=null; ED.tool='sel'; ED.zoom=1; ED.dirty=false; ED.busy=true;
  show('regedit'); if(!ED.inited){ ED.inited=true; const ov=$('#reOv'); ov.onpointerdown=edDown; ov.onpointermove=edMoveEv; ov.onpointerup=ov.onpointercancel=edUp; $('#reUndo').onclick=edUndo; $('#reRedo').onclick=edRedo; $('#reSave').onclick=edSaveIt; $('#reBack').onclick=edBack; $('#reZi').onclick=()=>edZoom(1.4); $('#reZo').onclick=()=>edZoom(1/1.4); $('#reZf').onclick=()=>edZoom(0); }
  $('#reName').value=ED.name; $('#reWrap').style.width='100%';
  await busy('Preparo la mappa da ritoccare…',async p=>{ await raf(); const cv=await rgRender(ED.cfg,ED.seed,ED_SC,q=>p(q),o.els,true); ED.cv=cv; ED.scene=cv.scene; ED.els=o.els||cv.scene.els; ED.hist=[edSnap()]; ED.hi=0; const box=$('#reCvBox'); box.innerHTML=''; cv.style.cssText='width:100%;height:auto;display:block'; box.appendChild(cv); const ov=$('#reOv'); ov.width=RG_W; ov.height=RG_H; });
  ED.busy=false; ED.dirty=false; edOv(); edPanel(); }
