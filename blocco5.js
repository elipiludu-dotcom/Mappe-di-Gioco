/* v28: locanda con taverna, camere per gli ospiti, bancone */
(()=>{
const {Scene,fb,mix,sm,wood,steel,def}=M3;
const brass=(x,y)=>[mix([112,82,32],[212,170,78],fb(x*.3,y*.3)*1.6-.3),.7,26,0];
const pewter=(x,y)=>[mix([92,92,90],[168,166,158],fb(x*.35,y*.35)*1.6-.3),.65,24,(fb(x*.9,y*.9)-.5)*.3];
const clay=(x,y)=>[mix([112,60,34],[168,100,58],fb(x*.2,y*.2)*1.6-.3),.2,10,(fb(x*.7,y*.7)-.5)*.5];
const glass=col=>(x,y)=>[mix(col,col.map(v=>v*.55),fb(x*.4,y*.4)),.95,60,0];
const flat=col=>()=>[col,.05,5,0];
const bread=(x,y)=>[mix([130,80,34],[200,150,80],fb(x*.18,y*.18)*1.7-.35),.08,8,(fb(x*.5,y*.5)-.5)*1.4];
const mug=(S,x,y,z,a,full)=>{ const u=Math.cos(a),v=Math.sin(a); for(const e of [-1,1])S.cap(x+u*4-v*e*2.2,y+v*4+u*e*2.2,x+u*7.4-v*e*1.4,y+v*7.4+u*e*1.4,1,1,z+4,z+4,pewter); S.cap(x+u*7.4-v*1.4,y+v*7.4+u*1.4,x+u*7.4+v*1.4,y+v*7.4-u*1.4,1,1,z+4,z+4,pewter);
  S.ell(x,y,4.8,4.8,0,z,6,wood([128,86,48],[70,44,22]),{p:5,flat:.6}); S.ring(x,y,4.2,4.2,0,.8,z+6,pewter); S.ell(x,y,3.4,3.4,0,z+5.8,.5,full?(X,Y)=>[mix([158,102,30],[236,214,160],sm(.44,.6,fb(X*.7,Y*.7))),.3,14,0]:flat([30,22,14]),{flat:.1}); };
const plate=(S,x,y,z)=>{ S.ell(x,y,8,8,0,z,1.6,pewter,{flat:.7}); S.ring(x,y,7,7,0,.9,z+1.2,pewter); };
const bottle=(S,x,y,z,col)=>{ S.ell(x,y,4.6,4.6,0,z,3.4,glass(col),{flat:.45}); S.ring(x,y,3.6,3.6,0,.5,z+2.8,glass(col.map(v=>Math.min(255,v*1.5)))); S.ell(x,y,2,2,0,z+3,2.4,glass(col),{flat:.4}); S.ell(x,y,1.3,1.3,0,z+5,1.2,flat([176,140,96])); S.ell(x-1.7,y-1.7,.7,.7,0,z+4,.5,flat([225,235,225])); };
const lying=(S,x,y,z,a,col)=>{ const u=Math.cos(a),v=Math.sin(a); S.cap(x-u*7,y-v*7,x+u*3,y+v*3,3.6,3.6,z,z,glass(col)); S.cap(x+u*3,y+v*3,x+u*6,y+v*6,3.4,1.5,z,z,glass(col)); S.cap(x+u*6,y+v*6,x+u*10,y+v*10,1.5,1.5,z,z,glass(col)); S.cap(x+u*10,y+v*10,x+u*12,y+v*12,1.4,1.4,z,z,flat([176,140,96])); S.box(x-u*2,y-v*2,5,6.4,a,z+3,.9,flat([196,178,136]),{bv:.4}); };
const jug=(S,x,y,z,a)=>{ const u=Math.cos(a),v=Math.sin(a); S.ell(x,y,7,7,0,z,8,clay,{flat:.15}); for(let i=0;i<9;i++){ const A=-1.5+i*3/9, B=-1.5+(i+1)*3/9, P=q=>[x-u*(5+5.6*Math.cos(q))-v*4*Math.sin(q), y-v*(5+5.6*Math.cos(q))+u*4*Math.sin(q)], p0=P(A), p1=P(B); S.cap(p0[0],p0[1],p1[0],p1[1],1.2,1.2,z+8,z+8,clay); } S.ell(x+u*1,y+v*1,3.8,3.8,0,z+7,3,clay,{flat:.5}); S.ring(x+u,y+v,3,3,0,.8,z+10,clay); S.ell(x+u,y+v,2.2,2.2,0,z+9.8,.4,flat([42,20,10])); S.cap(x+u*4,y+v*4,x+u*8,y+v*8,2.2,.9,z+9,z+9.6,clay); };
const add=(k,n,z,ext,sext,fn)=>{ OBJ[k]={n,cat:'Mestieri e cucina',z,ext:()=>ext,sh:null}; def(k,sext,(c,o)=>{ const S=new Scene(c,sext[0]*2-6,sext[1]*2-6,o); R=mulberry(o.seed||7); fn(S); S.paint(); }); };
/* bancone a elle: tratto lungo 6 x 1 quadretti, braccio corto a destra */
add('bancone_taverna','Bancone da taverna',2,[144,48],[164,76],S=>{
  const top=wood([132,88,48],[66,40,20]), side=wood([84,54,30],[40,24,12]);
  S.box(-24,26,238,40,0,0,15,side,{bv:1.2}); S.box(118,-2,40,92,0,0,15,side,{bv:1.2});
  for(let i=0;i<3;i++)S.box(-24,12+i*13,240,12.6,0,17,3,top,{bv:1,rough:.5});
  for(let i=0;i<3;i++)S.box(105+i*13,-12,12.6,74,0,17,3,top,{bv:1,rough:.5});
  S.cap(-142,46,96,46,2.4,2.4,20,20,side); S.cap(140,-47,140,44,2.4,2.4,20,20,side);
    mug(S,-122,20,20,.6,true); mug(S,-108,34,20,-1.8,false); mug(S,-62,18,20,2.4,true); jug(S,-8,22,20,.5); plate(S,36,30,20); S.ell(36,30,5.6,4,.5,21.6,4,bread,{warp:.15});
  mug(S,60,16,20,-.8,true); S.box(-86,32,20,13,.25,20,1.4,(x,y)=>[mix([168,152,120],[210,196,164],fb(x*.3,y*.3)),.02,4,(fb(x*.6,y*.6)-.5)],{bv:.6,rough:2.5});
  for(let i=0;i<9;i++)S.ell(78+rnd(-8,8),30+rnd(-6,6),2.2,2.2,0,20+rnd(0,1.4),.8,brass,{flat:.6});
  S.ell(118,-30,6,6,0,20,2,brass,{flat:.7}); S.ell(118,-30,2.6,2.6,0,21,9,(x,y)=>[[236,230,210],.1,8,0],{flat:.5}); S.ell(118,-30,1.4,2.2,0,30,3,()=>[[255,190,70],0,1,0,1]);
  plate(S,122,2,20); S.ell(122,2,5.6,5.6,0,21.4,3,(x,y)=>[Math.hypot(x-122,y-2)>4.4?[150,96,34]:mix([204,160,70],[234,200,112],fb(x*.4,y*.4)),.12,8,0],{flat:.7}); S.cap(122,2,127,4,.4,.4,24.6,24.6,flat([112,72,26])); S.cap(122,2,124,7,.4,.4,24.6,24.6,flat([112,72,26])); });
/* tre botti coricate con la spina verso la sala */
add('botti_spina','Botti con la spina',2,[72,26],[88,50],S=>{
  for(const e of [-15,13])S.box(0,e,150,6,0,0,6,wood([92,64,38],[44,28,14]),{bv:1});
  for(const x of [-48,0,48]){ const stave=wood([142,100,58],[78,50,26]);
    const half=y=>20.5*(1-.2*Math.pow((y+2)/24,2));
    const barrel=(grow,from,to,mat,lift)=>S.add(x,-2,34,(X,Y)=>{ if(Y<from||Y>to)return null; const h=half(Y)+grow, d=(X-x)/h; return Math.abs(d)>=1?null:4+lift+17*Math.sqrt(1-d*d); },mat);
    barrel(0,-25,21,(X,Y)=>{ const r=stave(Y,X), ph=Math.asin(Math.max(-1,Math.min(1,(X-x)/half(Y)))); if(Math.abs(((ph*5.2+20)%1)-.5)>.43)r[0]=[40,24,12]; return r; },0);
    for(const y of [-23,-12,8,17])barrel(.7,y,y+3.4,steel(x+y+90),.8);
    S.ell(x,-3,2.6,2.6,0,21,1.4,wood([70,46,26],[34,20,10]));
    S.box(x,22,28,3,0,4,13,wood([100,70,42],[52,34,18]),{bv:1.4});
    S.cap(x,23,x,32,2.4,2,12,12,brass); S.cap(x-3.6,29,x+3.6,29,1.3,1.3,15,15,brass); S.ell(x,29,1.6,1.6,0,12,3.4,brass); }
});
/* mensola con bottiglie, brocche e forme di formaggio */
add('mensola_bottiglie','Mensola delle bottiglie',2,[72,18],[86,40],S=>{ const w=wood([112,76,44],[54,34,18]);
  S.box(0,0,142,30,0,0,5,w,{bv:1.2,rough:.5}); for(const x of [-70,-22,24,70])S.box(x,0,4,32,0,3,5,wood([84,56,32],[40,24,12]),{bv:1});
  const G=[[44,86,40],[100,54,20],[34,72,66],[106,24,26]];
  for(let i=0;i<4;i++)lying(S,-60+i*9,rnd(-2,2),8.6,-Math.PI/2+rnd(-.06,.06),G[(i*3)%4]);
  jug(S,-12,0,5,.3); jug(S,10,-1,5,2.9);
  S.ell(35,0,11,11,0,5,5,(x,y)=>{ const d=Math.hypot(x-35,y); return [d>9?[150,96,34]:mix([198,152,62],[232,196,104],fb(x*.35,y*.35)),.12,8,(fb(x*.7,y*.7)-.5)*.5]; },{flat:.75});
  for(const a_ of [.15,1.0])S.cap(35,0,35+Math.cos(a_)*10.4,Math.sin(a_)*10.4,.45,.45,10.2,10.2,flat([112,72,26]));
  for(const [x,y,i] of [[54,-6,1],[63,5,0],[65,-7,2],[54,6,3]])bottle(S,x,y,5,G[i]); });
/* pianta */
function genLocanda(p){ const nc=Math.max(2,Math.min(8,(p.opts||{}).camere||6)); const nt=Math.ceil(nc/2), nb=nc-nt, ww=nt*3;
  const LW=16,bh=16,bw=LW+ww; const W=bw+4,H=bh+6;
  const {m,g,o,mat}=newG4({...p,w:W,h:H,preset:'locanda'},'verde'); const bx=2,by=1; const M_=mat||'pietra';
  const Y=by+5, X=bx+LW, wy=by+6;
  g.floors=[floorR(o,bx,Y,LW,11,'wood','h'),floorR(o,bx,by,7,5,'lastre'),floorR(o,bx+7,by,4,5,'lastre'),floorR(o,bx+11,by,5,5,'wood','v'),floorR(o,X,wy,ww,10,'wood','v')];
  if(!ww)g.floors.pop();
  /* perimetro */
  const ent=bx+11;
  wline(g,bx,by,X,by,M_,[bx+3,bx+13]); wline(g,bx,by,bx,by+bh,M_,[Y+8]); wline(g,bx,by+bh,X,by+bh,M_,[ent]);
  wline(g,X,by,X,wy,M_); wline(g,X,wy,X,by+bh,M_,[wy+4]); wline(g,X,wy,X+ww,wy,M_); wline(g,X,by+bh,X+ww,by+bh,M_); wline(g,X+ww,wy,X+ww,by+bh,M_,[wy+4]);
  wline(g,bx,Y,X,Y,M_,[bx+5,bx+13]); wline(g,bx+7,by,bx+7,Y,M_,[by+2]); wline(g,bx+11,by,bx+11,Y,M_);
  put('porta',ent+.5,by+bh,0,{len:44}); put('porta',X,wy+4.5,90,{len:44}); put('porta',bx+5.5,Y,0,{len:44}); put('porta',bx+7,by+2.5,90,{len:44}); put('porta',bx+13.5,Y,0,{len:44});
  put('finestra',bx+3.5,by); put('finestra',bx+13.5,by); put('finestra',bx,Y+8.5,90); put('finestra',X+ww,wy+4.5,90);
  /* corridoio e camere */
  const cam=(x,y,up,i)=>{ const far=up?y:y+4, d=up?1:-1, fl=i%2; const L=fl?x+2.25:x+.75, Rr=fl?x+.6:x+2.4;
    put('letto_singolo',L,far+d*1.15,up?0:180); put('baule',Rr,far+d*.55,up?0:180,{s:.75}); put('candela',Rr,far+d*.5,0,{s:.6}); put('sgabello',Rr,far+d*2); };
  for(let i=0;i<nt;i++){ const x=X+i*3; cam(x,wy,true,i); put('porta',x+1.5,wy+4,0,{len:44}); put('finestra',x+1.5,wy); if(i)wline(g,x,wy,x,wy+4,M_); }
  for(let i=0;i<nt;i++){ const x=X+i*3; if(i<nb){ cam(x,wy+6,false,i+1); put('porta',x+1.5,wy+6,0,{len:44}); put('finestra',x+1.5,by+bh); }
    else { for(const [t,dx,dy] of [['barile',.7,3.3],['barile',1.6,3.4],['cassa',2.35,2.4]])put(t,x+dx,wy+6+dy,0); } if(i)wline(g,x,wy+6,x,by+bh,M_); }
  wline(g,X,wy+4,X+ww,wy+4,M_,Array.from({length:nt},(_,i)=>X+i*3+1)); wline(g,X,wy+6,X+nb*3,wy+6,M_,Array.from({length:nb},(_,i)=>X+i*3+1));
  for(let x=X+2;x<X+ww;x+=5)put('torcia',x,wy+5.75);
  /* cucina */
  put('girarrosto',bx+2,by+1,0); put('banco_cucina',bx+5.4,by+.7,0); put('prosciutti',bx+.5,by+3.2,270,{s:.8}); put('tavolo_lungo',bx+3.4,by+3.1,0,{len:2,chairs:false,s:.8});
  put('barile',bx+.65,by+4.35); put('sacchi',bx+6.3,by+4.2); put('secchio',bx+6.4,by+1.8); put('torcia',bx+.3,by+1.9);
  /* dispensa */
  put('barili_gruppo',bx+8.2,by+1.1,0,{s:.85}); put('casse_impilate',bx+10.2,by+1,0); put('sacchi',bx+10.1,by+3.9); put('anfore',bx+8,by+4,0,{s:.8}); put('cassa',bx+10.4,by+2.4,8); put('scaffale',bx+7.4,by+2.5,270,{s:.75});
  /* camera dell'oste */
  put('letto_doppio',bx+12.1,by+1.3,0); put('armadio',bx+15.3,by+1.5,90); put('scrivania',bx+15,by+3.7,90,{s:.8}); put('sedia',bx+14,by+3.7,270); put('baule',bx+11.6,by+3.4,270,{s:.8}); put('tappeto',bx+13.2,by+3.2,0,{s:.7});
  /* bancone */
  put('botti_spina',bx+1.35,Y+.6,0,{s:.8}); put('mensola_bottiglie',bx+3.8,Y+.45,0,{s:.74}); put('bancone_taverna',bx+3,Y+2.5,0);
  for(const x of [.7,2,3.3,4.6])put('sgabello',bx+x+rnd(-.1,.1),Y+3.78,rnd(0,360),{s:1.2});
  /* sala */
  put('camino_grande',bx+.75,Y+5.6,270);
  put('tavolo_tondo',bx+3.6,Y+6.4,rnd(0,90)); put('tavolo_tondo',bx+9.2,Y+2.7,rnd(0,90)); put('tavolo_tondo',bx+13.5,Y+2.8,rnd(0,90)); put('tavolo_tondo',bx+8.2,Y+7.6,rnd(0,90));
  put('tavolo_lungo',bx+13.4,Y+7,90,{len:3}); put('tavolo_lungo',bx+8.6,Y+5,0,{len:3}); put('tavolo_lungo',bx+3.8,Y+9.5,0,{len:3,s:.9});
  for(const [x,y] of [[3.6,6.4],[9.2,2.7],[13.5,2.8],[8.2,7.6]]){ put('candela',bx+x,Y+y); put('boccale',bx+x+.4,Y+y-.2); put('boccale',bx+x-.3,Y+y+.35); }
  put('barile',bx+15.35,Y+.65); put('barile',bx+15.35,Y+10.35); put('tappeto',bx+11.5,Y+10,0,{s:.7});
  for(const [x,y] of [[.3,3.4],[.3,10],[8,.3],[11.5,.3],[15.75,5],[7,10.7],[14.5,10.7]])put('torcia',bx+x,Y+y);
  g.trails=[{pts:[[ent+.5,by+bh+.9],[ent+1,by+bh+3],[ent+.2,H+2]],w:64}];
  /* fuori: cose scelte al passo «Cosa c'è», solo sull'erba libera */
  const op=p.opts||{}, muri_=[[bx,by,X,by+bh],[X,wy,X+ww,by+bh]], presi=[];
  const libero=(x,y,r)=>muri_.every(([a,b,c,d])=>Math.hypot(x-Math.max(a,Math.min(c,x)),y-Math.max(b,Math.min(d,y)))>r)&&!(y>by+bh&&Math.abs(x-ent-.6)<r+1)&&presi.every(q=>Math.hypot(q[0]-x,q[1]-y)>(q[2]+r)*.85);
  const spot=(r,fuori=0)=>{ for(let i=0;i<500;i++){ const x=rnd(r-fuori,W-r+fuori),y=rnd(r-fuori,H-r+fuori); if(libero(x,y,r)){ presi.push([x,y,r]); return [x,y]; } } return null; };
  if(op.pozzo){ const s=spot(1.2); if(s)put('pozzo',s[0],s[1]); }
  if(op.falo){ const s=spot(1.5); if(s)put('falo',s[0],s[1]); }
  if(op.carro){ const s=spot(1.5,.3)||spot(1,.6); if(s)put('carro',s[0],s[1],rnd(0,360)); }
  for(const [x,y,r] of [[.4,.6,34],[W-1,1.5,56],[W-2.6,3.4,40],[.6,H-1,44],[W-1.4,H-.6,36],[5,H-1,30]])if(presi.every(q=>Math.hypot(q[0]-x,q[1]-y)>q[2]+.6)){ put('cespuglio',x,y,rnd(0,360),{r,fiori:!!op.fiori}); presi.push([x,y,r/50]); }
  if(op.fiori)for(let i=0;i<7;i++){ const s=spot(.6); if(s)put('cespuglio',s[0],s[1],0,{r:rnd(22,28),fiori:true}); }
  const pals=op.autunno?['giallo','arancio','rosso','giallo']:['verde','verde','chiaro'];
  for(let i=Math.round(16*(+op.alberi||0));i>0;i--){ const r=rnd(.95,1.3), s=spot(r*.9,.6); if(s)put('albero',s[0],s[1],rnd(0,360),{r:r*50,pal:pick(pals)}); }
  if(op.autunno){ g.patches=g.patches||[]; for(let i=0;i<6;i++){ const x=rnd(0,W), y=i%2?rnd(by+bh+.5,H):rnd(0,H); addPatch(m,'leaves',x,y,rnd(2,3.6),rnd(1.4,2.6)); } }
  m.objects=OBJS; return m; }
window.genLocanda=genLocanda;
window.locCamere=o=>Math.max(2,Math.min(8,+((o||{}).camere)||6));
window.locMisura=o=>[20+Math.ceil(locCamere(o)/2)*3,22];
for(const k of ['bancone_taverna','botti_spina','mensola_bottiglie'])if(!CUTOUT.includes(k))CUTOUT.push(k);
{ const prev=generate; generate=function(p,keep){ if(p.kind==='outdoor'||p.preset!=='locanda')return prev(p,keep); const m=genLocanda(p); m.opts=Object.assign({},m.opts,{camere:locCamere(p.opts),usura:+((p.opts||{}).usura??1)}); return m; }; }
})();
