const $=s=>document.querySelector(s);
const UI={say(lines,cb){const d=$('#dlg');let k=0;d.hidden=false;const sh=()=>d.innerHTML='<div class=box><p>'+lines[k]+'</p><small>Touche pour continuer</small></div>';sh();
 d.onclick=()=>{if(++k<lines.length)sh();else{d.hidden=true;d.onclick=null;cb&&cb()}}},
 onFinish(d,it){UI.say([DUN[d][1]+' est vaincu.',LORE.d[d][4],...(d==20?(S.tp?LORE.ep2:[...LORE.ep,'La timeline est libérée. Ton aventure est terminée. Merci d\'avoir joué.']):['Un fragment du temps se répare.'+(it?' Récompense : '+it.n+' ('+it.r+').':'')])],d==20?()=>{showTL();UI.endChoice()}:showTL)},
 endChoice(){const d=$('#dlg');d.hidden=false;d.onclick=null;d.innerHTML='<div class=box><h3>'+(S.tp?'Fin alternative atteinte':'La timeline est terminée')+'</h3><p>'+(S.tp?'Tu es devenu le Gardien du Fil. Que veux-tu faire ensuite ?':'Le Fil attend ton choix. Que veux-tu faire ?')+'</p><button id=en>Timeline normale<br><small>Tout recommence, comme au début.</small></button><button id=ep>Timeline +<br><small>10 fois plus dure · donjons dans un ordre aléatoire · fin alternative</small></button><button id=ex>Rester sur la timeline terminée</button>'+(hasPre()?'<button id=eu>↶ Annuler le code secret</button>':'')+'</div>';
  $('#en').onclick=e=>{e.stopPropagation();if(confirm('Recommencer la timeline normale ? L\'ancienne sauvegarde sera conservée en copie.'))newTL(0)};
  $('#ep').onclick=e=>{e.stopPropagation();if(confirm('Commencer la Timeline + (10 fois plus dure, ordre des donjons aléatoire) ? L\'ancienne sauvegarde sera conservée en copie.'))newTL(1)};
  $('#ex').onclick=e=>{e.stopPropagation();d.hidden=true};const eu=$('#eu');if(eu)eu.onclick=e=>{e.stopPropagation();if(confirm('Revenir à l\'état d\'avant le code secret (donjons, argent, succès) ?'))undoCode()}}};
/* v35 : nouvelle timeline (plus=0 normale, plus=1 Timeline +). L'argent, les succès et les réglages sont conservés. */
function newTL(plus){const m=S.music,f=S.sfx,ac=S.ach,sx=S.stats,gd=S.gold,cr=S.clr||0,cq=S.clrp||0,fn=S.fin||{},fs=S.finStreak||0,tu=S.tut||0,cf={btn:S.btn,sens:S.sens,vib:S.vib,q:S.q,cbd:S.cbd};quit();S=Save.reset();S.music=m;S.sfx=f;S.btn=cf.btn;S.sens=cf.sens;S.vib=cf.vib;S.q=cf.q;S.cbd=cf.cbd;S.ach=ac||{};S.stats=sx||{};S.gold=gd||0;S.clr=cr;S.clrp=cq;S.fin=fn;S.finStreak=fs;S.tut=tu;
 if(plus){const r=rng(S.seed*13+5),a=[...Array(20).keys()];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}S.tp=1;S.ord=a}
 Save.write(S);const d=$('#dlg');d.hidden=true;d.onclick=null;$('#tl').hidden=true;$('#ctl').hidden=false;enter(20,plus?'resetp':'reset')}
function st(i){if(S.done.includes(i))return'done';if(i==20)return S.done.filter(x=>x<20).length>=20?'ok':'lock';const p=pos(i)>>1;if(p==0||(S.done.includes(od(p*2-2))&&S.done.includes(od(p*2-1))))return S.cur===i?'cur':'ok';return'lock'}
const PI={},pu=i=>{const s=spr('boss_'+i,()=>gBoss(i));return PI[i]||(PI[i]=s.toDataURL?s.toDataURL():s.src)};
const RM=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
function showTL(){AC.chk();document.getElementById('app').classList.remove('playing');$('#ctl').hidden=true;$('#ctl').classList.remove('cin');$('#tl').hidden=false;A.music(-1);const dn=S.done.filter(x=>x<20).length;let fp=0;while(fp<10&&S.done.includes(od(fp*2))&&S.done.includes(od(fp*2+1)))fp++;$('#tl').classList.toggle('plus',!!S.tp);
 const PW=190,X0=70,tw=X0+10*PW+260,pg=Math.min(100,((X0+fp*PW+PW/2)/tw)*100);
 const nd=(i,cl)=>{const s=st(i),l={lock:'Verrouillé',ok:'Disponible',cur:'En cours',done:'Terminé'}[s];return'<button class="node '+s+' '+cl+(i==20?' fin':'')+'" data-i='+i+' style="--c:'+(i==20?'#7a4fd0':DUN[i][2])+'"><span class=pt style="background-image:url('+pu(i)+')"></span><span class=nm>'+(s=='lock'?'???':DUN[i][0])+'</span><em>'+l+'</em></button>'};
 let h='<div class=tlh><b class=tt>The Fractured Timeline'+(S.tp?' +':'')+'</b><span class=tp><i style="width:'+dn*5+'%"></i><u>'+dn+' / 20</u></span><span class=tl2>Niv '+S.lvl+' · ● '+fmt(S.gold||0)+'</span><button id=bB class=burger aria-label="Menu">☰</button><div id=tm class=tm hidden><button id=bF>Plein écran</button><button id=bI>Inventaire</button><button id=bJ>Journal</button><button id=bK>Succès</button><button id=bSh>Boutique</button><button id=bBest>Bestiaire</button><button id=bFin>Galerie des fins</button><button id=bS>Réglages</button></div></div><div class=hs><div class=track style="width:'+tw+'px;--pg:'+pg+'%"><div class=axis></div><div class=flow></div>';
 for(let p=0;p<10;p++){const x=X0+p*PW,a0=od(p*2),a1=od(p*2+1),sd=S.done.includes(a0)&&S.done.includes(a1),av=p<=fp;h+='<div class="px'+(av?' on':'')+(sd?' sd':'')+'" style="left:'+x+'px"><span class=era>ÈRE '+RM[p]+'</span><i class="fk fu"></i><i class="fk fd"></i><i class=dot></i>'+nd(a0,'nA')+nd(a1,'nB')+(p<9&&!sd?'<i class=crack></i>':'')+'</div>'}
 h+='<div class="px fx'+(fp>=10?' on':'')+'" style="left:'+(X0+10*PW)+'px"><span class=era>LA FIN DU TEMPS</span><i class=dot></i>'+nd(20,'nF')+'</div></div></div>';
 h+='<div class=tlnav><button id=sL aria-label="Défiler vers la gauche">‹</button><div id=mm>'+Array.from({length:11},(_,p)=>'<i class="mmd'+(p<10&&S.done.includes(od(p*2))&&S.done.includes(od(p*2+1))?' sd':p<=fp?' on':'')+'" style="left:'+((X0+p*PW+PW/2)/tw*100)+'%"></i>').join('')+'<b id=mmt></b></div><button id=sR aria-label="Défiler vers la droite">›</button></div>';$('#tl').innerHTML=h;$('#bS').onclick=()=>panel(false);$('#bFin').onclick=()=>FinS.gallery();$('#bI').onclick=openInv;$('#bJ').onclick=showJournal;$('#bK').onclick=showAch;$('#bSh').onclick=()=>showShop();$('#bBest').onclick=()=>Best.show();$('#bB').onclick=e=>{e.stopPropagation();$('#tm').hidden=!$('#tm').hidden};$('#tm').addEventListener('click',e=>{if(e.target.tagName=='BUTTON')$('#tm').hidden=true});$('#bF').onclick=toggleFS;document.querySelectorAll('.node').forEach(n=>n.onclick=()=>sheet(+n.dataset.i));
 const tg=document.querySelector('.node.cur,.node.ok');if(tg)tg.scrollIntoView({inline:'center',block:'nearest'});tlNav();if(!S.pro){S.pro=1;Save.write(S);UI.say(LORE.pro)}}
function sheet(i){const d=$('#dlg'),s=st(i),ch=[1,3].filter(r=>S.ch.includes(i+':'+r)).length,cl=()=>{d.hidden=true;d.onclick=null};d.hidden=false;
 d.innerHTML='<div class="box sh" style="--c:'+(i==20?'#7a4fd0':DUN[i][2])+'"><span class="pt big" style="background-image:url('+pu(i)+')"></span><h3>'+(s=='lock'?'Donjon verrouillé':DUN[i][0])+'</h3>'+(s=='lock'?'<p>Termine la paire précédente pour débloquer ce donjon.</p>':'<p>'+DL[i]+'</p><p class=meta>Boss : '+DUN[i][1]+'<br>Coffres ouverts : '+ch+' / 2 · '+(s=='done'?'Terminé':'À conquérir')+'</p>')+(s=='ok'||s=='cur'?'<button id=go>'+(s=='cur'?'Reprendre':'Entrer')+'</button>':'')+'<button id=cl>Fermer</button></div>';
 d.onclick=e=>{if(e.target===d)cl()};$('#cl').onclick=cl;const g=$('#go');if(g)g.onclick=()=>{cl();$('#tl').hidden=true;$('#ctl').hidden=false;enter(i)}}
/* v78 : nouvel écran de réglages — sections Son / Affichage / Progression / Système, volumes avec coupure, tuiles lisibles et fermeture par le fond */
function panel(inGame){const d=$('#dlg');if(G)G.paused=true;d.hidden=false;
 const pl=(n,s)=>n+(n>1?' '+s+'s':' '+s);
 const okA=AC.L.filter(a=>S.ach&&S.ach[a.id]).length,fsOn=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),vol=v=>Math.round((v||0)*100)+' %';
 const eqn=Object.values(S.eq||{}).filter(Boolean).length;
 let h='<div class="box rg"><div class=rghd><h3>Réglages</h3><button id=rc class=rgx aria-label="Fermer">✕</button></div>'
  +'<p class=rgmeta>Niv '+S.lvl+' · ● '+fmt(S.gold||0)+' · '+okA+' / '+AC.L.length+' succès</p>'
  +'<h4 class=rgs>Son</h4>'
  +'<div class=rgr><i class=ri>♪</i><div class=rb><div class=rbl><b>Musique</b><u id=rmv>'+vol(S.music)+'</u></div><input type=range id=rm min=0 max=1 step=.05 value='+(S.music||0)+' aria-label="Volume de la musique"></div><button class="rgm'+(S.music?'':' off')+'" id=rmm aria-label="Couper la musique">'+(S.music?'🔊':'🔇')+'</button></div>'
  +'<div class=rgr><i class=ri>◈</i><div class=rb><div class=rbl><b>Effets</b><u id=rfv>'+vol(S.sfx)+'</u></div><input type=range id=rf min=0 max=1 step=.05 value='+(S.sfx||0)+' aria-label="Volume des effets"></div><button class="rgm'+(S.sfx?'':' off')+'" id=rfm aria-label="Couper les effets">'+(S.sfx?'🔊':'🔇')+'</button></div>'
  +'<h4 class=rgs>Affichage</h4>'
  +'<button class="rglb" id=rfs><i>⛶</i><span><b>Plein écran</b><small>'+(fsOn()?'Le jeu occupe tout l\'écran':'Afficher le jeu en plein écran')+'</small></span><u id=rfsv>'+(fsOn()?'Activé':'Inactif')+'</u></button>'
  +'<h4 class=rgs>Confort</h4>'
  +'<div class=rgr><i class=ri>▭</i><div class=rb><div class=rbl><b>Taille des commandes</b><u id=rbv>'+['Petite','Normale','Grande'][S.btn|0]+'</u></div><div class=rgseg id=rgb>'
   +[0,1,2].map(v=>'<button data-v='+v+(S.btn==v?' class=on':'')+'>'+['Petite','Normale','Grande'][v]+'</button>').join('')+'</div></div></div>'
  +'<div class=rgr><i class=ri>◎</i><div class=rb><div class=rbl><b>Sensibilité du joystick</b><u id=rsnV>'+Math.round((S.sens||1)*100)+' %</u></div><input type=range id=rsn min=.6 max=1.6 step=.05 value='+(S.sens||1)+' aria-label="Sensibilité du joystick"></div></div>'
  +'<button class=rglb id=rvb><i>≈</i><span><b>Vibrations</b><small>Secousse à chaque coup reçu et au changement de phase</small></span><u id=rvbV>'+(S.vib?'Activées':'Coupées')+'</u></button>'
  +'<div class=rgr><i class=ri>◍</i><div class=rb><div class=rbl><b>Qualité graphique</b><u id=rqv>'+['Auto','Haute','Légère'][S.q|0]+'</u></div><div class=rgseg id=rgq>'
   +[0,1,2].map(v=>'<button data-v='+v+(S.q==v?' class=on':'')+'>'+['Auto','Haute','Légère'][v]+'</button>').join('')+'</div></div></div>'
  +'<div class=rgr><i class=ri>◐</i><div class=rb><div class=rbl><b>Daltonisme</b><u id=rcbv>'+['Aucun','Deutéranopie','Protanopie','Tritanopie'][S.cbd|0]+'</u></div><div class=rgseg id=rgc>'
   +[0,1,2,3].map(v=>'<button data-v='+v+(S.cbd==v?' class=on':'')+'>'+['Aucun','Deut.','Prot.','Trit.'][v]+'</button>').join('')+'</div></div></div>'
  +'<h4 class=rgs>Progression</h4><div class=rgg>'
  +'<button class=rgt id=ri><i>▣</i><b>Inventaire</b><u>'+pl((S.inv||[]).length,'objet')+' · '+pl(eqn,'équipé')+'</u></button>'
  +'<button class=rgt id=rk><i>★</i><b>Succès</b><u>'+okA+' / '+AC.L.length+' débloqués</u></button>'
  +'<button class=rgt id=rbs><i>☠</i><b>Bestiaire</b><u>'+(Best.nb()+Best.nm())+' / '+Best.total()+' vaincues</u></button>'
  +'<button class=rgt id=rj><i>❧</i><b>Journal</b><u>L\'histoire du Fil</u></button>'
  +'<button class=rgt id=rtal><i>✧</i><b>Talents</b><u>'+(S.talP||0)+' point'+((S.talP||0)>1?'s':'')+' · '+talRanks()+' / 30</u></button>'
  +'</div>'
  +'<button class=rglb id=rfin><i>⚑</i><span><b>Galerie des fins</b><small>Les issues possibles de la timeline</small></span><u>'+FinS.n()+' / '+FinS.all().length+'</u></button>'
  +'<h4 class=rgs>Système</h4>'
  +'<button class=rglb id=rtut><i>⟲</i><span><b>Revoir le tutoriel</b><small>Les six gestes de base, à l\'entrée d\'un donjon</small></span><u>›</u></button>'
  +'<button class=rglb id=rsv><i>⤓</i><span><b>Sauvegarde</b><small>Exporter ou importer une partie</small></span><u>›</u></button>'
  +'<button class=rglb id=rj2><i>✦</i><span><b>Code secret</b><small>Débloquer la fin cachée</small></span><u>›</u></button>'
  +(hasPre()?'<button class=rglb id=ru><i>↶</i><span><b>Annuler le code secret</b><small>Revenir à l\'état d\'avant</small></span><u>›</u></button>':'')
  +'<button class="rglb dg" id=rr><i>↺</i><span><b>Recommencer la timeline</b><small>La sauvegarde actuelle est copiée avant</small></span><u>›</u></button>'
  +(S.clr?'<button class="rglb dg" id=rp><i>↺</i><span><b>Timeline +</b><small>10 fois plus dure, donjons mélangés</small></span><u>›</u></button>':'')
  +(inGame?'<h4 class=rgs>Partie en cours</h4><button class="rglb dg" id=rq><i>⎋</i><span><b>Quitter le donjon</b><small>La progression de la salle est perdue</small></span><u>›</u></button>':'')
  +'<button class=rgf id=rcf>Fermer</button><p class=rgz>Échap ouvre et ferme ce menu en jeu</p></div>';
 d.innerHTML=h;
 const close=()=>{d.hidden=true;d.onclick=null;if(G)G.paused=false};
 let pvM=S.music||0,pvF=S.sfx||0;
 const mset=(k,v)=>{S[k]=v;Save.write(S);const sl=$(k=='music'?'#rm':'#rf'),rd=$(k=='music'?'#rmv':'#rfv'),bt=$(k=='music'?'#rmm':'#rfm');sl.value=v;rd.textContent=vol(v);bt.textContent=v?'🔊':'🔇';bt.classList.toggle('off',!v)};
 $('#rm').oninput=e=>mset('music',+e.target.value);$('#rf').oninput=e=>mset('sfx',+e.target.value);
 $('#rmm').onclick=e=>{e.stopPropagation();if(S.music>0){pvM=S.music;mset('music',0)}else mset('music',pvM||.6)};
 $('#rfm').onclick=e=>{e.stopPropagation();if(S.sfx>0){pvF=S.sfx;mset('sfx',0)}else mset('sfx',pvF||.8)};
 const fsUpd=()=>{const b=$('#rfs'),v=$('#rfsv');if(!b||!v)return;const on=fsOn();b.classList.toggle('on',on);v.textContent=on?'Activé':'Inactif'};
 $('#rfs').onclick=e=>{e.stopPropagation();toggleFS();setTimeout(fsUpd,150);setTimeout(fsUpd,700)};
 /* v87 : réglages de confort, appliqués en direct et conservés dans la sauvegarde */
 const segOn=(box,fn)=>{const b=$(box);if(!b)return;b.onclick=e=>{const t=e.target.closest('button');if(!t)return;e.stopPropagation();fn(+t.dataset.v)}};
 $('#rgb').onclick=e=>{const t=e.target.closest('button');if(!t)return;e.stopPropagation();S.btn=+t.dataset.v;Save.write(S);applyComfort();$('#rbv').textContent=['Petite','Normale','Grande'][S.btn];[...$('#rgb').children].forEach(x=>x.classList.toggle('on',x===t))};
 $('#rsn').oninput=e=>{S.sens=+e.target.value;Save.write(S);$('#rsnV').textContent=Math.round(S.sens*100)+' %'};
 $('#rvb').onclick=e=>{e.stopPropagation();S.vib=S.vib?0:1;Save.write(S);$('#rvbV').textContent=S.vib?'Activées':'Coupées';$('#rvb').classList.toggle('on',!!S.vib);vib(22)};
 if(S.vib)$('#rvb').classList.add('on');
 segOn('#rgq',v=>{S.q=v;Save.write(S);$('#rqv').textContent=['Auto','Haute','Légère'][v];[...$('#rgq').children].forEach(x=>x.classList.toggle('on',+x.dataset.v===v));setQuality(v)});
 segOn('#rgc',v=>{S.cbd=v;Save.write(S);$('#rcbv').textContent=['Aucun','Deutéranopie','Protanopie','Tritanopie'][v];[...$('#rgc').children].forEach(x=>x.classList.toggle('on',+x.dataset.v===v));applyComfort()});
 $('#ri').onclick=e=>{e.stopPropagation();openInv()};$('#rk').onclick=e=>{e.stopPropagation();showAch()};
 $('#rbs').onclick=e=>{e.stopPropagation();d.hidden=true;d.onclick=null;Best.show(()=>{if(G)G.paused=false})};
 $('#rj').onclick=e=>{e.stopPropagation();d.hidden=true;d.onclick=null;showJournal()};
 $('#rtal').onclick=e=>{e.stopPropagation();if(!(S.talP>0)){alert('Aucun point de talent en attente.\n\nTu gagnes un point à chaque niveau : choisis alors l\'amélioration qui te plaît.');return}d.hidden=true;d.onclick=null;talShow(()=>panel(inGame))};
 $('#rfin').onclick=e=>{e.stopPropagation();d.hidden=true;d.onclick=null;FinS.gallery(()=>{if(G)G.paused=false})};
 $('#rtut').onclick=e=>{e.stopPropagation();S.tut=0;Save.write(S);d.hidden=true;d.onclick=null;
  if(G){G.paused=false;if(G.r===0)tutStart();else G.an={t:0,s:'Tutoriel : il démarrera au prochain donjon'}}
  else UI.say(["Le tutoriel se lancera à l'entrée de ton prochain donjon."])};
 $('#rsv').onclick=e=>{e.stopPropagation();saveDlg()};
 $('#rj2').onclick=e=>{e.stopPropagation();const c=prompt('Code secret :');if(c===null)return;if(c.trim().toLowerCase()=='jojo'){d.hidden=true;d.onclick=null;toEnd()}else alert('Code incorrect.')};
 const ru=$('#ru');if(ru)ru.onclick=e=>{e.stopPropagation();if(confirm('Revenir à l\'état d\'avant le code secret (donjons, argent, succès) ?'))undoCode()};
 $('#rr').onclick=e=>{e.stopPropagation();if(confirm('Recommencer la timeline ? L\'ancienne sauvegarde sera conservée en copie.'))newTL(0)};
 const rp=$('#rp');if(rp)rp.onclick=e=>{e.stopPropagation();if(confirm('Commencer la Timeline + (10 fois plus dure, ordre des donjons aléatoire) ? L\'ancienne sauvegarde sera conservée en copie.'))newTL(1)};
 if(inGame)$('#rq').onclick=e=>{e.stopPropagation();quit();d.hidden=true;d.onclick=null;showTL()};
 $('#rcf').onclick=e=>{e.stopPropagation();close()};
 /* fermer en touchant le fond sombre */
 d.onclick=e=>{if(e.target===d)close()};
}
/* v88 : talents — trois cartes proposées à chaque niveau, effet immédiat et permanent */
const TALS=[
 {k:'pw',n:'Puissance',i:'†',d:'+12 % de dégâts par rang'},
 {k:'vi',n:'Vitalité',i:'✚',d:'+20 points de vie par rang'},
 {k:'ce',n:'Célérité',i:'»',d:'-6 % de temps entre deux frappes par rang'},
 {k:'pr',n:'Précision',i:'✦',d:'+5 % de chance de coup critique par rang'},
 {k:'au',n:'Aubaine',i:'◎',d:'+15 % de pièces trouvées par rang'},
 {k:'rg',n:'Régénération',i:'❖',d:'+1 PV toutes les 3 s hors combat par rang'}];
function talRanks(){const t=S.tal||{};let n=0;for(const a of TALS)n+=t[a.k]||0;return n}
function talShow(back){
 const d=$('#dlg');if(!S.tal)S.tal={pw:0,vi:0,ce:0,pr:0,au:0,rg:0};
 if(!(S.talP>0)){if(back)back();else if(G&&!G.cin)G.paused=false;return}
 const avail=TALS.filter(t=>(S.tal[t.k]||0)<5);
 if(!avail.length){const g=(S.talP||0)*75;S.talP=0;giveGold(g);Save.write(S);if(G)G.an={t:0,s:'Talents au maximum · +'+fmt(g)+' ●'};if(back)back();else if(G&&!G.cin)G.paused=false;return}
 if(G)G.paused=true;
 const pick=[],pool=avail.slice();while(pick.length<Math.min(3,avail.length)&&pool.length)pick.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
 const fin=()=>{d.hidden=true;d.onclick=null;if(S.talP>0)setTimeout(()=>talShow(back),330);else if(back)back();else if(G&&!G.cin)G.paused=false};
 d.hidden=false;d.onclick=null;
 d.innerHTML='<div class="box tal"><p class=rgmeta>Niveau '+S.lvl+' · '+S.talP+' point'+(S.talP>1?'s':'')+' à placer</p><h3>Choisis un talent</h3>'
  +'<div class=tcards>'+pick.map(t=>{const r=S.tal[t.k]||0;return'<button class=tcard data-k='+t.k+'><i>'+t.i+'</i><span><b>'+t.n+'</b><small>'+t.d+'</small><u>Rang '+r+' → '+(r+1)+' / 5 · '+('●'.repeat(r+1)+'○'.repeat(4-r))+'</u></span></button>'}).join('')+'</div>'
  +'<p class=rgz>Un point par niveau · définitif pour cette timeline</p></div>';
 const cards=[...d.querySelectorAll('.tcard')];
 const go=c=>{const k=c.dataset.k;S.tal[k]=(S.tal[k]||0)+1;S.talP=Math.max(0,(S.talP||0)-1);
  if(k=='vi'&&G&&G.p)G.p.hp=Math.min(maxHp(),G.p.hp+20);
  Save.write(S);try{A.fx('lvl')}catch(e){}
  cards.forEach(x=>x.onclick=null);fin()};
 cards.forEach(c=>c.onclick=e=>{e.stopPropagation();go(c)});
 d.onclick=e=>{if(e.target===d){}};
}

/* v82 : export / import de la sauvegarde — un code texte (TFT1:...) ou un fichier, pour retrouver sa partie sur un autre appareil */
const svEnc=s=>{const b=new TextEncoder().encode(JSON.stringify(s));let t='';for(let i=0;i<b.length;i+=4096)t+=String.fromCharCode.apply(null,b.subarray(i,i+4096));return 'TFT1:'+btoa(t)};
const svDec=c=>{const g=String(c||'').trim().replace(/\s+/g,'');if(g.slice(0,5)!='TFT1:')throw new Error('prefix');const r=atob(g.slice(5)),b=new Uint8Array(r.length);for(let i=0;i<r.length;i++)b[i]=r.charCodeAt(i);const o=JSON.parse(new TextDecoder().decode(b));if(!o||typeof o!='object'||!Array.isArray(o.done)||typeof o.pro!='number'||typeof o.gold!='number')throw new Error('shape');return o};
function saveDlg(){const d=$('#dlg'),inGame=!!G;if(G)G.paused=true;d.hidden=false;
 const code=svEnc(S),dn=Math.min((S.done||[]).length,20);
 d.innerHTML='<div class="box rg"><div class=rghd><h3>Sauvegarde</h3><button id=svx class=rgx aria-label="Fermer">✕</button></div>'
  +'<p class=rgmeta>'+dn+' / 20 donjons · Niv '+S.lvl+' · ● '+fmt(S.gold||0)+' pièces</p>'
  +'<h4 class=rgs>Exporter</h4>'
  +'<p class=rgp>Le code ci-dessous contient toute ta partie : donjons, argent, objets, succès, bestiaire, fins et réglages. Garde-le ou télécharge-le.</p>'
  +'<textarea id=svo class=rgta rows=3 readonly spellcheck=false aria-label="Code de sauvegarde">'+code+'</textarea>'
  +'<button class=rglb id=svc><i>⧉</i><span><b>Copier le code</b><small id=svcs>Pour le coller ailleurs</small></span><u>›</u></button>'
  +'<a class=rglb id=svd download="tft-sauvegarde.txt" href="data:text/plain;charset=utf-8,'+encodeURIComponent(code)+'"><i>⤓</i><span><b>Télécharger le fichier</b><small>tft-sauvegarde.txt</small></span><u>›</u></a>'
  +'<h4 class=rgs>Importer</h4>'
  +'<p class=rgp>Colle un code exporté, ou le contenu du fichier. La partie actuelle est remplacée et la page se recharge.</p>'
  +'<textarea id=svi class=rgta rows=3 spellcheck=false placeholder="TFT1:…" aria-label="Code à importer"></textarea>'
  +'<button class="rglb dg" id=svi2><i>⇥</i><span><b>Importer ce code</b><small>Remplace la sauvegarde actuelle</small></span><u>›</u></button>'
  +'<button class=rgf id=svf>Fermer</button></div>';
 const close=()=>{d.hidden=true;d.onclick=null;panel(inGame)};
 $('#svx').onclick=e=>{e.stopPropagation();close()};$('#svf').onclick=e=>{e.stopPropagation();close()};
 d.onclick=e=>{if(e.target===d)close()};
 $('#svc').onclick=async e=>{e.stopPropagation();const t=$('#svo'),lb=$('#svcs');
  try{await navigator.clipboard.writeText(code);lb.textContent='Copié !'}catch(_){try{t.focus();t.select();document.execCommand('copy');lb.textContent='Copié !'}catch(__){lb.textContent='Sélectionne puis copie à la main'}}};
 $('#svi2').onclick=e=>{e.stopPropagation();let o;try{o=svDec($('#svi').value)}catch(_){alert('Code invalide : il doit commencer par TFT1: et être complet (copie tout, sans rien couper).');return}
  if(!confirm('Importer cette sauvegarde ?\n\n'+Math.min((o.done||[]).length,20)+' / 20 donjons · Niv '+(o.lvl||1)+' · ● '+fmt(o.gold||0)+'\n\nLa partie actuelle est remplacée et la page se recharge.'))return;
  try{Save._p=null;if(Save._t){clearTimeout(Save._t);Save._t=0}const old=localStorage.getItem(Save.k);if(old)localStorage.setItem(Save.k+'_old_'+Date.now(),old);localStorage.setItem(Save.k,JSON.stringify(o))}
  catch(err){alert("Impossible d'écrire la sauvegarde dans ce navigateur.");return}
  location.reload()};
}
const pd=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();A.init();f()});
pd('#bA',()=>{inp.tx=null;inp.a=1});pd('#bH',()=>{inp.tx=null;inp.h=1});pd('#bD',()=>inp.dash=1);pd('#bE',()=>inp.use=1);pd('#bP',()=>panel(true));pd('#bQ',()=>inp.q=1);pd('#bX',()=>inp.sk=1);
/* v26 : joystick fixe en bas à gauche, mais qui vient se placer sous le doigt quand on appuie n'importe où sur la moitié gauche de l'écran */
const jy=$('#joy'),kn=$('#knob'),jz=$('#jz');let jid=null,jcx=0,jcy=0,jh=60;
const jm=e=>{let dx=e.clientX-jcx,dy=e.clientY-jcy;const l=Math.hypot(dx,dy),m=jh*.8;if(l>m){dx=dx/l*m;dy=dy/l*m}const ss=S.sens||1;joy.x=Math.max(-1,Math.min(1,dx/m*ss));joy.y=Math.max(-1,Math.min(1,dy/m*ss));kn.style.transform='translate('+dx+'px,'+dy+'px)'};
const jhome=()=>{jy.style.left=jy.style.top=jy.style.bottom='';kn.style.transform='';jy.classList.remove('on')};
jz.addEventListener('pointerdown',e=>{if(jid!=null)return;A.init();jid=e.pointerId;try{jz.setPointerCapture(jid)}catch(x){}
 jhome();const r=jy.getBoundingClientRect();jh=r.width/2;const hx=r.left+jh,hy=r.top+jh;
 if(Math.hypot(e.clientX-hx,e.clientY-hy)<=jh*1.15){jcx=hx;jcy=hy}
 else{const cr=$('#ctl').getBoundingClientRect(),m=jh+4;jcx=Math.min(Math.max(e.clientX,cr.left+m),cr.left+cr.width*.5-m);jcy=Math.min(Math.max(e.clientY,cr.top+m),cr.bottom-m);jy.style.left=(jcx-jh-cr.left)+'px';jy.style.top=(jcy-jh-cr.top)+'px';jy.style.bottom='auto'}
 jy.classList.add('on');jm(e);e.preventDefault()});
jz.addEventListener('pointermove',e=>{if(e.pointerId==jid)jm(e)});
const ju=e=>{if(e.pointerId==jid){jid=null;joy.x=joy.y=0;jhome()}};jz.addEventListener('pointerup',ju);jz.addEventListener('pointercancel',ju);
C.addEventListener('pointerdown',e=>{A.init();if(G&&G.cin){if(G.cin.k!='kill'&&G.cin.k!='bkill'&&G.cin.k!='phase')G.cin.sk=1;return}if(G&&!G.paused)aimAt(e.clientX,e.clientY,e.button==2)});C.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k==' '||k=='q'){inp.dash=1;e.preventDefault();if(!e.repeat)setMode('pc')}if(k=='w'||k=='a'||k=='s'||k=='d'||k.startsWith('arrow'))setMode('pc');if(k=='e')inp.use=1;if(k=='x')inp.sk=1;if(k=='h')inp.q=1;if(k=='i'&&G)openInv();if(k=='f'){inp.tx=null;inp.h=1}if(k=='escape'&&G){const d=$('#dlg'),b=d.firstElementChild;if(!d.hidden&&b&&b.classList&&b.classList.contains('rg')){d.hidden=true;d.onclick=null;G.paused=false}else panel(true)}});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);
/* v25 : détection de l'appareil — PC = clavier + souris, téléphone/tablette = joystick + boutons */
function setMode(m){const h=document.documentElement;if(h.classList.contains(m))return;h.classList.remove('pc','touch');h.classList.add(m);if(m=='pc'){joy.x=joy.y=0}}
setMode((matchMedia('(hover:none) and (pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover:hover) and (pointer:fine)').matches))?'touch':'pc');
addEventListener('pointerdown',e=>{if(e.pointerType=='touch')setMode('touch')},true);
/* v30 : le menu burger de la timeline se ferme quand on touche ailleurs */
document.addEventListener('pointerdown',e=>{const t=document.getElementById('tm');if(t&&!t.hidden&&!e.target.closest('#tm,#bB'))t.hidden=true},true);
/* v28 : iPhone — le son ne se débloque que sur un relâchement de doigt (touchend / click), pas sur pointerdown */
for(const ev of['touchend','pointerup','click','keydown'])document.addEventListener(ev,()=>{try{A.unlock()}catch(e){}},true);
/* v28 : iPhone — plus de zoom involontaire (taper vite sur Frappe, pincement) */
for(const ev of['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
let zT=0,zL=null;document.addEventListener('touchend',e=>{const n=Date.now(),g=e.target&&e.target.closest&&e.target.closest('#ctl,#c,#jz');if(g&&n-zT<450&&zL===g.id)e.preventDefault();zT=n;zL=g?g.id:null},{passive:false});
document.addEventListener('touchstart',e=>{if(e.touches.length>1&&e.target.closest&&e.target.closest('#ctl,#c,#jz'))e.preventDefault()},{passive:false});
document.addEventListener('dblclick',e=>e.preventDefault());
{const vv=window.visualViewport;if(vv)vv.addEventListener('resize',()=>{if(vv.scale>1.02){const m=document.querySelector('meta[name=viewport]');if(m)m.content='width=device-width,initial-scale=1,maximum-scale=1,minimum-scale=1,user-scalable=no,viewport-fit=cover';scrollTo(0,0)}})}
/* v25.1 : quand on sort du jeu (autre appli, autre onglet, écran verrouillé, fenêtre quittée), tout le son s'arrête ; il reprend au retour */
const audOff=()=>{try{if(A.c&&A.c.state=='running')A.c.suspend()}catch(e){}},audOn=()=>{try{if(A.c&&A.c.state!='running'&&A.c.state!='closed')A.c.resume()}catch(e){}};
document.addEventListener('visibilitychange',()=>document.hidden?audOff():audOn());
addEventListener('pagehide',audOff);addEventListener('pageshow',audOn);
/* v87 : applique les réglages de confort — taille des commandes (classes html), filtre daltonisme (SVG sur le canevas) */
function applyBtn(){const h=document.documentElement;h.classList.remove('bs0','bs1','bs2');h.classList.add('bs'+(S.btn|0))}
function applyCB(){try{C.style.filter=['','url(#cbdeut)','url(#cbprot)','url(#cbtrit)'][S.cbd|0]||''}catch(e){}}
function applyComfort(){applyBtn();applyCB()}
(function(){try{const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');
 s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.position='absolute';s.style.pointerEvents='none';
 const m={cbdeut:'1.2625 -0.2625 0 0 0 -0.49 1.49 0 0 0 0 -0.21 1.21 0 0 0 0 0 1 0',
          cbprot:'1.3031 -0.3031 0 0 0 -0.3906 1.3906 0 0 0 0 -0.1694 1.1694 0 0 0 0 0 1 0',
          cbtrit:'1.035 -0.035 0 0 0 0 1.3969 -0.3969 0 0 0 -0.3325 1.3325 0 0 0 0 0 1 0'};
 for(const k in m){const f=document.createElementNS(ns,'filter');f.setAttribute('id',k);f.setAttribute('color-interpolation-filters','sRGB');
  const cm=document.createElementNS(ns,'feColorMatrix');cm.setAttribute('type','matrix');cm.setAttribute('values',m[k]);f.appendChild(cm);s.appendChild(f)}
 document.body.appendChild(s)}catch(e){}})();
applyComfort();try{setQuality(S.q|0)}catch(e){}
showTL();

function toggleFS(){const d=document.documentElement,fs=document.fullscreenElement||document.webkitFullscreenElement;if(fs){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 const rq=d.requestFullscreen||d.webkitRequestFullscreen;if(!rq){alert('Plein écran indisponible ici. Sur iPhone : Partager > Sur l\'écran d\'accueil, puis ouvre le jeu depuis l\'icône.');return}
 const r=rq.call(d,{navigationUI:'hide'});const lk=()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};if(r&&r.then)r.then(lk).catch(()=>{});else lk()}

const ERA=["L'Âge des Racines","L'Âge du Feu","L'Âge des Reflets","L'Âge des Sables","L'Âge des Rouages","L'Âge des Masques","L'Âge des Failles","L'Âge des Dragons","L'Âge des Dieux","L'Âge Dernier"];
function showJournal(){const d=$('#dlg');d.hidden=false;let h='<div class="box jr"><h3>Journal du Fil</h3><h4>Prologue</h4>'+LORE.pro.map(t=>'<p>'+t+'</p>').join('');
 for(let q=0;q<=20;q++){const i=q<20?od(q):20;if(st(i)=='lock')continue;const p=q>>1;if(i==20)h+='<h4>LA FIN DU TEMPS</h4>';else if(!(q&1))h+='<h4>ÈRE '+RM[p]+' · '+ERA[p]+'</h4>';const L=LORE.d[i];h+='<h5>'+DUN[i][0]+'</h5><p>'+L[0]+'</p>';
  [1,3,4].forEach((r,k)=>{h+=S.ch.includes(i+':'+r)?'<p class=q>'+L[1+k]+'</p>':'<p class=lk>Fragment de mémoire non trouvé (coffre de la salle '+(r+1)+')</p>'});
  h+=S.done.includes(i)?'<p><b>'+DUN[i][1]+'</b> · '+L[4]+'</p>':'<p class=lk>L\'histoire de '+DUN[i][1]+' reste à découvrir.</p>'}
 h+='<button id=jx>Fermer</button></div>';d.innerHTML=h;const cl=()=>{d.hidden=true;d.onclick=null};d.onclick=e=>{if(e.target===d)cl()};$('#jx').onclick=cl}

function tlNav(){const hs=document.querySelector('.hs'),mm=$('#mm'),th=$('#mmt');if(!hs||!mm)return;
 const upd=()=>{th.style.width=Math.min(100,hs.clientWidth/hs.scrollWidth*100)+'%';th.style.left=(hs.scrollLeft/hs.scrollWidth*100)+'%';$('#sL').disabled=hs.scrollLeft<4;$('#sR').disabled=hs.scrollLeft>hs.scrollWidth-hs.clientWidth-4};
 hs.onscroll=upd;upd();setTimeout(upd,300);
 $('#sL').onclick=()=>hs.scrollBy({left:-hs.clientWidth*.7,behavior:'smooth'});$('#sR').onclick=()=>hs.scrollBy({left:hs.clientWidth*.7,behavior:'smooth'});
 hs.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){hs.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 const mv=e=>{const r=mm.getBoundingClientRect();hs.scrollLeft=((e.clientX-r.left)/r.width)*hs.scrollWidth-hs.clientWidth/2};
 mm.onpointerdown=e=>{mm.setPointerCapture(e.pointerId);mv(e);mm.onpointermove=mv};mm.onpointerup=mm.onpointercancel=()=>{mm.onpointermove=null};
 let dr=null;hs.onpointerdown=e=>{if(e.pointerType=='mouse'&&e.button==0)dr={x:e.clientX,s:hs.scrollLeft,m:0}};
 hs.onpointermove=e=>{if(dr){const d=e.clientX-dr.x;if(Math.abs(d)>4){dr.m=1;hs.scrollLeft=dr.s-d}}};
 hs.onpointerup=hs.onpointerleave=()=>setTimeout(()=>{dr=null});
 hs.addEventListener('click',e=>{if(dr&&dr.m){e.stopPropagation();e.preventDefault()}},true)}

document.addEventListener('pointerdown',e=>{try{A.init();if(e.target.closest&&e.target.closest('button,.node'))A.fx('tick')}catch(x){}},true);

/* v37 : + 9 999 999 999 pièces. v36 : code secret « jojo » → termine les 20 donjons et lance directement la fin du jeu (cinématique + choix de timeline) */
const PRE='tft_precode',hasPre=()=>{try{return!!localStorage.getItem(PRE)}catch(e){return false}};
function undoCode(){let a=null;try{a=localStorage.getItem(PRE)}catch(e){}if(!a)return;try{S=Object.assign(Save.def(),JSON.parse(a));localStorage.removeItem(PRE)}catch(e){return}Save.write(S);quit();const d=$('#dlg');d.hidden=true;d.onclick=null;showTL()}
function toEnd(){try{if(!localStorage.getItem(PRE))localStorage.setItem(PRE,JSON.stringify(S))}catch(e){}quit();for(let i=0;i<20;i++)if(!S.done.includes(i))S.done.push(i);S.cp={};S.bp={};S.gold=(S.gold||0)+9999999999;Save.write(S);$('#tl').hidden=true;$('#ctl').hidden=false;enter(20,1);G.paused=false;G.cin=null;finish()}

/* v51 : un appui en dehors d'un menu le ferme (clique le bouton Fermer / Annuler du menu ouvert).
   Les dialogues sans bouton de fermeture (histoire, choix imposés) ne sont pas touchés. */
document.addEventListener('click',e=>{const d=document.getElementById('dlg');if(!d||d.hidden||e.target!==d)return;
 const b=[...d.querySelectorAll('button')].find(x=>/^\s*(Fermer|Annuler|Retour)\s*$/i.test(x.textContent));
 if(b){e.stopImmediatePropagation();e.preventDefault();b.click()}},true);
