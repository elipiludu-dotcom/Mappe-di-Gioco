/* v29: modalità invernale - neve su tetti e oggetti */
let SNOWOBJ=false;
(()=>{
const hash=(i,j,s)=>{ let h=(Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(s,1274126177))|0; h=Math.imul(h^(h>>>13),1274126177); return ((h^(h>>>16))>>>0)/4294967296; };
const vn=(x,y,s)=>{ const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy); return hash(i,j,s)*(1-u)*(1-v)+hash(i+1,j,s)*u*(1-v)+hash(i,j+1,s)*(1-u)*v+hash(i+1,j+1,s)*u*v; };
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const SKIP=/^(c_lampione|c_fontana|v_ninfea|p_cima|c_scala|scalini|falo|torcia|candela|braciere|fossa_fuoco)/;
const ROOF=/^(v_casa|v_capanno|p_casa|p_bottega|c_(casa|casetta|palazzo|locanda|isolato|torre))/;
const BASIC=new Set(['cassa','casse_impilate','barile','barili_gruppo','botte','sacchi','carro','fieno','tenda','pozzo','ponte','ponte_assi','ponte_pietra','tronco']);
const cfgOf=t=>{ if(SKIP.test(t))return null; if(ROOF.test(t))return {cover:.76,roof:true}; if(/^p_(barca|nave)/.test(t))return {cover:.42}; if(/^(p_pontile|p_passerella|ponte)/.test(t))return {cover:.42}; if(t==='v_orto')return {cover:.55}; if(/^(v_|p_|c_)/.test(t)||BASIC.has(t))return {cover:.46}; return null; };
function snowify(e,o,cfg,k){
  const cv=e.cv, W=cv.width, H=cv.height, sc=ctxOf(cv), im=sc.getImageData(0,0,W,H), D=im.data;
  const sd=Math.floor((o.seed||1)%9973)+3, sz=Math.min(W,H), c1=Math.max(16*k,Math.min(44*k,sz/2.6)), c2=Math.max(7*k,Math.min(24*k,sz/6)), c3=9*k, zc=(.5-cfg.cover)*2.6, sh=2*k, ed=Math.max(2,Math.round(3*k));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){ const p=(y*W+x)*4, a=D[p+3]; if(a<200)continue;
    const nf=vn(x/c3,y/c3,sd+5), n=.56*vn(x/c1,y/c1,sd)+.34*vn(x/c2,y/c2,sd+2)+.1*nf, r=D[p],g=D[p+1],b=D[p+2], lum=(r*.3+g*.59+b*.11)/255;
    let z=(n-.5)/.14; if(cfg.roof)z+=(.4-lum)*.7; let s=sm(zc-.45,zc+.45,z); if(s<=.004)continue;
    if(cfg.roof){ const q=ed*4; if(D[(y*W+Math.max(0,x-ed))*4+3]<128||D[(y*W+Math.min(W-1,x+ed))*4+3]<128||D[(Math.max(0,y-ed)*W+x)*4+3]<128||D[(Math.min(H-1,y+ed)*W+x)*4+3]<128)s*=.12; }
    const lit=nf-vn((x+sh)/c3,(y+sh)/c3,sd+5), L=Math.max(0,Math.min(1,.84+lit*1.5)), rim=s*(1-s)*4, tex=cfg.roof?Math.max(.62,Math.min(1.08,.8+(lum-.3)*1.1)):1;
    let R_=168+(247-168)*L, G_=190+(250-190)*L, B_=220+(254-220)*L; R_+=(128-R_)*rim*.4; G_+=(152-G_)*rim*.4; B_+=(184-B_)*rim*.4; R_*=tex; G_*=tex; B_*=tex;
    const f=s*.97; D[p]=r+(R_-r)*f; D[p+1]=g+(G_-g)*f; D[p+2]=b+(B_-b)*f; }
  const out=newCanvas(W,H); ctxOf(out).putImageData(im,0,0); return {cv:out,ex:e.ex,ey:e.ey}; }
const done=new WeakMap(), prevGS=getSprite;
getSprite=function(o,k,shadows=false){ const e=prevGS(o,k,shadows); if(!SNOWOBJ)return e; const cfg=cfgOf(o.type); if(!cfg)return e; const key=k; let m=done.get(e.cv); if(!m){ m=new Map(); done.set(e.cv,m); } let r=m.get(key); if(!r){ r=snowify(e,o,cfg,k); m.set(key,r); } return r; };
const prevDO=drawObjects;
drawObjects=function(c,map,k){ SNOWOBJ=SNOWENV&&!(map.opts&&map.opts.neveEdifici===false); let mp=map;
  if(SNOWENV&&map.objects.some(o=>o.type==='v_ninfea')){ map._fc=null; mp=Object.assign({},map,{objects:map.objects.filter(o=>o.type!=='v_ninfea')}); }
  try{ return prevDO(c,mp,k); } finally{ SNOWOBJ=false; } };
})();
