/* Pavimenti a lastre (una lastra per quadretto), scelta per stanza, sfondo "vuoto" */
const FLOORKINDS=[['lastre','Lastre di pietra grigia'],['marmo','Marmo chiaro'],['rossa','Pietra rossa'],['umida','Pietra umida blu-verde'],['scacchi','Scacchiera'],['losanghe','Mosaico a losanghe'],['rilievi','Lastre con rilievi'],['basalto','Basalto scuro'],['wood','Assi di legno'],['dirt','Terra battuta'],['stone','Acciottolato']];
const SLABK=['lastre','marmo','rossa','umida','scacchi','losanghe','rilievi','basalto'];
const SLABP={lastre:{h:32,s:7,l:46,v:15,g:10},marmo:{h:40,s:5,l:77,v:8,g:7},rossa:{h:14,s:44,l:39,v:15,g:12},umida:{h:182,s:24,l:45,v:13,g:12},scacchi:{h:35,s:4,l:50,v:8,g:8},losanghe:{h:40,s:4,l:72,v:8,g:7},rilievi:{h:300,s:9,l:53,v:10,g:8},basalto:{h:225,s:6,l:23,v:8,g:7}};
function pavKind(pv,def){ if(!pv||pv==='auto')return def; if(pv==='assi')return 'wood'; if(pv==='terra')return 'dirt'; if(pv==='pietra')return 'lastre'; return pv; }
function slabFn(kind){ const P=SLABP[kind];
  return (x,y)=>{ const u=Math.floor(x/S),v=Math.floor(y/S),fx=x/S-u,fy=y/S-v,h=hash2(u*7+3,v*13+5),h2=hash2(u*5+11,v*3+7);
    const wb=(vnoise(x*.05,y*.05,207)-.5)*3.2, dl=Math.min(fx,fy)*S+wb,dr=Math.min(1-fx,1-fy)*S-wb,e=Math.min(dl,dr);
    let L=P.l+(h-.5)*P.v, hue=P.h+(h2-.5)*6, sat=P.s;
    if(kind==='scacchi'){ L=((u+v)&1)?25+(h-.5)*9:63+(h-.5)*9; }
    const n1=vnoise(x*.05,y*.05,201),n2=vnoise(x*.2,y*.2,202),n3=vnoise(x*.9,y*.9,203);
    L+=(n1-.5)*P.g*1.4+(n2-.5)*P.g*.8+(n3-.5)*5;
    const gr=vnoise(x*.018,y*.018,204); if(gr>.6)L-=(gr-.6)*34;
    if(kind==='umida'&&vnoise(x*.014,y*.014,205)>.6){ hue=96; sat=34; L-=3; }
    if(kind==='rossa'&&n1>.7)L+=6;
    let inner=false;
    if(kind==='marmo'||kind==='lastre'){ if(h>.62&&Math.abs(fx-.5)*S<.7)inner=true; else if(h<.18&&Math.abs(fy-.5)*S<.7)inner=true; }
    if(kind==='losanghe'){ const d=Math.abs(fx-.5)+Math.abs(fy-.5); if(d<.2){ hue=225; sat=42; L=52+(n2-.5)*8; } else if(Math.abs(d-.29)<.022)L*=.6; }
    if(kind==='rilievi'){ const r=Math.hypot(fx-.5,fy-.5); if(Math.abs(r-.3)<.028||Math.abs(r-.13)<.026)L*=.6; else if(r<.3&&r>.13){ const a=Math.atan2(fy-.5,fx-.5); if(Math.cos(a*4)>.55)L*=.78; } }
    const cr=Math.abs(vnoise(x*.05+h*9,y*.05,206)-.5); if(cr<.012&&h>.4)L*=.55;
    if(inner)L*=.5; if(e<2.4){ L*=.5+.5*sm(clamp(e/2.4)); } else if(e<4.6){ L*=(dl<dr)?1+.12*(1-(e-2.4)/2.2):1-.2*(1-(e-2.4)/2.2); }
    if(h<.08&&kind!=='scacchi')L*=.88;
    return hsl2rgb(hue,sat,L); }; }
// celle del pavimento (con le modifiche fatte stanza per stanza)
function floorCells(map){ const g=map.ground,cells=new Map();
  for(const f of g.floors||[]){ const x0=Math.round(f.x),y0=Math.round(f.y),w=Math.max(1,Math.round(f.w)),h=Math.max(1,Math.round(f.h)); for(let j=0;j<h;j++)for(let i=0;i<w;i++)cells.set((y0+j)*1000+x0+i,{kind:f.kind,dir:f.dir||'v'}); }
  for(const [x,y,k] of g.floorOv||[])cells.set(y*1000+x,{kind:k,dir:((x+y)&1)?'v':'h'});
  return cells; }
function effFloors(map){ const g=map.ground; if(!(g.floorOv&&g.floorOv.length))return g.floors||[]; const cells=floorCells(map); const out=[]; const keys=[...cells.keys()].sort((a,b)=>a-b); let open=new Map();
  const byRow=new Map(); for(const k of keys){ const y=Math.floor(k/1000),x=k%1000; (byRow.get(y)||byRow.set(y,[]).get(y)).push([x,cells.get(k)]); }
  const rows=[...byRow.keys()].sort((a,b)=>a-b);
  for(const y of rows){ const arr=byRow.get(y); const runs=[]; let i=0; while(i<arr.length){ let j=i; while(j+1<arr.length&&arr[j+1][0]===arr[j][0]+1&&arr[j+1][1].kind===arr[i][1].kind&&arr[j+1][1].dir===arr[i][1].dir)j++; runs.push([arr[i][0],j-i+1,arr[i][1]]); i=j+1; }
    const next=new Map(); for(const [x0,w,c] of runs){ const key=x0+'|'+w+'|'+c.kind+'|'+c.dir; const r=open.get(key); if(r&&r.y+r.h===y){ r.h++; next.set(key,r); } else { const nr={x:x0,y,w,h:1,kind:c.kind,dir:c.dir}; out.push(nr); next.set(key,nr); } } open=next; }
  return out; }
function drawFloors(c,W,H,floors){
  if(!floors.length)return;
  const px=floors.map(f=>({x:f.x*S,y:f.y*S,w:f.w*S,h:f.h*S,kind:f.kind,dir:f.dir||'v'}));
  const wood=px.filter(f=>f.kind==='wood'), dirt=px.filter(f=>f.kind==='dirt'), cave=px.filter(f=>f.kind==='cave'), stone=px.filter(f=>f.kind==='stone');
  if(cave.length){ const t=textureRects(W,H,cave,(x,y)=>{ let L=24+fbm(x*.011,y*.011,4,71)*14+fbm(x*.08,y*.08,3,72)*8+(vnoise(x*.9,y*.9)-.5)*8; if(vnoise(x*.3,y*.3,73)>.86)L+=10; if(fbm(x*.025,y*.025,3,74)>.62)L-=6; return hsl2rgb(32+(fbm(x*.03,y*.03,2)-.5)*12,14,L); }); c.drawImage(t,0,0,W,H); }
  if(dirt.length){ const t=textureRects(W,H,dirt,(x,y)=>{ let L=26+fbm(x*.012,y*.012,4,61)*16+fbm(x*.09,y*.09,3,62)*9+(vnoise(x*.9,y*.9)-.5)*8; if(vnoise(x*.35,y*.35,63)>.84)L+=13; if(fbm(x*.03,y*.03,3,64)>.66)L-=6; return hsl2rgb(28+(fbm(x*.03,y*.03,2)-.5)*10,30,L); }); c.drawImage(t,0,0,W,H); }
  if(wood.length){ const t=textureRects(W,H,wood,(x,y,r)=> r.dir==='h'?woodPixel(y,x,6,33,54,1,34):woodPixel(x,y,6,33,54,1,34)); c.drawImage(t,0,0,W,H); }
  if(stone.length){ const t=bake(W,H,(x,y)=>flagH(x,y,36),(x,y)=>flagC(x,y,36,32,40,8,false),3,stone); c.drawImage(t,0,0,W,H); }
  for(const k of SLABK){ const rs=px.filter(f=>f.kind===k); if(rs.length){ const t=textureRects(W,H,rs,slabFn(k)); c.drawImage(t,0,0,W,H); } }
  for(const f of px){ if(SLABK.includes(f.kind))continue; c.save(); c.beginPath(); c.rect(f.x,f.y,f.w,f.h); c.clip();
    const sn=Math.round(f.w*f.h/(f.kind==='wood'?30000:9000));
    for(let i=0;i<sn;i++){ const x=f.x+R()*f.w,y=f.y+R()*f.h,r=rnd(14,50); const g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,`rgba(10,5,0,${rnd(.08,.2)})`); g.addColorStop(1,'rgba(10,5,0,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,r*2,r*2); }
    for(let i=0;i<f.w*f.h/1800;i++){ c.strokeStyle=`rgba(0,0,0,${rnd(.1,.28)})`; c.lineWidth=rnd(.5,1); const x=f.x+R()*f.w,y=f.y+R()*f.h,a=rnd(0,TAU),L=rnd(4,14); c.beginPath(); c.moveTo(x,y); c.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L); c.stroke(); }
    c.restore(); } }
// stanza: riempimento delimitato da muri e porte
const DOORT=/^(porta|portone|saracinesca|arco|porta_)/;
function roomFill(map,cx,cy,cap=700){ const cells=floorCells(map); const start=cy*1000+cx; if(!cells.has(start))return null;
  const blk=new Set(); for(const s of mergeWalls(map.ground.walls||[])){ const [x1,y1,x2,y2]=s; if(y1===y2){ for(let x=Math.min(x1,x2);x<Math.max(x1,x2);x++)blk.add('h'+x+','+y1); } else if(x1===x2){ for(let y=Math.min(y1,y2);y<Math.max(y1,y2);y++)blk.add('v'+x1+','+y); } }
  for(const o of map.objects){ if(!DOORT.test(o.type)||o.type==='porta_segreta_x')continue; const n=Math.max(1,Math.round((o.len||44)/48)); const rot=((o.rot||0)%180+180)%180; if(rot<45||rot>135){ const y=Math.round(o.y),x0=Math.round(o.x-n/2); for(let i=0;i<n;i++)blk.add('h'+(x0+i)+','+y); } else { const x=Math.round(o.x),y0=Math.round(o.y-n/2); for(let i=0;i<n;i++)blk.add('v'+x+','+(y0+i)); } }
  const seen=new Set([start]),st=[[cx,cy]],out=[]; while(st.length&&out.length<cap){ const [x,y]=st.pop(); out.push([x,y]);
    const nb=[[x+1,y,'v'+(x+1)+','+y],[x-1,y,'v'+x+','+y],[x,y+1,'h'+x+','+(y+1)],[x,y-1,'h'+x+','+y]];
    for(const [nx,ny,k] of nb){ const key=ny*1000+nx; if(seen.has(key)||!cells.has(key)||blk.has(k))continue; seen.add(key); st.push([nx,ny]); } }
  return out; }

/* ---- grotte: roccia a strati con bordo morbido ---- */
const CAVE_G=8;
function caveField(map){ const cv=map.ground.cave; if(map._cf&&map._cfk===cv.join('|'))return map._cf; const W=map.w,H=map.h,G=CAVE_G,FW=W*G,FH=H*G; let a=new Float32Array(FW*FH),b=new Float32Array(FW*FH);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(cv[y][x]==='1')for(let j=0;j<G;j++)for(let i=0;i<G;i++)a[(y*G+j)*FW+x*G+i]=1;
  const rad=10; for(let pass=0;pass<2;pass++){ for(let y=0;y<FH;y++){ let s=0; const row=y*FW; for(let x=-rad;x<=rad;x++)s+=a[row+Math.min(FW-1,Math.max(0,x))]; for(let x=0;x<FW;x++){ b[row+x]=s/(2*rad+1); s+=a[row+Math.min(FW-1,x+rad+1)]-a[row+Math.max(0,x-rad)]; } }
    for(let x=0;x<FW;x++){ let s=0; for(let y=-rad;y<=rad;y++)s+=b[Math.min(FH-1,Math.max(0,y))*FW+x]; for(let y=0;y<FH;y++){ a[y*FW+x]=s/(2*rad+1); s+=b[Math.min(FH-1,y+rad+1)*FW+x]-b[Math.max(0,y-rad)*FW+x]; } } }
  map._cf={f:a,FW,FH}; map._cfk=cv.join('|'); return map._cf; }
function caveSample(F,px,py){ const G=CAVE_G; const x=Math.min(F.FW-1.001,Math.max(0,px/S*G-.5)),y=Math.min(F.FH-1.001,Math.max(0,py/S*G-.5)); const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,i=y0*F.FW+x0,f=F.f; return (f[i]*(1-fx)+f[i+1]*fx)*(1-fy)+(f[i+F.FW]*(1-fx)+f[i+F.FW+1]*fx)*fy; }
function drawCaveRock(c,W,H,map){ const F=caveField(map); const pal=map.ground.cavePal||{h:30,s:9}; const rect=[{x:0,y:0,w:W,h:H}];
  const t=textureRects(W,H,rect,(x,y)=>{ const wx=(fbm(x*.02,y*.02,3,81)-.5)*.2+(vnoise(x*.1,y*.1,82)-.5)*.02; const v=caveSample(F,x,y)+wx; if(v<.1)return [0,0,0,0];
    const lit=(caveSample(F,x-3,y-3)-caveSample(F,x+3,y+3))*5; const gn=(vnoise(x*.7,y*.7,83)-.5)*6+(fbm(x*.05,y*.05,3,84)-.5)*8;
    if(v>=.5){ let L=25+fbm(x*.011,y*.011,4,71)*14+fbm(x*.08,y*.08,3,72)*8+(vnoise(x*.9,y*.9)-.5)*8; if(fbm(x*.025,y*.025,3,74)>.62)L-=6; L-=Math.max(0,.62-v)*60; if(Math.abs(v-.5)<.012)return [8,6,4,255]; { const cx=Math.floor(x/S),cy=Math.floor(y/S); if(map.ground.cave[cy]&&map.ground.cave[cy][cx]==='1')return [0,0,0,Math.round(Math.max(0,.62-v)*230)]; } return hsl2rgb(32+(fbm(x*.03,y*.03,2)-.5)*12,14,L); }
    let L,band; if(v>.37){ L=40; band=0; } else if(v>.25){ L=29; band=1; } else { L=20; band=2; }
    L+=lit*7+gn; const dEdge=Math.min(Math.abs(v-.5),Math.abs(v-.37),Math.abs(v-.25),Math.abs(v-.1));
    if(Math.abs(v-.5)<.014||Math.abs(v-.1)<.02)return [8,6,4,255];
    if(Math.abs(v-.37)<.007||Math.abs(v-.25)<.007)L*=.55;
    if(v<.5&&v>.48)L+=10;
    return hsl2rgb(pal.h+(vnoise(x*.03,y*.03,85)-.5)*8,pal.s,L); });
  c.drawImage(t,0,0,W,H); }
