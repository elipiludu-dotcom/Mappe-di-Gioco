/* Catalogo oggetti: ogni tipo disegna attorno a (0,0) in pixel logici (1 quadretto = 48 px) */
const OBJ={
  tavolo_tondo:{n:'Tavolo tondo',cat:'Locanda',z:2,ext:()=>[56,56],draw:(c,o)=>roundTable(c,0,0,34,4),sh:[12,.6,5,8]},
  tavolo_lungo:{n:'Tavolo lungo',cat:'Locanda',z:2,len:3,ext:o=>[(o.len||3)*24+28,42],draw:(c,o)=>{const L=(o.len||3)*48; if(o.chairs===false){woodBox(c,-L/2,-26,L,52,{r:4,sb:0,noShadow:true});for(let i=0;i<Math.round(L/40);i++){plate(c,-L/2+20+i*(L-40)/Math.max(1,Math.round(L/40)-1),0,10);}} else longTable(c,-L/2,-26,L,52,Math.round(L/38));},sh:[12,.6,5,8]},
  sedia:{n:'Sedia',cat:'Locanda',z:2,ext:()=>[18,18],draw:c=>chair(c,0,0,0,40),sh:[6,.55,3,4]},
  botte:{n:'Botte',cat:'Locanda',z:2,ext:()=>[28,30],draw:c=>barrel(c,0,0,46,38,0),sh:[12,.6,5,8]},
  cassa:{n:'Cassa',cat:'Locanda',z:2,ext:()=>[26,26],draw:c=>crate(c,0,0,36,0),sh:[8,.6,3,5]},
  letto:{n:'Letto',cat:'Locanda',z:2,ext:()=>[44,58],draw:(c,o)=>bed(c,0,0,72,104,o.pal||'rosso'),sh:[14,.6,6,9]},
  tappeto:{n:'Tappeto',cat:'Locanda',z:0,ext:()=>[72,52],draw:c=>rug(c,-64,-44,128,88),sh:[6,.35,2,3]},
  baule:{n:'Baule',cat:'Locanda',z:2,ext:()=>[32,24],draw:(c,o)=>chest(c,0,0,52,32,o.open),sh:[8,.6,3,5]},
  camino:{n:'Camino',cat:'Locanda',z:2,light:{r:7,a:1,col:'255,150,55'},ext:()=>[60,30],draw:c=>fireplace(c,-48,-19,96,38),sh:[10,.6,4,6]},
  scaffale:{n:'Scaffale con bottiglie e libri',cat:'Locanda',z:2,ext:()=>[66,16],draw:c=>bottleShelf(c,-60,-11,120,22),sh:[6,.55,2,4]},
  scalini:{n:'Scalini',cat:'Locanda',z:1,ext:()=>[28,28],draw:c=>steps(c,-24,-24,48,48),sh:[7,.55,3,5]},
  boccale:{n:'Boccale',cat:'Locanda',z:3,ext:()=>[10,10],draw:c=>mug(c,0,0),sh:[3,.5,1.5,2.5]},
  piatto:{n:'Piatto',cat:'Locanda',z:3,ext:()=>[16,16],draw:c=>plate(c,0,0,12),sh:[4,.5,2,3]},
  porta:{n:'Porta',cat:'Locanda',z:1,ext:o=>[(o.len||44)/2+4,16],draw:(c,o)=>doorSprite(c,o.len||44),sh:[5,.5,2,3]},
  tavolo_alchimista:{n:'Tavolo da alchimista',cat:'Locanda',z:2,ext:o=>[(o.len||2)*24+4,28],draw:(c,o)=>woodTable(c,(o.len||2)*48,50,'alchimia'),sh:[10,.6,4,7]},
  tavolo_studio:{n:'Tavolo da studio',cat:'Locanda',z:2,ext:o=>[(o.len||2)*24+4,28],draw:(c,o)=>woodTable(c,(o.len||2)*48,50,'studio'),sh:[10,.6,4,7]},
  rastrelliera:{n:'Rastrelliera armi',cat:'Locanda',z:2,ext:()=>[58,16],draw:c=>weaponRack(c,112,28),sh:[8,.6,3,5]},
  sacchi:{n:'Sacchi',cat:'Locanda',z:2,ext:()=>[44,28],draw:c=>sacks(c,0,0,3),sh:[8,.55,3,5]},
  barile:{n:'Barile (coperchio)',cat:'Locanda',z:2,ext:()=>[22,22],draw:c=>barrelTop(c,18),sh:[8,.6,3,5]},
  sgabello:{n:'Sgabello',cat:'Locanda',z:2,ext:()=>[14,14],draw:c=>stool(c,0,0,11),sh:[6,.55,2,4]},
  scrigno_aperto:{n:'Scrigno aperto con oro',cat:'Locanda',z:2,ext:()=>[32,24],draw:c=>chest(c,0,0,52,32,true),sh:[8,.6,3,5]},
  tesoro:{n:'Mucchio di monete',cat:'Locanda',z:2,ext:()=>[44,40],draw:c=>goldPile(c,0,0,34),sh:[6,.5,2,3]},
  libro:{n:'Libro',cat:'Locanda',z:3,ext:()=>[22,16],draw:c=>openBook(c,0,0,12,16,0),sh:[3,.5,1.5,2.5]},
  candela:{n:'Candela',cat:'Locanda',z:3,light:{r:2.6,a:.55,col:'255,170,70'},ext:()=>[10,10],draw:c=>candle(c,0,0),sh:[3,.5,1.5,2.5]},
  torcia:{n:'Torcia',cat:'Locanda',z:5,light:{r:5.2,a:.95,col:'255,165,70'},ext:()=>[16,16],draw:c=>drawFlame(c,0,0,5),sh:null},
  albero:{n:'Albero',cat:'Natura',z:4,ext:o=>[(o.r||56)+10,(o.r||56)+10],draw:(c,o)=>tree(c,0,0,o.r||56,TREE_PAL[o.pal||'verde']),sh:null,under:(c,o)=>treeShadow(c,0,0,o.r||56)},
  cespuglio:{n:'Cespuglio',cat:'Natura',z:3,ext:o=>[(o.r||26)+8,(o.r||26)+8],draw:(c,o)=>{tree(c,0,0,o.r||26,TREE_PAL.cespuglio); if(o.fiori){for(let i=0;i<7;i++){const a=rnd(0,TAU),d=rnd(0,(o.r||26)*.55);flower(c,Math.cos(a)*d,Math.sin(a)*d,rnd(3.2,5.2));}}},sh:null,under:(c,o)=>treeShadow(c,0,0,(o.r||26)*.9)},
  roccia:{n:'Roccia',cat:'Natura',z:2,ext:o=>[(o.r||18)+8,(o.r||18)+8],draw:(c,o)=>rock(c,0,0,o.r||18,{moss:o.moss,noShadow:true}),sh:[10,.6,4,6]},
  pozzo:{n:'Pozzo',cat:'Natura',z:2,ext:()=>[36,36],draw:c=>well(c,0,0,28),sh:[12,.6,5,7]},
  falo:{n:'Falò',cat:'Natura',z:2,light:{r:6.5,a:1,col:'255,140,40'},ext:()=>[40,40],draw:c=>campfire(c,0,0,26),sh:null},
  tronco:{n:'Tronco',cat:'Natura',z:2,ext:()=>[18,42],draw:c=>logPiece(c,0,0,72,22,0),sh:[11,.6,5,7]},
  carro:{n:'Carro rovesciato',cat:'Natura',z:2,ext:()=>[92,70],draw:c=>cartSprite(c),sh:null},
  ponte:{n:'Ponte',cat:'Natura',z:1,ext:o=>[(o.len||200)/2+10,(o.wid||58)/2+10],draw:(c,o)=>bridgeSprite(c,o.len||200,o.wid||58),sh:[14,.6,5,9]},
  bussola:{n:'Bussola',cat:'Decorazioni',z:5,ext:()=>[44,56],draw:c=>compassSprite(c,26),sh:null},
  titolo:{n:'Cartiglio titolo',cat:'Decorazioni',z:5,ext:()=>[160,38],draw:(c,o)=>titleSprite(c,300,64,o.text||'Mappa',o.sub||'1 quadretto = 1 pollice'),sh:[8,.5,3,4]}
};
const CATS=['Locanda','Natura','Decorazioni'];
// elementi ritagliabili (arredi in scala)
const CUTOUT=['tavolo_alchimista','tavolo_studio','rastrelliera','sacchi','barile','sgabello','scrigno_aperto','tesoro','libro','candela','tavolo_tondo','tavolo_lungo','sedia','botte','cassa','letto','tappeto','baule','camino','scaffale','scalini','boccale','piatto','porta','pozzo','tronco','carro','roccia','falo'];
const spriteCache=new Map();
function objExt(o){ const d=OBJ[o.type]; const e=d.ext(o); const s=o.s||1; return [e[0]*s,e[1]*s]; }
function getSprite(o,k,shadows=false){
  const d=OBJ[o.type]; const [ex,ey]=d.ext(o);
  const key=[o.type,o.seed,o.pal,o.r,o.len,o.wid,o.fiori,o.moss,o.chairs,o.text,o.sub,k,shadows].join('|');
  let e=spriteCache.get(key); if(e)return e;
  const pk=K,pr=R; K=k; initTextures(); GL.shadows=shadows; R=mulberry(o.seed||1);
  const cv=newCanvas(ex*2,ey*2),c=ctxOf(cv); c.translate(ex,ey); d.draw(c,o);
  GL.shadows=true; K=pk; R=pr; initTextures();
  e={cv,ex,ey}; spriteCache.set(key,e); if(spriteCache.size>400)spriteCache.delete(spriteCache.keys().next().value); return e; }
