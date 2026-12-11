/* Proporzioni reali: 1 quadretto = 1,5 m (48 px) -> 1 m = 32 px. Riduce gli arredi alla misura vera. */
(function(){
 const SC={ tavolo_tondo:.62,tavolo_lungo:.66,sedia:.62,botte:.62,cassa:.6,letto:.62,tappeto:.62,baule:.6,camino:.75,scaffale:.7,scalini:.8,boccale:.7,piatto:.7,tavolo_alchimista:.66,tavolo_studio:.66,sacchi:.65,barile:.65,sgabello:.65,scrigno_aperto:.6,tesoro:.7,libro:.8,candela:.8,torcia:.8,
  letto_singolo:.62,letto_doppio:.62,letto_baldacchino:.64,pagliericcio:.62,giaciglio_pelliccia:.65,tappeto_strappato:.62,tappeto_tondo:.62,camino_grande:.75,tavolo_cibo:.62,scrivania:.62,libreria:.65,libreria_doppia:.65,casse_impilate:.65,barili_gruppo:.65,
  sarcofago:.6,sarcofago_aperto:.6,sarcofago_scheletro:.6,sarcofago_mummia:.6,tomba_cavaliere:.6,statua_guerriero:.6,statua_alata:.6,altare:.75,colonna:.75,colonna_caduta:.75,
  rastrelliera_spade:.62,rastrelliera_lance:.62,rastrelliera_archi:.62,rastrelliera_mista:.62,rastrelliera:.62,b_rack_spade:.6,b_rack_lance:.6,b_rack_mista:.6,b_trono:.62,b_baule_chiuso:.6,b_baule_aperto:.6,b_monete:.7,b_braciere:.6,b_colonna:.7,lapide:.62,croce:.65,braciere:.6,
  oro_mucchio:.7,oro_gemme:.7,scrigno_ferro:.6,altare_rituale:.75,pozioni:.7,pila_libri:.7,tavolo_rotto:.62,tavolo_irregolare:.62,ossa:.7,roccia_candela:.75,
  panca:.65,mangiatoia:.65,fieno:.7,tronco:.8 };
 for(const k in SC){ const d=OBJ[k]; if(!d||d.under||d._sc)continue; const s=SC[k],e0=d.ext,dr=d.draw; d._sc=s;
   d.ext=o=>{ const e=e0(o); return [e[0]*s,e[1]*s]; };
   d.draw=(c,o)=>{ c.scale(s,s); dr(c,o); }; } })();
