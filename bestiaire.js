/* v74 : bestiaire — tout ce que le joueur a tué, monstre par monstre et boss par boss.
   Les compteurs vivent dans S.bst ({m:{type:nombre}, b:{donjon:nombre}}) et suivent la sauvegarde.
   Les boss vaincus avant cette version sont rattrapés au chargement depuis S.stats.bk,
   S.done et S.ex.boss, pour qu'une vieille partie n'ouvre pas un bestiaire vide de ses boss. */

const BMON=[
 {id:'c',n:'Fonceur',tag:'Corps à corps',base:'c',tint:null,c:'#d86a4a',
  d:'Le plus simple des éclats : il court, il frappe, il recommence. La Fracture ne lui a laissé qu\'une idée, et il la répète sans fin.',
  t:'Il fonce droit sur toi et n\'a aucun recul. Laisse-le arriver, esquive de côté, frappe dans son dos.'},
 {id:'s',n:'Lanceur de sorts',tag:'À distance',base:'s',tint:'rgba(176,122,255,.28)',c:'#b07aff',
  d:'Un Veilleur qui n\'a pas oublié les gestes. Il trace dans l\'air des signes que le temps n\'écoute plus, et des éclats en tombent.',
  t:'Il garde ses distances et prépare ses traits. Le corps à corps le fait reculer : colle-le.'},
 {id:'ch',n:'Chargeur',tag:'Charge',base:'c',tint:'rgba(255,80,40,.34)',c:'#ff6a3a',
  d:'Il a gardé la mémoire des anciens assauts : il repère, il vise, puis il traverse la salle d\'un seul élan.',
  t:'Une ligne rouge au sol annonce sa charge. Attends qu\'elle se fixe, puis déplace-toi.'},
 {id:'tp',n:'Téléporteur',tag:'Invocation',base:'s',tint:'rgba(150,90,255,.42)',c:'#9a6aff',
  d:'Il ne marche plus depuis la Fracture. Il se souvient d\'un endroit, y tombe, lance son sort, et s\'efface avant la riposte.',
  t:'Il réapparaît toujours près de toi. Frappe l\'endroit où il se matérialise, pas celui qu\'il quitte.'},
 {id:'he',n:'Soigneur',tag:'Soutien',base:'s',tint:'rgba(60,255,150,.32)',c:'#5aff9a',
  d:'Il a gardé le réflexe de réparer. Il ne distingue plus ce qui vaut la peine d\'être sauvé : il recolle tout ce qui bouge.',
  t:'Tant qu\'il vit, les autres tiennent debout. Fais-en la première cible de la salle.'},
 {id:'pr',n:'Protecteur',tag:'Rempart',base:'c',tint:'rgba(90,170,255,.34)',c:'#5ab4ff',
  d:'Un rempart qui a oublié pour qui il tenait. Il ralentit, il couvre, il encaisse : c\'est tout ce qu\'il sait encore faire.',
  t:'Il encaisse à la place des autres et frappe moins vite. Contourne-le ou brise-le d\'abord.'},
 {id:'elite',n:'Garde d\'élite',tag:'Élite',base:'c',tint:'rgba(214,176,106,.45)',c:'#d6b06a',
  d:'Un Protecteur que la Fracture a doublé de plaques et de haine. Il garde une porte qui n\'existe plus depuis longtemps.',
  t:'PV triplés et charge lourde : vide la salle des autres avant de l\'ouvrir en deux.'}
];
const BMAP={};for(const m of BMON)BMAP[m.id]=m;

const BSEC={n:'Le Gardien de la Chambre',tag:'Chambre cachée',
 d:'Ce n\'est pas un Veilleur. C\'est un écho laissé dans une chambre que le Fil a oubliée : il répète la garde de son donjon, avec des forces qui ne lui appartiennent pas.',
 t:'Deux phases, des anneaux et des invocations en plus de son attaque. Il frappe plus fort que le boss dont il a la forme.'};

const Best={
  cb:null,
  /* ---------- données ---------- */
  init(){
    if(!S.bst||typeof S.bst!='object')S.bst={};
    const b=S.bst;if(!b.m||typeof b.m!='object')b.m={};if(!b.b||typeof b.b!='object')b.b={};
    const seed=id=>{if(id==null)return;if(b.b[id]==null)b.b[id]=1};
    ((S.stats&&S.stats.bk)||[]).forEach(seed);
    (S.done||[]).forEach(seed);
    if(S.ex&&S.ex.boss){for(const k in S.ex.boss)if(S.ex.boss[k]){seed('sec');b.secD=+k}}
    return this;
  },
  cntM(id){return (S.bst&&S.bst.m&&S.bst.m[id])||0},
  cntB(id){return (S.bst&&S.bst.b&&S.bst.b[id])||0},
  /* un monstre est compté une fois mort, jamais avant */
  kill(e){
    if(!e)return 0;
    const id=e.elite?'elite':(e.k||e.t||'c');
    if(!BMAP[id])return 0;
    const m=S.bst.m,had=m[id]||0;m[id]=had+1;Save.write(S);
    if(!had&&G&&(!G.an||G.an.t>1.4))G.an={t:0,s:'Bestiaire · '+BMAP[id].n};
    return had?0:1;
  },
  /* un boss est compté à sa mort (le secret passe par exSecWin) */
  boss(id,d){
    if(id==null)return 0;
    const b=S.bst.b,had=b[id]||0;b[id]=had+1;
    if(id==='sec'&&d!=null)S.bst.secD=d;
    Save.write(S);
    return had?0:1;
  },
  /* ---------- progression ---------- */
  nb(){let n=0;for(let i=0;i<21;i++)if(this.cntB(i))n++;if(this.cntB('sec'))n++;return n},
  nm(){let n=0;for(const m of BMON)if(this.cntM(m.id))n++;return n},
  total(){return BMON.length+22},
  kills(){return (S.stats&&S.stats.kills)||0},
  /* ---------- entrées ---------- */
  all(){
    const a=BMON.map(m=>({k:'m',o:m}));
    for(let i=0;i<21;i++)a.push({k:'b',o:i});
    a.push({k:'b',o:'sec'});
    return a;
  },
  ent(i){
    const e=this.all()[i];if(!e)return null;
    if(e.k=='m'){const m=e.o,c=this.cntM(m.id);
      return{img:this.mobArt(m),n:m.n,tag:m.tag,c:m.c,cnt:c,ok:!!c,
        lore:m.d,tlab:'À retenir',tact:m.t,where:'Tous les donjons, à partir des premières salles.'}}
    const o=e.o;
    if(o==='sec'){const c=this.cntB('sec'),d=(S.bst&&S.bst.secD)||0;
      return{img:this.bossArt(d,1),n:BSEC.n,tag:BSEC.tag,c:'#d6b06a',cnt:c,ok:!!c,
        lore:BSEC.d,tlab:'À retenir',tact:BSEC.t,where:'Chambre cachée d\'un donjon (mur fissuré).'}}
    const c=this.cntB(o),L=(LORE.d[o]||[]);
    return{img:this.bossArt(o,0),n:DUN[o][1],tag:(BI[o]&&BI[o].role)||'Veilleur déchu',
      c:DUN[o][2]=='#000000'?'#9a6aff':DUN[o][2],cnt:c,ok:!!c,
      lore:L[4]||'Son histoire reste à écrire.',tlab:'Ses derniers mots',tact:L[5]||'',where:DUN[o][0],era:1}
  },
  /* ---------- illustrations (une seule fois chacune) ---------- */
  mobArt(m){
    this._mi=this._mi||{};
    if(this._mi[m.id])return this._mi[m.id];
    const s=gMob(0,m.base),c=mkc(s.width,s.height),x=c.getContext('2d');
    x.drawImage(s,0,0);
    if(m.tint){x.globalCompositeOperation='source-atop';x.fillStyle=m.tint;
      x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over'}
    return this._mi[m.id]=c.toDataURL();
  },
  bossArt(d,gold){
    this._bi=this._bi||{};
    const k=d+(gold?'g':'');if(this._bi[k])return this._bi[k];
    const src=spr('boss_'+d,()=>gBoss(d)),c=mkc(src.width,src.height),x=c.getContext('2d');
    x.drawImage(src,0,0);
    if(gold){x.globalCompositeOperation='source-atop';x.fillStyle='rgba(214,176,106,.42)';
      x.fillRect(0,0,c.width,c.height);x.globalCompositeOperation='source-over'}
    return this._bi[k]=c.toDataURL();
  },
  /* ---------- écrans ---------- */
  show(cb){
    this.cb=cb||null;this.list();
  },
  list(){
    const d=$('#dlg');d.hidden=false;d.onclick=null;
    let h='<div class="box bx"><h3>Bestiaire</h3><p class="bxs">'+(this.nb()+this.nm())+' / '+this.total()+
      ' créatures vaincues<small>'+fmt(this.kills())+' ennemis au total · chaque fiche s\'ouvre en touchant la carte.</small></p>';
    h+='<h4 class="bxt">Monstres</h4><div class="bgrid">';
    const A=this.all();
    for(let i=0;i<BMON.length;i++){const e=A[i],c=this.cntM(e.o.id);
      h+='<button class="bc'+(c?' ok':'')+'" data-i="'+i+'" style="--c:'+e.o.c+'">'+
        '<span class="bim">'+(c?'<img alt="" src="'+this.mobArt(e.o)+'">':'?')+'</span>'+
        '<b>'+(c?e.o.n:'???')+'</b><em>'+(c?'× '+c:'Jamais tué')+'</em></button>'}
    h+='</div><h4 class="bxt">Les Veilleurs déchus</h4><div class="bgrid bg2">';
    for(let i=BMON.length;i<A.length;i++){const o=A[i].o,c=this.cntB(o),ok=!!c;
      const nm=o==='sec'?BSEC.n:DUN[o][1],dg=o==='sec'?null:DUN[o][0];
      h+='<button class="bc bb'+(ok?' ok':'')+'" data-i="'+i+'" style="--c:'+(o==='sec'?'#d6b06a':(DUN[o][2]=='#000000'?'#9a6aff':DUN[o][2]))+'">'+
        '<span class="bim">'+(ok?'<img alt="" src="'+this.bossArt(o==='sec'?((S.bst&&S.bst.secD)||0):o,o==='sec'?1:0)+'">':'?')+'</span>'+
        '<b>'+(ok?nm:'???')+'</b><em>'+(ok?dg||'Chambre cachée':'Non vaincu')+'</em></button>'}
    h+='</div><button id="bxc">Fermer</button></div>';
    d.innerHTML=h;
    const close=()=>{d.hidden=true;d.onclick=null;const f=this.cb;this.cb=null;f&&f()};
    $('#bxc').onclick=e=>{e.stopPropagation();close()};
    d.onclick=e=>{if(e.target===d)close()};
    d.querySelectorAll('.bc').forEach(b=>b.onclick=e=>{e.stopPropagation();this.detail(+b.dataset.i)});
  },
  detail(i){
    const E=this.ent(i),d=$('#dlg');
    d.innerHTML='<div class="box bx bd" style="--c:'+E.c+'"><span class="bim big'+(E.ok?'':' lock')+'">'+
      (E.ok?'<img alt="" src="'+E.img+'">':'?')+'</span><h3>'+E.n+'</h3>'+
      '<p class="btag">'+E.tag+'</p>'+
      (E.ok?'<p>'+E.lore+'</p>'+(E.tact?'<p class="btac"><b>'+(E.tlab||'À retenir')+'</b> '+E.tact+'</p>':'')+
        '<p class="bmeta">'+E.where+'<br>Vaincu × '+E.cnt+'</p>'
       :'<p class="blk">Cette créature n\'a encore jamais été tuée. Continue à descendre : le bestiaire se remplit tout seul.</p>')+
      '<button id="bbk">← Bestiaire</button></div>';
    $('#bbk').onclick=e=>{e.stopPropagation();this.list()};
    d.onclick=null;
  }
};
Best.init();
