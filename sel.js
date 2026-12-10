/* Solo gli oggetti approvati restano attivi; le bozze rifiutate (trono, rastrelliere, tesori...) tornano com'erano */
(function(){ const keep=new Set(['sarcofago','sarcofago_aperto','sarcofago_scheletro','sarcofago_mummia','scheletro','mummia','tomba_cavaliere','statua_guerriero','statua_alata','divano','poltrona']);
 for(const k of Object.keys(OBJ)){ if(keep.has(k))continue; if(!(k in OBJ0))delete OBJ[k]; else if(OBJ[k]!==OBJ0[k])OBJ[k]=OBJ0[k]; }
 for(let i=CUTOUT.length-1;i>=0;i--)if(!OBJ[CUTOUT[i]]||OBJ[CUTOUT[i]].cat==='_nascosto')CUTOUT.splice(i,1); })();
