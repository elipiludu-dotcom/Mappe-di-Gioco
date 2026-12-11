/* Terreni di base, macchie di terreno, muri di vari materiali */
const MAT={
  pietra_sottile:{n:'Pietra sottile',T:14,kind:'stone',cs:11},
  pietra:{n:'Pietra',T:21,kind:'stone',cs:15},
  pietra_spessa:{n:'Pietra spessa (castello)',T:38,kind:'stone',cs:22},
  mattoni:{n:'Mattoni',T:20,kind:'brick'},
  intonaco:{n:'Intonacato',T:20,kind:'plaster'},
  legno:{n:'Legno',T:19,kind:'wood'},
  palizzata:{n:'Palizzata di tronchi',T:17,kind:'logs'},
  secco:{n:'Muretto a secco',T:15,kind:'dry'},
  siepe:{n:'Siepe',T:26,kind:'hedge'},
  grotta:{n:'Roccia di grotta',T:34,kind:'cave'}
};
function parseSeg(s){ const a=String(s).split(','); return [+a[0],+a[1],+a[2],+a[3],a[4]||'pietra']; }
function wallMasked(c,segs,W,H,mat){
  const m=MAT[mat],T=m.T; let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const s of segs){ const [a,b,cc,d]=s.slice(0,4).map(v=>v*S); x0=Math.min(x0,a,cc); y0=Math.min(y0,b,d); x1=Math.max(x1,a,cc); y1=Math.max(y1,b,d); }
  const pad=T+34; x0=Math.max(0,Math.floor(x0-pad)); y0=Math.max(0,Math.floor(y0-pad)); x1=Math.min(W,Math.ceil(x1+pad)); y1=Math.min(H,Math.ceil(y1+pad)); const bw=x1-x0,bh=y1-y0;
  const mk=newCanvas(bw,bh),mc=ctxOf(mk); mc.translate(-x0,-y0); mc.fillStyle='#000';
  const pm=newCanvas(bw,bh),p=ctxOf(pm); p.translate(-x0,-y0); p.fillStyle='#000'; const seen=new Set(); const pil=m.kind!=='cave';
  for(const s of segs){ const [a,b,cc,d]=s.slice(0,4).map(v=>v*S);
    if(Math.abs(b-d)<1e-6)mc.fillRect(Math.min(a,cc)-T/2,b-T/2,Math.abs(cc-a)+T,T); else mc.fillRect(a-T/2,Math.min(b,d)-T/2,T,Math.abs(d-b)+T);
    if(pil)for(const [px,py] of [[s[0],s[1]],[s[2],s[3]]]){ const k=px+','+py; if(!seen.has(k)){ seen.add(k); const q=T+8; mc.fillRect(px*S-q/2,py*S-q/2,q,q); p.fillRect(px*S-q/2,py*S-q/2,q,q); } } }
  if(GL.shadows){ c.save(); c.filter=`blur(${8*K}px)`; c.globalAlpha=.8; c.drawImage(mk,x0+7,y0+9,bw,bh); c.restore(); c.save(); c.filter=`blur(${2*K}px)`; c.globalAlpha=.5; c.drawImage(mk,x0+2,y0+3,bw,bh); c.restore(); }
  const Wd=mk.width,A=alphaOf(mk),B=alphaOf(blurred(mk,m.kind==='cave'?4:2.6)),P=alphaOf(blurred(pm,2.2)),BL=m.kind==='cave'?alphaOf(blurred(mk,7)):null; const cs=m.cs||15;
  let hf,cf;
  if(m.kind==='brick'){
    const info=(gx,gy)=>{ const row=Math.floor(gy/8),off=(row&1)*9,u=(((gx+off)%18)+18)%18,v=((gy%8)+8)%8; return [u<1.5||v<1.5,hash2(Math.floor((gx+off)/18),row)]; };
    hf=(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return 0; const [mo]=info(x+x0,y+y0); return Math.pow(B[i],1.5)*(mo?.5:1)*(.88+.12*vnoise((x+x0)*.5,(y+y0)*.5))+P[i]*.2; };
    cf=(x,y,hh,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return [0,0,0,0]; const gx=x+x0,gy=y+y0,[mo,id]=info(gx,gy); const L=36+(id-.5)*16+(fbm(gx*.12,gy*.12,3)-.5)*10+(vnoise(gx*.9,gy*.9)-.5)*6; const col=mo?hsl2rgb(34,10,36+(id-.5)*10):hsl2rgb(10+id*12,28+id*8,L*.86); return [col[0],col[1],col[2],A[i]*255]; };
  } else if(m.kind==='cave'){
    const ed=(gx,gy,i)=>sm(clamp((BL[i]-(.5+(fbm(gx*.045,gy*.045,3,70)-.5)*.55))/.16));
    hf=(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return 0; const gx=x+x0,gy=y+y0; const [f1,f2]=worley(gx,gy,34); return ed(gx,gy,i)*(.55+.45*sm(clamp((f2-f1)*.5/6)))*(.8+.2*fbm(gx*.1,gy*.1,3)); };
    cf=(x,y,hh,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return [0,0,0,0]; const gx=x+x0,gy=y+y0; const al=ed(gx,gy,i); if(al<=0)return [0,0,0,0]; const [f1,f2,id]=worley(gx,gy,34); let L=24+(id-.5)*14+(fbm(gx*.08,gy*.08,4)-.5)*20+(vnoise(gx*.8,gy*.8)-.5)*7; if((f2-f1)<2.4)L*=.5; const col=hsl2rgb(28+(id-.5)*16,9+id*6,L); return [col[0],col[1],col[2],al*255]; };
  } else if(m.kind==='plaster'){
    hf=(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return 0; const gx=x+x0,gy=y+y0; const ch=Math.max(0,fbm(gx*.02,gy*.02,3,41)-.6)*3; return Math.pow(B[i],1.5)*(.9+.1*vnoise(gx*.4,gy*.4))-ch*.18+P[i]*.2; };
    cf=(x,y,hh,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return [0,0,0,0]; const gx=x+x0,gy=y+y0; const n1=fbm(gx*.03,gy*.03,4,42),n2=vnoise(gx*.8,gy*.8,43);
      let L=70+(n1-.5)*16+(n2-.5)*8; let col=hsl2rgb(40+(fbm(gx*.015,gy*.015,2,44)-.5)*14,22+n1*10,L);
      const ch=fbm(gx*.025,gy*.025,3,45)+(vnoise(gx*.35,gy*.35,46)-.5)*.14; if(ch>.66){ const bk=hsl2rgb(14+vnoise(gx*.2,gy*.2,47)*18,40,40+(vnoise(gx*.5,gy*.5,48)-.5)*16); const t2=sm(clamp((ch-.66)/.03)); col=[col[0]+(bk[0]-col[0])*t2,col[1]+(bk[1]-col[1])*t2,col[2]+(bk[2]-col[2])*t2]; if(t2>.3&&t2<1){ col=[col[0]*.6,col[1]*.6,col[2]*.6]; } }
      const cr=Math.abs(vnoise(gx*.07,gy*.05,49)-.5); if(cr<.012){ col=[col[0]*.5,col[1]*.5,col[2]*.5]; }
      const st=Math.max(0,fbm(gx*.02,gy*.02,3,50)-.62)*3; col=[col[0]*(1-st*.5),col[1]*(1-st*.5),col[2]*(1-st*.5)];
      return [col[0],col[1],col[2],A[i]*255]; };
  } else {
    // pietre sbozzate: blocchi irregolari di spessori diversi, giunti scuri morbidi
    hf=(x,y,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return 0; const gx=x+x0,gy=y+y0; const big=fbm(gx*.018,gy*.018,3,51)>.5; const wv=(fbm(gx*.05,gy*.05,2)-.5)*6; const [f1,f2]=worley((gx+wv)*(big?.8:1.05),gy+wv*.6,big?cs*1.7:cs*1.05); const e=(f2-f1)*.5; return Math.pow(B[i],1.5)*(.5+.5*sm(clamp(e/3.6)))+P[i]*.28; };
    cf=(x,y,hh,dx,dy)=>{ const i=dy*Wd+dx; if(A[i]<.01)return [0,0,0,0]; const gx=x+x0,gy=y+y0; const big=fbm(gx*.018,gy*.018,3,51)>.5; const wv=(fbm(gx*.05,gy*.05,2)-.5)*6; const [f1,f2,id]=worley((gx+wv)*(big?.8:1.05),gy+wv*.6,big?cs*1.7:cs*1.05); const e=(f2-f1)*.5;
      let L=40+(id-.5)*24+(fbm(gx*.1,gy*.1,3)-.5)*12+(vnoise(gx*.9,gy*.9)-.5)*7+P[i]*3; L*=(.5+.5*sm(clamp(e/3.2)));
      const mo=clamp((fbm(gx*.03,gy*.03,3,9)-.62)*4)*(1-B[i]*.5); const c0=hsl2rgb(32+(id-.5)*30,7+id*7,L),g=hsl2rgb(95,34,24+L*.2);
      const st=Math.max(0,fbm(gx*.025,gy*.025,3,52)-.6)*2.6; const dk=1-st*.3;
      return [(c0[0]+(g[0]-c0[0])*mo*.7)*dk,(c0[1]+(g[1]-c0[1])*mo*.7)*dk,(c0[2]+(g[2]-c0[2])*mo*.7)*dk,A[i]*255]; };
  }
  c.drawImage(bake(bw,bh,hf,cf,3.4),x0,y0,bw,bh); }
function wallVector(c,segs,mat){
  const m=MAT[mat],T=m.T;
  for(const s of segs){ const [a,b,cc,d]=s.slice(0,4).map(v=>v*S); const hor=Math.abs(b-d)<1e-6; const L=hor?Math.abs(cc-a):Math.abs(d-b); const px0=hor?Math.min(a,cc):a, py0=hor?b:Math.min(b,d);
    const at=t=>hor?[px0+t,py0]:[px0,py0+t];
    if(m.kind==='wood'){ const rx=hor?px0-T/2:px0-T/2, ry=hor?py0-T/2:py0-T/2, rw=hor?L+T:T, rh=hor?T:L+T;
      solid(c,()=>rr(c,rx,ry,rw,rh,3),{tex:TX.wood,rot:hor?90:0,bb:[rx,ry,rw,rh],sb:9,sx:4,sy:6,lw:1.2,after:()=>{ c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.2; for(const k of [-1,1]){ c.beginPath(); if(hor){ c.moveTo(rx,py0+k*T/6); c.lineTo(rx+rw,py0+k*T/6); } else { c.moveTo(px0+k*T/6,ry); c.lineTo(px0+k*T/6,ry+rh); } c.stroke(); } }});
      for(let t=0;t<=L+.1;t+=S){ const [qx,qy]=at(t); solid(c,()=>rr(c,qx-T/2-2,qy-T/2-2,T+4,T+4,2),{tex:TX.wood2,bb:[qx-T/2,qy-T/2,T,T],sb:5,sx:2,sy:3,lw:1}); c.fillStyle='rgba(20,12,4,.8)'; c.beginPath(); c.arc(qx,qy,1.6,0,TAU); c.fill(); } }
    else if(m.kind==='logs'){ const r=T/2; const n=Math.max(2,Math.round(L/(r*1.7))); for(let k=0;k<=n;k++){ const [qx,qy]=at(L*k/n); const rr2=r+rnd(-1,1); solid(c,()=>{c.beginPath();c.arc(qx,qy,rr2,0,TAU);},{tex:TX.bark,bb:[qx-r,qy-r,2*r,2*r],sb:8,sx:3,sy:5,lw:1.1,after:()=>{ const g=c.createRadialGradient(qx-rr2*.3,qy-rr2*.3,1,qx,qy,rr2); g.addColorStop(0,'rgba(255,230,180,.28)'); g.addColorStop(1,'rgba(0,0,0,.4)'); c.fillStyle=g; c.fillRect(qx-r,qy-r,2*r,2*r); c.strokeStyle='rgba(40,25,10,.6)'; c.lineWidth=1; c.beginPath(); c.arc(qx,qy,rr2*.45,0,TAU); c.stroke(); }}); } }
    else if(m.kind==='dry'){ for(const row of [-1,1])for(let t=-3;t<=L+3;t+=9.5){ const [qx,qy]=at(t); const o2=hor?[0,row*3.4]:[row*3.4,0]; rock(c,qx+o2[0]+rnd(-1.5,1.5),qy+o2[1]+rnd(-1.5,1.5),rnd(6,8.2),{moss:R()<.12}); } for(let t=0;t<=L;t+=14){ const [qx,qy]=at(t); rock(c,qx,qy,rnd(6.5,8.5)); } }
    else if(m.kind==='hedge'){ for(let t=-4;t<=L+4;t+=10){ const [qx,qy]=at(t); treeShadow(c,qx,qy,12); } for(let t=-4;t<=L+4;t+=10){ const [qx,qy]=at(t); tree(c,qx+rnd(-1,1),qy+rnd(-1,1),rnd(13,15.5),{hue:92+rnd(-6,8),sat:44,lum:21}); } } } }
function drawWallsAll(c,segs,W,H){ if(!segs.length)return; R=mulberry(77); const G={}; for(const s of segs){ const mat=MAT[s[4]]?s[4]:'pietra'; (G[mat]=G[mat]||[]).push(s); }
  const order=['siepe','secco','pietra_sottile','pietra','mattoni','intonaco','legno','palizzata','grotta','pietra_spessa'];
  for(const mat of order){ if(!G[mat])continue; if(['stone','brick','cave','plaster'].includes(MAT[mat].kind))wallMasked(c,G[mat],W,H,mat); else wallVector(c,G[mat],mat); } }

/* ---- terreno di base ---- */
function drawBase(c,W,H,kind){
  const G={verde:{hue:86,lum:27},rigogliosa:{hue:100,lum:23,sat:46},secca:{hue:56,lum:34,sat:30},autunno:{hue:66,lum:27,sat:32}};
  if(G[kind]){ drawGrass(c,W,H,G[kind]); return; }
  const f={ terra:(x,y)=>{ let L=28+fbm(x*.01,y*.01,4,5)*16+fbm(x*.08,y*.08,3,6)*9+(vnoise(x*.9,y*.9)-.5)*9; if(vnoise(x*.35,y*.35,7)>.85)L+=13; if(fbm(x*.03,y*.03,3,8)>.64)L-=6; return hsl2rgb(28+(fbm(x*.03,y*.03,2)-.5)*10,30,L); },
    sabbia:(x,y)=>{ const rip=Math.sin((x*.05+fbm(x*.01,y*.01,3,9)*9)+y*.015)*3; const L=62+fbm(x*.01,y*.01,3,10)*10+rip+(vnoise(x*.9,y*.9)-.5)*7; return hsl2rgb(42+(fbm(x*.02,y*.02,2)-.5)*8,42,L); },
    vulcano:(x,y)=>{ const n=fbm(x*.012,y*.012,4,61),m=fbm(x*.06,y*.06,4,62); let L=11+n*8+(m-.5)*7+(vnoise(x*.9,y*.9)-.5)*5; const a=Math.abs(fbm(x*.02,y*.02,4,63)-.5); let col=hsl2rgb(10+n*8,6,Math.max(4,L)); if(a<.012&&fbm(x*.008,y*.008,3,65)>.5){ const q=1-a/.012; col=[col[0]+(220-col[0])*q*.75,col[1]+(80-col[1])*q*.75,col[2]+(10-col[2])*q*.6]; } if(vnoise(x*.5,y*.5,64)>.93){ col=[col[0]+26,col[1]+22,col[2]+20]; } return col; },
    nero:(x,y)=>hsl2rgb(30,6,7+vnoise(x*.03,y*.03,9)*3),
    grigio:(x,y)=>hsl2rgb(30,5,24+vnoise(x*.03,y*.03,9)*4+(vnoise(x*.6,y*.6)-.5)*2),
    bianco:(x,y)=>[245,243,236],
    roccia:(x,y)=>{ const n=fbm(x*.012,y*.012,4,13); let L=17+n*13+fbm(x*.07,y*.07,3,14)*7+(vnoise(x*.8,y*.8)-.5)*6; const w=Math.abs(fbm(x*.02,y*.02,3,15)-.5); if(w<.018)L-=9; return hsl2rgb(30+n*14,9,L); },
    neve:(x,y)=>{ const n=fbm(x*.015,y*.015,4,11),m=fbm(x*.05,y*.05,4,21); let L=74+n*14+(m-.5)*12+(vnoise(x*.8,y*.8)-.5)*5; let h=212-n*6,s=26+(1-n)*14;
      const d=fbm(x*.02,y*.02,5,17); if(d>.64){ const k=Math.min(1,(d-.64)*9); if(vnoise(x*.12,y*.12,18)>.38-k*.3){ const dl=30+fbm(x*.09,y*.09,3,19)*12+(vnoise(x*1.1,y*1.1)-.5)*8; const q=Math.min(1,k*1.6); const a=hsl2rgb(h,s,Math.min(98,L)),b=hsl2rgb(28,22,dl); return [a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]; } }
      const sp=vnoise(x*.9,y*.9,20); if(sp>.9)L=Math.min(98,L+14); return hsl2rgb(h,s,Math.min(98,L)); } }[kind]||((x,y)=>[60,90,40]);
  c.drawImage(texture(W,H,f),0,0,W,H);
  if(kind==='terra'||kind==='sabbia'){ c.lineCap='round'; for(let i=0;i<W*H/900;i++){ const x=R()*W,y=R()*H; c.fillStyle=kind==='terra'?`rgba(${R()<.5?'20,10,2':'150,120,80'},${rnd(.12,.3)})`:`rgba(${R()<.5?'120,90,50':'250,235,200'},${rnd(.1,.25)})`; c.beginPath(); c.ellipse(x,y,rnd(1,2.8),rnd(.8,2),rnd(0,TAU),0,TAU); c.fill(); } } }

/* ---- macchie ---- */
const DIFK=['mud','rubble','tall','snow','swamp'];
function drawPatches(c,W,H,patches){
  if(SNOWENV&&patches)patches=patches.map(p=>['tall','dry','leaves','swamp','field','sand'].includes(p.kind)?{...p,kind:'snow'}:p);
  if(LAVAENV&&patches)patches=patches.map(p=>['tall','dry','leaves','swamp','field','sand','snow'].includes(p.kind)?{...p,kind:'rubble'}:p);
  const dsq=new Set(); if(!patches||!patches.length)return [];
  const kinds=[...new Set(patches.map(p=>p.kind))];
  for(const kind of kinds){ const ps=patches.filter(p=>p.kind===kind);
    const mk=newCanvas(W,H),mc=ctxOf(mk); mc.fillStyle='#000'; for(const p of ps){ mc.save(); mc.translate(p.cx*S,p.cy*S); mc.rotate(p.rot||0); const rs=mulberry(p.seed||1); mc.beginPath(); const n=26; for(let i=0;i<n;i++){ const a=i/n*TAU,q=1+(rs()-.5)*.4; const x=Math.cos(a)*p.rx*S*q,y=Math.sin(a)*p.ry*S*q; i?mc.lineTo(x,y):mc.moveTo(x,y); } mc.closePath(); mc.fill(); mc.restore(); }
    const Wd=mk.width,A=alphaOf(blurred(mk,11));
    const rects=ps.map(p=>{ const r=Math.max(p.rx,p.ry)*S*1.5+20; return {x:p.cx*S-r,y:p.cy*S-r,w:r*2,h:r*2}; });
    const aAt=(x,y)=>{ const ix=Math.round(x*K),iy=Math.round(y*K); if(ix<0||iy<0||ix>=Wd||iy>=mk.height)return 0; return A[iy*Wd+ix]; };
    const edge=(x,y,a,salt)=>{ const th=.44+(fbm(x*.04,y*.04,3,salt)-.5)*.32; return sm(clamp((a-th)/.2)); };
    const p0r=(x,y)=>{ let b=ps[0],bd=1e9; for(const p of ps){ const d=(p.cx*S-x)**2+(p.cy*S-y)**2; if(d<bd){bd=d;b=p;} } return b.rot||0; };
    let tex;
    if(kind==='rubble'){ tex=bake(W,H,(x,y)=>{ const a=aAt(x,y); if(a<.05)return 0; const [f1,f2]=worley(x,y,11); return sm(clamp((f2-f1)*.5/3))*(.8+.2*vnoise(x*.4,y*.4)); },(x,y,hh)=>{ const al=edge(x,y,aAt(x,y),92); if(al<=0)return [0,0,0,0]; const [f1,f2,id]=worley(x,y,11); let L=34+(id-.5)*34+(vnoise(x*.7,y*.7)-.5)*8; if((f2-f1)<1.7)L*=.35; const col=hsl2rgb(30+(id-.5)*30,8+id*8,L); return [col[0],col[1],col[2],al*255]; },3.4,rects); }
    else tex=textureRects(W,H,rects,(x,y)=>{ const a=aAt(x,y); const al=edge(x,y,a,91); if(al<=0)return [0,0,0,0]; let col;
      if(kind==='mud'){ let L=13+fbm(x*.02,y*.02,3,81)*10+(vnoise(x*.8,y*.8)-.5)*4; if(al<.75)L*=.72; col=hsl2rgb(26+(fbm(x*.03,y*.03,2)-.5)*8,30,L);
        const pu=fbm(x*.034,y*.034,3,82); if(pu>.6&&al>.8){ const t=clamp((pu-.6)*9); const rf=hsl2rgb(200,22,30+vnoise(x*.2,y*.5,83)*16); col=[col[0]+(rf[0]-col[0])*t*.6,col[1]+(rf[1]-col[1])*t*.6,col[2]+(rf[2]-col[2])*t*.6]; if(vnoise(x*.12,y*.4,84)>.83){ col=[col[0]+34*t,col[1]+34*t,col[2]+36*t]; } }
        if(vnoise(x*.25,y*.06,85)>.86){ col=[col[0]*.7,col[1]*.7,col[2]*.7]; } }
      else if(kind==='dirt'){ let L=30+fbm(x*.04,y*.04,3,86)*18+(vnoise(x*1.1,y*1.1)-.5)*9; if(vnoise(x*.35,y*.35,87)>.82)L+=12; col=hsl2rgb(32+(fbm(x*.03,y*.03,2)-.5)*8,30,L); }
      else if(kind==='swamp'){ const wt=fbm(x*.022,y*.022,3,101); let col2; if(wt>.52&&al>.55){ const t=clamp((wt-.52)*8); const L=15+fbm(x*.05,y*.05,3,102)*9+(vnoise(x*.7,y*.7)-.5)*3; col2=hsl2rgb(165,22,L+t*3); if(vnoise(x*.3,y*.3,103)>.9)col2=[70,96,40]; } else { const L=13+fbm(x*.03,y*.03,3,104)*9+(vnoise(x*.8,y*.8)-.5)*5; col2=hsl2rgb(84+(fbm(x*.05,y*.05,2)-.5)*18,30,L); if(vnoise(x*.5,y*.5,105)>.86)col2=[col2[0]*.7+30,col2[1]*.7+36,col2[2]*.7]; } col=col2; }
      else if(kind==='field'){ const cs=Math.cos(p0r(x,y)),sn=Math.sin(p0r(x,y)); const u=(x*cs+y*sn); const fur=Math.sin(u*.42+fbm(x*.03,y*.03,2,106)*1.2); let L=22+fur*6+fbm(x*.05,y*.05,3,107)*8+(vnoise(x*.9,y*.9)-.5)*6; col=hsl2rgb(27+(fbm(x*.03,y*.03,2)-.5)*8,34,L); if(fur>.55&&vnoise(x*.6,y*.6,108)>.45){ col=hsl2rgb(95,40,28+vnoise(x*.9,y*.9)*10); } }
      else if(kind==='tall'){ const L=15+fbm(x*.03,y*.03,3,88)*10+(vnoise(x*.8,y*.8)-.5)*6; col=hsl2rgb(96+(fbm(x*.04,y*.04,2)-.5)*14,44,L); }
      else if(kind==='dry'){ const L=36+fbm(x*.03,y*.03,3,89)*12+(vnoise(x*.8,y*.8)-.5)*7; col=hsl2rgb(50+(fbm(x*.04,y*.04,2)-.5)*10,36,L); }
      else if(kind==='sand'){ const rip=Math.sin(x*.06+fbm(x*.01,y*.01,3,93)*9+y*.02)*3; col=hsl2rgb(42,44,62+fbm(x*.02,y*.02,3,94)*10+rip+(vnoise(x*.9,y*.9)-.5)*6); }
      else if(kind==='snow'){ const n=fbm(x*.02,y*.02,4,95); col=hsl2rgb(210-n*10,14+(1-n)*14,Math.min(97,85+n*9+(vnoise(x*.8,y*.8)-.5)*4)); }
      else { const L=18+fbm(x*.03,y*.03,3,96)*8; col=hsl2rgb(30,28,L); }
      return [col[0],col[1],col[2],al*255*(kind==='leaves'?.35:1)]; });
    c.drawImage(tex,0,0,W,H);
    // dettagli a tratti
    const scatter=(dens,fn,thr)=>{ for(const p of ps){ const rx=p.rx*S*1.2,ry=p.ry*S*1.2; const n=Math.round(rx*ry*dens); for(let i=0;i<n;i++){ const a=rnd(0,TAU),d=Math.sqrt(R()),x=p.cx*S+Math.cos(a)*rx*d,y=p.cy*S+Math.sin(a)*ry*d; if(aAt(x,y)>thr)fn(x,y); } } };
    if(kind==='tall'||kind==='dry'){ c.lineCap='round'; scatter(kind==='tall'?.2:.1,(x,y)=>{ const a=-Math.PI/2+rnd(-.7,.7),L=rnd(7,14); c.strokeStyle=kind==='tall'?hsl(rnd(84,112),rnd(40,55),rnd(14,34),.8):hsl(rnd(40,58),rnd(34,48),rnd(34,54),.75); c.lineWidth=rnd(.8,1.5); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(a)*L*.5+rnd(-2,2),y+Math.sin(a)*L*.5,x+Math.cos(a)*L,y+Math.sin(a)*L); c.stroke(); },.62); }
    if(kind==='leaves'){ scatter(.045,(x,y)=>{ c.save(); c.translate(x,y); c.rotate(rnd(0,TAU)); c.fillStyle=hsl(rnd(6,50),rnd(55,78),rnd(26,42),.92); c.beginPath(); c.ellipse(0,0,rnd(2.6,4.6),rnd(1.4,2.4),0,0,TAU); c.fill(); c.strokeStyle='rgba(30,12,2,.5)'; c.lineWidth=.6; c.stroke(); c.restore(); },.45); }
    if(kind==='mud'){ scatter(.004,(x,y)=>{ c.fillStyle='rgba(18,10,4,.6)'; c.beginPath(); c.ellipse(x,y,rnd(3,7),rnd(1.6,3.5),rnd(0,TAU),0,TAU); c.fill(); },.7); }
    if(DIFK.includes(kind)){ for(let i=0;i<Math.ceil(H/S);i++)for(let j=0;j<Math.ceil(W/S);j++){} }
    if(DIFK.includes(kind)){ for(let gj=0;gj<Math.ceil(H/S);gj++)for(let gi=0;gi<Math.ceil(W/S);gi++){ if(aAt((gi+.5)*S,(gj+.5)*S)>.58)dsq.add(gi+','+gj); } } }
  return [...dsq].map(s=>s.split(',').map(Number)); }
function difIcon(c,x,y){ c.save(); c.fillStyle='rgba(238,228,192,.86)'; c.strokeStyle='rgba(20,12,4,.88)'; c.lineWidth=1.2; c.beginPath(); c.arc(x,y,6,0,TAU); c.fill(); c.stroke(); c.strokeStyle='rgba(70,45,15,.95)'; c.lineWidth=1.3; for(const o of [-2.6,0,2.6]){ c.beginPath(); c.moveTo(x+o-2.1,y+3.3); c.lineTo(x+o+2.1,y-3.3); c.stroke(); } c.restore(); }
function drawDifficult(c,map,under){ const set=new Set(); for(const q of (under&&under._dsq)||[])set.add(q[0]+','+q[1]);
  for(const o of map.objects){ const d=OBJ[o.type]; if(!d||!d.dif)continue; const r=d.dif*(o.s||1); for(let i=Math.floor(o.x-r);i<=Math.ceil(o.x+r);i++)for(let j=Math.floor(o.y-r);j<=Math.ceil(o.y+r);j++){ if(Math.hypot(i+.5-o.x,j+.5-o.y)<=r)set.add(i+','+j); } }
  for(const k of set){ const [i,j]=k.split(',').map(Number); if(i<0||j<0||i>=map.w||j>=map.h)continue; difIcon(c,i*S+11,j*S+11); } }
