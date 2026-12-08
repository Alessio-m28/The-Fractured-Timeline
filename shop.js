/* v28 : argent, boutique (timeline) et place du marché (avant chaque boss).
   Le catalogue compte exactement 63 objets = 21 donjons x 3 places de marché : chaque objet apparaît dans UN seul marché par timeline,
   et la répartition est mélangée avec une graine propre à la timeline (S.seed) : elle change à chaque « Recommencer la timeline ». */
const fmt=n=>String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
function giveGold(n){n=Math.round(n*(1+.15*((S.tal&&S.tal.au)||0)));S.gold=(S.gold||0)+n;AC.dirty=1;return n}

/* ---- catalogue ---- */
const SHA=['Cotte','Plastron','Manteau','Harnais'],SHR=['Anneau','Amulette','Talisman','Pendentif'],SHP=[150,400,1100,2800,6500,14000],SH_FIN=30000;
const SHOPC=[];
(function(){
 const th=d=>DUN[d][0].replace(/^Le /,'du ').replace(/^La /,'de la ').replace(/^L'/,"de l'").replace(/^Les /,'des '),r10=p=>Math.round(p/10)*10;
 const add=c=>{c.k=SHOPC.length;c.ik=2000+c.k;SHOPC.push(c);return c};
 WSET.forEach(w=>add({cat:'w',kind:w.kind,vi:w.vi,n:w.n,r:w.r,d:(w.vi*3+Object.keys(WS).indexOf(w.kind))%21,st:w.st,price:w.price}));
 SHA.forEach((kd,ki)=>[0,1,2,3,4,5].forEach(t=>{const d=Math.min(20,t*4+ki),b=2+d*.7+t*2.5,f=(ki-1.5)*.15;add({cat:'a',kind:kd,n:kd+' '+th(d),r:t,d,st:{def:Math.round(b*.8*(1+f))+1,hp:Math.round(b*3*(1-f))},price:r10(SHP[t]*(1+ki*.05))})}));
 SHR.forEach((kd,ki)=>[1,3,5].forEach(t=>{const d=Math.min(20,t*4+ki),b=2+d*.7+t*2.5,st={};
  if(ki==0)st.dmg=Math.round(b)+1;else if(ki==1)st.hp=Math.round(b*4);else if(ki==2)st.crit=3+t*2;else st.spd=Math.round(3+t*1.5);
  if(t>=3){if(ki==0)st.def=Math.round(b*.5)+1;else if(ki==1)st.crit=2+t;else if(ki==2)st.hp=Math.round(b*3);else st.def=Math.round(b*.5)+1}
  add({cat:'r',kind:kd,n:kd+' '+th(d),r:t,d,st,price:r10(SHP[t]*.8*(1+ki*.05))})}));
 add({cat:'c',kind:'heal',n:'Potion de soin',r:1,d:0,st:{},q:1,price:150});
 add({cat:'c',kind:'heal',n:'5 potions de soin',r:2,d:0,st:{},q:5,price:600});
 add({cat:'c',kind:'vig',n:'Élixir de vigueur',r:3,d:0,st:{},q:1,price:450});
 /* l'objet le plus cher : il faut avoir terminé le jeu pour l'acheter */
 const u=SHOPC.find(c=>c.cat=='w'&&c.kind=='Katana'&&c.vi==6);u.fin=1;u.d=20;u.price=SH_FIN;
})();
/* v69 : les 5 Armes Secrètes — une catégorie à part, 100 000 pièces, une seule par sauvegarde */
SECWORDS.forEach((kd,i)=>SHOPC.push({k:SHOPC.length,ik:3000+i,cat:'w',sec:1,kind:kd,vi:0,n:SECW[kd].n,r:6,d:20,st:SECW[kd].st,price:SECW[kd].price}));
const shIt=c=>({id:c.ik,ik:c.ik,cat:c.cat,k:c.kind,vi:c.vi,n:c.n,r:c.r,d:c.d,st:c.st,q:c.q||1});
const shOwned=c=>c.sec?!!(S.sec&&S.sec[c.ik]):(c.cat!='c'&&S.inv.some(i=>i.ik==c.ik));
const shLock=c=>c.fin&&!S.done.includes(20)?'Terminer le jeu':'';
function shGive(c){if(c.cat=='c')addC(c.kind,c.q||1);else S.inv.push({id:S.nid++,ik:c.ik,cat:c.cat,k:c.kind,vi:c.vi,n:c.n,r:c.r,st:Object.assign({},c.st),q:1,d:c.d});Save.write(S)}
const shStr=c=>c.sec?(Object.entries(c.st).map(([k,v])=>'+'+v+PC(k)+' '+SN[k]).join(' · ')+' · '+SECW[c.kind].skn):c.cat=='c'?(c.kind=='heal'?'Rend 40 % de ta vie.':'Dégâts +50 % pendant 20 s, énergie remplie.'):Object.entries(c.st).map(([k,v])=>'+'+v+PC(k)+' '+SN[k]).join(', ')+(c.cat=='w'?' · portée x'+wtOf(c.kind).rg+', délai x'+wtOf(c.kind).cd+', puissance x'+wtOf(c.kind).dm:'');

/* ---- répartition dans les marchés : permutation mélangée par la graine de la timeline ---- */
let MKC={sd:0};
function mkSeed(){if(S.mkv!=29){S.mkv=29;S.mk={};S.seed=Math.floor(Math.random()*2147483000)+1;Save.write(S)}if(!S.seed){S.seed=Math.floor(Math.random()*2147483000)+1;Save.write(S)}return S.seed}
function mkOffers(d){const sd=mkSeed();if(MKC.sd!=sd){const r=rng(sd),a=SHOPC.map((c,i)=>c.cat=='w'?i:-1).filter(i=>i>=0);for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}const r2=rng(sd*7+3);MKC={sd,a,disc:a.map(()=>Math.round((.105+r2()*.145)*1000)/1000),free:Math.floor(rng((sd*31+11)%2147483646+1)()*a.length)}}
 return[0,1,2].map(s=>{const i=d*3+s,c=SHOPC[MKC.a[i]],fr=i==MKC.free,ds=fr?0:MKC.disc[i];return{c,slot:s,disc:ds,free:fr,price:fr?0:mkPrice(c.price,ds)}})}
/* prix du marché : 75 % de réduction au minimum, jamais 90 % (borné après arrondi à la dizaine) */
const mkPrice=(p,r)=>Math.min(Math.floor(p*.25/10)*10,Math.max(Math.ceil(p*.105/10)*10,Math.round(p*r/10)*10));
const mkSold=(d,s)=>!!(S.mk&&S.mk[d]&&S.mk[d][s]);

/* ---- fenêtres ---- */
let shTab='w';
const shRow=(c,btn,ex,cls)=>{const it=shIt(c);return'<div class="sr'+(cls?' '+cls:'')+'"><div class=si style="border-color:'+RC[c.r]+';background-image:url('+ico(it)+')"></div><div class=sd><b style="color:'+RC[c.r]+'">'+c.n+'</b> <small>'+RAR[c.r]+'</small><span>'+shStr(c)+'</span>'+(ex||'')+'</div>'+btn+'</div>'};
function shBtn(c,price,disabledWhy,attr){const g=S.gold||0;if(disabledWhy)return'<button disabled>'+disabledWhy+'</button>';return'<button '+attr+(g<price?' disabled':'')+(price==0?' class=free':'')+'>'+(price==0?'GRATUIT':fmt(price)+' ●')+'</button>'}
/* ---- v69 : présentation premium des armes secrètes ---- */
const secRow=c=>{const w=SECW[c.kind],ow=shOwned(c),poor=!ow&&(S.gold||0)<c.price;
 return '<div class="sr sec'+(ow?' own':'')+'"><div class=si style="border-color:'+w.col+';background-image:url('+ico(shIt(c))+')"></div>'+
  '<div class=sd><b style="color:'+w.col+'">'+w.n+'</b> <small class=secb>Arme secrète</small>'+
  '<span class=sdesc>'+w.d+'</span>'+
  '<span class=sst>'+Object.entries(c.st).map(([k,v])=>'+'+v+PC(k)+' '+SN[k]).join(' · ')+'</span>'+
  '<span class=sk><b>'+w.skn+'</b> — '+w.skd+' <em>'+w.scd+' s de recharge</em></span>'+
  (poor?'<span class=poor>Il te manque '+fmt(c.price-(S.gold||0))+' ●</span>':'')+
  '</div>'+shBtn(c,c.price,ow?'Possédée':null,'data-b='+c.k)+'</div>'};
function secGet(c){const d=document.getElementById('dlg'),w=SECW[c.kind];
 d.innerHTML='<div class="box jr secget"><div class=rays></div><small>ARME SECRÈTE OBTENUE</small><div class=sgi style="background-image:url('+ico(shIt(c))+')"></div><h3 style="color:'+w.col+'">'+w.n+'</h3><p class=sk><b>'+w.skn+'</b> — '+w.skd+'</p><p class=tot>−'+fmt(c.price)+' ● · il te reste '+fmt(S.gold||0)+' ●</p><button id=sgok>Continuer</button></div>';
 d.onclick=e=>{if(e.target.id=='sgok'||e.target===d){d.onclick=null;showShop('Arme secrète obtenue : '+w.n)}}}
function shScroll(d,f){const b=d.querySelector('.box'),t=b?b.scrollTop:0;f();const n=d.querySelector('.box');if(n)n.scrollTop=t}

/* confirmation avant tout achat d'équipement (armes, armures, reliques) */
function shAsk(c,price,yes,no){const d=document.getElementById('dlg');
 d.innerHTML='<div class="box jr shp"><h3>Confirmer l\'achat</h3>'+shRow(c,'')+'<p class=tot>'+(price?'Prix : '+fmt(price)+' ● · il te restera '+fmt((S.gold||0)-price)+' ●':'Cet objet est offert : tu ne paies rien.')+'</p><div class=cf><button id=cfn>Annuler</button><button id=cfy class=free>'+(price?'Acheter pour '+fmt(price)+' ●':'Prendre gratuitement')+'</button></div></div>';
 d.onclick=e=>{if(e.target.closest('#cfy'))yes();else if(e.target.closest('#cfn')||e.target===d)no()}}
function showShop(msg){if(G)return;const d=document.getElementById('dlg');d.hidden=false;
 shScroll(d,()=>{const L=shTab=='s'?SHOPC.filter(c=>c.sec):SHOPC.filter(c=>c.cat==shTab&&!c.sec).sort((a,b)=>a.price-b.price);
  d.innerHTML='<div class="box jr shp"><h3>Boutique</h3><p class=tot>● '+fmt(S.gold||0)+' pièces'+(msg?' · '+msg:'')+'</p><div class=tabs>'+[['w','Armes'],['a','Armures'],['r','Reliques'],['c','Potions'],['s','Secrètes']].map(t=>'<button data-t='+t[0]+(shTab==t[0]?' class=on':'')+'>'+t[1]+'</button>').join('')+'</div>'+
  (shTab=='s'?L.map(secRow).join(''):L.map(c=>{const ow=shOwned(c),lk=shLock(c);return shRow(c,shBtn(c,c.price,ow?'Possédé':lk,'data-b='+c.k))}).join(''))+
  '<p class=lk>Les prix sont élevés : les pièces viennent des ennemis, des coffres, des énigmes, des boss et des succès. Les 63 armes de la boutique n\'existent pas dans les coffres et sont toutes plus puissantes que n\'importe quelle arme de coffre. L\'objet le plus cher se débloque quand le jeu est terminé. Chaque donjon a aussi sa place du marché, avec 3 armes à prix réduit.</p>'+(shTab=='s'?'<p class=lk>Les cinq Armes Secrètes coûtent 100 000 pièces chacune et ne s\'achètent qu\'une fois par sauvegarde. Elles ne tombent jamais des coffres ni du marché. Leur compétence s\'utilise en combat avec le bouton Compétence.</p>':'')+'<button id=shx>Fermer</button></div>'});
 d.onclick=e=>{const t=e.target.closest('[data-t]');if(t){shTab=t.dataset.t;showShop();return}const b=e.target.closest('[data-b]');if(b&&!b.disabled){const c=SHOPC[+b.dataset.b];if(c&&!shOwned(c)&&!shLock(c)&&(S.gold||0)>=c.price){const go=()=>{if((shOwned(c)&&c.cat!='c')||(S.gold||0)<c.price)return showShop();S.gold-=c.price;if(c.sec){(S.sec||(S.sec={}))[c.ik]=1;shGive(c);Save.write(S);secGet(c);return}shGive(c);showShop('Acheté : '+c.n)};if(c.cat=='c')go();else shAsk(c,c.price,go,()=>showShop());return}}
  if(e.target.id=='shx'||e.target===d){d.hidden=true;d.onclick=null}}}

function openMarket(){const d=document.getElementById('dlg'),dn=G.d;if(!G.room.mk)return;d.hidden=false;G.paused=true;mkRender('');
 const mk=e=>{const b=e.target.closest('[data-m]');if(b&&!b.disabled){const o=mkOffers(dn)[+b.dataset.m];if(o&&!mkSold(dn,o.slot)&&!shOwned(o.c)&&!shLock(o.c)&&(S.gold||0)>=o.price){
   const go=()=>{if(mkSold(dn,o.slot)||shOwned(o.c)||(S.gold||0)<o.price){mkRender('');d.onclick=mk;return}S.gold-=o.price;(S.mk||(S.mk={}));(S.mk[dn]||(S.mk[dn]=[0,0,0]))[o.slot]=1;shGive(o.c);mkRender('Acheté : '+o.c.n);d.onclick=mk;AC.chk()};
   shAsk(o.c,o.price,go,()=>{mkRender('');d.onclick=mk});return}}
  if(e.target.id=='shx'||e.target===d){d.hidden=true;d.onclick=null;G.paused=false}};d.onclick=mk}
function mkRender(msg){const d=document.getElementById('dlg'),dn=G.d;
 shScroll(d,()=>{d.innerHTML='<div class="box jr shp"><h3>La place du marché</h3><p class=tot>● '+fmt(S.gold||0)+' pièces'+(msg?' · '+msg:'')+'</p>'+
  mkOffers(dn).map((o,i)=>{const sold=mkSold(dn,o.slot),ow=shOwned(o.c),lk=shLock(o.c),why=sold?'Vendu':ow?'Possédé':lk;
   return shRow(o.c,shBtn(o.c,o.price,why,'data-m='+i),o.free?'<em class=pr>★ OFFERT : un seul objet gratuit par timeline, c\'est celui-ci !</em>':'<em class=pr><s>'+fmt(o.c.price)+' ●</s> −'+Math.round((1-o.price/o.c.price)*100)+' %</em>',o.free?'fr':'')}).join('')+
  '<p class=lk>Un seul exemplaire de chaque objet. Prix réduits, mais pas pour longtemps : le boss t\'attend derrière la porte.</p><button id=shx>Fermer</button></div>'})}

/* ---- l'étal du marché, dessiné dans la salle ---- */
const SIM={};const sIm=it=>{const u=ico(it);return SIM[u]||(SIM[u]=Object.assign(new Image(),{src:u}))};
function stall(){const t=G.t,of=mkOffers(G.d);X.save();
 X.fillStyle='#0007';X.beginPath();X.ellipse(0,6,74,13,0,0,7);X.fill();
 X.fillStyle='#4a3220';X.fillRect(-60,-110,5,110);X.fillRect(55,-110,5,110);
 X.fillStyle='#6b4a2a';X.fillRect(-60,-34,120,34);X.fillStyle='#8a6038';X.fillRect(-62,-38,124,9);
 for(let i=0;i<8;i++){X.fillStyle=i%2?'#e8c872':'#a33';X.beginPath();X.moveTo(-64+i*16,-112);X.lineTo(-48+i*16,-112);X.lineTo(-46+i*16,-84+Math.sin(t*2+i)*1.5);X.lineTo(-62+i*16,-84+Math.sin(t*2+i)*1.5);X.fill()}
 for(let k=0;k<3;k++){const o=of[k],gone=mkSold(G.d,o.slot)||shOwned(o.c),im=sIm(shIt(o.c)),x=-36+k*36,y=-86-Math.sin(t*2+k)*2;
  if(o.free&&!gone){X.save();X.globalCompositeOperation='lighter';X.globalAlpha=.55+.25*Math.sin(t*5);X.drawImage(glow('#ffd24a'),x-30,y-8,60,60);X.restore()}X.globalAlpha=gone?.25:1;X.fillStyle=RC[o.c.r];X.globalAlpha=gone?.12:.35;X.beginPath();X.arc(x,y+22,19,0,7);X.fill();X.globalAlpha=gone?.3:1;if(im.complete&&im.naturalWidth)X.drawImage(im,x-16,y+6,32,32);X.globalAlpha=1}
 X.globalCompositeOperation='lighter';for(const sx of[-1,1]){const f=.8+.2*Math.sin(t*7+sx);X.globalAlpha=.7*f;X.drawImage(glow('#ffc060'),sx*66-26,-102-26+8,52,52)}X.globalAlpha=1;X.globalCompositeOperation='source-over';
 X.fillStyle='#2a1f3a';X.beginPath();X.moveTo(76,0);X.lineTo(84,-52);X.lineTo(102,-52);X.lineTo(110,0);X.fill();X.fillStyle='#e8c872';X.beginPath();X.arc(93,-60,8,0,7);X.fill();X.fillStyle='#1a1330';X.beginPath();X.arc(93,-62,8,3.2,6.2);X.fill();
 X.restore()}
