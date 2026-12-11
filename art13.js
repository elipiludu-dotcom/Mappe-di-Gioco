/* Ossa a terra e tomba del cavaliere: rifatte in stile realistico (niente contorni neri, luce da sinistra-alto). */
function bone13(c,x,y,a,L,w,kind){ c.save(); c.translate(x,y); c.rotate(a);
  const sh=(f)=>{ c.save(); c.translate(1.3,1.7); c.fillStyle='rgba(0,0,0,.30)'; f(); c.restore(); };
  const body=()=>{ c.beginPath(); c.moveTo(-L/2+w*.7,-w*.38); c.quadraticCurveTo(0,-w*.22,L/2-w*.7,-w*.38); c.lineTo(L/2-w*.7,w*.38); c.quadraticCurveTo(0,w*.22,-L/2+w*.7,w*.38); c.closePath();
    for(const sx of [-1,1]){ const ex=sx*(L/2-w*.55); c.moveTo(ex+w*.62,-w*.34); c.arc(ex,-w*.34,w*.62,0,TAU); c.moveTo(ex+w*.55,w*.34); c.arc(ex,w*.34,w*.55,0,TAU); } };
  sh(()=>{ body(); c.fill(); });
  const g=c.createLinearGradient(0,-w,0,w); g.addColorStop(0,'#f0e6cc'); g.addColorStop(.45,'#d9cba5'); g.addColorStop(1,'#a99466'); c.fillStyle=g; body(); c.fill('nonzero');
  c.strokeStyle='rgba(70,52,28,.5)'; c.lineWidth=.55; body(); c.stroke();
  c.fillStyle='rgba(255,250,235,.45)'; c.fillRect(-L/2+w,-w*.3,L-2*w,w*.14);
  c.restore(); }
function rib13(c,x,y,a,r,t){ c.save(); c.translate(x,y); c.rotate(a);
  const arc=()=>{ c.beginPath(); c.arc(0,0,r,-.1,Math.PI*.55); };
  c.lineCap='round'; c.strokeStyle='rgba(0,0,0,.28)'; c.lineWidth=t; c.translate(1.2,1.5); arc(); c.stroke(); c.translate(-1.2,-1.5);
  c.strokeStyle='#cdbd94'; c.lineWidth=t; arc(); c.stroke(); c.strokeStyle='#eadfc4'; c.lineWidth=t*.4; c.beginPath(); c.arc(0,-.4,r,0,Math.PI*.5); c.stroke(); c.restore(); }
function vert13(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.fillStyle='rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(1.2,1.5,3,2.3,0,0,TAU); c.fill();
  c.fillStyle='#d6c7a0'; c.beginPath(); c.ellipse(0,0,2.8,2.2,0,0,TAU); c.fill(); c.fillStyle='#bba982'; c.beginPath(); c.ellipse(-2.4,0,1.5,1.1,0,0,TAU); c.fill();
  c.fillStyle='#4a3a22'; c.beginPath(); c.ellipse(.5,0,.9,.8,0,0,TAU); c.fill(); c.restore(); }
function pelvis13(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); const P=()=>{ c.beginPath(); c.moveTo(0,5); c.bezierCurveTo(-4,6,-12,4,-12,-2); c.bezierCurveTo(-12,-8,-5,-8,-3,-3); c.quadraticCurveTo(0,-1,3,-3); c.bezierCurveTo(5,-8,12,-8,12,-2); c.bezierCurveTo(12,4,4,6,0,5); c.closePath(); };
  c.save(); c.translate(1.3,1.7); c.fillStyle='rgba(0,0,0,.3)'; P(); c.fill(); c.restore(); const g=c.createLinearGradient(-12,-8,12,6); g.addColorStop(0,'#eadfc4'); g.addColorStop(1,'#a99466'); c.fillStyle=g; P(); c.fill(); c.strokeStyle='rgba(70,52,28,.5)'; c.lineWidth=.6; P(); c.stroke();
  c.fillStyle='#2a1f12'; for(const sx of [-1,1]){ c.beginPath(); c.ellipse(sx*7,-1,2.2,1.8,0,0,TAU); c.fill(); } c.restore(); }
function jaw13(c,x,y,a){ c.save(); c.translate(x,y); c.rotate(a); c.save(); c.translate(1.2,1.6); c.strokeStyle='rgba(0,0,0,.3)'; c.lineWidth=2.6; c.beginPath(); c.moveTo(-6,-4); c.quadraticCurveTo(-6,5,0,5.5); c.quadraticCurveTo(6,5,6,-4); c.stroke(); c.restore();
  c.strokeStyle='#d6c7a0'; c.lineWidth=2.4; c.lineCap='round'; c.beginPath(); c.moveTo(-6,-4); c.quadraticCurveTo(-6,5,0,5.5); c.quadraticCurveTo(6,5,6,-4); c.stroke();
  c.fillStyle='#f3ead2'; for(let i=-4;i<=4;i++){ c.beginPath(); c.arc(i*1.3,4.6-Math.abs(i)*.45,.55,0,TAU); c.fill(); } c.restore(); }
function boneHeap(c){
  // macchia di terra smossa
  const g=c.createRadialGradient(0,0,2,0,0,32); g.addColorStop(0,'rgba(30,20,10,.38)'); g.addColorStop(.7,'rgba(30,20,10,.2)'); g.addColorStop(1,'rgba(30,20,10,0)'); c.fillStyle=g; c.beginPath(); c.ellipse(0,0,34,26,0,0,TAU); c.fill();
  pelvis13(c,-12,4,.5);
  rib13(c,13,6,2.2,14,2.2); rib13(c,17,12,2.7,13,2.1); rib13(c,-26,-6,.6,13,2);
  bone13(c,-10,-13,.3,30,3.4); bone13(c,14,-8,-.45,27,3.2); bone13(c,0,18,1.6,22,2.8); bone13(c,26,0,1.2,18,2.3); bone13(c,-24,10,-.7,18,2.3); bone13(c,-4,-22,2.8,14,2);

  for(const [x,y] of [[-18,-2],[-4,2],[3,22],[27,2],[-27,2],[7,-1],[-10,19]])vert13(c,x,y,rnd(0,TAU));
  skullTop(c,-2,0,.82,-.5);
  for(let i=0;i<8;i++){ c.fillStyle='#cdbd94'; c.beginPath(); c.ellipse(rnd(-30,30),rnd(-20,20),rnd(.8,1.6),rnd(.6,1.1),rnd(0,3),0,TAU); c.fill(); } }

// ---- cavaliere scolpito sul coperchio: bassorilievo di pietra ----
function tombKnight(c){ const L=118,W=44;
  softShadow(c,()=>rr(c,-W/2,-L/2,W,L,3),14,.7,5,8);
  const stone=(path,l,hl=.35)=>{ c.save(); c.save(); c.translate(1.2,1.6); c.fillStyle='rgba(0,0,0,.30)'; path(); c.fill(); c.restore();
    path(); const bb=c.createLinearGradient(-14,-14,14,14); bb.addColorStop(0,hsl(38,10,l+9)); bb.addColorStop(.55,hsl(38,10,l)); bb.addColorStop(1,hsl(38,10,l-10)); c.fillStyle=bb; c.fill();
    c.clip(); c.strokeStyle=`rgba(255,248,230,${hl})`; c.lineWidth=1.4; c.translate(.9,.9); path(); c.stroke(); c.restore(); c.save(); c.strokeStyle='rgba(40,30,20,.35)'; c.lineWidth=.6; path(); c.stroke(); c.restore(); };
  // lastra con bordo smussato
  stone(()=>rr(c,-W/2,-L/2,W,L,3),66,.5);
  c.save(); rr(c,-W/2,-L/2,W,L,3); c.clip(); for(let i=0;i<180;i++){ c.fillStyle=`rgba(${R()<.5?'0,0,0':'255,245,220'},${rnd(.03,.09)})`; c.fillRect(rnd(-W/2,W/2),rnd(-L/2,L/2),rnd(1,3.5),rnd(1,2.5)); } c.restore();
  c.strokeStyle='rgba(40,30,20,.35)'; c.lineWidth=1; rr(c,-W/2+4,-L/2+4,W-8,L-8,2); c.stroke(); c.strokeStyle='rgba(255,248,230,.3)'; c.lineWidth=.8; c.translate(.8,.8); rr(c,-W/2+4,-L/2+4,W-8,L-8,2); c.stroke(); c.translate(-.8,-.8);
  const E=(x,y,rx,ry,r=0)=>()=>{ c.beginPath(); c.ellipse(x,y,rx,ry,r,0,TAU); };
  // cuscino, gambe, piedi
  stone(()=>rr(c,-11,-52,22,11,3),72);
  for(const sx of [-1,1]){ stone(()=>{ c.beginPath(); c.moveTo(sx*1,-2); c.lineTo(sx*10,-2); c.lineTo(sx*9,34); c.lineTo(sx*2,34); c.closePath(); },62); stone(E(sx*5.8,13,4.6,4.4),70); stone(()=>{ c.beginPath(); c.moveTo(sx*1.6,34); c.lineTo(sx*9,34); c.lineTo(sx*8,46); c.lineTo(sx*5.5,49); c.lineTo(sx*2,46); c.closePath(); },66); }
  // corpo: corazza, spalle, bacino
  stone(()=>{ c.beginPath(); c.moveTo(-12,-33); c.quadraticCurveTo(0,-37,12,-33); c.lineTo(10,-6); c.quadraticCurveTo(0,-2,-10,-6); c.closePath(); },64);
  stone(()=>rr(c,-10,-7,20,7,2),60);
  c.strokeStyle='rgba(40,30,20,.35)'; c.lineWidth=.8; c.beginPath(); c.moveTo(0,-34); c.lineTo(0,-8); c.stroke(); c.strokeStyle='rgba(255,248,230,.35)'; c.beginPath(); c.moveTo(.9,-34); c.lineTo(.9,-8); c.stroke();
  // elmo con fessura
  stone(E(0,-44,8.5,10.5),68); c.fillStyle='rgba(25,18,10,.75)'; rr(c,-5.5,-45,11,2,1); c.fill(); c.strokeStyle='rgba(255,248,230,.35)'; c.lineWidth=.7; c.beginPath(); c.moveTo(0,-54); c.lineTo(0,-46); c.stroke();
  stone(()=>rr(c,-7,-35,14,4,2),62);
  // spalliere e braccia incrociate sul petto
  for(const sx of [-1,1]){ stone(E(sx*15,-29,6,5.4,sx*.3),66); stone(()=>{ c.beginPath(); c.moveTo(sx*18,-27); c.quadraticCurveTo(sx*19,-12,sx*6,-14); c.lineTo(sx*3,-18); c.quadraticCurveTo(sx*13,-18,sx*13,-27); c.closePath(); },64); }
  stone(E(-4,-17,3.6,3,0),70); stone(E(4,-17,3.6,3,0),70);
  // spada lungo il corpo
  c.save(); c.translate(1.2,1.6); c.fillStyle='rgba(0,0,0,.3)'; c.fillRect(-1.6,-12,3.2,56); c.restore();
  stone(()=>{ c.beginPath(); c.moveTo(-1.8,-12); c.lineTo(1.8,-12); c.lineTo(1.8,38); c.lineTo(0,42); c.lineTo(-1.8,38); c.closePath(); },72);
  c.fillStyle='rgba(40,30,20,.35)'; c.fillRect(-.3,-10,.6,44);
  stone(()=>rr(c,-9,-14,18,3.4,1.4),70); stone(E(0,-18,2.4,2.4),72); }
