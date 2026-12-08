const Save={k:'tft_save',def(){return{pro:0,tut:0,cp:{},bp:{},done:[],xp:0,lvl:1,items:[],cur:-1,ch:[],inv:[],eq:{w:null,a:null,r1:null,r2:null},nid:1,music:.6,sfx:.8,tal:{pw:0,vi:0,ce:0,pr:0,au:0,rg:0},talP:0,btn:1,sens:1,vib:1,q:0,cbd:0,ach:{},stats:{},gold:0,sec:{},ex:{ev:{},rd:{},sec:{},boss:{},tpz:{},camp:{},up:{},uniq:{},frag:[],rest:0},seed:Math.floor(Math.random()*2147483000)+1,mk:{},pg:[],tp:0,ord:null,clr:0,clrp:0,fin:{},finStreak:0,bst:{m:{},b:{}}}},
load(){try{const a=localStorage.getItem(this.k)||localStorage.getItem(this.k+'_bak');if(!a)return this.def();const o=JSON.parse(a);/* v92 : une sauvegarde antérieure au tutoriel est considérée comme déjà initiée */if(o&&o.tut==null)o.tut=1;return Object.assign(this.def(),o)}catch(e){return this.def()}},
write(s){this._p=s;if(!this._t)this._t=setTimeout(()=>this.flush(),140)},
flush(){const s=this._p;if(!s)return;this._p=null;if(this._t){clearTimeout(this._t);this._t=0}try{const now=Date.now(),o=localStorage.getItem(this.k);if(o&&now-(this._b||0)>15000){localStorage.setItem(this.k+'_bak',o);this._b=now}localStorage.setItem(this.k,JSON.stringify(s))}catch(e){}},
reset(){try{const o=localStorage.getItem(this.k);if(o)localStorage.setItem(this.k+'_old_'+Date.now(),o)}catch(e){}return this.def()}};
let S=Save.load();S.sec=S.sec||{};
/* v87 : retour haptique (vibrations) — utilisé par les dégâts et les phases de boss */
function vib(p){try{if(S.vib&&navigator.vibrate)navigator.vibrate(p)}catch(e){}}
/* v35 : Timeline + — ordre des donjons (S.ord, tirage aléatoire) ; od(q) = donjon à la position q, pos(i) = position du donjon i */
const od=q=>S.tp&&S.ord?S.ord[q]:q,pos=i=>S.tp&&S.ord?S.ord.indexOf(i):i;
if(typeof addEventListener=='function'){addEventListener('pagehide',()=>Save.flush());addEventListener('beforeunload',()=>Save.flush());addEventListener('visibilitychange',()=>{if(document.hidden){Save.flush();try{if(typeof A!='undefined'&&A.c&&A.c.state=='running')A.c.suspend()}catch(e){}}else{try{if(typeof A!='undefined'&&A.c&&A.c.state=='suspended'&&A.cfg)A.c.resume()}catch(e){}}})}
