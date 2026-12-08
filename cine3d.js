// Cinématiques 3D : moteur logiciel (perspective, tri en profondeur, brouillard, ombrage) + mise en scène par donjon/boss
const V3={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nr:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]}};
const sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u)},lp=(a,b,u)=>a+(b-a)*u,cp=(v,a,b)=>Math.max(a,Math.min(b,v)),rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},mc=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u],ob=u=>{u=cp(u,0,1);return 1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2)};
let F3=[],S3=[];const HC=mkc(160,160),LD=V3.nr([.4,.9,.5]),LD2=V3.nr([-.62,.22,-.68]);
function box3(x,y,z,w,h,d,c,em){const a=x-w/2,b=x+w/2,e=y,f=y+h,g=z-d/2,k=z+d/2;[[[a,e,g],[b,e,g],[b,f,g],[a,f,g]],[[a,e,k],[b,e,k],[b,f,k],[a,f,k]],[[a,e,g],[a,e,k],[a,f,k],[a,f,g]],[[b,e,g],[b,e,k],[b,f,k],[b,f,g]],[[a,f,g],[b,f,g],[b,f,k],[a,f,k]]].forEach(p=>pf(p,c,em))}
let TR=null,HZ=0;const tp=v=>{if(!TR)return v;let x=v[0]*TR.s,y=v[1]*TR.s;const z=v[2]*TR.s,c=Math.cos(TR.ry),s=Math.sin(TR.ry);if(TR.pz){const cz=Math.cos(TR.pz),sz=Math.sin(TR.pz),x2=x*cz-y*sz;y=x*sz+y*cz;x=x2}return[x*c+z*s+TR.x,y+TR.y,-x*s+z*c+TR.z]},tn=v=>{if(!TR)return v;let x=v[0],y=v[1];const z=v[2];if(TR.pz){const cz=Math.cos(TR.pz),sz=Math.sin(TR.pz),x2=x*cz-y*sz;y=x*sz+y*cz;x=x2}const c=Math.cos(TR.ry),s=Math.sin(TR.ry);return[x*c+z*s,y,-x*s+z*c]},pf=(p,c,em,fl,nn)=>F3.push({p:TR?p.map(tp):p,c,em,fl,nn:nn?nn.map(tn):null});
function prism3(x,y,z,r0,r1,h,c,n,em){n=n||8;for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,c0=Math.cos(a0),s0=Math.sin(a0),c1=Math.cos(a1),s1=Math.sin(a1);pf([[x+c0*r0,y,z+s0*r0],[x+c1*r0,y,z+s1*r0],[x+c1*r1,y+h,z+s1*r1],[x+c0*r1,y+h,z+s0*r1]],c,em,0,[[c0,0,s0],[c1,0,s1],[c1,0,s1],[c0,0,s0]])}}
function limb3(a,b,r0,r1,c,n,em){n=n||6;const d=V3.sub(b,a),l=Math.hypot(d[0],d[1],d[2])||1,dn=[d[0]/l,d[1]/l,d[2]/l],u=V3.nr(V3.cr(dn,Math.abs(dn[1])<.9?[0,1,0]:[1,0,0])),v=V3.cr(dn,u),q=(o,r,t)=>[o[0]+(u[0]*Math.cos(t)+v[0]*Math.sin(t))*r,o[1]+(u[1]*Math.cos(t)+v[1]*Math.sin(t))*r,o[2]+(u[2]*Math.cos(t)+v[2]*Math.sin(t))*r],nn=t=>[u[0]*Math.cos(t)+v[0]*Math.sin(t),u[1]*Math.cos(t)+v[1]*Math.sin(t),u[2]*Math.cos(t)+v[2]*Math.sin(t)];for(let i=0;i<n;i++){const a0=i/n*6.283,a1=(i+1)/n*6.283,n0=nn(a0),n1=nn(a1);pf([q(a,r0,a0),q(a,r0,a1),q(b,r1,a1),q(b,r1,a0)],c,em,0,[n0,n1,n1,n0])}}
function sphere3(x,y,z,r,c,em,n,sy){n=n||8;sy=sy||1;const pt=(la,lo)=>[x+r*Math.cos(la)*Math.cos(lo),y+r*sy*Math.sin(la),z+r*Math.cos(la)*Math.sin(lo)],nrm=(la,lo)=>[Math.cos(la)*Math.cos(lo),Math.sin(la)*sy,Math.cos(la)*Math.sin(lo)];for(let j=0;j<n/2;j++){const l0=-1.5708+j*3.1416/(n/2),l1=l0+3.1416/(n/2);for(let i=0;i<n;i++){const o0=i/n*6.283,o1=(i+1)/n*6.283,a0=nrm(l0,o0),a1=nrm(l1,o1);pf([pt(l0,o0),pt(l0,o1),pt(l1,o1),pt(l1,o0)],c,em,0,[a0,a1,a1,a0])}}}
function floor3(y,half,st,c1,c2,c3,pr,rd){const c2b=mc(c2,c1,.55);for(let i=-half;i<half;i+=st)for(let j=-half;j<half;j+=st){const odd=((i/st+j/st)&1),sp=c3&&rd()<pr,
  k=rd?1+(rd()-.5)*.07:1,cc=sp?c3:(odd?c1:c2b);F3.push({p:[[i,y,j],[i+st,y,j],[i+st,y,j+st],[i,y,j+st]],c:[cc[0]*k,cc[1]*k,cc[2]*k],em:sp?.7:0,fl:1})}}
const TF={forest:['#6fd06a','fall'],water:['#7fd8ff','rise'],fire:['#ff8a3a','rise'],gothic:['#ffe0a0','fall'],crystal:['#c9a6ff','rise'],desert:['#e8c880','side'],sky:['#ffffff','side'],mech:['#b8b8b8','rise'],void:['#9a6aff','conv']},BF={tree:['#6fd06a',40],kraken:['#7fd8ff',90],golem:['#ff8a3a',45],robe:['#9a6aff',22],wing:['#ffffff',36],beast:['#ffb36a',55],void:['#c9a6ff',70]};
function mkEnv(d){const rd=rng(d*211+5),th=TH[d],col=rgb(DUN[d][2]=='#000000'?'#5a3a9a':DUN[d][2]),dk=mc(col,[0,0,0],.55),lt=mc(col,[255,255,255],.5),E={th,sky:[mc(col,[0,0,0],.8),mc(col,[0,0,0],.4)],fog:mc(col,[0,0,0],.62),fd:.03,amb:.58,s:[],ob:[],sh:mc(mc(col,[0,0,0],.85),[20,14,38],.45)};F3=[];
 const side=fn=>{for(let k=0;k<11;k++)for(const s of[-1,1]){const xx=s*(8.5+rd()*2.5),zz=16-k*4.2+rd()*1.2;E.ob.push([xx,zz,2.3,12]);fn(xx,zz,k)}},gl=(x,y,z,c,w)=>E.s.push({im:glow(c),p:[x,y,z],w,a:.8,add:1});
 if(th=='forest'){floor3(0,36,3,mc([60,110,55],dk,.25),mc([40,85,45],dk,.35));side((x,z)=>{const h=8+rd()*6;prism3(x,0,z,.9+rd()*.4,.45,h,[84,58,32],12);prism3(x,h-1.5,z,4.2,.15,6,[44,126,62],14);prism3(x,h-4,z,5,.15,5,[34,100,52],14)});E.fd=.04}
 else if(th=='water'){floor3(0,36,3,[24,100,130],[18,78,110]);side((x,z)=>{prism3(x,0,z,.8,.8,11,[110,175,195],14);prism3(x,11,z,1.4,.1,2.6,[235,105,150],6,.3);if(rd()<.5)gl(x,6,z,'#7fe8ff',5)});E.fd=.04}
 else if(th=='fire'){floor3(0,36,3,[60,30,24],[44,22,20],[255,110,30],.14,rd);side((x,z)=>{prism3(x,0,z,1.6+rd(),.1,9+rd()*6,[52,32,30],5);gl(x,1,z,'#ff6a1a',6)});E.fd=.025}
 else if(th=='gothic'){floor3(0,36,3,[150,140,175],[112,102,142]);side((x,z,k)=>{prism3(x,0,z,.95,.85,10.8,[196,186,214],24);prism3(x,10.8,z,1.4,1.25,.9,[160,150,186],24);prism3(x,11.7,z,.6,.35,.55,[176,166,204],16);if(!(k%2)){box3(0,11.6,z,2*Math.abs(x)+1.4,1,1.3,[170,160,196]);gl(x,3.5,z,'#ffcf70',2.4)}});box3(0,0,-30,18,18,.6,[140,100,220],.65);E.ob.push([0,-30,9,18])}
 else if(th=='crystal'){floor3(0,36,3,[34,24,56],[26,18,44]);for(let k=0;k<26;k++){const x=rd()*30-15,z=rd()*44-26,h=3+rd()*6;if(Math.abs(x)<4&&z>-14&&z<14)continue;prism3(x,0,z,.9+rd()*.5,.05,h,mc(col,[255,255,255],.35+rd()*.3),8,.55);gl(x,h*.5,z,'#c9a6ff',4)}}
 else if(th=='desert'){floor3(0,36,3,[206,176,116],[186,154,98]);side((x,z)=>{prism3(x,0,z,1.4,.6,10,[216,176,72],8);gl(x,10,z,'#ffd24a',2.5);prism3(x*1.9,0,z,8,.1,3.2,[202,168,104],10)});E.sky=[[196,120,70],[250,200,130]];E.fog=[236,190,130];E.fd=.02}
 else if(th=='sky'){box3(0,-1,-2,16,1,56,[176,196,226]);for(let k=0;k<14;k++)box3(rd()*36-18,-6+rd()*12,rd()*50-28,2+rd()*5,.8,2+rd()*5,[150,170,210]);side((x,z)=>{box3(x,0,z,1,5+rd()*5,1,[200,210,232])});E.sky=[[110,150,220],[220,236,255]];E.fog=[196,214,240];E.fd=.012;for(let k=0;k<12;k++)E.s.push({im:glow('#ffffff'),p:[rd()*50-25,-4+rd()*18,rd()*50-30],w:9,a:.45,add:1})}
 else if(th=='mech'){floor3(0,36,3,[76,82,94],[58,64,76]);side((x,z)=>{prism3(x,0,z,1.1,1.1,9,[126,132,148],22);prism3(x,9,z,1.6,1.5,.8,[90,96,110],22);prism3(x*.82,7,z,.34,.3,4,[100,106,120],10);gl(x,3,z,'#ff9a4a',2)})}
 else{for(let k=0;k<34;k++){const x=rd()*34-17,z=rd()*48-28,y=rd()*14-2;prism3(x,y,z,1.1,.05,2+rd()*5,mc(col,[255,255,255],.3),6,.5)}for(let k=0;k<60;k++)E.s.push({im:glow('#cbb6ff'),p:[rd()*46-23,rd()*18-3,rd()*50-30],w:.7,a:.9,add:1})}
 dkEnv3(d,E,rd,side,gl);E.f=F3;F3=[];return E}
/* La durée par défaut d'une fin (19 s) n'est qu'un repli : FinS.open la remplace par celle de la fin (19 ou 20 s). */
function mkCin(k,d){const v=k=='resetp'?1:0;if(v)k='reset';document.getElementById('ctl').classList.add('cin');A.cin(k);if(v)A.fx('bwind');return{k,v,d,t:0,T:k=='in'?8.8:k=='boss'?(d==20?14:10.6):k=='end'?19:k=='end2'?30:k=='reset'?(v?14:12):k=='kill'?5:k=='bkill'?8.5:k=='fin'?19:k=='phase'?(d==20?5:3.2):8,E:mkEnv(d),pt:[],acc:0,acc2:0,sh:0,fl:0,sk:0,fi:0,rp:0,ph:0,f:{},h:mkHero(),cam:{p:[0,3,20],t:[0,3,0],fov:52}}}
function cinUpd(dt){const c=G.cin;if(c.sk&&c.k!='phase')c.t=c.T;if(c.k=='bkill'&&!c.sk){const q=c.t;dt*=(q>2&&q<2.6)?.45:(q>3.8&&q<5.2)?.4:1;}c.t+=dt;const t=c.t,d=c.d,k=c.k,ty=BA[d],B=[0,3,-8],tf=TF[TH[d]];
 c.acc+=dt*12;while(c.acc>1){c.acc--;const m=tf[1],q={p:[R(-14,14),R(0,10),R(-24,18)],v:[0,0,0],l:R(3,6),c:tf[0],s:R(.3,.8),g:0};if(m=='fall'){q.p[1]=R(10,16);q.v=[R(-.3,.3),-R(.8,1.6),0]}else if(m=='rise'){q.p[1]=0;q.v=[0,R(.8,2.4),0]}else if(m=='side'){q.p[0]=-16;q.v=[R(1,2.5),0,0]}else{const a=R(0,6.28);q.p=[Math.cos(a)*18,R(1,8),-8+Math.sin(a)*18];q.v=[-Math.cos(a)*5,0,-Math.sin(a)*5];q.l=3.5}c.pt.push(q)}
 if(k=='boss'&&t>2.8&&t<6.6){c.acc2+=dt*BF[ty][1];while(c.acc2>1){c.acc2--;const a=R(0,6.28),r=R(.5,4),q={p:[Math.cos(a)*r,R(0,4),B[2]+Math.sin(a)*r],v:[0,0,0],l:R(1.2,3),c:BF[ty][0],s:R(.3,1),g:0};
  if(ty=='tree'){q.p[1]=R(8,13);q.v=[R(-1,1),-R(1,2),R(-1,1)]}else if(ty=='kraken'){q.p[1]=0;q.v=[R(-2,2),R(4,8),R(-2,2)];q.g=-9}else if(ty=='golem'){q.v=[R(-.5,.5),R(1,3),0]}else if(ty=='robe'){q.s=R(2,4);q.v=[R(-1.5,1.5),R(0,.5),R(-1.5,1.5)];q.c='#4a2a80'}else if(ty=='wing'){q.p[1]=R(8,14);q.v=[R(-.6,.6),-R(1,2),0]}else if(ty=='beast'){q.p[1]=0;q.v=[Math.cos(a)*5,R(.5,2),Math.sin(a)*5]}else{const a2=R(0,6.28);q.p=[Math.cos(a2)*14,R(0,8),B[2]+Math.sin(a2)*14];q.v=[-Math.cos(a2)*9,0,-Math.sin(a2)*9];q.l=1.6}c.pt.push(q)}}
 for(const q of c.pt){q.v[1]+=q.g*dt;q.p[0]+=q.v[0]*dt;q.p[1]+=q.v[1]*dt;q.p[2]+=q.v[2]*dt;q.l-=dt}c.pt=c.pt.filter(q=>q.l>0);
 const F=n=>{if(!c.f[n]){c.f[n]=1;return true}return false};
 if(k=='boss'){BI[d].cues.forEach((q,i)=>{if(t>q[0]&&F('a'+i)){A.fx(q[1]);c.sh=Math.max(c.sh,q[2]);c.fl=Math.max(c.fl,q[3])}})}
 if(k=='bkill'){if(t>1.1&&F('r'))A.fx('dash');if(t>2.08&&F('s')){c.sh=.9;c.fl=.5;A.fx('hitbig');A.fx('bolt')}if(t>2.95&&F('f'))A.fx('dash');if(t>2.5&&F('c1'))A.fx('crack');if(t>3.2&&F('c2'))A.fx('crack');if(t>3.5&&F('u'))A.fx('riser');if(t>4.2&&F('x')){c.sh=1.4;c.fl=1;A.fx('bdeath');A.fx('boom')}DCUE[d].forEach((q,i)=>{if(t>q[0]&&F('d'+i)){A.fx(q[1]);c.sh=Math.max(c.sh,q[2]);c.fl=Math.max(c.fl,q[3])}})}
 if(k=='kill'){if(t>.7&&F('h'))A.fx('heart');if(t>1.1&&F('w'))A.fx('bwind');if(t>1.6&&F('i')){c.sh=1.1;c.fl=.9;A.fx('kimpact');A.fx('hurt')}}if(k=='reset'){if(t>7.8&&F('b'))A.fx(c.v?'boom':'solve');if(c.v&&t>3.5&&F('c'))A.fx('kimpact')}if(k=='end'){if(t>5.6&&F('a'))A.fx(c.v?'boom':'solve');if(t>14&&F('b'))A.fx('bdeath');if(c.v&&t>9&&F('d'))A.fx('kimpact')}if(k=='end2'){if(t>.5&&F('h'))A.fx('heart');if(t>4&&F('r1'))A.fx('riser');if(t>10&&F('w'))A.fx('bwind');if(t>14.5&&F('b')){A.fx('boom');c.sh=.8;c.fl=.7}if(t>19.5&&F('s1'))A.fx('solve');if(t>21&&F('r2'))A.fx('riser');if(t>24&&F('s2'))A.fx('solve')}if(k=='phase'){const CQ=[[.2,'roar',.7,.25],[1.4,'boom',1.1,.55],[2.5,'bwind',.5,.1]];CQ.forEach((q,i)=>{if(t>q[0]&&F('p'+i)){A.fx(q[1]);c.sh=Math.max(c.sh,q[2]);c.fl=Math.max(c.fl,q[3])}})}if(k=='fin'&&c.fd)c.fd.cues.forEach((q,i)=>{if(t>q[0]&&F('n'+i)){A.fx(q[1]);c.sh=Math.max(c.sh,q[2]);c.fl=Math.max(c.fl,q[3])}});if(k=='in'&&t>2.4&&F('a'))A.fx('boom');if(k=='out'&&t>4.2&&F('a'))A.fx('solve')
 c.sh=Math.max(0,c.sh-dt*.9);c.fl=Math.max(0,c.fl-dt*1.6);
 if(t>=c.T){G.cin=null;G.paused=false;document.getElementById('ctl').classList.remove('cin');if(k=='boss')G.fl=1;if(k=='phase'){const bs=G.room&&G.room.bs;if(bs){bs.st='idle';bs.stT=0;bs.iv=Math.max(bs.iv,.9)}G.fl=.5}if(k=='fin'){const fid=c.fi,frp=c.rp;quit();FinS.after(fid,frp)}if(k=='kill'){A.muffle(20000,.05);G.dead=0;startRoom(G.r)}if(k=='bkill'){G.fl=.6}if(k=='out'||k=='end'||k=='end2'){const it=c.it,dd=c.d;quit();UI.onFinish(dd,it)}if(k=='reset'){quit();showTL()}}}
function camFor(c){const t=c.t,d=c.d,k=c.k,s=d%2?1:-1,B=[0,3.2,-8];let p,tg,fov=52;
 if(k=='boss'){const I=BI[d],o=camSpline(I.k,I.tw?I.tw(t):t);p=o.slice(0,3);tg=o.slice(3,6);fov=o[6]}else if(k=='phase'){const u=cp(t/(c.T||3.2),0,1),o=camSpline(BI[d].k,lp(8.55,10.35,sm(u))),an=lp(-.38,.38,u),co=Math.cos(an),si=Math.sin(an),ox=o[0],oz=o[2]+8;p=[ox*co-oz*si,o[1]+.25*Math.sin(u*3.14),-8+ox*si+oz*co];tg=[0,3.4,-8];fov=lp(38,46,u);/* v79 : le boss est plus large que l'ancien modèle — on recule la caméra de phase pour le cadrer entier */p=[p[0]*1.34,3.1+(p[1]-3.4)*1.34,-8+(p[2]+8)*1.34]}else if(k=='fin'&&c.fd){const o=c.fd.cam(t,c.T);p=o.p;tg=o.t;fov=o.fov}
 else if(k=='in'){const hz=lp(22,4,sm((t-3)/3.4));if(t<3.4){const u=sm(t/3.4);p=[lp(-16,-9,u),lp(7,3,u),lp(32,22,u)];tg=[0,4,12]}else if(t<6.4){p=[-6.4,2.4,hz+3];tg=[0,1.5,hz]}else{const u=sm((t-6.4)/2.4);p=[lp(-6.4,0,u),lp(2.4,3.4,u),lp(7,-2,u)];tg=[0,3.5,-14]}}
 else if(k=='end2'){if(t<8){const u=sm(t/8),a=lp(-.9,.3,u),R2=lp(15,13,u);p=[Math.sin(a)*R2,lp(1.2,2.2,u),Math.cos(a)*R2];tg=[0,lp(2.4,2.8,u),-1]}else if(t<17){const u=sm((t-8)/9),a=lp(.3,1.3,u),R2=lp(13,12,u);p=[Math.sin(a)*R2,lp(2.2,3.4,u),Math.cos(a)*R2];tg=[0,lp(2.8,3.2,u),-2]}else if(t<24){const u=sm((t-17)/7),a=lp(1.3,.4,u),R2=lp(12,18,u);p=[Math.sin(a)*R2,lp(3.4,7,u),Math.cos(a)*R2];tg=[0,lp(3.2,8,u),-6]}else{const u=sm((t-24)/6);p=[0,lp(7,13,u),lp(17,12,u)];tg=[0,lp(8,12,u),-20];fov=lp(52,60,u)}}
 else if(k=='end'){const u=sm(t/(c.v?18:16));if(c.v){const a=lp(-.6,2.2,u),R2=lp(14,7,u);p=[Math.sin(a)*R2,lp(10,1.2,u),Math.cos(a)*R2];tg=[0,lp(5,2.4,u),-1]}else{const a=lp(.5,-1.3,u),R2=lp(8,16,u);p=[Math.sin(a)*R2,lp(1.4,9,u),Math.cos(a)*R2];tg=[0,lp(2,4,u),-1]}}
 else if(k=='bkill'){const o=bkCam(c);p=o.slice(0,3);tg=o.slice(3,6);fov=o[6];/* v79 : recul léger, le boss-relief est plus large que l'ancien modèle */p=[tg[0]+(p[0]-tg[0])*1.16,tg[1]+(p[1]-tg[1])*1.16,tg[2]+(p[2]-tg[2])*1.16]}
 else if(k=='kill'){const w=sm(t/1.3),s=sm((t-1.2)/.4),r=sm((t-1.6)/2.6),bl=sm((t-1.6)/.6),a=lp(.5,1.7,r),p1=[lp(4.6,3.4,w)-1.1*s,lp(2.1,1.8,w),lp(3.6,2.6,w)-.8*s],t1=[0,lp(2,1.8,w),lp(-3,-3.8,w)],p2=[Math.sin(a)*5.2,lp(2.0,1.1,r),2+Math.cos(a)*4.6],t2=[0,.8,2.2];p=p1.map((v,i)=>lp(v,p2[i],bl));tg=t1.map((v,i)=>lp(v,t2[i],bl))}
 else if(k=='reset'){const u=sm(t/(c.v?12.5:10.5));if(c.v){const a=lp(1.6,-1.6,u),R2=lp(6,18,u);p=[Math.sin(a)*R2,lp(1,11,u),Math.cos(a)*R2];tg=[0,lp(2,5,u),-1]}else{const a=lp(-1.2,.5,u),R2=lp(17,9,u);p=[Math.sin(a)*R2,lp(8,1.8,u),Math.cos(a)*R2];tg=[0,lp(4.5,2.2,u),-1]}}
 else{const hz=lp(8,-6,sm((t-.6)/3.6));if(t<4.2){p=[10,2.2,lp(10,-2,sm(t/4.2))];tg=[0,1.6,hz]}else{const u=sm((t-4.2)/3.4),a=lp(1.1,-.2,u);p=[Math.sin(a)*9,lp(2.4,2,u),-6+Math.cos(a)*9];tg=[0,2.2,-6]}}
 if(c.sh>0)p=[p[0]+R(-1,1)*c.sh*.3,p[1]+R(-1,1)*c.sh*.3,p[2]];return{p,t:tg,fov}}
function bossDyn(c){const d=c.d,ty=BA[d],t=c.t,u=sm((t-2.8)/3.6),B=[0,3.2,-8];let y=0,a=t<2.8?0:1,sc=1;
 if(ty=='tree'){y=lp(-6,0,u)}
 else if(ty=='kraken'){y=lp(-5,0,u)}
 else if(ty=='golem'){a=cp((u-.5)*2,0,1)}
 else if(ty=='robe'){a=u;y=Math.sin(t*2)*.2}
 else if(ty=='wing'){y=lp(16,0,sm(u));S3.push({im:glow('#fff3c0'),p:[0,6,-8],w:4,h:22,a:.5*Math.min(1,u*3),add:1})}
 else if(ty=='beast'){y=lp(14,0,u*u);if(u>.8&&u<1){sc=1-.12*Math.sin((u-.8)/.2*3.14)}if(t>5.2){const r=(t-5.2)*9;for(let k=0;k<20;k++){const a1=k/20*6.283,a2=(k+1)/20*6.283;F3.push({p:[[Math.cos(a1)*r,.05,-8+Math.sin(a1)*r],[Math.cos(a2)*r,.05,-8+Math.sin(a2)*r],[Math.cos(a2)*(r+.8),.05,-8+Math.sin(a2)*(r+.8)],[Math.cos(a1)*(r+.8),.05,-8+Math.sin(a1)*(r+.8)]],c:[255,220,160],em:.9})}}}
 else{a=cp((u-.4)*1.7,0,1);S3.push({im:glow('#000000'),p:[0,3.2,-8],w:12*(1-u*.5),h:12*(1-u*.5),a:.9*(1-u),add:0})}
 return{y,a,sc}}
/* transition de phase : gros plan sur le boss qui se transforme, effets de sa signature (voir bosscin.js) */
function phaseScene(c,bb){const d=c.d,t=c.t,col=DUN[d][2]=='#000000'?'#c9a6ff':DUN[d][2],r=rng(d*13+5),
 D=Array.from({length:44},()=>{const a=r()*6.283,y=r()*2-.7,q=Math.sqrt(Math.max(0,1-y*y));return{d:[Math.cos(a)*q,y,Math.sin(a)*q],s:4+r()*7}}),
 te=sm(t/1.5)*1.5,ps=i=>{const q=D[i];return[q.d[0]*q.s*te,3.4+q.d[1]*q.s*te,-8+Math.abs(q.d[2])*q.s*te]},
 g=(i,gv)=>{const p=ps(i);return[p[0],Math.max(.05,p[1]-gv*te*te),p[2]]};
 boss3D(c,{y:0,a:1,sc:1+.05*Math.sin(t*8),ry:Math.sin(t*1.1)*.55,hq:1});
 bb(glow(col),[0,3.4,-8],20*sm(t/1.1),20*sm(t/1.1),.45,.45);
 for(let k=0;k<3;k++){const q=t-.3-k*.45;if(q>0&&q<2.4)RG(0,-8,q*11,.9,DUN[d][2]=='#000000'?[190,150,255]:rgb(col),.7)}
 if(SIGD[d])SIGD[d](c,te,bb,ps,g,.85)}

function drawCin(){const c=G.cin,t=c.t,T=c.T,d=c.d,k=c.k,E=c.E,ty=BA[d],cm=camFor(c);c.cam=cm;if(k=='fin'){E.f=E.f0||(E.f0=[]);E.s=E.s0||(E.s0=[])}F3=E.f.slice();S3=E.s.slice();
 /* v83 : la caméra ne passe plus sous le sol, dans le corps du boss, ni dans un décor */
 if(cm.p[1]<.55)cm.p[1]=.55;
 if(k=='phase'){for(let i=0;i<3;i++)cm.p[i]=cm.t[i]+(cm.p[i]-cm.t[i])*1.3}
 if(k=='boss'||k=='phase'){const dx=cm.p[0],dz=cm.p[2]+8,rr=Math.hypot(dx,dz)||.001,R2=4.9;if(rr<R2&&cm.p[1]<8.5){cm.p[0]=dx/rr*R2;cm.p[2]=-8+dz/rr*R2}}
 /* la caméra reste à l'intérieur du couloir (les colonnes sont à |x| ≈ 8,5-11) */
 if(cm.p[2]<18&&cm.p[2]>-28&&k!='end'&&k!='end2')cm.p[0]=cp(cm.p[0],-7,7);
 if(E.ob)for(let it=0;it<2;it++)for(const o of E.ob){const dx=cm.p[0]-o[0],dz=cm.p[2]-o[1],dd=Math.hypot(dx,dz)||.001,R2=o[2]||2.2;if(dd<R2&&cm.p[1]<(o[3]||12)){cm.p[0]=o[0]+dx/dd*R2;cm.p[2]=o[1]+dz/dd*R2}}
 const sw=SW,sh=SH,f=V3.nr(V3.sub(cm.t,cm.p)),r=V3.nr(V3.cr(f,[0,1,0])),up2=V3.cr(r,f),fl=(sh/2)/Math.tan(cm.fov*Math.PI/360),pj=q=>{const v=V3.sub(q,cm.p),z=V3.dot(v,f);return[sw/2+V3.dot(v,r)/z*fl,sh/2-V3.dot(v,up2)/z*fl,z]};
 const bb=(im,p,w,h,a,add)=>S3.push({im,p,w,h:h||w,a:a==null?1:a,add});
 // héros (billboard animé)
 const hh=c.h,hx=ob=>0;let hp=null,mv=[0,0,-1],hs='idle',sp=0;
 if(k=='in'){if(t>3.2){hp=[0,1.6,lp(22,4,sm((t-3)/3.4))];hs=t<6.4?'run':'idle';sp=t<6.4?160:0}}
 else if(k=='out'){hp=[0,1.6,lp(8,-6,sm((t-.6)/3.6))];hs=t<4.2?'run':'victory';sp=t<4.2?160:0}
 else if(k=='kill'){hp=[0,1.6,lp(0,2.2,sm((t-1.6)/.5))];hs=t<1.6?'idle':t<2?'hurt':'death'}else if(k=='bkill'){const r=bkPlan(c);hp=r.hp;hs=r.hs;c.po=r.po;c.hz=r.hz;sp=r.hs=='run'?160:0}else if(k=='end2'){hp=[0,1.6,0];hs=t>24?'victory':'idle'}else if(k=='end'){hp=[0,1.6,0];hs='victory'}else if(k=='fin'){const F=c.fd,r=F&&F.hero?F.hero(t,c.T):null;if(r){hp=r.p;hs=r.s||'idle';sp=r.sp||0}c.fry=F.ry==null?Math.PI/2:F.ry}else if(k=='phase'){hp=null}else if(k=='reset'){hp=[0,1.6,0];hs='idle'}
 else{hp=[0,1.6,8];hs='idle'}
 if(hp){hSet(hh,hs);hUpd(hh,.016,sp,1,0);hh.wk=(IT(S.eq.w)||{}).k||'Épée';if(k=='bkill')Object.assign(hh.cur,c.po);HZ=k=='kill'?lp(0,1.45,sm((t-1.75)/.55)):k=='bkill'?c.hz:0;hero3D(hp[0],hp[1]-1.6,hp[2],(k=='end'||k=='end2')?-Math.PI/2:(k=='fin'?(c.fry==null?Math.PI/2:c.fry):Math.PI/2),hh,1)}
 if(k=='kill')killScene(c,bb);if(k=='bkill')bkScene(c,bb);if(k=='boss')bossArrive(c,bb);else if(k=='phase')phaseScene(c,bb);else if(k=='fin'){c.fd.scene(c,bb)}
 else if(k=='in'){const o=sm((t-2.4)/2);box3(-5,0,12,1.6,10,1.6,[170,160,190]);box3(5,0,12,1.6,10,1.6,[170,160,190]);box3(0,10,12,12.4,1.4,1.6,[150,140,176]);box3(-(2.4+o*3),0,12,2.6,9.6,.7,[90,70,60]);box3(2.4+o*3,0,12,2.6,9.6,.7,[90,70,60]);S3.push({im:glow('#fff0c0'),p:[0,4,11.2],w:9,h:11,a:.5*o,add:1})}
 else if(k=='end2'){const hx=i=>DUN[i][2]=='#000000'?'#7a4fd0':DUN[i][2],dis=sm((t-14)/5),cs=sm((t-17.5)/6.5),th=sm((t-8)/6),bk=sm((t-18)/3),ch=[0,2.3,0];
  box3(0,-.4,0,10,.4,10,[84,74,118]);box3(0,0,-3.4,5,.7,1.4,[120,110,140]);if(bk>0){box3(.9,.7,-3.4,1.1,.1+.05*bk,.7,[240,230,200],1);S3.push({im:glow('#fff3c0'),p:[.9,1.2,-3.4],w:3*bk,h:3*bk,a:.5*bk,add:1})}
  const pa=1-dis;if(pa>.02){for(let q=0;q<4;q++)box3(0,0,-5.5,(1.3-q*.25)*pa,12-q*.6,(1.3-q*.25)*pa,[255,242,205],1);S3.push({im:glow('#fff3c0'),p:[0,6,-5.5],w:16*pa,h:16*pa,a:.55*pa,add:1})}
  const pos2=[];for(let i=0;i<20;i++){const ri=sm((t-.8-i*.22)/3.2),a=i/20*6.283+t*.3,orb=[Math.cos(a)*7,lp(-1,3.6+Math.sin(i*1.7+t*.8)*1.1,ri),-3+Math.sin(a)*7],g=i*2.4,cst=[Math.cos(g)*(2.5+i*.62),9+i*.38+Math.sin(i*1.3)*1.2,-20],P=[lp(orb[0],cst[0],cs),lp(orb[1],cst[1],cs),lp(orb[2],cst[2],cs)];pos2.push(P);
   if(ri>.02){const sz=.7*ri*(1+.5*cs);box3(P[0],P[1]-sz/2,P[2],sz,sz,sz,rgb(hx(i)),1);S3.push({im:glow(hx(i)),p:P,w:2.6*ri*(1+.6*cs),h:2.6*ri*(1+.6*cs),a:.7,add:1})}
   const ts=.3*(1-cs);if(th>0&&ts>.03)for(let j=1;j<=6;j++){const u=j/7*th;box3(lp(P[0],ch[0],u),lp(P[1],ch[1],u)-ts/2,lp(P[2],ch[2],u),ts,ts,ts,rgb(hx(i)),1)}}
  S3.push({im:glow('#fff3c0'),p:ch,w:6+5*th,h:6+5*th,a:.15+.45*th*(1-.5*cs),add:1});
  if(t>21){const s2=sm((t-21)/3.4),P=[0,lp(2.4,16,s2),lp(0,-20,s2)];S3.push({im:glow('#ffffff'),p:P,w:2+7*s2,h:2+7*s2,a:.95,add:1});box3(P[0],P[1]-.5,P[2],1,1,1,[255,255,240],1)}}
 else if(k=='end'){const u=sm(t/6);for(let q=0;q<26;q++){const a=q/26*6.283+t*.25,fx=Math.cos(q*2.3)*16,fy=Math.sin(q*1.7)*7+8,fz=-5+Math.sin(q*3.1)*14;box3(lp(fx,Math.cos(a)*7,u),lp(fy,6+Math.sin(a)*7,u),lp(fz,-5,u),.9,.9,.5,c.v?(q%2?[255,110,150]:[170,120,255]):[255,226,150],.9)}box3(0,-.4,0,8,.4,8,c.v?[140,70,120]:[120,100,170]);S3.push({im:glow(c.v?'#ff7aa8':'#ffe9a0'),p:[0,6,-5.5],w:22,h:22,a:.35+.4*u,add:1});for(let q=0;q<5;q++)S3.push({im:glow(c.v?'#ffb0d0':'#fff3c0'),p:[-4+q*2,6,-2],w:1.4,h:22,a:.15*u,add:1})}
 else if(k=='reset'){const u=sm((t-.8)/6.4);for(let q=0;q<26;q++){const a=q/26*6.283-t*.5,fx=Math.cos(q*2.3)*16,fy=Math.sin(q*1.7)*7+8,fz=-5+Math.sin(q*3.1)*14,hy=.8+q*.32;box3(lp(Math.cos(q*1.9)*7,0,u)+lp(0,Math.cos(a)*1.4,u),lp(5+Math.sin(q*2.7)*3,hy,u),lp(-5+Math.sin(q*1.3)*8,-5,u)+lp(0,Math.sin(a)*1.4,u),.7,.7,.4,c.v?(q%2?[255,90,130]:[150,100,255]):[255,226,150],.9)}box3(0,-.4,0,8,.4,8,c.v?[140,70,120]:[120,100,170]);S3.push({im:glow(c.v?'#ff6a98':'#ffe9a0'),p:[0,5,-5.5],w:16,h:16,a:.1+.5*u,add:1});for(let q=0;q<5;q++)S3.push({im:glow(c.v?'#ffb0d0':'#fff3c0'),p:[-3+q*1.5,6,-2],w:1.2,h:20,a:.14*u,add:1})}
 else{box3(-5,0,-14,1.6,10,1.6,[170,160,190]);box3(5,0,-14,1.6,10,1.6,[170,160,190]);box3(0,10,-14,12.4,1.4,1.6,[150,140,176]);S3.push({im:glow('#ffffff'),p:[0,4.5,-14.5],w:14,h:16,a:.95,add:1});if(t>4.2)for(let q=0;q<4;q++)S3.push({im:glow('#fff3c0'),p:[-3+q*2,5,-8],w:1.5,h:20,a:.18,add:1})}
 for(const q of c.pt)S3.push({im:glow(q.c),p:q.p,w:q.s,h:q.s,a:cp(q.l,0,1)*.85,add:1});
 let g=X.createLinearGradient(0,0,0,sh);X.save();X.scale(RS,RS);const s0=E.sky[0],s1=E.sky[1];g.addColorStop(0,'rgb('+s0.map(Math.round)+')');g.addColorStop(1,'rgb('+s1.map(Math.round)+')');X.fillStyle=g;X.fillRect(0,0,sw,sh);
 /* faces : découpe au plan proche (plus de trous quand un mur passe devant la caméra) */
 const L=[],NEAR=.45,cz=q=>V3.dot(V3.sub(q,cm.p),f);
 const clipN=poly=>{const o=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=cz(a)-NEAR,db=cz(b)-NEAR;if(da>=0)o.push(a);if((da>=0)!=(db>=0)){const t=da/(da-db);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t])}}return o};
 for(const fc of F3){let poly=fc.p,cut=0,ymin=1e9,ymax=-1e9;
  for(const q of poly){if(cz(q)<NEAR){cut=1}if(q[1]<ymin)ymin=q[1];if(q[1]>ymax)ymax=q[1]}
  /* paroi traversée par la caméra : on la retire pour garder la vue */
  if(ymax-ymin>2.4){const mx0=(poly[0][0]+poly[2][0])/2,my0=(poly[0][1]+poly[2][1])/2,mz0=(poly[0][2]+poly[2][2])/2;
   if(Math.hypot(mx0-cm.p[0],my0-cm.p[1],mz0-cm.p[2])<2.4)continue}
  if(cut){poly=clipN(poly);if(poly.length<3)continue}
  const P=poly.map(pj);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,zs=0;
  for(const q of P){if(q[0]<x0)x0=q[0];if(q[0]>x1)x1=q[0];if(q[1]<y0)y0=q[1];if(q[1]>y1)y1=q[1];zs+=q[2]}
  if(x1<0||x0>sw||y1<0||y0>sh)continue;
  const zz=zs/P.length;
  /* une paroi qui remplit l'écran et qui est tout près est traversée : on l'enlève pour garder la vue */
  if(!fc.fl&&zz<7&&(x1-x0)*(y1-y0)>.45*sw*sh)continue;
  L.push({z:zz,fc,P,ar:(x1-x0)*(y1-y0)})}
 for(const s of S3){const q=pj(s.p);if(q[2]<.4)continue;L.push({z:q[2]+(s.add?-.3:0),s,q})}
 L.sort((a,b)=>b.z-a.z);
 /* éclairage d'une normale : renvoie la couleur avant brouillard */
 /* cel-shading : trois tons (ombre, demi-teinte, lumière) au lieu d'un dégradé continu — le volume lit comme les aplats d'un dessin */
 const shade=(base,nv,em,gl)=>{const ef=em==null?0:Math.min(1,em);
  if(ef>=.99)return[base[0],base[1],base[2]];
  const nd=Math.max(0,V3.dot(nv,LD)),fl2=Math.max(0,V3.dot(nv,LD2)),
   dif=gl?Math.min(1.2,.7+(1-E.amb)*.6*(nd+.45*fl2)):Math.min(1.14,E.amb+(1-E.amb)*(nd*.94+fl2*.26)),
   dfm=dif*(1-ef)+ef,b2=mc(base,E.sh||[20,14,38],Math.max(0,1-dfm)*.5);
  const hl=Math.max(0,dfm-.82)*46;
  return[b2[0]*dfm+hl*.98,b2[1]*dfm+hl*.62,b2[2]*dfm+hl*.22]};
 /* palette unifiée façon dessin : on resserre un peu la saturation autour de la teinte du donjon
    pour que tous les objets partagent la même gamme de couleurs */
 const fawn=c=>{const g=(c[0]*.3+c[1]*.59+c[2]*.11),k=1.14;
  return[g+(c[0]-g)*k,g+(c[1]-g)*k,g+(c[2]-g)*k]};
 const frgb=c=>{const q=fawn(c);return'rgb('+Math.min(255,Math.round(q[0]))+','+Math.min(255,Math.round(q[1]))+','+Math.min(255,Math.round(q[2]))+')'}
 for(const it of L){if(it.fc){const fc=it.fc,P=it.P;if(!fc.n){const a0=fc.p[0],n=V3.nr(V3.cr(V3.sub(fc.p[1],a0),V3.sub(fc.p[2],a0)));fc.n=n}let n=fc.n;const flip=V3.dot(n,V3.sub(cm.p,fc.p[0]))<0;if(flip)n=[-n[0],-n[1],-n[2]];
  const fg=Math.min(.62,1-Math.exp(-it.z*E.fd)+.11),ef=fc.em==null?0:Math.min(1,fc.em);
  let cA=null,cB=null;
  if(fc.nn&&it.ar>140){const k=flip?-1:1,n0=fc.nn[0],n2=fc.nn[2];
   cA=shade(fc.c,[n0[0]*k,n0[1]*k,n0[2]*k],ef,fc.gl);cB=shade(fc.c,[n2[0]*k,n2[1]*k,n2[2]*k],ef,fc.gl)}
  let col=null;
  if(!cA)col=mc(shade(fc.c,n,ef,fc.gl),E.fog,fg)
  X.beginPath();X.moveTo(P[0][0],P[0][1]);for(let i=1;i<P.length;i++)X.lineTo(P[i][0],P[i][1]);X.closePath();
  if(cA){const ff=fg;
   const g2=X.createLinearGradient(P[0][0],P[0][1],P[2][0],P[2][1]);
   g2.addColorStop(0,frgb(mc(cA,E.fog,ff)));g2.addColorStop(1,frgb(mc(cB,E.fog,ff)));
   X.fillStyle=g2;X.fill();X.strokeStyle=g2;X.lineWidth=.7;X.stroke()}
  else{X.fillStyle=frgb(col);X.fill();if(!fc.fl&&!fc.gl){X.strokeStyle='rgba(8,6,16,.35)';X.lineWidth=.8;X.stroke()}}
  /* contour d'encre : une face presque de profil marque le bord de l'objet */
}
  else{const s=it.s,q=it.q,w=s.w*fl/q[2],h=(s.h||s.w)*fl/q[2];X.globalAlpha=s.a;X.globalCompositeOperation=s.add?'lighter':'source-over';X.drawImage(s.im,q[0]-w/2,q[1]-h/2,w,h);X.globalAlpha=1;X.globalCompositeOperation='source-over'}}
 const vg=X.createRadialGradient(sw/2,sh/2,sh*.35,sw/2,sh/2,sw*.62);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.65)');X.fillStyle=vg;X.fillRect(0,0,sw,sh);
 const bh=44*sm(t/.8);X.fillStyle='#000';X.fillRect(0,0,sw,bh);X.fillRect(0,sh-bh,sw,bh);
 const typ=(s,a,b)=>s.slice(0,Math.floor(cp((t-a)/(b-a),0,1)*s.length)),sub=(s,y)=>{X.font='italic 15px serif';X.fillStyle='#f1e6c8';X.textAlign='center';wrap(s,60).forEach((l,i)=>X.fillText(l,sw/2,y+i*18))};
 const ttl=(a,b,s1,s2,y)=>{X.globalAlpha=cp(Math.min((t-a)*2,(b-t)*2),0,1);X.textAlign='center';X.fillStyle='#d9b45a';X.font='12px serif';X.fillText(s1.split('').join(' '),sw/2,y);X.fillStyle='#e8c872';X.font='bold 28px serif';X.shadowColor='#b8862b';X.shadowBlur=16;X.fillText(s2,sw/2,y+34);X.shadowBlur=0;X.globalAlpha=1};
 if(k=='in'){ttl(.5,3.3,'DONJON '+(d+1),DUN[d][0],170);if(t>3.6&&t<6.2)sub(typ(DL[d],3.6,5.6),sh-22);if(t>6.6&&t<8.4)sub(typ(PL[d%4],6.6,7.8),sh-22)}
 else if(k=='boss'){if(t>.3&&t<2.6)sub(typ(BI[d].pre,.3,1.6),sh-22);if(t>(d==20?10.8:7.4)){X.globalAlpha=cp((t-(d==20?10.8:7.4))*2,0,1);X.textAlign='center';X.fillStyle='#d9b45a';X.font='12px serif';X.fillText(BI[d].role.split('').join(' '),sw/2,76);X.fillStyle='#e8c872';X.font='bold 28px serif';X.shadowColor='#b8862b';X.shadowBlur=16;X.fillText(DUN[d][1],sw/2,108);X.shadowBlur=0;X.globalAlpha=1}if(t>(d==20?11.4:8)&&t<(d==20?13.9:10.5))sub('« '+typ(BL[d],d==20?11.4:8,d==20?13.7:9.8)+' »',sh-22)}else if(k=='phase'){ttl(.3,3.05,'RUPTURE DE PHASE','PHASE '+((c.ph|0)+1),150);if(t>1&&t<3.2)sub(typ(BPL[d]||'',1,2.6),sh-22)}else if(k=='fin'&&c.fd){const F=c.fd;for(const[a,b2,s] of F.lines)if(t>a&&t<b2){const st=typ(s,a,b2-1.2);sub(st,sh-(wrap(st,60).length>1?38:22))}const t0=T-5.2;if(t>t0){const al=cp(Math.min((t-t0)*1.4,(T-.9-t)*1.6),0,1);X.globalAlpha=al;X.textAlign='center';X.fillStyle='#b9c4ff';X.font='12px serif';X.fillText('F I N   A L T E R N A T I V E',sw/2,142);X.fillStyle=F.c;X.font='bold 30px serif';X.shadowColor=F.c;X.shadowBlur=20;X.fillText(F.t,sw/2,182);X.shadowBlur=0;X.font='12px serif';X.fillStyle='#d9b45a';X.fillText(c.fdc||'',sw/2,208);X.globalAlpha=1}}
 else if(k=='end2'){const L=[[1.2,5.6,'Le Premier et le Dernier ne tombe pas. Il se tourne vers toi, enfin apaisé.'],[6,10.4,'« Tu as traversé chaque fracture sans les effacer. Tu sais ce que je n\'ai jamais su : laisser passer. »'],[10.8,15,'Les vingt Veilleurs s\'élèvent. Chacun tend un fil de lumière, et tous viennent se nouer à toi.'],[15.4,19.4,'Le Premier se dissout comme une veille qui s\'achève. Quelqu\'un doit tenir le Fil : tu le prends.'],[19.8,23.6,'Les Veilleurs s\'éteignent un à un pour devenir des étoiles, chacun à sa place dans le ciel.'],[24,27,'Le temps recommence à couler. Et quelque part, tu veilles.']];for(const[a,b2,s] of L)if(t>a&&t<b2)sub(typ(s,a,b2-1.4),sh-22);if(t>27.2){const al=cp(Math.min((t-27.2)*1.3,(T-.8-t)*2),0,1);X.globalAlpha=al;X.textAlign='center';X.fillStyle='#b9c4ff';X.font='13px serif';X.fillText('T H E   F R A C T U R E D   T I M E L I N E   +',sw/2,150);X.fillStyle='#e6ecff';X.font='bold 34px serif';X.shadowColor='#6a7cff';X.shadowBlur=22;X.fillText('FIN ALTERNATIVE',sw/2,198);X.shadowBlur=0;X.font='italic 16px serif';X.fillStyle='#f1e6c8';X.fillText('Le Gardien du Fil',sw/2,228);X.globalAlpha=1}}
 else if(k=='end'){const L=c.v?[[1.4,5,'Le Premier et le Dernier s\'incline une seconde fois.'],[5.6,9.4,'Mais cette fois, le Fil ne se répare pas : il se réécrit.'],[9.8,13.6,'Les donjons se mélangent. Les Veilleurs te saluent, enfin libres.'],[13.8,16,'Tu n\'as pas remis le temps en ordre. Tu l\'as laissé couler.']]:[[1.4,5,'Le Premier et le Dernier s\'effondre. La chaîne du temps se brise… puis se répare.'],[5.6,9.4,'Chaque donjon, chaque âme, chaque seconde reprend sa place.'],[9.8,13.6,'Tu n\'étais pas un simple instant. Tu étais le fil qui les relie.']];for(const[a,b2,s] of L)if(t>a&&t<b2)sub(typ(s,a,b2-1.2),sh-22);if(t>(c.v?16.4:14)){const t0=c.v?16.4:14,al=cp(Math.min((t-t0)*1.2,(T-.8-t)*2),0,1);X.globalAlpha=al;X.textAlign='center';X.fillStyle=c.v?'#ff9ab8':'#d9b45a';X.font='13px serif';X.fillText(c.v?'T H E   F R A C T U R E D   T I M E L I N E   +':'T H E   F R A C T U R E D   T I M E L I N E',sw/2,170);X.fillStyle=c.v?'#ff7a9c':'#e8c872';X.font=(c.v?'bold 34px':'bold 44px')+' serif';X.shadowColor=c.v?'#b0203a':'#b8862b';X.shadowBlur=22;X.fillText(c.v?'FIN ALTERNATIVE':'FIN',sw/2,222);X.shadowBlur=0;X.font='italic 15px serif';X.fillStyle='#f1e6c8';X.fillText('Merci d\'avoir joué.',sw/2,256);X.globalAlpha=1}}
 else if(k=='bkill'){const q=pj(bkW(c));if(q[2]>0){if(t>.5&&t<2.05){const a=cp((t-.5)/.4,0,1),rr=22+10*Math.sin(t*10)+(1-cp((t-.5)/.6,0,1))*40;X.save();X.globalAlpha=a;X.strokeStyle='#ff5a4a';X.lineWidth=2;X.beginPath();X.arc(q[0],q[1],rr,0,6.283);X.stroke();for(let i=0;i<4;i++){const an=i*1.5708+t*2;X.beginPath();X.moveTo(q[0]+Math.cos(an)*(rr+3),q[1]+Math.sin(an)*(rr+3));X.lineTo(q[0]+Math.cos(an)*(rr+12),q[1]+Math.sin(an)*(rr+12));X.stroke()}X.fillStyle='#ffd0c8';X.font='bold 11px serif';X.textAlign='center';X.fillText('POINT FAIBLE',q[0],q[1]-rr-12);X.restore()}
  if(t>2.04&&t<2.4){const a=1-(t-2.04)/.36;X.save();X.globalAlpha=a;X.strokeStyle='#fff';X.lineWidth=3*a+1;X.beginPath();X.moveTo(q[0]-90,q[1]+60);X.lineTo(q[0]+90,q[1]-60);X.stroke();X.restore()}}
  if(t>1.3&&t<2.1){const a=sm((t-1.3)/.2)*(1-sm((t-1.9)/.2));X.save();X.globalAlpha=.3*a;X.strokeStyle='#fff';for(let i=0;i<28;i++){const an=i*.224+Math.sin(i*7)*.05,r0=sh*.35+((i*37)%50),r1=r0+sh*.35;X.lineWidth=1+(i%3);X.beginPath();X.moveTo(sw/2+Math.cos(an)*r0*1.5,sh/2+Math.sin(an)*r0);X.lineTo(sw/2+Math.cos(an)*r1*1.5,sh/2+Math.sin(an)*r1);X.stroke()}X.restore()}
  ttl(5.4,8.2,DUN[d][1],'Point faible : '+WP[d][3],150);if(t>5.9&&t<8.3)sub('« '+typ(BD[d],5.9,7.6)+' »',sh-22)}
 else if(k=='kill'){const a=cp((t-1.7)/.9,0,1);if(a>0){const g=X.createRadialGradient(sw/2,sh/2,sh*.25,sw/2,sh/2,sh*.85);g.addColorStop(0,'rgba(120,0,10,0)');g.addColorStop(1,'rgba(120,0,10,'+.65*a+')');X.fillStyle=g;X.fillRect(0,0,sw,sh)}ttl(2.3,4.6,'TU ES TOMBÉ','Terrassé par '+(c.nm||'un monstre'),150)}
 else if(k=='reset'){const L=c.v?[[.8,4.2,'Le temps se rembobine… puis se brise de nouveau.'],[4.4,8,'Les donjons se mélangent. Les Veilleurs se réveillent, plus féroces.'],[8.2,11.4,'Cette fois, le Fil ne te pardonnera rien.']]:[[.8,4.2,'Le temps se rembobine…'],[4.4,7.8,'Chaque éclat retrouve son silence. Chaque Veilleur se rendort.'],[8,10.2,'Mais le Fil, lui, se souvient de toi.']];for(const[a,b2,s] of L)if(t>a&&t<b2)sub(typ(s,a,b2-1.1),sh-22);if(c.v)ttl(11.6,13.4,'LA TIMELINE + COMMENCE','Dix fois plus dure · ordre inconnu',150);else ttl(10.2,11.8,'LA TIMELINE RECOMMENCE','Un nouveau fil se tisse',150)}
 else{ttl(4.4,7.4,'DONJON TERMINÉ',DUN[d][1]+' est vaincu',150);if(c.it&&t>5.4&&t<7.8){X.globalAlpha=cp(Math.min((t-5.4)*2,(7.8-t)*2),0,1);X.fillStyle='#f1e6c8';X.font='italic 14px serif';X.textAlign='center';X.fillText(c.it.n+' · '+c.it.r,sw/2,sh-22);X.globalAlpha=1}}
 if(c.fl>0){X.fillStyle='rgba(255,255,255,'+c.fl*.6+')';X.fillRect(0,0,sw,sh)}
 const fi=k=='kill'?0:Math.max(0,1-t/.7),fo=Math.max(0,(t-(T-.6))/.6);if(fi>0)X.fillStyle='rgba(0,0,0,'+fi+')';else X.fillStyle=(k=='boss'||k=='out'||k=='end'?'rgba(255,255,255,':'rgba(0,0,0,')+fo+')';if(fi>0||fo>0)X.fillRect(0,0,sw,sh);
 X.globalAlpha=.55;X.fillStyle='#fff';X.font='11px serif';X.textAlign='right';if(k!='kill'&&k!='bkill'&&k!='fin'&&k!='phase')X.fillText('Toucher pour passer',sw-10,sh-6);X.globalAlpha=1;X.restore()}

/* v79 : le boss des cinématiques est le dessin du jeu sculpté en volume — relief 3D du sprite (silhouette, couleurs et profondeur tirées du modèle courant) */
const VXC=[];
/* relief 3D générique : à partir d'un dessin (fond transparent), renvoie les facettes du volume */
function reliefOf(cv,N,size,br,emf){
 const SZ=cv.width,x=cv.getContext('2d'),sd=x.getImageData(0,0,SZ,SZ).data,cs=SZ/N,n2=N*N,
  mk=new Uint8Array(n2),AL=new Float32Array(n2),cr=new Float32Array(n2),cg=new Float32Array(n2),cb=new Float32Array(n2);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  let cov=0,r=0,g=0,b=0,ws=0;
  for(let sy=0;sy<3;sy++)for(let sx=0;sx<3;sx++){
   const px=Math.min(SZ-1,((i+(sx+.5)/3)*cs)|0),py=Math.min(SZ-1,((j+(sy+.5)/3)*cs)|0),o=(py*SZ+px)*4,A=sd[o+3];
   if(A>96)cov++;r+=sd[o]*A;g+=sd[o+1]*A;b+=sd[o+2]*A;ws+=A}
  const k=j*N+i;
  if(cov>=3){mk[k]=1;ws=ws||1;cr[k]=r/ws;cg[k]=g/ws;cb[k]=b/ws}
  AL[k]=cov/9
 }
 /* lissage des couleurs (3x3 pondéré, deux passes) */
 const sr=new Float32Array(n2),sg=new Float32Array(n2),sb=new Float32Array(n2);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!mk[k])continue;let r=cr[k]*4,g=cg[k]*4,b=cb[k]*4,w=4;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const ii=i+dx,jj=j+dy;if(ii<0||jj<0||ii>=N||jj>=N)continue;const q=jj*N+ii;if(!mk[q])continue;r+=cr[q];g+=cg[q];b+=cb[q];w++}
  sr[k]=r/w;sg[k]=g/w;sb[k]=b/w}
 /* flou gaussien séparable (rayon 3) : la mosaïque de cellules disparaît, la surface se lit comme une peau continue */
 {const K=[1,3,6,7,6,3,1],tr=new Float32Array(n2),tg=new Float32Array(n2),tb=new Float32Array(n2);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!mk[k])continue;let r=0,g=0,b=0,w=0;
   for(let dx=-3;dx<=3;dx++){const ii=i+dx;if(ii<0||ii>=N)continue;const q=j*N+ii;if(!mk[q])continue;const kk=K[dx+3];r+=cr[q]*kk;g+=cg[q]*kk;b+=cb[q]*kk;w+=kk}
   tr[k]=r/w;tg[k]=g/w;tb[k]=b/w}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!mk[k])continue;let r=0,g=0,b=0,w=0;
   for(let dy=-3;dy<=3;dy++){const jj=j+dy;if(jj<0||jj>=N)continue;const q=jj*N+i;if(!mk[q])continue;const kk=K[dy+3];r+=tr[q]*kk;g+=tg[q]*kk;b+=tb[q]*kk;w+=kk}
   cr[k]=r/w;cg[k]=g/w;cb[k]=b/w}}
 /* distance au bord (chamfer), puis hauteur de relief */
 const D=new Float32Array(n2),NB=[[-1,0,3],[0,-1,3],[-1,-1,4],[1,-1,4],[-1,1,4],[1,1,4]];
 for(let k=0;k<n2;k++)D[k]=mk[k]?1e9:0;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;if(!mk[k])continue;let v=D[k];for(const q2 of NB){const ii=i+q2[0],jj=j+q2[1];if(ii<0||jj<0||ii>=N||jj>=N)continue;const w=D[jj*N+ii]+q2[2];if(w<v)v=w}D[k]=v}
 for(let j=N-1;j>=0;j--)for(let i=N-1;i>=0;i--){const k=j*N+i;if(!mk[k])continue;let v=D[k];for(const q2 of NB){const ii=i-q2[0],jj=j-q2[1];if(ii<0||jj<0||ii>=N||jj>=N)continue;const w=D[jj*N+ii]+q2[2];if(w<v)v=w}D[k]=v}
 let dm=1;for(let k=0;k<n2;k++)if(D[k]>dm)dm=D[k];
 const cell=size/N,ox=N/2,fc=[],DP=size*.28;
 const ZC=new Float32Array((N+1)*(N+1));
 for(let cj=0;cj<=N;cj++)for(let ci=0;ci<=N;ci++){
  let z=0,w=0;
  for(let dy=-1;dy<=0;dy++)for(let dx=-1;dx<=0;dx++){const i=ci+dx,j=cj+dy;if(i<0||j<0||i>=N||j>=N)continue;const k=j*N+i;if(!mk[k])continue;z+=DP*Math.pow(Math.min(1,(D[k]-3)/Math.max(1,dm-3)),.55);w++}
  ZC[cj*(N+1)+ci]=w?z/w:0;
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=j*N+i;if(!mk[k])continue;
  const e=cell*.14,x0=(i-ox)*cell-e,x1=(i-ox)*cell+cell+e,y1=size-j*cell+e,y0=size-(j+1)*cell-e,
   z00=ZC[j*(N+1)+i],z10=ZC[j*(N+1)+i+1],z11=ZC[(j+1)*(N+1)+i+1],z01=ZC[(j+1)*(N+1)+i],
   q=[[x0,y1,z00],[x1,y1,z10],[x1,y0,z11],[x0,y0,z01]],
   hx=(ZC[j*(N+1)+i+1]-ZC[j*(N+1)+i])/cell,hy=(ZC[j*(N+1)+i]-ZC[(j+1)*(N+1)+i])/cell,
   nx=-hx,ny=-hy,nz=1,nl=Math.hypot(nx,ny,nz)||1,
   sh2=Math.min(1.14,.74+.36*Math.abs(nz/nl)+.16*Math.max(0,ny/nl)),
   cc=[Math.min(255,cr[k]*(br||1.12)*sh2),Math.min(255,cg[k]*(br||1.12)*sh2),Math.min(255,cb[k]*(br||1.12)*sh2)],
   ao=.76+.24*Math.min(1,(D[k]-1.4)/Math.max(1,dm*.6)),zz=(z00+z10+z11+z01)/4;
  fc.push({q,c:[cc[0]*ao,cc[1]*ao,cc[2]*ao],em:emf==null?.4:emf,gl:zz>DP*.25?1:0,n:[nx/nl,ny/nl,nz/nl],cx:(x0+x1)/2,cy:(y0+y1)/2,cz:zz});
 }
 return {f:fc,cell};
}
function bossVoxH(d){
 if(VXCH[d]!==undefined)return VXCH[d];
 const c=mkc(420,420),x=c.getContext('2d'),col=d==20?'#7a4fd0':DUN[d][2];
 let ok=false;
 try{x.clearRect(0,0,420,420);ok=!!rdBossBody(d,x,{col,lt:mx(col,.5),md:mx(col,.1),dk:mx(col,-.55),ec:['#ffd24a','#ff5a3a','#7af','#f6f'][d%4],rd:rng(d*131+7),ol:'#0a0610'})}catch(e){ok=false}
 return VXCH[d]=ok?reliefOf(c,132,7.6,1.9):null;
}
const VXCH=[];
function bossVox(d){
 if(VXC[d]!==undefined)return VXC[d];
 const c=mkc(240,240),x=c.getContext('2d'),col=d==20?'#7a4fd0':DUN[d][2];
 let ok=false;
 try{x.clearRect(0,0,240,240);ok=!!rdBossBody(d,x,{col,lt:mx(col,.5),md:mx(col,.1),dk:mx(col,-.55),ec:['#ffd24a','#ff5a3a','#7af','#f6f'][d%4],rd:rng(d*131+7),ol:'#0a0610'})}catch(e){ok=false}
 return VXC[d]=ok?reliefOf(c,104,7.6,1.75):null;
}
const MXC={};
function mobVox(d,ty){
 const k=d+ty;if(MXC[k]!==undefined)return MXC[k];
 let cv=null;
 try{cv=spr('mob_'+d+ty,()=>gMob(d,ty))}catch(e){}
 return MXC[k]=cv?reliefOf(cv,112,2.3,1.7,1):null;
}
function boss3D(c,bd){const d=c.d,V=bd.hq?bossVoxH(d):bossVox(d),a=bd.a==null?1:bd.a;
 if(!V||a<=.01)return;
 const t=c.t,sc=Math.max(.02,bd.sc*a)*(d==20?1.08:1);
 TR={x:bd.x||0,y:bd.y,z:bd.z==null?-8:bd.z,ry:bd.ry==null?Math.sin(t*.4)*.25+(d%2?.2:-.2):bd.ry,s:sc};
 for(const f of V.f)pf(f.q,f.c,f.em,1);
 const bx=bd.x||0,bz=bd.z==null?-8:bd.z,by=bd.y||0;
 TR=null;
 /* ombre portée au sol */
 S3.push({im:glow('#000000'),p:[bx,.04,bz],w:5.4*sc,h:5.4*sc*.26,a:.42*Math.min(1,a*(1-Math.max(0,by)/6)),add:0});
}

const L3=(a,b,r0,r1,c,n,e)=>limb3(a,b,r0,r1,c,Math.min(n||6,9),e),Sp=(x,y,z,r,c,e,n,sy)=>sphere3(x,y,z,r,c,e,Math.min(n||9,10),sy);
function hero3D(x,y,z,ry,h,s){
 /* v80 : héros refait sur un squelette aux proportions humaines (1,75 unité), habillé comme le sprite du jeu */
 const P=h.cur,sin=Math.sin,cos=Math.cos,T=h.t2,
  HY=.92-P.bo*.003,SY=1.34-P.bo*.003,HDY=SY+.20,                       // hanches, épaules, tête
  sh=[sin(P.ln)*.10+sin(P.hd)*.02,SY,0],
  hd2=[sh[0]+sin(P.ln+P.hd)*.10,HDY+.02,0],
  coat=[36,116,146],coatD=[18,74,100],coatL=[96,204,228],steel=[182,202,226],steelD=[100,118,146],
  gold=[232,194,102],goldD=[150,116,42],red=[202,58,68],redD=[124,28,40],boot=[110,76,48],bootD=[54,34,18],
  leather=[96,64,38],pant=[40,54,80],pantD=[22,30,48],dark=[8,11,20],glowC=[150,255,255],hair=[238,244,252],
  wv=h.sv*.0035+P.cl*.05, L3=(a,b,r0,r1,c,n,e)=>limb3(a,b,r0,r1,c,Math.min(n||6,6),e),
  Sp=(x2,y2,z2,r,c,e,n,sy)=>sphere3(x2,y2,z2,r,c,e,Math.min(n||6,6),sy);
 TR={x,y,z,ry,s:s||1,pz:HZ};
 const TH=.46,SH=.45,AU=.33,AF=.31;
 /* ---- jambes : cuisse, genouillère, tibia blindé, botte à anneau doré ---- */
 const leg=(ta,ka,sd,front)=>{const kn=[sin(ta)*TH,HY-cos(ta)*TH,sd*.10],ft=[kn[0]+sin(ta-ka)*SH,kn[1]-cos(ta-ka)*SH,kn[2]],
   c1=front?pant:pantD;
  L3([0,HY,sd*.10],kn,.085,.072,c1,6);
  Sp(kn[0],kn[1],kn[2],.078,steel,0,6);
  L3([kn[0],kn[1],kn[2]],ft,.072,.062,c1,6);
  L3([kn[0]+(ft[0]-kn[0])*.22,kn[1]+(ft[1]-kn[1])*.22,kn[2]],[kn[0]+(ft[0]-kn[0])*.9,kn[1]+(ft[1]-kn[1])*.9,kn[2]],.082,.068,steelD,6);
  L3([ft[0],ft[1]+.02,ft[2]],[ft[0]+.14,ft[1]-.02,ft[2]],.075,.062,boot,6);
  L3([ft[0]+.02,ft[1]-.02,ft[2]],[ft[0]+.15,ft[1]-.03,ft[2]],.075,.05,bootD,4);
  L3([ft[0]+.03,ft[1]+.05,ft[2]],[ft[0]+.11,ft[1]+.04,ft[2]],.078,.072,gold,4);};
 /* ---- bras : épaule, manche, avant-bras blindé, anneaux dorés, gant ---- */
 const arm=(sa,ea,sd,front)=>{const sp2=[sh[0],sh[1]-.02,sd*.16],el=[sp2[0]+sin(sa)*AU,sp2[1]-cos(sa)*AU,sp2[2]],
   a2=sa+ea,hn=[el[0]+sin(a2)*AF,el[1]-cos(a2)*AF,el[2]],c1=front?coat:coatD;
  L3(sp2,el,.075,.065,c1,6);
  Sp(el[0],el[1],el[2],.068,c1,0,5);
  L3(el,hn,.068,.058,c1,6);
  L3([el[0]+(hn[0]-el[0])*.25,el[1]+(hn[1]-el[1])*.25,el[2]],[el[0]+(hn[0]-el[0])*.86,el[1]+(hn[1]-el[1])*.86,el[2]],.074,.062,steel,6);
  for(const q of[.36,.68]){const px=el[0]+(hn[0]-el[0])*q,py=el[1]+(hn[1]-el[1])*q;Sp(px,py,el[2],.07,gold,0,5)}
  Sp(hn[0],hn[1],hn[2],.06,leather,0,6);
  /* épaulière d'acier bordée d'or */
  Sp(sp2[0],sp2[1]+.03,sp2[2],.115,steel,0,6,.8);
  L3([sp2[0]-.02,sp2[1]+.08,sp2[2]],[sp2[0]+.02,sp2[1]-.03,sp2[2]],.105,.11,gold,6,.15);
  if(front){const a=a2+P.wp,wk=h.wk,dx=sin(a),dy=-cos(a),per=[-dy,dx],at=q=>[hn[0]+dx*q,hn[1]+dy*q,hn[2]],
   long=wk=='Dague'?.55:wk=='Lance'?1.5:.92,w=wk=='Dague'?.030:.046;
   if(wk=='Hache'){L3(at(-.14),at(long*.6),.032,.032,boot,5);const a0=at(long*.64),a1=at(long*.98);
    pf([[a0[0],a0[1],a0[2]],[a1[0],a1[1],a1[2]],[a1[0]+per[0]*.26,a1[1]+per[1]*.26,a1[2]+.30],[a0[0]+per[0]*.18,a0[1]+per[1]*.18,a0[2]+.33]],steel,.1);
    pf([[a0[0],a0[1],a0[2]],[a1[0],a1[1],a1[2]],[a1[0]+per[0]*.26,a1[1]+per[1]*.26,a1[2]+.30],[a0[0]+per[0]*.18,a0[1]+per[1]*.18,a0[2]+.33]].reverse(),steelD,0)}
   else if(wk=='Lance'){L3(at(-.18),at(long),.028,.028,boot,5);const b0=at(long),b1=at(long+.34);
    pf([[b0[0],b0[1],b0[2]+.06],[b0[0],b0[1],b0[2]-.06],[b1[0],b1[1],b1[2]]],[236,244,255],.35);Sp(b0[0],b0[1],b0[2],.045,gold,0,5)}
   else{const b0=at(.05),m0=at(long*.80),t0=at(long);
    L3(at(-.07),at(.04),.030,.030,leather,5);
    Sp(at(-.08)[0],at(-.08)[1],hn[2],.05,gold,0,6);
    L3([b0[0]-per[0]*.15,b0[1]-per[1]*.15,b0[2]],[b0[0]+per[0]*.15,b0[1]+per[1]*.15,b0[2]],.038,.038,gold,4);
    /* lame à quatre pans : visible de face comme de profil */
    L3(b0,m0,w,w,[230,240,252],4,.35);
    L3([b0[0]+per[0]*w*.6,b0[1]+per[1]*w*.6,b0[2]+w*.6],[m0[0],m0[1],m0[2]+w*.6],w*.28,w*.22,[252,254,255],3,.55);
    L3(m0,t0,w*.96,.012,[250,252,255],4,.5);
    L3([b0[0]+per[0]*.012,b0[1]+per[1]*.012,b0[2]+w],[m0[0],m0[1],m0[2]+w],.012,.010,[214,42,58],3,.9)}}};
 /* ---- cape : cinq lames d'étoffe, doublure claire, ourlet doré ---- */
 for(let i2=0;i2<5;i2++){const z0=(-.14+i2*.07),sw=Math.sin(T*2.4+i2*.8)*.012+wv*(.5+i2*.1),
  top=[sh[0]-.05,sh[1]+.02,z0],mid=[sh[0]-.20-sw,HY*.72,z0*.9],bot=[sh[0]-.30-sw*1.5,.16+(i2%2)*.05,z0*1.15];
  L3(top,mid,.105,.115,i2%2?coatD:coat,4);
  L3(mid,bot,.115,.10,i2%2?coat:coatD,4);
  L3([bot[0]+.01,bot[1]-.04,bot[2]],[bot[0]+.05,bot[1]-.10,bot[2]],.10,.03,i2%2?coatL:coatD,4);
  if(i2%2==0)L3([bot[0]+.02,bot[1]-.09,bot[2]],[bot[0]+.055,bot[1]-.12,bot[2]],.085,.022,gold,4)}
 /* ---- torse, plastron, ceinture, tassettes ---- */
 L3([0,HY,0],[sh[0],sh[1]+.03,0],.135,.175,coat,6);
 L3([.03,HY-.02,0],[sh[0]+.05,sh[1]-.05,0],.15,.19,steel,6);
 L3([.10,HY-.02,0],[sh[0]+.12,sh[1]-.07,0],.022,.028,gold,4);
 L3([.07,HY-.02,-.10],[sh[0]+.09,sh[1]-.06,-.10],.016,.02,goldD,3);
 L3([.07,HY-.02,.10],[sh[0]+.09,sh[1]-.06,.10],.016,.02,goldD,3);
 Sp(sh[0]*.4+.07,HY+(sh[1]-HY)*.32,.10,.045,gold,.8,5);
 box3(0,HY-.09,0,.30,.055,.20,leather,0);
 box3(sh[0]*0+.15,HY-.10,0,.05,.07,.075,gold,.3);
 box3(.05,HY-.24,.12,.09,.10,.06,bootD,0);
 for(const sd of[-1,1]){box3(sd*.10,HY-.26,.10,.12,.14,.05,steelD,0);
  box3(sd*.10,HY-.10,.10,.12,.025,.05,gold,.25)}
 /* ---- écharpe : quatre segments qui retombent en ondulant ---- */
 let q0=[sh[0]-.03,sh[1]+.02,0];
 for(let i2=0;i2<5;i2++){const q1=[q0[0]-(.15+i2*.02),q0[1]-(.05+i2*.045)+Math.sin(T*5+i2*1.2)*.016,q0[2]+Math.sin(T*3.4+i2*.8)*.035];
  L3(q0,q1,.045-i2*.006,.041-i2*.006,i2%2?red:redD,4);q0=q1}
 /* ---- tête : capuche, visage d'ombre, yeux lumineux, houppette, pointe ---- */
 const hc=hd2;
 Sp(hc[0]-.01,hc[1],hc[2],.155,coat,0,6,1.05);
 Sp(hc[0]+.055,hc[1],hc[2],.105,dark,0,6);
 L3([hc[0]-.05,hc[1]+.13,hc[2]],[hc[0]-.17,hc[1]+.09,hc[2]],.085,.022,coatD,4);
 L3([hc[0]+.01,hc[1]+.05,hc[2]+.12],[hc[0]+.04,hc[1]-.01,hc[2]+.145],.02,.012,gold,3);
 L3([hc[0]+.01,hc[1]+.05,hc[2]-.12],[hc[0]+.04,hc[1]-.01,hc[2]-.145],.02,.012,gold,3);
 Sp(hc[0]+.115,hc[1]+.02,.037,.020,glowC,1,6);
 Sp(hc[0]+.115,hc[1]+.02,-.037,.020,glowC,1,6);
 for(let i2=0;i2<4;i2++)L3([hc[0]-.03,hc[1]+.10,-.045+i2*.03],[hc[0]-.13-wv*.1,hc[1]+.05+Math.sin(T*4+i2)*.01,-.05+i2*.033],.02,.005,hair,3);
 /* ---- ombre de contact, puis ordre de dessin : cape, bras arrière, jambe arrière, torse, jambe avant, bras avant ---- */
 S3.push({im:glow('#000000'),p:[x+.03,.04,z],w:1.18*(s||1),h:1.18*(s||1)*.28,a:.5,add:0});
 arm(P.sb,P.eb,-1,false);leg(P.tb,P.kb,-1,false);leg(P.ta,P.ka,1,true);arm(P.sa,P.ea,1,true);
 TR=null}

/* ====== v16 : monstres en 3D pour la kill cam ====== */
/* v80 : la kill cam utilise le dessin du monstre du jeu, en relief 3D (comme le boss) */
function mob3D(c,s,kz,wu,st,rc){
 const ty=s.t=='s'?'s':'c',V=mobVox(c.d,ty);if(!V)return;
 const t=c.t,a=Math.min(1,wu*1.6+ .2),lean=(1-st)*.22*Math.min(1,wu*2),bob=Math.sin(t*6)*.025*st;
 TR={x:0,y:bob,z:kz,ry:-Math.PI/2,s:1+.02*Math.sin(t*5),pz:lean};
 for(const f of V.f)pf(f.q,f.c,f.em,1);
 TR=null;
 S3.push({im:glow('#000000'),p:[0,.04,kz],w:2.1,h:2.1*.26,a:.45,add:0});
}
/* ====== v15 : kill cam (le tueur refait l'attaque fatale, puis le héros s'effondre) ====== */
function killScene(c,bb){const t=c.t,s=c.src||{k:'mob',t:'c'},d=c.d,boss=s.k=='boss',trap=s.k=='trap',col=boss?BF[BA[d]][0]:trap?'#ff9a4a':(s.t=='s'?'#c9a0ff':'#ff6a4a'),
 ranged=trap||(s.k=='mob'&&s.t=='s')||(boss&&s.a!='contact'&&s.a!='charge'),wu=sm(t/1.2),st=sm((t-1.2)/.3),rc=sm((t-1.9)/1.4);
 let kz=boss?-8:-6;if(!ranged)kz=lp(lp(kz,-1.6,st),-4.6,rc);
 if(boss){boss3D(c,{y:0,a:1,sc:1+.1*wu*(1-st),z:kz});bb(glow(col),[0,3.4,kz],lp(4,13,wu)*(1-rc*.8),lp(4,13,wu)*(1-rc*.8),.55*wu*(1-rc),1);
  if(ranged&&(s.a=='ring'||s.a=='wave')&&t>1.2){const r=(t-1.2)*8;for(let k=0;k<20;k++){const a1=k/20*6.283,a2=(k+1)/20*6.283;F3.push({p:[[Math.cos(a1)*r,.05,kz+Math.sin(a1)*r],[Math.cos(a2)*r,.05,kz+Math.sin(a2)*r],[Math.cos(a2)*(r+.7),.05,kz+Math.sin(a2)*(r+.7)],[Math.cos(a1)*(r+.7),.05,kz+Math.sin(a1)*(r+.7)]],c:rgb(col.length==7?col:'#ffd0a0'),em:.9})}}}
 else if(!trap){mob3D(c,s,kz,wu,st,rc);bb(glow(col),[0,1.15,kz-.9],2.4*wu*(1-rc*.8),2.4*wu*(1-rc*.8),.20*wu*(1-rc),1)}
 if(ranged&&t>1.2&&t<1.62){const u=cp((t-1.2)/.4,0,1);for(let j=-2;j<=2;j++){if(!boss&&!trap&&j!=0)continue;if(trap&&j!=0&&Math.abs(j)>1)continue;
   for(let q=0;q<4;q++){const uu=Math.max(0,u-q*.07),x=trap?lp(j<0?-9:9,0,uu)*(j==0?1:1):j*.9*(1-uu*.8),z=trap?0:lp(kz+1,0,uu);bb(glow(col),[trap?x:x,1.7+(j==0?0:.15*j),trap?(j*.9):z],2.4-q*.4,2.4-q*.4,1-q*.22,1);if(q==0)bb(glow('#ffffff'),[x,1.7,trap?(j*.9):z],1,1,1,1)}}}
 if(t>1.6){const u=cp((t-1.6)/.6,0,1);bb(glow('#ffffff'),[0,1.8,0],lp(3.2,0,u),lp(3.2,0,u),(1-u)*.7,1);for(let k=0;k<12;k++){const a=k*.524,r=u*2.6;bb(glow(col),[Math.cos(a)*r,1.8+Math.sin(a)*r,0],.55,.55,1-u,1)}}}

/* ====== v18 : cinématique de mort des boss (saut, épée dans le point faible, salto arrière, explosion propre à chaque boss) ====== */
const WP=[[0,3.2,1.6,'Cœur de bois','splinter',[110,210,100]],[0,5.6,2.6,'Œil central','water',[90,170,255]],[0,3,1.45,'Noyau en fusion','fire',[255,140,50]],[0,7.7,1.1,'Joyau de la mitre','light',[255,235,160]],[0,3.6,3.3,'Gemme du front','shatter',[200,120,255]],[0,3.2,1.6,'Bouton de rose','petal',[255,120,180]],[0,7.3,1.25,'Masque vierge','sand',[230,200,130]],[0,3.4,.9,'Faille du plastron','light',[200,230,255]],[0,3,1.45,'Engrenage maître','gear',[230,190,100]],[0,4,2.5,'Œil du dévoreur','implode',[180,140,255]],[0,5,1.5,'Nœud des fils','splinter',[190,110,210]],[0,4,.9,'Cadran du temps','gear',[255,215,100]],[0,4,2.5,'Faille centrale','shatter',[140,200,255]],[0,3,1.45,'Braise-mère','ash',[240,190,150]],[0,3.2,3.2,'Gorge du dragon','fire',[255,110,40]],[0,4.5,1.7,'Rune du reflet','shatter',[200,230,255]],[0,5.2,1.5,'Halo mourant','light',[255,233,160]],[0,4.5,1.7,'Cœur écarlate','blood',[220,40,60]],[0,3.4,.9,'Halo brisé','feather',[210,210,235]],[0,4.5,1.7,'Page blanche','light',[240,240,255]],[0,4,2.5,'Singularité','implode',[201,166,255]]];
const BKZ=-6;
function bkW(c){const w=WP[c.d],s=c.d==20?1.25:1;return[w[0]*s,w[1]*s,BKZ+w[2]*s]}
function bkScene(c,bb){const d=c.d,t=c.t,w=WP[d],W=bkW(c),B=[0,3.6,BKZ],col=w[5],hx='#'+col.map(v=>('0'+v.toString(16)).slice(-2)).join(''),ex=w[4],te=t-4.2,r=rng(d*13+5),bc=rgb(DUN[d][2]=='#000000'?'#4a2a6a':DUN[d][2]),dk=mc(bc,[0,0,0],.5),lt=mc(bc,[255,255,255],.4),
 cr=Array.from({length:10},()=>[r()-.5,r()-.5,r()]),D=Array.from({length:44},()=>{const a=r()*6.283,y=r()*2-.7,q=Math.sqrt(Math.max(0,1-y*y));return{d:[Math.cos(a)*q,y,Math.sin(a)*q],s:4+r()*7,r:r()}});
 if(t<4.2){const imp=ex=='implode'?lp(1,.08,sm((t-3.2)/1)):1,sh=t>2.1?Math.sin(t*70)*.14*sm((t-2.1)/2):0,lz=t<1?0:t<1.3?.9*sm((t-1)/.3):t<2.1?.9*(1-sm((t-1.3)/.6)):-.35*sm((t-2.1)/.3);boss3D(c,Object.assign(bkReact(c,t,imp,sh),{hq:1}));if(t>2.1&&t<2.8){const e2=t-2.1;for(let i=0;i<16;i++){const q=D[i];bb(glow('#fff7c0'),[W[0]+q.d[0]*(3+q.s*.5)*e2,W[1]+q.d[1]*(3+q.s*.5)*e2,W[2]+Math.abs(q.d[2])*(3+q.s*.5)*e2],.45,.45,1-e2/.7,1)}}if(t>3.9){const u3=cp((t-3.9)/.7,0,1),zr=W[2]+5.6;for(let k=0;k<20;k++){const a1=k/20*6.283,a2=(k+1)/20*6.283,rr=u3*3.5;F3.push({p:[[Math.cos(a1)*rr,.05,zr+Math.sin(a1)*rr],[Math.cos(a2)*rr,.05,zr+Math.sin(a2)*rr],[Math.cos(a2)*(rr+.5),.05,zr+Math.sin(a2)*(rr+.5)],[Math.cos(a1)*(rr+.5),.05,zr+Math.sin(a1)*(rr+.5)]],c:[190,180,160],em:.1})}}
  if(t<2.1){const s=1.3+.4*Math.sin(t*8);bb(glow(hx),W,s,s,.9,1)}
  else{const u=sm((t-2.1)/2.1);bb(glow(hx),W,lp(1.6,5.5,u),lp(1.6,5.5,u),.95,1);bb(glow('#ffffff'),W,lp(.6,2.4,u),lp(.6,2.4,u),1,1);cr.forEach((q,k)=>{if(u>k/11)bb(glow(hx),[W[0]+q[0]*4.2,W[1]+q[1]*4.4,W[2]-.4+q[2]*.6],.7,.7,u,1)})}
  return}
 const u=cp(te/.5,0,1),f=1-cp((te-.2)/1.8,0,1),ps=i=>{const q=D[i];return[B[0]+q.d[0]*q.s*te,B[1]+q.d[1]*q.s*te,B[2]+q.d[2]*q.s*te]};
 bb(glow(hx),B,16*Math.sqrt(u)*(.3+.7*f),16*Math.sqrt(u)*(.3+.7*f),f,1);bb(glow('#ffffff'),B,lp(0,12,u)*f,lp(0,12,u)*f,f,1);
 if(te<1.8)for(let k=0;k<24;k++){const a1=k/24*6.283,a2=(k+1)/24*6.283,rr=te*13;F3.push({p:[[Math.cos(a1)*rr,.05,BKZ+Math.sin(a1)*rr],[Math.cos(a2)*rr,.05,BKZ+Math.sin(a2)*rr],[Math.cos(a2)*(rr+.9),.05,BKZ+Math.sin(a2)*(rr+.9)],[Math.cos(a1)*(rr+.9),.05,BKZ+Math.sin(a1)*(rr+.9)]],c:col,em:.8})}
 for(let i=0;i<22;i++){const p=ps(i);box3(p[0],Math.max(.1,p[1]-3.2*te*te),p[2],.4,.4,.4,i%2?dk:lt)}
 const g=(i,gv)=>{const p=ps(i);return[p[0],Math.max(.05,p[1]-gv*te*te),p[2]]};
 if(ex=='splinter'){for(let i=0;i<16;i++){const p=g(i,3),q=D[i].d;limb3(p,[p[0]+q[0]*.9,p[1]+q[1]*.9,p[2]+q[2]*.9],.07,.03,[110,76,42],3)}for(let i=16;i<26;i++){const p=g(i,2);box3(p[0],p[1],p[2],.3,.05,.3,[60,170,70])}}
 else if(ex=='water'){for(let i=0;i<30;i++){const p=g(i,6);bb(glow('#99ccff'),p,.5,.5,f,1)}}
 else if(ex=='fire'||ex=='ash'){for(let i=0;i<20;i++){const p=g(i,ex=='ash'?-1.5:2);bb(glow(ex=='ash'?'#ff7a3a':'#ff8a3a'),p,.9,.9,f,1)}for(let i=20;i<32;i++){const p=ps(i);bb(glow(ex=='ash'?'#8a8a8a':'#202020'),[p[0]*.6,p[1]*.6+te*1.5,p[2]*.6-BKZ*.4+BKZ*.4],2.2+te,2.2+te,.5*f,0)}}
 else if(ex=='light'||ex=='feather'){for(let i=0;i<12;i++){const q=D[i].d,e=lp(0,14,cp(te*2,0,1));F3.push({p:[[B[0],B[1],B[2]+.1],[B[0],B[1],B[2]-.1],[B[0]+q[0]*e,B[1]+q[1]*e,B[2]+q[2]*e-.1],[B[0]+q[0]*e,B[1]+q[1]*e,B[2]+q[2]*e+.1]],c:[255,255,240],em:1})}for(let i=0;i<26;i++){const p=g(i,ex=='feather'?-.5:-2);if(ex=='feather'){const a=te*2+i;pf([[p[0],p[1],p[2]],[p[0]+Math.cos(a)*.5,p[1]-.1,p[2]+Math.sin(a)*.5],[p[0]+.1,p[1]-.6,p[2]]],i%2?[240,240,250]:[40,34,56],.2)}else bb(glow('#ffffff'),p,.45,.45,f,1)}}
 else if(ex=='shatter'){for(let i=0;i<22;i++){const p=g(i,2),a=te*(3+D[i].r*4)+i;pf([p,[p[0]+Math.cos(a)*.7,p[1]+Math.sin(a)*.7,p[2]],[p[0]-.3,p[1]+Math.cos(a)*.4,p[2]+Math.sin(a)*.5]],[230,240,255],.45)}}
 else if(ex=='petal'){for(let i=0;i<28;i++){const p=g(i,.6),a=te*3+i;pf([[p[0],p[1],p[2]],[p[0]+Math.cos(a)*.4,p[1]+.05,p[2]+Math.sin(a)*.4],[p[0]+.2,p[1]-.2,p[2]+.2]],[255,120,180],.2)}}
 else if(ex=='sand'){for(let i=0;i<16;i++){const p=ps(i);bb(glow('#d9b36a'),[p[0]*.7,p[1]*.7+.5,p[2]*.7-BKZ*.3],2.5+te*1.5,2.5+te*1.5,.5*f,0)}for(let i=16;i<36;i++){const p=g(i,2);box3(p[0],p[1],p[2],.12,.12,.12,[217,179,106])}}
 else if(ex=='gear'){for(let i=0;i<8;i++){const p=g(i,2.5);prism3(p[0],p[1],p[2],.45,.45,.18,[217,180,90],8,.3)}for(let i=8;i<28;i++){const p=g(i,3);bb(glow('#ffe08a'),p,.4,.4,f,1)}}
 else if(ex=='implode'){bb(glow('#000000'),B,lp(6,0,cp(te/1.2,0,1)),lp(6,0,cp(te/1.2,0,1)),.9*f,0);for(let i=0;i<26;i++){const p=g(i,1);bb(glow(hx),p,.55,.55,f,1)}}
 else if(ex=='blood'){for(let i=0;i<30;i++){const p=g(i,7);bb(glow('#c8283c'),p,.5,.5,.9*f,0)}for(let i=30;i<38;i++){const p=ps(i);bb(glow('#a01428'),[p[0]*.6,p[1]*.6,p[2]*.6-BKZ*.4+BKZ*.4],3,3,.35*f,0)}}if(SIGD[d])SIGD[d](c,te,bb,ps,g,f)}
