const Save={k:'tft_save',def(){return{pro:0,cp:{},bp:{},done:[],xp:0,lvl:1,items:[],cur:-1,ch:[],inv:[],eq:{w:null,a:null,r1:null,r2:null},nid:1,music:.6,sfx:.8,ach:{},stats:{},gold:0,seed:Math.floor(Math.random()*2147483000)+1,mk:{},pg:[]}},
load(){try{const a=localStorage.getItem(this.k)||localStorage.getItem(this.k+'_bak');return Object.assign(this.def(),JSON.parse(a))}catch(e){return this.def()}},
write(s){try{const o=localStorage.getItem(this.k);if(o)localStorage.setItem(this.k+'_bak',o);localStorage.setItem(this.k,JSON.stringify(s))}catch(e){}},
reset(){try{const o=localStorage.getItem(this.k);if(o)localStorage.setItem(this.k+'_old_'+Date.now(),o)}catch(e){}return this.def()}};
let S=Save.load();
