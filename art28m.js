/* Prigioni - rifatti materici 2.5D */
{ const {def,Scene,hsh,fb,vn,mix,sm,wood,steel,stone,rope,rivet}=M3;
const IR=steel(5,.78), IR2=steel(9,1), OAK=wood([128,90,56],[50,30,16]), DARK=wood([96,66,42],[36,22,12]);
/* assi con sangue */
const bloody=(base,spots)=>(x,y,u,v)=>{ const m=base(x,y,u,v); for(const [bx,by,r] of spots){ const d=Math.hypot(x-bx,y-by)/r+(fb(x*.22+bx,y*.22)-.5)*1.5; if(d<1){ const a=sm(1,.55,d); m[0]=mix(m[0],mix([86,14,10],[42,6,4],fb(x*.4,y*.4)),a*.92); m[1]=.05+a*.3; m[2]=30; } } return m; };
/* gambe e piano di un tavolo */
const table=(S,w,h,z,mat,n)=>{ for(const sx of [-1,1])for(const sy of [-1,1])S.box(sx*(w/2-4),sy*(h/2-4),6,6,0,0,z-4,DARK,{bv:1}); const p=S.curTh; S.curTh=6; for(let i=0;i<n;i++)S.box(hsh(i,3)*2-1,-h/2+(i+.5)*h/n,w,h/n-.4,(hsh(i,9)-.5)*.008,z,2+hsh(i,5)*.6,mat(i),{bv:1,rough:.7}); for(const x of [-w/2+4,w/2-4]){ S.box(x,0,3.4,h+.6,0,z+1,2,IR,{bv:.8}); for(let y=-h/2+3;y<h/2;y+=h/3-1)rivet(S,x,y,z+3,.8); } S.curTh=p; };
const cuff=(S,x,y,a,r,z)=>{ S.add(x,y,r+3,(px,py)=>{ const d=Math.hypot(px-x,py-y),an=Math.atan2(py-y,px-x); let da=Math.atan2(Math.sin(an-a),Math.cos(an-a)); if(Math.abs(da)<.45)return null; const q=Math.abs(d-r); return q<1.5?z+Math.sqrt(2.25-q*q)*1.4:null; },IR2); rivet(S,x+Math.cos(a+.55)*r,y+Math.sin(a+.55)*r,z+2.4,1.1); };
const knife=(S,x,y,a,L,z)=>{ const co=Math.cos(a),si=Math.sin(a),P=t=>[x+co*t,y+si*t]; S.cap(...P(-L/2),...P(-L*.14),1.5,1.6,z+1,z+1,DARK); S.cap(...P(-L*.12)  ,...P(-L*.09),2.6,2.6,z+.6,z+.6,steel(2,.6),{fl:.5}); const p=S.curTh; S.curTh=1.6;
  S.add(x+co*L*.2,y+si*L*.2,L*.45+3,(px,py)=>{ const u=(px-x)*co+(py-y)*si,v=-(px-x)*si+(py-y)*co; const t=(u+L*.09)/(L*.62); if(t<0||t>1)return null; const hi=2.5*(1-Math.pow(t,4)), lo=-2.3*(1-t*t)-.1; if(v>hi||v<-2.4||v<lo)return null; return z+1.4-Math.abs(v)*.28; },(px,py)=>{ const v=-(px-x)*si+(py-y)*co,u=(px-x)*co+(py-y)*si; let col=mix([132,138,144],[186,192,196],fb(px*.5,py*.5)*1.4-.2); if(v>.9)col=[214,220,224]; if(fb(px*.4+7,py*.4)>.56)col=mix(col,[96,40,22],.7); if(u>L*.22&&fb(px*.5,py*.5)>.45)col=mix(col,[96,12,8],.85); return [col,.7,30,0]; }); S.curTh=p; };
def('catene',[38,40],(c,o)=>{ const S=new Scene(c,70,60,o);
  for(const s of [-1,1]){ S.box(s*16,-22,11,9,0,6,3,IR,{bv:1.2,rough:.8}); for(const [a,b] of [[-3.6,-2.6],[3.6,-2.6],[-3.6,2.6],[3.6,2.6]])rivet(S,s*16+a,-22+b,9,.9); S.ring(s*16,-19,3.6,3.6,0,1.2,10,IR2); S.chain([s*16,-17],[s*30,2],[s*9,9],4,IR); cuff(S,s*6.5,12,s<0?0:Math.PI,5.2,2); }
  S.paint({dx:3,dy:5}); });
def('ceppi',[34,30],(c,o)=>{ const S=new Scene(c,62,50,o);
  S.ell(0,-1,8.5,8.5,0,0,13,steel(3,.62),{warp:.07,flat:.5}); S.ring(0,-1,3.4,3.4,0,1.2,14,IR2); S.chain([-5,0],[-23,-12],[-15,9],2,IR); S.chain([5,0],[25,-5],[13,14],2,IR); cuff(S,-13,14,-1.6,5.6,1); cuff(S,10,18,-2.4,5.6,1); S.paint({dx:4,dy:6}); });
def('gogna',[44,48],(c,o)=>{ const S=new Scene(c,80,64,o);
  for(let i=0;i<5;i++)S.box(hsh(i,2)*3-1.5,-14+i*8.4,56,8,0,0,2+hsh(i,4),wood([108,76,48],[40,24,12]),{bv:.9,rough:1.2});
  for(const s of [-1,1]){ S.box(s*29,-1,8.5,11,0,0,25,DARK,{bv:1.6,rough:.8}); S.box(s*29,-1,9.6,12,0,19,7.4,IR,{bv:1}); rivet(S,s*29,-1,27,1.6); }
  const hole=(x,y)=>Math.hypot(x,y+1)<4.8||Math.hypot(Math.abs(x)-13.5,y+1)<2.9;
  const board=base=>(x,y,u,v)=>{ if(hole(x,y))return null; const m=base(x,y,u,v); if(Math.hypot(x,y+1)<6.4||Math.hypot(Math.abs(x)-13.5,y+1)<4.4)m[0]=mix(m[0],[34,22,14],.55); return m; };
  S.curTh=9; S.box(0,2.6,50,7,0,14,6,board(OAK),{bv:1.1,rough:.5}); S.box(0,-5,50,7.6,0,14,6,board(wood([140,102,64],[56,34,18])),{bv:1.1,rough:.5}); S.curTh=1e9;
  S.box(21,0,5,9,0,20,2,IR,{bv:.8}); S.ring(21,5,2.6,2.6,0,1,22,IR2); S.paint({dx:6,dy:9}); });
def('cavalletto',[64,50],(c,o)=>{ const S=new Scene(c,116,68,o);
  for(const x of [-39,39])for(const y of [-17,17])S.box(x,y,8,8,0,0,12,DARK,{bv:1});
  S.curTh=6; for(const y of [-17,17])S.box(0,y,94,7,0,10,4,DARK,{bv:1.2,rough:.6});
  for(let i=0;i<7;i++)S.box(-25.8+i*8.6,0,8,27,(hsh(i,1)-.5)*.02,12,3,bloody(wood([122,86,54],[48,28,14]),[[5,0,15],[-14,6,7]]),{bv:1,rough:.7});
  for(const s of [-1,1]){ S.curTh=9; S.cap(s*39,-21,s*39,21,5.6,5.6,19,19,OAK,{warp:.05}); S.curTh=1e9;
    for(let y=-8;y<=8;y+=2.4)S.cap(s*39-5.6,y,s*39+5.6,y+1.6,1.3,1.3,23.4,23.4,rope);
    for(const y of [-22,22]){ S.ring(s*39,y,4.2,4.2,0,1.3,20,IR); S.cap(s*39-9,y-s*2,s*39+9,y+s*2,1.1,1.1,22,22,IR2); S.cap(s*39-2,y-8*Math.sign(y)*0,s*39+2,y,1,1,22,22,IR2); }
    S.cap(s*34,-7,s*19,-9,1.2,1.2,22,17,rope); S.cap(s*34,7,s*19,9,1.2,1.2,22,17,rope); cuff(S,s*16,-9,s<0?Math.PI:0,3.8,15.4); cuff(S,s*16,9,s<0?Math.PI:0,3.8,15.4); }
  S.paint({dx:6,dy:9}); });
def('tavolo_sangue',[48,48],(c,o)=>{ r14Blood(c,14,18,19,9); const S=new Scene(c,86,64,o);
  table(S,72,40,13,i=>bloody(wood([118+hsh(i,2)*22,84+hsh(i,2)*14,52],[46,28,14]),[[-8,0,21],[12,8,13],[26,-10,6],[-30,13,5]]),4);
  knife(S,-20,-10,.5,18,16); knife(S,14,10,-.35,22,16); knife(S,25,-8,1.9,14,16);
  S.curTh=5; S.ell(-26,6,10,11,.4,14.5,4,(x,y,u,v)=>{ const f=fb(x*.24+4,y*.2), w=Math.sin((u*5+v*3)+f*7); let col=mix([104,94,76],[160,148,120],f*1.6-.3); col=mix(col,[92,16,10],sm(.45,.62,fb(x*.13,y*.13+9))); return [col,.02,5,w*1.1]; },{warp:.35,wf:.2});
  S.paint({dx:6,dy:9}); });
def('lastra_corpo',[32,56],(c,o)=>{ const S=new Scene(c,52,84,o);
  S.box(0,0,34,66,0,0,10,stone(11),{bv:2,rough:1.6}); S.curTh=6; S.box(0,0,42,74,0,10,5,bloody(stone(23),[[12,22,12]]),{bv:2.2,rough:1.8}); S.curTh=1e9;
  const fold=(seed,tone)=>(x,y,u,v)=>{ const f=fb(x*.17+seed,y*.08), w=Math.sin(x*.55+f*9+y*.07); let col=mix([118,110,92],[182,172,146],f*1.7-.35+tone); col=mix(col,[110,22,14],sm(.62,.74,fb(x*.11+3,y*.11+seed))*sm(-6,8,y)); col=mix(col,[100,80,52],sm(.55,.8,fb(x*.3,y*.3))*.45); return [col,.02,5,w*1.05+(fb(x*.6,y*.6)-.5)*.5]; };
  S.curTh=9; S.ell(0,3,13.5,26,0,15,8,fold(2,0),{warp:.1,flat:.55}); S.ell(0,-23,7.2,8,0,16,9,fold(7,.15),{warp:.05});
  S.ell(0,-9,12.5,9,0,17,8,fold(3,.05),{warp:.07}); for(const sx of [-1,1]){ S.cap(sx*4.4,4,sx*4,25,4.6,3.4,18,17,fold(4,0)); S.ell(sx*4,28,3.2,4.4,sx*.2,17,7,fold(5,.12)); }
  for(const [y,tl,hw] of [[-13,2.4,13],[11,-2.6,11]]){ let prev=null; for(let i=0;i<=10;i++){ const t=i/10*2-1, p=[t*hw, y+tl*t+(1-t*t)*1.6, 17+9*Math.sqrt(Math.max(0,1-t*t*.92))]; if(prev)S.cap(prev[0],prev[1],p[0],p[1],1.05,1.05,prev[2],p[2],rope,{th:1.5}); prev=p; } }
  S.paint({dx:6,dy:9}); });
def('banco_ferri',[70,38],(c,o)=>{ const S=new Scene(c,132,50,o);
  table(S,120,28,13,i=>bloody(wood([108+hsh(i,8)*20,76+hsh(i,8)*12,48],[40,24,12]),[[-30,2,12],[52,4,8]]),3);
  knife(S,-48,-3,.2,19,16); knife(S,-36,4,-1.2,14,16);
  for(const s of [-1,1]){ S.cap(-26,s*5,-15,-s*.5,1.1,1.1,16,16,IR); S.cap(-15,-s*.5,-6,s*2.6,1.1,1.5,16,16,IR); S.ring(-28,s*5.4,2.4,2.4,0,1,16,IR); } rivet(S,-15,0,17,1.5);
  S.cap(2,0,19,0,1.7,1.7,16,16,OAK); S.box(20,0,7,13,0,15,4,IR2,{bv:1.2,rough:.6});
  S.ell(53,2,6.2,6.2,0,15,6,steel(31,.55),{flat:.12}); S.ring(53,2,5.4,5.4,0,1.2,21,IR2); S.ell(53,2,4.4,4.4,0,20,1.6,()=>[[46,6,4],.5,40,0]);
  S.paint({dx:6,dy:9}); r13Flask(c,34,-2,4,[44,110,60]); r13Flask(c,43,-6,3.4,[128,30,28]); });
def('secchio',[18,22],(c,o)=>{ const S=new Scene(c,28,30,o);
  const staves=(x,y)=>{ const a=Math.atan2(y,x),i=Math.floor((a/TAU+1)*12),f=((a/TAU+1)*12)%1; const m=wood([114+hsh(i,1)*30,80+hsh(i,1)*18,50],[44,26,14])(x,y,Math.hypot(x,y),f*5); if(f<.07){ m[0]=[20,12,6]; m[3]=-.8; } return m; };
  S.add(0,0,12,(x,y)=>{ const d=Math.hypot(x,y); return d<10.4&&d>7?13-Math.abs(d-8.7)*.5:null; },staves);
  S.add(0,0,9,(x,y)=>Math.hypot(x,y)<=7?7:null,(x,y)=>{ const n=fb(x*.4,y*.4); return [mix([22,30,28],[58,70,62],n*1.6-.3),.6,45,(n-.5)*.6]; });
  S.ring(0,0,10.2,10.2,0,.9,12.4,IR); S.add(0,2,13,(x,y)=>{ const d=Math.abs(Math.hypot(x/9.4,(y-1)/7)-1)*7; return y>1&&d<.9?14.4:null; },IR2); for(const s of [-1,1])rivet(S,s*9.2,1,14,1.2); S.paint({dx:4,dy:6}); });
def('gabbia',[44,60],(c,o)=>{ const A=new Scene(c,60,60,o);
  A.ell(0,0,22,22,0,0,3,steel(44,.45),{flat:.03}); A.ring(0,0,21,21,0,2,3,IR); A.paint({dx:6,dy:9});
  c.save(); c.scale(.56,.56); c.translate(0,5); r14Skeleton(c); c.restore();
  const S=new Scene(c,72,72,o); const N=14;
  for(let i=0;i<N;i++){ const a=i/N*TAU,x=Math.cos(a)*21,y=Math.sin(a)*21; S.add(x,y,3,(px,py)=>{ const d=Math.hypot(px-x,py-y); return d<1.9?22-d*d*.4:null; },steel(i,.9)); }
  S.ring(0,0,21,21,0,1.4,21,IR2); for(const a of [.4,Math.PI-.4])S.cap(-Math.cos(a)*21,-Math.sin(a)*21,Math.cos(a)*21,Math.sin(a)*21,1.05,1.05,23,23,IR,{th:2}); S.ring(0,0,3.6,3.6,0,1.4,24,IR2); S.chain([2,-2],[14,-18],[27,-30],21,IR); S.paint({dx:3,dy:4,tilt:.42}); });
}
