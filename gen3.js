/* Rupi nel generatore degli spazi aperti */
const _genRupi=generate;
generate=function(p,keep){ const m=_genRupi(p,keep); const o=p.opts||{}; m.opts=m.opts||{}; m.opts.usura=+(o.usura??1);
  m.objects=m.objects.filter(q=>q.type!=='stalagmite');
  const fires=m.objects.filter(q=>q.type==='camino'); /* niente oggetti dentro il camino */
  if(fires.length)m.objects=m.objects.filter(q=>q.type==='camino'||/candela/.test(q.type)||!fires.some(f=>Math.abs(q.x-f.x)<1.3&&Math.abs(q.y-f.y)<.8));
  if(p.kind==='building'||!o.rupi)return m; const g=m.ground,W=m.w,H=m.h; R=mulberry((p.seed||1)+4242); g.ridges=[];
  const avoid=[]; for(const f of g.water||[]){ if(f.kind==='river'){ const poly=smooth(f.pts); for(const q of poly)avoid.push([q[0]/S,q[1]/S,f.w/2/S+.8]); } else for(const q of f.pts)avoid.push([q[0],q[1],1.4]); }
  for(const t of g.trails||[])for(const q of smooth(t.pts))avoid.push([q[0]/S,q[1]/S,t.w/2/S+.5]);
  for(const w of g.walls||[])avoid.push([(w[0]+w[2])/2,(w[1]+w[3])/2,2]);
  for(const q of m.objects)if(['falo','pozzo','carro','tenda','ponte'].includes(q.type))avoid.push([q.x,q.y,2.5]);
  const want=ri(2,3);
  for(let t=0;t<60&&g.ridges.length<want;t++){ const side=ri(0,3), n=ri(3,5), len=rnd(5,10); const pts=[]; let u=rnd(0,(side<2?W:H)-len), d=rnd(.2,2.6);
    for(let i=0;i<n;i++){ const uu=u+len*i/(n-1), dd=Math.max(-.3,d+rnd(-1.1,1.1)), r=rnd(1,2.1); pts.push(side===0?[uu,dd,r]:side===1?[uu,H-dd,r]:side===2?[dd,uu,r]:[W-dd,uu,r]); }
    if(pts.some(a=>avoid.some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<a[2]+b[2])||g.ridges.some(x=>x.p.some(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<a[2]+b[2]+1))))continue;
    g.ridges.push({h:Math.round(rnd(48,76)),p:pts.map(a=>a.map(v=>+v.toFixed(2)))}); }
  const onRidge=q=>g.ridges.some(r=>r.p.some((a,i)=>{ const b=r.p[i+1]||a, dx=b[0]-a[0],dy=b[1]-a[1],k=clamp(((q.x-a[0])*dx+(q.y-a[1])*dy)/(dx*dx+dy*dy||1)); return Math.hypot(q.x-a[0]-dx*k,q.y-a[1]-dy*k)<a[2]+(b[2]-a[2])*k+.5; }));
  m.objects=m.objects.filter(q=>!onRidge(q)); return m; };
