const Save={k:'tft_save',def(){return{pro:0,cp:{},bp:{},done:[],xp:0,lvl:1,items:[],cur:-1,ch:[],inv:[],eq:{w:null,a:null,r1:null,r2:null},nid:1,music:.6,sfx:.8,ach:{},stats:{},gold:0,sec:{},ex:{ev:{},rd:{},sec:{},boss:{},tpz:{},camp:{},up:{},uniq:{},frag:[],rest:0},seed:Math.floor(Math.random()*2147483000)+1,mk:{},pg:[],tp:0,ord:null,clr:0,clrp:0}},
load(){try{const a=localStorage.getItem(this.k)||localStorage.getItem(this.k+'_bak');return Object.assign(this.def(),JSON.parse(a))}catch(e){return this.def()}},
write(s){try{const o=localStorage.getItem(this.k);if(o)localStorage.setItem(this.k+'_bak',o);localStorage.setItem(this.k,JSON.stringify(s))}catch(e){}},
reset(){try{const o=localStorage.getItem(this.k);if(o)localStorage.setItem(this.k+'_old_'+Date.now(),o)}catch(e){}return this.def()}};
let S=Save.load();S.sec=S.sec||{};
/* v35 : Timeline + — ordre des donjons (S.ord, tirage aléatoire) ; od(q) = donjon à la position q, pos(i) = position du donjon i */
const od=q=>S.tp&&S.ord?S.ord[q]:q,pos=i=>S.tp&&S.ord?S.ord.indexOf(i):i;
