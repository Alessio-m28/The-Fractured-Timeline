// Héros : rig 2D en cinématique inverse + machine à états d'animation
const P0={ln:.04,hd:0,ta:.05,tb:-.08,ka:.1,kb:.1,sa:.25,sb:-.15,ea:.5,eb:.4,wp:.3,bo:0,sq:1,cl:0,rot:0,gl:0,lx:0};
const KP={atk1:[{lx:-5,sa:2.4,ea:.5,wp:-.5,ln:-.3,ta:.5,tb:-.5,ka:.5,kb:.2,sq:.95,sb:.8,eb:.5},{lx:10,sa:.3,ea:.05,wp:.7,ln:.55,ta:.8,tb:-.7,ka:.1,sq:1.05,sb:-1,bo:1}],atk2:[{lx:-4,sa:-.9,ea:.4,wp:-.8,ln:-.2,ta:-.3,tb:.5,sq:.96,sb:1},{lx:11,sa:2.1,ea:.05,wp:.9,ln:.5,ta:.7,tb:-.6,sb:-1.1,gl:.6,bo:1}],cast:[{lx:-4,sa:.9,ea:1.3,wp:.2,ln:-.2,ta:.5,tb:-.4,ka:.5,kb:.3,sb:-.5,eb:.8,sq:.96,gl:1},{lx:9,sa:1.55,ea:.05,wp:0,ln:.45,ta:.6,tb:-.5,ka:.2,sb:-.9,eb:.3,sq:1.04,gl:1}]};
const AD={atk1:[.1,.07,.14],atk2:[.09,.08,.15],cast:[.15,.07,.24]},AH={atk1:.14,atk2:.13,cast:.15},HT={hurt:.3,dash:.3,interact:.5,use:.5};
const e2=u=>u<0?0:u>1?1:u*u*(3-2*u),mixP=(a,b,u)=>{const o={};for(const k in P0)o[k]=a[k]+(b[k]-a[k])*u;return o},fl=(x)=>Object.assign({},P0,x);
function mkHero(){return{st:'idle',t:0,t2:0,from:fl({}),cur:fl({}),bl:1,ph:0,sv:0,fa:1,ft:1,wk:'Épée'}}
function hSet(h,st){if(h.st==st)return;h.from=Object.assign({},h.cur);h.bl=0;h.st=st;h.t=0}
function hPose(h){const t=h.t,st=h.st;let P=fl({});
 if(st=='idle'){const b=Math.sin(h.t2*2.2),w=Math.sin(h.t2*.7);P.bo=-b;P.sq=1+b*.012;P.sa=.25+b*.05;P.sb=-.15-b*.04;P.hd=b*.02+Math.sin(h.t2*.5)*.05;P.cl=b*.3;P.lx=w*.7;P.ta=.05+w*.05;P.tb=-.08-w*.05;P.ln=.04+w*.015}
 else if(st=='walk'||st=='run'){const r=st=='run',s=Math.sin(h.ph),c=Math.cos(h.ph),A=r?.95:.55,ln=r?.38:.12;P.ta=s*A;P.tb=-s*A;P.ka=Math.max(0,-c)*(r?1.25:.7)+(r?.15:.05);P.kb=Math.max(0,c)*(r?1.25:.7)+(r?.15:.05);P.sa=-s*(r?1.15:.5)+.2;P.sb=s*(r?1.15:.5)-.1;P.ea=r?1.35:.6+Math.max(0,s)*.3;P.eb=r?1.3:.5;P.ln=ln;P.hd=-ln*.4;P.bo=-Math.abs(c)*(r?3.6:1.8)-(r?1:0);P.sq=1-Math.abs(s)*(r?.02:.01);P.cl=r?1.2:.4;P.wp=r?.9:.3;P.lx=Math.sin(h.ph*2)*(r?.6:.3)}
 else if(st=='dash'){const u=e2(t/.3);P=mixP(fl({lx:9,ln:.7,ta:-.9,tb:.8,ka:.9,kb:.1,sa:-.5,sb:1.2,ea:.3,eb:.2,sq:.94,cl:1.4,bo:1}),P0,u*u)}
 else if(AD[st]){const[a,b,r]=AD[st],W=fl(KP[st][0]),S=fl(KP[st][1]);P=t<a?mixP(P0,W,e2(t/a)):t<a+b?mixP(W,S,e2((t-a)/b)):mixP(S,P0,e2((t-a-b)/r))}
 else if(st=='hurt'){P=mixP(fl({lx:-6,ln:-.45,hd:-.3,sa:-.8,sb:-.6,ta:.3,tb:-.2,sq:.96}),P0,e2(t/.3))}
 else if(st=='death'){const k=e2(Math.min(1,t/.3)),u=e2(Math.max(0,Math.min(1,(t-.25)/.5))),bn=t>.75?Math.sin((t-.75)*14)*.07*Math.exp(-(t-.75)*7):0;P=fl({ka:.95*k*(1-u*.5),kb:.65*k,bo:5*k*(1-u),lx:-8*u,rot:-1.5*u+bn,sa:-1+u*.5,sb:-.8,ln:-.3*u+.25*k*(1-u),hd:-.4*k*(1-u),sq:1-.1*u,ta:.4*u+.5*k*(1-u),tb:-.3*u+.35*k*(1-u)})}
 else if(st=='victory'){const b=Math.sin(h.t2*3);P=fl({sa:2.9,ea:.2,wp:-.1,sb:-.4,ln:-.08,hd:-.1,cl:1.2+b*.3,bo:-Math.abs(b)*1.5})}
 else if(st=='interact')P=mixP(P0,fl({sa:1.2,ea:.3,ln:.25,sb:.4}),Math.sin(Math.min(1,t/.5)*Math.PI));
 else if(st=='use')P=mixP(P0,fl({sa:2.3,ea:2,hd:-.25,ln:.05}),Math.sin(Math.min(1,t/.5)*Math.PI));
 return P}
// p = joueur ; sp = vitesse écran ; fx = direction horizontale à l'écran (+1 droite)
function hUpd(h,dt,sp,fx,lock){h.t+=dt;h.t2+=dt;const loco=!lock&&(h.st=='idle'||h.st=='walk'||h.st=='run');
 if(loco){const n=sp>115?'run':sp>12?'walk':'idle';hSet(h,n)}
 else if(AD[h.st]&&h.t>AD[h.st][0]+AD[h.st][1]+AD[h.st][2])hSet(h,'idle');else if(HT[h.st]&&h.t>HT[h.st])hSet(h,'idle');
 h.ph+=dt*(h.st=='run'?13:h.st=='walk'?8:0);h.sv+=(sp*fx-h.sv)*Math.min(1,dt*7);if(Math.abs(fx)>.2)h.ft=fx>0?1:-1;h.fa+=(h.ft-h.fa)*Math.min(1,dt*16);
 const T=hPose(h);h.bl=Math.min(1,h.bl+dt/.09);h.cur=mixP(h.from,T,e2(h.bl))}
function heroDraw(c,h,x,y,sc,al){const P=h.cur,sin=Math.sin,cos=Math.cos,T=h.t2;c.save();c.translate(x,y);c.scale(sc*h.fa,sc*P.sq);c.rotate(P.rot);c.translate(P.lx||0,0);c.globalAlpha=al==null?1:al;c.lineCap='round';c.lineJoin='round';
 const hy=-24+P.bo,sh=[sin(P.ln)*17,hy-cos(P.ln)*17],wv=h.sv*.045+P.cl*3,tw=sin(T*3)*1.6,OL='rgba(4,7,14,.92)';
 // membre effilé avec dégradé (côté éclairé à gauche)
 const tl=(a,b,w0,w1,c0,c1)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,an=Math.atan2(ny,nx),g=c.createLinearGradient(a[0]+nx*w0,a[1]+ny*w0,a[0]-nx*w0,a[1]-ny*w0);g.addColorStop(0,c0);g.addColorStop(1,c1);c.fillStyle=g;c.beginPath();c.moveTo(a[0]+nx*w0,a[1]+ny*w0);c.lineTo(b[0]+nx*w1,b[1]+ny*w1);c.arc(b[0],b[1],w1,an,an+Math.PI);c.lineTo(a[0]-nx*w0,a[1]-ny*w0);c.arc(a[0],a[1],w0,an+Math.PI,an+Math.PI*2);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.8;c.stroke()};
 const gr=(y0,y1,c0,c1)=>{const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g};
 const steel=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'#c9d4e2');g.addColorStop(.45,'#8294ad');g.addColorStop(1,'#39475e');return g};
 const leg=(ta,ka,front)=>{const k=[sin(ta)*11,hy+cos(ta)*11],f=[k[0]+sin(ta-ka)*11,k[1]+cos(ta-ka)*11],c0=front?'#3a4a6c':'#2a3550',c1=front?'#161d30':'#10151f';
  tl([0,hy],k,4.6,3.7,c0,c1);tl(k,f,3.7,2.8,front?'#44557a':'#2e3a58',c1);c.fillStyle=steel(k[0]-3,k[1]-3,k[0]+3,k[1]+3);c.beginPath();c.ellipse(k[0]+.8,k[1],2,2.4,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();
  tl([f[0],f[1]-1.6],[f[0]+1,f[1]+.4],3.5,3.1,'#6a6f86','#2c3144');tl([f[0]+1,f[1]+.6],[f[0]+7,f[1]+1.2],2.8,2.4,front?'#6a4426':'#4a2e18','#1e1008');c.strokeStyle='rgba(0,0,0,.55)';c.lineWidth=1.2;c.beginPath();c.moveTo(f[0]-1.5,f[1]+3.1);c.lineTo(f[0]+8.4,f[1]+3.6);c.stroke();c.strokeStyle='#d9b45a';c.lineWidth=.9;c.beginPath();c.arc(f[0]+.2,f[1]-1.2,3.3,.3,2.85);c.stroke();c.strokeStyle='rgba(200,220,255,.35)';c.lineWidth=.8;c.beginPath();c.moveTo(k[0]-1.6,k[1]+2);c.lineTo(f[0]-1.8,f[1]-1.5);c.stroke();c.fillStyle='#e8d8a0';c.beginPath();c.arc(f[0]+7.4,f[1]+1,.7,0,7);c.fill()};
 const arm=(sa,ea,front)=>{const e=[sh[0]+sin(sa)*8,sh[1]+cos(sa)*8],a2=sa+ea,h2=[e[0]+sin(a2)*8,e[1]+cos(a2)*8],c0=front?'#2c6aa0':'#1d4570',c1=front?'#102a48':'#0a1a30';
  tl([sh[0],sh[1]+1],e,3.6,3,c0,c1);tl(e,h2,3,2.4,c0,c1);tl([e[0]+sin(a2)*2.5,e[1]+cos(a2)*2.5],[e[0]+sin(a2)*6,e[1]+cos(a2)*6],3.3,3.1,'#b9c7da','#56657e');c.strokeStyle='#d9b45a';c.lineWidth=.8;for(const q of[2.5,6]){c.beginPath();c.arc(e[0]+sin(a2)*q,e[1]+cos(a2)*q,3.1,0,7);c.stroke()}c.fillStyle='#5a3a22';c.beginPath();c.arc(h2[0],h2[1],2.5,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke();c.strokeStyle='#2a1a0e';c.lineWidth=.8;for(let j=-1;j<=1;j++){c.beginPath();c.moveTo(h2[0],h2[1]);c.lineTo(h2[0]+sin(a2+j*.55)*3.4,h2[1]+cos(a2+j*.55)*3.4);c.stroke()}if(front)weapon(c,h2[0],h2[1],a2+P.wp,h.wk,P.gl,h.wv);return h2};
 // ---- cape
 c.fillStyle=gr(sh[1],0,'#2b95ad','#08202e');c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(sh[0]-1,sh[1]);c.quadraticCurveTo(-12-wv*2,hy-5,-12-wv*3.4+tw,-1);c.lineTo(-9-wv*2.6+tw*.6,-4);c.lineTo(-6.5-wv*2,-.6+tw*.4);c.lineTo(-3.5-wv*1.2,-4);c.lineTo(-1,-1.5+tw*.3);c.quadraticCurveTo(-3,hy-6,sh[0]+3,sh[1]+2);c.closePath();c.fill();c.stroke();
 c.strokeStyle='rgba(180,240,255,.16)';c.lineWidth=1;for(let k=0;k<3;k++){c.beginPath();c.moveTo(sh[0]-2,sh[1]+2);c.quadraticCurveTo(-4-k*3-wv*k,hy-3,-5-k*3.4-wv*(1.4+k*.6)+tw*.5,-2-k)  ;c.stroke()}
 c.strokeStyle='rgba(0,0,0,.28)';c.beginPath();c.moveTo(sh[0]-3,sh[1]+4);c.quadraticCurveTo(-7-wv,hy,-8-wv*2.4+tw*.6,-3);c.stroke();
 c.strokeStyle='#8a1a2a';c.lineWidth=2;c.beginPath();c.moveTo(-12-wv*3.4+tw,-1);c.lineTo(-9-wv*2.6+tw*.6,-4);c.lineTo(-6.5-wv*2,-.6+tw*.4);c.lineTo(-3.5-wv*1.2,-4);c.lineTo(-1,-1.5+tw*.3);c.stroke();c.strokeStyle='#d9b45a';c.lineWidth=.9;c.setLineDash([2,1.6]);c.beginPath();c.moveTo(-12-wv*3.4+tw,-1);c.lineTo(-9-wv*2.6+tw*.6,-4);c.lineTo(-6.5-wv*2,-.6+tw*.4);c.lineTo(-3.5-wv*1.2,-4);c.lineTo(-1,-1.5+tw*.3);c.stroke();c.setLineDash([]);
 arm(P.sb,P.eb,false);leg(P.tb,P.kb,false);
 // ---- torse
 c.fillStyle=gr(sh[1],hy,'#2a5d86','#0f2038');c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(sh[0]-6.4,sh[1]+1);c.quadraticCurveTo(sh[0]+8,sh[1]-1.6,sh[0]+7.4,sh[1]+4);c.lineTo(5.6,hy+1.5);c.lineTo(-5.6,hy+1.5);c.closePath();c.fill();c.stroke();
 c.fillStyle=steel(sh[0]-5,sh[1],sh[0]+5,hy);c.beginPath();c.moveTo(sh[0]-4.8,sh[1]+3);c.quadraticCurveTo(sh[0]+1,sh[1]+1,sh[0]+5.6,sh[1]+4.4);c.lineTo(3.8,hy-5);c.quadraticCurveTo(0,hy-3.4,-3.8,hy-5);c.closePath();c.fill();c.strokeStyle='#d9b45a';c.lineWidth=.8;c.stroke();
 c.strokeStyle='rgba(60,40,10,.75)';c.lineWidth=1.3;c.beginPath();c.moveTo(sh[0]-5,sh[1]+1);c.lineTo(4.6,hy-1);c.stroke();   // bandoulière
 c.fillStyle=gr(hy-3,hy+1,'#7a5230','#3a2412');c.fillRect(-5.8,hy-3.2,11.4,3.2);c.fillStyle='#e6c466';c.fillRect(-1.4,hy-3.4,2.8,3.6);c.fillStyle='#4a2c14';c.fillRect(3.6,hy-1.4,3.4,4.4);   // ceinture, boucle, bourse
 c.save();c.translate(-6.4,hy-.4);c.rotate(.75);c.fillStyle='#2a1c12';c.strokeStyle=OL;c.lineWidth=.6;c.fillRect(-1.2,0,2.4,8);c.strokeRect(-1.2,0,2.4,8);c.fillStyle='#d9b45a';c.fillRect(-1.5,6.8,3,1.8);c.fillStyle='#6a4a22';c.fillRect(-1,-3.6,2,3.6);c.fillStyle='#d9b45a';c.beginPath();c.arc(0,-4,1.3,0,7);c.fill();c.fillRect(-2.4,-.4,4.8,1);c.restore();
 leg(P.ta,P.ka,true);
 // v42 : détails d'armure (lames de plastron, emblème, tassettes, éclat de bord)
 {const y0=sh[1]+3.5,y1=hy-5,ex=sh[0]*.45+.6,ey=y0+(y1-y0)*.34;
  c.strokeStyle='rgba(12,20,36,.75)';c.lineWidth=.7;for(let k=1;k<4;k++){const yy=y0+k*(y1-y0)/4.2;c.beginPath();c.moveTo(-3.8+k*.25,yy);c.quadraticCurveTo(.4,yy+1.3,4.2,yy-.2);c.stroke();c.strokeStyle='rgba(235,245,255,.3)';c.beginPath();c.moveTo(-3.6+k*.25,yy+.8);c.quadraticCurveTo(.4,yy+2.1,4,yy+.6);c.stroke();c.strokeStyle='rgba(12,20,36,.75)'}
  c.fillStyle='#d9b45a';c.strokeStyle=OL;c.lineWidth=.6;c.beginPath();c.moveTo(ex,ey-2.4);c.lineTo(ex+1.7,ey);c.lineTo(ex,ey+2.4);c.lineTo(ex-1.7,ey);c.closePath();c.fill();c.stroke();c.fillStyle='#2a6a9a';c.beginPath();c.arc(ex,ey,.7,0,7);c.fill();
  c.strokeStyle='rgba(170,225,255,.5)';c.lineWidth=.8;c.beginPath();c.moveTo(sh[0]-4.6,sh[1]+3.4);c.quadraticCurveTo(-4.6,(sh[1]+hy)/2-1,-3.8,hy-5);c.stroke();
  for(const q of[[-3.4,0],[3.2,1]]){const tx=q[0],tp=[[tx-2.6,hy+1],[tx+2.6,hy+1],[tx+2.2+q[1]*.6,hy+6.2],[tx-2.2,hy+6.6]];c.fillStyle=steel(tx-3,hy,tx+3,hy+7);c.beginPath();c.moveTo(tp[0][0],tp[0][1]);for(let i=1;i<4;i++)c.lineTo(tp[i][0],tp[i][1]);c.closePath();c.fill();c.strokeStyle='#d9b45a';c.lineWidth=.6;c.stroke();c.fillStyle='#d9b45a';c.beginPath();c.arc(tx,hy+2.4,.45,0,7);c.fill()}}
 // ---- épaulière
 c.fillStyle=steel(sh[0]-5,sh[1]-2,sh[0]+5,sh[1]+6);c.beginPath();c.ellipse(sh[0]+1,sh[1]+2.4,6,4.4,P.ln,0,7);c.fill();c.strokeStyle='#d9b45a';c.lineWidth=.9;c.stroke();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.ellipse(sh[0]-.4,sh[1]+.8,3,1.4,P.ln,0,7);c.fill();c.fillStyle='#d9b45a';c.beginPath();c.arc(sh[0]+3.2,sh[1]+3.2,.9,0,7);c.fill();c.fillStyle=steel(sh[0]+3,sh[1]-4,sh[0]+8,sh[1]+3);c.beginPath();c.moveTo(sh[0]+4.2,sh[1]+.2);c.lineTo(sh[0]+8.4,sh[1]-3.8);c.lineTo(sh[0]+6.6,sh[1]+3.2);c.closePath();c.fill();c.strokeStyle=OL;c.lineWidth=.6;c.stroke();
 // ---- foulard
 c.strokeStyle='rgba(4,7,14,.9)';c.lineWidth=3.6;c.beginPath();c.moveTo(sh[0]-1,sh[1]-1);c.bezierCurveTo(sh[0]-8-wv,sh[1]-3+tw,sh[0]-14-wv*1.6,sh[1]+3-tw,sh[0]-21-wv*2.2,sh[1]+1+sin(T*5)*2.4);c.stroke();const sg=c.createLinearGradient(sh[0],0,sh[0]-21-wv*2.2,0);sg.addColorStop(0,'#d6414a');sg.addColorStop(1,'#7a1620');c.strokeStyle=sg;c.lineWidth=2.4;c.stroke();c.strokeStyle='rgba(255,190,190,.3)';c.lineWidth=.9;c.beginPath();c.moveTo(sh[0]-2,sh[1]-1.8);c.bezierCurveTo(sh[0]-8-wv,sh[1]-4+tw,sh[0]-14-wv*1.6,sh[1]+2-tw,sh[0]-20-wv*2.2,sh[1]+sin(T*5)*2.4);c.stroke();
 // ---- tête, capuche
 const hc=[sh[0]+sin(P.ln+P.hd)*8,sh[1]-cos(P.ln+P.hd)*8-1];
 c.fillStyle=gr(hc[1]-9,hc[1]+7,'#2a7794','#0d2c3e');c.strokeStyle=OL;c.lineWidth=.9;c.beginPath();c.moveTo(hc[0]-7.4,hc[1]+5.4);c.quadraticCurveTo(hc[0]-10.5,hc[1]-7,hc[0]-2,hc[1]-10);c.quadraticCurveTo(hc[0]-6-wv*.4,hc[1]-9+tw*.3,hc[0]-10-wv*.8,hc[1]-4+tw*.5);c.quadraticCurveTo(hc[0]+9,hc[1]-8,hc[0]+7.6,hc[1]+4);c.quadraticCurveTo(hc[0],hc[1]+8.4,hc[0]-7.4,hc[1]+5.4);c.fill();c.stroke();
 const fg=c.createRadialGradient(hc[0]+3,hc[1]+.5,.5,hc[0]+3,hc[1]+.5,6);fg.addColorStop(0,'#10182a');fg.addColorStop(1,'#04060c');c.fillStyle=fg;c.beginPath();c.ellipse(hc[0]+3,hc[1]+.6,4.2,5.2,0,0,7);c.fill();
 c.strokeStyle='#d9b45a';c.lineWidth=.8;c.beginPath();c.ellipse(hc[0]+3,hc[1]+.6,4.6,5.6,0,-1.2,1.4);c.stroke();
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.55;c.drawImage(glow('#8ff'),hc[0]+1.2,hc[1]-2.6,6,5);c.restore();c.fillStyle='#d8ffff';c.fillRect(hc[0]+3.4,hc[1]-.5,2.4,1.3);c.fillRect(hc[0]+.6,hc[1]-.5,2,1.3);
 c.strokeStyle='rgba(235,242,250,.85)';c.lineWidth=1.2;for(let k=0;k<3;k++){c.beginPath();c.moveTo(hc[0]+1+k*2,hc[1]-8);c.quadraticCurveTo(hc[0]+5+k*2,hc[1]-6,hc[0]+6+k*1.5+sin(T*4+k)*.6,hc[1]-2);c.stroke()}
 arm(P.sa,P.ea,true);c.restore()}
function weapon(c,x,y,a,k,gl,wv){c.save();c.translate(x,y);c.rotate(a-Math.PI/2);c.lineCap='round';c.lineJoin='round';const OL='rgba(4,7,14,.9)';
 if(SECW[k]){wsSec(c,k);c.restore();return}
 if(WS[k]){wsDraw(c,k,wv);c.restore();return}
 wStd(c,k,gl,wv||0);
 c.restore()}
