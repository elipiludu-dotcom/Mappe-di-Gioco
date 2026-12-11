/* Resa materica 2.5D: rilievo per pixel, materiali ruvidi, fianchi in vista, ombre portate.
   Il disegno nasce gia' girato (o.rot), cosi' luce e fianco restano sempre dallo stesso lato. */
{
const hsh=(x,y)=>{ let n=(x*374761393+y*668265263)|0; n=(n^(n>>>13))*1274126177|0; return ((n^(n>>>16))>>>0)/4294967295; };
const vn=(x,y)=>{ const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g); return (hsh(i,j)*(1-u)+hsh(i+1,j)*u)*(1-v)+(hsh(i,j+1)*(1-u)+hsh(i+1,j+1)*u)*v; };
const fb=(x,y,o=4)=>{ let s=0,a=.5,f=1; for(let k=0;k<o;k++){ s+=a*vn(x*f+k*17.3,y*f+k*5.1); a*=.5; f*=2.03; } return s/(1-Math.pow(.5,o)); };
const mix=(a,b,t)=>{ t=t<0?0:t>1?1:t; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; };
const sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

/* scena: ogni pezzo scrive in uno z-buffer */
class Scene{
 constructor(c,w,h,o){ const m=c.getTransform(); this.cut=!!(o&&o.cut); this.s=Math.min(Math.hypot(m.a,m.b)*1.5,9); this.rot=((o&&o.rot)||0)*Math.PI/180; this.co=Math.cos(this.rot); this.si=Math.sin(this.rot); this.D=Math.ceil(Math.hypot(w,h))+32; this.W=this.H=Math.ceil(this.D*this.s); const n=this.W*this.H; this.z=new Float32Array(n).fill(-1e9); this.col=new Float32Array(n*3); this.ks=new Float32Array(n); this.sh=new Float32Array(n); this.th=new Float32Array(n); this.em=new Uint8Array(n); this.on=new Uint8Array(n); this.c=c; this.curTh=1e9; }
 add(cx,cy,r,fn,mat){ const s=this.s,h2=this.D/2,co=this.co,si=this.si; const qx=co*cx-si*cy,qy=si*cx+co*cy; const i0=Math.max(0,Math.floor((qx-r+h2)*s)),i1=Math.min(this.W-1,Math.ceil((qx+r+h2)*s)),j0=Math.max(0,Math.floor((qy-r+h2)*s)),j1=Math.min(this.H-1,Math.ceil((qy+r+h2)*s));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){ const sx=i/s-h2,sy=j/s-h2,x=co*sx+si*sy,y=-si*sx+co*sy; const h=fn(x,y); if(h==null)continue; const k=j*this.W+i; const m=mat(x,y,h); if(!m)continue; const H=h+(m[3]||0); if(H<=this.z[k])continue; this.z[k]=H; this.on[k]=1; this.col[k*3]=m[0][0]; this.col[k*3+1]=m[0][1]; this.col[k*3+2]=m[0][2]; this.ks[k]=m[1]; this.sh[k]=m[2]; this.th[k]=this.curTh; this.em[k]=m[4]?1:0; } }
 /* ellissoide irregolare */
 ell(cx,cy,a,b,rot,z,hh,mat,o={}){ const co=Math.cos(rot),si=Math.sin(rot),w=o.warp||0,wf=o.wf||.22,sd=o.sd||(cx*7+cy*3),p=o.p||2,flat=o.flat||.5;
   this.add(cx,cy,Math.max(a,b)*(1+w)+2,(x,y)=>{ const dx=x-cx,dy=y-cy; let u=(dx*co+dy*si)/a,v=(-dx*si+dy*co)/b; if(o.pear){ v/=1; u/=1+o.pear*v; } let d=Math.pow(Math.pow(Math.abs(u),p)+Math.pow(Math.abs(v),p),1/p); if(w)d*=1+w*(fb(x*wf+sd,y*wf,3)-.5)*2; if(d>=1)return null; return z+hh*Math.pow(1-d*d,flat); },(x,y,h)=>{ const dx=x-cx,dy=y-cy; return mat(x,y,(dx*co+dy*si)/a,(-dx*si+dy*co)/b,h); }); }
 /* tubo / bastone */
 cap(x1,y1,x2,y2,r1,r2,z1,z2,mat,o={}){ const dx=x2-x1,dy=y2-y1,L2=dx*dx+dy*dy||1,w=o.warp||0; const prev=this.curTh; this.curTh=o.th??Math.max(r1,r2)*2.2;
   this.add((x1+x2)/2,(y1+y2)/2,Math.sqrt(L2)/2+Math.max(r1,r2)+2,(x,y)=>{ let t=((x-x1)*dx+(y-y1)*dy)/L2; t=t<0?0:t>1?1:t; let r=r1+(r2-r1)*t; if(w)r*=1+w*(fb(x*.3,y*.3,3)-.5)*2; const d=Math.hypot(x-x1-dx*t,y-y1-dy*t)/r; if(d>=1)return null; return z1+(z2-z1)*t+r*Math.sqrt(1-d*d)*(o.fl||1); },(x,y,h)=>{ let t=((x-x1)*dx+(y-y1)*dy)/L2; t=t<0?0:t>1?1:t; const L=Math.sqrt(L2); return mat(x,y,t*L,((x-x1)*-dy+(y-y1)*dx)/L,h); }); this.curTh=prev; }
 /* blocco smussato */
 box(cx,cy,w,h,rot,z,hh,mat,o={}){ const co=Math.cos(rot),si=Math.sin(rot),bv=o.bv||1.6,rough=o.rough||0;
   this.add(cx,cy,Math.hypot(w,h)/2+2,(x,y)=>{ const dx=x-cx,dy=y-cy,u=dx*co+dy*si,v=-dx*si+dy*co; let e=Math.min(w/2-Math.abs(u),h/2-Math.abs(v)); if(rough)e+=(fb(x*.35,y*.35,3)-.5)*rough; if(e<=0)return null; return z+hh*(e<bv?Math.sqrt(e/bv*(2-e/bv)):1); },(x,y,hz)=>{ const dx=x-cx,dy=y-cy; return mat(x,y,dx*co+dy*si,-dx*si+dy*co,hz); }); }
 paint(o={}){ const {W,H,z,col,ks,sh,on,th,s}=this; const tilt=o.tilt??.42; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const g=cv.getContext('2d'); const im=g.createImageData(W,H),D=im.data;
   let lx=-.52,ly=-.62,lz=.59; const ll=Math.hypot(lx,ly,lz); lx/=ll; ly/=ll; lz/=ll; let hx=lx,hy=ly,hz=lz+1; const hl=Math.hypot(hx,hy,hz); hx/=hl; hy/=hl; hz/=hl;
   const at=(i,j,d)=>{ if(i<0||j<0||i>=W||j>=H)return d; const k=j*W+i; return on[k]?z[k]:d; };
   const put=(i,j,r,gg,b)=>{ if(j<0||j>=H)return; const q=(j*W+i)*4; D[q]=r; D[q+1]=gg; D[q+2]=b; D[q+3]=255; };
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){ const k=j*W+i; if(!on[k])continue; const h=z[k];
     const l=at(i-1,j,h-1.5),r=at(i+1,j,h-1.5),u=at(i,j-1,h-1.5),d=at(i,j+1,h-1.5);
     let nx=(l-r)*s/2,ny=(u-d)*s/2,nz=1; const nl=Math.hypot(nx,ny,nz); nx/=nl; ny/=nl; nz/=nl;
     let dif=Math.max(0,nx*lx+ny*ly+nz*lz); const spec=Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),sh[k]||8)*ks[k];
     let lit=1; for(let t=2;t<=26;t+=1.6){ const q=at(Math.round(i-t*s*.64),Math.round(j-t*s*.77),-1e9); if(q>h+t*.72+.4){ lit=.5; break; } }
     let ao=0; const R_=Math.max(2,Math.round(s*1.7)); for(const [ax,ay] of [[R_,0],[-R_,0],[0,R_],[0,-R_],[R_,R_],[-R_,-R_],[R_,-R_],[-R_,R_]]){ const q=at(i+ax,j+ay,h); if(q>h)ao+=Math.min(1,(q-h)/4); } ao=1-ao*.085;
     const gr=1+(hsh(i,j)-.5)*.16; const I=this.em[k]?1:(.44+1.02*dif*lit)*ao*gr, sp=spec*lit*255;
     let cr=col[k*3],cg=col[k*3+1],cb=col[k*3+2];
     const w_=typeof WEAR==='number'?WEAR:1; if(!this.em[k]){ if(w_===0){ cr*=1.08; cg*=1.08; cb*=1.08; } else if(w_===2){ const g_=sm(.33,.6,fb(i/s*.09+11,j/s*.09))*.8; cr+=(58-cr)*g_; cg+=(56-cg)*g_; cb+=(38-cb)*g_; if(hsh(i>>2,j>>2)>.975){ cr+=50; cg+=46; cb+=36; } } }
     const R0=cr*I+sp,G0=cg*I+sp*.96,B0=cb*I+sp*.9;
     const lift=Math.round(Math.max(0,h)*tilt*s), top=j-lift;
     const base=Math.min(lift,Math.round(th[k]*tilt*s));
     const upL=(j>0&&on[k-W])?Math.round(Math.max(0,z[k-W])*tilt*s):null;
     const slope=upL!=null && lift-upL<=2.2*s && lift>upL;
     put(i,top,R0,G0,B0);
     let end=base; if(j<H-1&&on[k+W]){ const nt=j+1-Math.round(Math.max(0,z[k+W])*tilt*s); end=Math.max(base,Math.min(nt-top-1,base+Math.ceil(3*s))); }
     for(let t=1;t<=end;t++){ if(slope && t<=lift-upL+1){ put(i,top+t,R0,G0,B0); continue; } const f=Math.min(1,t/Math.max(1,base)), grain=1+(hsh(i,7)-.5)*.3+(hsh(i,(top+t)>>2)-.5)*.14; const q=(.56-.3*f)*grain; put(i,top+t,cr*q,cg*q,cb*q); } }
   g.putImageData(im,0,0); const c=this.c,co=this.co,si=this.si; const dx=o.dx??4,dy=o.dy??6; c.save(); c.rotate(-this.rot); c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high'; c.shadowColor=this.cut?'transparent':'rgba(0,0,0,.6)'; c.shadowBlur=4*K; c.shadowOffsetX=(co*dx+si*dy)*K; c.shadowOffsetY=(-si*dx+co*dy)*K; c.drawImage(cv,-this.D/2,-this.D/2,W/s,H/s); c.restore(); }
}
/* ---- materiali ---- */
const wood=(base,dk)=>(x,y,u,v)=>{ if(v===undefined){ u=x; v=y; } const g=fb(u*.07+base[0],v*1.1,4), f=Math.sin((v*1.9+fb(u*.09,v*.2)*7)); let c=mix(dk,base,g*1.5-.25); c=mix(c,dk,sm(.55,1,f)*.6); const wr=fb(x*.12,y*.12); c=mix(c,[120,106,88],sm(.58,.8,wr)*.45); return [c,.05,6,(g-.5)*.9-sm(.8,1,f)*.35]; };
const steel=(seed,tone=1)=>(x,y,u,v)=>{ const n=fb(x*.16+seed,y*.16), r=fb(x*.34+seed*3,y*.34), sc=vn((x+y*.55)*2.6+seed,(y-x*.55)*.16); let c=mix([62,64,68],[128,130,130],n*1.5-.25); c=mix(c,[96,60,36],sm(.56,.76,r)*.8); c=mix(c,[34,28,24],sm(.5,.9,1-n*1.4)); if(sc>.74)c=mix(c,[176,176,170],(sc-.74)*2.4); c=[c[0]*tone,c[1]*tone,c[2]*tone]; return [c,.55*(1-sm(.52,.7,r)*.8),26,(fb(x*.9,y*.9,3)-.5)*.45]; };
const stone=(seed)=>(x,y)=>{ const n=fb(x*.18+seed,y*.18), p=fb(x*.9,y*.9+seed,3); let c=mix([78,72,62],[150,140,122],n*1.7-.35); if(p<.34)c=mix(c,[46,40,32],(.34-p)*4); return [c,.03,5,(fb(x*.35+seed,y*.35)-.5)*2.6+(p-.5)*1.1]; };
const rope=(x,y,u,v)=>{ const t=Math.sin((u*2.6+v*2.2)); let c=mix([92,70,42],[170,142,96],.5+t*.5); return [c,.03,5,t*.35]; };
const rivet=(S_,x,y,z,r=.9)=>S_.ell(x,y,r,r,0,z,r*1.1,()=>[[150,140,122],.6,22,0]);


const copper=(seed)=>(x,y)=>{ const n=fb(x*.14+seed,y*.14), v=fb(x*.2+seed*2,y*.2), dent=vn(x*.55+seed,y*.55); let c=mix([92,46,24],[170,98,54],n*1.8-.4); c=mix(c,[44,28,20],sm(.5,.75,fb(x*.34,y*.34+seed))*.75); c=mix(c,[84,128,104],sm(.6,.72,v)*.85); return [c,.5*(1-sm(.58,.72,v)*.85),22,(dent-.5)*1.15+(fb(x*1.2,y*1.2)-.5)*.25]; };
const pipe=(S_,pts,r0,r1,z)=>{ const bez=t=>{ const p=pts.map(q=>q.slice()); for(let k=p.length-1;k>0;k--)for(let i=0;i<k;i++){ p[i][0]+=(p[i+1][0]-p[i][0])*t; p[i][1]+=(p[i+1][1]-p[i][1])*t; } return p[0]; }; let a=bez(0); for(let i=1;i<=22;i++){ const b=bez(i/22); S_.cap(a[0],a[1],b[0],b[1],r0+(r1-r0)*(i-1)/22,r0+(r1-r0)*i/22,z,z,copper(33)); a=b; } };
/* anello (maglia, cerchio di botte, bordo) */
Scene.prototype.ring=function(cx,cy,rx,ry,rot,t,z,mat){ const co=Math.cos(rot),si=Math.sin(rot),m=Math.min(rx,ry),p=this.curTh; this.curTh=t*2.4; this.add(cx,cy,Math.max(rx,ry)+t+1,(x,y)=>{ const dx=x-cx,dy=y-cy,u=(dx*co+dy*si)/rx,v=(-dx*si+dy*co)/ry; const d=Math.abs(Math.hypot(u,v)-1)*m; return d<t?z+Math.sqrt(t*t-d*d):null; },mat); this.curTh=p; };
/* catena lungo una curva a tre punti */
Scene.prototype.chain=function(a,b,d,z,mat,sz=1){ const Q=t=>[(1-t)**2*a[0]+2*(1-t)*t*b[0]+t*t*d[0],(1-t)**2*a[1]+2*(1-t)*t*b[1]+t*t*d[1]]; let L=0,p=Q(0); for(let i=1;i<=30;i++){ const q=Q(i/30); L+=Math.hypot(q[0]-p[0],q[1]-p[1]); p=q; } const n=Math.max(2,Math.round(L/(3.9*sz))); for(let i=0;i<=n;i++){ const A=Q(i/n),B=Q(Math.min(1,i/n+.02)),C=Q(Math.max(0,i/n-.02)),an=Math.atan2(B[1]-C[1],B[0]-C[0]); if(i%2===0)this.ring(A[0],A[1],2.9*sz,2*sz,an,.85*sz,z,mat); else this.cap(A[0]-Math.cos(an)*2.7*sz,A[1]-Math.sin(an)*2.7*sz,A[0]+Math.cos(an)*2.7*sz,A[1]+Math.sin(an)*2.7*sz,.95*sz,.95*sz,z+.6,z+.6,mat); } };
const def=(k,sext,fn)=>{ const d=OBJ[k]; d.draw=fn; d.sext=typeof sext==='function'?sext:()=>sext; d.m3=true; };
window.M3={Scene,hsh,vn,fb,mix,sm,wood,steel,stone,rope,rivet,copper,pipe,def};
}
