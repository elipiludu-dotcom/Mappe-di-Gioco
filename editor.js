/* Mappe di Gioco - editor a passi */
delete OBJ.stalagmite; for(let i=CUTOUT.length-1;i>=0;i--)if(CUTOUT[i]==='stalagmite')CUTOUT.splice(i,1);

/* ---- acqua con il suo aspetto: acqua, ghiaccio, lava, stagno ---- */
waterFeats=map=>(map.ground.water||[]).map(f=>f.kind==='river'?{kind:'river',poly:smooth(f.pts),w:f.w,look:f.look}:{kind:'lake',poly:lakePoly(f),look:f.look});
const _drawWaterEnv=drawWater;
drawWater=function(c,W,H,wf,pal){ if(!wf.some(f=>f.look))return _drawWaterEnv(c,W,H,wf,pal);
  for(const look of [...new Set(wf.map(f=>f.look||''))]){ const sn=SNOWENV,lv=LAVAENV; if(look){ SNOWENV=look==='ghiaccio'; LAVAENV=look==='lava'; }
    _drawWaterEnv(c,W,H,wf.filter(f=>(f.look||'')===look),look?look==='stagno':pal); SNOWENV=sn; LAVAENV=lv; } };

/* ---- stato, disegno ---- */
let ed=null; const SNAP=.5;
const qualK=m=>Math.max(1,Math.min(2,Math.sqrt(9e6/(m.w*m.h*S*S))));
async function openEditor(map){
  const m=JSON.parse(JSON.stringify(map)); m.opts=m.opts||{}; m.objects=m.objects.filter(o=>OBJ[o.type]);
  ed={map:m,k:qualK(m),zoom:.7,sel:null,tool:'sel',item:null,step:0,sub:{},q:'',undo:[],redo:[],drag:null,dirty:false};
  show('editor'); $$('nav button').forEach(b=>b.classList.remove('on')); $('#edName').value=m.name;
  await busy('Preparo l\'editor…',async p=>{ K=ed.k; initTextures(); ed.under=await renderUnder(ed.map,ed.k,p); });
  const W=Math.ceil(m.w*S*ed.k),H=Math.ceil(m.h*S*ed.k); for(const id of ['cv','ov']){ $('#'+id).width=W; $('#'+id).height=H; } ed.comp=document.createElement('canvas'); ed.comp.width=W; ed.comp.height=H;
  fitZoom(); edWalls(); edPaint(); setStep(0); edProps(); }
function applyZoom(){ for(const id of ['cv','ov']){ $('#'+id).style.width=ed.map.w*S*ed.zoom+'px'; $('#'+id).style.height=ed.map.h*S*ed.zoom+'px'; } posBar(); }
function fitZoom(){ const st=$('#stage'); const z=Math.min((st.clientWidth-50)/(ed.map.w*S),(st.clientHeight-50)/(ed.map.h*S)); ed.zoom=Math.min(1.5,Math.max(.25,z||.7)); applyZoom(); }
$('#zFit').onclick=()=>ed&&fitZoom(); $('#zIn').onclick=()=>{ if(ed){ ed.zoom=Math.min(2,ed.zoom*1.2); applyZoom(); } }; $('#zOut').onclick=()=>{ if(ed){ ed.zoom=Math.max(.2,ed.zoom/1.2); applyZoom(); } };
function edWalls(){ const W=ed.map.w*S,H=ed.map.h*S; K=ed.k; GL.shadows=true; initTextures(); const cv=newCanvas(W,H); const c=ctxOf(cv); c.drawImage(ed.under,0,0,W,H); drawWallsOn(c,ed.map); ed.base=cv; }
let paintQ=false;
function edPaint(){ if(paintQ)return; paintQ=true; requestAnimationFrame(()=>{ paintQ=false; if(!ed)return;
  { const key=JSON.stringify(barDoors(ed.map).map(o=>[o.x,o.y,o.rot,o.len])); if(key!==(ed.barKey??'[]')){ ed.barKey=key; edWalls(); } else ed.barKey=key; }
  K=ed.k; GL.shadows=true; initTextures(); SNOWENV=ed.map.opts.erba==='neve'; LAVAENV=ed.map.opts.erba==='vulcano';
  const c=ed.comp.getContext('2d'); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,ed.comp.width,ed.comp.height); c.drawImage(ed.base,0,0); c.save(); c.scale(K,K); drawObjects(c,ed.map,K); if(ed.map.showDif)drawDifficult(c,ed.map,ed.under); lightPass(c,ed.map,ed.map.light); c.restore();
  $('#cv').getContext('2d').drawImage(ed.comp,0,0); drawOv(); }); }
function drawOv(extra){ const o=$('#ov').getContext('2d'); o.setTransform(1,0,0,1,0,0); o.clearRect(0,0,$('#ov').width,$('#ov').height); o.setTransform(ed.k,0,0,ed.k,0,0);
  if(ed.tool==='wall'||ed.tool==='floor'){ o.strokeStyle='rgba(255,230,150,.22)'; o.lineWidth=1; o.beginPath(); for(let x=0;x<=ed.map.w;x++){o.moveTo(x*S,0);o.lineTo(x*S,ed.map.h*S);} for(let y=0;y<=ed.map.h;y++){o.moveTo(0,y*S);o.lineTo(ed.map.w*S,y*S);} o.stroke(); }
  const s=selObj(); if(s){ const [ex,ey]=OBJ[s.type].ext(s); o.save(); o.translate(s.x*S,s.y*S); o.rotate((s.rot||0)*Math.PI/180); o.scale(s.s||1,s.s||1); o.strokeStyle='#ffd45a'; o.lineWidth=2/ed.zoom/(s.s||1); o.setLineDash([8,5]); o.strokeRect(-ex,-ey,ex*2,ey*2); o.restore(); }
  if(extra)extra(o); }

/* ---- annulla ---- */
const UNDER_KEYS=['p','f','r','wa','tr','e','u'];
function snapshot(){ const g=ed.map.ground,op=ed.map.opts; return JSON.stringify({o:ed.map.objects,w:g.walls,p:g.patches||[],f:g.floorOv||[],r:g.ridges||[],wa:g.water||[],tr:g.trails||[],e:op.erba||null,u:wearOf(ed.map)}); }
function pushUndo(){ ed.undo.push(snapshot()); if(ed.undo.length>60)ed.undo.shift(); ed.redo=[]; ed.dirty=true; }
async function restore(s){ const d=JSON.parse(s),cur=JSON.parse(snapshot()),g=ed.map.ground; const under=UNDER_KEYS.some(k=>JSON.stringify(cur[k])!==JSON.stringify(d[k]));
  ed.map.objects=d.o; g.walls=d.w; g.patches=d.p; g.floorOv=d.f; g.ridges=d.r; g.water=d.wa; g.trails=d.tr; if(d.e)ed.map.opts.erba=d.e; else delete ed.map.opts.erba; ed.map.opts.usura=d.u; if(!selObj())ed.sel=null;
  if(under)await rebuildUnder(); else edWalls(); edPaint(); edProps(); renderPanel(); }
async function rebuildUnder(){ await busy('Aggiorno la mappa…',async p=>{ K=ed.k; initTextures(); ed.under=await renderUnder(ed.map,ed.k,p); }); edWalls(); edPaint(); }
function undo(){ if(!ed||!ed.undo.length)return; ed.redo.push(snapshot()); restore(ed.undo.pop()); } function redo(){ if(!ed||!ed.redo.length)return; ed.undo.push(snapshot()); restore(ed.redo.pop()); }
$('#bUndo').onclick=undo; $('#bRedo').onclick=redo;

/* ---- catalogo ---- */
const WALLG=[['Pietra',[['pietra_sottile','Sottile'],['pietra','Normale'],['pietra_spessa','Da castello'],['castello','Conci squadrati'],['secco','A secco']]],['Mattoni e intonaco',[['mattoni','Mattoni'],['intonaco','Intonacato']]],['Legno',[['legno','Legno'],['palizzata','Palizzata']]],['Naturali',[['siepe','Siepe'],['grotta','Roccia']]],['Prigione',[['sbarre','Sbarre']]]];
const FLOORG=[['Pietra',[['lastre','Lastre'],['marmo','Marmo'],['rossa','Rossa'],['umida','Umida'],['basalto','Basalto'],['stone','Ciottoli'],['chiara','Chiare'],['torre_grigia','Grigio scuro'],['abisso','Baratro']]],['Decorati',[['scacchi','Scacchiera'],['losanghe','Mosaico'],['rilievi','Rilievi'],['corsia','Corsia blu']]],['Legno e terra',[['wood','Assi'],['parquet','Parquet'],['dirt','Terra']]]];
const SOILG=[['Erba',[['verde','Verde'],['rigogliosa','Rigogliosa'],['secca','Secca'],['autunno','Autunno']]],['Terra e pietra',[['terra','Terra'],['sabbia','Sabbia'],['roccia','Roccia']]],['Climi estremi',[['neve','Neve'],['vulcano','Vulcano']]],['Sfondo da dungeon',[['nero','Nero'],['grigio','Grigio'],['bianco','Bianco']]]];
const PATCHG=[['Terra e acqua bassa',[['mud','Fango'],['dirt','Terra'],['swamp','Palude'],['field','Campo arato']]],['Vegetazione',[['tall','Erba alta'],['dry','Erba secca'],['leaves','Foglie']]],['Altro',[['rubble','Pietrisco'],['sand','Sabbia'],['snow','Neve']]]];
const TRAILS=[['sentiero','Sentiero',62],['strada','Strada larga',96]];
const O=(t,l)=>[t,l.split(' ')];
const OBJG={
 'Tavoli e sedie':[O('Tavoli','tavolo_tondo tavolo_lungo scrivania tavolo_cibo tavolo_studio tavolo_alchimista tavolo_irregolare tavolo_rotto'),O('Sedute','sedia sgabello b_trono panca')],
 'Letti e tappeti':[O('Letti','letto letto_singolo letto_doppio letto_baldacchino pagliericcio giaciglio_pelliccia'),O('Tappeti','tappeto tappeto_tondo tappeto_strappato')],
 'Librerie e casse':[O('Librerie','libreria libreria_doppia scaffale'),O('Casse e botti','cassa casse_impilate baule botte barile barili_gruppo sacchi cassa_rotta baule_rotto')],
 'Fuoco e luce':[O('Fuoco','camino camino_grande falo fossa_fuoco'),O('Luci','braciere b_braciere torcia candela')],
 'Scale e ponti':[O('Scale','scalini scala_dritta scala_gomito scala_spirale'),O('Ponti e grate','ponte ponte_assi ponte_pietra grata')],
 'Armi':[O('Rastrelliere','b_rack_spade b_rack_lance b_rack_mista rastrelliera_m rastrelliera_rotta')],
 'Tombe e statue':[O('Tombe','sarcofago sarcofago_aperto sarcofago_scheletro sarcofago_mummia tomba_cavaliere lapide croce'),O('Statue e altari','statua_guerriero statua_alata altare altare_rituale'),O('Cadaveri','cadavere cadavere_sangue cadavere_fianco cadavere_scheletro cadavere_telo')],
 'Tesori e magia':[O('Tesori','tesoro oro_mucchio oro_gemme b_monete scrigno_aperto scrigno_ferro b_baule_chiuso b_baule_aperto'),O('Magia','rune_lastra rune_riga rune_cerchio pietra_runica cerchio_magico cerchio_stella portale cristalli_viola cristalli_blu cristalli_verdi')],
 'Acqua e fosse':[O('Acqua','fontana vasca_tonda pozzo'),O('Fosse','fossa_pietra fossa_lava')],
 'Rovine':[O('Colonne e macerie','colonna b_colonna colonna_caduta macerie muro_pilastri')],
 'Piccoli oggetti':[O('In tavola','boccale piatto'),O('Vari','libro pila_libri pozioni ossa ragnatela roccia_candela'),O('Ampolle','ampolla_rossa ampolla_blu ampolla_verde ampolla_viola'),O('Topi','topo topi')],
 'Castello':[O('Sala del trono','pedana_trono stendardo candelabro tavolo_banchetto passatoia'),O('Camere','tappeto_ornato tappeto_ornato_blu pelle_orso armadio toletta'),O('Cucina e armeria','girarrosto banco_cucina prosciutti armatura manichino'),O('Scale','scalone')],
 'Torre e magia':[O('Torre','scala_ferro pedana_tonda telescopio'),O('Studio','sfera_armillare sfera_cristallo')],
 'Chiesa':[O('Navata','pilastro panca_chiesa seggio panca_rossa vetrata'),O('Altare e statue','altare_maggiore ceri statua_re statua_orante statua_angelo')],
 'Prigione':[O('Costrizione','catene ceppi gogna gabbia secchio'),O('Interrogatori','cavalletto tavolo_sangue lastra_corpo banco_ferri')],
 'Botteghe':[O('Fabbro','forgia mantice incudine vasca_tempra banco_fabbro mola carbone'),O('Alchimista','calderone alambicco scaffale_ampolle essiccatoio'),O('Fornaio','forno banco_impasto cesta_pane pala_forno'),O('Mercante','bancone banco_verdure rotoli_stoffa anfore')],
 'Accampamento':[O('Accampamento','tenda falo carro pozzo fieno mangiatoia panca tronco')],
 'Villaggio':[O('Case','v_casa_paglia_g v_casa_paglia v_casa_paglia_p v_casa_ardesia v_casa_coppi v_casa_legno v_capanno'),O('Campagna','v_orto v_staccionata v_catasta v_pozzo v_carro v_carro_paglia v_fieno v_ninfea'),O('Merci','v_botte v_cassa v_sacchi')],
 'Porto':[O('Navi e barche','p_nave p_barca p_barca_vuota'),O('Banchina','p_pontile p_passerella p_scalinata p_bitta p_ormeggio p_gru'),O('Merci e attrezzi','p_balle p_balle2 p_cima p_rete'),O('Case','p_casa_coppi p_casa_ardesia p_casa_rossa p_casa_legno p_bottega_ardesia p_bottega_coppi')],
 'Città':[O('Edifici','c_casa_grande c_casetta c_casa_ali c_palazzo_l c_locanda c_isolato c_torre c_casa_stretta c_casetta2 c_palazzo c_isolato_pietra'),O('Strada','c_fontana c_lampione c_scala')],
 'Natura':[O('Piante','albero cespuglio tronco canneto'),O('Rocce','roccia')]};
const DECOG=['titolo','bussola'];
const DOORG=[O('Porte','porta porta_ferro porta_pietra porta_doppia portone saracinesca porta_sbarre'),O('Passaggi','arco finestra botola'),O('Segrete','porta_segreta'),O('Porte aperte','porta_aperta porta_ferro_aperta porta_pietra_aperta porta_doppia_aperta portone_aperta saracinesca_aperta porta_sbarre_aperta porta_segreta_aperta botola_aperta')];
{ const seen=new Set([...[...Object.values(OBJG).flat(),...DOORG].flatMap(g=>g[1]),...DECOG]); const extra=Object.keys(OBJ).filter(k=>!seen.has(k)&&OBJ[k].cat!=='_nascosto'); if(extra.length)OBJG['Altro']=[['Altro',extra]]; }
const az=(a,b)=>a.localeCompare(b,'it',{sensitivity:'base'});
const azCat=names=>[...names].sort((a,b)=>((a==='Altro'||a==='Tutti gli arredi')-(b==='Altro'||b==='Tutti gli arredi'))||az(a,b));
const azG=groups=>[...groups].sort((a,b)=>az(a[0],b[0]));
const STEPS_IN=[['muri','Muri'],['pav','Pavimenti'],['porte','Porte e finestre'],['arredi','Arredi'],['aspetto','Luce e aspetto']];
const STEPS_OUT=[['terreno','Terreno'],['acqua','Acqua e rupi'],['natura','Natura'],['oggetti','Oggetti e muri'],['aspetto','Luce e aspetto']];
const stepsOf=()=>ed.map.kind==='building'?STEPS_IN:STEPS_OUT;

/* ---- pannello ---- */
const el=(tag,cls,txt)=>{ const e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e; };
let thumbQ=[],thumbT=false; const THUMBS={};
function objThumb(type){ if(THUMBS[type])return THUMBS[type]; const o=Object.assign(mkObj(type),{seed:5}); const sn=SNOWENV,lv=LAVAENV,we=WEAR; SNOWENV=LAVAENV=false; WEAR=1; const sp=getSprite(o,1,false); SNOWENV=sn; LAVAENV=lv; WEAR=we; return THUMBS[type]=sp.cv.toDataURL(); }
function thumbRun(){ if(thumbT)return; thumbT=true; setTimeout(()=>{ thumbT=false; const t0=Date.now(); while(thumbQ.length&&Date.now()-t0<60){ const [img,type]=thumbQ.shift(); if(img.isConnected)img.src=objThumb(type); } if(thumbQ.length)thumbRun(); },10); }
function help(html){ const d=el('div','help'); d.innerHTML=html; $('#panel').appendChild(d); }
function head(t){ $('#panel').appendChild(el('h4','',t)); }
function cards(list,cls){ list=[...list].sort((a,b)=>az(a.label,b.label)); const g=el('div','cards'+(cls?' '+cls:'')); for(const c of list){ const b=el('button','card2'+(c.obj?' o':'')+(c.on?' on':'')); const i=el('img'); i.alt=''; if(c.obj){ if(THUMBS[c.obj])i.src=THUMBS[c.obj]; else thumbQ.push([i,c.obj]); } else i.src=MINI[c.img]; b.append(i,el('span','',c.label)); b.dataset.key=c.key; b.onclick=c.click; g.appendChild(b); } $('#panel').appendChild(g); thumbRun(); }
function pickBar(names,cur,cb,wide){ const d=el('div','pick'+(wide?' wide':'')); for(const n of names){ const b=el('button',n===cur?'on':'',n); b.onclick=()=>cb(n); d.appendChild(b); } $('#panel').appendChild(d); }
const isOn=(tool,item)=>ed.tool===tool&&ed.item===item;
function choose(tool,item,label){ ed.tool=tool; ed.item=item; ed.label=label; ed.sel=null; edProps(); renderPanel(); toolInfo(); drawOv(); }
const matCards=(groups,prefix,tool)=>{ for(const [t,l] of azG(groups)){ head(t); cards(l.map(([k,n])=>({key:k,img:prefix+k,label:n,on:isOn(tool,k),click:()=>choose(tool,k,n)}))); } };
function objCards(keys){ cards(keys.filter(k=>OBJ[k]).map(k=>({key:k,obj:k,label:OBJ[k].n,on:isOn('place',k),click:()=>choose('place',k,OBJ[k].n)}))); }
function objGroups(groups){ for(const [t,keys] of azG(groups)){ if(!keys.some(k=>OBJ[k]))continue; head(t); objCards(keys); } }
function soilCards(){ const cur=ed.map.opts.erba||'verde'; for(const [t,l] of azG(SOILG)){ if(t==='Sfondo da dungeon'&&ed.map.kind!=='building')continue; head(t); cards(l.map(([k,n])=>({key:k,img:'s_'+k,label:n,on:cur===k,click:async()=>{ if(cur===k)return; pushUndo(); ed.map.opts.erba=k; await rebuildUnder(); renderPanel(); }}))); } }
function patchCards(){ matCards(PATCHG,'p_','patch'); }
function trailCards(){ head('Sentieri'); cards(TRAILS.map(([k,n])=>({key:k,img:'p_'+k,label:n,on:isOn('trail',k),click:()=>choose('trail',k,n)}))); }
function waterCards(){ const W=(t,tool,l)=>{ head(t); cards(l.map(([k,n,img])=>({key:k,img,label:n,on:isOn(tool,k),click:()=>choose(tool,k,n)}))); };
  W('Corsi d’acqua','river',[['acqua','Fiume','w_fiume'],['ghiaccio','Ghiacciato','w_ghiaccio'],['lava','Lava','w_lava']]); W('Specchi d’acqua','lake',[['acqua','Lago','w_lago'],['stagno','Stagno','w_stagno']]); W('Dislivelli','ridge',[['rupe','Rupe','w_rupe']]); }
function searchBox(){ const i=el('input'); i.type='text'; i.placeholder='Cerca un oggetto…'; i.value=ed.q; i.id='libQ'; i.style.cssText='width:100%;margin-bottom:8px'; i.oninput=()=>{ ed.q=i.value; renderPanel(); const n=$('#libQ'); n.focus(); n.setSelectionRange(n.value.length,n.value.length); }; $('#panel').appendChild(i); }
function searchResults(){ const q=ed.q.trim().toLowerCase(); if(!q)return false; const keys=Object.keys(OBJ).filter(k=>OBJ[k].cat!=='_nascosto'&&OBJ[k].n.toLowerCase().includes(q)); head(keys.length?'Trovati':'Non ho trovato niente'); objCards(keys); return true; }
function wallPanel(){ matCards(WALLG,'m_','wall'); }
const PLACE='Scegli un oggetto, poi <b>clicca sulla mappa</b>.';
const PANEL={
  muri(){ help('Scegli un materiale, poi <b>trascina</b> sulla mappa.'); wallPanel(); },
  pav(){ const cur=ed.sub.pav||'Dentro le stanze'; help(cur==='Dentro le stanze'?'Scegli, poi <b>clicca dentro una stanza</b>. Con Maiusc colori un quadretto solo.':'Quello che sta <b>fuori</b> dall’edificio.');
    pickBar(['Dentro le stanze','All’aperto'],cur,n=>{ ed.sub.pav=n; renderPanel(); },true);
    if(cur==='Dentro le stanze')matCards(FLOORG,'f_','floor'); else { const t=ed.sub.out||'Suolo'; pickBar(['Suolo','Chiazze','Sentieri','Acqua e rupi'],t,n=>{ ed.sub.out=n; renderPanel(); }); ({'Suolo':soilCards,'Chiazze':patchCards,'Sentieri':trailCards,'Acqua e rupi':waterCards})[t](); } },
  porte(){ help('Scegli, poi <b>clicca su un muro</b>: la porta si mette da sola nel verso giusto.'); objGroups(DOORG); },
  arredi(){ help(PLACE); searchBox(); if(searchResults())return; const names=azCat(Object.keys(OBJG)); const cur=ed.sub.arr||names[0]; pickBar(names,cur,n=>{ ed.sub.arr=n; renderPanel(); }); objGroups(OBJG[cur]); },
  terreno(){ const t=ed.sub.ter||'Suolo'; help(t==='Suolo'?'Un <b>clic</b> cambia il suolo di tutta la mappa.':t==='Chiazze'?'Scegli, poi <b>trascina</b> per dipingere.':'Scegli, poi <b>trascina</b> per tracciare la strada.');
    pickBar(['Suolo','Chiazze','Sentieri'],t,n=>{ ed.sub.ter=n; renderPanel(); },true); ({'Suolo':soilCards,'Chiazze':patchCards,'Sentieri':trailCards})[t](); },
  acqua(){ help('Scegli, poi <b>trascina</b>: per un fiume o una rupe segui il percorso, per un lago allarga l’ovale.'); waterCards(); },
  natura(){ help(PLACE); searchBox(); if(searchResults())return; objGroups(OBJG['Natura']); },
  oggetti(){ const names=azCat(['Accampamento','Rovine e tombe','Muri e recinti','Porte','Fuoco e luce','Librerie e casse','Tesori e magia','Tutti gli arredi']); const cur=ed.sub.ogg||names[0];
    help(cur==='Muri e recinti'?'Scegli un materiale, poi <b>trascina</b> sulla mappa.':PLACE); searchBox(); if(searchResults())return; pickBar(names,cur,n=>{ ed.sub.ogg=n; renderPanel(); });
    if(cur==='Muri e recinti'){ wallPanel(); head('Pavimento (clicca dentro il recinto)'); cards(FLOORG.flatMap(g=>g[1]).map(([k,n])=>({key:k,img:'f_'+k,label:n,on:isOn('floor',k),click:()=>choose('floor',k,n)}))); }
    else if(cur==='Porte')objGroups(DOORG);
    else if(cur==='Rovine e tombe')objGroups([...OBJG['Rovine'],...OBJG['Tombe e statue']]);
    else if(cur==='Tutti gli arredi'){ const t=ed.sub.all||azCat(Object.keys(OBJG))[0]; head('Categoria'); pickBar(azCat(Object.keys(OBJG)),t,n=>{ ed.sub.all=n; renderPanel(); }); objGroups(OBJG[t]); }
    else objGroups(OBJG[cur]); },
  aspetto(){ help('Come si vede la mappa. Puoi cambiare quando vuoi: muri e oggetti restano dove sono.');
    const segm=(opts,cur,cb)=>{ const d=el('div','seg'); for(const [v,n] of opts){ const b=el('button',v===cur?'on':'',n); b.onclick=()=>{ cb(v); renderPanel(); }; d.appendChild(b); } $('#panel').appendChild(d); };
    head('Luce'); segm([['day','☀ Giorno'],['night','☾ Notte'],['torch','🔥 Torce']],ed.map.light,v=>{ ed.map.light=v; ed.dirty=true; edPaint(); });
    head('Usura'); segm([['0','Curato'],['1','Vissuto'],['2','Abbandonato']],String(wearOf(ed.map)),v=>{ if(+v===wearOf(ed.map))return; pushUndo(); ed.map.opts.usura=+v; rebuildUnder(); });
    head('Titolo e bussola'); $('#panel').appendChild(el('p','hint','Tocca una figura, poi clicca sulla mappa. Per scrivere il titolo: «Altro…».')); objCards(DECOG);
    head('Aiuti'); const chk=(txt,val,cb,id)=>{ const l=el('label','hint'); const i=el('input'); i.type='checkbox'; i.checked=val; if(id)i.id=id; i.onchange=()=>cb(i.checked); l.append(i,' '+txt); $('#panel').appendChild(l); };
    chk('Aggancia gli oggetti alla griglia',ed.snap!==false,v=>ed.snap=v); chk('Mostra le icone sul terreno difficile',!!ed.map.showDif,v=>{ ed.map.showDif=v; ed.dirty=true; edPaint(); });
    head('Tasti'); $('#panel').appendChild(el('p','hint','R ruota · + e − ingrandiscono · D duplica · Canc elimina · Ctrl+Z annulla · Esc posa lo strumento')); } };
function renderPanel(){ if(!ed)return; const P=$('#panel'); const key=stepsOf()[ed.step][0]+'|'+JSON.stringify(ed.sub); const top=ed.panelKey===key?P.scrollTop:0; ed.panelKey=key; thumbQ=[]; P.innerHTML=''; PANEL[stepsOf()[ed.step][0]](); P.scrollTop=top; }
function setStep(i){ ed.step=i; ed.q=''; ed.tool='sel'; ed.item=null; const S_=$('#steps'); S_.innerHTML=''; stepsOf().forEach(([id,n],j)=>{ const b=el('button',j===i?'on':''); b.append(el('b','',String(j+1)),el('span','',n)); b.dataset.s=id; b.onclick=()=>setStep(j); S_.appendChild(b); }); renderPanel(); toolInfo(); drawOv(); }
const VERB={wall:'Muro «#»: trascina sulla mappa.',floor:'Pavimento «#»: clicca dentro una stanza.',place:'«#»: clicca sulla mappa per metterlo.',patch:'«#»: trascina per dipingere.',trail:'«#»: trascina per tracciare.',river:'«#»: trascina per tracciare.',lake:'«#»: trascina per allargarlo.',ridge:'«#»: trascina per tracciarla.',sel:'Clicca un oggetto per sceglierlo, trascinalo per spostarlo.',erase:'Gomma: clicca o passa su quello che vuoi togliere.'};
function toolInfo(){ $('#now').textContent=(VERB[ed.tool]||'').replace('#',ed.label||'')+(ed.tool!=='sel'?'  (Esc per smettere)':''); $('#tSel').classList.toggle('on',ed.tool==='sel'); $('#tErase').classList.toggle('on',ed.tool==='erase'); }
$('#tSel').onclick=()=>ed&&choose('sel',null); $('#tErase').onclick=()=>ed&&choose('erase',null);

/* ---- mouse e dito ---- */
function ptr(e){ const r=$('#ov').getBoundingClientRect(); return [(e.clientX-r.left)/r.width*ed.map.w,(e.clientY-r.top)/r.height*ed.map.h]; }
const f2=v=>+v.toFixed(2);
function hit(x,y){ const objs=[...ed.map.objects].sort((a,b)=>(OBJ[b.type].z-OBJ[a.type].z)||(b.y-a.y)); for(const o of objs){ const [ex,ey]=OBJ[o.type].ext(o); const dx=(x-o.x)*S,dy=(y-o.y)*S,a=-(o.rot||0)*Math.PI/180; const lx=(dx*Math.cos(a)-dy*Math.sin(a))/(o.s||1),ly=(dx*Math.sin(a)+dy*Math.cos(a))/(o.s||1); if(Math.abs(lx)<=ex&&Math.abs(ly)<=ey)return o; } return null; }
function segDist(x,y,a,b){ const dx=b[0]-a[0],dy=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1))); return Math.hypot(x-a[0]-dx*k,y-a[1]-dy*k); }
function placeAt(o,x,y){ if(DOORT.test(o.type)){ let best=null,bd=.8; for(const s of ed.map.ground.walls){ const d=segDist(x,y,[s[0],s[1]],[s[2],s[3]]); if(d<bd){ bd=d; best=s; } }
    if(best){ const hor=best[1]===best[3]; const wide=(o.len||44)>60; const along=hor?x:y; const lo=Math.min(hor?best[0]:best[1],hor?best[2]:best[3]),hi=Math.max(hor?best[0]:best[1],hor?best[2]:best[3]);
      const t=wide?Math.round(along):Math.floor(Math.max(lo,Math.min(hi-.01,along)))+.5; if(hor){ o.x=t; o.y=best[1]; o.rot=0; } else { o.x=best[0]; o.y=t; o.rot=90; } return; } }
  if(ed.snap!==false){ x=Math.round(x/SNAP)*SNAP; y=Math.round(y/SNAP)*SNAP; } o.x=x; o.y=y; }
function eraseTarget(x,y){ const g=ed.map.ground; if(hit(x,y))return 'obj';
  if(g.walls.some(s=>segDist(x,y,[s[0],s[1]],[s[2],s[3]])<.35))return 'wall';
  if((g.ridges||[]).some(r=>ridgeHit(r,x,y)))return 'ridge';
  if((g.water||[]).some(f=>waterHit(f,x,y)))return 'water';
  if((g.trails||[]).some(t=>trailHit(t,x,y)))return 'trail';
  if((g.patches||[]).some(p=>patchHit(p,x,y)))return 'patch';
  return null; }
const ridgeHit=(r,x,y)=>r.p.some((a,i)=>segDist(x,y,a,r.p[i+1]||a)<a[2]);
const polyUnits=pts=>smooth(pts).map(q=>[q[0]/S,q[1]/S]);
const trailHit=(t,x,y)=>polyUnits(t.pts).some(q=>Math.hypot(q[0]-x,q[1]-y)<t.w/S/2+.2);
const waterHit=(f,x,y)=>f.kind==='river'?polyUnits(f.pts).some(q=>Math.hypot(q[0]-x,q[1]-y)<f.w/S/2+.2):inPoly(f.pts,x,y);
const patchHit=(p,x,y)=>Math.hypot(p.cx-x,p.cy-y)<Math.max(p.rx,p.ry)*.8+.3;
function eraseAt(x,y){ const d=ed.drag,g=ed.map.ground; const cut=(key,fn)=>{ const a=g[key]||[]; const b=a.filter(q=>!fn(q)); if(b.length!==a.length){ g[key]=b; d.n++; return true; } return false; };
  if(d.target==='obj'){ const o=hit(x,y); if(o){ ed.map.objects=ed.map.objects.filter(q=>q!==o); d.n++; edPaint(); } }
  else if(d.target==='wall'){ if(cut('walls',s=>segDist(x,y,[s[0],s[1]],[s[2],s[3]])<.35)){ edWalls(); edPaint(); } }
  else { const T={ridge:['ridges',ridgeHit],water:['water',waterHit],trail:['trails',trailHit],patch:['patches',patchHit]}[d.target]; if(T&&cut(T[0],q=>T[1](q,x,y)))d.under=true; } }
function areaCells(cx,cy){ const g=ed.map.ground; const have=floorCells(ed.map); if(have.has(cy*1000+cx))return roomFill(ed.map,cx,cy);
  const blk=new Set(); for(const [x1,y1,x2,y2] of g.walls){ if(y1===y2){ for(let x=Math.min(x1,x2);x<Math.max(x1,x2);x++)blk.add('h'+x+','+y1); } else if(x1===x2)for(let y=Math.min(y1,y2);y<Math.max(y1,y2);y++)blk.add('v'+x1+','+y); }
  for(const o of ed.map.objects){ if(!DOORT.test(o.type))continue; const n=Math.max(1,Math.round((o.len||44)/48)); const r=((o.rot||0)%180+180)%180; for(let i=0;i<n;i++){ if(r<45||r>135)blk.add('h'+(Math.round(o.x-n/2)+i)+','+Math.round(o.y)); else blk.add('v'+Math.round(o.x)+','+(Math.round(o.y-n/2)+i)); } }
  const seen=new Set([cy*1000+cx]),st=[[cx,cy]],out=[]; while(st.length){ const [x,y]=st.pop(); if(x<0||y<0||x>=ed.map.w||y>=ed.map.h||out.length>500)return [[cx,cy]]; out.push([x,y]);
    for(const [nx,ny,k] of [[x+1,y,'v'+(x+1)+','+y],[x-1,y,'v'+x+','+y],[x,y+1,'h'+x+','+(y+1)],[x,y-1,'h'+x+','+y]]){ const id=ny*1000+nx; if(!blk.has(k)&&!seen.has(id)){ seen.add(id); st.push([nx,ny]); } } }
  return out; }
function paintFloor(x,y,single){ const cx=Math.floor(x),cy=Math.floor(y),kind=ed.item; if(cx<0||cy<0||cx>=ed.map.w||cy>=ed.map.h)return;
  const cells=single?[[cx,cy]]:areaCells(cx,cy); if(!cells||!cells.length)return; const cur=floorCells(ed.map); const todo=cells.filter(([i,j])=>{ const c=cur.get(j*1000+i); return !c||c.kind!==kind; }); if(!todo.length)return;
  pushUndo(); const g=ed.map.ground; const set=new Map((g.floorOv||[]).map(q=>[q[1]*1000+q[0],q])); for(const [i,j] of todo)set.set(j*1000+i,[i,j,kind]); g.floorOv=[...set.values()]; rebuildUnder(); }
function paintPatch(x,y){ const d=ed.drag; const P=ed.map.ground.patches=ed.map.ground.patches||[];
  if(!d.last||Math.hypot(d.last[0]-x,d.last[1]-y)>.9){ d.last=[x,y]; P.push({kind:ed.item,fisso:true,cx:f2(x),cy:f2(y),rx:f2(1.1+Math.random()*.5),ry:f2(.95+Math.random()*.4),rot:f2(Math.random()*6),seed:Math.floor(Math.random()*1e6)+1}); d.n++; }
  drawOv(o=>{ for(const p of P.slice(-d.n)){ o.fillStyle='rgba(255,210,90,.3)'; o.beginPath(); o.ellipse(p.cx*S,p.cy*S,p.rx*S,p.ry*S,p.rot,0,TAU); o.fill(); } }); }
const pathWidth=()=>ed.tool==='trail'?TRAILS.find(t=>t[0]===ed.item)[2]:ed.tool==='river'?130:S*2.4;
function addPoint(x,y){ const d=ed.drag; const q=d.path[d.path.length-1]; if(Math.hypot(q[0]-x,q[1]-y)>(ed.tool==='ridge'?1:1.8))d.path.push([f2(x),f2(y)]); d.tip=[x,y];
  const pts=[...d.path,d.tip]; drawOv(o=>{ o.strokeStyle='rgba(255,212,90,.55)'; o.lineWidth=pathWidth(); o.lineCap=o.lineJoin='round'; o.beginPath(); pts.forEach((p,i)=>i?o.lineTo(p[0]*S,p[1]*S):o.moveTo(p[0]*S,p[1]*S)); o.stroke(); }); }
function endPath(){ const d=ed.drag_; const g=ed.map.ground; const pts=d.path.slice(); const q=pts[pts.length-1]; if(d.tip&&Math.hypot(q[0]-d.tip[0],q[1]-d.tip[1])>.5)pts.push([f2(d.tip[0]),f2(d.tip[1])]);
  let len=0; for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]); if(len<1.5)return false;
  if(ed.tool!=='ridge'){ /* se un capo è vicino al bordo, esce dalla mappa */ const out=(p,n)=>{ const W=ed.map.w,H=ed.map.h; if(p[0]<1.2)return [-3,f2(p[1]+(p[1]-n[1])*.3)]; if(p[0]>W-1.2)return [W+3,f2(p[1]+(p[1]-n[1])*.3)]; if(p[1]<1.2)return [f2(p[0]+(p[0]-n[0])*.3),-3]; if(p[1]>H-1.2)return [f2(p[0]+(p[0]-n[0])*.3),H+3]; return null; };
    const a=out(pts[0],pts[1]),b=out(pts[pts.length-1],pts[pts.length-2]); if(a)pts.unshift(a); if(b)pts.push(b); }
  pushUndo();
  if(ed.tool==='trail')(g.trails=g.trails||[]).push({pts,w:pathWidth()});
  else if(ed.tool==='river')(g.water=g.water||[]).push({kind:'river',pts,w:130,look:ed.item});
  else (g.ridges=g.ridges||[]).push({h:60,p:pts.map((p,i)=>[p[0],p[1],f2(i?1+Math.random()*.8:1.3)])});
  return true; }
function lakePts(a,b){ const cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2,rx=Math.abs(b[0]-a[0])/2,ry=Math.abs(b[1]-a[1])/2,seed=Math.floor(Math.random()*900),pts=[]; for(let i=0;i<44;i++){ const t=i/44*TAU,q=1+(fbm(Math.cos(t)*1.3+seed,Math.sin(t)*1.3+3,3)-.5)*.55; pts.push([f2(cx+Math.cos(t)*rx*q),f2(cy+Math.sin(t)*ry*q)]); } return pts; }
const ovEl=$('#ov');
ovEl.addEventListener('pointerdown',e=>{ if(!ed||e.button>0)return; ovEl.setPointerCapture(e.pointerId); const [x,y]=ptr(e); const t=ed.tool;
  if(t==='sel'){ const o=hit(x,y); ed.sel=o?o.id:null; if(o){ pushUndo(); ed.drag={dx:o.x-x,dy:o.y-y,o,moved:false}; } edProps(); drawOv(); }
  else if(t==='place'){ const s=selObj(); if(s&&s.type===ed.item&&hit(x,y)===s){ pushUndo(); ed.drag={dx:s.x-x,dy:s.y-y,o:s,moved:false}; }
    else { pushUndo(); const o=mkObj(ed.item); placeAt(o,x,y); ed.map.objects.push(o); ed.sel=o.id; ed.drag={dx:o.x-x,dy:o.y-y,o,moved:true}; edPaint(); } posBar(); }
  else if(t==='erase'){ const target=eraseTarget(x,y); if(!target)return; pushUndo(); ed.sel=null; edProps(); ed.drag={erase:true,target,n:0}; eraseAt(x,y); }
  else if(t==='wall'){ const vx=Math.round(x),vy=Math.round(y); ed.drag={vx,vy,ex:vx,ey:vy}; }
  else if(t==='floor')paintFloor(x,y,e.shiftKey);
  else if(t==='patch'){ pushUndo(); ed.drag={paint:true,n:0,last:null}; paintPatch(x,y); }
  else if(t==='trail'||t==='river'||t==='ridge'){ ed.drag={path:[[f2(x),f2(y)]]}; addPoint(x,y); }
  else if(t==='lake'){ ed.drag={box:[x,y],to:[x,y]}; } });
ovEl.addEventListener('pointermove',e=>{ if(!ed||!ed.drag)return; const [x,y]=ptr(e); const d=ed.drag;
  if(d.o){ const px=d.o.x,py=d.o.y; placeAt(d.o,x+d.dx,y+d.dy); if(d.o.x!==px||d.o.y!==py){ d.moved=true; edPaint(); posBar(); } }
  else if(d.vx!=null){ const dx=x-d.vx,dy=y-d.vy; if(Math.abs(dx)>=Math.abs(dy)){ d.ex=Math.round(x); d.ey=d.vy; } else { d.ex=d.vx; d.ey=Math.round(y); } drawOv(o=>{ o.strokeStyle='#ffd45a'; o.lineWidth=6; o.lineCap='round'; o.beginPath(); o.moveTo(d.vx*S,d.vy*S); o.lineTo(d.ex*S,d.ey*S); o.stroke(); }); }
  else if(d.erase)eraseAt(x,y);
  else if(d.paint)paintPatch(x,y);
  else if(d.path)addPoint(x,y);
  else if(d.box){ d.to=[x,y]; const [ax,ay]=d.box; drawOv(o=>{ o.fillStyle='rgba(90,170,230,.4)'; o.beginPath(); o.ellipse((ax+x)/2*S,(ay+y)/2*S,Math.abs(x-ax)/2*S,Math.abs(y-ay)/2*S,0,0,TAU); o.fill(); }); } });
function pointerEnd(){ if(!ed||!ed.drag)return; const d=ed.drag; ed.drag=null;
  if(d.vx!=null){ if(d.ex!==d.vx||d.ey!==d.vy){ pushUndo(); const set=new Set(ed.map.ground.walls.map(s=>s.slice(0,4).join(',')+','+(s[4]||'pietra'))); if(d.ey===d.vy){ const a=Math.min(d.vx,d.ex),b=Math.max(d.vx,d.ex); for(let i=a;i<b;i++)set.add([i,d.vy,i+1,d.vy,ed.item].join(',')); } else { const a=Math.min(d.vy,d.ey),b=Math.max(d.vy,d.ey); for(let i=a;i<b;i++)set.add([d.vx,i,d.vx,i+1,ed.item].join(',')); } ed.map.ground.walls=[...set].map(parseSeg); edWalls(); edPaint(); } else drawOv(); }
  else if(d.erase){ if(!d.n)ed.undo.pop(); else if(d.under)rebuildUnder(); else { edWalls(); edPaint(); } }
  else if(d.paint){ if(d.n)rebuildUnder(); else ed.undo.pop(); }
  else if(d.path){ ed.drag_=d; if(endPath())rebuildUnder(); else drawOv(); }
  else if(d.box){ if(Math.abs(d.to[0]-d.box[0])>1.5&&Math.abs(d.to[1]-d.box[1])>1.5){ pushUndo(); (ed.map.ground.water=ed.map.ground.water||[]).push({kind:'lake',pts:lakePts(d.box,d.to),look:ed.item}); rebuildUnder(); } else drawOv(); }
  else if(d.o&&!d.moved)ed.undo.pop();
  edProps(); }
ovEl.addEventListener('pointerup',pointerEnd); ovEl.addEventListener('pointercancel',pointerEnd);

/* ---- oggetto scelto ---- */
function mkObj(type){ if(OBJ[type]&&OBJ[type].base)return Object.assign(mkObj(OBJ[type].base),{open:true}); const d={id:Date.now()+Math.floor(Math.random()*999),type,rot:0,s:1,seed:Math.floor(Math.random()*1e6)+1};
  if(type==='albero'){d.r=50;d.pal='verde';} if(type==='cespuglio'){d.r=26;} if(type==='roccia'){d.r=18;} if(type==='tavolo_lungo'){d.len=3;} if(type==='ponte'){d.len=200;d.wid=58;} if(type==='ponte_pietra'){d.len=200;d.wid=68;} if(OBJ[type].canOpen&&type!=='botola'){d.len=({porta_doppia:92,portone:92}[type])||44;d.T=19;} if(type==='finestra'){d.len=30;d.T=19;} if(type==='arco'){d.len=44;d.T=21;} if(type==='titolo'){d.text=ed.map.name;} return d; }
function selObj(){ return ed&&ed.sel?ed.map.objects.find(q=>q.id===ed.sel):null; }
function posBar(){ const bar=$('#objBar'),o=selObj(); if(!o||(ed.drag&&ed.drag.o&&ed.drag.moved)){ bar.style.display='none'; return; } bar.style.display='block';
  const [ex,ey]=OBJ[o.type].ext(o); const r=Math.max(ex,ey)*(o.s||1); const z=ed.zoom; const W=ed.map.w*S*z,H=ed.map.h*S*z,bw=bar.offsetWidth,bh=bar.offsetHeight;
  let x=o.x*S*z-bw/2,y=(o.y*S-r)*z-bh-8; if(y<0)y=(o.y*S+r)*z+8; if(y+bh>H&&H>bh)y=H-bh-4; x=Math.max(0,Math.min(x,Math.max(0,W-bw))); bar.style.left=x+'px'; bar.style.top=y+'px'; }
function edProps(){ const o=selObj(),P=$('#props'),B=$('#propBtns'); if(!o){ posBar(); return; }
  P.textContent=OBJ[o.type].n; B.innerHTML='';
  const add=(l,f,t)=>{ const b=el('button','btn sm',l); if(t)b.title=t; b.onclick=()=>{ f(); edProps(); edPaint(); }; B.appendChild(b); };
  /* mentre si aggiungono oggetti la barretta resta piccola, per non coprire la mappa */
  const mini=ed.tool==='place'; P.style.display=mini?'none':'';
  if(mini){ add('⟳',()=>act(o=>o.rot=((o.rot||0)+90)%360),'Gira'); add('✕',del,'Elimina'); const b=el('button','btn sm','Altro…'); b.onclick=()=>{ const id=ed.sel; choose('sel',null); ed.sel=id; edProps(); drawOv(); }; B.appendChild(b); posBar(); return; }
  add('⟲',()=>act(o=>o.rot=((o.rot||0)-15+360)%360),'Gira a sinistra'); add('⟳',()=>act(o=>o.rot=((o.rot||0)+15)%360),'Gira a destra'); add('90°',()=>act(o=>o.rot=((o.rot||0)+90)%360),'Gira di un quarto');
  add('Piccolo −',()=>act(o=>o.s=Math.max(.3,(o.s||1)/1.1))); add('Grande +',()=>act(o=>o.s=Math.min(4,(o.s||1)*1.1)));
  if(OBJ[o.type].canOpen){ add(o.open?'Chiudi':'Apri',()=>act(o=>o.open=!o.open)); if(o.type!=='botola')add('Gira apertura',()=>act(o=>o.flip=!o.flip)); }
  if(OBJ[o.type].breaks)add('Rompi',()=>act(o=>{ o.was=o.type; o.type=OBJ[o.type].breaks; }));
  if(o.was&&OBJ[o.was]&&OBJ[o.was].breaks===o.type)add('Ripara',()=>act(o=>{ o.type=o.was; delete o.was; }));
  add('Duplica',dup); add('Elimina',del);
  if(o.type==='albero'){ const s=el('select'); for(const k of Object.keys(TREE_PAL).filter(k=>k!=='cespuglio')){ const op=el('option','',k); op.value=k; s.appendChild(op); } s.value=o.pal||'verde'; s.onchange=()=>{ pushUndo(); o.pal=s.value; edPaint(); }; B.appendChild(s); }
  if(o.type==='titolo'){ const mk=(ph,key,def)=>{ const i=el('input'); i.type='text'; i.placeholder=ph; i.style.cssText='width:100%;margin-top:4px'; i.value=o[key]===undefined?def:o[key]; i.oninput=()=>{ o[key]=i.value; ed.dirty=true; edPaint(); }; i.onchange=()=>pushUndo(); B.appendChild(i); };
    mk('Titolo','text',o.text||''); mk('Sottotitolo (vuoto = nessuno)','sub','1 quadretto = 1 pollice');
    const sel=(opts,key,def)=>{ const s=el('select'); for(const [v,n] of opts){ const op=el('option','',n); op.value=v; s.appendChild(op); } s.style.maxWidth='100%'; s.value=o[key]||def; s.onchange=()=>{ pushUndo(); o[key]=s.value; edPaint(); }; B.appendChild(s); };
    sel(Object.entries(TITLE_FONTS).map(([v,f])=>[v,f.n]),'font','classico'); sel([['rotolo','Pergamena arrotolata'],['strappata','Pergamena strappata']],'pg','rotolo');
    add('Più largo',()=>act(o=>o.w=Math.min(900,(o.w||320)+40))); add('Più stretto',()=>act(o=>o.w=Math.max(160,(o.w||320)-40))); add('Lettere +',()=>act(o=>o.fs=Math.min(1.8,(o.fs||1)*1.1))); add('Lettere −',()=>act(o=>o.fs=Math.max(.5,(o.fs||1)/1.1)));
    add('In alto',()=>act(o=>{ o.x=ed.map.w/2; o.y=1.3*(o.s||1); })); add('In basso',()=>act(o=>{ o.x=ed.map.w/2; o.y=ed.map.h-1.3*(o.s||1); })); add('Al centro',()=>act(o=>{ o.x=ed.map.w/2; })); }
  const br=o.type==='ponte'||o.type==='ponte_pietra';
  if(o.type==='tavolo_lungo'||br){ add('Più lungo',()=>act(o=>{o.len=(o.len||(br?200:3))+(br?20:1);})); add('Più corto',()=>act(o=>{o.len=Math.max(br?80:2,(o.len||(br?200:3))-(br?20:1));})); }
  posBar(); }
function act(f){ const o=selObj(); if(!o)return; pushUndo(); f(o); }
function dup(){ const o=selObj(); if(!o)return; pushUndo(); const c=Object.assign({},o,{id:Date.now()+Math.floor(Math.random()*999),x:o.x+.5,y:o.y+.5,seed:Math.floor(Math.random()*1e6)+1}); ed.map.objects.push(c); ed.sel=c.id; }
function del(){ const o=selObj(); if(!o)return; pushUndo(); ed.map.objects=ed.map.objects.filter(q=>q!==o); ed.sel=null; }
addEventListener('keydown',e=>{ if(!ed||!$('#v-editor').classList.contains('on')||/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))return;
  const k=e.key.toLowerCase(); if((e.ctrlKey||e.metaKey)&&k==='z'){ e.preventDefault(); e.shiftKey?redo():undo(); return; } if((e.ctrlKey||e.metaKey)&&k==='y'){ e.preventDefault(); redo(); return; }
  if(k==='escape'){ choose('sel',null); return; }
  if(k==='delete'||k==='backspace'){ del(); edProps(); edPaint(); } else if(k==='r'){ act(o=>o.rot=((o.rot||0)+(e.shiftKey?-15:15)+360)%360); edProps(); edPaint(); } else if(k==='d'){ dup(); edProps(); edPaint(); }
  else if(k==='+'||k==='='){ act(o=>o.s=Math.min(4,(o.s||1)*1.1)); edProps(); edPaint(); } else if(k==='-'){ act(o=>o.s=Math.max(.3,(o.s||1)/1.1)); edProps(); edPaint(); } });

/* ---- salva ---- */
$('#edName').oninput=e=>{ if(ed){ ed.map.name=e.target.value; ed.dirty=true; } };
async function edSave(){ if(!ed)return false; K=1; initTextures(); const ok=saveMap(ed.map,ed.comp); ed.dirty=false; return ok; }
$('#bHome').onclick=async()=>{ if(ed&&ed.dirty&&confirm('Ci sono modifiche non salvate. Vuoi salvarle prima di uscire?'))await edSave(); show('archive'); };
$('#bSave').onclick=async()=>{ if(await edSave()){ const b=$('#bSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='Salva',1400); } };
$('#bPrint').onclick=async()=>{ await edSave(); show('print'); $('#prMap').value=ed.map.id; prSelect(); };
