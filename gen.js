/* Generatori di mappe (misure in quadretti) */
const PRESETS={
  outdoor:{radura:{n:'Radura',o:{sentiero:true,alberi:.5,cespugli:true,fiori:true,erba:'verde',fango:.2,erbaalta:true}},
    foresta:{n:'Foresta fitta',o:{sentiero:true,alberi:1,cespugli:true,fiori:false,massi:true,erba:'rigogliosa',fango:.4,erbaalta:true}},
    rovine:{n:'Rovine',o:{sentiero:true,alberi:.45,rovine:true,massi:true,cespugli:true,erba:'verde',fango:.15,ghiaia:true}},
    strada:{n:'Strada',o:{strada:true,alberi:.4,cespugli:true,carro:true,massi:true,erba:'secca',fango:.5}},
    vulcano:{n:'Vulcano e lava',o:{fiume:true,ponte:true,sentiero:true,alberi:.12,massi:true,erba:'vulcano',fango:.25}},
  riva:{n:'Riva del lago',o:{lago:true,sentiero:true,alberi:.45,cespugli:true,fiori:true,massi:true,erba:'verde',fango:.4,sabbia:true}},
    accampamento:{n:'Accampamento',o:{falo:true,carro:true,sentiero:true,alberi:.5,cespugli:true,casse:true,erba:'verde',fango:.1}}},
  building:{locanda:{n:'Locanda',stanze:5},casa:{n:'Casa',stanze:3,muri:'intonaco'}}
};
let OCC=[]; let OBJS=[]; let UID=1;
const free=(x,y,r,k=1)=>OCC.every(c=>Math.hypot(c[0]-x,c[1]-y)>(c[2]+r)*k);
const occupy=(x,y,r)=>OCC.push([x,y,r]);
function addObj(type,x,y,rot=0,extra={}){ const o=Object.assign({id:UID++,type,x:+x.toFixed(3),y:+y.toFixed(3),rot,s:1,seed:ri(1,1e6)},extra); OBJS.push(o); return o; }
function freeSpot(w,h,r,tries=200,margin=2,k=1){ for(let i=0;i<tries;i++){ const x=rnd(margin,w-margin),y=rnd(margin,h-margin); if(free(x,y,r,k))return [x,y]; } return null; }
function occupyPoly(poly,r){ for(let i=0;i<poly.length;i+=3)occupy(poly[i][0]/S,poly[i][1]/S,r); }

function addPatch(m,kind,cx,cy,rx,ry){ m.ground.patches.push({kind,cx:+cx.toFixed(2),cy:+cy.toFixed(2),rx:+rx.toFixed(2),ry:+ry.toFixed(2),rot:+rnd(0,TAU).toFixed(2),seed:ri(1,1e6)}); }
function genPatches(m,o,W,H){ const g=m.ground; g.patches=[]; const rp=()=>[rnd(1,W-1),rnd(1,H-1)];
  const nearW=()=>{ if(!g.water.length)return null; const f=pick(g.water); const pts=f.kind==='river'?smooth(f.pts):f.pts.map(p=>[p[0]*S,p[1]*S]); const p=pts[ri(0,pts.length-1)]; const a=rnd(0,TAU),d=rnd(1.2,2.6); return [p[0]/S+Math.cos(a)*d,p[1]/S+Math.sin(a)*d]; };
  const nm=Math.round((o.fango||0)*7); for(let i=0;i<nm;i++){ const p=(R()<.55&&nearW())||rp(); addPatch(m,'mud',p[0],p[1],rnd(1.2,3.6),rnd(.9,2.4)); }
  if(o.strada&&g.trails[0]&&nm){ const poly=smooth(g.trails[0].pts); for(let i=0;i<Math.min(6,nm+2);i++){ const p=poly[ri(0,poly.length-1)]; addPatch(m,'mud',p[0]/S+rnd(-.6,.6),p[1]/S+rnd(-.6,.6),rnd(.9,1.7),rnd(.6,1.1)); } }
  if(o.erbaalta)for(let i=ri(3,5);i>0;i--){ const p=rp(); addPatch(m,'tall',p[0],p[1],rnd(1.6,3.6),rnd(1.2,2.6)); }
  if(o.ghiaia)for(let i=ri(2,3);i>0;i--){ const p=rp(); addPatch(m,'rubble',p[0],p[1],rnd(1.2,2.4),rnd(1,1.8)); }
  if(['verde','rigogliosa'].includes(o.erba||'verde'))for(let i=ri(1,3);i>0;i--){ const p=rp(); addPatch(m,'dry',p[0],p[1],rnd(2.5,5),rnd(1.8,3.4)); }
  if(o.sabbia){ for(const f of g.water){ if(f.kind!=='lake')continue; for(let i=0;i<f.pts.length;i+=5){ if(R()<.7)addPatch(m,'sand',f.pts[i][0]+rnd(-.5,.5),f.pts[i][1]+rnd(-.5,.5),rnd(1.1,1.9),rnd(.8,1.4)); } } }
  if(o.erba==='autunno'||o.autunno)for(let i=ri(4,6);i>0;i--){ const p=rp(); addPatch(m,'leaves',p[0],p[1],rnd(3,6),rnd(2.4,4.4)); } }
function newMap(p,name){ return {id:'m'+Date.now().toString(36)+Math.floor(Math.random()*1e4),name,kind:p.kind,w:p.w,h:p.h,seed:p.seed,light:p.light||'day',opts:p.opts||{},preset:p.preset,ground:{water:[],trails:[],floors:[],walls:[]},objects:[]}; }

function genOutdoor(p,keepWater){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'outdoor'},p.name||'Mappa'); const g=m.ground; m.showDif=o.segnaDif!==false;
  const horiz=R()<.5; // il fiume scorre da un lato all'altro
  let bridgePt=null,bridgeAng=0;
  const wantRiver=o.fiume;
  if(keepWater&&keepWater.length){ g.water=JSON.parse(JSON.stringify(keepWater)); }
  else if(wantRiver){
    const pts=[]; const n=7; for(let i=0;i<n;i++){ const t=-.05+1.1*i/(n-1); const dev=(i===0||i===n-1)?0:rnd(-.09,.09);
      pts.push(horiz?[t*W,H*(.5+dev)+rnd(-1,1)]:[W*(.5+dev)+rnd(-1,1),t*H]); }
    g.water.push({kind:'river',pts:pts.map(a=>[+a[0].toFixed(2),+a[1].toFixed(2)]),w:rnd(120,150)});
  }
  if(o.lago&&!g.water.some(f=>f.kind==='lake')){
    const cx=W*rnd(.3,.7),cy=H*rnd(.25,.45),rx=W*rnd(.2,.28),ry=H*rnd(.16,.22),pts=[]; for(let i=0;i<44;i++){ const a=i/44*TAU,q=1+(fbm(Math.cos(a)*1.3+3,Math.sin(a)*1.3+3,3)-.5)*.7; pts.push([+(cx+Math.cos(a)*rx*q).toFixed(2),+(cy+Math.sin(a)*ry*q).toFixed(2)]); }
    g.water.push({kind:'lake',pts});
  }
  for(const f of g.water){ if(f.kind==='river'){ const poly=smooth(f.pts); for(let i=0;i<poly.length;i+=4)occupy(poly[i][0]/S,poly[i][1]/S,f.w/2/S+.9); const mid=Math.floor(poly.length*.5); const a=poly[mid-2],b=poly[mid+2]; bridgePt=[poly[mid][0]/S,poly[mid][1]/S]; bridgeAng=Math.atan2(b[1]-a[1],b[0]-a[0]); bridgeAng=bridgeAng+Math.PI/2; m._rw=f.w; }
    else { const xs=f.pts.map(a=>a[0]),ys=f.pts.map(a=>a[1]); for(let x=Math.min(...xs)-1;x<=Math.max(...xs)+1;x+=1.2)for(let y=Math.min(...ys)-1;y<=Math.max(...ys)+1;y+=1.2){ if(inPoly(f.pts,x,y)||distToPoly(f.pts,x,y)<1.6)occupy(x,y,1.0); } } }
  // sentiero / strada
  if(o.sentiero||o.strada){ const wd=o.strada?96:rnd(56,68); let pts=[];
    if(bridgePt&&o.fiume){ const nx=Math.cos(bridgeAng),ny=Math.sin(bridgeAng),tx=-ny,ty=nx;
      for(const t of [-32,-15,-7,-2,0,2,7,15,32]){ const j=Math.abs(t)<3?0:rnd(-2.5,2.5)*Math.min(1,Math.abs(t)/10); pts.push([bridgePt[0]+nx*t+tx*j,bridgePt[1]+ny*t+ty*j]); } }
    else { const h2=o.strada?horiz:!horiz; const n=6; for(let i=0;i<n;i++){ const t=-.08+1.16*i/(n-1); const dev=(i===0||i===n-1)?rnd(-.08,.08):rnd(-.16,.16); pts.push(h2?[t*W,H*(.5+dev)]:[W*(.5+dev),t*H]); } }
    pts=pts.map(a=>[+a[0].toFixed(2),+a[1].toFixed(2)]); g.trails.push({pts,w:wd});
    const poly=smooth(pts); for(let i=0;i<poly.length;i+=3)occupy(poly[i][0]/S,poly[i][1]/S,wd/2/S+.55); }
  if(bridgePt&&o.fiume&&(o.ponte!==false)){ addObj('ponte',bridgePt[0],bridgePt[1],bridgeAng*180/Math.PI,{len:(m._rw||130)+110,wid:60}); }
  delete m._rw;
  genPatches(m,o,W,H);
  // rovine
  if(o.rovine){ const sp=freeSpot(W,H,5.2,300,6.5); if(sp){ const rw=ri(7,9),rh=ri(5,6),x0=Math.round(sp[0]-rw/2),y0=Math.round(sp[1]-rh/2); occupy(x0+rw/2,y0+rh/2,5.5); const rmat=R()<.65?'pietra':'mattoni';
      const segs=[]; for(let x=0;x<rw;x++){ segs.push([x0+x,y0,x0+x+1,y0]); segs.push([x0+x,y0+rh,x0+x+1,y0+rh]); } for(let y=0;y<rh;y++){ segs.push([x0,y0+y,x0,y0+y+1]); segs.push([x0+rw,y0+y,x0+rw,y0+y+1]); }
      const gap=ri(1,rw-2); let nb=0; segs.forEach(s=>{ const keep=R()<.6&&!(s[1]===y0+rh&&s[0]===x0+gap); if(keep)g.walls.push([...s,rmat]); else if(nb<7&&R()<.55){ nb++; addObj('macerie',(s[0]+s[2])/2+rnd(-.3,.3),(s[1]+s[3])/2+rnd(-.3,.3),rnd(0,360),{s:rnd(.7,1.1)}); } });
      for(let x=1;x<rw;x++)for(let y=1;y<rh;y++){ if(R()<.55)g.floors.push({x:x0+x-1,y:y0+y-1,w:1,h:1,kind:'lastre'}); }
      for(const [cx2,cy2] of [[x0,y0],[x0+rw,y0],[x0,y0+rh],[x0+rw,y0+rh]]){ if(R()<.6)addObj('colonna',cx2+rnd(-.2,.2),cy2+rnd(-.2,.2),0); }
      addObj('colonna_caduta',x0+rw/2+rnd(-2,2),y0+rh/2+rnd(-1,1),rnd(0,180));
      if(!g.patches.some(p=>p.kind==='rubble'))addPatch(m,'rubble',x0+rw/2,y0+rh/2,rw/2+1.4,rh/2+1.2);
      for(let i=0;i<7;i++)addObj('roccia',x0+rnd(-.5,rw+.5),y0+rnd(-.5,rh+.5),0,{r:rnd(9,17),moss:true}); } }
  if(o.pozzo){ const s=freeSpot(W,H,1.1,200,3); if(s){ addPatch(m,'dirt',s[0],s[1],1.9,1.7); addObj('pozzo',s[0],s[1],0); occupy(s[0],s[1],1.1); } }
  if(o.falo){ const s=freeSpot(W,H,2.2,200,5); if(s){ addPatch(m,'dirt',s[0]+.3,s[1]+.2,3.6,3.0); addObj('falo',s[0],s[1]); occupy(s[0],s[1],2); for(let i=0;i<3;i++){ const a=i*TAU/3+rnd(-.4,.4); addObj('tronco',s[0]+Math.cos(a)*1.65,s[1]+Math.sin(a)*1.65,a*180/Math.PI+90+rnd(-15,15)); } if(o.casse){ addObj('cassa',s[0]+2.8,s[1]-1.5,rnd(0,90)); addObj('botte',s[0]+3.4,s[1]-.6,0); addObj('cassa',s[0]+3.1,s[1]-2.4,rnd(0,90),{s:.8}); } } }
  if(o.carro){ const s=freeSpot(W,H,2.0,300,4); if(s){ addObj('carro',s[0],s[1],rnd(0,360)); occupy(s[0],s[1],2.0); } }
  // vegetazione
  const pals=(o.autunno||o.erba==='autunno')?['giallo','arancio','rosso','giallo','chiaro']:['verde','verde','verde','chiaro'];
  const dens=o.alberi==null?.5:o.alberi; let N=Math.round(W*H*(.006+.062*dens)*(o.preset==='foresta'?1.2:1)); const clearing=o.preset==='foresta'?[W/2,H/2,4.2]:null; if(clearing)occupy(...clearing);
  for(let i=0;i<N*4&&N>0;i++){ const r=rnd(.95,1.35),x=rnd(-.2,W+.2),y=rnd(-.2,H+.2); if(!free(x,y,r,.62))continue; addObj('albero',x,y,rnd(0,360),{r:r*50,pal:pick(pals)}); occupy(x,y,r); N--; }
  if(o.cespugli!==false&&(o.cespugli||o.fiori)){ let nb=Math.round(W*H*.011); for(let i=0;i<nb*5&&nb>0;i++){ const r=rnd(.45,.7),x=rnd(.3,W-.3),y=rnd(.3,H-.3); if(!free(x,y,r,.55))continue; addObj('cespuglio',x,y,0,{r:r*46,fiori:!!o.fiori&&R()<.45}); occupy(x,y,r*.8); nb--; } }
  if(o.massi){ let nr=Math.round(W*H*.009); for(let i=0;i<nr*5&&nr>0;i++){ const r=rnd(.25,.55),x=rnd(.3,W-.3),y=rnd(.3,H-.3); if(!free(x,y,r,.6))continue; addObj('roccia',x,y,0,{r:r*38,moss:R()<.4}); occupy(x,y,r*.7); nr--; } }
  m.objects=OBJS; return m; }

/* ---- edifici ---- */
function genBuilding(p){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'building'},p.name||'Mappa'); const g=m.ground;
  const loc=p.preset!=='casa'; const bw=Math.min(W-6,loc?Math.max(16,W-8):Math.max(12,W-9)),bh=Math.min(H-7,loc?Math.max(11,H-9):Math.max(9,H-9));
  const bx=Math.round((W-bw)/2),by=Math.max(2,Math.round((H-bh-4)/2));
  let rects=[{x:bx,y:by,w:bw,h:bh}]; const splits=[]; const nTarget=Math.max(1,o.stanze||(loc?5:3)); const MIN=4;
  while(rects.length<nTarget){ const cand=rects.filter(r=>r.w>=MIN*2||r.h>=MIN*2).sort((a,b)=>b.w*b.h-a.w*a.h)[0]; if(!cand)break;
    let vert=cand.w>cand.h*1.2?true:cand.h>cand.w*1.2?false:R()<.5; if(vert&&cand.w<MIN*2)vert=false; if(!vert&&cand.h<MIN*2)vert=true;
    const size=vert?cand.w:cand.h; const pos=ri(MIN,size-MIN); let a,b; if(vert){ a={x:cand.x,y:cand.y,w:pos,h:cand.h}; b={x:cand.x+pos,y:cand.y,w:cand.w-pos,h:cand.h}; splits.push({vert:true,at:cand.x+pos,from:cand.y,len:cand.h}); } else { a={x:cand.x,y:cand.y,w:cand.w,h:pos}; b={x:cand.x,y:cand.y+pos,w:cand.w,h:cand.h-pos}; splits.push({vert:false,at:cand.y+pos,from:cand.x,len:cand.w}); }
    rects.splice(rects.indexOf(cand),1,a,b); }
  const walls=new Set(); const doors=[]; const key=s=>s.join(',');
  const outM=MAT[o.muri]?o.muri:'pietra'; const inM=['legno','mattoni','intonaco','pietra','pietra_sottile'].includes(outM)?outM:'pietra';
  const line=(vert,at,from,len,doorCells,mat)=>{ for(let i=0;i<len;i++){ if(doorCells.includes(i))continue; walls.add(key(vert?[at,from+i,at,from+i+1,mat]:[from+i,at,from+i+1,at,mat])); } };
  // contorno
  const big=outM==='pietra_spessa'; const dw=big?2:1; const fd=ri(2,bw-2-dw); const nd=loc&&R()<.6?ri(2,bw-3):-1;
  line(false,by,bx,bw,nd>=0?[nd]:[],outM); line(false,by+bh,bx,bw,big?[fd,fd+1]:[fd],outM); line(true,bx,by,bh,[],outM); line(true,bx+bw,by,bh,[],outM);
  doors.push({x:bx+fd+dw/2,y:by+bh,rot:0,type:big?'portone':'porta',len:big?92:44,T:MAT[outM].T-2}); if(nd>=0)doors.push({x:bx+nd+.5,y:by,rot:0,type:big?'porta_ferro':'porta',len:44,T:MAT[outM].T-2});
  for(const s of splits){ const dbl=s.len>=7&&R()<.2; const dc=ri(1,s.len-(dbl?3:2)); line(s.vert,s.at,s.from,s.len,dbl?[dc,dc+1]:[dc],inM); const t=dbl?'porta_doppia':(R()<.12?'porta_ferro':'porta'); const off=dbl?1:.5; doors.push(Object.assign(s.vert?{x:s.at,y:s.from+dc+off,rot:90}:{x:s.from+dc+off,y:s.at,rot:0},{type:t,len:dbl?92:44,T:MAT[inM].T-2})); }
  g.walls=[...walls].map(parseSeg);
  doors.forEach(d=>{ addObj(d.type,d.x,d.y,d.rot,{len:d.len,T:d.T}); occupy(d.x,d.y,d.len>60?1.4:.95); });
  // stanze
  const rooms=rects.map(r=>({...r,area:r.w*r.h})).sort((a,b)=>b.area-a.area);
  rooms.forEach((r,i)=>{ r.type=i===0?'sala':i===1?'cucina':(i===rooms.length-1&&rooms.length>3&&loc)?'dispensa':'camera'; if(!loc&&i===0)r.type='sala'; });
  if(rooms.length===1)rooms[0].type='sala';
  const pav=o.pavimento||'auto'; for(const r of rooms){ let kind=(r.type==='cucina'||r.type==='dispensa')?'lastre':'wood'; if(outM==='legno'&&r.type==='dispensa'&&pav==='auto')kind='dirt'; kind=pavKind(pav,kind); g.floors.push({x:r.x,y:r.y,w:r.w,h:r.h,kind,dir:R()<.5?'v':'h'}); }
  const inRoom=(r,x,y,m2)=>x>r.x+m2&&x<r.x+r.w-m2&&y>r.y+m2&&y<r.y+r.h-m2;
  const tryPlace=(r,type,rad,extra={},opt={})=>{ for(let i=0;i<80;i++){ let x,y,rot=opt.rot||0; const mg=opt.wall?0:.8;
      if(opt.wall){ const side=opt.side||ri(0,3); const d=opt.d||rad+.3; if(side===0){x=rnd(r.x+rad+.4,r.x+r.w-rad-.4);y=r.y+d;rot=0;} else if(side===1){x=rnd(r.x+rad+.4,r.x+r.w-rad-.4);y=r.y+r.h-d;rot=180;} else if(side===2){y=rnd(r.y+rad+.4,r.y+r.h-rad-.4);x=r.x+d;rot=270;} else {y=rnd(r.y+rad+.4,r.y+r.h-rad-.4);x=r.x+r.w-d;rot=90;} if(opt.noRot)rot=opt.rot||0; }
      else { x=rnd(r.x+rad+mg,r.x+r.w-rad-mg); y=rnd(r.y+rad+mg,r.y+r.h-rad-mg); }
      if(!free(x,y,rad,opt.k||.9))continue; const ob=addObj(type,x,y,rot+(opt.jit?rnd(-opt.jit,opt.jit):0),extra); occupy(x,y,rad); return ob; } return null; };
  for(const r of rooms){
    const cx=r.x+r.w/2,cy=r.y+r.h/2;
    if(r.type==='sala'){
      if(loc||true){ const fx=cx+rnd(-r.w*.2,r.w*.2); addObj('camino',fx,r.y+.62,0); occupy(fx,r.y+.9,1.6); }
      addObj('tappeto',cx,cy+.3,R()<.5?0:90,{s:rnd(1.05,1.25)});
      const nl=Math.max(1,Math.floor(r.area/55)), nt=Math.floor(r.area/42);
      for(let i=0;i<nl;i++)tryPlace(r,'tavolo_lungo',2.2,{len:3},{rot:R()<.5?0:90,k:.8});
      for(let i=0;i<nt;i++)tryPlace(r,'tavolo_tondo',1.4,{},{k:.85});
      for(let i=0;i<Math.floor(r.area/22);i++)tryPlace(r,'botte',.6,{},{wall:true,noRot:true,k:.9});
      tryPlace(r,'scaffale',1.4,{},{wall:true,side:0,d:.55,k:.7});
    } else if(r.type==='cucina'){
      addObj('camino',r.x+r.w*rnd(.3,.7),r.y+.62,0);
      tryPlace(r,'tavolo_lungo',2.2,{len:3,chairs:false},{rot:R()<.5?0:90,k:.8});
      for(let i=0;i<2;i++)tryPlace(r,'scaffale',1.4,{},{wall:true,side:ri(1,3),d:.55,k:.7});
      for(let i=0;i<Math.floor(r.area/14);i++)tryPlace(r,R()<.5?'botte':'cassa',.6,{},{wall:true,noRot:true});
    } else if(r.type==='dispensa'){
      for(let i=0;i<2;i++)tryPlace(r,'scaffale',1.4,{},{wall:true,side:ri(0,3),d:.55,k:.7});
      for(let i=0;i<2;i++)tryPlace(r,'sacchi',1.1,{},{wall:true,noRot:true,k:.8});
      for(let i=0;i<Math.floor(r.area/7);i++)tryPlace(r,R()<.5?'botte':R()<.5?'barile':'cassa',.65,{},{wall:true,noRot:true,k:.8});
    } else {
      const nb=r.area>40?2:1; for(let i=0;i<nb;i++){ const b=tryPlace(r,'letto',1.2,{pal:pick(['rosso','verde','grigio','blu'])},{wall:true,side:0,d:1.25,k:.7,noRot:true}); }
      tryPlace(r,'baule',.8,{},{wall:true,k:.8}); addObj('tappeto',cx,cy+.6,0,{s:.8});
      if(r.area>34)tryPlace(r,'tavolo_tondo',1.0,{s:.6},{k:.8}); }
    // torce
    const nT=r.area>60?3:2; for(let i=0;i<nT;i++){ for(let t=0;t<30;t++){ const side=ri(0,3); let x,y; if(side===0){x=rnd(r.x+1,r.x+r.w-1);y=r.y+.3;} else if(side===1){x=rnd(r.x+1,r.x+r.w-1);y=r.y+r.h-.3;} else if(side===2){y=rnd(r.y+1,r.y+r.h-1);x=r.x+.3;} else {y=rnd(r.y+1,r.y+r.h-1);x=r.x+r.w-.3;}
        if(OBJS.some(q=>q.type==='torcia'&&Math.hypot(q.x-x,q.y-y)<3.2)||OBJS.some(q=>(q.type==='porta')&&Math.hypot(q.x-x,q.y-y)<1.1))continue; addObj('torcia',x,y,0); break; } } }
  // ingresso + esterno
  addObj('scalini',bx+fd+dw/2,by+bh+(dw>1?1.35:1.0),90,{len:dw>1?2:1});
  occupy(bx+fd+dw/2,by+bh+1.2,1.2);
  const tx=bx+fd+dw/2; g.trails.push({pts:[[tx,by+bh+.9],[tx+rnd(-1.5,1.5),by+bh+3],[tx+rnd(-3,3),H-1.5],[tx+rnd(-3,3),H+3]],w:64});
  const poly=smooth(g.trails[0].pts); for(let i=0;i<poly.length;i+=3)occupy(poly[i][0]/S,poly[i][1]/S,1.6);
  for(let x=bx-.7;x<=bx+bw+.7;x+=1.2)for(let y=by-.7;y<=by+bh+.7;y+=1.2)occupy(x,y,1.1);
  if(o.pozzo){ const s=freeSpot(W,H,1.2,200,2); if(s){ addObj('pozzo',s[0],s[1]); occupy(s[0],s[1],1.2); } }
  if(o.falo){ const s=freeSpot(W,H,2.2,200,3); if(s){ addObj('falo',s[0],s[1]); occupy(s[0],s[1],2); } }
  if(o.carro){ const s=freeSpot(W,H,2,200,3); if(s){ addObj('carro',s[0],s[1],rnd(0,360)); occupy(s[0],s[1],2); } }
  const pals=o.autunno?['giallo','arancio','rosso','giallo']:['verde','verde','chiaro'];
  const dens=o.alberi==null?.4:o.alberi; let N=Math.round(W*H*(.004+.05*dens));
  for(let i=0;i<N*5&&N>0;i++){ const r=rnd(.95,1.35),x=rnd(-.2,W+.2),y=rnd(-.2,H+.2); if(!free(x,y,r,.62))continue; addObj('albero',x,y,rnd(0,360),{r:r*50,pal:pick(pals)}); occupy(x,y,r); N--; }
  if(o.cespugli!==false){ let nb=Math.round(W*H*.008); for(let i=0;i<nb*5&&nb>0;i++){ const r=rnd(.45,.65),x=rnd(.3,W-.3),y=rnd(.3,H-.3); if(!free(x,y,r,.55))continue; addObj('cespuglio',x,y,0,{r:r*46,fiori:!!o.fiori&&R()<.4}); occupy(x,y,r*.8); nb--; } }
  m.objects=OBJS; return m; }

function generate(p,keepWater){ return p.kind==='building'?genBuilding(p):genOutdoor(p,keepWater); }
