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
  porta:{n:'Porta di legno',cat:'Porte',z:1,canOpen:true,ext:o=>{const l=o.len||44,T=o.T||19;return o.open?[l/2+8,l+10]:[l/2+6,T/2+6];},draw:(c,o)=>doorGeneric(c,o,'legno',44),sh:[5,.5,2,3]},
  porta_ferro:{n:'Porta di ferro',cat:'Porte',z:1,canOpen:true,ext:o=>{const l=o.len||44,T=o.T||19;return o.open?[l/2+8,l+10]:[l/2+6,T/2+6];},draw:(c,o)=>doorGeneric(c,o,'ferro',44),sh:[5,.5,2,3]},
  porta_pietra:{n:'Porta di pietra',cat:'Porte',z:1,canOpen:true,ext:o=>{const l=o.len||44,T=o.T||19;return o.open?[l/2+8,l+10]:[l/2+6,T/2+6];},draw:(c,o)=>doorGeneric(c,o,'pietra',44),sh:[5,.5,2,3]},
  porta_doppia:{n:'Porta doppia',cat:'Porte',z:1,canOpen:true,ext:o=>{const l=o.len||92,T=o.T||19;return o.open?[l/2+8,l+10]:[l/2+6,T/2+6];},draw:(c,o)=>doorGeneric(c,o,'doppia',92),sh:[5,.5,2,3]},
  portone:{n:'Portone grande (2 quadretti)',cat:'Porte',z:1,canOpen:true,ext:o=>{const l=o.len||92,T=o.T||19;return o.open?[l/2+8,l+10]:[l/2+6,T/2+6];},draw:(c,o)=>doorGeneric(c,o,'portone',92),sh:[5,.5,2,3]},
  saracinesca:{n:'Cancello a saracinesca',cat:'Porte',z:1,canOpen:true,ext:o=>[(o.len||44)/2+6,(o.T||19)/2+6],draw:(c,o)=>portcullis(c,o),sh:[5,.5,2,3]},
  porta_segreta:{n:'Porta segreta (con la S)',cat:'Porte',z:1,canOpen:true,ext:o=>[(o.len||44)/2+6,(o.open?(o.len||44)+10:(o.T||19)/2+6)],draw:(c,o)=>secretDoor(c,o),sh:[5,.5,2,3]},
  botola:{n:'Botola',cat:'Porte',z:1,canOpen:true,ext:o=>o.open?[30,30]:[22,22],draw:(c,o)=>hatchSprite(c,o),sh:[5,.5,2,3]},
  finestra:{n:'Finestra',cat:'Porte',z:1,ext:o=>[(o.len||30)/2+6,(o.T||19)/2+4],draw:(c,o)=>windowSprite(c,o),sh:[4,.5,2,3]},
  arco:{n:'Arco aperto',cat:'Porte',z:1,ext:o=>[(o.len||44)/2+(o.T||21)+4,(o.T||21)/2+6],draw:(c,o)=>archSprite(c,o),sh:[5,.5,2,3]},
  macerie:{n:'Macerie (terreno difficile)',cat:'Rovine',z:2,dif:1.6,ext:()=>[36,32],draw:c=>rubblePile(c,28),sh:[8,.55,3,5]},
  colonna:{n:'Colonna',cat:'Rovine',z:2,ext:()=>[24,24],draw:c=>column(c,19),sh:[10,.6,4,6]},
  colonna_caduta:{n:'Colonna caduta',cat:'Rovine',z:2,ext:()=>[24,64],draw:c=>fallenColumn(c,100,26),sh:[10,.6,4,6]},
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
  torcia:{n:'Torcia',cat:'Locanda',z:5,light:{r:5.2,a:.95,col:'255,165,70'},ext:()=>[16,16],draw:c=>{ c.fillStyle='#2a2622'; c.beginPath(); c.arc(0,0,8.5,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1.8; c.stroke(); c.strokeStyle='#8a8478'; c.lineWidth=1; c.beginPath(); c.arc(0,0,6.6,.6,2.4); c.stroke(); drawFlame(c,0,0,6.5); },sh:null},
  albero:{n:'Albero',cat:'Natura',z:4,ext:o=>[(o.r||56)+10,(o.r||56)+10],draw:(c,o)=>tree(c,0,0,o.r||56,TREE_PAL[o.pal||'verde']),sh:null,under:(c,o)=>treeShadow(c,0,0,o.r||56)},
  cespuglio:{n:'Cespuglio',cat:'Natura',z:3,ext:o=>[(o.r||26)+8,(o.r||26)+8],draw:(c,o)=>{tree(c,0,0,o.r||26,TREE_PAL.cespuglio); if(o.fiori){for(let i=0;i<7;i++){const a=rnd(0,TAU),d=rnd(0,(o.r||26)*.55);flower(c,Math.cos(a)*d,Math.sin(a)*d,rnd(3.2,5.2));}}},sh:null,under:(c,o)=>treeShadow(c,0,0,(o.r||26)*.9)},
  roccia:{n:'Roccia',cat:'Natura',z:2,ext:o=>[(o.r||18)+8,(o.r||18)+8],draw:(c,o)=>rock(c,0,0,o.r||18,{moss:o.moss,noShadow:true}),sh:[10,.6,4,6]},
  pozzo:{n:'Pozzo',cat:'Natura',z:2,ext:()=>[36,36],draw:c=>well(c,0,0,28),sh:[12,.6,5,7]},
  falo:{n:'Falò',cat:'Natura',z:2,light:{r:6.5,a:1,col:'255,140,40'},ext:()=>[40,40],draw:c=>campfire(c,0,0,26),sh:null},
  tronco:{n:'Tronco',cat:'Natura',z:2,ext:()=>[18,42],draw:c=>logPiece(c,0,0,72,22,0),sh:[11,.6,5,7]},
  carro:{n:'Carro rovesciato',cat:'Natura',z:2,ext:()=>[92,70],draw:c=>cartSprite(c),sh:null},
  ponte:{n:'Ponte',cat:'Natura',z:1,ext:o=>[(o.len||200)/2+10,(o.wid||58)/2+10],draw:(c,o)=>bridgeSprite(c,o.len||200,o.wid||58),sh:[14,.6,5,9]},
  bussola:{n:'Bussola',cat:'Decorazioni',z:5,ext:()=>[44,56],draw:c=>compassSprite(c,26),sh:null},
  titolo:{n:'Cartiglio titolo',cat:'Decorazioni',z:5,ext:o=>{const [W,H]=titleDims(o);return [W/2+26,H/2+26];},draw:(c,o)=>titleSprite(c,o),sh:null}
};
const CATS=['Locanda','Porte','Natura','Rovine','Decorazioni'];
// elementi ritagliabili (arredi in scala)
const CUTOUT=['tavolo_alchimista','tavolo_studio','rastrelliera','sacchi','barile','sgabello','scrigno_aperto','tesoro','libro','candela','tavolo_tondo','tavolo_lungo','sedia','botte','cassa','letto','tappeto','baule','camino','scaffale','scalini','boccale','piatto','porta','pozzo','tronco','carro','roccia','falo'];
// contorni scuri e netti -> ombra morbida (niente stile fumetto)
function darkOf(st){ if(typeof st!=='string')return null; let m=st.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/); if(m)return [+m[1],+m[2],+m[3],m[4]==null?1:+m[4]]; m=st.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i); if(m){ let h=m[1]; if(h.length===3)h=h.split('').map(x=>x+x).join(''); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16),1]; } return null; }
function softOutlines(c){ const P=CanvasRenderingContext2D.prototype;
  const wrap=(fn)=>function(){ const d=darkOf(this.strokeStyle); if(d&&Math.max(d[0],d[1],d[2])<75&&d[3]>.5&&this.lineWidth>=.9){ const ss=this.strokeStyle,lw=this.lineWidth; this.strokeStyle='rgba('+d[0]+','+d[1]+','+d[2]+','+(d[3]*.32)+')'; this.lineWidth=lw*.8; const r=fn.apply(this,arguments); this.strokeStyle=ss; this.lineWidth=lw; return r; } return fn.apply(this,arguments); };
  c.stroke=wrap(P.stroke); c.strokeRect=wrap(P.strokeRect); }
const spriteCache=new Map();
function objExt(o){ const d=OBJ[o.type]; const e=d.ext(o); const s=o.s||1; return [e[0]*s,e[1]*s]; }
function getSprite(o,k,shadows=false){
  const d=OBJ[o.type]; let [ex,ey]=(d.sext||d.ext)(o); const rot=d.m3?(((o.rot||0)%360)+360)%360:0;
  if(rot){ const r=rot*Math.PI/180, a=ex, b=ey; ex=Math.ceil(Math.max(a,Math.abs(a*Math.cos(r))+Math.abs(b*Math.sin(r)))); ey=Math.ceil(Math.max(b,Math.abs(a*Math.sin(r))+Math.abs(b*Math.cos(r)))); }
  const key=[o.type,o.seed,o.pal,o.r,o.len,o.T,o.open,o.flip,o.wid,o.fiori,o.moss,o.chairs,o.text,o.sub,o.w,o.font,o.pg,o.fs,o.cut,k,rot,shadows,SNOWENV,LAVAENV,typeof WEAR==='number'?WEAR:1].join('|');
  let e=spriteCache.get(key); if(e)return e;
  const pk=K,pr=R; K=k; initTextures(); GL.shadows=shadows; R=mulberry(o.seed||1);
  const cv=newCanvas(ex*2,ey*2),c=ctxOf(cv); c.translate(ex,ey); softOutlines(c); d.draw(c,o);
  GL.shadows=true; K=pk; R=pr; initTextures();
  e={cv,ex,ey}; spriteCache.set(key,e); if(spriteCache.size>400)spriteCache.delete(spriteCache.keys().next().value); return e; }
