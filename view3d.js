/* ====== v73 : le jeu passe en 3D ======
   Rendu en perspective réelle, sans rien jeter du contenu existant :
   - le décor du donjon (gBgL/bakeBg) est projeté au sol, colonne par colonne, avec
     convergence vers l'horizon (rendu « mode 7 » : une ligne de sol par ligne d'écran) ;
   - les murs sont extrudés (texture de pierre propre à chaque donjon), avec socle,
     corniche, piliers, torches et la porte au fond ;
   - tous les acteurs (héros, monstres, boss, coffres, PNJ, objets d'exploration)
     réutilisent leur dessin 2D tel quel, en billboard à l'échelle de la profondeur ;
   - les décors à plat (énigmes, failles, ombres, poussière) sont dessinés dans un
     calque monde 400x640 puis projetés avec le sol : la perspective est exacte.
   La vue classique reste intacte (menu → Vue 3D, ou touche V). */
let V3M=(typeof S!='undefined'&&S&&S.v3===0)?0:1;  // 1 = vue 3D
let V3F=0;                                         // 1 = calque monde (up() sans rotation)
/* Note : ce module est la 3D *de jeu* (caméra derrière le héros, sol mode 7, murs
   extrudés, acteurs en billboards). Le moteur de cine3d.js sert aux cinématiques
   (plans de coupe scriptés) et n'a ni le même repère ni le même pipeline ; les deux
   restent séparés pour ne pas toucher au rendu des cinématiques. */
const V3T={},SCR=mkc(400,640),SCX=SCR.getContext('2d');
/* hauteur des bandes de sol : fine près de l'horizon, plus haute au premier plan
   (la texture y est magnifiée, aucune perte visible et ~35 % d'appels en moins) */
const V3C={p:.60,d:208,h0:26,oy:44,f:298,wh:152,ca:-80,cb:200,SP:0,CP:1,H:0,F:262,cx:320,cy:244,snap:1,key:''};
const V3X={ca:-80,cb:200,SP:.5646,CP:.8253,H:129,F:262,cx:320,cy:244,wh:152};

function v3Pal(d){const K=DKN[d==null?G.d:d],P=K.p;
 return V3T['p'+d]||(V3T['p'+d]={P,glow:K.tc,fog:mx(P[0],.06),door:G&&G.doorOpen?'#ffd890':'#ff5a3c'})}
/* cache de textures borné : 3 donjons au plus (chaque paire sol+mur ≈ 2 Mo) */
function v3Keep(k){const q=V3T.q||(V3T.q=[]);q.push(k);while(q.length>6)delete V3T[q.shift()]}
/* couleurs du décor figées au chargement de la salle (G.doorOpen change) */
function v3PalRoom(){const q=v3Pal(G.d);q.door=G.doorOpen?'#ffd890':'#ff5a3c';return q}

/* ---------- projection ---------- */
function v3Proj(a,h,b){const c=V3X,u=a-c.ca,dep=u*c.CP+(c.H-h)*c.SP;
 if(dep<7)return null;
 return [c.cx+(b-c.cb)*c.F/dep, c.cy-(u*c.SP+(h-c.H)*c.CP)*c.F/dep, c.F/dep]}
/* point du monde (x,y) à la hauteur h -> écran */
const v3P=(x,y,h)=>v3Proj(640-y,h,x);

/* ---------- caméra ---------- */
function v3Cam(dt){
 const c=V3C,p=G.p,a=640-p.y,b=p.x;
 c.SP=Math.sin(c.p);c.CP=Math.cos(c.p);c.F=c.f;c.cx=SW/2;c.cy=SH/2+c.oy;
 c.H=DT(c)*c.SP+c.h0;
 const key=G.d+':'+G.r;
 if(c.snap||c.key!==key){c.key=key;c.ca=a-DT(c)*c.CP;c.cb=b;c.snap=0}
 else{const k=1-Math.exp(-10*dt),ka=1-Math.exp(-16*dt);
  c.cb+=(b-c.cb)*Math.min(1,k);c.ca+=((a-DT(c)*c.CP)-c.ca)*Math.min(1,ka)}
 c.cb=cl(c.cb,34,366);
 for(const q of ['SP','CP','F','cx','cy','H','ca','cb','wh'])V3X[q]=c[q];
}
const DT=c=>c.d*(G&&G.r==5?.92:1);
/* écran -> sol (le point cliqué/touché est posé sur le plancher) */
function v3Un(sx,sy){
 const c=V3X,v=(c.cy-sy)/c.F,den=c.SP-v*c.CP;
 if(den<=.02)return null;
 const u=c.H*(c.CP+v*c.SP)/den,dep=u*c.CP+c.H*c.SP;
 if(dep<=8)return null;
 return [cl(c.cb+(sx-c.cx)*dep/c.F,6,394),cl(640-(c.ca+u),6,634)];
}
/* visée : si le doigt est sur un ennemi, on vise cet ennemi */
function v3Pick(sx,sy){
 if(!G||!G.room)return null;const o=G.room;let best=null,bd=52;
 const test=(x,y,h)=>{const p=v3P(x,y,h);if(!p)return;const d=Math.hypot(p[0]-sx,p[1]-sy);if(d<bd){bd=d;best=[x,y]}};
 for(const e of o.e)if(!e.dead&&e.st!='tpout'&&e.st!='tpin')test(e.x,e.y,22);
 if(o.bs&&o.bs.hp>0)test(o.bs.x,o.bs.y,92);   // sprite large : on accepte le clic sur tout le corps
 if(o.ch&&!o.key)test(o.ch.x,o.ch.y,18);
 if(o.pz&&!o.pz.done)for(const s of o.pz.sw)test(s.x,s.y,8);
 return best;
}

/* ---------- textures ---------- */
/* sol : le décor du donjon, transposé dans le repère du monde (x, y) */
function v3FloorT(d){
 if(V3T['f'+d])return V3T['f'+d];
 const src=spr('bgL_'+d,()=>bakeBg(d)),c=mkc(400,640),x=c.getContext('2d');
 /* la bande de mur peinte dans le tableau 2D est retirée : en 3D, les murs
    sont de vrais volumes et cette bande apparaîtrait à plat sur le sol */
 const t=mkc(8,8),tx=t.getContext('2d');tx.drawImage(src,200,120,240,160,0,0,8,8);
 const px=tx.getImageData(0,0,8,8).data;let r=0,g=0,b=0;
 for(let i=0;i<px.length;i+=4){r+=px[i];g+=px[i+1];b+=px[i+2]}
 const n=px.length/4,R0=r/n*.58|0,G0=g/n*.58|0,B0=b/n*.58|0;
 x.fillStyle='rgb('+R0+','+G0+','+B0+')';x.fillRect(0,0,400,640);
 x.save();x.translate(0,640);x.rotate(-Math.PI/2);
 x.drawImage(src,44,44,552,312,44,44,552,312);
 x.restore();
 /* le sol se fond dans l'obscurité au bord proche (la caméra sort de la salle) */
 const gn=x.createLinearGradient(0,540,0,634);
 gn.addColorStop(0,'rgba('+R0+','+G0+','+B0+',0)');gn.addColorStop(.55,'rgba('+R0+','+G0+','+B0+',.55)');gn.addColorStop(1,'rgb('+R0+','+G0+','+B0+')');
 x.fillStyle=gn;x.fillRect(0,540,400,100);
 const gl=x.createLinearGradient(0,0,62,0);gl.addColorStop(0,'rgba(0,0,0,.5)');gl.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gl;x.fillRect(0,0,62,640);
 const gr=x.createLinearGradient(400,0,338,0);gr.addColorStop(0,'rgba(0,0,0,.5)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(338,0,62,640);
 V3T['f'+d]=c;v3Keep('f'+d);return c}
/* mur : pierre appareillée propre à chaque donjon */
function v3WallT(d){
 if(V3T['w'+d])return V3T['w'+d];
 const P=DKN[d].p,c=mkc(1024,256),x=c.getContext('2d'),rd=rng(d*617+41),W=1024,H=256;
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,mx(P[1],-.03));g.addColorStop(.42,mx(P[1],-.33));g.addColorStop(1,mx(P[0],-.02));
 x.fillStyle=g;x.fillRect(0,0,W,H);
 const bw=76,bh=34;
 for(let r=0;r<8;r++){const off=(r&1)*bw*.5;
  for(let i=-1;i<15;i++){const bx=i*bw+off,by=r*bh;if(by>H-24)break;
   x.fillStyle=ra(rd()<.5?P[1]:P[0],.14+rd()*.22);
   x.fillRect(bx+2,by+2,bw-5,bh-5);
   x.fillStyle='rgba(255,255,255,'+(.035+rd()*.045)+')';x.fillRect(bx+2,by+2,bw-5,1.4);
   x.fillStyle='rgba(0,0,0,.30)';x.fillRect(bx+2,by+bh-5,bw-5,1.8)}}
 for(let k=0;k<18;k++){let px=rd()*W,py=rd()*H*.85+6,a=rd()*6.283;
  x.strokeStyle='rgba(0,0,0,'+(.18+rd()*.22)+')';x.lineWidth=1+rd()*1.4;x.beginPath();x.moveTo(px,py);
  for(let q=0;q<4;q++){a+=rd()*.9-.45;px+=Math.cos(a)*(8+rd()*12);py+=Math.sin(a)*(5+rd()*7);x.lineTo(px,py)}x.stroke()}
 x.save();x.globalCompositeOperation='lighter';
 for(let k=0;k<10;k++){const px=rd()*W,py=rd()*H;x.globalAlpha=.05+rd()*.06;x.drawImage(glow(k&1?P[2]:P[3]),px-40,py-40,80,80)}x.restore();
 x.fillStyle=ra(mx(P[0],-.4),.5);x.fillRect(0,H-26,W,26);
 /* ombrage vertical cuit une fois pour toutes : lumière en haut, base sombre */
 const vg=x.createLinearGradient(0,0,0,H);vg.addColorStop(0,'rgba(255,240,214,.10)');vg.addColorStop(.35,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.34)');
 x.fillStyle=vg;x.fillRect(0,0,W,H);
 x.fillStyle=ra(mx(P[2],-.1),.16);x.fillRect(0,9,W,3);
 x.fillStyle='rgba(255,255,255,.05)';x.fillRect(0,0,W,2);
 V3T['w'+d]=c;v3Keep('w'+d);return c}

/* ---------- sol + calque monde ---------- */
function v3Warp(src){
 const c=V3X,F=c.F,cx=c.cx,cy=c.cy,SP=c.SP,CP=c.CP,H=c.H,ca=c.ca,cb=c.cb;
 X.save();X.imageSmoothingEnabled=true;
 for(let y=-3,bw=3;y<SH;y+=bw){
  bw=y>SH*.60?6:(y>SH*.36?4:3);
  const v0=(cy-y)/F,v1=(cy-y-bw)/F,d0=SP-v0*CP,d1=SP-v1*CP;
  if(d0<=.015||d1<=.015)continue;
  const u0=H*(CP+v0*SP)/d0,u1=H*(CP+v1*SP)/d1;
  if(u1>=u0)continue;
  const aT=ca+u0,dep=u0*CP+H*SP;
  if(dep<=8)continue;
  let sy0=640-aT,sh=Math.max(.35,u0-u1);
  if(sy0>=640||sy0+sh<=0)continue;
  let ss0=sy0,ss1=sy0+sh;
  if(ss0<0)ss0=0;if(ss1>640)ss1=640;
  if(ss1<=ss0)continue;
  const b0=cb+(0-cx)*dep/F,b1=cb+(SW-cx)*dep/F;
  let x0=0,x1=SW;
  if(b0<0){x0=cx-cb*F/dep;if(x0>SW)continue}
  if(b1>400){x1=cx+(400-cb)*F/dep;if(x1<0)continue}
  if(x1<=x0)continue;
  const s0=Math.max(0,b0),s1=Math.min(400,b1);
  if(s1<=s0)continue;
  X.drawImage(src,s0,ss0,s1-s0,ss1-ss0,x0,y,x1-x0,bw+.7);
 }
 X.restore()}

function v3Build(){
 SCX.setTransform(1,0,0,1,0,0);SCX.globalAlpha=1;SCX.globalCompositeOperation='source-over';
 SCX.clearRect(0,0,400,640);
 SCX.drawImage(v3FloorT(G.d),0,0);
 const old=X,of=V3F;X=SCX;V3F=1;
 try{
  const o=G.room,P=v3PalRoom();
  /* cercle rituel de l'arène */
  if(G.r==5){SCX.save();SCX.globalCompositeOperation='lighter';
   const R0=(a)=>{SCX.strokeStyle=ra(P.P[2],a.r);SCX.lineWidth=a.w;SCX.beginPath();SCX.arc(200,(o.bs?o.bs.y:200),a.R,0,6.283);SCX.stroke()};
   R0({R:152,a:.10,w:3});R0({R:126,a:.07,w:1.5});
   for(let j=0;j<12;j++){const an=j*.5236+G.t*.05;SCX.globalAlpha=.5;SCX.drawImage(glow(P.P[2]),200+Math.cos(an)*152-9,(o.bs?o.bs.y:200)+Math.sin(an)*152-9,18,18)}
   SCX.globalAlpha=1;SCX.restore()}
  if(G.r===6){SCX.save();SCX.globalCompositeOperation='lighter';
   for(let k=0;k<16;k++){const an=k*1.9,rr=60+((k*53)%210),x=200+Math.cos(an)*rr,y=200+Math.sin(an)*rr*.85;
    SCX.globalAlpha=.10+.06*Math.sin(G.t*1.3+k);SCX.drawImage(glow('#ffb070'),x-16,y-16,32,32)}
   SCX.restore()}
  if(G.r===7){SCX.save();SCX.globalCompositeOperation='lighter';SCX.strokeStyle='rgba(190,150,255,.22)';SCX.lineWidth=2;
   for(let j=0;j<3;j++){SCX.beginPath();SCX.arc(200,200,120+j*46+G.t*8,0,7);SCX.stroke()}SCX.restore()}
  drawPz();
  v3FlatEx();
  dust();
  v3Shadows();
 }finally{X=old;V3F=of}
}

/* ---------- parties plates de l'exploration (projection exacte) ---------- */
function v3FlatEx(){
 const o=G.room;if(!o)return;
 if(o.tz)exTimeDraw(o.tz);
 if(G.ex&&G.ex.kind==='ambush')exAmbushMark(o);
 if(G.rew&&o.tz)exRewindFx(o.tz);
 if(G.ex&&G.ex.kind==='collapse')exGravel(o);
}
function exGravel(e){for(const r of e.rocks)if(r.hit&&r.t<1.01){X.save();X.globalAlpha=cl(1-r.t/.6,0,1)*.5;X.fillStyle='#4a3c30';
 X.beginPath();X.ellipse(r.x,r.y,15,11,0,0,7);X.fill();X.restore()}}

function v3Shadows(){
 const o=G.room,p=G.p,im=spr('shadow',gShadow);
 X.save();
 const blob=(x,y,rx,ry,al)=>{X.globalAlpha=al*1.4;X.drawImage(im,x-rx,y-ry,rx*2,ry*2)};
 blob(p.x,p.y,22,15,.42);
 for(const e of o.e)if(!e.dead)blob(e.x,e.y,e.k=='pr'?26:20,e.k=='pr'?17:13,.34);
 if(o.bs&&o.bs.hp>0)blob(o.bs.x,o.bs.y,62,40,.36);
 if(o.ch)blob(o.ch.x,o.ch.y,24,15,.34);
 if(o.mk)blob(o.mk.x,o.mk.y,30,18,.3);
 if(o.npc)blob(o.npc.x,o.npc.y,17,11,.32);
 if(o.camp)blob(o.camp.x,o.camp.y,20,13,.3);
 if(o.rch)blob(o.rch.x,o.rch.y,22,14,.3);
 if(o.frag)blob(o.frag.x,o.frag.y,12,8,.22);
 if(o.rest){for(const q of [o.rest.fire,o.rest.anvil,o.rest.gate])blob(q.x,q.y,26,16,.32)}
 if(o.wall)blob(o.wall.x,o.wall.y,20,13,.3);
 if(o.tch)blob(o.tch.x,o.tch.y,22,14,.3);
 if(o.port)blob(o.port.x,o.port.y,20,12,.3);
 X.restore();
}

/* ---------- murs ---------- */
function v3Quad(a,b,c,d){X.beginPath();X.moveTo(a[0],a[1]);X.lineTo(b[0],b[1]);X.lineTo(c[0],c[1]);X.lineTo(d[0],d[1]);X.closePath()}
function v3Ceil(){
 const h=V3X.wh-1,P=v3PalRoom();
 /* mur du fond (a=602) = bord lointain de la voûte ; a2 = repère proche toujours
    devant la caméra, pour prolonger les arêtes latérales jusqu'en haut de l'écran */
 const a2=Math.min(560,Math.max(V3X.ca+70,420));
 const A=v3Proj(602,h,22),B=v3Proj(602,h,378),C=v3Proj(a2,h,22),D=v3Proj(a2,h,378);
 if(!A||!B||!C||!D)return;
 const up=(p,q)=>{const dy=q[1]-p[1];if(Math.abs(dy)<.01)return [p[0],-14];const t=(-14-p[1])/dy;return [p[0]+(q[0]-p[0])*t,-14]};
 const L=up(A,C),R=up(B,D);
 X.save();
 X.beginPath();X.moveTo(A[0],A[1]);X.lineTo(B[0],B[1]);X.lineTo(R[0],R[1]);X.lineTo(L[0],L[1]);X.closePath();
 const g=X.createLinearGradient(0,-14,0,B[1]+4);
 g.addColorStop(0,'#060409');g.addColorStop(.6,mx(P.P[0],-.16));g.addColorStop(1,mx(P.P[1],-.24));
 X.fillStyle=g;X.fill();
 /* nervures vers le fond */
 X.strokeStyle='rgba(255,235,200,.045)';X.lineWidth=1;
 for(const b of [90,150,250,310]){const l=v3Proj(a2,h-2,b);if(l){X.beginPath();X.moveTo(l[0],l[1]);X.lineTo(A[0]+(b-22)/356*(B[0]-A[0]),A[1]);X.stroke()}}
 X.restore();
}
function v3WallSeg(a0,a1,b,tex,shade){
 const q0=v3Proj(a0,0,b),q1=v3Proj(a1,0,b),q2=v3Proj(a1,V3X.wh,b),q3=v3Proj(a0,V3X.wh,b);
 if(!q0||!q1||!q2||!q3)return;
 const xl=Math.min(q0[0],q1[0],q2[0],q3[0]),xr=Math.max(q0[0],q1[0],q2[0],q3[0]);
 if(xr<-8||xl>SW+8)return;
 X.save();v3Quad(q0,q1,q2,q3);X.clip();
 /* on couvre toute l'emprise du quad (pas seulement la moyenne) pour
    qu'aucun triangle de fond n'apparaisse sous la texture */
 const yt=Math.min(q2[1],q3[1])-3,yb=Math.max(q0[1],q1[1])+3;
 if(yb>yt+.5){
  const u0=(a0-38)/564*1024,u1=(a1-38)/564*1024;
  X.drawImage(tex,Math.min(u0,u1),0,Math.abs(u1-u0)+1,256,xl-1,yt,xr-xl+2,yb-yt);
  /* l'ombrage vertical est cuit dans la texture : ici seulement la variation par segment */
  X.fillStyle='rgba(0,0,0,'+(shade*.6)+')';X.fillRect(xl,yt,xr-xl,yb-yt);
 }
 X.restore();
}
function v3Walls(){
 const P=v3PalRoom(),tex=v3WallT(G.d);
 /* mur du fond */
 const f0=v3Proj(602,0,22),f1=v3Proj(602,0,378),f2=v3Proj(602,V3X.wh,378),f3=v3Proj(602,V3X.wh,22);
 if(f0&&f1&&f2&&f3){
  X.save();v3Quad(f0,f1,f2,f3);X.clip();
  const yt=Math.min(f2[1],f3[1]),yb=Math.max(f0[1],f1[1]);
  X.drawImage(tex,0,0,1024,256,Math.min(f0[0],f3[0]),yt,Math.abs(f1[0]-f0[0]),yb-yt);
  const g=X.createLinearGradient(0,yt,0,yb);g.addColorStop(0,'rgba(255,240,214,.12)');g.addColorStop(.4,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.4)');
  X.fillStyle=g;X.fillRect(Math.min(f0[0],f3[0])-2,yt-2,Math.abs(f1[0]-f0[0])+4,yb-yt+4);
  X.restore();
  if(G.r<5)v3Door(f0,f1,f2,f3);
 }
 /* voûte : ferme le haut de la salle au-dessus des murs */
 v3Ceil();
 /* murs latéraux : segments du fond vers l'avant */
 const N=16;
 for(let k=0;k<N;k++){
  const a0=38+564*k/N,a1=38+564*(k+1)/N;
  const sh=(1-k/N)*.16;
  v3WallSeg(a0,a1,22,tex,.10+sh);
  v3WallSeg(a0,a1,378,tex,.20+sh);
 }
 /* plinthe lumineuse au pied des murs */
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.18;
 for(let k=0;k<8;k++){const a=80+66*k;
  for(const b of[27,373]){const q=v3Proj(a,4,b);if(q)X.drawImage(glow(P.P[3]),q[0]-30*q[2],q[1]-7*q[2],60*q[2],14*q[2])}}
 X.restore();
}

/* porte au fond */
function v3Door(f0,f1,f2,f3){
 const P=v3PalRoom(),op=G.doorOpen,col=P.door;
 const x0=v3P(150,38,0),x1=v3P(250,38,0),x2=v3P(250,38,124),x3=v3P(150,38,124);
 if(!x0||!x1||!x2||!x3)return;
 const w=x1[0]-x0[0],h=x0[1]-x3[1],cx=(x0[0]+x1[0])/2;
 X.save();
 /* encadrement */
 const g=X.createLinearGradient(0,x3[1],0,x0[1]);
 g.addColorStop(0,mx(P.P[2],-.2));g.addColorStop(.5,mx(P.P[1],.05));g.addColorStop(1,mx(P.P[0],-.1));
 X.fillStyle=g;X.strokeStyle='rgba(6,4,10,.85)';X.lineWidth=2;
 X.beginPath();
 X.moveTo(cx-w*.62,x0[1]+2);X.lineTo(cx-w*.62,x3[1]+h*.28);
 X.quadraticCurveTo(cx-w*.56,x3[1]-h*.06,cx,x3[1]-h*.10);
 X.quadraticCurveTo(cx+w*.56,x3[1]-h*.06,cx+w*.62,x3[1]+h*.28);
 X.lineTo(cx+w*.62,x0[1]+2);X.closePath();X.fill();X.stroke();
 /* ouverture */
 const g2=X.createLinearGradient(0,x3[1],0,x0[1]);
 g2.addColorStop(0,op?ra(col,.55):'#0a0610');g2.addColorStop(1,'#050308');
 X.fillStyle=g2;
 X.beginPath();
 X.moveTo(cx-w*.5,x0[1]);X.lineTo(cx-w*.5,x3[1]+h*.26);
 X.quadraticCurveTo(cx-w*.44,x3[1],cx,x3[1]);
 X.quadraticCurveTo(cx+w*.44,x3[1],cx+w*.5,x3[1]+h*.26);
 X.lineTo(cx+w*.5,x0[1]);X.closePath();X.fill();
 /* battants + lueur */
 X.strokeStyle=ra(op?'#ffe6b0':'#8a2a20',.5);X.lineWidth=1.2;
 X.beginPath();X.moveTo(cx,x3[1]+h*.04);X.lineTo(cx,x0[1]);X.stroke();
 X.globalCompositeOperation='lighter';
 X.globalAlpha=.35+.15*Math.sin(G.t*2.4);
 X.drawImage(glow(col),cx-w*.55,x3[1]-h*.2,w*1.1,h*1.1);
 X.globalAlpha=1;X.restore();
 /* seuil lumineux au sol */
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.3+.14*Math.sin(G.t*1.7);
 const s=v3P(200,44,0);if(s){const r=70*s[2];X.drawImage(glow(col),s[0]-r,s[1]-r*.5,r*2,r)}
 X.restore();
}

/* ---------- piliers, torches, cristaux ---------- */
function v3Box(x0,x1,y0,y1,h,cf,cs,ct){
 const A=[x0,y0,0],B=[x1,y0,0],Cc=[x1,y0,h],D=[x0,y0,h];
 const p0=v3P(x0,y0,0),p1=v3P(x1,y0,0),p2=v3P(x1,y0,h),p3=v3P(x0,y0,h);
 if(!p0||!p1||!p2||!p3)return;
 /* face latérale intérieure */
 const sx=x0>200?x0:x1;
 const s0=v3P(sx,y0,0),s1=v3P(sx,y1,0),s2=v3P(sx,y1,h),s3=v3P(sx,y0,h);
 if(s0&&s1&&s2&&s3){X.fillStyle=cs;v3Quad(s0,s1,s2,s3);X.fill()}
 /* dessus */
 const t0=v3P(x0,y0,h),t1=v3P(x1,y0,h),t2=v3P(x1,y1,h),t3=v3P(x0,y1,h);
 if(t0&&t1&&t2&&t3){X.fillStyle=ct;v3Quad(t0,t1,t2,t3);X.fill()}
 X.fillStyle=cf;v3Quad(p0,p1,p2,p3);X.fill();
 X.strokeStyle='rgba(6,4,10,.5)';X.lineWidth=1;X.stroke();
}
function v3Pillar(x,y,w,h){
 const P=v3PalRoom(),fw=w||26,fh=h||V3X.wh;
 v3Box(x-fw/2,x+fw/2,y-fw/2,y+fw/2,fh,mx(P.P[1],-.10),mx(P.P[1],-.42),mx(P.P[2],-.05));
 v3Box(x-fw*.62,x+fw*.62,y-fw*.62,y+fw*.62,fh*.88,mx(P.P[1],.02),mx(P.P[1],-.35),mx(P.P[2],.05));
 v3Box(x-fw*.72,x+fw*.72,y-fw*.72,y+fw*.72,12,mx(P.P[1],-.2),mx(P.P[1],-.5),mx(P.P[1],-.02));
 /* liseré doré */
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.14;
 const g=v3P(x,y,10);if(g)X.drawImage(glow(P.P[3]),g[0]-30*g[2],g[1]-8*g[2],60*g[2],16*g[2]);
 X.restore();
}
function v3Torch(x,y,h){
 const P=v3PalRoom(),q=v3P(x,y,h);if(!q)return;
 const k=q[2],f=.82+.18*Math.sin(G.t*9+x*.3+y);
 X.save();
 /* support */
 X.strokeStyle='#14100e';X.lineWidth=3*k;X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(q[0],q[1]+14*k);X.stroke();
 X.globalCompositeOperation='lighter';
 const kg=Math.min(1.3,k);X.globalAlpha=.44*f;X.drawImage(glow(P.glow),q[0]-32*kg,q[1]-32*kg,64*kg,64*kg);
 X.globalAlpha=.9*f;
 X.fillStyle=P.glow;X.beginPath();X.moveTo(q[0]-5*k,q[1]+2*k);X.quadraticCurveTo(q[0]-7*k,q[1]-10*k,q[0],q[1]-16*k);X.quadraticCurveTo(q[0]+7*k,q[1]-9*k,q[0]+5*k,q[1]+2*k);X.fill();
 X.fillStyle='#fff3c0';X.beginPath();X.moveTo(q[0]-2.4*k,q[1]);X.quadraticCurveTo(q[0]-3*k,q[1]-7*k,q[0],q[1]-10*k);X.quadraticCurveTo(q[0]+3*k,q[1]-6*k,q[0]+2.4*k,q[1]);X.fill();
 X.restore();
}
function v3Props(){
 const P=v3PalRoom(),wh=V3X.wh;
 /* piliers le long des murs */
 for(const y of [112,300]){v3Pillar(46,y,19);v3Pillar(354,y,19)}
 /* torches */
 for(const y of [190,390]){v3Torch(28,y,104);v3Torch(372,y,104)}
 /* cristaux / orbes flottants selon le thème */
 const pr=(DKN[G.d].pr||[]).join(' '),colo=P.P[2];
 let kind='gem';
 if(/crystal|shard|clockshard|riftgem|glass/.test(pr))kind='gem';
 else if(/furnace|heart|void|eye|coin/.test(pr))kind='orb';
 else if(/tree|deadtree|rosebush/.test(pr))kind='gem';
 for(const [x,y,h,s] of [[70,150,96,1],[330,150,96,1],[70,450,110,.8],[330,450,110,.8]]){
  const q=v3P(x,y,h);if(!q)continue;
  const k=q[2]*s,bob=Math.sin(G.t*.9+x*.02)*5*k;
  X.save();
  X.globalCompositeOperation='lighter';X.globalAlpha=.22;
  X.drawImage(glow(colo),q[0]-40*k,q[1]-40*k+bob,80*k,80*k);
  X.globalCompositeOperation='source-over';X.globalAlpha=.92;
  X.translate(q[0],q[1]+bob);X.rotate(G.t*.4+x);
  X.strokeStyle=ra(mx(colo,-.55),.9);X.lineWidth=1.2*k;
  if(kind=='orb'){
   const g=X.createRadialGradient(-2*k,-2*k,1*k,0,0,11*k);g.addColorStop(0,'#fff');g.addColorStop(.45,colo);g.addColorStop(1,ra(colo,0));
   X.fillStyle=g;X.beginPath();X.arc(0,0,11*k,0,7);X.fill();
  }else{
   X.fillStyle=ra(colo,.82);X.beginPath();X.moveTo(0,-15*k);X.lineTo(9*k,0);X.lineTo(0,15*k);X.lineTo(-9*k,0);X.closePath();X.fill();
   X.fillStyle='rgba(255,255,255,.55)';X.beginPath();X.moveTo(0,-15*k);X.lineTo(4*k,0);X.lineTo(0,15*k);X.lineTo(-1.5*k,0);X.closePath();X.fill();
  }
  X.restore();
 }
 /* chaînes qui pendent au fond */
 X.save();X.strokeStyle='rgba(10,8,14,.55)';X.lineWidth=1.5;
 for(const x of [96,150,250,304]){const q=v3P(x,60,wh-8),r=v3P(x,60,wh-58);if(q&&r){X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(r[0],r[1]);X.stroke()}}
 X.restore();
}

/* ---------- acteurs (billboards) ---------- */
function v3At(ax,ay,foot,fn,rot,minK){
 const p=v3P(ax,ay,foot||0);if(!p)return;
 const k=Math.max(p[2],minK||0);
 X.save();X.translate(p[0],p[1]);X.scale(k,k);X.rotate(rot==null?Math.PI/2:rot);X.translate(-ax,-ay);fn();X.restore()}
function v3Actors(){
 const o=G.room,p=G.p,L=[];
 if(o.ch)L.push({y:o.ch.y,f:()=>v3At(o.ch.x,o.ch.y,22,()=>up(o.ch.x,o.ch.y,()=>chest(0,0,o.key,G.t-(o.ct0||0))))});
 if(o.mk)L.push({y:o.mk.y,f:()=>v3At(o.mk.x,o.mk.y,18,()=>up(o.mk.x,o.mk.y,stall))});
 for(const e of o.e)if(e.st!='death'||e.stT<.5)L.push({y:e.y,f:()=>v3At(e.x,e.y,26,()=>drawMob(e,p),null,.74)});
 if(o.bs&&(o.bs.hp>0||G.ts>0))L.push({y:o.bs.y,f:()=>v3Boss(o.bs)});
 v3ExActors(L);
 L.push({y:p.y,f:()=>{
  v3Ghosts(p,1);
  v3At(p.x,p.y,24,()=>up(p.x,p.y,()=>heroDraw(X,p.h,0,24,1.22,p.inv>0&&Math.floor(G.t*20)%2?.45:1)));
  if(p.at>0)v3Swing(p);
 }});
 L.sort((u,v)=>u.y-v.y);
 for(const q of L)q.f();
}
function v3Ghosts(p,ia){
 const L=G.gh=G.gh||[];
 if(p.dash>0&&(!L.length||G.t-L[L.length-1].t0>.032))L.push({x:p.x,y:p.y,t0:G.t,h:Object.assign({},p.h)});
 for(let i=0;i<L.length;i++){const g=L[i],age=G.t-g.t0;
  if(age>.28){L.splice(i--,1);continue}
  const al=(ia==null?1:ia)*.38*(1-age/.28);
  v3At(g.x,g.y,24,()=>up(g.x,g.y,()=>heroDraw(X,g.h,0,24,1.22,al)));
 }
}
/* traînée d'épée : le croissant 2D, orienté selon la visée projetée */
function v3Swing(p){
 const q=v3P(p.x,p.y,26),f=v3P(p.x+p.fx*40,p.y+p.fy*40,26);
 if(!q||!f)return;
 const k=q[2],a0=Math.atan2(f[1]-q[1],f[0]-q[0]),u=1-p.at/.2,w=IT(S.eq.w),col=(w&&typeof RC!='undefined'&&RC[w.r])||'#8cf';
 const head=a0-.95+1.9*u,tail=Math.max(a0-.95,head-1.5),R0=58*k,N=14;
 X.save();X.globalCompositeOperation='lighter';X.lineJoin='round';
 for(let L=0;L<3;L++){const rr=R0*(1+L*.05),wd=(L?6:19)*k;
  X.beginPath();
  for(let i=0;i<=N;i++){const t=i/N,an=tail+(head-tail)*t;X.lineTo(q[0]+Math.cos(an)*(rr+4*k*t),q[1]+Math.sin(an)*(rr+4*k*t))}
  for(let i=N;i>=0;i--){const t=i/N,an=tail+(head-tail)*t,r=rr+4*k*t-Math.pow(t,1.4)*wd;X.lineTo(q[0]+Math.cos(an)*r,q[1]+Math.sin(an)*r)}
  X.closePath();
  const g=X.createRadialGradient(q[0],q[1],40*k,q[0],q[1],78*k);
  g.addColorStop(0,ra(col,0));g.addColorStop(.5,ra(col,L==2?.35:L?.55:.75));g.addColorStop(1,L?'rgba(255,255,255,.95)':ra(col,.2));
  X.fillStyle=g;X.shadowColor=col;X.shadowBlur=L==2?2:(L?8:20);X.globalAlpha=L==2?.5:1;X.fill()}
 X.globalAlpha=1;X.shadowBlur=0;X.restore();
}
function v3Boss(b){
 const pr=v3P(b.x,b.y,0);if(!pr)return;
 const z=G.d==20?190:150,k=pr[2];
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.42+.1*Math.sin(G.t*3);
 X.drawImage(glow(b.st=='wind'?'#ff4a3a':b.col),pr[0]-z*k,pr[1]-z*k,z*2*k,z*2*k);X.restore();
 /* télégraphes au sol */
 v3Telegraph(b);
 v3At(b.x,b.y,52,()=>drawBoss(b));
}
function v3Ring(cx,cy,r,col,a,w){
 X.save();X.globalCompositeOperation='lighter';X.strokeStyle=ra(col,a);X.lineWidth=w;
 X.beginPath();
 for(let j=0;j<=32;j++){const an=j/32*6.283,q=v3P(cx+Math.cos(an)*r,cy+Math.sin(an)*r,1);if(!q)continue;j?X.lineTo(q[0],q[1]):X.moveTo(q[0],q[1])}
 X.stroke();X.restore()}
function v3Telegraph(b){
 const kw=b.st=='wind'?cl(b.stT/(b.wl||.5),0,1):0,dead=b.hp<=0;
 if(kw>0&&b.pend&&!dead){
  const kd=b.pend[1];
  if(kd=='ring')v3Ring(b.x,b.y,40+kw*120,'#ff6028',.16+.42*kw,2.4);
  else if(kd=='fan'){
   const an=Math.atan2(G.p.y-b.y,G.p.x-b.x);
   for(const s of[-.3,0,.3]){const q=v3P(b.x,b.y,0),r=v3P(b.x+Math.cos(an+s)*200,b.y+Math.sin(an+s)*200,0);
    if(q&&r){X.save();X.globalCompositeOperation='lighter';X.strokeStyle='rgba(255,70,40,'+(.12+.35*kw)+')';X.lineWidth=2;X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(r[0],r[1]);X.stroke();X.restore()}}
  }else if(kd=='charge'){
   const q=v3P(b.x,b.y,0),r=v3P(G.p.x,G.p.y,0);
   if(q&&r){X.save();X.globalCompositeOperation='lighter';X.strokeStyle='rgba(255,60,40,.5)';X.setLineDash([8,6]);X.lineWidth=2;X.beginPath();X.moveTo(q[0],q[1]);X.lineTo(r[0],r[1]);X.stroke();X.setLineDash([]);X.restore()}
  }
  /* mêmes particules d'annonce qu'en 2D : la préparation se lit aussi bien qu'à plat */
  X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.4+.5*kw;
  for(let i=0;i<10;i++){const an=G.t*2+i*.628,rr=(1-kw)*80+14,q=v3P(b.x+Math.cos(an)*rr,b.y+Math.sin(an)*rr,26+34*(1-kw));
   if(q)X.drawImage(glow(b.col),q[0]-6*q[2],q[1]-6*q[2],12*q[2],12*q[2])}
  X.restore();
 }
 if(b.an&&b.an.rings)for(const r of b.an.rings)if(r.t>=0)v3Ring(b.x,b.y,r.t*320,'#ffebc8',.7*(1-r.t/.8),5*(1-r.t/.8)+1);
}
function v3ExActors(L){
 const o=G.room;if(!o)return;
 if(o.wall&&!o.wall.broken)L.push({y:o.wall.y,f:()=>v3At(o.wall.x,o.wall.y,32,()=>exWallDraw(o.wall))});
 if(o.port)L.push({y:o.port.y,f:()=>v3Portal(o.port.x,o.port.y,G.r===7?'#ffe08a':'#c9a6ff')});
 if(o.tch)L.push({y:o.tch.y,f:()=>v3At(o.tch.x,o.tch.y,22,()=>exChestAt(o.tch,'#9fe8ff'))});
 if(o.rch)L.push({y:o.rch.y,f:()=>v3At(o.rch.x,o.rch.y,22,()=>exChestAt(o.rch,'#ffd24a'))});
 if(o.camp)L.push({y:o.camp.y,f:()=>v3Fire(o.camp.x,o.camp.y,.8)});
 if(o.npc&&G.r!==6)L.push({y:o.npc.y,f:()=>v3At(o.npc.x,o.npc.y,22,()=>exNpcDraw(o.npc))});
 if(o.frag&&!o.frag.taken)L.push({y:o.frag.y,f:()=>v3At(o.frag.x,o.frag.y,44,()=>exFragDraw(o.frag))});
 if(o.rest){
  L.push({y:o.rest.fire.y,f:()=>v3Fire(o.rest.fire.x,o.rest.fire.y,1.15)});
  L.push({y:o.rest.anvil.y,f:()=>v3Anvil(o.rest.anvil.x,o.rest.anvil.y)});
  L.push({y:o.rest.gate.y,f:()=>v3Gate(o.rest.gate.x,o.rest.gate.y)});
  L.push({y:o.rest.fire.y-1,f:()=>{v3Label(o.rest.fire.x,o.rest.fire.y,58,'Feu de camp');v3Label(o.rest.anvil.x,o.rest.anvil.y,52,'Forge');v3Label(o.rest.gate.x,o.rest.gate.y,64,'Sortie')}});
  if(o.rest.npc)L.push({y:o.rest.npc.y,f:()=>v3At(o.rest.npc.x,o.rest.npc.y,24,()=>exNpcDraw({x:o.rest.npc.x,y:o.rest.npc.y,t:G.t,kind:o.rest.npc.veilleur?'veilleur':'sibylle',sc:1.35}))});
 }
 if(G.ex&&G.ex.kind==='collapse')for(const r of G.ex.rocks)if(!r.hit)L.push({y:r.y,f:()=>v3Rock(r)});
}
function v3Rock(r){
 const u=cl(r.t/.72,0,1),q=v3P(r.x,r.y,160*(1-u*u));if(!q)return;
 const k=q[2];
 X.save();X.translate(q[0],q[1]);X.scale(k,k);X.rotate(u*1.2);
 X.fillStyle='#6a5a48';X.strokeStyle='#241c18';X.lineWidth=2;
 X.beginPath();X.moveTo(-15,-10);X.lineTo(10,-14);X.lineTo(16,4);X.lineTo(2,13);X.lineTo(-13,6);X.closePath();X.fill();X.stroke();X.restore();
}
function v3Fire(x,y,s){
 const P=v3PalRoom(),q=v3P(x,y,10);if(!q)return;
 const k=q[2]*s,f=.85+.15*Math.sin(G.t*9+x);
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.55*f;
 X.drawImage(glow('#ff9a3a'),q[0]-46*k,q[1]-40*k,92*k,92*k);
 X.globalAlpha=.9;
 for(let j=0;j<5;j++){const hh=(26+9*Math.sin(G.t*7+j*1.7))*k,bx=(j-2)*6*k;
  X.fillStyle=j%2?'rgba(255,140,40,.85)':'rgba(255,214,110,.92)';
  X.beginPath();X.moveTo(q[0]+bx-5*k,q[1]+2*k);X.quadraticCurveTo(q[0]+bx-7*k,q[1]-hh*.5,q[0]+bx+1*k,q[1]-hh);
  X.quadraticCurveTo(q[0]+bx+8*k,q[1]-hh*.45,q[0]+bx+6*k,q[1]+2*k);X.fill()}
 X.restore();
 /* cercle de pierres */
 X.save();X.fillStyle='#2a2420';
 for(let j=0;j<9;j++){const an=j*.698,q2=v3P(x+Math.cos(an)*22,y+Math.sin(an)*15,2);if(q2){X.beginPath();X.arc(q2[0],q2[1],4.4*q2[2],0,7);X.fill();X.strokeStyle='#14100e';X.lineWidth=1;X.stroke()}}
 X.restore();
}
function v3Anvil(x,y){
 const P=v3PalRoom(),q=v3P(x,y,0);if(!q)return;
 v3Box(x-11,x+11,y-7,y+7,13,'#3a3644','#1d1a24','#4e4a5a');
 v3Box(x-18,x+18,y-6,y+6,6,'#524c60','#2a2632','#6a6478');
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.3+.12*Math.sin(G.t*3);
 if(q)X.drawImage(glow('#ff8a3a'),q[0]-34*q[2],q[1]-30*q[2],68*q[2],56*q[2]);X.restore();
}
function v3Gate(x,y){
 const P=v3PalRoom(),q=v3P(x,y,0);if(!q)return;
 const k=q[2],L0=v3P(x-25,y,0),R0=v3P(x+25,y,0),L1=v3P(x-25,y,64),R1=v3P(x+25,y,64),T0=v3P(x-25,y,84),T1=v3P(x+25,y,84);
 if(!L0||!R0||!L1||!R1||!T0||!T1)return;
 X.save();
 X.fillStyle=ra('#2a2038',.85);
 X.beginPath();X.moveTo(L0[0],L0[1]);X.lineTo(L1[0],L1[1]);X.quadraticCurveTo((T0[0]+T1[0])/2,(T0[1]+T1[1])/2-14*k,R1[0],R1[1]);X.lineTo(R0[0],R0[1]);X.closePath();X.fill();
 X.strokeStyle='#e8c872';X.lineWidth=2.2;X.stroke();
 X.globalCompositeOperation='lighter';X.globalAlpha=.3+.16*Math.sin(G.t*2.4);
 const g=X.createLinearGradient(0,L1[1],0,L0[1]);g.addColorStop(0,'rgba(255,230,160,.55)');g.addColorStop(1,'rgba(255,230,160,.04)');
 X.fillStyle=g;X.beginPath();X.moveTo(L0[0],L0[1]);X.lineTo(L1[0],L1[1]);X.quadraticCurveTo((T0[0]+T1[0])/2,(T0[1]+T1[1])/2-10*k,R1[0],R1[1]);X.lineTo(R0[0],R0[1]);X.closePath();X.fill();
 X.drawImage(glow('#ffe08a'),q[0]-44*k,q[1]-52*k,88*k,88*k);
 X.restore();
}
function v3Portal(x,y,col){
 const q=v3P(x,y,12);if(!q)return;const k=q[2];
 X.save();X.globalCompositeOperation='lighter';
 const a=.5+.3*Math.sin(G.t*3),r=(18+3*Math.sin(G.t*2))*k;
 X.globalAlpha=a;X.drawImage(glow(col),q[0]-40*k,q[1]-40*k,80*k,80*k);
 X.strokeStyle=ra(col,a);X.lineWidth=3*k;X.beginPath();X.arc(q[0],q[1],r,0,7);X.stroke();
 X.strokeStyle=ra(col,a*.6);X.lineWidth=1.5*k;X.beginPath();X.arc(q[0],q[1],r+7*k,0,7);X.stroke();
 for(let j=0;j<5;j++){const an=j*1.256+G.t*(1+j*.1);X.globalAlpha=a;X.drawImage(glow('#fff'),q[0]+Math.cos(an)*r-3*k,q[1]+Math.sin(an)*r-3*k,6*k,6*k)}
 X.restore();
}
function v3Label(x,y,h,t){
 const q=v3P(x,y,h);if(!q)return;const k=cl(q[2]*1.1,.7,1.6);
 X.save();X.translate(q[0],q[1]);X.scale(k,k);X.font='10px Palatino,Georgia,serif';X.textAlign='center';
 const w=X.measureText(t).width+14;
 X.globalAlpha=.8;X.fillStyle='#0b0712';X.fillRect(-w/2,-10,w,15);X.strokeStyle='rgba(232,200,114,.5)';X.lineWidth=1;X.strokeRect(-w/2,-10,w,15);
 X.fillStyle='#f1e6c8';X.fillText(t,0,1);X.restore();
}

/* ---------- projectiles, particules, effets ---------- */
function v3Bolts(){
 const o=G.room;
 X.save();X.globalCompositeOperation='lighter';
 for(const q of o.b){if(q.dl>0||(q.k=='m'&&q.t<0))continue;
  const p=v3P(q.x,q.y,18);if(!p)continue;const z=(q.k=='m'?10+q.t*22:20)*p[2];
  X.globalAlpha=q.k=='m'?.5+.5*Math.sin(q.t*14):1;
  X.drawImage(glow(q.c),p[0]-z/2,p[1]-z/2,z,z)}
 for(const q of o.pb){const p=v3P(q.x,q.y,20);if(!p)continue;const k=p[2];
  X.globalAlpha=1;X.drawImage(glow('#7fd8ff'),p[0]-22*k,p[1]-22*k,44*k,44*k);
  X.globalAlpha=.9;X.drawImage(glow('#ffffff'),p[0]-9*k,p[1]-9*k,18*k,18*k);
  const a=q.t*14;for(let j=0;j<3;j++){X.globalAlpha=.7;X.drawImage(glow('#cfeeff'),p[0]+Math.cos(a+j*2.1)*10*k-4*k,p[1]+Math.sin(a+j*2.1)*10*k-4*k,8*k,8*k)}}
 X.restore();
}
function v3Parts(){
 if(!G.pt.length)return;
 X.save();X.globalCompositeOperation='lighter';X.lineCap='round';
 for(const q of G.pt){
  const p=v3P(q.x,q.y,16);if(!p)continue;
  const sp=Math.hypot(q.vx,q.vy)||1,al=cl(q.l*1.6,0,1),n=Math.min(11,sp*.04),k=p[2];
  X.globalAlpha=al;X.drawImage(glow(q.c),p[0]-6*k,p[1]-6*k,12*k,12*k);
  if(n>2.2){const r=v3P(q.x-q.vx/sp*n*2,q.y-q.vy/sp*n*2,16);
   if(r){X.strokeStyle=q.c;X.lineWidth=1.5*k;X.beginPath();X.moveTo(p[0],p[1]);X.lineTo(r[0],r[1]);X.stroke()}}
 }
 X.restore();X.globalAlpha=1;
}
function v3Fx(){
 const L=G.rf;if(!L||!L.length)return;
 X.save();X.globalCompositeOperation='lighter';
 for(let i=L.length-1;i>=0;i--){const f=L[i],age=G.t-f.t0;if(age<0)continue;
  if(f.k=='ring'){const T=f.big?.4:.26;if(age>T){L.splice(i,1);continue}
   const u=age/T,r=(f.big?46:30)*(1-Math.pow(1-u,3))+4,q=v3P(f.x,f.y,6);
   if(q){const k=q[2];X.globalAlpha=(1-u)*.9;X.strokeStyle=f.c||'#ffd8a0';X.lineWidth=((f.big?5:3)*(1-u)+.6)*k;
    X.beginPath();X.ellipse(q[0],q[1],r*k,r*k*.42,0,0,7);X.stroke();
    if(u<.3){X.globalAlpha=(1-u/.3)*.8;X.drawImage(glow('#ffffff'),q[0]-18*k,q[1]-18*k,36*k,36*k)}}}
  else if(f.k=='cut'){const T=.16;if(age>T){L.splice(i,1);continue}
   const u=age/T,len=(f.big?42:28)*(.4+u*.6),q=v3P(f.x,f.y,16);
   if(q){const k=q[2];X.globalAlpha=1-u;X.strokeStyle='#fff';X.lineCap='round';X.shadowColor='#ffb070';X.shadowBlur=8;
    for(const o of[-.55,.5]){X.lineWidth=((f.big?3:2)*(1-u)+.5)*k;X.beginPath();
     X.moveTo(q[0]-Math.cos(f.a+o)*len*.4*k,q[1]-Math.sin(f.a+o)*len*.4*k);
     X.lineTo(q[0]+Math.cos(f.a+o)*len*k,q[1]+Math.sin(f.a+o)*len*k);X.stroke()}X.shadowBlur=0}}
  else if(f.k=='wisp'){const T=.9;if(age>T){L.splice(i,1);continue}
   const u=age/T,q=v3P(f.x+Math.sin(f.ph+u*7)*7,f.y,40+u*46);
   if(q){const k=q[2];X.globalAlpha=(1-u)*.8;X.drawImage(glow(f.c),q[0]-7*k,q[1]-7*k,14*k*(1-u*.5),14*k*(1-u*.5))}}
  else if(f.k=='bigring'){const T=.72;if(age>T){L.splice(i,1);continue}
   const u=age/T,r=(f.r||150)*(1-Math.pow(1-u,3));
   X.globalAlpha=(1-u)*.95;for(let j=0;j<2;j++)v3Ring(f.x,f.y,r*(1-j*.06),f.col,j?2:7,(j?2:7)*(1-u)+.5);
   const q=v3P(f.x,f.y,10);if(q&&u<.22){X.globalAlpha=(1-u/.22)*.9;X.drawImage(glow('#ffffff'),q[0]-44*q[2],q[1]-44*q[2],88*q[2],88*q[2])}}
  else if(f.k=='flashx'){const T=.32;if(age>T){L.splice(i,1);continue}
   const u=age/T,rr=64*(.4+u*1.5),q=v3P(f.x,f.y,20);
   if(q){const k=q[2];X.globalAlpha=(1-u)*.62;const g=X.createRadialGradient(q[0],q[1],2,q[0],q[1],rr*k);
    g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,ra(f.col,.9));g.addColorStop(1,ra(f.col,0));
    X.fillStyle=g;X.beginPath();X.arc(q[0],q[1],rr*k,0,7);X.fill()}}
  else if(f.k=='ghost'){const T=.3;if(age>T){L.splice(i,1);continue}
   const u=age/T,q=v3P(f.x,f.y,26);
   if(q){const k=q[2];X.globalAlpha=(1-u)*.5;X.drawImage(glow(f.c||'#8cf'),q[0]-22*k,q[1]-32*k,44*k,62*k)}}
  else if(f.k=='shard'){const T=.6;if(age>T){L.splice(i,1);continue}
   const u=age/T,d=46*Math.pow(u,.6),q=v3P(f.x+Math.cos(f.a)*d,f.y+Math.sin(f.a)*d,14+12*u);
   if(q){const k=q[2];X.globalAlpha=1-u;X.fillStyle=f.col;X.save();X.translate(q[0],q[1]);X.rotate(f.a+u*6);X.fillRect(-2*k,-f.len*.5*k,4*k,f.len*k);X.restore()}}
  else if(f.k=='soul'){const T=1.15;if(age>T){L.splice(i,1);continue}
   const u=age/T,q=v3P(f.x+Math.sin(f.ph+u*6)*12,f.y,20+95*u);
   if(q){const k=q[2];X.globalAlpha=(1-u)*.9;X.drawImage(glow(f.c),q[0]-9*k,q[1]-9*k,18*k,18*k)}}
  else if(f.k=='crack'){const T=.9;if(age>T){L.splice(i,1);continue}
   const u=age/T,len=(f.len||120)*Math.min(1,u*3);
   X.globalAlpha=(1-u)*.85;X.strokeStyle=f.col||'#ffb070';X.shadowColor=f.col||'#ffb070';X.shadowBlur=8;
   let px=f.x,py=f.y,q0=v3P(px,py,3);
   if(q0){const k=q0[2];X.lineWidth=2.4*(1-u)*k+.6;X.beginPath();X.moveTo(q0[0],q0[1]);
    for(let n=1;n<=5;n++){const an=f.a+Math.sin(n*2.3+f.a)*.5;px+=Math.cos(an)*len/5;py+=Math.sin(an)*len/5*.6;
     const qq=v3P(px,py,3);if(qq)X.lineTo(qq[0],qq[1])}X.stroke();X.shadowBlur=0}}
 }
 X.restore();X.globalAlpha=1;
}
/* compétences d'armes secrètes : tout est centré sur le héros -> un seul billboard */
function v3Skfx(){if(!G.skf||!G.skf.length)return;const p=G.p;v3At(p.x,p.y,0,()=>skFx())}

/* ---------- lumière ---------- */
function v3Lights(){
 const p=G.p,o=G.room,P=v3PalRoom();
 const q=v3P(p.x,p.y,26);
 X.save();
 if(q){
  /* halo chaud du héros */
  const s=180*q[2];
  X.globalCompositeOperation='lighter';X.globalAlpha=.10+.02*Math.sin(G.t*13);
  X.drawImage(glow('#ffd9a0'),q[0]-s/2,q[1]-s*.62,s,s);
  /* obscurité du donjon */
  X.globalCompositeOperation='multiply';X.globalAlpha=1;
  const g=X.createRadialGradient(q[0],q[1],70*q[2],q[0],q[1],470*q[2]);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.42,'rgba(186,176,200,1)');g.addColorStop(1,'rgba(60,50,78,1)');
  X.fillStyle=g;X.fillRect(0,0,SW,SH);
 }
 X.globalCompositeOperation='lighter';X.globalAlpha=1;
 /* torches */
 for(const y of [190,390])for(const x of [28,372]){
  const t=v3P(x,y,104);if(!t)continue; const k=Math.min(1.25,t[2]),f=.8+.2*Math.sin(G.t*9+x+y);
  X.globalAlpha=.30*f;X.drawImage(glow(P.glow),t[0]-38*k,t[1]-38*k,76*k,76*k)}
 /* porte */
 if(G.r<5){const d=v3P(200,44,40);if(d){X.globalAlpha=.2+.08*Math.sin(G.t*2.2);X.drawImage(glow(P.door),d[0]-90*d[2],d[1]-70*d[2],180*d[2],140*d[2])}}
 /* boss et projectiles */
 const b=o.bs;if(b&&b.hp>0){const z=v3P(b.x,b.y,60);if(z){X.globalAlpha=.3+.12*Math.sin(G.t*2.4);X.drawImage(glow(b.col),z[0]-150*z[2],z[1]-130*z[2],300*z[2],260*z[2])}}
 for(const q2 of o.pb){const z=v3P(q2.x,q2.y,20);if(z){X.globalAlpha=.5;X.drawImage(glow('#7fd8ff'),z[0]-54*z[2],z[1]-54*z[2],108*z[2],108*z[2])}}
 for(const q2 of o.b){if(q2.dl>0)continue;const z=v3P(q2.x,q2.y,18);if(z){X.globalAlpha=.35;X.drawImage(glow('#ff9a5a'),z[0]-34*z[2],z[1]-34*z[2],68*z[2],68*z[2])}}
 X.restore();
}
function v3Motes(){
 if(!G.mo)return;const P=v3PalRoom(),c=mx(DUN[G.d][2]=='#000000'?'#7a4fd0':DUN[G.d][2],.7);
 X.save();X.globalCompositeOperation='lighter';
 for(const m of G.mo){const q=v3P(m.x,m.y,26+12*Math.sin(m.p+G.t));if(!q)continue;const k=Math.min(1.15,q[2]);
  X.globalAlpha=.16+.12*Math.sin(G.t*2+m.p);X.drawImage(glow(m.c||c),q[0]-m.s*k*.42,q[1]-m.s*k*.42,m.s*k*.84,m.s*k*.84)}
 X.restore();
}
function v3Grade(){
 const P=v3PalRoom(),hy=V3X.cy-V3X.F*(V3X.SP/V3X.CP);
 X.save();X.globalCompositeOperation='soft-light';X.fillStyle=ra(mx(DUN[G.d][2]=='#000000'?'#4a2a6a':DUN[G.d][2],.25),.3);
 X.fillRect(0,0,SW,SH);X.restore();
 /* brouillard au fond de la salle */
 const g=X.createLinearGradient(0,Math.max(-40,hy-26),0,Math.max(30,hy+150));
 g.addColorStop(0,ra(P.fog,.34));g.addColorStop(.45,ra(P.fog,.12));g.addColorStop(1,ra(P.fog,0));
 X.save();X.fillStyle=g;X.fillRect(0,0,SW,SH);X.restore();
}
function v3Tint(){
 if(G.r===6){X.save();X.globalCompositeOperation='source-over';X.fillStyle='rgba(26,12,6,.30)';X.fillRect(0,0,SW,SH);
  const g=X.createRadialGradient(SW*.5,SH*.62,40,SW*.5,SH*.62,SW*.7);
  g.addColorStop(0,'rgba(255,150,70,.20)');g.addColorStop(1,'rgba(0,0,0,.5)');X.fillStyle=g;X.fillRect(0,0,SW,SH);X.restore()}
 else if(G.r===7){X.save();X.fillStyle='rgba(12,6,22,.5)';X.fillRect(0,0,SW,SH);X.restore()}
}

/* ---------- rendu complet ---------- */
const V3BK={};
function v3Back(){
 const P=v3PalRoom(),d=G.d;
 if(!V3BK[d]){const g=X.createLinearGradient(0,0,0,SH);g.addColorStop(0,'#040207');g.addColorStop(.55,mx(P.P[0],.10));g.addColorStop(1,'#040207');V3BK[d]=g}
 X.fillStyle=V3BK[d];X.fillRect(0,0,SW,SH);
}
function v3World(){
 if(G.sh>0)X.translate(R(-G.sh,G.sh),R(-G.sh,G.sh));
 if(G.ts>0||G.zm>0){const z=1+.12*Math.min(1,G.ts||0)+Math.min(.13,G.zm||0);X.translate(SW/2,SH/2);X.scale(z,z);X.translate(-SW/2,-SH/2)}
 v3Cam(1/60);
 v3Back();
 v3Build();
 v3Warp(SCR);
 v3Walls();
 v3Props();
 v3Motes();
 v3Actors();
 v3Bolts();
 v3Grade();
 v3Tint();
 v3Lights();
 v3Parts();
 v3Fx();
 v3Skfx();
}

/* bascule 2D / 3D */
function v3Set(on){
 V3M=on?1:0;S.v3=V3M;Save.write(S);V3C.snap=1;
 if(V3M&&G&&G.room){try{v3FloorT(G.d);v3WallT(G.d)}catch(e){}}
}
