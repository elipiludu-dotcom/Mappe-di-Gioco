/* Oggetti rifatti (bozza 3): prospettiva dall'alto realistica, meno fumetto */
const BONE_L='#efe6cf',BONE_M='#d6c8a4',BONE_D='#a8956c',BLN='rgba(48,32,16,.8)';
function boneGrad(c,x1,y1,x2,y2,w){ const a=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(a),ny=Math.cos(a),mx=(x1+x2)/2,my=(y1+y2)/2; const g=c.createLinearGradient(mx-nx*w,my-ny*w,mx+nx*w,my+ny*w); g.addColorStop(0,BONE_D); g.addColorStop(.35,BONE_L); g.addColorStop(.7,BONE_M); g.addColorStop(1,BONE_D); return g; }
function boneLine(c,x1,y1,x2,y2,w){ const a=Math.atan2(y2-y1,x2-x1),nx=-Math.sin(a),ny=Math.cos(a),L=Math.hypot(x2-x1,y2-y1);
  c.save(); const shaft=(ox,oy)=>{ c.beginPath(); c.moveTo(x1+nx*w*.62+ox,y1+ny*w*.62+oy); c.quadraticCurveTo((x1+x2)/2+nx*w*.34+ox,(y1+y2)/2+ny*w*.34+oy,x2+nx*w*.58+ox,y2+ny*w*.58+oy); c.lineTo(x2-nx*w*.58+ox,y2-ny*w*.58+oy); c.quadraticCurveTo((x1+x2)/2-nx*w*.34+ox,(y1+y2)/2-ny*w*.34+oy,x1-nx*w*.62+ox,y1-ny*w*.62+oy); c.closePath(); };
  c.fillStyle='rgba(0,0,0,.4)'; shaft(1.2,1.6); c.fill(); for(const [x,y,s] of[[x1,y1,1],[x2,y2,.9]]){ c.beginPath(); c.ellipse(x+1.2,y+1.6,w*.9*s,w*.7*s,a,0,TAU); c.fill(); }
  c.fillStyle=boneGrad(c,x1,y1,x2,y2,w); shaft(0,0); c.fill(); c.strokeStyle=BLN; c.lineWidth=.8; c.stroke();
  for(const [x,y,s] of[[x1,y1,1],[x2,y2,.9]]){ c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.ellipse(0,-w*.35,w*.85*s,w*.62*s,0,0,TAU); c.ellipse(0,w*.35,w*.85*s,w*.62*s,0,0,TAU); c.fillStyle=BONE_L; c.fill(); c.strokeStyle=BLN; c.stroke(); c.restore(); }
  c.restore(); }
// teschio visto dall'alto, appoggiato (calotta con suture e accenno di viso)
function skullTop(c,x,y,s=1,a=0){ c.save(); c.translate(x,y); c.rotate(a); c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(1.6,2.4,8.8,10.6,0,0,TAU); c.fill();
  const g=c.createRadialGradient(-3,-4,1,0,0,11); g.addColorStop(0,BONE_L); g.addColorStop(.7,BONE_M); g.addColorStop(1,BONE_D); c.fillStyle=g;
  c.beginPath(); c.moveTo(-8,3); c.bezierCurveTo(-10,-11,10,-11,8,3); c.bezierCurveTo(7.5,6,5,8.5,0,9); c.bezierCurveTo(-5,8.5,-7.5,6,-8,3); c.closePath(); c.fill(); c.strokeStyle=BLN; c.lineWidth=.8; c.stroke();
  c.strokeStyle='rgba(70,50,25,.55)'; c.lineWidth=.7; c.beginPath(); c.moveTo(0,-9); c.lineTo(0,2); c.stroke(); c.beginPath(); c.moveTo(-8,-1); c.quadraticCurveTo(0,-4,8,-1); c.stroke(); c.beginPath(); c.moveTo(-6,-5); c.quadraticCurveTo(-3,-3,-1,-1); c.moveTo(6,-5); c.quadraticCurveTo(3,-3,1,-1); c.stroke();
  const o=c.createRadialGradient(0,0,0,0,0,3); o.addColorStop(0,'#0e0904'); o.addColorStop(1,'rgba(30,20,10,.5)'); c.fillStyle=o; for(const sx of[-1,1]){ c.beginPath(); c.ellipse(sx*3.9,3.4,2.7,2.2,sx*.15,0,TAU); c.fill(); }
  c.fillStyle='#1a1008'; c.beginPath(); c.moveTo(0,5); c.lineTo(-1.1,7.4); c.lineTo(1.1,7.4); c.closePath(); c.fill();
  c.fillStyle=BONE_L; c.strokeStyle=BLN; c.lineWidth=.6; for(let i=-3;i<=3;i++){ rr(c,i*1.5-.7,8.2,1.4,2,.5); c.fill(); c.stroke(); }
  c.restore(); }
// teschio visto frontalmente (per lo scheletro supino)
function skullFront(c,x,y,s=1){ c.save(); c.translate(x,y); c.scale(s,s);
  c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(1.5,2,8.5,10.5,0,0,TAU); c.fill();
  const g=c.createLinearGradient(-9,-10,9,10); g.addColorStop(0,BONE_L); g.addColorStop(.6,BONE_M); g.addColorStop(1,BONE_D); c.fillStyle=g;
  c.beginPath(); c.moveTo(-8,-1); c.bezierCurveTo(-9.5,-12,9.5,-12,8,-1); c.lineTo(7,4); c.bezierCurveTo(6.5,6,5,7,4.6,9); c.lineTo(-4.6,9); c.bezierCurveTo(-5,7,-6.5,6,-7,4); c.closePath(); c.fill(); c.strokeStyle=BLN; c.lineWidth=.8; c.stroke();
  const o=c.createRadialGradient(0,0,.5,0,0,3.4); o.addColorStop(0,'#0c0804'); o.addColorStop(1,'rgba(35,24,12,.6)'); c.fillStyle=o; for(const sx of[-1,1]){ rr(c,sx*3.9-2.6,-3,5.2,4.8,2); c.fill(); }
  c.fillStyle='#120b05'; c.beginPath(); c.moveTo(0,1.6); c.bezierCurveTo(-1.8,3.6,-1.4,5,0,5); c.bezierCurveTo(1.4,5,1.8,3.6,0,1.6); c.fill();
  c.fillStyle=BONE_L; c.strokeStyle=BLN; c.lineWidth=.6; for(let i=-3;i<=3;i++){ rr(c,i*1.3-.6,6.2,1.2,2.2,.4); c.fill(); c.stroke(); }
  c.fillStyle=BONE_M; c.beginPath(); c.moveTo(-5.4,8.6); c.quadraticCurveTo(0,13.6,5.4,8.6); c.lineTo(4.6,9.8); c.quadraticCurveTo(0,12,-4.6,9.8); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle='rgba(70,50,25,.5)'; c.lineWidth=.6; c.beginPath(); c.moveTo(-7,-5); c.quadraticCurveTo(0,-9,7,-5); c.stroke(); c.restore(); }
function skeletonFig(c,sc=1){ c.save(); c.scale(sc,sc);
  // gambe
  for(const sx of[-1,1]){ boneLine(c,sx*5.5,12,sx*7,29,3); boneLine(c,sx*7,29,sx*7.6,47,2.5); c.fillStyle=BONE_L; c.strokeStyle=BLN; c.lineWidth=.7; c.beginPath(); c.ellipse(sx*7,29,2.4,2.8,0,0,TAU); c.fill(); c.stroke();
    for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(sx*(7.6+i*1.5-3),50+i*.6,1.2,2.2,0,0,TAU); c.fill(); c.stroke(); } }
  // bacino
  c.fillStyle=BONE_M; c.strokeStyle=BLN; c.lineWidth=.9; for(const sx of[-1,1]){ c.beginPath(); c.moveTo(sx*1.5,3); c.bezierCurveTo(sx*8,-2,sx*14,0,sx*12.5,7); c.bezierCurveTo(sx*11,12,sx*6,14,sx*2,11); c.closePath(); c.fillStyle=boneGrad(c,0,3,sx*12,8,6); c.fill(); c.stroke(); c.fillStyle='#1a1008'; c.beginPath(); c.ellipse(sx*5.2,9.4,1.5,1.9,0,0,TAU); c.fill(); }
  c.fillStyle=BONE_L; c.beginPath(); c.moveTo(-2.6,3); c.lineTo(2.6,3); c.lineTo(1.6,12); c.lineTo(-1.6,12); c.closePath(); c.fill(); c.stroke();
  // gabbia toracica: cavità scura + costole
  c.fillStyle='rgba(18,12,6,.55)'; c.beginPath(); c.ellipse(0,-14,12.5,13,0,0,TAU); c.fill();
  for(let i=0;i<6;i++){ const y=-25+i*4.3,w=12-Math.abs(i-2.5)*1.2; for(const sx of[-1,1]){ c.beginPath(); c.moveTo(sx*1.6,y); c.bezierCurveTo(sx*w*.7,y-3.2,sx*(w+1),y+.5,sx*(w-1.5),y+5); c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=2.8; c.lineCap='round'; c.stroke(); c.strokeStyle=BONE_M; c.lineWidth=2; c.stroke(); c.strokeStyle=BONE_L; c.lineWidth=.8; c.beginPath(); c.moveTo(sx*1.8,y-.3); c.bezierCurveTo(sx*w*.7,y-3.4,sx*(w+.6),y,sx*(w-1.9),y+4.4); c.stroke(); } }
  c.fillStyle=BONE_L; c.strokeStyle=BLN; c.lineWidth=.7; rr(c,-1.9,-26,3.8,16,1.6); c.fill(); c.stroke();
  for(let i=0;i<4;i++){ c.beginPath(); c.moveTo(-2,-25+i*4); c.lineTo(2,-25+i*4); c.strokeStyle='rgba(70,50,25,.6)'; c.stroke(); }
  // clavicole, spalle, braccia (una piegata sul bacino, una distesa)
  boneLine(c,-1.5,-28,-13,-26,1.9); boneLine(c,1.5,-28,13,-26,1.9);
  boneLine(c,-14,-25,-16,-6,2.6); boneLine(c,-16,-6,-9,8,2.1); boneLine(c,-15.4,-6,-12,6,1.6);
  boneLine(c,14,-25,18,-5,2.6); boneLine(c,18,-5,21,15,2.1); boneLine(c,19,-5,22,13,1.6);
  c.fillStyle=BONE_L; c.strokeStyle=BLN; c.lineWidth=.6; for(let i=0;i<4;i++){ c.beginPath(); c.ellipse(-7+i*1.6,9+i*.8,.8,2,.3,0,TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(20.4+i*1.1,17+i*1.4,.8,2.2,-.2,0,TAU); c.fill(); c.stroke(); }
  skullFront(c,0,-39,1.05); c.restore(); }
function mummyFig(c){ const rs=mulberry(77); const body=()=>{ c.beginPath(); c.moveTo(-9,-45); c.bezierCurveTo(-12,-33,-16,-30,-15,-22); c.lineTo(-14,-2); c.bezierCurveTo(-13,4,-11,8,-10,14); c.lineTo(-8,46); c.quadraticCurveTo(0,52,8,46); c.lineTo(10,14); c.bezierCurveTo(11,8,13,4,14,-2); c.lineTo(15,-22); c.bezierCurveTo(16,-30,12,-33,9,-45); c.bezierCurveTo(5,-51,-5,-51,-9,-45); c.closePath(); };
  c.save(); c.fillStyle='rgba(0,0,0,.4)'; c.translate(1.5,2); body(); c.fill(); c.restore();
  c.fillStyle='#a78d5e'; body(); c.fill(); c.save(); body(); c.clip();
  for(let i=0;i<46;i++){ const y=-52+i*2.3+rs()*1.2,w=rs()*2.2+1.6; const tone=rs(); c.fillStyle=tone<.3?'rgba(70,50,22,.55)':tone<.7?'rgba(214,194,150,.62)':'rgba(236,222,188,.5)'; c.beginPath(); c.moveTo(-20,y+(rs()-.5)*5+i*.1); c.lineTo(20,y+(rs()-.5)*9-2); c.lineTo(20,y+w+(rs()-.5)*4); c.lineTo(-20,y+w+(rs()-.5)*4); c.closePath(); c.fill(); c.strokeStyle='rgba(40,28,10,.45)'; c.lineWidth=.6; c.beginPath(); c.moveTo(-20,y+1); c.lineTo(20,y-1+(rs()-.5)*5); c.stroke(); }
  for(let i=0;i<60;i++){ c.fillStyle=`rgba(${rs()<.5?'50,36,16':'250,240,210'},${.04+rs()*.1})`; c.fillRect((rs()-.5)*34,-50+rs()*100,rs()*3+1,rs()*1.4+.6); }
  const gg=c.createLinearGradient(-15,0,15,0); gg.addColorStop(0,'rgba(0,0,0,.38)'); gg.addColorStop(.45,'rgba(255,245,215,.08)'); gg.addColorStop(1,'rgba(0,0,0,.42)'); c.fillStyle=gg; c.fillRect(-20,-55,40,110); c.restore();
  c.strokeStyle='rgba(30,20,8,.85)'; c.lineWidth=1.2; body(); c.stroke();
  // braccia incrociate sul petto
  for(const sx of[-1,1]){ c.save(); c.translate(sx*8,-14); c.rotate(sx*.7); c.fillStyle='#b19664'; c.strokeStyle='rgba(30,20,8,.85)'; c.lineWidth=1; rr(c,-4.4,-12,8.8,28,4); c.fill(); c.stroke(); c.save(); rr(c,-4.4,-12,8.8,28,4); c.clip(); for(let i=0;i<9;i++){ c.strokeStyle=i%2?'rgba(60,42,18,.55)':'rgba(240,226,190,.55)'; c.lineWidth=1.6; c.beginPath(); c.moveTo(-5,-11+i*3.2); c.lineTo(5,-9+i*3.2); c.stroke(); } c.restore(); c.restore(); }
  // testa fasciata
  const hd=c.createRadialGradient(-3,-48,1,0,-44,12); hd.addColorStop(0,'#c9b384'); hd.addColorStop(1,'#8c7448'); c.fillStyle=hd; c.beginPath(); c.ellipse(0,-42,9.6,12,0,0,TAU); c.fill(); c.strokeStyle='rgba(30,20,8,.85)'; c.lineWidth=1.2; c.stroke(); c.save(); c.beginPath(); c.ellipse(0,-42,9.6,12,0,0,TAU); c.clip(); for(let i=0;i<10;i++){ c.strokeStyle=i%2?'rgba(60,42,18,.5)':'rgba(240,226,190,.5)'; c.lineWidth=1.8; c.beginPath(); c.moveTo(-11,-52+i*2.6); c.lineTo(11,-49+i*2.6+(rs()-.5)*3); c.stroke(); } c.restore();
  const eg=c.createRadialGradient(0,0,0,0,0,3.4); eg.addColorStop(0,'rgba(8,5,2,.95)'); eg.addColorStop(1,'rgba(8,5,2,0)'); c.fillStyle=eg; for(const sx of[-1,1]){ c.save(); c.translate(sx*3.6,-42); c.beginPath(); c.ellipse(0,0,3.6,2.8,0,0,TAU); c.fill(); c.restore(); }
  c.strokeStyle='#a78d5e'; c.lineWidth=1.6; for(const [x,y,dx,dy] of[[-14,0,-5,10],[14,10,6,9],[-9,46,-6,8],[9,46,7,6]]){ c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+dx*.5,y+dy*.2,x+dx,y+dy); c.stroke(); } }
// ---------- sarcofago a prisma (sagoma esagonale affusolata) ----------
function coffinPath(c,L,wH,wS,wF,k=0){ const t=L*.17; c.beginPath(); c.moveTo(-wH/2+k,-L/2+k); c.lineTo(wH/2-k,-L/2+k); c.lineTo(wS/2-k,-L/2+t); c.lineTo(wF/2-k,L/2-k); c.lineTo(-wF/2+k,L/2-k); c.lineTo(-wS/2+k,-L/2+t); c.closePath(); }
function stoneFill(c,fn,H,S,L){ c.save(); fn(); c.fillStyle=hsl(H,S,L); c.fill(); c.clip(); for(let i=0;i<110;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,240,205'},${rnd(.03,.1)})`; c.fillRect(rnd(-34,34),rnd(-60,60),rnd(1,4),rnd(1,3)); } c.restore(); }
function sarc(c,mode){ const L=112,wH=32,wS=44,wF=29;
  c.save(); softShadow(c,()=>coffinPath(c,L+6,wH+6,wS+6,wF+6),14,.8,5,8); c.restore();
  stoneFill(c,()=>coffinPath(c,L+6,wH+6,wS+6,wF+6),36,14,58); c.strokeStyle='rgba(6,3,0,1)'; c.lineWidth=2.8; c.lineJoin='round'; coffinPath(c,L+6,wH+6,wS+6,wF+6); c.stroke();
  const lid=(dx=0,dy=0,ang=0)=>{ c.save(); c.translate(dx,dy); c.rotate(ang); if(dx||dy)softShadow(c,()=>coffinPath(c,L,wH,wS,wF),10,.55,4,6);
    stoneFill(c,()=>coffinPath(c,L,wH,wS,wF),38,14,72);
    // facce del prisma: sinistra chiara, destra scura, cresta centrale
    c.save(); coffinPath(c,L,wH,wS,wF); c.clip(); const tp=L*.17; c.fillStyle='rgba(255,240,210,.20)'; c.beginPath(); c.moveTo(-wH/2,-L/2); c.lineTo(0,-L/2+6); c.lineTo(0,L/2-5); c.lineTo(-wF/2,L/2); c.lineTo(-wS/2,-L/2+tp); c.closePath(); c.fill(); c.fillStyle='rgba(0,0,0,.30)'; c.beginPath(); c.moveTo(wH/2,-L/2); c.lineTo(0,-L/2+6); c.lineTo(0,L/2-5); c.lineTo(wF/2,L/2); c.lineTo(wS/2,-L/2+tp); c.closePath(); c.fill();
    c.strokeStyle='rgba(255,245,220,.55)'; c.lineWidth=1.3; c.beginPath(); c.moveTo(0,-L/2+6); c.lineTo(0,L/2-5); c.stroke(); c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1; c.beginPath(); c.moveTo(1.2,-L/2+6); c.lineTo(1.2,L/2-5); c.stroke();
    c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(-wH/2+3,-L/2+4); c.lineTo(0,-L/2+9); c.lineTo(wH/2-3,-L/2+4); c.moveTo(-wF/2+3,L/2-4); c.lineTo(0,L/2-9); c.lineTo(wF/2-3,L/2-4); c.stroke(); c.restore();
    c.strokeStyle='rgba(6,3,0,1)'; c.lineWidth=2.8; c.lineJoin='round'; coffinPath(c,L,wH,wS,wF); c.stroke(); c.strokeStyle='rgba(255,245,225,.6)'; c.lineWidth=1.2; coffinPath(c,L,wH,wS,wF,2.4); c.stroke(); c.restore(); };
  if(mode==='chiuso'){ lid(); return; }
  c.save(); coffinPath(c,L-8,wH-6,wS-8,wF-6); c.clip(); c.fillStyle='#0b0805'; c.fillRect(-40,-70,80,140); const g=c.createLinearGradient(-20,-50,20,50); g.addColorStop(0,'rgba(80,60,36,.0)'); g.addColorStop(1,'rgba(0,0,0,.55)'); c.fillStyle=g; c.fillRect(-40,-70,80,140);
  c.translate(0,3); if(mode==='scheletro')skeletonFig(c,.94); if(mode==='mummia')mummyFig(c); c.restore(); c.strokeStyle='rgba(0,0,0,.95)'; c.lineWidth=2; coffinPath(c,L-8,wH-6,wS-8,wF-6); c.stroke();
  lid(26,34,.2); }
function tombKnight(c){ const L=112,wH=32,wS=44,wF=29; softShadow(c,()=>coffinPath(c,L,wH,wS,wF),14,.8,5,8); stoneFill(c,()=>coffinPath(c,L,wH,wS,wF),38,14,72); c.strokeStyle='rgba(6,3,0,1)'; c.lineWidth=2.8; coffinPath(c,L,wH,wS,wF); c.stroke(); c.strokeStyle='rgba(255,245,225,.6)'; c.lineWidth=1.2; coffinPath(c,L,wH,wS,wF,3); c.stroke(); c.save(); c.translate(0,2); knightFig(c,.7); c.restore(); }
// ---------- statua vista dall'alto: sommità del capo, spalle, braccia, spada ----------
function statue(c,wings){ const s=60; softShadow(c,()=>rr(c,-s/2,-s/2,s,s,3),10,.55,4,6);
  slab(c,-s/2,-s/2,s,s,3,36,16,50); slab(c,-s/2+7,-s/2+7,s-14,s-14,2,36,16,57); const st=(path,l)=>{ c.save(); path(); c.fillStyle=hsl(38,14,l); c.fill(); c.clip(); const g=c.createLinearGradient(-14,-14,14,14); g.addColorStop(0,'rgba(255,245,220,.34)'); g.addColorStop(.5,'rgba(255,245,220,0)'); g.addColorStop(1,'rgba(0,0,0,.4)'); c.fillStyle=g; c.fillRect(-40,-40,80,80); for(let i=0;i<40;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,240,205'},${rnd(.04,.1)})`; c.fillRect(rnd(-30,30),rnd(-30,30),rnd(1,3),rnd(1,2)); } c.restore(); path(); c.strokeStyle='rgba(18,12,6,.85)'; c.lineWidth=1.2; c.lineJoin='round'; c.stroke(); };
  c.save(); c.fillStyle='rgba(0,0,0,.34)'; c.translate(3,4); c.beginPath(); c.ellipse(0,4,21,14,0,0,TAU); c.fill(); c.restore();
  if(wings){ for(const sx of[-1,1])for(let i=0;i<6;i++){ st(()=>{ c.beginPath(); c.moveTo(sx*6,-8+i*1.4); c.quadraticCurveTo(sx*(30+i*1.4),-16+i*5.6,sx*(26-i*.6),-4+i*6.4); c.quadraticCurveTo(sx*14,0+i*3,sx*6,0+i*1.4); c.closePath(); },64-i*3); } }
  st(()=>{ c.beginPath(); c.moveTo(-3,19); c.lineTo(3,19); c.lineTo(1.2,27); c.lineTo(-1.2,27); c.closePath(); },76);
  st(()=>{ c.beginPath(); c.ellipse(0,0,19,8.6,0,0,TAU); },64);
  for(const sx of[-1,1]){ st(()=>{ c.beginPath(); c.ellipse(sx*18,3,5,7.4,sx*.15,0,TAU); },66); st(()=>{ c.beginPath(); c.moveTo(sx*21,7); c.quadraticCurveTo(sx*21,16,sx*7,21); c.lineTo(sx*3.6,17.6); c.quadraticCurveTo(sx*14,13,sx*15,6); c.closePath(); },60); st(()=>{ c.beginPath(); c.arc(sx*3.4,19.4,3.2,0,TAU); },70); }
  st(()=>{ rr(c,-8,21,16,3.2,1.5); },74); st(()=>{ c.beginPath(); c.arc(0,14.6,2.6,0,TAU); },76);
  st(()=>{ c.beginPath(); c.ellipse(0,-2,7.8,8.8,0,0,TAU); },72); st(()=>{ c.beginPath(); c.moveTo(-2.6,5.6); c.lineTo(2.6,5.6); c.lineTo(1.8,10); c.lineTo(-1.8,10); c.closePath(); },64);
  c.strokeStyle='rgba(18,12,6,.55)'; c.lineWidth=1.2; c.beginPath(); c.moveTo(0,-10.4); c.lineTo(0,6); c.stroke(); c.fillStyle='rgba(255,245,220,.22)'; c.beginPath(); c.ellipse(-2.6,-6,3.2,2.2,-.5,0,TAU); c.fill(); }
// ---------- ossa sparse realistiche ----------
function boneHeap(c){ c.fillStyle='rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(0,0,30,22,0,0,TAU); c.fill();
  for(const [x,y,a,L,w] of[[-14,-8,.5,24,2.6],[8,-12,-.3,22,2.4],[-2,7,1.9,20,2.4],[17,8,.9,19,2.2],[-21,10,-.7,16,2]])boneLine(c,x-Math.cos(a)*L/2,y-Math.sin(a)*L/2,x+Math.cos(a)*L/2,y+Math.sin(a)*L/2,w);
  for(const [x,y,a] of[[-8,13,.4],[19,-4,2.2],[-24,-2,1]]){ c.save(); c.translate(x,y); c.rotate(a); c.beginPath(); c.moveTo(-6,2); c.quadraticCurveTo(0,-8,6,2); c.strokeStyle='rgba(0,0,0,.4)'; c.lineWidth=3.2; c.lineCap='round'; c.translate(1,1.4); c.stroke(); c.translate(-1,-1.4); c.strokeStyle=BONE_M; c.lineWidth=2.2; c.stroke(); c.strokeStyle=BONE_L; c.lineWidth=.8; c.stroke(); c.restore(); }
  skullTop(c,-5,-1,1.05,-.4); for(let i=0;i<7;i++){ c.fillStyle=BONE_M; c.strokeStyle=BLN; c.lineWidth=.7; c.beginPath(); c.ellipse(rnd(-26,26),rnd(-16,16),rnd(1.2,2.4),rnd(.9,1.6),rnd(0,3),0,TAU); c.fill(); c.stroke(); } }
Object.assign(OBJ,{
  sarcofago_aperto:E5('Sarcofago aperto (vuoto)','Tombe e statue',2,120,130,c=>sarc(c,'vuoto')),
  sarcofago_scheletro:E5('Sarcofago con scheletro','Tombe e statue',2,120,130,c=>sarc(c,'scheletro')),
  sarcofago_mummia:E5('Sarcofago con mummia','Tombe e statue',2,120,130,c=>sarc(c,'mummia')),
  tomba_cavaliere:E5('Sarcofago con cavaliere scolpito','Tombe e statue',2,80,130,c=>tombKnight(c)),
  statua_guerriero:E5('Statua di guerriero','Tombe e statue',2,72,72,c=>statue(c,false)),
  statua_alata:E5('Statua alata','Tombe e statue',2,96,72,c=>statue(c,true)),
});
