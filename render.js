/* Rendering della mappa completa */
const AMB={day:[228,219,204],night:[98,112,158],torch:[88,82,104]};
function mergeWalls(unit){
  const H={},V={}; for(const s of unit){ const m=s[4]||'pietra'; if(s[1]===s[3]){ const k=s[1]+'|'+m; (H[k]=H[k]||[]).push(Math.min(s[0],s[2])); } else { const k=s[0]+'|'+m; (V[k]=V[k]||[]).push(Math.min(s[1],s[3])); } }
  const out=[];
  for(const k in H){ const [y,m]=k.split('|'); const a=[...new Set(H[k])].sort((p,q)=>p-q); let st=a[0],pv=a[0]; for(let i=1;i<=a.length;i++){ if(i===a.length||a[i]!==pv+1){ out.push([st,+y,pv+1,+y,m]); st=a[i]; } pv=a[i]; } }
  for(const k in V){ const [x,m]=k.split('|'); const a=[...new Set(V[k])].sort((p,q)=>p-q); let st=a[0],pv=a[0]; for(let i=1;i<=a.length;i++){ if(i===a.length||a[i]!==pv+1){ out.push([+x,st,+x,pv+1,m]); st=a[i]; } pv=a[i]; } }
  return out; }
function lakePoly(f){ return f.pts.map(p=>[p[0]*S,p[1]*S]); }
function waterFeats(map){ return (map.ground.water||[]).map(f=>f.kind==='river'?{kind:'river',poly:smooth(f.pts),w:f.w}:{kind:'lake',poly:lakePoly(f)}); }
// strato sotto (erba, acqua, sentieri, pavimenti, griglia)
async function renderUnder(map,k,prog){ await FONTS_READY;
  K=k; initTextures(); GL.shadows=true; R=mulberry(map.seed||1); SNOWENV=!!(map.opts&&map.opts.erba==='neve'); LAVAENV=!!(map.opts&&map.opts.erba==='vulcano');
  const W=map.w*S,H=map.h*S; const cv=newCanvas(W,H),c=ctxOf(cv);
  drawBase(c,W,H,(map.opts&&map.opts.erba)||'verde'); if(prog)prog(.12); await tick();
  const dsq=drawPatches(c,W,H,map.ground.patches||[]); if(prog)prog(.2); await tick();
  drawTrails(c,W,H,(map.ground.trails||[]).map(t=>({poly:smooth(t.pts),w:t.w}))); if(prog)prog(.35); await tick();
  const wf=waterFeats(map); drawWater(c,W,H,wf,map.opts&&map.opts.palude); if(prog)prog(.5); await tick();
  const fl=effFloors(map); drawFloors(c,W,H,fl); ageFloors(c,W,H,map,fl,map.ground.cave?.55:1); if(prog)prog(.62); await tick();
  const er=(map.opts&&map.opts.erba)||'verde'; const gcol=er==='vulcano'?'rgba(255,170,110,.16)':er==='neve'?'rgba(40,60,90,.35)':(er==='nero'||er==='grigio')?'rgba(0,0,0,.34)':'rgba(0,0,0,.30)'; const gc2=map.ground.cave?'rgba(0,0,0,.5)':'rgba(0,0,0,.42)';
  if(er==='nero'||er==='grigio'||er==='bianco'){ c.save(); c.beginPath(); for(const f of fl)c.rect(f.x*S,f.y*S,f.w*S,f.h*S); c.clip(); drawGrid(c,W,H,gc2); c.restore(); } else drawGrid(c,W,H,gcol);
  if(map.ground.cave)drawCaveRock(c,W,H,map);
  cv._dsq=dsq; return cv; }
function drawWallsOn(c,map){ const W=map.w*S,H=map.h*S; drawWallsAll(c,mergeWalls(map.ground.walls||[]),W,H); }
function lightsOf(map){ const L=[]; for(const o of map.objects){ const d=OBJ[o.type]; if(d&&d.light)L.push({x:o.x*S,y:o.y*S,r:d.light.r*S,a:d.light.a,col:d.light.col}); } return L; }
function drawObjects(c,map,k,sel){
  const objs=[...map.objects].sort((a,b)=>(OBJ[a.type].z-OBJ[b.type].z)||(a.y-b.y));
  for(const o of objs){ const d=OBJ[o.type]; if(!d)continue; const sp=getSprite(o,k,false);
    c.save(); c.translate(o.x*S,o.y*S); c.rotate((o.rot||0)*Math.PI/180); c.scale(o.s||1,o.s||1);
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
  drawWallsOn(c,map); if(prog)prog(.75); await tick();
  drawObjects(c,map,k); if(map.showDif)drawDifficult(c,map,under); if(prog)prog(.88); await tick();
  if(!o.noLight)lightPass(c,map,o.light||map.light||'day'); if(prog)prog(1);
  return cv; }
