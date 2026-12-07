/* v29 : 63 armes exclusives à la boutique. Elles ne tombent JAMAIS des coffres (la table WT des coffres n'est pas modifiée) :
   9 nouveaux types d'armes x 7 variantes. Chacune est plus forte que toute arme de coffre (dégâts bruts ET dégâts par seconde). */
const WS={
 'Katana':{rg:1.05,cd:.85,dm:1.05},'Rapière':{rg:1.3,cd:.7,dm:.8},'Cimeterre':{rg:1.1,cd:1,dm:1.25},'Glaive':{rg:1.35,cd:1,dm:1.15},
 "Masse d'armes":{rg:.95,cd:1.2,dm:1.5},'Marteau de guerre':{rg:.95,cd:1.5,dm:1.9},'Faux':{rg:1.5,cd:1.3,dm:1.35},'Hallebarde':{rg:1.6,cd:1.25,dm:1.25},'Trident':{rg:1.45,cd:1.05,dm:1.05}};
const wtOf=k=>WT[k]||WS[k]||SECW[k]||BASE;
/* plus gros dégât brut et plus gros dégât par seconde possibles pour une arme de coffre (donjon 20, rareté max, tirage max) */
const WCH=Math.round((2+20*.7+5*2.5)*2*1.2),WCE=Math.max(...Object.values(WT).map(w=>WCH*w.dm/w.cd));
const WNAMES={
 'Katana':["Katana de l'Aube Pâle",'Katana des Bambous','Katana du Givre Muet',"Katana de l'Empereur Doré",'Katana Sang-de-Rubis','Katana de la Nuit Violette','Lame du Premier et du Dernier'],
 'Rapière':['Rapière du Duelliste','Rapière des Roseaux','Rapière de Givre-Fin',"Rapière du Marquis d'Or",'Rapière Écarlate','Rapière des Songes Violets',"Rapière de l'Aurore"],
 'Cimeterre':['Cimeterre des Dunes','Cimeterre de Jade Vif','Cimeterre de Banquise','Cimeterre du Sultan','Cimeterre des Braises',"Cimeterre de l'Orage Violet",'Cimeterre du Zénith'],
 'Glaive':['Glaive du Garde-Frontière','Glaive des Mousses','Glaive des Glaciers','Glaive Doré du Héraut','Glaive de la Vendetta','Glaive des Voûtes Violettes','Glaive de Midi'],
 "Masse d'armes":['Masse du Sacristain','Masse des Marais','Masse de Gel-Noir','Masse du Grand Prieur','Masse du Martyr','Masse des Cieux Brisés','Masse du Jugement'],
 'Marteau de guerre':['Marteau du Forgeron Banni','Marteau de la Falaise Verte','Marteau du Pôle','Marteau Doré des Nains','Marteau du Cratère','Marteau de Tonnerre Mauve','Marteau du Dernier Jour'],
 'Faux':['Faux du Moissonneur','Faux des Roselières','Faux de Minuit Glacé',"Faux de l'Âge d'Or",'Faux du Crépuscule Rouge',"Faux de l'Ombre Violette","Faux de l'Éclipse"],
 'Hallebarde':['Hallebarde de Garnison','Hallebarde des Remparts Verts','Hallebarde des Neiges',"Hallebarde du Capitaine d'Or",'Hallebarde du Siège Rouge','Hallebarde des Tempêtes Mauves',"Hallebarde de l'Aube Éternelle"],
 'Trident':['Trident des Pêcheurs','Trident des Récifs Verts','Trident des Abysses Glacés','Trident du Roi Marin','Trident de Corail Rouge','Trident des Marées Violettes','Trident du Grand Déluge']};
const WSET=[];
(function(){
 const RV=[1,2,3,3,4,5,5],CR=[0,0,0,3,5,8,12],SP=[0,0,0,0,0,4,8],PB=[1800,3000,4600,6800,9800,14000,19000],TF=[1,.95,1,1.05,1.05,1.1,1.1,1.05,1];
 Object.keys(WS).forEach((kd,ti)=>{const w=WS[kd];for(let v=0;v<7;v++){
  const eff=WCE*(1.08+.16*v)*(.97+.012*ti);let dmg=Math.ceil(eff/(w.dm/w.cd));dmg=Math.max(dmg,WCH+3+v*4);
  const st={dmg};if(CR[v])st.crit=CR[v];if(SP[v])st.spd=SP[v];
  WSET.push({kind:kd,vi:v,n:WNAMES[kd][v],r:RV[v],st,price:Math.round(PB[v]*TF[ti]/50)*50})}});
})();

/* ---- dessin (repère : l'arme part de la main vers +x). Sert au héros ET aux icônes. ---- */
const WPAL=[['#f2f6ff','#aab8cf','#5b6a86'],['#e9fff0','#8fd0a4','#3f7a55'],['#e6f4ff','#7fb6e8','#2f5f9a'],['#fff1d6','#e4b45a','#8a5a1c'],['#ffe3e3','#e87474','#8a2430'],['#f3e6ff','#b48ae8','#5a2f9a'],['#ffffff','#ffe9a0','#ff9a3c']];
function wsDrawOld(c,k,v){const P=WPAL[v||0],OL='rgba(4,7,14,.9)';c.save();c.lineCap='round';c.lineJoin='round';
 const mg=(x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,P[0]);g.addColorStop(.5,P[1]);g.addColorStop(1,P[2]);return g};
 const fin=(g)=>{c.fillStyle=g;c.fill();c.strokeStyle=OL;c.lineWidth=.9;c.stroke()};
 const shaft=(a,b,w)=>{c.strokeStyle='#5a3a1c';c.lineWidth=w||3;c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.stroke();c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=.7;c.beginPath();c.moveTo(a,1);c.lineTo(b,1);c.stroke()};
 const grip=(a,b)=>{c.strokeStyle='#4a2c16';c.lineWidth=3;c.beginPath();c.moveTo(a,0);c.lineTo(b,0);c.stroke();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.7;for(let i=a+1;i<b;i+=1.6){c.beginPath();c.moveTo(i,-1.4);c.lineTo(i+.8,1.4);c.stroke()}c.fillStyle='#e6c466';c.beginPath();c.arc(a-.4,0,1.9,0,7);c.fill()};
 const gold=(w,x)=>{c.fillStyle='#d9b45a';c.beginPath();c.ellipse(x,0,1.6,w,0,0,7);c.fill();c.strokeStyle=OL;c.lineWidth=.7;c.stroke()};
 if(v>=5){c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(24,0,1,24,0,26);g.addColorStop(0,P[1]);g.addColorStop(1,'rgba(0,0,0,0)');c.globalAlpha=v==6?.55:.35;c.fillStyle=g;c.fillRect(-4,-28,60,56);c.restore()}
 if(k=='Katana'){grip(-6,3);gold(4.6,4.4);c.beginPath();c.moveTo(5,-1.7);c.quadraticCurveTo(20,-3.4,36,3.4);c.lineTo(34.5,1.2);c.quadraticCurveTo(20,1.9,5,1.7);c.closePath();fin(mg(0,-3,0,3));c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=.6;c.beginPath();c.moveTo(7,.4);c.quadraticCurveTo(20,-.4,32,2.5);c.stroke()}
 else if(k=='Rapière'){grip(-5,2);c.strokeStyle='#d9b45a';c.lineWidth=1.6;c.beginPath();c.arc(3,0,4.6,-1.7,1.7);c.moveTo(3,-4.6);c.lineTo(3,4.6);c.stroke();c.beginPath();c.moveTo(4,-1.1);c.lineTo(42,0);c.lineTo(4,1.1);c.closePath();fin(mg(0,-1,0,1));c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=.5;c.beginPath();c.moveTo(6,-.3);c.lineTo(38,0);c.stroke()}
 else if(k=='Cimeterre'){grip(-5,2);gold(4.2,3.6);c.beginPath();c.moveTo(4,-2.2);c.quadraticCurveTo(18,-10,34,-1.5);c.quadraticCurveTo(37,1.8,31,3.6);c.quadraticCurveTo(18,-2,4,2.4);c.closePath();fin(mg(0,-8,0,3));c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.6;c.beginPath();c.moveTo(7,-2);c.quadraticCurveTo(18,-7,31,-1.5);c.stroke()}
 else if(k=='Glaive'){shaft(-8,27,2.8);gold(3.6,26.5);c.beginPath();c.moveTo(27,-1.8);c.quadraticCurveTo(40,-9,50,-2);c.quadraticCurveTo(52,0,48,1.6);c.lineTo(30,3.2);c.closePath();fin(mg(0,-8,0,3));c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.6;c.beginPath();c.moveTo(31,-1.4);c.quadraticCurveTo(41,-6,48,-1.8);c.stroke()}
 else if(k=="Masse d'armes"){shaft(-7,22,3);const g=c.createRadialGradient(25,-1.5,1,26,0,6.5);g.addColorStop(0,P[0]);g.addColorStop(.6,P[1]);g.addColorStop(1,P[2]);for(let i=0;i<8;i++){const a=i*.785;c.beginPath();c.moveTo(26+Math.cos(a-.22)*5,Math.sin(a-.22)*5);c.lineTo(26+Math.cos(a)*10,Math.sin(a)*10);c.lineTo(26+Math.cos(a+.22)*5,Math.sin(a+.22)*5);c.closePath();fin(P[2])}c.beginPath();c.arc(26,0,5.4,0,7);fin(g)}
 else if(k=='Marteau de guerre'){shaft(-7,26,3.2);c.beginPath();c.moveTo(24,-2);c.lineTo(15,0);c.lineTo(24,2);c.closePath();fin(P[2]);c.beginPath();c.rect(23,-7.6,11,15.2);fin(mg(23,-8,34,8));c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.7;c.beginPath();c.moveTo(25,-6);c.lineTo(32.5,-6);c.stroke();gold(7.8,23)}
 else if(k=='Faux'){shaft(-9,34,2.8);c.beginPath();c.moveTo(31,-1.2);c.quadraticCurveTo(36,-19,16,-19);c.quadraticCurveTo(28,-13,27,-1.2);c.closePath();fin(mg(14,-19,34,-1));c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=.6;c.beginPath();c.moveTo(29,-3);c.quadraticCurveTo(30,-14,19,-18);c.stroke()}
 else if(k=='Hallebarde'){shaft(-8,38,3);c.beginPath();c.moveTo(26,-1);c.quadraticCurveTo(29,-15,40,-10);c.quadraticCurveTo(35,-5,37,0);c.closePath();fin(mg(24,-14,40,0));c.beginPath();c.moveTo(36,-2);c.lineTo(51,0);c.lineTo(36,2);c.closePath();fin(mg(0,-2,0,2));c.beginPath();c.moveTo(28,1);c.quadraticCurveTo(31,9,23,10);c.quadraticCurveTo(26,5,26,1);c.closePath();fin(P[2])}
 else if(k=='Trident'){shaft(-8,33,2.8);c.beginPath();c.moveTo(32,-1.3);c.lineTo(48,0);c.lineTo(32,1.3);c.closePath();fin(mg(0,-1,0,1));for(const s of[-1,1]){c.beginPath();c.moveTo(31,s*1.1);c.quadraticCurveTo(32,s*10,45,s*10);c.quadraticCurveTo(37,s*6.5,35,s*1.1);c.closePath();fin(mg(30,s*10,46,0))}gold(5.6,31)}
 c.restore()}

/* ====== v69 : les 5 Armes Secrètes (boutique, 100 000 pièces, une seule par sauvegarde) ======
   Elles ne tombent JAMAIS : ni des coffres, ni de la place du marché. Leur compétence est lancée par le bouton Compétence. */
const SECW={
 'Chronos':{rg:1.1,cd:.8,dm:1.25,price:100000,sk:'chronos',skn:'Arrêt temporel',scd:22,stop:2.4,
  n:"Chronos — Lame de l'Éternité",col:'#ffd24a',
  d:"Une lame d'or pâle dont la garde est un cadran brisé : elle coupe les secondes avant qu'elles n'arrivent.",
  skd:"Fige le temps 2,4 s : les ennemis, le boss et leurs projectiles s'arrêtent, toi tu continues de frapper.",
  st:{dmg:190,crit:18,spd:10}},
 'Voidbreaker':{rg:1.4,cd:1.2,dm:1.6,price:100000,sk:'void',skn:'Rupture dimensionnelle',scd:16,
  n:"Voidbreaker — Destructeur du Néant",col:'#b07aff',
  d:"Une immense lame noire où le vide s'écoule par les fissures de la garde. Elle ne tranche pas : elle efface.",
  skd:"Ouvre une faille qui traverse tout sur 460 de long et inflige de lourds dégâts à tous ceux qu'elle touche.",
  st:{dmg:235,crit:10}},
 'Soulreaper':{rg:1.5,cd:1.15,dm:1.4,price:100000,sk:'soul',skn:'Récolte des âmes',scd:14,
  n:"Soulreaper — Faucheuse d'Âmes",col:'#5affb0',
  d:"Une faux dont le fer garde la chaleur des vies qu'il a prises. Les âmes y tournent sans jamais s'éteindre.",
  skd:"Attaque circulaire autour de toi et te rend 35 % des dégâts infligés.",
  st:{dmg:205,hp:120,crit:8}},
 'Eclipse':{rg:1.05,cd:.7,dm:1.15,price:100000,sk:'ecl',skn:'Éclipse absolue',scd:15,
  n:"Eclipse — Lame du Crépuscule",col:'#ffcf6a',
  d:"Deux lames en une : un fil d'or pur sur une lame de nuit. Elle frappe avant que l'ombre ne retombe.",
  skd:"Enchaîne 5 frappes très rapides puis une explosion finale autour de toi.",
  st:{dmg:175,crit:14,spd:22}},
 'Worldbreaker':{rg:1.3,cd:1.45,dm:1.8,price:100000,sk:'world',skn:'Effondrement du monde',scd:26,
  n:"Worldbreaker — Briseur de Mondes",col:'#ff8a3a',
  d:"Une masse colossale taillée dans une montagne morte. Chaque coup résonne comme un continent qui se fend.",
  skd:"Concentre son énergie puis frappe le sol : onde de choc massive (rayon 240) sur tous les ennemis.",
  st:{dmg:260,def:8,hp:60}}};
const SECWORDS=['Chronos','Voidbreaker','Soulreaper','Eclipse','Worldbreaker'];
const secOf=w=>SECW[(w||{}).k]||null;
