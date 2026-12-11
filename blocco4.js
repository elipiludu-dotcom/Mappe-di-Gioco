/* prigioni con celle e stanze a scelta; le vecchie rastrelliere diventano quella materica */
for(const k of ['rastrelliera','rastrelliera_spade','rastrelliera_lance','rastrelliera_archi','rastrelliera_mista'])OBJ[k]=Object.assign({},OBJ.rastrelliera_m,{cat:'_nascosto'});
const PRIGT=['prigione','prigione_sott'];
const prigN=o=>({celle:Math.max(2,Math.min(12,(o&&o.celle)||6)), servizio:Math.max(1,Math.min(4,(o&&o.servizio)||2))});
function prigMisura(o){ const {celle,servizio}=prigN(o); return [Math.max(14,Math.ceil(celle/2)*4+Math.ceil(servizio/2)*7+2),16]; }
function armeria4(r){ for(const t of ['rastrelliera_m','rastrelliera_m'])putIn(r,t,1.2,{},{wall:true,side:0,d:.7,k:.7}); putIn(r,'b_rack_lance',1.2,{},{wall:true,side:2,d:.7,k:.7});
  for(const t of ['armatura','manichino','manichino'])putIn(r,t,.8,{},{k:.8,mg:.3}); for(const t of ['cassa','casse_impilate','barile','mola','sgabello'])putIn(r,t,.6,{},{wall:true,noRot:true,d:.7});
  if(r.h>8){ for(const [t,s] of [['rastrelliera_m',3],['b_rack_spade',1],['b_rack_mista',3]])putIn(r,t,1.2,{},{wall:true,side:s,d:.7,k:.7}); for(const t of ['tavolo_lungo','manichino','armatura','manichino'])putIn(r,t,t==='tavolo_lungo'?1.4:.8,t==='tavolo_lungo'?{len:2}:{},{k:.8,mg:.3}); for(const t of ['baule','cassa','barile'])putIn(r,t,.6,{},{wall:true,noRot:true,d:.7}); }
  torchesIn(r,r.h>8?4:2); }
function magazzino4(r){ for(const t of ['casse_impilate','barili_gruppo','casse_impilate','sacchi','barile','barile','cassa','cassa','sacchi','secchio','baule','barile'])putIn(r,t,.65,{},{wall:true,noRot:true,d:.7});
  putIn(r,'tavolo_lungo',1.4,{len:2},{k:.8,mg:.3}); for(const t of ['casse_impilate','cassa'])putIn(r,t,.7,{},{k:.8,mg:.3});
  if(r.h>8){ for(const t of ['barili_gruppo','casse_impilate','sacchi','cassa','barile','anfore'])putIn(r,t,.7,{},{wall:true,noRot:true,d:.7}); for(const t of ['barili_gruppo','casse_impilate','sacchi'])putIn(r,t,.8,{},{k:.8,mg:.3}); }
  torchesIn(r,r.h>8?4:2); }
function genPrigione(p){ const deep=PRESETS.building[p.preset].tipo==='prigione_sott'; const {celle,servizio}=prigN(p.opts); const [W,H]=prigMisura(p.opts);
  const {m,g,o,mat}=newG4({...p,w:W,h:H},deep?'roccia':((p.opts||{}).fuori||'bianco'));
  const nb=Math.ceil(celle/2), nt=celle-nb, cw=nb*4, cols=Math.ceil(servizio/2), sw=cols*7, bw=cw+sw, bh=14;
  const bx=Math.floor((W-bw)/2), by=1, depth=deep?4:5, cor=bh-depth*2, yc=by+depth, yf=yc+cor, sx=bx+cw, mid=by+7;
  /* porte tra corridoio e stanze di servizio */
  const dA=deep?yc:yc, dB=yf-1;
  if(deep) g.floors=[floorR(o,bx,by,cw,depth+2,'chiara'),{x:bx,y:yc+2,w:cw,h:cor-4,kind:'abisso',dir:'h'},floorR(o,bx,yf-2,cw,depth+2,'chiara'),floorR(o,sx,by,sw,bh,'chiara')];
  else g.floors=[floorR(o,bx,by,bw,bh,'chiara')];
  const door=deep?yc:yc+1;
  rectWalls(g,bx,by,bw,bh,deep?'grotta':mat,[{side:'l',at:door-by,len:1}]); put('porta_ferro',bx,door+.5,90,{len:44,T:19});
  const open=ri(0,celle-1);
  if(nt){ cellRow(g,bx,bx+nt*4,yc,depth,-1,mat,open<nt?open:-1); if(nt<nb)wline(g,bx+nt*4,by,bx+nt*4,yc,mat); }
  cellRow(g,bx,bx+cw,yf,depth,1,mat,open>=nt?open-nt:-1);
  /* nicchia quando le celle sono dispari */
  if(nt<nb)for(const [t,dx,dy] of [['barile',.7,.7],['barile',1.5,.7],['cassa',3.3,.7],['secchio',3.3,1.8],['sacchi',.8,2]])put(t,bx+nt*4+dx,by+dy,t==='cassa'?rnd(-12,12):0);
  /* stanze di servizio */
  const tipi=['guardie','torture','armeria','magazzino'].slice(0,servizio); const fill={guardie:guard4,torture:torture4,armeria:armeria4,magazzino:magazzino4};
  wline(g,sx,by,sx,by+bh,mat,[dA,dB]);
  const stanze=[];
  for(let c=0;c<cols;c++){ const n=Math.min(2,servizio-c*2), x=sx+c*7; if(c)wline(g,x,by,x,by+bh,mat,[by+3,by+10]);
    if(n===2){ wline(g,x,mid,x+7,mid,mat); stanze.push({x,y:by,w:7,h:7},{x,y:mid,w:7,h:7}); } else stanze.push({x,y:by,w:7,h:bh}); }
  const porte=[[sx,dA],[sx,dB]]; if(cols>1)porte.push([sx+7,by+3],[sx+7,by+10]);
  for(const [x,y] of porte){ put(y===dA&&x===sx?'porta':'porta_ferro',x,y+.5,90,{len:44,T:19}); occupy(x-.7,y+.5,.8); occupy(x+.7,y+.5,.8); }
  stanze.forEach((r,i)=>fill[tipi[i]](r));
  if(deep){ const k=Math.max(1,Math.round(cw/8)); for(let i=0;i<k;i++){ const x=bx+Math.round(cw*(i+1)/(k+1))+(R()<.5?-.5:.5); put('ponte_assi',x,yc+cor/2,0,{s:(cor-4+.5)*S/140}); }
    for(let x=bx+2;x<sx-1;x+=5){ put('torcia',x,yc+.35); put('torcia',Math.min(x+2,sx-1),yf-.35); }
    for(let i=0;i<3;i++)put(pick(['macerie','ossa','topo']),bx+rnd(1,cw-1),R()<.5?yc+1.4:yf-1.4,rnd(0,360),{s:.7}); }
  else { put('grata',bx+Math.floor(cw/2),yc+cor/2); for(let x=bx+2;x<sx-1;x+=6)put('torcia',x,yc+.3); put('topo',bx+rnd(1,cw-1),yc+rnd(1,cor-1),rnd(0,360)); }
  m.objects=OBJS; return m; }
{ const prev=generate; generate=function(p,keep){ const pr=p.kind!=='outdoor'&&PRESETS.building[p.preset]; if(!pr||!PRIGT.includes(pr.tipo))return prev(p,keep); const m=genPrigione(p); m.opts=Object.assign({},m.opts,prigN(p.opts),{usura:+((p.opts||{}).usura??1)}); return m; }; }
