/* Oggetti approvati l'11/12: ampolle, cadaveri, topi, oggetti rotti, ponte di pietra */
{ const add=(k,n,z,s,ext,draw)=>{ OBJ[k]={n,cat:'Piccoli oggetti',z,sh:null,ext:typeof ext==='function'?ext:()=>ext,draw:(c,o)=>{ c.scale(s,s); const old=K; K=old*s; draw(c,o); K=old; }}; if(k!=='ponte_pietra'&&!CUTOUT.includes(k))CUTOUT.push(k); };
  [['ampolla_rossa','Ampolla rossa',[150,22,30]],['ampolla_blu','Ampolla blu',[28,86,170]],['ampolla_verde','Ampolla verde',[34,134,62]],['ampolla_viola','Ampolla viola',[112,40,150]]]
    .forEach(([k,n,rgb])=>add(k,n,3,1,[20,22],c=>r13Flask(c,-1,3,6.4,rgb)));
  add('topo','Topo',2,.65,[14,22],c=>{ c.translate(0,-6); r13Rat(c); });
  add('topi','Gruppo di topi',2,.7,[34,34],c=>r13Rats(c));
  add('cadavere','Cadavere',2,.85,[36,42],c=>r14Fresh(c));
  add('cadavere_sangue','Cadavere con sangue',2,.85,[36,42],c=>r14Fresh(c,{sangue:true}));
  add('cadavere_fianco','Cadavere accasciato',2,.85,[36,42],c=>r14Side(c,{sangue:true}));
  add('cadavere_scheletro','Cadavere quasi scheletro',2,.85,[36,42],c=>r14Skeleton(c));
  add('cadavere_telo','Cadavere sotto un telo',2,.85,[36,42],c=>r14Shroud(c));
  add('cassa_rotta','Cassa rotta',2,.7,[32,28],c=>r13Crate(c));
  add('baule_rotto','Baule rotto',2,.65,[32,28],c=>r13Chest(c));
  add('rastrelliera_rotta','Rastrelliera rotta',2,.62,[44,34],c=>r13Rack(c));
  add('ponte_pietra','Ponte di pietra',1,1,o=>[(o.len||200)/2+14,(o.wid||68)/2+18],(c,o)=>r13Bridge(c,o.len||200,o.wid||68));
  /* il pulsante «Rompi» */
  for(const k in OBJ){ let b=null; if(k==='cassa'||k==='casse_impilate')b='cassa_rotta'; else if(/^(b_)?baule|^scrigno/.test(k)&&k!=='baule_rotto')b='baule_rotto'; else if(/^(b_rack|rastrelliera)/.test(k)&&k!=='rastrelliera_rotta')b='rastrelliera_rotta'; if(b)OBJ[k].breaks=b; } }
