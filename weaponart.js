/* ====== v56 : armes standard redessinées (phase 5) — épée, dague, hache, lance ======
   Dessinées le long de +x depuis la poignée (comme weapon() de hero.js). Utilisées par le héros et par les icônes d'objets.
   v = variante 0..8 : forme de la garde, gouttière de la lame, pommeau ; gc = couleur de la gemme / des runes (rareté dans les icônes). */
function wStd(c,k,gl,v,gc){v=v|0;gc=gc||'#d8404e';const OL='rgba(4,7,14,.92)',g3=v%3,f3=Math.floor(v/3)%3,p3=(v+2)%3;
 const steel=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fbfdff');g.addColorStop(.5,'#b4c2d8');g.addColorStop(1,'#56657e');return g};
 const dark=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#8c9cb6');g.addColorStop(1,'#323f56');return g};
 const gold=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fbe9a0');g.addColorStop(.55,'#c9a040');g.addColorStop(1,'#6a4c14');return g};
 const gem=(x,y,r)=>{c.save();c.shadowColor=gc;c.shadowBlur=3;c.fillStyle=gc;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore();c.strokeStyle=OL;c.lineWidth=.5;c.stroke();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-r*.3,y-r*.35,r*.35,0,7);c.fill()};
 const wrap=(a0,b0,w,col)=>{c.strokeStyle=OL;c.lineWidth=w+1.3;c.beginPath();c.moveTo(a0,0);c.lineTo(b0,0);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=.7;for(let i=a0+.8;i<b0;i+=1.5){c.beginPath();c.moveTo(i,-w/2);c.lineTo(i+.9,w/2);c.stroke()}c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=.6;c.beginPath();c.moveTo(a0,-w*.3);c.lineTo(b0,-w*.3);c.stroke()};
 const nick=(x,y,s)=>{c.fillStyle='rgba(4,7,14,.85)';c.beginPath();c.moveTo(x-.8,y);c.lineTo(x,y+s*1.1);c.lineTo(x+.8,y);c.fill()};
 c.lineCap='round';c.lineJoin='round';
 if(gl){const g=c.createRadialGradient(18,0,1,18,0,34);g.addColorStop(0,'rgba(255,230,150,.75)');g.addColorStop(1,'rgba(255,230,150,0)');c.fillStyle=g;c.fillRect(-14,-34,76,68)}
 if(k=='Dague'){const l=14,w=2.7;
  c.beginPath();c.moveTo(1.5,-1.5);c.quadraticCurveTo(l*.38,-w*1.15,l*.8,-w*.5);c.lineTo(l,0);c.lineTo(l*.8,w*.5);c.quadraticCurveTo(l*.38,w*1.15,1.5,1.5);c.closePath();c.fillStyle=dark(0,0,0,w);c.fill();
  c.beginPath();c.moveTo(1.5,-1.5);c.quadraticCurveTo(l*.38,-w*1.15,l*.8,-w*.5);c.lineTo(l,0);c.lineTo(1.5,0);c.closePath();c.fillStyle=steel(0,-w,0,0);c.fill();
  c.beginPath();c.moveTo(1.5,-1.5);c.quadraticCurveTo(l*.38,-w*1.15,l*.8,-w*.5);c.lineTo(l,0);c.lineTo(l*.8,w*.5);c.quadraticCurveTo(l*.38,w*1.15,1.5,1.5);c.closePath();c.strokeStyle=OL;c.lineWidth=.85;c.stroke();
  c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.55;c.beginPath();c.moveTo(3,-.5);c.lineTo(l*.8,-.2);c.stroke();
  if(v%2){c.fillStyle='rgba(4,7,14,.8)';for(let i=0;i<4;i++){c.beginPath();c.moveTo(3+i*2.6,w*.9);c.lineTo(4.3+i*2.6,w*.9+1.5);c.lineTo(5.6+i*2.6,w*.8);c.fill()}}
  c.strokeStyle=OL;c.lineWidth=3.2;c.beginPath();c.moveTo(1.4,-4);c.lineTo(1.4,4);c.stroke();c.strokeStyle=gold(0,-4,0,4);c.lineWidth=2;c.stroke();gem(1.4,0,.9);
  wrap(-4.2,.4,2.3,'#2a1c28');c.fillStyle=gold(-7,-2,-4,2);c.beginPath();c.arc(-5,0,1.9,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke()}
 else if(k=='Hache'){
  c.strokeStyle=OL;c.lineWidth=4.2;c.beginPath();c.moveTo(-7,0);c.lineTo(24,0);c.stroke();const wg=c.createLinearGradient(0,-2,0,2);wg.addColorStop(0,'#8a5c34');wg.addColorStop(1,'#4a2c16');c.strokeStyle=wg;c.lineWidth=3;c.stroke();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.6;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-4+i*5,-.8);c.lineTo(-1+i*5,.9);c.stroke()}
  wrap(-4,3,3.1,'#2e1c12');wrap(13,17,3.2,'#2e1c12');c.fillStyle=steel(-9,-2,-6,2);c.beginPath();c.moveTo(-6.8,-1.9);c.lineTo(-10.6,0);c.lineTo(-6.8,1.9);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  const hd=(sgn,sc)=>{c.save();c.scale(1,sgn);c.beginPath();c.moveTo(17,-1.6);c.quadraticCurveTo(19,-15*sc,32,-12*sc);c.quadraticCurveTo(27,-5*sc,30,1.2);c.lineTo(17,1.6);c.closePath();c.fillStyle=steel(18,-14*sc,30,2);c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.7;c.beginPath();c.moveTo(25*(1),-12*sc);c.quadraticCurveTo(31,-9*sc,29.2,-3*sc);c.stroke();c.strokeStyle='rgba(30,40,60,.6)';c.lineWidth=.6;c.beginPath();c.moveTo(21,-3);c.quadraticCurveTo(23.5,-9*sc,28,-9*sc);c.stroke();nick(28,-6*sc,-1*1);c.restore()};
  hd(1,1);if(v%3==1)hd(-1,1);else if(v%3==2){c.fillStyle=steel(13,-2,17,2);c.beginPath();c.moveTo(17.4,-1.7);c.lineTo(11,-.2);c.lineTo(17.4,1.7);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();hd(-1,.55)}else{c.fillStyle=steel(13,-2,17,2);c.beginPath();c.moveTo(17.4,-1.7);c.lineTo(11.5,-.2);c.lineTo(17.4,1.7);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke()}
  c.fillStyle=gold(16,-2,19,2);c.fillRect(16.4,-2.2,2,4.4);c.strokeStyle=OL;c.lineWidth=.5;c.strokeRect(16.4,-2.2,2,4.4);gem(17.4,0,.9)}
 else if(k=='Lance'){
  c.strokeStyle=OL;c.lineWidth=3.6;c.beginPath();c.moveTo(-10,0);c.lineTo(30,0);c.stroke();const wg=c.createLinearGradient(0,-1.6,0,1.6);wg.addColorStop(0,'#8a5c34');wg.addColorStop(1,'#4a2c16');c.strokeStyle=wg;c.lineWidth=2.5;c.stroke();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.55;for(let i=0;i<8;i++){c.beginPath();c.moveTo(-8+i*5,-.7);c.lineTo(-5.5+i*5,.8);c.stroke()}
  wrap(2,9,2.8,'#2e1c12');c.fillStyle=steel(-14,-2,-10,2);c.beginPath();c.moveTo(-9.6,-1.6);c.lineTo(-14,0);c.lineTo(-9.6,1.6);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  c.strokeStyle='#b8323a';c.lineWidth=1.7;for(let i=0;i<3;i++){c.beginPath();c.moveTo(26.6,.6);c.quadraticCurveTo(24-i*1.2,4+i*1.7,21-i*2,7+i*2.2+Math.sin(i)*.6);c.stroke()}c.strokeStyle='rgba(255,140,140,.5)';c.lineWidth=.5;c.beginPath();c.moveTo(26,.8);c.quadraticCurveTo(24,4,21.5,6.6);c.stroke();
  for(const x of[26.4,28.6]){c.fillStyle=gold(x-1,-3,x+1,3);c.fillRect(x-.9,-2.6,1.8,5.2);c.strokeStyle=OL;c.lineWidth=.5;c.strokeRect(x-.9,-2.6,1.8,5.2)}
  c.beginPath();c.moveTo(30,0);if(v%2){c.lineTo(32.4,-4.8);c.lineTo(34.4,-3.4);c.quadraticCurveTo(40,-4.4,47,0);c.quadraticCurveTo(40,4.4,34.4,3.4);c.lineTo(32.4,4.8)}else{c.quadraticCurveTo(34,-5.8,47,0);c.quadraticCurveTo(34,5.8,30,0)}c.closePath();c.fillStyle=dark(0,0,0,5);c.fill();
  c.beginPath();c.moveTo(30,0);if(v%2){c.lineTo(32.4,-4.8);c.lineTo(34.4,-3.4);c.quadraticCurveTo(40,-4.4,47,0)}else{c.quadraticCurveTo(34,-5.8,47,0)}c.lineTo(30,0);c.fillStyle=steel(0,-5,0,0);c.fill();
  c.beginPath();c.moveTo(30,0);if(v%2){c.lineTo(32.4,-4.8);c.lineTo(34.4,-3.4);c.quadraticCurveTo(40,-4.4,47,0);c.quadraticCurveTo(40,4.4,34.4,3.4);c.lineTo(32.4,4.8)}else{c.quadraticCurveTo(34,-5.8,47,0);c.quadraticCurveTo(34,5.8,30,0)}c.closePath();c.strokeStyle=OL;c.lineWidth=.85;c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.55;c.beginPath();c.moveTo(33,-.4);c.lineTo(45,-.1);c.stroke()}
 else{const l=27,w=3.3,tip=v%2?.92:.96;
  const bl=()=>{c.beginPath();c.moveTo(2,-w);c.lineTo(l*.55,-w*.92);c.quadraticCurveTo(l*.84,-w*.8,l*.9,-w*.3);c.lineTo(l,v%2?-.2:0);c.lineTo(l*.9,w*.3);c.quadraticCurveTo(l*.84,w*.8,l*.55,w*.92);c.lineTo(2,w);c.closePath()};
  bl();c.fillStyle=dark(0,0,0,w);c.fill();c.save();bl();c.clip();c.fillStyle=steel(0,-w,0,0);c.fillRect(0,-w-1,l+2,w+1);c.restore();
  c.strokeStyle='rgba(30,42,66,.7)';c.lineWidth=f3==2?.5:.75;if(f3==1){for(const yy of[-1.15,1.15]){c.beginPath();c.moveTo(3.4,yy);c.lineTo(l*.74,yy);c.stroke()}}else{c.beginPath();c.moveTo(3.4,0);c.lineTo(l*(f3==2?.88:.76),0);c.stroke()}
  c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.6;c.beginPath();c.moveTo(3.4,-w*.6);c.lineTo(l*.8,-w*.5);c.stroke();
  c.strokeStyle=gc;c.globalAlpha=.75;c.lineWidth=.7;for(const x of[7,10.4,13.8]){c.beginPath();c.moveTo(x,-.5);c.lineTo(x+.9,.6);c.stroke()}c.globalAlpha=1;nick(12.5,w*.9,1);nick(20,-w*.7,-1);
  bl();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();
  c.strokeStyle=OL;c.lineWidth=3.6;c.beginPath();if(g3==0){c.moveTo(2.8,-6.2);c.lineTo(2.8,6.2)}else if(g3==1){c.moveTo(4.6,-6.4);c.quadraticCurveTo(1.4,-5.4,2.6,0);c.quadraticCurveTo(1.4,5.4,4.6,6.4)}else{c.moveTo(1,-6.8);c.quadraticCurveTo(4.2,-5,3.2,-1);c.lineTo(3.2,1);c.quadraticCurveTo(4.2,5,1,6.8)}c.stroke();c.strokeStyle=gold(0,-6,4,6);c.lineWidth=2.3;c.stroke();
  if(g3==0){c.fillStyle=gold(0,-7,0,-5);for(const s of[-1,1]){c.beginPath();c.arc(2.8,s*6.4,1.3,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.5;c.stroke()}}gem(3.2,0,1.1);
  wrap(-4.6,1.4,2.7,'#3a2214');
  if(p3==0){c.fillStyle=gold(-9,-3,-3,3);c.beginPath();c.arc(-5.6,0,2.3,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();gem(-5.6,0,.9)}
  else if(p3==1){c.fillStyle=gold(-8,-3,-4,3);c.beginPath();c.ellipse(-5.8,0,1.5,3.2,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke()}
  else{c.fillStyle=steel(-9,-2,-5,2);c.beginPath();c.moveTo(-5,-1.9);c.lineTo(-9.4,0);c.lineTo(-5,1.9);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();c.fillStyle=gold(-7,-2,-4,2);c.beginPath();c.arc(-5.2,0,1.8,0,7);c.fill();c.stroke()}}}

/* ====== v57 : armes spéciales redessinées (katana, rapière, cimeterre, glaive, masse, marteau, faux, hallebarde, trident) ======
   v = palier de matière (WPAL[v]) comme avant ; l'aura lumineuse des paliers 5 et 6 est conservée. */
function wsDraw(c,k,v){const P=WPAL[v||0];if(!P||!['Katana','Rapière','Cimeterre','Glaive',"Masse d'armes",'Marteau de guerre','Faux','Hallebarde','Trident'].includes(k)){return wsDrawOld(c,k,v)}
 const OL='rgba(4,7,14,.92)';c.save();c.lineCap='round';c.lineJoin='round';
 const mg=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,P[0]);g.addColorStop(.5,P[1]);g.addColorStop(1,P[2]);return g};
 const fin=(g)=>{c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke()};
 const gd=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#fbe9a0');g.addColorStop(.55,'#c9a040');g.addColorStop(1,'#6a4c14');return g};
 const wood=(a,b,w)=>{c.strokeStyle=OL;c.lineWidth=w+1.3;c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.stroke();const g=c.createLinearGradient(0,-w/2,0,w/2);g.addColorStop(0,'#8a5c34');g.addColorStop(1,'#4a2c16');c.strokeStyle=g;c.lineWidth=w;c.stroke();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.55;for(let i=a+2;i<b;i+=5){c.beginPath();c.moveTo(i,-w*.3);c.lineTo(i+2.4,w*.3);c.stroke()}};
 const wrap=(a,b,w,col)=>{c.strokeStyle=OL;c.lineWidth=w+1.3;c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.stroke();c.strokeStyle=col;c.lineWidth=w;c.stroke();c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=.7;for(let i=a+.8;i<b;i+=1.5){c.beginPath();c.moveTo(i,-w/2);c.lineTo(i+.9,w/2);c.stroke()}c.strokeStyle='rgba(255,255,255,.15)';c.lineWidth=.6;c.beginPath();c.moveTo(a,-w*.3);c.lineTo(b,-w*.3);c.stroke()};
 const ring=(x,w)=>{c.fillStyle=gd(x-1,-w,x+1,w);c.fillRect(x-.9,-w,1.8,w*2);c.strokeStyle=OL;c.lineWidth=.5;c.strokeRect(x-.9,-w,1.8,w*2)};
 const gem=(x,y,r,col)=>{c.save();c.shadowColor=col;c.shadowBlur=3;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.restore();c.strokeStyle=OL;c.lineWidth=.5;c.stroke();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-r*.3,y-r*.35,r*.35,0,7);c.fill()};
 const hi=(pts)=>{c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.6;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()};
 if(v>=5){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(24,0,1,24,0,26);g.addColorStop(0,P[1]);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=v==6?.55:.35;c.fillStyle=g;c.fillRect(-4,-28,60,56);c.restore()}
 const acc=P[1];
 if(k=='Katana'){
  c.beginPath();c.moveTo(5,-1.7);c.quadraticCurveTo(20,-3.4,36,3.4);c.lineTo(34.5,1.2);c.quadraticCurveTo(20,1.9,5,1.7);c.closePath();fin(mg(0,-3,0,3));
  c.save();c.clip();c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.9;c.beginPath();c.moveTo(6,.8);for(let i=1;i<=14;i++){const x=6+i*2.1;c.lineTo(x,.55+Math.sin(i*1.6)*.45+(x-6)*.055)}c.stroke();c.strokeStyle='rgba(30,40,60,.6)';c.lineWidth=.5;c.beginPath();c.moveTo(7,-.6);c.quadraticCurveTo(20,-1.6,34,3.1);c.stroke();c.restore();
  wrap(-6.4,3.2,2.8,'#1c1c26');c.strokeStyle='rgba(235,225,200,.7)';c.lineWidth=.7;for(let i=-5;i<2.4;i+=2.4){c.beginPath();c.moveTo(i,-1.3);c.lineTo(i+1.2,1.3);c.moveTo(i,1.3);c.lineTo(i+1.2,-1.3);c.stroke()}
  c.fillStyle='#d9b45a';c.beginPath();c.arc(-2,0,.9,0,7);c.fill();c.fillStyle=gd(-9,-2,-5,2);c.beginPath();c.ellipse(-6.9,0,1.3,2.2,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  c.fillStyle=gd(2,-5,6,5);c.beginPath();c.ellipse(4.4,0,1.9,5.4,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();c.fillStyle='#14101a';for(const s of[-1,1]){c.beginPath();c.arc(4.4,s*2.8,.7,0,7);c.fill()}}
 else if(k=='Rapière'){
  c.beginPath();c.moveTo(4,-1.2);c.lineTo(43,0);c.lineTo(4,1.2);c.closePath();fin(mg(0,-1,0,1));c.strokeStyle='rgba(20,30,50,.6)';c.lineWidth=.45;c.beginPath();c.moveTo(7,0);c.lineTo(36,0);c.stroke();hi([[6,-.5],[39,-.1]]);
  c.fillStyle=gd(0,-6,6,6);c.beginPath();c.moveTo(2,-5.6);c.quadraticCurveTo(7,-4.4,7,0);c.quadraticCurveTo(7,4.4,2,5.6);c.quadraticCurveTo(4.4,0,2,-5.6);c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke();
  c.strokeStyle=OL;c.lineWidth=2.6;c.beginPath();c.moveTo(1,-6.4);c.lineTo(1,6.4);c.stroke();c.strokeStyle=gd(0,-6,2,6);c.lineWidth=1.5;c.stroke();c.strokeStyle=OL;c.lineWidth=2.6;c.beginPath();c.moveTo(1,5.8);c.quadraticCurveTo(-4,7,-6,2.4);c.stroke();c.strokeStyle=gd(-6,2,0,7);c.lineWidth=1.4;c.stroke();
  wrap(-5.6,1,2.2,'#2a1c28');gem(-7,0,1.7,acc);}
 else if(k=='Cimeterre'){
  c.beginPath();c.moveTo(4,-2.2);c.quadraticCurveTo(18,-10,34,-1.5);c.quadraticCurveTo(37,1.8,31,3.6);c.quadraticCurveTo(18,-2,4,2.4);c.closePath();fin(mg(0,-8,0,3));
  c.save();c.clip();c.fillStyle='rgba(10,16,30,.35)';c.beginPath();c.moveTo(4,-2.2);c.quadraticCurveTo(18,-10,34,-1.5);c.quadraticCurveTo(18,-8,4,-1);c.closePath();c.fill();c.strokeStyle='rgba(20,30,50,.55)';c.lineWidth=.5;c.beginPath();c.moveTo(7,-.4);c.quadraticCurveTo(18,-5.2,31,.2);c.stroke();c.fillStyle='rgba(255,255,255,.55)';for(let i=0;i<4;i++){c.beginPath();c.arc(11+i*5.6,-3.4-Math.sin(i*.85)*1.6,.45,0,7);c.fill()}c.restore();hi([[7,-2],[18,-7],[31,-1.5]]);
  c.strokeStyle=OL;c.lineWidth=3.2;c.beginPath();c.moveTo(3.6,-1.6);c.quadraticCurveTo(3,-5.6,0,-6.6);c.moveTo(3.6,1.6);c.quadraticCurveTo(3,5.6,0,6.6);c.moveTo(3.6,-1.6);c.lineTo(3.6,1.6);c.stroke();c.strokeStyle=gd(0,-6,4,6);c.lineWidth=1.9;c.stroke();
  wrap(-6,3,2.6,'#4a1c1c');gem(3.6,0,.9,acc);c.fillStyle=gd(-9,-2,-5,2);c.beginPath();c.arc(-6.8,0,2,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke()}
 else if(k=='Glaive'){
  wood(-8,27,2.8);wrap(2,8,2.9,'#2e1c12');wrap(-8,-3,2.9,'#2e1c12');ring(25.2,2.7);ring(27,2.7);c.strokeStyle='#b8323a';c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(24.6,1);c.quadraticCurveTo(22-i,5+i,19-i*1.6,8+i*1.8);c.stroke()}
  c.beginPath();c.moveTo(27,-1.8);c.quadraticCurveTo(40,-9,50,-2);c.quadraticCurveTo(52,0,48,1.6);c.lineTo(30,3.2);c.closePath();fin(mg(0,-8,0,3));
  c.save();c.clip();c.fillStyle='rgba(10,16,30,.3)';c.beginPath();c.moveTo(27,1.2);c.lineTo(50,.4);c.lineTo(48,1.6);c.lineTo(30,3.2);c.closePath();c.fill();c.strokeStyle='rgba(20,30,50,.55)';c.lineWidth=.5;c.beginPath();c.moveTo(31,-.6);c.quadraticCurveTo(41,-3.8,48,-.8);c.stroke();c.restore();hi([[31,-1.6],[41,-6],[48,-1.8]]);c.fillStyle='rgba(4,7,14,.8)';c.beginPath();c.moveTo(40.6,-6.6);c.lineTo(41.6,-4.8);c.lineTo(42.6,-6.7);c.fill()}
 else if(k=="Masse d'armes"){
  wood(-7,22,3);wrap(-7,0,3.2,'#2e1c12');ring(9.4,2.9);ring(19.6,2.9);c.fillStyle=gd(-10,-2,-6,2);c.beginPath();c.moveTo(-6.6,-1.8);c.lineTo(-10.4,0);c.lineTo(-6.6,1.8);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
  for(let i=0;i<8;i++){const a=i*.785+.39;c.beginPath();c.moveTo(26+Math.cos(a-.3)*4.6,Math.sin(a-.3)*4.6);c.lineTo(26+Math.cos(a)*10.4,Math.sin(a)*10.4);c.lineTo(26+Math.cos(a+.3)*4.6,Math.sin(a+.3)*4.6);c.closePath();fin(mg(18,-9,34,9))}
  const g=c.createRadialGradient(24.4,-1.8,1,26,0,6.8);g.addColorStop(0,P[0]);g.addColorStop(.6,P[1]);g.addColorStop(1,P[2]);c.beginPath();c.arc(26,0,5.6,0,7);fin(g);c.strokeStyle='rgba(8,14,26,.6)';c.lineWidth=.7;c.beginPath();c.arc(26,0,5.6,-.5,.5);c.moveTo(20.4,0);c.lineTo(31.6,0);c.stroke();c.fillStyle='#e8f0ff';for(const[a,b]of[[24,-3],[28,-2.6],[24.6,2.8],[28.4,2.4]]){c.beginPath();c.arc(a,b,.55,0,7);c.fill()}
  c.beginPath();c.moveTo(31.6,-1.4);c.lineTo(36.4,0);c.lineTo(31.6,1.4);c.closePath();fin(mg(30,-2,37,2))}
 else if(k=='Marteau de guerre'){
  wood(-7,26,3.2);wrap(-7,2,3.4,'#2e1c12');for(const s of[-1,1]){c.fillStyle=mg(14,0,24,0);c.fillRect(8,s*1.5-(s<0?2:0)-.2,16,1.8);c.strokeStyle=OL;c.lineWidth=.5;c.strokeRect(8,s*1.5-(s<0?2:0)-.2,16,1.8)}
  c.beginPath();c.moveTo(24,-2.4);c.lineTo(13,0);c.lineTo(24,2.4);c.closePath();fin(mg(12,-3,24,3));c.beginPath();c.rect(23,-7.8,11,15.6);fin(mg(23,-8,34,8));
  c.strokeStyle='rgba(8,14,26,.5)';c.lineWidth=.5;for(let i=0;i<4;i++){c.beginPath();c.moveTo(29,-6+i*3.4);c.lineTo(33.4,-6+i*3.4);c.moveTo(29+i*1.1,-7);c.lineTo(29+i*1.1,7);c.stroke()}hi([[25,-6.4],[32.6,-6.4]]);
  c.fillStyle='#e8f0ff';for(const[a,b]of[[25,-6],[25,6]]){c.beginPath();c.arc(a,b,.6,0,7);c.fill()}c.fillStyle=gd(22,-8,25,8);c.beginPath();c.ellipse(23,0,1.5,7.8,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();gem(23,0,1.2,acc)}
 else if(k=='Faux'){
  wood(-9,34,2.8);wrap(-6,-1,2.9,'#2e1c12');wrap(10,15,2.9,'#2e1c12');ring(29.6,2.7);ring(31.4,2.7);
  c.strokeStyle=OL;c.lineWidth=2.6;c.beginPath();c.moveTo(12,0);c.lineTo(12,6.4);c.stroke();c.strokeStyle='#6a4a2a';c.lineWidth=1.5;c.stroke();
  c.beginPath();c.moveTo(31,-1.2);c.quadraticCurveTo(36,-19,14,-19.4);c.quadraticCurveTo(26,-15,27,-1.2);c.closePath();fin(mg(14,-19,34,-1));
  c.save();c.clip();c.fillStyle='rgba(10,16,30,.35)';c.beginPath();c.moveTo(31,-1.2);c.quadraticCurveTo(36,-19,14,-19.4);c.quadraticCurveTo(33,-15,29.4,-1.2);c.closePath();c.fill();c.restore();hi([[29,-3],[30,-13],[19,-18]]);
  c.strokeStyle=P[1];c.globalAlpha=.8;c.lineWidth=.7;for(let i=0;i<4;i++){c.beginPath();c.moveTo(28.6-i*.4,-4-i*3.4);c.lineTo(27.4-i*.8,-5-i*3.4);c.stroke()}c.globalAlpha=1;c.fillStyle='rgba(4,7,14,.8)';c.beginPath();c.moveTo(20,-18.4);c.lineTo(21.4,-16.6);c.lineTo(22.6,-18.6);c.fill()}
 else if(k=='Hallebarde'){
  wood(-8,38,3);wrap(-8,-2,3.1,'#2e1c12');wrap(8,13,3.1,'#2e1c12');for(const s of[-1,1]){c.fillStyle=mg(18,0,34,0);c.fillRect(20,s*1.5-(s<0?2.4:0),10,2.4);c.strokeStyle=OL;c.lineWidth=.5;c.strokeRect(20,s*1.5-(s<0?2.4:0),10,2.4)}ring(25,2.8);
  c.strokeStyle='#b8323a';c.lineWidth=1.6;for(let i=0;i<3;i++){c.beginPath();c.moveTo(24.4,1);c.quadraticCurveTo(21.6-i,5+i,18.4-i*1.6,8+i*1.8);c.stroke()}
  c.beginPath();c.moveTo(26,-1);c.quadraticCurveTo(29,-15,40,-10);c.quadraticCurveTo(35,-5,37,0);c.closePath();fin(mg(24,-14,40,0));c.save();c.clip();c.fillStyle='#0a0e18';c.beginPath();c.arc(32,-6.2,1.9,0,7);c.fill();c.restore();hi([[28,-2],[30,-11],[38,-10]]);
  c.beginPath();c.moveTo(36,-2);c.lineTo(52,0);c.lineTo(36,2);c.closePath();fin(mg(0,-2,0,2));c.strokeStyle='rgba(20,30,50,.55)';c.lineWidth=.45;c.beginPath();c.moveTo(38,0);c.lineTo(49,0);c.stroke();
  c.beginPath();c.moveTo(28,1);c.quadraticCurveTo(31,9,22,11);c.quadraticCurveTo(26,5,26,1);c.closePath();fin(mg(22,0,31,11))}
 else if(k=='Trident'){
  wood(-8,31,2.8);wrap(-8,-3,2.9,'#2e1c12');wrap(8,13,2.9,'#2e1c12');ring(28.6,3.1);ring(30.4,3.1);
  c.beginPath();c.moveTo(32,-1.5);c.lineTo(51,0);c.lineTo(32,1.5);c.closePath();fin(mg(0,-1,0,1));c.strokeStyle='rgba(20,30,50,.55)';c.lineWidth=.45;c.beginPath();c.moveTo(34,0);c.lineTo(47,0);c.stroke();
  for(const s of[-1,1]){c.beginPath();c.moveTo(31,s*1.1);c.quadraticCurveTo(32,s*10.4,46,s*10.4);c.lineTo(44,s*8.6);c.lineTo(46.6,s*7.6);c.quadraticCurveTo(37,s*6.8,35,s*1.1);c.closePath();fin(mg(30,s*10,46,0));c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=.5;c.beginPath();c.moveTo(32.6,s*3);c.quadraticCurveTo(34,s*8,43,s*9.4);c.stroke()}
  c.fillStyle=gd(28,-5,33,5);c.beginPath();c.ellipse(31,0,1.7,5.8,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();gem(31,0,1.3,acc)}
 c.restore()}

/* ====== v69 : dessin des 5 Armes Secrètes (repère : la garde est à l'origine, la lame vers +x) ====== */
function wsSec(c,k){
 const OL='rgba(4,7,14,.92)';c.save();c.lineCap='round';c.lineJoin='round';
 const halo=(x,y,r,col,a)=>{c.save();c.globalCompositeOperation='destination-over';const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=a||.4;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()};
 if(k=='Chronos'){
  c.strokeStyle='#2e1c0c';c.lineWidth=3.4;c.beginPath();c.moveTo(-10,0);c.lineTo(0,0);c.stroke();
  c.strokeStyle='#a8762c';c.lineWidth=1;for(let i=-8;i<0;i+=2.2){c.beginPath();c.moveTo(i,-1.7);c.lineTo(i+1.1,1.7);c.stroke()}
  c.strokeStyle='#e8c872';c.lineWidth=1.7;c.beginPath();c.arc(5,0,5.6,0,7);c.stroke();
  c.strokeStyle='#8a5a12';c.lineWidth=.7;for(let i=0;i<12;i++){const a=i*.5236;c.beginPath();c.moveTo(5+Math.cos(a)*4.2,Math.sin(a)*4.2);c.lineTo(5+Math.cos(a)*5.2,Math.sin(a)*5.2);c.stroke()}
  c.strokeStyle='#fff3c0';c.lineWidth=.9;c.beginPath();c.moveTo(5,0);c.lineTo(5,-3.6);c.moveTo(5,0);c.lineTo(7.6,1.4);c.stroke();
  const g=c.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#fffbe0');g.addColorStop(.42,'#ffd24a');g.addColorStop(.72,'#c8963a');g.addColorStop(1,'#6a4408');
  c.beginPath();c.moveTo(9,-2.5);c.quadraticCurveTo(30,-3.6,52,-1.1);c.quadraticCurveTo(54,0,52,1.2);c.quadraticCurveTo(30,2.2,9,2.5);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.7;c.beginPath();c.moveTo(12,-.6);c.quadraticCurveTo(31,-1.4,48,-.3);c.stroke();
  c.strokeStyle='rgba(120,80,10,.55)';c.lineWidth=.6;for(let i=0;i<4;i++){const x=18+i*8;c.beginPath();c.moveTo(x,-2.4);c.lineTo(x+1.6,2.4);c.stroke()}
  halo(34,0,26,'rgba(255,214,90,.55)',.5);
 } else if(k=='Voidbreaker'){
  c.strokeStyle='#1a1220';c.lineWidth=4;c.beginPath();c.moveTo(-11,0);c.lineTo(-1,0);c.stroke();
  c.strokeStyle='#6a4a8a';c.lineWidth=1;for(let i=-9;i<-1;i+=2.4){c.beginPath();c.moveTo(i,-1.8);c.lineTo(i+1.2,1.8);c.stroke()}
  c.fillStyle='#3a2a4a';c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(-1,-9);c.lineTo(3,-7);c.lineTo(3,7);c.lineTo(-1,9);c.closePath();c.fill();c.stroke();
  const g=c.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#4a3a5e');g.addColorStop(.35,'#100c18');g.addColorStop(.62,'#251a33');g.addColorStop(1,'#05040a');
  c.beginPath();c.moveTo(3,-9);c.lineTo(34,-8);c.lineTo(44,-6.5);c.lineTo(56,0);c.lineTo(44,6);c.lineTo(34,8);c.lineTo(3,9);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=1;c.stroke();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(176,122,255,.9)';c.lineWidth=1.5;c.beginPath();c.moveTo(6,0);c.lineTo(26,-2.4);c.lineTo(34,-1);c.lineTo(40,1.6);c.lineTo(52,0);c.stroke();
  c.strokeStyle='rgba(215,180,255,.75)';c.lineWidth=.9;for(let i=0;i<5;i++){const x=8+i*8.5,a=(i%2?-1:1);c.beginPath();c.moveTo(x,-1+a*1.5);c.lineTo(x+3.4,a*3.4);c.lineTo(x+1.2,a*4.2);c.stroke()}c.restore();
  halo(30,0,30,'rgba(150,90,255,.55)',.5);
 } else if(k=='Soulreaper'){
  c.strokeStyle='#3a2a18';c.lineWidth=3;c.beginPath();c.moveTo(-20,2);c.lineTo(30,2);c.stroke();
  c.strokeStyle='#6a4a24';c.lineWidth=1;c.beginPath();c.moveTo(-18,-1.4);c.lineTo(28,-1.4);c.stroke();
  c.strokeStyle='#a8843c';c.lineWidth=1.4;c.beginPath();c.arc(30,2,3.2,0,7);c.stroke();
  const g=c.createLinearGradient(0,-34,0,4);g.addColorStop(0,'#eafff4');g.addColorStop(.42,'#9fffc8');g.addColorStop(.75,'#3fbf86');g.addColorStop(1,'#0c3a26');
  c.beginPath();c.moveTo(30,0);c.quadraticCurveTo(38,-22,22,-32);c.quadraticCurveTo(10,-38,-2,-30);c.quadraticCurveTo(12,-32,20,-27);c.quadraticCurveTo(31,-18,26,-1);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.95;c.stroke();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.65;c.beginPath();c.moveTo(28,-3);c.quadraticCurveTo(33,-18,24,-27);c.stroke();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(90,255,176,.5)';c.lineWidth=2;for(let i=0;i<3;i++){const o=i*2.2;c.beginPath();c.moveTo(26,0);c.quadraticCurveTo(32-o*.4,-16-o,20-o*.5,-27-o*.4);c.stroke()}c.restore();
  halo(22,-20,26,'rgba(90,255,176,.5)',.55);
 } else if(k=='Eclipse'){
  c.strokeStyle='#1c1424';c.lineWidth=3.2;c.beginPath();c.moveTo(-9,0);c.lineTo(0,0);c.stroke();
  c.strokeStyle='#a8762c';c.lineWidth=1;for(let i=-7;i<0;i+=2.2){c.beginPath();c.moveTo(i,-1.6);c.lineTo(i+1.1,1.6);c.stroke()}
  c.strokeStyle='#ffcf6a';c.lineWidth=1.5;c.beginPath();c.arc(4,0,6,-2.2,2.2);c.stroke();
  const g=c.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#fff3c8');g.addColorStop(.4,'#ffcf6a');g.addColorStop(.56,'#3a2a12');g.addColorStop(.8,'#120c18');g.addColorStop(1,'#000');
  c.beginPath();c.moveTo(6,-2.6);c.quadraticCurveTo(28,-4.4,50,-1.2);c.quadraticCurveTo(53,0,50,1.2);c.quadraticCurveTo(28,2.4,6,2.6);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke();
  c.strokeStyle='rgba(255,240,190,.9)';c.lineWidth=.65;c.beginPath();c.moveTo(9,-1.4);c.quadraticCurveTo(30,-2.6,46,-.8);c.stroke();
  c.strokeStyle='rgba(0,0,0,.65)';c.lineWidth=.8;c.beginPath();c.moveTo(9,1.2);c.quadraticCurveTo(30,1.8,46,.9);c.stroke();
  halo(30,0,24,'rgba(255,200,90,.45)',.45);
 } else {
  c.strokeStyle='#2a1a10';c.lineWidth=4.6;c.beginPath();c.moveTo(-16,0);c.lineTo(24,0);c.stroke();
  c.strokeStyle='#7a5230';c.lineWidth=1.2;for(let i=-14;i<22;i+=3){c.beginPath();c.moveTo(i,-2);c.lineTo(i+1.4,2);c.stroke()}
  c.fillStyle='#4a3020';c.strokeStyle=OL;c.lineWidth=1;c.beginPath();c.moveTo(20,-7);c.lineTo(24,0);c.lineTo(20,7);c.closePath();c.fill();c.stroke();
  const g=c.createLinearGradient(22,-16,36,16);g.addColorStop(0,'#8a6a4a');g.addColorStop(.35,'#4a3424');g.addColorStop(.7,'#2a1c12');g.addColorStop(1,'#150e08');
  c.beginPath();c.moveTo(24,-16);c.lineTo(38,-13);c.lineTo(42,-5);c.lineTo(42,5);c.lineTo(38,13);c.lineTo(24,16);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=1.1;c.stroke();
  c.save();c.globalCompositeOperation='lighter';c.strokeStyle='rgba(255,138,58,.9)';c.lineWidth=1.6;
  c.beginPath();c.moveTo(27,-10);c.lineTo(33,-4);c.lineTo(30,2);c.lineTo(36,8);c.stroke();
  c.strokeStyle='rgba(255,220,150,.8)';c.lineWidth=1;c.beginPath();c.moveTo(30,-13);c.lineTo(30,13);c.moveTo(36,-9);c.lineTo(36,9);c.stroke();c.restore();
  c.strokeStyle='#d9b45a';c.lineWidth=1.2;c.beginPath();c.arc(24,0,2.6,0,7);c.stroke();
  halo(33,0,26,'rgba(255,138,58,.5)',.5);
 }
 c.restore()}
