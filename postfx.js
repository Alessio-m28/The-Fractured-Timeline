/* v26 : rendu plus net (résolution adaptative), halo lumineux (bloom) et vignette */
let LQ=0;
/* v87 : réglage de qualité — auto (0), haute (1, jamais rétrogradée), légère (2, sans bloom et plafonnée à 1,5×) */
let QH=0,RS_CAP=3;
function setQuality(q){q=q|0;QH=q==1?1:0;LQ=q==2?1:0;RS_CAP=q==2?1.5:3;pfS=pfN=0;setRS(Math.min(rsNeed(),RS_CAP))}
function setRS(v){RS=v;C.width=Math.round(SW*RS);C.height=Math.round(SH*RS);X.imageSmoothingEnabled=true;X.imageSmoothingQuality='high'}
/* si l'appareil rame (images trop lentes pendant ~2 s), la netteté baisse d'un cran ; elle ne remonte pas */
let pfS=0,pfN=0;
function perfAdj(ms){if(QH||document.hidden||!(ms>0)||ms>250)return;pfS+=ms;pfN++;if(pfN>=90){const a=pfS/pfN;pfS=pfN=0;if(a>20){if(RS>1.01)setRS(a>40?Math.max(1,RS-.5):Math.max(1,RS-.25));else if(!LQ)LQ=1}}}
const PB1=mkc(320,200),PX1=PB1.getContext('2d'),PB2=mkc(80,50),PX2=PB2.getContext('2d'),PB3=mkc(160,100),PX3=PB3.getContext('2d'),PVG=(()=>{const c=mkc(640,400),x=c.getContext('2d'),g=x.createRadialGradient(320,200,150,320,200,430);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.6,'rgba(4,2,12,.16)');g.addColorStop(1,'rgba(4,2,12,.5)');x.fillStyle=g;x.fillRect(0,0,640,400);return c})();
function postfx(){
 /* bloom : on réduit l'image, on ne garde que les zones très claires, on les étale en douceur puis on les rajoute */
 if(!LQ){
 PX1.globalCompositeOperation='copy';PX1.drawImage(C,0,0,C.width,C.height,0,0,320,200);
 PX2.globalCompositeOperation='copy';PX2.drawImage(PB1,0,0,320,200,0,0,80,50);
 PX2.globalCompositeOperation='multiply';PX2.drawImage(PB2,0,0);PX2.drawImage(PB2,0,0);PX2.globalCompositeOperation='lighter';PX2.drawImage(PB2,0,0);
 PX3.globalCompositeOperation='copy';PX3.imageSmoothingEnabled=true;PX3.drawImage(PB2,0,0,80,50,0,0,160,100);
 PX1.globalCompositeOperation='copy';PX1.imageSmoothingEnabled=true;PX1.drawImage(PB3,0,0,160,100,0,0,320,200);
 X.save();X.imageSmoothingEnabled=true;X.globalCompositeOperation='lighter';X.globalAlpha=.5;X.drawImage(PB1,0,0,SW,SH);X.restore();
 }
 rPost()}
