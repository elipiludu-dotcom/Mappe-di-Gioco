/* Torre ottagonale e cattedrale: arredi e muri */
{ const {def,Scene,hsh,fb,vn,mix,sm,wood,steel,stone,rope,rivet}=M3;
const sh=(c,fn,dx=2,dy=3,bl=2.5,a=.55)=>{ c.save(); c.shadowColor=`rgba(0,0,0,${a})`; c.shadowBlur=bl*K; c.shadowOffsetX=dx*K; c.shadowOffsetY=dy*K; fn(); c.restore(); };
const nw=(k,n,ext,fn)=>{ if(!OBJ[k])OBJ[k]={n,cat:'Torre e chiesa',z:2,ext:()=>ext,draw:null}; def(k,ext,fn); };
const IR=steel(5,.72), IR2=steel(9,1), OAK=wood([128,90,56],[50,30,16]), DARK=wood([96,66,42],[36,22,12]);
const brass=(x,y)=>{ const n=fb(x*.2,y*.2), t=fb(x*.4+9,y*.4); let c=mix([104,76,32],[196,158,78],n*1.7-.3); c=mix(c,[52,40,22],sm(.52,.74,t)*.7); return [c,.55,22,(fb(x,y)-.5)*.35]; };
const marble=(seed,tint=[1,1,1])=>(x,y)=>{ const n=fb(x*.09+seed,y*.09), p=fb(x*.8,y*.8+seed,3), v=Math.abs(fb(x*.07+seed*2,y*.05)-.5); let c=mix([104,104,100],[184,180,168],n*1.6-.3); if(v<.025)c=mix(c,[78,76,74],.6); if(p<.36)c=mix(c,[60,58,54],(.36-p)*3); return [[c[0]*tint[0],c[1]*tint[1],c[2]*tint[2]],.08,9,(fb(x*.4+seed,y*.4)-.5)*1.3]; };
const cloth=(base)=>(x,y)=>{ const n=fb(x*.25,y*.25), w=vn(x*2,y*2); const c=mix([base[0]*.55,base[1]*.55,base[2]*.55],base,n*1.5-.25); return [c,.03,5,(w-.5)*.5]; };

/* ---------- torre ---------- */
nw('scala_ferro','Scala a chiocciola di ferro',[52,56],(c,o)=>{ const S=new Scene(c,104,108,o); const R_=42,N=13;
  S.ell(0,0,R_+3,R_+3,0,0,1,()=>[[14,12,10],0,1,0],{flat:.01});
  for(let i=0;i<N;i++){ const a0=-1.2+i*(5.5/N), a1=a0+5.5/N-.05, z=2+i*1.9; S.add(0,0,R_+1,(x,y)=>{ const d=Math.hypot(x,y); if(d>R_||d<5)return null; let a=Math.atan2(y,x); while(a<a0)a+=Math.PI*2; if(a>a1)return null; return z+((a-a0)*d<1.8?1.2:0); },(x,y)=>{ const m=IR(x,y,x,y); const chk=((Math.floor((x+y)/3.2)+Math.floor((x-y)/3.2))&1); const k=chk?1.12:.84; return [[m[0][0]*k,m[0][1]*k,m[0][2]*k],m[1]*.6,m[2],m[3]+(chk?.35:0)]; }); }
  for(let i=0;i<=N;i+=1){ const a=-1.2+i*(5.5/N), z=2+i*1.9; const x=Math.cos(a)*R_,y=Math.sin(a)*R_; S.ell(x,y,1.5,1.5,0,z,13,IR2,{flat:.2}); if(i<N){ const b=-1.2+(i+1)*(5.5/N); S.cap(x,y,Math.cos(b)*R_,Math.sin(b)*R_,1.5,1.5,z+13,z+14.9,IR2); } }
  S.ell(0,0,6,6,0,0,44,IR,{flat:.3}); S.ring(0,0,5,5,0,1.4,45,brass); S.paint({dx:6,dy:9}); });
nw('pedana_tonda','Pedana rotonda',[104,106],(c,o)=>{ const S=new Scene(c,208,212,o); const R_=98;
  S.add(0,0,R_+2,(x,y)=>{ const d=Math.hypot(x,y); if(d>R_)return null; const a=Math.atan2(y,x); if(d>R_-15){ const g=Math.abs(((a/(Math.PI*2)*22)%1+1)%1-.5); return 7-(g>.47?1.6:0)-(Math.abs(d-(R_-15))<.9?1.5:0)-(d>R_-2.5?1.5:0); } const row=Math.floor((x+200)/17), off=hsh(row,3)*40; const gx=((x+200)%17), gy=((y+200+off)%42); return 5.4-((gx<1.1||gy<1.1)?1.4:0); },(x,y)=>{ const d=Math.hypot(x,y); const row=Math.floor((x+200)/17), off=hsh(row,3)*40; const id=d>R_-15?Math.floor((Math.atan2(y,x)/(Math.PI*2)*22)+30):row*31+Math.floor((y+200+off)/42); const m=stone(3)(x,y); const k=.86+hsh(id,5)*.3; return [[m[0][0]*k*1.06,m[0][1]*k,m[0][2]*k*.9],m[1],m[2],m[3]*.5]; });
  S.paint({dx:3,dy:5}); });
nw('telescopio','Cannocchiale su treppiede',[52,52],(c,o)=>{ const S=new Scene(c,104,104,o);
  for(const a of [1.2,3.5,5.6]){ S.cap(0,4,Math.cos(a)*30,4+Math.sin(a)*30,3,2.2,20,1,DARK); S.ell(Math.cos(a)*30,4+Math.sin(a)*30,2.8,2.8,0,0,3,brass); }
  S.ell(0,4,6,6,0,17,8,brass,{flat:.3}); S.cap(0,4,0,2,3,3,24,28,IR);
  S.cap(-30,24,26,-26,5,8,27,35,brass); for(const t of [0,.36,.7,.99]){ const x=-30+56*t,y=24-50*t; S.cap(x-1.2,y+1.1,x+1.2,y-1.1,6+3*t,6+3*t,27+8*t,27.4+8*t,copperish); }
  S.ell(26.5,-26.5,6.4,6.4,0,38,5,()=>[[60,96,120],.9,40,0]); S.cap(-36,29.5,-30,24,3.2,3.2,27,27,IR); S.paint({dx:7,dy:11}); });
function copperish(x,y){ const m=brass(x,y); return [[m[0][0]*.72,m[0][1]*.62,m[0][2]*.55],m[1],m[2],m[3]]; }
nw('sfera_armillare','Sfera armillare',[40,44],(c,o)=>{ const S=new Scene(c,80,88,o);
  S.ell(0,2,20,20,0,0,6,DARK,{flat:.25}); S.ring(0,2,18,18,0,1.4,7,brass); for(const a of [.3,2.4,4.5])S.cap(Math.cos(a)*14,2+Math.sin(a)*14,0,0,2,2,6,16,brass);
  S.ell(0,0,7,7,0,17,10,marble(8,[.62,.8,1.1])); S.ring(0,0,25,25,0,1.6,22,brass); S.ring(0,0,25,9,.62,1.4,28,brass); S.ring(0,0,10,24,-.4,1.3,30,copperish); S.ell(18,-12,3,3,0,28,5,brass); S.paint({dx:7,dy:11}); });
nw('sfera_cristallo','Sfera di cristallo',[26,30],(c,o)=>{ const S=new Scene(c,52,60,o);
  S.ell(0,3,17,17,0,0,5,DARK,{flat:.25}); S.ring(0,3,12,12,0,2,6,brass); for(const a of [.9,2.7,4.2,5.9])S.cap(Math.cos(a)*13,3+Math.sin(a)*13,Math.cos(a)*7,Math.sin(a)*7,2.4,1.6,6,15,brass);
  S.ell(0,0,10,10,0,10,14,(x,y)=>{ const n=fb(x*.22+4,y*.22), d=Math.hypot(x+2.5,y+3); let col=mix([30,62,116],[104,190,226],n*2-.55); if(d<3)col=mix(col,[238,250,255],1-d/3); return [col,.9,36,0,1]; }); S.paint({dx:4,dy:7}); });
nw('rastrelliera_m','Rastrelliera (nuova)',[56,34],(c,o)=>{ const S=new Scene(c,112,68,o);
  for(const x of [-46,46])S.box(x,0,8,30,0,0,18,DARK,{bv:1.2,rough:.7}); for(const y of [-11,11])S.box(0,y,96,5.5,0,14,5,OAK,{bv:1,rough:.5});
  for(let i=0;i<6;i++){ const x=-37+i*14.8+hsh(i,2)*3, k=i%3; S.cap(x,24,x+hsh(i,5)*4-2,k===0?-20:-8,1.7,1.7,19,23,k===0?OAK:DARK);
    if(k===0){ S.box(x,-24,3.6,11,0,22,2.4,IR2,{bv:1.6}); S.cap(x,-18,x,-16,2.4,2.4,23,23,IR); }
    else if(k===1){ S.box(x,-14,4.6,26,0,21,2.2,IR2,{bv:2}); S.box(x,1,13,3,0,22,2.8,IR,{bv:.8}); S.cap(x,3,x,13,2,2,23,23,cloth([96,52,30])); S.ell(x,15,3,3,0,22,4,brass); }
    else { S.ell(x-3.6,-14,6,8,0,21,3,IR2,{flat:.35}); S.cap(x,-20,x,-7,2,2,23,23,IR); } }
  S.paint({dx:4,dy:7}); });

/* ---------- cattedrale ---------- */
nw('pilastro','Colonna gotica',[26,30],(c,o)=>{ const S=new Scene(c,52,60,o);
  S.box(0,0,34,34,0,0,6,marble(2),{bv:2,rough:.6}); for(const [x,y] of [[-9,-9],[9,-9],[-9,9],[9,9]])S.ell(x,y,5,5,0,4,20,marble(5),{flat:.2}); S.ell(0,0,12,12,0,6,30,marble(3),{p:2,flat:.12}); S.ring(0,0,10.5,10.5,0,2.2,35,marble(7)); S.ring(0,0,5,5,0,1.2,36,marble(9,[.8,.8,.8])); S.paint({dx:9,dy:14}); });
const plinth=(S,w,h,t)=>{ S.box(0,0,w,h,0,0,5,marble(4,t||[.82,.82,.84]),{bv:2.4,rough:.6}); S.box(0,0,w-12,h-12,0,4,6,marble(6),{bv:2,rough:.4}); };
const sword=(S,x,y0,y1,z)=>{ S.box(x,(y0+y1)/2+8,7,y1-y0-16,0,z,2.8,marble(11,[1.08,1.08,1.1]),{bv:2.4}); S.box(x,y0+12,26,5,0,z+1,3.4,marble(12),{bv:1.4}); S.cap(x,y0,x,y0+10,2.8,2.8,z+2,z+2,marble(13,[.75,.75,.75])); S.ell(x,y0-2,4,4,0,z,5,marble(13)); };
nw('statua_re','Statua del cavaliere',[70,110],(c,o)=>{ const S=new Scene(c,140,220,o); const M=marble(21), M2=marble(23,[.9,.9,.92]);
  plinth(S,124,204);
  S.ell(0,14,45,76,0,8,13,M2,{warp:.12,flat:.45}); for(let i=-3;i<=3;i++)S.cap(i*5,-22,i*13+hsh(i+5,1)*6-3,78+hsh(i+5,2)*8,3.4,5.5,18,11,M2);
  for(const s of [-1,1]){ S.cap(s*11,28,s*14,70,9,6.5,16,13,M); S.ell(s*15,82,7.5,11,s*.12,11,10,M); }
  S.ell(0,-14,27,35,0,16,20,M,{flat:.5}); S.box(0,10,46,9,0,29,5,M2,{bv:2});
  for(const s of [-1,1]){ S.ell(s*31,-34,16,14,s*.4,20,20,M,{flat:.6}); S.ring(s*31,-34,11,9,s*.4,1.8,37,M2); S.cap(s*33,-26,s*30,-2,7.5,6.5,28,32,M); S.cap(s*30,-2,s*7,6,6.5,5,32,38,M); }
  sword(S,0,-6,92,37); S.ell(0,6,10,7,0,36,9,M);
  S.ell(0,-58,16,18,0,28,24,M,{flat:.7}); S.cap(0,-76,0,-46,3,3,52,50,M2); for(const s of [-1,1])S.cap(s*3,-55,s*11,-57,1.6,1.6,50,45,()=>[[40,40,42],0,1,0]);
  S.paint({dx:11,dy:16}); });
nw('statua_orante','Statua orante',[62,62],(c,o)=>{ const S=new Scene(c,124,124,o); const M=marble(31), M2=marble(33,[.88,.9,.92]);
  plinth(S,108,108);
  S.ell(0,14,40,32,0,8,16,M2,{warp:.14,flat:.45}); for(const s of [-1,1]){ S.cap(s*8,14,s*30,26,9,10,20,16,M2); S.cap(s*30,26,s*2,36,10,7,17,17,M); }
  S.ell(0,-6,23,26,0,14,24,M,{flat:.6}); for(let i=-2;i<=2;i++)S.cap(i*5,-12,i*11,24,2.6,4,34,20,M2);
  for(const s of [-1,1]){ S.cap(s*20,-10,s*17,10,8,6.5,28,30,M); S.cap(s*17,10,s*3,17,6,4.5,30,36,M); } S.ell(0,19,6,8,0,34,9,M);
  S.ell(0,-18,17,18,0,30,20,M2,{flat:.6}); S.ell(0,-14,9.5,10.5,0,40,16,M); S.ring(0,-17,19,19,0,1.8,48,brass); S.paint({dx:11,dy:16}); });
nw('statua_angelo','Statua dell’angelo',[66,62],(c,o)=>{ const S=new Scene(c,132,124,o); const M=marble(41), M2=marble(43,[.9,.9,.93]);
  plinth(S,108,108);
  for(const s of [-1,1])for(let i=0;i<11;i++){ const t=i/10, a=-1.15+t*2.35, L=56-Math.abs(t-.25)*22; S.cap(s*8,-6+i*.8,s*(8+Math.cos(a)*L),-6+Math.sin(a)*L,5.2,2.6,24-t*8,13-t*3,i%2?M:M2,{fl:.6}); }
  for(const s of [-1,1])S.cap(s*8,-8,s*30,-34,6.5,3.5,27,20,M);
  S.ell(0,18,17,34,0,12,18,M2,{warp:.1}); for(let i=-2;i<=2;i++)S.cap(i*3,0,i*8,48,2.4,3.6,31,18,M);
  S.ell(0,-6,14,18,0,22,20,M,{flat:.6}); for(const s of [-1,1]){ S.cap(s*13,-10,s*8,8,5,4,34,38,M); S.cap(s*8,8,s*1,3,4,3,38,44,M); }
  S.ell(0,-18,10,11,0,36,18,M,{flat:.7}); S.paint({dx:11,dy:16}); });
nw('ceri','Ceri accesi',[34,34],(c,o)=>{ const S=new Scene(c,68,68,o); const wax=(x,y)=>[mix([188,182,164],[226,220,202],fb(x*.4,y*.4)),.12,10,0];
  S.ell(0,2,25,23,0,0,2,steel(3,.55),{warp:.05,flat:.2}); S.ring(0,2,23,21,0,1.5,2,IR);
  const P=[[0,0,3.6,26],[-12,-5,2.8,18],[11,-8,2.5,21],[9,10,3,13],[-9,11,2.3,20],[17,4,2.1,11],[-18,6,2.1,10],[0,-14,2.3,14],[-1,17,2,8]];
  for(const [x,y,r,h] of P){ S.ell(x,y,r+1.8,r+1.5,0,1,2,wax,{warp:.4,flat:.2}); S.cap(x,y,x,y+.01,r,r,0,h,wax,{fl:.3}); S.ell(x,y,r,r,0,h-3,4,wax,{flat:.15}); S.ell(x,y,1,1,0,h+1,1,()=>[[60,40,26],0,1,0]); S.ell(x,y-2.2,1.2,2.6,0,h+3,3,(px,py)=>[mix([255,244,190],[250,140,30],Math.min(1,Math.abs(py-y+1)/3)),0,1,0,1]); }
  S.paint({dx:4,dy:6}); c.save(); c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(0,-8,2,0,-8,32); g.addColorStop(0,'rgba(255,170,60,.26)'); g.addColorStop(1,'rgba(255,170,60,0)'); c.fillStyle=g; c.fillRect(-34,-40,68,68); c.restore(); });
OBJ.ceri.light={r:3,a:.8,col:'255,180,90'};
const velluto=cloth([142,34,30]);
nw('seggio','Seggio rosso',[24,22],(c,o)=>{ const S=new Scene(c,48,44,o); for(const x of [-16,16])for(const y of [-11,11])S.box(x,y,6,6,0,0,10,DARK,{bv:1}); S.box(0,1,38,24,0,8,6,DARK,{bv:1.4,rough:.4}); S.box(0,2,31,18,0,13,6,velluto,{bv:6}); S.box(0,-12,40,6,0,10,18,OAK,{bv:1.6,rough:.4}); for(const x of [-18,18]){ S.box(x,1,5,24,0,13,9,OAK,{bv:1.6}); S.ell(x,12,3,3,0,20,4,brass); } S.paint({dx:5,dy:8}); });
nw('panca_rossa','Panca imbottita',[52,22],(c,o)=>{ const S=new Scene(c,104,44,o); for(const x of [-44,0,44])for(const y of [-11,11])S.box(x,y,6,6,0,0,10,DARK,{bv:1}); S.box(0,1,96,24,0,8,6,DARK,{bv:1.4,rough:.4}); for(const x of [-30,0,30])S.box(x,2,28.5,17,0,13,6,velluto,{bv:6}); S.box(0,-12,98,6,0,10,18,OAK,{bv:1.6,rough:.4}); for(const x of [-47,47])S.box(x,1,5,24,0,13,9,OAK,{bv:1.6}); S.paint({dx:5,dy:8}); });
nw('altare_maggiore','Altare maggiore',[116,78],(c,o)=>{ const S=new Scene(c,232,156,o); const crema=marble(51,[1.14,1.08,.94]);
  for(const [rx,ry,z] of [[110,70,0],[94,58,3],[78,46,6]])S.add(0,-12,rx+3,(x,y)=>{ const u=x/rx,v=(y+12)/ry; if(y<-24||u*u+v*v>1)return null; const e=(1-Math.sqrt(u*u+v*v))*Math.min(rx,ry); return z+3*Math.min(1,e/2); },(x,y)=>{ const m=marble(52+z,[.9,.9,.92])(x,y); const a=Math.atan2((y+12)/ry,x/rx); const g=Math.abs(((a*7)%1+1)%1-.5); return g>.47?[[m[0][0]*.6,m[0][1]*.6,m[0][2]*.6],m[1],m[2],m[3]-1]:m; });
  S.box(0,-6,104,34,0,8,22,crema,{bv:3,rough:.5}); for(const s of [-1,1]){ S.box(s*56,-6,16,40,0,8,24,crema,{bv:3}); S.ell(s*56,-16,5,5,0,32,6,brass); S.ell(s*56,5,5,5,0,32,6,brass); }
  S.box(0,-6,44,36,0,29,3,cloth([30,56,112]),{bv:1}); S.box(0,9,44,3,0,31,2,brass,{bv:.8});
  for(const s of [-1,1])S.box(s*9,-8,17,22,s*.05,31,4,(x,y)=>{ const riga=Math.abs((y*.55)%1)<.3&&Math.abs(Math.abs(x)-9)<6; return [riga?[110,92,70]:[222,208,170],.05,6,(fb(x,y)-.5)*.3]; },{bv:2.4});
  for(const x of [-38,38]){ S.ell(x,-8,6,6,0,29,3,brass); S.cap(x,-8,x,-7.99,2.6,2.6,30,44,marble(60,[1.15,1.12,1]),{fl:.3}); S.ell(x,-11,1.6,3,0,48,3,()=>[[255,205,90],0,1,0,1]); }
  S.paint({dx:6,dy:9}); });
nw('statua_orante','Statua orante',[62,62],(c,o)=>{ const S=new Scene(c,124,124,o); const M=marble(31), M2=marble(33,[.84,.86,.9]), OMBRA=marble(35,[.45,.46,.5]);
  plinth(S,108,108);
  S.ell(0,16,42,32,0,8,14,M2,{warp:.12,flat:.45}); for(const s of [-1,1]){ S.cap(s*8,14,s*32,28,9,10,18,14,M); S.cap(s*32,28,s*3,40,10,6,15,15,M2); }
  S.ell(0,-2,22,24,0,12,20,M2,{flat:.6}); for(let i=-3;i<=3;i++)S.cap(i*4,-8,i*11,26,2,3.4,29,17,i%2?M:OMBRA);
  for(const s of [-1,1]){ S.ell(s*17,-10,10,11,s*.4,22,14,M); S.cap(s*20,-6,s*15,14,7,5.5,28,28,M); S.cap(s*15,14,s*3,20,5,3.5,29,36,M); } S.ell(0,22,5,9,0,34,9,M);
  S.ell(0,-20,16,17,0,26,20,M,{flat:.6}); S.ell(0,-15,9,9.5,0,38,10,OMBRA); S.ell(0,-14,6,7.5,0,43,9,M); for(const s of [-1,1])S.ell(s*2.6,-14.5,1.4,1,0,51,2,OMBRA); S.cap(0,-13,0,-9,1,1.4,51,51,M);
  S.paint({dx:11,dy:16}); });
OBJ.pedana_tonda.z=0; OBJ.altare_maggiore.z=1;

/* ---------- muri della torre: faccia interna in vista ---------- */
const offset=(P,d)=>{ const n=P.length, L=P.map((A,i)=>{ const B=P[(i+1)%n]; let dx=B[0]-A[0],dy=B[1]-A[1]; const l=Math.hypot(dx,dy); dx/=l; dy/=l; return {p:[A[0]+dy*d,A[1]-dx*d],d:[dx,dy]}; }); return P.map((_,i)=>{ const a=L[(i+n-1)%n], b=L[i]; const den=a.d[0]*b.d[1]-a.d[1]*b.d[0]; const t=((b.p[0]-a.p[0])*b.d[1]-(b.p[1]-a.p[1])*b.d[0])/den; return [a.p[0]+a.d[0]*t,a.p[1]+a.d[1]*t]; }); };
window.torre35=(c,map)=>{ const T=map.torre; const P=T.oct.map(p=>[p[0]*S,p[1]*S]); const F=.9*S, C=.42*S; const M=offset(P,F), E=offset(P,F+C); R=mulberry(41);
  const poly=Q=>{ c.beginPath(); Q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); };
  c.save(); c.shadowColor='rgba(0,0,0,.75)'; c.shadowBlur=18*K; c.shadowOffsetX=10*K; c.shadowOffsetY=15*K; c.beginPath(); E.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); M.slice().reverse().forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1])); c.closePath(); c.fillStyle='#2c271f'; c.fill(); c.restore();
  /* ombra del muro sul pavimento (luce da alto-sinistra) */
  c.save(); poly(P); c.clip(); for(let i=0;i<8;i++){ const A=P[i],B=P[(i+1)%8]; const l=Math.hypot(B[0]-A[0],B[1]-A[1]); const nx=(B[1]-A[1])/l, ny=-(B[0]-A[0])/l; const lit=(nx+ny)/1.414; const w=lit<0?26:9; c.save(); c.filter=`blur(${7*K}px)`; c.strokeStyle=`rgba(0,0,0,${lit<0?.62:.35})`; c.lineWidth=w; c.beginPath(); c.moveTo(A[0],A[1]); c.lineTo(B[0],B[1]); c.stroke(); c.restore(); } c.restore();
  for(let i=0;i<8;i++){ const A=P[i],B=P[(i+1)%8]; const l=Math.hypot(B[0]-A[0],B[1]-A[1]); const dx=(B[0]-A[0])/l,dy=(B[1]-A[1])/l, nx=dy, ny=-dx; const lit=(nx+ny)/1.414; /* >0: faccia rivolta verso la luce */
    for(const [Q,v0,v1,rows,face] of [[[A,B,M[(i+1)%8],M[i]],0,F,4,true],[[M[i],M[(i+1)%8],E[(i+1)%8],E[i]],F,F+C,1,false]]){ c.save(); poly(Q); c.clip(); c.fillStyle='#2f2a22'; c.fill(); c.transform(dx,dy,nx,ny,A[0],A[1]); const rh=(v1-v0)/rows;
      for(let r=0;r<rows;r++){ let x=-70-((r%2)*11); while(x<l+70){ const w=face?rnd(17,28):rnd(24,40); r5Stone(c,x+.7,v0+r*rh+.6,w-1.4,rh-1.2,face?46+r*4:72); x+=w; } }
      if(face){ const g=c.createLinearGradient(0,v0,0,v1); g.addColorStop(0,'rgba(0,0,0,.55)'); g.addColorStop(.5,'rgba(0,0,0,.12)'); g.addColorStop(1,'rgba(255,235,200,.06)'); c.fillStyle=g; c.fillRect(-90,v0,l+180,v1-v0); c.fillStyle=lit<0?`rgba(0,0,10,${-lit*.42})`:`rgba(255,225,170,${lit*.17})`; c.fillRect(-90,v0,l+180,v1-v0); }
      else { c.fillStyle='rgba(255,240,210,.18)'; c.fillRect(-90,v0,l+180,3); c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(-90,v1-4,l+180,4); }
      c.restore(); }
    if((T.slits||[]).includes(i))for(const t of [.5]){ c.save(); c.transform(dx,dy,nx,ny,A[0],A[1]); const x=l*t; c.fillStyle='#8d8471'; c.fillRect(x-9,F*.14,18,F*.8); c.fillStyle='#14100c'; c.fillRect(x-6,F*.2,12,F*.74); const g=c.createLinearGradient(0,F,0,F*.2); g.addColorStop(0,T.notte?'rgba(150,180,230,.95)':'rgba(205,225,240,.95)'); g.addColorStop(1,'rgba(150,190,220,.25)'); c.fillStyle=g; c.fillRect(x-3,F*.24,6,F*.7); c.restore();
      c.save(); poly(P); c.clip(); c.globalCompositeOperation='lighter'; const mx=A[0]+dx*l*t, my=A[1]+dy*l*t; c.beginPath(); c.moveTo(mx-dx*4,my-dy*4); c.lineTo(mx+dx*4,my+dy*4); c.lineTo(mx+dx*30-nx*130,my+dy*30-ny*130); c.lineTo(mx-dx*30-nx*130,my-dy*30-ny*130); c.closePath(); const g2=c.createLinearGradient(mx,my,mx-nx*130,my-ny*130); g2.addColorStop(0,'rgba(150,180,220,.28)'); g2.addColorStop(1,'rgba(150,180,220,0)'); c.fillStyle=g2; c.fill(); c.restore(); } }
  /* lesene e pilastrini d'angolo */
  for(let i=0;i<8;i++){ const a=P[i],e=E[i]; const dx=e[0]-a[0],dy=e[1]-a[1],l=Math.hypot(dx,dy),ang=Math.atan2(dy,dx); c.save(); c.translate(a[0],a[1]); c.rotate(ang); sh(c,()=>{ c.fillStyle='#3d3529'; c.fillRect(3,-6,l-3,12); },5,6,5,.55); let x=3; while(x<l-6){ const w=Math.min(rnd(12,18),l-x); r5Stone(c,x+.5,-5.5,w-1,11,66); x+=w; } c.restore();
    const oc=r=>r4Poly(c,[...Array(8)].map((_,j)=>{ const t=(j+.5)*Math.PI/4; return [e[0]+Math.cos(t)*r,e[1]+Math.sin(t)*r]; })); sh(c,()=>{ c.fillStyle='#4a4234'; oc(15); c.fill(); },6,7,7,.6); c.save(); oc(14); c.clip(); r5Stone(c,e[0]-15,e[1]-15,30,30,88); c.restore(); c.strokeStyle='rgba(255,240,210,.28)'; c.lineWidth=1.4; oc(9); c.stroke(); }
  /* varco d'ingresso nel lato in basso */
  if(T.porta){ const A=P[4],B=P[5]; const mx=(A[0]+B[0])/2, y=A[1]; c.fillStyle='#15110c'; c.fillRect(mx-S-4,y-1,2*S+8,F+C+5); for(let k=0;k<4;k++){ r5Stone(c,mx-S+1,y+k*(F+C)/4+.6,2*S-2,(F+C)/4-1.2,66-k*9); } for(const s of [-1,1]){ c.save(); c.translate(mx+s*(S+4),y-2); sh(c,()=>{ c.fillStyle='#3d3529'; c.fillRect(-6,0,12,F+C+6); },5,6,4,.5); r5Stone(c,-5,1,10,F+C+4,84); c.restore(); } }
};

/* ---------- muri e arredi fissi della cattedrale ---------- */
window.chiesaSotto=(c,map)=>{ const Ch=map.chiesa; R=mulberry(17);
  /* contrafforti */
  for(const [x,y,a] of Ch.contrafforti){ c.save(); c.translate(x*S,y*S); c.rotate(a); sh(c,()=>{ c.fillStyle='#3d3529'; c.fillRect(0,-12,30,24); },6,9,7,.55); r5Stone(c,1,-11,15,22,70); r5Stone(c,16,-8,13,16,56); c.fillStyle='rgba(255,240,210,.2)'; c.fillRect(1,-11,15,3); c.restore(); }
};
window.chiesaSopra=(c,map)=>{ const Ch=map.chiesa; R=mulberry(19);
  for(const [cx,cy,r,a0,a1] of (Ch.archi||[])){ const T=19,X=cx*S,Y=cy*S,Rr=r*S; const arco=(rr,dx=0,dy=0)=>{ c.beginPath(); c.arc(X+dx,Y+dy,rr,a0,a1); };
    c.save(); c.filter=`blur(${3*K}px)`; c.strokeStyle='rgba(0,0,0,.6)'; c.lineWidth=T+2; arco(Rr,6,9); c.stroke(); c.restore(); c.strokeStyle='#3d3529'; c.lineWidth=T+2; arco(Rr); c.stroke();
    const n=Math.round((a1-a0)*Rr/21), da=(a1-a0)/n; for(let i=0;i<n;i++){ c.save(); c.translate(X,Y); c.rotate(a0+(i+.5)*da); c.translate(Rr,0); c.rotate(Math.PI/2); const w=da*Rr; r5Stone(c,-w/2+.6,-T/2,w-1.2,T,60); c.restore(); }
    c.strokeStyle='rgba(255,240,210,.2)'; c.lineWidth=3; arco(Rr+T/2-1.5); c.stroke(); c.strokeStyle='rgba(20,12,4,.25)'; c.lineWidth=3.4; arco(Rr-T/2+1.7); c.stroke(); }
  /* luce azzurra che entra dalle finestre di sinistra */
  c.save(); c.globalCompositeOperation='lighter'; for(const [x,y] of Ch.luci){ const X=x*S,Y=y*S; const g=c.createLinearGradient(X,Y,X+3*S,Y+S*.7); g.addColorStop(0,'rgba(60,130,230,.34)'); g.addColorStop(1,'rgba(60,130,230,0)'); c.filter=`blur(${3*K}px)`; c.fillStyle=g; c.beginPath(); c.moveTo(X,Y-27); c.lineTo(X+3*S,Y+8); c.lineTo(X+3*S,Y+62); c.lineTo(X,Y+27); c.closePath(); c.fill(); } c.restore();
  /* vetrate nei muri */
  for(const [x,y,a,col] of Ch.vetrate){ c.save(); c.translate(x*S,y*S); c.rotate(a); c.fillStyle='#1c1812'; c.fillRect(-27,-6,54,12); const C_=col||['#4fc9dd','#2f6fc4','#7fe0e8']; for(let i=0;i<6;i++){ c.fillStyle=C_[i%C_.length]; c.fillRect(-24+i*8.2,-4,6.8,8); c.fillStyle='rgba(255,255,255,.45)'; c.fillRect(-24+i*8.2,-4,6.8,2.4); } c.globalCompositeOperation='lighter'; const g=c.createRadialGradient(0,0,4,0,0,40); g.addColorStop(0,'rgba(90,200,230,.3)'); g.addColorStop(1,'rgba(90,200,230,0)'); c.fillStyle=g; c.fillRect(-40,-40,80,80); c.restore(); }
};
/* corsia blu con ricami */
const corsia=(c,x,y,w,h)=>{ c.save(); R=mulberry(23); sh(c,()=>{ c.fillStyle='#16305c'; c.fillRect(x,y,w,h); },4,3,3,.45); c.beginPath(); c.rect(x,y,w,h); c.clip(); for(let i=0;i<w*h/60;i++){ c.fillStyle=R()<.5?'rgba(80,120,190,.14)':'rgba(0,5,25,.16)'; c.beginPath(); c.ellipse(x+R()*w,y+R()*h,1+R()*5,1+R()*3,R()*3,0,TAU); c.fill(); }
  c.strokeStyle='rgba(206,168,86,.85)'; c.lineWidth=2.4; c.strokeRect(x+5,y+3,w-10,h-6); c.lineWidth=1; c.strokeRect(x+10,y+8,w-20,h-16);
  for(let yy=y+S*1.5;yy<y+h-S;yy+=S*3){ c.save(); c.translate(x+w/2,yy); c.lineWidth=1.4; for(let q=0;q<4;q++){ c.rotate(Math.PI/2); c.beginPath(); c.moveTo(0,0); c.lineTo(0,-30); c.moveTo(0,-12); c.bezierCurveTo(10,-14,16,-22,9,-25); c.moveTo(0,-12); c.bezierCurveTo(-10,-14,-16,-22,-9,-25); c.moveTo(0,-22); c.bezierCurveTo(5,-24,6,-30,2,-31); c.stroke(); } c.beginPath(); c.moveTo(0,-9); c.lineTo(9,0); c.lineTo(0,9); c.lineTo(-9,0); c.closePath(); c.stroke(); c.restore(); }
  c.restore(); };
window.corsia35=corsia;
}
