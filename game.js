const C=document.getElementById('c'),X=C.getContext('2d'),W=400,H=640,SW=640,SH=400;
/* v75 : le jeu est dessiné en 1080p. Le buffer suit la taille réelle à l'écran (canvas
   affiché en object-fit:contain), plafonné à 3× : sur un écran 1920×1080 il vaut
   exactement 1728×1080, sur un écran plus grand il reste à 1920×1200. */
function rsNeed(){const dpr=window.devicePixelRatio||1,r=C.getBoundingClientRect?C.getBoundingClientRect():null,
 w=(r&&r.width)||window.innerWidth||SW,h=(r&&r.height)||window.innerHeight||SH;
 return Math.max(1,Math.min(3,Math.min(w*dpr/SW,h*dpr/SH)))}
let RS=rsNeed();C.width=Math.round(SW*RS);C.height=Math.round(SH*RS);X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high';
function fitRS(){const v=Math.min(rsNeed(),typeof RS_CAP=='number'?RS_CAP:3);if(Math.abs(v-RS)>.02)setRS(v)}
addEventListener('resize',fitRS);addEventListener('orientationchange',()=>setTimeout(fitRS,150));
/* v34 : difficulté — le héros inflige 5 fois moins de dégâts aux boss ; la boule fait le quart des dégâts de l'épée */
const BOSS_TAKE=.2,ORB_RATIO=.25;
/* v35 Timeline + : difficulté x10 = points de vie des ennemis et boss x TP_HP, dégâts subis par le héros x TP_DMG (2,5 x 4 = 10) */
const TP_HP=2.5,TP_DMG=4;
let G=null,lid=0,last=0;const keys={},joy={x:0,y:0},inp={};
const BX0=22,BX1=378,BY0=38,BY1=602;const R=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
/* v88 : talents — six améliorations permanentes choisies à chaque niveau (5 rangs chacune) */
const T=k=>(S.tal&&S.tal[k])||0;
const dmgP=()=>(8+S.lvl*3+bonus('dmg'))*(1+.12*T('pw')),maxHp=()=>80+S.lvl*15+bonus('hp')+20*T('vi');
function gain(x){S.xp+=x;while(S.xp>=S.lvl*60){S.xp-=S.lvl*60;S.lvl++;S.talP=(S.talP||0)+1;Save.write(S);A.fx('lvl');if(G&&G.rf){G.rf.push({k:'bigring',x:G.p.x,y:G.p.y,t0:G.t,r:64,col:'#ffe08a'});G.rf.push({k:'bigring',x:G.p.x,y:G.p.y,t0:G.t+.1,r:44,col:'#fff6d0'});G.fl=Math.max(G.fl,.18);G.zm=Math.max(G.zm||0,.08)}}}
const mk=(i,t)=>{const m=Math.round((18+i*6)*2.5*(S.tp?TP_HP:1));return{x:R(40,360),y:R(90,260),hp:m,m,t,cd:R(.8,2),h:0,st:'spawn',stT:0,ph:R(0,6),dead:0,vx:0,vy:0}};
const PZ_DESIGNS=[{"m": "runes", "name": "Les Racines éveillées", "hint": "Allume les {n} runes en marchant dessus ou en les frappant, dans n'importe quel ordre.", "mode": "free"}, {"m": "order", "name": "L'Écho des anciens", "hint": "Observe les {n} runes s'allumer l'une après l'autre, puis frappe-les dans le même ordre. Une erreur relance la démonstration.", "mode": "memory"}, {"m": "timed", "name": "Les Gouttes suspendues", "hint": "Frappe les {n} gouttes : chacune reste allumée {L} s. Elles doivent toutes briller en même temps.", "mode": "simultaneous"}, {"m": "dial", "name": "Les Cadrans engloutis", "hint": "Frappe un cadran : il tourne d'un quart de tour, et le suivant du cercle aussi. Tous les cadrans doivent pointer vers la porte.", "mode": "north"}, {"m": "sum", "name": "Les Marques du forgeron", "hint": "Active ou désactive les sceaux en les frappant : la somme des nombres allumés doit valoir {tg}.", "mode": "sum"}, {"m": "tiles", "name": "Le Chemin des dalles", "hint": "Chaque dalle où tu entres inverse son état et celui des 8 dalles qui l'entourent. Allume toute la grille.", "mode": "cross"}, {"m": "pairs", "name": "Les Vitraux brisés", "hint": "Les {n} vitraux montrent leur couleur {h} s puis se cachent. Frappe-les deux par deux : deux couleurs identiques restent allumées.", "mode": "memory"}, {"m": "sweep", "name": "Le Balancier sacré", "hint": "Un rayon tourne autour de la pièce : frappe chaque rune quand le rayon passe dessus. Allume les {n} runes.", "mode": "timing"}, {"m": "dodge", "name": "Le Couloir des flèches", "hint": "Des rangées de projectiles descendent avec un trou de deux cases : passe par l'ouverture et atteins l'autel près de la porte.", "mode": "gaps"}, {"m": "runes", "name": "Les Ronces numérotées", "hint": "Active les {n} runes dans l'ordre de leurs numéros (1, 2, 3…) en marchant dessus. Une erreur éteint tout.", "mode": "ascending"}, {"m": "order", "name": "Le Sablier inversé", "hint": "Observe les {n} runes s'allumer, puis frappe-les dans l'ordre exact où elles se sont allumées. Une erreur relance la démonstration.", "mode": "descending"}, {"m": "timed", "name": "Les Lances du zénith", "hint": "Frappe les {n} runes dans l'ordre des numéros avant que la première ne s'éteigne ({L} s) ; sinon tout recommence.", "mode": "relay"}, {"m": "dial", "name": "Les Rouages solidaires", "hint": "Frappe un cadran : il tourne d'un quart de tour, et le suivant du cercle aussi. Place chaque cadran sur son repère doré.", "mode": "linked"}, {"m": "sum", "name": "L'Équation du désert", "hint": "Active exactement {m} sceaux dont la somme vaut {tg}.", "mode": "exact-count"}, {"m": "pairs", "name": "Les Masques du théâtre", "hint": "Les {n} masques montrent leur couleur {h} s seulement. Frappe-les deux par deux : deux couleurs identiques restent allumées.", "mode": "memory-fast"}, {"m": "sweep", "name": "Le Miroir mouvant", "hint": "Le rayon tourne dans le sens inverse : frappe chaque rune quand il passe dessus. Allume les {n} runes.", "mode": "reverse-sweep"}, {"m": "tiles", "name": "L'Échiquier fractal", "hint": "Chaque dalle où tu entres inverse son état et celui de ses 4 diagonales (pas celles des côtés). Allume toute la grille.", "mode": "diagonal"}, {"m": "dodge", "name": "La Pluie de cendres", "hint": "Des rangées de projectiles arrivent tantôt d'en haut, tantôt d'en bas, avec un trou de deux cases. Passe par les ouvertures et atteins l'autel près de la porte.", "mode": "alternating-gaps"}, {"m": "runes", "name": "Les Sceaux draconiques", "hint": "Active d'abord toutes les runes rouges, puis toutes les bleues, chacune dans l'ordre croissant de ses numéros. Une erreur éteint tout.", "mode": "alternating"}, {"m": "order", "name": "Le Reflet sans visage", "hint": "Observe les {n} runes s'allumer, puis frappe-les dans l'ordre exact où elles se sont allumées. Une erreur relance la démonstration.", "mode": "mirror"}, {"m": "timed", "name": "Le Cœur des profondeurs", "hint": "Frappe les {n} runes de la plus éloignée du centre à la plus proche (numéros croissants) avant que la première ne s'éteigne ({L} s).", "mode": "outside-in"}, {"m": "dial", "name": "Les Roues funéraires", "hint": "Frappe une roue : elle tourne d'un quart de tour, et la suivante du cercle aussi. Place chaque roue sur son repère doré.", "mode": "targets"}, {"m": "sum", "name": "Le Rituel du sang", "hint": "Tous les sceaux portent un nombre impair. Allume ceux dont la somme vaut exactement {tg}.", "mode": "odd-sum"}, {"m": "pairs", "name": "Les Cercueils jumeaux", "hint": "Les {n} runes montrent leur couleur {h} s seulement. Frappe-les deux par deux : deux couleurs identiques restent allumées.", "mode": "memory-short"}, {"m": "tiles", "name": "La Gravité brisée", "hint": "Chaque dalle où tu entres inverse son état et celui de ses deux voisines de la même ligne, à gauche et à droite. Allume toute la grille.", "mode": "plus"}, {"m": "sweep", "name": "Les Plumes de l'ange", "hint": "Frappe chaque rune quand le rayon est presque exactement dessus (fenêtre très étroite). Allume les {n} runes.", "mode": "precision"}, {"m": "dodge", "name": "La Danse des braises", "hint": "Des rangées de projectiles arrivent d'en haut puis d'en bas, le trou se déplace à chaque vague, et des tirs viennent aussi des côtés. Atteins l'autel près de la porte.", "mode": "moving-gaps"}, {"m": "runes", "name": "Les Marques du néant", "hint": "Frappe (marcher dessus ne suffit pas) les {n} runes dans l'ordre décroissant de leurs numéros, de la dernière à la première.", "mode": "strike-order"}, {"m": "order", "name": "Les Fissures jumelles", "hint": "Observe la séquence : chaque rune s'allume deux fois de suite. Frappe-la deux fois avant de passer à la suivante.", "mode": "paired-order"}, {"m": "timed", "name": "L'Horloge des âmes", "hint": "Frappe chaque rune : elle reste allumée {L} s. Les {n} runes doivent être allumées en même temps.", "mode": "hold"}, {"m": "dial", "name": "Le Paradoxe circulaire", "hint": "Frappe un cadran : il tourne d'un quart de tour, et le cadran situé deux places plus loin dans le cercle aussi. Place chaque cadran sur son repère doré.", "mode": "cycle"}, {"m": "sum", "name": "La Fractale impossible", "hint": "Active les sceaux dont le produit vaut exactement {tg}.", "mode": "product"}, {"m": "pairs", "name": "Les Visages inversés", "hint": "Les symboles s'affichent {h} s puis se cachent. Frappe les runes deux par deux : deux symboles identiques restent allumés.", "mode": "reverse-memory"}, {"m": "tiles", "name": "Le Pont des mondes", "hint": "Chaque dalle où tu entres inverse son état et celui des 8 dalles autour d'elle ; la grille se referme sur elle-même (les bords communiquent avec les bords opposés).", "mode": "cross-edges"}, {"m": "sweep", "name": "Le Dernier jugement", "hint": "Frappe les runes dans l'ordre de leurs numéros (1, 2, 3…), chacune au moment où le rayon passe dessus. Une rune hors d'ordre ne s'allume pas.", "mode": "ordered-sweep"}, {"m": "dodge", "name": "Le Vide affamé", "hint": "Esquive les rangées de projectiles et les tirs latéraux, puis rejoins le point lumineux au centre de la pièce.", "mode": "crossfire"}, {"m": "runes", "name": "La Dernière constellation", "hint": "Active les {n} runes dans l'ordre de leurs numéros en marchant dessus, avant la fin du compte à rebours de {L} s ; sinon tout recommence.", "mode": "timed-order"}, {"m": "order", "name": "La Mémoire du temps", "hint": "Observe les {n} runes s'allumer, puis frappe-les dans le même ordre. Après une erreur, la démonstration reprend.", "mode": "adaptive"}, {"m": "timed", "name": "Le Dernier battement", "hint": "Frappe les {n} runes dans l'ordre de leurs numéros avant que la première ne s'éteigne ({L} s).", "mode": "chain"}, {"m": "dial", "name": "L'Origine alignée", "hint": "Frappe un cadran : il tourne d'un quart de tour, et le suivant du cercle aussi. Place chaque cadran sur son repère doré.", "mode": "origin"}, {"m": "sum", "name": "Le Néant arithmétique", "hint": "Active exactement 3 sceaux dont la somme vaut {tg}.", "mode": "three-sum"}, {"m": "tiles", "name": "Le Cœur de la timeline", "hint": "Chaque dalle où tu entres inverse son état et celui des 8 dalles qui l'entourent. Allume toute la grille.", "mode": "diagonal-wide"}];
const PZ=k=>{const d=PZ_DESIGNS[k%42];return{k,m:d.m,n:3+((k/9|0)%4),ru:['ascending','descending','alternating','strike-order','timed-order','exact-count','three-sum'].includes(d.mode)?1:0,ly:(k/2|0)%2,design:d}};
function mkpz(sp){const rd=rng(sp.k*97+5),n=sp.n,ru=sp.ru,t=sp.m,pz={t,sp,ru,done:false,sw:[],n,pos:0,id:sp.k,design:sp.design,mode:sp.design.mode};
 const ring=m=>{const o=rd()*6.28;for(let k=0;k<m;k++){const a=o+k*6.283/m;pz.sw.push(sp.ly?{x:50+k*300/Math.max(1,m-1),y:240+(k%2)*140+rd()*20,on:0,k}:{x:200+Math.cos(a)*(105+rd()*25),y:310+Math.sin(a)*(105+rd()*25),on:0,k})}};
 if(t=='runes'){ring(n);if(sp.design.mode=='alternating')pz.sw.forEach((s,k)=>s.c=k%2?'#5ab4ff':'#ff5a5a');if(ru){pz.need=[...Array(n).keys()];if(pz.mode=='descending'||pz.mode=='strike-order')pz.need.reverse();if(pz.mode=='alternating')pz.need=pz.need.filter((k)=>k%2==0).concat(pz.need.filter(k=>k%2));if(pz.mode=='timed-order')pz.L=12+n*2}}
 else if(t=='order'){ring(n);pz.seq=[...Array(n).keys()].sort(()=>rd()-.5);if(pz.mode=='descending')pz.seq.reverse();if(pz.mode=='mirror')pz.seq=pz.seq.map(k=>n-1-k);if(pz.mode=='paired-order')pz.seq=pz.seq.flatMap(k=>[k,k]);pz.need=pz.seq.slice();pz.st=-1.5;pz.show=true;pz.sw.forEach((s,k)=>s.c=['#ff5a5a','#5aff8a','#5ab4ff','#ffd24a','#d66bff','#ff9a3a'][k%6])}
 else if(t=='timed'){ring(n+1);pz.L=(2.6+(n+1)*1.7)*(ru?.75:1);pz.sw.forEach(s=>s.l=0);if(pz.mode=='relay'||pz.mode=='outside-in'||pz.mode=='chain'){pz.need=[...Array(n+1).keys()];if(pz.mode=='outside-in'){pz.sw.forEach((s,k)=>{const a=k*6.2832/(n+1),rad=70+(k%2)*55;s.x=200+Math.cos(a)*rad;s.y=310+Math.sin(a)*rad});pz.need=[...pz.sw.keys()].sort((a,b)=>Math.hypot(pz.sw[b].x-200,pz.sw[b].y-310)-Math.hypot(pz.sw[a].x-200,pz.sw[a].y-310));}pz.pos=0}}
 else if(t=='dial'){ring(n);pz.target=pz.sw.map((s,k)=>pz.mode=='north'?0:pz.mode=='origin'?k%4:(k*3+sp.k)%4);pz.sw.forEach((s,k)=>s.a=pz.target[k]);pz.pf=k=>pz.mode=='linked'?(k+1)%n:pz.mode=='cycle'?(k+2)%n:ru?(n>3?(k+(n>>1))%n:(k+n-1)%n):(k+1)%n;const pr=k=>{pz.sw[k].a=(pz.sw[k].a+1)%4;const m=pz.sw[pz.pf(k)];m.a=(m.a+1)%4};for(let j=0;j<n+2;j++)pr(Math.floor(rd()*n));if(pz.sw.every((s,k)=>s.a==pz.target[k]))pr(0)}
 else if(t=='sum'){ring(n+1);pz.sw.forEach(s=>s.v=1+Math.floor(rd()*9));const m=pz.mode=='three-sum'?3:2+(rd()<.5?1:0),idx=[...pz.sw.keys()].sort(()=>rd()-.5).slice(0,m);pz.m=m;pz.op=pz.mode=='product'?'product':'sum';pz.tg=idx.reduce((a,k)=>pz.op=='product'?a*pz.sw[k].v:a+pz.sw[k].v,pz.op=='product'?1:0);if(pz.mode=='odd-sum'){pz.sw.forEach(s=>s.v=s.v*2-1);pz.tg=idx.reduce((a,k)=>a+pz.sw[k].v,0)}}
 else if(t=='tiles'){const c=n,rows=3+sp.ly,cs=Math.min(78,Math.floor(340/c));let nb=[[0,0],[1,0],[-1,0],[0,1],[0,-1]];if(pz.mode=='diagonal')nb=[[0,0],[1,1],[-1,-1],[1,-1],[-1,1]];if(pz.mode=='diagonal-wide')nb=[[0,0],[1,1],[-1,-1],[1,-1],[-1,1],[1,0],[-1,0],[0,1],[0,-1]];if(pz.mode=='cross'||pz.mode=='cross-edges')nb=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];if(pz.mode=='plus')nb=[[0,0],[0,1],[0,-1]];Object.assign(pz,{c,rows,cs,nb,x0:200-c*cs/2,y0:320-rows*cs/2,cur:-1,sol:[],g:Array(c*rows).fill(1)});pz.pt=k=>{const x=k%c,y=k/c|0;for(const[dx,dy]of nb){const a=x+dx,b=y+dy;if(pz.mode=='cross-edges'){const wx=(a+c)%c,wy=(b+rows)%rows;pz.g[wy*c+wx]^=1}else if(a>=0&&a<c&&b>=0&&b<rows)pz.g[b*c+a]^=1}};for(let j=0;j<3+(n>>1);j++){const k=Math.floor(rd()*c*rows);pz.sol.push(k);pz.pt(k)}if(pz.g.every(v=>v)){pz.sol.push(0);pz.pt(0)}}
 else if(t=='pairs'){const m=n-1,cols=['#ff5a5a','#5aff8a','#5ab4ff','#ffd24a','#d66bff'],cc=[];ring(2*m);for(let j=0;j<m;j++)cc.push(j,j);cc.sort(()=>rd()-.5);pz.sw.forEach((s,k)=>{s.c=cols[cc[k]];s.sym=['☼','✦','♜','♧','◇'][cc[k]];s.rv=0});pz.st=0;pz.show=true;pz.hold=pz.mode=='memory-short'?.9:pz.mode=='memory-fast'?1.2:ru?1.5:3;pz.f=null;pz.wt=0}
 else if(t=='sweep'){ring(n+1);pz.bm=rd()*6.28;pz.w=(1.1+.15*n)*(pz.mode=='reverse-sweep'?-1:ru?1.5:1);pz.need=[...Array(n+1).keys()];if(pz.mode=='ordered-sweep')pz.pos=0}
 else{pz.tm=0;pz.v=95+n*6+G.d}
 pz.L0=pz.L;return pz}
/* ====== v21 : variété d'ennemis (chargeur, téléporteur, soigneur, protecteur) ====== */
const KIND={ch:{t:'c',hp:.9,col:'#ff6a3a',rgb:'255,110,50'},tp:{t:'s',hp:.75,col:'#b07aff',rgb:'190,120,255'},he:{t:'s',hp:.8,col:'#5aff9a',rgb:'90,255,150'},pr:{t:'c',hp:1.7,col:'#5ab4ff',rgb:'90,170,255'}};
function mkK(i,k){const e=mk(i,KIND[k].t);e.k=k;e.hp=e.m=Math.round(e.m*KIND[k].hp);e.cd=R(1.2,2.6);e.tc=R(1.5,3);return e}
function mobBurst(x,y,c,n){for(let j=0;j<n;j++){const a=R(0,6.28),s=R(40,150);G.pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.3,.7),c})}}
/* v89 : éclats de mort — morceaux anguleux qui tournent, retombent et s'effacent (moitié moins nombreux en qualité légère) */
function debris(x,y,col,n){const L=G.sd=G.sd||[];if(typeof LQ!='undefined'&&LQ)n=Math.ceil(n*.55);for(let i=0;i<n;i++){const a=R(0,6.28),s=R(70,280);L.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-90,l:R(.4,.8),m:.8,rot:R(0,6.28),vr:R(-11,11),s:R(3,6.5),c:i%4===0?'#fff':col,c2:i%3?'#ffe9c0':'#ffffff'})}}
function mobK(e,dt,p,dx,dy,d,v){const o=G.room,k=e.k;
 if(e.st=='hurt'){if(e.stT>.18){e.st='idle';e.stT=0}return true}
 if(k=='pr'){if(e.st!='idle'&&e.st!='move')return false;
  const al=o.e.filter(q=>q!==e&&!q.dead&&q.k!='pr');let gx=p.x,gy=p.y;if(al.length){let cx=0,cy=0;al.forEach(q=>{cx+=q.x;cy+=q.y});cx/=al.length;cy/=al.length;gx=cx+(p.x-cx)*.35;gy=cy+(p.y-cy)*.35}
  const gd=Math.hypot(gx-e.x,gy-e.y)||1;if(gd>18){e.x+=(gx-e.x)/gd*v*.75*dt;e.y+=(gy-e.y)/gd*v*.75*dt;e.st='move'}else e.st='idle';
  if(d<85&&e.cd<=0){e.st='wind';e.stT=0;e.cd=2.4;A.fx('mgrowl')}return true}
 if(k=='ch'){
  if(e.st=='wind'){e.x-=e.ax*8*dt;e.y-=e.ay*8*dt;if(e.stT>.85){e.vx=e.ax*540;e.vy=e.ay*540;e.st='atk';e.stT=0;e.hd=0;A.fx('mlunge')}return true}
  if(e.st=='atk'){e.x+=e.vx*dt;e.y+=e.vy*dt;if(!e.hd&&Math.hypot(p.x-e.x,p.y-e.y)<28){hurt((8+G.d)*2,{k:'mob',t:'c'});e.hd=1}
   const wl=e.x<=BX0+1||e.x>=BX1-1||e.y<=BY0+1||e.y>=BY1-1;
   if(wl||e.stT>.62){e.st='rec';e.stT=0;e.rs=wl?1.5:.9;if(wl){G.sh=Math.max(G.sh,4);A.fx('boom');for(let j=0;j<10;j++)G.ds.push({x:e.x,y:e.y,vx:R(-80,80),vy:R(-80,80),l:R(.4,.8),m:.8,s:R(4,8)})}}return true}
  if(e.st=='rec'){if(e.stT>(e.rs||.9)){e.st='idle';e.stT=0}return true}
  if(e.cd<=0&&d<360&&d>60){e.ax=dx/d;e.ay=dy/d;e.st='wind';e.stT=0;e.cd=2.6;A.fx('mgrowl')}
  else if(d>150){e.x+=dx/d*v*.9*dt;e.y+=dy/d*v*.9*dt;e.st='move'}else{const s=Math.sin(e.ph*.8);e.x+=-dy/d*s*v*.5*dt;e.y+=dx/d*s*v*.5*dt;e.st='idle'}
  return true}
 if(k=='tp'){
  if(e.st=='tpout'){if(e.stT>.45){e.x=e.tx;e.y=e.ty;e.st='tpin';e.stT=0;mobBurst(e.x,e.y,'#c9a0ff',12);A.fx('summon')}return true}
  if(e.st=='tpin'){if(e.stT>.25){e.st='wind';e.stT=0}return true}
  if(e.st=='wind'){if(e.stT>.4){fireMob(e,dx,dy);e.st='atk';e.stT=0}return true}
  if(e.st=='atk'){if(e.stT>.3){e.st='idle';e.stT=0}return true}
  e.tc-=dt;const kk=d>260?1:d<110?-1:0,s=Math.sin(e.ph);e.x+=(dx/d*kk-dy/d*.4*s)*v*.6*dt;e.y+=(dy/d*kk+dx/d*.4*s)*v*.6*dt;e.st=kk?'move':'idle';
  if(e.tc<=0||d<65){let tx=p.x,ty=p.y;for(let j=0;j<10;j++){const a=R(0,6.28),r=R(120,200);tx=p.x+Math.cos(a)*r;ty=p.y+Math.sin(a)*r;if(tx>BX0+24&&tx<BX1-24&&ty>BY0+24&&ty<BY1-24)break}
   e.tx=cl(tx,BX0+24,BX1-24);e.ty=cl(ty,BY0+24,BY1-24);e.st='tpout';e.stT=0;e.tc=R(3.2,4.5);mobBurst(e.x,e.y,'#c9a0ff',10);A.fx('mgrowl')}
  return true}
 if(k=='he'){
  if(e.st=='wind'){const tg=e.tg;if(!tg||tg.dead){e.st='idle';e.stT=0;return true}
   if(e.stT>.7){const n=Math.round(tg.m*.35);tg.hp=Math.min(tg.m,tg.hp+n);mobBurst(tg.x,tg.y,'#7affb0',12);G.dn.push({x:tg.x,y:tg.y-20,s:'+'+n,t:0,big:0});e.bm={tg,t:.5};A.fx('heal');e.st='rec';e.stT=0;e.rs=.5;e.cd=3.2}return true}
  if(e.st=='rec'){if(e.stT>(e.rs||.5)){e.st='idle';e.stT=0}return true}
  if(e.st=='atk'){if(e.stT>.25){e.st='idle';e.stT=0}return true}
  const kk=d<230?-1:d>330?1:0,s=Math.sin(e.ph*.9);let mx2=(dx/d*kk-dy/d*.5*s),my2=(dy/d*kk+dx/d*.5*s);if(e.x<BX0+40)mx2+=.8;if(e.x>BX1-40)mx2-=.8;if(e.y<BY0+40)my2+=.8;if(e.y>BY1-40)my2-=.8;
  e.x+=mx2*v*.8*dt;e.y+=my2*v*.8*dt;e.st=(kk||Math.abs(mx2)+Math.abs(my2)>.3)?'move':'idle';
  if(e.cd<=0){const al=o.e.filter(q=>q!==e&&!q.dead&&q.hp<q.m*.8);
   if(al.length){al.sort((a,b)=>a.hp/a.m-b.hp/b.m);e.tg=al[0];e.st='wind';e.stT=0;A.fx('mgrowl')}
   else if(!o.e.some(q=>q!==e&&!q.dead)){if(d<420){shoot(e.x,e.y,Math.atan2(dy,dx),150+G.d*3,4+G.d);A.fx('mbolt');e.st='atk';e.stT=0;e.cd=2.4}}
   else e.cd=.8}
  return true}
 return false}
/* effets visuels des ennemis spéciaux */
function mobFx(e){if(e.dead)return;const kc=e.k&&KIND[e.k].col;
 if(kc){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.3+.1*Math.sin(G.t*4+e.ph);X.drawImage(glow(kc),e.x-26,e.y-26,52,52);X.restore()}
 if(e.k=='ch'&&e.st=='wind'){const u=cl(e.stT/.85,0,1),L=340;X.save();X.lineCap='round';X.strokeStyle='rgba(255,70,40,'+(.12+.3*u)+')';X.lineWidth=26;X.beginPath();X.moveTo(e.x,e.y);X.lineTo(e.x+e.ax*L,e.y+e.ay*L);X.stroke();X.strokeStyle='rgba(255,200,160,'+(.2+.5*u)+')';X.lineWidth=2;X.setLineDash([10,8]);X.stroke();X.restore()}
 if(e.k=='tp'&&e.st=='tpout'){const u=cl(e.stT/.45,0,1);X.save();X.strokeStyle='rgba(190,130,255,'+(.3+.5*u)+')';X.lineWidth=2;X.beginPath();X.arc(e.tx,e.ty,30-18*u,0,7);X.stroke();X.beginPath();X.arc(e.tx,e.ty,10+8*u,0,7);X.stroke();X.globalCompositeOperation='lighter';X.globalAlpha=.5*u;X.drawImage(glow('#b07aff'),e.tx-30,e.ty-30,60,60);X.restore()}
 if(e.k=='he'){const tg=e.st=='wind'?e.tg:(e.bm&&e.bm.t>0?e.bm.tg:null);if(tg&&!tg.dead){const u=e.st=='wind'?cl(e.stT/.7,0,1):1;X.save();X.globalCompositeOperation='lighter';X.strokeStyle='rgba(90,255,150,'+(.25+.5*u)+')';X.lineWidth=2+4*u;X.beginPath();X.moveTo(e.x,e.y);X.lineTo(e.x+(tg.x-e.x)*(.3+.7*u),e.y+(tg.y-e.y)*(.3+.7*u));X.stroke();X.drawImage(glow('#5aff9a'),tg.x-24,tg.y-24,48,48);X.restore()}}
 if(e.k=='pr'){X.save();X.strokeStyle='rgba(90,170,255,.25)';X.lineWidth=1.5;X.setLineDash([6,6]);X.lineDashOffset=-G.t*14;X.beginPath();X.arc(e.x,e.y,120,0,7);X.stroke();X.fillStyle='rgba(90,170,255,.05)';X.fill();X.restore()}
 if(e.sh){X.save();X.strokeStyle='rgba(120,200,255,'+(.5+.2*Math.sin(G.t*6))+')';X.lineWidth=2;X.beginPath();X.arc(e.x,e.y,24,0,7);X.stroke();X.globalCompositeOperation='lighter';X.globalAlpha=.25;X.drawImage(glow('#5ab4ff'),e.x-30,e.y-30,60,60);X.restore()}}
function mobIcon(e){if(!e.k)return;const c=KIND[e.k].col,x=-23,y=-37;X.save();X.fillStyle='rgba(0,0,0,.65)';X.beginPath();X.arc(x,y,6,0,7);X.fill();X.strokeStyle=c;X.fillStyle=c;X.lineWidth=1.5;X.lineCap='round';X.lineJoin='round';X.beginPath();
 if(e.k=='ch'){X.moveTo(x-3.5,y-3);X.lineTo(x-.5,y);X.lineTo(x-3.5,y+3);X.moveTo(x+.5,y-3);X.lineTo(x+3.5,y);X.lineTo(x+.5,y+3);X.stroke()}
 else if(e.k=='tp'){for(let a=0;a<9;a+=.4){const r=.5+a*.4;X.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}X.stroke()}
 else if(e.k=='he'){X.moveTo(x-3.5,y);X.lineTo(x+3.5,y);X.moveTo(x,y-3.5);X.lineTo(x,y+3.5);X.stroke()}
 else{X.moveTo(x-3.5,y-3);X.lineTo(x+3.5,y-3);X.lineTo(x+3.2,y+.5);X.lineTo(x,y+4);X.lineTo(x-3.2,y+.5);X.closePath();X.fill()}
 X.restore()}
function build(i,r){const o={e:[],b:[],pb:[],bs:null,ch:null,key:false,pz:null,pzs:null,pi:0};
 if(r==0||r==2){const n=3+Math.min(4,i>>2)+(r==2?2:0),ks=['ch','tp','he','pr'].slice(0,Math.min(4,1+(i>>1))),ns=r==0?(i>=1?1+(i>>4):0):Math.min(3,1+(i>>2));for(let k=0;k<n;k++){const sp=k>=n-ns?ks[(k+i+r)%ks.length]:null;o.e.push(sp?mkK(i,sp):mk(i,(k+r)%2?'s':'c'))}}
 if(r==1||r==3){o.pzs=[PZ(i*2+(r==3?1:0))];o.pz=mkpz(o.pzs[0])}
 if(r==4)o.mk={x:200,y:300};
 if(r==5){const m=Math.round((200+i*55)*2.5*(i==20?8:1)*(S.tp?TP_HP:1));o.bs={st:'idle',stT:0,wt:0,wl:.5,pend:null,pi:0,iv:0,x:200,y:140,hp:m,m,cd:2,t:0,N:i==20?4:3,h:0,a:0,dash:0,vx:0,vy:0,ph:0,col:mx(i==20?'#7a4fd0':DUN[i][2],.5)}}
 if(r>=6){if(r===6)exRestBuild(o,i);else exSecBuild(o,i);return o}
 exEnter(o,i,r);
 return o}
function potSnap(){return S.inv.filter(x=>x.cat=='c').map(x=>JSON.parse(JSON.stringify(x)))}
function potRestore(c){S.inv=S.inv.filter(x=>x.cat!='c').concat(c.map(x=>JSON.parse(JSON.stringify(x))));Save.write(S)}
function startRoom(r,keep){if(G.r!==r)tutAct('door');if(r==5){if(G.bsnap)potRestore(G.bsnap);else{G.bsnap=potSnap();S.bp=S.bp||{};S.bp[G.d]=G.bsnap;Save.write(S)}}G.r=r;if(r>0&&r<6){S.cp=S.cp||{};if((S.cp[G.d]||0)<r){S.cp[G.d]=r;Save.write(S)}}if(G.hr!==r){G.hr=r;G.rt=0;G.unl=0;G.tipT=R(30,45);G.ti=0;G.tip=null}G.bossDead=0;G.hs=0;G.fx=null;G.ep=null;G.ex=null;G.exBan=null;G.exLock=false;G.rew=null;G.secT=0;if(r<6){G.secBoss=0;G.secDone=0;G.secName=null}G.room=keep||build(G.d,r);A.music(G.d,r==5);const p=G.p;p.x=200;p.y=570;p.hp=maxHp();p.en=100;p.inv=1;p.dash=0;p.cd=0;p.dc=0;p.at=0;p.scd=0;p.skl=null;G.cast=null;G.stop=0;G.skf=[];G.skc=null;G.slow=0;G.zm=0;G.hv=0;G.sd=[];G.kx=0;G.ky=0;p.pa=null;p.h.st='idle';p.h.t=0;p.h.bl=1;p.h.cur=fl({});G.dead=0;
 if(r==5&&!G.sb){G.sb=1;G.paused=true;G.cin=mkCin('boss',G.d)}}
function enter(i,kn){document.getElementById('app').classList.add('playing');
 /* v91 : si la préparation d'une salle échoue (chargement, décor, cinématique), on revient à la
    timeline au lieu de laisser un écran mort sans boucle d'images. */
 try{rdLoad(i);const id=++lid;errFrame.n=0;errFrame.t=0;G={an:null,d:i,r:0,p:{x:200,y:570,fx:0,fy:-1,ax:0,ay:-1,hp:1,h:mkHero(),pa:null},t:0,dead:0,win:0,paused:false,pt:[],rf:[],fx:null,mo:dkMotes(i),ban:null,hs:0,sh:0,fl:0,ts:0,dn:[],rt:0,tipT:R(30,45),ti:0,unl:0,tip:null,bossDead:0,hr:-1,ds:[],sd:[],kx:0,ky:0};if(!kn){S.cur=i;Save.write(S)}const rs=!kn&&S.cp&&S.cp[i]>0&&S.cp[i]<6?S.cp[i]:0;if(rs==5&&S.bp&&S.bp[i]){G.bsnap=S.bp[i];potRestore(G.bsnap)} startRoom(rs);last=performance.now();
 /* v92 : premier lancement — le tutoriel démarre à la première salle d'un donjon, jamais en reprise. */
 try{if(rs===0&&!kn&&!S.tut)tutStart();else tutStop()}catch(e){}

 if(rs>0){if(!G.cin)G.paused=false}else{G.paused=true;G.cin=mkCin(kn||'in',i)}
 const f=t=>{if(id!=lid)return;if(document.hidden){last=t;requestAnimationFrame(f);return}
  /* v91 : une image qui lève une exception ne doit plus figer la partie — la boucle s'arrêtait
     avant de demander l'image suivante, donc un seul bug bloquait le jeu jusqu'au rechargement.
     Tout ce qui peut lever est dans le try, et l'image suivante est demandée dans tous les cas. */
  let dt=.016;
  try{const raw=t-last;dt=Math.min(.05,raw/1000);last=t;perfAdj(raw)}catch(e){try{errFrame(e)}catch(_){}}
  /* mise à jour et dessin séparés : une erreur de l'une ne doit pas empêcher l'autre */
  try{if(G.cin)cinUpd(dt);else if(!G.paused)upd(dt)}catch(e){try{errFrame(e)}catch(_){}}
  try{draw()}catch(e){try{errFrame(e)}catch(_){}}
  try{tutUpd()}catch(e){try{errFrame(e)}catch(_){}}
  requestAnimationFrame(f)};requestAnimationFrame(f)
 }catch(e){try{errFrame(e)}catch(_){}
  try{const l=document.getElementById('ld');if(l)l.remove();RD.lw=0;RD.lp=0}catch(_){}
  try{quit()}catch(_){}
  /* le menu doit être visible même si showTL() échoue à son tour */
  try{const a=document.getElementById('app');if(a)a.classList.remove('playing');const tl=document.getElementById('tl');if(tl)tl.hidden=false;const c=document.getElementById('ctl');if(c)c.hidden=true}catch(_){}
  try{showTL()}catch(_){}}}
/* v91 : signale une image en erreur sans arrêter le jeu. La bannière reste affichée tant que les
   erreurs se répètent (rafraîchie toutes les 4 s) ; la console garde la pile des 8 premières. */
function errFrame(e){const n=errFrame.n=(errFrame.n||0)+1;
 if(n<=8){try{console.error('[image '+n+']',e)}catch(_){}}
 const now=Date.now();if(n>1&&now-(errFrame.t||0)<4000)return;errFrame.t=now;
 try{showErr('Erreur : '+(e&&e.message||e)+' (le jeu continue)')}catch(_){}}
function quit(){lid++;G=null;document.getElementById('ctl').classList.remove('cin');try{tutHide()}catch(_){}}
function hurt(d,src){const p=G.p;if(p.inv>0||p.dash>0)return;if(S.tp)d=Math.round(d*TP_DMG);const dd=Math.max(1,d-bonus('def'));p.hp-=dd;p.inv=.8;p.hrt=0;G.room.bh=1;G.kx=0;G.ky=0;A.fx('hurt');vib(18);G.sh=Math.max(G.sh,6);G.hs=.06;G.hv=.55;G.slow=Math.max(G.slow||0,.12);G.dn.push({x:p.x,y:p.y-30,s:'-'+dd,t:0,col:'#ff8a8a'});for(let k=0;k<7;k++){const a=R(0,6.283),s=R(40,140);G.pt.push({x:p.x,y:p.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.2,.45),c:k%2?'#ff6a6a':'#ffd0a0'})}if(p.hp<=0){p.hp=0;AC.ev('death');const s0=src||(G.room.bs&&G.room.bs.hp>0?{k:'boss',a:'fan'}:{k:'mob',t:'c'});G.cin=mkCin('kill',G.d);G.cin.src=s0;G.cin.nm=s0.k=='boss'?DUN[G.d][1]:s0.k=='trap'?'un piège de l\'énigme':s0.t=='s'?'un Lanceur de sorts':'un Fonceur';G.dead=0;hSet(p.h,'death')}else hSet(p.h,'hurt')}
/* ====== v90 : la zone de touche des boss épouse le corps dessiné ======
   Le sprite d'un boss remplit presque tout son cadre de 240 x 240 : un cercle fixe de 30 px
   laissait l'épée entrer de 40 px dans le dessin avant de porter, et un contact à 46 px
   laissait le héros traverser le boss sans dégât. On mesure donc une fois par donjon la masse
   du corps (pixels opaques de rdBossBody), son centre et son étendue aux 90e centiles :
   la zone de touche suit le dessin, y compris pendant les écarts d'animation. */
const BHURT={};
function bossBody(b){
 const d=G.d;let E=BHURT[d];
 if(!E){
  try{
   const c=mkc(240,240),x=c.getContext('2d');x.lineJoin=x.lineCap='round';
   const col=d==20?'#7a4fd0':DUN[d][2],lt=mx(col,.5),md=mx(col,.1),dk=mx(col,-.55);
   if(rdBossBody(d,x,{col,lt,md,dk,ec:['#ffd24a','#ff5a3a','#7af','#f6f'][d%4],rd:rng(d*131+7),ol:'#0a0610'})){
    const W=c.width,Hh=c.height,px=x.getImageData(0,0,W,Hh).data,u=240/W,hx=new Float64Array(240),hy=new Float64Array(240);
    let n=0,sx=0,sy=0;
    for(let y=0;y<Hh;y++)for(let X2=0;X2<W;X2++)if(px[(y*W+X2)*4+3]>40){n++;sx+=X2*u;sy+=y*u}
    if(n>64){
     const cx=sx/n,cy=sy/n;
     for(let y=0;y<Hh;y++)for(let X2=0;X2<W;X2++)if(px[(y*W+X2)*4+3]>40){const ax=Math.abs(X2*u-cx),ay=Math.abs(y*u-cy);hx[ax>239?239:ax|0]++;hy[ay>239?239:ay|0]++}
     const q=h=>{let a=0;for(let i=0;i<240;i++){a+=h[i];if(a>=n*.9)return i+1}return 240};
     E={cx:cx-120,cy:cy-120,rx:q(hx),ry:q(hy)};
    }
   }
  }catch(e){}
  if(!E)E={cx:0,cy:6,rx:72,ry:66};
  BHURT[d]=E;
 }
 const a=b&&b.an,k=(d==20?190:150)/240,sx=a?a.sx.p:1,sy=a?a.sy.p:1,ox=a?a.ox.p:0,oy=a?a.oy.p:0;
 return {x:b.x+E.cy*k*sy+oy,y:b.y-E.cx*k*sx-ox,rx:E.ry*k*sy,ry:E.rx*k*sx};
}
/* distance normalisée à l'ellipse (1 = bord du corps, pad = rayon ajouté) */
function bossDist(h,x,y,pad){const dx=(x-h.x)/(h.rx+(pad||0)),dy=(y-h.y)/(h.ry+(pad||0));return Math.sqrt(dx*dx+dy*dy)}
/* l'épée porte dès que sa portée touche le corps dessiné */
function bossSword(h,x,y,rg){const gx=x-h.x,gy=y-h.y,gl=Math.hypot(gx,gy);if(gl<30)return true;
 const nx=gx/gl,ny=gy/gl,nd=Math.sqrt((nx/h.rx)*(nx/h.rx)+(ny/h.ry)*(ny/h.ry));
 return gl-1/nd<rg+5}
function hit(t,d,dx,dy,cr){const o=G.room;if(cr==null)cr=CRIT;CRIT=0;const big=d>=dmgP()*wm().dm*2.5;if(t===o.bs&&t.iv>0){G.dn.push({x:t.x,y:t.y-20,s:'—',t:0,big:0});return}if(t!==o.bs&&(t.st=='tpout'||t.st=='tpin')){G.dn.push({x:t.x,y:t.y-20,s:'—',t:0,big:0});return}if(t!==o.bs){if(t.sh)d=Math.round(d*.4);if(t.k=='ch'&&t.st=='rec')d=Math.round(d*1.5);if(t.k=='he'&&t.st=='wind')t.cd=1.5}if(t!==o.bs&&t.hp>d&&!t.dead&&!(t.k=='ch'&&t.st=='atk')){t.st='hurt';t.stT=0}if(t===o.bs)d=Math.max(1,Math.round(d*BOSS_TAKE));t.hp-=d;t.h=.15;t.x=cl(t.x+dx*(big?14:8),BX0,BX1);t.y=cl(t.y+dy*(big?14:8),BY0,BY1);const wq=IT(S.eq.w),wc=(wq&&RC[wq.r])||'#ffcf8a';if(cr)A.fx('crit');else A.fx(big?'hitbig':'hit');
 G.hs=Math.max(G.hs,cr?.08:big?.09:.05);G.sh=Math.max(G.sh,cr?9.5:big?7:3.5);G.kx=dx;G.ky=dy;const hb=t===o.bs?bossBody(t):null,ex=hb?hb.x:t.x,ey=hb?hb.y:t.y;G.dn.push({x:ex,y:ey-20,s:Math.round(d),t:0,big,cr});
 rdHit(ex,ey,dx,dy,big,cr);const nk=(big?14:7)+(cr?9:0);for(let k=0;k<nk;k++){const a=cr?R(0,6.283):Math.atan2(dy,dx)+R(-.9,.9),s=R(80,cr?330:260);G.pt.push({x:ex,y:ey,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.2,.5),c:cr?(k%3?'#fff6c8':'#ffffff'):(k%3?wc:(k%2?'#ffe9a0':'#ff8a5a'))})}
 if(t===o.bs){if(t.hp<=0&&!G.bossDead){if(G.secBoss){Best.boss('sec',G.d);exSecWin();return}G.bossDead=1;Best.boss(G.d);AC.ev('boss',G.d);G.dn.push({x:200,y:200,s:'+'+fmt(giveGold(100+G.d*40))+' ●',t:0,big:1});G.ep={t:0,s:LORE.d[G.d][5]};hSet(G.p.h,'victory');o.b.length=0;o.e.length=0;o.ch={x:200,y:300};G.ts=0;G.cin=mkCin('bkill',G.d);}}
 else if(t.hp<=0){t.dead=1;t.st='death';t.stT=0;exKill(t);Best.kill(t);rdDie(t.x,t.y);debris(t.x,t.y,t.k?KIND[t.k].col:FB[FAM[G.d]],14);G.slow=Math.max(G.slow||0,.08);for(let k=0;k<10;k++)G.pt.push({x:t.x,y:t.y,vx:R(-120,120),vy:R(-120,120),l:R(.3,.7),c:'#c9a6ff'});gain(4+G.d);AC.ev('kill');giveGold(3+Math.round(G.d*1.5));A.fx('mkill');if(!G.room.e.some(x=>!x.dead))setTimeout(()=>A.fx('door'),500);G.hs=.12;G.sh=Math.max(G.sh,6);if(Math.random()<.14){addC(Math.random()<.7?'heal':'vig',1);G.an={t:0,s:'Butin : potion'}}}}
const ORB_COST=25;
/* ====== v69 : compétences des cinq Armes Secrètes (bouton Compétence / touche X) ====== */
function secWeapon(){const w=IT(S.eq.w);return w&&SECW[w.k]?SECW[w.k]:null}
function skAdd(o){G.skf=G.skf||[];G.skf.push(Object.assign({t0:G.t},o))}
function skHit(e,d,dx,dy){const dealt=Math.min(e.hp,d);hit(e,d,dx,dy);return dealt}
/* v70 : impact de compétence — anneaux multiples, gerbe d'étincelles, flash, secousse, ralenti et zoom */
function skImpact(x,y,col,o){o=o||{};G.rf=G.rf||[];
 const nr=o.rings||3;for(let i=0;i<nr;i++)G.rf.push({k:'bigring',x,y,t0:G.t+i*.075,r:(o.r||150)*(1-i*.14),col});
 for(let i=0;i<(o.sparks||30);i++){const a=R(0,6.28),sp=R(90,o.spd||340);G.pt.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:R(.3,.85),c:i%3?'#fff':col})}
 if(o.crack)for(let i=0;i<7;i++)G.rf.push({k:'crack',x,y,t0:G.t+i*.03,a:R(0,6.28),len:R(70,190),col});
 G.rf.push({k:'flashx',x,y,t0:G.t,col});
 G.sh=Math.max(G.sh,o.shake||12);G.fl=Math.max(G.fl,o.flash||.42);G.ts=Math.max(G.ts,o.ts||.3);
 G.slow=Math.max(G.slow||0,o.slow||.42);G.zm=Math.max(G.zm||0,o.zoom||.2);G.hs=Math.max(G.hs,.055)}

/* v70 : habillage cinématique de la compétence — bandes, titre doré, vignette colorée, lignes de vitesse */
function skCine(){const c=G.skc;if(!c)return;const t=c.t,D=c.D,a=Math.min(cl(t/.16,0,1),cl((D-t)/.32,0,1));if(a<=0)return;
 X.save();
 const g=X.createRadialGradient(SW/2,SH/2,SH*.32,SW/2,SH/2,SW*.72);g.addColorStop(0,ra(c.col,0));g.addColorStop(1,ra(c.col,.17*a));X.fillStyle=g;X.fillRect(0,0,SW,SH);
 const bh=15*a;X.fillStyle='#05030a';X.fillRect(0,0,SW,bh);X.fillRect(0,SH-bh,SW,bh);
 if(t<.55){const k=1-t/.55;X.globalCompositeOperation='lighter';X.strokeStyle=ra(c.col,.45*k);X.lineWidth=1.4;
  for(let j=0;j<18;j++){const an=j*.349+G.t*.25,r0=100+((j*53)%110),r1=r0+150*k;X.beginPath();X.moveTo(SW/2+Math.cos(an)*r0,SH/2+Math.sin(an)*r0);X.lineTo(SW/2+Math.cos(an)*r1,SH/2+Math.sin(an)*r1);X.stroke()}}
 X.globalCompositeOperation='source-over';X.globalAlpha=a;X.textAlign='center';
 const ty=Math.round(SH*.29);
 X.fillStyle=c.col;X.font='bold 21px Palatino,Georgia,serif';if('letterSpacing' in X)X.letterSpacing='5px';
 X.shadowColor=c.col;X.shadowBlur=20;X.fillText(c.skn.toUpperCase(),SW/2,ty);X.shadowBlur=0;
 X.font='9px Palatino,Georgia,serif';X.fillStyle='rgba(255,240,200,.75)';if('letterSpacing' in X)X.letterSpacing='3px';
 X.fillText('COMPÉTENCE SECRÈTE',SW/2,ty+15);if('letterSpacing' in X)X.letterSpacing='0px';
 if(c.k=='chronos'){X.globalAlpha=a*.55;X.translate(SW/2,SH/2);X.rotate(G.t*.22);X.strokeStyle=ra(c.col,.85);X.lineWidth=2;X.beginPath();X.arc(0,0,150,0,7);X.stroke();X.lineWidth=1.2;
  for(let j=0;j<12;j++){const an=j*.5236;X.beginPath();X.moveTo(Math.cos(an)*136,Math.sin(an)*136);X.lineTo(Math.cos(an)*150,Math.sin(an)*150);X.stroke()}
  X.rotate(-G.t*.95);X.strokeStyle='rgba(255,243,192,.9)';X.lineWidth=3;X.beginPath();X.moveTo(0,0);X.lineTo(0,-96);X.moveTo(0,0);X.lineTo(58,26);X.stroke()}
 X.restore();X.globalAlpha=1}

function useSkill(){if(!G||G.dead||G.win||G.paused||G.cin||G.hs>0)return;const p=G.p,w=secWeapon();if(!w||p.scd>0||G.cast)return;
 const o=G.room,L=[...o.e.filter(e=>!e.dead&&e.st!='tpout'&&e.st!='tpin'),...(o.bs&&o.bs.hp>0?[o.bs]:[])],k=w.sk;
 p.scd=w.scd;p.skl=k;G.skc={k,t:0,D:k=='chronos'?1.7:1.55,col:w.col,skn:w.skn};G.zm=Math.max(G.zm||0,.08);
 const bx=document.getElementById('bX');if(bx){bx.classList.remove('pop');void bx.offsetWidth;bx.classList.add('pop')}
 if(k=='chronos'){G.stop=w.stop;G.cast={k:'chronos',t:0,D:G.stop};skAdd({k:'chronos',x:p.x,y:p.y});G.fl=.22;A.fx('lvl')}
 else if(k=='void'){const ux=p.fx,uy=p.fy;let n=0;
  for(const e of L){const dx=e.x-p.x,dy=e.y-p.y,fwd=dx*ux+dy*uy,side=Math.abs(dx*uy-dy*ux);if(fwd>-10&&fwd<460&&side<(e===o.bs?64:40)){skHit(e,Math.round(pdmg(2.8)),ux,uy);n++}}
  skAdd({k:'void',x:p.x,y:p.y,ux,uy,len:460});skImpact(p.x+ux*230,p.y+uy*230,'#b07cff',{r:120,rings:2,sparks:22,shake:10,flash:.34,ts:.26,slow:.3,zoom:.14});G.ts=Math.max(G.ts,.3);A.fx('hitbig');if(!n)G.an={t:0,s:'La faille ne touche personne'}}
 else if(k=='soul'){let tot=0;for(const e of L){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<160)tot+=skHit(e,Math.round(pdmg(2.3)),dx/d,dy/d)}
  const heal=Math.min(maxHp()-p.hp,Math.round(tot*.35));if(heal>0){p.hp+=heal;G.dn.push({x:p.x,y:p.y-26,s:'+'+heal,t:0,big:0})}
  skAdd({k:'soul',x:p.x,y:p.y,r:160});for(let i=0;i<14;i++){const an=R(0,6.28),rr=R(60,150),sa=R(.5,1.4);G.rf.push({k:'soul',x:p.x+Math.cos(an)*rr,y:p.y+Math.sin(an)*rr,t0:G.t+i*.035,ph:R(0,6),c:i%3?'#6effb0':'#d8ffe9'})}
  skImpact(p.x,p.y,'#3cff9e',{r:120,rings:2,sparks:26,shake:7,flash:.24,ts:.22,slow:.3,zoom:.12});A.fx('heal')}
 else if(k=='ecl'){G.cast={k:'ecl',t:0,D:1.1,n:0};G.an={t:0,s:'Éclipse absolue'}}
 else if(k=='world'){G.cast={k:'world',t:0,D:.85,n:0};G.an={t:0,s:'Effondrement du monde'};skAdd({k:'worldcharge',x:p.x,y:p.y})}
}
function updCast(dt){if(!G.cast)return;const c=G.cast,p=G.p,o=G.room;c.t+=dt;
 const L=()=>[...o.e.filter(e=>!e.dead&&e.st!='tpout'&&e.st!='tpin'),...(o.bs&&o.bs.hp>0?[o.bs]:[])];
 if(c.k=='ecl'){const step=.16;
  while(c.n<5&&c.t>=(c.n+1)*step){c.n++;for(const e of L()){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<150){skHit(e,Math.round(pdmg(.85)),dx/d,dy/d);G.pt.push({x:e.x,y:e.y,vx:R(-90,90),vy:R(-90,90),l:.3,c:'#ffe9a0'})}}
   skAdd({k:'slash',x:p.x,y:p.y,a:c.n*1.7});G.rf.push({k:'ring',x:p.x,y:p.y,t0:G.t,big:1,c:'#ffcf6a'});for(let j=0;j<8;j++){const aa=c.n*1.7+R(-.8,.8),rr=R(70,130);G.pt.push({x:p.x+Math.cos(aa)*rr,y:p.y+Math.sin(aa)*rr,vx:Math.cos(aa)*R(80,220),vy:Math.sin(aa)*R(80,220),l:R(.15,.35),c:'#ffe9a0'})}G.sh=Math.max(G.sh,4)}
  if(!c.fin&&c.t>=5*step+.12){c.fin=1;for(const e of L()){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<185)skHit(e,Math.round(pdmg(2.6)),dx/d,dy/d)}
   for(let i=0;i<26;i++){const a=R(0,6.28),sp=R(60,260);G.pt.push({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:R(.35,.7),c:i%3?'#ffcf6a':'#2a1a10'})}
   skAdd({k:'eclboom',x:p.x,y:p.y});skImpact(p.x,p.y,'#ffcf6a',{r:170,rings:4,sparks:44,shake:14,flash:.5,ts:.4,slow:.55,zoom:.26,crack:1});A.fx('hitbig')}
  if(c.t>5*step+.5)G.cast=null}
 else if(c.k=='world'){
  if(!c.fin&&c.t>=c.D){c.fin=1;for(const e of L()){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<250)skHit(e,Math.round(pdmg(3.2)),dx/d,dy/d)}
   for(let i=0;i<34;i++){const a=R(0,6.28),sp=R(120,420);G.pt.push({x:p.x,y:p.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:R(.4,.9),c:i%2?'#ff8a3a':'#ffe0a0'})}
   skAdd({k:'shock',x:p.x,y:p.y,r:250});skImpact(p.x,p.y,'#ff8a3a',{r:250,rings:4,sparks:56,shake:20,flash:.62,ts:.45,slow:.62,zoom:.34,crack:1});A.fx('boom')}
  if(c.t>c.D+.6)G.cast=null}
 else if(c.k=='chronos'){if(!c.fin&&c.t>=c.D){c.fin=1;for(let i=0;i<18;i++){const a=R(0,6.28),rr=R(40,150);G.rf.push({k:'shard',x:p.x+Math.cos(a)*rr,y:p.y+Math.sin(a)*rr,t0:G.t+R(0,.12),a:R(0,6.28),len:R(10,26),col:i%3?'#ffe08a':'#fff6d0'});}G.fl=Math.max(G.fl,.26);G.slow=Math.max(G.slow,.35);A.fx('lvl')}if(c.t>c.D+.5)G.cast=null}
}

/* v69 : voile doré de l'Arrêt temporel, dessiné en espace écran (après la salle) */
function stopFx(){const a=cl(G.stop/.5,0,1);X.save();X.fillStyle='rgba(255,226,150,'+(a*.07)+')';X.fillRect(0,0,SW,SH);X.strokeStyle='rgba(255,232,170,'+(a*.5)+')';X.lineWidth=3;X.strokeRect(3,3,SW-6,SH-6);
 const pr=26+3*Math.sin(G.t*7),px=SW-G.p.y,py=G.p.x;X.globalCompositeOperation='lighter';X.strokeStyle='rgba(255,224,140,'+(a*.85)+')';X.lineWidth=2;X.beginPath();X.arc(px,py,pr,0,7);X.stroke();
 for(let j=0;j<8;j++){const an=j*.785+G.t*.6;X.beginPath();X.moveTo(px+Math.cos(an)*pr*.7,py+Math.sin(an)*pr*.7);X.lineTo(px+Math.cos(an)*pr*1.25,py+Math.sin(an)*pr*1.25);X.stroke()}X.restore()}
function skFx(){if(!G||!G.skf||!G.skf.length)return;const L=G.skf;
 for(let i=L.length-1;i>=0;i--){const f=L[i],u=G.t-f.t0;
  if(f.k=='void'){const a=cl(u/.45,0,1);X.save();X.globalCompositeOperation='lighter';
   for(let j=0;j<3;j++){X.globalAlpha=(1-a)*.75;const g=X.createLinearGradient(f.x,f.y,f.x+f.ux*f.len,f.y+f.uy*f.len);g.addColorStop(0,'rgba(190,140,255,.95)');g.addColorStop(1,'rgba(90,40,160,0)');X.strokeStyle=g;X.lineWidth=22*(1-a*.55)+j*7;X.lineCap='round';X.beginPath();X.moveTo(f.x,f.y);X.lineTo(f.x+f.ux*f.len,f.y+f.uy*f.len);X.stroke()}
   X.globalAlpha=1-a;X.strokeStyle='rgba(240,220,255,.95)';X.lineWidth=1.6;X.setLineDash([18,14]);X.lineDashOffset=-u*260;X.beginPath();X.moveTo(f.x,f.y);X.lineTo(f.x+f.ux*f.len,f.y+f.uy*f.len);X.stroke();
   for(let j=0;j<3;j++){X.globalAlpha=(1-a)*.85;X.strokeStyle='rgba(238,224,255,.9)';X.lineWidth=1.8;X.beginPath();
    for(let q=0;q<=9;q++){const tq=q/9,off=Math.sin(q*2.6+u*16+j*2.1)*(9+q*2.2)*(1-tq*.45);X.lineTo(f.x+f.ux*f.len*tq-f.uy*off,f.y+f.uy*f.len*tq+f.ux*off)}X.stroke()}
   X.globalAlpha=(1-a)*.85;X.strokeStyle='rgba(205,165,255,.95)';X.lineWidth=4*(1-a)+.6;X.beginPath();X.arc(f.x+f.ux*f.len,f.y+f.uy*f.len,12+72*a,0,7);X.stroke();X.restore()}
  else if(f.k=='soul'||f.k=='shock'){const D=f.k=='shock'?.9:.6,a=cl(u/D,0,1),r=Math.max(1,f.r*(.2+.85*a));X.save();X.globalCompositeOperation='lighter';X.globalAlpha=1-a;
   for(let j=0;j<3;j++){X.strokeStyle=f.k=='shock'?'rgba(255,150,70,.9)':'rgba(90,255,176,.85)';X.lineWidth=(f.k=='shock'?10:6)*(1-a*.7);X.beginPath();X.arc(f.x,f.y,r*(1-j*.1),0,7);X.stroke()}
   if(f.k=='shock'){X.strokeStyle='rgba(255,220,150,.8)';X.lineWidth=2;for(let j=0;j<9;j++){const an=j*.7+.3;X.beginPath();X.moveTo(f.x+Math.cos(an)*40,f.y+Math.sin(an)*40);X.lineTo(f.x+Math.cos(an)*(r+20),f.y+Math.sin(an)*(r+20));X.stroke()}}
   else{X.strokeStyle='rgba(140,255,200,.75)';X.lineWidth=1.4;for(let j=0;j<6;j++){const an=j*1.047+u*1.6;X.beginPath();X.moveTo(f.x+Math.cos(an)*r*.5,f.y+Math.sin(an)*r*.33);X.lineTo(f.x+Math.cos(an)*r*.82,f.y+Math.sin(an)*r*.55);X.stroke()}
    X.globalAlpha=(1-a)*.5;X.strokeStyle='rgba(200,255,230,.9)';X.lineWidth=1;X.beginPath();X.ellipse(f.x,f.y,r*.62,r*.4,0,0,7);X.stroke()}
   X.restore()}
  else if(f.k=='slash'){const a=cl(u/.26,0,1),an=f.a-1.1*a,r0=86,r1=122;
   X.save();X.globalCompositeOperation='lighter';X.beginPath();
   for(let q=0;q<=16;q++){const t=q/16,aa=an+2.2*t;X.lineTo(f.x+Math.cos(aa)*r1,f.y+Math.sin(aa)*r1)}
   for(let q=16;q>=0;q--){const t=q/16,aa=an+2.2*t,rr=r0+Math.sin(t*3.14)*12;X.lineTo(f.x+Math.cos(aa)*rr,f.y+Math.sin(aa)*rr)}X.closePath();
   const g=X.createRadialGradient(f.x,f.y,r0*.7,f.x,f.y,r1);g.addColorStop(0,ra('#ffe9a0',0));g.addColorStop(.55,ra('#ffe9a0',.8*(1-a)));g.addColorStop(1,'rgba(255,255,255,'+(.55*(1-a))+')');
   X.fillStyle=g;X.shadowColor='#ffcf6a';X.shadowBlur=14;X.fill();
   X.strokeStyle='rgba(46,24,8,'+(.75*(1-a))+')';X.lineWidth=2;X.stroke();
   for(let j=0;j<7;j++){const aa=an+2.2*(j/6),rr=r1+6+((j*13)%18);X.globalAlpha=(1-a)*.8;X.drawImage(glow(j%2?'#fff':'#ffcf6a'),f.x+Math.cos(aa)*rr-4,f.y+Math.sin(aa)*rr-4,8,8)}
   X.restore()}
  else if(f.k=='eclboom'){const a=cl(u/.55,0,1),r=Math.max(6,180*Math.pow(a,.55));X.save();X.globalCompositeOperation='lighter';X.globalAlpha=1-a;const g=X.createRadialGradient(f.x,f.y,4,f.x,f.y,r);g.addColorStop(0,'rgba(255,236,160,.95)');g.addColorStop(.55,'rgba(255,190,80,.5)');g.addColorStop(1,'rgba(20,10,20,0)');X.fillStyle=g;X.beginPath();X.arc(f.x,f.y,r,0,7);X.fill();X.restore()}
  else if(f.k=='worldcharge'){const a=cl(u/.85,0,1),r=52*(1-a*.35);X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.45+.35*Math.sin(u*38);const g=X.createRadialGradient(f.x,f.y-8,2,f.x,f.y-8,r);g.addColorStop(0,'rgba(255,230,170,.95)');g.addColorStop(1,'rgba(255,120,40,0)');X.fillStyle=g;X.beginPath();X.arc(f.x,f.y-8,r,0,7);X.fill();
   X.globalAlpha=.55+.35*Math.sin(u*30);X.strokeStyle='rgba(255,170,80,.9)';X.lineWidth=2;X.beginPath();X.ellipse(f.x,f.y+8,78*(1-a*.35),30*(1-a*.35),0,0,7);X.stroke();
   for(let j=0;j<12;j++){const an=j*.524+u*2.2,rr=104*(1-a*.75);X.globalAlpha=.85*(1-a*.35);X.drawImage(glow('#ffd9a0'),f.x+Math.cos(an)*rr-4,f.y-14+Math.sin(an)*rr*.55-4,9,9)}
   X.strokeStyle='rgba(255,140,60,'+(.5*(1-a*.5))+')';X.lineWidth=2;for(let j=0;j<5;j++){const an=j*1.256+R(0,.4);X.beginPath();X.moveTo(f.x+Math.cos(an)*12,f.y+Math.sin(an)*6);for(let q=1;q<=4;q++){const rr=q*16*(1-a*.3);X.lineTo(f.x+Math.cos(an+Math.sin(q*3)*.3)*rr,f.y+Math.sin(an+Math.sin(q*3)*.3)*rr*.5)}X.stroke()}
   for(let j=0;j<8;j++){const ph=j*2.1+u*3,rr=30+((j*17)%46);X.globalAlpha=.5+.4*Math.sin(u*22+j);X.drawImage(glow('#ffc890'),f.x+Math.sin(ph)*rr-3,f.y+18-((u*70+j*9)%60)-3,6,6)}
   X.restore()}
  else if(f.k=='chronos'){const a=cl(u/1.2,0,1);X.save();X.globalCompositeOperation='lighter';X.globalAlpha=(1-a)*.55;X.drawImage(glow('#ffe08a'),f.x-70,f.y-70,140,140);
   X.globalAlpha=(1-a)*.75;X.strokeStyle='rgba(255,232,170,.9)';X.lineWidth=1.6;X.beginPath();X.arc(f.x,f.y-14,26+2*Math.sin(u*10),0,7);X.stroke();
   for(let j=0;j<8;j++){const an=j*.785+u*.8;X.beginPath();X.moveTo(f.x+Math.cos(an)*(36+2*Math.sin(u*10)),f.y-14+Math.sin(an)*(36+2*Math.sin(u*10)));X.lineTo(f.x+Math.cos(an)*44,f.y-14+Math.sin(an)*44);X.stroke()}
   X.strokeStyle='rgba(255,246,210,.95)';X.lineWidth=2.2;X.beginPath();X.moveTo(f.x,f.y-14);X.lineTo(f.x+Math.cos(-u*4)*20,f.y-14+Math.sin(-u*4)*20);X.moveTo(f.x,f.y-14);X.lineTo(f.x+Math.cos(-u*8+.6)*13,f.y-14+Math.sin(-u*8+.6)*13);X.stroke();X.restore()}
  if(u>(f.k=='chronos'?1.3:f.k=='shock'?1:f.k=='worldcharge'?.9:f.k=='slash'?.3:.7))L.splice(i,1)}
}

let CRIT=0;
function pdmg(m){const cr=Math.random()<.08+S.lvl*.004+bonus('crit')/100+.05*T('pr');CRIT=cr?1:0;return dmgP()*wm().dm*(G.p.bf>0?1.5:1)*m*(cr?2:1)}
function autoAim(){const p=G.p,o=G.room;let best=null,bd=1e9;const L=[...o.e.filter(e=>!e.dead&&e.st!='tpout'&&e.st!='tpin'),...(o.bs&&o.bs.hp>0?[o.bs]:[])];for(const e of L){const dx=e.x-p.x,dy=e.y-p.y,d=Math.hypot(dx,dy)||1;if(d<bd){bd=d;best=[dx/d,dy/d]}}if(best){p.fx=best[0];p.fy=best[1]}}
function atk(heavy,tx,ty){const p=G.p;if(p.cd>0||G.dead||G.win||p.pa)return;if(heavy&&p.en<ORB_COST)return;
 if(heavy)autoAim();else if(tx!=null){const l=Math.hypot(tx-p.x,ty-p.y)||1;p.fx=(tx-p.x)/l;p.fy=(ty-p.y)/l}
 const st=heavy?'cast':(p.h.st=='atk1'&&p.h.t<.55?'atk2':'atk1');p.cd=(heavy?.5:.3*wm().cd)*(1-.06*T('ce'));if(heavy)p.en-=ORB_COST;hSet(p.h,st);p.pa={st,heavy:heavy?1:0};p.hv=0;if(!heavy)A.fx('swing');tutAct(heavy?'orb':'atk')}
/* boule d'énergie du héros (touche Boule) */
function fireOrb(){AC.inc('orbs');const p=G.p,o=G.room;autoAim();const dm=Math.round(pdmg(2*ORB_RATIO)),cr=CRIT;CRIT=0;o.pb.push({x:p.x+p.fx*20,y:p.y+p.fy*20,vx:p.fx*420,vy:p.fy*420,d:dm,cr,t:0});A.fx('orb');G.sh=Math.max(G.sh,1.5);mobBurst(p.x+p.fx*20,p.y+p.fy*20,'#9fe8ff',8)}
function orbBoom(q,e){const o=G.room,l=Math.hypot(q.vx,q.vy)||1;hit(e,q.d,q.vx/l,q.vy/l,q.cr);for(const t of[...o.e.filter(t=>!t.dead&&t!==e&&t.st!='tpout'&&t.st!='tpin'),...(o.bs&&o.bs.hp>0&&o.bs!==e?[o.bs]:[])])if(t===o.bs?bossDist(bossBody(t),q.x,q.y,46)<1:Math.hypot(t.x-q.x,t.y-q.y)<46)hit(t,Math.round(q.d*.5),(t.x-q.x)/l,(t.y-q.y)/l,q.cr);mobBurst(q.x,q.y,'#9fe8ff',16);mobBurst(q.x,q.y,'#ffffff',6);skImpact(q.x,q.y,'#9fe8ff',{r:88,rings:2,sparks:12,shake:3,flash:.14,ts:.06,slow:.05,zoom:.05})}
function orbUpd(dt,o){for(let i=o.pb.length-1;i>=0;i--){const q=o.pb[i];q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;G.pt.push({x:q.x,y:q.y,vx:R(-25,25),vy:R(-25,25)-30,l:.22,c:'#9fe8ff'});
  let gone=q.x<BX0-8||q.x>BX1+8||q.y<BY0-8||q.y>BY1+8||q.t>2;
  if(!gone)for(const e of[...o.e.filter(e=>!e.dead&&e.st!='tpout'&&e.st!='tpin'),...(o.bs&&o.bs.hp>0?[o.bs]:[])])if(e===o.bs?bossDist(bossBody(e),q.x,q.y,6)<1:Math.hypot(e.x-q.x,e.y-q.y)<18){orbBoom(q,e);gone=true;break}
  for(let j=o.b.length-1;j>=0;j--){const w=o.b[j];if(w.k=='n'&&!(w.src&&w.src.k=='trap')&&Math.hypot(w.x-q.x,w.y-q.y)<14){o.b.splice(j,1);mobBurst(w.x,w.y,'#9fe8ff',5)}}
  if(gone){if(q.t<=2&&!(q.x<BX0-8||q.x>BX1+8||q.y<BY0-8||q.y>BY1+8)){}else mobBurst(q.x,q.y,'#9fe8ff',6);o.pb.splice(i,1)}}}
function strike(heavy){if(heavy){fireOrb();return}const p=G.p,o=G.room;p.at=.2;p.x=cl(p.x+p.fx*6,BX0,BX1);p.y=cl(p.y+p.fy*6,BY0,BY1);
 const rg=68*wm().rg,d=pdmg(2*(p.h.st=='atk2'?1.15:1)),cr=CRIT;CRIT=0,t=[...o.e.filter(e=>!e.dead),...(o.bs&&o.bs.hp>0?[o.bs]:[])];
 for(const e of t){const dx=e.x-p.x,dy=e.y-p.y,l=Math.hypot(dx,dy)||1;
  if(e===o.bs){const h=bossBody(e),gx=h.x-p.x,gy=h.y-p.y,gl=Math.hypot(gx,gy)||1;if(bossSword(h,p.x,p.y,rg)&&((gx*p.fx+gy*p.fy)/gl>.2||gl<30))hit(e,Math.round(d),dx/l,dy/l,cr)}
  else if(l<rg+10&&((dx*p.fx+dy*p.fy)/l>.2||l<24))hit(e,Math.round(d),dx/l,dy/l,cr)}
 if(o.pz)for(const s of o.pz.sw){const dx=s.x-p.x,dy=s.y-p.y,l=Math.hypot(dx,dy)||1;if(l<rg&&((dx*p.fx+dy*p.fy)/l>.2||l<24))pzHit(s)}exStrike(p,rg)}
function shoot(x,y,a,sp,d){G.room.b.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,d,c:'#ff7a4a',t:0,k:'n'})}
function pr(k,n,b,p){const o=G.room,B=o.b,d=(6+G.d)*2*(G.d==20?2.5:1),s=115+G.d*3+b.ph*12,aim=Math.atan2(p.y-b.y,p.x-b.x),col=b.col,sp=j=>(j-(n-1)/2);
 const add=(a,v,e)=>B.push(Object.assign({x:b.x,y:b.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d,c:col,t:0,k:'n'},e));
 if(k=='fan')for(let j=0;j<n;j++)add(aim+sp(j)*.2,s);
 else if(k=='ring')for(let j=0;j<n;j++)add(b.a+j*6.283/n,s*.9);
 else if(k=='spiral')for(let j=0;j<n;j++)add(b.a*2+j*.55,s*.9,{dl:j*.1,rb:1});
 else if(k=='rain')for(let j=0;j<n;j++)B.push({x:R(10,390),y:-10-R(0,60),vx:0,vy:s*1.1,d,c:col,t:0,k:'n'});
 else if(k=='wall'){const g=Math.floor(R(1,n-3));for(let j=0;j<n;j++)if(j!=g&&j!=g+1)B.push({x:20+j*360/(n-1),y:-10,vx:0,vy:s*.75,d,c:col,t:0,k:'n'})}
 else if(k=='side')for(let j=0;j<n;j++){const l=j%2;B.push({x:l?-10:410,y:R(80,560),vx:l?s:-s,vy:0,d,c:col,t:0,k:'n'})}
 else if(k=='homing')for(let j=0;j<n;j++)add(aim+sp(j)*.5,s*.7,{k:'h'});
 else if(k=='mines')for(let j=0;j<n;j++)B.push({x:cl(p.x+R(-90,90),20,380),y:cl(p.y+R(-90,90),60,600),vx:0,vy:0,d,c:col,t:-j*.15,k:'m'});
 else if(k=='bounce')for(let j=0;j<n;j++)add(aim+sp(j)*.35,s*.8,{k:'b',bn:0});
 else if(k=='wave')for(let j=0;j<n;j++)add(aim+sp(j)*.3,s*.8,{k:'w',ph:j});
 else if(k=='split')for(let j=0;j<n;j++)add(aim+sp(j)*.4,s*.7,{k:'s'});
 else if(k=='accel')for(let j=0;j<n;j++)add(aim+sp(j)*.25,s*.3,{k:'a'});
 else if(k=='charge'){const l=Math.hypot(p.x-b.x,p.y-b.y)||1;b.dash=.7;b.vx=(p.x-b.x)/l*420;b.vy=(p.y-b.y)/l*420;b.cd=2.6}
 else if(k=='summon')for(let j=0;j<n;j++)if(o.e.length<7)o.e.push(Object.assign(mk(G.d,j%2?'s':'c'),{x:b.x+R(-40,40),y:b.y+50}));
 else if(k=='mirror')for(let j=0;j<n;j++){const x=cl(400-p.x+R(-60,60),10,390),y=cl(640-p.y+R(-60,60),10,630),a=Math.atan2(p.y-y,p.x-x);B.push({x,y,vx:Math.cos(a)*s*.9,vy:Math.sin(a)*s*.9,d,c:col,t:0,k:'n',dl:j*.12})}}
function openChest(){const o=G.room,id=G.d+':'+(G.r==5?4:G.r),first=!S.ch.includes(id),L=[{t:'Petite clé',c:'#e8c872'}];let col='#e8c872';
 if(first){const xp=15+G.d*3;gain(xp);L.push({t:'+'+xp+' points d\'expérience',c:'#9be'});const tier=G.bossDead?Math.min(5,(G.d>>2)+2):Math.min(5,(G.d>>2)+(Math.random()<.25?1:0)),it=genEquip(G.d,tier),pq=1+(Math.random()<.5?1:0)+(G.bossDead?2:0);if(G.bossDead)G.item={n:it.n,r:RAR[tier]};S.ch.push(id);{const gg=giveGold(30+G.d*10);L.push({t:'+'+fmt(gg)+' pièces',c:'#ffd24a'})}col=RC[tier];addC('heal',pq);
  L.push({t:it.n,c:col},{t:RAR[tier]+' · '+stStr(it),c:col},{t:'Potion de soin x'+pq,c:'#f88'});{const fi={1:0,3:1,5:2}[G.r];L.push({t:'Fragment de mémoire',c:'#9fd'},{q:LORE.d[G.d][1+(fi==null?2:fi)]})}Save.write(S)}
 else L.push({t:'Le reste du coffre est déjà vidé',c:'#999'});
 o.key=true;o.ct0=G.t;G.sh=Math.max(G.sh,2.5);hSet(G.p.h,'interact');if(G.bossDead&&G.r==5)G.win=L.some(l=>l.q)?7:2.4;G.fx={t:0,L,col,D:L.some(l=>l.q)?7.5:4.4};for(let k=0;k<60;k++){const a=R(0,6.28),s=R(40,220);G.pt.push({x:o.ch.x,y:o.ch.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,l:R(.6,1.5),c:k%3?col:'#fff'})}
 A.fx('chest');tutAct('chest')}
function upd(dt){if(G.ts>0){G.ts-=dt;dt*=.3}if(G.slow>0){G.slow=Math.max(0,G.slow-dt);dt*=.42}if(G.zm>0)G.zm=Math.max(0,G.zm-dt*1.9);if(G.hv>0)G.hv=Math.max(0,G.hv-dt*2.2);if(G.skc){G.skc.t+=dt;if(G.skc.t>G.skc.D)G.skc=null}if(G.stop>0)G.stop=Math.max(0,G.stop-dt);const fdt=G.stop>0?0:dt;const p=G.p,o=G.room;G.t+=dt;
 /* v88 : régénération (hors des 3 s qui suivent un coup reçu) et ouverture du choix de talent */
 {const pp=G.p;pp.hrt=(pp.hrt||0)+dt;const rg=T('rg');
  if(rg>0&&pp.hrt>3&&pp.hp>0&&pp.hp<maxHp()){pp.rgc=(pp.rgc||0)+dt;if(pp.rgc>=3){pp.rgc-=3;pp.hp=Math.min(maxHp(),pp.hp+rg)}}
  else pp.rgc=0}
 if(S.talP>0&&!G.cin&&!G.dead&&G.p.hp>0){talShow();return}
 G.sh=Math.max(0,G.sh-dt*30);G.fl=Math.max(0,G.fl-dt*2);for(const n of G.dn)n.t+=dt;{let j=0;for(let i=0;i<G.dn.length;i++){const n=G.dn[i];if(n.t<.9)G.dn[j++]=n}G.dn.length=j}
 if(G.p.dash>0&&Math.random()<.9)(G.rf=G.rf||[]).push({k:'ghost',x:G.p.x,y:G.p.y,t0:G.t,c:'#8cf'});
 if(G.p.at>0&&Math.random()<.95){const sa=Math.atan2(G.p.fy,G.p.fx)+R(-.9,.9);G.pt.push({x:G.p.x+Math.cos(sa)*58,y:G.p.y+Math.sin(sa)*58,vx:Math.cos(sa)*R(40,190),vy:Math.sin(sa)*R(40,190),l:R(.12,.32),c:Math.random()<.4?'#fff':'#ffe9a0'})}if(G.hs>0){G.hs-=dt;G.rt+=dt;return}for(const m of G.mo){m.x+=m.vx*dt;m.y+=m.vy*dt;if(m.y<-10){m.y=650;m.x=R(0,400)}else if(m.y>650){m.y=-10;m.x=R(0,400)}}if(G.ban){G.ban.t+=dt;if(G.ban.t>2.6)G.ban=null;return}
 if(G.pt.length>160)G.pt.splice(0,G.pt.length-160);if(G.ds.length>40)G.ds.splice(0,G.ds.length-40);for(let i=G.ds.length-1;i>=0;i--){const q=G.ds[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*3;q.vy*=1-dt*3;q.l-=dt;if(q.l<=0)G.ds.splice(i,1)}
 for(let i=G.pt.length-1;i>=0;i--){const q=G.pt[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=220*dt;q.l-=dt;if(q.l<=0)G.pt.splice(i,1)}if(G.sd.length>80)G.sd.splice(0,G.sd.length-80);for(let i=G.sd.length-1;i>=0;i--){const q=G.sd[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=520*dt;q.vx*=1-dt*1.2;q.rot+=q.vr*dt;q.l-=dt;if(q.l<=0)G.sd.splice(i,1)}if(G.an){G.an.t+=dt;if(G.an.t>1.8)G.an=null}if(G.fx){G.fx.t+=dt;if(G.fx.t>(G.fx.D||4.4))G.fx=null}if(G.ep){G.ep.t+=dt;if(G.ep.t>8)G.ep=null}
 if(G.dead>0){hUpd(p.h,dt,0,0,1);G.dead-=dt;if(G.dead<=0)startRoom(G.r);return}
 if(G.win>0){G.win-=dt;if(G.win<=0)finish();return}
 if(!G.bossDead)help(dt);
 const jx=joy.x+(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),jy=joy.y+(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0);let mx=jy,my=-jx;
 let l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;l=1}if(l>.15){p.fx=mx/l;p.fy=my/l}
 let sp=150*(1+bonus('spd')/100);if(p.dash>0){p.dash-=dt;mx=p.fx;my=p.fy;sp=380;G.pt.push({x:p.x,y:p.y+4,vx:0,vy:0,l:.28,c:'#8cf'})}
 const tvx=mx*sp,tvy=my*sp;if(p.dash>0){p.mvx=tvx;p.mvy=tvy}else{const k=Math.min(1,dt*(l>.15?9:13));p.mvx=(p.mvx||0)+(tvx-(p.mvx||0))*k;p.mvy=(p.mvy||0)+(tvy-(p.mvy||0))*k}
 const spd=Math.hypot(p.mvx,p.mvy);p.x=cl(p.x+p.mvx*dt,BX0,BX1);p.y=cl(p.y+p.mvy*dt,BY0,BY1);if(spd>70){G.sf=(G.sf||0)-dt;if(G.sf<=0){G.sf=.36-Math.min(.12,spd/1800);A.fx('step')}}A.tens=G.room&&G.room.bs&&G.room.bs.hp>0?1:(G.room&&G.room.e.length?.7:.15);if(spd>70&&Math.random()<dt*16)G.ds.push({x:p.x-p.mvx*.02+R(-3,3),y:p.y-p.mvy*.02+R(-3,3),vx:-p.mvx*.12+R(-8,8),vy:-p.mvy*.12+R(-8,8),l:R(.35,.6),m:.6,s:R(3,6)});
 p.cd-=dt;p.scd=Math.max(0,(p.scd||0)-dt);p.bf=(p.bf||0)-dt;p.dc-=dt;p.inv-=dt;p.at-=dt;p.en=Math.min(100,p.en+18*dt);const wq=IT(S.eq.w);p.h.wk=(wq||{}).k||'Épée';p.h.wv=wq?(wq.vi!=null?wq.vi:((wq.ik||wq.id||0)%9)):0;hUpd(p.h,dt,p.dash>0?0:Math.min(1,spd/150)*150,-p.fy,0);if(p.pa){p.pa.t=(p.pa.t||0)+dt;if(p.pa.t>=AH[p.pa.st]){const hv=p.pa.heavy;p.pa=null;strike(hv)}}
 if(inp.dash&&p.dc<=0){AC.inc('dashes');p.dash=.18;p.dc=.8;p.inv=.3;hSet(p.h,'dash');A.fx('dash');tutAct('dash')}
 if(inp.q)quick();if(inp.a)atk(0,inp.tx,inp.ty);if(inp.h)atk(1,inp.tx,inp.ty);if(inp.sk)useSkill();updCast(dt);
 pzUpd(dt);exUpd(dt);
 if(inp.use&&o.ch&&!o.key&&Math.hypot(o.ch.x-p.x,o.ch.y-p.y)<55)openChest();if(inp.use&&o.mk&&Math.hypot(o.mk.x-p.x,o.mk.y-p.y)<95){inp.use=0;openMarket()}
 if(inp.use&&exUse())inp.use=0;
 for(const e of o.e)e.sh=0;for(const q of o.e)if(q.k=='pr'&&!q.dead)for(const e of o.e)if(e!==q&&!e.dead&&Math.hypot(e.x-q.x,e.y-q.y)<120)e.sh=1;for(const e of o.e)mobAI(e,fdt,p);
 {let j=0;for(let i=0;i<o.e.length;i++){const e=o.e[i];if(!(e.dead&&e.stT>.55))o.e[j++]=e}o.e.length=j}
 for(const e of o.e){e.x=cl(e.x,BX0,BX1);e.y=cl(e.y,BY0,BY1)}
 const b=o.bs;if(b){if(G.stop>0){bossAnim(b,dt*.12)}else{bossAnim(b,dt);b.h-=dt;b.t+=dt;b.cd-=dt;b.stT+=dt;b.iv-=dt;const ph=Math.min(b.N-1,Math.floor((1-b.hp/b.m)*b.N));b.ph=ph;
  if(ph>b.pi&&b.hp>0){b.pi=ph;b.st='phase';b.stT=0;b.iv=1.1;b.pend=null;o.b.length=0;G.sh=Math.max(G.sh,10);G.fl=.6;G.an={t:0,s:'Phase '+(ph+1)+' !'};b.cd=1.5;A.fx('roar');vib([16,34,16]);if(!G.cin&&!G.dead&&!G.secBoss){G.paused=true;G.cin=mkCin('phase',G.d);G.cin.ph=ph}}
  if(b.dash>0){b.dash-=dt;b.x=cl(b.x+b.vx*dt,BX0+16,BX1-16);b.y=cl(b.y+b.vy*dt,BY0+40,BY1-20)}else if(b.st!='phase'){b.x+=(200+Math.sin(b.t*.8)*110-b.x)*Math.min(1,dt*3);b.y+=(140-b.y)*Math.min(1,dt*2)}
  if(b.st=='phase'&&b.stT>1.1){b.st='idle';b.stT=0}
  if(b.pend){b.wt-=dt;if(b.wt<=0&&b.hp>0){const a=b.pend;b.pend=null;b.st='atk';b.stT=0;b.a+=.4;{const o2=G.room,n0=o2.b.length;pr(a[1],+a[2],b,p);for(let i=n0;i<o2.b.length;i++)o2.b[i].src={k:'boss',a:a[1]}}b.cd=(a[1]=='charge'?1.9:(2-ph*.2)*.75)*(G.d==20?.6:1);if(G.d==20&&ph>=1){const a2=BS[20][(ph+2)%4];b.p2={a:a2,t:.8};G.an={t:0,s:a[0]+' + '+a2[0]}}}}
  if(b.p2){b.p2.t-=dt;if(b.p2.t<=0&&b.hp>0){const a2=b.p2.a;b.p2=null;pr(a2[1],+a2[2],b,p)}}
  else if(b.cd<=0&&b.hp>0&&b.st!='phase'){const a=BS[G.d][Math.min(ph,BS[G.d].length-1)];b.pend=a;b.wl=a[1]=='charge'?.7:.5;b.wt=b.wl;b.st='wind';b.stT=0;G.an={t:0,s:a[0]};b.cd=99}
  if(b.st=='atk'&&b.stT>.35){b.st='idle';b.stT=0}
  if(b.hp>0&&bossDist(bossBody(b),p.x,p.y,8)<1)hurt((8+G.d)*2*(G.d==20?2.5:1),{k:'boss',a:'contact'})}}
 if(G.stop<=0)for(let i=o.b.length-1;i>=0;i--){const q=o.b[i];
  if(q.dl>0){q.dl-=dt;if(q.dl<=0&&q.rb&&b){q.x=b.x;q.y=b.y}continue}
  q.t+=dt;
  if(q.k=='m'){if(q.t>1.1){for(let j=0;j<8;j++){const a=j*.785;o.b.push({x:q.x,y:q.y,vx:Math.cos(a)*120,vy:Math.sin(a)*120,d:q.d,c:q.c,t:0,k:'n',src:q.src})}o.b.splice(i,1)}continue}
  const v=Math.hypot(q.vx,q.vy)||1;
  if(q.k=='h'&&q.t<2.2){let a=Math.atan2(q.vy,q.vx),df=(Math.atan2(p.y-q.y,p.x-q.x)-a+9.4248)%6.2832-3.1416;a+=cl(df,-1.8*dt,1.8*dt);q.vx=Math.cos(a)*v;q.vy=Math.sin(a)*v}
  if(q.k=='w'){const f=Math.cos(q.t*6+q.ph)*90*dt;q.x+=-q.vy/v*f;q.y+=q.vx/v*f}
  if(q.k=='a'){q.vx*=1+dt*1.5;q.vy*=1+dt*1.5}
  if(q.k=='s'&&q.t>1){const a=Math.atan2(q.vy,q.vx);for(let j=-1;j<=1;j++)o.b.push({x:q.x,y:q.y,vx:Math.cos(a+j*.5)*v*1.1,vy:Math.sin(a+j*.5)*v*1.1,d:q.d,c:q.c,t:0,k:'n',src:q.src});o.b.splice(i,1);continue}
  q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(q.k=='b'){if(q.x<0||q.x>400){q.vx*=-1;q.bn++}if(q.y<0||q.y>640){q.vy*=-1;q.bn++}if(q.bn>3){o.b.splice(i,1);continue}}
  else if(q.x<-20||q.x>420||q.y<-20||q.y>660){o.b.splice(i,1);continue}
  if(Math.hypot(q.x-p.x,q.y-p.y)<14){hurt(q.d,q.src||(o.bs&&o.bs.hp>0?{k:'boss',a:'fan'}:{k:'mob',t:'s'}));o.b.splice(i,1)}}
 orbUpd(dt,o);
 let open=G.r==4||(G.r%2==0?o.e.every(e=>e.dead):o.key);if(G.exLock)open=false;G.doorOpen=open;
 if(G.r<5&&open&&p.y<46&&Math.abs(p.x-200)<34)startRoom(G.r+1);
 if(G.rf&&G.rf.length>160)G.rf.splice(0,G.rf.length-160);if(G.dn.length>24)G.dn.splice(0,G.dn.length-24);if(o.b.length>260)o.b.splice(0,o.b.length-260);
 for(const k in inp)inp[k]=0}
/* Fin d'un donjon. Une fin alternative peut être tirée ici (jamais ailleurs) ; au boss final,
   elle ne consomme pas le nœud : la fin principale reste jouable juste après. */
function finish(){const d=G.d;S.cur=-1;
 const fi=FinS.pick(d,G);
 /* Au boss final, une fin alternative ne consomme pas le nœud : on garde la salle du boss
    (cp/bp) pour que la fin principale se rejoue tout de suite après. */
 if(fi>=0&&d==20){Save.write(S);FinS.open(fi,d);G.cin.it=G.item;return}
 if(S.cp)delete S.cp[d];if(S.bp)delete S.bp[d];
 if(d==20&&!S.done.includes(20)){S.clr=(S.clr||0)+1;if(S.tp)S.clrp=(S.clrp||0)+1}
 if(!S.done.includes(d)){S.done.push(d);gain(40+d*15);AC.chk()}
 if(fi>=0){Save.write(S);FinS.open(fi,d);G.cin.it=G.item}
 else{if(d===20||(d&1))S.finStreak=(S.finStreak||0)+1;Save.write(S);G.paused=true;G.cin=mkCin(d==20?(S.tp?'end2':'end'):'out',d);G.cin.it=G.item}}
function aimAt(cx,cy,heavy){const r=C.getBoundingClientRect(),s=Math.min(r.width/SW,r.height/SH),sx=(cx-r.left-(r.width-SW*s)/2)/s,sy=(cy-r.top-(r.height-SH*s)/2)/s;inp.tx=sy;inp.ty=SW-sx;if(heavy)inp.h=1;else inp.a=1}
function up(x,y,f){X.save();X.translate(x,y);X.rotate(-Math.PI/2);f();X.restore()}
function dsp(im,x,y,w,h,f){X.save();X.translate(x,y);X.rotate(-Math.PI/2);if(f)X.scale(-1,1);X.drawImage(im,-w/2,-h/2,w,h);X.restore()}
function chest(x,y,op,t){X.save();t=op?(t||0):0;const col=G.fx?G.fx.col:'#e8c872',oa=op&&t>=.28?cl((t-.28)/.55,0,1):0,c1=1.70158,c3=c1+1,open=oa>0?1+c3*Math.pow(oa-1,3)+c1*Math.pow(oa-1,2):0,sh=op&&t<.28?Math.sin(t*95)*(1-t/.28)*2.2:0,fade=op?cl(1-(t-3.2)/1.5,.35,1):1;
 if(op&&t>.3){X.save();X.globalCompositeOperation='lighter';const ba=cl((t-.3)*1.8,0,1)*fade,w=14+open*14;
  const bg=X.createLinearGradient(0,y-8,0,y-135);bg.addColorStop(0,'rgba(255,236,160,'+.7*ba+')');bg.addColorStop(1,'rgba(255,236,160,0)');X.fillStyle=bg;X.beginPath();X.moveTo(x-w*.5,y-8);X.lineTo(x-w*1.3,y-135);X.lineTo(x+w*1.3,y-135);X.lineTo(x+w*.5,y-8);X.closePath();X.fill();
  X.translate(x,y-8);for(let k=0;k<8;k++){X.rotate(.785+Math.sin(t*.3)*.002);X.rotate(t*.04);X.fillStyle='rgba(255,230,150,'+.16*ba+')';X.beginPath();X.moveTo(0,0);X.lineTo(-5,-70*ba);X.lineTo(5,-70*ba);X.closePath();X.fill()}X.restore()}
 if(op){let g=X.createRadialGradient(x,y,2,x,y,50);g.addColorStop(0,'rgba(255,240,170,'+.8*fade+')');g.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=g;X.fillRect(x-50,y-50,100,100)}
 X.translate(sh,0);X.rotate(sh*.012);
 let g2=X.createLinearGradient(0,y-4,0,y+20);g2.addColorStop(0,'#8a5a2a');g2.addColorStop(1,'#3a2010');X.fillStyle=g2;X.strokeStyle='#1a0c04';X.lineWidth=2;X.beginPath();X.moveTo(x-22,y-4);X.lineTo(x-20,y+16);X.quadraticCurveTo(x,y+22,x+20,y+16);X.lineTo(x+22,y-4);X.quadraticCurveTo(x,y+2,x-22,y-4);X.fill();X.stroke();
 rdChestBody(x,y);
 if(open>0){const e=Math.min(1,open);X.save();X.globalCompositeOperation='lighter';const ig=X.createRadialGradient(x,y-6,1,x,y-6,22);ig.addColorStop(0,'rgba(255,245,190,'+e+')');ig.addColorStop(1,'rgba(255,200,90,0)');X.fillStyle=ig;X.beginPath();X.ellipse(x,y-6,20,3+7*e,0,0,7);X.fill();X.restore()}
 X.save();const lo=Math.min(1.12,open);X.translate(x,y-4);X.translate(0,-lo*11);X.scale(1,Math.max(.14,1-lo*.82));X.translate(-x,-(y-4));X.fillStyle=lo>.5?'#7a4c22':'#a06a30';X.beginPath();X.moveTo(x-22,y-4);X.quadraticCurveTo(x-22,y-28,x,y-28);X.quadraticCurveTo(x+22,y-28,x+22,y-4);X.quadraticCurveTo(x,y+2,x-22,y-4);X.fill();X.stroke();rdChestLid(x,y,col);X.restore();
 if(op&&t>.45){const u=cl((t-.45)/1.5,0,1),eo=1-Math.pow(1-u,3),oy=y-10-48*eo,sz=(14+14*Math.sin(Math.min(1,u)*Math.PI*.5))*(1+.08*Math.sin(t*9))*fade;X.save();X.globalCompositeOperation='lighter';X.globalAlpha=cl(1-(t-2.4)/1,0,1)*cl(u*3,0,1);X.drawImage(glow(col),x-sz*1.6,oy-sz*1.6,sz*3.2,sz*3.2);X.drawImage(glow('#ffffff'),x-sz*.7,oy-sz*.7,sz*1.4,sz*1.4);X.restore()}
 if(op&&t>.4){X.save();X.globalCompositeOperation='lighter';for(let k=0;k<9;k++){const ph=(t*.9+k*.37)%1,a=k*2.4+t*.8,r=10+ph*34;X.globalAlpha=(1-ph)*.9*fade;X.drawImage(glow(k%2?col:'#fff'),x+Math.cos(a)*r-4,y-8-ph*60+Math.sin(a)*4-4,8,8)}X.restore()}
 X.restore()}
function door(open){rdDoor(open)}
function rune(x,y,on,col){rdRune(x,y,on,col)}
function draw(){if(!G)return;
 /* v91 : une image interrompue peut laisser une transformation ou un mode de fusion en place ; on
    repart d'un contexte propre à chaque image pour que l'écran se redessine même après une erreur. */
 X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;X.globalCompositeOperation='source-over';
 if(G.cin){drawCin();return}const p=G.p,o=G.room,b=o.bs;X.save();X.scale(RS,RS);
 if(G.sh>0){const s=G.sh;X.translate((G.kx||0)*s*.5+R(-s,s)*.55,(G.ky||0)*s*.5+R(-s,s)*.55)}if(G.ts>0||G.zm>0){const z=1+.12*Math.min(1,G.ts||0)+Math.min(.13,G.zm||0);X.translate(SW/2,SH/2);X.scale(z,z);X.translate(-SW/2,-SH/2)}
 X.drawImage(bgArt('l',G.d),0,0,SW,SH);X.drawImage(bgArt('c',G.d),0,0,SW,SH);
 X.save();X.translate(SW,0);X.rotate(Math.PI/2);frame();
 
 if(G.r<5)door(G.doorOpen);drawPz();motes();exDraw();
 if(o.ch){const f=G.fx;if(f&&f.t<1.2){X.globalAlpha=Math.max(0,.9-f.t*.8);X.drawImage(glow('#ffe8a0'),o.ch.x-30-f.t*120,o.ch.y-30-f.t*120,60+f.t*240,60+f.t*240);X.globalAlpha=1}}
 const ia=p.inv>0&&Math.floor(G.t*20)%2?.45:1,L=[];
 if(o.ch)L.push([o.ch.x,()=>up(o.ch.x,o.ch.y,()=>chest(0,0,o.key,G.t-(o.ct0||0)))]);
 if(o.mk)L.push([o.mk.x,()=>up(o.mk.x,o.mk.y,stall)]);
 for(const e of o.e)L.push([e.x,()=>drawMob(e,p)]);
 if(b&&(b.hp>0||G.ts>0))L.push([b.x,()=>drawBoss(b)]);
 L.push([p.x,()=>{rdGhost(p,ia);shd(p.x,p.y,40,22);up(p.x,p.y,()=>heroDraw(X,p.h,0,24,1.22,ia))}]);
 L.sort((u,v)=>u[0]-v[0]);for(const q of L)q[1]();if(p.at>0)rdSwing(p);dust();drawDebris();
 X.globalCompositeOperation='lighter';for(const q of o.b){if(q.dl>0||(q.k=='m'&&q.t<0))continue;const z=q.k=='m'?10+q.t*22:20;X.globalAlpha=q.k=='m'?.5+.5*Math.sin(q.t*14):1;X.drawImage(glow(q.c),q.x-z/2,q.y-z/2,z,z)}for(const q of o.pb){X.globalAlpha=1;X.drawImage(glow('#7fd8ff'),q.x-22,q.y-22,44,44);X.globalAlpha=.9;X.drawImage(glow('#ffffff'),q.x-9,q.y-9,18,18);X.globalAlpha=.7;const a=q.t*14;for(let j=0;j<3;j++)X.drawImage(glow('#cfeeff'),q.x+Math.cos(a+j*2.1)*10-4,q.y+Math.sin(a+j*2.1)*10-4,8,8)}
X.globalAlpha=1;X.globalCompositeOperation='source-over';
 skFx();lighting(p,o,b);grade();X.globalCompositeOperation='lighter';rdParts();rdFx();X.globalCompositeOperation='source-over';
 X.restore();postfx();if(G.skc)skCine();if(G.hv>0){const a=G.hv/.5,g=X.createRadialGradient(SW/2,SH/2,SH*.42,SW/2,SH/2,SW*.7);g.addColorStop(0,'rgba(190,20,30,0)');g.addColorStop(1,'rgba(190,20,30,'+(a*.5)+')');X.fillStyle=g;X.fillRect(0,0,SW,SH)}if(G.stop>0)stopFx();hud();
 for(const n of G.dn){const cn=n.crit,bo=n.big&&!cn,u=cl(n.t/.9,0,1),pop=cn&&u<.18?1.3+.7*(1-u/.18):u<.18?1+.6*(1-u/.18):1-Math.max(0,(u-.72)/.28)*.18,yy=n.x-n.t*46;
  X.save();X.globalAlpha=1-Math.pow(u,2.4);X.translate(SW-n.y,yy);X.scale(pop,pop);X.textAlign='center';X.font=(cn?'bold 26px':bo?'bold 22px':'bold 15px')+' serif';
  X.lineWidth=cn?3.8:bo?3.4:2.6;X.strokeStyle='rgba(8,4,14,.8)';X.strokeText(n.s,0,0);
  X.shadowColor=cn?'#ffcf4a':bo?'#ffd24a':'#fff';X.shadowBlur=cn?20:bo?16:6;X.fillStyle=n.col||(cn?'#fff8d4':bo?'#ffe9a0':'#fff');X.fillText(n.s,0,0);X.restore()}X.globalAlpha=1;
 if(G.tip&&!(G.room.pz&&!G.room.pz.done)){const tp=G.tip,ln=wrap(tp.s,44),h=26+ln.length*17;X.globalAlpha=cl(Math.min(tp.t*3,(7-tp.t)*2),0,1);X.fillStyle='#120c24ee';X.fillRect(SW/2-170,66,340,h);X.strokeStyle='#e8c872';X.lineWidth=1.5;X.strokeRect(SW/2-170,66,340,h);X.textAlign='center';X.fillStyle='#e8c872';X.font='bold 12px serif';X.fillText('Astuce',SW/2,82);X.fillStyle='#f1e6c8';X.font='italic 13px serif';ln.forEach((s,k)=>X.fillText(s,SW/2,100+k*17));X.globalAlpha=1}
 if(!G.exBan)hint();exPrompt();exBanner();
 if(G.ep){const e=G.ep,a=cl(Math.min(e.t*1.5,(8-e.t)*1.5),0,1),ln=wrap(e.s,52);X.save();X.globalAlpha=a;X.textAlign='center';X.font='italic 15px serif';X.shadowColor='#000';X.shadowBlur=6;X.fillStyle='#f1e6c8';ln.forEach((t,k)=>X.fillText(t,SW/2,SH-40+k*20-(ln.length-1)*10));X.restore()}
 if(G.fx&&G.fx.t>.6){const f=G.fx,D=f.D||4.4,tt=f.t-.6,a=cl(Math.min(tt*3,(D-.6-tt)*2),0,1),rows=[];f.L.forEach(l=>{if(l.q)wrap(l.q,48).forEach(t=>rows.push({t,c:'#cfe',q:1}));else rows.push(l)});let h=40;rows.forEach(r=>h+=r.q?17:24);const e3=Math.min(1,tt*3)-1,s=.9+.1*(1+2.7*e3*e3*e3+1.7*e3*e3);X.save();X.translate(SW/2,110+h/2);X.scale(s,s);X.translate(-SW/2,-(110+h/2));X.globalAlpha=a;X.fillStyle='#120c24ee';X.fillRect(SW/2-170,110,340,h);X.strokeStyle=f.col;X.lineWidth=2;X.strokeRect(SW/2-170,110,340,h);X.textAlign='center';X.font='bold 15px serif';X.fillStyle='#e8c872';X.fillText('Coffre ouvert !',SW/2,130);let y=156;rows.forEach((l,k)=>{const la=cl((tt-.25-k*.18)*4,0,1);X.globalAlpha=a*la;X.fillStyle=l.c;X.font=l.q?'italic 12.5px serif':'14px serif';X.fillText(l.t,SW/2,y+(1-la)*9);y+=l.q?17:24});X.restore()}
 if(G.fl>0){X.fillStyle='rgba(255,255,255,'+Math.min(1,G.fl)*.75+')';X.fillRect(-20,-20,SW+40,SH+40)}
 if(G.dead>0){X.fillStyle='#000a';X.fillRect(0,0,SW,SH);X.fillStyle='#fff';X.font='20px serif';X.textAlign='center';X.fillText('Tu es tombé… la salle recommence',SW/2,SH/2)}
 X.restore()}
function pzHit(s){const pz=G.room.pz;if(pz.done||G.dead)return;const t=pz.t;A.fx('rune',s.k||0);
 if(t=='runes'){if(!pz.ru){s.on=1}else if(s.k==pz.need[pz.pos]){s.on=1;pz.pos++}else{pz.sw.forEach(r=>r.on=0);pz.pos=0;A.fx('wrong')}}
 else if(t=='timed'){if(pz.mode=='relay'||pz.mode=='outside-in'||pz.mode=='chain'){if(s.k==pz.need[pz.pos]){s.on=1;s.l=pz.L;pz.pos++}else{pz.sw.forEach(r=>{r.on=0;r.l=0});pz.pos=0}}else{s.on=1;s.l=pz.L}}
 else if(t=='order'){if(pz.show)return;if(s.k==pz.need[pz.pos]){s.on=1;pz.pos++}else{pz.sw.forEach(r=>r.on=0);pz.pos=0;pz.st=-.8;pz.show=true;A.fx('wrong')}}
 else if(t=='dial'){s.a=(s.a+1)%4;const m=pz.sw[pz.pf(s.k)];m.a=(m.a+1)%4}
 else if(t=='sum')s.on^=1
 else if(t=='pairs'){if(pz.show||pz.wt>0||s.on||s.rv)return;s.rv=1;if(!pz.f)pz.f=s;else if(pz.mode=='reverse-memory'?pz.f.sym==s.sym:pz.f.c==s.c){pz.f.on=s.on=1;pz.f=null}else{pz.wr=[pz.f,s];pz.wt=.7;pz.f=null}}
 else if(t=='sweep'){const df=Math.abs(((Math.atan2(s.y-310,s.x-200)-pz.bm)%6.2832+9.4248)%6.2832-3.1416);if(df<(pz.mode=='precision'?.22:.5)){if(pz.mode!='ordered-sweep'||s.k==pz.need[pz.pos]){s.on=1;if(pz.mode=='ordered-sweep')pz.pos++}}}}
function pzSolve(){const o=G.room;if(!o.pz)return;o.pi=o.pzs.length-1;o.pz.done=true;o.b.length=0;if(!o.ch)o.ch={x:200,y:330};tutAct('pz')}
function pzUpd(dt){const o=G.room,pz=o.pz,p=G.p;if(!pz||pz.done)return;const t=pz.t,n=pz.n;
 if(t=='runes'){if(pz.mode=='timed-order'){pz.L-=dt;if(pz.L<=0){pz.pos=0;pz.sw.forEach(s=>s.on=0);pz.L=12+n*2}}if(pz.mode!='strike-order')for(const s of pz.sw)if(!s.on&&Math.hypot(s.x-p.x,s.y-p.y)<24)pzHit(s)}
 if(t=='order'&&pz.show){pz.st+=dt;if(pz.st>pz.seq.length*.9)pz.show=false}
 if(t=='timed')for(const s of pz.sw)if(s.on){s.l-=dt;if(s.l<=0){s.on=0;if(pz.mode=='relay'||pz.mode=='outside-in'||pz.mode=='chain'){pz.pos=0;pz.sw.forEach(r=>{r.on=0;r.l=0})}}}
 if(t=='pairs'){if(pz.show){pz.st+=dt;if(pz.st>pz.hold)pz.show=false}if(pz.wt>0){pz.wt-=dt;if(pz.wt<=0)pz.wr.forEach(r=>r.rv=0)}}
 if(t=='sweep')pz.bm+=dt*pz.w;
 if(t=='tiles'){const c=pz.c,tx=Math.floor((p.x-pz.x0)/pz.cs),ty=Math.floor((p.y-pz.y0)/pz.cs),k=tx>=0&&tx<c&&ty>=0&&ty<pz.rows?ty*c+tx:-1;if(k>=0&&k!=pz.cur){pz.pt(k);A.fx('rune',k%8)}pz.cur=k}
 if(t=='dodge'){pz.tm-=dt;if(pz.tm<=0){pz.tm=1.5-.08*n;pz.fl=!pz.fl;const g=pz.mode=='moving-gaps'?1+((Math.floor(G.t*2)+G.d)%7):Math.floor(R(1,8)),up=(pz.mode=='alternating-gaps'||pz.mode=='moving-gaps')?pz.fl:pz.ru&&pz.fl;for(let j=0;j<10;j++)if(j!=g&&j!=g+1)o.b.push({x:20+j*40,y:up?650:-10,vx:0,vy:up?-pz.v:pz.v,d:4+(G.d>>1),c:'#ff9a4a',t:0,k:'n',src:{k:'trap'}})}if((pz.sp.ly||pz.mode=='crossfire')&&pz.tm>1.2-.08*n){const l=pz.fl;o.b.push({x:l?-10:410,y:R(140,520),vx:l?pz.v:-pz.v,vy:0,d:4+(G.d>>1),c:'#ff9a4a',t:0,k:'n',src:{k:'trap'}})}if(Math.hypot(p.x-200,p.y-(pz.mode=='crossfire'?310:100))<34)pz.done=1}
 const done=t=='runes'?pz.sw.every(s=>s.on):t=='timed'?pz.sw.every(s=>s.on):t=='pairs'?pz.sw.every(s=>s.on):t=='sweep'?(pz.mode=='ordered-sweep'?pz.pos>=pz.sw.length:pz.sw.every(s=>s.on)):t=='order'?pz.pos>=pz.need.length:t=='dial'?pz.sw.every((s,k)=>s.a==pz.target[k]):t=='sum'?pz.sw.some(s=>s.on)&&(pz.op=='product'?pz.sw.filter(s=>s.on).reduce((a,s)=>a*s.v,1):pz.sw.filter(s=>s.on).reduce((a,s)=>a+s.v,0))==pz.tg&&(!['exact-count','three-sum'].includes(pz.mode)||pz.sw.filter(s=>s.on).length==pz.m):t=='tiles'?pz.g.every(v=>v):pz.done;
 if(done){pz.done=true;o.b.length=0;A.fx('solve');setTimeout(()=>A.fx('door'),700);
  if(o.pi<o.pzs.length-1){o.pi++;o.pz=mkpz(o.pzs[o.pi]);G.an={t:0,s:'Épreuve '+(o.pi+1)+'/'+o.pzs.length};p.x=200;p.y=570}else o.ch={x:200,y:330}}}
function drawPz(){const pz=G.room.pz;if(!pz)return;const t=pz.t;
 if(t=='sweep'){X.save();X.globalCompositeOperation='lighter';const a=pz.bm,g=X.createRadialGradient(200,310,0,200,310,230);g.addColorStop(0,'rgba(255,240,170,.55)');g.addColorStop(1,'rgba(255,240,170,0)');X.fillStyle=g;X.beginPath();X.moveTo(200,310);X.arc(200,310,230,a-.22,a+.22);X.closePath();X.fill();X.restore()}
 if(t=='tiles'){const c=pz.c,cs=pz.cs;for(let k=0;k<c*pz.rows;k++){const cx=pz.x0+(k%c)*cs+cs/2,cy=pz.y0+(k/c|0)*cs+cs/2,on=pz.g[k];rdTile(cx,cy,cs,on)}}
 if(t=='dodge'){const py=pz.mode=='crossfire'?310:100;X.drawImage(glow('#e8c872'),160,py-40,80,80);rune(200,py,pz.done,'#e8c872')}
 pz.sw.forEach(s=>{let on=s.on;if(t=='pairs')on=s.on||s.rv||pz.show;if(t=='order'&&pz.show){const si=Math.floor(pz.st/.9);on=si>=0&&si<pz.seq.length&&pz.st%.9<.65&&s.k==pz.seq[si]}
  if(t=='timed'&&s.on)X.globalAlpha=.4+.6*Math.min(1,s.l/pz.L);rune(s.x,s.y,on,s.c);if(t=='pairs'&&on){X.fillStyle='#fff';X.font='bold 17px Georgia';X.textAlign='center';X.fillText(s.sym,s.x,s.y+6)}X.globalAlpha=1;
  if(t=='dial'){X.save();X.strokeStyle='#fff';X.lineWidth=3;X.lineCap='round';const ta=-1.5708+pz.target[s.k]*1.5708;X.strokeStyle='#e8c872';X.lineWidth=1.5;X.beginPath();X.arc(s.x,s.y,23,ta-.16,ta+.16);X.stroke();const a=-1.5708+s.a*1.5708;X.beginPath();X.moveTo(s.x,s.y);X.lineTo(s.x+Math.cos(a)*17,s.y+Math.sin(a)*17);X.stroke();X.restore()}
  const lb=t=='sum'?s.v:(t=='runes'&&pz.ru)?s.k+1:(t=='timed'&&pz.need)?pz.need.indexOf(s.k)+1:(t=='sweep'&&pz.mode=='ordered-sweep')?s.k+1:null;if(lb!==null){X.fillStyle='#fff';X.font='bold 15px serif';X.textAlign='center';up(s.x,s.y,()=>X.fillText(lb,0,5))}})}
const TIPS={market:['Un seul exemplaire de chaque objet, et les prix sont réduits : dépense tes pièces avant le boss.','Les objets du marché changent à chaque timeline. Si tu hésites, reviens dans ce donjon plus tard.'],mob:['Esquive pour devenir invincible un court instant.','Les lanceurs de sorts restent à distance : fonce sur eux avec l\'esquive.','Le bouton Soin utilise une potion pour te soigner.','Chargeur : une ligne rouge annonce sa charge. Esquive de côté : étourdi, il prend 50 % de dégâts en plus.','Téléporteur : un cercle violet montre où il va réapparaître. Il est intouchable pendant qu\'il disparaît.','Soigneur : un trait vert le relie à celui qu\'il soigne. Frappe-le pendant l\'incantation pour l\'interrompre.','Protecteur : tous les ennemis dans son cercle bleu subissent 60 % de dégâts en moins. Élimine-le en premier.'],boss:['Le nom de l\'attaque s\'affiche : chaque phase change de motif.','Reste en mouvement, les projectiles sont lents mais nombreux.','Esquive juste avant que les projectiles ne te touchent.','Garde de l\'énergie pour les attaques lourdes.'],
 runes:['Marche sur une rune ou frappe-la pour l\'allumer ; allume-les toutes. Si elles sont numérotées, respecte l\'ordre 1, 2, 3…'],order:['Les runes s\'illuminent une par une : mémorise l\'ordre, puis frappe-les (à l\'envers si c\'est indiqué). Une erreur relance la démonstration.'],timed:['Frappe les runes : chacune s\'éteint au bout de quelques secondes et toutes doivent briller en même temps. Commence par les plus éloignées.'],dial:['Frappe un cadran pour le tourner d\'un quart de tour : un autre cadran tourne aussi. Toutes les flèches doivent pointer vers la porte.'],sum:['Frappe une rune pour l\'activer ou la désactiver. La somme des nombres activés doit être égale au total indiqué.'],tiles:['Chaque dalle sur laquelle tu entres s\'allume ou s\'éteint, ainsi que ses voisines. Éclaire toute la grille : marcher deux fois sur une dalle l\'annule.'],pairs:['Les runes montrent leur couleur un court instant puis se cachent. Frappe-les deux par deux : une paire identique reste allumée, sinon elles se referment.'],sweep:['Un rayon de lumière tourne autour de la pièce : frappe une rune quand il passe dessus pour l\'allumer. Toutes doivent briller.'],dodge:['Des rangées de projectiles avancent avec un trou : passe par le trou et rejoins l\'autel en haut. L\'esquive te protège un instant.'],
 dial:['Chaque coup tourne aussi un autre cadran : cherche un cycle complet.','Remets toutes les flèches vers la porte.'],sum:['Teste des combinaisons : additionne les petits nombres.','Frappe une rune activée pour la désactiver.'],tiles:['Marcher sur une dalle change aussi les dalles voisines.','Ne marche sur chaque dalle qu\'une seule fois.'],pairs:['Retiens les couleurs avant qu\'elles se cachent.','Une mauvaise paire se referme : réessaie.'],sweep:['Attends que le rayon passe sur la rune avant de frapper.','Le rayon tourne : anticipe sa position.'],dodge:['Cherche le trou dans chaque rangée et passe pendant qu\'elle approche.','Utilise l\'esquive pour traverser un mur de tirs.']};
function wrap(s,m){const w=s.split(' '),l=[''];for(const x of w){if((l[l.length-1]+' '+x).length>m)l.push(x);else l[l.length-1]+=(l[l.length-1]?' ':'')+x}return l}
function help(dt){G.rt+=dt;G.tipT-=dt;if(G.tip){G.tip.t+=dt;if(G.tip.t>7)G.tip=null}
 if(TUT.on)G.tip=null;else if(G.tipT<=0){G.tipT=R(30,45);const o=G.room,a=TIPS[G.r==5?'boss':o.pz?o.pz.t:G.r==4?'market':'mob'];G.tip={t:0,s:a[(G.ti++)%a.length]}}
 if(G.rt>300&&!G.unl){G.unl=1;const o=G.room;if(o.pz){pzSolve();G.tip={t:0,s:'Le temps se fige : l\'esprit du donjon résout l\'énigme pour toi.'}}else if(G.r==4){}else if(G.r==5){if(o.bs.hp>o.bs.m*.25)o.bs.hp=o.bs.m*.25;G.tip={t:0,s:'L\'esprit du donjon affaiblit le boss. Termine-le !'}}else{o.e.length=0;G.tip={t:0,s:'Le temps se fige : les ennemis s\'effondrent.'}}}}
function hint(){const o=G.room,pz=o.pz;X.fillStyle='#fff';X.font='14px serif';X.textAlign='center';X.shadowColor='#000';X.shadowBlur=4;let s='';
 if(pz){if(o.ch&&!o.key)s='Approche du coffre et touche E';else if(!pz.done){const r=pz.ru;s={runes:r?'Allume les runes dans l\'ordre : 1, 2, 3…':'Active toutes les runes',order:r?'Mémorise, puis répète la séquence à l\'envers':'Mémorise la séquence, puis frappe dans l\'ordre',timed:'Allume toutes les runes avant qu\'elles s\'éteignent',dial:r?'Chaque coup tourne aussi un cadran éloigné':'Frappe les cadrans : flèches vers la porte',sum:'Totalise '+pz.tg+(r?' avec exactement '+pz.m+' runes':''),tiles:r?'Les dalles en diagonale s\'allument aussi':'Marche sur les dalles : toutes doivent briller',dodge:r?'Des pièges arrivent aussi du bas':'Traverse le couloir jusqu\'à l\'autel',pairs:'Retrouve les paires de runes de même couleur',sweep:'Frappe chaque rune quand le rayon de lumière la traverse'}[pz.t]}}
 else if(G.r==4)s='Approche de l\'étal et touche E · la porte est ouverte';else if(G.r<5&&o.e.every(e=>e.dead))s='La porte est ouverte';
 if(G.bossDead&&o.ch&&!o.key)s='Ouvre le coffre du boss : touche E';const ex=pz&&!pz.done&&!(o.ch&&!o.key);if(!ex)X.fillText(s,SW/2,48);X.shadowBlur=0;if(ex)expl(pz)}
function pzTx(pz){return pz.design.hint.replace(/\{(\w+)\}/g,(_,k)=>k=='n'?pz.sw.length:k=='m'?pz.m:k=='L'?Math.round(pz.L0):k=='tg'?pz.tg:k=='h'?String(pz.hold).replace('.',','):'')}
function expl(pz){const dz=pz.design,tx=pzTx(pz),T=G.t;if(pz.st==null)pz.st=T;
 const u=cl((T-pz.st-5)/.7,0,1),e=u*u*(3-2*u),l1=wrap(dz.name,44),l2=wrap(tx,52),bw=308,bh=16+l1.length*17+4+l2.length*14,bx=SW/2-154,by=6;
 let S=124,a1,a2;for(;S<=190;S+=6){const n=Math.floor((S-16)/5.4);a1=wrap(dz.name,n-3);a2=wrap(tx,n);if(a1.length*14+a2.length*13+20<=S)break}
 const sx=SW-S-12,sy=8,x=bx+(sx-bx)*e,y=by+(sy-by)*e,w=bw+(S-bw)*e,h=bh+(S-bh)*e,ab=cl(1-e*2,0,1),as=cl(e*2-1,0,1);
 X.save();X.shadowBlur=0;X.globalAlpha=1;X.fillStyle='#120c24e6';X.fillRect(x,y,w,h);X.strokeStyle='#e8c872';X.lineWidth=1.2;X.strokeRect(x,y,w,h);
 if(ab>0){X.globalAlpha=ab;X.textAlign='center';X.fillStyle='#e8c872';X.font='bold 13px serif';l1.forEach((t,k)=>X.fillText(t,SW/2,24+k*17));X.fillStyle='#d9ceb0';X.font='italic 11.5px serif';l2.forEach((t,k)=>X.fillText(t,SW/2,24+l1.length*17+4+k*14))}
 if(as>0){X.globalAlpha=as;X.textAlign='left';X.fillStyle='#e8c872';X.font='bold 11px serif';a1.forEach((t,k)=>X.fillText(t,sx+8,sy+17+k*14));X.fillStyle='#d9ceb0';X.font='italic 10.5px serif';a2.forEach((t,k)=>X.fillText(t,sx+8,sy+17+a1.length*14+3+k*13))}
 X.restore()}
const HUD={};
function hud(){AC.tick();if((G.hf=(G.hf||0)+1)%3)return;const p=G.p,b=G.room.bs,q=id=>HUD[id]||(HUD[id]=document.getElementById(id));
 const tx=(e,v)=>{if(e&&e._t!==v){e._t=v;e.textContent=v}},sty=(e,k,v)=>{if(e&&e._s!==v){e._s=v;e.style[k]=v}};
 tx(q('bQ'),'Soin x'+((S.inv.find(x=>x.cat=='c'&&x.k=='heal')||{q:0}).q));
 sty(q('hpb'),'width',(cl(p.hp/maxHp(),0,1)*100).toFixed(1)+'%');sty(q('enb'),'width',Math.round(p.en)+'%');
 tx(q('hl'),'Niv '+S.lvl+' · '+(G.r==4?'La place du marché':exRoomLabel())+' · ● '+fmt(S.gold||0));
 sty(q('bw'),'display',b?'block':'none');
 const sw=secWeapon(),sxb=q('bX');if(sxb){sty(sxb,'display',sw?'block':'none');if(sw){const cd=Math.max(0,p.scd||0),pct=cd>0?cd/sw.scd*100:0;
  const ps=pct.toFixed(1);if(sxb._cd!==ps){sxb._cd=ps;sxb.style.setProperty('--cd',ps)}
  const label=({chronos:'TEMPS',void:'FAILLE',soul:'ÂMES',ecl:'ÉCLIPSE',world:'MONDE'})[sw.sk]||'COMP.';
  const html='<span>'+(cd>0?Math.ceil(cd)+'s':'✦')+'</span><small>'+(cd>0?'RECHARGE':label)+'</small>';
  if(sxb._h!==html){sxb._h=html;sxb.innerHTML=html}
  if(sxb._c!==(cd>0)){sxb._c=cd>0;sxb.classList.toggle('cd',cd>0);sxb.classList.toggle('ready',cd<=0)}
  if(cd<=0&&!sxb.dataset.rdy){sxb.dataset.rdy='1';sxb.classList.remove('pop');void sxb.offsetWidth;sxb.classList.add('pop');setTimeout(()=>sxb.classList.remove('pop'),360)}else if(cd>0)sxb.dataset.rdy=''}}
 if(b){sty(q('bb'),'width',(cl(b.hp/b.m,0,1)*100).toFixed(1)+'%');const bb=q('bb');if(bb._bg!==b.col){bb._bg=b.col;bb.style.background=b.col}tx(q('bn'),G.secName||DUN[G.d][1])}else tx(q('bn'),'')}

function shd(x,y,w,off){X.save();X.translate(x+(off||0),y);X.rotate(-Math.PI/2);const im=spr('shadow',gShadow);X.globalAlpha*=.35;X.drawImage(im,-w*.8,-w*.3,w*1.6,w*.6);X.globalAlpha=.8;X.drawImage(im,-w/2,-w*.19,w,w*.38);X.restore()}
let FRG=null;
function frame(){if(!FRG){const q=(a,b,c,d,r)=>{const g=X.createLinearGradient(a,b,c,d);g.addColorStop(0,'rgba(6,4,12,.5)');g.addColorStop(1,'rgba(6,4,12,0)');return[g,r]};FRG=[q(0,0,18,0,[0,0,18,H]),q(W,0,W-18,0,[W-18,0,18,H]),q(0,0,0,22,[0,0,W,22]),q(0,H,0,H-22,[0,H-22,W,22])]}
 for(let i=0;i<FRG.length;i++){X.fillStyle=FRG[i][0];const r=FRG[i][1];X.fillRect(r[0],r[1],r[2],r[3])}}
const MTC={};
function motes(){X.save();X.globalCompositeOperation='lighter';const tc=MTC['t'+G.d]||(MTC['t'+G.d]=torchCol(G.d));for(const[tx,ty]of[[20,150],[372,150],[20,490],[372,490]]){X.globalAlpha=.5*(.8+.2*Math.sin(G.t*9+tx+ty));X.drawImage(glow(tc),tx-48,ty-48,96,96)}
 const c=MTC[G.d]||(MTC[G.d]=mx(DUN[G.d][2]=='#000000'?'#7a4fd0':DUN[G.d][2],.7));for(const m of G.mo){X.globalAlpha=.25+.2*Math.sin(G.t*2+m.p);X.drawImage(glow(m.c||c),m.x-m.s/2,m.y-m.s/2,m.s,m.s)}X.restore()}
function grade(){rGrade()}
function banner(){const n=G.ban;if(!n)return;const k=Math.min(1,n.t*2.5,(2.6-n.t)*2.5),h=72*k;X.fillStyle='#000';X.fillRect(-20,-20,W+40,h+20);X.fillRect(-20,H-h,W+40,h+20);X.globalAlpha=cl(Math.min(n.t*2,(2.6-n.t)*2),0,1);X.textAlign='center';X.fillStyle='#e8c872';X.font='bold 24px serif';X.shadowColor='#b8862b';X.shadowBlur=14;X.fillText(n.s,200,302);X.shadowBlur=0;X.font='italic 14px serif';X.fillStyle='#f1e6c8';X.fillText(n.sub,200,328);X.globalAlpha=1}


function mobAI(e,dt,p){e.h-=dt;e.cd-=dt;e.stT+=dt;e.ph+=dt;if(e.dead)return;const dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy)||1,v=(50+G.d*2.4)*1.2;
 if(e.st=='spawn'){if(e.stT>.6){e.st='idle';e.stT=0}return}
 if(e.k&&mobK(e,dt,p,dx,dy,d,v))return;
 if(e.st=='wind'){e.x-=dx/d*20*dt;e.y-=dy/d*20*dt;if(e.stT>(e.t=='c'?.45:.55)){if(e.t=='c'){e.vx=dx/d*(e.k=='pr'?230:330);e.vy=dy/d*(e.k=='pr'?230:330);A.fx('mlunge')}else fireMob(e,dx,dy);e.st='atk';e.stT=0}return}
 if(e.st=='atk'){if(e.t=='c'){e.x+=e.vx*dt;e.y+=e.vy*dt;if(Math.hypot(p.x-e.x,p.y-e.y)<26)hurt((6+G.d)*2,{k:'mob',t:e.t});if(e.stT>.28){e.st='rec';e.stT=0}}else if(e.stT>.25){e.st='idle';e.stT=0}return}
 if(e.st=='rec'){if(e.stT>.55){e.st='idle';e.stT=0}return}
 if(e.st=='hurt'){if(e.stT>.18){e.st='idle';e.stT=0}return}
 if(e.t=='c'){e.x+=dx/d*v*dt;e.y+=dy/d*v*dt;e.st='move';if(d<85&&e.cd<=0){e.st='wind';e.stT=0;e.cd=1.5;A.fx('mgrowl')}}
 else{const k=d>210?1:d<130?-1:0,s=Math.sin(e.ph);e.x+=(dx/d*k-dy/d*.5*s)*v*dt;e.y+=(dy/d*k+dx/d*.5*s)*v*dt;e.st=k?'move':'idle';if(e.cd<=0&&d<400){e.st='wind';e.stT=0;e.cd=2.2-Math.min(.8,(G.d>>2)*.15);A.fx('mgrowl')}}}
function fireMob(e,dx,dy){A.fx('mbolt');const a=Math.atan2(dy,dx),n=Math.min(5,1+(G.d>>2)),sp=150+G.d*3;for(let j=0;j<n;j++)shoot(e.x,e.y,a+(j-(n-1)/2)*.2,sp,(5+G.d)*2)}
function drawMob(e,p){const st=e.st,T=e.stT,im=spr('mob_'+G.d+e.t,()=>gMob(G.d,e.t));let sx=1,sy=1,rot=0,ox=0,oy=0,al=1,fl=0,gl=0;const b=Math.sin(e.ph*(st=='move'?9:3));
 if(st=='spawn'){const u=cl(T/.6,0,1);sx=sy=.3+.7*u;al=u;oy=(1-u)*14;gl=1-u}
 else if(st=='idle'){sy=1+b*.06;sx=1-b*.045;oy=-Math.abs(Math.sin(e.ph*1.5))*1.5}
 else if(st=='move'){const hp=Math.abs(b);oy=-hp*6;rot=b*.16;sy=1+hp*.1-(1-hp)*.04;sx=1-hp*.06+(1-hp)*.05}
 else if(st=='wind'){const u=cl(T/.45,0,1);sx=1+.15*u;sy=1-.2*u;ox=-3*u;gl=u;fl=Math.sin(T*40)>0?.4*u:0}
 else if(st=='atk'){sx=1.25;sy=.85;rot=e.t=='c'?.25:0;gl=.6}
 else if(st=='rec'){sx=.92;sy=1.08+b*.02;rot=-.15}
 else if(st=='hurt'){const u=1-cl(T/.18,0,1);rot=Math.sin(T*50)*.2*u;sx=1-.15*u;fl=u}
 else if(st=='tpout'){const u=cl(T/.45,0,1);sx=1-.5*u;sy=1+.4*u;al=1-u;gl=u}
 else if(st=='tpin'){const u=cl(T/.25,0,1);sx=1.5-.5*u;sy=.6+.4*u;al=u;gl=1-u}
 else if(st=='death'){const u=cl(T/.5,0,1);sx=1+u*.3;sy=1-u*.9;al=1-u;rot=u*.5;oy=u*10;fl=1-u}
 {const o=rdMobAnim(e,st,T,b,{sx,sy,rot,ox,oy,al});if(o){sx=o.sx;sy=o.sy;rot=o.rot;ox=o.ox;oy=o.oy;al=o.al}}mobFx(e);const zs=e.k=='pr'?1.28:e.k=='he'?.92:1;shd(e.x,e.y,34*(st=='death'?1-cl(T/.5,0,1):1)*(1+oy*.02),10);X.save();X.translate(e.x,e.y);X.rotate(-Math.PI/2);if(p.y>e.y)X.scale(-1,1);X.translate(ox,oy);X.rotate(rot);X.scale(sx,sy);X.globalAlpha=al;const sdt=Math.min(.05,Math.max(.002,G.t-(e.sgt==null?G.t-.016:e.sgt)));e.sgt=G.t;const Sg=(st!='death'&&st!='spawn')?rdMobSeg(e,sdt):null;if(Sg)rdMobSegDraw(e,Sg,zs);else X.drawImage(im,-30*zs,-34*zs,60*zs,60*zs);
 if(fl>0){X.globalCompositeOperation='lighter';X.globalAlpha=al*Math.min(1,fl);X.drawImage(im,-30*zs,-34*zs,60*zs,60*zs)}X.restore();
 if(gl>0){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=gl*.7;X.drawImage(glow(FE[FAM[G.d]]),e.x-34,e.y-34,68,68);X.restore()}
 if(!e.dead)up(e.x,e.y,()=>{const by=-38-(zs-1)*34;X.fillStyle='#300';X.fillRect(-15,by,30,3);X.fillStyle='#e44';X.fillRect(-15,by,30*Math.max(0,e.hp)/e.m,3);if(e.k){X.save();X.translate(0,by+38);mobIcon(e);X.restore()}})}


/* ====== v10 : réalisme (lumière dynamique, texture du sol, grain, poussière) ====== */
const LM=mkc(200,320),LX=LM.getContext('2d');
function lighting(p,o,b){const f=1+.04*Math.sin(G.t*13)+.025*Math.sin(G.t*31+1),c0=DUN[G.d][2]=='#000000'?'#4a2a6a':DUN[G.d][2],am=mx(c0,-.1);
 const n=parseInt(am.slice(1),16),ar=66+(n>>16)*.14,ag=62+(n>>8&255)*.14,ab=78+(n&255)*.14;
 LX.globalCompositeOperation='source-over';LX.fillStyle='rgb('+ar+','+ag+','+ab+')';LX.fillRect(0,0,200,320);LX.globalCompositeOperation='lighter';
 const L=(x,y,r,rgb,a)=>{if(!isFinite(x)||!isFinite(y)||!isFinite(r))return;const g=LX.createRadialGradient(x/2,y/2,0,x/2,y/2,r/2);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.5,'rgba('+rgb+','+a*.4+')');g.addColorStop(1,'rgba('+rgb+',0)');const q2=r/2,x0=Math.max(0,x/2-q2),y0=Math.max(0,y/2-q2);LX.fillStyle=g;LX.fillRect(x0,y0,q2*2,q2*2)};
 L(p.x,p.y,340*f,'255,224,168',.95);
 if(G.r<5)L(200,24,170,G.doorOpen?'255,225,150':'255,70,50',G.doorOpen?.75:.5);
 for(const e of o.e)if(!e.dead)L(e.x,e.y,60,e.k?KIND[e.k].rgb:(e.t=='c'?'255,90,60':'170,110,255'),.28);
 if(o.pz)for(const s of o.pz.sw)L(s.x,s.y,70,'140,210,255',s.on?.6:.22);
 [[20,150],[372,150],[20,490],[372,490]].forEach(([x,y],k)=>L(x,y,190*(1+.06*Math.sin(G.t*9+k*2)),torchRgb(G.d),.55));
 if(b&&b.hp>0){const w=b.st=='wind';{const bc=parseInt(mx(b.col,.35).slice(1),16);L(b.x,b.y,(w?300:260)*f,w?'255,80,60':(bc>>16)+','+(bc>>8&255)+','+(bc&255),w?.8:.65)}}
 if(o.ch&&o.key)L(o.ch.x,o.ch.y,150,'255,230,150',.8);
 if(G.fx&&G.fx.t<1.2)L(p.x,p.y,260,'255,235,170',.5*(1-G.fx.t/1.2));
 for(const q of o.pb)L(q.x,q.y,110,'140,220,255',.7);
 {let nl=0;for(const q of o.b){if(q.dl>0||(q.k=='m'&&q.t<0))continue;if(nl++>12)break;L(q.x,q.y,70,'255,150,90',.5)}}
 if(G.fl>0)L(200,320,500,'255,255,255',Math.min(1,G.fl));
 X.save();X.globalCompositeOperation='multiply';X.imageSmoothingEnabled=true;X.drawImage(LM,0,0,W,H);X.restore();
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.10*f;X.drawImage(glow('#ffd9a0'),p.x-70,p.y-70,140,140);X.restore()}
let NZ=null;
function grain(){if(!NZ){const c=mkc(128,128),x=c.getContext('2d'),d=x.createImageData(128,128);for(let i=0;i<d.data.length;i+=4){const v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}x.putImageData(d,0,0);NZ=X.createPattern(c,'repeat')}
 X.save();X.globalCompositeOperation='overlay';X.globalAlpha=.07;X.translate(Math.floor(R(0,128)),Math.floor(R(0,128)));X.fillStyle=NZ;X.fillRect(-140,-140,W+280,H+280);X.restore()}
const GT={};
function groundTex(d){let t=GT[d];if(!t){const w=320,h=200,c=mkc(w,h),x=c.getContext('2d'),id=x.createImageData(w,h),rd=rng(d*911+13),G1=[];for(let o=0;o<4;o++){const n=(4<<o)+2,a=[];for(let i=0;i<n*n;i++)a.push(rd());G1.push([n,a])}
  const vn=(o,u,v)=>{const[n,a]=G1[o],fx=u*(n-1),fy=v*(n-1),i=Math.min(n-2,fx|0),j=Math.min(n-2,fy|0),tx=fx-i,ty=fy-j,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),A=a[j*n+i],B=a[j*n+i+1],C2=a[(j+1)*n+i],D=a[(j+1)*n+i+1];return A+(B-A)*sx+(C2-A)*sy+(A-B-C2+D)*sx*sy};
  for(let yy=0;yy<h;yy++)for(let xx=0;xx<w;xx++){const u=xx/w,v=yy/h;let s=vn(0,u,v)*.45+vn(1,u,v)*.3+vn(2,u,v)*.17+vn(3,u,v)*.08;const k=((s-.5)*2.4+.5)*255,i=(yy*w+xx)*4;id.data[i]=id.data[i+1]=id.data[i+2]=Math.max(0,Math.min(255,k));id.data[i+3]=255}
  x.putImageData(id,0,0);t=GT[d]=c}
 return t}
function bakeBg(d){const c=gBgL(d),x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.save();x.scale(AR,AR);x.globalCompositeOperation='overlay';x.globalAlpha=.3;x.imageSmoothingEnabled=true;x.drawImage(groundTex(d),0,0,640,400);const n=mkc(128*AR,128*AR),nx=n.getContext('2d'),im=nx.createImageData(128*AR,128*AR);for(let i=0;i<im.data.length;i+=4){im.data[i]=im.data[i+1]=im.data[i+2]=Math.random()*255;im.data[i+3]=255}nx.putImageData(im,0,0);x.globalAlpha=.07;x.fillStyle=x.createPattern(n,'repeat');x.fillRect(0,0,640,400);x.restore();return c}
/* v75 : un seul décor en mémoire (il est peint en 1280×800, trop lourd pour être gardé pour les 21 donjons) */
const ABC={d:-1,l:null,c:null};
function bgArt(kind,d){if(ABC.d!==d){ABC.d=d;ABC.l=null;ABC.c=null}if(!ABC[kind])ABC[kind]=kind=='l'?bakeBg(d):gDecor(d);return ABC[kind]}
function dust(){if(!G.ds.length)return;X.save();for(const q of G.ds){X.globalAlpha=cl(q.l/q.m,0,1)*.28;X.fillStyle='#b9ab94';X.beginPath();X.arc(q.x,q.y,q.s*(1.6-q.l/q.m*.6),0,6.283);X.fill()}X.restore()}

/* ====== v11 : animation des boss (ressorts, anticipation, frappe, récupération, charge, phase, mort) ====== */
const BP={tree:{k:130,c:12,lg:8,sh:3,sq:.12},kraken:{k:140,c:11,lg:12,sh:3,sq:.14},golem:{k:80,c:9,lg:6,sh:8,sq:.18},robe:{k:150,c:13,lg:16,sh:2,sq:.08,fly:1},beast:{k:210,c:13,lg:28,sh:5,sq:.2,cr:1},wing:{k:170,c:10,lg:14,sh:3,sq:.1,fly:1},void:{k:110,c:8,lg:0,sh:5,sq:.18,fly:1,im:1}};
function spg(s,t,k,c,dt){const n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;for(let i=0;i<n;i++){s.v+=((t-s.p)*k-s.v*c)*h;s.p+=s.v*h}}
function bossAnim(b,dt){const ty=BA[G.d],P=BP[ty],p=G.p;dt=Math.min(dt,.05);let a=b.an;if(!a)a=b.an={sx:{p:1,v:0},sy:{p:1,v:0},rot:{p:0,v:0},ox:{p:0,v:0},oy:{p:0,v:0},st:'',hh:0,rings:[],tr:[],tt:0};
 if(b.hp>0){if(G.d==0)rdSegAnim(b,a,dt);else rdSegAnimG(b,a,dt)}
 const dx=(b.y-p.y)>=0?1:-1,kind=b.pend?b.pend[1]:(b.lk||'');if(b.pend)b.lk=b.pend[1];
 const u=b.stT,kw=b.st=='wind'?cl(u/(b.wl||.5),0,1):0,ka=b.st=='atk'?1-cl(u/.35,0,1):0,br=Math.sin(G.t*1.6);
 if(a.st!==b.st){a.st=b.st;if(b.st=='wind')A.fx('bwind');if(b.st=='atk'){const kk=kind;A.fx(kk=='ring'||kk=='wall'||kk=='mines'||kk=='wave'?'boom':kk=='charge'?'rumble':kk=='summon'?'summon':'bolt')}
  if(b.st=='atk'){a.rings.push({t:0});G.sh=Math.max(G.sh,P.sh);if(!P.fly)for(let i=0;i<14;i++)G.ds.push({x:b.x+55,y:b.y+R(-55,55),vx:R(-70,70),vy:R(-90,90),l:R(.5,.9),m:.9,s:R(4,8)})}
  if(b.st=='phase'){a.rings.push({t:0},{t:-.3},{t:-.6})}}
 if(b.h>0&&!a.hh){a.hh=1;a.ox.v+=-dx*90;a.sy.v-=1.2;a.rot.v+=-dx*.8}if(b.h<=0)a.hh=0;
 let tsx=1,tsy=1,trot=0,tox=0,toy=0;
 if(b.hp<=0){const k=1-cl(G.ts/1.3,0,1);tsy=1-.25*k;toy=10*k;tox=Math.sin(G.t*45)*4*(1-k)}
 else if(b.st=='wind'){
  if(P.fly){toy=-16*kw;tsy=1+.05*kw;tsx=1+.03*kw;if(P.im)tsx=tsy=1-.2*kw}
  else if(P.cr){tsy=1-(.1+P.sq)*kw;tsx=1+(.08+P.sq*.8)*kw;toy=6*kw;trot=-dx*.12*kw;tox=-dx*8*kw}
  else{tsy=1+.1*kw;tsx=1-.05*kw;toy=-6*kw}
  if(kind=='charge'){tox=-dx*16*kw;trot=-dx*.2*kw}}
 else if(b.st=='atk'){
  if(P.fly){tsx=1+.14*ka;tsy=1-.06*ka;if(P.im)tsx=tsy=1+.22*ka}
  else if(P.cr){tox=dx*P.lg*ka;trot=dx*.14*ka;tsx=1+.12*ka;tsy=1-.1*ka}
  else{tsy=1-P.sq*1.3*ka;tsx=1+P.sq*ka;toy=10*ka}}
 else if(b.st=='phase'){const k=cl(u/1.1,0,1);if(k<.25){tsx=1-.1*k/.25;tsy=1+.1*k/.25}else{tsx=1.18;tsy=1.1;trot=Math.sin(G.t*50)*.03*(1-k);tox=Math.sin(G.t*60)*3*(1-k)}}
 else{tsy=1+br*.012;tsx=1-br*.008;trot=Math.sin(G.t*.9)*.012;toy=(P.fly?-6:0)+br*(P.fly?4:1.5)}
 if(b.dash>0&&b.hp>0){trot=cl(-b.vy/320,-1,1)*.28;tsx=1.1;tsy=.93;toy-=3*Math.abs(Math.sin(G.t*30));if(!P.fly&&Math.random()<dt*40)G.ds.push({x:b.x+55,y:b.y+R(-40,40),vx:R(-40,40),vy:R(-40,40),l:R(.4,.7),m:.7,s:R(4,8)});a.tt+=dt;if(a.tt>.035){a.tt=0;a.tr.unshift({x:b.x,y:b.y});if(a.tr.length>4)a.tr.pop()}}else if(a.tr.length)a.tr.pop();
 spg(a.sx,tsx,P.k,P.c,dt);spg(a.sy,tsy,P.k,P.c,dt);spg(a.rot,trot,P.k*1.2,P.c*1.1,dt);spg(a.ox,tox,P.k,P.c,dt);spg(a.oy,toy,P.k,P.c,dt);
 for(const r of a.rings)r.t+=dt;a.rings=a.rings.filter(r=>r.t<.8)}
function drawBoss(b){const a=b.an;if(!a)return;const d=G.d,ty=BA[d],P=BP[ty],z=d==20?190:150,im=spr('boss_'+d,()=>gBoss(d)),T=G.t,st=b.st,u=b.stT,dead=b.hp<=0,pd=dead?1-cl(G.ts/1.3,0,1):0,kw=st=='wind'?cl(u/(b.wl||.5),0,1):0,ka=st=='atk'?1-cl(u/.35,0,1):0,mode={tree:'sway',kraken:'tent',robe:'flut',wing:'flap',void:'pulse'}[ty];
 let gl=0,fl=0,amp=1+kw*.9+ka*1.6;if(st=='wind'){gl=kw;fl=Math.sin(T*35)>0?.3*kw:0}if(st=='atk')fl=ka*.5;if(st=='phase'){gl=1;fl=.5*(1-cl(u/1.1,0,1))}if(b.h>0)fl=Math.max(fl,.6);if(dead){gl=.6*(1-pd);fl=0}
 let sx=a.sx.p,sy=a.sy.p,ox=a.ox.p+(b.h>0?R(-1.5,1.5):0),oy=a.oy.p+Math.sin(T*1.6)*(P.fly?2:3);
 if(mode=='flap'){const fr=4+kw*6+ka*8,fp=Math.sin(T*fr);sx*=1+fp*.05*amp;oy+=fp*3*amp}if(mode=='pulse'){const k=1+Math.sin(T*2.2)*.04*amp;sx*=k;sy*=k}
 shd(b.x,b.y,z*.8*(P.fly?1+Math.min(0,a.oy.p)*.012:1),z*.36);
 // sol : télégraphes et ondes de choc
 X.save();X.globalCompositeOperation='lighter';
 if(kw>0&&b.pend&&!dead){const kd=b.pend[1];if(kd=='ring'){X.save();X.translate(b.x+50,b.y);X.scale(.55,1);X.strokeStyle='rgba(255,70,40,'+(.15+.4*kw)+')';X.lineWidth=2;X.beginPath();X.arc(0,0,40+kw*120,0,6.283);X.stroke();X.restore()}
  else if(kd=='fan'){const an=Math.atan2(G.p.y-b.y,G.p.x-b.x);X.strokeStyle='rgba(255,70,40,'+(.12+.35*kw)+')';X.lineWidth=2;for(let s=-1;s<=1;s++){X.beginPath();X.moveTo(b.x,b.y);X.lineTo(b.x+Math.cos(an+s*.3)*200,b.y+Math.sin(an+s*.3)*200);X.stroke()}}
  if(kd=='charge'){X.strokeStyle='rgba(255,60,40,.5)';X.setLineDash([8,6]);X.lineWidth=2;X.beginPath();X.moveTo(b.x,b.y);X.lineTo(G.p.x,G.p.y);X.stroke();X.setLineDash([])}
  for(let i=0;i<10;i++){const an=T*2+i*.628,r=(1-kw)*80+14;X.globalAlpha=.4+.5*kw;X.drawImage(glow(b.col),b.x+Math.cos(an)*r-6,b.y+Math.sin(an)*r-6,12,12)}X.globalAlpha=1}
 for(const r of a.rings){if(r.t<0)continue;X.save();X.translate(b.x+50,b.y);X.scale(.55,1);X.strokeStyle='rgba(255,235,200,'+(.7*(1-r.t/.8))+')';X.lineWidth=5*(1-r.t/.8)+1;X.beginPath();X.arc(0,0,r.t*320,0,6.283);X.stroke();X.restore()}
 X.globalAlpha=(.3+.15*Math.sin(T*3)+gl*.4)*(dead?1-pd:1);X.drawImage(glow(st=='wind'?'#ff4a3a':b.col),b.x-z*.8,b.y-z*.8,z*1.6,z*1.6);X.restore();
 const seg=!dead&&(d==0?!!rdSegParts(d):!!SGB[d]),sliced=mode=='sway'||mode=='tent'||mode=='flut'||dead,iw=im.width,ih=im.height,N=22;
 const body=al=>{X.globalAlpha=al;if(sliced){for(let i=0;i<N;i++){const f=i/N;let off=mode=='sway'?6*Math.sin(T*1.6+f*3)*(1-f):mode=='tent'?7*Math.sin(T*2.2+f*5)*f:mode=='flut'?5*Math.sin(T*3+f*6)*(.4+.6*f):0,ex=0,ey=0,sa=1;off*=amp;if(dead){const r=((i*7919)%97)/97;ex=(r-.5)*70*pd*pd;ey=pd*pd*50*(.4+f);sa=cl(1-(pd-(.25+f*.6))*8,0,1)}X.globalAlpha=al*sa;X.drawImage(im,0,f*ih,iw,ih/N+1,-z/2+off+ex,-z/2+f*z+ey,z,z/N+.6)}}else X.drawImage(im,-z/2,-z/2,z,z)};
 // images rémanentes pendant la charge
 a.tr.forEach((t,j)=>{X.save();X.translate(t.x,t.y);X.rotate(-Math.PI/2);X.translate(ox,oy);X.rotate(a.rot.p);X.scale(sx,sy);body(.22-j*.05);X.restore()});
 X.save();X.translate(b.x,b.y);X.rotate(-Math.PI/2);X.translate(ox,oy);X.rotate(a.rot.p);X.scale(sx,sy);if(seg){if(d==0)rdBossSeg(b,a,z,T,kw,ka);else rdBossSegG(b,a,z)}else body(1);if(!dead)rdBossFx(b,z,T);
 if(fl>0&&seg){X.globalCompositeOperation='lighter';X.globalAlpha=Math.min(1,fl);if(d==0)X.drawImage(im,-z/2,-z/2,z,z);else rdBossSegG(b,a,z)}else if(fl>0&&!sliced){X.globalCompositeOperation='lighter';X.globalAlpha=Math.min(1,fl);X.drawImage(im,-z/2,-z/2,z,z)}X.restore()}
