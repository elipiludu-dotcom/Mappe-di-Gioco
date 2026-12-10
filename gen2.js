/* Generatori fase 2/3: spazi aperti nuovi, edifici nuovi, dungeon, cripte, grotte */
Object.assign(PRESETS.outdoor,{
  palude:{n:'Palude',o:{palude:true,alberi:.3,cespugli:true,erba:'rigogliosa',fango:.6,erbaalta:true,sentiero:true,massi:false}},
  cimitero:{n:'Cimitero',o:{cimitero:true,alberi:.25,erba:'secca',fango:.1,massi:true,cespugli:false,sentiero:true}},
  campi:{n:'Campi e fattoria',o:{campi:true,fieno:true,sentiero:true,alberi:.25,cespugli:true,erba:'verde',fango:.1,pozzo:true,carro:true}}
});
Object.assign(PRESETS.outdoor.accampamento.o,{tende:true});
Object.assign(PRESETS.building,{
  capanna:{n:'Capanna di legno',tipo:'capanna',stanze:1,muri:'legno'},
  stalla:{n:'Stalla / fienile',tipo:'stalla',stanze:1,muri:'legno'},
  magazzino:{n:'Magazzino',tipo:'magazzino',stanze:2,muri:'mattoni'},
  cappella:{n:'Cappella',tipo:'cappella',stanze:1,muri:'pietra'},
  dungeon:{n:'Dungeon',tipo:'dungeon',stanze:6,muri:'pietra'},
  cripta:{n:'Cripta',tipo:'cripta',stanze:5,muri:'pietra_spessa'},
  grotta:{n:'Grotta',tipo:'grotta',stanze:4,muri:'grotta'}
});
const _genOutdoor=genOutdoor;
function clearArea(x0,y0,x1,y1,types=['albero','cespuglio','roccia','macerie']){ for(let i=OBJS.length-1;i>=0;i--){ const o=OBJS[i]; if(types.includes(o.type)&&o.x>=x0&&o.x<=x1&&o.y>=y0&&o.y<=y1)OBJS.splice(i,1); } }
function clearCircle(x,y,r,types=['albero','cespuglio','roccia','macerie']){ for(let i=OBJS.length-1;i>=0;i--){ const o=OBJS[i]; if(types.includes(o.type)&&Math.hypot(o.x-x,o.y-y)<r)OBJS.splice(i,1); } }
function blockedGeo(m,x,y,r){ const g=m.ground;
  for(const f of g.water){ if(f.kind==='river'){ const p=smooth(f.pts); for(let i=0;i<p.length;i+=3)if(Math.hypot(p[i][0]/S-x,p[i][1]/S-y)<f.w/2/S+r+.3)return true; } else if(inPoly(f.pts,x,y)||distToPoly(f.pts,x,y)<r+.6)return true; }
  for(const t of g.trails){ const p=smooth(t.pts); for(let i=0;i<p.length;i+=3)if(Math.hypot(p[i][0]/S-x,p[i][1]/S-y)<t.w/2/S+r)return true; }
  return false; }
function findRect(m,W,H,rw,rh,tries=400){ for(let i=0;i<tries;i++){ const x0=ri(1,W-rw-1),y0=ri(1,H-rh-1); let ok=true; for(let x=x0;x<=x0+rw&&ok;x+=1.5)for(let y=y0;y<=y0+rh;y+=1.5){ if(blockedGeo(m,x,y,.8)){ ok=false; break; } } if(ok&&!OBJS.some(o=>['pozzo','falo','carro','ponte','tenda'].includes(o.type)&&o.x>x0-2&&o.x<x0+rw+2&&o.y>y0-2&&o.y<y0+rh+2))return [x0,y0]; } return null; }
function genOutdoor2(p,keepWater){
  const m=_genOutdoor(p,keepWater); const o=p.opts||{},W=p.w,H=p.h,g=m.ground; R=mulberry((p.seed||1)+777);
  if(o.palude){ const n=ri(5,8); const sw=[]; for(let i=0;i<n;i++){ const cx=rnd(2,W-2),cy=rnd(2,H-2),rx=rnd(2.4,5),ry=rnd(1.8,3.6); addPatch(m,'swamp',cx,cy,rx,ry); sw.push([cx,cy,rx,ry]); }
    for(const [cx,cy,rx,ry] of sw){ const k=ri(3,6); for(let i=0;i<k;i++){ const a=rnd(0,TAU); const x=cx+Math.cos(a)*rx*.9,y=cy+Math.sin(a)*ry*.9; if(x>.6&&y>.6&&x<W-.6&&y<H-.6)addObj('canneto',x,y,0,{seed:ri(1,1e5)}); } if(R()<.7)addObj('tronco',cx+rnd(-rx,rx)*.5,cy+rnd(-ry,ry)*.5,rnd(0,360)); } }
  if(o.cimitero){ const rw=ri(9,12),rh=ri(7,9); const sp=findRect(m,W,H,rw,rh); if(sp){ const [x0,y0]=sp; clearArea(x0-1,y0-1,x0+rw+1,y0+rh+1); const gap=Math.floor(rw/2)-1;
      for(let x=0;x<rw;x++){ g.walls.push([x0+x,y0,x0+x+1,y0,'secco']); if(x<gap||x>gap+1)g.walls.push([x0+x,y0+rh,x0+x+1,y0+rh,'secco']); }
      for(let y=0;y<rh;y++){ g.walls.push([x0,y0+y,x0,y0+y+1,'secco']); g.walls.push([x0+rw,y0+y,x0+rw,y0+y+1,'secco']); }
      addObj('arco',x0+gap+1,y0+rh,0,{len:92,T:15}); addPatch(m,'dry',x0+rw/2,y0+rh/2,rw*.55,rh*.55);
      for(let cx=x0+1.6;cx<x0+rw-1;cx+=2.1)for(let cy=y0+1.4;cy<y0+rh-2.2;cy+=2.5){ if(R()<.72)addObj(R()<.28?'croce':'lapide',cx+rnd(-.15,.15),cy+rnd(-.15,.15),rnd(-5,5),{seed:ri(1,1e5)}); }
      if(R()<.7)addObj('sarcofago',x0+rw-2,y0+rh-2.6,rnd(-4,4)); for(let i=0;i<6;i++)occupy(x0+rw/2,y0+rh/2,rw/2); } }
  if(o.campi){ let n=ri(2,3); for(let i=0;i<n;i++){ const fw=ri(6,8),fh=ri(4,5); const sp=findRect(m,W,H,fw,fh); if(!sp)continue; const [x0,y0]=sp; clearArea(x0-.5,y0-.5,x0+fw+.5,y0+fh+.5); const rot=R()<.5?0:Math.PI/2; for(let k=0;k<fw/2.2;k++)addPatch(m,'field',x0+1.6+k*2.1,y0+fh/2,1.7,fh/2+.05); g.patches.filter(q=>q.kind==='field').slice(-Math.ceil(fw/2.2)).forEach(q=>q.rot=rot); }
    for(let i=0;i<4;i++){ const s=freeSpot(W,H,1,60,2); if(s&&o.fieno){ addObj('fieno',s[0],s[1],rnd(-20,20)); occupy(s[0],s[1],.8); } } }
  if(o.tende){ let fire=OBJS.find(q=>q.type==='falo'); let cx,cy; if(fire){ cx=fire.x; cy=fire.y; } else { const s=freeSpot(W,H,3,200,6); if(!s)return m; cx=s[0]; cy=s[1]; addPatch(m,'dirt',cx,cy,3.4,2.8); addObj('falo',cx,cy); }
    clearCircle(cx,cy,3.4); const nT=ri(3,5),a0=rnd(0,TAU),pals=['crema','rosso','blu','verde','crema']; for(let i=0;i<nT;i++){ const a=a0+i*TAU/nT+rnd(-.25,.25),d=rnd(4.6,5.8),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d; if(x<1.8||y<2.2||x>W-1.8||y>H-2.2||blockedGeo(m,x,y,1.4))continue; clearCircle(x,y,2.1); const ux=(cx-x)/d,uy=(cy-y)/d; addObj('tenda',x,y,Math.atan2(-ux,uy)*180/Math.PI,{pal:pals[i%pals.length],seed:ri(1,9999)}); occupy(x,y,2); }
    for(let i=0;i<2;i++){ const a=a0+TAU/4+i*Math.PI+rnd(-.2,.2),d=2.7,x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d; addObj('panca',x,y,a*180/Math.PI+90,{len:2}); } }
  return m; }
genOutdoor=genOutdoor2;

/* ---------- utilità griglia ---------- */
function runsFromGrid(grid,W,H,kind){ const out=[]; let open=new Map();
  for(let y=0;y<H;y++){ const runs=[]; let x=0; while(x<W){ if(grid[y][x]){ let x1=x; while(x1<W&&grid[y][x1])x1++; runs.push([x,x1-x]); x=x1; } else x++; }
    const next=new Map(); for(const [x0,w] of runs){ const k=x0+'|'+w; const r=open.get(k); if(r){ r.h++; next.set(k,r); } else { const nr={x:x0,y,w,h:1,kind,dir:'v'}; out.push(nr); next.set(k,nr); } } open=next; }
  return out; }
function wallsFromGrid(grid,W,H,mat){ const set=[]; const g=(x,y)=>x>=0&&y>=0&&x<W&&y<H&&grid[y][x];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ if(!grid[y][x])continue; if(!g(x,y-1))set.push([x,y,x+1,y,mat]); if(!g(x,y+1))set.push([x,y+1,x+1,y+1,mat]); if(!g(x-1,y))set.push([x,y,x,y+1,mat]); if(!g(x+1,y))set.push([x+1,y,x+1,y+1,mat]); }
  return set; }
function putIn(r,type,rad,extra={},opt={}){ for(let i=0;i<80;i++){ let x,y,rot=opt.rot||0; const mg=opt.wall?0:(opt.mg??.8);
    if(opt.wall){ const side=opt.side??ri(0,3); const d=opt.d||rad+.3; if(side===0){x=rnd(r.x+rad+.4,r.x+r.w-rad-.4);y=r.y+d;rot=0;} else if(side===1){x=rnd(r.x+rad+.4,r.x+r.w-rad-.4);y=r.y+r.h-d;rot=180;} else if(side===2){y=rnd(r.y+rad+.4,r.y+r.h-rad-.4);x=r.x+d;rot=270;} else {y=rnd(r.y+rad+.4,r.y+r.h-rad-.4);x=r.x+r.w-d;rot=90;} if(opt.noRot)rot=opt.rot||0; }
    else { x=rnd(r.x+rad+mg,r.x+r.w-rad-mg); y=rnd(r.y+rad+mg,r.y+r.h-rad-mg); }
    if(!free(x,y,rad,opt.k||.9))continue; const ob=addObj(type,x,y,rot+(opt.jit?rnd(-opt.jit,opt.jit):0),extra); occupy(x,y,rad); return ob; } return null; }
function torchesIn(r,n){ for(let i=0;i<n;i++){ for(let t=0;t<40;t++){ const side=ri(0,3); let x,y; if(side===0){x=rnd(r.x+1,r.x+r.w-1);y=r.y+.3;} else if(side===1){x=rnd(r.x+1,r.x+r.w-1);y=r.y+r.h-.3;} else if(side===2){y=rnd(r.y+1,r.y+r.h-1);x=r.x+.3;} else {y=rnd(r.y+1,r.y+r.h-1);x=r.x+r.w-.3;}
      if(OBJS.some(q=>q.type==='torcia'&&Math.hypot(q.x-x,q.y-y)<3.4)||OBJS.some(q=>/porta|portone|saracinesca|arco|botola/.test(q.type)&&Math.hypot(q.x-x,q.y-y)<1.5))continue; addObj('torcia',x,y,0); break; } } }
function rectWalls(g,bx,by,bw,bh,mat,gaps){ const gp=(side,i)=>gaps.some(q=>q.side===side&&i>=q.at&&i<q.at+q.len);
  for(let i=0;i<bw;i++){ if(!gp('t',i))g.walls.push([bx+i,by,bx+i+1,by,mat]); if(!gp('b',i))g.walls.push([bx+i,by+bh,bx+i+1,by+bh,mat]); }
  for(let i=0;i<bh;i++){ if(!gp('l',i))g.walls.push([bx,by+i,bx,by+i+1,mat]); if(!gp('r',i))g.walls.push([bx+bw,by+i,bx+bw,by+i+1,mat]); } }
function exteriorTail(m,o,W,H,bx,by,bw,bh,tx,spec){ const g=m.ground;
  g.trails.push({pts:[[tx,by+bh+.9],[tx+rnd(-1.5,1.5),by+bh+3],[tx+rnd(-3,3),H-1.5],[tx+rnd(-3,3),H+3]],w:spec&&spec.wide?90:64});
  const poly=smooth(g.trails[0].pts); for(let i=0;i<poly.length;i+=3)occupy(poly[i][0]/S,poly[i][1]/S,1.6);
  for(let x=bx-.7;x<=bx+bw+.7;x+=1.2)for(let y=by-.7;y<=by+bh+.7;y+=1.2)occupy(x,y,1.1);
  if(o.pozzo){ const s=freeSpot(W,H,1.2,200,2); if(s){ addObj('pozzo',s[0],s[1]); occupy(s[0],s[1],1.2); } }
  if(o.carro){ const s=freeSpot(W,H,2,200,3); if(s){ addObj('carro',s[0],s[1],rnd(0,360)); occupy(s[0],s[1],2); } }
  const pals=o.autunno?['giallo','arancio','rosso','giallo']:['verde','verde','chiaro'];
  const dens=o.alberi==null?.4:o.alberi; let N=Math.round(W*H*(.004+.05*dens));
  for(let i=0;i<N*5&&N>0;i++){ const r=rnd(.95,1.35),x=rnd(-.2,W+.2),y=rnd(-.2,H+.2); if(!free(x,y,r,.62))continue; addObj('albero',x,y,rnd(0,360),{r:r*50,pal:pick(pals)}); occupy(x,y,r); N--; }
  if(o.cespugli!==false){ let nb=Math.round(W*H*.008); for(let i=0;i<nb*5&&nb>0;i++){ const r=rnd(.45,.65),x=rnd(.3,W-.3),y=rnd(.3,H-.3); if(!free(x,y,r,.55))continue; addObj('cespuglio',x,y,0,{r:r*46,fiori:!!o.fiori&&R()<.4}); occupy(x,y,r*.8); nb--; } } }
function doorAt(x,y,rot,type,len,mat){ addObj(type,x,y,rot,{len,T:(MAT[mat]||MAT.pietra).T-2}); occupy(x,y,len>60?1.4:.95); }
function floorKind(o,def){ return pavKind(o.pavimento,def); }

/* ---------- edifici singoli ---------- */
function genHouseLike(p,tipo){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'building'},p.name||'Mappa'); const g=m.ground;
  const mat=MAT[o.muri]?o.muri:PRESETS.building[p.preset].muri;
  let bw,bh; if(tipo==='capanna'){ bw=Math.min(W-6,ri(7,9)); bh=Math.min(H-7,ri(6,7)); } else if(tipo==='stalla'){ bw=Math.min(W-6,ri(12,14)); bh=Math.min(H-7,ri(8,9)); } else if(tipo==='magazzino'){ bw=Math.min(W-6,ri(13,15)); bh=Math.min(H-7,ri(9,10)); } else { bw=Math.min(W-8,ri(10,12)); bh=Math.min(H-7,15); }
  const bx=Math.round((W-bw)/2),by=Math.max(2,Math.round((H-bh-4)/2)); const room={x:bx,y:by,w:bw,h:bh}; const cx=bx+bw/2;
  const wide=(tipo==='stalla'||tipo==='magazzino'||tipo==='cappella'); const gw=wide?2:1; const gx=wide?Math.floor(bw/2)-1:ri(1,bw-2);
  const T=(MAT[mat]||MAT.pietra).T-2;
  rectWalls(g,bx,by,bw,bh,mat,[{side:'b',at:gx,len:gw}]);
  const dx=bx+gx+gw/2; const dtype=tipo==='cappella'?'porta_doppia':wide?'portone':'porta'; doorAt(dx,by+bh,0,dtype,gw*46,mat);
  g.floors.push({x:bx,y:by,w:bw,h:bh,kind:floorKind(o,tipo==='capanna'?(R()<.4?'dirt':'wood'):tipo==='stalla'?'dirt':'lastre'),dir:'v'});
  if(tipo==='capanna'){ doorAt(bx+bw,by+Math.floor(bh/2)+.5,90,'finestra',30,mat); OBJS[OBJS.length-1].type='finestra';
    addObj('camino',bx+bw*rnd(.35,.65),by+.62,0); occupy(cx,by+.9,1.6); addObj('tappeto',cx,by+bh/2+.4,0,{s:.9});
    putIn(room,'letto',1.2,{pal:pick(['rosso','verde','grigio'])},{wall:true,side:2,d:1.25,noRot:true,rot:270,k:.7}); putIn(room,'tavolo_tondo',1.2,{s:.7},{k:.8}); for(let i=0;i<2;i++)putIn(room,'sgabello',.5,{},{k:.8});
    putIn(room,'baule',.8,{},{wall:true,k:.8}); putIn(room,'scaffale',1.4,{},{wall:true,side:0,d:.55,k:.7}); putIn(room,'sacchi',1.1,{},{wall:true,noRot:true,k:.8}); putIn(room,'barile',.6,{},{wall:true,noRot:true}); torchesIn(room,2); }
  else if(tipo==='stalla'){ doorAt(bx,by+Math.floor(bh/2)+.5,90,'porta',44,mat);
    const nst=Math.floor((bw/2-1)/3); for(let k=0;k<=nst;k++){ const x=bx+3*k; if(k>0&&k<=nst)for(let j=0;j<3;j++)g.walls.push([x,by+j,x,by+j+1,'legno']); if(k<nst){ addObj('mangiatoia',x+1.5,by+.62,0,{len:2,seed:ri(1,99)}); addObj('fieno',x+1.5,by+1.7,rnd(-10,10),{seed:ri(1,99)}); occupy(x+1.5,by+1.5,1.3); } }
    for(let i=0;i<ri(5,8);i++)putIn({x:bx+bw/2+1,y:by+1,w:bw/2-2,h:bh-2},'fieno',.9,{seed:ri(1,99)},{k:.7,jit:20}); for(let i=0;i<3;i++)putIn(room,R()<.5?'botte':'cassa',.6,{},{wall:true,noRot:true});
    torchesIn(room,3); }
  else if(tipo==='magazzino'){ const ow=4,oh=4; const ox=bx+bw-ow,oy=by; for(let j=0;j<oh;j++)g.walls.push([ox,oy+j,ox,oy+j+1,'legno']); for(let i=0;i<ow;i++)if(i!==1)g.walls.push([ox+i,oy+oh,ox+i+1,oy+oh,'legno']); doorAt(ox+1.5,oy+oh,0,'porta',44,'legno');
    const off={x:ox,y:oy,w:ow,h:oh}; occupy(ox+ow/2,oy+oh/2,2.4); addObj('tavolo_studio',ox+2,oy+2,0,{len:1.5}); addObj('baule',ox+.9,oy+.8,0); addObj('libro',ox+1.9,oy+1.8,rnd(-30,30)); addObj('candela',ox+2.8,oy+1.8,0); torchesIn(off,1);
    doorAt(bx,by+bh-2.5,90,'porta',44,mat);
    const main={x:bx,y:by,w:bw-ow,h:bh}; for(let i=0;i<4;i++)putIn(main,'scaffale',1.4,{},{wall:true,side:0,d:.55,k:.55}); for(let i=0;i<ri(14,20);i++)putIn(room,pick(['cassa','cassa','botte','barile','sacchi']),i%5===0?1.1:.65,{},{k:.75,mg:1.6,jit:90}); putIn(room,'carro',2,{},{k:.6}); torchesIn(room,4); }
  else { // cappella
    const aw=2; addObj('altare',cx,by+1.1,0); occupy(cx,by+1.2,1.5); addObj('candela',cx-2.5,by+.8,0); addObj('candela',cx+2.5,by+.8,0);
    for(const sd of [-1,1])for(let k=0;k<4;k++){ addObj('panca',cx+sd*(aw/2+1.6),by+4+k*2,0,{len:2}); } addObj('tappeto',cx,by+bh/2+1.5,90,{s:1.1});
    for(let k=0;k<3;k++){ doorAt(bx,by+3.5+k*3.6,90,'finestra',30,mat); doorAt(bx+bw,by+3.5+k*3.6,90,'finestra',30,mat); }
    for(const sd of [-1,1])for(let k=0;k<2;k++)addObj('colonna',cx+sd*(aw/2+3.6),by+4.6+k*4,0); torchesIn(room,4); }
  if(tipo==='cappella'||tipo==='magazzino'||tipo==='stalla')addObj('scalini',dx,by+bh+(wide?1.35:1.0),90,{s:wide?1.9:1,len:44});
  m.opts=Object.assign({},m.opts); exteriorTail(m,o,W,H,bx,by,bw,bh,dx,{wide});
  m.objects=OBJS; return m; }

function lavaPits(m,spots,n){ let k=0; for(const s of spots){ if(k>=n)break; const sc=rnd(1,1.45); if(OBJS.some(q=>{ if(/torcia|tappeto|porta|scalini/.test(q.type))return false; const e=OBJ[q.type]?OBJ[q.type].ext(q):[24,24]; return Math.hypot(q.x-s[0],q.y-s[1])<Math.max(e[0],e[1])/S*.62*(q.s||1)+sc*1.05; }))continue; addObj('fossa_lava',s[0],s[1],ri(0,359),{s:sc}); occupy(s[0],s[1],sc*1.1); k++; } }
/* ---------- dungeon / cripta ---------- */
function genDungeon(p,tipo){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'building'},p.name||'Mappa'); const g=m.ground; m.opts=Object.assign({},m.opts,{erba:o.fuori||'bianco'});
  const mat=MAT[o.muri]?o.muri:'pietra'; const crypt=tipo==='cripta'; const T=MAT[mat].T-2;
  const grid=Array.from({length:H},()=>Array(W).fill(false)); const N=Math.max(1,o.stanze||6);
  const rooms=[]; for(let t=0;t<600&&rooms.length<N;t++){ const rw=ri(4,crypt?7:9),rh=ri(4,crypt?7:8); const x=ri(2,W-rw-2),y=ri(2,H-rh-2); if(rooms.some(q=>x<q.x+q.w+2&&x+rw+2>q.x&&y<q.y+q.h+2&&y+rh+2>q.y))continue; rooms.push({x,y,w:rw,h:rh}); }
  if(rooms.length<Math.min(N,2)){ rooms.length=0; rooms.push({x:3,y:3,w:6,h:5}); if(N>1)rooms.push({x:W-10,y:H-9,w:6,h:5}); }
  for(const r of rooms)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)grid[y][x]=true;
  const cw=R()<.35?1:2; const inRoom=(x,y)=>rooms.find(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);
  const doorSet=new Set(); const doors=[];
  const connect=(A,B)=>{ const ax=Math.floor(A.x+A.w/2),ay=Math.floor(A.y+A.h/2),bx2=Math.floor(B.x+B.w/2),by2=Math.floor(B.y+B.h/2); const hf=R()<.5; const path=[];
    const seg=(x0,y0,x1,y1)=>{ const dx=Math.sign(x1-x0),dy=Math.sign(y1-y0); let x=x0,y=y0; path.push([x,y]); while(x!==x1||y!==y1){ if(x!==x1)x+=dx; else y+=dy; path.push([x,y]); } };
    if(hf){ seg(ax,ay,bx2,ay); seg(bx2,ay,bx2,by2); } else { seg(ax,ay,ax,by2); seg(ax,by2,bx2,by2); }
    for(let i=0;i<path.length;i++){ const [x,y]=path[i]; const prev=path[i-1]||path[i]; const horiz=(i>0?(x!==prev[0]):(path[1]&&path[1][0]!==x)); for(let k=0;k<cw;k++){ const gx=horiz?x:x+k,gy=horiz?y+k:y; if(gx>0&&gy>0&&gx<W-1&&gy<H-1)grid[gy][gx]=true; } }
    // porte: dove il percorso esce da A ed entra in B
    for(let i=1;i<path.length;i++){ const [x,y]=path[i],[px,py]=path[i-1]; const inA=r=>r===A,inB=r=>r===B; const r0=inRoom(px,py),r1=inRoom(x,y); let edge=null; if((r0===A&&r1!==A)||(r0!==B&&r1===B)){ const horiz=y===py; edge=horiz?{vert:true,ex:Math.max(x,px),ey:y}:{vert:false,ex:x,ey:Math.max(y,py)}; }
      if(edge){ const k=edge.ex+','+edge.ey+','+edge.vert; if(doorSet.has(k))continue; doorSet.add(k); doors.push(edge); } } };
  const order=[rooms[0]]; const rest=rooms.slice(1); while(rest.length){ let best=null,bd=1e9,from=null; for(const a of order)for(const b of rest){ const d=Math.hypot(a.x-b.x,a.y-b.y); if(d<bd){bd=d;best=b;from=a;} } connect(from,best); order.push(best); rest.splice(rest.indexOf(best),1); }
  if(rooms.length>3&&!crypt){ const a=rooms[ri(0,rooms.length-1)],b=rooms[ri(0,rooms.length-1)]; if(a!==b)connect(a,b); }
  g.walls=wallsFromGrid(grid,W,H,mat); g.floors=runsFromGrid(grid,W,H,floorKind(o,'lastre'));
  g.floors.forEach(f=>{ f.dir=R()<.5?'v':'h'; });
  // porte
  for(const e of doors){ const vert=e.vert; const wide=cw===2; let type; const r=R();
    if(wide)type=r<.55?'porta_doppia':r<.8?'saracinesca':r<.92?'arco':'portone'; else type=r<.55?'porta':r<.75?'porta_ferro':r<.9?'saracinesca':r<.94?'porta_segreta':'arco';
    const len=wide?92:44; // posizione: centro del varco
    // il varco comincia sulla cella del percorso: determina l'offset in base alla larghezza
    const x=vert?e.ex:e.ex+cw/2, y=vert?e.ey+cw/2:e.ey; addObj(type,x,y,vert?90:0,{len,T}); occupy(x,y,len>60?1.5:1); }
  // arredi
  const kinds=crypt?['cripta','cripta','colonne','tesoro','cripta']:['sala','armeria','tesoro','cripta','magazzino','colonne','studio','vuota'];
  rooms.forEach((r,i)=>{ const cx=r.x+r.w/2,cy=r.y+r.h/2; const kind=i===0?'ingresso':pick(kinds); const inner={x:r.x+1,y:r.y+1,w:r.w-2,h:r.h-2}; for(const q of doors)occupy(q.vert?q.ex:q.ex+cw/2,q.vert?q.ey+cw/2:q.ey,1.3);
    if(kind==='ingresso'){ putIn(r,'scalini',1.2,{},{wall:true,d:1,k:.6,rot:0}); putIn(r,'tavolo_tondo',1.2,{s:.7},{k:.8}); putIn(r,'barile',.6,{},{wall:true,noRot:true}); }
    else if(kind==='sala'){ putIn(r,'tavolo_lungo',2.2,{len:Math.min(3,Math.floor(r.w/2))},{rot:r.w>=r.h?0:90,k:.7}); for(let i=0;i<2;i++)putIn(r,'botte',.6,{},{wall:true,noRot:true}); }
    else if(kind==='armeria'){ for(let i=0;i<2;i++)putIn(r,'rastrelliera',1.3,{},{wall:true,side:ri(0,1)*1,d:.6,k:.6}); for(let i=0;i<3;i++)putIn(r,'cassa',.6,{},{wall:true,noRot:true}); }
    else if(kind==='tesoro'){ putIn(r,'scrigno_aperto',.8,{},{k:.9}); addObj('tesoro',r.x+r.w-1.4,r.y+1.2,0,{s:.9}); occupy(r.x+r.w-1.4,r.y+1.2,.9); for(const [x,y] of [[r.x+.8,r.y+.8],[r.x+r.w-.8,r.y+r.h-.8]])addObj('colonna',x,y,0); }
    else if(kind==='cripta'){ const ns=Math.max(2,Math.min(4,Math.floor(r.w/2.5))); for(let k=0;k<ns;k++){ const x=r.x+1.4+k*((r.w-2.8)/Math.max(1,ns-1)); addObj('sarcofago',x,cy+(r.h>6?-1:0),rnd(-3,3)); occupy(x,cy,1.2); } for(const x of [r.x+.7,r.x+r.w-.7])addObj('candela',x,r.y+.7,0); }
    else if(kind==='magazzino'){ for(let i=0;i<Math.floor(r.w*r.h/6);i++)putIn(r,pick(['cassa','botte','barile','sacchi']),.65,{},{k:.75,mg:.7,jit:60}); }
    else if(kind==='colonne'){ for(const sx of [.28,.72])for(const sy of [.3,.7]){ addObj('colonna',r.x+r.w*sx,r.y+r.h*sy,0); occupy(r.x+r.w*sx,r.y+r.h*sy,.8); } if(R()<.5)addObj('macerie',cx,cy,rnd(0,360),{s:.9}); }
    else if(kind==='studio'){ putIn(r,'tavolo_alchimista',1.5,{len:2},{rot:0,k:.75}); putIn(r,'scaffale',1.4,{},{wall:true,side:0,d:.55,k:.6}); putIn(r,'tappeto',1.6,{s:.8},{k:.5}); addObj('candela',cx+.5,cy+.4,0); }
    torchesIn(r,r.w*r.h>40?3:2); });
  if(o.lava){ const sp=[]; for(const r of rooms)for(let i=0;i<8;i++)sp.push([r.x+1.5+R()*(r.w-3),r.y+1.5+R()*(r.h-3)]); lavaPits(m,sp,Math.max(2,Math.round(rooms.length*.9))); }
  m.objects=OBJS; return m; }

/* ---------- grotta ---------- */
function genCave(p){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'building'},p.name||'Mappa'); const g=m.ground; m.opts=Object.assign({},m.opts,{erba:o.fuori||'bianco'});
  const N=Math.max(1,o.stanze||4); let grid=Array.from({length:H},()=>Array(W).fill(false));
  const cs=[]; for(let t=0;t<400&&cs.length<N;t++){ const rr=rnd(2,Math.min(3.3,Math.min(W,H)/2-1.5)); const cx=rnd(rr+2,W-rr-2),cy=rnd(rr+2,H-rr-2); if(cs.some(q=>Math.hypot(q.x-cx,q.y-cy)<q.r+rr+3.2))continue; cs.push({x:cx,y:cy,r:rr,e:rnd(.75,1.25),a:rnd(0,3),ph:[rnd(0,6),rnd(0,6)]}); }
  if(!cs.length)cs.push({x:W/2,y:H/2,r:Math.min(W,H)/3,e:1,a:0,ph:[1,2]});
  for(const q of cs)for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const dx=x+.5-q.x,dy=y+.5-q.y; const ang=Math.atan2(dy,dx); const rad=q.r*(1+.22*Math.sin(ang*3+q.ph[0])+.12*Math.sin(ang*5+q.ph[1])); const d=Math.hypot(dx*q.e,dy/q.e); if(d<rad&&x>1&&y>1&&x<W-2&&y<H-2)grid[y][x]=true; }
  // cunicoli tra le stanze (albero di connessione) con andamento sinuoso
  const order=[cs[0]],rest=cs.slice(1); while(rest.length){ let bi=0,bd=1e9,bj=0; rest.forEach((r,i)=>order.forEach((q,j)=>{ const d=Math.hypot(q.x-r.x,q.y-r.y); if(d<bd){bd=d;bi=i;bj=j;} })); const A=order[bj],B=rest.splice(bi,1)[0]; order.push(B);
    const tw=1, len=Math.hypot(B.x-A.x,B.y-A.y), steps=Math.ceil(len*3); const ph=rnd(0,6),amp=rnd(.8,2); const nx=-(B.y-A.y)/len,ny=(B.x-A.x)/len;
    for(let i=0;i<=steps;i++){ const t=i/steps,s=Math.sin(t*Math.PI)*Math.sin(t*5+ph)*amp; const px=A.x+(B.x-A.x)*t+nx*s,py=A.y+(B.y-A.y)*t+ny*s; for(let dy=-tw;dy<=tw;dy++)for(let dx=-tw;dx<=tw;dx++){ if(Math.hypot(dx,dy)>tw+.2)continue; const gx=Math.floor(px+dx*.5),gy=Math.floor(py+dy*.5); if(gx>1&&gy>1&&gx<W-2&&gy<H-2)grid[gy][gx]=true; } } }
  // liscia i bordi
  for(let it=0;it<2;it++){ const ng=grid.map(r=>r.slice()); for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){ let n=0; for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(grid[y+dy][x+dx])n++; ng[y][x]=n>=5; } grid=ng; }
  g.walls=[]; g.cave=grid.map(r=>r.map(v=>v?'1':'0').join('')); g.floors=runsFromGrid(grid,W,H,'cave');
  const cells=[]; for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grid[y][x])cells.push([x+.5,y+.5]);
  const edgeDist=(x,y)=>{ let d=9; for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){ const gx=Math.floor(x)+dx,gy=Math.floor(y)+dy; if(!(gx>=0&&gy>=0&&gx<W&&gy<H&&grid[gy][gx]))d=Math.min(d,Math.hypot(dx,dy)); } return d; };
  g.patches=[]; for(let i=0;i<3;i++){ const c=pick(cells); addPatch(m,'rubble',c[0],c[1],rnd(1.2,2),rnd(1,1.6)); } for(let i=0;i<ri(2,3);i++){ const c=pick(cells); addPatch(m,'mud',c[0],c[1],rnd(1.3,2.4),rnd(1,1.8)); }
  m.showDif=o.segnaDif!==false;
  const ns=Math.round(cells.length/22); for(let i=0;i<ns*6&&OBJS.filter(q=>q.type==='stalagmite').length<ns;i++){ const c=pick(cells); if(edgeDist(c[0],c[1])<1.5||!free(c[0],c[1],.8,.8))continue; addObj('stalagmite',c[0]+rnd(-.2,.2),c[1]+rnd(-.2,.2),0,{seed:ri(1,9999)}); occupy(c[0],c[1],.8); }
  for(let i=0;i<cells.length/10;i++){ const c=pick(cells); if(!free(c[0],c[1],.4,.7))continue; addObj('roccia',c[0]+rnd(-.3,.3),c[1]+rnd(-.3,.3),0,{r:rnd(8,15)}); occupy(c[0],c[1],.4); }
  if(o.falo){ const c=pick(cells); addObj('falo',c[0],c[1]); }
  if(o.tesoro!==false&&R()<.7){ const c=pick(cells); if(free(c[0],c[1],1,.8)){ addObj('scrigno_aperto',c[0],c[1],rnd(0,360)); addObj('tesoro',c[0]+.9,c[1],0,{s:.6}); } }
  if(o.lava){ g.cavePal={h:8,s:16}; lavaPits(m,cells.map(c=>[c[0],c[1]]).sort(()=>R()-.5).slice(0,40),Math.max(2,Math.round(cells.length/55))); }
  m.objects=OBJS; return m; }

const _generate=generate;
generate=function(p,keep){ if(p.kind==='building'){ const pr=PRESETS.building[p.preset]||{}; const t=pr.tipo; if(t==='dungeon'||t==='cripta')return genDungeon(p,t); if(t==='grotta')return genCave(p); if(t)return genHouseLike(p,t); } return _generate(p,keep); };
