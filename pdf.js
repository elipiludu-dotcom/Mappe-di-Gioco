/* Scrittore PDF minimale: pagine con immagini JPEG, linee e testo */
function PDFDoc(){ this.pages=[]; }
PDFDoc.prototype.addPage=function(wmm,hmm){ const p={w:wmm*72/25.4,h:hmm*72/25.4,imgs:[],ops:[]}; this.pages.push(p); return p; };
const mm=v=>v*72/25.4;
PDFDoc.prototype.image=function(p,jpeg,pw,ph,xmm,ymmTop,wmm,hmm){ const id=p.imgs.length; p.imgs.push({jpeg,pw,ph}); const x=mm(xmm),w=mm(wmm),h=mm(hmm),y=p.h-mm(ymmTop)-h; p.ops.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm /Im${id} Do Q`); };
PDFDoc.prototype.line=function(p,x1,y1,x2,y2,wpt=.6,gray=0,dash){ const f=v=>v.toFixed(2); p.ops.push(`q ${gray} G ${wpt} w ${dash?'['+dash+'] 0 d':''} ${f(mm(x1))} ${f(p.h-mm(y1))} m ${f(mm(x2))} ${f(p.h-mm(y2))} l S Q`); };
PDFDoc.prototype.text=function(p,s,xmm,ymmTop,size=9,gray=0){ s=String(s).replace(/[^\x20-\x7e]/g,'?').replace(/([\\()])/g,'\\$1'); p.ops.push(`BT /F1 ${size} Tf ${gray} g ${mm(xmm).toFixed(2)} ${(p.h-mm(ymmTop)).toFixed(2)} Td (${s}) Tj ET`); };
PDFDoc.prototype.box=function(p,xmm,ymmTop,wmm,hmm){ p.ops.push(`q 1 g ${mm(xmm).toFixed(2)} ${(p.h-mm(ymmTop+hmm)).toFixed(2)} ${mm(wmm).toFixed(2)} ${mm(hmm).toFixed(2)} re f Q`); };
PDFDoc.prototype.build=function(){
  const enc=new TextEncoder(); const chunks=[]; let len=0; const offs=[]; const push=d=>{ if(typeof d==='string')d=enc.encode(d); chunks.push(d); len+=d.length; };
  const objs=[]; // [{head, stream}]
  const n=this.pages.length; // oggetti: 1 catalogo, 2 pages, 3 font, poi per pagina: page, content, immagini
  let next=4; const pageObjs=[];
  const body=[]; // id -> {dict,stream}
  const add=(id,dict,stream)=>body.push({id,dict,stream});
  const kids=[];
  for(const p of this.pages){ const pid=next++,cid=next++; const imgIds=p.imgs.map(()=>next++); kids.push(pid);
    const xo=imgIds.map((id,i)=>`/Im${i} ${id} 0 R`).join(' ');
    add(pid,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.w.toFixed(2)} ${p.h.toFixed(2)}] /Resources << /Font << /F1 3 0 R >> /XObject << ${xo} >> >> /Contents ${cid} 0 R >>`);
    const cs=enc.encode(p.ops.join('\n')); add(cid,`<< /Length ${cs.length} >>`,cs);
    p.imgs.forEach((im,i)=>add(imgIds[i],`<< /Type /XObject /Subtype /Image /Width ${im.pw} /Height ${im.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.jpeg.length} >>`,im.jpeg)); }
  add(1,'<< /Type /Catalog /Pages 2 0 R >>'); add(2,`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${n} >>`); add(3,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  body.sort((a,b)=>a.id-b.id);
  push('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
  for(const o of body){ offs[o.id]=len; push(`${o.id} 0 obj\n${o.dict}\n`); if(o.stream){ push('stream\n'); push(o.stream); push('\nendstream\n'); } push('endobj\n'); }
  const xr=len; push(`xref\n0 ${body.length+1}\n0000000000 65535 f \n`); for(let i=1;i<=body.length;i++)push(String(offs[i]).padStart(10,'0')+' 00000 n \n');
  push(`trailer\n<< /Size ${body.length+1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF`);
  const out=new Uint8Array(len); let o=0; for(const c of chunks){ out.set(c,o); o+=c.length; } return new Blob([out],{type:'application/pdf'}); };
const canvasJpeg=(cv,q=.88)=>new Promise(res=>cv.toBlob(async b=>res(new Uint8Array(await b.arrayBuffer())),'image/jpeg',q));

/* Stampa a tessere: 1 quadretto = 25.4 mm. margini minimi: A4 = 8x11 quadretti, A3 = 11x16 */
const SQ=25.4;
const PAPER={A4:{w:210,h:297,cw:8,ch:11},A3:{w:297,h:420,cw:11,ch:16}};
function planSheets(w,h,orient,fmt='A4'){ const P_=PAPER[fmt]||PAPER.A4;
  const opt=(cw,ch)=>({cw,ch,cols:Math.ceil(w/cw),rows:Math.ceil(h/ch),land:cw>ch,fmt});
  const P=opt(P_.cw,P_.ch),L=opt(P_.ch,P_.cw); if(orient==='portrait')return P; if(orient==='landscape')return L;
  const np=P.cols*P.rows,nl=L.cols*L.rows; return nl<np?L:P; }
async function buildMapPdf(big,k,map,plan,o={}){
  // big: canvas completo (risoluzione S*k px per quadretto)
  const doc=new PDFDoc(); const cell=S*k; const ov=.25; const pp=PAPER[plan.fmt]||PAPER.A4; const PW=plan.land?pp.h:pp.w,PH=plan.land?pp.w:pp.h; const one=plan.cols===1&&plan.rows===1;
  const mx=(PW-(one?map.w:plan.cw)*SQ)/2,my=(PH-(one?map.h:plan.ch)*SQ)/2;
  for(let r=0;r<plan.rows;r++)for(let c=0;c<plan.cols;c++){
    const sx=c*plan.cw,sy=r*plan.ch; const cwq=Math.min(plan.cw,map.w-sx),chq=Math.min(plan.ch,map.h-sy);
    const ex=Math.min(map.w,sx+cwq+(sx+cwq<map.w?ov:0))-sx, ey=Math.min(map.h,sy+chq+(sy+chq<map.h?ov:0))-sy;
    const t=document.createElement('canvas'); t.width=Math.round(ex*cell); t.height=Math.round(ey*cell); const x=t.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,t.width,t.height);
    { const f=[]; if(o.bright&&o.bright!==1)f.push('brightness('+o.bright+')'); if(o.lowInk)f.push('grayscale(1) brightness(1.28) contrast(.78)'); x.filter=f.join(' ')||'none'; } x.drawImage(big,sx*cell,sy*cell,t.width,t.height,0,0,t.width,t.height);
    const jp=await canvasJpeg(t); const pg=doc.addPage(PW,PH);
    doc.image(pg,jp,t.width,t.height,mx,my,ex*SQ,ey*SQ);
    // segni di taglio ai 4 angoli dell'area stampata
    const x0=mx,y0=my,x1=mx+cwq*SQ,y1=my+chq*SQ; const m=4;
    for(const [px,py,dx,dy] of [[x0,y0,-1,-1],[x1,y0,1,-1],[x0,y1,-1,1],[x1,y1,1,1]]){ doc.line(pg,px,py,px+dx*m*2,py,.5,0); doc.line(pg,px,py,px,py+dy*m*2,.5,0); }
    if(map.showDif&&PH-y1>=6)doc.text(pg,'Icona a righe diagonali = terreno difficile (movimento dimezzato)',mx,y1+3.5,7,.35);
    const code=`${String.fromCharCode(65+c)}${r+1}`, info=`${map.name} - foglio ${code} di ${String.fromCharCode(64+plan.cols)}${plan.rows}  -  scala 1 quadretto = 1 pollice (25,4 mm)  -  stampare al 100%`;
    /* se il margine in alto è troppo stretto, la sigla del foglio va in un angolino bianco dentro la mappa */
    if(my>=6){ doc.text(pg,code,mx,my-2,10); doc.text(pg,info,mx+11,my-2,7,.35); } else { doc.box(pg,mx+1.5,my+1.5,9,5); doc.text(pg,code,mx+3,my+5.4,10); }
    if(o.prog)o.prog((r*plan.cols+c+1)/(plan.rows*plan.cols)); await tick(); }
  return doc.build(); }

/* promemoria: tutta la mappa in piccolo su un solo foglio */
function planMemo(w,h,fmt){ const pp=PAPER[fmt]||PAPER.A4; const land=w>h; const PW=land?pp.h:pp.w,PH=land?pp.w:pp.h; const sq=Math.min((PW-8)/w,(PH-13)/h,SQ); return {PW,PH,sq,k:Math.max(1.5,Math.min(3,sq/25.4*200/48))}; }
async function buildMemoPdf(big,map,m,o={}){ const doc=new PDFDoc(); const t=document.createElement('canvas'); t.width=big.width; t.height=big.height; const x=t.getContext('2d');
  { const f=[]; if(o.bright&&o.bright!==1)f.push('brightness('+o.bright+')'); if(o.lowInk)f.push('grayscale(1) brightness(1.28) contrast(.78)'); x.filter=f.join(' ')||'none'; } x.drawImage(big,0,0);
  const pg=doc.addPage(m.PW,m.PH),w=map.w*m.sq,h=map.h*m.sq,mx=(m.PW-w)/2,my=(m.PH-h)/2+2.5; doc.image(pg,await canvasJpeg(t),t.width,t.height,mx,my,w,h);
  doc.text(pg,`${map.name} - promemoria - ${map.w} x ${map.h} quadretti`,mx,my-2,9); return doc.build(); }
