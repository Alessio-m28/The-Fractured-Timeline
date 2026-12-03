const $=s=>document.querySelector(s);
const UI={say(lines,cb){const d=$('#dlg');let k=0;d.hidden=false;const sh=()=>d.innerHTML='<div class=box><p>'+lines[k]+'</p><small>Touche pour continuer</small></div>';sh();
 d.onclick=()=>{if(++k<lines.length)sh();else{d.hidden=true;d.onclick=null;cb&&cb()}}},
 onFinish(d,it){UI.say([DUN[d][1]+' est vaincu.',LORE.d[d][4],...(d==20?[...LORE.ep,'La timeline est libérée. Ton aventure est terminée. Merci d\'avoir joué.']:['Un fragment du temps se répare.'+(it?' Récompense : '+it.n+' ('+it.r+').':'')])],showTL)}};
function st(i){if(S.done.includes(i))return'done';if(i==20)return S.done.filter(x=>x<20).length>=20?'ok':'lock';const p=i>>1;if(p==0||(S.done.includes(p*2-2)&&S.done.includes(p*2-1)))return S.cur===i?'cur':'ok';return'lock'}
const PI={},pu=i=>{const s=spr('boss_'+i,()=>gBoss(i));return PI[i]||(PI[i]=s.toDataURL?s.toDataURL():s.src)};
const RM=['I','II','III','IV','V','VI','VII','VIII','IX','X'];
function showTL(){AC.chk();document.getElementById('app').classList.remove('playing');$('#ctl').hidden=true;$('#ctl').classList.remove('cin');$('#tl').hidden=false;A.music(-1);const dn=S.done.filter(x=>x<20).length;let fp=0;while(fp<10&&S.done.includes(fp*2)&&S.done.includes(fp*2+1))fp++;
 const PW=190,X0=70,tw=X0+10*PW+260,pg=Math.min(100,((X0+fp*PW+PW/2)/tw)*100);
 const nd=(i,cl)=>{const s=st(i),l={lock:'Verrouillé',ok:'Disponible',cur:'En cours',done:'Terminé'}[s];return'<button class="node '+s+' '+cl+(i==20?' fin':'')+'" data-i='+i+' style="--c:'+(i==20?'#7a4fd0':DUN[i][2])+'"><span class=pt style="background-image:url('+pu(i)+')"></span><span class=nm>'+(s=='lock'?'???':DUN[i][0])+'</span><em>'+l+'</em></button>'};
 let h='<div class=tlh><b class=tt>The Fractured Timeline</b><span class=tp><i style="width:'+dn*5+'%"></i><u>'+dn+' / 20</u></span><span class=tl2>Niv '+S.lvl+' · ● '+fmt(S.gold||0)+'</span><button id=bB class=burger aria-label="Menu">☰</button><div id=tm class=tm hidden><button id=bF>Plein écran</button><button id=bI>Inventaire</button><button id=bJ>Journal</button><button id=bK>Succès</button><button id=bSh>Boutique</button><button id=bS>Réglages</button></div></div><div class=hs><div class=track style="width:'+tw+'px;--pg:'+pg+'%"><div class=axis></div><div class=flow></div>';
 for(let p=0;p<10;p++){const x=X0+p*PW,sd=S.done.includes(p*2)&&S.done.includes(p*2+1),av=p<=fp;h+='<div class="px'+(av?' on':'')+(sd?' sd':'')+'" style="left:'+x+'px"><span class=era>ÈRE '+RM[p]+'</span><i class="fk fu"></i><i class="fk fd"></i><i class=dot></i>'+nd(p*2,'nA')+nd(p*2+1,'nB')+(p<9&&!sd?'<i class=crack></i>':'')+'</div>'}
 h+='<div class="px fx'+(fp>=10?' on':'')+'" style="left:'+(X0+10*PW)+'px"><span class=era>LA FIN DU TEMPS</span><i class=dot></i>'+nd(20,'nF')+'</div></div></div>';
 h+='<div class=tlnav><button id=sL aria-label="Défiler vers la gauche">‹</button><div id=mm>'+Array.from({length:11},(_,p)=>'<i class="mmd'+(p<10&&S.done.includes(p*2)&&S.done.includes(p*2+1)?' sd':p<=fp?' on':'')+'" style="left:'+((X0+p*PW+PW/2)/tw*100)+'%"></i>').join('')+'<b id=mmt></b></div><button id=sR aria-label="Défiler vers la droite">›</button></div>';$('#tl').innerHTML=h;$('#bS').onclick=()=>panel(false);$('#bI').onclick=openInv;$('#bJ').onclick=showJournal;$('#bK').onclick=showAch;$('#bSh').onclick=()=>showShop();$('#bB').onclick=e=>{e.stopPropagation();$('#tm').hidden=!$('#tm').hidden};$('#tm').addEventListener('click',e=>{if(e.target.tagName=='BUTTON')$('#tm').hidden=true});$('#bF').onclick=toggleFS;document.querySelectorAll('.node').forEach(n=>n.onclick=()=>sheet(+n.dataset.i));
 const tg=document.querySelector('.node.cur,.node.ok');if(tg)tg.scrollIntoView({inline:'center',block:'nearest'});tlNav();if(!S.pro){S.pro=1;Save.write(S);UI.say(LORE.pro)}}
function sheet(i){const d=$('#dlg'),s=st(i),ch=[1,3].filter(r=>S.ch.includes(i+':'+r)).length,cl=()=>{d.hidden=true;d.onclick=null};d.hidden=false;
 d.innerHTML='<div class="box sh" style="--c:'+(i==20?'#7a4fd0':DUN[i][2])+'"><span class="pt big" style="background-image:url('+pu(i)+')"></span><h3>'+(s=='lock'?'Donjon verrouillé':DUN[i][0])+'</h3>'+(s=='lock'?'<p>Termine la paire précédente pour débloquer ce donjon.</p>':'<p>'+DL[i]+'</p><p class=meta>Boss : '+DUN[i][1]+'<br>Coffres ouverts : '+ch+' / 2 · '+(s=='done'?'Terminé':'À conquérir')+'</p>')+(s=='ok'||s=='cur'?'<button id=go>'+(s=='cur'?'Reprendre':'Entrer')+'</button>':'')+'<button id=cl>Fermer</button></div>';
 d.onclick=e=>{if(e.target===d)cl()};$('#cl').onclick=cl;const g=$('#go');if(g)g.onclick=()=>{cl();$('#tl').hidden=true;$('#ctl').hidden=false;enter(i)}}
function panel(inGame){const d=$('#dlg');if(G)G.paused=true;d.hidden=false;d.onclick=null;
 d.innerHTML='<div class=box><h3>Menu</h3>Musique <input type=range id=rm min=0 max=1 step=.1 value='+S.music+'><br>Effets <input type=range id=rf min=0 max=1 step=.1 value='+S.sfx+'><button id=ri>Inventaire</button><button id=rk>Succès</button><button id=rfs>Plein écran</button><button id=rr>↺ Recommencer la timeline</button>'+(inGame?'<button id=rq>Quitter le donjon</button>':'')+'<button id=rc>Fermer</button></div>';
 $('#rm').oninput=e=>{S.music=+e.target.value;Save.write(S)};$('#rf').oninput=e=>{S.sfx=+e.target.value;Save.write(S)};
 $('#ri').onclick=e=>{e.stopPropagation();openInv()};$('#rk').onclick=e=>{e.stopPropagation();showAch()};$('#rfs').onclick=e=>{e.stopPropagation();toggleFS()};$('#rc').onclick=e=>{e.stopPropagation();d.hidden=true;if(G)G.paused=false};
 $('#rr').onclick=()=>{if(confirm('Recommencer la timeline ? L\'ancienne sauvegarde sera conservée en copie.')){const m=S.music,f=S.sfx,ac=S.ach,sx=S.stats,gd=S.gold;quit();S=Save.reset();S.music=m;S.sfx=f;S.ach=ac||{};S.stats=sx||{};S.gold=gd||0;Save.write(S);d.hidden=true;$('#tl').hidden=true;$('#ctl').hidden=false;enter(20,'reset')}};
 if(inGame)$('#rq').onclick=()=>{quit();d.hidden=true;showTL()}}
const pd=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();A.init();f()});
pd('#bA',()=>{inp.tx=null;inp.a=1});pd('#bH',()=>{inp.tx=null;inp.h=1});pd('#bD',()=>inp.dash=1);pd('#bE',()=>inp.use=1);pd('#bP',()=>panel(true));pd('#bQ',()=>inp.q=1);
/* v26 : joystick fixe en bas à gauche, mais qui vient se placer sous le doigt quand on appuie n'importe où sur la moitié gauche de l'écran */
const jy=$('#joy'),kn=$('#knob'),jz=$('#jz');let jid=null,jcx=0,jcy=0,jh=60;
const jm=e=>{let dx=e.clientX-jcx,dy=e.clientY-jcy;const l=Math.hypot(dx,dy),m=jh*.8;if(l>m){dx=dx/l*m;dy=dy/l*m}joy.x=dx/m;joy.y=dy/m;kn.style.transform='translate('+dx+'px,'+dy+'px)'};
const jhome=()=>{jy.style.left=jy.style.top=jy.style.bottom='';kn.style.transform='';jy.classList.remove('on')};
jz.addEventListener('pointerdown',e=>{if(jid!=null)return;A.init();jid=e.pointerId;try{jz.setPointerCapture(jid)}catch(x){}
 jhome();const r=jy.getBoundingClientRect();jh=r.width/2;const hx=r.left+jh,hy=r.top+jh;
 if(Math.hypot(e.clientX-hx,e.clientY-hy)<=jh*1.15){jcx=hx;jcy=hy}
 else{const cr=$('#ctl').getBoundingClientRect(),m=jh+4;jcx=Math.min(Math.max(e.clientX,cr.left+m),cr.left+cr.width*.5-m);jcy=Math.min(Math.max(e.clientY,cr.top+m),cr.bottom-m);jy.style.left=(jcx-jh-cr.left)+'px';jy.style.top=(jcy-jh-cr.top)+'px';jy.style.bottom='auto'}
 jy.classList.add('on');jm(e);e.preventDefault()});
jz.addEventListener('pointermove',e=>{if(e.pointerId==jid)jm(e)});
const ju=e=>{if(e.pointerId==jid){jid=null;joy.x=joy.y=0;jhome()}};jz.addEventListener('pointerup',ju);jz.addEventListener('pointercancel',ju);
C.addEventListener('pointerdown',e=>{A.init();if(G&&G.cin){if(G.cin.k!='kill'&&G.cin.k!='bkill')G.cin.sk=1;return}if(G&&!G.paused)aimAt(e.clientX,e.clientY,e.button==2)});C.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{const k=e.key.toLowerCase();keys[k]=1;if(k==' '||k=='q'){inp.dash=1;e.preventDefault();if(!e.repeat)setMode('pc')}if(k=='w'||k=='a'||k=='s'||k=='d'||k.startsWith('arrow'))setMode('pc');if(k=='e')inp.use=1;if(k=='h')inp.q=1;if(k=='i'&&G)openInv();if(k=='f'){inp.tx=null;inp.h=1}if(k=='escape'&&G)panel(true)});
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
showTL();

function toggleFS(){const d=document.documentElement,fs=document.fullscreenElement||document.webkitFullscreenElement;if(fs){(document.exitFullscreen||document.webkitExitFullscreen).call(document);return}
 const rq=d.requestFullscreen||d.webkitRequestFullscreen;if(!rq){alert('Plein écran indisponible ici. Sur iPhone : Partager > Sur l\'écran d\'accueil, puis ouvre le jeu depuis l\'icône.');return}
 const r=rq.call(d,{navigationUI:'hide'});const lk=()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}};if(r&&r.then)r.then(lk).catch(()=>{});else lk()}

const ERA=["L'Âge des Racines","L'Âge du Feu","L'Âge des Reflets","L'Âge des Sables","L'Âge des Rouages","L'Âge des Masques","L'Âge des Failles","L'Âge des Dragons","L'Âge des Dieux","L'Âge Dernier"];
function showJournal(){const d=$('#dlg');d.hidden=false;let h='<div class="box jr"><h3>Journal du Fil</h3><h4>Prologue</h4>'+LORE.pro.map(t=>'<p>'+t+'</p>').join('');
 for(let i=0;i<=20;i++){if(st(i)=='lock')continue;const p=i>>1;if(i==20)h+='<h4>LA FIN DU TEMPS</h4>';else if(!(i&1))h+='<h4>ÈRE '+RM[p]+' · '+ERA[p]+'</h4>';const L=LORE.d[i];h+='<h5>'+DUN[i][0]+'</h5><p>'+L[0]+'</p>';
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
