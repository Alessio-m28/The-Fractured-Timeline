/* ====== v40 : moteur de rendu cinématique (refonte graphique, phase 1) ======
   - rGrade() : appelé dans le repère de la salle (400 x 640), juste après lighting()
       occlusion ambiante (coins et pieds de mur), rayons de lumière volumétriques (torches, porte),
       brouillard au sol sur deux couches, étalonnage de base teinté par la palette du donjon
   - rPost()  : appelé en fin de postfx(), repère écran (640 x 400)
       courbe de contraste en S, teinte des ombres et des hautes lumières (split-toning), vignette sculptée
   Tout est dessiné par code, avec des textures mises en cache : aucune image externe, aucune licence. */
const RD={fog:{},beam:{},ao:null,vg:{},pt:{},tone:{}};
const rdPal=d=>DKN[Math.min(20,d)].p;
/* brouillard : bruit de valeur sans couture (3 octaves), teinté avec la couleur du donjon */
function rdFog(d){if(RD.fog[d])return RD.fog[d];const w=256,h=128,c=mkc(w,h),x=c.getContext('2d'),id=x.createImageData(w,h),rd=rng(d*131+7),L=[];
 [[8,4],[16,8],[32,16]].forEach(([nx,ny])=>{const a=[];for(let i=0;i<nx*ny;i++)a.push(rd());L.push([nx,ny,a])});
 const vn=(o,u,v)=>{const[nx,ny,a]=L[o],fx=u*nx,fy=v*ny,i=Math.floor(fx),j=Math.floor(fy),tx=fx-i,ty=fy-j,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),g=(p,q)=>a[(q%ny)*nx+(p%nx)],A=g(i,j),B=g(i+1,j),C2=g(i,j+1),D=g(i+1,j+1);return A+(B-A)*sx+(C2-A)*sy+(A-B-C2+D)*sx*sy};
 const p=rdPal(d),col=rgb(mx(p[1],.3)),k=rgb(mx(p[2],.2));
 for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const u=xx/w,v=yy/h,s=vn(0,u,v)*.5+vn(1,u,v)*.32+vn(2,u,v)*.18,a=Math.max(0,Math.min(1,(s-.38)*2.6)),i=(yy*w+xx)*4,m=s>.62?.5:0;
  id.data[i]=col[0]+(k[0]-col[0])*m;id.data[i+1]=col[1]+(k[1]-col[1])*m;id.data[i+2]=col[2]+(k[2]-col[2])*m;id.data[i+3]=a*255}
 x.putImageData(id,0,0);return RD.fog[d]={c,pat:X.createPattern(c,'repeat')}}
/* faisceau de lumière : cône doux qui s'estompe, une version par couleur */
function rdBeam(col){if(RD.beam[col])return RD.beam[col];const c=mkc(256,64),x=c.getContext('2d');
 const g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,ra(col,.9));g.addColorStop(.35,ra(col,.32));g.addColorStop(1,ra(col,0));
 x.fillStyle=g;x.beginPath();x.moveTo(0,28);x.lineTo(256,0);x.lineTo(256,64);x.lineTo(0,36);x.closePath();x.fill();
 x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,0,0,64);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.5,'#000');m.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=m;x.fillRect(0,0,256,64);return RD.beam[col]=c}
/* occlusion ambiante : ombre douce dans les coins et au pied des murs (pré-calculée une fois) */
function rdAO(){if(RD.ao)return RD.ao;const c=mkc(400,640),x=c.getContext('2d');
 const e=(x0,y0,x1,y1,rx,ry,rw,rh,a)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(2,1,6,'+a+')');g.addColorStop(.5,'rgba(2,1,6,'+a*.35+')');g.addColorStop(1,'rgba(2,1,6,0)');x.fillStyle=g;x.fillRect(rx,ry,rw,rh)};
 e(0,0,46,0,0,0,46,640,.78);e(400,0,354,0,354,0,46,640,.78);e(0,0,0,50,0,0,400,50,.78);e(0,640,0,590,0,590,400,50,.78);
 [[0,0],[400,0],[0,640],[400,640]].forEach(([cx,cy])=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,150);g.addColorStop(0,'rgba(2,1,6,.7)');g.addColorStop(1,'rgba(2,1,6,0)');x.fillStyle=g;x.fillRect(cx?cx-150:0,cy?cy-150:0,150,150)});
 return RD.ao=c}
function rGrade(){const d=G.d,P=rdPal(d),T=G.t,tc=torchCol(d);
 /* 1. étalonnage de base (reprend l'ancien grade, plus léger) */
 X.save();X.globalCompositeOperation='soft-light';X.fillStyle=ra(mx(DUN[d][2]=='#000000'?'#4a2a6a':DUN[d][2],.25),.3);X.fillRect(-20,-20,W+40,H+40);X.restore();
 /* 2. occlusion ambiante */
 X.save();X.globalCompositeOperation='multiply';X.globalAlpha=.85;X.drawImage(rdAO(),0,0,W,H);X.restore();
 /* 3. brouillard au sol : deux couches qui glissent en sens inverse, plus dense au fond de la salle */
 const F=rdFog(d);X.save();
 for(let k=0;k<2;k++){X.globalAlpha=k?.1:.14;X.globalCompositeOperation=k?'screen':'source-over';X.save();X.translate((T*(k?-9:6))%256,(T*(k?4:-3))%128);X.scale(k?1.9:1.4,k?1.9:1.4);X.fillStyle=F.pat;X.fillRect(-300,-300,W/(k?1.9:1.4)+600,H/(k?1.9:1.4)+600);X.restore()}
 X.restore();
 /* 4. rayons de lumière : un faisceau par torche, dirigé vers le centre, qui vacille ; un autre depuis la porte */
 X.save();X.globalCompositeOperation='lighter';
 [[20,150],[372,150],[20,490],[372,490]].forEach(([tx,ty],k)=>{const a=Math.atan2(320-ty,200-tx),fl=.75+.25*Math.sin(T*7+k*2.3)+.08*Math.sin(T*19+k),bm=rdBeam(tc);X.save();X.translate(tx,ty);X.rotate(a);X.globalAlpha=.2*fl;X.drawImage(bm,0,-34,300,68+10*Math.sin(T*1.3+k));X.rotate(.28*(k%2?-1:1));X.globalAlpha=.1*fl;X.drawImage(bm,0,-22,230,44);X.restore()});
 if(G.r<5){const bm=rdBeam(G.doorOpen?'#ffd890':'#ff4a34');X.save();X.translate(200,26);X.rotate(1.5708);X.globalAlpha=(G.doorOpen?.24:.12)*(.85+.15*Math.sin(T*3));X.drawImage(bm,0,-40,280,80);X.restore()}
 X.restore()}
/* étalonnage cinéma en espace écran : contraste en S puis teinte ombres / lumières propre au donjon */
function rPost(){const d=G.d,P=rdPal(d);
 X.save();if(!LQ){X.globalCompositeOperation='overlay';X.globalAlpha=.3;X.drawImage(C,0,0,C.width,C.height,0,0,SW,SH)}X.restore();
 /* vignette de l'écran et étalonnage des ombres du donjon fusionnés en une seule passe multiply (rendu identique, un passage plein écran en moins) */
 const k='t'+d;let v=RD.tone[k];
 if(!v){const c=mkc(640,400),x=c.getContext('2d'),n=parseInt(mx(P[0],-.15).slice(1),16),f=q=>Math.round(168.3+.34*q);x.fillStyle='rgb('+f(n>>16)+','+f(n>>8&255)+','+f(n&255)+')';x.fillRect(0,0,640,400);x.drawImage(PVG,0,0);v=RD.tone[k]=c}
 X.save();X.globalCompositeOperation='multiply';X.drawImage(v,0,0,SW,SH);X.restore();
 let h=RD.pt[d];if(!h){const c=mkc(640,400),x=c.getContext('2d'),g=x.createRadialGradient(320,170,40,320,200,380);g.addColorStop(0,ra(mx(P[3],.15),.1));g.addColorStop(1,ra(mx(P[2],-.2),0));x.fillStyle=g;x.fillRect(0,0,640,400);h=RD.pt[d]=c}
 X.save();X.globalCompositeOperation='screen';X.drawImage(h,0,0,SW,SH);X.restore()}

/* ====== v41 : passe de peinture commune pour les sprites d'ennemis et de boss ======
   Appliquée une seule fois à la création du sprite (cache) : grain de matière, lumière froide en haut à gauche,
   ombre en bas à droite, contour encré sombre. Donne le même rendu « illustration sombre » à tout le bestiaire. */
let RDN=null;
function rdGrit(x){if(RDN)return RDN;const c=mkc(64,64),g=c.getContext('2d'),id=g.createImageData(64,64),r=rng(97);
 for(let i=0;i<id.data.length;i+=4){const v=r(),a=r();if(v<.5){id.data[i]=id.data[i+1]=id.data[i+2]=0;id.data[i+3]=a*150}else{id.data[i]=id.data[i+1]=id.data[i+2]=255;id.data[i+3]=a*a*90}}
 g.putImageData(id,0,0);return RDN=c}
function rdPaint(c){const w=c.width,h=c.height,x=c.getContext('2d'),u=Math.max(1,w/128);
 x.setTransform(1,0,0,1,0,0);/* pixel : le dessin du sprite est en 2×, le contour doit rester à 1,5 px */
 x.save();x.globalCompositeOperation='source-atop';
 x.globalAlpha=.4;x.fillStyle=x.createPattern(rdGrit(),'repeat');x.fillRect(0,0,w,h);x.globalAlpha=1;
 const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(190,215,255,.24)');g.addColorStop(.42,'rgba(190,215,255,0)');g.addColorStop(.62,'rgba(0,0,12,.1)');g.addColorStop(1,'rgba(0,0,12,.42)');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.restore();
 const s=mkc(w,h),sx=s.getContext('2d');sx.drawImage(c,0,0);{const id=sx.getImageData(0,0,w,h),dd=id.data;for(let i=0;i<dd.length;i+=4){const o=dd[i+3]>150;dd[i]=5;dd[i+1]=3;dd[i+2]=8;dd[i+3]=o?255:0}sx.putImageData(id,0,0)}
 x.save();x.globalCompositeOperation='destination-over';for(let i=0;i<8;i++){const a=i*.7854;x.drawImage(s,Math.cos(a)*1.5*u,Math.sin(a)*1.5*u)}x.restore();return c}
function rdPaintK(k,c){if(!(c&&c.getContext))return c;const m=/^mob_(\d+)([a-z])/.exec(k);if(m)return rdPaint(rdKit(+m[1],m[2],c));const mb=/^boss_(\d+)/.exec(k);return mb?rdPaint(BBDF[+mb[1]]?c:rdBossKit(+mb[1],c)):c}

/* ====== v46 : sols et murs — relief propre à chaque donjon ======
   Sol : taches d'usure, fissures (lumineuses pour les donjons de lave, de vide, de glace…), veines organiques pour les donjons vivants, grain.
   Murs : ombre portée sur le sol au pied des 4 murs et fin liseré de lumière sur l'arête. Calculé une fois par donjon (cache). */
const RDF={moss:['org',0,9],thorn:['org',0,10],flesh:['org','#ff3a50',12],abyss:['org','#3affd0',9],water:['org','#7fe8ff',8],lava:['slab','#ff6a1a',12],ash:['slab','#ff6a2a',10],scales:['slab','#ff5a1a',9],shatter:['slab','#7a5aff',13],crypt:['slab','#7affa0',9],frozen:['slab','#bfa8ff',10],void:['slab','#9a6aff',11],voidlite:['slab',0,6],maze:['slab',0,7],sand:['slab',0,9],cloud:['slab',0,5],metal:['slab',0,8],boards:['slab',0,8],clock:['slab',0,8],mirror:['slab',0,8],marble:['slab',0,7]};
function rdCrack(x,rd,x0,y0,a,len,w,col,hl,glow){if(len<9||w<.35)return;let px=x0,py=y0;const st=Math.max(3,len/(6+rd()*4)),pts=[[px,py]],n=Math.floor(len/st);
 for(let i=0;i<n;i++){a+=(rd()-.5)*.9;px+=Math.cos(a)*st;py+=Math.sin(a)*st;pts.push([px,py]);if(rd()<.22)rdCrack(x,rd,px,py,a+(rd()<.5?-1:1)*(.5+rd()*.7),len*.5*(rd()+.3),w*.6,col,hl,glow)}
 const path=()=>{x.beginPath();pts.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]))};x.lineJoin=x.lineCap='round';
 path();x.strokeStyle=col;x.lineWidth=w;x.stroke();x.save();x.translate(.8,.9);path();x.strokeStyle=hl;x.lineWidth=w*.5;x.stroke();x.restore();
 if(glow){x.save();x.shadowColor=glow;x.shadowBlur=7;path();x.strokeStyle=glow;x.lineWidth=w*.42;x.globalAlpha=.85;x.stroke();x.restore()}}
function rdFloor(c,d){const x=c.getContext('2d'),K=DKN[d],P=K.p,cf=RDF[K.f]||['slab',0,7],rd=rng(d*911+5),org=cf[0]=='org';
 x.save();x.beginPath();x.rect(40,40,560,320);x.clip();
 for(let k=0;k<9;k++){const sx=60+rd()*520,sy=60+rd()*280,r=26+rd()*60,g=x.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,ra(mx(P[0],-.5),.3));g.addColorStop(1,ra(mx(P[0],-.5),0));x.fillStyle=g;x.save();x.translate(sx,sy);x.scale(1,.55+rd()*.5);x.translate(-sx,-sy);x.beginPath();x.arc(sx,sy,r,0,7);x.fill();x.restore()}
 rdFloorFeat(c,d);x.save();x.beginPath();x.rect(40,40,560,320);x.clip();
for(let k=0;k<cf[2];k++){const a=rd()*6.283,L=org?70+rd()*90:50+rd()*100;rdCrack(x,rd,50+rd()*540,50+rd()*300,a,L,org?2.4+rd()*2:1.2+rd()*1.2,org?ra(mx(P[1],-.45),.7):'rgba(0,0,0,.55)',org?ra(mx(P[2],.1),.14):'rgba(255,255,255,.08)',cf[1]&&rd()<(org?.35:.6)?cf[1]:0)}
 x.globalAlpha=.1;x.fillStyle=x.createPattern(rdGrit(),'repeat');x.fillRect(40,40,560,320);x.restore();return c}
function rdWalls(c,d){const x=c.getContext('2d'),P=DKN[d].p,B=48,S=18;x.save();
 const sh=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.4,'rgba(0,0,0,.22)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(rx,ry,rw,rh)};
 sh(0,B,0,B+S,B,B,640-2*B,S);sh(0,400-B,0,400-B-S,B,400-B-S,640-2*B,S);sh(B,0,B+S,0,B,B,S,400-2*B);sh(640-B,0,640-B-S,0,640-B-S,B,S,400-2*B);
 x.strokeStyle=ra(P[2],.2);x.lineWidth=1.3;x.strokeRect(B+.5,B+.5,640-2*B-1,400-2*B-1);x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=1;x.strokeRect(B-.5,B-.5,640-2*B+1,400-2*B+1);x.restore();return c}

/* ====== v49 : habillage des icônes d'objets (armes, armures, bijoux, potions) ======
   Plaque sombre teintée par la rareté derrière l'objet, cadre métallique dont la matière monte avec la rareté
   (fer, bronze, argent, or), rivets d'angle, ombre intérieure, éclat de lumière et grain. Appliqué une seule fois par icône. */
function rdIconPaint(c,it){const x=c.getContext('2d'),w=c.width,h=c.height,r=it.r||0,col=(typeof RC!='undefined'&&RC[r])||'#aab',met=[['#6a6a74','#2a2a32'],['#8a5a34','#3a2410'],['#c4ccd8','#5a6272'],['#f0d078','#7a5a1a'],['#f0d078','#7a5a1a'],['#fff0b0','#8a6a1a']][Math.min(5,r)];
 x.save();x.globalCompositeOperation='destination-over';const bg=x.createLinearGradient(0,0,w,h);bg.addColorStop(0,mx(col,-.78));bg.addColorStop(1,'#07050c');x.fillStyle=bg;x.fillRect(0,0,w,h);x.restore();
 x.save();const vg=x.createRadialGradient(w/2,h/2,w*.28,w/2,h/2,w*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.6)');x.fillStyle=vg;x.fillRect(0,0,w,h);
 x.globalCompositeOperation='lighter';const sw=x.createLinearGradient(0,0,w,h);sw.addColorStop(.18,'rgba(255,255,255,0)');sw.addColorStop(.3,'rgba(255,255,255,.1)');sw.addColorStop(.42,'rgba(255,255,255,0)');x.fillStyle=sw;x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over';
 x.globalAlpha=.1;x.fillStyle=x.createPattern(rdGrit(),'repeat');x.fillRect(0,0,w,h);x.globalAlpha=1;
 const fr=x.createLinearGradient(0,0,w,h);fr.addColorStop(0,met[0]);fr.addColorStop(.5,met[1]);fr.addColorStop(1,met[0]);x.strokeStyle='#050308';x.lineWidth=4;x.strokeRect(1.5,1.5,w-3,h-3);x.strokeStyle=fr;x.lineWidth=2.6;x.strokeRect(1.5,1.5,w-3,h-3);x.strokeStyle='rgba(255,255,255,.28)';x.lineWidth=1;x.beginPath();x.moveTo(3,h-4);x.lineTo(3,3);x.lineTo(w-4,3);x.stroke();
 for(const[px,py]of[[5,5],[w-5,5],[5,h-5],[w-5,h-5]]){x.fillStyle=met[0];x.beginPath();x.arc(px,py,2,0,7);x.fill();x.strokeStyle='#050308';x.lineWidth=.8;x.stroke()}
 if(r>=3){x.shadowColor=col;x.shadowBlur=6;x.strokeStyle=ra(col,.7);x.lineWidth=1;x.strokeRect(4.5,4.5,w-9,h-9)}x.restore()}

/* ====== v50 : effets de combat (phase 6) ======
   rdSwing : traînée d'épée en croissant effilé (cœur blanc, frange à la couleur de rareté de l'arme)
   rdParts : étincelles allongées dans le sens du mouvement
   rdHit / rdDie + rdFx : onde de choc, éclair d'impact et traits de coupe à chaque coup ; onde et volutes à la mort d'un ennemi */
function rdSwing(p){const a=Math.atan2(p.fy,p.fx),u=1-p.at/.2,w=IT(S.eq.w),col=(w&&typeof RC!='undefined'&&RC[w.r])||'#8cf',head=a-.95+1.9*u,tail=Math.max(a-.95,head-1.5),N=18;
 X.save();X.globalCompositeOperation='lighter';X.lineJoin='round';
 for(let L=0;L<3;L++){const R0=L?56+L*4:54,wd=L?6:18;X.beginPath();for(let i=0;i<=N;i++){const t=i/N,an=tail+(head-tail)*t;X.lineTo(p.x+Math.cos(an)*(R0+t*4),p.y+Math.sin(an)*(R0+t*4))}
  for(let i=N;i>=0;i--){const t=i/N,an=tail+(head-tail)*t,r=R0+t*4-Math.pow(t,1.4)*wd;X.lineTo(p.x+Math.cos(an)*r,p.y+Math.sin(an)*r)}X.closePath();
  const g=X.createRadialGradient(p.x,p.y,40,p.x,p.y,74);g.addColorStop(0,ra(col,0));g.addColorStop(.5,ra(col,L==2?.35:L?.55:.75));g.addColorStop(1,L?'rgba(255,255,255,.95)':ra(col,.2));X.fillStyle=g;X.shadowColor=col;X.shadowBlur=L==2?2:(L?8:20);X.globalAlpha=L==2?.5:1;X.fill()}
 X.globalAlpha=1;X.shadowBlur=0;
 const hx=p.x+Math.cos(head)*63,hy=p.y+Math.sin(head)*63;X.drawImage(glow('#ffffff'),hx-11,hy-11,22,22);
 for(let j=0;j<3;j++){const an=head+R(-.5,.5),rr=R(18,46);X.globalAlpha=.55*Math.sin(cl(u,0,1)*3.14);X.drawImage(glow(j?'#fff':col),hx+Math.cos(an)*rr-5,hy+Math.sin(an)*rr-5,10,10)}
 X.globalAlpha=1;X.restore()}
function rdParts(){for(const q of G.pt){const sp=Math.hypot(q.vx,q.vy)||1,al=cl(q.l*1.6,0,1),n=Math.min(11,sp*.04);X.globalAlpha=al;X.drawImage(glow(q.c),q.x-6,q.y-6,12,12);if(n>2.2){X.strokeStyle=q.c;X.lineWidth=1.5;X.lineCap='round';X.beginPath();X.moveTo(q.x,q.y);X.lineTo(q.x-q.vx/sp*n*2,q.y-q.vy/sp*n*2);X.stroke()}}X.globalAlpha=1}
/* v89 : les critiques ont leur propre éclat en étoile et un anneau plus large et plus clair */
function rdHit(x,y,dx,dy,big,cr){(G.rf=G.rf||[]).push({k:'ring',x,y,t0:G.t,big,cr,a:Math.atan2(dy,dx)});G.rf.push({k:'cut',x,y,t0:G.t,big,a:Math.atan2(dy,dx)});if(cr)G.rf.push({k:'critstar',x,y,t0:G.t,a:Math.atan2(dy,dx)})}
function rdDie(x,y){(G.rf=G.rf||[]).push({k:'ring',x,y,t0:G.t,big:1,c:'#c9a6ff'});for(let i=0;i<5;i++)G.rf.push({k:'wisp',x:x+R(-10,10),y,t0:G.t+i*.05,ph:R(0,6),c:i%2?'#c9a6ff':'#e8d8ff'})}
function rdFx(){const L=G.rf;if(!L||!L.length)return;X.save();X.globalCompositeOperation='lighter';
 for(let i=L.length-1;i>=0;i--){const f=L[i],age=G.t-f.t0;if(age<0)continue;
  if(f.k=='ring'){const T=f.cr?.4:f.big?.4:.26;if(age>T){L.splice(i,1);continue}const u=age/T,r=(f.cr?48:f.big?46:30)*(1-Math.pow(1-u,3))+4;X.globalAlpha=(1-u)*.9;X.strokeStyle=f.cr?'#fff3b8':f.c||'#ffd8a0';X.lineWidth=(f.cr?5.5:f.big?5:3)*(1-u)+.6;X.shadowColor=f.cr?'#ffe38a':f.c||'#ff9a50';X.shadowBlur=f.cr?12:10;X.beginPath();X.ellipse(f.x,f.y,r,r*.62,0,0,7);X.stroke();X.shadowBlur=0;if(u<.3){const gg=f.cr?28:36;X.globalAlpha=(1-u/.3)*(f.cr?.55:.8);X.drawImage(glow('#ffffff'),f.x-gg/2,f.y-gg/2,gg,gg)}}
  else if(f.k=='critstar'){const T=.22;if(age>T){L.splice(i,1);continue}const u=age/T,rr=16+34*u;X.save();X.translate(f.x,f.y);X.rotate(f.a);X.globalAlpha=1-u;X.strokeStyle='rgba(255,246,190,.9)';X.lineCap='round';
   for(const an of[0,Math.PI/2,Math.PI,Math.PI*1.5]){X.lineWidth=an%Math.PI?1.6:2.6;X.beginPath();X.moveTo(Math.cos(an)*rr*.25,Math.sin(an)*rr*.25*.7);X.lineTo(Math.cos(an)*rr,Math.sin(an)*rr*.7);X.stroke()}
   X.globalAlpha=(1-u)*.75;X.fillStyle='#fff';X.beginPath();X.arc(0,0,3.2,0,7);X.fill();X.restore()}
  else if(f.k=='cut'){const T=.16;if(age>T){L.splice(i,1);continue}const u=age/T,len=(f.big?42:28)*(.4+u*.6);X.globalAlpha=1-u;X.strokeStyle='#fff';X.lineCap='round';X.shadowColor='#ffb070';X.shadowBlur=8;for(const o of[-.55,.5]){X.lineWidth=(f.big?3:2)*(1-u)+.5;X.beginPath();X.moveTo(f.x-Math.cos(f.a+o)*len*.4,f.y-Math.sin(f.a+o)*len*.4);X.lineTo(f.x+Math.cos(f.a+o)*len,f.y+Math.sin(f.a+o)*len);X.stroke()}X.shadowBlur=0}
  else if(f.k=='wisp'){const T=.9;if(age>T){L.splice(i,1);continue}const u=age/T,wx=f.x+Math.sin(f.ph+u*7)*7,wy=f.y-u*46;X.globalAlpha=(1-u)*.8;X.drawImage(glow(f.c),wx-7+4*(1-u),wy-7,14*(1-u*.5),14*(1-u*.5))}
  else if(f.k=='bigring'){const T=.72;if(age>T){L.splice(i,1);continue}const u=age/T,r=(f.r||150)*(1-Math.pow(1-u,3));X.globalAlpha=(1-u)*.95;
   for(let j=0;j<2;j++){X.strokeStyle=f.col;X.lineWidth=(j?2:7)*(1-u)+.5;X.shadowColor=f.col;X.shadowBlur=j?18:26;X.beginPath();X.arc(f.x,f.y,r*(1-j*.06),0,7);X.stroke()}
   X.shadowBlur=0;if(u<.22){X.globalAlpha=(1-u/.22)*.9;X.drawImage(glow('#ffffff'),f.x-44,f.y-44,88,88)}}
  else if(f.k=='flashx'){const T=.32;if(age>T){L.splice(i,1);continue}const u=age/T,rr=64*(.4+u*1.5);X.globalAlpha=(1-u)*.62;const g=X.createRadialGradient(f.x,f.y,2,f.x,f.y,rr);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.3,ra(f.col,.9));g.addColorStop(1,ra(f.col,0));X.fillStyle=g;X.beginPath();X.arc(f.x,f.y,rr,0,7);X.fill()}
  else if(f.k=='ghost'){const T=.3;if(age>T){L.splice(i,1);continue}const u=age/T;X.globalAlpha=(1-u)*.5;X.drawImage(glow(f.c||'#8cf'),f.x-22,f.y-32,44,62)}
  else if(f.k=='shard'){const T=.6;if(age>T){L.splice(i,1);continue}const u=age/T,d=46*Math.pow(u,.6);X.globalAlpha=1-u;X.fillStyle=f.col;X.save();X.translate(f.x+Math.cos(f.a)*d,f.y+Math.sin(f.a)*d-12*u);X.rotate(f.a+u*6);X.fillRect(-2,-f.len*.5,4,f.len);X.restore()}
  else if(f.k=='soul'){const T=1.15;if(age>T){L.splice(i,1);continue}const u=age/T,x=f.x+Math.sin(f.ph+u*6)*12,y=f.y-95*u;X.globalAlpha=(1-u)*.9;X.drawImage(glow(f.c),x-9,y-9,18,18);X.fillStyle=f.c;X.globalAlpha=(1-u)*.45;X.beginPath();X.ellipse(x,y+10,3,8,0,0,7);X.fill()}
  else if(f.k=='crack'){const T=.9;if(age>T){L.splice(i,1);continue}const u=age/T,len=(f.len||120)*Math.min(1,u*3);X.globalAlpha=(1-u)*.85;X.strokeStyle=f.col||'#ffb070';X.lineWidth=2.4*(1-u)+.6;X.shadowColor=f.col||'#ffb070';X.shadowBlur=8;X.beginPath();let px=f.x,py=f.y;X.moveTo(px,py);for(let q=1;q<=5;q++){const an=f.a+Math.sin(q*2.3+f.a)*.5;px+=Math.cos(an)*len/5;py+=Math.sin(an)*len/5*.6;X.lineTo(px,py)}X.stroke();X.shadowBlur=0}}
 X.restore();X.globalAlpha=1}

/* ====== v52 : écran de chargement (phase 7) ======
   S'affiche à l'entrée d'un donjon : cadre orné, nom du lieu, phrase d'ambiance, barre de progression et braises.
   Pendant qu'il est à l'écran, il fabrique à l'avance les sprites d'ennemis et de boss du donjon (mis en cache),
   ce qui évite un à-coup à la première rencontre. Le jeu est mis en pause derrière, puis repris. */
const RDL=['Les arbres murmurent le nom de ceux qui se sont perdus ici.','Sous l’eau, les colonnes se souviennent encore des prières.','Le fer chante quand le Néant le plie.','Des cierges brûlent pour des âmes qui ne reviendront pas.','Chaque escalier mène ailleurs que là où il commence.','Les roses ne fleurissent que sur ce qui a saigné.','Le sable garde tout, même ce que l’on voudrait oublier.','Au-dessus des nuages, le silence est plus lourd qu’en bas.','Les rouages tournent encore, sans que personne les ait remontés.','Au fond, la lumière est un mensonge que l’on se raconte.','Applaudis : le rideau est déjà levé et le public ne respire plus.','Ici, chaque seconde est une cellule dont on ne trouve pas la clé.','Le monde s’est fendu ; ses morceaux ne tombent pas, ils attendent.','La mer n’est plus d’eau : elle est de cendre et de mémoire.','Les dragons dorment sur l’or, mais jamais d’un sommeil profond.','Le reflet te regarde avant que tu ne le regardes.','Même les dieux ont besoin d’un endroit où reposer.','Le sang n’oublie rien : il coule vers ce qui lui doit.','Rien ne pèse ici, sauf ce que tu portes en toi.','Le temps s’est arrêté pour que tu aies le temps de regretter.','Avant le Fil, il n’y avait rien. Après lui, il n’y aura rien non plus.'];
function rdLoad(d){const app=document.getElementById('app');if(!app)return;let o=document.getElementById('ld');if(o)o.remove();
 const K=DKN[Math.min(20,d)],P=K.p;o=document.createElement('div');o.id='ld';o.style.setProperty('--p0',P[0]);o.style.setProperty('--p1',P[1]);o.style.setProperty('--p2',P[2]);o.style.setProperty('--p3',P[3]);
 let em='';for(let i=0;i<14;i++)em+='<b style="left:'+(5+i*7%90)+'%;animation-delay:'+((i*.37)%3).toFixed(2)+'s;animation-duration:'+(2.6+(i%4)*.7)+'s"></b>';
 o.innerHTML='<div class=ldem>'+em+'</div><div class=ldb><small>Donjon '+(d+1)+' sur 21</small><h2>'+DUN[d][0]+'</h2><div class=ldo><i></i></div><div class=ldbar><u></u></div><p>'+RDL[d]+'</p></div>';
 app.appendChild(o);const bar=o.querySelector('u'),t0=performance.now();RD.lp=1;
 RD.lw=0;setTimeout(()=>{if(G&&!G.paused){G.paused=true;RD.lw=1}},0);
 const steps=[()=>spr('mob_'+d+'c',()=>gMob(d,'c')),()=>spr('mob_'+d+'s',()=>gMob(d,'s')),()=>spr('boss_'+d,()=>gBoss(d)),()=>{}];let n=0;
 const run=()=>{try{if(steps[n])steps[n]()}catch(e){}n++;bar.style.width=Math.min(100,n/steps.length*100)+'%';if(n<steps.length)setTimeout(run,90);else{const w=Math.max(0,1100-(performance.now()-t0));setTimeout(()=>{bar.style.width='100%';o.classList.add('out');if(RD.lw&&G&&G.paused&&!G.cin&&!document.querySelector('#dlg:not([hidden])'))G.paused=false;RD.lw=0;RD.lp=0;setTimeout(()=>o.remove(),600)},w)}};
 setTimeout(run,60)}

/* ====== v53 : images rémanentes de l'esquive (phase 6) ======
   Pendant une esquive, le héros laisse derrière lui jusqu'à 8 images fantômes qui s'effacent en 0,28 s. */
/* v89 : éclats de mort (dessinés sous les effets lumineux, en composition normale) */
function drawDebris(){const L=G.sd;if(!L||!L.length)return;X.save();X.lineJoin='round';for(const q of L){const a=cl(q.l/q.m,0,1),co=Math.cos(q.rot),si=Math.sin(q.rot),s=q.s,x0=q.x,y0=q.y;
 X.globalAlpha=a;X.fillStyle=q.c;X.beginPath();
 X.moveTo(x0+s*si,y0-s*co);X.lineTo(x0+s*.55*co,y0+s*.55*si);X.lineTo(x0-s*.85*si,y0+s*.85*co);X.lineTo(x0-s*.5*co,y0-s*.5*si);X.closePath();X.fill();
 X.strokeStyle='rgba(8,2,14,.5)';X.lineWidth=.7;X.stroke();
 X.globalAlpha=a*.8;X.fillStyle=q.c2;X.beginPath();X.moveTo(x0+s*.8*si,y0-s*.8*co);X.lineTo(x0+s*.22*co+s*.05*si,y0+s*.22*si-s*.05*co);X.lineTo(x0-s*.25*si,y0+s*.25*co);X.closePath();X.fill()}
 X.restore();X.globalAlpha=1}
function rdGhost(p,ia){const L=G.gh=G.gh||[];
 if(p.dash>0&&(!L.length||G.t-L[L.length-1].t0>.032))L.push({x:p.x,y:p.y,t0:G.t,h:Object.assign({},p.h)});
 for(let i=0;i<L.length;i++){const g=L[i],age=G.t-g.t0;if(age>.28){L.splice(i--,1);continue}up(g.x,g.y,()=>heroDraw(X,g.h,0,24,1.22,(ia==null?1:ia)*.38*(1-age/.28)))}}

/* ====== v54 : animations propres à chaque famille d'ennemis (phase 6) ======
   Les 8 familles ne bougent plus toutes pareil : la bête bondit, la pieuvre ondule, le golem piétine et soulève de la poussière,
   le spectre flotte, le hérisson trottine par à-coups, le squelette cliquette, le démon ailé bat des ailes, la sphère pulse.
   Chaque famille a aussi sa propre mort : écroulement, dissipation vers le haut, effondrement, implosion. */
function rdMobAnim(e,st,T,b,V){const f=FAM[G.d],ph=e.ph,S=Math.sin,hp=Math.abs(b);let{sx,sy,rot,ox,oy,al}=V,ch=0;
 if(st=='idle'||st=='move'){const mv=st=='move';ch=1;
  if(f==0){if(mv){oy=-hp*9;sx=1+hp*.12;sy=1-hp*.07}else rot=S(ph*1.3)*.05}
  else if(f==1){const w=S(ph*(mv?5:2.2));oy=-3+S(ph*(mv?4:2))*2.5;rot=S(ph*(mv?5:1.7))*(mv?.12:.07);sx=(mv?1.08:1)+w*.06;sy=(mv?.94:1)-w*.06}
  else if(f==2){if(mv){const s=S(ph*5),h2=Math.abs(s);oy=-h2*3;rot=s*.07;sy=1-(1-h2)*.07;sx=1+(1-h2)*.06;const sg=s>0?1:-1;if(e._sg!==undefined&&sg!==e._sg){for(let k=0;k<3;k++)G.ds.push({x:e.x+R(-10,10),y:e.y+R(-4,8),vx:R(-45,45),vy:R(-45,45),l:R(.35,.6),m:.6,s:R(3,6)});G.sh=Math.max(G.sh||0,1.2)}e._sg=sg}else{sy=1+b*.025;sx=1-b*.02}}
  else if(f==3){oy=-8+S(ph*2)*3;al=.82+.15*S(ph*3);sy=1.06;sx=.95+S(ph*4)*.03;if(mv)rot=S(ph*3)*.1}
  else if(f==4){if(mv){ox=S(ph*22)*1.2;oy=-hp*3;rot=S(ph*14)*.06}else{sx=sy=1+S(ph*3)*.03}}
  else if(f==5){ox=S(ph*(mv?30:25))*(mv?1.1:.4);if(mv){rot=S(ph*9)*.1;oy=-hp*4}}
  else if(f==6){const w=S(ph*8);oy=-9+w*5;sy=1+w*.07;sx=1-w*.05;if(mv)rot=-.1}
  else if(f==7){oy=-6+S(ph*1.6)*3.5;rot=S(ph)*.15;sx=sy=1+S(ph*3)*.05}
  else ch=0}
 else if(st=='death'){const u=cl(T/.5,0,1);ch=1;
  if(f==2){sy=1-u*.75;sx=1+u*.25;ox=S(T*60)*3*(1-u);al=1-Math.max(0,u-.4)/.6;oy=u*8}
  else if(f==3){oy=-u*26;al=1-u;sx=1+u*.2;sy=1+u*.35;rot=S(T*10)*.08}
  else if(f==5){sy=1-u*.8;sx=1+u*.4;oy=u*10;al=1-Math.max(0,u-.5)*2;rot=u*.3}
  else if(f==7){const s=u<.35?1+u*1.4:1.5*(1-(u-.35)/.65);sx=sy=Math.max(.02,s);al=1-u*.6}
  else ch=0}
 return ch?{sx,sy,rot,ox,oy,al}:null}

/* ====== v55 : ambiance animée propre à chaque boss (phase 6) ======
   Dessinée par-dessus le boss, dans son repère (elle suit ses mouvements) : braises, pétales, bulles, rune qui tourne, aiguilles d'horloge,
   débris en orbite… Tout est calculé à partir du temps, sans état à sauvegarder. Coordonnées dans le repère du sprite (240 x 240).
   Formats : ['rise',xa,xb,yBas,yHaut,couleur,n] ['fall',xa,xb,yHaut,yBas,couleur,n] ['pulse',x,y,rayon,couleur,alpha]
             ['twinkle',xa,xb,ya,yb,couleur,n] ['orbit',x,y,rx,ry,couleur,n,vitesse] ['ring',x,y,rayon,couleur,vitesse] ['hand',x,y,couleur] */
const BFX=[
[['fall',30,210,20,200,'#7fe8a0',9],['pulse',112,105,40,'#ffe080',.35]],
[['rise',20,220,220,60,'#bfeaff',12],['pulse',120,60,26,'#e8d8ff',.4]],
[['rise',90,160,120,20,'#ff9a30',14],['pulse',125,108,46,'#ff7a22',.5]],
[['pulse',120,40,48,'#ffd870',.5],['rise',60,180,200,60,'#ffd870',6]],
[['pulse',120,98,30,'#d8b8ff',.55],['orbit',120,100,60,22,'#d8b8ff',5,.6]],
[['fall',40,200,30,220,'#ff9ac4',10]],
[['rise',20,220,225,120,'#ffe098',14],['pulse',118,124,26,'#ffd870',.35]],
[['pulse',108,42,50,'#fff0b0',.55],['fall',40,200,20,200,'#ffffff',8]],
[['rise',44,60,170,60,'#e8eef4',9],['pulse',125,42,16,'#ff4a34',.7]],
[['twinkle',20,220,20,220,'#5affd8',16],['rise',20,220,230,30,'#bfeaff',8]],
[['rise',90,150,230,60,'#ffe8a0',10],['pulse',120,6,40,'#ffe8a0',.35]],
[['hand',120,120,'#ffd870'],['ring',120,120,74,'#ffd870',.15]],
[['orbit',120,118,88,64,'#e8d8ff',7,.5],['pulse',120,118,60,'#a878ff',.4]],
[['rise',40,200,230,70,'#ff8a30',16],['rise',70,170,100,20,'#8a8480',4]],
[['rise',96,144,170,100,'#ffb040',12],['twinkle',20,220,200,236,'#ffd24a',8]],
[['twinkle',60,180,30,220,'#ffffff',10],['pulse',120,120,70,'#cfd8ff',.2]],
[['rise',50,190,230,60,'#a8d8b8',9],['pulse',120,60,50,'#a8d8b8',.4]],
[['fall',50,190,150,230,'#c01830',9],['pulse',120,150,48,'#ff3a50',.4]],
[['orbit',120,120,96,60,'#8a82a8',8,.35],['twinkle',10,230,10,230,'#ffffff',14]],
[['twinkle',40,200,20,230,'#c8e0ff',16],['pulse',120,64,40,'#c8a8ff',.45]],
[['ring',120,120,92,'#b890ff',.4],['orbit',120,120,70,70,'#9a6aff',5,.5],['pulse',120,120,70,'#9a6aff',.45]]];
function rdBossFx(b,z,T){const F=BFX[G.d];if(!F)return;const s=z/240,P=(x,y)=>[(x-120)*s,(y-120)*s],dot=(c,x,y,r,a)=>{if(a<=.02)return;X.globalAlpha=Math.min(1,a);X.drawImage(glow(c),x-r,y-r,r*2,r*2)};
 X.save();X.globalCompositeOperation='lighter';
 for(const f of F){const k=f[0];
  if(k=='pulse'){const[x,y]=P(f[1],f[2]),w=Math.sin(T*2.4);dot(f[4],x,y,f[3]*s*(1+.12*w),f[5]*(.7+.3*w))}
  else if(k=='rise'||k=='fall'){const n=f[6];for(let i=0;i<n;i++){const ph=(T*(.2+((i*37)%7)*.035)+i/n)%1,px=f[1]+(f[2]-f[1])*(((i*53)%97)/97)+Math.sin(T*1.7+i)*6,py=f[3]+(f[4]-f[3])*ph,[x,y]=P(px,py);dot(f[5],x,y,(3+(i%3))*s*1.5,Math.sin(Math.PI*ph)*.9)}}
  else if(k=='twinkle'){for(let i=0;i<f[6];i++){const px=f[1]+(f[2]-f[1])*(((i*61)%89)/89),py=f[3]+(f[4]-f[3])*(((i*29)%83)/83),a=Math.max(0,Math.sin(T*(1.2+(i%4)*.5)+i*1.7)),[x,y]=P(px,py);dot(f[5],x,y,5*s*1.5,a*.9)}}
  else if(k=='orbit'){const[cx,cy]=P(f[1],f[2]);for(let i=0;i<f[6];i++){const an=T*f[7]+i/f[6]*6.283,x=cx+Math.cos(an)*f[3]*s,y=cy+Math.sin(an)*f[4]*s;dot(f[5],x,y,7*s*1.5,.8);dot('#ffffff',x,y,2.4*s*1.5,.9)}}
  else if(k=='ring'){const[cx,cy]=P(f[1],f[2]);X.save();X.translate(cx,cy);X.rotate(T*f[5]);X.globalAlpha=.55;X.strokeStyle=f[4];X.lineWidth=1.8*s*1.4;X.setLineDash([7*s,10*s]);X.shadowColor=f[4];X.shadowBlur=8;X.beginPath();X.arc(0,0,f[3]*s,0,6.283);X.stroke();X.restore()}
  else if(k=='hand'){const[cx,cy]=P(f[1],f[2]);X.save();X.globalAlpha=.9;X.strokeStyle=f[3];X.lineWidth=2.6*s*1.3;X.lineCap='round';X.shadowColor=f[3];X.shadowBlur=8;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(T*.9)*34*s,cy+Math.sin(T*.9)*34*s);X.stroke();X.lineWidth=3.6*s*1.3;X.beginPath();X.moveTo(cx,cy);X.lineTo(cx+Math.cos(T*.075)*22*s,cy+Math.sin(T*.075)*22*s);X.stroke();X.restore()}}
 X.restore();X.globalAlpha=1}

/* ====== v59 : coffres et portes (phase 5) ======
   Coffre : planches, sangles de fer rivetées, serrure dorée, gemme à la couleur de l'effet du coffre, ombre.
   Porte : encadrement en pierre taillée avec clé de voûte runique ; battants de bois cerclé de fer et sceau rouge qui palpite quand elle est fermée ;
   lumière dorée, rayons et halo sur le sol quand elle est ouverte. */
function rdChestBody(x,y){X.save();X.fillStyle='rgba(0,0,0,.38)';X.beginPath();X.ellipse(x,y+19,26,4.4,0,0,7);X.fill();
 X.strokeStyle='rgba(18,8,2,.7)';X.lineWidth=.8;for(const o of[-11,0,11]){X.beginPath();X.moveTo(x+o,y-3);X.lineTo(x+o+.4,y+17);X.stroke()}X.strokeStyle='rgba(255,220,160,.18)';X.beginPath();X.moveTo(x-10,y-2);X.lineTo(x-10,y+16);X.stroke();
 for(const o of[-15,10]){const g=X.createLinearGradient(x+o,0,x+o+6,0);g.addColorStop(0,'#c9ced8');g.addColorStop(.5,'#6a707c');g.addColorStop(1,'#2e323c');X.fillStyle=g;X.fillRect(x+o,y-4,6,21);X.strokeStyle='#120818';X.lineWidth=1;X.strokeRect(x+o,y-4,6,21);X.fillStyle='#e8f0ff';for(const yy of[-1,7,14]){X.beginPath();X.arc(x+o+3,y+yy,.8,0,7);X.fill()}}
 const g2=X.createLinearGradient(0,y+2,0,y+7);g2.addColorStop(0,'#aab0bc');g2.addColorStop(1,'#3a3e48');X.fillStyle=g2;X.fillRect(x-21,y+2.4,42,4);X.strokeStyle='#120818';X.lineWidth=1;X.strokeRect(x-21,y+2.4,42,4);
 const gd=X.createLinearGradient(0,y-3,0,y+9);gd.addColorStop(0,'#fbe9a0');gd.addColorStop(.6,'#c9a040');gd.addColorStop(1,'#6a4c14');X.fillStyle=gd;X.beginPath();X.roundRect?X.roundRect(x-5,y-3,10,12,2):X.rect(x-5,y-3,10,12);X.fill();X.stroke();X.fillStyle='#120818';X.beginPath();X.arc(x,y+2.4,1.5,0,7);X.fill();X.fillRect(x-.6,y+2.4,1.2,3.8);X.restore()}
function rdChestLid(x,y,col){X.save();X.beginPath();X.moveTo(x-22,y-4);X.quadraticCurveTo(x-22,y-28,x,y-28);X.quadraticCurveTo(x+22,y-28,x+22,y-4);X.quadraticCurveTo(x,y+2,x-22,y-4);X.closePath();X.clip();
 X.strokeStyle='rgba(18,8,2,.6)';X.lineWidth=.8;for(const o of[-11,11]){X.beginPath();X.moveTo(x+o,y-4);X.quadraticCurveTo(x+o*1.05,y-18,x+o*.5,y-28);X.stroke()}
 X.fillStyle='rgba(255,220,160,.2)';X.beginPath();X.ellipse(x-8,y-20,9,3.4,-.5,0,7);X.fill();
 for(const o of[-15,10]){const g=X.createLinearGradient(x+o,0,x+o+6,0);g.addColorStop(0,'#c9ced8');g.addColorStop(.5,'#6a707c');g.addColorStop(1,'#2e323c');X.fillStyle=g;X.fillRect(x+o,y-30,6,32);X.fillStyle='#e8f0ff';for(const yy of[-24,-16,-8]){X.beginPath();X.arc(x+o+3,yy+y,.8,0,7);X.fill()}}
 X.restore();iGem(X,x,y-8,2.9,col);X.save();X.strokeStyle='#120818';X.lineWidth=1.2;X.beginPath();X.moveTo(x-22,y-4);X.quadraticCurveTo(x-22,y-28,x,y-28);X.quadraticCurveTo(x+22,y-28,x+22,y-4);X.stroke();X.restore()}
function rdDoor(open){const T=G.t||0,pl=.75+.25*Math.sin(T*2.6);X.save();
 const arc=(o,y0)=>{X.beginPath();X.moveTo(164-o,y0);X.lineTo(164-o,30);X.quadraticCurveTo(164-o,2-o,200,2-o);X.quadraticCurveTo(236+o,2-o,236+o,30);X.lineTo(236+o,y0)};
 if(open){X.save();X.globalCompositeOperation='lighter';const g=X.createRadialGradient(200,14,2,200,34,92);g.addColorStop(0,'rgba(255,230,150,'+.55*pl+')');g.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=g;X.fillRect(120,0,160,130);for(let k=-3;k<=3;k++){X.fillStyle='rgba(255,226,140,'+.07*pl+')';X.beginPath();X.moveTo(200+k*5,10);X.lineTo(200+k*26,90);X.lineTo(200+k*26+14,90);X.lineTo(200+k*5+5,10);X.fill()}X.restore()}
 arc(0,36);X.closePath();const ig=X.createLinearGradient(0,2,0,34);if(open){ig.addColorStop(0,'#fff6c8');ig.addColorStop(1,'#d9a53a')}else{ig.addColorStop(0,'#5a3320');ig.addColorStop(1,'#1c0e08')}X.fillStyle=ig;X.fill();
 if(!open){X.save();arc(0,36);X.closePath();X.clip();X.strokeStyle='rgba(0,0,0,.55)';X.lineWidth=1;for(let k=0;k<9;k++){X.beginPath();X.moveTo(168+k*8,0);X.lineTo(168+k*8,36);X.stroke()}X.strokeStyle='rgba(255,200,150,.1)';for(let k=0;k<9;k++){X.beginPath();X.moveTo(169+k*8,0);X.lineTo(169+k*8,36);X.stroke()}
  for(const yy of[10,24]){const g=X.createLinearGradient(0,yy,0,yy+3.4);g.addColorStop(0,'#aab0bc');g.addColorStop(1,'#2e323c');X.fillStyle=g;X.fillRect(160,yy,80,3.4);X.fillStyle='#e8f0ff';for(let k=0;k<7;k++){X.beginPath();X.arc(170+k*10,yy+1.7,.7,0,7);X.fill()}}
  X.fillStyle='#050202';X.fillRect(199.2,0,1.6,36);X.save();X.shadowColor='#ff2a2a';X.shadowBlur=14*pl;X.strokeStyle='rgba(255,70,60,'+(.6+.4*pl)+')';X.lineWidth=1.8;X.beginPath();X.arc(200,17,6.4,0,7);X.moveTo(200,9);X.lineTo(200,25);X.moveTo(194,17);X.lineTo(206,17);X.stroke();X.restore();X.restore()}
 X.fillStyle='#3a3548';arc(9,38);X.lineTo(236,38);X.lineTo(164,38);X.closePath();arc(0,38);const fr=X.createLinearGradient(150,0,250,0);fr.addColorStop(0,'#2a2636');fr.addColorStop(.5,'#6a6478');fr.addColorStop(1,'#2a2636');X.beginPath();X.moveTo(155,38);X.lineTo(155,30);X.quadraticCurveTo(155,-7,200,-7);X.quadraticCurveTo(245,-7,245,30);X.lineTo(245,38);X.lineTo(236,38);X.lineTo(236,30);X.quadraticCurveTo(236,2,200,2);X.quadraticCurveTo(164,2,164,30);X.lineTo(164,38);X.closePath();X.fillStyle=fr;X.fill();X.strokeStyle='#0a0810';X.lineWidth=1.6;X.stroke();
 X.strokeStyle='rgba(0,0,0,.55)';X.lineWidth=1;for(let k=0;k<11;k++){const a=Math.PI+k/10*Math.PI,cx=200+Math.cos(a)*40,cy=30+Math.sin(a)*34,dx=Math.cos(a),dy=Math.sin(a);X.beginPath();X.moveTo(cx-dx*3.4,cy-dy*3.4);X.lineTo(cx+dx*8.4,cy+dy*8.4);X.stroke()}
 const kg=X.createLinearGradient(0,-9,0,6);kg.addColorStop(0,'#fbe9a0');kg.addColorStop(1,'#8a6a1c');X.fillStyle=kg;X.beginPath();X.moveTo(190,-6);X.lineTo(210,-6);X.lineTo(207,5);X.lineTo(193,5);X.closePath();X.fill();X.stroke();X.strokeStyle=open?'#fff':'#a82020';X.lineWidth=1.3;X.beginPath();X.moveTo(200,-3);X.lineTo(200,3);X.moveTo(196.6,0);X.lineTo(203.4,0);X.stroke();
 X.save();X.shadowColor=open?'#e8c872':'#a01818';X.shadowBlur=14;X.strokeStyle=open?'rgba(255,230,150,.7)':'rgba(190,40,40,.65)';X.lineWidth=1.2;arc(0,36);X.stroke();X.restore();X.restore()}

/* ====== v65 : éléments posés au sol propres à chaque univers (phase 2, suite) ======
   Ajoutés par-dessus le sol de base et sous les fissures : brins d'herbe et champignons, rides de sable et coquillages, pétales et ronces,
   os et glyphes du désert, plancton et rochers des abysses, dalles funéraires de la crypte, cendres et bûches calcinées, éclats et cercles de runes du vide. */
function rdFloorFeat(c,d){const x=c.getContext('2d'),K=DKN[d],P=K.p,rd=rng(d*313+17),f=K.f;x.save();x.beginPath();x.rect(52,52,536,296);x.clip();x.lineCap=x.lineJoin='round';
 const px=()=>60+rd()*520,py=()=>60+rd()*280,gl=(a,b,r,col,al)=>{const g=x.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,ra(col,al));g.addColorStop(1,ra(col,0));x.fillStyle=g;x.fillRect(a-r,b-r,r*2,r*2)};
 const blade=(a,b,h,col)=>{x.strokeStyle=col;x.lineWidth=1.3;for(let i=-1;i<=1;i++){x.beginPath();x.moveTo(a+i*1.6,b);x.quadraticCurveTo(a+i*3,b-h*.5,a+i*5+rd()*2,b-h);x.stroke()}};
 const bone=(a,b,r,al)=>{x.save();x.translate(a,b);x.rotate(r);x.globalAlpha=al;x.fillStyle='#d8d0b8';x.strokeStyle='#2a2418';x.lineWidth=.8;x.beginPath();x.roundRect?x.roundRect(-7,-1.4,14,2.8,1.4):x.rect(-7,-1.4,14,2.8);x.fill();x.stroke();for(const s of[-1,1]){x.beginPath();x.arc(s*7,-1,1.6,0,7);x.arc(s*7,1,1.6,0,7);x.fill()}x.restore()};
 if(f=='moss'){for(let i=0;i<90;i++)blade(px(),py(),6+rd()*7,ra(i%3?'#5aa04a':'#7fcf68',.75));for(let i=0;i<16;i++){x.fillStyle=ra(['#c8782a','#a85a1c','#d89a3a'][i%3],.7);x.beginPath();x.ellipse(px(),py(),3.4,1.8,rd()*3,0,7);x.fill()}for(let i=0;i<9;i++){const a=px(),b=py();for(let j=0;j<3;j++){const q=a+j*5-5,w=b+(j%2)*3;x.fillStyle='#e8e0c8';x.fillRect(q-.7,w,1.4,3.4);x.fillStyle=['#d84a4a','#e8e0c8','#c88a4a'][j];x.beginPath();x.ellipse(q,w,3,1.8,0,Math.PI,0);x.fill()}gl(a,b,16,'#9affb0',.25)}for(let i=0;i<14;i++){const t=i/13,a=70+t*500,b=250+Math.sin(t*5)*34;x.fillStyle='rgba(170,176,166,.55)';x.strokeStyle='rgba(10,20,10,.6)';x.lineWidth=1;x.beginPath();x.ellipse(a,b,12,6.4,Math.sin(t*5)*.3,0,7);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.18)';x.beginPath();x.ellipse(a-3,b-2,6,2,0,0,7);x.fill()}}
 else if(f=='water'){x.save();x.globalCompositeOperation='lighter';for(let i=0;i<12;i++){let a=px(),b=py();x.strokeStyle=ra('#bff4ff',.1);x.lineWidth=4;x.beginPath();x.moveTo(a,b);for(let j=0;j<6;j++){a+=22+rd()*10;b+=Math.sin(j+i)*14;x.lineTo(a,b)}x.stroke()}x.restore();x.strokeStyle='rgba(8,30,44,.28)';x.lineWidth=1.2;for(let i=0;i<50;i++){const a=px(),b=py();x.beginPath();x.arc(a,b,6+rd()*10,3.6,5.8);x.stroke()}for(let i=0;i<10;i++){const a=px(),b=py();x.strokeStyle='rgba(240,220,200,.8)';x.fillStyle='rgba(230,210,190,.8)';x.lineWidth=.9;x.beginPath();x.ellipse(a,b,4.6,3.4,rd()*3,0,7);x.fill();x.stroke();x.strokeStyle='rgba(120,90,70,.6)';x.beginPath();x.arc(a,b,2,0,5);x.stroke()}for(let i=0;i<8;i++){const a=px(),b=py();for(let j=0;j<4;j++){x.strokeStyle=['#e8788a','#f0a0b0','#d8607a','#e89ab0'][j];x.lineWidth=2.4;x.beginPath();x.moveTo(a+j*3-5,b);x.quadraticCurveTo(a+j*3-5+rd()*4-2,b-7,a+j*4-6,b-12-rd()*6);x.stroke()}}}
 else if(f=='thorn'){for(let i=0;i<80;i++){x.fillStyle=ra(['#ff9ac4','#ff6aa8','#e8c4dc','#c8407e'][i%4],.7);x.beginPath();x.ellipse(px(),py(),3.2,1.7,rd()*3,0,7);x.fill()}for(let i=0;i<7;i++){let a=px(),b=py();x.strokeStyle='rgba(18,6,16,.9)';x.lineWidth=3.6;x.beginPath();x.moveTo(a,b);const pts=[[a,b]];for(let j=0;j<6;j++){a+=rd()*36-6;b+=rd()*30-15;x.lineTo(a,b);pts.push([a,b])}x.stroke();x.strokeStyle='#2e1a2a';x.lineWidth=1.8;x.stroke();for(const p of pts){x.fillStyle='#e8dcc4';x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+4,p[1]-6);x.lineTo(p[0]+2,p[1]+1);x.fill()}}for(let i=0;i<6;i++){const a=px(),b=py();for(let j=0;j<3;j++){x.fillStyle=mx('#ff6aa8',-.4+j*.18);x.beginPath();x.arc(a+j,b-j,7-j*2,0,7);x.fill();x.strokeStyle='#2a0818';x.lineWidth=.8;x.stroke()}gl(a,b,18,'#ff6aa8',.28)}}
 else if(f=='sand'){x.lineWidth=1.3;for(let i=0;i<110;i++){const a=px(),b=py(),w=16+rd()*34;x.strokeStyle=ra(i%2?'#fff0c0':'#8a6a30',i%2?.22:.2);x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+w*.5,b-3-rd()*3,a+w,b+rd()*2);x.stroke()}x.save();x.strokeStyle=ra('#3a2a10',.22);x.lineWidth=3;x.beginPath();x.arc(320,200,110,0,7);x.stroke();x.lineWidth=1.4;x.beginPath();x.arc(320,200,90,0,7);x.stroke();for(let i=0;i<24;i++){const a=i*.2618;x.beginPath();x.moveTo(320+Math.cos(a)*90,200+Math.sin(a)*90);x.lineTo(320+Math.cos(a)*110,200+Math.sin(a)*110);x.stroke()}x.restore();for(let i=0;i<8;i++)bone(px(),py(),rd()*3,.8);for(let i=0;i<5;i++){const a=px(),b=py();x.fillStyle='rgba(255,240,200,.3)';x.beginPath();x.ellipse(a,b,34,7,0,0,7);x.fill()}}
 else if(f=='abyss'){x.strokeStyle='rgba(2,6,24,.5)';x.lineWidth=1.2;for(let i=0;i<60;i++){const a=px(),b=py();x.beginPath();x.arc(a,b,8+rd()*12,3.6,5.8);x.stroke()}for(let i=0;i<7;i++){const a=px(),b=py();x.fillStyle='#050818';blob(x,a,b,12+rd()*14,9,.4,rd);x.fill();x.strokeStyle='rgba(60,100,200,.4)';x.lineWidth=1.2;x.stroke();x.fillStyle='rgba(120,160,255,.14)';blob(x,a-3,b-3,6,7,.3,rd);x.fill()}for(let i=0;i<70;i++){const a=px(),b=py();gl(a,b,5+rd()*5,i%3?'#5affd8':'#3a6aff',.8)}for(let i=0;i<5;i++)bone(px(),py(),rd()*3,.55)}
 else if(f=='crypt'){for(let i=0;i<6;i++){const a=70+rd()*480,b=70+rd()*240;x.save();x.translate(a,b);x.rotate(rd()*.4-.2);x.fillStyle='rgba(60,76,64,.6)';x.strokeStyle='rgba(6,14,8,.8)';x.lineWidth=1.4;x.fillRect(-14,-24,28,48);x.strokeRect(-14,-24,28,48);x.strokeStyle='rgba(210,230,210,.5)';x.lineWidth=1.6;x.beginPath();x.moveTo(0,-16);x.lineTo(0,2);x.moveTo(-6,-9);x.lineTo(6,-9);x.stroke();x.strokeStyle='rgba(0,0,0,.4)';x.beginPath();x.moveTo(-12,10);x.lineTo(-4,14);x.lineTo(-8,20);x.stroke();x.restore()}for(let i=0;i<6;i++){const a=px(),b=py();x.fillStyle='#e8e0c8';x.strokeStyle='#0a0a0a';x.lineWidth=.9;x.beginPath();x.arc(a,b,4.2,0,7);x.fill();x.stroke();x.fillStyle='#0a0a0a';x.fillRect(a-2.6,b-1,1.8,2);x.fillRect(a+.8,b-1,1.8,2)}for(let i=0;i<5;i++){const a=px(),b=py();x.fillStyle='#efe6cc';x.fillRect(a-1.6,b-4,3.2,6);gl(a,b-6,14,'#ffd870',.55)}}
 else if(f=='ash'){for(let i=0;i<26;i++){x.fillStyle=ra(i%2?'#8a8480':'#4a4642',.4);blob(x,px(),py(),8+rd()*16,8,.5,rd);x.fill()}for(let i=0;i<6;i++){const a=px(),b=py();x.save();x.translate(a,b);x.rotate(rd()*3);x.fillStyle='#14100e';x.strokeStyle='#050404';x.lineWidth=1.2;x.fillRect(-18,-3.4,36,6.8);x.strokeRect(-18,-3.4,36,6.8);x.strokeStyle='#ff8a30';x.lineWidth=1;x.beginPath();x.moveTo(-12,0);x.lineTo(-4,1);x.lineTo(6,-1);x.stroke();x.restore();gl(a,b,16,'#ff7a22',.28)}for(let i=0;i<7;i++)bone(px(),py(),rd()*3,.55)}
 else if(f=='void'||f=='voidlite'||f=='frozen'){const col=f=='frozen'?'#c8e0ff':'#d8c0ff';x.save();x.strokeStyle=ra(col,.28);x.lineWidth=2.4;x.beginPath();x.arc(320,200,120,0,7);x.stroke();x.lineWidth=1.2;x.setLineDash([6,8]);x.beginPath();x.arc(320,200,100,0,7);x.stroke();x.setLineDash([]);for(let i=0;i<8;i++){const a=i*.785;x.beginPath();x.moveTo(320+Math.cos(a)*100,200+Math.sin(a)*100);x.lineTo(320+Math.cos(a+1.57)*100,200+Math.sin(a+1.57)*100);x.stroke()}x.restore();for(let i=0;i<90;i++){x.fillStyle=ra(i%4?'#ffffff':col,.6+rd()*.3);x.fillRect(px(),py(),1.2+rd(),1.2+rd())}for(let i=0;i<9;i++){const a=px(),b=py();x.save();x.translate(a,b);x.rotate(rd()*6);x.fillStyle=ra(col,.45);x.strokeStyle=ra('#fff',.55);x.lineWidth=.8;x.beginPath();x.moveTo(0,-7);x.lineTo(2.6,0);x.lineTo(0,5);x.lineTo(-2.6,0);x.closePath();x.fill();x.stroke();x.restore()}}
 x.restore()}

/* ====== v66 : objets d'énigmes (phase 5, fin) ======
   rdRune : piédestal de pierre octogonal à cuvette, gravé d'un glyphe (six variantes selon la position), éteint = gravure terne,
            allumé = gravure lumineuse, halo et étincelles qui montent.
   rdTile : dalle de pierre biseautée, avec un cadre gravé qui s'allume quand elle est active. */
function rdGlyph(g,x,y){const s=1;X.beginPath();
 if(g==0){X.moveTo(x-9,y+9);X.lineTo(x,y-11);X.lineTo(x+9,y+9);X.moveTo(x-6,y+2);X.lineTo(x+6,y+2)}
 else if(g==1){X.arc(x,y,9,0,7);X.moveTo(x,y-13);X.lineTo(x,y+13);X.moveTo(x-13,y);X.lineTo(x+13,y)}
 else if(g==2){X.moveTo(x-13,y);X.quadraticCurveTo(x,y-14,x+13,y);X.quadraticCurveTo(x,y+14,x-13,y);X.moveTo(x+3,y);X.arc(x,y,3,0,7)}
 else if(g==3){for(let k=0;k<30;k++){const a=k*.42,r=1+k*.38;X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}}
 else if(g==4){X.moveTo(x-9,y-3);X.lineTo(x,y-11);X.lineTo(x+9,y-3);X.moveTo(x-9,y+7);X.lineTo(x,y-1);X.lineTo(x+9,y+7)}
 else{X.moveTo(x-8,y-11);X.lineTo(x+8,y-11);X.lineTo(x,y);X.lineTo(x+8,y+11);X.lineTo(x-8,y+11);X.lineTo(x,y);X.lineTo(x-8,y-11)}X.stroke()}
function rdRune(x,y,on,col){const T=G&&G.t||0,c=col||'#5fd4ff',g=Math.abs(Math.floor(x*7+y*13))%6;X.save();
 X.fillStyle='rgba(0,0,0,.42)';X.beginPath();X.ellipse(x,y+3,21,17,0,0,7);X.fill();
 if(on){X.save();X.globalCompositeOperation='lighter';X.drawImage(glow(c),x-34,y-34,68,68);X.restore()}
 const oct=r=>{X.beginPath();for(let k=0;k<8;k++){const a=k*.785+.39;X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}X.closePath()};
 oct(19);const sg=X.createRadialGradient(x-6,y-6,2,x,y,24);sg.addColorStop(0,'#6a6678');sg.addColorStop(1,'#1c1a26');X.fillStyle=sg;X.fill();X.strokeStyle='#0a0810';X.lineWidth=2;X.stroke();X.strokeStyle='rgba(255,255,255,.2)';X.lineWidth=1;X.beginPath();X.arc(x,y,17,3.4,5);X.stroke();
 oct(14);const ig=X.createRadialGradient(x,y,1,x,y,15);ig.addColorStop(0,on?ra(c,.55):'#2a2838');ig.addColorStop(1,on?ra(c,.18):'#14121c');X.fillStyle=ig;X.fill();X.strokeStyle='#0a0810';X.lineWidth=1.4;X.stroke();
 X.lineCap=X.lineJoin='round';X.lineWidth=2.6;X.strokeStyle=on?'#effcff':'#6a6c84';X.shadowColor=on?c:'#000';X.shadowBlur=on?12:0;rdGlyph(g,x,y);X.shadowBlur=0;
 if(on){X.save();X.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const ph=(T*.7+i/4+x*.013)%1;X.globalAlpha=Math.sin(Math.PI*ph)*.8;X.drawImage(glow(c),x-9+Math.sin(ph*6+i)*8-3,y-6-ph*30,6,6)}X.restore()}
 X.restore()}
function rdTile(cx,cy,cs,on){const h=cs*.44,T=G&&G.t||0;X.save();X.fillStyle='rgba(0,0,0,.4)';X.fillRect(cx-h+2,cy-h+3,h*2,h*2);
 const g=X.createLinearGradient(cx-h,cy-h,cx+h,cy+h);g.addColorStop(0,'#5a566a');g.addColorStop(1,'#1e1c28');X.fillStyle=g;X.fillRect(cx-h,cy-h,h*2,h*2);X.strokeStyle='#0a0810';X.lineWidth=2;X.strokeRect(cx-h,cy-h,h*2,h*2);X.strokeStyle='rgba(255,255,255,.22)';X.lineWidth=1;X.beginPath();X.moveTo(cx-h+1,cy+h-1);X.lineTo(cx-h+1,cy-h+1);X.lineTo(cx+h-1,cy-h+1);X.stroke();
 const q=h*.62;X.fillStyle=on?'rgba(255,210,100,.55)':'rgba(8,6,14,.55)';X.fillRect(cx-q,cy-q,q*2,q*2);X.strokeStyle=on?'#ffe9a8':'#4a4660';X.lineWidth=1.6;X.shadowColor='#ffd24a';X.shadowBlur=on?16:0;X.strokeRect(cx-q,cy-q,q*2,q*2);X.shadowBlur=0;
 X.strokeStyle=on?'#fff6d0':'#5a5670';X.lineWidth=1.4;X.beginPath();X.moveTo(cx,cy-q*.6);X.lineTo(cx+q*.6,cy);X.lineTo(cx,cy+q*.6);X.lineTo(cx-q*.6,cy);X.closePath();X.stroke();
 if(on){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.5+.2*Math.sin(T*3+cx);X.drawImage(glow('#ffd24a'),cx-h*1.4,cy-h*1.4,h*2.8,h*2.8);X.restore()}X.restore()}

/* ====== v67 : boss segmentés en pièces articulées — premier boss (Arbre-gardien) ======
   Le sprite est découpé en six pièces dessinées séparément (racines, bras gauche, bras droit, tronc, visage, canopée), chacune avec son pivot
   et son ressort (spg). Elles réagissent au combat : les bras se lèvent à la préparation, s'abattent à la frappe, s'écartent et tremblent au
   changement de phase ; la canopée traîne derrière le mouvement et frémit ; le visage se redresse, plonge ou recule ; un coup reçu secoue toutes les pièces.
   À la mort, on revient à l'image entière et à son éclatement en bandes (inchangé). */
const BSEG={};
function rdSegParts(i){if(BSEG[i])return BSEG[i];if(i!=0||!BBP[0])return null;
 const names=['aura','roots','armL','armR','trunk','face','canopy'],cv={},cx={};for(const n of names){cv[n]=mkc(240*AR,240*AR);cx[n]=cv[n].getContext('2d');cx[n].scale(AR,AR);cx[n].lineJoin=cx[n].lineCap='round'}
 const P=Object.assign({},BBP[0],{rd:rng(777)}),g=cx.aura.createRadialGradient(120,120,20,120,120,118);g.addColorStop(0,ra(P.lt,.4));g.addColorStop(1,ra(P.lt,0));cx.aura.fillStyle=g;cx.aura.fillRect(0,0,240,240);
 bb0(cx,P);for(const n of names)if(n!='aura')rdPaint(cv[n]);return BSEG[i]={cv}}
function rdSegAnim(b,a,dt){const g=a.sg=a.sg||{L:{p:0,v:0},R:{p:0,v:0},cn:{p:0,v:0},fc:{p:0,v:0},fy:{p:0,v:0},tk:{p:0,v:0}};
 const T=G.t,st=b.st,u=b.stT,kw=st=='wind'?cl(u/(b.wl||.5),0,1):0,ka=st=='atk'?1-cl(u/.35,0,1):0;
 if(b.h>0&&!a.hs){a.hs=1;g.L.v-=5;g.R.v-=5;g.cn.v+=6;g.fc.v-=4;g.tk.v+=2;g.fy.v+=30}if(b.h<=0)a.hs=0;
 let L=Math.sin(T*1.1)*.05+.04,R2=Math.sin(T*1.1+1.4)*.05+.04,cn=Math.sin(T*1.7)*.035,fc=Math.sin(T*.9+.5)*.03,fy=0,tk=0;
 cn+=-(a.rot.v||0)*.25;
 if(st=='wind'){L=R2=.2+.6*kw+Math.sin(T*28)*.03*kw;fc=-.12*kw;tk=-.05*kw;cn=Math.sin(T*22)*.04*kw}
 else if(st=='atk'){L=R2=-1*ka+.25*(1-ka);fc=.1*ka;fy=7*ka;cn=.12*ka;tk=.04*ka}
 else if(st=='phase'){L=R2=.95+Math.sin(T*40)*.05;cn=Math.sin(T*36)*.06;fc=Math.sin(T*50)*.03}
 spg(g.L,L,90,7,dt);spg(g.R,R2,90,7,dt);spg(g.cn,cn,60,5,dt);spg(g.fc,fc,120,9,dt);spg(g.fy,fy,140,10,dt);spg(g.tk,tk,150,12,dt)}
function rdBossSeg(b,a,z,T,kw,ka){const S=rdSegParts(G.d);if(!S||!a.sg)return false;const g=a.sg,k=z/240,cv=S.cv;
 const part=(c,px,py,rot,sxx,syy,tx,ty)=>{const qx=(px-120)*k,qy=(py-120)*k;X.save();X.translate(qx+(tx||0)*k,qy+(ty||0)*k);X.rotate(rot||0);X.scale(sxx||1,syy||1);X.translate(-qx,-qy);X.drawImage(c,-z/2,-z/2,z,z);X.restore()};
 X.drawImage(cv.aura,-z/2,-z/2,z,z);part(cv.roots,120,214,0);
 part(cv.armL,86,112,g.L.p);part(cv.armR,154,112,-g.R.p);
 part(cv.trunk,120,226,g.tk.p);
 part(cv.face,120,106,g.fc.p+g.tk.p,1+kw*.04,1-kw*.03,0,g.fy.p);
 part(cv.canopy,120,70,g.cn.p+g.tk.p,1+kw*.12+ka*.06,1+kw*.1,0,g.fy.p*.4);return true}

/* ====== v68 : segmentation générique des personnages (20 boss restants + monstres) ======
   Le sprite entier est découpé une seule fois en pièces (polygones tracés sur le dessin) : chaque pièce devient une petite image
   avec un pivot et un ressort. Le « reste » est le sprite moins les pièces (trous aux mêmes endroits), donc au repos l'image est
   exactement la même qu'avant. Pendant le combat chaque pièce bouge à sa façon : bras, tête, ailes, tentacules, jambes, robe.
   Comme pour le premier boss (v67), la mort garde l'éclatement en bandes. */
const SGS={};
function rdSegPath(x,p,ox,oy){x.beginPath();for(let i=0;i<p.length;i++){const q=p[i];i?x.lineTo(q[0]+ox,q[1]+oy):x.moveTo(q[0]+ox,q[1]+oy)}x.closePath()}
/* key : nom de cache ; src : sprite entier ; specs : [[nom,polygone,pivotX,pivotY,{reglages}],...] ; specs.rem : réglages du reste */
function rdShrink(poly){let cx=0,cy=0;for(const q of poly){cx+=q[0];cy+=q[1]}cx/=poly.length;cy/=poly.length;let r=1;for(const q of poly){const d=Math.hypot(q[0]-cx,q[1]-cy);if(d>r)r=d}const f=Math.max(.7,1-2.6/r);return poly.map(q=>[cx+(q[0]-cx)*f,cy+(q[1]-cy)*f])}
function rdSegMake(key,src,specs,base){if(SGS[key])return SGS[key];const W=src.width,H=src.height,out=[],holes=[];let full=0,r=base&&W!==base?W/base:1;
 for(const sp of specs){const n=sp[0],poly=r==1?sp[1]:sp[1].map(q=>[q[0]*r,q[1]*r]),px=sp[2]*r,py=sp[3]*r,pr=sp[4]||{};let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const q of poly){if(q[0]<x0)x0=q[0];if(q[1]<y0)y0=q[1];if(q[0]>x1)x1=q[0];if(q[1]>y1)y1=q[1]}
  const pad=6;x0=Math.max(0,Math.floor(x0-pad));y0=Math.max(0,Math.floor(y0-pad));x1=Math.min(W,Math.ceil(x1+pad));y1=Math.min(H,Math.ceil(y1+pad));
  const c=mkc(x1-x0,y1-y0),x=c.getContext('2d');x.drawImage(src,-x0,-y0);x.globalCompositeOperation='destination-in';
  x.save();x.shadowColor='#fff';x.shadowBlur=5;x.fillStyle='#fff';rdSegPath(x,poly,-x0,-y0);x.fill();x.restore();
  out.push({n,c,x:x0,y:y0,pv:[px,py],pr});if(pr.full)full=1;else holes.push(poly)}
 if(!full){const c=mkc(W,H),x=c.getContext('2d');x.drawImage(src,0,0);x.globalCompositeOperation='destination-out';x.fillStyle='#fff';
  for(const p of holes){rdSegPath(x,rdShrink(p),0,0);x.fill()}
  const rp=specs.rem||{},rv=rp.pv?[rp.pv[0]*r,rp.pv[1]*r]:[W/2,H/2];out.push({n:'#',c,x:0,y:0,pv:rv,pr:rp})}
 return SGS[key]={parts:out,W,H}}
const rmA=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
/* secteur circulaire centré sur l'articulation : la pièce tourne dans son propre secteur, donc elle reste couverte (pas de trou) */
const rmS=(cx,cy,r,a0,a1,n)=>{const P=[[cx,cy]];n=n||10;for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;P.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}return P};
/* réglages : a amplitude au repos, f fréquence, ph décalage, w rotation pendant la préparation, k rotation à la frappe,
   q tremblement au changement de phase, wy/ky décalage vertical (préparation / frappe), spin rotation continue, hit secousse reçue */
const SGB={
1:[['head',rmS(120,148,132,195,345,12),120,148,{a:.02,f:.9,w:-.1,k:.16,wy:-2,ky:2}],
   ['tentL',rmS(120,150,140,95,190,10),120,150,{a:.03,f:1.3,w:.12,k:-.18,hity:1}],
   ['tentR',rmS(120,150,140,-10,85,10),120,150,{a:.03,f:1.3,ph:1.5,w:.14,k:-.22}]],
2:[['head',rmS(120,94,112,200,340,12),120,94,{a:.025,f:1,w:-.1,k:.16,wy:-2,ky:3}],
   ['armL',rmS(78,100,150,50,210,12),78,100,{a:.03,f:1.2,w:-.3,k:.36}],
   ['armR',rmS(162,100,150,-30,130,12),162,100,{a:.03,f:1.2,ph:1,w:.3,k:-.36}],
   ['legs',rmA(70,186,100,52),120,190,{a:.02,f:1.1,w:.04,k:-.08}]],
3:[['head',rmS(120,116,130,190,350,12),120,116,{a:.02,f:.85,w:-.1,k:.16}],
   ['armL',rmS(100,110,120,55,200,10),100,110,{a:.03,f:1.3,w:-.28,k:.34}],
   ['armR',rmS(140,110,120,-20,125,10),140,110,{a:.03,f:1.3,ph:1,w:.28,k:-.34}],
   ['skirt',rmS(120,186,100,15,165,10),120,186,{a:.025,f:1.1,w:-.05,k:.1}]],
4:[['head',rmS(120,144,132,195,345,12),120,144,{a:.025,f:1,w:-.12,k:.18,wy:-3,ky:4}],
   ['armL',rmS(70,132,140,45,205,10),70,132,{a:.035,f:1.2,w:-.28,k:.32}],
   ['armR',rmS(170,132,140,-25,135,10),170,132,{a:.035,f:1.2,ph:1,w:.28,k:-.32}],
   ['legs',rmA(56,200,128,38),120,204,{a:.02,f:1.1,w:.04,k:-.08}]],
5:[['flower',rmS(120,118,120,190,350,12),120,118,{a:.03,f:1.2,w:-.14,k:.2,wy:-3}],
   ['budL',rmS(86,112,84,200,330,8),86,112,{a:.03,f:1.5,w:-.2,k:.26}],
   ['budR',rmS(154,112,84,210,340,8),154,112,{a:.03,f:1.5,ph:1,w:.2,k:-.26}],
   ['rootL',rmA(0,204,120,36),120,206,{a:.02,f:1.2,w:.08,k:-.1}],
   ['rootR',rmA(120,204,120,36),120,206,{a:.02,f:1.2,ph:1,w:.08,k:-.1}]],
6:[['head',rmS(120,152,150,195,345,12),120,152,{a:.02,f:.9,w:-.1,k:.16}],
   ['armL',rmS(68,142,124,50,205,10),68,142,{a:.03,f:1.3,w:-.26,k:.32}],
   ['armR',rmS(172,142,124,-25,130,10),172,142,{a:.03,f:1.3,ph:1,w:.26,k:-.32}],
   ['skirt',rmS(120,198,92,15,165,10),120,198,{a:.025,f:1.1,w:-.05,k:.1}]],
7:[['wingL',rmS(110,120,150,110,250,12),110,120,{a:.025,f:1.6,w:-.26,k:.32}],
   ['wingR',rmS(130,120,150,-70,70,12),130,120,{a:.025,f:1.6,ph:1,w:.26,k:-.32}],
   ['head',rmS(120,120,100,200,340,12),120,120,{a:.02,f:1,w:-.1,k:.16,wy:-2,ky:3}],
   ['legs',rmA(74,190,92,48),120,194,{a:.02,f:1.1,w:.04,k:-.08}]],
8:[['armL',rmS(76,98,150,50,210,12),76,98,{a:.03,f:1.2,w:-.3,k:.36}],
   ['armR',rmS(164,98,150,-30,130,12),164,98,{a:.03,f:1.2,ph:1,w:.3,k:-.36}],
   ['head',rmS(120,96,110,195,345,12),120,96,{a:.02,f:1,w:-.1,k:.16,wy:-2,ky:3}],
   ['legs',rmA(52,186,136,52),120,190,{a:.02,f:1.1,w:.04,k:-.08}]],
9:[['galaxy',rmA(0,0,240,240),120,120,{full:1,spin:.055,a:.02,f:1.1,w:.06,k:.1}],
   ['core',rmA(86,84,70,72),120,120,{a:.02,f:2.2,k:.05}]],
10:[['head',rmS(120,134,110,195,345,12),120,134,{a:.03,f:1.1,w:-.12,k:.18}],
   ['armL',rmS(92,140,110,55,200,10),92,140,{a:.04,f:1.6,w:-.34,k:.42}],
   ['armR',rmS(148,140,110,-20,125,10),148,140,{a:.04,f:1.6,ph:1,w:.34,k:-.42}],
   ['skirt',rmS(120,196,100,15,165,10),120,196,{a:.025,f:1.2,w:-.06,k:.12}]],
11:[['crown',rmS(120,62,72,190,350,10),120,62,{a:.025,f:1.1,w:-.08,k:.14}],
   ['legs',rmS(120,202,70,20,160,10),120,202,{a:.04,f:1.4,w:.18,k:-.22}]],
12:[['shards',rmA(0,0,240,240),120,120,{full:1,spin:-.05,a:.015,f:1.4,w:0,k:.03}],
   ['core',rmA(64,64,112,112),120,120,{a:.03,f:1.8,w:-.05,k:.12}]],
13:[['armL',rmS(78,102,150,50,210,12),78,102,{a:.03,f:1.2,w:-.3,k:.36}],
   ['armR',rmS(162,102,150,-30,130,12),162,102,{a:.03,f:1.2,ph:1,w:.3,k:-.36}],
   ['head',rmS(120,92,100,195,345,12),120,92,{a:.02,f:1,w:-.1,k:.16}],
   ['legs',rmA(60,192,120,46),120,196,{a:.02,f:1.1,w:.04,k:-.08}]],
14:[['wingL',rmS(106,100,150,100,245,12),106,100,{a:.025,f:1.7,w:-.28,k:.34}],
   ['wingR',rmS(134,100,150,-65,80,12),134,100,{a:.025,f:1.7,ph:1,w:.28,k:-.34}],
   ['head',rmS(120,114,110,195,345,12),120,114,{a:.03,f:1.1,w:-.14,k:.2,wy:-2,ky:3}]],
15:[['arch',rmA(40,22,160,214),120,120,{a:.02,f:.8,w:-.05,k:.08}],
   ['figure',rmA(68,44,104,182),120,228,{a:.012,f:1.2,k:.03}]],
16:[['head',rmS(120,112,130,190,350,12),120,112,{a:.02,f:.95,w:-.1,k:.16}],
   ['armL',rmS(80,116,120,50,205,10),80,116,{a:.03,f:1.3,w:-.24,k:.3}],
   ['armR',rmS(160,116,120,-25,130,10),160,116,{a:.03,f:1.3,ph:1,w:.24,k:-.3}],
   ['robe',rmS(120,190,100,15,165,10),120,190,{a:.025,f:1.1,w:-.05,k:.1}]],
17:[['head',rmS(120,100,110,195,345,12),120,100,{a:.02,f:1,w:-.1,k:.16}],
   ['armL',rmS(100,104,140,45,205,12),100,104,{a:.03,f:1.2,w:-.28,k:.34}],
   ['armR',rmS(140,104,140,-25,135,12),140,104,{a:.03,f:1.2,ph:1,w:.28,k:-.34}],
   ['skirt',rmS(120,184,110,15,165,10),120,184,{a:.025,f:1.1,w:-.05,k:.1}]],
18:[['arcs',rmS(120,144,140,195,345,12),120,144,{a:.02,f:1.3,w:-.14,k:.18}],
   ['body',rmA(76,118,88,98),120,170,{a:.02,f:1.2,w:-.04,k:.06,wy:-2}]],
19:[['hood',rmS(120,114,120,190,350,12),120,114,{a:.02,f:1,w:-.1,k:.16}],
   ['hour',rmA(80,124,80,92),120,170,{a:.02,f:1.6,w:-.03,k:.08}],
   ['armL',rmS(84,108,120,55,200,10),84,108,{a:.03,f:1.3,w:-.24,k:.3}],
   ['armR',rmS(156,108,120,-20,125,10),156,108,{a:.03,f:1.3,ph:1,w:.24,k:-.3}]],
20:[['ring',rmA(0,0,240,240),120,120,{full:1,spin:.04,a:.015,f:1.5,w:.03,k:.06}],
   ['eye',rmA(80,80,80,80),120,120,{a:.03,f:1.5,w:-.04,k:.1}]]};
SGB[11].rem={a:.02,f:.7,w:-.04,k:.06};
const SGF={
0:[['head',rmS(64,58,80,195,345,12),64,58,{a:.03,f:1.6,w:-.12,k:.18,wy:-2,ky:3}],
   ['pawL',rmA(10,92,52,34),58,96,{a:.03,f:1.8,w:.1,k:-.18}],
   ['pawR',rmA(66,92,52,34),70,96,{a:.03,f:1.8,ph:1,w:.12,k:-.2}]],
1:[['head',rmS(64,86,88,195,345,12),64,86,{a:.025,f:1.1,w:-.1,k:.16}],
   ['tentL',rmS(64,82,84,95,190,10),64,82,{a:.04,f:1.5,w:.12,k:-.16}],
   ['tentR',rmS(64,82,84,-10,85,10),64,82,{a:.04,f:1.5,ph:1.6,w:.14,k:-.2}]],
2:[['head',rmS(64,68,70,195,345,12),64,68,{a:.025,f:1.2,w:-.1,k:.16}],
   ['armL',rmS(40,56,84,50,205,10),40,56,{a:.03,f:1.4,w:-.26,k:.32}],
   ['armR',rmS(88,56,84,-25,130,10),88,56,{a:.03,f:1.4,ph:1,w:.26,k:-.32}]],
3:[['hood',rmS(64,74,82,195,345,12),64,74,{a:.025,f:1,w:-.08,k:.14}],
   ['slvL',rmS(38,66,76,55,200,10),38,66,{a:.03,f:1.5,w:-.2,k:.26}],
   ['slvR',rmS(90,66,76,-20,125,10),90,66,{a:.03,f:1.5,ph:1,w:.2,k:-.26}]],
4:[['head',rmS(64,100,100,195,345,12),64,100,{a:.03,f:1.4,w:-.12,k:.18,wy:-2,ky:3}],
   ['bodyL',rmA(0,84,64,44),58,98,{a:.02,f:1.6,w:.08,k:-.1}],
   ['bodyR',rmA(64,84,64,44),70,98,{a:.02,f:1.6,ph:1.1,w:.08,k:-.1}]],
5:[['skull',rmS(64,62,70,195,345,12),64,62,{a:.03,f:1.5,w:-.12,k:.18,wy:-2,ky:3}],
   ['armL',rmS(38,60,84,55,200,10),38,60,{a:.03,f:1.6,w:-.24,k:.3}],
   ['armR',rmS(90,60,84,-20,125,10),90,60,{a:.03,f:1.6,ph:1,w:.24,k:-.3}]],
6:[['head',rmS(64,68,70,195,345,12),64,68,{a:.03,f:1.5,w:-.12,k:.18,wy:-2,ky:3}],
   ['wingL',rmS(46,58,86,100,245,10),46,58,{a:.03,f:2.2,w:-.36,k:.44}],
   ['wingR',rmS(82,58,86,-65,80,10),82,58,{a:.03,f:2.2,ph:1,w:.36,k:-.44}]],
7:[['orb',rmA(0,0,128,128),64,62,{full:1,a:.03,f:1.1,w:-.03,k:.05}],
   ['eye',rmA(36,26,56,60),64,60,{a:.02,f:2,w:0,k:.06}]]};
function rdSegSpr(g,n,pr){return g[n]||(g[n]={p:0,v:0,Y:{p:0,v:0}})}
function rdSegStep(g,S,st,kw,ka,dt,T,hit){const gs=g||{};for(const p of S.parts){const pr=p.pr||{},s=rdSegSpr(gs,p.n);
 let t=(pr.spin?T*pr.spin:0)+(pr.a||0)*Math.sin(T*(pr.f||1)+(pr.ph||0)),dy=0;
 if(st=='wind'){t+=(pr.w||0)*kw;dy+=(pr.wy||0)*kw}else if(st=='atk'){t+=(pr.k||0)*ka;dy+=(pr.ky||0)*ka}
 else if(st=='phase')t+=(pr.q||0)*Math.sin(T*38+(pr.ph||0));
 if(hit){s.v+=(pr.hit||-2.2);s.Y.v+=(pr.hity||0)}
 spg(s,t,pr.spr||90,pr.dmp||8,dt);spg(s.Y,dy,pr.spr||90,pr.dmp||8,dt)}}
function rdSegAnimG(b,a,dt){const S=SGB[G.d];if(!S)return;const g=a.sg=a.sg||{};
 const T=G.t,st=b.st,u=b.stT,kw=st=='wind'?cl(u/(b.wl||.5),0,1):0,ka=st=='atk'?1-cl(u/.35,0,1):0,hh=b.h>0&&!a.sgh;if(hh)a.sgh=1;if(b.h<=0)a.sgh=0;
 for(const p of S){const pr=p[4]||{},s=rdSegSpr(g,p[0]);let t=(pr.spin?T*pr.spin:0)+(pr.a||0)*Math.sin(T*(pr.f||1)+(pr.ph||0)),dy=0;
  if(st=='wind'){t+=(pr.w||0)*kw;dy+=(pr.wy||0)*kw}else if(st=='atk'){t+=(pr.k||0)*ka;dy+=(pr.ky||0)*ka}
  else if(st=='phase')t+=(pr.q||0)*Math.sin(T*38+(pr.ph||0));
  if(hh){s.v+=(pr.hit||-2.2);s.Y.v+=(pr.hity||0)}
  spg(s,t,pr.spr||90,pr.dmp||8,dt);spg(s.Y,dy,pr.spr||90,pr.dmp||8,dt)}}
function rdBossSegG(b,a,z){const S=SGB[G.d];if(!S||!a.sg)return false;const im=spr('boss_'+G.d,()=>gBoss(G.d)),B=rdSegMake('boss_'+G.d,im,S,240),k=z/B.W,g=a.sg;
 /* v90 : les pièces sont dessinées dans l'espace du sprite (0..W) ; sans ce recentrage le boss
    apparaissait décalé de z/2 vers le bas et la droite par rapport à son ancre, donc à sa hitbox. */
 X.save();X.scale(k,k);X.translate(-B.W/2,-B.H/2);
 for(const p of B.parts){const s=g[p.n]||{p:0,Y:{p:0}};X.save();X.translate(p.pv[0],p.pv[1]);X.rotate(s.p);X.translate(0,s.Y.p);X.translate(-p.pv[0],-p.pv[1]);X.drawImage(p.c,p.x,p.y);X.restore()}X.restore();return true}
function rdMobSeg(e,dt){const S=SGF[FAM[G.d]];if(!S)return null;const im=spr('mob_'+G.d+e.t,()=>gMob(G.d,e.t)),Sg=rdSegMake('mob_'+G.d+e.t,im,S,128);
 const st=e.st,T=G.t,kw=st=='wind'?cl(e.stT/(e.t=='c'?.45:.55),0,1):0,ka=st=='atk'?1:0,hh=e.h>0&&!e.sgh;if(hh)e.sgh=1;if(e.h<=0)e.sgh=0;
 rdSegStep(e.sg,Sg,st,kw,ka,dt||.016,T,hh);return Sg}
function rdMobSegDraw(e,Sg,zs){const k=60*zs/(Sg.W||128),g=e.sg||{},h=.44;X.save();X.translate(-30*zs,-34*zs);X.scale(k,k);
 for(const p of Sg.parts){const s=g[p.n]||{p:0,Y:{p:0}};X.save();X.translate(p.pv[0],p.pv[1]);X.rotate(s.p);X.translate(0,s.Y.p);X.translate(-p.pv[0],-p.pv[1]);X.drawImage(p.c,p.x,p.y);X.restore()}X.restore()}
