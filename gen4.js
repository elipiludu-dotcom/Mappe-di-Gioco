/* Blocco 1: prigioni e botteghe - materiali, pavimenti, ambientazioni */
MAT.sbarre={n:'Sbarre di ferro',T:8,kind:'bars'};
{ const prev=drawWallsAll; drawWallsAll=function(c,segs,W,H){ const bars=segs.filter(s=>s[4]==='sbarre'); prev(c,segs.filter(s=>s[4]!=='sbarre'),W,H); if(bars.length){ R=mulberry(78); bars22(c,bars); } }; }
/* sotto una porta a sbarre il muro di sbarre non si disegna */
const barDoors=map=>map.objects.filter(o=>/^porta_sbarre/.test(o.type));
function barCut(map){ const D=barDoors(map); if(!D.length)return map; const walls=map.ground.walls.filter(s=>{ if(s[4]!=='sbarre')return true; const mx=(s[0]+s[2])/2,my=(s[1]+s[3])/2,hor=s[1]===s[3];
    return !D.some(o=>{ const r=(((o.rot||0)%180)+180)%180, oh=r<45||r>135; return oh===hor&&Math.abs((hor?o.y-my:o.x-mx))<.3&&Math.abs((hor?o.x-mx:o.y-my))<(o.len||44)/96; }); });
  return {...map,ground:{...map.ground,walls}}; }
{ const prev=shiftedWalls; shiftedWalls=map=>prev(barCut(map)); }

/* lastre chiare e baratro */
FP22.chiara={a:[138,130,116],b:[190,181,162],gap:[76,66,52],moss:.5};
FLOORKINDS.push(['chiara','Lastre chiare'],['abisso','Baratro']);
function abyss22(c,rs){ const cells=new Set(); for(const f of rs)for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++)cells.add(x+','+y); const pr=R; R=mulberry(91);
  c.save(); c.beginPath(); for(const k of cells){ const [x,y]=k.split(',').map(Number); c.rect(x*S,y*S,S,S); } c.clip(); c.fillStyle='#050404'; for(const f of rs)c.fillRect(f.x*S,f.y*S,f.w*S,f.h*S);
  const edges=[]; for(const k of cells){ const [x,y]=k.split(',').map(Number); for(const [dx,dy,x0,y0,tx,ty,deep] of [[0,-1,x,y,1,0,34],[0,1,x,y+1,1,0,10],[-1,0,x,y,0,1,18],[1,0,x+1,y,0,1,18]])if(!cells.has((x+dx)+','+(y+dy)))edges.push({x:x0*S,y:y0*S,tx,ty,nx:-dx,ny:-dy,deep}); }
  for(const [f,lum,sz] of [[1,10,9],[.66,19,8],[.34,30,7],[.08,46,5.5]])for(const e of edges)for(let t=2;t<S;t+=sz*1.1){ const d=e.deep*f+rnd(-3,3),x=e.x+e.tx*t+e.nx*d*.6,y=e.y+e.ty*t+e.ny*d*.6,r=sz*rnd(.8,1.35);
      const P=[]; for(let i=0;i<7;i++){ const a=i/7*TAU,q=r*rnd(.65,1.15); P.push([x+Math.cos(a)*q,y+Math.sin(a)*q]); } c.fillStyle=`hsl(${rnd(24,36)},10%,${lum+rnd(-4,4)}%)`; r4Poly(c,P); c.fill(); r4Speck(c,x-r*.7,y-r*.7,r*1.4,r*1.4,10,['rgba(0,0,0,.45)','rgba(220,205,180,.2)']); }
  c.restore(); R=pr; }
{ const prev=drawFloors; drawFloors=function(c,W,H,floors){ prev(c,W,H,floors.filter(f=>f.kind!=='abisso')); const A=floors.filter(f=>f.kind==='abisso'); if(A.length)abyss22(c,A); }; }

/* luci */
OBJ.forgia.light={r:6,a:1,col:'255,130,40'}; OBJ.forno.light={r:5,a:.9,col:'255,140,50'}; OBJ.calderone.light={r:4,a:.7,col:'170,255,90'};
/* topi leggibili anche sul pavimento scuro */
for(const k of ['topo','topi']){ const d=OBJ[k].draw; OBJ[k].draw=(c,o)=>{ c.save(); c.filter='brightness(1.45) drop-shadow(0 0 1px rgba(230,215,190,.55))'; d(c,o); c.restore(); }; }
/* figure da ritagliare */
for(const k of 'gogna cavalletto tavolo_sangue lastra_corpo banco_ferri secchio gabbia ceppi incudine mantice vasca_tempra banco_fabbro mola calderone alambicco banco_impasto cesta_pane bancone banco_verdure rotoli_stoffa anfore forgia'.split(' '))Array.isArray(CUTOUT)?CUTOUT.push(k):CUTOUT.add(k);

/* ---------- ambientazioni ---------- */
Object.assign(PRESETS.building,{
  prigione:{n:'Prigione',tipo:'prigione',stanze:2,muri:'pietra'},
  prigione_sott:{n:'Prigione sotterranea',tipo:'prigione_sott',stanze:2,muri:'pietra'},
  fabbro:{n:'Bottega del fabbro',tipo:'bottega',stanze:2,muri:'pietra'},
  alchimista:{n:'Bottega dell\'alchimista',tipo:'bottega',stanze:2,muri:'pietra'},
  fornaio:{n:'Forno del fornaio',tipo:'bottega',stanze:2,muri:'mattoni'},
  mercante:{n:'Emporio del mercante',tipo:'bottega',stanze:2,muri:'legno'},
  via_botteghe:{n:'Via delle botteghe',tipo:'via',stanze:4,muri:'pietra'}
});
function newG4(p,erba){ R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1; const m=newMap({...p,kind:'building'},p.name||'Mappa'); if(erba)m.opts=Object.assign({},m.opts,{erba}); const o=p.opts||{}; return {m,g:m.ground,o,W:p.w,H:p.h,mat:MAT[o.muri]?o.muri:PRESETS.building[p.preset].muri}; }
const wline=(g,x0,y0,x1,y1,mat,gaps=[])=>{ if(y0===y1){ for(let x=x0;x<x1;x++)if(!gaps.includes(x))g.walls.push([x,y0,x+1,y0,mat]); } else for(let y=y0;y<y1;y++)if(!gaps.includes(y))g.walls.push([x0,y,x0,y+1,mat]); };
const floorR=(o,x,y,w,h,def,dir='h')=>({x,y,w,h,kind:o.pavimento&&o.pavimento!=='auto'?o.pavimento:def,dir});
const put=(type,x,y,rot=0,e={})=>addObj(type,x,y,rot,Object.assign({seed:ri(1,1e5)},e));
/* cella: x,y angolo, w larghezza, h profondità; back = -1 fondo in alto, 1 fondo in basso */
function cell4(x,y,w,h,back,i){ const far=back>0?y+h:y, q=d=>far-back*d;
  put('pagliericcio',x+.9,q(1.5)); put('secchio',x+w-.55,q(.55));
  put('catene',x+w*.62,q(.45),back>0?180:0,{s:.85});
  const t=DECK4[i%DECK4.length]; if(t===0)put('cadavere_scheletro',x+w*.65,q(2),rnd(-40,40)); else if(t===1)put('ceppi',x+w*.62,q(1.9),rnd(0,360)); else if(t===2)put('gabbia',x+w-1,q(1.9)); else if(t===3)put('topi',x+w*.6,q(2.2),rnd(0,360)); else if(t===4)put('topo',x+w*.5,q(1.4),rnd(0,360)); }
let DECK4=[0,1,2,3,4,5];
const shuffle4=()=>{ for(let i=DECK4.length-1;i>0;i--){ const j=ri(0,i); [DECK4[i],DECK4[j]]=[DECK4[j],DECK4[i]]; } };
/* fila di celle con fronte a sbarre */
function cellRow(g,x0,x1,front,depth,back,mat,openAt){ const n=Math.max(1,Math.floor((x1-x0)/4)); const y=back>0?front:front-depth; let x=x0; shuffle4();
  for(let i=0;i<n;i++){ const w=i<n-1?Math.floor((x1-x0)/n):x1-x; const door=x+1; wline(g,x,front,x+w,front,'sbarre'); g.walls=g.walls.filter(s=>!(s[4]==='sbarre'&&s[1]===front&&s[3]===front&&s[0]===door));
    put(i===openAt?'porta_sbarre_aperta':'porta_sbarre',door+.5,front,0,{len:44}); if(i)wline(g,x,y,x,y+depth,mat); cell4(x,y,w,depth,back,i); x+=w; } return n; }
function guard4(r){ occupy(r.x+r.w/2,r.y+r.h-.5,1.2); if(r.w>=5&&r.h>=4){ const cx=r.x+r.w/2,cy=r.y+r.h/2; put('tavolo_tondo',cx,cy,0,{s:.85}); occupy(cx,cy,1.6); put('sedia',cx,cy-1.4); put('sedia',cx+1.4,cy,90); put('sedia',cx-1.4,cy,270); put('boccale',cx-.2,cy); put('piatto',cx+.35,cy+.2); }
  putIn(r,'b_rack_mista',1.1,{},{wall:true,side:0,d:.7,k:.7}); putIn(r,'letto_singolo',1,{},{wall:true,side:2,d:.8,noRot:true,k:.7}); putIn(r,'baule',.6,{},{wall:true,side:0,d:.6}); for(let i=0;i<2;i++)putIn(r,'barile',.5,{},{wall:true,noRot:true,d:.6});
  if(r.w*r.h>=45){ putIn(r,'letto_singolo',1,{},{wall:true,side:2,d:.8,noRot:true,k:.7}); for(const t of ['sacchi','cassa','casse_impilate','sgabello'])putIn(r,t,.6,{},{wall:true,noRot:true,d:.7}); putIn(r,'tappeto',1.4,{s:.8},{k:.6}); } torchesIn(r,2); }
function torture4(r){ occupy(r.x+r.w/2,r.y+r.h-.5,1.2); putIn(r,'banco_ferri',1.4,{},{wall:true,side:0,d:.55,k:.7}); putIn(r,'cavalletto',1.4,{},{k:.8,mg:.2}); putIn(r,'tavolo_sangue',1.1,{},{k:.8,mg:.2}); putIn(r,'braciere',.6,{},{wall:true,noRot:true,d:.8}); putIn(r,'gogna',.9,{},{k:.8,mg:.2}); putIn(r,'lastra_corpo',.9,{},{wall:true,side:3,d:.7,noRot:true,k:.8}); putIn(r,'secchio',.35,{},{k:.8}); if(R()<.7)putIn(r,'cadavere_sangue',.8,{},{k:.8,jit:180});
  if(r.w*r.h>=45){ putIn(r,'gabbia',.8,{},{wall:true,noRot:true,d:.9}); putIn(r,'catene',.8,{},{wall:true,side:0,d:.5}); putIn(r,'catene',.8,{},{wall:true,side:3,d:.5}); putIn(r,'barile',.5,{},{wall:true,noRot:true,d:.6}); putIn(r,'grata',.6,{},{k:.8,mg:.3}); } torchesIn(r,2); }

function genPrison(p){ const {m,g,o,W,H,mat}=newG4(p,(p.opts||{}).fuori||'bianco');
  const bw=Math.min(W-2,24),bh=Math.min(H-2,15),bx=Math.floor((W-bw)/2),by=Math.floor((H-bh)/2);
  const depth=bh>=13?4:3, cor=bh>=10?3:2, top=bh-depth-cor, yc=by+top, yf=yc+cor;
  g.floors=[floorR(o,bx,by,bw,bh,'chiara')];
  rectWalls(g,bx,by,bw,bh,mat,[{side:'l',at:top+Math.floor(cor/2),len:1}]); put('porta_ferro',bx,yc+Math.floor(cor/2)+.5,90,{len:44,T:19});
  const split=bw>=14?Math.round(bw*.42):0;
  const d1=bx+Math.max(1,Math.floor((split||bw)/2)-1), d2=split?bx+split+Math.floor((bw-split)/2)-1:null;
  wline(g,bx,yc,bx+bw,yc,mat,[d1,...(d2!=null?[d2]:[])]); put('porta',d1+.5,yc,0,{len:44,T:19}); if(d2!=null){ put('porta_ferro',d2+.5,yc,0,{len:44,T:19}); wline(g,bx+split,by,bx+split,yc,mat); }
  if(top>=3){ guard4({x:bx,y:by,w:split||bw,h:top}); if(split)torture4({x:bx+split,y:by,w:bw-split,h:top}); }
  const n=Math.max(1,Math.floor(bw/4)); cellRow(g,bx,bx+bw,yf,depth,1,mat,ri(0,n-1));
  if(bw>=8)put('grata',bx+Math.floor(bw/2),yc+cor/2); for(let i=0;i<2;i++)put('cassa',bx+bw-.7,yc+.7+i*1.05,rnd(-10,10)); put('topo',bx+rnd(3,bw-3),yc+rnd(.6,cor-.6),rnd(0,360));
  for(let x=bx+3;x<bx+bw-1;x+=6)put('torcia',x,yc+.3);
  m.objects=OBJS; return m; }

function genPrisonDeep(p){ const {m,g,o,W,H,mat}=newG4(p,'roccia');
  const bw=Math.min(W-2,30),bh=Math.min(H-2,19),bx=Math.floor((W-bw)/2),by=Math.floor((H-bh)/2);
  const two=bh>=15, depth=bh>=12?4:3, gh=bh>=14?4:bh>=11?3:2, free=bh-depth*(two?2:1)-gh, wt=two?Math.ceil(free/2):Math.floor(free/2), wb=free-wt;
  const guard=bw>=22?7:0, cw=bw-guard;
  const y1=by+(two?depth:0), ya=y1+wt, yb=ya+gh;
  g.floors=[floorR(o,bx,by,cw,ya-by,'chiara'),{x:bx,y:ya,w:cw,h:gh,kind:'abisso',dir:'h'},floorR(o,bx,yb,cw,by+bh-yb,'chiara')]; if(guard)g.floors.push(floorR(o,bx+cw,by,guard,bh,'chiara'));
  rectWalls(g,bx,by,bw,bh,'grotta',[{side:'l',at:y1-by,len:1}]); put('porta_ferro',bx,y1+.5,90,{len:44,T:19});
  const n=Math.max(1,Math.floor(cw/4));
  if(two)cellRow(g,bx,bx+cw,y1,depth,-1,mat,ri(0,n-1));
  cellRow(g,bx,bx+cw,by+bh-depth,depth,1,mat,ri(0,n-1));
  /* passerelle di assi sul baratro */
  const nb=cw>=16?2:1; for(let i=0;i<nb;i++){ const x=bx+Math.round(cw*(i+1)/(nb+1))+(R()<.5?-.5:.5); put('ponte_assi',x,ya+gh/2,0,{s:(gh+.5)*S/140}); }
  for(let x=bx+2;x<bx+cw-1;x+=5){ put('torcia',x,y1+.35); put('torcia',x+2,by+bh-depth-.35); }
  if(guard){ const gx=bx+cw; wline(g,gx,by,gx,by+bh,mat,[y1,yb]); put('porta',gx,y1+.5,90,{len:44,T:19}); put('porta',gx,yb+.5,90,{len:44,T:19});
    const mid=by+Math.floor(bh/2); wline(g,gx,mid,gx+guard,mid,mat,[gx+3]); put('porta_ferro',gx+3.5,mid,0,{len:44,T:19});
    guard4({x:gx,y:by,w:guard,h:mid-by}); torture4({x:gx,y:mid,w:guard,h:by+bh-mid}); const f=put('fossa_fuoco',gx+guard/2,mid+(by+bh-mid)/2+.6,0,{s:.6}); f.z=0; }
  for(let i=0;i<3;i++){ const x=bx+rnd(1,cw-1); put(pick(['macerie','ossa','topo']),x,R()<.5?ya-.6:yb+.6,rnd(0,360),{s:.7}); }
  m.objects=OBJS; return m; }

/* arredi di ogni bottega: r = laboratorio, b = retrobottega (può mancare) */
const wallPut=(r,type,rad,side,d,e={},more={})=>putIn(r,type,rad,e,Object.assign({wall:true,side,d,k:.8},more));
const SHOP={
  fabbro:{floor:'lastre',
    main(r){ put('forgia',r.x+1.35,r.y+1.2); occupy(r.x+1.35,r.y+1.2,1.3); put('mantice',r.x+3.35,r.y+1.2,180); occupy(r.x+3.35,r.y+1.2,.9);
      wallPut(r,'banco_fabbro',1.4,0,.6); const cx=r.x+r.w/2-.6,cy=r.y+r.h/2; if(!putIn(r,'incudine',.8,{},{k:.8,mg:.5})){ put('incudine',cx,cy); }
      wallPut(r,'vasca_tempra',.8,2,.65); wallPut(r,'mola',.7,3,.75,{},{noRot:true}); wallPut(r,'rastrelliera_mista',1.1,3,.6); wallPut(r,'carbone',.6,2,.7); wallPut(r,'barile',.5,1,.6);
      wallPut(r,'banco_fabbro',1.4,1,.6); for(const t of ['cassa','barile','secchio','sgabello','sacchi'])wallPut(r,t,.5,ri(1,3),.65,{},{noRot:true}); },
    back(r){ for(const t of ['carbone','carbone','barile','barile','cassa','casse_impilate','sacchi'])wallPut(r,t,.6,ri(0,3),.75,{},{noRot:true}); } },
  alchimista:{floor:'wood',
    main(r){ wallPut(r,'scaffale_ampolle',1.4,0,.45); wallPut(r,'essiccatoio',1.1,0,.45); putIn(r,'calderone',.8,{},{k:.9,mg:.4}); putIn(r,'tavolo_alchimista',1.2,{len:2},{k:.8,mg:.4,rot:0}); wallPut(r,'alambicco',.9,3,.7); wallPut(r,'sacchi',.7,2,.7); wallPut(r,'pila_libri',.5,1,.6); put('candela',r.x+.5,r.y+.5);
      wallPut(r,'libreria',1.2,1,.5); for(const t of ['cassa','barile','pozioni','sgabello','anfore'])wallPut(r,t,.55,ri(1,3),.7,{},{noRot:true}); },
    back(r){ wallPut(r,'libreria',1.2,0,.5); wallPut(r,'scaffale_ampolle',1.4,3,.45); wallPut(r,'tavolo_studio',1.1,2,.9); wallPut(r,'essiccatoio',1.1,1,.45); wallPut(r,'cassa',.5,ri(1,3),.6,{},{noRot:true}); wallPut(r,'pila_libri',.5,ri(1,3),.6); } },
  fornaio:{floor:'rossa',
    main(r){ put('forno',r.x+1.35,r.y+1.35); occupy(r.x+1.35,r.y+1.35,1.5); wallPut(r,'pala_forno',1,0,.4); if(!putIn(r,'banco_impasto',1.4,{},{k:.8,mg:.4}))wallPut(r,'banco_impasto',1.4,1,.6); wallPut(r,'bancone',1.4,1,.7); wallPut(r,'cesta_pane',.55,3,.6); wallPut(r,'cesta_pane',.55,3,.6); wallPut(r,'carbone',.6,2,.7); wallPut(r,'barile',.5,2,.6);
      for(const t of ['sacchi','sacchi','cesta_pane','cassa','anfore','sgabello'])wallPut(r,t,.55,ri(0,3),.65,{},{noRot:true}); },
    back(r){ for(let i=0;i<4;i++)wallPut(r,'sacchi',.7,ri(0,3),.65); for(const t of ['barile','barile','cassa','cesta_pane'])wallPut(r,t,.55,ri(0,3),.65,{},{noRot:true}); } },
  mercante:{floor:'wood',
    main(r){ if(!putIn(r,'bancone',1.5,{},{k:.8,mg:.5}))wallPut(r,'bancone',1.4,1,.7); wallPut(r,'banco_verdure',1.4,3,.65); wallPut(r,'scaffale',1.4,0,.45); wallPut(r,'rotoli_stoffa',.9,2,.6); wallPut(r,'anfore',.8,1,.75,{},{noRot:true}); wallPut(r,'sacchi',.7,0,.65); wallPut(r,'cesta_pane',.55,2,.65);
      putIn(r,'banco_verdure',1.4,{},{k:.85,mg:.4}); for(const t of ['barile','cassa','casse_impilate','sacchi','anfore'])wallPut(r,t,.55,ri(0,3),.7,{},{noRot:true}); },
    back(r){ for(const t of ['casse_impilate','casse_impilate','barile','barile','sacchi','sacchi','cassa','baule','anfore'])wallPut(r,t,.65,ri(0,3),.75,{},{noRot:true}); } } };

function genShop(p){ const {m,g,o,W,H,mat}=newG4(p,null); const S_=SHOP[p.preset];
  const big=(o.stanze??2)>=2; const bw=Math.min(W-4,big?12:9),bh=Math.min(H-4,8),bx=Math.round((W-bw)/2),by=Math.max(1,Math.round((H-bh-3)/2));
  const bk=big&&bw>=10?Math.max(4,Math.round(bw*.34)):0, mw=bw-bk, door=Math.floor(mw/2);
  g.floors=[floorR(o,bx,by,mw,bh,S_.floor)]; if(bk)g.floors.push(floorR(o,bx+mw,by,bk,bh,'wood','v'));
  rectWalls(g,bx,by,bw,bh,mat,[{side:'b',at:door,len:1},{side:'l',at:2,len:2}]);
  put('porta',bx+door+.5,by+bh,0,{len:44,T:MAT[mat].T-2}); put('finestra',bx,by+3,90,{len:80,T:MAT[mat].T-2});
  const main={x:bx,y:by,w:mw,h:bh}; occupy(bx+door+.5,by+bh-.6,1.1);
  if(bk){ const at=by+Math.floor(bh/2); wline(g,bx+mw,by,bx+mw,by+bh,mat,[at]); put('porta',bx+mw,at+.5,90,{len:44,T:MAT[mat].T-2}); occupy(bx+mw-.6,at+.5,1); occupy(bx+mw+.6,at+.5,1); }
  S_.main(main); if(bk)S_.back({x:bx+mw,y:by,w:bk,h:bh}); torchesIn(main,2); if(bk)torchesIn({x:bx+mw,y:by,w:bk,h:bh},1);
  exteriorTail(m,o,W,H,bx,by,bw,bh,bx+door+.5);
  if(o.falo){ const s=freeSpot(W,H,1.5,200,2); if(s){ addObj('falo',s[0],s[1]); occupy(s[0],s[1],1.5); } }
  m.objects=OBJS; return m; }

function genStreet(p){ const {m,g,o,W,H,mat}=newG4(p,'terra');
  const bw=Math.min(W-2,20),bh=Math.min(H-2,14),bx=Math.floor((W-bw)/2),by=Math.floor((H-bh)/2);
  const st=bh>=10?2:1, th=Math.floor((bh-st)/2), bt=bh-st-th, yt=by+th, yb=yt+st, half=Math.floor(bw/2);
  const names=['fabbro','alchimista','fornaio','mercante']; for(let i=3;i>0;i--){ const j=ri(0,i); [names[i],names[j]]=[names[j],names[i]]; }
  g.floors=[{x:0,y:yt,w:W,h:st,kind:'stone',dir:'h'}];
  [[bx,by,half,th,yt],[bx+half,by,bw-half,th,yt],[bx,yb,half,bt,yb],[bx+half,yb,bw-half,bt,yb]].forEach(([x,y,w,h,front],i)=>{ if(h<3)return; const S_=SHOP[names[i]]; g.floors.push(floorR(o,x,y,w,h,S_.floor));
    const at=Math.floor(w/2), top=front===yt; rectWalls(g,x,y,w,h,mat,[{side:top?'b':'t',at,len:1}]); put('porta_aperta',x+at+.5,front,top?0:0,{len:44,T:MAT[mat].T-2,flip:!top});
    const r={x,y,w,h}; occupy(x+at+.5,top?front-.6:front+.6,1.1); S_.main(r); torchesIn(r,1); });
  g.walls=g.walls.filter((s,i,a)=>a.findIndex(t=>t.join()===s.join())===i);
  for(let i=0;i<W*H*.02;i++){ const x=rnd(0,W),y=rnd(0,H); if(x>bx-1&&x<bx+bw+1&&y>by-1&&y<by+bh+1)continue; if(y>yt-1&&y<yb+1)continue; if(!free(x,y,1,.6))continue; put(R()<.6?'albero':'cespuglio',x,y,rnd(0,360),R()<.6?{r:55,pal:'verde'}:{r:26}); occupy(x,y,1); }
  m.objects=OBJS; return m; }

{ const prev=generate; generate=function(p,keep){ const t=p.kind==='building'&&(PRESETS.building[p.preset]||{}).tipo;
    const f={prigione:genPrison,prigione_sott:genPrisonDeep,bottega:genShop,via:genStreet}[t]; if(!f)return prev(p,keep);
    const o=p.opts||{}; const m=f(p); m.opts=m.opts||{}; m.opts.usura=+(o.usura??1); return m; }; }
