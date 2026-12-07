/* v73 : les dix fins alternatives de TFT.
   Chaque fin possède sa propre cinématique (caméra, décor, texte, sons) jouée par le moteur existant `cine3d.js`
   via le type « fin » (c.k='fin', c.fi = numéro de la fin, c.fd = sa définition). Aucun moteur séparé : mêmes
   primitives 3D, même boucle, même `mkCin`, mêmes transitions. La sauvegarde garde les fins découvertes dans S.fin. */

const FEND=[

/* 0 · Le Temps Éternel — le monde se répare, puis se défait, et tout recommence */
{id:0,t:'Le Temps Éternel',c:'#7fe0b0',T:19,
 d:'La timeline se stabilise… mais le monde reste prisonnier d\'un cycle sans fin : les mêmes jours, la même fracture, le même combat.',
 hint:'Un cycle parfait n\'a ni commencement ni fin.',
 fin:'Le monde survit — mais il survivra encore, et encore, identique à lui-même.',
 cond:()=>S.done.filter(x=>x<20).length>=2,
 sky:[[6,12,14],[16,44,38]],fog:[10,30,28],fd:.03,
 cam:(t,T)=>{const u=t/T,a=u*6.283,r=18-3*Math.sin(u*3.1416),y=3.6+2.8*Math.sin(u*3.1416);return{p:[Math.sin(a)*r,y,Math.cos(a)*r],t:[0,3,-1],fov:56}},
 scene:(c)=>{const t=c.t,E=c.E;E.sky=[[6,12,14],[16,44,38]];E.fog=[10,30,28];E.fd=.03;
  const cyc=t<9.5?1:t<15.5?0:2, u=cyc==1?cp((t-.8)/4.5,0,1):cyc==0?1-cp((t-9.8)/4.6,0,1):cp((t-15.8)/3,0,1);
  for(let i=0;i<26;i++){const a=i/26*6.283+t*.06,rr=4.2+(i%5)*.9,h=(2+(i%7))*u,
    x=Math.cos(a)*rr,z=-1+Math.sin(a)*rr;
   box3(x,h*.5,z,.7,.7*u+.05,.7,i%3?[120,190,150]:[190,235,205],.15)}
  for(let i=0;i<21;i++){const a=i/21*6.283+t*.12,rr=7.2,cx=Math.cos(a)*rr,cz=-1+Math.sin(a)*rr,
    col=DUN[i][2]=='#000000'?'#ffffff':DUN[i][2];
   GL(col,cx,5.4+Math.sin(a*2+t*.5)*.6,cz,.9,.8);
   box3(cx,5.1,cz,.5,.5,.5,rgb(col),1)}
  RG(0,-1,(t%3.6)*7,.5,[120,230,180],.35);
  if(cyc==1&&t>6.4)for(let i=0;i<10;i++)GL('#d8fff0',Math.sin(i*2.4)*5,3+Math.sin(t*1.4+i)*.4,-1+Math.cos(i*2.4)*5,.7,.5*(1-sm((t-6.4)/2)))},
 hero:()=>({p:[0,1.6,0],s:'idle'}),ry:Math.PI,
 lines:[[1.2,5,'Le Fil se stabilise. Les fractures se referment, une à une.'],
  [5.4,9.4,'Les donjons se relèvent. Les Veilleurs reprennent leur veille.'],
  [9.8,13.6,'Puis la lumière reflue. Les pierres se défont. Le monde se défait.'],
  [13.9,17,'Et tout recommence. Le même matin, la même fracture, le même combat.']],
 cues:[[1.4,'solve',0,.2],[6.6,'boom',.5,.3],[10,'bwind',.4,0],[15.8,'riser',0,0],[17,'solve',0,.2]]},

/* 1 · La Fracture Absolue — le Fil cède et la réalité se divise en éclats */
{id:1,t:'La Fracture Absolue',c:'#c9a6ff',T:19,
 d:'La timeline se brise complètement : la réalité se divise en fragments et le monde disparaît dans une dimension instable.',
 hint:'Ce qui est trop tendu finit par céder.',
 fin:'Il ne reste rien à sauver. Tu as vu la dernière seconde du monde.',
 cond:()=>((S.ex&&S.ex.frag)||[]).length>=1,
 sky:[[8,4,18],[30,10,52]],fog:[16,8,34],fd:.02,
 cam:(t,T)=>{const u=sm(t/T);return{p:[lp(0,2,u)*0,lp(2.4,9,u),lp(7,26,u)],t:[0,lp(3,5.5,u),-2],fov:lp(52,66,u)}},
 scene:(c,bb)=>{const t=c.t,E=c.E;E.sky=[[8,4,18],[30,10,52]];E.fog=[16,8,34];E.fd=.02;
  const op=1-sm((t-15)/3.4);
  if(op>.02){for(let i=0;i<5;i++)for(let j=0;j<5;j++){
    const px=(i-2)*3.4,pz=(j-2)*3.4-2,dx=(px)*.55*cp((t-3)/6,0,1),dz=(pz+2)*.62*cp((t-3)/6,0,1),dy=cp((t-3)/7,0,1)*(.6+((i*5+j)%4)*.8),r=(i*7+j*13)%3;
    box3(px+dx*.5,Math.max(-1.2,.1-dy+dx*.1),pz+dz,.2,.2,.2,[180,150,255],.9);
    box3(px+dx,dy*1.6,pz+dz,3,.18,3,r%2?[70,52,110]:[96,74,146],.1)}}
  const cr=cp((t-4.6)/9,0,1),w=.18+cr*1.5;
  for(let k=0;k<12;k++){const z=-14+k*2.6,hh=6+Math.sin(k*1.7)*3;
   pf([[-w,0,z],[w,0,z],[w,hh,z],[-w,hh,z]],[255,255,255],1);
   bb(glow('#e8dcff'),[0,hh*.6,z],3+cr*4,3+cr*4,.5*op,1)}
  for(let i=0;i<30;i++){const a=i*2.39+t*.2,rr=3+((i*7)%11),h=1+((i*5)%9)*1.1;
   box3(Math.cos(a)*rr,h,Math.sin(a)*rr-.5,.35,.35,.35,[210,190,255],1)}
  RG(0,-1.4,cr*16,1.6,[190,150,255],.6,-1.5)},
 hero:(t)=>({p:[0,1.6,lp(3,-2,sm((t-2)/5))],s:t<6?'idle':t<7.4?'hurt':'idle'}),
 lines:[[1.2,5,'Le Fil ne se répare pas. Il cède d\'un coup, comme un os trop tendu.'],
  [5.4,9.4,'La réalité se divise en éclats. Chaque éclat contient un monde qui n\'ira pas plus loin.'],
  [9.8,13.6,'Le Néant n\'a même pas besoin de venir : tu lui as ouvert la porte.'],
  [13.9,17,'Il ne restera pas un souvenir, pas un Veilleur, pas une seconde.']],
 cues:[[3,'crack',.6,0],[5,'crack',.8,.4],[7.5,'boom',1.4,.8],[10,'bwind',1,0],[13,'hitbig',.8,.3],[15.4,'bdeath',1.2,.6]]},

/* 2 · Le Roi du Temps — le héros absorbe le pouvoir du boss final */
{id:2,t:'Le Roi du Temps',c:'#ffd24a',T:19,
 d:'Tu absorbes le pouvoir temporel du boss final et deviens le nouveau maître du temps : la timeline entière attend tes ordres.',
 hint:'Il faut avoir vu la fin une première fois pour oser la prendre.',
 fin:'Tu tiens le Fil. Personne ne t\'a demandé si tu en voulais.',
 cond:()=>(S.clr||0)>=1,
 sky:[[24,14,6],[70,44,20]],fog:[40,26,10],fd:.025,
 cam:(t,T)=>{const u=t/T,a=-.4+u*2.6,r=lp(8,15,u);return{p:[Math.sin(a)*r,lp(1.6,7,u),Math.cos(a)*r],t:[0,lp(2.2,4.2,u),0],fov:lp(54,48,u)}},
 scene:(c,bb)=>{const t=c.t,E=c.E;E.sky=[[24,14,6],[70,44,20]];E.fog=[40,26,10];E.fd=.025;
  for(let k=0;k<5;k++){const q=t-1.6-k*.35;if(q>0&&q<2.8)RG(0,0,q*6+k*.6,1.5,[255,200,90],.6)}
  const pull=cp((t-4.6)/5,0,1);
  for(let i=0;i<40;i++){const a=i*2.399,rr=lp(10,1.4,sm(pull)),h=lp(1+((i*3)%9)*.7,1.8,sm(pull));
   GL(i%3?'#c9a6ff':'#ffd24a',Math.cos(a)*rr,h,Math.sin(a)*rr,1.1*1,.9*(1-pull*.4))}
  if(t>9){const u=sm((t-9)/2.4);
   for(let k=0;k<3;k++)RG(0,0,.6+k*.7,1.2-k*.3,[255,214,110],.8,.4+k*.5);
   for(let i=0;i<21;i++){const a=i/21*6.283+t*.3,rr=5.2,col=DUN[i][2]=='#000000'?'#ffffff':DUN[i][2];
    GL(col,Math.cos(a)*rr,3.4+Math.sin(a*2)*.5,Math.sin(a)*rr,.8,.9);box3(Math.cos(a)*rr,3.1,Math.sin(a)*rr,.4,.4,.4,rgb(col),1)}
   bb(glow('#fff3c0'),[0,3.2,0],8+6*u,8+6*u,.5*u,1)}},
 hero:(t)=>({p:[0,1.6,0],s:t>7?'victory':'idle'}),
 lines:[[1.2,5,'Le Premier et le Dernier se dissout — et son pouvoir n\'a nulle part où aller.'],
  [5.4,9.4,'Il te traverse. Tu le laisses faire. Tu ne sens plus le poids des secondes.'],
  [9.8,13.6,'Les vingt Veilleurs s\'inclinent. Le Fil attend un ordre qui ne vient pas.'],
  [13.9,17,'Tu es le temps. Et le temps, désormais, porte ton nom.']],
 cues:[[1.6,'riser',0,0],[4.8,'heart',.6,0],[7.6,'boom',1.2,.7],[9.2,'bdeath',.8,.5],[13.4,'solve',0,.4]]},

/* 3 · Le Sacrifice — le héros donne sa vie pour sauver le monde */
{id:3,t:'Le Sacrifice',c:'#bfe8ff',T:19,
 d:'Tu choisis de sacrifier ta propre existence : ta vie contre celle du monde, ton instant contre tous les autres.',
 hint:'Un cœur qui donne tout ne laisse rien derrière lui.',
 fin:'Ton nom ne figure nulle part. C\'est la seule trace que tu pouvais laisser.',
 cond:(G)=>!!(G&&G.p&&G.p.hp<=maxHp()*.25)||(S.clr||0)>=1,
 sky:[[10,18,34],[120,170,210]],fog:[70,110,150],fd:.03,
 cam:(t,T)=>{const u=t/T;return{p:[lp(0,2.2,u)*0,lp(2.2,4.4,u)+sm(cp((u-.6)/.4,0,1))*4,lp(9,5.4,u)+sm(cp((u-.62)/.38,0,1))*6],t:[0,lp(2,6.4,u),0],fov:lp(52,58,u)}},
 scene:(c,bb)=>{const t=c.t,E=c.E;E.sky=[[10,18,34],[120,170,210]];E.fog=[70,110,150];E.fd=.03;
  const u=cp((t-1)/6,0,1);
  for(let k=0;k<4;k++){const q=t-1.4-k*.6;if(q>0&&q<3)RG(0,0,q*8,.8,[190,230,255],.5)}
  if(t>6.6){const d=sm((t-6.6)/5.4);
   for(let i=0;i<26;i++){const a=i*2.399,rr=1.4+((i*3)%9)*.78,h=1.2+((i*7)%20)*.55;
    GL(i%4?'#ffffff':'#bfe8ff',Math.cos(a)*rr,h*d,Math.sin(a)*rr,1.1,.5*(1-d*.3))}
   bb(glow('#ffffff'),[0,4.4,0],9*d,9*d,.15*d,1)}
  if(t>10.4){const s=sm((t-10.4)/4);
   for(let i=0;i<21;i++){const a=i/21*6.283,rr=16+((i*5)%4)*2,col=DUN[i][2]=='#000000'?'#ffffff':DUN[i][2];
    GL(col,Math.cos(a)*rr,9+Math.sin(i*1.3)*3*s,Math.sin(a)*rr,1.6*s+.01,.95);
    box3(Math.cos(a)*rr,9+Math.sin(i*1.3)*3*s,Math.sin(a)*rr,.3*s,.3*s,.3*s,rgb(col),1)}}},
 hero:(t)=>({p:[0,1.6,lp(6,0,sm((t-1)/6))],s:t<6.4?'run':'idle'}),
 lines:[[1.2,5,'Il n\'y a qu\'une chose que le Fil n\'a jamais su faire : rendre ce qu\'on lui a pris.'],
  [5.4,9.4,'Alors tu le lui rends. Ta vie contre la sienne. Ton instant contre tous les autres.'],
  [9.8,13.6,'Les Veilleurs se redressent. Le monde se souvient de toi, même s\'il ne saura jamais ton nom.'],
  [13.9,17,'Quelque part, un enfant lève les yeux vers une étoile de plus.']],
 cues:[[1.6,'heart',.5,0],[5,'solve',0,.3],[7.2,'bwind',.8,.6],[9.4,'riser',0,0],[13.4,'solve',0,.4],[16.4,'heal',0,0]]},

/* 4 · Le Monde Perdu — échec, ruines qui dérivent */
{id:4,t:'Le Monde Perdu',c:'#e8c880',T:19,
 d:'Tu échoues à sauver la timeline : le monde est détruit, mais certains fragments de réalité subsistent dans le vide.',
 hint:'Il faut avoir beaucoup marché, et survivre de justesse, pour voir ce qui reste quand tout est tombé.',
 fin:'Les ruines dérivent. Quelque part, quelqu\'un finira par les trouver.',
 cond:(G)=>S.done.filter(x=>x<20).length>=8&&!!(G&&G.p&&G.p.hp<=maxHp()*.12),
 sky:[[4,4,8],[28,22,16]],fog:[22,18,12],fd:.03,
 cam:(t,T)=>{const u=sm(t/T);return{p:[lp(-13,13,u),lp(5,2.6,u),lp(15,17,u)],t:[0,lp(4.6,3.2,u),-4],fov:56}},
 scene:(c)=>{const t=c.t,E=c.E;E.sky=[[4,4,8],[28,22,16]];E.fog=[22,18,12];E.fd=.03;
  const col=[88,72,50];
  for(let i=0;i<22;i++){const a=i*2.399,rr=4+((i*7)%9)*1.6,h=((i*5)%7)*.9-1,
   x=Math.cos(a)*rr,z=-4+Math.sin(a)*rr*.8,y=Math.sin(t*.2+i)*.4+h;
   box3(x,y,z,.9+((i*3)%3)*.5,.6+((i*5)%4)*.6,.9,col,.1);
   if(i%4==0)box3(x,y+1.8,z,1.4,.3,1.4,[120,96,60],.1)}
  for(let i=0;i<9;i++){const x=(i-4)*3.2,z=-11-((i*3)%4)*2.4;
   box3(x,0,z,2.4,3+((i*7)%5),2.4,[60,48,34],.05)}
  const sun=.5+.5*Math.sin(t*.5);
  GL('#ffb86a',0,12,-22,14,.5+.25*sun);
  if(t>9.4&&t<13){const q=(t-9.4)/3.6;
   for(let i=0;i<18;i++){const x=(i-9)*.9,h=(4+((i*3)%6))*1.6;
    box3(x,0,-11.5,1.2,Math.max(.2,4-q*4),1.2,[70,56,40],.05);
    GL('#c89050',x,4-q*4,-11.5,.6,.4*(1-q))}}
  for(let i=0;i<24;i++)GL('#6a5a42',Math.sin(i*2.4)*12,1+((i*7)%9)*.8,-4+Math.cos(i*2.4)*9,.5,.35)},
 hero:(t)=>({p:[2.4,1.6+Math.sin(t*.6)*.2,-6],s:'idle'}),
 lines:[[1.2,5,'Tu as échoué. Pas par faiblesse : par manque de temps.'],
  [5.4,9.4,'Le monde se défait, mais il ne s\'efface pas tout à fait. Des morceaux restent.'],
  [9.8,13.6,'Une tour. Un jardin. Le visage d\'un Veilleur, figé dans un éclat.'],
  [13.9,17,'Quelqu\'un, un jour, les retrouvera. Peut-être.']],
 cues:[[2.4,'step',.3,0],[9.6,'boom',.9,.2],[11,'crack',.5,0],[14,'bwind',.3,0]]},

/* 5 · L'Ère du Néant — le Néant prend le monde */
{id:5,t:'L\'Ère du Néant',c:'#9a6aff',T:19,
 d:'Le pouvoir du Néant prend le contrôle de la réalité : le monde devient une dimension sombre, lente et hostile.',
 hint:'Le vide n\'est pas un lieu. C\'est une faim.',
 fin:'Le Néant a gagné. Il ne lui manquait que toi.',
 cond:()=>S.done.includes(9),
 sky:[[2,0,6],[18,4,34]],fog:[8,2,18],fd:.05,
 cam:(t,T)=>{const u=sm(t/T);return{p:[0,lp(3.4,2.6,u),lp(16,4.6,u)],t:[0,lp(3,3.4,u),-3],fov:lp(56,38,u)}},
 scene:(c,bb)=>{const t=c.t,E=c.E;E.sky=[[2,0,6],[18,4,34]];E.fog=[8,2,18];E.fd=.05;
  const g=sm(t/7),r=.6+g*3.6;
  sphere3(0,3.6,-3,r,[14,6,26],0,8,1);
  bb(glow('#7a3fd0'),[0,3.6,-3],r*6,r*6,.35+.4*g,1);
  for(let k=0;k<9;k++){const a=k*.7+t*.25,L=3.4+g*8;
   limb3([0,3.6,-3],[Math.cos(a)*L,3.6+Math.sin(t*.7+k)*1.8,-3+Math.sin(a)*L],.35,.06,[26,10,44],5)}
  for(let i=0;i<21;i++){const a=i/21*6.283,rr=6.4,v=1-sm((t-4-i*.28)/3.4),col=DUN[i][2]=='#000000'?'#b090ff':DUN[i][2];
   if(v>.02){GL(col,Math.cos(a)*rr,3.4+Math.sin(i*1.7)*1.4,-3+Math.sin(a)*rr,.8,.85*v);
    box3(Math.cos(a)*rr,3.1+Math.sin(i*1.7)*1.4,-3+Math.sin(a)*rr,.4,.4,.4,rgb(col),1)}}
  if(t>12.6){const o=sm((t-12.6)/3);
   for(let i=0;i<8;i++){const a=i*.785+t*.1;
    limb3([0,3.6,-3],[Math.cos(a)*9,3.6+Math.sin(a)*9*.6,-3+Math.sin(a)*9*.6],.5,.1,[10,2,20],5)}
   bb(glow('#c9a6ff'),[0,3.6,-2.6],7*o,3*o,.8*o,1)}},
 hero:(t)=>({p:[0,1.6,2.4],s:t<5?'idle':'hurt'}),
 lines:[[1.2,5,'Le Néant n\'était pas un lieu. C\'était une faim.'],
  [5.4,9.4,'Il avale la lumière des Veilleurs, une couleur après l\'autre.'],
  [9.8,13.6,'Le vert, le bleu, l\'or, le rouge. Le monde perd ses noms.'],
  [13.9,17,'Il ne reste qu\'une chose qui regarde. Et elle a faim de toi aussi.']],
 cues:[[1.6,'heart',.4,0],[4.4,'mgrowl',.6,0],[7.6,'roar',1,0],[10.4,'boom',1.2,.5],[13.4,'bdeath',1,.4],[15.6,'heart',.5,0]]},

/* 6 · Le Retour aux Origines — remonter avant la fracture */
{id:6,t:'Le Retour aux Origines',c:'#9fe8a0',T:19,
 d:'Tu remontes jusqu\'au commencement de la timeline et modifies l\'événement qui a provoqué la fracture : le monde repart, différent.',
 hint:'Un monde recommencé plus dur, en Timeline +, laisse voir sa graine.',
 fin:'Tu remontes le Fil jusqu\'à la graine, et tu la laisses pousser autrement.',
 cond:()=>!!S.tp,
 sky:[[40,22,10],[160,190,120]],fog:[90,110,70],fd:.035,
 cam:(t,T)=>{const u=sm(t/T);return{p:[0,lp(3,3.4,u),lp(20,-11,u)],t:[0,lp(3,3,u),lp(-6,-30,u)],fov:lp(62,50,u)}},
 scene:(c,bb)=>{const t=c.t,E=c.E;E.sky=[[40,22,10],[160,190,120]];E.fog=[90,110,70];E.fd=.035;
  const zc=-11;
  for(let i=0;i<21;i++){const z=16-i*2.2,d=Math.abs(z-zc),col=DUN[i][2]=='#000000'?'#ffffff':DUN[i][2],s=Math.max(.2,1.4-d*.06);
   for(let k=0;k<12;k++){const a=k/12*6.283;
    limb3([Math.cos(a)*4.6,0,z+Math.sin(a)*4.6],[Math.cos(a)*4.6,8,z+Math.sin(a)*4.6],.16*s,.16*s,rgb(col),4,.7)}
   GL(col,0,8.4,z,1.6*s,.7*s)}
  const gr=cp((t-11)/6,0,1);
  if(gr>0){limb3([0,0,-30],[0,3.4*gr,-30],.5,.15,[110,80,40],6);
   for(let i=0;i<5;i++){const a=i*1.256+Math.sin(t+i)*.2;
    limb3([0,3.2*gr,-30],[Math.cos(a)*3.4*gr,5.6*gr,-30+Math.sin(a)*3.4*gr],.3,.06,[70,150,80],5)}
   bb(glow('#d8ffd0'),[0,3.4*gr,-30],5*gr,5*gr,.6*gr,1)}
  for(let i=0;i<30;i++){const ph=(t*.3+i/30)%1;GL('#cfe8a0',Math.sin(i*2.3)*7,ph*8,-14+Math.cos(i*2.3)*7,.4,.5)}},
 lines:[[1.2,5,'Tu remontes le Fil à contre-courant. Chaque donjon redevient un nom, chaque nom un silence.'],
  [5.4,9.4,'Au commencement, il n\'y avait qu\'une graine et une peur.'],
  [9.8,13.6,'Tu ne brises pas le premier instant. Tu le laisses pousser autrement.'],
  [13.9,17,'Le monde qui vient ne ressemble à aucun de ceux que tu as traversés.']],
 cues:[[1.4,'riser',0,0],[5,'tick',.3,0],[8.4,'bwind',.4,0],[11.6,'solve',0,.4],[15,'solve',0,.3]]},

/* 7 · Le Gardien des Fragments — rester entre les timelines */
{id:7,t:'Le Gardien des Fragments',c:'#a8d8ff',T:20,
 d:'Tu décides de rester dans la dimension temporelle pour empêcher les timelines de se perdre : gardien éternel des fragments du temps.',
 hint:'Veiller sur ce qui n\'existe plus est encore une façon d\'exister.',
 fin:'Tu restes entre les éclats. Gardien de ce qui n\'existe plus.',
 cond:()=>((S.ex&&S.ex.frag)||[]).length>=1&&Object.keys((S.ex&&S.ex.sec)||{}).length>=2,
 sky:[[2,6,20],[10,34,70]],fog:[8,20,44],fd:.02,
 cam:(t,T)=>{const u=t/T,a=u*6.283,r=12.5;return{p:[Math.sin(a)*r,lp(3.4,6.6,sm(u)),Math.cos(a)*r],t:[0,3.4,0],fov:52}},
 scene:(c)=>{const t=c.t,E=c.E;E.sky=[[2,6,20],[10,34,70]];E.fog=[8,20,44];E.fd=.02;
  const stop=sm((t-11)/5);
  for(let i=0;i<44;i++){const a=i*2.399+t*(.22*(1-stop)),rr=5+((i*7)%9)*.9,h=1.4+((i*5)%11)*.62,
   col=DUN[i%21][2]=='#000000'?'#ffffff':DUN[i%21][2];
   box3(Math.cos(a)*rr,3.4+Math.sin(h)*.6+h*.2,Math.sin(a)*rr,.5,.5,.5,rgb(col),1);
   limb3([0,3.4,0],[Math.cos(a)*rr,3.4+Math.sin(h)*.6+h*.2,Math.sin(a)*rr],.02,.02,rgb(col),3,.6)}
  if(stop>.2){for(let i=0;i<21;i++){const a=i/21*6.283,rr=8.6;
   GL(DUN[i][2]=='#000000'?'#ffffff':DUN[i][2],Math.cos(a)*rr,3.4+Math.sin(i*1.3)*1.6,Math.sin(a)*rr,1.4,.5*stop)}}
  RG(0,0,3.4,.5,[160,220,255],.5)},
 hero:(t)=>({p:[0,1.6+sm((t-2)/3)*1.4,0],s:t>10?'victory':'idle'}),
 lines:[[1.2,5,'Les timelines ne meurent pas : elles se détachent. Des éclats sans monde, sans témoin.'],
  [5.4,9.4,'Quelqu\'un doit rester entre elles. Pas pour les réparer — pour les empêcher de se perdre.'],
  [9.8,13.6,'Tu prends la place. Le Fil te donne un visage de lumière et une éternité de silence.'],
  [13.9,17,'Les fragments tournent autour de toi. Tu ne les quitteras plus.']],
 cues:[[1.6,'riser',0,0],[5.6,'solve',0,.3],[9.6,'bwind',.4,0],[11.4,'boom',.8,.5],[14,'solve',0,.3]]},

/* 8 · La Réalité Inversée — le Fil tourne à l'envers */
{id:8,t:'La Réalité Inversée',c:'#ff7ac8',T:19,
 d:'Tu provoques une inversion complète de la timeline : les événements se déroulent à l\'envers et révèlent une réalité alternative.',
 hint:'Il faut avoir vu la fin deux fois — ou une fois en Timeline + — pour oser la retourner.',
 fin:'Tout tient debout. Tout est à l\'envers.',
 cond:()=>(S.clr||0)>=2||(S.clrp||0)>=1,
 sky:[[24,4,30],[90,30,110]],fog:[50,16,64],fd:.03,
 cam:(t,T)=>{const u=sm(t/T);return{p:[0,lp(6,-7,u),lp(16,18,u)],t:[0,lp(0,-3,u),0],fov:lp(54,62,u)}},
 scene:(c)=>{const t=c.t,E=c.E;E.sky=[[24,4,30],[90,30,110]];E.fog=[50,16,64];E.fd=.03;
  for(let i=0;i<7;i++){const x=(i-3)*4.6;
   const h1=4+((i*3)%5)*1.6,h2=3+((i*5)%4)*1.4;
   box3(x,0,-8,2.2,h1,2.2,[96,52,116],.1);
   box3(x,-1-h2,-8,2.2,h2,2.2,[70,48,96],.1);
   GL('#ff7ac8',x,h1+.6,-8,1.6,.35);GL('#ff7ac8',x,-1-h2-.6,-8,1.6,.35)}
  for(let i=0;i<30;i++){const ph=1-((t*.22+i/30)%1),a=i*2.4;
   GL(i%3?'#ffc0e8':'#a8e8ff',Math.sin(a)*9,ph*12,-6+Math.cos(a)*7,.5,.55)}
  for(let i=0;i<18;i++){const a=i*2.4,rr=3+((i*7)%8),y=-1-((i*3)%5);
   box3(Math.cos(a)*rr,y,Math.sin(a)*rr,.5,.5,.5,[120,60,140],.3)}
  if(t>10){const u=sm((t-10)/3);RG(0,-1.2,u*9,1.2,[255,140,210],.7)}},
 hero:(t)=>({p:[0,1.6,lp(5,-2,sm((t-2)/5))],s:t<7?'run':'idle'}),
 lines:[[1.2,5,'Tu tires le Fil à l\'envers. Les blessures se referment en s\'ouvrant.'],
  [5.4,9.4,'Les morts se relèvent avant de tomber. Les larmes remontent aux yeux.'],
  [9.8,13.6,'Le monde tient debout — mais il tient debout à l\'envers.'],
  [13.9,17,'Tu reconnais tout. Tu ne reconnais rien.']],
 cues:[[1.4,'tick',.3,0],[4.4,'bwind',.6,0],[7.6,'boom',1,.6],[10.4,'solve',0,.4],[14,'riser',0,0]]},

/* 9 · La Dernière Timeline — une timeline qui n'a jamais existé */
{id:9,t:'La Dernière Timeline',c:'#d8e8ff',T:20,
 d:'Tu découvres une timeline cachée qui n\'avait jamais existé : elle devient la nouvelle réalité du monde, et personne ne sait ce qu\'elle contient.',
 hint:'Il faut avoir traversé tous les éclats pour trouver celui qui manquait.',
 fin:'Une timeline que personne n\'avait tissée. Elle t\'attendait.',
 cond:()=>S.done.filter(x=>x<20).length>=20,
 sky:[[2,3,10],[16,22,44]],fog:[8,12,28],fd:.02,
 cam:(t,T)=>{const u=sm(t/T);return{p:[Math.sin(u*1.2)*.6,lp(2.6,3.6,u),lp(18,6,u)],t:[0,lp(2.8,2.2,u),lp(-8,-34,u)],fov:lp(58,48,u)}},
 scene:(c)=>{const t=c.t,E=c.E;E.sky=[[2,3,10],[16,22,44]];E.fog=[8,12,28];E.fd=.02;
  for(let k=0;k<46;k++){const z=16-k*.72,x=Math.sin(k*.42+t*.35)*1.9,y=2.9+Math.cos(k*.33+t*.3)*.7;
   box3(x,y,z,.34,.34,.34,k%4?[200,225,255]:[255,242,200],1);
   if(k%3==0)GL('#d8e8ff',x,y,z,1.5,.45)}
  for(let i=0;i<10;i++){const k=i*4,z=16-k*.72,x=Math.sin(k*.42+t*.35)*1.9,y=2.9+Math.cos(k*.33+t*.3)*.7;
   const col=DUN[(i*2)%21][2]=='#000000'?'#ffffff':DUN[(i*2)%21][2];
   GL(col,x,y+.8,z,2.4,.5);box3(x,y+.6,z,.5,.5,.5,rgb(col),1)}
  if(t>13){const u=sm((t-13)/5);GL('#ffffff',0,3.2,-34,5+9*u,1*u)}
  for(let i=0;i<26;i++)GL('#8fa8d8',Math.sin(i*2.1)*13,1+((i*5)%10)*.7,-4+Math.cos(i*2.1)*10,.45,.3)},
 hero:(t)=>({p:[1.2,1.6,lp(4,-6.5,sm((t-2)/7))],s:t<9?'run':'idle'}),
 ry:-Math.PI/2,
 lines:[[1.2,5,'Il existait une timeline que personne n\'avait jamais tissée. Ni toi. Ni le Premier.'],
  [5.4,9.4,'Elle n\'attendait pas d\'être sauvée. Elle attendait d\'exister.'],
  [9.8,13.6,'Tu poses le premier pas. Le Fil s\'en souvient et se met à couler.'],
  [13.9,17,'Ce qui vient ensuite n\'est écrit nulle part. Même toi, tu ne le sais pas.']],
 cues:[[1.6,'heart',.4,0],[4.4,'riser',0,0],[8.2,'solve',0,.3],[12,'boom',.7,.4],[15.4,'bwind',.3,0]]}
];

/* ------------------------------------------------------------------ */
/*  Système : tirage au sort, progression, sauvegarde, galerie, écrans */
/* ------------------------------------------------------------------ */

const FinS={
  all(){return FEND},
  has(i){return !!(S.fin&&S.fin[i])},
  n(){return S.fin?Object.keys(S.fin).length:0},
  /* fins encore inconnues dont la condition est remplie */
  avail(G){return FEND.filter(f=>!this.has(f.id)&&(!f.cond||f.cond(G))).map(f=>f.id)},
  /* Tirage : uniquement après un boss de fin d'ère (d impair) ou le boss final (d=20).
     Jamais deux fois la même fin (les découvertes sont retirées du sac), et le fil insiste
     un peu après plusieurs occasions manquées. */
  pick(d,G){
    if(!S.fin)S.fin={};
    if(!(d===20||(d&1)))return-1;
    const el=this.avail(G);
    if(!el.length)return-1;
    let p=d===20?.35:.22;
    p+=.04*Math.min(4,S.finStreak||0);
    if(Math.random()>=p)return-1;
    return el[Math.floor(Math.random()*el.length)];
  },
  /* enregistre une fin (une seule fois) et renvoie vrai si c'est une découverte */
  record(i){
    if(!S.fin)S.fin={};
    if(S.fin[i]){Save.write(S);return false}
    S.fin[i]=1;S.finStreak=0;Save.write(S);return true;
  },
  /* démarre la cinématique d'une fin sur le moteur existant : la définition est
     passée au moteur (c.fd) pour qu'il n'ait pas à connaître ce module. */
  open(i,d,rp){
    const F=FEND[i];
    G.cin=mkCin('fin',d);
    G.cin.fi=i;G.cin.fd=F;G.cin.T=F.T;G.cin.rp=rp?1:0;
    G.cin.fdc=Math.min(FEND.length,this.n()+(this.has(i)?0:1))+' / '+FEND.length+' FINS DÉCOUVERTES';
    G.paused=true;
  },
  /* appelée par cine3d quand la cinématique de fin se termine */
  after(i,rp){
    const fresh=this.record(i);
    quit();
    showTL();
    this.screen(i,rp,fresh);
  },
  /* écran de conclusion : titre, illustration, texte, bouton, compteur */
  screen(i,rp,fresh){
    const F=FEND[i],d=$('#dlg');
    d.hidden=false;d.onclick=null;
    d.innerHTML='<div class="box fn" style="--c:'+F.c+'"><span class="fart"><img alt="" src="'+this.art(i)+'"></span>'+
      '<h3>'+F.t+'</h3><p>'+F.d+'</p><p class="fnc">'+F.fin+'</p>'+
      '<p class="fnk">'+(fresh?'Nouvelle fin découverte':'Fin déjà découverte')+' · '+this.n()+' / '+FEND.length+
      (rp?' · <i>relecture</i>':'')+'</p>'+
      '<button id=fx1>'+(rp?'Retour à la galerie':'Continuer')+'</button>'+
      (rp?'<button id=fx2>Fermer</button>':'<button id=fx2>Galerie des fins</button>')+'</div>';
    const close=()=>{d.hidden=true;d.onclick=null};
    $('#fx1').onclick=e=>{e.stopPropagation();close();if(rp)this.gallery();else showTL()};
    $('#fx2').onclick=e=>{e.stopPropagation();close();if(!rp)this.gallery();else showTL()};
  },
  /* GALERIE DES FINS */
  gallery(cb){
    const d=$('#dlg');d.hidden=false;d.onclick=null;
    let h='<div class="box fg"><h3>Galerie des fins</h3><p class="fgn">'+this.n()+' / '+FEND.length+
      ' fins découvertes<small>Les fins s\'ouvrent au hasard après certains boss, au fil des timelines.</small></p><div class="fgrid">';
    for(const F of this.all()){const ok=this.has(F.id);
      h+='<button class="fcard'+(ok?' ok':'')+'" data-f="'+F.id+'" style="--c:'+F.c+'">'+
        '<span class="fpt">'+(ok?'<img alt="" src="'+this.art(F.id)+'">':'?')+'</span>'+
        '<b>'+(ok?F.t:'???')+'</b><em>'+(ok?'▶ Revoir':'Fin secrète')+'</em></button>'}
    h+='</div><p class="fhint" id=fhint>Touche une fin inconnue pour lire son indice.</p><button id=fxc>Fermer</button></div>';
    d.innerHTML=h;
    const close=()=>{d.hidden=true;d.onclick=null;cb&&cb()};
    $('#fxc').onclick=e=>{e.stopPropagation();close()};
    d.querySelectorAll('.fcard').forEach(b=>b.onclick=e=>{
      e.stopPropagation();
      const i=+b.dataset.f;
      if(this.has(i)){close();this.replay(i)}
      else $('#fhint').textContent='Indice · '+FEND[i].hint;
    });
  },
  /* revoir une cinématique depuis la galerie (le moteur existant fait tout) */
  replay(i){
    if(!FEND[i])return;
    /* depuis la timeline on part d'une partie neuve ; depuis une partie en cours on
       demande confirmation et on joue la fin sans remplacer la partie avant coup. */
    const tl=!$('#tl').hidden;
    if(!tl&&G&&!confirm('Revoir cette fin quittera la partie en cours. Continuer ?'))return;
    const d=$('#dlg');d.hidden=true;d.onclick=null;
    if(tl||!G){$('#tl').hidden=true;$('#ctl').hidden=false;enter(20)}
    this.open(i,20,1);
  },
  /* miniature propre à chaque fin (200×120), générée une fois puis gardée */
  art(i){
    this._a=this._a||{};
    if(this._a[i])return this._a[i];
    const F=FEND[i],c=mkc(200,120),x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,120);
    g.addColorStop(0,'#05040c');g.addColorStop(1,mixHex(F.c,'#05040c',.7));
    x.fillStyle=g;x.fillRect(0,0,200,120);
    x.globalCompositeOperation='lighter';
    const gl=(cx,cy,r,col,a)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);
      rg.addColorStop(0,'#ffffff');rg.addColorStop(.25,col);rg.addColorStop(1,'rgba(0,0,0,0)');
      x.globalAlpha=a==null?1:a;x.fillStyle=rg;x.beginPath();x.arc(cx,cy,r,0,6.283);x.fill();x.globalAlpha=1};
    if(i==0){x.strokeStyle=F.c;x.lineWidth=2;x.globalAlpha=.85;
      for(let k=0;k<3;k++){x.beginPath();x.arc(100,60,18+k*8,0.4+k*.6,4.6+k*.6);x.stroke()}
      for(let k=0;k<9;k++){const a=k/9*6.283;gl(100+Math.cos(a)*40,60+Math.sin(a)*26,5,F.c,.8)}}
    else if(i==1){x.strokeStyle='#ffffff';x.lineWidth=1.6;x.globalAlpha=.9;
      for(let k=0;k<9;k++){x.beginPath();x.moveTo(100+(k-4)*9,10);x.lineTo(100+(k-4)*26,110);x.stroke()}
      for(let k=0;k<16;k++){const a=k*2.1;x.fillStyle=k%2?'#c9a6ff':'#fff';x.globalAlpha=.7;
        x.fillRect(100+Math.cos(a)*38,60+Math.sin(a)*22,4,4)}x.globalAlpha=1}
    else if(i==2){for(let k=0;k<12;k++){const a=k/12*6.283;gl(100+Math.cos(a)*30,60+Math.sin(a)*18,7,'#ffd24a',.9)}
      x.fillStyle='#fff3c0';x.fillRect(94,32,12,14);x.fillRect(86,42,28,5)}
    else if(i==3){gl(100,60,34,'#bfe8ff',.9);for(let k=0;k<14;k++){const a=k*.7,r=10+k*2;
        x.fillStyle='#ffffff';x.globalAlpha=.8-k*.04;x.fillRect(100+Math.cos(a)*r,50+Math.sin(a)*r*.6,2,2)}x.globalAlpha=1}
    else if(i==4){x.fillStyle='#1a1408';x.fillRect(0,88,200,32);
      x.fillStyle='#4a3a26';for(let k=0;k<6;k++)x.fillRect(18+k*30,40+((k*7)%20),16,50);
      gl(150,30,16,'#e8c880',.8)}
    else if(i==5){gl(100,56,26,'#9a6aff',1);x.strokeStyle='#6a3fb0';x.lineWidth=3;
      for(let k=0;k<8;k++){const a=k*.785;x.beginPath();x.moveTo(100,56);x.lineTo(100+Math.cos(a)*70,56+Math.sin(a)*40);x.stroke()}
      gl(100,56,9,'#ffffff',.9)}
    else if(i==6){x.strokeStyle='#9fe8a0';x.lineWidth=2;
      for(let k=0;k<5;k++){x.beginPath();x.arc(100,110,20+k*16,3.5,6.0);x.stroke()}
      gl(100,88,10,'#d8ffd0',.9)}
    else if(i==7){for(let k=0;k<10;k++){const a=k/10*6.283;gl(100+Math.cos(a)*46,60+Math.sin(a)*27,5,k%2?'#a8d8ff':'#ffffff',.9)}
      x.strokeStyle='#a8d8ff';x.globalAlpha=.5;x.beginPath();x.arc(100,60,30,0,6.283);x.stroke();x.globalAlpha=1;
      gl(100,60,12,'#ffffff',.9)}
    else if(i==8){x.fillStyle='#3a1048';x.fillRect(0,0,200,60);x.fillStyle='#1a0620';x.fillRect(0,60,200,60);
      x.strokeStyle='#ff7ac8';x.lineWidth=2;x.beginPath();x.moveTo(0,60);x.lineTo(200,60);x.stroke();
      for(let k=0;k<5;k++){x.fillStyle='#6a3078';x.fillRect(14+k*38,20+(k%2)*8,14,26);x.fillRect(14+k*38,74+(k%2)*8,14,26)}
      gl(100,60,12,'#ffffff',.7)}
    else{x.strokeStyle='#d8e8ff';x.lineWidth=1.4;
      for(let k=0;k<26;k++){const z=k/26;x.globalAlpha=.2+z*.8;x.fillStyle=k%4?'#d8e8ff':'#fff3c0';
        x.fillRect(96+Math.sin(k*.42)*16,100-z*70,4,4)}x.globalAlpha=1;gl(100,26,14,'#ffffff',.9)}
    x.globalCompositeOperation='source-over';
    const g2=x.createRadialGradient(100,60,20,100,60,110);
    g2.addColorStop(0,'rgba(0,0,0,0)');g2.addColorStop(1,'rgba(0,0,0,.75)');
    x.fillStyle=g2;x.fillRect(0,0,200,120);
    this._a[i]=c.toDataURL();
    return this._a[i];
  }
};

/* mélange deux couleurs hexadécimales (u=0 → a, u=1 → b) */
function mixHex(a,b,u){const pa=rgb(a),pb=rgb(b);
  return '#'+pa.map((v,i)=>('0'+Math.round(v+(pb[i]-v)*u).toString(16)).slice(-2)).join('')}
