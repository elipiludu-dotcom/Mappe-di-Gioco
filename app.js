/* Mappe di Gioco - interfaccia */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LSget=()=>{try{const a=JSON.parse(localStorage.getItem('mdg_maps')||'{}'); for(const id in a)if(a[id]&&a[id].objects)a[id].objects=a[id].objects.filter(o=>o.type!=='stalagmite'); return a}catch(e){return {}}};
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
    t.innerHTML=`<div class="th" style="${th?`background-image:url(${th})`:''}"></div><div class="in"><div class="nm"></div><div class="mt">${m.preset==='panoramica'?'Città / regione · un foglio':m.preset==='regione'?'Regione · un foglio':(m.kind==='building'?'Edificio':'Spazio aperto')+' · '+m.w+'×'+m.h+' quadretti · '+(LIGHTN[m.light]||'')}</div><div class="ac"></div></div>`;
    t.querySelector('.nm').textContent=m.name;
    const ac=t.querySelector('.ac'); const B=(l,f)=>{ const b=document.createElement('button'); b.className='btn sm'; b.textContent=l; b.onclick=f; ac.appendChild(b); };
    B('Apri',()=>isReg(m)?rgOpen(m):openEditor(m)); if(m.cfg)B('Parametri',()=>isReg(m)?rgParams(m):ctLoad(m)); B('Stampa',()=>{ show('print'); $('#prMap').value=m.id; prSelect(); }); B('Duplica',()=>{ const all=LSget(); const c=JSON.parse(JSON.stringify(m)); c.id='m'+Date.now().toString(36); c.name=m.name+' (copia)'; c.saved=Date.now(); all[c.id]=c; LSset(all); const th2=getTh(m.id); if(th2)setTh(c.id,th2); renderArchive(); });
    B('Esporta',()=>download(new Blob([JSON.stringify(m)],{type:'application/json'}),fname(m.name)+'.mappa.json')); B('Rinomina',()=>{ const n=prompt('Nuovo nome',m.name); if(n){ const all=LSget(); all[m.id].name=n; LSset(all); renderArchive(); } });
    B('Elimina',()=>{ if(confirm('Eliminare «'+m.name+'»? Non si può annullare.')){ const all=LSget(); delete all[m.id]; LSset(all); localStorage.removeItem('mdg_th_'+m.id); renderArchive(); } });
    t.querySelector('.th').onclick=()=>openEditor(m); g.appendChild(t); } }

/* ---------- nuova mappa, a passi ---------- */
const nm={kind:'outdoor',preset:null,w:28,h:20,custom:false,light:'day',opts:{},map:null,seed:1,step:0,hist:[],inited:false};
const SIZES=[['Piccola',14,20],['Media',28,20],['Grande',35,30]];
const SOILN=[['verde','Erba verde'],['rigogliosa','Erba rigogliosa'],['secca','Erba secca'],['autunno','Autunno'],['terra','Terra battuta'],['sabbia','Sabbia'],['neve','Neve'],['vulcano','Vulcano'],['roccia','Roccia scura']];
const MURIN=[['pietra','Pietra'],['pietra_sottile','Pietra sottile'],['pietra_spessa','Da castello'],['castello','Conci squadrati'],['mattoni','Mattoni'],['intonaco','Intonaco'],['legno','Legno']];
const PAVN={lastre:'Lastre grigie',marmo:'Marmo',rossa:'Pietra rossa',umida:'Pietra umida',scacchi:'Scacchiera',losanghe:'Mosaico',rilievi:'Rilievi',chiara:'Lastre chiare',parquet:'Parquet',corsia:'Corsia blu',torre_grigia:'Grigio scuro',basalto:'Basalto',wood:'Assi di legno',dirt:'Terra'};
/* figure: m = miniatura di materiale, o = oggetto */
const COSE_OUT=[['Acqua e rupi',[['fiume','Fiume',{m:'w_fiume'}],['ponte','Ponte sul fiume',{o:'ponte'}],['lago','Lago',{m:'w_lago'}],['sabbia','Spiaggia sul lago',{m:'p_sand'}],['palude','Palude',{m:'p_swamp'}],['rupi','Rupi',{m:'w_rupe'}]]],
  ['Strade',[['sentiero','Sentiero',{m:'p_sentiero'}],['strada','Strada larga',{m:'p_strada'}]]],
  ['Accampamento',[['falo','Falò e tronchi',{o:'falo'}],['casse','Casse al falò',{o:'cassa'}],['tende','Tende e panche',{o:'tenda'}],['carro','Carro rovesciato',{o:'carro'}],['pozzo','Pozzo',{o:'pozzo'}]]],
  ['Luoghi',[['rovine','Rovine',{o:'colonna_caduta'}],['cimitero','Cimitero',{o:'lapide'}],['campi','Campi coltivati',{m:'p_field'}],['fieno','Balle di fieno',{o:'fieno'}]]],
  ['Natura',[['massi','Rocce',{o:'roccia'}],['erbaalta','Erba alta',{m:'p_tall'}],['ghiaia','Pietrisco',{m:'p_rubble'}],['fiori','Fiori',{o:'cespuglio'}],['autunno','Foglie',{m:'p_leaves'}]]],
  ['Per giocare',[['segnaDif','Icone terreno difficile',{i:'⚠️'}]]]];
const COSE_TIPO={dungeon:[['Pericoli',[['lava','Pozze di lava',{m:'w_lava'}]]]],cripta:[['Pericoli',[['lava','Pozze di lava',{m:'w_lava'}]]]],
  prigione:[],prigione_sott:[],via:[],
  grotta:[['Dentro la grotta',[['lava','Pozze di lava',{m:'w_lava'}],['falo','Falò',{o:'falo'}],['segnaDif','Icone terreno difficile',{i:'⚠️'}]]]]};
const COSE_BLD=[['Fuori dall\'edificio',[['pozzo','Pozzo',{o:'pozzo'}],['falo','Falò',{o:'falo'}],['carro','Carro rovesciato',{o:'carro'}],['fiori','Fiori',{o:'cespuglio'}],['autunno','Foglie',{m:'p_leaves'}]]]];
const nmList=()=>nm.kind==='outdoor'?PRESETS.outdoor:PRESETS.building;
const nmPrig=()=>nm.kind==='building'&&PRIGT.includes((PRESETS.building[nm.preset]||{}).tipo);
const nmLoc=()=>nm.kind==='building'&&nm.preset==='locanda';
const nmAuto=()=>nmPrig()||nmLoc(); /* la grandezza segue le scelte del passo 4 */
const nmFissa=()=>nm.preset?(nmPrig()?prigMisura(nm.opts):nmLoc()?locMisura(nm.opts):(nmList()[nm.preset]||{}).misura):null;
const nmTipo=()=>nm.kind==='building'&&nm.preset?(PRESETS.building[nm.preset]||{}).tipo:null;
const nmSotto=()=>['dungeon','cripta','grotta','prigione','prigione_sott'].includes(nmTipo());
const nmSteps=()=>['Dove','Grandezza',nm.kind==='outdoor'?'Terreno':'Muri e suolo','Cosa c\'è','Atmosfera'];
const sheetsTxt=(w,h)=>{ const p=planSheets(w,h,'auto','A4'),n=p.cols*p.rows; return n+(n===1?' foglio A4':' fogli A4'); };
function applyPreset(){ const f=nmFissa(); if(f){ if(!nm.fissa)nm.prima=[nm.w,nm.h,nm.custom]; nm.fissa=true; nm.w=f[0]; nm.h=f[1]; nm.custom=false; } else if(nm.fissa){ nm.fissa=false; [nm.w,nm.h,nm.custom]=nm.prima; }
  if(!nm.preset){ nm.opts={}; return; } const keep=nm.opts.usura;
  if(nm.kind==='outdoor')nm.opts=Object.assign({ponte:true,cespugli:true,segnaDif:true},PRESETS.outdoor[nm.preset].o); else nm.opts={stanze:PRESETS.building[nm.preset].stanze,alberi:.4,cespugli:true,muri:PRESETS.building[nm.preset].muri||'pietra',pavimento:'auto'};
  if(keep!=null)nm.opts.usura=keep; if(nmLoc())nm.opts.alberi=0; if(nmAuto())[nm.w,nm.h]=nmFissa(); }
function initNew(){ nm.inited=true;
  $('#bBack').onclick=()=>goStep(nm.step-1);
  $('#bNext').onclick=()=>{ if(nm.step<4)goStep(nm.step+1); else newVariant(false); };
  $('#bGen').onclick=()=>newVariant(false); $('#bVar').onclick=()=>newVariant(false); $('#bKeep').onclick=()=>newVariant(true);
  $('#bPrevVar').onclick=prevVariant;
  $('#nmName').oninput=e=>{ if(nm.map)nm.map.name=e.target.value||(PRESETS[nm.map.kind==='building'?'building':'outdoor'][nm.map.preset]||{}).n||'Mappa'; };
  $('#bOpen').onclick=()=>{ if(!nm.map)return; nm.map.name=$('#nmName').value||nm.map.name; saveMap(nm.map,$('#prev canvas')); openEditor(nm.map); };
  $('#bSaveNew').onclick=()=>{ if(!nm.map)return; nm.map.name=$('#nmName').value||nm.map.name; if(saveMap(nm.map,$('#prev canvas'))){ const b=$('#bSaveNew'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='💾 Salva',1500); } }; }
function resetNew(){ Object.assign(nm,{fissa:false,kind:'outdoor',preset:null,w:28,h:20,custom:false,light:'day',opts:{},map:null,seed:1,step:0,hist:[]}); $('#nmName').value=''; emptyPrev(); drawWizard(); }
function goStep(i){ nm.step=Math.max(0,Math.min(4,i)); drawWizard(); $('#v-new').scrollTop=0; }
function emptyPrev(){ $('#prev').innerHTML=nm.preset?`<img class="ex" src="${LUOGHI[nm.preset]||''}" alt=""><p class="hint">Questo è solo un esempio: premi «Genera» per creare la tua mappa.</p>`:'<div class="hint" style="padding:90px 0">Scegli un luogo.</div>'; }
function drawWizard(){
  const B=$('#wbody'); B.innerHTML=''; const names=nmSteps(); const st=$('#wsteps'); st.innerHTML='';
  names.forEach((n,i)=>{ const b=el('button',i===nm.step?'on':''); b.append(el('b','',String(i+1)),el('span','',n)); b.disabled=i>0&&!nm.preset; b.onclick=()=>goStep(i); st.appendChild(b); });
  const q=t=>B.appendChild(el('div','wq',t)), sub=t=>B.appendChild(el('div','wsub',t));
  const big=(opts,cur,cb,cls)=>{ const d=el('div','wbig'+(cls?' '+cls:'')); for(const [v,l] of opts){ const b=el('button',v===cur?'on':'',l); b.onclick=()=>cb(v); d.appendChild(b); } B.appendChild(d); };
  const grid=list=>{ const g=el('div','g3'); thumbQ=thumbQ.filter(x=>x[0].isConnected); for(const c of list){ const b=el('button','card2'+(c.o?' o':'')+(c.on?' on':'')); let i;
      if(c.i){ i=el('div','ico',c.i); } else { i=el('img'); i.alt=''; if(c.o){ if(THUMBS[c.o])i.src=THUMBS[c.o]; else thumbQ.push([i,c.o]); } else i.src=c.src; }
      b.append(i,el('span','',c.label)); b.onclick=c.click; g.appendChild(b); } B.appendChild(g); if(thumbQ.length)thumbRun(); };
  const pick=(key,list,def,cur)=>grid(list.map(([v,l,src])=>({label:l,src,i:src?null:'✨',on:(nm.opts[key]??def)===v,click:()=>{ nm.opts[key]=v; drawWizard(); }})));
  const stepper=(label,val,txt,min,max,cb)=>{ const d=el('div','wstep'); const m=el('button','','−'),p=el('button','','+'); m.onclick=()=>{ cb(Math.max(min,val-1)); drawWizard(); }; p.onclick=()=>{ cb(Math.min(max,val+1)); drawWizard(); }; d.append(el('span','',label),m,el('b','',txt),p); B.appendChild(d); };
  const amount=(key,levels,def)=>{ const cur=nm.opts[key]??def; let best=levels[0]; for(const l of levels)if(Math.abs(l[0]-cur)<=Math.abs(best[0]-cur)+1e-9)best=l; big(levels,best[0],v=>{ nm.opts[key]=v; drawWizard(); },'three'); B.lastChild.style.gridTemplateColumns='repeat(4,1fr)'; };
  const tipo=nmTipo(),sotto=nmSotto();
  if(nm.step===0){ q('Dove si svolge la scena?');
    big([['outdoor','🌲 All\'aperto'],['building','🏰 Al chiuso']],nm.kind,v=>{ if(v===nm.kind)return; nm.kind=v; nm.preset=null; nm.opts={}; if(!nm.map)emptyPrev(); drawWizard(); });
    sub('Scegli il luogo'); grid(Object.entries(nmList()).map(([k,v])=>({label:v.n,src:LUOGHI[k],on:nm.preset===k,click:()=>{ nm.preset=k; applyPreset(); if(!nm.map)emptyPrev(); drawWizard(); }}))); }
  else if(nm.step===1&&nmFissa()){ q('Quanto grande?'); B.appendChild(el('p','hint',nmAuto()?`La grandezza segue il numero di ${nmLoc()?'camere':'celle e stanze'} che scegli al passo 4. Ora: ${nm.w} × ${nm.h} quadretti, ${sheetsTxt(nm.w,nm.h)}.`:`Questo luogo ha una pianta tutta sua: ${nm.w} × ${nm.h} quadretti, ${sheetsTxt(nm.w,nm.h)}. Vai avanti.`)); }
  else if(nm.step===1){ q('Quanto grande?'); const d=el('div','wsz'); const isSize=(w,h)=>!nm.custom&&nm.w===w&&nm.h===h;
    for(const [n,w,h] of SIZES){ const b=el('button',isSize(w,h)?'on':''); b.append(el('div','',n),el('small','',w+' × '+h+' quadretti'),el('small','',sheetsTxt(w,h))); b.onclick=()=>{ nm.w=w; nm.h=h; nm.custom=false; drawWizard(); }; d.appendChild(b); }
    const c=el('button',nm.custom?'on':''); c.append(el('div','','Su misura'),el('small','','scegli tu con − e +'),el('small','',nm.custom?sheetsTxt(nm.w,nm.h):' ')); c.onclick=()=>{ nm.custom=true; drawWizard(); }; d.appendChild(c); B.appendChild(d);
    if(nm.custom){ stepper('Larghezza',nm.w,nm.w+' quadretti',14,42,v=>nm.w=v); stepper('Altezza',nm.h,nm.h+' quadretti',10,30,v=>nm.h=v); }
    B.appendChild(el('p','hint','Un quadretto = 2,54 cm sul foglio = 1,5 m nel gioco.')); }
  else if(nm.step===2&&nmFissa()&&!nmAuto()&&nm.kind==='outdoor'){ q('Che stagione è?'); big([[false,'☀ Senza neve'],[true,'❄ Inverno']],!!nm.opts.inverno,v=>{ nm.opts.inverno=v; drawWizard(); });
    if(nm.opts.inverno){ sub('Neve sui tetti e sugli oggetti'); big([[true,'Sì'],[false,'No']],nm.opts.neveEdifici!==false,v=>{ nm.opts.neveEdifici=v; drawWizard(); }); B.appendChild(el('p','hint','Il terreno si copre di neve, il mare e i laghi di ghiaccio.')); }
    else B.appendChild(el('p','hint','Il terreno di questo luogo è già pronto. Vai avanti.')); }
  else if(nm.step===2&&nmFissa()&&!nmAuto()&&['cattedrale','castello'].includes(nm.preset)){ q('Che terreno c\'è intorno?'); pick('erba',SOILN.map(([k,n])=>[k,n,MINI['s_'+k]]),nm.preset==='castello'?'terra':'verde'); B.appendChild(el('p','hint','Muri e pavimenti di questo luogo sono già scelti.')); }
  else if(nm.step===2&&nmFissa()&&!nmAuto()){ q('Di cosa è fatto?'); B.appendChild(el('p','hint',nm.kind==='outdoor'?'Il terreno di questo luogo è già pronto. Vai avanti.':'Muri e pavimenti di questo luogo sono già scelti. Potrai cambiare i quadretti nell\'editor.')); }
  else if(nm.step===2){
    if(nm.kind==='outdoor'){ q('Che terreno c\'è?'); pick('erba',SOILN.map(([k,n])=>[k,n,MINI['s_'+k]]),'verde'); }
    else { q('Di cosa è fatto?');
      if(tipo!=='grotta'){ sub('Muri'); pick('muri',MURIN.map(([k,n])=>[k,n,MINI['m_'+k]]),'pietra'); sub('Pavimento'); pick('pavimento',[['auto','Automatico',null],...FLOORKINDS.filter(f=>f[0]!=='stone'&&f[0]!=='abisso').map(f=>[f[0],PAVN[f[0]]||f[1],MINI['f_'+f[0]]])],'auto'); }
      if(sotto&&tipo!=='prigione_sott'){ sub('Fuori dalle stanze'); pick('fuori',[['bianco','Bianco (per stampare)',MINI.s_bianco],['grigio','Grigio',MINI.s_grigio],['nero','Nero',MINI.s_nero]],'bianco'); } } }
  else if(nm.step===3&&nmFissa()&&!nmAuto()){ q('Cosa ci mettiamo?'); B.appendChild(el('p','hint','Qui è già tutto arredato: vai avanti. Con «Variante» cambiano alcuni dettagli.')); }
  else if(nm.step===3){ q('Cosa ci mettiamo?'); if(!nmPrig())B.appendChild(el('p','hint','Tocca per aggiungere o togliere.'));
    if(nm.kind==='building'&&tipo==='bottega'){ const v=Math.min(2,nm.opts.stanze??2); stepper('Stanze',v,v===1?'solo bottega':'con retro',1,2,x=>nm.opts.stanze=x); }
    else if(nm.kind==='building'&&!nmLoc()&&!['capanna','stalla','cappella','prigione','prigione_sott','via'].includes(tipo)){ const max=sotto?10:7,v=nm.opts.stanze??4; stepper(sotto?(tipo==='grotta'?'Caverne':'Sale'):'Stanze',v,String(v),1,max,x=>nm.opts.stanze=x); }
    if(nmPrig()){ const n=prigN(nm.opts), upd=()=>{ [nm.w,nm.h]=nmFissa(); };
      stepper('Celle',n.celle,String(n.celle),2,12,x=>{ nm.opts.celle=x; upd(); });
      stepper('Stanze di servizio',n.servizio,['guardie','guardie e torture','guardie, torture, armeria','guardie, torture, armeria, magazzino'][n.servizio-1],1,4,x=>{ nm.opts.servizio=x; upd(); });
      B.appendChild(el('p','hint',`La mappa sarà di ${nm.w} × ${nm.h} quadretti, ${sheetsTxt(nm.w,nm.h)}.`)); }
    if(nmLoc()){ const n=locCamere(nm.opts); stepper('Camere per gli ospiti',n,String(n),2,8,x=>{ nm.opts.camere=x; [nm.w,nm.h]=nmFissa(); });
      B.appendChild(el('p','hint',`La mappa sarà di ${nm.w} × ${nm.h} quadretti, ${sheetsTxt(nm.w,nm.h)}.`)); }
    if(tipo==='via')B.appendChild(el('p','hint','Qui è già tutto pronto: vai avanti.'));
    if(!sotto&&tipo!=='via'){ sub('Alberi'); amount('alberi',[[0,'Nessuno'],[.25,'Pochi'],[.55,'Medi'],[1,'Molti']],.5); }
    if(nm.kind==='outdoor'){ sub('Fango'); amount('fango',[[0,'Niente'],[.2,'Poco'],[.5,'Abbastanza'],[.9,'Tanto']],.2); }
    for(const [t,l] of (nm.kind==='outdoor'?COSE_OUT:(COSE_TIPO[tipo]||COSE_BLD))){ sub(t); grid(l.map(([k,n,pic])=>({label:n,src:pic.m?MINI[pic.m]:null,o:pic.o,i:pic.i,on:!!nm.opts[k],click:()=>{ nm.opts[k]=!nm.opts[k]; drawWizard(); }}))); } }
  else { q('Che atmosfera?'); sub('Quanto è vissuto il luogo');
    big([[0,'✨ Curato'],[1,'🪵 Vissuto'],[2,'🕸 Abbandonato']],+(nm.opts.usura??1),v=>{ nm.opts.usura=v; drawWizard(); },'three');
    sub('Luce'); big([['day','☀ Giorno'],['night','☾ Notte'],['torch','🔥 Torce']],nm.light,v=>{ nm.light=v; drawWizard(); if(nm.map){ nm.map.light=v; showPreview(); } },'three'); }
  $('#bBack').style.display=nm.step?'':'none'; $('#bNext').textContent=nm.step<4?'Avanti: '+names[nm.step+1]+' →':'✨ Genera la mappa'; $('#bNext').disabled=!nm.preset;
  $('#bGen').disabled=!nm.preset; $('#bGen').style.display=nm.step<4?'':'none'; updPrevBar(); }
function updPrevBar(){ $('#bVar').disabled=!nm.map; $('#bOpen').disabled=!nm.map; $('#bSaveNew').disabled=!nm.map; $('#bPrevVar').disabled=!nm.hist.length;
  $('#bKeep').style.display=nm.map&&!(PRESETS.outdoor[nm.map.preset]||{}).misura&&nm.map.kind!=='building'&&nm.map.ground.water.some(f=>f.kind==='river')&&nm.kind==='outdoor'?'':'none';
  $('#nmName').placeholder=nm.preset?nmList()[nm.preset].n:'Nome mappa';
  const m=nm.map; $('#nmInfo').textContent=m?`${m.w} × ${m.h} quadretti · ${sheetsTxt(m.w,m.h)}`:(nm.preset?`${nmList()[nm.preset].n} · ${nm.w} × ${nm.h} quadretti · ${sheetsTxt(nm.w,nm.h)}`:''); }
/* ogni mappa mostrata resta in memoria, per poter tornare indietro */
const snapNew=()=>({map:JSON.stringify(nm.map),kind:nm.kind,preset:nm.preset,w:nm.w,h:nm.h,custom:nm.custom,light:nm.light,opts:JSON.stringify(nm.opts),name:$('#nmName').value});
async function newVariant(keep){ if(!nm.preset)return; const before=nm.map?snapNew():null; nm.seed=Math.floor(Math.random()*1e6)+1;
  const name=$('#nmName').value||nmList()[nm.preset].n; const keepW=keep&&nm.map?nm.map.ground.water:null;
  const m=generate({kind:nm.kind,preset:nm.preset,w:nm.w,h:nm.h,seed:nm.seed,opts:Object.assign({},nm.opts,{preset:nm.preset}),light:nm.light,name},keepW); m.light=nm.light; m.name=name;
  if(before){ nm.hist.push(before); if(nm.hist.length>20)nm.hist.shift(); } nm.map=m; updPrevBar(); await showPreview(); }
async function prevVariant(){ const p=nm.hist.pop(); if(!p)return; Object.assign(nm,{map:JSON.parse(p.map),kind:p.kind,preset:p.preset,w:p.w,h:p.h,custom:p.custom,light:p.light,opts:JSON.parse(p.opts)}); $('#nmName').value=p.name; drawWizard(); await showPreview(); }
async function showPreview(){ const m=nm.map; await busy('Disegno la mappa…',async p=>{ const cv=await renderMap(m,qualK(m),{prog:p,light:m.light}); const pv=$('#prev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.maxWidth='100%'; cv.style.maxHeight='62vh'; cv.style.width='auto'; cv.style.height='auto'; }); }

/* ---------- salvataggio ---------- */
function saveMap(map,thumbCv){ const all=LSget(); map.saved=Date.now(); all[map.id]=map; try{ LSset(all); }catch(e){ alert('Spazio pieno nel browser: elimina qualche mappa vecchia.'); return false; }
  bkWrite(map).catch(()=>{});
  if(thumbCv){ const t=document.createElement('canvas'); t.width=420; t.height=Math.round(420*thumbCv.height/thumbCv.width); t.getContext('2d').drawImage(thumbCv,0,0,t.width,t.height); setTh(map.id,t.toDataURL('image/jpeg',.72)); }
  return true; }

/* ---------- stampa ---------- */
const PR={mode:'all',fmt:'A4',sel:null,img:null,key:null};
function initPrint(){ const all=Object.values(LSget()).sort((a,b)=>(b.saved||0)-(a.saved||0)); const s=$('#prMap'); const was=s.value; s.innerHTML=''; for(const m of all){ const o=document.createElement('option'); o.value=m.id; o.textContent=m.name; s.appendChild(o); }
  if(all.some(m=>String(m.id)===was))s.value=was;
  if(!all.length){ $('#prPrev').innerHTML='<div class="hint" style="padding:90px 0">Non hai ancora mappe salvate: creane una.</div>'; $('#prGo').disabled=true; return; } $('#prGo').disabled=false;
  if(!initPrint.done){ initPrint.done=true; s.onchange=prSelect; $('#prOri').onchange=prDraw; seg($('#prLight'),()=>{}); $('#prGo').onclick=prGo;
    seg($('#prFmt'),b=>{ PR.fmt=b.dataset.f; prDraw(); }); seg($('#prMode'),b=>{ PR.mode=b.dataset.p; $('#prHide').checked=PR.mode!=='memo'; prDraw(); }); } prSelect(); }
function prMap(){ return LSget()[$('#prMap').value]; }
function prSelect(){ const m=prMap(); if(!m)return; setSeg($('#prLight'),'l',m.light||'day'); PR.sel=null; prDraw(); }
function prArea(m){ return PR.mode==='sel'?PR.sel:{x:0,y:0,w:m.w,h:m.h}; }
/* le porte segrete chiuse diventano muro, per le stampe da dare ai giocatori */
function hideSecrets(map){ const m=JSON.parse(JSON.stringify(map)); const hid=m.objects.filter(o=>o.type==='porta_segreta'&&!o.open); if(!hid.length)return m; m.objects=m.objects.filter(o=>!hid.includes(o));
  const W=m.ground.walls||(m.ground.walls=[]);
  for(const o of hid){ const hor=Math.abs(Math.sin((o.rot||0)*Math.PI/180))<.7; const n=Math.max(1,Math.round((o.len||44)/48)); const line=Math.round(hor?o.y:o.x); if(Math.abs((hor?o.y:o.x)-line)>.1)continue;
    let mat='pietra',bd=1e9; for(const s of W){ const d=Math.hypot((s[0]+s[2])/2-o.x,(s[1]+s[3])/2-o.y); if(d<bd){ bd=d; mat=s[4]||mat; } }
    const a=Math.round((hor?o.x:o.y)-n/2); for(let i=a;i<a+n;i++){ const seg_=hor?[i,line,i+1,line,mat]:[line,i,line,i+1,mat]; if(!W.some(s=>Math.min(s[0],s[2])===seg_[0]&&Math.min(s[1],s[3])===seg_[1]&&Math.max(s[0],s[2])===seg_[2]&&Math.max(s[1],s[3])===seg_[3]))W.push(seg_); } }
  return m; }
function prInfoText(){ const m=prMap(); if(!m)return; if(isCity(m)||isReg(m)){ $('#prInfo').textContent='Mappa di città o regione: un solo foglio '+PR.fmt+' in orizzontale (non in scala di gioco).'; $('#prGo').disabled=false; $('#prGo').textContent='Scarica PDF ('+PR.fmt+')'; return; } const a=prArea(m); let t;
  if(PR.mode==='memo')t=`1 foglio ${PR.fmt} con tutta la mappa in piccolo.`;
  else if(!a)t='Trascina sulla mappa per scegliere il pezzo da stampare.';
  else { const p=planSheets(a.w,a.h,$('#prOri').value,PR.fmt),n=p.cols*p.rows; t=`${PR.mode==='sel'?'Selezione':'Mappa'} ${a.w}×${a.h} quadretti (${(a.w*2.54).toFixed(0)}×${(a.h*2.54).toFixed(0)} cm): ${n} ${n===1?'foglio':'fogli'} ${PR.fmt} ${p.land?'in orizzontale':'in verticale'}, scala per miniature.`; }
  $('#prInfo').textContent=t; $('#prGo').disabled=!a; $('#prGo').textContent=`Scarica PDF (${PR.fmt})`; $('#prOri').disabled=PR.mode==='memo'; }
function prDraw(){ const m=prMap(); if(!m)return; const box=$('#prPrev'); box.innerHTML=''; prInfoText();
  const cv=document.createElement('canvas'); const Wp=840,Hp=Math.round(Wp*m.h/m.w); cv.width=Wp; cv.height=Hp; cv.style.width='100%'; cv.id='prCv'; cv.style.touchAction=PR.mode==='sel'?'none':'auto'; cv.style.cursor=PR.mode==='sel'?'crosshair':'default'; const c=cv.getContext('2d'); box.appendChild(cv);
  const u=Wp/m.w; let img=null;
  const draw=()=>{ if(img)c.drawImage(img,0,0,Wp,Hp); else { c.fillStyle='#d8ceb6'; c.fillRect(0,0,Wp,Hp); } const a=prArea(m);
    if(PR.mode==='memo')return;
    if(PR.mode==='sel'){ c.fillStyle='rgba(20,14,6,.5)'; if(!a)c.fillRect(0,0,Wp,Hp); else { c.beginPath(); c.rect(0,0,Wp,Hp); c.rect(a.x*u,a.y*u,a.w*u,a.h*u); c.fill('evenodd'); } }
    if(!a)return; const p=planSheets(a.w,a.h,$('#prOri').value,PR.fmt); c.setLineDash([8,5]); c.lineWidth=2; c.font='bold 20px Georgia';
    for(let col=0;col<p.cols;col++)for(let r=0;r<p.rows;r++){ const x=(a.x+col*p.cw)*u,y=(a.y+r*p.ch)*u,w=Math.min(p.cw,a.w-col*p.cw)*u,h=Math.min(p.ch,a.h-r*p.ch)*u; c.strokeStyle='#ffd45a'; c.strokeRect(x+1,y+1,w-2,h-2); c.fillStyle='rgba(0,0,0,.65)'; c.fillRect(x+6,y+6,46,27); c.fillStyle='#ffd45a'; c.fillText(String.fromCharCode(65+col)+(r+1),x+12,y+26); }
    c.setLineDash([]); };
  const load=src=>{ const im=new Image(); im.onload=()=>{ img=im; draw(); }; im.src=src; };
  const key=m.id+'/'+m.saved; if(PR.key===key)load(PR.img); else { const th=getTh(m.id); if(th)load(th); } draw();
  if(PR.mode==='sel'&&!isReg(m)){ if(PR.key!==key)busy('Preparo l\'anteprima…',async p=>{ const full=await renderMap(m,1,{prog:p,light:'day'}); PR.img=full.toDataURL('image/jpeg',.82); PR.key=key; load(PR.img); });
    let from=null; const cell=e=>{ const r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(m.w-1,Math.floor((e.clientX-r.left)/r.width*m.w))),Math.max(0,Math.min(m.h-1,Math.floor((e.clientY-r.top)/r.height*m.h)))]; };
    const upd=e=>{ const [x,y]=cell(e); PR.sel={x:Math.min(x,from[0]),y:Math.min(y,from[1]),w:Math.abs(x-from[0])+1,h:Math.abs(y-from[1])+1}; draw(); prInfoText(); };
    cv.onpointerdown=e=>{ from=cell(e); cv.setPointerCapture(e.pointerId); upd(e); }; cv.onpointermove=e=>{ if(from)upd(e); }; cv.onpointerup=cv.onpointercancel=()=>{ from=null; }; } }
async function prGo(){ const m=prMap(); if(!m)return; if(isReg(m)){ const lg=$('#prLight .on').dataset.l; await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await regionPdf(m,PR.fmt,lg,{lowInk:$('#prInk').checked,bright:+$('#prBright').value,prog:q=>p(q*.9)}),fname(m.name)+' - '+PR.fmt+'.pdf'); }); return; } if(isCity(m)){ const lg=$('#prLight .on').dataset.l; await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await cityPdf(m,PR.fmt,lg,{lowInk:$('#prInk').checked,bright:+$('#prBright').value,prog:q=>p(q*.9)}),fname(m.name)+' - '+PR.fmt+'.pdf'); }); return; } const a=prArea(m); if(!a)return; const light=$('#prLight .on').dataset.l; const o={lowInk:$('#prInk').checked,bright:+$('#prBright').value};
  const src=$('#prHide').checked?hideSecrets(m):m;
  await busy('Preparo la stampa… (può richiedere un po\')',async p=>{
    if(PR.mode==='memo'){ const pm=planMemo(m.w,m.h,PR.fmt); const big=await renderMap(src,pm.k,{prog:q=>p(q*.9),light}); if(!$('#prHide').checked){ const c=big.getContext('2d'),u=big.width/m.w; c.setTransform(1,0,0,1,0,0); c.filter='none'; c.shadowColor='transparent'; for(const d of m.objects.filter(q=>q.type==='porta_segreta')){ c.fillStyle='#b3261e'; c.beginPath(); c.arc(d.x*u,d.y*u,u*.42,0,Math.PI*2); c.fill(); c.lineWidth=u*.07; c.strokeStyle='#fff'; c.stroke(); c.fillStyle='#fff'; c.font=`bold ${u*.58}px Georgia`; c.textAlign='center'; c.textBaseline='middle'; c.fillText('S',d.x*u,d.y*u+u*.03); } } download(await buildMemoPdf(big,m,pm,o),fname(m.name)+' - promemoria '+PR.fmt+'.pdf'); return; }
    const K2=+$('#prQ').value; let big=await renderMap(src,K2,{prog:q=>p(q*.75),light}); const plan=planSheets(a.w,a.h,$('#prOri').value,PR.fmt);
    if(PR.mode==='sel'){ const cell=S*K2; const t=document.createElement('canvas'); t.width=Math.round(a.w*cell); t.height=Math.round(a.h*cell); t.getContext('2d').drawImage(big,a.x*cell,a.y*cell,t.width,t.height,0,0,t.width,t.height); big=t; }
    const blob=await buildMapPdf(big,K2,{...m,w:a.w,h:a.h},plan,{...o,prog:q=>p(.75+q*.25)}); download(blob,fname(m.name)+(PR.mode==='sel'?' - selezione ':' - ')+PR.fmt+'.pdf'); }); }

const cutQ={}; /* tutto a zero: quantità scelte ogni volta */
function initCut(){ const L=$('#cutList'); if(L.childElementCount)return; for(const k of CUTOUT){ const r=document.createElement('div'); r.className='row'; r.innerHTML=`<label>${OBJ[k].n}</label><input type="number" min="0" max="20" value="${cutQ[k]||0}" data-k="${k}">`; L.appendChild(r); }
  L.oninput=e=>{ cutQ[e.target.dataset.k]=Math.max(0,Math.min(20,+e.target.value||0)); }; $('#cutGo').onclick=cutGo; }
async function cutPages(prog){ // pagine A4 a 150 dpi
  const k=3.125,PW=1240,PH=1754,M=30; const items=[]; for(const t of CUTOUT){ for(let i=0;i<(cutQ[t]||0);i++){ const o={type:t,seed:11+i*7,s:1,len:t==='porta'?44:undefined,r:t==='roccia'?18:undefined,moss:t==='roccia'}; if(t==='tavolo_lungo')o.len=3; o.cut=true; items.push({t,o,sp:getSprite(o,k,false)}); } }
  items.sort((a,b)=>b.sp.cv.height-a.sp.cv.height); const pages=[]; let cur=null,x,y,rowH;
  const np=()=>{ const cv=document.createElement('canvas'); cv.width=PW; cv.height=PH; const c=cv.getContext('2d'); c.fillStyle='#fff'; c.fillRect(0,0,PW,PH); c.fillStyle='#555'; c.font='22px sans-serif'; c.fillText('Arredi in scala 1 quadretto = 25,4 mm  -  ritagliare lungo la linea tratteggiata',M,36); cur=c; pages.push(cv); x=M; y=M+22; rowH=0; };
  np(); let n=0;
  for(const it of items){ const w=it.sp.cv.width,h=it.sp.cv.height; if(x+w>PW-M){ x=M; y+=rowH+40; rowH=0; } if(y+h>PH-M-20){ np(); }
    cur.drawImage(it.sp.cv,x,y); cur.save(); cur.setLineDash([10,7]); cur.strokeStyle='#666'; cur.lineWidth=2; cur.beginPath(); cur.roundRect(x+1,y+1,w-2,h-2,10); cur.stroke(); cur.restore();
    cur.fillStyle='#777'; cur.font='15px sans-serif'; cur.fillText(OBJ[it.t].n,x+4,y+h+16); x+=w+30; rowH=Math.max(rowH,h); if(prog)prog(++n/items.length); await tick(); }
  return pages; }
async function cutGo(){ if(!CUTOUT.some(k=>cutQ[k]>0)){ $('#cutPrev').innerHTML='<p class="hint">Scrivi quanti pezzi vuoi accanto agli oggetti, poi premi di nuovo.</p>'; return; } await busy('Preparo gli arredi…',async p=>{ const pages=await cutPages(q=>p(q*.8)); const box=$('#cutPrev'); box.innerHTML=''; pages.forEach(c=>{ const cc=document.createElement('canvas'); cc.width=310; cc.height=438; cc.getContext('2d').drawImage(c,0,0,310,438); box.appendChild(cc); });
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
