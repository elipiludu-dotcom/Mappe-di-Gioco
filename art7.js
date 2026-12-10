/* Oggetti rifatti (bozza 1): teschio, scheletro, mummia, ossa, statue, lapidi, carro, rastrelliere, trono */
const IV7='#e4dac0',IV72='#c9bd9c',INK7='#1a140c';
function boneLine(c,x1,y1,x2,y2,w){ const a=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(a),ny=Math.cos(a); c.save(); c.lineCap='round';
  c.strokeStyle=INK7; c.lineWidth=w+2.4; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  for(const [x,y] of [[x1,y1],[x2,y2]])for(const s of[-1,1]){ c.fillStyle=INK7; c.beginPath(); c.arc(x+nx*s*w*.5,y+ny*s*w*.5,w*.62+1.2,0,TAU); c.fill(); }
  c.strokeStyle=IV7; c.lineWidth=w; c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.stroke();
  for(const [x,y] of [[x1,y1],[x2,y2]])for(const s of[-1,1]){ c.fillStyle=IV7; c.beginPath(); c.arc(x+nx*s*w*.5,y+ny*s*w*.5,w*.62,0,TAU); c.fill(); }
  c.strokeStyle='rgba(120,100,70,.55)'; c.lineWidth=w*.35; c.beginPath(); c.moveTo(x1+nx*w*.22,y1+ny*w*.22); c.lineTo(x2+nx*w*.22,y2+ny*w*.22); c.stroke(); c.restore(); }
function skullTop(c,x,y,s=1,a=0){ c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1.8,2.8,9.5,11,0,0,TAU); c.fill();
  c.strokeStyle=INK7; c.lineWidth=1.3; c.lineJoin='round';
  c.fillStyle=IV72; c.beginPath(); c.moveTo(-5,5); c.lineTo(-4.6,11); c.quadraticCurveTo(0,13.5,4.6,11); c.lineTo(5,5); c.closePath(); c.fill(); c.stroke();
  const g=c.createRadialGradient(-3,-5,1,0,0,12); g.addColorStop(0,'#f4ecd6'); g.addColorStop(1,'#cdbf9c'); c.fillStyle=g;
  c.beginPath(); c.moveTo(-9.5,0); c.bezierCurveTo(-10.5,-12,10.5,-12,9.5,0); c.bezierCurveTo(9,4,6.5,5,6,6.5); c.lineTo(-6,6.5); c.bezierCurveTo(-6.5,5,-9,4,-9.5,0); c.closePath(); c.fill(); c.stroke();
  c.fillStyle=INK7; for(const sx of[-1,1]){ c.beginPath(); c.ellipse(sx*3.8,0.6,2.8,3.3,sx*.15,0,TAU); c.fill(); }
  c.beginPath(); c.moveTo(0,2.6); c.lineTo(-1.5,5.6); c.lineTo(1.5,5.6); c.closePath(); c.fill();
  c.strokeStyle=INK7; c.lineWidth=.9; for(const dx of[-3,-1,1,3]){ c.beginPath(); c.moveTo(dx,7.2); c.lineTo(dx,10.6); c.stroke(); } c.beginPath(); c.moveTo(-5,8.8); c.lineTo(5,8.8); c.stroke();
  c.restore(); }
function skeletonFig(c,sc=1){ c.save(); c.scale(sc,sc);
  for(const sx of[-1,1]){ boneLine(c,sx*6,8,sx*8,27,3.4); boneLine(c,sx*8,27,sx*8.5,43,2.8); c.fillStyle=IV7; c.strokeStyle=INK7; c.lineWidth=1.2; c.beginPath(); c.ellipse(sx*8.5,46,3.6,2.6,0,0,TAU); c.fill(); c.stroke(); }
  c.fillStyle=IV7; c.strokeStyle=INK7; c.lineWidth=1.3; c.beginPath(); c.moveTo(0,-1); c.bezierCurveTo(-8,-4,-14,0,-12,7); c.bezierCurveTo(-10,12,-4,10,0,9); c.bezierCurveTo(4,10,10,12,12,7); c.bezierCurveTo(14,0,8,-4,0,-1); c.closePath(); c.fill(); c.stroke(); c.fillStyle='#2a2216'; c.beginPath(); c.ellipse(0,5,3,3.2,0,0,TAU); c.fill();
  for(let i=0;i<5;i++){ const y=-23+i*4.6,w=13-i*1.4; for(const sx of[-1,1]){ c.beginPath(); c.moveTo(sx*1.5,y); c.quadraticCurveTo(sx*w,y-4,sx*(w+1),y+4); c.strokeStyle=INK7; c.lineWidth=3.6; c.lineCap='round'; c.stroke(); c.strokeStyle=IV7; c.lineWidth=1.9; c.stroke(); } }
  for(let i=0;i<10;i++){ c.fillStyle=IV7; c.strokeStyle=INK7; c.lineWidth=1; c.beginPath(); c.ellipse(0,-24+i*2.9,2.8,1.7,0,0,TAU); c.fill(); c.stroke(); }
  boneLine(c,-12,-26,12,-26,2.4);
  boneLine(c,-12,-26,-16,-8,3); boneLine(c,-16,-8,-6,5,2.6); boneLine(c,12,-26,16,-8,3); boneLine(c,16,-8,6,5,2.6);
  skullTop(c,0,-38,1.15,0); c.restore(); }
function mummyFig(c){ const body=()=>{ c.beginPath(); c.moveTo(-12,-28); c.quadraticCurveTo(0,-33,12,-28); c.lineTo(15,-8); c.quadraticCurveTo(14,4,10,10); c.lineTo(10,40); c.quadraticCurveTo(0,48,-10,40); c.lineTo(-10,10); c.quadraticCurveTo(-14,4,-15,-8); c.closePath(); };
  c.save(); softShadow(c,body,6,.45,2,3); c.fillStyle='#cfc19a'; body(); c.fill(); c.save(); body(); c.clip();
  for(let i=0;i<22;i++){ const y=-34+i*4,t=R(); c.strokeStyle=t<.35?'rgba(70,48,20,.6)':'rgba(255,248,222,.6)'; c.lineWidth=rnd(2.2,3.6); c.beginPath(); c.moveTo(-20,y+rnd(-3,3)); c.lineTo(20,y+rnd(-4,4)); c.stroke(); c.strokeStyle='rgba(50,34,12,.7)'; c.lineWidth=1; c.beginPath(); c.moveTo(-20,y+2); c.lineTo(20,y+2+rnd(-3,3)); c.stroke(); }
  const gg=c.createLinearGradient(-15,0,15,0); gg.addColorStop(0,'rgba(0,0,0,.28)'); gg.addColorStop(.5,'rgba(255,255,255,.08)'); gg.addColorStop(1,'rgba(0,0,0,.35)'); c.fillStyle=gg; c.fillRect(-20,-40,40,100); c.restore();
  c.strokeStyle=INK7; c.lineWidth=1.8; body(); c.stroke();
  for(const sx of[-1,1]){ c.save(); c.translate(sx*7,-14); c.rotate(sx*.55); c.fillStyle='#d8caa3'; c.strokeStyle=INK7; c.lineWidth=1.4; rr(c,-4.5,-2,9,26,4); c.fill(); c.stroke(); c.strokeStyle='rgba(70,48,20,.6)'; c.lineWidth=1; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(-4.5,2+i*5); c.lineTo(4.5,4+i*5); c.stroke(); } c.restore(); }
  c.fillStyle='#d6c8a0'; c.strokeStyle=INK7; c.lineWidth=1.6; c.beginPath(); c.ellipse(0,-38,10.5,11.5,0,0,TAU); c.fill(); c.stroke(); c.save(); c.beginPath(); c.ellipse(0,-38,10.5,11.5,0,0,TAU); c.clip();
  for(let i=0;i<7;i++){ c.strokeStyle=i%2?'rgba(70,48,20,.55)':'rgba(255,248,222,.55)'; c.lineWidth=2.4; c.beginPath(); c.moveTo(-12,-47+i*3.4); c.lineTo(12,-45+i*3.4+rnd(-1,1)); c.stroke(); } c.restore();
  c.fillStyle='#17110a'; rr(c,-6.5,-41,13,4.2,2); c.fill(); c.fillStyle='#c8321e'; c.beginPath(); c.arc(-3,-39,1,0,TAU); c.arc(3,-39,1,0,TAU); c.fill();
  c.strokeStyle='#cfc19a'; c.lineWidth=2.4; c.beginPath(); c.moveTo(10,42); c.quadraticCurveTo(16,46,14,52); c.stroke(); c.restore(); }
function sarc(c,mode){ const w=60,h=112; softShadow(c,()=>rr(c,-w/2,-h/2,w,h,7),12,.55,4,7);
  const base=()=>solid(c,()=>rr(c,-w/2,-h/2,w,h,7),{tex:TX.flag,bb:[-w/2,-h/2,w,h],sb:0,lw:2.2,noShadow:true});
  if(mode==='chiuso'){ base(); c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=2; rr(c,-w/2+7,-h/2+7,w-14,h-14,4); c.stroke(); c.strokeStyle='rgba(255,255,255,.25)'; c.beginPath(); c.moveTo(-w/2+8,h/2-9); c.lineTo(-w/2+8,-h/2+8); c.lineTo(w/2-8,-h/2+8); c.stroke(); c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=3; c.beginPath(); c.moveTo(0,-26); c.lineTo(0,30); c.moveTo(-12,-10); c.lineTo(12,-10); c.stroke(); return; }
  base(); const iw=w-16,ih=h-18; c.fillStyle='#0d0a08'; rr(c,-iw/2,-ih/2,iw,ih,5); c.fill(); c.strokeStyle='rgba(0,0,0,.95)'; c.lineWidth=2.2; c.stroke();
  const g=c.createLinearGradient(-iw/2,-ih/2,iw/2,ih/2); g.addColorStop(0,'rgba(60,45,30,0)'); g.addColorStop(1,'rgba(0,0,0,.5)'); c.fillStyle=g; rr(c,-iw/2,-ih/2,iw,ih,5); c.fill();
  c.save(); rr(c,-iw/2,-ih/2,iw,ih,5); c.clip(); c.translate(0,2); if(mode==='scheletro')skeletonFig(c,.98); if(mode==='mummia')mummyFig(c); c.restore();
  c.save(); c.translate(w*.62,h*.3); c.rotate(.26); softShadow(c,()=>rr(c,-w/2,-h/2,w,h*.62,6),10,.55,3,6); solid(c,()=>rr(c,-w/2,-h/2,w,h*.62,6),{tex:TX.flag,bb:[-w/2,-h/2,w,h*.62],sb:0,lw:2.2,noShadow:true}); c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=2; rr(c,-w/2+7,-h/2+7,w-14,h*.62-14,4); c.stroke(); c.restore(); }
// ---------- cavaliere scolpito ----------
const stoneFig=(c,path,l=62)=>part(c,path,36,5,l,2);
function knightFig(c,k=1){ c.save(); c.scale(k,k);
  for(const sx of[-1,1])stoneFig(c,()=>{ rr(c,sx*8-5,6,10,34,5); },58);
  stoneFig(c,()=>{ c.beginPath(); c.moveTo(-14,-22); c.quadraticCurveTo(0,-27,14,-22); c.lineTo(11,8); c.quadraticCurveTo(0,13,-11,8); c.closePath(); },68);
  c.strokeStyle='rgba(0,0,0,.35)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,-20); c.lineTo(0,8); c.moveTo(-9,-9); c.lineTo(9,-9); c.stroke();
  stoneFig(c,()=>{ c.beginPath(); c.arc(0,-32,9,0,TAU); },74); c.strokeStyle='rgba(0,0,0,.6)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(-6,-32); c.lineTo(6,-32); c.moveTo(0,-41); c.lineTo(0,-24); c.stroke();
  c.strokeStyle='#1c1a18'; c.lineWidth=5; c.lineCap='round'; c.beginPath(); c.moveTo(0,-14); c.lineTo(0,46); c.stroke(); c.strokeStyle='#bdb7aa'; c.lineWidth=2.6; c.stroke(); c.strokeStyle='#1c1a18'; c.lineWidth=4; c.beginPath(); c.moveTo(-9,-10); c.lineTo(9,-10); c.stroke(); c.strokeStyle='#bdb7aa'; c.lineWidth=2; c.stroke();
  for(const sx of[-1,1])stoneFig(c,()=>{ c.beginPath(); c.ellipse(sx*13,-6,4.5,10,sx*-.25,0,TAU); },62);
  c.restore(); }
function tombKnight(c){ const w=60,h=112; softShadow(c,()=>rr(c,-w/2,-h/2,w,h,6),12,.55,4,7); solid(c,()=>rr(c,-w/2,-h/2,w,h,6),{tex:TX.flag,bb:[-w/2,-h/2,w,h],sb:0,lw:2.2,noShadow:true});
  c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=2; rr(c,-w/2+5,-h/2+5,w-10,h-10,3); c.stroke(); c.strokeStyle='rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(-w/2+6,h/2-7); c.lineTo(-w/2+6,-h/2+6); c.lineTo(w/2-6,-h/2+6); c.stroke(); c.save(); c.translate(0,4); knightFig(c,.78); c.restore(); }
// ---------- statue ----------
function statue(c,wings){ c.scale(1.3,1.3); const s=58; softShadow(c,()=>{ c.beginPath(); c.arc(0,0,s/2,0,TAU); },10,.55,4,6);
  solid(c,()=>{ c.beginPath(); for(let i=0;i<8;i++){ const a=(i+.5)/8*TAU; i?c.lineTo(Math.cos(a)*s/2,Math.sin(a)*s/2):c.moveTo(Math.cos(a)*s/2,Math.sin(a)*s/2); } c.closePath(); },{tex:TX.flag,bb:[-s/2,-s/2,s,s],sb:0,lw:2.2,noShadow:true});
  c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=1.4; c.beginPath(); c.arc(0,0,s/2-6,0,TAU); c.stroke();
  if(wings){ for(const sx of[-1,1])for(let i=0;i<5;i++)stoneFig(c,()=>{ c.beginPath(); c.ellipse(sx*(10+i*3.6),-8+i*4.5,4.6,13-i*1.2,sx*(.5+i*.07),0,TAU); },66-i*2); }
  for(const sx of[-1,1])stoneFig(c,()=>{ c.beginPath(); c.ellipse(sx*13,4,5,8.5,sx*-.35,0,TAU); },60);
  stoneFig(c,()=>{ c.beginPath(); c.ellipse(0,1,15,9.5,0,0,TAU); },68);
  c.strokeStyle='#1c1a18'; c.lineWidth=4.6; c.lineCap='round'; c.beginPath(); c.moveTo(16,10); c.lineTo(16,-22); c.stroke(); c.strokeStyle='#c4beb0'; c.lineWidth=2.4; c.stroke(); c.fillStyle='#c4beb0'; c.strokeStyle='#1c1a18'; c.lineWidth=1.4; c.beginPath(); c.moveTo(13,-20); c.lineTo(16,-30); c.lineTo(19,-20); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='#1c1a18'; c.lineWidth=3.4; c.beginPath(); c.moveTo(12,2); c.lineTo(20,2); c.stroke(); c.strokeStyle='#c4beb0'; c.lineWidth=1.6; c.stroke();
  stoneFig(c,()=>{ c.beginPath(); c.arc(0,-2,8.2,0,TAU); },76); c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.5; c.beginPath(); c.moveTo(0,-10); c.lineTo(0,6); c.stroke(); c.beginPath(); c.moveTo(-5,-1); c.lineTo(5,-1); c.stroke(); }
// ---------- lapidi ----------
function graveSprite(c,o){ const rs=mulberry(o.seed||1); const cross=(o.sub||'l')==='c';
  const W=30,H=56; c.save(); c.scale(1.2,1.2); c.translate(0,8);
  softShadow(c,()=>rr(c,-W/2,-H/2,W,H,3),7,.45,3,4);
  c.fillStyle=hsl(28,34,26); rr(c,-W/2+3,-H/2+3,W-6,H-6,2); c.fill();
  for(let i=0;i<46;i++){ c.fillStyle=`rgba(${rs()<.5?'20,10,4':'120,90,55'},${.12+rs()*.2})`; c.fillRect(-W/2+4+rs()*(W-8),-H/2+4+rs()*(H-8),1+rs()*3,1+rs()*2.4); }
  for(let i=0;i<6;i++){ c.fillStyle='rgba(70,110,50,.55)'; c.beginPath(); c.ellipse(-W/2+5+rs()*(W-10),-H/2+6+rs()*(H-12),2+rs()*2.4,1.2+rs()*1.4,rs()*3,0,TAU); c.fill(); }
  solid(c,()=>{ c.beginPath(); c.rect(-W/2,-H/2,W,H); c.rect(-W/2+4,-H/2+4,W-8,H-8); },{tex:TX.flag,bb:[-W/2,-H/2,W,H],sb:0,lw:1.2,noShadow:true,noBevel:false});
  c.fillStyle=hsl(28,34,26); c.save(); c.beginPath(); c.rect(-W/2+4,-H/2+4,W-8,H-8); c.clip(); c.restore();
  c.translate(0,-H/2+13);
  if(cross){ solid(c,()=>{ c.beginPath(); c.rect(-3,-13,6,26); c.rect(-9,-7,18,5.5); },{tex:TX.flag,bb:[-9,-13,18,26],sb:5,sx:3,sy:4,lw:1.1}); }
  else { solid(c,()=>{ c.beginPath(); c.moveTo(-10,8); c.lineTo(-10,-4); c.quadraticCurveTo(-10,-12,0,-12); c.quadraticCurveTo(10,-12,10,-4); c.lineTo(10,8); c.closePath(); },{tex:TX.flag,bb:[-10,-12,20,20],sb:5,sx:3,sy:5,lw:1.2,after:()=>{ c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=1.4; c.beginPath(); c.moveTo(0,-7); c.lineTo(0,3); c.moveTo(-4,-3); c.lineTo(4,-3); c.stroke(); }}); }
  c.restore(); }
// ---------- ossa sparse ----------
function boneHeap(c){ c.fillStyle='rgba(0,0,0,.16)'; c.beginPath(); c.ellipse(0,0,30,22,0,0,TAU); c.fill();
  const list=[[-14,-8,.5,22],[8,-12,-.3,20],[-2,6,1.9,18],[16,8,.9,20],[-20,10,-.7,16],[4,-1,2.6,14]];
  for(const [x,y,a,L] of list)boneLine(c,x-Math.cos(a)*L/2,y-Math.sin(a)*L/2,x+Math.cos(a)*L/2,y+Math.sin(a)*L/2,3.4);
  for(const [x,y,a] of [[-8,12,.4],[18,-4,2.2],[-22,-2,1]]){ c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(-6,2); c.quadraticCurveTo(0,-8,6,2); c.strokeStyle=INK7; c.lineWidth=4.4; c.lineCap='round'; c.stroke(); c.strokeStyle=IV7; c.lineWidth=2.4; c.stroke(); c.restore(); }
  skullTop(c,-4,-1,1,-.3); for(let i=0;i<5;i++){ c.fillStyle=IV72; c.strokeStyle=INK7; c.lineWidth=1; c.beginPath(); c.ellipse(rnd(-24,24),rnd(-16,16),rnd(1.4,2.6),rnd(1,1.8),rnd(0,3),0,TAU); c.fill(); c.stroke(); } }
// ---------- armi e rastrelliere ----------
function sword(c,x,y,len,ang,col){ c.save(); c.translate(x,y); c.rotate(ang); const e=len/2;
  c.beginPath(); c.moveTo(-e,0); c.lineTo(-e+9,-3.2); c.lineTo(e-17,-3.4); c.lineTo(e-17,3.4); c.lineTo(-e+9,3.2); c.closePath(); const g=c.createLinearGradient(0,-3.4,0,3.4); g.addColorStop(0,'#eef2f6'); g.addColorStop(.5,col||'#b4bcc6'); g.addColorStop(1,'#7c8590'); c.fillStyle=g; c.fill(); c.strokeStyle=INK7; c.lineWidth=1.5; c.lineJoin='round'; c.stroke();
  c.strokeStyle='rgba(60,70,80,.55)'; c.lineWidth=1; c.beginPath(); c.moveTo(-e+10,0); c.lineTo(e-19,0); c.stroke();
  c.fillStyle='#d6b25a'; c.strokeStyle=INK7; c.lineWidth=1.3; rr(c,e-17,-7.5,4.2,15,1.4); c.fill(); c.stroke();
  c.fillStyle='#5a3414'; rr(c,e-13,-2.2,11,4.4,1.6); c.fill(); c.stroke(); c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=.8; for(let i=0;i<3;i++){ c.beginPath(); c.moveTo(e-11+i*3.3,-2); c.lineTo(e-11+i*3.3,2); c.stroke(); }
  c.fillStyle='#d6b25a'; c.beginPath(); c.arc(e,0,3.2,0,TAU); c.fill(); c.stroke(); c.restore(); }
function spear(c,x,y,len,ang){ c.save(); c.translate(x,y); c.rotate(ang); const e=len/2;
  c.strokeStyle=INK7; c.lineWidth=5.2; c.lineCap='round'; c.beginPath(); c.moveTo(-e,0); c.lineTo(e-14,0); c.stroke(); c.strokeStyle='#9a6a38'; c.lineWidth=3; c.stroke(); c.strokeStyle='rgba(255,230,190,.35)'; c.lineWidth=1; c.beginPath(); c.moveTo(-e,-.8); c.lineTo(e-14,-.8); c.stroke();
  c.beginPath(); c.moveTo(e-16,0); c.quadraticCurveTo(e-12,-7,e+7,0); c.quadraticCurveTo(e-12,7,e-16,0); c.closePath(); const g=c.createLinearGradient(0,-6,0,6); g.addColorStop(0,'#eef2f6'); g.addColorStop(1,'#8a939e'); c.fillStyle=g; c.fill(); c.strokeStyle=INK7; c.lineWidth=1.4; c.lineJoin='round'; c.stroke();
  c.strokeStyle='rgba(50,60,70,.6)'; c.lineWidth=.9; c.beginPath(); c.moveTo(e-14,0); c.lineTo(e+4,0); c.stroke(); c.fillStyle='#b8402a'; c.fillRect(e-19,-2.6,3,5.2); c.restore(); }
function axe(c,x,y,len,ang){ c.save(); c.translate(x,y); c.rotate(ang); const e=len/2;
  c.strokeStyle=INK7; c.lineWidth=5.2; c.lineCap='round'; c.beginPath(); c.moveTo(-e,0); c.lineTo(e-6,0); c.stroke(); c.strokeStyle='#9a6a38'; c.lineWidth=3; c.stroke();
  c.beginPath(); c.moveTo(e-22,-2); c.lineTo(e-24,-13); c.quadraticCurveTo(e-6,-18,e-2,-6); c.lineTo(e-6,0); c.lineTo(e-2,6); c.quadraticCurveTo(e-6,18,e-24,13); c.lineTo(e-22,2); c.closePath(); const g=c.createLinearGradient(e-24,0,e,0); g.addColorStop(0,'#7c8590'); g.addColorStop(1,'#eef2f6'); c.fillStyle=g; c.fill(); c.strokeStyle=INK7; c.lineWidth=1.5; c.lineJoin='round'; c.stroke(); c.strokeStyle='rgba(255,255,255,.7)'; c.lineWidth=1; c.beginPath(); c.moveTo(e-4,-7); c.lineTo(e-3,7); c.stroke(); c.restore(); }
function bow(c,x,y,len,ang){ c.save(); c.translate(x,y); c.rotate(ang); const e=len/2;
  c.strokeStyle=INK7; c.lineWidth=5.4; c.lineCap='round'; c.beginPath(); c.moveTo(-e,-3); c.quadraticCurveTo(-e*.35,-12,0,-6); c.quadraticCurveTo(e*.35,-12,e,-3); c.stroke(); c.strokeStyle='#a2723c'; c.lineWidth=3.2; c.stroke();
  c.fillStyle='#4a2c14'; rr(c,-4,-9,8,6,2); c.fill(); c.strokeStyle=INK7; c.lineWidth=1.2; c.stroke();
  c.strokeStyle='#ece4d0'; c.lineWidth=.9; c.beginPath(); c.moveTo(-e,-3); c.lineTo(e,-3); c.stroke(); c.restore(); }
function arrow(c,x,y,len,ang){ c.save(); c.translate(x,y); c.rotate(ang); const e=len/2; c.strokeStyle=INK7; c.lineWidth=3.2; c.lineCap='round'; c.beginPath(); c.moveTo(-e,0); c.lineTo(e-5,0); c.stroke(); c.strokeStyle='#d8cdb5'; c.lineWidth=1.5; c.stroke();
  c.fillStyle='#9aa3ae'; c.strokeStyle=INK7; c.lineWidth=1; c.beginPath(); c.moveTo(e-6,-2.6); c.lineTo(e+3,0); c.lineTo(e-6,2.6); c.closePath(); c.fill(); c.stroke();
  for(const sy of[-1,1]){ c.fillStyle='#b8402a'; c.beginPath(); c.moveTo(-e,0); c.lineTo(-e+6,sy*3.6); c.lineTo(-e+9,sy*3.6); c.lineTo(-e+7,0); c.closePath(); c.fill(); c.stroke(); } c.restore(); }
function shield(c,x,y,r,col){ c.save(); c.translate(x,y); c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.arc(1.8,2.4,r,0,TAU); c.fill();
  c.beginPath(); c.arc(0,0,r,0,TAU); c.fillStyle=hsl(col[0],col[1],col[2]); c.fill(); c.save(); c.clip(); c.fillStyle=hsl(col[0],col[1],col[2]+22); c.fillRect(0,-r,r,r); c.fillRect(-r,0,r,r); c.restore(); c.strokeStyle=INK7; c.lineWidth=1.8; c.stroke();
  c.strokeStyle='#8e949c'; c.lineWidth=2.2; c.beginPath(); c.arc(0,0,r-2,0,TAU); c.stroke(); c.fillStyle='#c0c6ce'; c.strokeStyle=INK7; c.lineWidth=1.3; c.beginPath(); c.arc(0,0,r*.3,0,TAU); c.fill(); c.stroke(); c.restore(); }
function rackBase(c,W,H){ softShadow(c,()=>rr(c,-W/2,-H/2,W,H,3),9,.5,3,5); c.fillStyle='rgba(20,12,6,.55)'; rr(c,-W/2+4,-H/2+4,W-8,H-8,2); c.fill();
  woodRect(c,-W/2,-H/2,W,6,2); woodRect(c,-W/2,H/2-6,W,6,2); woodRect(c,-W/2,-H/2,7,H,2); woodRect(c,W/2-7,-H/2,7,H,2); }
function rackSwords(c){ const W=118,H=46; rackBase(c,W,H); for(let i=0;i<5;i++)sword(c,0,-14+i*7,98,rnd(-.03,.03),i%2?'#aeb6be':'#c4ccd4'); woodRect(c,-8,-H/2,6,H,2); }
function rackSpears(c){ const W=136,H=44; rackBase(c,W,H); for(let i=0;i<5;i++)spear(c,0,-14+i*7,124,rnd(-.02,.02)); woodRect(c,-6,-H/2,6,H,2); }
function rackBows(c){ const W=104,H=48; rackBase(c,W,H); for(let i=0;i<3;i++)bow(c,-8,-12+i*11,80,rnd(-.02,.02)); for(let i=0;i<4;i++)arrow(c,-8,-3+i*5.2,76,rnd(-.03,.03)); woodRect(c,-6,-H/2,6,H,2); }
function rackMixed(c){ const W=118,H=58; rackBase(c,W,H); axe(c,-6,-19,86,0); axe(c,-6,-8,86,.02); sword(c,-6,4,86,0); sword(c,-6,14,86,0); shield(c,42,-14,13,[2,50,32]); shield(c,42,14,13,[216,40,30]); woodRect(c,-6,-H/2,6,H,2); }
// ---------- trono ----------
function throne(c,o){ const gold=(p)=>part(c,p,44,70,50,1.8); softShadow(c,()=>rr(c,-23,-28,46,56,6),11,.55,4,6);
  woodRect(c,-23,-8,9,34,3); woodRect(c,14,-8,9,34,3);
  for(const sx of[-1,1]){ c.fillStyle='#d6b25a'; c.strokeStyle=INK7; c.lineWidth=1.4; c.beginPath(); c.arc(sx*18.5,28,3.2,0,TAU); c.fill(); c.stroke(); }
  part(c,()=>rr(c,-16,-10,32,34,5),355,62,34,2); c.strokeStyle='rgba(255,215,120,.7)'; c.lineWidth=1.2; rr(c,-13,-7,26,28,3); c.stroke();
  c.fillStyle='#d6b25a'; for(const [x,y] of[[-13,-7],[13,-7],[-13,21],[13,21]]){ c.beginPath(); c.arc(x,y,1.8,0,TAU); c.fill(); }
  woodRect(c,-24,-30,48,15,4); c.strokeStyle='rgba(255,215,120,.65)'; c.lineWidth=1.3; rr(c,-20,-27,40,9,2); c.stroke();
  for(const x of[-18,-6,6,18]){ gold(()=>{ c.beginPath(); c.moveTo(x-4,-30); c.lineTo(x,-40); c.lineTo(x+4,-30); c.closePath(); }); }
  gold(()=>{ c.beginPath(); c.arc(0,-21,3.6,0,TAU); }); c.fillStyle='#c8321e'; c.beginPath(); c.arc(0,-21,1.6,0,TAU); c.fill();
  part(c,()=>rr(c,-12,28,24,9,3),355,60,30,1.8); }
function cartWheel(c,x,y,r,rot){ c.save(); c.translate(x,y); c.rotate(rot); softShadow(c,()=>{ c.beginPath(); c.arc(0,0,r,0,TAU); },7,.5,3,4);
  c.strokeStyle=INK7; c.lineWidth=4.4; c.lineCap='round'; for(let i=0;i<8;i++){ const a=i/8*TAU; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*(r-3),Math.sin(a)*(r-3)); c.stroke(); }
  c.strokeStyle='#8b5a30'; c.lineWidth=2.4; for(let i=0;i<8;i++){ const a=i/8*TAU; c.beginPath(); c.moveTo(0,0); c.lineTo(Math.cos(a)*(r-3),Math.sin(a)*(r-3)); c.stroke(); }
  c.strokeStyle=INK7; c.lineWidth=7.6; c.beginPath(); c.arc(0,0,r-2,0,TAU); c.stroke(); c.strokeStyle='#7a4a24'; c.lineWidth=5; c.stroke(); c.strokeStyle='#4c4c52'; c.lineWidth=1.4; c.beginPath(); c.arc(0,0,r+.6,0,TAU); c.stroke();
  c.fillStyle='#3a2410'; c.strokeStyle=INK7; c.lineWidth=1.4; c.beginPath(); c.arc(0,0,5,0,TAU); c.fill(); c.stroke(); c.fillStyle='#6a6a70'; c.beginPath(); c.arc(0,0,2.2,0,TAU); c.fill(); c.restore(); }
function cartSprite(c){
  c.save(); c.translate(-6,-4); c.rotate(-.22);
  softShadow(c,()=>rr(c,-42,-26,84,52,3),10,.55,4,6);
  for(let i=0;i<8;i++){ c.save(); c.translate(-42+i*10.5,0); woodRect(c,0,-26,10,52,1.5); c.restore(); }
  c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=1.6; for(const y of[-14,14]){ c.beginPath(); c.moveTo(-42,y); c.lineTo(42,y); c.stroke(); }
  woodRect(c,-44,-30,88,6,2); woodRect(c,-44,24,88,6,2); c.fillStyle='#4c4c52'; for(const x of[-36,-10,16,38])for(const y of[-27,27]){ c.beginPath(); c.arc(x,y,1.8,0,TAU); c.fill(); }
  c.restore();
  c.save(); c.translate(-6,-4); c.rotate(-.22); cartWheel(c,-16,-38,21,.3); c.restore();
  c.save(); c.translate(54,6); c.rotate(.9); woodRect(c,-36,-3.5,72,7,2); c.restore();
  cartWheel(c,48,34,20,.9);
  c.save(); c.translate(-50,38); c.rotate(.5); woodRect(c,-16,-4,32,8,2); c.strokeStyle=INK7; c.lineWidth=1.4; c.beginPath(); c.moveTo(12,-4); c.lineTo(17,0); c.lineTo(12,4); c.stroke(); c.restore();
  c.save(); c.translate(-62,-14); c.fillStyle='#b9a77a'; c.strokeStyle=INK7; c.lineWidth=1.8; c.beginPath(); c.ellipse(0,0,11,8,.5,0,TAU); c.fill(); c.stroke(); c.strokeStyle='rgba(60,40,15,.6)'; c.lineWidth=1; c.beginPath(); c.moveTo(-6,-3); c.lineTo(6,3); c.stroke(); c.restore(); }
Object.assign(OBJ,{
  trono:E5('Trono','Letti e divani',2,56,72,throne),
  tomba_cavaliere:E5('Tomba con cavaliere scolpito','Tombe e statue',2,120,130,c=>tombKnight(c)),
});
OBJ.carro.ext=()=>[100,72]; OBJ.lapide.ext=()=>[30,52]; OBJ.statua_guerriero.ext=()=>[48,48]; OBJ.statua_alata.ext=()=>[62,50];
OBJ.divano.cat='_nascosto'; OBJ.poltrona.cat='_nascosto';
for(const k of['divano','poltrona']){ const i=CUTOUT.indexOf(k); if(i>=0)CUTOUT.splice(i,1); }
CUTOUT.push('trono','tomba_cavaliere');
