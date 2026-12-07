/* v27 : succès — 34 succès débloqués pendant la partie, sauvegardés avec le reste (S.ach = déblocages, S.stats = compteurs) */
const AC={
 q:[],dirty:0,tk:0,busy:0,
 st(){return S.stats||(S.stats={})},
 num(k){return this.st()[k]||0},
 arr(k){const s=this.st();return s[k]||(s[k]=[])},
 inc(k){const s=this.st();s[k]=(s[k]||0)+1;this.dirty=1},
 ev(e,a){if(e=='kill')this.inc('kills');else if(e=='death')this.inc('deaths');else if(e=='boss'){const b=this.arr('bk');if(!b.includes(a))b.push(a);if(G&&G.room&&!G.room.bh)this.st().flaw=1;this.dirty=1;this.chk()}},
 dn(){return S.done.filter(x=>x<20).length},
 eras(){let n=0;for(let p=0;p<10;p++)if(S.done.includes(od(p*2))&&S.done.includes(od(p*2+1)))n++;return n},
 eqs(){return['w','a','r1','r2'].map(s=>IT(S.eq[s])).filter(Boolean)},
 tick(){if(++this.tk%30)return;const o=G&&G.room;if(o&&o.pz&&o.pz.done){const id=G.d+':'+G.r,a=this.arr('pz');if(!a.includes(id)){a.push(id);this.dirty=1}const pg=S.pg||(S.pg=[]);if(!pg.includes(id)){pg.push(id);G.dn.push({x:200,y:330,s:'+'+fmt(giveGold(40+G.d*12))+' ●',t:0,big:1})}}this.chk();if(this.dirty&&this.tk%300==0){this.dirty=0;Save.write(S)}},
 chk(){if(!S.ach)S.ach={};let n=0;for(const a of this.L){if(S.ach[a.id])continue;const p=a.p();if(p[0]>=p[1]){S.ach[a.id]=Date.now();giveGold(a.g);this.q.push(a);n++}}if(n){this.dirty=0;Save.write(S);this.pop()}},
 pop(){if(this.busy||!this.q.length)return;let el=document.getElementById('ach');if(!el){el=document.createElement('div');el.id='ach';document.body.appendChild(el)}
  let a;if(this.q.length>3){const n=this.q.length,gs=this.q.reduce((s,x)=>s+x.g,0);this.q.length=0;a={n:n+' succès débloqués',d:'Ouvre la liste des succès pour les voir. · +'+fmt(gs)+' pièces',t:2}}else{a=this.q.shift();a=Object.assign({},a,{d:a.d+' · +'+a.g+' pièces'})}
  this.busy=1;el.innerHTML='<i class="ic t'+a.t+'">★</i><div><small>Succès débloqué</small><b>'+a.n+'</b><span>'+a.d+'</span></div>';el.className='on';try{A.fx('lvl')}catch(e){}
  setTimeout(()=>{el.className='';setTimeout(()=>{this.busy=0;this.pop()},400)},3300)},
 L:[]};
{const RW=[0,50,150,400],D=(c,id,n,d,t,p)=>AC.L.push({c,id,n,d,t,p,g:RW[t]});
 const K=(c,id,n,d,t,s,m)=>D(c,id,n,d,t,()=>[AC.num(s),m]),
  bk=()=>AC.arr('bk').length,pz=()=>AC.arr('pz').length;
 D('Progression','d1','Premier pas','Terminer un donjon',1,()=>[AC.dn(),1]);
 D('Progression','era','Ère scellée','Terminer les deux donjons d\'une même ère',1,()=>[AC.eras(),1]);
 D('Progression','d5','Voyageur du temps','Terminer 5 donjons',1,()=>[AC.dn(),5]);
 D('Progression','d10','Gardien des ères','Terminer 10 donjons',2,()=>[AC.dn(),10]);
 D('Progression','d20','Maître du Fil','Terminer les 20 donjons',3,()=>[AC.dn(),20]);
 D('Progression','fin','La Fin du Temps','Vaincre le boss final',3,()=>[S.done.includes(20)?1:0,1]);
 D('Progression','tp','Le Gardien du Fil','Terminer la Timeline + et voir la fin alternative',3,()=>[S.clrp?1:0,1]);
 K('Combat','k1','Premier sang','Vaincre un ennemi',1,'kills',1);
 K('Combat','k50','Chasseur','Vaincre 50 ennemis',1,'kills',50);
 K('Combat','k250','Exterminateur','Vaincre 250 ennemis',2,'kills',250);
 K('Combat','k1000','Légion à toi seul','Vaincre 1000 ennemis',3,'kills',1000);
 K('Combat','orb50','Magicien','Lancer 50 boules',1,'orbs',50);
 K('Combat','dash100','Insaisissable','Esquiver 100 fois',1,'dashes',100);
 K('Combat','heal10','Infirmier','Boire 10 potions de soin',1,'heals',10);
 D('Boss','b1','Chasseur de boss','Vaincre un boss',1,()=>[bk(),1]);
 D('Boss','b5','Tombeur de géants','Vaincre 5 boss différents',1,()=>[bk(),5]);
 D('Boss','b10','Briseur de légendes','Vaincre 10 boss différents',2,()=>[bk(),10]);
 D('Boss','b21','Plus personne debout','Vaincre les 21 boss',3,()=>[bk(),21]);
 D('Boss','flaw','Intouchable','Vaincre un boss sans avoir été touché dans sa salle',3,()=>[AC.st().flaw?1:0,1]);
 D('Exploration','c1','Ouvre-coffre','Ouvrir un coffre',1,()=>[S.ch.length,1]);
 D('Exploration','c10','Collectionneur','Ouvrir 10 coffres',1,()=>[S.ch.length,10]);
 D('Exploration','c25','Pilleur','Ouvrir 25 coffres',2,()=>[S.ch.length,25]);
 D('Exploration','c63','Trésor complet','Ouvrir les 63 coffres (3 par donjon)',3,()=>[S.ch.length,63]);
 D('Énigmes','p1','Esprit vif','Résoudre une énigme',1,()=>[pz(),1]);
 D('Énigmes','p10','Casse-tête','Résoudre 10 énigmes',1,()=>[pz(),10]);
 D('Énigmes','p21','Esprit brillant','Résoudre 21 énigmes',2,()=>[pz(),21]);
 D('Énigmes','p42','Maître des énigmes','Résoudre les 42 énigmes',3,()=>[pz(),42]);
 D('Héros','l5','Aguerri','Atteindre le niveau 5',1,()=>[S.lvl,5]);
 D('Héros','l10','Vétéran','Atteindre le niveau 10',2,()=>[S.lvl,10]);
 D('Héros','l20','Légende','Atteindre le niveau 20',3,()=>[S.lvl,20]);
 K('Héros','dead1','Première chute','Tomber au combat',1,'deaths',1);
 K('Héros','dead10','Tête dure','Tomber 10 fois et se relever',1,'deaths',10);
 D('Équipement','best','Bien équipé','Utiliser « Équiper le meilleur »',1,()=>[AC.num('best'),1]);
 D('Équipement','full','Panoplie complète','Porter une arme, une armure et deux reliques',1,()=>[AC.eqs().length,4]);
 D('Équipement','rare','Éclat suprême','Porter un objet de la plus haute rareté',2,()=>[AC.eqs().some(i=>i.r==RAR.length-1)?1:0,1]);
}
function showAch(){const d=$('#dlg');d.hidden=false;AC.chk();const ok=AC.L.filter(a=>S.ach[a.id]).length;
 let h='<div class="box jr ach"><h3>Succès</h3><p class=tot>'+ok+' / '+AC.L.length+' débloqués ('+Math.round(ok/AC.L.length*100)+' %) · ● '+fmt(S.gold||0)+' pièces</p><div class=tbar><u style="width:'+ok/AC.L.length*100+'%"></u></div>',cat='';
 for(const a of AC.L){if(a.c!=cat){cat=a.c;h+='<h4>'+cat+'</h4>'}const p=a.p(),u=!!S.ach[a.id],pc=Math.min(1,p[0]/p[1]);
  h+='<div class="ar'+(u?' ok':'')+'"><i class="ic t'+a.t+'">'+(u?'★':'☆')+'</i><div><b>'+a.n+'</b><span>'+a.d+'</span>'+(u?'<em>Débloqué le '+new Date(S.ach[a.id]).toLocaleDateString('fr-FR')+' · +'+a.g+' pièces</em>':'<span class=pb><u style="width:'+pc*100+'%"></u></span><em>'+Math.min(p[0],p[1])+' / '+p[1]+' · récompense : '+a.g+' pièces</em>')+'</div></div>'}
 h+='<button id=acx>Fermer</button></div>';d.innerHTML=h;const cl=()=>{d.hidden=true;d.onclick=null;if(G)G.paused=false};d.onclick=e=>{if(e.target===d)cl()};$('#acx').onclick=cl}
