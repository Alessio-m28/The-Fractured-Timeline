/* v92 : didacticiel de premier lancement — six gestes expliqués en contexte, sans fenêtre modale.
   Il se déclenche à l'entrée d'un donjon (première salle), une seule fois par sauvegarde ;
   chaque étape ne s'efface que lorsque le joueur fait vraiment l'action. « Passer » le coupe,
   Réglages → Système → Revoir le tutoriel le réarme. Aucune étape ne bloque le jeu. */
const TUT={on:false,done:{},i:0,shown:-1,el:null};
const TUT_STEPS=[
 {k:'atk',n:'Frappe',d:'Clique sur un ennemi — ou touche le bouton Frappe. Le coup part vers le clic.'},
 {k:'dash',n:'Esquive',d:'Espace, ou le bouton Esquive : tu deviens invincible un court instant.'},
 {k:'orb',n:'Boule',d:'Clic droit ou F, ou le bouton Boule : une boule d\'énergie traverse les ennemis.'},
 {k:'door',n:'Porte',d:'La porte s\'ouvre quand la salle est vide. Monte vers elle pour passer à la suivante.'},
 {k:'pz',n:'Énigme',d:'La consigne est affichée à droite : frappe ou marche sur les runes pour la résoudre.'},
 {k:'chest',n:'Coffre',d:'Approche du coffre et touche E : équipement, pièces et fragment d\'histoire.'}
];
function tutBox(){
 if(TUT.el&&document.body.contains(TUT.el))return TUT.el;
 const el=document.createElement('div');el.id='tuto';el.hidden=true;
 el.innerHTML='<div class="tb"><span class="tn"></span><b class="tt"></b><p class="td"></p><button class="ts" type="button">Passer</button></div>';
 el.querySelector('.ts').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();tutSkip()});
 (document.getElementById('app')||document.body).appendChild(el);
 return TUT.el=el;
}
function tutHide(){if(TUT.el)TUT.el.hidden=true;TUT.shown=-1}
function tutShow(){
 const b=tutBox(),st=TUT_STEPS[TUT.i];if(!st)return;
 b.querySelector('.tn').textContent='Tutoriel · '+(TUT.i+1)+' / '+TUT_STEPS.length;
 b.querySelector('.tt').textContent=st.n;
 b.querySelector('.td').textContent=st.d;
 b.hidden=false;TUT.shown=TUT.i;
}
/* appelé par les actions réelles du jeu : frappe, esquive, boule, porte, énigme, coffre */
function tutAct(k){if(!TUT.on||S.tut||TUT.done[k])return;TUT.done[k]=1}
function tutStart(){TUT.on=true;TUT.done={};TUT.i=0;TUT.shown=-1;if(TUT.el)TUT.el.hidden=true}
function tutStop(){TUT.on=false;tutHide()}
function tutDone(msg){S.tut=1;Save.write(S);TUT.on=false;tutHide();try{if(G&&msg)G.an={t:0,s:msg}}catch(e){}}
function tutSkip(){if(!TUT.on)return;tutDone('Tutoriel passé · Réglages → Revoir le tutoriel')}
function tutUpd(){
 if(!TUT.on){if(TUT.el&&!TUT.el.hidden)tutHide();return}
 if(!G||S.tut||G.cin||G.paused||G.dead){if(TUT.el&&!TUT.el.hidden)tutHide();return}
 while(TUT.i<TUT_STEPS.length&&TUT.done[TUT_STEPS[TUT.i].k])TUT.i++;
 if(TUT.i>=TUT_STEPS.length){tutDone('Tutoriel terminé · Réglages → Revoir le tutoriel');return}
 if(TUT.el&&!TUT.el.hidden&&TUT.shown===TUT.i)return;
 tutShow();
}
