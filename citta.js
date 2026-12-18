/* Sezione «Città e regioni»: mappa panoramica su un solo foglio (A4 o A3).
   Generatore casuale a parametri + ritocco a mano nell'editor + stampa. */
const CT={cfg:Object.assign({},PANO_DEF),seed:0,map:null,cv:null,step:0,type:'citta',savedId:null,inited:false};
const CT_DEF=Object.assign({},PANO_DEF,{gap:.8,farms:6});
const CT_TYPES=[
 ['villaggio','Villaggio','senza mura, case di legno, chiesetta di campagna',{sz:.65,nv:8,irr:1.3,sq:0,mura:false,floor:false,rustic:true,gates:2,towGate:false,towAng:0,castle:false,torre:false,viale:false,church:true,churchKind:'campagna',plaza:.7,lanesNS:1,lanesEW:1,farms:8,cottages:.9,bigShare:0,gap:1.3,lamp:.3,fontana:false,banchi:true,districts:false,houseS:.85,fill:true}],
 ['citta','Città','mura, piazza, chiesa, castello',{}],
 ['capitale','Capitale','grande e squadrata, quartieri ricchi e poveri, cattedrale',{sz:1.2,nv:12,irr:.35,sq:.85,gates:5,towAng:8,towS:2.8,wallT:1.7,houseS:.7,bigShare:.5,districts:true,church:true,churchKind:'cattedrale',torre:true,castle:true,plaza:.85,lanesNS:3,lanesEW:3,mainW:2.4,farms:2,trees:120,river:'none',gap:.5,lamp:.8}],
 ['fortezza','Fortezza','mura spesse e molte torri, poche case',{sz:.8,nv:9,irr:.6,gates:2,towAng:8,towS:3,wallT:1.9,castle:true,church:true,plaza:.6,lanesNS:1,lanesEW:1,props:.4,farms:2,bigShare:.3,gap:1.4,fill:false}]];
/* righe dei passi: ch = scelta tra pulsanti, st = + / −, sw = interruttore, sub = titoletto */
const CT_STEPS=[
 ['Che cos\'è','Che cosa vuoi disegnare?','Scegli un punto di partenza: nei passi dopo puoi cambiare tutto.',[['types']]],
 ['Grandezza','Quanto è grande e che forma ha?','',[
  ['sub','Dimensione della città'],['ch',[['Piccola',{sz:.7}],['Media',{sz:.95}],['Grande',{sz:1.1}],['Enorme',{sz:1.2}]],'sz'],
  ['sub','Contorno'],['ch',[['Irregolare',{sq:0,irr:1.3,nv:11}],['Regolare',{sq:0,irr:.4,nv:11}],['Squadrato',{sq:.85,irr:.35,nv:12}]],'irr'],
  ['sub','Case'],['ch',[['Piccole',{houseS:.7}],['Normali',{houseS:1}],['Grandi',{houseS:1.15}]],'houseS'],
  ['sw','rustic','Case semplici di legno (come in un villaggio)']]],
 ['Mura e porte','Mura, porte e torri','',[
  ['sub','Mura'],['ch',[['Senza mura',{mura:false,floor:false}],['Con le mura',{mura:true,floor:true}]],'mura'],
  ['sub','Spessore delle mura'],['ch',[['Sottili',{wallT:1}],['Medie',{wallT:1.4}],['Spesse',{wallT:1.9}]],'wallT'],
  ['st','gates','Numero di porte',1,8],['sw','towGate','Torri ai lati delle porte'],['st','towAng','Torri sugli angoli',0,12],
  ['sub','Grandezza delle torri'],['ch',[['Piccole',{towS:2.1}],['Medie',{towS:2.6}],['Grandi',{towS:3.3}]],'towS']]],
 ['Strade','Strade, vicoli e piazza','',[
  ['sub','Strade principali'],['ch',[['Strette',{mainW:1.5}],['Medie',{mainW:2}],['Larghe',{mainW:2.6}]],'mainW'],
  ['sub','Vicoli'],['ch',[['Nessuno',{lanesNS:0,lanesEW:0}],['Pochi',{lanesNS:1,lanesEW:1}],['Medi',{lanesNS:2,lanesEW:1}],['Molti',{lanesNS:3,lanesEW:3}]],'lanesNS'],
  ['sub','Piazza'],['ch',[['Piccola',{plaza:.6}],['Media',{plaza:1}],['Grande',{plaza:1.4}]],'plaza'],
  ['sw','fontana','Fontana in piazza'],['sw','banchi','Bancarelle, carro e pozzo'],['sw','districts','Quartiere ricco e quartiere povero'],
  ['sub','Lampioni lungo le strade'],['ch',[['Nessuno',{lamp:0}],['Pochi',{lamp:.35}],['Molti',{lamp:.8}]],'lamp']]],
 ['Edifici','Edifici importanti e case','',[
  ['sub','Luogo di culto'],['ch',[['Nessuno',{church:false}],['Chiesetta di campagna',{church:true,churchKind:'campagna'}],['Chiesa di città',{church:true,churchKind:'chiesa'}],['Cattedrale',{church:true,churchKind:'cattedrale'}]],'churchKind'],
  ['sw','castle','Castello'],['sw','viale','Viale del castello con colonne e statue'],['sw','torre','Torre in città'],
  ['sub','Case vicine tra loro'],['ch',[['Fitte',{gap:.4}],['Normali',{gap:.8}],['Rade',{gap:1.6}]],'gap'],
  ['sub','Palazzi'],['ch',[['Nessuno',{bigShare:0}],['Alcuni',{bigShare:.3}],['Molti',{bigShare:.6}]],'bigShare'],
  ['sw','fill','Casette di riempimento'],
  ['sub','Botti, casse e cataste'],['ch',[['Poche',{props:.3}],['Normali',{props:1}]],'props']]],
 ['Campagna','Campagna, fiume e ponti','',[
  ['st','farms','Fattorie con recinto',0,10],
  ['sub','Casette lungo le strade'],['ch',[['Poche',{cottages:.3}],['Molte',{cottages:.9}]],'cottages'],
  ['sub','Alberi e cespugli'],['ch',[['Pochi',{trees:60,bushes:20}],['Medi',{trees:200,bushes:45}],['Molti',{trees:350,bushes:90}]],'trees'],
  ['sub','Fiume'],['ch',[['Nessuno',{river:'none'}],['In alto',{river:'N'}],['In basso',{river:'S'}],['A sinistra',{river:'W'}],['A destra',{river:'E'}]],'river'],
  ['sub','Larghezza del fiume'],['ch',[['Stretto',{riverW:2}],['Medio',{riverW:2.8}],['Largo',{riverW:4.5}]],'riverW'],
  ['sub','Curve del fiume'],['ch',[['Poche',{meander:.4}],['Normali',{meander:1}],['Molte',{meander:1.8}]],'meander'],
  ['sw','bridges','Ponti dove le strade passano il fiume']]]
];
const ctSave0=()=>{ try{ localStorage.setItem('mdg_cityprefs',JSON.stringify(CT.cfg)); }catch(e){} };
const ctOn=p=>Object.keys(p).every(k=>Math.abs((+CT.cfg[k])-(+p[k]))<1e-6||CT.cfg[k]===p[k]);
const ctEl=(t,c,h)=>{ const e=document.createElement(t); if(c)e.className=c; if(h!==undefined)e.innerHTML=h; return e; };
function ctRowEl(r){ const kind=r[0];
  if(kind==='sub')return ctEl('div','wsub',r[1]);
  if(kind==='ch'){ const d=ctEl('div','wbig'+(r[1].length===3?' three':'')); if(r[1].length>3)d.style.gridTemplateColumns='repeat(2,1fr)'; for(const [l,p] of r[1]){ const b=ctEl('button',ctOn(p)?'on':'',l); b.onclick=()=>{ Object.assign(CT.cfg,p); ctSave0(); ctDraw(); }; d.appendChild(b); } return d; }
  if(kind==='st'){ const [,k,l,a,b]=r; const d=ctEl('div','wstep'); d.innerHTML=`<span>${l}</span>`; const m=ctEl('button','','−'),n=ctEl('button','',''); n.style.cssText='width:auto;min-width:44px;cursor:default'; n.textContent=CT.cfg[k]; const p=ctEl('button','','+'); m.onclick=()=>{ CT.cfg[k]=Math.max(a,CT.cfg[k]-1); ctSave0(); ctDraw(); }; p.onclick=()=>{ CT.cfg[k]=Math.min(b,CT.cfg[k]+1); ctSave0(); ctDraw(); }; d.append(m,n,p); return d; }
  if(kind==='sw'){ const d=ctEl('div','row'); d.innerHTML=`<label>${r[2]}</label><label class="sw"><input type="checkbox"><span></span></label>`; const i=d.querySelector('input'); i.checked=!!CT.cfg[r[1]]; i.onchange=()=>{ CT.cfg[r[1]]=i.checked; ctSave0(); }; return d; }
  if(kind==='types'){ const g=ctEl('div','g3'); g.style.gridTemplateColumns='repeat(2,1fr)'; for(const [id,n,sub,p] of CT_TYPES){ const c=ctEl('button','card2'+(CT.type===id?' on':''),`<img src="citta_${id}.jpg" alt=""><b>${n}</b><small>${sub}</small>`); c.onclick=()=>{ CT.type=id; CT.cfg=Object.assign({},CT_DEF,p); $('#ctName').value=n; ctSave0(); ctDraw(); }; g.appendChild(c); } return g; }
  return ctEl('div'); }
function ctDraw(){ const st=$('#ctSteps'); st.innerHTML=''; CT_STEPS.forEach(([n],i)=>{ const b=ctEl('button',i===CT.step?'on':'',(i+1)+' '+n); b.onclick=()=>{ CT.step=i; ctDraw(); }; st.appendChild(b); });
  const S_=CT_STEPS[CT.step]; const bd=$('#ctBody'); bd.innerHTML=''; bd.appendChild(ctEl('div','wq',S_[1])); if(S_[2])bd.appendChild(ctEl('p','hint',S_[2])); for(const r of S_[3])bd.appendChild(ctRowEl(r));
  $('#ctBack').disabled=CT.step===0; $('#ctNext').style.display=CT.step===CT_STEPS.length-1?'none':''; 
  if(!CT.map){ const pv=$('#ctPrev'); if(!pv.querySelector('canvas')){ pv.innerHTML=`<img class="ex" src="citta_${CT.type||'citta'}.jpg" style="max-width:100%"><p class="hint">Questo è solo un esempio: premi «Genera» quando hai scelto.</p>`; } } }
function ctMode(after){ $('#ctWiz').style.display=after?'none':''; $('#ctAfter').style.display=after?'':'none'; }
function initCity(){ if(!CT.inited){ CT.inited=true; CT.step=0; CT.type=CT.type||'citta'; CT.cfg=Object.assign({},CT_DEF); try{ const p=JSON.parse(localStorage.getItem('mdg_cityprefs')||'null'); if(p)CT.cfg=Object.assign({},CT_DEF,p); }catch(e){}
    $('#ctBack').onclick=()=>{ CT.step=Math.max(0,CT.step-1); ctDraw(); }; $('#ctNext').onclick=()=>{ CT.step=Math.min(CT_STEPS.length-1,CT.step+1); ctDraw(); $('#v-city').scrollTop=0; };
    $('#ctGo').onclick=()=>ctGen(true); $('#ctVar').onclick=()=>ctGen(true); $('#ctBlank').onclick=ctBlank; $('#ctSave').onclick=ctSave; $('#ctEdit').onclick=ctEdit; $('#ctChange').onclick=()=>{ ctMode(false); ctDraw(); };
    $('#ctA4').onclick=()=>ctPrint('A4'); $('#ctA3').onclick=()=>ctPrint('A3'); $('#ctReset').onclick=()=>{ CT.cfg=Object.assign({},CT_DEF); CT.type='citta'; ctSave0(); ctDraw(); }; }
  ctMode(!!CT.map); ctDraw(); }
async function ctGen(newSeed){ if(newSeed||!CT.seed)CT.seed=Math.floor(Math.random()*1e6)+1;
  await busy('Costruisco la mappa…',async p=>{ const m=genPano(CT.seed,Object.assign({},CT.cfg)); m.name=$('#ctName').value||'Città'; if(CT.savedId)m.id=CT.savedId; CT.map=m; p(.05); await raf(); const cv=await renderMap(m,.3,{prog:q=>p(.05+q*.95),light:'day'}); CT.cv=cv; const pv=$('#ctPrev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.maxWidth='100%'; cv.style.height='auto'; cv.style.width='100%'; });
  ctMode(true); }
function ctSave(){ if(!CT.map)return false; CT.map.name=$('#ctName').value||CT.map.name; if(saveMap(CT.map,CT.cv)){ CT.savedId=CT.map.id; const b=$('#ctSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='💾 Salva',1500); return true; } return false; }
async function ctEdit(){ if(!ctSave())return; openEditor(CT.map); }
async function ctBlank(){ const {m}=__base3({preset:'panoramica',seed:Math.floor(Math.random()*1e6)+1,name:'Tela vuota',opts:{}}); m.objects=[]; m.opts=Object.assign(m.opts||{},{erba:'verde',base:'verde'}); m.light='day'; m.name='Tela vuota'; saveMap(m,null); openEditor(m); }
const isCity=m=>!!(m&&m.preset==='panoramica');
async function cityPdf(m,fmt,light,o={}){ const pp=PAPER[fmt]||PAPER.A4; const PW=pp.h,PH=pp.w; const wmm=Math.min(PW-16,(PH-22)*m.w/m.h),hmm=wmm*m.h/m.w; const k=Math.min(.7,wmm/25.4*200/(m.w*S));
  const big=await renderMap(m,k,{prog:o.prog,light}); const t=document.createElement('canvas'); t.width=big.width; t.height=big.height; const x=t.getContext('2d'); const f=[]; if(o.bright&&o.bright!==1)f.push('brightness('+o.bright+')'); if(o.lowInk)f.push('grayscale(1) brightness(1.28) contrast(.78)'); x.filter=f.join(' ')||'none'; x.drawImage(big,0,0);
  const doc=new PDFDoc(),pg=doc.addPage(PW,PH),mx=(PW-wmm)/2,my=(PH-hmm)/2+3; doc.image(pg,await canvasJpeg(t),t.width,t.height,mx,my,wmm,hmm); doc.text(pg,`${m.name} - ${fmt} - un solo foglio`,mx,my-2.5,9); return doc.build(); }
async function ctPrint(fmt){ if(!CT.map)return; CT.map.name=$('#ctName').value||CT.map.name; await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await cityPdf(CT.map,fmt,'day',{bright:1.12,prog:q=>p(q*.9)}),fname(CT.map.name)+' - '+fmt+'.pdf'); }); }
/* apertura dei parametri di una città salvata */
function ctLoad(m){ CT.cfg=Object.assign({},CT_DEF,m.cfg||{}); CT.seed=m.seed||0; CT.savedId=m.id; CT.map=null; CT.cv=null; show('city'); $('#ctName').value=m.name; $('#ctPrev').innerHTML='<div class="hint" style="padding:90px 10px">Scegli i passi e premi «Genera»: la mappa verrà rifatta con questi parametri (il ritocco a mano di questa mappa andrà perso se la salvi di nuovo).</div>'; ctMode(false); CT.step=0; ctDraw(); }
const show0=show; show=function(v){ show0(v); if(v==='city')initCity(); };
