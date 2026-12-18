/* Blocco 2: castello, torre ottagonale, cattedrale - muri, pavimenti, ambientazioni */
MAT.castello={n:'Conci squadrati',T:19,kind:'ashlar'};
const isDiag=s=>s[0]!==s[2]&&s[1]!==s[3];
{ const prev=drawWallsAll; drawWallsAll=function(c,segs,W,H){ const A=segs.filter(s=>s[4]==='castello'); prev(c,segs.filter(s=>s[4]!=='castello'),W,H); if(A.length){ const pr=R; R=mulberry(7); walls30(c,A); R=pr; } }; }
/* i conci squadrati stanno sulla linea esatta (anche in diagonale): niente spostamento */
{ const prev=shiftedWalls; shiftedWalls=map=>{ const w=map.ground.walls||[]; const A=w.filter(s=>s[4]==='castello'||isDiag(s)); if(!A.length)return prev(map); return prev({...map,ground:{...map.ground,walls:w.filter(s=>!A.includes(s))}}).concat(A.map(s=>s.slice(0,5))); }; }
{ const prev=mergeWalls; mergeWalls=u=>prev(u.filter(s=>!isDiag(s))); }
{ const prev=doorShift; doorShift=(map,o)=>{ if(DOORT.test(o.type)&&(map.ground.walls||[]).some(s=>s[4]==='castello'&&segDist(o.x,o.y,[s[0],s[1]],[s[2],s[3]])<.6))return [0,0]; return prev(map,o); }; }
{ const prev=drawWallsOn; drawWallsOn=function(c,map){ WEAR=wearOf(map); if(map.torre)torre35(c,map); if(map.chiesa)chiesaSotto(c,map); prev(c,map); if(map.chiesa)chiesaSopra(c,map); }; }
/* pavimenti: sagome non rettangolari e nuovi tipi */
FLOORKINDS.push(['parquet','Parquet a spina'],['corsia','Corsia blu ricamata'],['torre_grigia','Lastre grigio scuro']);
{ const prev=drawFloors; drawFloors=function(c,W,H,floors){ let run=[]; const flush=()=>{ if(run.length)prev(c,W,H,run); run=[]; };
  for(const f of floors){ if(!f.poly&&!['parquet','corsia','torre_grigia'].includes(f.kind)){ run.push(f); continue; } flush(); c.save();
    if(f.poly){ r4Poly(c,f.poly.map(p=>[p[0]*S,p[1]*S])); c.clip(); }
    if(f.kind==='parquet')parquet30(c,f.x*S,f.y*S,f.w*S,f.h*S); else if(f.kind==='corsia')corsia35(c,f.x*S,f.y*S,f.w*S,f.h*S);
    else if(f.kind==='torre_grigia'){ prev(c,W,H,[{x:f.x,y:f.y,w:f.w,h:f.h,dir:f.dir,kind:'chiara'}]); c.globalCompositeOperation='multiply'; c.fillStyle=f.tinta||'#9aa0aa'; c.fillRect(f.x*S,f.y*S,f.w*S,f.h*S); }
    else prev(c,W,H,[{x:f.x,y:f.y,w:f.w,h:f.h,dir:f.dir,kind:f.kind}]);
    c.restore(); }
  flush(); }; }
/* se si ridipinge un quadretto, le sagome restano */
{ const prev=effFloors; effFloors=map=>{ const g=map.ground; if(!(g.floors||[]).some(f=>f.poly||f.kind==='corsia'))return prev(map); return (g.floors||[]).concat((g.floorOv||[]).map(([x,y,k])=>({x,y,w:1,h:1,kind:k,dir:((x+y)&1)?'v':'h'}))); }; }

/* quadretti di pavimento: di una sagoma contano solo quelli dentro i muri */
const dentro=(P,x,y)=>{ let r=false; for(let i=0,j=P.length-1;i<P.length;j=i++){ const [a,b]=P[i],[c,d]=P[j]; if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r; } return r; };
{ const prev=floorCells; floorCells=map=>{ const g=map.ground; if(!(g.floors||[]).some(f=>f.poly))return prev(map); const cells=new Map();
  for(const f of g.floors){ const x0=Math.round(f.x),y0=Math.round(f.y),w=Math.max(1,Math.round(f.w)),h=Math.max(1,Math.round(f.h)); for(let j=0;j<h;j++)for(let i=0;i<w;i++){ if(f.poly&&!dentro(f.poly,x0+i+.5,y0+j+.5))continue; cells.set((y0+j)*1000+x0+i,{kind:f.kind,dir:f.dir||'v'}); } }
  for(const [x,y,k] of g.floorOv||[])cells.set(y*1000+x,{kind:k,dir:((x+y)&1)?'v':'h'}); return cells; }; }
/* luci */
Object.assign(OBJ.candelabro,{light:{r:3.5,a:.8,col:'255,180,90'}}); OBJ.girarrosto.light={r:5,a:.95,col:'255,140,50'}; OBJ.altare_maggiore.light={r:4,a:.7,col:'255,200,120'}; OBJ.sfera_cristallo.light={r:3,a:.7,col:'110,180,255'};
/* i bracieri illuminano di notte */
for(const k of ['braciere','b_braciere'])if(OBJ[k]&&!OBJ[k].light)OBJ[k].light={r:4.5,a:.9,col:'255,150,60'};
/* figure da ritagliare */
for(const k of 'tavolo_banchetto candelabro armatura manichino armadio toletta banco_cucina girarrosto panca_chiesa pedana_trono telescopio sfera_armillare sfera_cristallo rastrelliera_m pilastro statua_re statua_orante statua_angelo ceri seggio panca_rossa altare_maggiore'.split(' '))if(!CUTOUT.includes(k))CUTOUT.push(k);

/* ---------- ambientazioni a pianta fissa ---------- */
Object.assign(PRESETS.building,{
  castello:{n:'Castello',tipo:'fisso',stanze:6,muri:'castello',misura:[30,22]},
  torre_studio:{n:'Torre: studio del mago',tipo:'fisso',stanze:1,muri:'castello',misura:[16,16]},
  torre_vedetta:{n:'Torre: vedetta',tipo:'fisso',stanze:1,muri:'castello',misura:[16,16]},
  torre_cella:{n:'Torre: cella in cima',tipo:'fisso',stanze:1,muri:'castello',misura:[16,16]},
  cattedrale:{n:'Cattedrale',tipo:'fisso',stanze:5,muri:'castello',misura:[30,40]}
});
function base2(p,erba){ const [W,H]=PRESETS.building[p.preset].misura; const m=newG4({...p,w:W,h:H},erba).m; const g=m.ground; g.water=[]; g.trails=[]; g.patches=[]; g.walls=[]; g.floors=[]; m.showDif=false;
  const add=(type,x,y,rot=0,e={})=>{ const o=Object.assign({id:UID++,type,x,y,rot,s:1,seed:ri(1,1e5)},e); OBJS.push(o); return o; };
  /* muri ortogonali a pezzi di un quadretto (si possono cancellare uno a uno), diagonali interi */
  const L=(a,b,c,d)=>{ if(b===d){ const x0=Math.min(a,c),x1=Math.max(a,c); for(let x=x0;x<x1;x++)g.walls.push([x,b,Math.min(x+1,x1),b,'castello']); } else if(a===c){ const y0=Math.min(b,d),y1=Math.max(b,d); for(let y=y0;y<y1;y++)g.walls.push([a,y,a,Math.min(y+1,y1),'castello']); } else g.walls.push([a,b,c,d,'castello']); };
  return {m,g,add,L,W,H}; }
/* variante speculare */
function flipMap(m){ const W=m.w,g=m.ground,fx=x=>+(W-x).toFixed(3);
  g.walls=g.walls.map(s=>[fx(s[2]),s[3],fx(s[0]),s[1],s[4]]);
  g.floors=g.floors.map(f=>({...f,x:fx(f.x+f.w),poly:f.poly&&f.poly.map(p=>[fx(p[0]),p[1]]).reverse()}));
  for(const o of m.objects){ o.x=fx(o.x); o.rot=(360-(o.rot||0))%360; }
  if(m.torre){ const mp=[0,7,6,5,4,3,2,1]; m.torre.oct=[1,0,7,6,5,4,3,2].map(i=>[fx(m.torre.oct[i][0]),m.torre.oct[i][1]]); m.torre.slits=m.torre.slits.map(i=>mp[i]); } }

function genCastle(p){ const {m,g,add,L}=base2(p,(p.opts&&p.opts.erba)||'terra');
  const oct=(cx,cy,a=3,k=1.75)=>[[cx-a+k,cy-a],[cx+a-k,cy-a],[cx+a,cy-a+k],[cx+a,cy+a-k],[cx+a-k,cy+a],[cx-a+k,cy+a],[cx-a,cy+a-k],[cx-a,cy-a+k]];
  const F=(x,y,w,h,kind,poly)=>({x,y,w,h,kind,dir:'h',poly}); const turr=[[4,4],[26,4],[4,18],[26,18]];
  g.floors=[F(0,18,30,4,'stone'),F(4,4,7,7,'rossa'),F(4,11,7,7,'lastre'),F(11,4,8,11,'losanghe'),F(11,15,8,3,'chiara'),F(19,4,7,7,'parquet'),F(19,11,7,7,'marmo'),...turr.map(([x,y])=>F(x-3,y-3,6,6,'chiara',oct(x,y)))];
  L(7,4,23,4); L(4,7,4,15); L(26,7,26,15); L(7,18,14,18); L(16,18,23,18);
  const open=[3,5,1,7]; turr.forEach(([x,y],i)=>{ const P=oct(x,y); for(let j=0;j<8;j++){ const A=P[j],B=P[(j+1)%8]; if(j===open[i]){ const q=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t]; L(...A,...q(.24)); L(...q(.76),...B); } else L(...A,...B); } });
  L(11,4,11,8); L(11,9,11,13); L(11,14,11,18); L(19,4,19,8); L(19,9,19,13); L(19,14,19,18); L(7,11,8,11); L(9,11,11,11); L(19,11,21,11); L(22,11,26,11); L(11,15,14,15); L(16,15,19,15);
  for(const [x,y,r] of [[11,8.5,90],[11,13.5,90],[19,8.5,90],[19,13.5,90],[8.5,11,0],[21.5,11,0]])add('porta',x,y,r,{len:44,T:17});
  add('portone',15,18,0,{len:92,T:17});
  add('pedana_trono',15,5.4); add('b_trono',15,5.1); add('stendardo',12.2,4.8); add('stendardo',17.8,4.8); add('passatoia',15,12.6,90,{len:4}); add('tavolo_banchetto',13,10,90,{len:5}); add('tavolo_banchetto',17,10,90,{len:5});
  for(let y=8;y<=12.2;y+=1.05)for(const x of [11.8,14.2,15.8,18.2])add('sgabello',x,y,Math.round(rnd(-12,12)));
  for(const [x,y] of [[11.8,6.7],[18.2,6.7],[11.8,14.2],[18.2,14.2]])add('candelabro',x,y);
  add('armatura',11.9,16.2); add('armatura',18.1,16.2); add('armatura',11.9,17.2); add('armatura',18.1,17.2); add('passatoia',15,16.5,90,{len:3});
  add('girarrosto',8.6,4.95); add('banco_cucina',7.6,8); add('prosciutti',10.4,10.3,0,{s:.85}); add(pick(['barile','botte']),4.7,8); add('barile',4.7,9); add('sacchi',5.2,10.3); add('cesta_pane',10.3,6.5);
  add(pick(['b_rack_spade','rastrelliera_m']),5,13,90); add(pick(['b_rack_lance','rastrelliera_m']),9,17.3); add('manichino',7.6,13.4,Math.round(rnd(-30,30))); add('manichino',9,15,Math.round(rnd(-30,30))); add('armatura',10.2,12); add('cassa',6.8,12); add('banco_fabbro',7.5,11.8,0,{s:.8});
  add(pick(['tappeto_ornato','tappeto_ornato_blu']),22.8,7.6); add('letto_baldacchino',22.6,5.6); add('armadio',25.3,9.2,90); add('toletta',20.6,4.7); add('pelle_orso',24.1,7.8,Math.round(rnd(5,50))); add('baule',22.6,8.1); add('candelabro',20,10.2);
  add('altare',22.5,16.9,180); add('vetrata',22.5,15.2); add('candelabro',20.8,17.1); add('candelabro',24.2,17.1); for(const y of [12.9,14.2,15.5])for(const x of [20.8,24.3])add('panca_chiesa',x,y,0,{len:2}); add('passatoia',22.5,14,90,{len:4,s:.8});
  add('scala_spirale',3.9,3.9,0,{s:1.15}); add('b_rack_mista',26,2.2); add('braciere',26,4); add('armatura',28,3); add('baule',24.4,5); add('barile',27.4,4.6); add('cassa',24.9,3.2,Math.round(rnd(-20,20))); add('scalone',5,19.2,0,{s:1.5}); add('barili_gruppo',2.4,20); add('casse_impilate',6,19.8); add('tavolo_tondo',26,18,0,{s:.75}); add('sedia',26,16.6); add('sedia',27.2,18.4,90); add('sedia',24.8,18,270); add('braciere',27.6,20); add('barile',24.2,20.2); add('sacchi',28,16.8);
  for(const [x,y] of [[11.35,6.5],[18.65,6.5],[11.35,11.2],[18.65,11.2],[13,17.65],[17,17.65],[4.35,9],[25.65,9],[4.35,13.5],[25.65,13.5],[14,4.35],[16,4.35]])add('torcia',x,y);
  return m; }

function genTower(p){ const piano={torre_studio:0,torre_vedetta:1,torre_cella:2}[p.preset]; const {m,g,add,L}=base2(p,'nero');
  const a=6,k=3.5,cx=8,cy=8; const oct=[[cx-a+k,cy-a],[cx+a-k,cy-a],[cx+a,cy-a+k],[cx+a,cy+a-k],[cx+a-k,cy+a],[cx-a+k,cy+a],[cx-a,cy+a-k],[cx-a,cy-a+k]];
  g.floors=[{x:2,y:2,w:12,h:12,kind:['chiara','torre_grigia','torre_grigia'][piano],dir:'h',poly:oct,tinta:['','#9aa0aa','#9d968a'][piano]}];
  m.torre={oct,porta:piano===0,slits:[[0,2,6],[0,1,2,3,5,6,7],[0,6]][piano]};
  const j=(v=14)=>Math.round(rnd(-v,v));
  if(piano===0){
    add('scala_ferro',8,3.2); add('tappeto_tondo',8,8.4,0,{s:2.5}); add(pick(['cerchio_magico','cerchio_magico','cerchio_stella']),8,8.4,0,{s:1.55});
    add('libreria_doppia',3.9,4.9,315,{s:1.4}); add('libreria_doppia',12.1,4.9,45,{s:1.4}); add('libreria',2.5,8,90,{s:1.5}); add('libreria',13.5,8,90,{s:1.5});
    add('tavolo_studio',4.5,10.8,45); add('sedia',5.4,9.9,225); add('tavolo_alchimista',11.5,10.8,315); add('sgabello',10.6,9.9);
    const sw=R()<.5; add('sfera_armillare',sw?11:5,6.6); add('sfera_cristallo',sw?5:11,6.6); add('pila_libri',3.2,9.6,j()); add('pila_libri',10,3.6,j()); add('libro',6.4,10.6,30+j(30)); add('braciere',5.2,13.2); add('braciere',10.8,13.2); add('candela',6,3.4); add('baule',12.6,9.7,90); }
  if(piano===1){
    add('pedana_tonda',8,8); add('telescopio',8,7.7,pick([0,0,90,180,270]));
    add('scala_ferro',3.4,8); add('scalini',12.4,8,90);
    add('rastrelliera_m',4,4.6,315); add('rastrelliera_m',12,4.6,45); add('rastrelliera_m',12,11.4,315);
    add('braciere',6,2.7); add('braciere',10,2.7); add('braciere',6,13.3); add('braciere',10,13.3);
    add('tavolo_tondo',4.7,11.2,0,{s:.8}); add('sedia',4.7,9.9); add('sedia',5.9,11.8,135);
    add('barile',11,12.7); add('cassa',9.7,2.9,j()); add('barile',13.1,6.2); add('sacchi',8,13.2); add('cassa',13,9.9,j()); }
  if(piano===2){
    for(let y=2;y<6;y++){ g.walls.push([5,y,5,y+1,'sbarre']); g.walls.push([11,y,11,y+1,'sbarre']); }
    g.walls.push([5,6,6,6,'sbarre'],[6,6,7,6,'sbarre'],[9,6,10,6,'sbarre'],[10,6,11,6,'sbarre']);
    add('porta_sbarre_aperta',8,6,0,{len:92,open:true});
    add('pagliericcio',6.4,3.4); add('catene',8,2.8); add('secchio',9.9,4.9); add('cadavere_scheletro',9.4,3.6,25+j(20));
    add('scala_ferro',3.5,9); add('tavolo_rotto',11.5,10,25+j(25)); add('sedia',10.4,11.5,70+j(40)); add('sedia',12.8,8.4,200+j(40));
    add('gabbia',12,5.2); add('ceppi',6,10,j(60)); add('banco_ferri',5,12.2,40); add('cassa_rotta',10.5,12.5,j(40)); add('macerie',9.5,8.5,j(90),{s:.7}); add('braciere',6.5,7.2); add('braciere',9.5,7.2); add('topi',11,3.4,j(180)); add('ossa',4.5,6.5,j(90)); add('barile',13,11.2); }
  return m; }

function genCathedral(p){ const er=(p.opts&&p.opts.erba)||'verde'; const {m,g,add,L,W,H}=base2(p,er); const palT=er==='autunno'?['giallo','arancio','rosso']:['verde'];
  const abside=[...Array(33)].map((_,i)=>{ const a=Math.PI+i*Math.PI/32; return [+(15+5*Math.cos(a)).toFixed(3),+(6+5*Math.sin(a)).toFixed(3)]; });
  const pianta=[[10,36],[10,21],[5,21],[3.6,19.8],[3,18.4],[3,16.6],[3.6,15.2],[5,14],[10,14],...abside,[20,14],[25,14],[26.4,15.2],[27,16.6],[27,18.4],[26.4,19.8],[25,21],[20,21],[20,36]];
  const F=(x,y,w,h,kind,poly)=>({x,y,w,h,kind,dir:'h',poly});
  g.floors=[Object.assign(F(3,1,24,35,'torre_grigia',pianta),{tinta:'#a9b4c4'}),F(10,6,3,8,'wood'),F(17,6,3,8,'wood'),F(14,3.2,2,32.6,'corsia')];
  for(let i=0;i<pianta.length;i++){ const A=pianta[i],B=pianta[(i+1)%pianta.length]; if(i===pianta.length-1){ L(20,36,16,36); L(14,36,10,36); } else if(!(i>=9&&i<41)) L(...A,...B); }
  for(const x of [10,17]){ const i=x===10?13:17; L(x,6,x+3,6); L(x,14,x+3,14); L(x,10,x+3,10); L(i,6,i,7); L(i,8,i,11); L(i,12,i,14); }
  const contr=[]; for(let y=23;y<=35;y+=3){ contr.push([10,y,Math.PI]); contr.push([20,y,0]); } for(const y of [7,11]){ contr.push([10,y,Math.PI]); contr.push([20,y,0]); } for(const x of [6.5,9]){ contr.push([x,14,-Math.PI/2],[x,21,Math.PI/2],[30-x,14,-Math.PI/2],[30-x,21,Math.PI/2]); }
  const sulla=q=>[15+5*Math.cos(q*Math.PI),6+5*Math.sin(q*Math.PI)];
  for(const q of [-.87,-.62,-.38,-.13])contr.push([...sulla(q),q*Math.PI]);
  const vetr=[]; for(let y=24.5;y<=33.5;y+=3)vetr.push([10,y,Math.PI/2],[20,y,Math.PI/2]); const caldo=['#c9434f','#e0b94a','#3f7fd0']; vetr.push([7.7,14,0,caldo],[22.3,14,0,caldo],[3,17.5,Math.PI/2],[27,17.5,Math.PI/2]); for(const q of [-.74,-.5,-.26])vetr.push([...sulla(q),q*Math.PI+Math.PI/2]);
  m.chiesa={contrafforti:contr,vetrate:vetr,luci:[[10.2,24.5],[10.2,27.5],[10.2,30.5],[10.2,33.5]],archi:[[15,6,5,Math.PI,2*Math.PI]]};
  add('portone',15,36,0,{len:92,T:17});
  for(const i of [13,17]){ add('porta',i,7.5,90,{len:44,T:17}); add('porta',i,11.5,90,{len:44,T:17}); }
  for(let y=16;y<=34;y+=2){ add('pilastro',13.5,y+.5); add('pilastro',16.5,y+.5); }
  for(let y=27;y<=34.5;y+=1.5){ add('panca_chiesa',11.3,y,0,{len:2}); add('panca_chiesa',18.7,y,0,{len:2}); }
  for(const y of [19.4,21.6]){ add('seggio',11.4,y); add('seggio',18.6,y); } for(const x of [11,12.1,17.9,19])add('seggio',x,24);
  add('statua_re',15,27.5,0,{s:.8}); const sw=R()<.5; add(sw?'statua_angelo':'statua_orante',5.4,17.5,270); add(sw?'statua_orante':'statua_angelo',24.6,17.5,90);
  for(const [x,y] of [[7.2,16.7],[7.4,18.3],[22.8,16.7],[22.6,18.3]])add('ceri',x,y);
  add('altare_maggiore',15,15); add('ceri',12.6,14.9); add('ceri',17.4,14.9);
  add('altare_rituale',15,2.5,0,{s:.7}); for(const [x,y] of [[11.8,4],[18.2,4],[13.2,2.5],[16.8,2.5]])add('ceri',x,y);
  add('letto_singolo',11,7,90); add('baule',12.3,9.4); add('scrivania',11,9.2,0,{s:.8});
  add('libreria',10.45,12,90,{s:1.3}); add('libreria',11.5,13.55,0); add('tavolo_studio',11.7,11,0,{s:.85}); add('sedia',11.7,12,180);
  add('letto_singolo',19,7,270); add('armadio',19.5,9.1,90); add('tappeto_tondo',18.2,8.2);
  add('panca_rossa',18.5,10.8,0,{s:.95}); add('panca_rossa',18.5,12,0,{s:.95}); add('panca_rossa',18.5,13.3,180,{s:.95});
  for(const [x,y] of [[10.35,6.4],[19.65,6.4],[10.35,10.4],[19.65,10.4],[10.35,15.5],[19.65,15.5],[10.35,35.4],[19.65,35.4],[13.4,36.4],[16.6,36.4]])add('torcia',x,y);
  add('statua_guerriero',11.3,38.2,0,{s:1.8}); add('statua_guerriero',18.7,38.2,0,{s:1.8});
  for(const [x,y] of [[1.5,2],[4,1.2],[7,2.5],[2.5,5.5],[6,6.5],[8,9],[2,10],[5,11.5],[23,1.5],[26,2.5],[28.5,5],[23.5,6],[27,9.5],[22.5,10.5],[29,12],[1,14],[1,22],[3.5,24],[6.5,23],[2,28],[5.5,28.5],[7.5,32],[1.5,33],[4,36],[7,38],[1,39],[29,22],[26,24.5],[23,23.5],[28,28],[24,29],[22.5,33],[27.5,33.5],[25,37],[22,38.5],[29,39],[8,26],[22,26.5]])
    add('albero',x+rnd(-.5,.5),y+rnd(-.5,.5),Math.floor(rnd(0,360)),{s:rnd(.75,1.35),r:55,pal:pick(palT)});
  return m; }

{ const prev=generate; generate=function(p,keep){ const pr=p.kind==='building'&&PRESETS.building[p.preset]; if(!pr||pr.tipo!=='fisso')return prev(p,keep);
    const o=p.opts||{}; const f=p.preset==='castello'?genCastle:p.preset==='cattedrale'?genCathedral:genTower;
    const m=f(p); const flip=(p.seed%2)===0; m.objects=OBJS; if(flip&&p.preset!=='cattedrale')flipMap(m); m.opts=Object.assign(m.opts||{},{usura:+(o.usura??1)}); return m; }; }
