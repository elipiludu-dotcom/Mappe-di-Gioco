/* Sezione «Città e regioni»: mappa panoramica su un solo foglio (A4 o A3).
   Generatore casuale a parametri + ritocco a mano nell'editor + stampa. */
const CT={cfg:Object.assign({},PANO_DEF),seed:0,map:null,cv:null,tab:0,dirty:false,savedId:null,inited:false};
const CT_FMT=v=>String(Math.round(v*100)/100);
const CT_TABS=[
 ['Città',[
  ['sl','sz','Dimensione della città',.6,1.15,.05,v=>Math.round(v*100)+'%'],
  ['sl','nv','Numero di lati del contorno',6,16,1],
  ['sl','irr','Contorno irregolare',0,2.2,.1]]],
 ['Mura e porte',[
  ['sw','mura','Mura intorno alla città'],
  ['sl','gates','Numero di porte',1,8,1],
  ['sw','towGate','Torri ai lati delle porte'],
  ['sl','towAng','Torri sugli angoli delle mura',0,12,1],
  ['sl','towS','Grandezza delle torri',1.8,3.6,.1],
  ['sl','wallT','Spessore delle mura',.9,2.2,.1]]],
 ['Strade e piazza',[
  ['sl','mainW','Larghezza delle strade principali',1.2,3.2,.1],
  ['sl','laneW','Larghezza dei vicoli',.7,1.8,.1],
  ['sl','lanesNS','Vicoli paralleli (verticali)',0,3,1],
  ['sl','lanesEW','Vicoli paralleli (orizzontali)',0,3,1],
  ['sl','plaza','Grandezza della piazza',.5,1.8,.1],
  ['sw','fontana','Fontana in piazza'],
  ['sw','banchi','Bancarelle, carro e pozzo']]],
 ['Edifici',[
  ['sl','gap','Spazio tra le case (basso = fitte)',.3,3,.1],
  ['sl','houseS','Grandezza delle case',.8,1.2,.05,v=>Math.round(v*100)+'%'],
  ['sl','bigShare','Quanti palazzi',0,1,.05,v=>Math.round(v*100)+'%'],
  ['sw','fill','Casette di riempimento'],
  ['sw','church','Chiesa'],
  ['sw','castle','Castello'],
  ['sw','viale','Viale del castello con colonne e statue']]],
 ['Arredi',[
  ['sl','lamp','Lampioni',0,1,.05,v=>Math.round(v*100)+'%'],
  ['sl','props','Botti, casse e cataste',0,1,.05,v=>Math.round(v*100)+'%'],
  ['sl','innerTrees','Alberi dentro la città',0,1,.05,v=>Math.round(v*100)+'%']]],
 ['Campagna',[
  ['sl','farms','Fattorie con recinto',0,10,1],
  ['sl','cottages','Casette lungo le strade',0,1,.05,v=>Math.round(v*100)+'%'],
  ['sl','trees','Alberi',0,400,10],
  ['sl','bushes','Cespugli',0,120,5],
  ['sl','rocks','Rocce',0,40,1]]],
 ['Acqua e ponti',[
  ['seg','river','Fiume',[['none','Nessuno'],['N','In alto'],['S','In basso'],['W','A sinistra'],['E','A destra']]],
  ['sl','riverW','Larghezza del fiume',1.5,6,.1],
  ['sl','meander','Curve del fiume',0,2,.1],
  ['sl','riverOff','Distanza dal bordo',-4,6,1],
  ['sw','bridges','Ponti dove le strade passano il fiume']]]
];
const CT_PRESETS=[
 ['Villaggio',{sz:.65,nv:8,irr:1.2,mura:false,gates:2,towAng:0,castle:false,church:true,plaza:.7,lanesNS:1,lanesEW:1,farms:8,cottages:.9,bigShare:.1,gap:1.3,fill:true,lamp:.3,fontana:false,viale:false}],
 ['Città',Object.assign({},PANO_DEF)],
 ['Capitale',{sz:1.15,nv:13,irr:1,gates:6,towAng:6,bigShare:.75,lanesNS:3,lanesEW:3,plaza:1.5,farms:3,gap:.6,lamp:.9,castle:true,church:true}],
 ['Fortezza',{sz:.8,nv:9,irr:.6,mura:true,gates:2,towGate:true,towAng:8,towS:3,wallT:1.9,castle:true,church:true,plaza:.6,lanesNS:1,lanesEW:1,props:.4,farms:2,bigShare:.3,gap:.8}]
];
const ctSave0=()=>{ try{ localStorage.setItem('mdg_cityprefs',JSON.stringify(CT.cfg)); }catch(e){} };
function ctDirty(){ CT.dirty=true; const b=$('#ctUpd'); if(b){ b.classList.add('pri'); b.textContent='↻ Aggiorna anteprima ●'; } const h=$('#ctHint'); if(h)h.textContent='Hai cambiato dei parametri: premi «Aggiorna anteprima» per vedere il risultato.'; ctSave0(); }
function ctRow(def){ const [t,k,l,a,b,st,fmt]=def; const r=document.createElement('div'); r.className='row';
  if(t==='sl'){ r.innerHTML=`<label>${l}</label><input type="range" min="${a}" max="${b}" step="${st}"><span class="v"></span>`; const inp=r.querySelector('input'),v=r.querySelector('.v'); inp.value=CT.cfg[k]; const f=fmt||CT_FMT; const up=()=>{ v.textContent=f(+inp.value); }; up(); inp.oninput=()=>{ CT.cfg[k]=+inp.value; up(); ctDirty(); }; }
  else if(t==='sw'){ r.innerHTML=`<label>${l}</label><label class="sw"><input type="checkbox"><span></span></label>`; const inp=r.querySelector('input'); inp.checked=!!CT.cfg[k]; inp.onchange=()=>{ CT.cfg[k]=inp.checked; ctDirty(); }; }
  else { r.style.flexWrap='wrap'; r.innerHTML=`<label style="flex:none;width:100%">${l}</label>`; const sg=document.createElement('div'); sg.className='seg'; for(const [v,n] of a){ const bt=document.createElement('button'); bt.textContent=n; if(CT.cfg[k]===v)bt.classList.add('on'); bt.onclick=()=>{ CT.cfg[k]=v; sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===bt)); ctDirty(); }; sg.appendChild(bt); } r.appendChild(sg); }
  return r; }
function ctDraw(){ const tb=$('#ctTabs'); tb.innerHTML=''; CT_TABS.forEach(([n],i)=>{ const b=document.createElement('button'); b.className='chip'+(i===CT.tab?' on':''); b.textContent=n; b.onclick=()=>{ CT.tab=i; ctDraw(); }; tb.appendChild(b); });
  const bd=$('#ctBody'); bd.innerHTML=''; for(const d of CT_TABS[CT.tab][1])bd.appendChild(ctRow(d));
  if(CT.tab===0){ const h=document.createElement('div'); h.innerHTML='<h4 style="margin:14px 0 6px;font-size:12px;text-transform:uppercase;letter-spacing:.07em;color:var(--gold2)">Punti di partenza</h4>'; const ch=document.createElement('div'); ch.className='chips'; for(const [n,c] of CT_PRESETS){ const b=document.createElement('button'); b.className='chip'; b.textContent=n; b.onclick=()=>{ CT.cfg=Object.assign({},PANO_DEF,c); ctDirty(); ctDraw(); }; ch.appendChild(b); } h.appendChild(ch); bd.appendChild(h); } }
function initCity(){ if(!CT.inited){ CT.inited=true; try{ const p=JSON.parse(localStorage.getItem('mdg_cityprefs')||'null'); if(p)CT.cfg=Object.assign({},PANO_DEF,p); }catch(e){}
    $('#ctUpd').onclick=()=>ctGen(false); $('#ctVar').onclick=()=>ctGen(true); $('#ctBlank').onclick=ctBlank; $('#ctSave').onclick=ctSave; $('#ctEdit').onclick=ctEdit;
    $('#ctA4').onclick=()=>ctPrint('A4'); $('#ctA3').onclick=()=>ctPrint('A3'); $('#ctReset').onclick=()=>{ CT.cfg=Object.assign({},PANO_DEF); ctDirty(); ctDraw(); }; }
  ctDraw(); ctBtns(); }
function ctBtns(){ const has=!!CT.map; for(const id of ['ctSave','ctEdit','ctA4','ctA3'])$('#'+id).disabled=!has; }
async function ctGen(newSeed){ if(newSeed||!CT.seed)CT.seed=Math.floor(Math.random()*1e6)+1;
  await busy('Costruisco la città…',async p=>{ const m=genPano(CT.seed,Object.assign({},CT.cfg)); m.name=$('#ctName').value||'Città'; if(CT.savedId)m.id=CT.savedId; CT.map=m; p(.05); await raf(); const cv=await renderMap(m,.3,{prog:q=>p(.05+q*.95),light:'day'}); CT.cv=cv; const pv=$('#ctPrev'); pv.innerHTML=''; pv.appendChild(cv); cv.style.maxWidth='100%'; cv.style.height='auto'; cv.style.width='100%'; });
  CT.dirty=false; const b=$('#ctUpd'); b.classList.remove('pri'); b.textContent='↻ Aggiorna anteprima'; $('#ctHint').textContent='Ogni quadretto della griglia vale 5 piedi (1,5 m). Per spostare, togliere o aggiungere pezzi usa «Ritocca a mano».'; ctBtns(); }
function ctSave(){ if(!CT.map)return false; CT.map.name=$('#ctName').value||CT.map.name; if(saveMap(CT.map,CT.cv)){ CT.savedId=CT.map.id; const b=$('#ctSave'); b.textContent='Salvata ✓'; setTimeout(()=>b.textContent='💾 Salva',1500); return true; } return false; }
async function ctEdit(){ if(!ctSave())return; openEditor(CT.map); }
async function ctBlank(){ const {m}=__base3({preset:'panoramica',seed:Math.floor(Math.random()*1e6)+1,name:'Tela vuota',opts:{}}); m.objects=[]; m.opts=Object.assign(m.opts||{},{erba:'verde',base:'verde'}); m.light='day'; m.name='Tela vuota'; saveMap(m,null); openEditor(m); }
const isCity=m=>!!(m&&m.preset==='panoramica');
async function cityPdf(m,fmt,light,o={}){ const pp=PAPER[fmt]||PAPER.A4; const PW=pp.h,PH=pp.w; const wmm=Math.min(PW-16,(PH-22)*m.w/m.h),hmm=wmm*m.h/m.w; const k=Math.min(.7,wmm/25.4*200/(m.w*S));
  const big=await renderMap(m,k,{prog:o.prog,light}); const t=document.createElement('canvas'); t.width=big.width; t.height=big.height; const x=t.getContext('2d'); const f=[]; if(o.bright&&o.bright!==1)f.push('brightness('+o.bright+')'); if(o.lowInk)f.push('grayscale(1) brightness(1.28) contrast(.78)'); x.filter=f.join(' ')||'none'; x.drawImage(big,0,0);
  const doc=new PDFDoc(),pg=doc.addPage(PW,PH),mx=(PW-wmm)/2,my=(PH-hmm)/2+3; doc.image(pg,await canvasJpeg(t),t.width,t.height,mx,my,wmm,hmm); doc.text(pg,`${m.name} - ${fmt} - un solo foglio`,mx,my-2.5,9); return doc.build(); }
async function ctPrint(fmt){ if(!CT.map)return; CT.map.name=$('#ctName').value||CT.map.name; await busy('Preparo la stampa… (può richiedere un po\')',async p=>{ download(await cityPdf(CT.map,fmt,'day',{bright:1.12,prog:q=>p(q*.9)}),fname(CT.map.name)+' - '+fmt+'.pdf'); }); }
/* apertura dei parametri di una città salvata */
function ctLoad(m){ CT.cfg=Object.assign({},PANO_DEF,m.cfg||{}); CT.seed=m.seed||0; CT.savedId=m.id; show('city'); $('#ctName').value=m.name; CT.map=null; CT.cv=null; $('#ctPrev').innerHTML='<div class="hint" style="padding:90px 0">Premi «Aggiorna anteprima» per rifare la città con questi parametri (il ritocco a mano di questa mappa andrà perso se la salvi di nuovo).</div>'; ctBtns(); ctDraw(); }
const show0=show; show=function(v){ show0(v); if(v==='city')initCity(); };
