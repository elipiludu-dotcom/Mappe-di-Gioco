/* Mappe di Gioco - interfaccia */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LSget=()=>{try{return JSON.parse(localStorage.getItem('mdg_maps')||'{}')}catch(e){return {}}};
const LSset=v=>localStorage.setItem('mdg_maps',JSON.stringify(v));
const getTh=id=>localStorage.getItem('mdg_th_'+id);
const setTh=(id,d)=>{try{localStorage.setItem('mdg_th_'+id,d)}catch(e){}};
const LIGHTN={day:'Giorno',night:'Notte',torch:'Torce'};
const raf=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,15)));
async function busy(msg,fn){ $('#busy').classList.add('on'); $('#busyMsg').textContent=msg; const set=p=>$('#busyBar').style.width=Math.round(p*100)+'%'; set(0); await raf();
  try{ return await fn(set); } finally{ $('#busy').classList.remove('on'); K=1; initTextures(); } }
function download(blob,name){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name; document.body.appendChild(a); a.click(); setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},4000); }
const fname=s=>(s||'mappa').replace(/[^\p{L}\p{N} ._-]/gu,'').trim()||'mappa';
function show(v){ $$('.view').forEach(x=>x.classList.toggle('on',x.id==='v-'+v)); $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(v==='archive')renderArchive(); if(v==='print')initPrint(); if(v==='cut')initCut(); if(v==='new'&&!nm.inited)initNew(); }
$$('nav button').forEach(b=>b.onclick=()=>show(b.dataset.v));
function seg(el,cb){ el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ el.querySelectorAll('button').forEach(x=>x.classList.remove('on')); b.classList.add('on'); cb(b); }); }
function setSeg(el,attr,val){ el.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset[attr]===val)); }

/* ---------- archivio ---------- */
function renderArchive(){
  const maps=Object.values(LSget()).sort((a,b)=>(b.saved||0)-(a.saved||0)); const g=$('#mapGrid'); g.innerHTML='';
  const add=document.createElement('div'); add.className='tile add'; add.textContent='+ Nuova mappa'; add.onclick=()=>show('new'); g.appendChild(add);
  for(const m of maps){ const t=document.createElement('div'); t.className='tile'; const th=getTh(m.id);
    t.innerHTML=`<div class="th" style="${th?`background-image:url(${th})`:''}"></div><div class="in"><div class="nm"></div><div class="mt">${m.kind==='building'?'Edificio':'Spazio aperto'} · ${m.w}×${m.h} quadretti · ${LIGHTN[m.light]||''}</div><div class="ac"></div></div>`;
    t.querySelector('.nm').textContent=m.name;
    const ac=t.querySelector('.ac'); const B=(l,f)=>{ const b=document.createElement('button'); b.className='btn sm'; b.textContent=l; b.onclick=f; ac.appendChild(b); };
    B('Apri',()=>openEditor(m)); B('Stampa',()=>{ show('print'); $('#prMap').value=m.id; prSelect(); }); B('Duplica',()=>{ const all=LSget(); const c=JSON.parse(JSON.stringify(m)); c.id='m'+Date.now().toString(36); c.name=m.name+' (copia)'; c.saved=Date.now(); all[c.id]=c; LSset(all); const th2=getTh(m.id); if(th2)setTh(c.id,th2); renderArchive(); });
    B('Rinomina',()=>{ const n=prompt('Nuovo nome',m.name); if(n){ const all=LSget(); all[m.id].name=n; LSset(all); renderArchive(); } });
    B('Elimina',()=>{ if(confirm('Eliminare «'+m.name+'»? Non si può annullare.')){ const all=LSget(); delete all[m.id]; LSset(all); localStorage.removeItem('mdg_th_'+m.id); renderArchive(); } });
    t.querySelector('.th').onclick=()=>openEditor(m); g.appendChild(t); } }

/* ---------- nuova mappa ---------- */
const nm={kind:'outdoor',preset:'radura',w:30,h:22,light:'day',opts:{},seed:1,map:null,inited:false};
const TOG_OUT=[['fiume','Fiume'],['ponte','Ponte sul fiume'],['lago','Lago'],['sentiero','Sentiero'],['strada','Strada larga'],['rovine','Rovine'],['falo','Falò e tronchi'],['casse','Casse e botti al falò'],['pozzo','Pozzo'],['carro','Carro rovesciato'],['massi','Rocce'],['fiori','Cespugli con fiori'],['autunno','Foglie autunnali']];
const TOG_BLD=[['pozzo','Pozzo'],['falo','Falò fuori'],['carro','Carro rovesciato'],['fiori','Cespugli con fiori'],['autunno','Foglie autunnali']];
function initNew(){ nm.inited=true; seg($('#kindSeg'),b=>{ nm.kind=b.dataset.k; nm.preset=nm.kind==='building'?'locanda':'radura'; nm.w=nm.kind==='building'?30:30; nm.h=22; nm.map=null; applyPreset(); drawForm(); });
  seg($('#lightSeg'),b=>{ nm.light=b.dataset.l; if(nm.map){ nm.map.light=nm.light; showPreview(); } });
  $('#sw').oninput=e=>{ nm.w=+e.target.value; $('#swv').textContent=nm.w+' quadretti'; }; $('#sh').oninput=e=>{ nm.h=+e.target.value; $('#shv').textContent=nm.h+' quadretti'; };
  $('#bGen').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(false); }; $('#bVar').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(false); };
  $('#bKeep').onclick=()=>{ nm.seed=Math.floor(Math.random()*1e6)+1; doGen(true); };
  $('#bOpen').onclick=()=>{ if(!nm.map)return; nm.map.name=$('#nmName').value||nm.map.name; saveMap(nm.map,null); openEditor(nm.map); };
  applyPreset(); drawForm(); }
function applyPreset(){ if(nm.kind==='outdoor'){ nm.opts=Object.assign({ponte:true,cespugli:true},PRESETS.outdoor[nm.preset].o); } else nm.opts={stanze:PRESETS.building[nm.preset].stanze,alberi:.4,cespugli:true}; }
function drawForm(){
  const P=$('#presets'); P.innerHTML=''; const list=nm.kind==='outdoor'?PRESETS.outdoor:PRESETS.building;
  for(const k in list){ const b=document.createElement('button'); b.className='chip'+(nm.preset===k?' on':''); b.textContent=list[k].n; b.onclick=()=>{ nm.preset=k; applyPreset(); drawForm(); }; P.appendChild(b); }
  if(nm.kind==='building')for(const n of ['Torre','Cripta','Dungeon']){ const b=document.createElement('button'); b.className='chip dis'; b.innerHTML=n+'<small>in arrivo</small>'; P.appendChild(b); }
  $('#sw').value=nm.w; $('#sh').value=nm.h; $('#swv').textContent=nm.w+' quadretti'; $('#shv').textContent=nm.h+' quadretti'; setSeg($('#kindSeg'),'k',nm.kind); setSeg($('#lightSeg'),'l',nm.light);
  const T=$('#toggles'); T.innerHTML=''; const tg=nm.kind==='outdoor'?TOG_OUT:TOG_BLD;
  const slider=(lab,key,min,max,step,def,fmt)=>{ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${lab}</label><input type="range" min="${min}" max="${max}" step="${step}"><span class="v"></span>`; const i=r.querySelector('input'),v=r.querySelector('.v'); i.value=nm.opts[key]??def; v.textContent=fmt(+i.value); i.oninput=()=>{ nm.opts[key]=+i.value; v.textContent=fmt(+i.value); }; T.appendChild(r); };
  if(nm.kind==='building')slider('Numero di stanze','stanze',2,7,1,4,v=>v);
  slider('Quantità di alberi','alberi',0,1,.05,.5,v=>v<.12?'nessuno':v<.4?'pochi':v<.75?'medi':'molti');
  for(const [k,l] of tg){ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${l}</label><label class="sw"><input type="checkbox"><span></span></label>`; const i=r.querySelector('input'); i.checked=!!nm.opts[k]; i.onchange=()=>{ nm.opts[k]=i.checked; }; T.appendChild(r); }
  $('#nmName').placeholder=(list[nm.preset]||{}).n||'Mappa'; }
async function doGen(keep){
  const list=nm.kind==='outdoor'?PRESETS.outdoor:PRESETS.building; const name=$('#nmName').value||(list[nm.preset].n);
  const keepW=keep&&nm.map?nm.map.ground.water:null;
  const m=generate({kind:nm.kind,preset:nm.preset,w:nm.w,h:nm.h,seed:nm.seed,opts:Object.assign({},nm.opts,{preset:nm.preset}),light:nm.light,name},keepW); m.light=nm.light; m.name=name; nm.map=m; await showPreview(); $('#bOpen').disabled=false; }
async function showPreview(){ const m=nm.map; await busy('Disegno la mappa…',async p=>{ const cv=await renderMap(m,1,{prog:p,light:m.light}); const pv=$('#prev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.width='100%'; cv.style.height='auto'; }); }

/* ---------- salvataggio ---------- */
function saveMap(map,thumbCv){ const all=LSget(); map.saved=Date.now(); all[map.id]=map; try{ LSset(all); }catch(e){ alert('Spazio pieno nel browser: elimina qualche mappa vecchia.'); return false; }
  if(thumbCv){ const t=document.createElement('canvas'); t.width=420; t.height=Math.round(420*thumbCv.height/thumbCv.width); t.getContext('2d').drawImage(thumbCv,0,0,t.width,t.height); setTh(map.id,t.toDataURL('image/jpeg',.72)); }
  return true; }

/* ---------- editor ---------- */
let ed=null; const SNAP=.5;
async function openEditor(map){
  ed={map:JSON.parse(JSON.stringify(map)),zoom:.7,sel:null,tool:'sel',undo:[],redo:[],drag:null,dirty:false};
  show('editor'); $$('nav button').forEach(b=>b.classList.remove('on'));
  $('#edName').value=ed.map.name; setSeg($('#edLight'),'l',ed.map.light); setSeg($('.tools'),'t','sel'); $$('.tools [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==='sel'));
  await busy('Preparo l\'editor…',async p=>{ K=1; initTextures(); ed.under=await renderUnder(ed.map,1,p); });
  const W=ed.map.w*S,H=ed.map.h*S; for(const id of ['cv','ov']){ $('#'+id).width=W; $('#'+id).height=H; } ed.comp=document.createElement('canvas'); ed.comp.width=W; ed.comp.height=H;
  $('#zoom').value=Math.round(Math.min(1.1,Math.max(.35,(window.innerWidth-560)/W))*100); ed.zoom=$('#zoom').value/100; applyZoom();
  edWalls(); edPaint(); buildLib(); edProps(); }
function applyZoom(){ for(const id of ['cv','ov']){ $('#'+id).style.width=ed.map.w*S*ed.zoom+'px'; $('#'+id).style.height=ed.map.h*S*ed.zoom+'px'; } }
function edWalls(){ const W=ed.map.w*S,H=ed.map.h*S; const cv=document.createElement('canvas'); cv.width=W; cv.height=H; const c=cv.getContext('2d'); c.drawImage(ed.under,0,0); K=1; GL.shadows=true; initTextures(); drawWallsOn(c,ed.map); ed.base=cv; }
let paintQ=false;
function edPaint(){ if(paintQ)return; paintQ=true; requestAnimationFrame(()=>{ paintQ=false; if(!ed)return;
  K=1; GL.shadows=true; initTextures(); const c=ed.comp.getContext('2d'); c.clearRect(0,0,ed.comp.width,ed.comp.height); c.drawImage(ed.base,0,0); drawObjects(c,ed.map,1); lightPass(c,ed.map,ed.map.light);
  $('#cv').getContext('2d').drawImage(ed.comp,0,0); drawOv(); }); }
function drawOv(extra){ const o=$('#ov').getContext('2d'); o.clearRect(0,0,$('#ov').width,$('#ov').height);
  if(ed.tool==='muri'||ed.tool==='gomma'){ o.strokeStyle='rgba(255,230,150,.16)'; o.lineWidth=1; o.beginPath(); for(let x=0;x<=ed.map.w;x++){o.moveTo(x*S,0);o.lineTo(x*S,ed.map.h*S);} for(let y=0;y<=ed.map.h;y++){o.moveTo(0,y*S);o.lineTo(ed.map.w*S,y*S);} o.stroke(); }
  const s=ed.sel&&ed.map.objects.find(q=>q.id===ed.sel); if(s){ const [ex,ey]=OBJ[s.type].ext(s); o.save(); o.translate(s.x*S,s.y*S); o.rotate((s.rot||0)*Math.PI/180); o.scale(s.s||1,s.s||1); o.strokeStyle='#ffd45a'; o.lineWidth=2/ed.zoom/(s.s||1); o.setLineDash([8,5]); o.strokeRect(-ex,-ey,ex*2,ey*2); o.restore(); }
  if(extra)extra(o); }
function snapshot(){ return JSON.stringify({o:ed.map.objects,w:ed.map.ground.walls}); }
function pushUndo(){ ed.undo.push(snapshot()); if(ed.undo.length>60)ed.undo.shift(); ed.redo=[]; ed.dirty=true; }
function restore(s){ const d=JSON.parse(s); ed.map.objects=d.o; ed.map.ground.walls=d.w; if(!ed.map.objects.some(q=>q.id===ed.sel))ed.sel=null; edWalls(); edPaint(); edProps(); }
function undo(){ if(!ed||!ed.undo.length)return; ed.redo.push(snapshot()); restore(ed.undo.pop()); } function redo(){ if(!ed||!ed.redo.length)return; ed.undo.push(snapshot()); restore(ed.redo.pop()); }
$('#bUndo').onclick=undo; $('#bRedo').onclick=redo;
function ptr(e){ const r=$('#ov').getBoundingClientRect(); return [(e.clientX-r.left)/r.width*ed.map.w,(e.clientY-r.top)/r.height*ed.map.h]; }
function hit(x,y){ const objs=[...ed.map.objects].sort((a,b)=>(OBJ[b.type].z-OBJ[a.type].z)||(b.y-a.y)); for(const o of objs){ if(OBJ[o.type].z===0&&false)continue; const [ex,ey]=OBJ[o.type].ext(o); const dx=(x-o.x)*S,dy=(y-o.y)*S,a=-(o.rot||0)*Math.PI/180; const lx=(dx*Math.cos(a)-dy*Math.sin(a))/(o.s||1),ly=(dx*Math.sin(a)+dy*Math.cos(a))/(o.s||1); if(Math.abs(lx)<=ex&&Math.abs(ly)<=ey)return o; } return null; }
const ovEl=$('#ov');
ovEl.addEventListener('pointerdown',e=>{ if(!ed)return; ovEl.setPointerCapture(e.pointerId); const [x,y]=ptr(e);
  if(ed.tool==='sel'){ const o=hit(x,y); ed.sel=o?o.id:null; edProps(); if(o){ pushUndo(); ed.drag={dx:o.x-x,dy:o.y-y,o,moved:false}; } drawOv(); edPaint(); }
  else if(ed.tool==='muri'){ const vx=Math.round(x),vy=Math.round(y); ed.drag={vx,vy,ex:vx,ey:vy}; }
  else if(ed.tool==='gomma'){ pushUndo(); ed.drag={erase:true}; eraseAt(x,y); } });
ovEl.addEventListener('pointermove',e=>{ if(!ed||!ed.drag)return; const [x,y]=ptr(e); const d=ed.drag;
  if(d.o){ let nx=x+d.dx,ny=y+d.dy; if($('#snap').checked){ nx=Math.round(nx/SNAP)*SNAP; ny=Math.round(ny/SNAP)*SNAP; } d.o.x=nx; d.o.y=ny; d.moved=true; edPaint(); }
  else if(d.vx!=null){ const dx=x-d.vx,dy=y-d.vy; if(Math.abs(dx)>=Math.abs(dy)){ d.ex=Math.round(x); d.ey=d.vy; } else { d.ex=d.vx; d.ey=Math.round(y); } drawOv(o=>{ o.strokeStyle='#ffd45a'; o.lineWidth=6; o.lineCap='round'; o.beginPath(); o.moveTo(d.vx*S,d.vy*S); o.lineTo(d.ex*S,d.ey*S); o.stroke(); }); }
  else if(d.erase)eraseAt(x,y); });
ovEl.addEventListener('pointerup',()=>{ if(!ed||!ed.drag)return; const d=ed.drag; ed.drag=null;
  if(d.vx!=null){ if(d.ex!==d.vx||d.ey!==d.vy){ pushUndo(); const set=new Set(ed.map.ground.walls.map(s=>s.join(','))); if(d.ey===d.vy){ const a=Math.min(d.vx,d.ex),b=Math.max(d.vx,d.ex); for(let i=a;i<b;i++)set.add([i,d.vy,i+1,d.vy].join(',')); } else { const a=Math.min(d.vy,d.ey),b=Math.max(d.vy,d.ey); for(let i=a;i<b;i++)set.add([d.vx,i,d.vx,i+1].join(',')); } ed.map.ground.walls=[...set].map(s=>s.split(',').map(Number)); edWalls(); edPaint(); } else drawOv(); }
  else if(d.erase){ edWalls(); edPaint(); }
  else if(d.o&&!d.moved){ ed.undo.pop(); } edProps(); });
function eraseAt(x,y){ const before=ed.map.ground.walls.length; ed.map.ground.walls=ed.map.ground.walls.filter(s=>{ const mx=(s[0]+s[2])/2,my=(s[1]+s[3])/2; return Math.hypot(mx-x,my-y)>.55; }); if(ed.map.ground.walls.length!==before){ edWalls(); edPaint(); } }
$$('.tools [data-t]').forEach(b=>b.onclick=()=>{ ed.tool=b.dataset.t; $$('.tools [data-t]').forEach(x=>x.classList.toggle('on',x===b)); drawOv(); });
$('#zoom').oninput=e=>{ if(!ed)return; ed.zoom=e.target.value/100; applyZoom(); };
seg($('#edLight'),b=>{ if(ed){ ed.map.light=b.dataset.l; ed.dirty=true; edPaint(); } });
$('#edName').oninput=e=>{ if(ed){ ed.map.name=e.target.value; ed.dirty=true; } };
async function edSave(){ if(!ed)return false; K=1; initTextures(); const ok=saveMap(ed.map,ed.comp); ed.dirty=false; return ok; }
$('#bSave').onclick=async()=>{ if(await edSave()){ const b=$('#bSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='Salva',1400); } };
$('#bPrint').onclick=async()=>{ await edSave(); show('print'); $('#prMap').value=ed.map.id; prSelect(); };
function mkObj(type){ const d={id:Date.now()+Math.floor(Math.random()*999),type,rot:0,s:1,seed:Math.floor(Math.random()*1e6)+1};
  if(type==='albero'){d.r=50;d.pal='verde';} if(type==='cespuglio'){d.r=26;} if(type==='roccia'){d.r=18;} if(type==='tavolo_lungo'){d.len=3;} if(type==='ponte'){d.len=200;d.wid=58;} if(type==='porta'){d.len=44;} if(type==='titolo'){d.text=ed.map.name;} return d; }
function buildLib(){ const L=$('#lib'); L.innerHTML=''; for(const cat of CATS){ const h=document.createElement('h3'); h.textContent=cat; L.appendChild(h); const w=document.createElement('div'); w.className='lib'; for(const k in OBJ){ if(OBJ[k].cat!==cat)continue; const b=document.createElement('button'); b.className='chip'; b.textContent=OBJ[k].n; b.onclick=()=>{ if(!ed)return; pushUndo(); const st=$('#stage'); const o=mkObj(k); o.x=(st.scrollLeft+st.clientWidth/2-20)/ed.zoom/S; o.y=(st.scrollTop+st.clientHeight/2-20)/ed.zoom/S; o.x=Math.min(ed.map.w-1,Math.max(1,Math.round(o.x*2)/2)); o.y=Math.min(ed.map.h-1,Math.max(1,Math.round(o.y*2)/2)); ed.map.objects.push(o); ed.sel=o.id; ed.tool='sel'; $$('.tools [data-t]').forEach(x=>x.classList.toggle('on',x.dataset.t==='sel')); edProps(); edPaint(); }; w.appendChild(b); } L.appendChild(w); } }
function selObj(){ return ed&&ed.sel?ed.map.objects.find(q=>q.id===ed.sel):null; }
function edProps(){ const o=selObj(),P=$('#props'),B=$('#propBtns'); if(!o){ P.textContent='Clicca un oggetto sulla mappa.'; B.style.display='none'; return; }
  P.innerHTML=`<b>${OBJ[o.type].n}</b><br>Rotazione ${Math.round(o.rot||0)}° · Scala ${(o.s||1).toFixed(2)}`; B.style.display='flex'; B.innerHTML='';
  const add=(l,f)=>{ const b=document.createElement('button'); b.className='btn sm'; b.textContent=l; b.onclick=()=>{ f(); edProps(); edPaint(); }; B.appendChild(b); };
  add('⟲ 15°',()=>act(o=>o.rot=((o.rot||0)-15+360)%360)); add('⟳ 15°',()=>act(o=>o.rot=((o.rot||0)+15)%360)); add('90°',()=>act(o=>o.rot=((o.rot||0)+90)%360));
  add('− scala',()=>act(o=>o.s=Math.max(.3,(o.s||1)/1.1))); add('+ scala',()=>act(o=>o.s=Math.min(4,(o.s||1)*1.1)));
  add('Duplica',dup); add('Elimina',del);
  if(o.type==='albero'){ const s=document.createElement('select'); for(const k of Object.keys(TREE_PAL).filter(k=>k!=='cespuglio')){ const op=document.createElement('option'); op.value=k; op.textContent=k; s.appendChild(op); } s.value=o.pal||'verde'; s.onchange=()=>{ pushUndo(); o.pal=s.value; edPaint(); }; B.appendChild(s); }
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
async function prGo(){ const m=prMap(); if(!m)return; const K2=+$('#prQ').value; const light=$('#prLight .on').dataset.l; const plan=planSheets(m.w,m.h,$('#prOri').value);
  await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ const big=await renderMap(m,K2,{prog:q=>p(q*.75),light}); const blob=await buildMapPdf(big,K2,m,plan,{lowInk:$('#prInk').checked,prog:q=>p(.75+q*.25)}); download(blob,fname(m.name)+' - A4.pdf'); }); }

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

/* ---------- impostazioni ---------- */
$('#bExp').onclick=()=>{ const all=LSget(); const th={}; for(const id in all)th[id]=getTh(id); download(new Blob([JSON.stringify({maps:all,th})],{type:'application/json'}),'mappe-di-gioco-backup.json'); };
$('#bImp').onchange=async e=>{ const f=e.target.files[0]; if(!f)return; try{ const d=JSON.parse(await f.text()); const all=LSget(); Object.assign(all,d.maps||{}); LSset(all); for(const id in (d.th||{}))if(d.th[id])setTh(id,d.th[id]); alert('Mappe importate.'); renderArchive(); }catch(err){ alert('File non valido.'); } };

/* ---------- avvio ---------- */
initTextures(); renderArchive();
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
