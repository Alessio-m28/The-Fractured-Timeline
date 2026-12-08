const A={low:/Android|iPhone|iPad/i.test(navigator.userAgent)||(navigator.hardwareConcurrency||8)<=4,act:0,c:null,mg:null,sx:null,nb:null,an:null,m:null,key:'',cfg:null,n:0,nt:0,
init(){if(!this.c){try{const c=this.c=new(window.AudioContext||window.webkitAudioContext)(),mg=this.mg=c.createGain(),cp=c.createDynamicsCompressor(),rv=c.createConvolver(),rg=c.createGain(),sx=this.sx=c.createGain(),an=this.an=c.createAnalyser();
 cp.threshold.value=-24;cp.knee.value=12;cp.ratio.value=6;cp.attack.value=.01;cp.release.value=.3;const L=Math.floor(c.sampleRate*(this.low?1:1.8)),ir=c.createBuffer(2,L,c.sampleRate);for(let h=0;h<2;h++){const d=ir.getChannelData(h);for(let i=0;i<L;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/L,2.5)}
 rv.buffer=ir;rg.gain.value=this.low?.28:.42;mg.connect(cp);mg.connect(rv);rv.connect(rg);rg.connect(cp);sx.connect(cp);const xr=c.createGain();xr.gain.value=this.low?.18:.3;sx.connect(xr);xr.connect(rv);const ab=this.ab=c.createGain();ab.gain.value=.3;ab.connect(cp);const lp=this.lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=20000;cp.connect(lp);lp.connect(c.destination);cp.connect(an);
 const nb=this.nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate),a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}catch(e){this.c=null}}if(this.c&&this.c.state!='running'&&this.c.state!='closed'){try{this.c.resume()}catch(e){}}},
unlock(){try{if(navigator.audioSession&&navigator.audioSession.type!='playback')navigator.audioSession.type='playback'}catch(e){}this.init();const c=this.c;if(!c)return;if(c.state!='running'&&c.state!='closed'){try{c.resume()}catch(e){}}if(!this.ul&&c.state!='closed'){this.ul=1;try{const s=c.createBufferSource();s.buffer=c.createBuffer(1,1,22050);s.connect(c.destination);s.start(0)}catch(e){}}},
beep(f,d,t,v,k){if(!this.c||!k)return;const c=this.c,s=c.currentTime,o=c.createOscillator(),g=c.createGain();o.type=t||'square';o.frequency.value=f;if(this.act>40)return;this.act++;setTimeout(()=>this.act--,d*1000+100);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime((v||.1)*k*.7,s+.008);g.gain.exponentialRampToValueAtTime(.0005,s+d);o.connect(g);g.connect(this.sx);o.start(s);o.stop(s+d+.03)},
sfx(f,d,t,v){this.beep(f,d,t,v,S.sfx)},
env(g,t,a,d,v,r){const p=g.gain;p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(v,t+a);p.setValueAtTime(v,t+Math.max(a,d));p.exponentialRampToValueAtTime(.0001,t+d+r)},
pluck(g,t,v,r){const p=g.gain;p.setValueAtTime(.0001,t);p.linearRampToValueAtTime(v,t+.005);p.exponentialRampToValueAtTime(.0001,t+r)},
ins(n,f,t,d,v){const c=this.c;if(!c||!(f>20&&f<6000)||this.act>(this.low?22:34))return;this.act++;setTimeout(()=>this.act--,(d+1.5)*1000);const g=c.createGain(),e=t+d+1.6;g.connect(this.mg);
 const O=(ty,fr,dt)=>{const o=c.createOscillator();o.type=ty;o.frequency.value=fr;if(dt)o.detune.value=dt;o.start(t);o.stop(e);return o},F=(ty,fr,q)=>{const x=c.createBiquadFilter();x.type=ty;x.frequency.value=fr;if(q)x.Q.value=q;return x},G2=a=>{const x=c.createGain();x.gain.value=a;return x},
 NZ=(ty,fr,len)=>{const s=c.createBufferSource(),x=F(ty,fr);s.buffer=this.nb;s.loop=true;s.connect(x);s.start(t);s.stop(t+len);return x},
 VB=o=>{const l=O('sine',5.2),k=G2(f*.007);l.connect(k);k.connect(o.frequency)};
 if(n=='str'){const fl=F('lowpass',1800);fl.connect(g);(this.low?[-8,8]:[-10,0,10]).forEach(x=>O('sawtooth',f,x).connect(fl));this.env(g,t,.5,d,v*.3,.9)}
 else if(n=='cel'){const fl=F('lowpass',650);fl.connect(g);O('sawtooth',f).connect(fl);O('sine',f).connect(fl);this.env(g,t,.07,d,v*.8,.5)}
 else if(n=='brs'){const fl=F('lowpass',500);fl.frequency.setValueAtTime(500,t);fl.frequency.linearRampToValueAtTime(2600,t+.12);fl.frequency.linearRampToValueAtTime(1500,t+Math.max(.2,d));fl.connect(g);O('sawtooth',f).connect(fl);O('sawtooth',f,7).connect(fl);this.env(g,t,.06,d,v*.35,.35)}
 else if(n=='hrn'){const fl=F('lowpass',1000);fl.connect(g);O('sawtooth',f).connect(fl);O('sine',f).connect(fl);this.env(g,t,.12,d,v*.6,.4)}
 else if(n=='flt'){const o=O('sine',f);o.connect(g);VB(o);O('sine',f*2).connect(G2(.14)).connect(g);NZ('bandpass',3200,d+.3).connect(G2(.05)).connect(g);this.env(g,t,.08,d,v,.3)}
 else if(n=='obo'){const bp=F('bandpass',1300,1.2),o=O('square',f);o.connect(bp);O('sawtooth',f).connect(bp);bp.connect(g);VB(o);this.env(g,t,.06,d,v*.6,.3)}
 else if(n=='hrp'){O('triangle',f).connect(g);O('sine',f*2).connect(G2(.35)).connect(g);this.pluck(g,t,v,1.5)}
 else if(n=='bel'){O('sine',f).connect(g);O('sine',f*2.76).connect(G2(.18)).connect(g);O('sine',f*5.4).connect(G2(.06)).connect(g);this.pluck(g,t,v,2.2)}
 else if(n=='cho'){const a=F('bandpass',700,5),b=F('bandpass',1150,6);(this.low?[0]:[-7,7]).forEach(x=>{const o=O('sawtooth',f,x);o.connect(a);o.connect(b)});a.connect(G2(.7)).connect(g);b.connect(G2(.6)).connect(g);this.env(g,t,.7,d,v*.9,.8)}
 else if(n=='tim'){const o=O('sine',f*1.6);o.frequency.exponentialRampToValueAtTime(f,t+.12);o.connect(g);NZ('lowpass',420,.12).connect(G2(.5)).connect(g);this.pluck(g,t,v,1.1)}
 else if(n=='cym'){NZ('highpass',5500,d+1.4).connect(g);this.env(g,t,.9,.9,v,1)}
 else if(n=='stc'){const fl=F('lowpass',2200);fl.connect(g);O('sawtooth',f).connect(fl);this.env(g,t,.01,d,v*.8,.08)}},
music(i,boss){const key=i+'|'+!!boss;if(key==this.key)return;this.key=key;this.fd=0;this.amb(i,boss);
 let s=(i+3)*7919+(boss?101:0);const r=()=>(s=s*16807%2147483647)/2147483647,pk=a=>a[Math.floor(r()*a.length)],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const MO=[[0,2,4,5,7,9,11],[0,2,3,5,7,8,10],[0,2,3,5,7,9,10],[0,1,3,5,7,8,10],[0,2,4,6,7,9,11],[0,2,3,5,7,8,11],[0,2,4,5,7,9,10]],sc=MO[i<0?0:boss?[1,5,3][i%3]:[4,2,3,1,6,0,5][i%7]],L=7;
 const P=[[0,5,3,4],[0,4,5,3],[0,3,5,4],[5,3,0,4],[0,2,3,4]][(i<0?0:i)%5],PR=[...P,P[0],P[1],P[2],boss?P[3]:4];
 const RT=[[0,4],[0,2,4],[0,3,4,6],[0,2,4,6],[0,4,6],[0,1,2,4]],ST=[-2,-1,-1,0,1,1,2],mel=[];let cur=L+1;
 for(let b=0;b<8;b++){const ch=PR[b],tp=pk(RT),cands=[ch,ch+2,ch+4,ch+L,ch+L+2,ch+L+4],ev=[];tp.forEach((st,j)=>{if(j==0)cur=cands.reduce((a,x)=>Math.abs(x-cur)<Math.abs(a-cur)?x:a,cands[0]);else cur=cl(cur+pk(ST),1,L+5);ev.push({s:st,d:(tp[j+1]===undefined?8:tp[j+1])-st,g:cur})});mel.push(ev)}
 const k7=i<0?0:i%7;this.cfg={sc,L,PR,mel,root:65.41*Math.pow(2,((i<0?0:i*5)%12)/12),sd:60/(i<0?60:boss?112+(i%5)*6:68+(i*7)%24)/2,boss,menu:i<0,lead:boss?'brs':['flt','hrn','obo','cho','brs','flt','obo'][k7],arp:['hrp','bel','hrp','hrp','bel','hrp','hrp'][k7],cho:boss||i%3==0,tim:boss||i%2==1,bw:i%4==3};
 this.n=0;this.nt=0;clearInterval(this.m);this.m=setInterval(()=>this.tick(),60)},
tick(){const c=this.c;if(!c||!this.cfg)return;const q=S.music;this.mg.gain.setTargetAtTime(q*.8*Math.min(1,this.fd=(this.fd||0)+.06),c.currentTime,.06);if(this.ab)this.ab.gain.setTargetAtTime((S.sfx||0)*.55,c.currentTime,.1);if(!q){this.nt=0;return}if(c.state!='running')return;if(!this.nt||this.nt<c.currentTime-.3)this.nt=c.currentTime+.08;while(this.nt<c.currentTime+(this.low?.5:.35)){this.step(this.n++,this.nt);this.nt+=this.cfg.sd}},
step(n,t){const C=this.cfg,sd=C.sd,L=C.L,bar=n>>3,st=n&7,ph=bar&7,ch=C.PR[ph],b=C.boss,nf=(dg,o)=>C.root*Math.pow(2,(C.sc[((dg%L)+L)%L]+12*Math.floor(dg/L)+12*o)/12);
 if(st==0)[0,2,4].forEach(k=>this.ins('str',nf(ch+k,2),t,sd*8,.07));
 if(st==0)this.ins('cel',nf(ch,1),t,sd*4,.14);if(st==4)this.ins('cel',nf(ch+4,1),t,sd*3,.1);if(b&&st%4)this.ins('cel',nf(ch,1),t,sd*.9,.08);
 if(!C.menu||st%2==0){const cn=[ch,ch+2,ch+4,ch+7][[0,1,2,3,2,1,2,1][st]];this.ins(C.arp,nf(cn,C.arp=='bel'?3:2),t,sd,st==0?.12:.075)}
 if(!C.menu&&(bar>=1||b)){const ev=C.mel[ph].find(e=>e.s==st);if(ev){const o=C.lead=='hrn'||C.lead=='brs'?2:3;this.ins(C.lead,nf(ev.g,o),t,ev.d*sd*.95,.11);if(b)this.ins('hrn',nf(ev.g-2,2),t,ev.d*sd*.95,.07)}}
 if(ph>=4||b){if(st==0&&C.cho)[0,4].forEach(k=>this.ins('cho',nf(ch+k,2),t,sd*7.6,.06));if(st==0&&C.bw&&!b)this.ins('brs',nf(ch,2),t,sd*4,.08);if(!b&&!C.menu&&st%4==2)this.ins('bel',nf(ch+7,3),t,sd,.05)}
 if(C.tim&&!C.menu&&(ph>=4||b)&&(st==0||(b&&st==4)))this.ins('tim',nf(ch,0),t,.3,.3);
 if(!C.menu&&!b&&this.tens>.5){if(st==0||st==4)this.ins('tim',nf(ch,0),t,.3,.22);if(st%2==0)this.ins('stc',nf(ch,1),t,sd*.5,.04);if(st==0&&ph%2==1)this.ins('cym',1000,t,.3,.03)}
 if(b){this.ins('stc',nf(st%2?ch+4:ch,2),t,sd*.6,.05);if(st==0&&(ph&3)==3)this.ins('cym',1000,t,.3,.05)}}};

/* ====== v17 : effets sonores réalistes, ambiances par donjon, musique réactive ====== */
Object.assign(A,{tens:.15,fd:0,an2:[],ai:0,
 T(t,f0,f1,d,ty,v,o){const c=this.c,k=S.sfx;if(!c||!k||this.act>44)return;this.act++;setTimeout(()=>this.act--,(d+.2)*1000);const os=c.createOscillator(),g=c.createGain();os.type=ty||'sine';os.frequency.setValueAtTime(f0,t);if(f1&&f1!=f0)os.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*k,t+((o&&o.att)||.005));g.gain.exponentialRampToValueAtTime(.0003,t+d);os.connect(g);g.connect(this.sx);os.start(t);os.stop(t+d+.05)},
 N(t,d,ft,f0,f1,q,v,o){const c=this.c,k=S.sfx;if(!c||!k||this.act>44)return;this.act++;setTimeout(()=>this.act--,(d+.2)*1000);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;s.playbackRate.value=.8+Math.random()*.4;f.type=ft;f.Q.value=q||1;f.frequency.setValueAtTime(f0,t);if(f1&&f1!=f0)f.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v*k,t+((o&&o.att)||.004));g.gain.exponentialRampToValueAtTime(.0003,t+d);s.connect(f);f.connect(g);g.connect(this.sx);s.start(t,Math.random()*1.5);s.stop(t+d+.05)},
 muffle(f,tc){if(this.c&&this.lp)this.lp.frequency.setTargetAtTime(f,this.c.currentTime,tc)},
 fx(n,a){const c=this.c;if(!c||c.state!='running')return;const t=c.currentTime,r=Math.random,T=this.T.bind(this),N=this.N.bind(this);a=a||0;
  switch(n){
   case'swing':N(t,.16,'bandpass',900+r()*300,2600,1.4,.22,{att:.03});N(t,.1,'highpass',2400,6000,.7,.05);break;
   case'orb':T(t,320,980,.22,'sine',.1);N(t,.2,'bandpass',900,2600,1.5,.1,{att:.03});T(t,160,420,.2,'triangle',.05);break;
   case'heavy':N(t,.3,'bandpass',500,1600,1.1,.3,{att:.1});T(t,110,55,.28,'sawtooth',.06,{att:.05});break;
   case'hit':T(t,200+r()*40,48,.16,'sine',.5);N(t,.07,'lowpass',2800,900,.8,.35);N(t,.05,'highpass',3500,5000,1,.1);T(t,1500,1100,.06,'triangle',.05);break;
   case'hitbig':T(t,150,36,.28,'sine',.7);N(t,.14,'lowpass',1800,500,.8,.45);N(t,.08,'bandpass',2800,2800,3,.14);break;
   case'crit':T(t,150,36,.3,'sine',.65);T(t,320,70,.2,'square',.12);N(t,.12,'lowpass',2200,500,.8,.5);N(t,.09,'bandpass',4200,1800,2.6,.32);T(t,1500,700,.12,'sine',.12);break;
   case'hurt':T(t,130,45,.3,'sine',.6);N(t,.18,'lowpass',1600,350,.9,.35);T(t,330,180,.25,'sawtooth',.07);break;
   case'mkill':T(t,300,70,.35,'sawtooth',.1);N(t,.35,'bandpass',1400,300,1.6,.22);T(t,90,40,.3,'sine',.4);break;
   case'dash':N(t,.22,'bandpass',600,3800,1.2,.2,{att:.05});break;
   case'step':N(t,.09,'lowpass',420+r()*220,180,.8,.1);N(t,.03,'highpass',2500,2500,1,.025);break;
   case'heal':N(t,.3,'bandpass',500,900,5,.12);[523,659,784,1047].forEach((f,i)=>T(t+.1+i*.07,f,f,.5,'sine',.12));break;
   case'chest':N(t,.5,'lowpass',500,200,2,.15,{att:.1});T(t,140,230,.5,'sawtooth',.05,{att:.2});N(t+.52,.06,'highpass',3000,3000,1,.2);[392,523,659,784,1047,1319].forEach((f,i)=>{T(t+.6+i*.08,f,f,1.4,'sine',.13);T(t+.6+i*.08,f*2.01,f*2.01,.9,'sine',.04)});T(t+.6,65,65,1.8,'sine',.3,{att:.3});break;
   case'rune':{const f=[261.6,293.7,329.6,392,440,523.3,587.3,659.3][a%8]*2;T(t,f,f,.7,'sine',.2);T(t,f*2.756,f*2.756,.3,'sine',.05);T(t,f*.5,f*.5,.5,'triangle',.06);break}
   case'wrong':T(t,150,90,.35,'sawtooth',.14);T(t,158,95,.35,'sawtooth',.12);N(t,.12,'lowpass',900,300,1,.2);break;
   case'solve':[523,659,784,1047,1319].forEach((f,i)=>{T(t+i*.09,f,f,.9,'triangle',.14);T(t+i*.09,f*2,f*2,.6,'sine',.05)});N(t,.8,'highpass',6000,9000,.7,.04,{att:.4});break;
   case'door':N(t,1.1,'lowpass',320,160,2,.3,{att:.2});T(t,55,48,1.2,'sine',.35,{att:.3});T(t+.9,392,392,1.2,'sine',.08);T(t+.9,523,523,1.2,'sine',.07);break;
   case'lvl':[392,523,659,784,1047].forEach((f,i)=>{T(t+i*.07,f,f,.7,'triangle',.15);T(t+i*.07,f*1.5,f*1.5,.5,'sine',.05)});break;
   case'mgrowl':T(t,95+r()*20,60,.35,'sawtooth',.06,{att:.1});N(t,.3,'bandpass',500,300,2,.07,{att:.1});break;
   case'mbolt':T(t,700,260,.22,'sawtooth',.06);N(t,.18,'bandpass',1800,700,2,.1);break;
   case'mlunge':N(t,.18,'bandpass',500,1800,1.2,.16,{att:.04});T(t,120,70,.2,'sawtooth',.05);break;
   case'bwind':T(t,70,220,.5,'sawtooth',.1,{att:.4});N(t,.5,'bandpass',200,2200,1.5,.2,{att:.4});T(t,45,45,.7,'sine',.3,{att:.3});break;
   case'boom':T(t,95,28,.9,'sine',.9);N(t,.4,'lowpass',1400,120,.8,.55);T(t,60,30,.6,'sawtooth',.15);break;
   case'bolt':T(t,900,300,.25,'sawtooth',.1);N(t,.2,'bandpass',2200,800,2,.18);T(t,200,90,.3,'sine',.3);break;
   case'rumble':N(t,.9,'lowpass',260,90,1,.5,{att:.15});T(t,52,40,1,'sine',.5,{att:.2});break;
   case'summon':T(t,200,800,.7,'sine',.1,{att:.3});N(t,.7,'bandpass',900,2600,3,.12,{att:.3});[400,600,900].forEach((f,i)=>T(t+.3+i*.12,f,f*.5,.6,'triangle',.07));break;
   case'roar':N(t,1.3,'lowpass',900,180,1.2,.5,{att:.15});T(t,70,38,1.4,'sawtooth',.25,{att:.1});T(t,74,40,1.4,'sawtooth',.2,{att:.1});T(t,48,30,1.5,'sine',.7);break;
   case'bdeath':this.fx('roar');N(t+.2,2.4,'bandpass',3000,6000,.8,.06,{att:1});[196,261.6,329.6,392].forEach((f,i)=>T(t+.8+i*.3,f,f,2.2,'sine',.12,{att:.6}));break;
   case'heart':T(t,60,40,.18,'sine',.8);T(t+.22,52,36,.2,'sine',.6);break;
   case'kimpact':T(t,90,28,1.3,'sine',1);N(t,.5,'lowpass',2200,100,.8,.6);N(t,.35,'highpass',4000,4000,1,.18);T(t+.05,3200,3200,1.8,'sine',.04);this.muffle(500,.15);setTimeout(()=>this.muffle(20000,1.4),2200);break;
   case'riser':T(t,120,900,1.6,'sawtooth',.06,{att:1.2});N(t,1.6,'bandpass',300,4000,1.2,.14,{att:1.2});break;
   case'crack':N(t,.12,'highpass',2500,6000,1,.3);T(t,2200,900,.1,'triangle',.1);N(t+.06,.2,'bandpass',1200,500,2,.15);break;
   case'tick':T(t,1800,1200,.04,'square',.05);break;
  }},
 cin(k){const f=n=>this.fx(n);if(k=='in'){f('riser')}else if(k=='boss'){f('bwind')}else if(k=='kill'){f('heart')}else if(k=='reset'){f('riser')}else if(k=='phase'){f('roar')}else if(k=='fin'){f('riser')}else f('bwind')},
 amb(i,boss){const c=this.c;if(!c)return;this.ambStop();const f=i<0?9:FAM[i],ab=this.ab,ns=this.an2=[],
  mk=(fr,q,ty,v,lfo,lf)=>{const s=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.loop=true;fl.type=ty;fl.frequency.value=fr;fl.Q.value=q;g.gain.value=v;s.connect(fl);fl.connect(g);g.connect(ab);s.start();ns.push(s);if(lfo){const o=c.createOscillator(),og=c.createGain();o.frequency.value=lfo;og.gain.value=lf;o.connect(og);og.connect(fl.frequency);o.start();ns.push(o)}},
  dr=(fr,v,ty)=>{const o=c.createOscillator(),g=c.createGain();o.type=ty||'sine';o.frequency.value=fr;g.gain.value=v;o.connect(g);g.connect(ab);o.start();ns.push(o)};
  this.ai=setInterval(()=>this.ambEv(f),650)},
 ambStop(){this.an2.forEach(n=>{try{n.stop()}catch(e){}});this.an2=[];clearInterval(this.ai)},
 ambEv(f){const c=this.c;if(!c||c.state!='running'||!S.sfx)return;const t=c.currentTime,r=Math.random,T=this.T.bind(this),N=this.N.bind(this);if(r()>.35)return;
  if(f==0&&r()<.5)T(t,3900+r()*400,3700,.05,'sine',.025);else if(f==0)T(t,430,360,.6,'sine',.03,{att:.2});
  else if(f==1)T(t,300+r()*500,900+r()*500,.12,'sine',.035);
  else if(f==2){if(r()<.5)N(t,.03,'highpass',3000,3000,1,.05);else T(t,900+r()*300,880,.4,'square',.015)}
  else if(f==3)N(t,.6,'bandpass',1600+r()*600,1200,4,.05,{att:.25});
  else if(f==4)N(t,.4,'highpass',3500,5500,.6,.04,{att:.12});
  else if(f==5){if(r()<.5)N(t,.02,'highpass',3500,3500,1,.06);else T(t,2400,2300,.03,'square',.02)}
  else if(f==6)N(t,.04+r()*.05,'bandpass',1500+r()*800,1500,1.2,.08);
  else if(f==7)T(t,1200+r()*1200,900,.9,'sine',.03,{att:.3});
  else N(t,.9,'bandpass',500,400,.6,.03,{att:.4})}});
