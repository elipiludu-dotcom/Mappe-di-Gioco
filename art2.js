/* Oggetti fase 2/3: tende, panche, altare, lapidi, fieno, mangiatoia, sarcofago, stalagmiti, canneto */
const TENTC={};
function tentSprite(c,o){ const w=84,h=104; const col=o.pal==='rosso'?[4,46,34]:o.pal==='blu'?[214,26,34]:o.pal==='verde'?[96,24,30]:[38,22,66];
  const ck='t'+K+col.join(); const tex=TENTC[ck]||(TENTC[ck]=clothTex(120,120,col[0],col[1],col[2]));
  c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=10*K; c.shadowOffsetX=4*K; c.shadowOffsetY=6*K; c.fillStyle='#222'; rr(c,-w/2,-h/2,w,h,4); c.fill(); c.restore();
  for(const sd of [-1,1]){ c.save(); c.beginPath(); c.rect(sd<0?-w/2:0,-h/2,w/2,h); c.clip();
    c.fillStyle=patOf(c,tex,rnd(0,100),rnd(0,100),0); c.fillRect(-w/2,-h/2,w,h);
    const g=c.createLinearGradient(sd<0?-w/2:w/2,0,0,0); g.addColorStop(0,sd<0?'rgba(0,0,0,.30)':'rgba(0,0,0,.52)'); g.addColorStop(1,sd<0?'rgba(255,240,210,.22)':'rgba(255,240,210,.04)'); c.fillStyle=g; c.fillRect(-w/2,-h/2,w,h); c.restore(); }
  c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1.2; for(const sd of [-1,1])for(let i=1;i<4;i++){ c.beginPath(); c.moveTo(sd*i*w/8,-h/2+3); c.lineTo(sd*i*w/8,h/2-3); c.stroke(); }
  c.strokeStyle=INK; c.lineWidth=2.2; rr(c,-w/2,-h/2,w,h,4); c.stroke();
  c.strokeStyle='#241608'; c.lineWidth=3.2; c.beginPath(); c.moveTo(0,-h/2-4); c.lineTo(0,h/2+4); c.stroke(); c.strokeStyle='#8a6a3a'; c.lineWidth=1; c.beginPath(); c.moveTo(-.8,-h/2-4); c.lineTo(-.8,h/2+4); c.stroke();
  c.fillStyle='#0d0805'; c.beginPath(); c.moveTo(-9,h/2); c.lineTo(0,h/2-26); c.lineTo(9,h/2); c.closePath(); c.fill(); c.stroke();
  for(const [x,y] of [[-w/2,-h/2],[w/2,-h/2],[-w/2,h/2],[w/2,h/2]]){ c.fillStyle='#d8cfa8'; c.beginPath(); c.arc(x,y,2.6,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=1; c.stroke(); } }
function benchSprite(c,o){ const L=(o.len||2)*48; woodBox(c,-L/2,-11,L,22,{r:3,sb:6,sx:3,sy:4}); c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1.2; for(const x of [-L/2+12,L/2-12]){ c.beginPath(); c.moveTo(x,-9); c.lineTo(x,9); c.stroke(); } }
function altarSprite(c){ const w=108,h=50; solid(c,()=>rr(c,-w/2,-h/2,w,h,3),{tex:TX.flag,bb:[-w/2,-h/2,w,h],sb:10,sx:4,sy:6,lw:1.4});
  c.save(); const g=c.createLinearGradient(0,-h/2,0,h/2); g.addColorStop(0,'#a8302c'); g.addColorStop(1,'#6a1814'); c.fillStyle=g; rr(c,-w/2+8,-h/2+9,w-16,h-18,2); c.fill(); c.strokeStyle='#d9b24a'; c.lineWidth=1.6; c.stroke(); c.restore();
  c.strokeStyle='#d9b24a'; c.lineWidth=2.2; c.beginPath(); c.moveTo(0,-9); c.lineTo(0,9); c.moveTo(-6,-3); c.lineTo(6,-3); c.stroke();
  candle(c,-w/2+18,0); candle(c,w/2-18,0); }
function graveSprite(c,o){ const rs=mulberry(o.seed||1); c.save(); c.translate(0,14); const g=c.createRadialGradient(-4,-3,2,0,0,22); g.addColorStop(0,'#5a4126'); g.addColorStop(1,'#2a1a0c'); c.fillStyle=g; c.beginPath(); c.ellipse(0,0,13,22,0,0,TAU); c.fill(); c.strokeStyle='rgba(8,5,2,.7)'; c.lineWidth=1.2; c.stroke(); for(let i=0;i<10;i++){ c.fillStyle='rgba(120,100,70,.5)'; c.beginPath(); c.arc((rs()-.5)*18,(rs()-.5)*30,1+rs()*1.4,0,TAU); c.fill(); } c.restore();
  const cross=(o.sub||'l')==='c';
  if(cross){ solid(c,()=>{ c.beginPath(); c.rect(-3.5,-30,7,46); c.rect(-12,-20,24,7); },{tex:TX.flag,bb:[-12,-30,24,46],sb:6,sx:3,sy:4,lw:1.1}); }
  else { solid(c,()=>{ rr(c,-14,-24,28,24,10); },{tex:TX.flag,bb:[-14,-24,28,24],sb:6,sx:3,sy:4,lw:1.2,after:()=>{ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(0,-19); c.lineTo(0,-6); c.moveTo(-5,-14); c.lineTo(5,-14); c.stroke(); }}); } }
function hayBale(c,o){ const w=64,h=40; solid(c,()=>rr(c,-w/2,-h/2,w,h,4),{tex:TX.cream,tint:'rgba(200,150,40,.55)',bb:[-w/2,-h/2,w,h],sb:7,sx:3,sy:5,lw:1.2,after:()=>{ const rs=mulberry(o.seed||2); c.lineWidth=1; for(let i=0;i<70;i++){ const x=-w/2+rs()*w,y=-h/2+rs()*h; c.strokeStyle=rs()<.5?'rgba(120,80,10,.55)':'rgba(255,230,140,.5)'; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(rs()-.5)*14,y+(rs()-.5)*3); c.stroke(); } c.strokeStyle='rgba(60,35,5,.8)'; c.lineWidth=2; for(const x of [-w/4,w/4]){ c.beginPath(); c.moveTo(x,-h/2); c.lineTo(x,h/2); c.stroke(); } }}); }
function troughSprite(c,o){ const L=(o.len||2)*48; woodBox(c,-L/2,-14,L,28,{r:3,sb:6,sx:3,sy:4}); c.save(); rr(c,-L/2+5,-9,L-10,18,2); c.clip(); c.fillStyle='#3a2712'; c.fillRect(-L/2,-14,L,28); const rs=mulberry(o.seed||3); for(let i=0;i<L*1.2;i++){ c.strokeStyle=rs()<.5?'rgba(200,160,60,.8)':'rgba(120,90,25,.8)'; c.lineWidth=1.2; const x=-L/2+5+rs()*(L-10),y=-9+rs()*18; c.beginPath(); c.moveTo(x,y); c.lineTo(x+(rs()-.5)*12,y+(rs()-.5)*8); c.stroke(); } c.restore(); c.strokeStyle=INK; c.lineWidth=1.4; rr(c,-L/2+5,-9,L-10,18,2); c.stroke(); }
function sarcophagus(c){ const w=60,h=112; solid(c,()=>rr(c,-w/2,-h/2,w,h,7),{tex:TX.flag,bb:[-w/2,-h/2,w,h],sb:11,sx:4,sy:7,lw:1.5,after:()=>{ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=2; rr(c,-w/2+7,-h/2+7,w-14,h-14,4); c.stroke(); c.strokeStyle='rgba(0,0,0,.6)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(0,-34); c.lineTo(0,30); c.moveTo(-12,-18); c.lineTo(12,-18); c.stroke(); c.fillStyle='rgba(255,240,210,.12)'; c.fillRect(-w/2+9,-h/2+9,8,h-18); }}); }
function stalagmites(c,o){ const rs=mulberry(o.seed||4); const n=4; for(let i=0;i<n;i++){ const a=i*TAU/n+rs(),d=i?rs()*14+6:0,x=Math.cos(a)*d,y=Math.sin(a)*d,r=i?7+rs()*6:15+rs()*4; c.save(); c.shadowColor='rgba(0,0,0,.55)'; c.shadowBlur=8*K; c.shadowOffsetX=3*K; c.shadowOffsetY=4*K; c.fillStyle='#2a2622'; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.restore();
    const g=c.createRadialGradient(x-r*.35,y-r*.35,1,x,y,r); g.addColorStop(0,'#cfc6b4'); g.addColorStop(.55,'#8a8274'); g.addColorStop(1,'#3e3a34'); c.fillStyle=g; c.beginPath(); c.arc(x,y,r,0,TAU); c.fill(); c.strokeStyle='rgba(8,5,2,.9)'; c.lineWidth=1.8; c.stroke(); c.strokeStyle='rgba(0,0,0,.28)'; c.lineWidth=1; c.beginPath(); c.arc(x,y,r*.55,0,TAU); c.stroke(); } }
function reeds(c,o){ const rs=mulberry(o.seed||5); const n=30; for(let i=0;i<n;i++){ const a=rs()*TAU,d=Math.sqrt(rs())*24,x=Math.cos(a)*d,y=Math.sin(a)*d*.9; const dir=Math.atan2(y,x)+(rs()-.5)*.6,L=14+rs()*14; c.strokeStyle=rs()<.5?'#5f7a2a':'#7f9a3c'; c.lineWidth=1.8; c.lineCap='round'; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+Math.cos(dir)*L*.5+3,y+Math.sin(dir)*L*.5,x+Math.cos(dir)*L,y+Math.sin(dir)*L); c.stroke();
    if(i%6===0){ c.fillStyle='#4a2f14'; c.beginPath(); c.ellipse(x+Math.cos(dir)*L*.8,y+Math.sin(dir)*L*.8,2.2,5,dir,0,TAU); c.fill(); c.strokeStyle=INK; c.lineWidth=.8; c.stroke(); } } }
Object.assign(OBJ,{
  tenda:{n:'Tenda',cat:'Accampamento',z:2,ext:()=>[50,60],draw:(c,o)=>tentSprite(c,o),sh:null},
  panca:{n:'Panca',cat:'Accampamento',z:2,ext:o=>[(o.len||2)*24+6,16],draw:(c,o)=>benchSprite(c,o),sh:[7,.55,3,4]},
  fieno:{n:'Balla di fieno',cat:'Accampamento',z:2,ext:()=>[38,26],draw:(c,o)=>hayBale(c,o),sh:[8,.55,3,5]},
  mangiatoia:{n:'Mangiatoia',cat:'Accampamento',z:2,ext:o=>[(o.len||2)*24+6,18],draw:(c,o)=>troughSprite(c,o),sh:[7,.55,3,4]},
  altare:{n:'Altare',cat:'Rovine',z:2,ext:()=>[60,30],draw:c=>altarSprite(c),sh:null},
  lapide:{n:'Lapide',cat:'Rovine',z:2,ext:()=>[20,36],draw:(c,o)=>graveSprite(c,o),sh:null},
  croce:{n:'Croce tombale',cat:'Rovine',z:2,sub:'c',ext:()=>[20,36],draw:(c,o)=>graveSprite(c,Object.assign({},o,{sub:'c'})),sh:null},
  sarcofago:{n:'Sarcofago',cat:'Rovine',z:2,ext:()=>[36,64],draw:c=>sarcophagus(c),sh:null},
  stalagmite:{n:'Stalagmiti',cat:'Natura',z:2,ext:()=>[32,32],draw:(c,o)=>stalagmites(c,o),sh:null},
  canneto:{n:'Canneto',cat:'Natura',z:3,ext:()=>[34,34],draw:(c,o)=>reeds(c,o),sh:null}
});
CATS.splice(1,0,'Accampamento');
CUTOUT.push('tenda','panca','fieno','mangiatoia','altare','lapide','sarcofago');
