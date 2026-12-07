/* v25 : cinématiques uniques — arrivée ET mort propres à chacun des 21 boss.
   Chaque boss a sa caméra, son entrée / sa réaction, sa mise en scène, ses sons et ses mots (jamais deux fois la même).
   La mort garde le saut, l'épée dans le point faible, le salto arrière et l'explosion. */
const srd=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)};
const GL=(col,x,y,z,s,a)=>S3.push({im:glow(col),p:[x,y,z],w:s,h:s,a:a==null?1:Math.max(0,a),add:1});
const BM=(col,x,z,w,h,a)=>S3.push({im:glow(col),p:[x,h/2,z],w:w,h:Math.max(.01,h),a:Math.max(0,a),add:1});
const RG=(cx,cz,r,w,col,em,y)=>{if(r<0)return;y=y||.05;for(let k=0;k<20;k++){const a1=k/20*6.283,a2=(k+1)/20*6.283;F3.push({p:[[cx+Math.cos(a1)*r,y,cz+Math.sin(a1)*r],[cx+Math.cos(a2)*r,y,cz+Math.sin(a2)*r],[cx+Math.cos(a2)*(r+w),y,cz+Math.sin(a2)*(r+w)],[cx+Math.cos(a1)*(r+w),y,cz+Math.sin(a1)*(r+w)]],c:col,em:em==null?.8:em})}};

/* ---- caméra : spline passant par des clés [t, px,py,pz, tx,ty,tz, fov] ---- */
function camSpline(K,t){const n=K.length;if(t<=K[0][0])return K[0].slice(1);if(t>=K[n-1][0])return K[n-1].slice(1);let i=0;while(i<n-2&&t>K[i+1][0])i++;
 const a=K[i],b=K[i+1],h=b[0]-a[0],u=(t-a[0])/h,u2=u*u,u3=u2*u,h00=2*u3-3*u2+1,h10=u3-2*u2+u,h01=-2*u3+3*u2,h11=u3-u2,o=[];
 for(let j=1;j<8;j++){const sl=(p,q)=>(q[j]-p[j])/(q[0]-p[0]),m0=i>0?sl(K[i-1],b):sl(a,b),m1=i+2<n?sl(a,K[i+2]):sl(a,b);o.push(h00*a[j]+h10*h*m0+h01*b[j]+h11*h*m1)}return o}

/* =================== ARRIVÉE (cinématique « boss », 10,6 s) =================== */
/* k = clés de caméra · ent(t) = entrée du boss · cues = sons [t, son, secousse, flash] · pre = phrase d'ouverture · role = titre */
const BI=[
/* 0 Gardien Sylvestre : les racines percent le sol, caméra rasante qui remonte le tronc */
{role:'SEIGNEUR DES RACINES',pre:'Les racines remuent sous tes pieds…',k:[[0,-5,.4,10,0,1,-8,56],[3,-3,.6,5,0,2.5,-8,58],[5.5,-1,1.2,0,0,6,-8,60],[8,3,4,-2,0,7.5,-8,46],[10.6,2,5.4,-1,0,6.5,-8,40]],
 ent:t=>({y:lp(-9,0,sm((t-2.6)/2.4)),sc:1,a:1}),cues:[[2.3,'crack',.5,0],[4.2,'mgrowl',.6,0],[6.4,'boom',.5,.3]]},
/* 1 Abomination des Profondeurs : plongée verticale dans l'eau, jaillissement */
{role:'TERREUR DES PROFONDEURS',pre:"L'eau se retire… d'un coup.",k:[[0,0,24,0,0,0,-8,60],[3,3,16,2,0,2,-8,56],[5,6,8,8,0,4,-8,54],[7.4,-4,3.4,10,0,5,-8,50],[10.6,-1,4.4,2,0,5,-8,40]],
 ent:t=>{const u=ob((t-2.6)/1.4);return{y:lp(-12,0,u),sc:1+.15*Math.sin(cp((t-3.6)/.8,0,1)*3.14),a:1}},cues:[[2.2,'bwind',0,0],[3.4,'boom',1,.4],[5.4,'roar',.6,0]]},
/* 2 Colosse Incandescent : il tombe du ciel et s'écrase (rebond, onde de choc) */
{role:'FORGERON DE LA FIN',pre:"L'air devient irrespirable…",k:[[0,16,2.2,8,0,3,-8,50],[2.6,12,2.8,6,0,3,-8,52],[4.4,9,3,2,0,3,-8,50],[5.2,4,2.4,4,0,3.5,-8,44],[8,-2,3.6,2,0,4.5,-8,42],[10.6,-1,4.2,1.5,0,4.8,-8,40]],
 ent:t=>{const q=t-4.6,y=q<0?lp(24,0,Math.pow(cp((t-3.4)/1.2,0,1),2)):Math.abs(Math.sin(q*5))*Math.exp(-q*2.4);return{y,sc:q>0?1-.14*Math.exp(-q*6):1,a:1}},cues:[[1.8,'riser',0,0],[4.6,'boom',1.6,.8],[5.2,'hitbig',.8,0],[7.2,'roar',.4,0]]},
/* 3 Archevêque Déchu : descente lente depuis la voûte, en tournant, sous les vitraux */
{role:'PASTEUR DES ÂMES PERDUES',pre:'Les cloches sonnent seules…',k:[[0,10,16,2,0,6,-8,50],[3,6,11,6,0,6,-8,50],[6,-4,5.5,3,0,5.5,-8,48],[8.4,-2,4,2,0,7,-8,42],[10.6,0,4.6,-1,0,7.4,-8,38]],
 ent:t=>({y:lp(9,0,sm((t-2.4)/3.8)),ry:lp(3.1,.1,sm((t-2.4)/3.8)),a:1,sc:1}),cues:[[2,'solve',0,0],[4.4,'bolt',.4,.5],[6.4,'solve',0,.2]]},
/* 4 Minotaure Fractal : panoramique fouetté, copies fractales qui fusionnent */
{role:'BÊTE DU LABYRINTHE',pre:'Les murs changent de place…',k:[[0,0,2.4,8,-16,3,2,60],[2.4,0,2.4,8,-16,3,2,60],[3.4,0,2.6,8,0,3,-8,54],[6,3,2.4,4,0,3.4,-8,50],[8.4,1,3,-1,0,5,-8,40],[10.6,0,3.4,-2,0,5.2,-8,38]],
 ent:t=>({sc:t<5.6?(Math.sin(t*41)>lp(.6,-1,cp((t-2.6)/2.8,0,1))?1:.02):1,x:t<5.6?Math.sin(t*53)*.3:0,a:1}),cues:[[2.4,'crack',.4,.3],[3.4,'dash',.6,0],[4.2,'crack',.5,.3],[5.4,'roar',1,0]]},
/* 5 Reine des Ronces : orbite autour d'un bouton qui éclot */
{role:'SOUVERAINE DES ÉPINES',pre:'Un parfum sucré, trop sucré…',k:[[0,-13.8,6,-5.6,0,3.5,-8,50],[3,-5.8,5,2.5,0,3.5,-8,50],[5.6,3.9,4,1.2,0,3.6,-8,50],[8,7.7,3.4,-6.1,0,3.8,-8,46],[10.6,1.2,4,-2,0,3.8,-8,40]],
 ent:t=>({sc:lp(.05,1,ob((t-2.6)/3)),a:1}),cues:[[2.6,'summon',0,0],[4.4,'heal',0,.2],[5.8,'mgrowl',.4,0]]},
/* 6 Pharaon Sans Visage : il surgit du sable en tournoyant, vue depuis le sol */
{role:'ROI SANS VISAGE',pre:'Le sable cesse de tomber…',k:[[0,-3,.2,12,0,5,-8,56],[3,-2,.4,10,0,5,-8,56],[5.4,-1,2,7,0,7,-8,50],[8,2,5,2,0,7.4,-8,44],[10.6,1,6.8,-1,0,7.3,-8,38]],
 ent:t=>({y:lp(-9,0,sm((t-2.8)/3)),ry:lp(6.28,0,sm((t-2.8)/3.4)),a:1,sc:1}),cues:[[2,'bwind',.3,0],[4.2,'boom',.8,0],[6,'riser',0,0]]},
/* 7 Chevalier des Cieux : plongeon depuis le ciel, traînée de lumière */
{role:'SENTINELLE DU CIEL',pre:'Le ciel se déchire au-dessus de toi…',k:[[0,0,1.5,12,0,22,-30,58],[3,0,1.5,12,0,18,-26,58],[3.8,1,2,10,0,8,-12,56],[4.6,0,2.4,8,0,3,-8,52],[7,-3,3,5,0,4,-8,46],[10.6,-2,3.4,0,0,3.6,-8,38]],
 ent:t=>{const u=Math.pow(cp((t-3)/.9,0,1),1.5);return{y:lp(30,0,u),z:lp(-60,-8,u),sc:t<3?.02:1,a:1}},cues:[[3,'dash',0,.4],[4.1,'boom',1.4,.9],[5.6,'bolt',.5,.3]]},
/* 8 Automate Suprême : assemblage pièce par pièce, travelling latéral */
{role:'INTELLIGENCE SANS PITIÉ',pre:'Un bourdonnement monte des murs…',k:[[0,-14,3,2,-6,3,-8,50],[3,-6,3,2,-2,3,-8,50],[5,6,3,2,2,3,-8,50],[7,10,3,0,0,3,-8,46],[8.6,3,3.4,-1,0,3.2,-8,40],[10.6,1,3.4,-2,0,3.2,-8,38]],
 ent:t=>({sc:t<5?.02:1,a:t<5?.02:1}),cues:[[2.4,'step',.3,0],[3.4,'step',.3,0],[4.4,'step',.3,0],[5.1,'boom',1,.6],[6.4,'bolt',.3,.2]]},
/* 9 Dévoreur de Lumière : noir total, deux yeux s'ouvrent, la lumière est aspirée */
{role:'FAIM DES TÉNÈBRES',pre:'Les lumières s\'éteignent, une à une…',k:[[0,0,3,20,0,3,-8,46],[4,0,3,14,0,3.2,-8,46],[7,0,3.2,6,0,3.4,-8,42],[8.6,0,3.4,1,0,3.4,-8,36],[10.6,0,3.4,-1,0,3.4,-8,34]],
 ent:t=>({sc:lp(.02,1,sm((t-3.4)/3)),a:cp((t-3.4)/3,0,1)}),cues:[[1.6,'heart',0,0],[3.4,'riser',0,0],[5.6,'roar',.8,0],[6.6,'heart',.4,0]]},
/* 10 Marionnettiste : le rideau s'ouvre, il descend au bout de ses fils */
{role:'MAÎTRE DU RIDEAU',pre:'Un rideau se lève sans personne…',k:[[0,0,1.8,14,0,5,-8,48],[3.4,0,2,14,0,5,-8,48],[6,-3,5,10,0,5,-8,50],[8.4,2,3,3,0,4.8,-8,42],[10.6,0,3.8,0,0,4.6,-8,38]],
 ent:t=>{const u=sm((t-2.6)/3.6);return{y:lp(14,0,u),x:Math.sin(t*2.2)*lp(1.2,0,u),a:1,sc:1}},cues:[[2.6,'door',0,0],[4,'summon',0,0],[6.2,'chest',.3,.2]]},
/* 11 Chronophage : le temps bégaie — la caméra saute, il apparaît et disparaît */
{role:"DÉVORATEUR D'INSTANTS",pre:'Ton cœur bat. Puis plus rien. Puis encore.',tw:t=>(t>3&&t<6.6)?Math.floor(t*3.5)/3.5:t,k:[[0,8,3,16,0,3.6,-8,50],[4,0,3.4,10,0,3.6,-8,50],[7,-2,3.6,5,0,3.8,-8,44],[10.6,1,3.8,0,0,3.8,-8,38]],
 ent:t=>{const v=t<5.6?(Math.floor(t*6)%2==0?1:.02):1;return{sc:v,a:v,ry:Math.floor(t*4)*.5%6.28}},cues:[[3,'heart',.4,0],[4,'heart',.4,.3],[5,'heart',.4,0],[6.2,'boom',.8,.6]]},
/* 12 Briseur de Réalité : il traverse une déchirure, caméra qui glisse vers la faille */
{role:'FAILLE VIVANTE',pre:'Le décor se fissure devant toi…',k:[[0,-12,2.4,-2,-4,3,-8,56],[3,-9,2.6,0,-2,3.2,-8,54],[5.2,-4,3,3,0,3.4,-8,52],[7.6,3,3.6,1,0,3.8,-8,44],[10.6,0,3.8,-1,0,3.8,-8,38]],
 ent:t=>({x:lp(-5,0,sm((t-3)/2.6)),ry:lp(1.2,0,sm((t-3)/2.6)),sc:t<3?.02:1,a:t<3?.02:1}),cues:[[3,'crack',.6,0],[4.2,'bolt',.8,.7],[5.4,'crack',.6,.3],[6.6,'boom',.6,0]]},
/* 13 Titan Cendré : plan serré qui recule pour révéler sa taille, il se redresse de la cendre */
{role:'DERNIER FEU DU MONDE',pre:'La cendre se met à tomber à l\'envers…',k:[[0,1,1,-3,0,2,-8,40],[3,0,.8,2,0,3,-8,46],[6,-3,1.2,12,0,4.5,-8,54],[8.4,-2,2,6,0,5.5,-8,46],[10.6,0,3,1,0,5,-8,38]],
 ent:t=>({y:lp(-10,0,sm((t-2.4)/4.4)),x:t>6.6?0:Math.sin(t*40)*.05,sc:1,a:1}),cues:[[3.4,'step',.9,0],[4.6,'step',1,0],[5.8,'step',1.1,0],[6.6,'roar',.8,0]]},
/* 14 Empereur Draconique : survol latéral, atterrissage, souffle de feu vers la caméra */
{role:'ROI DES DRAGONS',pre:'Le sol brûle sous tes bottes…',k:[[0,-16,10,6,0,3,-8,52],[2.6,-10,8,8,0,4,-8,52],[4.6,2,6,10,0,4,-8,50],[6.4,8,3.6,4,0,4,-8,48],[8.4,3,3.2,0,0,4.4,-8,42],[10.6,0,3.6,-1,0,4.8,-8,38]],
 ent:t=>{const q=t-4.6;return{y:q<0?lp(32,0,Math.pow(cp((t-3)/1.6,0,1),2)):0,sc:q>0?1-.1*Math.exp(-q*5):1,a:1}},cues:[[2.6,'bwind',.3,0],[4.6,'boom',1.6,.7],[5.2,'roar',1.2,0],[6.2,'mlunge',.4,0]]},
/* 15 Double Absolu : il sort d'un miroir, caméra qui glisse en miroir */
{role:'TON REFLET',pre:'Quelqu\'un te regarde depuis la vitre…',k:[[0,10,2.4,6,0,3.2,-8,50],[3,6,2.4,5,-2,3.2,-8,50],[6,-5,2.6,4,0,3.4,-8,48],[8.2,-2,3.2,0,0,3.6,-8,42],[10.6,.5,3.6,-1.5,0,3.8,-8,38]],
 ent:t=>({x:lp(-6,0,sm((t-3)/2.6)),ry:lp(-1,0,sm((t-3)/2.6)),sc:t<3?.02:1,a:t<3?.02:1}),cues:[[2.8,'crack',.4,.3],[4,'solve',0,.4],[5.6,'dash',.3,0]]},
/* 16 Dieu Oublié : il se relève d'une tombe, caméra basse entre les stèles */
{role:'DIEU SANS FIDÈLES',pre:'La terre s\'ouvre, doucement…',k:[[0,6,.6,16,0,2,-8,54],[3.4,3,.8,11,0,3,-8,52],[6,0,1.6,6,0,5,-8,50],[8.4,1,3.4,1,0,5,-8,42],[10.6,0,3.8,-1,0,4.8,-8,38]],
 ent:t=>({y:lp(-8,0,sm((t-2.6)/3)),ry:Math.sin(t*1.3)*.35,sc:1,a:1}),cues:[[2.6,'mgrowl',.5,0],[4.4,'summon',0,0],[6,'bwind',.3,0]]},
/* 17 Souverain Écarlate : il monte d'un bassin de sang qui bat comme un cœur, plongée de haut */
{role:'TRÔNE DE SANG',pre:'Le sol palpite comme une artère…',k:[[0,0,15,2,0,0,-8,58],[3,0,11,4,0,1,-8,56],[5.4,-3,5,8,0,3,-8,52],[8,2,3.4,5,0,4,-8,46],[10.6,0,3.8,0,0,4.2,-8,38]],
 ent:t=>({y:lp(-7,0,sm((t-2.6)/3.4)),sc:1+.05*Math.max(0,Math.sin(t*5.5))*sm((t-2.6)/1),a:1}),cues:[[2,'heart',.3,0],[3.2,'heart',.5,0],[4.4,'heart',.7,.3],[6,'roar',.8,0]]},
/* 18 Ange Déchu : chute libre suivie par la caméra, il se rattrape en vol */
{role:'ÉTOILE TOMBÉE',pre:'Une plume noire tombe sur ton épaule…',k:[[0,3,22,3,0,20,-8,54],[3,3,16,5,0,14,-8,54],[4.4,3,8,9,0,6,-8,52],[6.4,3,3,9,0,4.6,-8,48],[8.4,0,4,3,0,5,-8,42],[10.6,0,4.4,0,0,5.2,-8,38]],
 ent:t=>({y:t<3?25:t<4.4?lp(25,5,sm((t-3)/1.4)):lp(5,0,sm((t-4.8)/2)),sc:1,a:1}),cues:[[3,'bwind',.5,0],[4.4,'boom',1,.5],[6,'solve',0,.3]]},
/* 19 Dernier Témoin : immobilité totale, il se révèle dans le silence */
{role:'GARDIEN DU DERNIER INSTANT',pre:'Tout s\'arrête. Même le silence.',k:[[0,0,3.4,12,0,3.6,-8,44],[5,0,3.4,10.6,0,3.6,-8,44],[10.6,0,3.5,6,0,3.8,-8,40]],
 ent:t=>({a:cp((t-3)/4,0,1),sc:lp(.02,1,cp((t-3)/4,0,1)),y:0}),cues:[[3.2,'heart',0,0],[6.6,'solve',0,.5]]},
/* 20 Le Premier et le Dernier : il se condense, la caméra recule en spirale */
{role:'ORIGINE ET FIN',pre:'Le temps lui-même retient son souffle…',k:[[0,0,3,2,0,3,-8,36],[3,-8,6,12,0,3,-8,52],[6,6,8,18,0,4,-8,60],[8.2,-4,5,8,0,4,-8,48],[10.6,0,4.4,1,0,4.4,-8,38],[11.8,-9,7,14,0,4,-8,50],[12.9,-4,5,6,0,4.2,-8,44],[14,0,4.2,0,0,4.4,-8,36]],
 ent:t=>({sc:lp(.02,1,sm((t-3)/3.2)),a:sm((t-3)/3.2),ry:lp(12.56,0,sm((t-3)/3.5))}),cues:[[2,'riser',0,0],[3.6,'boom',.8,.5],[5,'boom',1,.5],[6.2,'roar',1.4,.8],[7.4,'bolt',.6,.4],[11.6,'riser',0,0],[12.8,'boom',1,.6],[13.6,'bolt',.5,.3]]}
];

/* mise en scène propre à chaque boss, dessinée autour de lui pendant son arrivée */
const SA=[
/*0*/(t)=>{const u=sm((t-2.2)/2.4);for(let i=0;i<16;i++){const a=i*.393+srd(i,1)*.2,r=3.4+srd(i,2)*5,h=(.6+srd(i,3)*1.8)*u;limb3([Math.cos(a)*r,0,-8+Math.sin(a)*r],[Math.cos(a)*(r+.8*u),h,-8+Math.sin(a)*(r+.8*u)],.32,.06,[84,58,32],5)}for(let i=0;i<34;i++){const ph=(t*.3+srd(i,4))%1;GL('#8fe36a',Math.cos(i*2.4)*10,13-ph*13,-8+Math.sin(i*2.4)*10,.45,t>1.5?.85:0)}if(t>2.2&&t<3.6)RG(0,-8,(t-2.2)*8,.5,[110,200,100],.5)},
/*1*/(t)=>{for(let k=0;k<3;k++){const q=t-2.2-k*.5;if(q>0&&q<2.6)RG(0,-8,q*7,.7,[130,210,255],.6)}const u=sm((t-2.4)/1.6)*(1-sm((t-5.6)/1.4));BM('#7fd8ff',0,-8,7,16*u,.6);for(let i=0;i<40;i++){const ph=(t*.9+srd(i,1))%1;if(t>2.6)GL('#bfe8ff',Math.cos(i)*(2+ph*5),9*ph*(1-ph)*4,-8+Math.sin(i)*(2+ph*5),.4,.9*(1-ph))}},
/*2*/(t)=>{for(let i=0;i<14;i++){const tt=t-1.6-i*.15;if(tt>0&&tt<1.6){const x=(srd(i,1)-.5)*16,z=-8+(srd(i,2)-.5)*14,y=22*(1-tt/1.6);GL('#ff8a3a',x,y,z,1.6,1);GL('#ffe0a0',x,y,z,.6,1)}}for(let i=0;i<10;i++){const a=i*.628,L=lp(0,9,sm((t-3.6)/1.2));limb3([0,.05,-8],[Math.cos(a)*L,.05,-8+Math.sin(a)*L],.12,.03,[255,110,30],3,1)}if(t>4.6&&t<6)RG(0,-8,(t-4.6)*14,1,[255,180,80],.9);GL('#ff6a1a',0,.3,-8,lp(0,10,sm((t-4.4)/.6))*(1-sm((t-5.6)/1.4)),.7)},
/*3*/(t)=>{const cs=['#ff6a8a','#6ac8ff','#ffe06a','#8aff8a','#c88aff'],u=sm((t-2)/2);for(let i=0;i<5;i++){const x=(i-2)*3.4*(1-.5*sm((t-4)/2));BM(cs[i],x,-8+(i%2?1.5:-1.5),1.6,18*u,.4*u+.1*Math.sin(t*3+i))}for(let i=0;i<26;i++){const ph=(t*.25+srd(i,1))%1;GL('#ffe9a0',(srd(i,2)-.5)*12,14-ph*14,-8+(srd(i,3)-.5)*10,.35,.8)}},
/*4*/(t,c)=>{const f=1-sm((t-3.4)/2.2);if(f>.02)for(const s of[-1,1])boss3D(c,{y:0,a:1,sc:1,x:s*7*f,z:-8-3*f,ry:s*.9*f});for(let i=0;i<18;i++){const ph=sm((t-2.2-i*.05)/2.4),a=i*.35;GL('#e0d0ff',Math.cos(a)*lp(14,2,ph),2+srd(i,1)*5,-8+Math.sin(a)*lp(14,2,ph)*.5,.7,1-ph*.6)}},
/*5*/(t)=>{const u=sm((t-2.2)/2);for(let i=0;i<18;i++){const a=i*.349;prism3(Math.cos(a)*5.5,0,-8+Math.sin(a)*5.5,.28,0,(1.4+srd(i,1))*u,[60,120,50],4)}for(let i=0;i<36;i++){const ph=(t*.35+i/36)%1,a=ph*18+i,r=1.5+ph*6;GL('#ff8ab8',Math.cos(a)*r,.5+ph*9,-8+Math.sin(a)*r,.5,t>2?.85:0)}},
/*6*/(t)=>{for(let i=0;i<46;i++){const ph=(t*.5+srd(i,1))%1;GL('#e8c880',-16+ph*32,.4+srd(i,2)*9,-8+(srd(i,3)-.5)*12,1.6,.5*Math.min(1,t/1.5))}const u=sm((t-2)/2.2);for(const s of[-1,1])for(let k=0;k<2;k++)prism3(s*(6+k*3.5),-11*(1-u),-8-k*1.5,1,.35,10-k*2,[212,172,96],4)},
/*7*/(t)=>{const dv=cp((t-3)/.9,0,1);if(t>3&&t<4.6)BM('#ffffff',0,-8,1.8,40*(1-dv*.2),.5*(1-sm((t-4)/.6)));for(let i=0;i<14;i++){const x=(srd(i,1)-.5)*20,z=-8+(srd(i,2)-.5)*12,ph=(t*.8+srd(i,3))%1;limb3([x,18-ph*18,z],[x,19.6-ph*18,z],.07,.07,[210,230,255],3,1)}if(t>4.1&&t<5.8)RG(0,-8,(t-4.1)*12,.6,[255,255,255],1)},
/*8*/(t)=>{const f=sm((t-1.6)/3.4);if(f<1)for(let i=0;i<22;i++){const a=i*2.7,x0=Math.cos(a)*14,y0=3+srd(i,1)*10,z0=-8+Math.sin(a)*10;box3(lp(x0,Math.cos(i*1.3)*2.4,f),lp(y0,1+srd(i,2)*5,f),lp(z0,-8+Math.sin(i*1.3)*1.6,f),.9,.9,.9,[120,126,140],.1)}for(let k=0;k<3;k++)prism3(-9+k*9,0,-14,2.2,2.2,.4,[217,180,90],12,.2);if(t>5&&t<6)GL('#ffe08a',0,3.4,-8,lp(0,14,t-5),.6*(6-t))},
/*9*/(t)=>{for(let i=0;i<44;i++){const a=i*.62,ph=(t*.28+srd(i,1))%1,r=16*(1-ph);GL('#fff2c0',Math.cos(a)*r,3+Math.sin(a*1.7)*r*.4,-8+Math.sin(a)*r,.5+ph*.6,.9*ph)}const e=sm((t-2)/.8)*(1-sm((t-5)/1));GL('#ffffff',-1,4.3,-5.6,.5*e,e);GL('#ffffff',1,4.3,-5.6,.5*e,e)},
/*10*/(t)=>{const o=sm((t-1)/3);for(const s of[-1,1])for(let k=0;k<6;k++)box3(s*(1.5+k*1.4+o*10),0,-4,1.4,11+Math.sin(k+t)*.3,.5,[132,28,44],.15);GL('#fff0c8',0,10,-7,lp(2,16,o),.4*o);BM('#fff0c8',0,-8,5,14,.28*o);for(const s of[-1,0,1]){const y=lp(14,6.6,sm((t-2.6)/3.6));limb3([s*1.6,22,-8],[s*1.6,y,-8],.04,.04,[230,230,240],3)}},
/*11*/(t)=>{const u=sm((t-2)/2);for(let k=0;k<12;k++){const a=k*.5236-1.5708;box3(Math.cos(a)*7*u,3+Math.sin(a)*7*u,-9,.8,.8,.3,[217,180,90],.9)}const h=t*2.2;limb3([0,3,-9],[Math.sin(h)*5.6*u,3+Math.cos(h)*5.6*u,-9],.12,.08,[255,230,150],4,1);limb3([0,3,-9],[Math.sin(h/12)*3.4*u,3+Math.cos(h/12)*3.4*u,-9],.16,.1,[255,230,150],4,1);for(let i=0;i<24;i++){const ph=(t*(i%2?.4:-.4)+i/24+2)%1;GL('#ffe9a0',Math.cos(i*.9)*9,ph*11,-8+Math.sin(i*.9)*5,.35,.7)}},
/*12*/(t)=>{const o=sm((t-2)/1.2)*(1-sm((t-6)/1.4)),x=-5*(1-sm((t-3)/2.6));BM('#ffffff',x,-8,.8+o*1.2,15*o,.9*o);BM('#8cc8ff',x,-8,3.6*o,15*o,.35*o);for(let i=0;i<16;i++){const a=i*.4,y=3+srd(i,1)*8+Math.sin(t+i)*.6;box3(Math.cos(a)*(7+srd(i,2)*5),y,-8+Math.sin(a)*8,1.2,.3,1.2,[90,100,140],.2)}},
/*13*/(t)=>{for(let i=0;i<50;i++){const ph=(t*.22+srd(i,1))%1;GL('#9a9a9a',(srd(i,2)-.5)*24,14-ph*14,-8+(srd(i,3)-.5)*16,.55,.55)}for(let i=0;i<9;i++){const a=i*.7;GL('#ff7a3a',Math.cos(a)*(3+srd(i,1)*4),.3,-8+Math.sin(a)*(3+srd(i,1)*4),1.2,.35+.25*Math.sin(t*3+i))}const u=sm((t-2.4)/4.4);prism3(0,0,-8,lp(7,3.4,u),lp(2,3,u),lp(3,.3,u),[70,70,76],9)},
/*14*/(t)=>{if(t>4.6&&t<6)RG(0,-8,(t-4.6)*13,1,[255,170,70],.9);if(t>5.4&&t<7){const u=cp((t-5.4)/.5,0,1)*(1-sm((t-6.4)/.6));for(let i=0;i<18;i++){const f=i/18*u;GL('#ff7a1a',Math.sin(i*2)*.3*f*4,4-f*2.5,-6+f*20,1+f*3.2,.7*(1-f*.5))}}for(let i=0;i<20;i++){const ph=(t*.3+srd(i,1))%1;GL('#ffb04a',(srd(i,2)-.5)*18,.5+ph*10,-8+(srd(i,3)-.5)*10,.4,.7*(1-ph))}},
/*15*/(t,c)=>{const u=sm((t-3)/2.6),gl=.5*(1-sm((t-5.8)/1));for(const x of[-8.4,-3.6])box3(x,0,-8,.5,9,.6,[196,200,220],.3);for(const y of[0,8.6])box3(-6,y,-8,5.3,.45,.6,[196,200,220],.3);BM('#cfe8ff',-6,-8,4.4,8.5,gl);if(u<.98)boss3D(c,{y:0,a:1,sc:Math.max(.02,1-u),x:-12-lp(-6,0,u),ry:Math.PI-lp(-1,0,u),z:-8})},
/*16*/(t)=>{for(let i=0;i<12;i++){const x=(i%6-2.5)*3.4,z=-4-Math.floor(i/6)*4-srd(i,1)*2,h=1.6+srd(i,2),u=sm((t-1.4-i*.12)/1);box3(x,-h*(1-u),z,1.1,h,.4,[130,138,128],.1);box3(x,-h*(1-u)+h,z,.9,.4,.36,[130,138,128],.1)}for(let i=0;i<30;i++){const ph=(t*.25+srd(i,3))%1;GL('#bfffd0',(srd(i,4)-.5)*14,ph*10,-8+(srd(i,5)-.5)*8,.5,.6*Math.sin(ph*3.14))}for(let i=0;i<8;i++)GL('#6a8a6a',(i-3.5)*3.2,.6,-5,5,.3)},
/*17*/(t)=>{const r=lp(0,7,sm((t-1.6)/2.6));for(let k=0;k<5;k++){const rr=r*(k+1)/5,rp=r*k/5;RG(0,-8,rp,rr-rp+.05,[130+k*8,14,28],.2,.04+.003*k)}const hb=Math.pow(Math.max(0,Math.sin(t*5.5)),6);if(t>2)RG(0,-8,r+hb*1.4,.35,[255,60,80],.8);for(let i=0;i<28;i++){const ph=(t*.7+srd(i,1))%1,rr=1.5+srd(i,2)*5;GL('#c8283c',Math.cos(i)*rr,i%2?6*ph:6*(1-ph),-8+Math.sin(i)*rr,.4,.8)}},
/*18*/(t)=>{for(let i=0;i<32;i++){const ph=(t*.3+srd(i,1))%1,x=(srd(i,2)-.5)*18+Math.sin(t*2+i)*.6,y=20-ph*20,z=-8+(srd(i,3)-.5)*10,a=t*3+i;pf([[x,y,z],[x+Math.cos(a)*.5,y-.15,z+Math.sin(a)*.5],[x+.1,y-.7,z]],i%3?[28,24,40]:[235,235,248],.2)}for(let k=0;k<7;k++){const a=k*.8+t*.3;if(k!=3)box3(Math.cos(a)*3.6,5+Math.sin(a)*3.6+4*(1-sm((t-3)/2)),-9,.9,.25,.3,[255,233,160],.9)}BM('#ffffff',0,-8,3,22*(1-sm((t-5)/1.5)),.3)},
/*19*/(t)=>{for(let i=0;i<30;i++){const on=sm((t-1.5-i*.18)/.6);if(on>0){const a=i*.9+1,r=5+srd(i,1)*9,x=Math.cos(a)*r,y=1+srd(i,2)*10,z=-8+Math.sin(a)*r*.6;GL('#ffffff',x,y,z,.35,on*(.6+.4*Math.sin(t*2+i)));GL('#a090ff',x,y,z,.9,on*.25)}}},
/*20*/(t)=>{const u=sm((t-1.8)/3.2);for(let i=0;i<21;i++){const col=DUN[i][2]=='#000000'?'#ffffff':DUN[i][2],a=i*.2993+t*(.6+.3*u),r=lp(20,4.2,u);GL(col,Math.cos(a)*r,3+Math.sin(a*1.3)*r*.3*(1-u*.5),-8+Math.sin(a)*r,lp(1.2,1.5,u),.9)}for(let k=0;k<3;k++){const q=t-3.2-k*.7;if(q>0&&q<3)RG(0,-8,q*8,.8,[200,180,255],.7)}}
];

function bossArrive(c,bb){const d=c.d,t=c.t,ty=BA[d],I=BI[d],bd=bossDyn(c);Object.assign(bd,I.ent(t));
 boss3D(c,bd);S3.push({im:glow(BF[ty][0]),p:[bd.x||0,3.4,-8],w:14,h:14,a:.45*(bd.a==null?1:bd.a)*Math.min(1,(bd.sc==null?1:bd.sc)*1.5),add:1});SA[d](t,c,bb)}

/* =================== MORT (cinématique « bkill », 8,5 s) =================== */
const T9=[0,1.3,2,2.45,3.2,3.95,4.3,5.6,8.5];
/* caméra : 9 plans [px,py,pz, tx,ty,tz, fov] avec Y = hauteur du point faible, Z = sa profondeur */
const BKC=[
(Y,Z)=>[[-3.2,1.4,Z+8.8,0,2,Z,52],[-2.6,2.2,Z+6,0,Y,Z,52],[4.5,Y+.3,Z+3.4,0,Y,Z+.5,40],[1.7,Y+.4,Z+3.1,0,Y,Z,30],[6.5,2.6,Z+3.5,0,3,Z+1.5,50],[5,1.7,Z+9,0,3.2,Z,56],[2.6,1.2,Z+7.5,0,4,Z,60],[0,3.5,Z+13,0,3.5,Z,52],[0,5,Z+17,0,3,Z,50]],
(Y,Z)=>[[0,14,Z+6,0,Y,Z,56],[-3,9,Z+5.5,0,Y,Z,52],[4,Y+1,Z+3.6,0,Y,Z,46],[2,Y,Z+2.6,0,Y,Z,32],[-5,3.6,Z+5,0,3,Z+1,56],[-6,1.4,Z+9,0,3,Z,58],[-3,1,Z+8,0,5,Z,60],[0,6,Z+14,0,4,Z,54],[0,11,Z+16,0,2,Z,50]],
(Y,Z)=>[[9,.8,Z+5,0,3,Z,50],[7,1,Z+4.4,0,Y,Z,48],[3.4,Y-.6,Z+3.6,0,Y,Z,42],[1.4,Y-.2,Z+2.4,0,Y,Z,30],[-5,2,Z+3.5,0,3.4,Z,50],[-6.5,1.8,Z+7,0,3.4,Z,54],[-4,1,Z+6,0,4.6,Z,60],[-1,2,Z+12,0,4,Z,52],[0,3,Z+18,0,4,Z,46]],
(Y,Z)=>[[0,1.4,Z+12,0,3,Z,50],[-2,1.4,Z+9,0,6,Z,52],[3,Y-.6,Z+5,0,Y,Z,44],[1.2,Y,Z+3,0,Y,Z,30],[-2.5,Y+2,Z+6,0,Y,Z,52],[0,Y+3,Z+10,0,5,Z,56],[0,Y+4,Z+8,0,Y,Z,62],[0,Y+3,Z+14,0,4,Z,54],[0,6,Z+18,0,4,Z,50]],
(Y,Z)=>[[-9,2.4,Z+6,0,3,Z,54],[-6,2.6,Z+6.6,0,Y,Z,52],[-3,Y,Z+4,0,Y,Z,44],[-1.4,Y+.2,Z+2.8,0,Y,Z,30],[3,Y-1,Z+3.6,0,3,Z,54],[7,2,Z+6,0,3,Z,56],[7,1.2,Z+4,0,4,Z,64],[4,3,Z+11,0,3.6,Z,52],[0,4,Z+16,0,3.2,Z,48]],
(Y,Z)=>[[0,10,Z+6,0,2,Z,56],[0,7,Z+6,0,Y,Z,52],[-3,Y+1.4,Z+4,0,Y,Z,44],[-1.2,Y+.6,Z+2.6,0,Y,Z,30],[2,8,Z+3,0,3,Z+1,56],[3,9,Z+5,0,2,Z+1,58],[0,9,Z+4,0,3.4,Z,64],[0,10,Z+8,0,3,Z,56],[0,13,Z+10,0,2,Z,52]],
(Y,Z)=>[[0,.3,Z+8,0,5,Z,56],[0,.3,Z+6.5,0,Y,Z,56],[-3.5,Y-1,Z+4.5,0,Y,Z,46],[-1.6,Y,Z+3,0,Y,Z,30],[3,Y+1.5,Z+5,0,Y-1,Z,50],[5,Y+2,Z+8,0,4,Z,52],[5,3,Z+6,0,5,Z,62],[2,5,Z+12,0,4,Z,52],[0,7,Z+17,0,3,Z,48]],
(Y,Z)=>[[8,2.6,Z+6,0,3,Z,52],[5.5,2.8,Z+7.6,0,Y,Z,50],[-4,Y,Z+4,0,Y,Z,44],[-2,Y+.2,Z+2.8,0,Y,Z,30],[-7,4,Z+3,0,3,Z+1,54],[-8,2,Z+7,0,3.4,Z,56],[-6,1.2,Z+5,0,4.4,Z,64],[-3,4,Z+12,0,4,Z,52],[0,6,Z+17,0,3.5,Z,48]],
(Y,Z)=>[[-12,3,Z+4,-3,3,Z,50],[-8,3,Z+4.4,0,Y,Z,48],[-4,Y+.4,Z+4,0,Y,Z,42],[-1.5,Y+.3,Z+2.7,0,Y,Z,30],[4,Y+2,Z+4,0,3,Z+1,54],[8,4,Z+6,0,3,Z,56],[4,3,Z+9,0,4,Z,62],[0,5,Z+13,0,4,Z,52],[0,8,Z+14,0,3,Z,50]],
(Y,Z)=>[[-1.2,2,Z+7.4,0,2.6,Z,50],[-.8,1.9,Z+5.6,0,Y,Z,48],[-.4,Y,Z+3.2,0,Y,Z,36],[.8,Y+.2,Z+2.4,0,Y,Z,28],[-3,3,Z+4,0,3.4,Z+1.5,50],[-4,2,Z+8,0,3.4,Z,54],[-2,2,Z+9,0,4.4,Z,68],[0,3,Z+15,0,4,Z,56],[0,3.6,Z+22,0,3.6,Z,52]],
(Y,Z)=>[[0,2,Z+16,0,5,Z,44],[0,2.2,Z+15,0,Y,Z,44],[0,Y,Z+10,0,Y,Z,36],[.6,Y,Z+5.4,0,Y,Z,26],[-2,Y+1,Z+9,0,4,Z,44],[-3,3,Z+12,0,4,Z,46],[-3,2,Z+10,0,5,Z,58],[-1,4,Z+15,0,5,Z,50],[0,6,Z+19,0,4,Z,46]],
(Y,Z)=>[[7,5,Z+7,0,3,Z,54],[3,3.2,Z+8,0,Y,Z,50],[-3,Y-.5,Z+4.5,0,Y,Z,44],[-1.4,Y,Z+2.8,0,Y,Z,28],[-1.6,Y+.1,Z+2.7,0,Y,Z,28],[-1.5,Y,Z+2.8,0,Y,Z,29],[3,Y+1,Z+6,0,Y,Z,56],[6,4,Z+11,0,4,Z,52],[0,5,Z+15,0,3.5,Z,48]],
(Y,Z)=>[[2,.6,Z+8,0,4,Z,58],[2,.8,Z+6.5,0,Y,Z,56],[3.8,1.4,Z+3.6,0,Y,Z,46],[1.8,2,Z+2.6,0,Y,Z,30],[4.4,.8,Z+5,0,3.8,Z,56],[5.5,.8,Z+8.5,0,4.4,Z,60],[3,.6,Z+7,0,5.5,Z,70],[0,2,Z+12,0,5,Z,56],[0,3.4,Z+18,0,4,Z,50]],
(Y,Z)=>[[-4,4,Z+18,0,4,Z,46],[-3,3.6,Z+14,0,Y,Z,46],[-1,Y+.8,Z+8.5,0,Y,Z,38],[.4,Y+.4,Z+4.8,0,Y,Z,28],[-4,2.4,Z+8,0,3.4,Z+1,52],[-5,2,Z+12,0,4,Z,52],[-3,1.6,Z+11,0,5,Z,60],[0,3,Z+17,0,5,Z,54],[0,4.6,Z+24,0,4,Z,50]],
(Y,Z)=>[[4,2,Z+6,0,3,Z,52],[3,2.4,Z+6.4,0,Y,Z,50],[-2.4,Y+.2,Z+3.8,0,Y,Z,42],[-1,Y+.2,Z+2.4,0,Y,Z,28],[-1,6,Z+4.5,0,3,Z+1,56],[-2,9,Z+8,0,3,Z,58],[-2,8,Z+6,0,4,Z,66],[0,10,Z+11,0,4,Z,54],[0,12,Z+15,0,3,Z,50]],
(Y,Z)=>[[10,1.4,Z+5,0,3,Z,52],[8,1.6,Z+5.6,0,Y,Z,50],[4.4,Y-.4,Z+3.6,0,Y,Z,42],[2,Y,Z+2.6,0,Y,Z,28],[-3,Y+.4,Z+3.4,0,Y,Z,48],[-6,Y,Z+6,0,4,Z,52],[-4,2,Z+6,0,5,Z,62],[-1,3.6,Z+11,0,4.5,Z,54],[0,5,Z+16,0,4,Z,50]],
(Y,Z)=>[[3,.7,Z+9,0,3,Z,50],[2.4,1.2,Z+7.5,0,Y,Z,48],[-3.4,Y,Z+4.5,0,Y,Z,42],[-1.8,Y+.2,Z+3,0,Y,Z,28],[-4,Y+1.6,Z+4.5,0,Y,Z,52],[-3,Y+3,Z+8,0,Y-1,Z,56],[-1,Y+4,Z+7,0,Y,Z,64],[0,Y+5,Z+12,0,Y-1,Z,54],[0,Y+7,Z+14,0,Y-3,Z,50]],
(Y,Z)=>[[2,2.4,Z+9,0,3,Z,50],[1.4,2.6,Z+6,0,Y,Z,52],[0,Y,Z+3,0,Y,Z,62],[0,Y,Z+8,0,Y,Z,26],[3,Y+.6,Z+7,0,Y,Z,34],[4,3.4,Z+9,0,4,Z,48],[2.4,2.2,Z+6,0,4.6,Z,66],[0,3,Z+12,0,4.4,Z,54],[0,4.4,Z+15,0,3.6,Z,50]],
(Y,Z)=>[[-4,1.2,Z+8,0,4,Z,52],[-3.4,1,Z+6.4,0,Y,Z,52],[3,Y-1.6,Z+3.8,0,Y+.6,Z,46],[1.4,Y-1.2,Z+2.6,0,Y+.2,Z,30],[3,1,Z+4,0,5,Z,58],[3.4,.8,Z+7,0,7,Z,60],[1.6,.6,Z+6,0,8,Z,70],[0,.8,Z+10,0,9,Z,60],[0,1,Z+13,0,12,Z,56]],
(Y,Z)=>[[0,3,Z+12,0,3.4,Z,44],[0,3,Z+11,0,Y,Z,44],[0,Y,Z+8.4,0,Y,Z,40],[0,Y,Z+7.4,0,Y,Z,36],[0,Y,Z+8,0,Y,Z,38],[0,Y-.5,Z+9,0,Y,Z,40],[0,Y-.5,Z+9.4,0,Y,Z,42],[0,Y-.4,Z+10,0,Y,Z,40],[0,Y-.3,Z+10.6,0,Y,Z,38]],
(Y,Z)=>[[-10,6,Z+9,0,4,Z,54],[-7,4,Z+9,0,Y,Z,52],[4,Y+.4,Z+4.6,0,Y,Z,44],[2,Y,Z+3,0,Y,Z,28],[7,4,Z+3,0,4,Z,54],[9,7,Z+9,0,4,Z,58],[6,10,Z+10,0,4,Z,66],[-6,12,Z+14,0,3,Z,56],[0,16,Z+20,0,2,Z,52]]
];
function bkCam(c){const W=bkW(c),ks=BKC[c.d](W[1],W[2]);return camSpline(ks.map((k,i)=>[T9[i]].concat(k)),c.t)}

/* parcours du héros : [départ x, distance de départ, hauteur du saut, courbe latérale, atterrissage x, hauteur du salto, atterrissage z] */
const HPR=[[-2.4,7,2,.6,-1,3.2,.4],[3,7.5,3.2,-.8,1.6,2.6,.8],[-3.4,6,1.8,.9,-1.8,2.4,.2],[2,8,3.6,-.5,.8,4,1.2],[-4,6.8,2.2,1.4,2,3,0],[3.6,6.2,2.8,-1.2,-1.4,3.4,.6],[0,7,2.6,0,0,3.8,1.4],[-3,6.4,3.4,1,2.6,4.2,-.2],[4,6,1.6,-.6,-2.2,2.2,1],[-1.4,6.6,2.4,.4,.6,2.8,-.6],[2.6,7.2,2.8,-1.6,-2.8,3.6,.9],[-2.2,6.2,2,1.1,1.4,3,-.4],[3.2,6.9,3,.8,-.9,3.9,.5],[-3.8,7.4,2.6,-1,2.2,2.5,1.3],[1.6,6.4,3.8,1.2,-2.4,4,.1],[-2.8,6.6,2.3,-.9,1.1,3.3,-.8],[2.2,7.8,3.1,.5,-1.7,3.1,.7],[-1,6.2,2.5,-1.4,2.8,3.7,.3],[3.8,7.1,3.5,.7,-.5,4.2,1.6],[0,8,1.9,0,0,2.2,1],[-3.2,7.6,3.3,1.5,.4,3.5,0]];
function bkPlan(c){const t=c.t,W=bkW(c),P=HPR[c.d],H=[W[0],W[1]-.45,W[2]+1.2],S0=[P[0]*.35,1.2,W[2]+3.6],L=[P[4],1.2,W[2]+5.6+P[6]],e=u=>u*u*(3-2*u);let hip,hz=0,hs='idle',po={};
 if(t<1.3){const u=t/1.3;hip=[lp(P[0],S0[0],u),1.2,lp(W[2]+P[1],S0[2],u)];hs='run'}
 else if(t<2.1){const u=e((t-1.3)/.8);hip=[lp(S0[0],H[0],u)+P[3]*Math.sin(Math.PI*u),lp(S0[1],H[1],u)+P[2]*Math.sin(Math.PI*u),lp(S0[2],H[2],u)];hs='dash';po=u<.6?{sa:2.7,ea:.2,wp:.3,ln:.3,hd:0}:{sa:1.5,ea:.05,wp:0,ln:.5,hd:0}}
 else if(t<2.9){hip=[H[0]+Math.sin(t*60)*.01,H[1],H[2]];po={sa:1.5,ea:.05,wp:0,ln:.5,ta:.5,tb:-.4,ka:.9,kb:.6}}
 else if(t<3.9){const u=e((t-2.9)/1);hz=Math.PI*2*u;hip=[lp(H[0],L[0],u),lp(H[1],1.2,u)+P[5]*Math.sin(Math.PI*u),lp(H[2],L[2],u)];hs='dash';po={sa:1,ea:1.6,wp:.3,ta:-.7,tb:-.7,ka:1.7,kb:1.7,ln:0}}
 else{hip=L.slice();po={ln:.15,ta:.1,tb:-.1,ka:.4,kb:.4,sa:.3,ea:.2,wp:.3}}
 return{hp:[hip[0],1.6+hip[1]-1.2*Math.cos(hz),hip[2]-1.2*Math.sin(hz)],hs,hz,po}}

/* réaction du boss avant / après le coup : [avance z, rotation, saut y, gonflement, balancement x, tremblement, recul z, affaissement y] */
const REA=[[.5,0,.3,.04,.3,1,-.5,-.1],[1.2,.4,-.4,.1,0,1.4,-.2,-.5],[.8,0,0,.06,0,.5,-.6,-.2],[-.5,0,.9,0,.5,1.2,-.3,0],[1.1,0,0,.08,0,1.2,-.4,-.3],[-.4,.6,.2,-.05,.7,1.5,-.2,-.3],[0,2.2,.4,0,0,1,-.3,-.4],[.4,0,1.4,0,0,.8,-.5,-.6],[.2,0,0,.03,0,2.2,-.3,-.2],[.6,0,.2,.14,0,1,-.4,-.2],[-.3,0,.6,0,1.2,1,-.2,-.5],[0,3.14,0,0,0,.6,-.6,0],[.3,.8,.5,-.06,.9,1.8,-.2,-.3],[.2,0,-.2,.02,0,.9,-.8,-.9],[1.4,0,.6,.1,0,1.2,-.5,-.4],[-.2,-.9,0,0,-.8,1.4,-.2,-.2],[-.6,0,.5,-.04,0,.5,-.2,-.2],[.7,0,-.3,.12,.4,1.6,-.4,-.6],[-.8,0,1.6,0,0,1.1,-.6,-.9],[0,0,0,-.08,0,.2,-.1,-.1],[.5,1.57,.4,.06,0,.7,-.3,-.2]];
function bkReact(c,t,imp,sh){const R=REA[c.d],bu=sm(t/1.15)*(1-sm((t-1.15)/.9)),ph=sm((t-2.1)/.4);
 return{y:R[2]*bu+(t>2.1?-.15*sm((t-2.1)/.5):0)+R[7]*ph,a:1,sc:imp*(1+R[3]*bu),z:BKZ+R[0]*bu+R[6]*ph,ry:R[1]*bu,x:sh*R[5]+R[4]*Math.sin(t*5)*bu}}

/* sons propres à chaque mort [t, son, secousse, flash] */
const DCUE=[[[1.8,'mgrowl',.2,0],[5,'heal',0,.2],[6.4,'solve',0,0]],[[1.6,'bwind',0,0],[4.6,'boom',.8,0],[5.8,'roar',.3,0]],[[1.8,'riser',0,0],[4.5,'boom',1,.5],[5.4,'crack',.5,0]],[[1.9,'solve',0,0],[4.8,'solve',0,.3],[6.2,'heal',0,0]],[[1.7,'mlunge',.2,0],[4.7,'crack',.8,.3],[5.4,'crack',.5,0]],[[1.8,'summon',0,0],[5,'heal',0,.2],[6.5,'bwind',.2,0]],[[1.6,'bwind',.2,0],[4.7,'boom',.6,0],[5.6,'bwind',.4,0]],[[1.5,'dash',0,0],[4.7,'bolt',.7,.4],[5.7,'solve',0,0]],[[1.7,'step',.2,0],[4.6,'bolt',.6,.2],[5.2,'tick',0,0],[6.2,'wrong',0,0]],[[1.8,'heart',.3,0],[4.7,'roar',.8,0],[6,'heart',.3,0]],[[1.7,'summon',0,0],[4.7,'chest',.3,0],[5.7,'door',.3,0]],[[2.4,'tick',0,0],[4.8,'tick',0,.4],[5.4,'tick',0,0]],[[1.8,'crack',.4,0],[4.7,'bolt',.9,.5],[5.6,'crack',.6,0]],[[1.6,'step',.5,0],[4.8,'roar',1,0],[5.8,'step',.8,0]],[[1.6,'roar',.5,0],[4.7,'boom',1.4,.5],[5.6,'mlunge',.4,0]],[[1.8,'crack',.3,.2],[4.7,'crack',1,.5],[5.5,'solve',0,0]],[[1.7,'mgrowl',.3,0],[4.9,'summon',0,.2],[6.3,'bwind',0,0]],[[1.5,'heart',.2,0],[2.8,'heart',.3,0],[4.9,'roar',.6,0]],[[1.7,'bwind',.2,0],[4.8,'solve',0,.4],[6,'heal',0,0]],[[2.6,'heart',0,0],[6,'heart',0,0]],[[1.6,'riser',0,0],[4.5,'boom',1,.6],[5.2,'roar',1.2,.4],[6.4,'solve',0,.5]]];

/* dernières paroles de chaque boss */
const BD=['Les racines… se souviennent… de toi.',"L'eau… reprend… ce qu'elle a donné.",'Le feu… ne meurt… que dans les cendres.','Pardonnez-moi… j\'ai trop prié… à genoux.','Tu as brisé… le dernier reflet… du labyrinthe.','Qu\'une seule rose… tombe… sur ma tombe.','Rends-moi… mon visage… étranger.','Le ciel… est plus bas… que je ne croyais.','Arrêt de la procédure… erreur… irrémédiable.',"Enfin… la lumière… me rend… ce que j'ai volé.",'Les fils sont coupés… la pièce est finie.','Mon temps… est écoulé. Le tien… aussi.','Réparez la réalité… si vous en êtes capables.','Cendre je fus… cendre… je redeviens.',"Un empire s'éteint… un autre… s'éveille.",'Quel est… le vrai… reflet ?','Oublie-moi… comme les autres… l\'ont fait.','Mon sang… coulera… jusqu\'à toi.','Je tombe… enfin… vers la lumière.','J\'ai tout vu… et je ne verrai plus… rien.','Premier… et dernier… tu seras… mon héritier.'];

/* répliques de rupture de phase (une par boss, jouées par la cinématique « phase ») */
const BPL=['Le bois se fend — la sève brûle.','L\'eau bout autour de ses tentacules.','La lave remonte dans ses veines de fer.','Les vitraux éclatent. Il prie plus fort.','Le labyrinthe se replie sur lui-même.','Les épines fleurissent — et se retournent.','Le sable tourbillonne autour du masque vide.','Le ciel s\'ouvre. La lance s\'allume.','Les engrenages hurlent. Nouveau programme.','La lumière reflue vers sa gueule.','Les fils se tendent. La pièce change d\'acte.','Les aiguilles s\'affolent. Il accélère.','La faille s\'élargit derrière lui.','La cendre se soulève en tempête.','Les braises s\'embrasent sous ses ailes.','Le miroir se fêle — il en sort un autre.','Les tombes s\'ouvrent. Il se souvient.','Le sang monte. Le trône pulse.','Les plumes noires se dressent.','Le silence se charge d\'échos.','Le Fil se replie. Il n\'a plus rien à perdre.'];

/* signature de l'explosion, propre à chaque boss (s'ajoute au type d'éclatement de base) */
const SIGD=[
/*0*/(c,te,bb,ps,g,f)=>{for(let i=0;i<36;i++){const a=i*.7+te*3,r=1+i*.12;GL('#8fe36a',Math.cos(a)*r,2+te*2+i*.1,BKZ+Math.sin(a)*r,.5,f)}const q=sm((te-.8)/2);prism3(0,0,BKZ,.35,.05,2.4*q,[100,70,40],6);sphere3(0,2.5*q,BKZ,.9*sm((te-1.4)/1.2),[60,160,70],0,6)},
/*1*/(c,te,bb,ps,g,f)=>{for(let k=0;k<3;k++){const q=te-k*.35;if(q>0&&q<2.6)RG(0,BKZ,q*9,.9,[130,210,255],.7)}for(let i=0;i<8;i++){const a=i*.785,h=lp(7,0,sm(te/1.6));limb3([Math.cos(a)*1.4,0,BKZ+Math.sin(a)*1.4],[Math.cos(a)*(2+te*1.5),h,BKZ+Math.sin(a)*(2+te*1.5)],.5,.2,[40,120,150],5)}},
/*2*/(c,te,bb,ps,g,f)=>{for(let i=0;i<24;i++){const v=3+srd(i,1)*7,a=srd(i,2)*6.28,y=v*te*.9-5*te*te*.81;if(y>0)GL('#ff8a1a',Math.cos(a)*te*2.7,y,BKZ+Math.sin(a)*te*2.7,.8,f+.2)}GL('#ff5a10',0,.2,BKZ,lp(0,12,sm(te)),.5*(1-sm((te-2)/2)))},
/*3*/(c,te,bb,ps,g,f)=>{const cs=['#ff6a8a','#6ac8ff','#ffe06a','#8aff8a','#c88aff','#ffa86a'];for(let i=0;i<6;i++)BM(cs[i],Math.cos(i*1.05)*2.4,BKZ+Math.sin(i*1.05)*2.4,1.1,16*sm(te/.6)*(1-sm((te-2)/1.6)),.55);prism3(0,Math.max(0,7.7-te*te*2.2),BKZ,.9,.1,1.8,[217,180,90],5,.2)},
/*4*/(c,te,bb,ps,g,f)=>{for(let i=0;i<14;i++){const p=g(i,1),a=te*4+i;limb3(p,[p[0]+Math.cos(a)*.9,p[1]+.5,p[2]+Math.sin(a)*.9],.14,.01,[235,225,205],4)}for(let i=14;i<30;i++){const p=g(i,2),a=te*(3+srd(i,1)*4)+i;pf([p,[p[0]+Math.cos(a)*.6,p[1]+Math.sin(a)*.6,p[2]],[p[0],p[1]+.4,p[2]+Math.cos(a)*.5]],[200,150,255],.6)}},
/*5*/(c,te,bb,ps,g,f)=>{for(let i=0;i<16;i++){const a=i*.39;prism3(Math.cos(a)*3.5,0,BKZ+Math.sin(a)*3.5,.2,0,2*(1-sm(te/1.6)),[60,120,50],4)}for(let i=0;i<30;i++){const p=g(i,-.4);GL('#ff5a9a',p[0]*.8,Math.max(.1,p[1]+2-te*1.2),BKZ+(p[2]-BKZ)*.8,.5,f)}},
/*6*/(c,te,bb,ps,g,f)=>{box3(0,Math.max(.2,7.3-te*te*3),BKZ+1.2,1.3,1.6,.3,[230,200,130],.3);for(let i=0;i<40;i++){const a=i*.5+te*4,h=i/40*11*sm(te/1.2);GL('#e8c880',Math.cos(a)*(1+h*.12),h,BKZ+Math.sin(a)*(1+h*.12),.6,f+.15)}},
/*7*/(c,te,bb,ps,g,f)=>{for(let i=0;i<12;i++){const p=g(i,3);box3(p[0],p[1],p[2],.7,.9,.2,[190,205,230],.1)}const sy=Math.max(0,8-te*te*6);limb3([2,sy+3,BKZ],[2,sy,BKZ],.08,.04,[220,230,255],4,.3);BM('#ffffff',0,BKZ,.7,18*sm(te/.5)*(1-sm((te-2)/1.5)),.5)},
/*8*/(c,te,bb,ps,g,f)=>{for(let i=0;i<9;i++){const p=g(i,3.4);prism3(p[0],p[1],p[2],.5,.5,.16,[217,180,90],10,.3)}for(let i=0;i<40;i++){const a=srd(i,1)*6.28,v=2+srd(i,2)*6,y=v*te-4*te*te;if(y>-.2)GL('#ffe08a',Math.cos(a)*te*v*.7,Math.max(.1,3+y),BKZ+Math.sin(a)*te*v*.7,.28,f)}},
/*9*/(c,te,bb,ps,g,f)=>{for(let i=0;i<50;i++){const a=i*.37,b=i*1.1,r=te*(3+srd(i,1)*9);GL('#fff6d0',Math.cos(a)*Math.cos(b)*r,3.6+Math.sin(b)*r,BKZ+Math.sin(a)*Math.cos(b)*r,.5,f)}GL('#ffffff',0,3.6,BKZ,lp(0,22,sm(te/.4))*(1-sm((te-.3)/1.4)),.8)},
/*10*/(c,te,bb,ps,g,f)=>{for(let s=-3;s<=3;s++){const y=Math.max(0,12-te*te*5-Math.abs(s));limb3([s*1.1,22,BKZ],[s*1.1,y+3,BKZ],.03,.03,[235,235,245],3);if(te>.2)box3(s*1.1+Math.sin(te*3+s)*.2,Math.max(.1,y),BKZ,.5,1.1,.2,[200,160,120],.1)}for(const s of[-1,1])box3(s*(8-sm(te/1.8)*5),0,BKZ+3,3,12,.5,[132,28,44],.1)},
/*11*/(c,te,bb,ps,g,f)=>{const rw=te<.8;for(let i=0;i<32;i++){const a=i*.196,r=rw?lp(10,.5,te/.8):lp(.5,9,sm((te-.8)/1.6));GL('#ffe9a0',Math.cos(a)*r,3.6+Math.sin(a)*r,BKZ+.2,.5,rw?.9:f)}const h=Math.max(0,5-te*te*3);limb3([0,h+2,BKZ],[1.4,h,BKZ],.1,.06,[255,230,150],4,1)},
/*12*/(c,te,bb,ps,g,f)=>{const o=1-sm(te/2.4);BM('#ffffff',0,BKZ,1.2*o+.05,16*o,.9*o+.05);for(let i=0;i<18;i++){const a=i*.35,r=lp(8,0,sm(te/2.4))+srd(i,1)*2;box3(Math.cos(a)*r,srd(i,2)*3,BKZ+Math.sin(a)*r,.9,.2,.9,[90,100,140],.3)}},
/*13*/(c,te,bb,ps,g,f)=>{const q=sm(te/1.6),h=8*q;prism3(0,0,BKZ,lp(1.5,4,q),lp(.6,1.4,q),h,[80,80,86],9);GL('#a8a8a8',0,h,BKZ,lp(3,12,sm(te/2)),.5*(1-sm((te-1.5)/2)));for(let i=0;i<30;i++){const ph=(te*.4+srd(i,1))%1;GL('#707070',(srd(i,2)-.5)*14,9-ph*9,BKZ+(srd(i,3)-.5)*8,.5,.6*f+.1)}},
/*14*/(c,te,bb,ps,g,f)=>{BM('#ff8a2a',0,BKZ,3.2*(1-sm((te-1.4)/1.4)),26*sm(te/.4),.7*(1-sm((te-1.6)/1.2)));for(let i=0;i<30;i++){const p=g(i,-2);GL('#ffd24a',p[0],Math.max(.2,p[1]),p[2],.3,f)}RG(0,BKZ,te*10,1.2,[255,200,90],.8)},
/*15*/(c,te,bb,ps,g,f)=>{for(let i=0;i<20;i++){const p=g(i,2),a=te*(2+srd(i,1)*3)+i,s=.5+srd(i,2)*.9;pf([p,[p[0]+Math.cos(a)*s,p[1]+Math.sin(a)*s,p[2]],[p[0]-.3*s,p[1]+Math.cos(a)*.6*s,p[2]+Math.sin(a)*s]],i%2?[230,244,255]:[130,170,220],.5)}GL('#cfe8ff',0,4,BKZ,lp(2,16,sm(te/.6)),.5*f)},
/*16*/(c,te,bb,ps,g,f)=>{for(let k=0;k<12;k++){const a=k*.5236+te*.5;GL('#ffe9a0',Math.cos(a)*3.2,6.4+Math.sin(a)*3.2,BKZ,.6,f)}for(let i=0;i<24;i++){const ph=(te*.35+srd(i,1))%1;GL('#bfffd0',(srd(i,2)-.5)*10,ph*12,BKZ+(srd(i,3)-.5)*6,.6,.8*Math.sin(ph*3.14))}},
/*17*/(c,te,bb,ps,g,f)=>{for(let i=0;i<36;i++){const v=4+srd(i,1)*6,a=srd(i,2)*6.28,y=v*te-5*te*te,r=te*srd(i,3)*3;if(y>0)GL('#c8283c',Math.cos(a)*r,y,BKZ+Math.sin(a)*r,.6,.9*f+.1)}for(let k=0;k<5;k++)prism3(-1+k*.5,Math.max(.1,7-te*te*4),BKZ,.15,0,1.2,[208,42,58],4,.2);RG(0,BKZ,te*8,1,[200,30,50],.5)},
/*18*/(c,te,bb,ps,g,f)=>{for(let i=0;i<30;i++){const p=g(i,-.7),a=te*3+i;pf([p,[p[0]+Math.cos(a)*.5,p[1]-.1,p[2]+Math.sin(a)*.5],[p[0]+.1,p[1]-.6,p[2]]],i%2?[240,240,250]:[30,26,44],.2)}const hy=Math.max(.3,5-te*te*3);for(let k=0;k<16;k++){const a=k*.3927;box3(Math.cos(a)*1.4+te*1.2,hy+Math.sin(a)*(hy>.4?1.4:.2),BKZ,.28,.28,.28,[255,233,160],1)}},
/*19*/(c,te,bb,ps,g,f)=>{for(let i=0;i<24;i++){const a=i*.8,r=4+srd(i,1)*8,cl=1-sm((te-.2-i*.05)/.5);GL('#ffffff',Math.cos(a)*r,1+srd(i,2)*9,BKZ+Math.sin(a)*r*.5,.4*cl+.01,.8*cl)}for(let i=0;i<10;i++){const p=g(i,-.5),a=te*2+i;pf([p,[p[0]+.7,p[1]+Math.sin(a)*.2,p[2]],[p[0]+.7,p[1]-.9,p[2]],[p[0],p[1]-.9,p[2]]],[245,245,255],.5)}},
/*20*/(c,te,bb,ps,g,f)=>{for(let i=0;i<21;i++){const q=te-i*.07;if(q>0&&q<3)RG(0,BKZ,q*9,.6,DUN[i][2]=='#000000'?[255,255,255]:rgb(DUN[i][2]),.9)}GL('#ffffff',0,3.6,BKZ,lp(0,30,sm(te/.8)),.6*(1-sm((te-.6)/2)))}
];
