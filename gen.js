/* Generatori di mappe (misure in quadretti) */
const PRESETS={
  outdoor:{radura:{n:'Radura',o:{sentiero:true,alberi:.5,cespugli:true,fiori:true}},
    foresta:{n:'Foresta fitta',o:{sentiero:true,alberi:1,cespugli:true,fiori:false,massi:true}},
    rovine:{n:'Rovine',o:{sentiero:true,alberi:.45,rovine:true,massi:true,cespugli:true}},
    strada:{n:'Strada',o:{strada:true,alberi:.4,cespugli:true,carro:true,massi:true}},
    riva:{n:'Riva del lago',o:{lago:true,sentiero:true,alberi:.45,cespugli:true,fiori:true,massi:true}},
    accampamento:{n:'Accampamento',o:{falo:true,carro:true,sentiero:true,alberi:.5,cespugli:true,casse:true}}},
  building:{locanda:{n:'Locanda',stanze:5},casa:{n:'Casa',stanze:3}}
};
let OCC=[]; let OBJS=[]; let UID=1;
const free=(x,y,r,k=1)=>OCC.every(c=>Math.hypot(c[0]-x,c[1]-y)>(c[2]+r)*k);
const occupy=(x,y,r)=>OCC.push([x,y,r]);
function addObj(type,x,y,rot=0,extra={}){ const o=Object.assign({id:UID++,type,x:+x.toFixed(3),y:+y.toFixed(3),rot,s:1,seed:ri(1,1e6)},extra); OBJS.push(o); return o; }
function freeSpot(w,h,r,tries=200,margin=2,k=1){ for(let i=0;i<tries;i++){ const x=rnd(margin,w-margin),y=rnd(margin,h-margin); if(free(x,y,r,k))return [x,y]; } return null; }
function occupyPoly(poly,r){ for(let i=0;i<poly.length;i+=3)occupy(poly[i][0]/S,poly[i][1]/S,r); }

function newMap(p,name){ return {id:'m'+Date.now().toString(36)+Math.floor(Math.random()*1e4),name,kind:p.kind,w:p.w,h:p.h,seed:p.seed,light:p.light||'day',opts:p.opts||{},preset:p.preset,ground:{water:[],trails:[],floors:[],walls:[]},objects:[]}; }

function genOutdoor(p,keepWater){
  R=mulberry(p.seed); OCC=[]; OBJS=[]; UID=1;
  const W=p.w,H=p.h,o=p.opts||{}; const m=newMap({...p,kind:'outdoor'},p.name||'Mappa'); const g=m.ground;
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
  // rovine
  if(o.rovine){ const sp=freeSpot(W,H,5.2,300,6.5); if(sp){ const rw=ri(7,9),rh=ri(5,6),x0=Math.round(sp[0]-rw/2),y0=Math.round(sp[1]-rh/2); occupy(x0+rw/2,y0+rh/2,5.5);
      const segs=[]; for(let x=0;x<rw;x++){ segs.push([x0+x,y0,x0+x+1,y0]); segs.push([x0+x,y0+rh,x0+x+1,y0+rh]); } for(let y=0;y<rh;y++){ segs.push([x0,y0+y,x0,y0+y+1]); segs.push([x0+rw,y0+y,x0+rw,y0+y+1]); }
      const gap=ri(1,rw-2); segs.forEach(s=>{ if(R()<.62&&!(s[1]===y0+rh&&s[0]===x0+gap))g.walls.push(s); });
      g.floors.push({x:x0+1,y:y0+1,w:ri(3,rw-2),h:ri(2,rh-2),kind:'stone'});
      for(let i=0;i<7;i++)addObj('roccia',x0+rnd(-.5,rw+.5),y0+rnd(-.5,rh+.5),0,{r:rnd(9,17),moss:true}); } }
  if(o.pozzo){ const s=freeSpot(W,H,1.1,200,3); if(s){ addObj('pozzo',s[0],s[1],0); occupy(s[0],s[1],1.1); } }
  if(o.falo){ const s=freeSpot(W,H,2.2,200,5); if(s){ addObj('falo',s[0],s[1]); occupy(s[0],s[1],2); for(let i=0;i<3;i++){ const a=i*TAU/3+rnd(-.4,.4); addObj('tronco',s[0]+Math.cos(a)*1.65,s[1]+Math.sin(a)*1.65,a*180/Math.PI+90+rnd(-15,15)); } if(o.casse){ addObj('cassa',s[0]+2.8,s[1]-1.5,rnd(0,90)); addObj('botte',s[0]+3.4,s[1]-.6,0); addObj('cassa',s[0]+3.1,s[1]-2.4,rnd(0,90),{s:.8}); } } }
  if(o.carro){ const s=freeSpot(W,H,2.0,300,4); if(s){ addObj('carro',s[0],s[1],rnd(0,360)); occupy(s[0],s[1],2.0); } }
  // vegetazione
  const pals=o.autunno?['giallo','arancio','rosso','giallo','chiaro']:['verde','verde','verde','chiaro'];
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
  const line=(vert,at,from,len,doorCells)=>{ for(let i=0;i<len;i++){ if(doorCells.includes(i))continue; walls.add(key(vert?[at,from+i,at,from+i+1]:[from+i,at,from+i+1,at])); } };
  // contorno
  const fd=ri(2,bw-3); const nd=loc&&R()<.6?ri(2,bw-3):-1;
  line(false,by,bx,bw,nd>=0?[nd]:[]); line(false,by+bh,bx,bw,[fd]); line(true,bx,by,bh,[]); line(true,bx+bw,by,bh,[]);
  doors.push({x:bx+fd+.5,y:by+bh,rot:0}); if(nd>=0)doors.push({x:bx+nd+.5,y:by,rot:0});
  for(const s of splits){ const dc=ri(1,s.len-2); line(s.vert,s.at,s.from,s.len,[dc]); doors.push(s.vert?{x:s.at,y:s.from+dc+.5,rot:90}:{x:s.from+dc+.5,y:s.at,rot:0}); }
  g.walls=[...walls].map(k=>k.split(',').map(Number));
  doors.forEach(d=>{ addObj('porta',d.x,d.y,d.rot,{len:44}); occupy(d.x,d.y,.95); });
  // stanze
  const rooms=rects.map(r=>({...r,area:r.w*r.h})).sort((a,b)=>b.area-a.area);
  rooms.forEach((r,i)=>{ r.type=i===0?'sala':i===1?'cucina':(i===rooms.length-1&&rooms.length>3&&loc)?'dispensa':'camera'; if(!loc&&i===0)r.type='sala'; });
  if(rooms.length===1)rooms[0].type='sala';
  for(const r of rooms){ const stone=r.type==='cucina'||r.type==='dispensa'; g.floors.push({x:r.x,y:r.y,w:r.w,h:r.h,kind:stone?'stone':'wood',dir:R()<.5?'v':'h'}); }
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
  addObj('scalini',bx+fd+.5,by+bh+.6,90,{s:1});
  occupy(bx+fd+.5,by+bh+1.2,1.2);
  const tx=bx+fd+.5; g.trails.push({pts:[[tx,by+bh+.9],[tx+rnd(-1.5,1.5),by+bh+3],[tx+rnd(-3,3),H-1.5],[tx+rnd(-3,3),H+3]],w:64});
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
