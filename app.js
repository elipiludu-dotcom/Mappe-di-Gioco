/* Mappe di Gioco - interfaccia */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LSget=()=>{try{return JSON.parse(localStorage.getItem('mdg_maps')||'{}')}catch(e){return {}}};
const LSset=v=>localStorage.setItem('mdg_maps',JSON.stringify(v));
const getTh=id=>localStorage.getItem('mdg_th_'+id);
const setTh=(id,d)=>{try{localStorage.setItem('mdg_th_'+id,d)}catch(e){}};
const LIGHTN={day:'Giorno',night:'Notte',torch:'Torce'};
const raf=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,15)));
async function busy(msg,fn){ $('#busy').classList.add('on'); $('#busyMsg').textContent=msg; const set=p=>$('#busyBar').style.width=Math.round(p*100)+'%'; set(0); const t0=Date.now();
  const tm=setInterval(()=>{ const s=Math.round((Date.now()-t0)/1000); $('#busyTime').textContent='Tempo trascorso: '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0'); },500); await raf();
  try{ return await fn(set); } finally{ clearInterval(tm); $('#busy').classList.remove('on'); K=1; initTextures(); } }
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000); }
const fname=s=>(s||'mappa').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'mappa';
function show(v){ $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v)); $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(v==='archive')renderArchive(); if(v==='print')initPrint(); if(v==='cut')initCut(); if(v==='new'){ if(!nm.inited)initNew(); resetNew(); } }
$$('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
function seg(el,cb){ el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ el.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); cb(b); }); }
function setSeg(el,attr,val){ el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset[attr]===val)); }

/* ---------- archivio ---------- */
function renderArchive(){
  const maps=Object.values(LSget()).sort((a,b)=>(b.saved||0)-(a.saved||0)); const g=$('#mapGrid'); g.innerHTML='';
  updBk(); const add=document.createElement('div'); add.className='tile add'; add.textContent='+ Nuova mappa'; add.onclick=()=>show('new'); g.appendChild(add);
  for(const m of maps){ const t=document.createElement('div'); t.className='tile'; const th=getTh(m.id);
    t.innerHTML=`<div class="th" style="${th?`background-image:url(${th})`:''}"></div><div class="in"><div class="nm"></div><div class="mt">${m.kind==='building'?'Edificio':'Spazio aperto'} · ${m.w}×${m.h} quadretti · ${LIGHTN[m.light]||''}</div><div class="ac"></div></div>`;
    t.querySelector('.nm').textContent=m.name;
    const ac=t.querySelector('.ac'); const B=(l,f)=>{ const b=document.createElement('button'); b.className='btn sm'; b.textContent=l; b.onclick=f; ac.appendChild(b); };
    B('Apri',()=>openEditor(m)); B('Stampa',()=>{ show('print'); $('#prMap').value=m.id; prSelect(); }); B('Duplica',()=>{ const all=LSget(); const c=JSON.parse(JSON.stringify(m)); c.id='m'+Date.now().toString(36); c.name=m.name+' (copia)'; c.saved=Date.now(); all[c.id]=c; LSset(all); const th2=getTh(m.id); if(th2)setTh(c.id,th2); renderArchive(); });
    B('Esporta',()=>download(new Blob([JSON.stringify(m)],{type:'application/json'}),fname(m.name)+'.mappa.json')); B('Rinomina',()=>{ const n=prompt('Nuovo nome',m.name); if(n){ const all=LSget(); all[m.id].name=n; LSset(all); renderArchive(); } });
    B('Elimina',()=>{ if(confirm('Eliminare «'+m.name+'»? Non si può annullare.')){ const all=LSget(); delete all[m.id]; LSset(all); localStorage.removeItem('mdg_th_'+m.id); renderArchive(); } });
    t.querySelector('.th').onclick=()=>openEditor(m); g.appendChild(t); } }

/* ---------- nuova mappa ---------- */
const nm={kind:'outdoor',preset:'radura',w:30,h:22,light:'day',opts:{},seed:1,map:null,inited:false};
const TOG_OUT=[['fiume','Fiume'],['ponte','Ponte sul fiume'],['lago','Lago'],['sentiero','Sentiero'],['strada','Strada larga'],['rovine','Rovine'],['falo','Falò e tronchi'],['casse','Casse e botti al falò'],['pozzo','Pozzo'],['carro','Carro rovesciato'],['massi','Rocce'],['erbaalta','Chiazze di erba alta'],['ghiaia','Pietrisco e macerie'],['sabbia','Sabbia sulla riva del lago'],['fiori','Cespugli con fiori'],['autunno','Foglie autunnali'],['tende','Tende e panche attorno al falò'],['palude','Palude'],['cimitero','Cimitero recintato'],['campi','Campi coltivati'],['fieno','Balle di fieno'],['segnaDif','Icone sul terreno difficile']];
const TOG_TIPO={dungeon:[['lava','Pozze di lava']],cripta:[['lava','Pozze di lava']],grotta:[['lava','Pozze di lava'],['falo','Falò'],['segnaDif','Icone sul terreno difficile']]};
const TOG_BLD=[['pozzo','Pozzo'],['falo','Falò fuori'],['carro','Carro rovesciato'],['fiori','Cespugli con fiori'],['autunno','Foglie autunnali']];
function initNew(){ nm.inited=true; seg($('#kindSeg'),b=>{ nm.kind=b.dataset.k; nm.preset=null; nm.w=nm.kind==='building'?30:30; nm.h=22; nm.map=null; applyPreset(); drawForm(); });
  seg($('#lightSeg'),b=>{ nm.light=b.dataset.l; if(nm.map){ nm.map.light=nm.light; showPreview(); } });
  $('#sw').oninput=e=>{ nm.w=+e.target.value; $('#swv').textContent=nm.w+' quadretti'; }; $('#sh').oninput=e=>{ nm.h=+e.target.value; $('#shv').textContent=nm.h+' quadretti'; };
  $('#bGen').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(false); }; $('#bVar').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(false); };
  $('#bKeep').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(true); };
  $('#bOpen').onclick=()=>{ if(!nm.map)return; nm.map.name=$('#nmName').value||nm.map.name; saveMap(nm.map,$('#prev canvas')); openEditor(nm.map); };
  $('#bSaveNew').onclick=()=>{ if(!nm.map)return; nm.map.name=$('#nmName').value||nm.map.name; const pc=$('#prev canvas'); if(saveMap(nm.map,pc)){ const b=$('#bSaveNew'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='Salva senza aprire',1500); } };
  applyPreset(); drawForm(); }
function resetNew(){ nm.kind='outdoor'; nm.preset=null; nm.w=30; nm.h=22; nm.light='day'; nm.opts={}; nm.map=null; nm.seed=1; $('#nmName').value=''; $('#prev').innerHTML='<div class="hint" style="padding:90px 0">Scegli un luogo e premi «Genera».</div>'; $('#bOpen').disabled=true; $('#bSaveNew').disabled=true; drawForm(); }
function applyPreset(){ if(!nm.preset){ nm.opts={}; return; } if(nm.kind==='outdoor'){ nm.opts=Object.assign({ponte:true,cespugli:true,segnaDif:true},PRESETS.outdoor[nm.preset].o); } else nm.opts={stanze:PRESETS.building[nm.preset].stanze,alberi:.4,cespugli:true,muri:PRESETS.building[nm.preset].muri||'pietra',pavimento:'auto'}; }
function drawForm(){
  const P=$('#presets'); P.innerHTML=''; const list=nm.kind==='outdoor'?PRESETS.outdoor:PRESETS.building;
  for(const k in list){ const b=document.createElement('button'); b.className='chip'+(nm.preset===k?' on':''); b.textContent=list[k].n; b.onclick=()=>{ nm.preset=k; applyPreset(); drawForm(); }; P.appendChild(b); }
  $('#sw').value=nm.w; $('#sh').value=nm.h; $('#swv').textContent=nm.w+' quadretti'; $('#shv').textContent=nm.h+' quadretti'; setSeg($('#kindSeg'),'k',nm.kind); setSeg($('#lightSeg'),'l',nm.light);
  $('#bGen').disabled=!nm.preset; $('#bVar').disabled=!nm.preset; const T=$('#toggles'); T.innerHTML=''; if(!nm.preset){ T.innerHTML='<p class="hint">Scegli prima un luogo qui sopra: poi compaiono le opzioni.</p>'; $('#bKeep').style.display='none'; $('#nmName').placeholder='Nome mappa'; return; } const tipo=nm.kind==='building'?(PRESETS.building[nm.preset]||{}).tipo:null; const tg=nm.kind==='outdoor'?TOG_OUT:(TOG_TIPO[tipo]||TOG_BLD); const sotto=tipo==='dungeon'||tipo==='cripta'||tipo==='grotta';
  const slider=(lab,key,min,max,step,def,fmt)=>{ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${lab}</label><input type="range" min="${min}" max="${max}" step="${step}"><span class="v"></span>`; const i=r.querySelector('input'),v=r.querySelector('.v'); i.value=nm.opts[key]??def; v.textContent=fmt(+i.value); i.oninput=()=>{ nm.opts[key]=+i.value; v.textContent=fmt(+i.value); }; T.appendChild(r); };
  const sel=(lab,key,opts,def)=>{ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${lab}</label><select style="flex:1.4"></select>`; const s=r.querySelector('select'); for(const [v,l] of opts){ const op=document.createElement('option'); op.value=v; op.textContent=l; s.appendChild(op); } s.value=nm.opts[key]||def; s.onchange=()=>{ nm.opts[key]=s.value; }; T.appendChild(r); };
  if(nm.kind==='outdoor')sel('Terreno di base','erba',[['verde','Erba verde'],['rigogliosa','Erba rigogliosa'],['secca','Erba secca / steppa'],['autunno','Autunno'],['terra','Terra battuta'],['sabbia','Sabbia'],['neve','Neve'],['vulcano','Vulcano / cenere'],['roccia','Roccia scura']],'verde');
  if(nm.kind==='building'&&tipo!=='grotta'){ sel('Muri','muri',[['pietra','Pietra'],['pietra_sottile','Pietra sottile'],['pietra_spessa','Pietra spessa (castello)'],['mattoni','Mattoni'],['legno','Legno']],'pietra'); sel('Pavimento','pavimento',[['auto','Automatico'],...FLOORKINDS.filter(f=>f[0]!=='stone').map(f=>[f[0],f[1]])],'auto'); }
  if(sotto)sel('Fuori dalle stanze','fuori',[['bianco','Bianco (consigliato per stampare)'],['grigio','Grigio scuro'],['nero','Nero']],'bianco');
  if(nm.kind==='building'&&tipo!=='capanna'&&tipo!=='stalla'&&tipo!=='cappella')slider(sotto?(tipo==='grotta'?'Numero di caverne':'Numero di sale'):'Numero di stanze','stanze',1,sotto?10:7,1,4,v=>v);
  if(nm.kind==='outdoor')slider('Zone fangose','fango',0,1,.05,.2,v=>v<.05?'nessuna':v<.35?'poche':v<.7?'diverse':'molte');
  if(!sotto)slider('Quantità di alberi','alberi',0,1,.05,.5,v=>v<.12?'nessuno':v<.4?'pochi':v<.75?'medi':'molti');
  for(const [k,l] of tg){ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${l}</label><label class="sw"><input type="checkbox"><span></span></label>`; const i=r.querySelector('input'); i.checked=!!nm.opts[k]; i.onchange=()=>{ nm.opts[k]=i.checked; }; T.appendChild(r); }
  $('#bKeep').style.display=nm.kind==='outdoor'?'':'none';
  $('#nmName').placeholder=(list[nm.preset]||{}).n||'Mappa'; }
async function doGen(keep){
  const list=nm.kind==='outdoor'?PRESETS.outdoor:PRESETS.building; const name=$('#nmName').value||(list[nm.preset].n);
  const keepW=keep&&nm.map?nm.map.ground.water:null;
  const m=generate({kind:nm.kind,preset:nm.preset,w:nm.w,h:nm.h,seed:nm.seed,opts:Object.assign({},nm.opts,{preset:nm.preset}),light:nm.light,name},keepW); m.light=nm.light; m.name=name; nm.map=m; await showPreview(); $('#bOpen').disabled=false; $('#bSaveNew').disabled=false; }
async function showPreview(){ const m=nm.map; await busy('Disegno la mappa…',async p=>{ const cv=await renderMap(m,qualK(m),{prog:p,light:m.light}); const pv=$('#prev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.width='100%'; cv.style.height='auto'; }); }

/* ---------- salvataggio ---------- */
function saveMap(map,thumbCv){ const all=LSget(); map.saved=Date.now(); all[map.id]=map; try{ LSset(all); }catch(e){ alert('Spazio pieno nel browser: elimina qualche mappa vecchia.'); return false; }
  bkWrite(map).catch(()=>{});
  if(thumbCv){ const t=document.createElement('canvas'); t.width=420; t.height=Math.round(420*thumbCv.height/thumbCv.width); t.getContext('2d').drawImage(thumbCv,0,0,t.width,t.height); setTh(map.id,t.toDataURL('image/jpeg',.72)); }
  return true; }

/* ---------- editor ---------- */
let ed=null; const SNAP=.5;
const qualK=m=>Math.max(1,Math.min(2,Math.sqrt(9e6/(m.w*m.h*S*S))));
async function openEditor(map){
  ed={map:JSON.parse(JSON.stringify(map)),k:qualK(map),zoom:.7,sel:null,tool:'sel',undo:[],redo:[],drag:null,dirty:false};
  show('editor'); $$('nav button').forEach(b=>b.classList.remove('on'));
  $('#edName').value=ed.map.name; setSeg($('#edLight'),'l',ed.map.light); setSeg($('.tools'),'t','sel'); $$('.tools [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==='sel'));
  await busy('Preparo l\'editor…',async p=>{ K=ed.k; initTextures(); ed.under=await renderUnder(ed.map,ed.k,p); });
  const W=Math.ceil(ed.map.w*S*ed.k),H=Math.ceil(ed.map.h*S*ed.k); const W0=ed.map.w*S; for(const id of ['cv','ov']){ $('#'+id).width=W; $('#'+id).height=H; } ed.comp=document.createElement('canvas'); ed.comp.width=W; ed.comp.height=H;
  $('#zoom').value=Math.round(Math.min(1.1,Math.max(.35,(window.innerWidth-560)/W0))*100); ed.zoom=$('#zoom').value/100; applyZoom();
  $('#difChk').checked=!!ed.map.showDif; toolUI(); edWalls(); edPaint(); buildLib(); edProps(); setMode('build'); }
function applyZoom(){ for(const id of ['cv','ov']){ $('#'+id).style.width=ed.map.w*S*ed.zoom+'px'; $('#'+id).style.height=ed.map.h*S*ed.zoom+'px'; } }
function edWalls(){ const W=ed.map.w*S,H=ed.map.h*S; K=ed.k; GL.shadows=true; initTextures(); const cv=newCanvas(W,H); const c=ctxOf(cv); c.drawImage(ed.under,0,0,W,H); drawWallsOn(c,ed.map); ed.base=cv; }
let paintQ=false;
function edPaint(){ if(paintQ)return; paintQ=true; requestAnimationFrame(()=>{ paintQ=false; if(!ed)return;
  K=ed.k; GL.shadows=true; initTextures(); const c=ed.comp.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ed.comp.width,ed.comp.height); c.drawImage(ed.base,0,0); c.save(); c.scale(K,K); drawObjects(c,ed.map,K); if(ed.map.showDif)drawDifficult(c,ed.map,ed.under); lightPass(c,ed.map,ed.map.light); c.restore();
  $('#cv').getContext('2d').drawImage(ed.comp,0,0); drawOv(); }); }
function drawOv(extra){ const o=$('#ov').getContext('2d'); o.setTransform(1,0,0,1,0,0); o.clearRect(0,0,$('#ov').width,$('#ov').height); o.setTransform(ed.k,0,0,ed.k,0,0);
  if(ed.tool==='muri'||ed.tool==='gomma'){ o.strokeStyle='rgba(255,230,150,.16)'; o.lineWidth=1; o.beginPath(); for(let x=0;x<=ed.map.w;x++){o.moveTo(x*S,0);o.lineTo(x*S,ed.map.h*S);} for(let y=0;y<=ed.map.h;y++){o.moveTo(0,y*S);o.lineTo(ed.map.w*S,y*S);} o.stroke(); }
  const s=ed.sel&&ed.map.objects.find(q=>q.id===ed.sel); if(s){ const [ex,ey]=OBJ[s.type].ext(s); o.save(); o.translate(s.x*S,s.y*S); o.rotate((s.rot||0)*Math.PI/180); o.scale(s.s||1,s.s||1); o.strokeStyle='#ffd45a'; o.lineWidth=2/ed.zoom/(s.s||1); o.setLineDash([8,5]); o.strokeRect(-ex,-ey,ex*2,ey*2); o.restore(); }
  if(extra)extra(o); }
function snapshot(){ return JSON.stringify({o:ed.map.objects,w:ed.map.ground.walls,p:ed.map.ground.patches||[],f:ed.map.ground.floorOv||[]}); }
function pushUndo(){ ed.undo.push(snapshot()); if(ed.undo.length>60)ed.undo.shift(); ed.redo=[]; ed.dirty=true; }
async function restore(s){ const d=JSON.parse(s); const pc=JSON.stringify(ed.map.ground.patches||[])!==JSON.stringify(d.p||[])||JSON.stringify(ed.map.ground.floorOv||[])!==JSON.stringify(d.f||[]); ed.map.ground.floorOv=d.f||[]; ed.map.objects=d.o; ed.map.ground.walls=d.w; ed.map.ground.patches=d.p||[]; if(!ed.map.objects.some(q=>q.id===ed.sel))ed.sel=null; if(pc)await rebuildUnder(); else edWalls(); edPaint(); edProps(); }
async function rebuildUnder(){ await busy('Aggiorno il terreno…',async p=>{ K=ed.k; initTextures(); ed.under=await renderUnder(ed.map,ed.k,p); }); edWalls(); edPaint(); }
function undo(){ if(!ed||!ed.undo.length)return; ed.redo.push(snapshot()); restore(ed.undo.pop()); } function redo(){ if(!ed||!ed.redo.length)return; ed.undo.push(snapshot()); restore(ed.redo.pop()); }
$('#bUndo').onclick=undo; $('#bRedo').onclick=redo;
function ptr(e){ const r=$('#ov').getBoundingClientRect(); return [(e.clientX-r.left)/r.width*ed.map.w,(e.clientY-r.top)/r.height*ed.map.h]; }
function hit(x,y){ const objs=[...ed.map.objects].sort((a,b)=>(OBJ[b.type].z-OBJ[a.type].z)||(b.y-a.y)); for(const o of objs){ if(OBJ[o.type].z===0&&false)continue; const [ex,ey]=OBJ[o.type].ext(o); const dx=(x-o.x)*S,dy=(y-o.y)*S,a=-(o.rot||0)*Math.PI/180; const lx=(dx*Math.cos(a)-dy*Math.sin(a))/(o.s||1),ly=(dx*Math.sin(a)+dy*Math.cos(a))/(o.s||1); if(Math.abs(lx)<=ex&&Math.abs(ly)<=ey)return o; } return null; }
const ovEl=$('#ov');
ovEl.addEventListener('pointerdown',e=>{ if(!ed)return; ovEl.setPointerCapture(e.pointerId); const [x,y]=ptr(e);
  if(ed.tool==='sel'){ const o=hit(x,y); ed.sel=o?o.id:null; edProps(); if(o){ pushUndo(); ed.drag={dx:o.x-x,dy:o.y-y,o,moved:false}; } drawOv(); edPaint(); }
  else if(ed.tool==='muri'){ const vx=Math.round(x),vy=Math.round(y); ed.drag={vx,vy,ex:vx,ey:vy}; }
  else if(ed.tool==='gomma'){ pushUndo(); ed.drag={erase:true}; eraseAt(x,y); }
  else if(ed.tool==='pav'){ paintFloor(x,y,e.shiftKey); }
  else if(ed.tool==='terreno'){ pushUndo(); ed.drag={paint:true,n:0,last:null}; paintAt(x,y); } });
ovEl.addEventListener('pointermove',e=>{ if(!ed||!ed.drag)return; const [x,y]=ptr(e); const d=ed.drag;
  if(d.o){ let nx=x+d.dx,ny=y+d.dy; if($('#snap').checked){ nx=Math.round(nx/SNAP)*SNAP; ny=Math.round(ny/SNAP)*SNAP; } d.o.x=nx; d.o.y=ny; d.moved=true; edPaint(); }
  else if(d.vx!=null){ const dx=x-d.vx,dy=y-d.vy; if(Math.abs(dx)>=Math.abs(dy)){ d.ex=Math.round(x); d.ey=d.vy; } else { d.ex=d.vx; d.ey=Math.round(y); } drawOv(o=>{ o.strokeStyle='#ffd45a'; o.lineWidth=6; o.lineCap='round'; o.beginPath(); o.moveTo(d.vx*S,d.vy*S); o.lineTo(d.ex*S,d.ey*S); o.stroke(); }); }
  else if(d.erase)eraseAt(x,y);
  else if(d.paint)paintAt(x,y); });
ovEl.addEventListener('pointerup',()=>{ if(!ed||!ed.drag)return; const d=ed.drag; ed.drag=null;
  if(d.vx!=null){ if(d.ex!==d.vx||d.ey!==d.vy){ pushUndo(); const set=new Set(ed.map.ground.walls.map(s=>s.slice(0,4).join(',')+','+(s[4]||'pietra'))); if(d.ey===d.vy){ const a=Math.min(d.vx,d.ex),b=Math.max(d.vx,d.ex); for(let i=a;i<b;i++)set.add([i,d.vy,i+1,d.vy,$('#wallMat').value].join(',')); } else { const a=Math.min(d.vy,d.ey),b=Math.max(d.vy,d.ey); for(let i=a;i<b;i++)set.add([d.vx,i,d.vx,i+1,$('#wallMat').value].join(',')); } ed.map.ground.walls=[...set].map(parseSeg); edWalls(); edPaint(); } else drawOv(); }
  else if(d.erase){ edWalls(); edPaint(); }
  else if(d.paint){ if(d.n)rebuildUnder(); else ed.undo.pop(); }
  else if(d.o&&!d.moved){ ed.undo.pop(); } edProps(); });
function paintFloor(x,y,single){ const cx=Math.floor(x),cy=Math.floor(y); const kind=$('#floorKind').value;
  const cells=single?[[cx,cy]]:roomFill(ed.map,cx,cy); if(!cells||!cells.length){ drawOv(); return; }
  const cur=floorCells(ed.map); const todo=cells.filter(([i,j])=>{ const c=cur.get(j*1000+i); return c&&c.kind!==kind; }); if(!todo.length)return;
  pushUndo(); const g=ed.map.ground; const set=new Map((g.floorOv||[]).map(q=>[q[1]*1000+q[0],q])); for(const [i,j] of todo)set.set(j*1000+i,[i,j,kind]); g.floorOv=[...set.values()]; rebuildUnder(); }
function paintAt(x,y){ const d=ed.drag; const kind=$('#paintKind').value; const P=ed.map.ground.patches=ed.map.ground.patches||[];
  if(kind==='rimuovi'){ const b=P.length; ed.map.ground.patches=P.filter(p=>Math.hypot(p.cx-x,p.cy-y)>Math.max(p.rx,p.ry)*.8+.6); if(ed.map.ground.patches.length!==b)d.n++; }
  else if(!d.last||Math.hypot(d.last[0]-x,d.last[1]-y)>.9){ d.last=[x,y]; P.push({kind,cx:+x.toFixed(2),cy:+y.toFixed(2),rx:+(1.1+Math.random()*.5).toFixed(2),ry:+(.95+Math.random()*.4).toFixed(2),rot:+(Math.random()*6).toFixed(2),seed:Math.floor(Math.random()*1e6)+1}); d.n++; }
  drawOv(o=>{ o.strokeStyle='#ffd45a'; o.lineWidth=3; o.beginPath(); o.arc(x*S,y*S,S*1.1,0,TAU); o.stroke(); for(const p of P.slice(-40)){ o.fillStyle='rgba(255,210,90,.18)'; o.beginPath(); o.ellipse(p.cx*S,p.cy*S,p.rx*S,p.ry*S,p.rot,0,TAU); o.fill(); } }); }
function eraseAt(x,y){ const before=ed.map.ground.walls.length; ed.map.ground.walls=ed.map.ground.walls.filter(s=>{ const mx=(s[0]+s[2])/2,my=(s[1]+s[3])/2; return Math.hypot(mx-x,my-y)>.55; }); if(ed.map.ground.walls.length!==before){ edWalls(); edPaint(); } }
const TOOLHINT={sel:'Clicca e trascina gli oggetti per spostarli.',muri:'Scegli il materiale e trascina sulla griglia per tracciare i muri.',pav:'Scegli il tipo di pavimento e clicca dentro una stanza. Maiusc: un solo quadretto.',terreno:'Scegli il tipo di terreno e dipingi sulla mappa.',gomma:'Passa sui muri che vuoi togliere.'};
function toolUI(){ const fk=$('#floorKind'); if(!fk.options.length)for(const [v,l] of FLOORKINDS)fk.add(new Option(l,v));  $('#wallMat').style.display=ed.tool==='muri'?'':'none'; $('#paintKind').style.display=ed.tool==='terreno'?'':'none'; $('#floorKind').style.display=ed.tool==='pav'?'':'none'; $('#toolHint').textContent=TOOLHINT[ed.tool]||''; }
$$('.tools [data-t]').forEach(b=>b.onclick=()=>{ ed.tool=b.dataset.t; $$('.tools [data-t]').forEach(x=>x.classList.toggle('on',x===b)); toolUI(); drawOv(); });
$('#difChk').onchange=e=>{ if(ed){ ed.map.showDif=e.target.checked; ed.dirty=true; edPaint(); } };
$('#zoom').oninput=e=>{ if(!ed)return; ed.zoom=e.target.value/100; applyZoom(); };
seg($('#edLight'),b=>{ if(ed){ ed.map.light=b.dataset.l; ed.dirty=true; edPaint(); } });
$('#edName').oninput=e=>{ if(ed){ ed.map.name=e.target.value; ed.dirty=true; } };
async function edSave(){ if(!ed)return false; K=1; initTextures(); const ok=saveMap(ed.map,ed.comp); ed.dirty=false; return ok; }
$('#bHome').onclick=async()=>{ if(ed&&ed.dirty&&confirm('Ci sono modifiche non salvate. Vuoi salvarle prima di uscire?'))await edSave(); show('archive'); };
$('#bSave').onclick=async()=>{ if(await edSave()){ const b=$('#bSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='Salva',1400); } };
$('#bPrint').onclick=async()=>{ await edSave(); show('print'); $('#prMap').value=ed.map.id; prSelect(); };
function mkObj(type){ const d={id:Date.now()+Math.floor(Math.random()*999),type,rot:0,s:1,seed:Math.floor(Math.random()*1e6)+1};
  if(type==='albero'){d.r=50;d.pal='verde';} if(type==='cespuglio'){d.r=26;} if(type==='roccia'){d.r=18;} if(type==='tavolo_lungo'){d.len=3;} if(type==='ponte'){d.len=200;d.wid=58;} if(OBJ[type].canOpen&&type!=='botola'){d.len=({porta_doppia:92,portone:92}[type])||44;d.T=19;} if(type==='finestra'){d.len=30;d.T=19;} if(type==='arco'){d.len=44;d.T=21;} if(type==='titolo'){d.text=ed.map.name;} return d; }
function buildLib(){ const L=$('#lib'); L.innerHTML=''; $('#libDoors').innerHTML=''; for(const cat of CATS){ const det=document.createElement('details'); det.open=(cat==='Porte'); const h=document.createElement('summary'); h.textContent=cat; det.appendChild(h); const w=document.createElement('div'); w.className='lib'; det.appendChild(w); for(const k in OBJ){ if(OBJ[k].cat!==cat)continue; const b=document.createElement('button'); b.className='chip'; b.textContent=OBJ[k].n; b.onclick=()=>{ if(!ed)return; pushUndo(); const st=$('#stage'); const o=mkObj(k); o.x=(st.scrollLeft+st.clientWidth/2-20)/ed.zoom/S; o.y=(st.scrollTop+st.clientHeight/2-20)/ed.zoom/S; o.x=Math.min(ed.map.w-1,Math.max(1,Math.round(o.x*2)/2)); o.y=Math.min(ed.map.h-1,Math.max(1,Math.round(o.y*2)/2)); ed.map.objects.push(o); ed.sel=o.id; setMode('arr'); edProps(); edPaint(); }; w.appendChild(b); } (cat==='Porte'?$('#libDoors'):L).appendChild(det); } }
$('#libQ').oninput=e=>{ const q=e.target.value.trim().toLowerCase(); $$('#lib details').forEach(d=>{ let any=false; d.querySelectorAll('button').forEach(b=>{ const ok=!q||b.textContent.toLowerCase().includes(q); b.style.display=ok?'':'none'; if(ok)any=true; }); d.style.display=any?'':'none'; if(q)d.open=any; }); };
function selObj(){ return ed&&ed.sel?ed.map.objects.find(q=>q.id===ed.sel):null; }
function setMode(m){ $$('.modes button').forEach(b=>b.classList.toggle('on',b.dataset.m===m)); $$('.edrow .pane').forEach(x=>x.classList.toggle('on',x.id==='p-'+m)); if(!ed)return; ed.mode=m;
  if(m==='build'){ if(ed.tool==='sel'||!ed.tool)ed.tool=ed.lastBuild||'muri'; } else { if(ed.tool!=='sel')ed.lastBuild=ed.tool; ed.tool='sel'; }
  $$('.tools [data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t===ed.tool)); toolUI(); drawOv(); }
function setPane(p){ }
$$('.modes button').forEach(b=>b.onclick=()=>setMode(b.dataset.m));
function edProps(){ const o=selObj(),P=$('#props'),B=$('#propBtns'); if(!o){ P.textContent='Clicca un oggetto sulla mappa.'; B.style.display='none'; return; }
  P.innerHTML=`<b>${OBJ[o.type].n}</b><br>Rotazione ${Math.round(o.rot||0)}° · Scala ${(o.s||1).toFixed(2)}`; B.style.display='flex'; B.innerHTML='';
  const add=(l,f)=>{ const b=document.createElement('button'); b.className='btn sm'; b.textContent=l; b.onclick=()=>{ f(); edProps(); edPaint(); }; B.appendChild(b); };
  add('⟲ 15°',()=>act(o=>o.rot=((o.rot||0)-15+360)%360)); add('⟳ 15°',()=>act(o=>o.rot=((o.rot||0)+15)%360)); add('90°',()=>act(o=>o.rot=((o.rot||0)+90)%360));
  add('− scala',()=>act(o=>o.s=Math.max(.3,(o.s||1)/1.1))); add('+ scala',()=>act(o=>o.s=Math.min(4,(o.s||1)*1.1)));
  if(OBJ[o.type].canOpen){ add(o.open?'Chiudi':'Apri',()=>act(o=>o.open=!o.open)); if(o.type!=='botola')add('Gira apertura',()=>act(o=>o.flip=!o.flip)); }
  add('Duplica',dup); add('Elimina',del);
  if(o.type==='albero'){ const s=document.createElement('select'); for(const k of Object.keys(TREE_PAL).filter(k=>k!=='cespuglio')){ const op=document.createElement('option'); op.value=k; op.textContent=k; s.appendChild(op); } s.value=o.pal||'verde'; s.onchange=()=>{ pushUndo(); o.pal=s.value; edPaint(); }; B.appendChild(s); }
  if(o.type==='titolo'){ const mk=(ph,key,def)=>{ const i=document.createElement('input'); i.type='text'; i.placeholder=ph; i.style.cssText='width:100%;margin-top:6px'; i.value=o[key]===undefined?def:o[key]; i.oninput=()=>{ o[key]=i.value; ed.dirty=true; edPaint(); }; i.onchange=()=>pushUndo(); B.appendChild(i); };
    B.style.flexWrap='wrap'; mk('Titolo','text',o.text||''); mk('Sottotitolo (vuoto = nessuno)','sub','1 quadretto = 1 pollice');
    const sel=(opts,key,def)=>{ const s=document.createElement('select'); for(const [v,n] of opts){ const op=document.createElement('option'); op.value=v; op.textContent=n; s.appendChild(op); } s.style.maxWidth='100%'; s.value=o[key]||def; s.onchange=()=>{ pushUndo(); o[key]=s.value; edPaint(); }; B.appendChild(s); };
    sel(Object.entries(TITLE_FONTS).map(([v,f])=>[v,f.n]),'font','classico'); sel([['rotolo','Pergamena arrotolata'],['strappata','Pergamena strappata']],'pg','rotolo');
    add('Più largo',()=>act(o=>o.w=Math.min(900,(o.w||320)+40))); add('Più stretto',()=>act(o=>o.w=Math.max(160,(o.w||320)-40))); add('Lettere +',()=>act(o=>o.fs=Math.min(1.8,(o.fs||1)*1.1))); add('Lettere −',()=>act(o=>o.fs=Math.max(.5,(o.fs||1)/1.1)));
    add('In alto',()=>act(o=>{ o.x=ed.map.w/2; o.y=1.3*(o.s||1); })); add('In basso',()=>act(o=>{ o.x=ed.map.w/2; o.y=ed.map.h-1.3*(o.s||1); })); add('Al centro',()=>act(o=>{ o.x=ed.map.w/2; })); }
  if(o.type==='tavolo_lungo'||o.type==='ponte'){ add('Più lungo',()=>act(o=>{o.len=(o.len||3)+(o.type==='ponte'?20:1);})); add('Più corto',()=>act(o=>{o.len=Math.max(o.type==='ponte'?80:2,(o.len||3)-(o.type==='ponte'?20:1));})); } }
function act(f){ const o=selObj(); if(!o)return; pushUndo(); f(o); }
function dup(){ const o=selObj(); if(!o)return; pushUndo(); const c=Object.assign({},o,{id:Date.now()+Math.floor(Math.random()*999),x:o.x+.6,y:o.y+.6,seed:Math.floor(Math.random()*1e6)+1}); ed.map.objects.push(c); ed.sel=c.id; }
function del(){ const o=selObj(); if(!o)return; pushUndo(); ed.map.objects=ed.map.objects.filter(q=>q!==o); ed.sel=null; }
addEventListener('keydown',e=>{ if(!ed||!$('#v-editor').classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
  const k=e.key.toLowerCase(); if((e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); e.shiftKey?redo():undo(); return; } if((e.ctrlKey||e.metaKey)&&k==='y'){ e.preventDefault(); redo(); return; }
  if(k==='delete'||k==='backspace'){ del(); edProps(); edPaint(); } else if(k==='r'){ act(o=>o.rot=((o.rot||0)+(e.shiftKey?-15:15)+360)%360); edProps(); edPaint(); } else if(k==='d'){ dup(); edProps(); edPaint(); }
  else if(k==='+'||k==='='){ act(o=>o.s=Math.min(4,(o.s||1)*1.1)); edProps(); edPaint(); } else if(k==='-'){ act(o=>o.s=Math.max(.3,(o.s||1)/1.1)); edProps(); edPaint(); } });

/* ---------- stampa ---------- */
let prThumb=null;
function initPrint(){ const all=Object.values(LSget()).sort((a,b)=>(b.saved||0)-(a.saved||0)); const s=$('#prMap'); s.innerHTML=''; for(const m of all){ const o=document.createElement('option'); o.value=m.id; o.textContent=m.name; s.appendChild(o); }
  if(!all.length){ $('#prPrev').innerHTML='<div class="hint" style="padding:90px 0">Non hai ancora mappe salvate: creane una.</div>'; $('#prGo').disabled=true; return; } $('#prGo').disabled=false;
  if(!initPrint.done){ initPrint.done=true; s.onchange=prSelect; $('#prOri').onchange=prDraw; seg($('#prLight'),()=>{}); $('#prGo').onclick=prGo; } prSelect(); }
function prMap(){ return LSget()[$('#prMap').value]; }
function prSelect(){ const m=prMap(); if(!m)return; setSeg($('#prLight'),'l',m.light||'day'); prDraw(); }
function prDraw(){ const m=prMap(); if(!m)return; const plan=planSheets(m.w,m.h,$('#prOri').value); const th=getTh(m.id); const box=$('#prPrev'); box.innerHTML='';
  const cv=document.createElement('canvas'); const Wp=840,Hp=Math.round(Wp*m.h/m.w); cv.width=Wp; cv.height=Hp; cv.style.width='100%'; const c=cv.getContext('2d'); box.appendChild(cv);
  const draw=img=>{ if(img)c.drawImage(img,0,0,Wp,Hp); else { c.fillStyle='#222'; c.fillRect(0,0,Wp,Hp); } const u=Wp/m.w; c.strokeStyle='#ffd45a'; c.lineWidth=2; c.setLineDash([8,5]); c.fillStyle='rgba(0,0,0,.65)'; c.font='bold 22px Georgia';
    for(let col=0;col<plan.cols;col++)for(let r=0;r<plan.rows;r++){ const x=col*plan.cw*u,y=r*plan.ch*u,w=Math.min(plan.cw,m.w-col*plan.cw)*u,h=Math.min(plan.ch,m.h-r*plan.ch)*u; c.strokeRect(x+1,y+1,w-2,h-2); c.fillRect(x+8,y+8,52,30); c.fillStyle='#ffd45a'; c.fillText(String.fromCharCode(65+col)+(r+1),x+14,y+31); c.fillStyle='rgba(0,0,0,.65)'; } };
  if(th){ const im=new Image(); im.onload=()=>draw(im); im.src=th; } else draw(null);
  $('#prInfo').textContent=`${plan.cols*plan.rows} fogli A4 (${plan.cols} × ${plan.rows}), ${plan.land?'orizzontali 10×7':'verticali 7×10'} quadretti. Mappa ${m.w}×${m.h} quadretti = ${(m.w*25.4/10).toFixed(0)}×${(m.h*25.4/10).toFixed(0)} cm.`; }
async function prGo(){ const m=prMap(); if(!m)return; const K2=+$('#prQ').value; const bright=+$('#prBright').value; const light=$('#prLight .on').dataset.l; const plan=planSheets(m.w,m.h,$('#prOri').value);
  await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ const big=await renderMap(m,K2,{prog:q=>p(q*.75),light}); const blob=await buildMapPdf(big,K2,m,plan,{lowInk:$('#prInk').checked,bright,prog:q=>p(.75+q*.25)}); download(blob,fname(m.name)+' - A4.pdf'); }); }

/* ---------- arredi da ritagliare ---------- */
const cutQ={tavolo_tondo:2,tavolo_lungo:1,sedia:6,botte:3,cassa:3,letto:1,tappeto:1,baule:1,camino:1,scaffale:1,scalini:1,boccale:6,piatto:4,porta:4,pozzo:0,tronco:0,carro:0,roccia:0,falo:0};
function initCut(){ const L=$('#cutList'); if(L.childElementCount)return; for(const k of CUTOUT){ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${OBJ[k].n}</label><input type="number" min="0" max="20" value="${cutQ[k]}" data-k="${k}">`; L.appendChild(r); }
  L.oninput=e=>{ cutQ[e.target.dataset.k]=Math.max(0,Math.min(20,+e.target.value||0)); }; $('#cutGo').onclick=cutGo; }
async function cutPages(prog){ // pagine A4 a 150 dpi
  const k=3.125,PW=1240,PH=1754,M=59; const items=[]; for(const t of CUTOUT){ for(let i=0;i<(cutQ[t]||0);i++){ const o={type:t,seed:11+i*7,s:1,len:t==='porta'?44:undefined,r:t==='roccia'?18:undefined,moss:t==='roccia'}; if(t==='tavolo_lungo')o.len=3; items.push({t,o,sp:getSprite(o,k,false)}); } }
  items.sort((a,b)=>b.sp.cv.height-a.sp.cv.height); const pages=[]; let cur=null,x,y,rowH;
  const np=()=>{ const cv=document.createElement('canvas'); cv.width=PW; cv.height=PH; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,PW,PH); c.fillStyle='#555'; c.font='22px sans-serif'; c.fillText('Arredi in scala 1 quadretto = 25,4 mm  -  ritagliare lungo la linea tratteggiata',M,36); cur=c; pages.push(cv); x=M; y=M+22; rowH=0; };
  np(); let n=0;
  for(const it of items){ const w=it.sp.cv.width,h=it.sp.cv.height; if(x+w>PW-M){ x=M; y+=rowH+40; rowH=0; } if(y+h>PH-M-20){ np(); }
    cur.drawImage(it.sp.cv,x,y); cur.save(); cur.setLineDash([10,7]); cur.strokeStyle='#666'; cur.lineWidth=2; cur.beginPath(); cur.roundRect(x+1,y+1,w-2,h-2,10); cur.stroke(); cur.restore();
    cur.fillStyle='#777'; cur.font='15px sans-serif'; cur.fillText(OBJ[it.t].n,x+4,y+h+16); x+=w+30; rowH=Math.max(rowH,h); if(prog)prog(++n/items.length); await tick(); }
  return pages; }
async function cutGo(){ await busy('Preparo gli arredi…',async p=>{ const pages=await cutPages(q=>p(q*.8)); const box=$('#cutPrev'); box.innerHTML=''; pages.forEach(c=>{ const cc=document.createElement('canvas'); cc.width=310; cc.height=438; cc.getContext('2d').drawImage(c,0,0,310,438); box.appendChild(cc); });
  const doc=new PDFDoc(); for(const c of pages){ const jp=await canvasJpeg(c,.92); const pg=doc.addPage(210,297); doc.image(pg,jp,c.width,c.height,0,0,210,297); } download(doc.build(),'Arredi da ritagliare - A4.pdf'); p(1); }); }

/* ---------- backup e impostazioni ---------- */
const IDB={open(){return new Promise((res,rej)=>{const r=indexedDB.open('mdg',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});},
  async get(k){try{const d=await this.open();return await new Promise(res=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null);});}catch(e){return null;}},
  async set(k,v){try{const d=await this.open();return await new Promise(res=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=()=>res();t.onerror=()=>res();});}catch(e){}}};
let bkDir=null;
async function bkPerm(){ if(!bkDir)return false; try{ if(await bkDir.queryPermission({mode:'readwrite'})==='granted')return true; return (await bkDir.requestPermission({mode:'readwrite'}))==='granted'; }catch(e){ return false; } }
async function bkWrite(map){ if(!bkDir||!(await bkPerm()))return false; const nm2=fname(map.name)+' ['+map.id+'].mappa.json';
  const old=localStorage.getItem('mdg_bkn_'+map.id); if(old&&old!==nm2){ try{ await bkDir.removeEntry(old); }catch(e){} }
  const f=await bkDir.getFileHandle(nm2,{create:true}); const w=await f.createWritable(); await w.write(JSON.stringify(map)); await w.close(); localStorage.setItem('mdg_bkn_'+map.id,nm2); localStorage.setItem('mdg_lastbk',Date.now()); updBk(); return true; }
async function bkAll(){ let n=0; for(const m of Object.values(LSget())){ if(await bkWrite(m))n++; } return n; }
function ago(t){ if(!t)return 'mai'; const d=(Date.now()-t)/1000; return d<90?'adesso':d<5400?Math.round(d/60)+' minuti fa':d<129600?Math.round(d/3600)+' ore fa':Math.round(d/86400)+' giorni fa'; }
function updBk(){ const last=+localStorage.getItem('mdg_lastbk')||0; const n=Object.keys(LSget()).length;
  const st=$('#bkState'); if(st)st.textContent=window.showDirectoryPicker?(bkDir?`Cartella scelta: «${bkDir.name}». Ultimo backup: ${ago(last)}.`:'Nessuna cartella scelta.'):'Questo browser non permette la cartella automatica: usa «Esporta tutte le mappe».';
  const bi=$('#bkInfo'); if(bi){ const exp=+localStorage.getItem('mdg_lastexp')||0; const lastAny=Math.max(last,exp); bi.innerHTML=''; if(n&&(Date.now()-lastAny>7*864e5)){ bi.innerHTML='<div class="soon" style="margin:0 0 16px">⚠ <b>Backup:</b> '+(lastAny?'l\'ultimo è di '+ago(lastAny)+'.':'non ne hai ancora fatto uno.')+' Le mappe stanno solo in questo browser. <button class="btn sm" id="bkGo" style="margin-left:8px">'+(bkDir?'Salva ora in cartella':'Esporta tutto')+'</button> <button class="btn sm" onclick="show(\'set\')">Impostazioni</button></div>'; $('#bkGo').onclick=async()=>{ if(bkDir){ await bkAll(); } else exportAll(); updBk(); }; } }
  const sp=$('#spaceInfo'); if(sp){ const b=(localStorage.getItem('mdg_maps')||'').length; sp.textContent='Spazio usato nel browser: circa '+Math.round(b/1024)+' KB su ~5000 KB disponibili.'; } }
function exportAll(){ const all=LSget(); const th={}; for(const id in all)th[id]=getTh(id); localStorage.setItem('mdg_lastexp',Date.now()); download(new Blob([JSON.stringify({maps:all,th})],{type:'application/json'}),'mappe-di-gioco-backup.json'); }
$('#bExp').onclick=()=>{ exportAll(); updBk(); };
$('#bkPick').onclick=async()=>{ if(!window.showDirectoryPicker){ alert('Questo browser non lo permette. Usa «Esporta tutte le mappe».'); return; } try{ bkDir=await showDirectoryPicker({mode:'readwrite',id:'mdgbackup'}); await IDB.set('bkdir',bkDir); const n=await bkAll(); updBk(); alert('Fatto: '+n+' mappe copiate nella cartella «'+bkDir.name+'». Da ora ogni salvataggio aggiorna anche la cartella.'); }catch(e){} };
$('#bkNow').onclick=async()=>{ if(!bkDir){ alert('Prima scegli una cartella.'); return; } const n=await bkAll(); alert(n?('Backup fatto: '+n+' mappe.'):'Non sono riuscito a scrivere nella cartella: riprova a sceglierla.'); updBk(); };
$('#bImp').onchange=async e=>{ let n=0; const all=LSget(); for(const f of e.target.files){ try{ const d=JSON.parse(await f.text()); if(d.maps){ Object.assign(all,d.maps); n+=Object.keys(d.maps).length; for(const id in (d.th||{}))if(d.th[id])setTh(id,d.th[id]); } else if(d.id&&d.objects){ all[d.id]=d; n++; } }catch(err){} } LSset(all); e.target.value=''; alert(n?('Importate '+n+' mappe. Le miniature si rigenerano quando riapri e salvi la mappa.'):'File non valido.'); renderArchive(); };

/* ---------- avvio ---------- */
initTextures(); renderArchive(); (async()=>{ if(window.showDirectoryPicker){ bkDir=await IDB.get('bkdir'); updBk(); } try{ navigator.storage&&navigator.storage.persist&&navigator.storage.persist(); }catch(e){} })();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
