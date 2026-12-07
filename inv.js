const WT={'Épée':{rg:1,cd:1,dm:1},'Dague':{rg:.8,cd:.6,dm:.7},'Hache':{rg:1,cd:1.4,dm:1.5},'Lance':{rg:1.4,cd:1.1,dm:.95}},BASE={rg:1,cd:1,dm:1};
const SN={dmg:'Dégâts',def:'Défense',hp:'PV',spd:'Vitesse',crit:'Critique'},PC=k=>k=='spd'||k=='crit'?'%':'',CN={heal:'Potion de soin',vig:'Élixir de vigueur'};
const IT=id=>S.inv.find(i=>i.id==id),eqs=()=>Object.values(S.eq).map(IT).filter(Boolean),bonus=k=>eqs().reduce((a,i)=>a+(i.st&&i.st[k]||0),0);
const wm=()=>{const w=IT(S.eq.w);return w?wtOf(w.k):BASE},pk=a=>a[Math.floor(Math.random()*a.length)];
const stStr=it=>Object.entries(it.st).map(([k,v])=>'+'+v+PC(k)+' '+SN[k]).join(', ');
function genEquip(d,tier,cat){cat=cat||pk(['w','a','r']);const b=2+d*.7+tier*2.5,rn=()=>.8+Math.random()*.4,th=DUN[d][0].replace(/^Le /,'du ').replace(/^La /,'de la ').replace(/^L'/,"de l'").replace(/^Les /,'des '),st={};let k,nm;
 if(cat=='w'){k=pk(Object.keys(WT));nm=k;st.dmg=Math.round(b*2*rn())}
 else if(cat=='a'){nm=pk(['Cotte','Plastron','Manteau','Harnais']);k=nm;st.def=Math.round(b*.8*rn())+1;st.hp=Math.round(b*3*rn())}
 else{nm=pk(['Anneau','Amulette','Talisman','Pendentif']);k=nm;const a=pk(['dmg','hp','spd','crit']);st[a]=a=='dmg'?Math.round(b*rn())+1:a=='hp'?Math.round(b*4*rn()):a=='spd'?Math.round(3+tier*1.5):Math.round(3+tier*2);if(tier>=3){const c=pk(['def','hp','crit'].filter(x=>x!=a));st[c]=c=='def'?Math.round(b*.5)+1:c=='hp'?Math.round(b*3):Math.round(2+tier)}}
 const it={id:S.nid++,cat,k,n:nm+' '+th,r:tier,st,q:1,d};S.inv.push(it);Save.write(S);return it}
function addC(k,q){const i=S.inv.find(x=>x.cat=='c'&&x.k==k);if(i)i.q+=q;else S.inv.push({id:S.nid++,cat:'c',k,n:CN[k],r:k=='heal'?1:3,st:{},q})}
function useC(it){if(!it||!G||G.dead||G.win)return false;const p=G.p;if(it.k=='heal'){if(p.hp>=maxHp())return false;p.hp=Math.min(maxHp(),p.hp+maxHp()*.4);AC.inc('heals')}else{p.bf=20;p.en=100}hSet(p.h,'use');it.q--;if(it.q<=0)S.inv.splice(S.inv.indexOf(it),1);Save.write(S);A.fx('heal');return true}
function quick(){useC(S.inv.find(x=>x.cat=='c'&&x.k=='heal'))}
(function(){if(S.items&&S.items.length){S.items.forEach(o=>S.inv.push({id:S.nid++,cat:'r',k:'Talisman',n:o.n,r:Math.max(0,RAR.indexOf(o.r)),st:{dmg:2},q:1}));S.items=[]}
 if(!S.eq.w||!IT(S.eq.w)){let w=S.inv.find(i=>i.cat=='w');if(!w){w={id:S.nid++,cat:'w',k:'Épée',n:'Épée usée',r:0,st:{dmg:2},q:1};S.inv.push(w)}S.eq.w=w.id}Save.write(S)})();
const IC={};
function motif(x,tm,rd){const r=a=>a+rd()*10;x.beginPath();if(tm=='forest'){for(let k=0;k<3;k++){x.moveTo(10+k*18,54);x.quadraticCurveTo(r(8)+k*18,34,26+k*14,r(10))}}else if(tm=='water'){for(let k=0;k<3;k++){x.moveTo(6,16+k*16);x.bezierCurveTo(20,8+k*16,34,24+k*16,58,14+k*16)}}else if(tm=='fire'){for(let k=0;k<3;k++){x.moveTo(14+k*16,58);x.quadraticCurveTo(r(2)+k*16,36,18+k*16,r(6))}}else if(tm=='gothic'){x.moveTo(12,58);x.lineTo(12,26);x.quadraticCurveTo(32,r(-6),52,26);x.lineTo(52,58)}else if(tm=='crystal'){x.moveTo(32,4);x.lineTo(54,32);x.lineTo(32,60);x.lineTo(10,32);x.closePath()}else if(tm=='desert'){for(let k=0;k<7;k++){const a=k*.9;x.moveTo(32+Math.cos(a)*14,32+Math.sin(a)*14);x.lineTo(32+Math.cos(a)*30,32+Math.sin(a)*30)}}else if(tm=='sky'){x.arc(22,38,9,3.1,6.3);x.arc(34,34,11,3.1,6.3);x.arc(46,38,8,3.1,6.3)}else if(tm=='mech'){for(let k=0;k<10;k++){const a=k*.628;x.moveTo(32+Math.cos(a)*24,32+Math.sin(a)*24);x.arc(32+Math.cos(a)*24,32+Math.sin(a)*24,2,0,7)}}else{for(let k=0;k<50;k++){const a=k*.3,rr=2+k*.55;x.lineTo(32+Math.cos(a)*rr,32+Math.sin(a)*rr)}}x.stroke()}
function ico(it){const key='i'+(it.ik||it.id)+(it.cat=='c'?it.k:'');if(IC[key])return IC[key];const rd=rng(((it.ik||it.id)||1)*131+it.r*17+7),d=it.d==null?(it.id||0)%21:it.d,dc=DUN[d][2]=='#000000'?'#6a4aa0':DUN[d][2],c=mkc(64,64),x=c.getContext('2d'),col=RC[it.r],ac=mx(dc,.35),tm=TH[d],ol='#14091c';
 let g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,ra(col,.5));g.addColorStop(1,ra(col,0));x.fillStyle=g;x.fillRect(0,0,64,64);x.save();x.strokeStyle=ra(mx(dc,.5),.4);x.lineWidth=1.6;x.lineCap='round';motif(x,tm,rd);x.restore();
 x.lineCap='round';x.lineJoin='round';x.strokeStyle=ol;x.lineWidth=2;const mt=x.createLinearGradient(14,10,50,54);mt.addColorStop(0,'#fff');mt.addColorStop(1,mx(rd()<.5?col:dc,-.25));x.fillStyle=mt;const gem=(px,py,rr)=>{x.save();x.fillStyle=ac;x.shadowColor=ac;x.shadowBlur=6;blob(x,px,py,rr,5+Math.floor(rd()*3),.2,rd);x.fill();x.stroke();x.restore()},eng=(n,L)=>{x.save();x.strokeStyle='rgba(20,9,28,.55)';x.lineWidth=1;for(let k=0;k<n;k++){const yy=-L*.2-rd()*L*.6;x.beginPath();x.moveTo(-1.2,yy);x.lineTo(1.2,yy-2-rd()*3);x.stroke()}x.restore()};
 if(it.cat=='w'&&SECW[it.k]){x.save();x.translate(30,32);x.rotate(-.95);x.scale(.92,.92);x.translate(-14,0);wsSec(x,it.k);x.restore()}
 if(it.cat=='w'&&WS[it.k]){x.save();x.translate(32,32);x.rotate(-1.0);x.scale(1.2,1.2);x.translate(-18,0);wsDraw(x,it.k,it.vi||0);x.restore()}
 else if(it.cat=='w'&&['Épée','Dague','Hache','Lance'].includes(it.k)){const T={'Épée':[1.55,-14],'Dague':[2.6,-6],'Hache':[1.55,-13],'Lance':[1.1,-18]}[it.k];x.save();x.translate(32,32);x.rotate(-.85);x.scale(T[0],T[0]);x.translate(T[1],0);wStd(x,it.k,0,it.vi!=null?it.vi:((it.ik||it.id||0)%9),RC[it.r]);x.restore()}
 else if(it.cat=='w'){x.save();x.translate(32,32);x.rotate(.45+rd()*.5);const gt=Math.floor(rd()*3);x.strokeStyle='#6a4426';x.lineWidth=4;x.beginPath();x.moveTo(0,it.k=='Hache'?-14:10);x.lineTo(0,it.k=='Lance'?28:22);x.stroke();x.strokeStyle='rgba(30,16,8,.6)';x.lineWidth=1;for(let k=0;k<4;k++){x.beginPath();x.moveTo(-2,14+k*3);x.lineTo(2,12+k*3);x.stroke()}x.strokeStyle=ol;x.lineWidth=2;x.fillStyle=mt;
  if(it.k=='Épée'){const L=21+rd()*9,w=2.4+rd()*2.6,cv=(rd()-.5)*9,sr=rd()<.3;x.beginPath();x.moveTo(0,-L-3);x.quadraticCurveTo(w+cv,-L/2,w,8);x.lineTo(-w,8);x.quadraticCurveTo(-w+cv,-L/2,0,-L-3);x.fill();x.stroke();eng(2+Math.floor(rd()*3),L);x.strokeStyle='#d9b45a';x.lineWidth=3.4;x.beginPath();if(gt==0){x.moveTo(-9,10);x.lineTo(9,10)}else if(gt==1){x.moveTo(-9,7);x.quadraticCurveTo(0,13,9,7)}else{x.moveTo(-5,10);x.quadraticCurveTo(-11,6,-10,1);x.moveTo(5,10);x.quadraticCurveTo(11,6,10,1);x.moveTo(-5,10);x.lineTo(5,10)}x.stroke();gem(0,24,2.8)}
  else if(it.k=='Dague'){const L=12+rd()*7,wv=rd()<.5;x.beginPath();x.moveTo(0,-L);if(wv){x.bezierCurveTo(4,-L*.7,-3,-L*.4,3,-L*.1);x.lineTo(3,8);x.lineTo(-3,8);x.bezierCurveTo(-3,-L*.3,3,-L*.6,0,-L)}else{x.quadraticCurveTo(5+rd()*3,-L*.4,3.4,8);x.lineTo(-3.4,8);x.quadraticCurveTo(-5-rd()*3,-L*.4,0,-L)}x.fill();x.stroke();x.strokeStyle='#d9b45a';x.lineWidth=3;x.beginPath();x.moveTo(-7,10);x.lineTo(7,10);x.stroke();gem(0,24,2.4)}
  else if(it.k=='Hache'){const hd=Math.floor(rd()*3),s2=1+rd()*.4;x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(20*s2,-22,17*s2,-2);x.quadraticCurveTo(8,-8,0,-6);x.fill();x.stroke();if(hd==1){x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(-20*s2,-22,-17*s2,-2);x.quadraticCurveTo(-8,-8,0,-6);x.fill();x.stroke()}else if(hd==2){x.beginPath();x.moveTo(0,-20);x.lineTo(0,-30);x.lineTo(3,-20);x.fill();x.stroke()}gem(0,-13,2.2);eng(2,20)}
  else{const tp=hd=>hd,ty=Math.floor(rd()*3);x.fillStyle=mt;x.beginPath();if(ty==0){x.moveTo(0,-34);x.quadraticCurveTo(7,-24,0,-16);x.quadraticCurveTo(-7,-24,0,-34)}else if(ty==1){x.moveTo(0,-34);x.lineTo(3,-22);x.lineTo(-3,-22);x.closePath();x.moveTo(-8,-26);x.lineTo(-6,-16);x.lineTo(-3,-22);x.moveTo(8,-26);x.lineTo(6,-16);x.lineTo(3,-22)}else{x.moveTo(0,-34);x.lineTo(5,-24);x.lineTo(2,-24);x.lineTo(6,-16);x.lineTo(-6,-16);x.lineTo(-2,-24);x.lineTo(-5,-24);x.closePath()}x.fill();x.stroke();x.fillStyle=ac;x.beginPath();x.moveTo(0,-14);x.lineTo(10,-10);x.lineTo(0,-6);x.closePath();x.fill()}x.restore()}
 else if(it.cat=='a'&&['Cotte','Plastron','Manteau','Harnais'].includes(it.k)){iArmor(x,it.k,col,dc,it.r,it.ik||it.id||0)}
 else if(it.cat=='r'&&['Anneau','Amulette','Talisman','Pendentif'].includes(it.k)){iRelic(x,it.k,col,dc,it.r,it.ik||it.id||0)}
 else if(it.cat=='c'){iPotion(x,it.k,col,it.ik||it.id||0)}
 else if(it.cat=='a'){const bc=mx(rd()<.5?col:dc,-.2+rd()*.3);x.fillStyle=bc;x.beginPath();
  if(it.k=='Cotte'){x.moveTo(20,12);x.quadraticCurveTo(32,8,44,12);x.lineTo(52,26);x.lineTo(44,30);x.lineTo(44,54);x.lineTo(20,54);x.lineTo(20,30);x.lineTo(12,26);x.closePath();x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.5)';for(let a=0;a<5;a++)for(let b2=0;b2<5;b2++){x.beginPath();x.arc(24+b2*4+(a%2)*2,22+a*6,1.2,0,7);x.fill()}}
  else if(it.k=='Plastron'){x.moveTo(18,12);x.quadraticCurveTo(32,6,46,12);x.lineTo(48,34);x.quadraticCurveTo(32,56,16,34);x.closePath();x.fill();x.stroke();x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=1.6;x.beginPath();x.moveTo(32,10);x.lineTo(32,46);for(let k=0;k<3;k++){x.moveTo(22,22+k*7);x.quadraticCurveTo(32,26+k*7,42,22+k*7)}x.stroke();x.fillStyle=mx(col,.2);for(const s of[-1,1]){blob(x,32+s*20,14,6,6,.2,rd);x.fill();x.stroke()}}
  else if(it.k=='Manteau'){x.moveTo(32,8);x.quadraticCurveTo(14,20,10,56);x.quadraticCurveTo(32,48,54,56);x.quadraticCurveTo(50,20,32,8);x.fill();x.stroke();x.fillStyle=mx(bc,-.4);x.beginPath();x.moveTo(24,14);x.quadraticCurveTo(32,4,40,14);x.quadraticCurveTo(32,24,24,14);x.fill();x.stroke()}
  else{x.moveTo(22,14);x.lineTo(42,14);x.lineTo(46,50);x.lineTo(18,50);x.closePath();x.fill();x.stroke();x.strokeStyle='#7a5230';x.lineWidth=3;x.beginPath();x.moveTo(20,16);x.lineTo(44,46);x.moveTo(44,16);x.lineTo(20,46);x.stroke();x.fillStyle=mx(col,.3);for(const s of[-1,1]){blob(x,32+s*17,14,5,6,.2,rd);x.fill();x.stroke()}x.fillStyle='#d9b45a';x.fillRect(28,30,8,6)}
  gem(32,28+rd()*6,3+rd()*1.6)}
 else if(it.cat=='r'){x.strokeStyle=ol;if(it.k=='Anneau'){x.lineWidth=8;x.strokeStyle='#d9b45a';x.beginPath();x.arc(32,36,14,0,7);x.stroke();x.lineWidth=2;x.strokeStyle=ol;x.beginPath();x.arc(32,36,18,0,7);x.stroke();gem(32,20,6+rd()*3)}
  else if(it.k=='Amulette'){x.lineWidth=2;x.strokeStyle='#d9b45a';x.beginPath();x.moveTo(12,6);x.quadraticCurveTo(32,34,52,6);x.stroke();x.fillStyle=mt;x.strokeStyle=ol;x.beginPath();const sh=Math.floor(rd()*3);if(sh==0){x.moveTo(32,26);x.lineTo(44,32);x.quadraticCurveTo(44,48,32,58);x.quadraticCurveTo(20,48,20,32)}else if(sh==1){x.ellipse(32,42,11,14,0,0,7)}else{for(let k=0;k<10;k++){const a=k*.628-1.57,rr=k%2?7:14;x.lineTo(32+Math.cos(a)*rr,42+Math.sin(a)*rr)}}x.closePath();x.fill();x.stroke();gem(32,42,4+rd()*2)}
  else if(it.k=='Talisman'){x.fillStyle=mt;blob(x,32,32,20,7+Math.floor(rd()*3),.25,rd);x.fill();x.stroke();x.strokeStyle=ac;x.lineWidth=2.4;x.beginPath();const n=3+Math.floor(rd()*3);for(let k=0;k<n;k++){x.moveTo(20+rd()*24,20+rd()*24);x.lineTo(20+rd()*24,20+rd()*24)}x.stroke()}
  else{x.fillStyle='#d9b45a';x.beginPath();x.moveTo(27,6);x.lineTo(37,6);x.lineTo(34,14);x.lineTo(30,14);x.closePath();x.fill();x.stroke();x.fillStyle=mt;x.beginPath();x.moveTo(32,14);x.quadraticCurveTo(52,36,32,58);x.quadraticCurveTo(12,36,32,14);x.fill();x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.beginPath();x.moveTo(26,26);x.quadraticCurveTo(22,36,28,46);x.stroke();gem(32,38,3+rd()*2)}}
 else{x.fillStyle=it.k=='heal'?'#e84a5a':'#e8b84a';x.beginPath();x.moveTo(26,10);x.lineTo(38,10);x.lineTo(38,22);x.quadraticCurveTo(54,30,50,44);x.quadraticCurveTo(48,58,32,58);x.quadraticCurveTo(16,58,14,44);x.quadraticCurveTo(10,30,26,22);x.closePath();x.fill();x.stroke();x.fillStyle='#8a5a2a';x.beginPath();x.moveTo(25,10);x.quadraticCurveTo(32,3,39,10);x.closePath();x.fill();x.stroke();x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=2;x.beginPath();x.moveTo(22,38);x.quadraticCurveTo(22,46,28,50);x.stroke();if(it.k=='heal'){x.strokeStyle='#fff';x.lineWidth=3;x.beginPath();x.moveTo(32,32);x.lineTo(32,44);x.moveTo(26,38);x.lineTo(38,38);x.stroke()}else{x.fillStyle='#fff7c0';for(const[a,b2] of[[28,34],[36,40],[31,47]]){blob(x,a,b2,2.2,5,.2,rd);x.fill()}}}
 rdIconPaint(c,it);return IC[key]=c.toDataURL()}

/* v25 : Équiper le meilleur — arme, armure et 2 reliques */
const bW=()=>8+S.lvl*3,
 wSc=it=>{const w=wtOf(it.k);return(bW()+(it.st.dmg||0))*w.dm/w.cd*(1+(w.rg-1)*.15)},
 aSc=it=>(it.st.hp||0)+(it.st.def||0)*8,
 rSc=it=>{const mh=maxHp(),a=bW()+bonus('dmg');return(it.st.dmg||0)/a*100+(it.st.crit||0)+(it.st.spd||0)*.6+(it.st.hp||0)/mh*60+(it.st.def||0)*8/mh*60},
 bestOf=(cat,f,n)=>S.inv.filter(i=>i.cat==cat).sort((a,b)=>f(b)-f(a)||b.r-a.r||b.id-a.id).slice(0,n);
function equipBest(){AC.inc('best');const o=JSON.stringify(S.eq),w=bestOf('w',wSc,1)[0],a=bestOf('a',aSc,1)[0],r=bestOf('r',rSc,2);
 if(w)S.eq.w=w.id;if(a)S.eq.a=a.id;
 if(r[0])S.eq.r1=r[0].id;if(r[1])S.eq.r2=r[1].id;else if(r[0])S.eq.r2=null;
 if(G&&G.p)G.p.hp=Math.min(G.p.hp,maxHp());
 const ch=JSON.stringify(S.eq)!=o;Save.write(S);return ch}
let bmsg='';
let tab='w',sel=null;
const eqSlot=it=>it.cat=='r'?(!S.eq.r1?'r1':!S.eq.r2?'r2':'r1'):it.cat;
function openInv(){const d=document.getElementById('dlg');d.hidden=false;if(G)G.paused=true;sel=null;bmsg='';d.onclick=ie;rinv()}
function ie(e){const a=e.target.closest('[data-a]');if(!a)return;e.stopPropagation();const t=a.dataset.a,d=document.getElementById('dlg');if((t=='eq'||t=='del'||t=='use')&&!IT(sel)){sel=null;rinv();return}
 if(t=='best'){bmsg=equipBest()?'Meilleur équipement équipé.':'Tu portes déjà le meilleur équipement.';sel=null}
 else if(t=='close'){bmsg='';d.hidden=true;d.onclick=null;if(G)G.paused=false;return}
 if(t=='tab'){bmsg='';tab=a.dataset.t;sel=null}
 else if(t=='sel'){const id=+a.dataset.i;if(id&&IT(id)){bmsg='';sel=id;tab=IT(id).cat}else sel=null}
 else if(t=='eq'){const it=IT(sel),cur=Object.keys(S.eq).find(k=>S.eq[k]==it.id);if(cur)S.eq[cur]=null;else S.eq[eqSlot(it)]=it.id;Save.write(S)}
 else if(t=='del'){const it=IT(sel);if(it&&SECW[it.k]){bmsg='Une arme secrète ne peut pas être jetée.';rinv();return}Object.keys(S.eq).forEach(k=>{if(S.eq[k]==it.id)S.eq[k]=null});S.inv.splice(S.inv.indexOf(it),1);sel=null;Save.write(S)}
 else if(t=='use'){if(useC(IT(sel)))sel=null}
 rinv()}
function rinv(){const d=document.getElementById('dlg'),cur=sel&&IT(sel),E=['w','a','r1','r2'],LB={w:'Arme',a:'Armure',r1:'Relique',r2:'Relique'},eqd=it=>Object.values(S.eq).includes(it.id);
 const bg=it=>'border-color:'+RC[it.r]+';background-image:url('+ico(it)+')';
 let h='<div class="box ib"><div class=eqrow>'+E.map(k=>{const it=IT(S.eq[k]);return'<div class=sl data-a=sel data-i="'+(it?it.id:'')+'" style="'+(it?bg(it):'')+'">'+(it?'':'<small>'+LB[k]+'</small>')+'</div>'}).join('')+'</div>';
 h+='<div class=stt>Dégâts '+Math.round(dmgP()*wm().dm)+' · Défense '+bonus('def')+' · PV '+maxHp()+' · Vitesse +'+bonus('spd')+'% · Critique '+Math.round(8+S.lvl*.4+bonus('crit'))+'%</div><div class=bst><button data-a=best>Équiper le meilleur</button>'+(bmsg?'<small>'+bmsg+'</small>':'')+'</div><div class=tabs>';
 h+=[['w','Armes'],['a','Armures'],['r','Reliques'],['c','Potions']].map(t=>'<button data-a=tab data-t='+t[0]+(tab==t[0]?' class=on':'')+'>'+t[1]+'</button>').join('')+'</div><div class=grid>';
 h+=(S.inv.filter(i=>i.cat==tab).sort((a,b)=>b.r-a.r).map(it=>'<div class=gs data-a=sel data-i='+it.id+' style="'+bg(it)+(sel==it.id?';box-shadow:0 0 12px '+RC[it.r]:'')+'">'+(it.cat=='c'?'<b>x'+it.q+'</b>':'')+(eqd(it)?'<i>E</i>':'')+'</div>').join('')||'<small>Aucun objet</small>')+'</div><div class=det>';
 if(cur){const o=IT(S.eq[eqSlot(cur)]),e2=eqd(cur);h+='<b style="color:'+RC[cur.r]+'">'+cur.n+'</b> <small>'+RAR[cur.r]+'</small><br>';
  if(cur.cat=='c')h+=cur.k=='heal'?'Rend 40 % de ta vie.':'Dégâts +50 % pendant 20 s, énergie remplie.';
  else{h+=Object.keys(cur.st).map(k=>{const df=e2||!o?0:cur.st[k]-(o.st[k]||0);return SN[k]+' +'+cur.st[k]+PC(k)+(df?' <span style="color:'+(df>0?'#7e7':'#e77')+'">('+(df>0?'+':'')+df+')</span>':'')}).join(' · ');
   if(cur.cat=='w'){const w=wtOf(cur.k);h+='<br><small>Portée x'+w.rg+' · Délai x'+w.cd+' · Puissance x'+w.dm+'</small>';const sw=SECW[cur.k];if(sw)h+='<br><small style="color:'+sw.col+'"><b>'+sw.skn+'</b> — '+sw.skd+'</small>'}}
  h+='<br>'+(cur.cat=='c'?(G?'<button data-a=use>Utiliser</button>':'<small>À utiliser en donjon</small>'):'<button data-a=eq>'+(e2?'Retirer':'Équiper')+'</button>')+'<button data-a=del>Jeter</button>'}
 else h+='<small>Touche un objet pour voir ses détails.</small>';
 d.innerHTML=h+'</div><button data-a=close>Fermer</button></div>'}
