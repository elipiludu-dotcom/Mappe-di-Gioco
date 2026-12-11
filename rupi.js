/* Rupi a strati: dislivelli di roccia (map.ground.ridges, in quadretti) */
function ridgeLayer(W,H,ridges){ const N=Math.min(K,2.5), Wp=Math.round(W*N), Hp=Math.round(H*N);
  const all=ridges.flatMap(r=>r.p), bx0=Math.min(...all.map(p=>p[0]-p[2]))-40, bx1=Math.max(...all.map(p=>p[0]+p[2]))+40, by0=Math.min(...all.map(p=>p[1]-p[2]))-40, by1=Math.max(...all.map(p=>p[1]+p[2]))+40;
  const segd=(x,y,a,b)=>{ const dx=b[0]-a[0],dy=b[1]-a[1],t=clamp(((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)); return [Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t),a[2]+(b[2]-a[2])*t]; };
  const HF=new Float32Array(Wp*Hp), LV=new Int16Array(Wp*Hp);
  for(let py=0;py<Hp;py++)for(let px=0;px<Wp;px++){ const x=px/N,y=py/N; if(x<bx0||x>bx1||y<by0||y>by1)continue;
    const wx=x+(fbm(x*.022,y*.022,4,501)-.5)*52+(fbm(x*.09,y*.09,3,502)-.5)*13, wy=y+(fbm(x*.022+9,y*.022,4,503)-.5)*52+(fbm(x*.09+4,y*.09,3,504)-.5)*13;
    let best=0; for(const r of ridges)for(let i=0;i<r.p.length-1;i++){ const [d,rad]=segd(wx,wy,r.p[i],r.p[i+1]); const q=d/rad; if(q<1){ const v=Math.pow(1-q*q,.62)*r.h; if(v>best)best=v; } }
    if(best<=0)continue;
    best*=.78+fbm(x*.018,y*.018,3,505)*.46;
    const step=11, j=(fbm(x*.035,y*.035,4,506)-.5)*17; const lv=Math.max(0,Math.floor((best+j)/step));
    const i=py*Wp+px; LV[i]=Math.min(7,lv)+1; HF[i]=Math.min(7,lv)*step*.82+3+(fbm(x*.11,y*.11,3,507)-.5)*3.2+(vnoise(x*.7,y*.7,508)-.5)*.9; }
  const ground=document.createElement('canvas'); ground.width=Wp; ground.height=Hp; const gg=ground.getContext('2d'); const gim=gg.createImageData(Wp,Hp), G=gim.data;
  const at=(x,y)=>{ x=Math.round(x); y=Math.round(y); return x<0||y<0||x>=Wp||y>=Hp?0:HF[y*Wp+x]; };
  // ombra portata sul terreno e piede della parete
  for(let py=0;py<Hp;py++)for(let px=0;px<Wp;px++){ if(HF[py*Wp+px]>0||px<bx0*N||px>(bx1+90)*N||py<by0*N||py>(by1+110)*N)continue; let a=0; for(let t=1;t<=34;t++){ const d=t*3*N/1.4; const h=at(Math.round(px-d*.66/1),Math.round(py-d*.75)); if(h>d/N*.62){ a=.6*(1-t/50); break; } }
    let near=0; for(const [ox,oy] of [[7,0],[-7,0],[0,7],[0,-7],[5,5],[-5,-5],[5,-5],[-5,5]]) if(at(px+ox*N,py+oy*N)>0)near++; a=Math.max(a,near/8*.7); if(a>0){ const i=(py*Wp+px)*4; G[i]=8; G[i+1]=7; G[i+2]=4; G[i+3]=a*255; } }
  gg.putImageData(gim,0,0);
  const cv=document.createElement('canvas'); cv.width=Wp; cv.height=Hp; const g=cv.getContext('2d'); const im=g.createImageData(Wp,Hp), D=im.data;
  const L=RX_L; const top=new Int32Array(Wp);
  const put=(x,y,r,gr,b)=>{ if(y<0||y>=Hp)return; const i=(y*Wp+x)*4; D[i]=r; D[i+1]=gr; D[i+2]=b; D[i+3]=255; };
  for(let px=0;px<Wp;px++){ let ymin=Hp+200*N;
    for(let py=Hp-1;py>=0;py--){ const i=py*Wp+px, h=HF[i]; if(h<=0){ ymin=Math.min(ymin,py); continue; }
      const sy=Math.round(py-h*N*.6); if(sy>=ymin)continue; const x=px/N,y=py/N,lv=LV[i];
      const dx=(at(px+2,py)-at(px-2,py))*N/4, dy=(at(px,py+2)-at(px,py-2))*N/4, n=Math.hypot(dx,dy,1); const dif=Math.max(0,(-dx*L[0]-dy*L[1]+L[2])/n);
      const vein=rxSm(.54,.62,fbm(x*.045,y*.06,4,511)), gr=(fbm(x*.3,y*.3,3,512)-.5)*52+(vnoise(x*1.5,y*1.5,513)-.5)*26;
      const hi=rxSm(1,8,lv); let col=rxC([88,82,72],[184,176,156],hi*.85+(fbm(x*.03,y*.03,4,514)-.5)*.7);
      col=rxC(col,[112,74,60],vein*.62);
      const crk=Math.abs(fbm(x*.05+20,y*.05,4,515)-.5)<.012?.5:1;
      const edge=(LV[i]>(py>0?LV[i-Wp]:0))||(LV[i]>(px>0?LV[i-1]:0))||(px<Wp-1&&LV[i]>LV[i+1]);
      let lit=(.46+dif*.72)*crk; const nw=(px>2&&py>2&&(LV[i-2*Wp-2]<lv)); if(nw)lit*=1.3;
      const under=at(px-4*N,py-5*N)>h+5?.58:1; lit*=under;
      if(LAVAENV)col=rxC([40,34,32],[104,94,88],hi*.7+(fbm(x*.03,y*.03,4,514)-.5)*.8); if(SNOWENV){ col=rxC(col,[238,242,250],rxSm(.36,.54,fbm(x*.05,y*.05,4,520)+hi*.14)); if(lit>1)lit=1+(lit-1)*.3; }
      const last=Math.min(ymin,Hp+200*N);
      for(let s=Math.max(0,sy);s<Math.min(last,Hp);s++){ if(s===sy){ const e=edge?.42:1; put(px,s,(col[0]+gr)*lit*e,(col[1]+gr)*lit*e,(col[2]+gr)*lit*e); }
        else { const d=(s-sy)/N; if(s>py)break; const band=vnoise((py-(s-sy))*.02+x*.03,(h-d)*.45,516), streak=fbm(x*.16+(h-d)*.09,(h-d)*.2,3,517), fine=vnoise(x*1.4,s/N*.8,518);
          let f=rxC([54,46,38],[122,108,90],band); f=rxC(f,[108,78,62],rxSm(.58,.75,fbm((h-d)*.12+x*.02,x*.03,3,519))*.55); const k=(.42+streak*1.05+(fine-.5)*.45)*(1-Math.min(.4,d*.028))*(streak<.34?.62:1)*(d<1.2?1.55:1)*under;
          if(LAVAENV){ f=rxC([30,24,22],[84,72,66],band); if(streak<.3&&fbm(x*.03,(h-d)*.05,3,521)>.58)f=[255,120,30]; } if(SNOWENV&&(d<2.2||fbm(x*.09,(h-d)*.22,3,522)>.66))f=[206,214,230]; put(px,s,f[0]*k,f[1]*k,f[2]*k); } }
      ymin=sy; } }
  g.putImageData(im,0,0); return {ground,cv,HF,Wp,Hp,at:(x,y)=>at(Math.round(x*N),Math.round(y*N))}; }

function drawRidges(c,W,H,list){ if(!list||!list.length)return; const hh=H+110; const px=list.map(r=>({h:r.h||60,p:r.p.map(q=>[q[0]*S,q[1]*S,q[2]*S])})); const pr=R; R=mulberry(31); const L=ridgeLayer(W,hh,px); c.drawImage(L.ground,0,0,W,hh); c.drawImage(L.cv,0,0,W,hh); R=pr; }
