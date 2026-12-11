/* Rendering della mappa completa */
const AMB={day:[250,244,232],night:[98,112,158],torch:[88,82,104]};
function mergeWalls(unit){
  const H={},V={}; for(const s of unit){ const m=s[4]||'pietra'; if(s[1]===s[3]){ const k=s[1]+'|'+m; (H[k]=H[k]||[]).push(Math.min(s[0],s[2])); } else { const k=s[0]+'|'+m; (V[k]=V[k]||[]).push(Math.min(s[1],s[3])); } }
  const out=[];
  for(const k in H){ const [y,m]=k.split('|'); const a=[...new Set(H[k])].sort((p,q)=>p-q); let st=a[0],pv=a[0]; for(let i=1;i<=a.length;i++){ if(i===a.length||a[i]!==pv+1){ out.push([st,+y,pv+1,+y,m]); st=a[i]; } pv=a[i]; } }
  for(const k in V){ const [x,m]=k.split('|'); const a=[...new Set(V[k])].sort((p,q)=>p-q); let st=a[0],pv=a[0]; for(let i=1;i<=a.length;i++){ if(i===a.length||a[i]!==pv+1){ out.push([+x,st,+x,pv+1,m]); st=a[i]; } pv=a[i]; } }
  return out; }
// ---- griglia: il muro sta fuori dai quadretti (il primo quadretto parte dal bordo interno del muro) ----
function wallShiftOf(cells,hor,line,idx){ // line: coordinata intera della linea, idx: cella lungo la linea
  const a=hor?cells.has((line-1)*1000+idx):cells.has(idx*1000+(line-1)), b=hor?cells.has(line*1000+idx):cells.has(idx*1000+line);
  return a&&!b?1:(b&&!a?-1:0); }
function shiftedWalls(map){ const unit=map.ground.walls||[]; if(!unit.length)return []; const cells=floorCells(map);
  const V=new Map(); const addV=(x,y,dir,sh)=>{ const k=x+','+y; let e=V.get(k); if(!e){ e={h:[],v:[]}; V.set(k,e); } e[dir].push(sh); };
  const su=[];
  for(const s of unit){ const m=MAT[s[4]]?s[4]:'pietra',T=MAT[m].T/2/S; if(s[1]===s[3]){ const i=Math.min(s[0],s[2]); const sh=cells.size?wallShiftOf(cells,true,s[1],i):0; addV(s[0],s[1],'h',sh); addV(s[2],s[3],'h',sh); su.push([s[0],s[1]+sh*T,s[2],s[3]+sh*T,m]); } else { const j=Math.min(s[1],s[3]); const sh=cells.size?wallShiftOf(cells,false,s[0],j):0; addV(s[0],s[1],'v',sh); addV(s[2],s[3],'v',sh); su.push([s[0]+sh*T,s[1],s[2]+sh*T,s[3],m]); } }
  const out=mergeWalls(su);
  for(const w of out){ const Th=MAT[w[4]].T/2/S; const hor=w[1]===w[3]; const pil=[],J=[false,false];
    if(hor){ const Y=Math.round(w[1]),xa=Math.min(w[0],w[2]),xb=Math.max(w[0],w[2]); const yc=w[1];
      const ends=[[xa,-1],[xb,1]]; let a=xa,b=xb; ends.forEach(([x,side],idx)=>{ const e=V.get(x+','+Y); if(!e||!e.v.length)return; let ext=0; for(const sh of e.v)ext=Math.max(ext,side<0?Th*(1-sh):Th*(1+sh)); J[idx]=true; if(side<0)a=x-ext; else b=x+ext; pil.push([x+e.v[0]*Th,yc]); });
      w[0]=a; w[2]=b; }
    else { const X=Math.round(w[0]),ya=Math.min(w[1],w[3]),yb=Math.max(w[1],w[3]); const xc=w[0];
      const ends=[[ya,-1],[yb,1]]; let a=ya,b=yb; ends.forEach(([y,side],idx)=>{ const e=V.get(X+','+y); if(!e||!e.h.length)return; let ext=0; for(const sh of e.h)ext=Math.max(ext,side<0?Th*(1-sh):Th*(1+sh)); J[idx]=true; if(side<0)a=y-ext; else b=y+ext; pil.push([xc,y+e.h[0]*Th]); });
      w[1]=a; w[3]=b; }
    w[5]=pil; w[6]=J; }
  return out; }
function doorShift(map,o){ if(!DOORT.test(o.type))return [0,0]; const cells=map._fc||(map._fc=floorCells(map)); if(!cells.size)return [0,0]; const hor=(((o.rot||0)%180)+180)%180<45||((o.rot||0)%180)>135; const T=((o.T||19)+2)/2/S;
  if(hor){ const Y=Math.round(o.y); if(Math.abs(o.y-Y)>.01)return [0,0]; const sh=wallShiftOf(cells,true,Y,Math.floor(o.x)); return [0,sh*T]; }
  const X=Math.round(o.x); if(Math.abs(o.x-X)>.01)return [0,0]; const sh=wallShiftOf(cells,false,X,Math.floor(o.y)); return [sh*T,0]; }
function lakePoly(f){ return f.pts.map(p=>[p[0]*S,p[1]*S]); }
function waterFeats(map){ return (map.ground.water||[]).map(f=>f.kind==='river'?{kind:'river',poly:smooth(f.pts),w:f.w}:{kind:'lake',poly:lakePoly(f)}); }
// strato sotto (erba, acqua, sentieri, pavimenti, griglia)
async function renderUnder(map,k,prog){ await FONTS_READY;
  K=k; WEAR=wearOf(map); initTextures(); GL.shadows=true; R=mulberry(map.seed||1); SNOWENV=!!(map.opts&&map.opts.erba==='neve'); LAVAENV=!!(map.opts&&map.opts.erba==='vulcano');
  const W=map.w*S,H=map.h*S; const cv=newCanvas(W,H),c=ctxOf(cv);
  drawBase(c,W,H,(map.opts&&map.opts.erba)||'verde'); if(prog)prog(.12); await tick();
  const dsq=drawPatches(c,W,H,map.ground.patches||[]); if(prog)prog(.2); await tick();
  drawTrails(c,W,H,(map.ground.trails||[]).map(t=>({poly:smooth(t.pts),w:t.w}))); if(prog)prog(.35); await tick();
  const wf=waterFeats(map); drawWater(c,W,H,wf,map.opts&&map.opts.palude); if(prog)prog(.5); await tick();
  const fl=effFloors(map); drawFloors(c,W,H,fl); map._sw=shiftedWalls(map); drawRidges(c,W,H,map.ground.ridges); if(prog)prog(.62); await tick();
  const er=(map.opts&&map.opts.erba)||'verde'; const gcol=er==='vulcano'?'rgba(255,170,110,.16)':er==='neve'?'rgba(40,60,90,.35)':(er==='nero'||er==='grigio')?'rgba(0,0,0,.34)':'rgba(0,0,0,.30)'; const gc2=map.ground.cave?'rgba(0,0,0,.5)':'rgba(0,0,0,.42)';
  if(er==='nero'||er==='grigio'||er==='bianco'){ c.save(); c.beginPath(); for(const f of fl)c.rect(f.x*S,f.y*S,f.w*S,f.h*S); c.clip(); drawGrid(c,W,H,gc2); c.restore(); } else if(map.kind==='building')drawGrid(c,W,H,gcol); else gridOut(c,W,H);
  if(map.ground.cave)drawCaveRock(c,W,H,map);
  cv._dsq=dsq; return cv; }
const wearOf=m=>+((m.opts&&m.opts.usura)??1);
function drawWallsOn(c,map){ WEAR=wearOf(map); const W=map.w*S,H=map.h*S; drawWallsAll(c,shiftedWalls(map),W,H); }
function lightsOf(map){ const L=[]; for(const o of map.objects){ const d=OBJ[o.type]; if(d&&d.light)L.push({x:o.x*S,y:o.y*S,r:d.light.r*S,a:d.light.a,col:d.light.col}); } return L; }
function drawObjects(c,map,k,sel){ map._fc=null; WEAR=wearOf(map);
  const objs=[...map.objects].sort((a,b)=>(OBJ[a.type].z-OBJ[b.type].z)||(a.y-b.y));
  for(const o of objs){ const d=OBJ[o.type]; if(!d)continue; const sp=getSprite(o,k,false);
    const ds=doorShift(map,o); c.save(); c.translate((o.x+ds[0])*S,(o.y+ds[1])*S); c.rotate((o.rot||0)*Math.PI/180); c.scale(o.s||1,o.s||1);
    if(d.under){ R=mulberry(1); d.under(c,o); }
    if(d.sh&&GL.shadows){ c.shadowColor=`rgba(0,0,0,${d.sh[1]})`; c.shadowBlur=d.sh[0]*k; c.shadowOffsetX=d.sh[2]*k; c.shadowOffsetY=d.sh[3]*k; }
    c.drawImage(sp.cv,-sp.ex,-sp.ey,sp.ex*2,sp.ey*2); c.restore(); } }
function lightPass(c,map,mode){
  const W=map.w*S,H=map.h*S; const lights=(mode==='day')?[]:lightsOf(map);
  applyLighting(c,W,H,{ambient:(SNOWENV&&mode==='day')?[204,222,250]:(LAVAENV&&mode==='day')?[236,176,140]:AMB[mode],lights,vig:mode==='day'?.2:.36,gradient:mode==='day'?['rgba(40,30,10,.12)','rgba(0,0,0,0)']:null}); }
// rendering completo (stampa / anteprima)
async function renderMap(map,k,o={}){
  const prog=o.prog; const under=o.under||await renderUnder(map,k,prog);
  K=k; initTextures(); GL.shadows=true;
  const W=map.w*S,H=map.h*S; const cv=newCanvas(W,H),c=ctxOf(cv); c.drawImage(under,0,0,W,H);
  softOutlines(c); drawWallsOn(c,map); if(prog)prog(.75); await tick();
  drawObjects(c,map,k); if(map.showDif)drawDifficult(c,map,under); if(prog)prog(.88); await tick();
  if(!o.noLight)lightPass(c,map,o.light||map.light||'day'); if(prog)prog(1);
  return cv; }
