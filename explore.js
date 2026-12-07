/* ===================== v71 : exploration vivante =====================
   Événements de salle (embuscade, effondrement, rencontres), murs secrets,
   salles de repos (feu, forge, personnage), énigmes temporelles (faille qui
   restaure le passé) et événements uniques. Tout est enregistré dans S.ex,
   la sauvegarde existante ; aucun système parallèle. */
const EXDEF=()=>({ev:{},rd:{},sec:{},boss:{},tpz:{},camp:{},up:{},uniq:{},frag:[],rest:0});
const EX_UNIQ_W={ik:4000,k:'Lame de l\'Écho',cat:'w',n:'Lame de l\'Écho',r:6,vi:4,st:{dmg:46,crit:8},q:1};
const EX_UNIQ_R={ik:4100,k:'Talisman',cat:'r',n:'Éclat du Veilleur',r:6,vi:2,st:{hp:70,crit:7},q:1};
function exInit(){S.ex=Object.assign(EXDEF(),S.ex||{});for(const k of['ev','rd','sec','boss','tpz','camp','up','uniq'])S.ex[k]=S.ex[k]||{};S.ex.frag=S.ex.frag||[]}
function exH(a,b,c){let h=(a*374761393+b*668265263+((c||0)|0)*1442695041)>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h^(h>>>16))>>>0}
function exKey(){return G.d+'_'+G.r}
function exOwned(ik){return S.inv.some(x=>x.ik==ik)}

/* ---------- entrée de salle : tirage des contenus ---------- */
function exEnter(o,d,r){
 o.ex=null;
 if(r!==0&&r!==2&&r!==4)return;
 const key=d+'_'+r;
 /* mur secret : un par donjon, salle tirée au sort, jamais évident */
 const sr=(exH(d,31,1)%2)?0:2;
 if(r===sr&&S.ex.sec[d]&&!S.ex.boss[d]){
  o.wall={x:64,y:140+exH(d,sr,5)%300,w:58,h:84,hp:3,broken:1,illus:0,t:0};
  o.port={x:o.wall.x+34,y:o.wall.y,t:0};
 }else if(!S.ex.sec[d]&&r===sr&&exH(d,sr,9)%100<52){
  const wy=140+exH(d,sr,5)%300;
  o.wall={x:64,y:wy,w:58,h:84,hp:3,broken:0,illus:exH(d,sr,3)%100<26,t:0};
 }
 /* faille temporelle : répare une ruine, un pont, un mécanisme */
 if((r===0||r===2||r===4)&&d>=2){
  const done=!!S.ex.tpz[key];
  if(done||exH(d,r,13)%100<40){
   const ang=(exH(d,r,17)%628)/100, cx=200, cy=120+exH(d,r,19)%170;
   o.tz={cx,cy,r:82,ang,done,kind:['bridge','ruin','mech'][exH(d,r,23)%3],t:0};
   o.tch={x:cx,y:cy,open:0};
  }
 }
 /* événement aléatoire : au plus un par donjon, jamais au tutoriel */
 if((r===0||r===2)&&d>=1&&!S.ex.rd[d]&&exH(d,r,29)%100<34){
  const roll=exH(d,r,37)%100;
  if(roll<34)exAmbush(o,d,r);
  else if(roll<62)exCollapse(o,d,r);
  else{
   const sp=exH(d,r,41)%4;
   if(sp===0)exNpc(o,d,r);
   else if(sp===1)exRareChest(o,d,r);
   else if(sp===2)exElite(o,d,r);
   else exFragment(o,d,r);
  }
  S.ex.rd[d]=1;Save.write(S);
 }
}
function exBan(s,sub,col){G.exBan={t:0,s,sub,col:col||'#e8c872'};A.fx('bwind')}
function exAmbush(o,d,r){const n=3+Math.min(2,d>>2);
 o.e.length=0;for(let k=0;k<n;k++){const e=mk(d,(k%2)?'s':'c');e.x=R(70,330);e.y=R(140,470);e.st='spawn';e.stT=R(0,.5);o.e.push(e)}
 G.ex={kind:'ambush',d,r,wave:0,locked:1,t:0,spawned:n,next:3.6};
 exBan('EMBUSCADE','Des portails s\'ouvrent : la porte se verrouille.');
}
function exCollapse(o,d,r){G.ex={kind:'collapse',d,r,t:0,next:1.2,dur:15,rocks:[],dust:[]};
 exBan('EFFONDREMENT','Le plafond cède. Reste en mouvement.');
}
function exNpc(o,d,r){o.npc={x:330,y:220,t:0,kind:'sibylle',d};G.ex={kind:'special',sub:'npc',d,r,t:0};
 exBan('UNE SILHOUETTE','Quelqu\'un t\'attend dans l\'ombre.');
}
function exRareChest(o,d,r){o.rch={x:110,y:170,open:0,t:0,r:d};G.ex={kind:'special',sub:'chest',d,r,t:0};
 exBan('COFFRE ANCIEN','Un coffre scellé repose dans la poussière.');
}
function exElite(o,d,r){const e=mkK(d,'pr');e.hp=e.m=Math.round(e.m*2.8);e.elite=1;e.x=260;e.y=200;e.cd=1.4;
 o.e.push(e);G.ex={kind:'special',sub:'elite',d,r,t:0,ref:e};
 exBan('GARDE D\'ÉLITE','Une créature blindée barre la salle.');
}
function exFragment(o,d,r){o.frag={x:120,y:120,t:0,taken:0};G.ex={kind:'special',sub:'frag',d,r,t:0};
 exBan('FRAGMENT TEMPOREL','Un éclat du Fil flotte dans la salle.');
}

/* ---------- mise à jour ---------- */
function exUpd(dt){
 const o=G.room;if(!o)return;
 exCampSpot(o);
 const e=G.ex;
 if(G.exBan){G.exBan.t+=dt;if(G.exBan.t>3.4)G.exBan=null}
 if(e){
  e.t+=dt;
  if(e.kind==='ambush'){
   const alive=o.e.filter(q=>!q.dead).length;
   if(e.wave===0&&alive===0){e.wave=1;e.t=0;const n=2+Math.min(2,G.d>>3);for(let k=0;k<n;k++){const q=mk(G.d,k%2?'s':'c');q.x=R(60,340);q.y=R(120,470);q.st='spawn';q.stT=0;o.e.push(q)}G.an={t:0,s:'Vague 2'};exBan('SECONDE VAGUE','Les portails crachent encore.');A.fx('summon')}
   if(e.wave===1&&alive===0&&e.t>.6&&!e.done){e.done=1;e.locked=0;S.ex.ev[e.d+'_'+e.r]=1;Save.write(S);
    const gp=giveGold(70+G.d*22)+gain(18+G.d*4);G.dn.push({x:200,y:210,s:'+'+fmt(gp)+' ●',t:0,big:1});addC('heal',2);G.an={t:0,s:'Embuscade repoussée !'};A.fx('door');G.fl=.18;
    for(let k=0;k<40;k++){const a=R(0,6.28),s=R(50,220);G.pt.push({x:200,y:250,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.5,1),c:k%2?'#ffd24a':'#fff'})}}
  }
  else if(e.kind==='collapse'){
   e.next-=dt;
   if(e.next<=0&&e.t<e.dur){e.next=R(.7,1.1);const spot=Math.random()<.55?[G.p.x+R(-70,70),G.p.y+R(-70,70)]:[R(60,340),R(110,500)];e.rocks.push({x:cl(spot[0],40,360),y:cl(spot[1],70,560),t:0,hit:0});A.fx('mgrowl');G.sh=Math.max(G.sh,2)}
   for(let i=e.rocks.length-1;i>=0;i--){const r=e.rocks[i];r.t+=dt;
    if(!r.hit&&r.t>=.72){r.hit=1;G.sh=Math.max(G.sh,7);A.fx('boom');for(let k=0;k<12;k++){const a=R(0,6.28),s=R(30,150);G.pt.push({x:r.x,y:r.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.3,.7),c:'#b9a48a'})}
     if(Math.hypot(G.p.x-r.x,G.p.y-r.y)<34)hurt(10+G.d*2,{k:'trap'})}
    if(r.t>1.5)e.rocks.splice(i,1)}
   if(e.t>e.dur&&!e.done){e.done=1;const gp=giveGold(55+G.d*16);gain(14+G.d*3);G.dn.push({x:200,y:210,s:'+'+fmt(gp)+' ●',t:0,big:1});G.an={t:0,s:'La salle se calme'};addC('heal',1);S.ex.ev[e.d+'_'+e.r]=1;Save.write(S)}
  }
  else if(e.kind==='special'){
   if(o.npc)o.npc.t+=dt;
   if(o.rch)o.rch.t+=dt;
   if(o.frag){o.frag.t+=dt}
  }
 }
 if(o.tz){o.tz.t+=dt}
 if(G.rew){G.rew.t+=dt;if(G.rew.t>.55&&!G.rew.applied){G.rew.applied=1;if(o.tz){o.tz.done=1;S.ex.tpz[exKey()]=1;Save.write(S);G.fl=Math.max(G.fl,.5);G.ts=Math.max(G.ts,.3);A.fx('solve')}}if(G.rew.t>1.5)G.rew=null}
 /* barrage de la faille : on ne traverse qu'une fois le passé réparé */
 if(o.tz&&!o.tz.done){const dx=G.p.x-o.tz.cx,dy=G.p.y-o.tz.cy,dd=Math.hypot(dx,dy);if(dd<o.tz.r+8){const a=dd<1?1.5708:Math.atan2(dy,dx);G.p.x=o.tz.cx+Math.cos(a)*(o.tz.r+8);G.p.y=o.tz.cy+Math.sin(a)*(o.tz.r+8)}}
 /* porte verrouillée pendant l'embuscade */
 G.exLock=!!(G.ex&&G.ex.locked);
 /* le feu de camp apparaît une fois la salle nettoyée */
 exCampSpot(o);
 /* boss secret : attaques supplémentaires */
 const b=o.bs;
 if(G.secBoss&&b&&b.hp>0){G.secT=(G.secT||0)+dt;if(G.secT>4.6){G.secT=0;pr('ring',10,b,G.p);G.an={t:0,s:'Écho du Néant'};A.fx('roar')}}
 if(G.secDone&&G.r===7&&o.port){o.port.t+=dt}
}
/* feu de camp : un par donjon, seulement dans une salle de combat nettoyée */
function exCampSpot(o){
 if(!o||G.r>2||G.r<0||G.r===1)return;
 const d=G.d;if(S.ex.camp[d])return;
 if(o.e.some(q=>!q.dead)||o.bs)return;
 if(exH(d,53,2)%100>=42)return;
 if(!o.camp)o.camp={x:340,y:90,t:0};
}
function exRewind(){const o=G.room;if(!o.tz||o.tz.done||G.rew)return;
 G.rew={t:0,applied:0};A.fx('solve');A.fx('status');hSet(G.p.h,'interact');G.sh=Math.max(G.sh,5);
 for(let k=0;k<46;k++){const a=R(0,6.28),rr=R(30,140);G.pt.push({x:o.tz.cx+Math.cos(a)*rr,y:o.tz.cy+Math.sin(a)*rr,vx:-Math.cos(a)*R(40,140),vy:-Math.sin(a)*R(40,140),l:R(.6,1.2),c:k%2?'#ffe08a':'#fff6d0'})}
 G.exBan={t:0,s:'LE FIL SE DÉROULE',sub:'Tu remontes le passé de cette salle.',col:'#ffd24a'}}

/* ---------- interactions (touche E) ---------- */
function exNear(){
 const o=G.room,p=G.p;if(!o)return null;
 if(G.r===6)return exRestNear();
 if(G.r===7)return(G.secDone&&o.port&&Math.hypot(p.x-o.port.x,p.y-o.port.y)<70)?'Traverser le portail':'';
 if(o.camp&&Math.hypot(p.x-o.camp.x,p.y-o.camp.y)<62)return'Se reposer au feu de camp';
 if(o.tz&&!o.tz.done&&Math.hypot(p.x-o.tz.cx,p.y-o.tz.cy)<o.tz.r+66)return'Remonter le fil du temps';
 if(o.tz&&o.tz.done&&o.tch&&!o.tch.open&&Math.hypot(p.x-o.tch.x,p.y-o.tch.y)<58)return'Ouvrir le coffre';
 if(o.wall&&!o.wall.broken&&Math.hypot(p.x-o.wall.x,p.y-o.wall.y)<70)return'Frapper le mur fissuré';
 if(o.wall&&o.wall.broken&&o.port&&Math.hypot(p.x-o.port.x,p.y-o.port.y)<62)return'Entrer dans la chambre secrète';
 if(o.npc&&Math.hypot(p.x-o.npc.x,p.y-o.npc.y)<66)return'Parler à la silhouette';
 if(o.rch&&!o.rch.open&&Math.hypot(p.x-o.rch.x,p.y-o.rch.y)<58)return'Ouvrir le coffre ancien';
 if(o.frag&&!o.frag.taken&&Math.hypot(p.x-o.frag.x,p.y-o.frag.y)<56)return'Prendre le fragment';
 return'';
}
function exUse(){
 const o=G.room;if(!o)return false;
 if(G.r===6)return exRestUse();
 if(G.r===7){if(G.secDone&&o.port&&Math.hypot(G.p.x-o.port.x,G.p.y-o.port.y)<70){exLeave();return true}return false}
 if(o.camp&&Math.hypot(G.p.x-o.camp.x,G.p.y-o.camp.y)<62){exRest();return true}
 if(o.tz&&!o.tz.done&&Math.hypot(G.p.x-o.tz.cx,G.p.y-o.tz.cy)<o.tz.r+66){exRewind();return true}
 if(o.tz&&o.tz.done&&o.tch&&!o.tch.open&&Math.hypot(G.p.x-o.tch.x,G.p.y-o.tch.y)<58){exTimeChest();return true}
 if(o.wall&&!o.wall.broken&&Math.hypot(G.p.x-o.wall.x,G.p.y-o.wall.y)<70){exWallHint();return true}
 if(o.wall&&o.wall.broken&&o.port&&Math.hypot(G.p.x-o.port.x,G.p.y-o.port.y)<62){exSecret();return true}
 if(o.npc&&Math.hypot(G.p.x-o.npc.x,G.p.y-o.npc.y)<66){exTalkNpc();return true}
 if(o.rch&&!o.rch.open&&Math.hypot(G.p.x-o.rch.x,G.p.y-o.rch.y)<58){exRareOpen();return true}
 if(o.frag&&!o.frag.taken&&Math.hypot(G.p.x-o.frag.x,G.p.y-o.frag.y)<56){exTakeFrag();return true}
 return false;
}
function exWallHint(){const o=G.room;G.an={t:0,s:o.wall.illus?'Le mur ondule… frappe-le.':'Le mur sonne creux. Frappe-le.'};A.fx('hit')}
function exStrike(p,rg){const o=G.room;if(!o||!o.wall||o.wall.broken)return;
 const dx=o.wall.x-p.x,dy=o.wall.y-p.y,l=Math.hypot(dx,dy)||1;if(l<rg+38&&((dx*p.fx+dy*p.fy)/l>.05||l<40))exWallHit();
}
function exWallHit(){const o=G.room,w=o.wall;if(!w||w.broken)return;
 w.hp--;w.t=G.t;G.sh=Math.max(G.sh,4);A.fx('hit');for(let k=0;k<10;k++){const a=R(0,6.28),s=R(40,150);G.pt.push({x:w.x+R(-10,10),y:w.y+R(-24,24),vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.3,.7),c:'#b9a48a'})}
 if(w.hp<=0){w.broken=1;S.ex.sec[G.d]=1;Save.write(S);G.ts=Math.max(G.ts,.25);G.fl=Math.max(G.fl,.25);A.fx('boom');o.port={x:w.x+34,y:w.y,t:0};
  for(let k=0;k<50;k++){const a=R(0,6.28),s=R(60,240);G.pt.push({x:w.x,y:w.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.5,1.2),c:k%3?'#8a7a68':'#ffe0a0'})}
  exBan('PASSAGE OUVERT','Un escalier oublié descend dans le noir.')}
}
function exTakeFrag(){const o=G.room;o.frag.taken=1;S.ex.frag.push(G.d);Save.write(S);gain(12+G.d*2);G.an={t:0,s:'Fragment temporel '+(S.ex.frag.length)+' collecté'};
 for(let k=0;k<30;k++){const a=R(0,6.28),s=R(40,180);G.pt.push({x:o.frag.x,y:o.frag.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.4,.9),c:k%2?'#9fe8ff':'#fff'})}A.fx('lvl')}
function exRareOpen(){const o=G.room;o.rch.open=1;o.rch.t0=G.t;A.fx('chest');
 const tier=Math.min(5,(G.d>>2)+2),it=genEquip(G.d,tier+1),gp=giveGold(90+G.d*25);gain(20+G.d*3);addC('heal',2);
 G.fx={t:0,col:'#ffd24a',D:4.4,L:[{t:'Coffre ancien',c:'#ffd24a'},{t:'+'+fmt(gp)+' pièces',c:'#ffd24a'},{t:it.n,c:RC[it.r]},{t:RAR[it.r]+' · '+stStr(it),c:RC[it.r]},{t:'Potion de soin x2',c:'#f88'}]};
 for(let k=0;k<50;k++){const a=R(0,6.28),s=R(40,200);G.pt.push({x:o.rch.x,y:o.rch.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.5,1.3),c:k%3?'#ffd24a':'#fff'})}}
function exTalkNpc(){const d=G.d,o=G.room;
 UI.say([LORE.d[d][2],'« Les murs se souviennent de toi, voyageur. Ce que tu casses ici, une autre timeline le porte. »','« Prends ceci, et regarde mieux les fissures : toutes ne sont pas des blessures. »'],()=>{
  if(!o.npc.gave){o.npc.gave=1;addC('vig',1);const gp=giveGold(60+d*14);gain(14);G.dn.push({x:200,y:200,s:'+'+fmt(gp)+' ●',t:0,big:1});G.an={t:0,s:'Élixir de vigueur obtenu'};Save.write(S)}})}
function exTimeChest(){const o=G.room;o.tch.open=1;A.fx('chest');
 const tier=Math.min(5,(G.d>>2)+2),it=genEquip(G.d,tier),gp=giveGold(80+G.d*20);gain(18);
 G.fx={t:0,col:'#9fe8ff',D:4.2,L:[{t:'Coffre du passé',c:'#9fe8ff'},{t:'+'+fmt(gp)+' pièces',c:'#ffd24a'},{t:it.n,c:RC[it.r]},{t:RAR[it.r]+' · '+stStr(it),c:RC[it.r]}]};
 for(let k=0;k<44;k++){const a=R(0,6.28),s=R(40,190);G.pt.push({x:o.tch.x,y:o.tch.y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.5,1.2),c:k%2?'#9fe8ff':'#fff'})}}

/* butin d'élite */
function exKill(e){
 if(!e||!e.elite||e.gift)return;e.gift=1;
 const it=genEquip(G.d,4),gp=giveGold(120+G.d*20);gain(26+G.d*4);addC('heal',1);Save.write(S);
 G.fx={t:0,col:'#8ab4ff',D:4.6,L:[{t:'Garde d\'élite vaincu',c:'#8ab4ff'},{t:'+'+fmt(gp)+' pièces',c:'#ffd24a'},{t:it.n,c:RC[it.r]},{t:RAR[it.r]+' · '+stStr(it),c:RC[it.r]},{t:'Potion de soin',c:'#f88'}]};
 G.an={t:0,s:'Butin rare'};for(let k=0;k<40;k++){const a=R(0,6.28),sp=R(50,220);G.pt.push({x:e.x,y:e.y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,l:R(.4,1),c:k%2?'#8ab4ff':'#fff'})}}

/* ---------- salle secrète ---------- */
function exSecret(){const o=G.room;if(!o.port)return;
 G.retR=G.r;G.retD=G.d;G.retRoom=G.room;G.secBoss=1;G.secT=0;G.secDone=0;
 startRoom(7);A.fx('bwind');G.fl=.3;
 exBan(S.ex.uniq.echo?'CHAMBRE D\'ÉCHO':'CHAMBRE OUBLIÉE','Le temps y respire à contretemps.');}
/* v76 : on revient dans la salle *telle qu'on l'a laissée* (mobs déjà tués compris),
   au lieu de la reconstruire et de devoir la refaire. */
function exLeave(){const r=G.retR==null?0:G.retR;G.secBoss=0;G.secDone=0;G.secT=0;
 const keep=(G.retRoom&&G.retR===r&&(G.retD==null||G.retD===G.d))?G.retRoom:null;G.retRoom=null;
 startRoom(r,keep);A.fx('door')}

function exSecBuild(o,d){
 const b=build(d,5).bs;b.m=b.hp=Math.round(b.hp*1.9);b.N=2;b.col=mx('#d6b06a',.55);b.x=200;b.y=150;b.cd=1.4;
 o.bs=b;o.port={x:200,y:80,t:0};G.secName=S.ex.uniq.echo?'L\'Écho de toi-même':'Le Gardien de la Chambre';
}
function exSecWin(){
 const d=G.d,o=G.room;G.secBoss=0;G.secDone=1;S.ex.boss[d]=1;
 const first=!S.ex.uniq.echo;if(first)S.ex.uniq.echo=1;
 const gp=giveGold(240+d*40);gain(60+d*10);addC('heal',3);
 let it=null;
 if(first&&!exOwned(4000)){it=JSON.parse(JSON.stringify(EX_UNIQ_W));it.id=S.nid++;S.inv.push(it)}
 else if(!exOwned(4100)){it=JSON.parse(JSON.stringify(EX_UNIQ_R));it.id=S.nid++;S.inv.push(it)}
 else{it=genEquip(d,5)}
 Save.write(S);
 G.fx={t:0,col:'#d6b06a',D:6.2,L:[{t:first?'La Chambre d\'Écho se tait':'Le Gardien tombe',c:'#d6b06a'},{t:'+'+fmt(gp)+' pièces',c:'#ffd24a'},...(it?[{t:it.n,c:'#ffd24a'},{t:it.r+' · '+stStr(it),c:'#ffd24a'}]:[]),{t:'Fragment de mémoire',c:'#9fd'},{q:LORE.d[d][1]}]};
 G.ep={t:0,s:first?'« Tu n\'es pas le premier à porter cette lame. Tu ne seras pas le dernier. »':'La chambre se referme derrière toi.'};
 for(let k=0;k<70;k++){const a=R(0,6.28),s=R(60,280);G.pt.push({x:200,y:200,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:R(.6,1.6),c:k%3?'#ffd24a':'#fff'})}
 G.an={t:0,s:first?'Arme unique : '+EX_UNIQ_W.n:'Butin rare'};A.fx('boss');G.ts=.5;G.fl=.6;o.bs=null;o.ch={x:200,y:330};G.bossDead=1;
}

/* ---------- salle de repos ---------- */
function exRestBuild(o,d){
 o.e.length=0;o.bs=null;o.rest={fire:{x:200,y:190},anvil:{x:320,y:330},npc:(!S.ex.uniq.veilleur&&d>=3)?{x:100,y:330,veilleur:1}:{x:100,y:330,veilleur:0},gate:{x:200,y:118}};
}
function exRest(){G.retR=G.r;G.retD=G.d;G.retRoom=G.room;S.ex.camp[G.d]=1;Save.write(S);startRoom(6);A.music(-1);A.fx('door');exBan('FEU DE CAMP','Un refuge hors du temps.',)}
function exRestNear(){const o=G.room,p=G.p;if(!o.rest)return'';
 if(Math.hypot(p.x-o.rest.fire.x,p.y-o.rest.fire.y)<66)return'Se reposer';
 if(Math.hypot(p.x-o.rest.anvil.x,p.y-o.rest.anvil.y)<62)return'Forger l\'équipement';
 if(Math.hypot(p.x-o.rest.npc.x,p.y-o.rest.npc.y)<62)return o.rest.npc.veilleur?'Écouter le Veilleur':'Parler';
 if(Math.hypot(p.x-o.rest.gate.x,p.y-o.rest.gate.y)<66)return'Repartir';
 return''}
function exRestUse(){const o=G.room,p=G.p,r=o.rest;if(!r)return false;
 if(Math.hypot(p.x-r.fire.x,p.y-r.fire.y)<66){if(!r.fire.used){r.fire.used=1;const p2=G.p;p2.hp=maxHp();p2.en=100;addC('heal',2);gain(8+G.d*2);S.ex.rest=(S.ex.rest||0)+1;Save.write(S);
   G.fx={t:0,col:'#ffb070',D:4.4,L:[{t:'Tu souffles près du feu',c:'#ffb070'},{t:'PV et énergie restaurés',c:'#f1e6c8'},{t:'Potion de soin x2',c:'#f88'},{t:'+'+fmt(giveGold(25+G.d*6))+' pièces',c:'#ffd24a'}]};A.fx('heal');for(let k=0;k<30;k++){const a=R(0,6.28);G.pt.push({x:r.fire.x,y:r.fire.y,vx:Math.cos(a)*R(20,70),vy:Math.sin(a)*R(20,70),l:R(.5,1.2),c:'#ffb070'})}}
  else G.an={t:0,s:'Tu as déjà soufflé ici.'};return true}
 if(Math.hypot(p.x-r.anvil.x,p.y-r.anvil.y)<62){exForge();return true}
 if(Math.hypot(p.x-r.npc.x,p.y-r.npc.y)<62){if(r.npc.veilleur)exVeilleur();else exRestTalk();return true}
 if(Math.hypot(p.x-r.gate.x,p.y-r.gate.y)<66){exLeave();return true}
 return false}
function exRestTalk(){UI.say(['« Ici, le Fil s\'amincit. On entend les autres versions de soi. »','« Un conseil : les murs fissurés de ce donjon ne sont pas tous naturels. »'],null)}
function exForge(){
 const d=document.getElementById('dlg');d.hidden=false;if(G)G.paused=true;d.onclick=null;
 const items=[S.eq.w,S.eq.a].map(IT).filter(Boolean);
 const lvl=it=>S.ex.up[it.id]||0;
 const row=it=>{const n=lvl(it),cost=160*(n+1),max=n>=3,st=it.cat=='w'?'dmg':'def';
  return '<div class=exrow><b>'+it.n+'</b><small>'+(it.cat=='w'?'Dégâts':'Défense')+' +'+(it.st[st]||0)+' · palier '+n+'/3</small><button data-up="'+it.id+'" '+(max?'disabled':'')+'>'+(max?'Au maximum':'Améliorer · '+cost+' ●')+'</button></div>'};
 const sh=()=>{d.innerHTML='<div class="box exf"><h3>Forge du refuge</h3><p class=meta>L\'enclume répare ce que le temps a usé. Trois paliers par pièce.</p>'+items.map(row).join('')+'<p class=meta>● '+fmt(S.gold||0)+' pièces</p><button id=fx>Fermer</button></div>';
  d.querySelectorAll('[data-up]').forEach(b=>b.onclick=e=>{e.stopPropagation();const it=IT(+b.dataset.up);if(!it)return;const n=lvl(it),cost=160*(n+1);
   if(n>=3)return;if((S.gold||0)<cost){G.an=null;b.textContent='Il manque '+(cost-(S.gold||0))+' ●';return}
   giveGold(-cost);const st=it.cat=='w'?'dmg':'def';it.st[st]=(it.st[st]||0)+Math.max(4,Math.round(6+it.r*2));S.ex.up[it.id]=n+1;Save.write(S);A.fx('hitbig');sh()});
  document.getElementById('fx').onclick=e=>{e.stopPropagation();d.hidden=true;d.onclick=null;if(G)G.paused=false}};
 sh()}
function exVeilleur(){
 const d=document.getElementById('dlg');d.hidden=false;if(G)G.paused=true;d.onclick=null;
 const give=()=>{if(!S.ex.uniq.veilleur){S.ex.uniq.veilleur=1;S.ex.uniq.choice='suivi';let it=null;
   if(!exOwned(4100)){it=JSON.parse(JSON.stringify(EX_UNIQ_R));it.id=S.nid++;S.inv.push(it)}
   Save.write(S);A.fx('lvl');G.fx={t:0,col:'#ffe08a',D:5,L:[{t:'Le Veilleur te confie un éclat',c:'#ffe08a'},...(it?[{t:it.n,c:'#ffd24a'},{t:'Relique unique · '+stStr(it),c:'#ffd24a'}]:[{t:'+'+fmt(giveGold(300))+' pièces',c:'#ffd24a'}]),{t:'Tu as choisi de le suivre',c:'#f1e6c8'}]}}
  d.hidden=true;d.onclick=null;if(G)G.paused=false};
 const refuse=()=>{if(!S.ex.uniq.veilleur){S.ex.uniq.veilleur=1;S.ex.uniq.choice='refus';const gp=giveGold(500+G.d*40);Save.write(S);G.an={t:0,s:'Tu refuses : +'+fmt(gp)+' ●'}}
  d.hidden=true;d.onclick=null;if(G)G.paused=false};
 d.innerHTML='<div class="box exf"><h3>Le Veilleur</h3><p>« Je t\'ai vu mourir dans trois timelines. Dans celle-ci, tu es encore debout : c\'est nouveau. »</p><p>« J\'ai gardé un éclat de ce que tu étais avant le Fil. Prends-le, et n\'oublie pas ce que tu devras briser pour finir. »</p><div class=exch><button id=vy>Le suivre</button><button id=vn>Refuser</button></div><small class=meta>Ce choix est définitif.</small></div>';
 document.getElementById('vy').onclick=e=>{e.stopPropagation();give()};
 document.getElementById('vn').onclick=e=>{e.stopPropagation();refuse()}}

/* ---------- rendu ---------- */
let EXROCK=null;
function exDraw(){
 const o=G.room;if(!o)return;
 if(G.r===6)exRestScene(o);
 if(G.r===7){X.save();X.fillStyle='rgba(12,6,22,.55)';X.fillRect(0,0,400,640);X.fillStyle='rgba(150,110,255,.05)';X.fillRect(0,0,400,640);X.restore();
  X.save();X.globalCompositeOperation='lighter';X.strokeStyle='rgba(190,150,255,.22)';X.lineWidth=2;for(let j=0;j<3;j++){X.beginPath();X.arc(200,200,120+j*46+G.t*8,0,7);X.stroke()}X.restore()}
 if(o.wall&&!o.wall.broken)exWallDraw(o.wall);
 if(o.wall&&o.wall.broken&&o.port)exPortal(o.port.x,o.port.y,'#c9a6ff');
 if(o.tz)exTimeDraw(o.tz);
 if(o.tch)exChestAt(o.tch,'#9fe8ff');
 if(o.camp)exCampDraw(o.camp);
 if(o.npc&&G.r!==6)exNpcDraw(o.npc);
 if(o.rch)exChestAt(o.rch,'#ffd24a');
 if(o.frag&&!o.frag.taken)exFragDraw(o.frag);
 if(o.rest)exRestObjects(o.rest);
 if(o.port&&G.r===7)exPortal(o.port.x,o.port.y,'#ffe08a');
 if(G.ex&&G.ex.kind==='collapse')exRocks(G.ex);
 if(G.ex&&G.ex.kind==='ambush')exAmbushMark(o);
 if(G.rew)exRewindFx(o.tz);
}
function exWallDraw(w){
 X.save();
 const x0=w.x-18,y0=w.y-w.h/2,wd=w.w+6,ht=w.h;
 X.fillStyle='#0a0710';X.fillRect(x0,y0,wd,ht);
 X.fillStyle='#3a3044';X.strokeStyle='#15101c';X.lineWidth=2;
 X.fillRect(x0-8,y0-6,wd+16,8);X.strokeRect(x0-8,y0-6,wd+16,8);
 X.fillRect(x0-8,y0+ht-2,wd+16,8);X.strokeRect(x0-8,y0+ht-2,wd+16,8);
 for(let j=0;j<3;j++){const bx=x0-10+((j*29+w.y)%(wd+10)),by=y0+((j*37)%(ht-14));X.fillStyle=j%2?'#46394f':'#382e42';X.fillRect(bx,by,16,12);X.strokeRect(bx,by,16,12)}
 X.strokeStyle='rgba(8,5,12,.9)';X.lineWidth=2;X.beginPath();
 X.moveTo(x0+wd*.2,y0+4);X.lineTo(x0+wd*.45,y0+ht*.28);X.lineTo(x0+wd*.3,y0+ht*.46);X.lineTo(x0+wd*.55,y0+ht*.62);X.lineTo(x0+wd*.4,y0+ht*.86);X.stroke();
 X.beginPath();X.moveTo(x0+wd*.78,y0+ht*.18);X.lineTo(x0+wd*.62,y0+ht*.4);X.lineTo(x0+wd*.8,y0+ht*.55);X.stroke();
 X.globalCompositeOperation='lighter';
 X.globalAlpha=.16+.08*Math.sin(G.t*1.6+w.y);X.drawImage(glow(w.illus?'#b07aff':'#ffd9a0'),w.x-22,w.y-34,60,68);
 const sh=w.t?Math.max(0,.35-(G.t-w.t)*.4):0;X.globalAlpha=sh;X.fillStyle='#fff';X.fillRect(x0,y0,wd,ht);
 X.restore();
 if(Math.random()<.12)G.pt.push({x:w.x+R(-10,10),y:w.y+R(-30,30),vx:R(-6,6),vy:R(-26,-8),l:R(.5,1),c:w.illus?'#b07aff':'#ffd9a0'});
}
function exPortal(x,y,col){X.save();X.globalCompositeOperation='lighter';
 const a=.5+.3*Math.sin(G.t*3),r=16+3*Math.sin(G.t*2);
 X.drawImage(glow(col),x-34,y-34,68,68);X.strokeStyle=ra(col,a);X.lineWidth=3;X.beginPath();X.arc(x,y,r,0,7);X.stroke();
 X.strokeStyle=ra(col,a*.6);X.lineWidth=1.5;X.beginPath();X.arc(x,y,r+7,0,7);X.stroke();
 for(let j=0;j<5;j++){const an=j*1.256+G.t*(1+j*.1),rr=r+4;X.globalAlpha=a;X.drawImage(glow('#fff'),x+Math.cos(an)*rr-3,y+Math.sin(an)*rr-3,6,6)}
 X.restore()}
function exTimeDraw(tz){
 const a=tz.done?0:.6+.3*Math.sin(G.t*4);
 X.save();
 /* gouffre autour du coffre */
 X.fillStyle='rgba(6,4,12,.86)';X.beginPath();X.arc(tz.cx,tz.cy,tz.r,0,7);X.fill();
 X.fillStyle='#2c2436';X.beginPath();X.ellipse(tz.cx,tz.cy+16,38,18,0,0,7);X.fill();X.strokeStyle='#4a3a5c';X.lineWidth=2;X.stroke();
 X.strokeStyle='rgba(120,90,180,.5)';X.lineWidth=3;X.beginPath();X.arc(tz.cx,tz.cy,tz.r,0,7);X.stroke();
 for(let j=0;j<26;j++){const an=j*.2416,tq=.1+.08*Math.sin(j*3.7+G.t*.4),rr=tz.r*(.72+tq);X.fillStyle='rgba(40,26,64,.9)';X.beginPath();X.arc(tz.cx+Math.cos(an)*rr,tz.cy+Math.sin(an)*rr,3+((j*7)%5),0,7);X.fill()}
 if(tz.done){
  /* pont restauré */
  X.strokeStyle='#7a6a52';X.lineWidth=16;X.beginPath();X.moveTo(tz.cx+Math.cos(tz.ang)*(tz.r+30),tz.cy+Math.sin(tz.ang)*(tz.r+30));X.lineTo(tz.cx+Math.cos(tz.ang)*(tz.r-6),tz.cy+Math.sin(tz.ang)*(tz.r-6));X.stroke();
  X.strokeStyle='#c9b48a';X.lineWidth=3;X.beginPath();X.moveTo(tz.cx+Math.cos(tz.ang)*(tz.r+30),tz.cy+Math.sin(tz.ang)*(tz.r+30));X.lineTo(tz.cx+Math.cos(tz.ang)*(tz.r-6),tz.cy+Math.sin(tz.ang)*(tz.r-6));X.stroke();
 }else{
  /* pierres brisées + aperçu fantôme du pont */
  X.strokeStyle='rgba(200,180,140,.22)';X.lineWidth=12;X.beginPath();X.moveTo(tz.cx+Math.cos(tz.ang)*(tz.r+30),tz.cy+Math.sin(tz.ang)*(tz.r+30));X.lineTo(tz.cx+Math.cos(tz.ang)*(tz.r-6),tz.cy+Math.sin(tz.ang)*(tz.r-6));X.stroke();
  X.fillStyle='#4a3a5c';for(let j=0;j<4;j++){const an=tz.ang+.5+j*.5;X.beginPath();X.arc(tz.cx+Math.cos(an)*(tz.r+14),tz.cy+Math.sin(an)*(tz.r+14),5,0,7);X.fill()}
  X.globalCompositeOperation='lighter';X.globalAlpha=a;
  X.strokeStyle='rgba(255,220,130,.9)';X.lineWidth=2.4;
  const ph=G.t*1.4;X.beginPath();X.moveTo(tz.cx+Math.cos(tz.ang)*(tz.r+26)*1.02,tz.cy+Math.sin(tz.ang)*(tz.r+26));X.lineTo(tz.cx,tz.cy+Math.sin(ph)*4);X.stroke();
  for(let j=0;j<4;j++){const an=j*1.57+G.t*.3;X.drawImage(glow('#ffe08a'),tz.cx+Math.cos(an)*20-5,tz.cy+Math.sin(an)*20-5,10,10)}
 }
 if(!tz.done&&Math.hypot(G.p.x-tz.cx,G.p.y-tz.cy)<tz.r+70){X.globalAlpha=.5+.25*Math.sin(G.t*5);X.strokeStyle='#ffe08a';X.lineWidth=1.5;X.beginPath();X.arc(tz.cx,tz.cy,tz.r+18,0,7);X.stroke()}
 X.restore()}
function exChestAt(c,col){if(c.open&&G.t-(c.t0||0)>4)return;
 up(c.x,c.y,()=>chest(0,0,c.open?1:0,c.open?G.t-(c.t0||0):0))}
function exCampDraw(c){
 X.save();X.globalCompositeOperation='lighter';
 const f=18+Math.sin(G.t*9)*3;X.drawImage(glow('#ff9a3a'),c.x-46,c.y-46,92,92);X.drawImage(glow('#ffd24a'),c.x-f,c.y-f,f*2,f*2);
 X.restore();
 X.fillStyle='#2a1a12';X.fillRect(c.x-16,c.y+4,32,7);X.fillStyle='#4a3a2a';X.fillRect(c.x-20,c.y+10,40,6);
 for(let j=0;j<5;j++){const an=G.t*2+j*1.2;X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.5;
  X.fillStyle='#ffcf6a';X.beginPath();X.moveTo(c.x-7+j*3.5,c.y+6);X.lineTo(c.x-2+j*3.5,c.y-12-6*Math.sin(G.t*6+j));X.lineTo(c.x+2+j*3.5,c.y+6);X.fill();X.restore()}
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.25+.15*Math.sin(G.t*2);X.drawImage(glow('#ffb070'),c.x-70,c.y-70,140,140);X.restore()}
function exNpcDraw(n){
 const bob=Math.sin((n.t||G.t)*1.6)*2;
 X.save();X.translate(n.x,n.y+bob);X.rotate(-Math.PI/2);if(n.sc)X.scale(n.sc,n.sc);
 X.fillStyle='rgba(0,0,0,.35)';X.beginPath();X.ellipse(0,22,16,5,0,0,7);X.fill();
 X.fillStyle=n.kind==='sibylle'?'#3a2a48':'#241c30';X.beginPath();X.moveTo(-13,20);X.quadraticCurveTo(-15,-4,0,-20);X.quadraticCurveTo(15,-4,13,20);X.closePath();X.fill();
 X.strokeStyle='#5a4a6a';X.lineWidth=1.5;X.stroke();
 X.fillStyle='#0a0610';X.beginPath();X.arc(0,-8,9,0,7);X.fill();
 X.globalCompositeOperation='lighter';X.fillStyle='#9fe8ff';X.shadowColor='#9fe8ff';X.shadowBlur=8;
 X.beginPath();X.arc(-3.4,-8,1.8,0,7);X.arc(3.4,-8,1.8,0,7);X.fill();X.restore()}
function exFragDraw(f){
 const bob=Math.sin(f.t*2)*5;
 X.save();X.translate(f.x,f.y+bob);X.globalCompositeOperation='lighter';
 X.drawImage(glow('#9fe8ff'),-26,-26,52,52);
 X.rotate(f.t*.8);X.fillStyle='rgba(200,240,255,.9)';X.beginPath();X.moveTo(0,-12);X.lineTo(8,0);X.lineTo(0,12);X.lineTo(-8,0);X.closePath();X.fill();
 X.restore();
 X.save();X.globalAlpha=.5;X.strokeStyle='#9fe8ff';X.lineWidth=1;X.beginPath();X.arc(f.x,f.y+bob,18+3*Math.sin(f.t*3),0,7);X.stroke();X.restore()}
function exRocks(e){
 for(const r of e.rocks){const u=cl(r.t/.72,0,1);
  if(!r.hit){X.save();X.globalAlpha=.25+.35*u;X.fillStyle='#000';X.beginPath();X.ellipse(r.x,r.y,16+10*u,7+4*u,0,0,7);X.fill();X.restore();
   const yy=r.y-160*(1-u*u);X.save();X.fillStyle='#6a5a48';X.strokeStyle='#241c18';X.lineWidth=2;X.translate(r.x,yy);X.rotate(u*1.2);X.beginPath();X.moveTo(-15,-10);X.lineTo(10,-14);X.lineTo(16,4);X.lineTo(2,13);X.lineTo(-13,6);X.closePath();X.fill();X.stroke();X.restore()}
  else if(r.t<1.1){X.save();X.globalAlpha=cl(1.1-r.t,0,1)*.9;X.fillStyle='#5a4a3a';X.beginPath();X.arc(r.x,r.y,17,0,7);X.fill();X.restore()}}
}
function exAmbushMark(o){
 X.save();X.globalCompositeOperation='lighter';
 for(let j=0;j<3;j++){const an=G.t*.6+j*2.09,x=200+Math.cos(an)*150,y=330+Math.sin(an)*120;X.globalAlpha=.25;X.drawImage(glow('#b07aff'),x-26,y-26,52,52)}
 X.restore()}
function exRewindFx(tz){
 if(!tz)return;const u=cl(G.rew.t/1.2,0,1);X.save();X.globalCompositeOperation='lighter';
 X.strokeStyle='rgba(255,224,140,'+(1-u)+')';X.lineWidth=3;
 for(let j=0;j<3;j++){X.beginPath();X.arc(tz.cx,tz.cy,tz.r*(.3+u*1.2)-j*10,0,7);X.stroke()}
 X.globalAlpha=.5*(1-u);X.fillStyle='#ffe08a';X.fillRect(0,0,400,640);X.restore()}
function exRestScene(o){
 X.save();X.fillStyle='rgba(16,9,7,.78)';X.fillRect(0,0,400,640);
 let g=X.createRadialGradient(200,190,30,200,190,330);g.addColorStop(0,'rgba(255,150,70,.20)');g.addColorStop(.45,'rgba(120,60,30,.08)');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(0,0,400,640);
 g=X.createRadialGradient(200,320,140,200,320,430);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');X.fillStyle=g;X.fillRect(0,0,400,640);
 X.fillStyle='rgba(96,50,24,.12)';X.fillRect(0,0,400,640);
 X.restore();
 X.save();X.globalCompositeOperation='lighter';for(let k=0;k<16;k++){const an=k*1.9,rr=60+((k*53)%210),x=200+Math.cos(an)*rr,y=200+Math.sin(an)*rr*.85;X.globalAlpha=.10+.06*Math.sin(G.t*1.3+k);X.drawImage(glow('#ffb070'),x-16,y-16,32,32)}X.restore();
}
function exLabel(x,y,t){
 X.save();X.font='10px Palatino,Georgia,serif';X.textAlign='center';const w=X.measureText(t).width+14;
 X.globalAlpha=.82;X.fillStyle='#0b0712';X.fillRect(x-w/2,y-10,w,15);X.strokeStyle='rgba(232,200,114,.5)';X.lineWidth=1;X.strokeRect(x-w/2,y-10,w,15);
 X.fillStyle='#f1e6c8';X.fillText(t,x,y+1);X.restore();
}
function exRestObjects(r){
 const f=r.fire,a=r.anvil,gp=r.gate;
 X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.40+.10*Math.sin(G.t*6);X.drawImage(glow('#ff9a3a'),f.x-46,f.y-30,92,92);X.restore();
 up(f.x,f.y,()=>{
  X.fillStyle='#241d18';X.beginPath();X.ellipse(0,7,30,10,0,0,7);X.fill();
  X.strokeStyle='#17120e';X.lineWidth=1.5;X.fillStyle='#4a4038';
  for(let j=0;j<8;j++){const an=j*.785;X.beginPath();X.arc(Math.cos(an)*26,5+Math.sin(an)*8,4,0,7);X.fill();X.stroke()}
  X.strokeStyle='#3a281a';X.lineWidth=6;X.lineCap='round';
  X.beginPath();X.moveTo(-13,6);X.lineTo(9,1);X.stroke();X.beginPath();X.moveTo(13,6);X.lineTo(-9,1);X.stroke();
  X.globalCompositeOperation='lighter';
  for(let j=0;j<5;j++){const h=15+7*Math.sin(G.t*7+j*1.7),bx=-9+j*4.5;
   X.fillStyle=j%2?'rgba(255,150,50,.85)':'rgba(255,214,110,.9)';
   X.beginPath();X.moveTo(bx-4,4);X.quadraticCurveTo(bx-6,-h*.45,bx+1,-h);X.quadraticCurveTo(bx+6,-h*.4,bx+5,4);X.fill()}
  for(let j=0;j<5;j++){const ph=(G.t*.7+j*.23)%1;X.globalAlpha=(1-ph)*.75;X.drawImage(glow(j%2?'#ffd24a':'#ff8a3a'),Math.sin(G.t*2+j)*8-3,-ph*42-6,7,7)}
 });
 up(a.x,a.y,()=>{
  X.fillStyle='#2a2632';X.strokeStyle='#15121c';X.lineWidth=1.6;
  X.fillRect(-6,4,12,14);X.strokeRect(-6,4,12,14);
  X.fillRect(-15,18,30,6);X.strokeRect(-15,18,30,6);
  X.fillStyle='#4a4458';X.beginPath();X.moveTo(-22,-6);X.lineTo(16,-6);X.lineTo(24,-1);X.lineTo(16,4);X.lineTo(-22,4);X.closePath();X.fill();X.stroke();
  X.strokeStyle='#6a6478';X.lineWidth=1;X.beginPath();X.moveTo(-18,-4);X.lineTo(12,-4);X.stroke();
  X.globalCompositeOperation='lighter';X.globalAlpha=.35+.12*Math.sin(G.t*3);X.drawImage(glow('#ff8a3a'),-34,-30,68,60);
  for(let j=0;j<3;j++){const ph=(G.t*.9+j*.33)%1;X.globalAlpha=.55;X.drawImage(glow('#ffd24a'),-4+ph*12,-8-ph*18,5,5)}
 });
 X.save();X.translate(gp.x,gp.y);X.rotate(-Math.PI/2);
 X.strokeStyle='#3a3048';X.lineWidth=8;X.beginPath();X.moveTo(-25,27);X.lineTo(-25,-8);X.quadraticCurveTo(0,-34,25,-8);X.lineTo(25,27);X.stroke();
 X.strokeStyle='#e8c872';X.lineWidth=2;X.beginPath();X.moveTo(-25,27);X.lineTo(-25,-8);X.quadraticCurveTo(0,-34,25,-8);X.lineTo(25,27);X.stroke();
 X.globalCompositeOperation='lighter';X.globalAlpha=.35+.18*Math.sin(G.t*2.4);
 const gg=X.createLinearGradient(0,-30,0,27);gg.addColorStop(0,'rgba(255,230,160,.6)');gg.addColorStop(1,'rgba(255,230,160,.04)');
 X.fillStyle=gg;X.beginPath();X.moveTo(-22,27);X.lineTo(-22,-7);X.quadraticCurveTo(0,-29,22,-7);X.lineTo(22,27);X.closePath();X.fill();
 X.restore();X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.22+.10*Math.sin(G.t*2.4);X.drawImage(glow('#ffe08a'),gp.x-44,gp.y-44,88,88);X.restore();
 if(r.npc)exNpcDraw({x:r.npc.x,y:r.npc.y,t:G.t,kind:r.npc.veilleur?'veilleur':'sibylle',sc:1.35});
 up(f.x,f.y-56,()=>exLabel(0,0,'Feu de camp'));
 up(a.x,a.y-50,()=>exLabel(0,0,'Forge'));
 up(gp.x,gp.y-60,()=>exLabel(0,0,'Sortie'));
}
/* ---------- HUD / textes ---------- */
function exPrompt(){
 if(!G||G.cin||G.r===5||G.dead)return;const s=exNear();if(!s)return;
 const a=.75+.25*Math.sin(G.t*4);X.save();X.globalAlpha=a;X.textAlign='center';
 X.font='bold 11px Palatino,Georgia,serif';const w=X.measureText(s).width+54;
 X.fillStyle='rgba(12,8,24,.86)';X.fillRect(SW/2-w/2,SH-26,w,20);X.strokeStyle='#e8c872';X.lineWidth=1;X.strokeRect(SW/2-w/2,SH-26,w,20);
 X.fillStyle='#e8c872';X.font='bold 10px serif';X.fillText('E',SW/2-w/2+14,SH-12);
 X.fillStyle='#f1e6c8';X.font='11px Palatino,Georgia,serif';X.fillText(s,SW/2+8,SH-12);X.restore()}
function exBanner(){
 const b=G.exBan;if(!b)return;const a=cl(Math.min(b.t*2.4,(3.4-b.t)*2),0,1),sl=(1-Math.min(1,b.t*3))*40;
 X.save();X.globalAlpha=a;X.textAlign='center';
 const g=X.createLinearGradient(0,0,SW,0);g.addColorStop(0,'rgba(8,6,14,0)');g.addColorStop(.5,'rgba(8,6,14,.82)');g.addColorStop(1,'rgba(8,6,14,0)');X.fillStyle=g;X.fillRect(0,54,SW,40);
 X.fillStyle=b.col||'#e8c872';X.font='bold 15px Palatino,Georgia,serif';X.shadowColor=b.col||'#e8c872';X.shadowBlur=12;
 X.fillText(b.s,SW/2+sl,72);X.shadowBlur=0;X.fillStyle='rgba(240,230,205,.85)';X.font='italic 11px Palatino,Georgia,serif';
 X.fillText(b.sub,SW/2+sl,88);X.restore()}
function exRoomLabel(){return G.r===6?'Salle de repos':G.r===7?(G.secName||'Chambre secrète'):('Salle '+(G.r+1)+'/6')}
/* initialise la sauvegarde d'exploration à la fin du chargement du module */
exInit();
