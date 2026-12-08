# Journal des changements — The Fractured Timeline

(Mis à jour à chaque modification : la version la plus récente est en haut.)

## v92 — Un tutoriel aux six gestes, à la première salle
- **Déclenchement** : à la première salle d'un donjon, une fois par sauvegarde. Il ne s'affiche ni en reprise de donjon (on redémarre à la salle 3), ni après un redémarrage de timeline ou un code secret. Les sauvegardes antérieures à la v92 sont considérées comme déjà initiées : un nouveau joueur le voit, un joueur en cours n'est pas interrompu.
- **Six étapes, validées par l'action** : **Frappe** (vraie attaque légère), **Esquive** (dash lancé), **Boule** (attaque lourde), **Porte** (passage à la salle suivante), **Énigme** (énigme résolue), **Coffre** (coffre ouvert). Aucune ne se valide au bout d'un délai : chaque drapeau est posé dans la fonction qui fait réellement l'action (`atk`, la boucle de dash, `startRoom`, `pzSolve`, `openChest`).
- **Sans fenêtre modale** : un bandeau en haut, au-dessus du jeu et sous les menus, qui laisse passer les clics sauf sur « Passer ». Le jeu n'est jamais mis en pause ; le bandeau se cache pendant les cinématiques, les menus et la mort, puis revient.
- **Passer / revoir** : « Passer » marque le tutoriel comme vu (`S.tut`) et indique où le retrouver ; **Réglages → Système → Revoir le tutoriel** le réarme (immédiatement si l'on est à la première salle, sinon à l'entrée du prochain donjon). Les astuces aléatoires sont suspendues tant qu'il est affiché, pour ne pas empiler deux bandeaux.
- **Code** : `tuto.js` (nouveau, ajouté à `build.py` et `index_modulaire.html`), un champ `tut` dans `Save.def()` (les anciennes sauvegardes le reçoivent à 1), les appels `tutAct(...)` dans `game.js`, l'entrée et la boucle d'images, le bouton de réglages dans `ui.js`, le CSS du bandeau.
- **Vérifications** : `node --check` sur les 28 modules et le test, `python3 build.py` (index.html 790 ko), test de fumée **17/17** dont un nouveau contrôle « le tutoriel s'ouvre sur Frappe et se coupe par Passer ». Parcours complet piloté dans Chromium : Frappe → Esquive → Boule → Porte → Énigme → Coffre, `S.tut` passe à 1 et le bandeau disparaît, aucune exception. Pas testé sur un vrai téléphone ; le parcours complet utilise les actions du jeu, il n'a pas été rejoué à la main salle par salle.

## v91 — Le dash ne fige plus le jeu
- **Symptôme** : à chaque dash, le jeu s'arrêtait net et une bande rouge « Erreur : … » apparaissait en haut de l'écran. Reproduit à l'identique : `TypeError: Cannot read properties of undefined (reading 'push')`.
- **Cause** : la traînée du dash écrivait dans la liste d'effets `G.rf` sans la créer (`if(G.p.dash>0)…G.rf.push({k:'ghost',…})`). Cette liste n'était créée que par le premier effet de combat (les autres appels utilisent `G.rf=G.rf||[]`). Tant qu'aucun coup n'avait porté dans la partie, `G.rf` valait `undefined` : le premier dash plantait. La ligne existe depuis la v70, d'où le bug latent.
- **Pourquoi ça gelait** : l'exception remontait de `upd()` jusqu'à la boucle d'images, qui n'atteignait jamais son `requestAnimationFrame` suivant. Une seule erreur arrêtait donc la boucle pour de bon, jusqu'au rechargement de la page — d'où l'impression de freeze.
- **Corrections** : la traînée du dash utilise le même garde-fou que les autres effets (`(G.rf=G.rf||[]).push(…)`), et la partie crée la liste d'effets dès le départ (`rf:[]` dans `enter`), donc plus aucun effet ne peut tomber sur une liste absente.
- **Filet de sécurité** : la boucle d'images attrape désormais une exception, affiche une bande d'erreur (et garde la pile dans la console) puis **passe à l'image suivante** au lieu de s'arrêter — et elle la demande dans tous les cas, même si la mise à l'échelle ou l'affichage de la bande échoue à son tour. La mise à jour et le dessin sont protégés séparément (une erreur de l'une n'empêche plus l'autre) et le dessin repart d'un contexte canvas propre à chaque image, donc une image interrompue ne laisse plus un écran vide. Un bug ponctuel ne peut plus geler la partie : on peut toujours finir la salle, ouvrir le menu ou relancer.
- **Démarrage protégé** : si la préparation d'une salle échoue (chargement, décor, cinématique), le jeu retire l'écran de chargement et **force le retour au menu** — menu rendu visible avant d'appeler la timeline, donc un échec de celle-ci ne laisse pas non plus un écran mort. Tant que les erreurs se répètent, la bande reste affichée (rafraîchie toutes les 4 s) et précise que le jeu continue : une panne n'a plus l'air d'un gel silencieux.
- **Vérifications** : `node --check game.js render.js` et `python3 build.py` OK. En jeu : 10 dashs d'affilée sans erreur (traînée de fantômes visible, jeu vivant), puis 40 dashs dans 4 donjons, avec un passage dans la salle de boss de chacun (boss en charge), sans exception ni bandeau. Aucune erreur JavaScript en console (les 404 d'images d'assets optionnels existaient déjà et ne sont pas des erreurs de script). Robustesse : exception forcée dans le dessin pendant 19 images → bandeau, boucle toujours vivante, jeu fluide après ; échec forcé de la préparation d'une salle → retour à la timeline avec bandeau au lieu d'un écran mort ; bandeau encore visible après 5 s d'erreurs répétées. Pas testé sur un vrai téléphone.

## v90 — Les boss sont enfin dessinés sur leur zone de touche
- **La cause du décalage est trouvée** : `rdBossSegG` (le rendu des boss segmentés, donjons 2 à 21) dessinait les pièces dans l'espace du sprite sans recentrer cet espace. Le boss apparaissait donc à **75 px à droite et 75 px en bas** de son ancre — l'endroit où se trouvent pourtant sa hitbox, son ombre, son aura, ses télégraphes, ses projectiles et ses chiffres de dégâts. Seul le Gardien Sylvestre (donjon 1), qui passe par l'autre renderer, était juste. C'est ce que tu voyais comme « les dessins sont décalés ».
- **Correction** : le composite segmenté est recentré (`translate(-W/2, -H/2)` après la mise à l'échelle) ; le boss est maintenant peint autour de son ancre, dans le cadre de la salle, plus collé au mur de droite.
- **La zone de touche suit le corps dessiné** : elle n'est plus un cercle fixe. À l'entrée d'un donjon, le jeu mesure le corps réel (pixels opaques de `rdBossBody`, sans l'aura), son centre de masse et son étendue aux 90e centiles, puis met le résultat en cache. Chaque boss a sa propre zone (le Sphinx est étroit, le Marionnettiste large, le boss final plus grand).
- **Suivi de l'animation** : la zone se déplace avec les ressorts du boss (préparation, frappe, charge, changement de phase, secousse reçue) et avec son échelle.
- **Ce que ça change en combat** : l'épée porte dès que sa portée touche le corps dessiné (au lieu d'un rayon fixe de 30 px qui obligeait à enfoncer la lame d'une quarantaine de pixels dans le boss) ; la boule et son explosion utilisent la même zone ; le contact du boss demande de vraiment chevaucher le corps (rayon ~65-75 px au lieu de 46) ; les chiffres de dégâts, l'étoile de critique et les étincelles apparaissent au centre du corps.
- **Vérifications** : `node --check game.js render.js` et `python3 build.py` OK. En jeu réel : les 21 corps mesurés et les valeurs contrôlées ; captures de contrôle avec la zone superposée pour le Gardien Sylvestre (donjon 1), le Sphinx (7), le Marionnettiste (11) et le Premier et le Dernier (21) — dessin et zone confondus ; combat scripté contre le Sphinx et le boss final (300 PV) → mort du boss, coffre et cinématique `bkill`, aucune exception ; 600 images de combat avec changements de phase, boule de feu et contact, sans erreur console ; coût de la mesure du corps : 35 ms une fois par donjon, puis 0 ms (cache). Pas testé sur un vrai téléphone ; les 17 autres boss n'ont pas été regardés à l'œil un par un.

## v89 — Le combat prend du poids : traînée d'épée, critiques lisibles, éclats de mort
- **La traînée d'épée s'affiche enfin** : `rdSwing` existait depuis la v50 mais n'était appelée nulle part — le croissant de lame était du code mort. Il est désormais dessiné à chaque coup (0,2 s, 17 images par frappe), dans la direction visée, avec la couleur de rareté de l'arme, un cœur blanc et une tête lumineuse.
- **Les critiques se voient** : un coup critique (Précision, équipement) ajoute une étoile de choc blanc-or, un anneau plus large, un chiffre de dégâts plus grand et doré, 9 étincelles supplémentaires, une secousse de 9,5 au lieu de 7, un arrêt sur image de 80 ms et son propre son (`crit`). Le multi-cible reste cohérent : deux ennemis touchés par le même coup critique le sont tous les deux.
- **Éclats de mort** : un ennemi tué éclate en 14 morceaux anguleux qui tournent, retombent et s'effacent, colorés par son type (ou par la famille du donjon) avec un liseré clair. Ils ralentissent très brièvement l'action et passent à 8 en qualité légère.
- **Dégâts reçus lisibles** : chaque coup encaissé affiche un `-N` rouge au-dessus du héros et une gerbe rouge, en plus de la vignette et de la vibration existantes.
- **Impact des boules d'énergie** : l'explosion d'un projectile du héros a maintenant son anneau, son éclair, ses étincelles et une petite secousse (avant : quelques particules seulement).
- **Secousse directionnelle** : l'écran est poussé dans l'axe du coup au lieu d'un tremblement purement aléatoire ; les dégâts subis gardent une secousse neutre.
- **Coût mesuré** : 47,8 ms par image sans effets contre 51,7 ms avec traînée + 14 éclats + étoile de critique en 1000 × 625 sur la VM sans GPU, soit +3,9 ms pendant les effets seulement (donjon 1, qualité auto).
- **Vérifications** : `node --check` et `python3 build.py` ; en jeu réel avec la boucle d'animation, 4,9 s dans le premier donjon → 3 monstres tués, porte ouverte, aucune exception ; 4 s de coups sur le boss du donjon 6 (195 dégâts) sans exception ; critique forcé → chiffre doré, étoile, 16 étincelles, secousse 9,5, arrêt 80 ms ; mort → 14 éclats (8 en qualité légère) et déplacement vérifié sur 20 images ; traînée confirmée au pixel (3 226 pixels modifiés dans l'axe de l'attaque) et sur capture ; deux cibles critiques simultanées ; aucune erreur console. Pas testé sur un vrai téléphone.

## v88 — Talents : un choix à chaque niveau, six voies de progression
- **Un point par niveau** : à chaque montée de niveau, le jeu met le combat en pause et propose **trois cartes de talent** tirées parmi celles qui ne sont pas encore au maximum. Le choix est immédiat et définitif pour la timeline en cours — deux parties ne se jouent donc plus de la même façon.
- **Les six talents** (5 rangs chacun, 30 rangs en tout) :
  - **Puissance** — +12 % de dégâts par rang (jusqu'à +60 %).
  - **Vitalité** — +20 points de vie maximum par rang, et les PV gagnés sont rendus immédiatement à la prise.
  - **Célérité** — −6 % de temps entre deux frappes par rang (jusqu'à −30 %).
  - **Précision** — +5 % de chance de coup critique par rang.
  - **Aubaine** — +15 % de pièces trouvées par rang (butin, coffres, boss, succès).
  - **Régénération** — +1 PV toutes les 3 s par rang, à condition de ne pas avoir été touché depuis 3 s.
- **Où les voir** : une tuile **Talents** dans Réglages → Progression affiche les points en attente et les rangs acquis (`2 points · 10 / 30`) et permet de les dépenser même depuis la timeline ; les points non dépensés sont conservés dans la sauvegarde et réapparaissent au prochain lancement.
- **Fin de progression** : quand les 30 rangs sont pris, chaque point restant est converti en **75 pièces** avec un bandeau dans le jeu, pour ne jamais bloquer le joueur sur un choix impossible.
- **Intégration** : la Vitalité soigne réellement à la prise, la Précision apparaît dans la ligne de statistiques de l'inventaire, la Célérité s'applique aussi au coup chargé, l'Aubaine passe par `giveGold` (donc tous les gains d'or du jeu).
- **Équilibrage** : les valeurs sont volontairement modestes (jamais de rupture : au maximum +60 % de dégâts ou +100 PV pour 30 niveaux de choix cumulés), et les talents fonctionnent à l'identique en Timeline +.
- **Vérifications** : effets mesurés en jeu — dégâts 31 → 49,6 (+60 % à 5 rangs), PV 185 → 285 (+100), or 100 → 175, recharge d'attaque 0,30 s → 0,21 s, critique 35,8 % ; Vitalité rend bien 20 PV au moment du choix ; régénération soignée toutes les 3 s et plafonnée aux PV max ; un coup reçu remet le compteur de régénération à zéro ; le choix s'ouvre tout seul par la boucle de jeu après une montée de niveau réelle, met le jeu en pause, et le referme en reprenant le combat ; points et rangs retrouvés **après rechargement de la page** ; 30 rangs atteints → points convertis en or ; quatre donjons (dont une salle de boss) joués 4 s chacun avec talents actifs, **aucune exception**.

## v87 — Réglages de confort : commandes, joystick, vibrations, qualité, daltonisme
- **Nouvelle section « Confort »** dans les réglages (entre Affichage et Progression), avec cinq réglages réellement appliqués et conservés dans la sauvegarde (ils survivent aussi à « Recommencer la timeline »).
- **Taille des commandes** : Petite / Normale / Grande. Les trois pastilles de combat et le joystick changent de taille ensemble (joystick 104 / 120 / 146 px, pastilles ×0,88 / ×1 / ×1,15), ancrés en bas à droite ou à gauche pour ne jamais sortir de l'écran. Le bouton de compétence des armes secrètes se décale avec la taille choisie pour ne pas chevaucher « Frappe ».
- **Sensibilité du joystick** : curseur de 60 % à 160 % (100 % par défaut), appliqué au vecteur du doigt avant lecture — un réglage bas rend les déplacements plus fins, un réglage haut les rend plus vifs sans changer le rayon du joystick.
- **Vibrations** : activées par défaut, coupables d'un tap. Secousse courte (18 ms) à chaque coup reçu, motif en trois temps (16 / 34 / 16 ms) au changement de phase d'un boss. Inactif sur les appareils sans `navigator.vibrate` (ordinateur).
- **Qualité graphique** : Auto / Haute / Légère. Auto garde le repli automatique de la v72 ; Haute verrouille le bloom et la résolution (aucune rétrogradation même si l'image ralentit) ; Légère coupe le bloom et le contraste et plafonne la résolution à 1,5×. Le plafond est respecté aussi au redimensionnement et à la rotation.
- **Daltonisme** : Aucun / Deutéranopie / Protanopie / Tritanopie. Un filtre SVG de daltonisation (matrice de correction appliquée au canevas, simulation de Bremner puis réinjection de l'erreur à 70 %) est appliqué à l'image du jeu ; le panneau reste lisible, seul le canevas est filtré.
- **Vérifications** : chaque réglage cliqué dans le panneau et relu dans la sauvegarde, puis retrouvé **après rechargement de la page** (`btn=2, q=2, cbd=1, sens=0,8` → classes `bs2`, `LQ=1`, `RS_CAP=1,5`, filtre `url(#cbdeut)`) ; tailles mesurées dans le DOM (pastille 77 / 88 / 101 px, joystick 104 / 120 / 146 px) ; vibration comptée une fois par coup reçu avec `navigator.vibrate` simulé, zéro quand le réglage est coupé ; aucune erreur console ; capture du panneau et du HUD avec les grandes commandes (plus aucun chevauchement avec « Soin x0 »).

## v86 — Couleurs liées comme un dessin
- **Lumière chaude, ombre froide** : chaque surface reçoit une petite quantité de lumière chaude proportionnelle à son éclairement, et les zones sombres sont teintées avec la couleur profonde du donjon (`E.sh`). Résultat : le héros, les colonnes, les troncs, les champignons et le boss partagent la même gamme chromatique au lieu d'avoir chacun son aplat — exactement comme les zones d'ombre et de lumière d'un dessin mis en couleurs.
- **Voile atmosphérique unifié** : toutes les couleurs sont légèrement fondues vers la teinte du donjon (11 % de base, plus avec la distance), ce qui relie les objets proches et lointains dans une seule ambiance.
- **Saturation resserrée** : la palette du jeu (celle des sprites) est conservée mais légèrement ravivée autour de sa luminance, pour un rendu « encre et gouache » plutôt que délavé.
- **Pas de contour parasite** : les essais de trait d'encre par facette créaient des rayures sur les toits et les capuchons ; ils ont été retirés, le volume reste lisse.
- **Perf** : retour à ~58 ms pour la scène de boss (1000 × 625, VM sans GPU) — les traits supprimés coûtaient plus cher que les dégradés.
- **Vérifications** : les dix types de cinématiques jouées jusqu'au bout sans exception ; captures de la cathédrale, de la forêt et du gros plan de mort du boss.

## v85 — Toutes les surfaces courbes lissées (dégradé par facette)
- **Plus de facettes visibles** : chaque quad des primitives courbes (cylindres, sphères, membres du héros) porte maintenant une normale par sommet ; le rendu calcule la lumière aux deux bords de la face et la peint avec un **dégradé continu**, puis redessine le contour avec le même dégradé pour des arêtes antialiasées. Les colonnes, troncs, piliers, capuches, bras, épaulières et la lame ne montrent plus de bandes : ce sont des surfaces qui s'éclairent progressivement, comme un maillage lissé.
- **Normales transformées** : les normales suivent la rotation du modèle (le héros tourne dans les scènes), donc l'éclairage reste juste dans tous les plans.
- **Coût maîtrisé** : les dégradés ne sont calculés que pour les faces visibles de plus de 140 px² (les petits détails gardent une couleur plate) ; le relief du boss passe de 120 à 104 cellules et le gros plan de 144 à 132, ce qui compense en partie le surcoût. Mesures sur la VM sans GPU, 1000 × 625 : 63 à 85 ms pour la scène de boss (la plus lourde, mesures bruitées), 9 ms pour l'arrivée, 44 ms pour la mort du boss.
- **Vérifications** : les dix types de cinématiques (arrivée, victoire, fin, fin 2, mort, boss, phase, mort du boss, reset, kill × 3 monstres) jouées jusqu'au bout **sans exception** ; captures de la cathédrale (colonnes parfaitement lisses), de la forêt (troncs ronds) et du gros plan de mort du boss.

## v84 — Moins cubique : décors arrondis, surfaces lissées, lumière plus douce
- **Colonnes et piliers ronds** : les colonnes de la cathédrale (et des autres donjons « nobles ») passent de cubes à des **cylindres à 24 pans** avec base, fût et chapiteau ; les piliers des machines passent à 22 pans, les troncs d'arbres à 12, les houppiers et les cristaux à 8-14, les obélisques du désert à 8. C'était la source la plus visible du côté « boîtes ».
- **Sols adoucis** : le damier du sol est atténué (les deux teintes sont rapprochées de 55 %) et chaque dalle reçoit une très légère variation de valeur (± 3,5 %), ce qui casse l'aspect « plateau d'échecs ».
- **Surfaces du boss et des monstres lissées** : les couleurs du relief subissent maintenant un flou gaussien séparable (noyau 1-3-6-7-6-3-1) au lieu de deux petites passes 3 × 3 ; la mosaïque de cellules disparaît au profit d'une surface continue, et l'éclairage (normales lissées, liseré, spéculaire) fait le reste.
- **Héros plus fin** : les membres passent de 5 à 6-9 pans et les sphères de 6 à 9-10, donc les bras, les jambes, la capuche et les épaulières ne montrent plus d'arêtes.
- **Exposition** : le halo de la porte d'arrivée est réduit (0,9 → 0,5) ; l'image ne brûle plus au centre.
- **Coût** : 58 ms par image pour la scène de boss (la plus lourde) en 1000 × 625 sur la VM sans GPU, 10 ms pour l'arrivée. Les cinématiques restent fluides sur un appareil accéléré.
- **Vérifications** : arrivée, victoire, mort de boss et les dix types de cinématiques joués jusqu'au bout **sans exception** ; captures de la cathédrale (colonnes rondes), du royaume des machines et de la forêt.

## v83 — Rendu 3D des cinématiques refait, et plus de caméra dans les murs
- **Éclairage à trois sources** : une clé chaude, un remplissage froid et un liseré de contour calculés par facette, plus un reflet spéculaire (les armures, le métal et les yeux des reliefs brillent). Les ombres ne sont plus du noir pur mais un bleu froid : les volumes gardent leur teinte et gagnent en profondeur.
- **Reliefs lissés** : la hauteur du relief donne maintenant une normale lissée par cellule (au lieu de la normale brute de chaque quad), donc le boss et les monstres sont éclairés en continu — fini le damier de facettes. L'occlusion est cuite dans la couleur (bords légèrement assombris) et les traits de contour sont retirés sur les reliefs, ce qui supprime le moiré noir des gros plans.
- **Plus de détail en gros plan** : le relief du boss passe de 96 à 120 cellules dans les plans larges, à 144 dans les gros plans (mort du boss, rupture de phase) ; celui des monstres passe à 112. Coût mesuré : 49 ms par image contre 35 ms avant, en 1000 × 625 sur la VM sans GPU.
- **Ombres portées** : le héros, le monstre et le boss projettent une tache d'ombre au sol, ce qui les pose enfin dans le décor.
- **Anti-clipping** :
  - la caméra ne passe plus sous le sol (y ≥ 0,55) ;
  - chaque décor enregistre ses colonnes, arbres et piliers (`E.ob`) et la caméra en est repoussée (deux passes) ;
  - elle reste à l'intérieur du couloir (|x| ≤ 7) : la caméra d'arrivée, qui rasait les colonnes à x = −8, est rentrée à −6,4 ;
  - les faces sont désormais **découpées au plan proche** au lieu d'être jetées : plus de trous ni de sauts quand un mur passe devant la caméra ;
  - une paroi collée à la caméra et qui remplit plus de 45 % de l'écran est retirée (on voit à travers au lieu de traverser) ;
  - la caméra de phase recule de 30 % pour que le boss tienne dans le cadre.
- **Vérifications** : arrivée (forêt, machines), phase, mort de boss, kill cam (Fonceur, Lanceur, piège, boss) et toutes les autres cinématiques jouées jusqu'au bout **sans exception** ; captures avant/après sur les scènes qui passaient dans les murs (`shots/540`, `541`, `551`).

## v82 — La sauvegarde s'exporte et s'importe
- **Où** : Réglages → Système → **Sauvegarde**. La sauvegarde était liée au navigateur et à l'adresse du site : elle disparaissait en changeant d'appareil, en vidant les données ou en changeant de domaine. On peut désormais l'emporter.
- **Exporter** : un code texte `TFT1:…` (JSON compressé en base64, tout compris : donjons, argent, objets, succès, bestiaire, fins, réglages), avec un bouton **Copier le code** et un lien **Télécharger le fichier** (`tft-sauvegarde.txt`).
- **Importer** : on colle un code (ou le contenu du fichier) et on valide. Le code est vérifié (préfixe, base64, JSON, champs attendus) avant tout remplacement ; un code invalide est refusé avec un message. La partie actuelle est d'abord **copiée** (`tft_save_old_<horodatage>`), puis remplacée et la page se recharge. L'écriture en attente du jeu est vidée avant, pour qu'elle ne réécrive pas par-dessus l'import.
- **Ergonomie** : le dialogue suit l'écran de réglages (mêmes sections, mêmes tuiles), la fermeture ramène aux réglages, la cible « Importer » est marquée en rouge comme les actions destructrices.
- **Vérifications** : aller-retour code → sauvegarde identique au caractère près (accents compris) ; code invalide refusé ; copie confirmée par « Copié ! » ; import d'une sauvegarde modifiée (Niv 7, 4 242 pièces) → la page se recharge sur Niv 7, pièces retrouvées, ancienne sauvegarde conservée en copie ; aucune erreur console.

## v81 — Les cinématiques de phase ne sont plus sautables
- **Non sautables** : un tap (ou un clic) sur l'écran ne fait plus passer la transition de phase d'un boss — 3,2 s par boss, 5 s pour le boss final. `cinUpd` ignore le drapeau de saut pour `phase`, et la ligne « Toucher pour passer » n'est plus dessinée sur ces scènes, pour ne pas promettre une action qui ne fait rien.
- **Rien d'autre ne change** : l'arrivée dans un donjon, la victoire, les fins et les cinématiques de mort restent sautables au tap ; la mort du joueur et la mort du boss l'étaient déjà et le restent.
- **Reprise du combat** : la scène se termine d'elle-même et remet le boss en `idle` avec `G.paused` à faux — vérifié.
- **Vérifications** : vrai clic sur le canevas pendant une phase → la scène continue (drapeau de saut resté à 0, aucune exception) ; « Toucher pour passer » absent en phase et toujours présent sur une victoire ; saut d'une cinématique d'arrivée toujours effectif ; fin de phase normale → boss en `idle`, jeu débloqué ; phase du boss final (5 s) non sautable non plus.

## v80 — Le héros des cinématiques refait, et la kill cam montre le vrai monstre
- **Héros reconstruit** (`hero3D`) : le pantin trapu de 1,2 unité est remplacé par un modèle articulé de 1,75 unité aux proportions humaines (hanches, épaules, tête, cuisse/tibia, bras), habillé comme le sprite du jeu : capuche teal à liseré doré et pointe souple, visage d'ombre, deux yeux cyan lumineux, houppette blanche, écharpe rouge en cinq segments qui ondulent, plastron d'acier à bordure et emblème dorés, épaulières, ceinture à boucle et bourse, deux tassettes, jambes blindées, bottes à anneau doré, cape en cinq lames doublée et ourlée d'or.
- **Armes** : elles suivent l'équipement — épée à garde croisée, pommeau et rune rouge ; hache à large tranchant ; lance à pointe d'acier. La lame est un prisme à quatre pans, donc lisible de face comme de profil (avant, elle disparaissait quand on la voyait par la tranche).
- **Animation conservée** : le modèle lit les mêmes poses que le sprite (`hPose` / `hUpd`) — marche, course, saut, dégâts, garde, arme levée — les cinématiques d'arrivée, de victoire et de fin gardent donc leur mise en scène.
- **Kill cam** : `mob3D` n'a plus de modèle générique. Le monstre est un **relief 3D du dessin du jeu** (`gMob`), construit par la même fonction que le boss (`reliefOf` : grille 96 × 96, couleurs lissées, hauteur = distance au bord), orienté face au héros, avec une inclinaison à l'impact. Le lanceur (`'s'`) passe par le même chemin.
- **Partage du code** : `bossVox` et `mobVox` utilisent désormais `reliefOf(canvas, N, taille, luminosité)` ; le relief du monstre est mis en cache par monstre et par variante.
- **Exposition corrigée** : le halo du monstre est décalé derrière lui et fortement réduit (il blanchissait toute l'image), et le flash d'impact de la kill cam passe de 5 à 3,2 unités et de 100 % à 70 % d'opacité, pour qu'on voie encore le monstre au moment du coup.
- **Vérifications** : héros rendu de face et de trois quarts, kill cam (Fonceur, Lanceur, piège, boss) et cinématiques (arrivée, victoire, fin, fin 2, mort, phase, mort du boss) jouées jusqu'au bout **sans exception** ; `node --check` et `python3 build.py` OK.

## v79 — Le boss des cinématiques est enfin le modèle actuel, sculpté en volume
- **Fini les anciens modèles** : les sept familles génériques (arbre, kraken, golem, robe, ailé, bête, vide) dessinées à la main dans `cine3d.js` sont supprimées. Le boss des cinématiques est maintenant construit **à partir du dessin exact du jeu** (`rdBossBody`), donc des 21 boss actuels : silhouette, couleurs, yeux, armure, cœur, tentacules, masque, etc.
- **Relief 3D** : le dessin est échantillonné sur une grille de 96 × 96, les couleurs sont lissées, et chaque cellule reçoit une hauteur tirée de la distance au bord (transformée de chamelle). Le résultat est une surface continue, éclairée et ombrée par le moteur 3D (perspective, brouillard, tri en profondeur) qui tourne avec le boss — plus une image plate posée face caméra.
- **Effets de l'ancien modèle retirés** : les racines, tentacules et blocs de débris générés par `bossDyn` (qui dessinaient l'ancien design autour du nouveau) sont enlevés ; les particules, glows, cues sonores et textes restent.
- **Cadrage** : la caméra de phase recule de 34 % et celle de la mort du boss de 16 %, pour cadrer le volume entier.
- **Performances** : 3 400 à 4 600 quads par boss, ~30-45 ms par image en 1000 × 625 sur la VM sans GPU (contre 139 ms pour le jeu complet en 1728 × 1080 dans les mêmes conditions) ; instantané de construction mis en cache par donjon.
- **Vérifications** : arrivée (arbre, kraken, machine, bête, Néant), phase et mort du boss capturées ; les trois cinématiques jouées jusqu'au bout sans exception ; le jeu en combat, le bestiaire et la timeline utilisent toujours le sprite, inchangé.

## v78 — Nouvel écran de réglages
- **Menu refait** : l'ancienne liste de boutons devient un écran à sections — **Son**, **Affichage**, **Progression**, **Système**, plus **Partie en cours** en jeu. En-tête avec le niveau, les pièces et l'avancement des succès, croix de fermeture, bouton « Fermer » en bas et fermeture en touchant le fond sombre.
- **Son** : deux curseurs pleine largeur avec le pourcentage en direct et un bouton pour couper/rétablir chaque piste (le volume précédent est retrouvé). Les valeurs restent dans la sauvegarde.
- **Affichage** : ligne « Plein écran » avec son état (Activé / Inactif) mis à jour après bascule.
- **Progression** : quatre tuiles lisibles (Inventaire avec objet et équipés, Succès débloqués, Bestiaire vaincu, Journal) et une ligne vers la galerie des fins avec le compte de fins.
- **Système** : code secret, annulation du code, recommencer la timeline et Timeline +, ces deux dernières signalées en rouge avec leur conséquence en sous-titre.
- **Ergonomie** : Échap ouvre **et referme** le menu en jeu (avant, il le rouvrait), fermeture qui rend la main au jeu, cibles tactiles plus grandes, focus clavier visible, mise en page adaptée au téléphone (sous-titres masqués sous 520 px).
- **Vérifications** : captures en 900 × 860, 390 × 844 et en jeu ; coupure/rétablissement du son, curseurs, ouverture de l'inventaire, des succès et des réglages au clavier testés ; aucune erreur console (hors 404 d'images connus).

## v77 — Les boss des cinématiques repassent en 3D
- **Modèles 3D rétablis** : la v76 affichait le sprite du jeu sous forme de panneau 2D dans les cinématiques ; c'est annulé. Le boss redevient un **modèle volumétrique** dans l'arrivée, la transition de phase et la mort, comme le héros, les décors et les effets — les 21 mises en scène, caméras, répliques et particules sont celles de la v75 (modèles par famille : arbre, kraken, golem, robe, ailé, bête, vide), avec la palette du donjon et les couleurs d'yeux du sprite.
- **Le sprite reste pour le jeu** : combat, timeline et bestiaire continuent d'utiliser le dessin du boss (720 px, v76) ; seule la cinématique repasse en 3D.
- **Vérifications** : cinématiques d'arrivée des donjons 1 (arbre), 9 (machines) et 21 (Néant) capturées en 1728 × 1080, modèles 3D complets et bien cadrés ; aucune erreur console ; le reste du jeu (salles, boss en combat, bestiaire) inchangé.

## v76 — Le boss des cinématiques est celui du jeu, et le repos ne fait plus refaire la salle
- **Même boss partout** : les cinématiques d'arrivée, de phase et de mort dessinaient un modèle 3D propre à chaque donjon, sans rapport avec le sprite du combat. `boss3D` affiche maintenant **le sprite du jeu** (`spr('boss_'+d)`) sous forme de panneau orienté vers la caméra, à la position, à l'échelle et avec la transparence que la mise en scène prévoyait — le boss reste donc le même être dans l'intro, le combat, la transition de phase, la mort et le bestiaire. Les 21 mises en scène (caméras, répliques, effets, particules) sont inchangées.
- **Boss en 720 px** : les boss passent de 480 à 720 px de dessin (`BR = 3`), parce que les cinématiques les montrent en gros plan ; les monstres restent à 256 px. Mémoire négligeable (le boss courant seulement).
- **Le repos ne fait plus refaire la salle** : sortir d'une salle de repos (« feu de camp ») reconstruisait la salle d'où l'on venait, avec tous ses monstres en vie. La salle est maintenant **conservée telle qu'elle était** (`G.retRoom` + `startRoom(r, keep)`) : les monstres déjà tués le restent, ceux qui étaient blessés gardent leurs PV, la porte reste dans l'état où on l'a laissée. Même correction pour la chambre secrète, qui repasse par le même `exLeave`. La mort et le changement de salle reconstruisent toujours la salle, comme avant.
- **Vérifications** : aller au feu de camp puis en revenir restitue le **même objet de salle** (monstre blessé à 36 PV retrouvé à 36 PV, effectif inchangé, joueur replacé à l'entrée de la salle) ; cinématiques d'arrivée (boss 0, 5, 8), de phase et de mort capturées en 1728 × 1080, boss identique au sprite du combat ; salle de boss en jeu et bestiaire toujours corrects ; aucune erreur console.

## v75 — Le jeu est dessiné en 1080p
- **Le rendu suit l'écran** : le buffer du canvas n'est plus figé à 640 × 400 agrandi (× 2 au mieux), il est calculé sur la taille réellement affichée — `min(largeur × dpr / 640, hauteur × dpr / 400)`, plafonné à 3×. Sur un écran 1920 × 1080 le jeu est donc dessiné en **1728 × 1080, exactement 1080p**, sans agrandissement ; sur un écran plus grand il reste à 1920 × 1200. La fonction `fitRS()` recalcule ce facteur au redimensionnement et à la rotation.
- **Les dessins aussi** : monstres 128 → **256 px**, boss 240 → **480 px**, décors 640 × 400 → **1280 × 800 px** (constante `AR = 2`), soit deux fois moins d'agrandissement à l'écran. Les rigs articulés suivent : les régions et pivots de `rdSegMake` sont remis à l'échelle de l'image, les sept pièces du Gardien Sylvestre (v67) et les accessoires de donjon des monstres (`rdBB`) sont peints en 2×, et les illustrations du bestiaire profitent de la nouvelle résolution.
- **Contour des sprites corrigé** : `rdPaint` trace le liseré d'encre en pixels ; il remettait la transformation du dessin en 2×, l'encre débordait en gros pâté noir dans le coin bas-droit des sprites agrandis. Le contour est maintenant tracé à 1,5 px logique, comme avant.
- **Mémoire** : les décors 1280 × 800 ne sont plus gardés pour les 21 donjons (≈ 170 Mo) mais pour un seul à la fois (`bgArt`), soit ≈ 8 Mo ; les sprites restent mis en cache normalement.
- **Qualité adaptative conservée (v72)** : sur un appareil qui ne tient pas 20 ms par image, l'échelle redescend par paliers puis passe en mode allégé, exactement comme avant — le 1080p est un plafond, pas une obligation.
- **Vérifications** : buffer 1728 × 1080 mesuré sur une fenêtre 1920 × 1080 ; sprites 256/480 et décor 1280 × 800 mesurés ; salle de donjon, salle de boss (Gardien Sylvestre segmenté) et bestiaire capturés en 1728 × 1080 ; aucune erreur console (seuls les 404 des `assets/*.png` déjà absents). Coût mesuré sur la VM de test **sans GPU** : 139 ms par image en 1728 × 1080 contre 20 ms en 640 × 400 — c'est du remplissage logiciel, à revérifier sur un vrai appareil (le repli automatique protège les machines lentes).

## v74 — Bestiaire : tout ce que tu as tué, monstre par monstre et boss par boss
- **Nouveau module `bestiaire.js`** : sept monstres (Fonceur, Lanceur de sorts, Chargeur, Téléporteur, Soigneur, Protecteur, Garde d'élite) et **vingt-deux boss** (les vingt et un Veilleurs déchus et le Gardien de la Chambre secrète), soit **29 fiches**. Aucun système à part : les illustrations viennent des dessins existants (`gMob`, `gBoss`), teintées comme en jeu.
- **Compteurs** : `S.bst = {m:{type:nombre}, b:{donjon:nombre}}` dans la sauvegarde. Chaque ennemi tué est compté au moment de sa mort, chaque boss à la sienne (le boss secret passe par `exSecWin`). Un monstre n'est compté qu'une fois mort, jamais avant.
- **Rattrapage** : à l'ouverture d'une ancienne sauvegarde, les boss déjà vaincus sont marqués depuis `S.stats.bk`, `S.done` et `S.ex.boss` — un bestiaire neuf n'affiche donc pas « jamais vaincu » pour des boss tombés avant la v74. Les monstres, eux, commencent à zéro : ils n'étaient pas comptés avant.
- **Fiches** : illustration (ou silhouette « ? »), nom, rôle, histoire du donjon (`LORE`), la phrase de fin du boss ou le conseil de combat du monstre, le donjon d'origine et le nombre de victoires. Les créatures inconnues restent « ??? » et « Jamais tué ».
- **Accès** : entrée « Bestiaire » dans le menu de la timeline et dans le menu en jeu (il se ferme en rendant la main). En-tête : nombre de créatures vaincues sur 29 et total d'ennemis tués.
- **Découverte** : la première victoire sur un type affiche une ligne discrète « Bestiaire · Fonceur » dans le jeu, sans interrompre le combat. Aucune mécanique de combat n'est modifiée.

## v73 — Cinématiques de boss vérifiées, transitions de phase et dix fins alternatives
- **Phase 1 — les 21 cinématiques de boss vérifiées de bout en bout** : les 21 arrivées (`BI`, caméra, entrée, mise en scène `SA`, répliques, sons) et les 21 morts (`BKC`, saut, point faible, explosion `SIGD`, dernières paroles) ont été jouées jusqu'au bout, donjon par donjon, sans erreur. Le boss affiché est toujours celui du donjon (`G.d` est l'identifiant réel, même quand la Timeline + mélange l'ordre) : aucune cinématique ne peut plus être jouée pour un autre boss. Vérification aussi du nom affiché, du point faible et des répliques, propres à chaque donjon.
- **Nouvelles cinématiques de transition de phase** : à chaque changement de phase (3 phases par boss, 4 pour le final), une courte cinématique (3,2 s ; 5 s pour le boss final) remplace l'ancien simple bandeau. Caméra qui contourne le boss, gros plan, pulsation d'échelle, onde de choc, effets de la signature du boss (`SIGD`) et réplique propre à chacun (`BPL`, 21 lignes). Le combat reprend exactement où il en était (ennemis, projectiles, PV, position) : la salle n'est pas reconstruite. Sautable au doigt.
- **Boss final plus spectaculaire** : son introduction passe de 10,6 à 14 s, avec deux mouvements de caméra supplémentaires (recul en spirale puis retour), deux nouvelles cues sonores et un carton décalé. Il garde ses 4 phases, donc trois transitions de phase dédiées, et sa mort signée (21 anneaux aux couleurs des donjons).
- **Phase 2 — dix fins alternatives** (`fins.js`, nouveau module) : *Le Temps Éternel*, *La Fracture Absolue*, *Le Roi du Temps*, *Le Sacrifice*, *Le Monde Perdu*, *L'Ère du Néant*, *Le Retour aux Origines*, *Le Gardien des Fragments*, *La Réalité Inversée*, *La Dernière Timeline*. Chacune a son titre, sa description, sa conclusion, son indice de galerie, sa condition de déclenchement (deux donjons terminés, un fragment temporel, un fragment et deux chambres secrètes, jeu déjà terminé une ou deux fois, PV restants sous 25 % ou sous 12 %, huit donjons parcourus, le Dévoreur de Lumière vaincu, Timeline + active, les vingt donjons terminés), sa durée et sa couleur.
- **Déclenchement aléatoire, jamais au hasard au milieu d'un combat** : le tirage n'a lieu qu'à la fin d'un donjon, après la défaite du boss de fin d'ère (donjon impair) ou du boss final — jamais dans une salle ordinaire, jamais pendant un combat. Probabilité de 22 % par boss de fin d'ère et 35 % au boss final, augmentée de 4 % par occasion manquée (plafond +16 %). Le tirage ne pioche que parmi les fins **non encore découvertes** dont la condition est remplie : impossible de revoir deux fois la même fin, et les dix deviennent progressivement atteignables. Quand tout est découvert, seules les fins principales subsistent.
- **Cinématiques de fin (phase 3)** : un nouveau type `fin` dans le moteur existant `cine3d.js` (aucun moteur séparé) — caméra propre à chaque fin, décor construit avec les primitives du jeu (anneaux, prismes, éclats, limbes, portails), ciel et brouillard dédiés, héros animé (course, victoire, chute), texte au fil du temps, cues sonores, carton « FIN ALTERNATIVE » avec le compteur de fins découvertes. Les dix scènes sont réellement différentes : boucle qui se rejoue, fracture qui aspire le décor, couronne de temps, dissolution en étoiles, ruines qui dérivent, Néant qui avale les couleurs, retour à la graine, archipel de fragments, monde à l'envers, fil qui s'invente.
- **Écran de conclusion (phase 3)** : titre, illustration propre à la fin (miniature générée en 200 × 120, une par fin), description, phrase de conclusion, « Nouvelle fin découverte » ou « déjà découverte », compteur X / 10, boutons Continuer et Galerie des fins.
- **GALERIE DES FINS (phase 4)** : nouvelle entrée dans le menu burger de la timeline et dans le menu en jeu. Dix cartes : miniature et titre pour les fins découvertes, « ??? · Fin secrète » pour les autres, indice lisible en touchant une carte inconnue, bouton « Revoir » qui rejoue la cinématique dans le moteur existant puis revient à la galerie. Depuis une partie en cours, « Revoir » demande confirmation et joue la fin sans remplacer la partie avant le départ de la cinématique.
- **Sauvegarde** : `S.fin` (fins découvertes) et `S.finStreak` (occasions manquées) ajoutés à `Save.def()`. Une fin n'est comptée qu'une fois, l'écran de fin le dit, et tout survit à la fermeture du jeu comme à un redémarrage de la timeline (`newTL` conserve les fins, sinon la collection serait impossible). Aucune fin n'efface la progression : le donjon terminé reste acquis et la timeline se rouvre après l'écran de fin. Au boss final, une fin alternative **ne consomme pas le nœud** : la fin principale reste jouable juste après, ce qui garantit qu'on ne peut pas la perdre en découvrant une fin.
- **Cohérence et finition** : le boss secret de la chambre cachée ne déclenche plus la cinématique de phase du boss du donjon (elle montrait le mauvais boss à l'écran) ; ouvrir le coffre de la chambre secrète ne termine plus le donjon, et ne peut donc plus y tirer une fin ; au boss final, une fin alternative laisse la salle du boss en place pour rejouer la fin principale sans refaire le donjon ; la galerie tient sur un écran de téléphone (deux colonnes, titre et « Revoir » l'un sous l'autre, aucun débordement) ; les indices des fins 6 et 8 correspondent de nouveau à leurs conditions.
- **Vérifications** : les 10 cinématiques de fin jouées jusqu'au bout (aucune erreur, 8 à 17 ms par image), les 21 transitions de phase jouées et le combat repris (boss remis en `idle`, jeu relancé), les 21 arrivées et 21 morts rejouées, tirage testé sur les 21 donjons (aucun tirage sur un donjon pair, jamais sur un donjon non terminé), conditions testées une à une, plafond « toutes découvertes » → fin principale, `finish()` testé sur un donjon impair, sur le boss final et sur un donjon pair, sauvegarde relue après rechargement (10 / 10), galerie et relecture testées depuis la timeline et depuis le menu en jeu, texte des cinématiques recentré (les sous-titres sur deux lignes ne sont plus coupés). La fin principale (`end` / `end2`) reste disponible et inchangée. Pas testé sur un vrai téléphone.

## v72 — Passe d'optimisation : moins de travail par image, sauvegardes groupées, mode allégé automatique
- **Post-traitement** : la vignette de l'écran et l'étalonnage des ombres du donjon sont fusionnés en une seule passe `multiply`, ce qui retire un passage plein écran par image. Vérifié au pixel : écart moyen de 0,47/255 (max 7), invisible à l'œil. Le bloom et la courbe de contraste deviennent désactivables.
- **Qualité adaptative** : la détection de lenteur réagit plus tôt (90 images, seuil 20 ms au lieu de 120 images / 27 ms), descend la résolution par paliers de 0,25 (0,5 si l'image dépasse 40 ms) jusqu'à 1, puis bascule en **mode allégé** (sans bloom ni contraste). Elle ne remonte jamais, pour éviter les oscillations.
- **Sauvegarde** : écritures groupées sur 140 ms au lieu d'une écriture bloquante par appel ; une seule écriture `localStorage` au lieu de deux (la copie de secours `_bak` est limitée à une toutes les 15 s) ; vidage forcé à la fermeture, au changement d'onglet et en arrière-plan. Mesure : 0,077 → 0,047 ms par écriture, et deux fois moins d'écritures bloquantes.
- **HUD** : nœuds DOM mis en cache (plus de `getElementById` en boucle), écritures seulement quand la valeur change (largeur de barre arrondie à 0,1 %, textes comparés), bouton de compétence reconstruit uniquement quand son libellé change au lieu d'un `innerHTML` toutes les 3 images.
- **Boucle de jeu** : plus d'allocation de tableaux à chaque image (compactage en place des nombres de dégâts et des ennemis morts), un seul accès à l'arme équipée par image, plafonds sur les effets (160), les nombres flottants (24) et les projectiles (260) pour protéger les appareils lents.
- **Rendu** : dégradés du cadre et couleurs de torches/motes calculés une fois puis réutilisés (4 dégradés en moins par image).
- **Batterie** : onglet caché = plus de dessin ni de mise à jour ; l'AudioContext est suspendu et la sauvegarde vidée quand l'application passe en arrière-plan.
- **Mesures** (même machine, rendu logiciel, boucle de rendu serrée) : en 640×400, 14,97 → 14,04 ms en salle de monstres et 16,25 → 15,20 ms en salle de boss (−6 %). En 1280×800 (Retina x2) : 78,2 → 72,4 ms, 84,5 → 76,6 ms et 85,3 → 76,2 ms (−7 à −11 %). Mode allégé : 15,7 → 11,5 ms (−27 %). Le jeu reste à 60 fps dans les scènes normales et en Retina x2 avec 400 particules ; tas mémoire stable sur 8 s de jeu (aucune fuite).
- **Vérifications** : boucle sur les 21 donjons × salles 0/2/5/6/7 sans erreur JavaScript, HUD (barres, or, nom de boss, bouton de compétence en recharge puis prêt) correct, sauvegarde différée bien retrouvée après rechargement, mode allégé forcé puis rendu normal, capture du donjon 20. Pas testé sur un vrai téléphone.

## v71 — L'exploration prend vie : embuscades, effondrements, chambres secrètes, repos et faille temporelle
- **Nouveau module `explore.js`** (branché dans `build`, `startRoom`, `upd`, `strike`, `hit`, `draw` et le HUD), sans toucher aux six salles existantes ni à leur contenu : les salles spéciales occupent les indices 6 (repos) et 7 (chambre secrète), et la progression du donjon reste limitée aux six salles normales.
- **Événements aléatoires de salle** (un maximum par donjon, ~30 % de chance par salle de combat, jamais dans la première salle ni dans une salle déjà nettoyée) :
  - **Embuscade** : 3 à 7 ennemis surgissent de trois portails violets, la porte se verrouille (`G.exLock`), une seconde vague arrive après un temps, et la salle se déverrouille avec une bourse d'or et un coffre de butin une fois tout le monde vaincu.
  - **Effondrement** : le plafond cède avec secousses, poussière et grondement ; des rochers tombent en continu avec un marqueur d'impact au sol, infligent des dégâts dans leur zone et laissent un cercle de débris dangereux quelques secondes. L'événement se joue, il ne se regarde pas.
  - **Rencontre mystérieuse** : silhouette qui propose un dialogue (lore du donjon, écho des timelines), **coffre rare** scellé qui demande d'être ouvert, **mécanisme ancien** à activer, **ennemi exceptionnel** (Élite, PV et dégâts accrus) qui lâche une relique ou une arme, **fragment temporel** à ramasser.
  - Le tirage dépend du type de donjon (ruines, forge, bibliothèque, givre…) pour que les événements collent au décor, et un bandeau animé annonce chaque événement.
- **Donjons secrets** : un mur fissuré par donjon, à un endroit variable, parfois une illusion (lueur violette et poussière). Il se repère à l'observation (niche sombre, fissures, poussière dorée), se brise en trois coups et ouvre un passage vers la chambre secrète. Celle-ci contient un **boss optionnel unique** (PV ×1,9, deux phases, anneaux d'énergie et invocations en plus de son attaque normale, teinte dorée, nom propre au donjon), des ennemis rares, un coffre de reliques et un **fragment de lore**. Le portail de sortie ramène dans la salle d'origine.
- **Salles de repos** : accessibles par un feu de camp qui apparaît dans une salle de combat nettoyée (un par donjon). Ambiance à part (voile chaud, vignette, braises, lumière vacillante), lieu réellement sûr : aucun ennemi, aucun dégât.
  - **Feu de camp** : soin complet, une fois par donjon.
  - **Forge** : panneau d'amélioration payant (arme équipée ou pièce d'armure) avec prix en or, statistiques avant/après et achat immédiat, enregistré dans la sauvegarde.
  - **Le Veilleur** : personnage mystérieux (à partir du 4e donjon) qui parle des timelines précédentes, révèle un fragment d'histoire et propose un **choix irréversible** (accepter son éclat ou refuser), avec une relique unique à la clé.
  - **Portail de sortie** pour reprendre l'exploration.
- **Énigmes temporelles** : une **faille temporelle** (gouffre circulaire infranchissable, un par donjon choisi) entoure un coffre. Le héros ne peut pas la traverser : il remonte le fil du temps (effet de rembobinage, cercles dorés, flash) et le pont de pierre se reconstruit dans le présent, ce qui permet d'atteindre le coffre. L'état est enregistré : la faille reste réparée après rechargement.
- **Événements uniques** : la première chambre secrète est l'**Écho de toi-même**, qui donne l'arme unique *Lame de l'Écho* ; le Veilleur donne l'*Éclat du Veilleur* et son choix est conservé. Ces récompenses ne peuvent être obtenues qu'une seule fois par sauvegarde.
- **Sauvegarde** : tout passe par la sauvegarde existante (`S.ex` dans `Save.def()`), sans système séparé : événements déjà vus, murs découverts, boss secrets vaincus, failles réparées, feux de camp utilisés, améliorations de forge, choix et fragments. Rien n'est rejouable une fois consommé, et tout survit à la fermeture du jeu.
- **Direction artistique** : bandeaux d'événement, secousses, particules (poussière, braises, éclats temporels), lumières colorées par événement, portails animés, ombres d'impact, et sons déclenchés par le moteur existant. Les nouveaux dessins réutilisent `glow`, `up`, les sprites de monstres et les polices du jeu pour rester dans le même style.
- **Contrôle** : mur secret brisé et chambre secrète bouclée (boss 1995–3302 PV, arme unique, portail de sortie), embuscade à deux vagues et déverrouillage, effondrement complet (dégâts, rochers, récompense), PNJ, coffre rare, élite, fragment, faille (blocage, remontée, coffre), salle de repos (feu, forge avec achat réel, Veilleur et choix, sortie), persistance après rechargement, et boucle sur les 21 donjons (salles normales, de boss et spéciales) sans erreur JavaScript. Pas testé sur un vrai téléphone.

## v70 — Le bouton de compétence trouve sa place et les animations passent en mode dopamine
- **Bouton de compétence** : il sort de la croix des commandes, où il débordait et se collait aux autres boutons, et devient une pastille dorée ronde au-dessus de « Soin ». Recharge dessinée en secteur qui se vide autour du bouton, secondes restantes au centre, nom court de la compétence (TEMPS, FAILLE, ÂMES, ÉCLIPSE, MONDE), halo pulsé et petit rebond quand elle est prête. Il disparaît pendant les cinématiques et reste caché avec une arme ordinaire.
- **Cinématique de compétence** (toutes les armes secrètes) : bandes noires en haut et en bas, vignette colorée à la teinte de l'arme, lignes de vitesse qui fusent au lancement, titre en capitales espacées avec halo, sous-titre « Compétence secrète ». Chaque arme a son habillage : cadran d'horloge géant qui tourne pour Chronos, faille zébrée d'éclairs pour Voidbreaker, sigil et âmes qui montent pour Soulreaper, croissants de lumière pour Éclipse, fissures et braises pour Worldbreaker.
- **Impact** : anneaux concentriques multiples, éclat lumineux, gerbe d'étincelles, fissures au sol, secousse d'écran renforcée, zoom de caméra, ralenti d'une demi-seconde et micro-arrêt sur image. Les cinq compétences ont leur propre combinaison.
- **Combat de tous les jours** (pour que le reste ne paraisse pas fade à côté) : nombres de dégâts qui surgissent en rebond, contour noir et halo doré pour les gros coups ; traînée d'épée à trois couches avec étincelles à la pointe ; étincelles projetées à chaque coup ; silhouettes fantômes pendant l'esquive ; ondes dorées au passage de niveau ; vignette rouge et léger ralenti quand le héros est touché.
- **Contrôle** : 7 donjons (salles de monstres et de boss) bouclés avec les cinq compétences lancées et dessinées, sans erreur JavaScript ; captures des cinq effets, du bouton prêt, du bouton en recharge et des deux orientations de téléphone. Pas testé sur un vrai téléphone.

## v69 — Les 5 Armes Secrètes de la boutique (100 000 pièces chacune) et leur compétence en combat
- Nouvelle catégorie « Secrètes » dans la boutique, à part des armes ordinaires : cinq armes uniques à 100 000 pièces d'or, présentées en cartes sombres et dorées avec leur illustration, leur description, leurs statistiques complètes, le nom de leur compétence et son temps de recharge. Le bouton d'achat est désactivé si l'or manque (« Il te manque X ● ») et affiche « Possédée » quand l'arme est déjà acquise.
- Les cinq armes (weapons.js, dessin dans weaponart.js) :
  - **Chronos — Lame de l'Éternité** (dégâts +190, critique +18 %, vitesse +10 %, portée x1,1, délai x0,8, puissance x1,25). Compétence **Arrêt temporel** : fige 2,4 s les ennemis, le boss et leurs projectiles ; le héros continue de frapper. Voile doré, cadran autour du héros, aura et particules temporelles. Recharge 22 s.
  - **Voidbreaker — Destructeur du Néant** (+235 dégâts, critique +10 %, portée x1,4, délai x1,2, puissance x1,6). **Rupture dimensionnelle** : une faille traverse la salle sur 460 de long et touche tous les ennemis alignés. Faille violette, pointillés qui filent, onde et explosion du néant. Recharge 16 s.
  - **Soulreaper — Faucheuse d'Âmes** (+205 dégâts, +120 PV, critique +8 %, portée x1,5, délai x1,15, puissance x1,4). **Récolte des âmes** : cercle de 160 de rayon autour du héros et soin de 35 % des dégâts infligés. Anneaux spectraux verts, âmes qui montent. Recharge 14 s.
  - **Eclipse — Lame du Crépuscule** (+175 dégâts, critique +14 %, vitesse +22 %, portée x1,05, délai x0,7, puissance x1,15). **Éclipse absolue** : cinq frappes rapides puis une explosion finale. Traînées d'or et d'ombre, explosion noire et dorée. Recharge 15 s.
  - **Worldbreaker — Briseur de Mondes** (+260 dégâts, +8 défense, +60 PV, portée x1,3, délai x1,45, puissance x1,8). **Effondrement du monde** : charge d'énergie puis onde de choc de 250 de rayon. Fissures, distorsion, éclat blanc. Recharge 26 s.
- Les compétences sont réellement jouables : bouton « Comp. » dans le HUD (ou touche X), grisé avec le compte à rebours pendant la recharge, caché si une arme ordinaire est équipée. Les dégâts passent par le système existant (`pdmg`, `hit`, `BOSS_TAKE`), donc les boss encaissent le cinquième comme pour l'épée.
- Achat et sauvegarde : une arme secrète s'achète une seule fois par sauvegarde (table `S.sec` dans la sauvegarde existante, pas de système séparé) ; l'objet entre dans l'inventaire normal et s'équipe, se retire et s'utilise comme les autres. Elle ne peut pas être jetée. Un écran de confirmation doré animé s'affiche à l'achat avec le nom de l'arme, puis reste « Possédée ».
- Intégration : les armes secrètes ont leur propre rareté (or), leur icône dessinée dans l'inventaire, leur dessin dans la main du héros, et comptent dans « Équiper le meilleur ». Elles ne tombent ni des coffres ni de la place du marché, et le catalogue des 63 armes ordinaires n'est pas modifié.
- Contrôle : les cinq achats simulés (650 000 → 150 000 pièces), présence en inventaire, équipement par l'interface, persistance après rechargement de la page, refus du second achat, bouton désactivé sans or ; les cinq compétences lancées en combat avec mesure des dégâts, du soin, du gel et de la recharge ; boucle sur 7 donjons (salles de monstres et de boss) sans erreur JavaScript ; captures des cinq effets. Pas testé sur un vrai téléphone.

## v68 — Segmentation des 20 boss restants et des monstres, et réparation du jeu cassé par la fusion
- Réparé d'abord ce que le commit de fusion avait cassé (le jeu ne démarrait plus correctement) :
  - ui.js : la timeline ne s'affichait plus (showTL construisait le HTML sans jamais l'écrire) et les réglages du menu pause avaient disparu (musique, effets, inventaire, succès, plein écran, code secret, timeline +, fermer). Restaurés depuis la version d'avant la fusion.
  - style.css : les blocs d'habillage « fer et or », les curseurs, l'écran de chargement et le HUD avaient été supprimés. Restaurés.
  - CHANGELOG.md : 261 lignes d'historique avaient disparu. Restaurées.
  - index.html était resté sur d'anciennes sources (weapons.js et ui.js périmés, CSS manquant) : il est régénéré par build.py. index_modulaire.html n'incluait pas 9 scripts (decor2, decor3, mobkit, bosskit, weaponart, itemart, mobart, bossart, render) : ajoutés dans l'ordre du build.
- Les 20 boss qui restaient (donjons 2 à 21) et les 8 familles de monstres sont maintenant animés par pièces, avec le même principe que le boss 0 de la v67 mais généralisé (render.js) :
  - Chaque sprite est découpé en pièces polygonales (tête, bras, ailes, tentacules, jambe, jupe, couronne, anneau…) avec un pivot par pièce (épaule, cou, base, taille) et un ressort propre (amplitude, fréquence, décalage), plus la réaction à la préparation, à la frappe, au changement de phase et aux coups reçus.
  - Les articulations utilisent des secteurs circulaires centrés sur le pivot plutôt que des rectangles : la pièce tourne à l'intérieur de son propre secteur, donc l'articulation reste couverte et rien ne se détache. Le « reste » du sprite est découpé aux mêmes endroits (trous très légèrement réduits) pour que l'image au repos soit identique à l'originale.
  - Les parties qui couvrent tout le sprite (galaxie du Dévorateur, éclats, anneau du boss final, orbe) tournent en entier et sont dessinées avant un noyau posé par-dessus.
  - Intégration : drawBoss et bossAnim passent par la segmentation pour les donjons 1 à 20 (le donjon 0 garde la v67), drawMob pour tous les monstres sauf à l'apparition et à la mort (qui gardent l'effet d'éclatement en bandes).
- Garde-fou : la passe de lumière ignore désormais une position non finie au lieu de faire planter toute l'image (createRadialGradient avec NaN).
- Ce qui n'est PAS fait : le boss 0 garde son découpage propre de la v67 (six pièces écrites à la main) ; les pièces sont des polygones, pas des maillages déformables, donc les rotations restent des rotations rigides ; les monstres n'ont que de petites rotations (leurs sprites sont très variés).
- Contrôle : planches d'images des 21 boss en quatre états (repos, préparation, frappe, phase) et des 8 familles de monstres regardées à grande taille ; les 21 donjons et leurs salles se lancent sans erreur JavaScript avec les monstres forcés en préparation et en frappe ; combats de boss simulés (donjons 1, 4, 7, 8, 13, 19, 20, 21) avec attaques, changements de phase et mort sans erreur ; différences mesurées au repos entre sprite d'origine et assemblage des pièces : 0 à 6 % de pixels (bords adoucis). Pas essayé sur un vrai téléphone : les boss dessinent maintenant 3 à 5 pièces au lieu d'une image, ce qui reste léger mais n'a pas été mesuré sur un appareil lent.

## v67 — Animation des boss par pièces articulées : premier boss (Arbre-gardien) pour essai
- Le premier boss (donjon 1, l'Arbre-gardien) n'est plus animé comme une seule image découpée en 22 bandes qui ondulent. Il est découpé en six vraies pièces dessinées séparément : racines, bras gauche, bras droit, tronc, visage et canopée (render.js : rdSegParts, rdSegAnim, rdBossSeg ; bossart.js : bb0). Chaque pièce a son pivot (épaule, base du tronc, cou, sommet de la tête) et son propre ressort, qui réagit avec un retard et un léger rebond.
- Ce que chaque pièce fait :
  - Au repos : les bras oscillent à contre-temps, la canopée frémit, le visage bouge très légèrement.
  - Préparation d'attaque : les bras montent vers la tête en tremblant, la canopée gonfle et s'agite, le visage se redresse et recule, le tronc se penche en arrière.
  - Frappe : les bras s'abattent vers l'extérieur en un seul geste puis reviennent avec un rebond, le visage plonge vers l'avant et la canopée bascule.
  - Changement de phase : les bras se lèvent grands ouverts et tremblent, la canopée vibre.
  - Coup reçu : une impulsion secoue toutes les pièces d'un coup, chacune à sa façon.
  - La canopée traîne derrière la rotation du corps quand le boss se déplace.
- Les effets déjà présents restent : écrasement et étirement du corps entier, éclair blanc quand il est touché, télégraphes au sol, aura animée, images rémanentes pendant la charge.
- À sa mort, on revient à l'image entière et à son éclatement en bandes (inchangé), pour que la fin du combat n'ait pas changé.
- Les 20 autres boss ne sont PAS encore segmentés : ils gardent l'ancienne animation. Cette version est un essai, à valider avant d'étendre la méthode (chaque boss demande son propre découpage en pièces).
- Contrôle : quatre états capturés (repos, préparation, frappe, phase) — voir l'image demo_boss_segmente.png —, combat en direct d'environ dix secondes contre le boss (repos, préparation et frappe observés, coup reçu, mort) sans erreur JavaScript, les 21 donjons se lancent sans erreur. Je n'ai pas essayé sur un vrai téléphone : les six pièces sont dessinées chacune à chaque image, donc un peu plus coûteux que l'image unique.

## v66 — Refonte graphique, phase 5 (fin) : objets d'énigmes
- Toutes les runes des énigmes (runes, ordre, minuterie, cadrans, sommes, paires, balayage, esquive : elles passent toutes par la même fonction de dessin) sont redessinées en piédestaux de pierre octogonaux avec une cuvette centrale, un reflet de bord, une ombre au sol et une gravure. Il y a six glyphes différents (flèche, cercle à croix, œil, spirale, double chevron, sablier), choisis selon la position de la rune. Éteint, la gravure est terne ; allumé, elle brille à la couleur de la rune, avec un halo et des étincelles qui montent doucement (render.js, rdRune).
- Énigme des dalles : les dalles deviennent de vraies dalles de pierre biseautées avec un cadre gravé et un losange au centre ; allumées, le cadre et le losange brillent en or avec un halo qui pulse (rdTile).
- Les numéros, les flèches des cadrans, les symboles des paires et le reste du texte des énigmes sont inchangés et se dessinent par-dessus comme avant. Les règles des énigmes ne sont pas touchées.
- Ce qui n'est PAS fait : les objets propres à chaque boss (il n'y en a pas de dessinés à part dans le code : les projectiles et les télégraphes des boss sont des lueurs générées pendant le combat) ne sont pas redessinés.
- Contrôle : salle d'énigme de runes capturée en jeu, les 21 donjons se lancent sans erreur JavaScript. Je n'ai pas essayé chacune des 9 énigmes ni chacune de leurs variantes : la capture couvre l'énigme de runes. Pas essayé sur un vrai téléphone.

## v65 — Refonte graphique, phase 2 (suite) : éléments posés au sol de chaque univers
- Les sols qui manquaient le plus d'identité reçoivent des éléments posés dessus (render.js, rdFloorFeat), calculés une fois par donjon et placés sous les fissures de la v46 :
  - Forêt : brins d'herbe, feuilles mortes, petits groupes de champignons lumineux, chemin de pas japonais en pierre.
  - Temple englouti : bandes de lumière ondulantes, rides de sable, coquillages, touffes de corail.
  - Jardin d'épines : pétales tombés, ronces épineuses qui traversent le sol, rosiers lumineux.
  - Cité du désert : rides et petites dunes de sable, grand cercle de glyphes gravé au centre, os dispersés.
  - Abysses : rides sombres, rochers à reflets bleus, plancton lumineux, os.
  - Cendres : tas de cendres, bûches calcinées aux braises, os, lueurs de braise.
  - Cimetière / crypte : dalles funéraires à croix, crânes, bougies allumées.
  - Vide, vide clair et glace du temps : champ d'étoiles, grand cercle de runes en anneaux, éclats flottants.
- Les autres sols (lave, marbre, labyrinthe, nuages, métal, planches de théâtre, horloge, éclats, miroir, chair, écailles) ont déjà un motif de base fort et ne reçoivent que le relief des v46. Je n'y ai rien ajouté.
- Pas fait : les torches ne sont pas redessinées dans cette version. Les torches des murs sont les accessoires de mur des v43 à v45 et la lumière qu'elles dégagent est celle de la v40.
- Contrôle : planche de huit sols vérifiée à grande taille, deux donjons capturés en jeu, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone : ces éléments sont dessinés une seule fois, donc sans coût pendant le jeu.

## v64 — Refonte graphique, phase 7 (fin) : fond vivant de la timeline
- Le fond de la timeline s'anime légèrement : étoiles qui scintillent doucement et trois nappes de brume colorée (violet, bleu, rose) qui dérivent très lentement derrière les cartes de donjon. Tout est en CSS, passe derrière le contenu et ne gêne ni le défilement ni les appuis.
- Les boutons de défilement ‹ › en bas de la timeline (qui étaient des boutons clairs génériques) passent au même habillage fer et or que les autres boutons.
- Les cartes de donjon affichent maintenant en portrait les nouveaux boss redessinés (v61) puisqu'elles réutilisent leurs sprites.
- Ce qui n'est PAS refait : les cartes de donjon et la ligne de temps elles-mêmes gardent leur habillage de la v40 (fer et or terni). Je n'ai pas dessiné de décor spécifique à chaque ère.
- Contrôle : timeline capturée, aucun défaut de défilement observé, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone : l'animation de brume est légère, mais à valider sur ton appareil si tu as un téléphone ancien.

## v63 — Refonte graphique : détails du héros
- Le héros gagne des pièces d'équipement supplémentaires (hero.js), sans toucher à ses poses ni à ses animations : brassards cerclés de deux bandes d'or, doigts gantés dessinés au bout des mains, pointe d'acier sur l'épaulière, dague au fourreau doré accrochée à la hanche, doublure cramoisie visible sur le bas de la cape (en plus de la bordure dorée pointillée), bottes cerclées d'un bandeau doré avec bouton à l'éperon et reflet sur la jambière. Ces ajouts s'ajoutent aux détails d'armure de la v42.
- Limite : ce n'est pas un redessin complet. La silhouette de base du héros (capuche, proportions, jambes, cape) est celle d'avant. Je n'ai pas modifié sa tête ni son visage. Le héros est petit à l'écran : une partie de ces détails n'est lisible que de près ou sur grand écran.
- Contrôle : gros plans du héros au repos, en course et en attaque vérifiés, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v62 — Refonte graphique, phase 3 (fin) : lanceurs de sorts redessinés
- Les ennemis lanceurs de sorts des 8 familles sont redessinés (mobart.js, fonction rdMobCaster) : robe à deux couches avec plis et reflets, manteau d'épaules à fermoir doré, ceinture à boucle et rune de la couleur du sort, manche et main levées devant un cercle de sort lumineux, bâton de bois veiné à anneaux dorés dont deux griffes tiennent l'orbe lumineux.
- Une tête propre à chaque famille : crâne de cerf à orbites lumineuses, capuche à barbe de tentacules, heaume à visière lumineuse et panache rouge, capuche vide aux yeux brillants, tête hérissée de pointes à cinq yeux, crâne fissuré, tête de démon à cornes et crocs, orbe tourbillonnante à anneau et trois yeux.
- Avec la v60 (corps-à-corps) et la v47 (tenues par donjon), tous les ennemis normaux de la refonte ont donc un nouveau corps. Les ennemis spéciaux (protecteur, soigneur…) réutilisent ces mêmes sprites avec leurs marques d'avant : ils n'ont pas de dessin séparé dans le code.
- Limites : les 8 corps sont toujours partagés entre les 21 donjons (seules la tenue de la v47 et la palette changent), je n'ai pas relu chaque combinaison donjon x tenue. Pas essayé sur un vrai téléphone.
- Contrôle : planche des 8 lanceurs vérifiée à grande taille, les 21 donjons se lancent sans erreur JavaScript.

## v61 — Refonte graphique, phase 4 : les 21 boss redessinés en entier
- Les 21 boss sont redessinés d'un bout à l'autre (nouveau fichier bossart.js) : anatomie, matières, armure, accessoires et détails ne sont plus ajoutés sur d'anciennes formes simples, ils sont dessinés avec le corps. Les ajouts de bosskit.js (v48) ne s'appliquent plus à eux ; la passe de peinture (v41) et l'ambiance animée (v55) restent par-dessus.
  - 1 Arbre-gardien : tronc à écorce striée, mousse, trous creux, bouche à racines, bras-branches à doigts et feuillage, racines au sol.
  - 2 Kraken : manteau tacheté à reflets, grands yeux à pupille fendue, bec, huit tentacules à ventouses.
  - 3 Colosse de forge : armure de plaques rivetées, cœur de four grillagé, épaulières à pointes, heaume à visière lumineuse, cheminées qui fument.
  - 4 Évêque : mitre à croix, chape à étoles dorées et vitrail, auréole, encensoir, livre lumineux, mains osseuses.
  - 5 Minotaure : crâne de taureau à cornes, anneau de nez, torse cicatrisé, menottes à chaînes, hache à double fer.
  - 6 Rose épineuse : tiges à épines, grande rose à œil central, boutons latéraux, pétales qui tombent.
  - 7 Pharaon : bandelettes, collier large, coiffe à rayures, cobra frontal, crosse et fouet, ankh.
  - 8 Archange : ailes à plumes en trois rangées, armure de plates et d'or, heaume à visière, lance à fanion, auréole.
  - 9 Colosse mécanique : engrenages, lentille rouge, tuyau de vapeur, vérins, poings de cuivre.
  - 10 Maelström : gueule circulaire à trois rangées de dents, spirale lumineuse, tentacules à points de bioluminescence.
  - 11 Marionnettiste : haut-de-forme, demi-masque de porcelaine souriant, manteau cramoisi, barre de contrôle et fils, deux marionnettes, rideaux.
  - 12 Gardien de l'horloge : cadran fissuré à engrenages visibles, chiffres, aiguilles, couronne à cloche, pendule, chaînes.
  - 13 Sphère brisée : cœur fissuré à éclair, œil central, deux anneaux, éclats de cristal en orbite.
  - 14 Colosse de cendres : charbon et bois calciné, veines de lave, épaulières, crâne à flammes, poings à braises.
  - 15 Dragon : ailes à nervures, tête à cornes et gueule enflammée, ventre à plaques, griffes, tas d'or et de gemmes.
  - 16 Seigneur des miroirs : cadre brisé, silhouette moitié claire moitié sombre, visage de vide aux yeux blancs, éclats de verre.
  - 17 Dieu mort : capuche, cage thoracique, mains osseuses, bâton à lanterne, couronne de crânes qui brille.
  - 18 Seigneur du sang : cape cramoisie, cœur battant dans la poitrine ouverte, couronne, coupe, yeux multiples, gouttes de sang.
  - 19 Gardien sans gravité : corps, tête et mains détachés, ailes en éventail, anneau, planètes à anneau, astéroïdes et étoiles.
  - 20 Gardien du temps : capuche, sablier dans la poitrine, engrenage derrière la tête, bras osseux, cristaux de glace.
  - 21 Néant : cœur de trou noir à spirale, anneau de runes, huit tentacules, couronne d'éclats, œil central et cinq yeux.
- Les positions de l'ambiance animée (étincelles, braises, aiguilles, anneaux) ont été réglées pour les anciens dessins : certaines peuvent tomber un peu à côté des nouveaux corps. Je n'ai pas relu chaque boss en mouvement. À juger en jeu.
- Contrôle : planche des 21 boss vérifiée, les 21 salles de boss se lancent sans erreur JavaScript, capture du dragon en salle vérifiée. Pas essayé sur un vrai téléphone.

## v60 — Refonte graphique, phase 3 : corps de base des ennemis corps-à-corps redessinés
- Les 8 corps de base des ennemis au corps-à-corps sont entièrement redessinés (nouveau fichier mobart.js), avec de l'anatomie, des matières et des détails à la place des formes simples d'avant. Chacun reçoit toujours la tenue de son donjon (v47) et la passe de peinture (v41) par-dessus :
  - Bête : loup monstrueux à crinière hérissée, crocs et gueule ouverte, oreilles déchirées, cicatrice sur l'œil, côtes, pattes à griffes, queue.
  - Pieuvre abyssale : cloche translucide à lueurs internes, épines blanches, grands yeux à reflets, huit tentacules à ventouses.
  - Golem : blocs de pierre taillée à joints, mousse, runes lumineuses fendues, cœur circulaire rayonnant, visière lumineuse.
  - Spectre : voiles superposés qui se dissolvent vers le bas, visage de vide aux yeux brillants, mains osseuses à longs doigts, chaînes.
  - Scarabée hérissé : carapace à plaques et reflet, six pattes articulées à griffes, mandibules, cinq yeux, rangée d'épines.
  - Squelette guerrier : crâne fissuré à orbites et dents, colonne, cage thoracique, épaulières, bras et jambes articulés, épée rouillée, haillons.
  - Démon ailé : ailes à nervures et reflets de membrane, corps musclé, queue à pointe, cornes, griffes, crocs, front plissé.
  - Sphère du vide : cœur tourbillonnant, anneaux orbitaux, tentacules aux points lumineux, quatre yeux.
- Pas encore redessinés : les ennemis lanceurs de sorts (ils gardent leur corps d'avant : une robe avec une tête propre à chaque famille et un bâton), les ennemis spéciaux et les boss.
- Contrôle : planche des 8 corps vérifiée à grande taille, les 21 donjons se lancent sans erreur JavaScript. Je n'ai pas relu chaque combinaison donjon x tenue : certaines tenues peuvent se chevaucher un peu avec les nouveaux corps. Pas essayé sur un vrai téléphone.

## v59 — Refonte graphique, phase 5 (fin) : coffres et portes
- Coffres : le corps a maintenant des planches, deux sangles de fer rivetées, une bande de fer horizontale, une serrure dorée à trou de serrure et une ombre au sol ; le couvercle a ses planches courbes, les mêmes sangles de fer, un reflet et une gemme à la couleur de l'effet du coffre. L'animation d'ouverture (secousse, couvercle qui se soulève, rayons de lumière, objet qui s'élève, étincelles) est celle d'avant et n'est pas modifiée.
- Portes : encadrement en pierre taillée avec claveaux et clé de voûte dorée à rune. Fermée : battants de bois sombre cerclés de fer et rivetés, fente centrale, sceau rouge qui palpite doucement. Ouverte : lumière dorée, rayons, halo qui déborde sur le sol et pulsation légère. Les positions et la taille de l'ouverture n'ont pas changé, donc rien ne bouge côté gameplay.
- Il n'y a pas d'icônes de compétences à redessiner : le jeu n'a ni arbre de compétences ni compétences dans son code, et je n'en ai pas inventé. La demande d'icônes de compétences de la refonte n'a donc pas d'objet dans ce jeu tel qu'il est.
- Ce qui reste de la phase 5 : les objets d'énigmes et les objets propres à chaque boss ne sont pas redessinés.
- Contrôle : coffre fermé et ouvert vérifiés en jeu, porte fermée et ouverte vérifiées en gros plan, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v58 — Refonte graphique, phase 5 (suite) : armures, reliques et potions redessinées
- Nouveau fichier itemart.js : les icônes d'armures, de reliques et de potions sont redessinées. La matière monte avec la rareté (fer, bronze, acier, argent, or, or éclatant) et les gemmes prennent la couleur de la rareté.
  - Cotte de mailles : tunique à mailles entrelacées, bande de tabard à la couleur de rareté, ceinture à boucle, col orné d'une gemme.
  - Plastron : plaque segmentée avec arête centrale et reflet, épaulières rondes cerclées d'or et rivetées, trois lames de taille articulées, gemme au centre.
  - Manteau : cape à plis profonds, capuche sombre, bord cousu de fil doré, fermoir à gemme.
  - Harnais : gilet de cuir aux sangles croisées, épaulières cloutées, boucle, ceinture, gemme.
  - Anneau : jonc en métal poli sur lequel est sertie une grande gemme à griffes, avec deux petites gemmes latérales.
  - Amulette : chaîne à maillons et pendentif en bouclier, disque ou étoile, gravé, avec aura de la gemme.
  - Talisman : pierre taillée à runes lumineuses, cordon, deux perles et plumes.
  - Pendentif : goutte de cristal facettée dans un sertissage doré.
  - Potions : fiole de soin à liquide rouge et croix (ronde, bouchon ciré, étiquette) ; fiole conique dorée à étincelles pour l'autre potion ; verre, reflets, bulles et lueur.
- Seul le dessin change : les statistiques, les noms et les effets des objets ne bougent pas. Une armure déjà possédée peut changer d'allure.
- Limites : la potion qui n'est pas de soin reçoit un seul dessin (je ne connais pas sa clé exacte, le dessin s'applique donc à toute potion autre que « soin »). Ce que le héros porte sur lui (armure visible sur son corps) n'est pas modifié par ces icônes. Les coffres, les portes et les icônes de compétences ne sont pas redessinés.
- Contrôle : planche de 34 icônes vérifiée, onglets de l'inventaire ouverts sans erreur, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v57 — Refonte graphique, phase 5 (suite) : les 9 armes spéciales redessinées
- Les neuf armes spéciales de la boutique sont redessinées dans weaponart.js (la fonction wsDraw), pour le héros comme pour les icônes. Les paliers de matière (jade, rubis, or… via la palette de chaque palier) et l'aura lumineuse des deux paliers supérieurs sont conservés :
  - Katana : lame courbe avec ligne de trempe ondulée, arête centrale, garde ronde ajourée, poignée à losanges croisés avec petit ornement doré et pommeau.
  - Rapière : lame fine à gouttière, coquille de protection, pontet courbé, poignée enroulée, pommeau en gemme.
  - Cimeterre : lame large à dos biseauté et petits points gravés, garde à quillons recourbés, poignée enroulée, pommeau doré.
  - Glaive : hampe à frettes, deux anneaux dorés, flamme rouge, lame large biseautée avec gouttière et petite encoche.
  - Masse d'armes : tête à huit ailettes, bandeau gravé et rivets, anneaux de fer sur le manche, pointe au talon.
  - Marteau de guerre : face de frappe quadrillée et rivetée, pointe opposée, languettes de métal le long du manche, collier doré à gemme.
  - Faux : lame courbe biseautée avec ébréchure et petites marques lumineuses, poignée secondaire, anneaux dorés.
  - Hallebarde : fer de hache ajouré, pointe centrale à gouttière, crochet arrière, languettes, flamme rouge.
  - Trident : dents barbelées avec reflets, pointe centrale à gouttière, collier doré à gemme.
- Avec la v56, toutes les armes (13 types) ont donc un nouveau dessin. Seul le dessin des lames et des manches change : les statistiques, les noms et la rareté des armes ne bougent pas.
- Ce qui n'est PAS fait : les armures, les reliques, les potions, les coffres, les portes et les icônes de compétences.
- Contrôle : planche des 9 armes à trois paliers vérifiée, boutique ouverte sans erreur, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v56 — Refonte graphique, phase 5 (suite) : armes standard redessinées
- Les quatre armes standard (épée, dague, hache, lance) sont entièrement redessinées (nouveau fichier weaponart.js) et utilisées à la fois par le héros en combat et par les icônes d'objets :
  - Épée : lame biseautée en deux tons, tranchant ébréché, gouttière simple, double ou arête centrale, petites runes de la couleur de la gemme, garde droite, courbe ou en ailes avec gemme, poignée en cuir enroulé, pommeau rond, en disque ou en pointe.
  - Dague : lame en feuille biseautée, dos lisse ou denté, garde dorée à gemme, poignée enroulée.
  - Hache : manche en bois veiné avec deux frettes de cuir et un talon de fer, tête barbue gravée au tranchant lumineux, avec une pointe dorsale, un second fer ou un petit contre-fer selon la variante.
  - Lance : hampe veinée, collier doré à deux anneaux, flamme rouge, talon de fer, fer en feuille avec gouttière, lisse ou barbelé.
- Chaque arme a une variante (0 à 8) choisie par son numéro d'objet, donc deux armes du même type ne se ressemblent plus forcément : le héros porte exactement la même variante que celle de l'icône. Dans les icônes, la gemme et les runes prennent la couleur de la rareté.
- Limite : les 9 armes spéciales de la boutique (katana, rapière, etc., dessinées par weapons.js), les armures, les reliques et les potions ne sont pas redessinées dans cette version, ni les icônes de compétences. Les anciennes icônes d'armes standard à forme aléatoire sont remplacées, donc une arme déjà possédée peut changer d'allure.
- Contrôle : planche des variantes et des icônes (6 raretés × 4 armes) vérifiée, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v55 — Refonte graphique, phase 6 (fin) : ambiance animée de chaque boss
- Chacun des 21 boss reçoit une ambiance animée qui lui est propre, dessinée par-dessus lui dans son repère (elle suit ses mouvements, ses ressorts et ses secousses) et calculée à partir du temps (render.js, tableau BFX) : feuilles qui tombent (arbre), bulles qui montent (kraken), braises (forge, cendres, dragon), cierges et poussière dorée (évêque), runes qui orbitent (labyrinthe), pétales (jardin), sable (sphinx), plumes (archange), vapeur (colosse mécanique), points de bioluminescence (abysses), poussière dans le projecteur (marionnettiste), aiguille des heures et des minutes qui tourne et anneau pointillé (horloge), éclats en orbite (sphère brisée), éclats qui scintillent (miroir), volutes d'âmes (cimetière), gouttes de sang (seigneur du sang), débris en orbite (gardien sans gravité), cristaux de givre (gardien du temps), anneau de runes qui tourne, yeux et orbites (néant).
- Pas d'ambiance pendant la mort du boss, pour ne pas surcharger l'animation d'éclatement existante.
- Vérifié en jeu sur les boss de l'horloge, du néant, de la forge et de la sphère brisée ; les 21 donjons se lancent sans erreur JavaScript. Je n'ai pas contrôlé les 21 boss un par un en mouvement. Pas essayé sur un vrai téléphone.
- Ce qui n'est PAS fait : les attaques et la physique des boss (ressorts, anticipation, charge) existaient déjà et sont inchangées ; les animations d'environnement (torches, eau, brume) ne sont pas refaites.

## v54 — Refonte graphique, phase 6 (suite) : animations des ennemis par famille
- Les 8 familles d'ennemis ne bougent plus toutes de la même façon (render.js, rdMobAnim, branché dans drawMob). En attente et en déplacement :
  - la bête bondit avec un étirement à chaque saut ; la pieuvre ondule et glisse ; le golem piétine lourdement, soulève de la poussière à chaque pas et fait légèrement trembler l'écran ; le spectre flotte, ondule et pulse en transparence ;
  - le hérisson trottine par à-coups avec de petites secousses ; le squelette cliquette ; le démon ailé bat des ailes et reste en vol stationnaire ; la sphère du vide pulse et oscille.
- Morts propres à certaines familles : le golem s'écroule en tremblant, le spectre se dissipe vers le haut en s'étirant, le squelette s'effondre en s'élargissant, la sphère gonfle puis implose. La bête, la pieuvre, le hérisson et le démon ailé gardent la mort d'avant.
- Les états de combat (préparation, attaque, récupération, blessure, apparition, téléportation) ne sont pas modifiés.
- Contrôle : les 21 donjons se lancent sans erreur JavaScript, avec les ennemis de chaque donjon forcés en marche puis en mort. Je n'ai pas regardé ces mouvements image par image : ils sont à juger en jouant. Pas essayé sur un vrai téléphone.
- Ce qui n'est PAS fait : les animations des boss et les effets d'environnement animés.

## v53 — Refonte graphique, phase 6 (suite) : animations du héros
- Esquive : le héros laisse maintenant jusqu'à 8 images fantômes derrière lui, qui s'effacent en un peu moins de 0,3 seconde (render.js, rdGhost). Vérifié en jeu.
- Mort du héros : la chute est refaite en trois temps au lieu d'un simple basculement — il vacille d'abord (0,3 s), plie les genoux et baisse la tête, puis s'effondre en arrière et rebondit très légèrement en touchant le sol (hero.js). Vérifié sur sept images de la séquence.
- Le reste des animations du héros (attente, marche, course, coups d'épée, boule, blessure, victoire) est inchangé : ces poses étaient déjà construites image clé par image clé avec adoucissement, et je ne les ai pas modifiées.
- Ce qui n'est PAS fait : les animations des ennemis et des boss (déplacements, attaques, morts) gardent leur mouvement d'avant, de même que les effets d'environnement animés (torches, eau, brume en dehors de ce qui a été ajouté en v40).
- Contrôle : les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v52 — Refonte graphique, phase 7 : écran de chargement
- Nouvel écran de chargement à l'entrée de chaque donjon : fond aux couleurs du donjon, « Donjon N sur 21 », nom du lieu en lettres dorées, séparateur orné, barre de progression en fer et or, phrase d'ambiance et braises qui montent. Il reste au moins 1,1 seconde puis s'efface en fondu.
- Les 21 phrases d'ambiance (une par donjon) sont du texte nouveau écrit pour cette version ; elles ne changent rien au scénario existant et se modifient dans render.js (liste RDL).
- Il sert aussi : pendant qu'il est affiché, le jeu fabrique d'avance les sprites d'ennemis (corps-à-corps, lanceur) et de boss du donjon, ce qui évite un petit à-coup à la première rencontre.
- Le jeu est mis en pause derrière l'écran de chargement puis repris, sauf si une cinématique ou une fenêtre d'histoire le met déjà en pause (le comportement d'avant est conservé : l'intro et le lore se jouent comme avant).
- Barre de vie de boss : le nom du boss passe en petites capitales dorées (la barre elle-même avait été habillée en v40 / v51).
- Ce qui n'est PAS refait : l'arbre de compétences et le fond animé de la timeline.
- Contrôle : chargement vérifié sur deux donjons (capture), le temps de jeu avance bien après l'écran, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v51 — Appui en dehors d'un menu = fermeture ; refonte graphique, phase 7 (début) : menus
- Nouvelle fonctionnalité : quand un menu est ouvert, un appui en dehors de lui le ferme (inventaire, boutique, journal, succès, réglages, menu pause en jeu, fenêtres de donjon, confirmations avec « Annuler »). Un appui dans le menu ne le ferme pas. Le menu pause remet bien le jeu en marche en se fermant. Les fenêtres d'histoire (« Touche pour continuer ») et les choix imposés n'ont pas de bouton de fermeture et ne sont pas touchées. Techniquement, l'appui en dehors déclenche le bouton Fermer / Annuler / Retour du menu ouvert, donc la fermeture fait exactement la même chose que ce bouton.
- Réglages / menu pause : les deux curseurs de volume (qui étaient les curseurs bleus par défaut du navigateur) deviennent des rails de fer avec une poignée en or ; ils sont maintenant sur leur propre ligne, avec leur nom en petites capitales, et le bouton Inventaire n'est plus collé à côté du curseur Effets.
- Succès, boutique, journal : barres de progression en fer avec remplissage doré, médaillons de succès en bronze, argent ou or selon le palier (l'or brille), séparateurs dorés, barres de défilement en or et fer dans les menus.
- Ce qui n'est PAS refait : l'arbre de compétences (s'il existe ailleurs que dans les menus listés), les écrans de chargement et les barres de vie de boss gardent leur habillage actuel (la barre de boss a été teintée en v40), les icônes des médaillons de succès gardent leur étoile générique, et le fond de la timeline n'a pas été redessiné.
- Contrôle : appui dehors / dedans vérifié sur journal, succès, boutique, réglages, inventaire et menu pause en jeu ; les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone (les appuis tactiles passent par le même événement de clic que la souris).

## v50 — Refonte graphique, phase 6 (début) : effets de combat
- Traînée d'épée : l'ancien arc de trait uniforme est remplacé par un croissant effilé qui s'amincit vers la queue, avec un cœur blanc, une frange à la couleur de rareté de l'arme équipée et une tête lumineuse (render.js, rdSwing).
- Étincelles : les particules de combat s'étirent maintenant dans le sens de leur déplacement et ne sont plus de simples points ronds (rdParts).
- Impacts : chaque coup déclenche une onde de choc elliptique et deux traits de coupe qui s'effacent vite, plus grands sur les coups puissants ; un petit éclair blanc marque le point d'impact (rdHit, rdFx).
- Mort d'un ennemi : onde violette et cinq volutes d'âme qui montent en ondulant (rdDie).
- Ce qui n'est PAS refait : les animations des personnages eux-mêmes (attente, marche, course, attaque, esquive, mort du héros, des ennemis et des boss) gardent leur mouvement d'avant ; les effets de sorts des ennemis et des boss, les destructions et les animations d'environnement ne sont pas touchés non plus. Ce sont des effets ajoutés par-dessus, pas de nouvelles animations.
- Contrôle : image figée de la traînée vérifiée, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone ; les effets ajoutent un peu de dessin par image, à valider sur ton appareil pendant un gros combat.

## v49 — Refonte graphique, phase 5 (début) : icônes d'objets
- Toutes les icônes d'objets (armes de coffre et de boutique, armures, reliques, potions) reçoivent un habillage commun (render.js) : plaque sombre teintée par la rareté derrière l'objet, cadre métallique dont la matière monte avec la rareté (fer, bronze, argent, or, or brillant), rivets aux quatre coins, ombre intérieure, éclat de lumière en diagonale et grain. Les objets rares gagnent aussi un liseré lumineux intérieur.
- Vérifié sur 41 icônes (les 4 armes de base, les 9 armes de boutique, les 4 armures, les 4 reliques, les 2 potions, à plusieurs raretés) et dans l'écran d'inventaire.
- Limite : les dessins des objets eux-mêmes (formes des lames, des armures, des anneaux) sont les mêmes qu'avant ; seul leur cadre, leur fond et leur éclairage changent. Les armes portées par le héros en combat, les icônes de compétences, les coffres, les portes et les objets d'énigmes ne sont pas touchés. Le redessin des lames, gravures et armures, objet par objet, reste à faire.
- Contrôle : les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v48 — Refonte graphique, phase 4 : détails propres à chacun des 21 boss
- Chaque boss garde sa silhouette de base mais reçoit des éléments qui racontent son univers (nouveau fichier bosskit.js), dessinés une seule fois à la création du sprite, avant la passe de peinture de la v41 :
  - Arbre ancien : écorce, racines, mousses pendantes, lueurs de sève. Kraken : couronne de corail, perle, ventouses. Golem de forge : épaulières de fer, cornes, cœur en fusion. Évêque : croix et étoles d'or, vitrail sur la robe, auréole, flammes de cierges. Bête du labyrinthe : crinière de pointes, chaînes, glyphe sur le front. Arbre aux roses : épines, grande rose, pétales.
  - Sphinx : collier d'or, ankh, bandelettes, sable. Archange : auréole, nuages au pied. Colosse mécanique : engrenages, tuyau de vapeur, lentille rouge. Maelström : points lumineux, bulles. Marionnettiste : barre de contrôle et fils, rideaux, projecteur. Horloge : roue dentée, chiffres, chaînes brisées, engrenages.
  - Sphère brisée : éclats, failles lumineuses. Golem de cendres : fissures de feu, fumée, braises, épaulières calcinées. Dragon : écailles, cornes, flammes aux naseaux, pièces d'or. Miroir : cadre brisé, éclats de verre. Cimetière : couronne de crânes, os, inscriptions. Seigneur du sang : gouttes, rangée d'yeux, veines.
  - Gardien sans gravité : débris en orbite, étoiles. Gardien du temps : roue dentée, cristaux de glace. Néant : éclats noirs, anneau de runes, yeux en orbite.
- Limite : ce ne sont pas 21 boss redessinés de zéro. Les silhouettes de base (formes rondes, robes, arbres) sont les mêmes qu'avant ; on leur a ajouté de la matière et des détails. Des boss vraiment sculptés, avec anatomie et armure complètes, demanderaient un redessin complet de chacun.
- Contrôle : planche des 21 boss vérifiée, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v47 — Refonte graphique, phase 3 : identité propre à chaque donjon pour les ennemis
- Avant, les 21 donjons se partageaient seulement 8 modèles d'ennemis, simplement recolorés. Chaque donjon donne maintenant à ses ennemis (corps-à-corps et lanceurs de sorts, soit 42 sprites) une tenue qui lui est propre (nouveau fichier mobkit.js), composée d'une matière de surface, d'un accessoire de tête et, pour deux donjons, d'ailes :
  - 1 mousse et bois de cerf ; 2 balanes et couronne de corail ; 3 fissures de lave et pointes de fer ; 4 broderies dorées et auréole ; 5 runes et éclats flottants ; 6 plaques et couronne d'épines à roses ; 7 bandelettes et coiffe de pharaon ; 8 armure blanche et or, auréole et ailes de plumes ; 9 plaques rivetées et antennes ; 10 points lumineux et lanterne d'abysse ;
  - 11 pièces cousues et bonnet de bouffon ; 12 chaînes et cadran d'horloge au-dessus de la tête ; 13 failles violettes et couronne de faille ; 14 braises, suie et flammes ; 15 écailles, cornes et ailes de dragon ; 16 éclats de verre et couronne de cristal ; 17 fissures de marbre et auréole brisée ; 18 veines de sang et yeux sur tiges ; 19 étoiles et astéroïdes en orbite ; 20 givre et pointes de glace ; 21 tourbillon du néant et trois yeux.
- Les sprites trop hauts sont légèrement réduits pour laisser la place à l'accessoire de tête. La passe de peinture de la v41 (matière, lumière, contour) s'applique par-dessus.
- Limite importante : ce sont des ajouts sur les 8 modèles de base, pas 21 corps entièrement redessinés. Les corps eux-mêmes (loup, pieuvre, golem, spectre, squelette, hérisson, démon ailé, sphère à tentacules) sont toujours partagés entre donjons ; seule leur tenue change. Les ennemis spéciaux et les boss ne sont pas touchés.
- Contrôle : planche des 42 sprites vérifiée, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v46 — Refonte graphique, phase 2 (fin) : sols et murs des 21 donjons
- Sols : chaque donjon reçoit par-dessus son sol d'avant des taches d'usure, un réseau de fissures et un grain de matière (render.js, calculé une fois par donjon). Le type dépend du donjon : veines organiques épaisses pour les donjons vivants (forêt, jardin d'épines, royaume du sang, abysses, temple englouti), fissures sèches pour les donjons de pierre et de métal. Dans les donjons de lave, de cendres, de dragons, de vide, d'éclats, de glace du temps, de crypte, de sang et d'abysses, une partie des fissures brille de la couleur du donjon.
- Murs : une ombre portée douce tombe maintenant sur le sol au pied des quatre murs, avec un fin liseré de lumière sur l'arête, ce qui sépare nettement le mur du sol et donne de la profondeur.
- Limites : ce sont des couches de relief ajoutées sur les sols et murs d'avant, pas des sols redessinés motif par motif. Les motifs de base (dalles, planches, herbe…) sont les mêmes qu'avant. Les torches et les particules d'ambiance ne sont pas refaites.
- Contrôle : les 21 donjons se lancent sans erreur JavaScript, captures de plusieurs donjons vérifiées. Pas essayé sur un vrai téléphone.

## v45 — Refonte graphique, phase 2 : décors des donjons 11 à 21
- Les 11 derniers donjons reçoivent chacun 3 nouveaux accessoires de mur dessinés pour leur univers (nouveau fichier decor3.js), 33 au total, qui remplacent l'ancienne liste d'accessoires de chaque donjon :
  - 11 Théâtre des Illusions : rideau de scène rouge à embrasses dorées, marionnette suspendue à ses fils, rampe de projecteurs.
  - 12 Prison du Temps : grande horloge fissurée, sablier au sable figé, pendule dans sa caisse.
  - 13 Monde Déchiré : faille lumineuse dans le vide, île flottante à l'arbre mort, arche brisée en morceaux.
  - 14 Mer des Cendres : mât d'épave à voile en lambeaux, arbre calciné aux braises, cairn de pierres et crâne.
  - 15 Sanctuaire des Dragons : œufs de dragon fissurés et incandescents, pilier au dragon lové, coffre débordant d'or et de gemmes.
  - 16 Miroir des Ombres : miroir sombre à silhouette aux yeux blancs, bougie d'ombre à flamme bleue, cadre de verre brisé.
  - 17 Cimetière des Dieux : sarcophage à sceau divin lumineux, anneau-auréole brisé, aile de pierre colossale couverte de mousse.
  - 18 Royaume du Sang : œil géant dans une orbite de chair, cascade de sang, gueule garnie de dents.
  - 19 Monde Sans Gravité : livre ouvert aux pages qui s'envolent, planète à anneau, île aux racines pendantes.
  - 20 Royaume Hors du Temps : cristal de temps à engrenage, silhouette figée dans la glace, éclaboussure gelée.
  - 21 Néant Originel : portail de vide en spirale, trône du néant, éclat d'étoile.
- Avec la v43 et la v44, les 21 donjons ont donc leurs nouveaux accessoires de mur.
- Phase 2 pas terminée pour autant : les sols, les murs, les torches et les particules des 21 donjons gardent leur dessin d'avant (avec le rendu de la v40). Ils restent à refaire.
- Contrôle : planche de gros plans des 33 accessoires, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v44 — Refonte graphique, phase 2 : décors des donjons 2 à 10
- Les 9 donjons suivants reçoivent chacun 3 nouveaux accessoires de mur dessinés pour leur univers (nouveau fichier decor2.js), 27 au total, qui remplacent l'ancienne liste d'accessoires de chaque donjon :
  - 2 Temple Englouti : colonne engloutie (balanes, algues, corail), ancre rouillée enchaînée, grande coquille ouverte à perle lumineuse.
  - 3 Forge du Néant : haut fourneau en briques avec gueule de feu et fumée, râtelier de lingots incandescents, enclume avec marteau et fer rougi.
  - 4 Cathédrale des Âmes : vitrail gothique en verre coloré, statue de saint à auréole, grand chandelier à trois flammes.
  - 5 Labyrinthe Inversé : escalier flottant, éclat de miroir fissuré, sceau magique à anneaux lumineux.
  - 6 Jardin des Épines : rose géante à épines, statue étouffée par les ronces, grille de fer à fleurs.
  - 7 Cité Engloutie du Désert : obélisque à hiéroglyphes lumineux, tête colossale à moitié ensablée, jarres canopes.
  - 8 Forteresse Céleste : arche de marbre dans les nuages, grande bannière au soleil, statue d'ange ailé à auréole.
  - 9 Royaume des Machines : train d'engrenages, chaudière à manomètre et vapeur, bras articulé à étincelles.
  - 10 Abysses Éternelles : cage thoracique géante, lanterne de poisson abyssal, cristaux sombres lumineux.
- Avec le donjon 1 (v43), les 10 premiers donjons ont donc leurs nouveaux accessoires. Un ancien accessoire est gardé dans trois donjons (corail, chaînes, arche d'épines) pour la variété.
- Pas encore refaits dans ces 10 donjons : les sols, les murs, les torches et les particules, qui gardent leur dessin d'avant (avec le rendu de la v40). Les donjons 11 à 21 ne sont pas touchés.
- Contrôle : planche de gros plans des 27 accessoires, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v43 — Refonte graphique, phase 2 : décor du donjon 1 (Forêt des Murmures)
- Premier donjon redécoré (décors, dans l'ordre : 1 sur 21). Quatre nouveaux accessoires de mur dans decor.js : vieil arbre creux (écorce striée, racines, mousse, yeux lumineux dans le creux, lianes pendantes, feuillage en trois tons), colonne en ruine d'une civilisation oubliée (cannelures, fissures, sommet brisé, gravats, lierre, rune lumineuse), pierre runique (dalle gravée de runes qui brillent), champignons en étagère lumineux sur un tronc. Ils remplacent l'ancienne liste d'accessoires du donjon 1 ; la fougère est conservée.
- Le sol, les murs, les torches, les particules et le reste du décor du donjon 1 ne sont pas redessinés. Les 20 autres donjons gardent leurs décors actuels, seulement améliorés par le rendu de la v40.
- Contrôle : accessoires vérifiés en gros plan, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v42 — Refonte graphique, phase 3 (début) : armure du héros
- Le héros gagne des détails d'armure : lames articulées sur le plastron avec reflet, emblème doré au centre de la poitrine, éclat de lumière sur le bord du plastron, deux tassettes (plaques de hanche) rivetées sous la ceinture. Les poses, les animations, la cape, le foulard, l'épée et le reste du dessin ne changent pas.
- Ce n'est pas un redessin complet : la silhouette, la capuche et les jambes sont les mêmes qu'avant. L'emblème est parfois caché par le bras selon la pose.
- Contrôle : gros plans du héros au repos, en course et en attaque, les 21 donjons se lancent sans erreur JavaScript. Pas essayé sur un vrai téléphone.

## v41 — Refonte graphique, phase 1 (suite) : passe de peinture commune pour ennemis et boss
- Chaque sprite d'ennemi (corps-à-corps et lanceur des 21 donjons) et de boss reçoit, une seule fois à sa création, une passe de peinture commune dans render.js : grain de matière (pierre, cuir, chitine), lumière froide en haut à gauche, ombre en bas à droite, contour encré sombre sur le corps (le halo lumineux des boss n'est pas contouré). Tout le bestiaire partage ainsi le même rendu « illustration sombre », en accord avec l'éclairage de la v40.
- Important : ce ne sont PAS de nouveaux dessins. Les formes, les silhouettes et les couleurs des ennemis et des boss sont les mêmes qu'avant ; seul leur rendu change. Le redessin des silhouettes (phases 3 et 4 de ART_GUIDE.md) reste à faire, de même que le héros, qui est dessiné en direct et n'a pas reçu cette passe.
- Contrôle : les 63 sprites (21 boss + 42 ennemis) se génèrent sans erreur, les 21 donjons se lancent sans erreur JavaScript, captures avant / après vérifiées (un défaut de halo noir autour des boss a été trouvé et corrigé pendant le contrôle). Pas essayé sur un vrai téléphone.

## v40 — Refonte graphique, phase 1 : guide artistique, moteur de rendu, habillage de l'interface
- Nouveau fichier ART_GUIDE.md : direction artistique (dark fantasy), palette, matériaux, éclairage, personnages, armes, interface, et tableau des 7 phases de la refonte avec leur état.
- Nouveau fichier render.js (moteur de rendu), branché à la place de l'ancien étalonnage : occlusion ambiante dans les coins et au pied des murs, rayons de lumière volumétriques (un faisceau vacillant par torche, un depuis la porte, rouge fermée / or ouverte), brouillard au sol sur deux couches teinté par la palette de chaque donjon, courbe de contraste en S, ombres et lumières teintées par donjon. Tout est dessiné par code et mis en cache : pas d'image externe, donc pas de licence.
- Interface : habillage « fer noir et or terni » pour l'en-tête de la timeline, les boutons, les fenêtres (coins ornés), les nœuds de donjon, les barres de vie / endurance / boss, les médaillons de combat, le joystick et le bouton menu. Les noms, les emplacements et le fonctionnement des boutons ne changent pas.
- Ce qui n'est PAS encore refait : les sprites du héros, des ennemis et des boss, les armes et objets, les décors eux-mêmes (leurs dessins), les icônes, les animations. Ce sont les phases 2 à 7 du tableau de ART_GUIDE.md. Cette version est une première étape, pas la refonte complète demandée.
- Contrôle : captures de la timeline et de plusieurs donjons avant / après, aucune erreur JavaScript. Pas essayé sur un vrai téléphone : le coût du contraste en S (une copie de l'image par image) est à valider sur ton appareil ; si ça rame, dis-le et je le retire ou je le réduis.

## v39 — Nouvelle fin alternative (cinématique de 30 secondes)
- La fin alternative (après avoir terminé la Timeline +) est entièrement refaite : nouvelle histoire, nouvelle cinématique 3D de 30 secondes, nouveaux textes.
- Histoire : le Premier et le Dernier ne tombe pas, il se dissout, apaisé. Quelqu'un doit tenir le Fil et tu prends sa place : tu deviens le Gardien du Fil. Les 20 Veilleurs deviennent des étoiles, chacune à la couleur de son donjon.
- Cinématique, en 4 temps : (0-8 s) les 20 étoiles montent une à une autour du héros, la caméra tourne en bas ; (8-17 s) elles tendent chacune un fil de lumière vers le héros, avec la colonne de lumière du Premier derrière lui ; (14-24 s) le Premier se dissout dans un flash, un banc et un livre apparaissent, la caméra recule ; (24-30 s) les étoiles forment une constellation dans le ciel, une 21e étoile blanche (le héros) s'élève au centre, la caméra monte, titre « FIN ALTERNATIVE · Le Gardien du Fil » puis fondu au noir. Six phrases racontent l'ensemble ; sons de battement de cœur, montée, vent, impact et notes claires aux bons moments.
- Textes de fin du jeu (fenêtres après la cinématique) et fenêtre de choix refaits : « Tu es devenu le Gardien du Fil ». Le succès « Au-delà du Fil » s'appelle maintenant « Le Gardien du Fil ».
- La fin normale et la cinématique de recommencement de la Timeline + ne changent pas. Toucher l'écran passe toujours la cinématique.
- Contrôle : 30,0 s exactement, 8 images vérifiées (lumière, étoiles, fils, constellation, titre), passage au texte final puis au choix, aucune erreur JavaScript. Pas essayé sur un vrai téléphone.

## v38 — On peut annuler le code secret et revenir à l'état normal
- Avant d'appliquer le code « jojo », le jeu garde une copie de ta sauvegarde telle qu'elle était (donjons, argent, succès, équipement, timeline). Si tu utilises le code plusieurs fois, la copie reste celle d'avant la toute première utilisation.
- Nouveau bouton « ↶ Annuler le code secret » : dans le menu (timeline et pause), et dans la fenêtre de choix de fin. Après confirmation, tout revient exactement à l'état d'avant le code (donjons terminés, argent, succès, compteur de fins) et tu retombes sur la timeline. La copie est alors effacée et le bouton disparaît.
- Limites : le bouton n'existe qu'après avoir utilisé le code. Si tu as joué ou recommencé la timeline après le code, l'annulation te ramène quand même à l'état d'avant le code et efface ce que tu as fait depuis. Les réglages (musique, effets) reviennent aussi à leur valeur d'avant.
- Contrôle : code puis annulation (donjons, argent et succès identiques à l'avant), double utilisation du code, bouton qui disparaît après l'annulation. Pas essayé sur un vrai téléphone.

## v37 — Le code « jojo » donne aussi 9 999 999 999 pièces
- En plus de lancer la fin du jeu, le code secret « jojo » ajoute 9 999 999 999 ● à ton argent (ajouté à ce que tu as déjà). Les pièces sont conservées quand tu recommences la timeline, comme l'argent normal, et servent à tout acheter à la boutique et au marché.
- Contrôle : l'argent passe bien de N à N + 9 999 999 999 et s'affiche dans l'en-tête de la timeline. Pas essayé sur un vrai téléphone.

## v36 — Code secret « jojo » pour aller à la fin du jeu
- Nouveau bouton « Code secret » dans le menu (☰ / Réglages de la timeline et menu de pause en jeu). Il demande un code : avec « jojo » (majuscules ou minuscules), les 20 donjons sont marqués terminés et la fin du jeu se lance tout de suite (cinématique de fin, textes, puis le choix Timeline normale / Timeline +). Fin alternative si tu es en Timeline +. Tout autre code affiche « Code incorrect. ».
- Attention : ça compte comme une vraie fin (succès « La Fin du Temps », compteur de fins, boutique de l'objet final débloquée) et marque les donjons comme terminés dans la sauvegarde. Pour repartir de zéro, utilise « Recommencer la timeline ». Pas de butin ni d'argent de donjon donnés.
- Contrôle : mauvais code, bon code en timeline et en jeu, fin puis choix. Pas essayé sur un vrai téléphone.

## v35 — Timeline + (10 fois plus dure, ordre des donjons aléatoire, fin alternative)
- Fin du jeu : après la cinématique de fin et le texte final, une fenêtre propose 3 choix : « Timeline normale » (tout recommence comme avant, cinématique de recommencement inchangée), « Timeline + » ou « Rester sur la timeline terminée ». Chaque choix avec une confirmation ; l'ancienne sauvegarde est gardée en copie. Une fois le jeu terminé une fois, le menu (☰ / Réglages) garde aussi un bouton « ↺ Timeline + » à côté de « Recommencer la timeline ».
- Timeline + : difficulté ×10 = points de vie des ennemis et des boss ×2,5 et dégâts subis par le héros ×4 (2,5 × 4 = 10). Mesuré : un ennemi du donjon 3 passe de 90 à 225 PV, un coup de 10 dégâts en fait 40. Les deux réglages sont au début de game.js : TP_HP et TP_DMG. Je n'ai pas fait ×10 sur les points de vie seuls : avec la règle de la v34 (boss qui encaissent 5 fois moins), le boss final aurait demandé près de 10 000 coups d'épée.
- Ordre aléatoire : les 20 donjons sont mélangés par paires, tirage différent à chaque début de Timeline + ; le boss final reste le dernier. La frise, le Journal du Fil et les « ères » suivent le nouvel ordre ; les deux premiers donjons tirés sont disponibles au départ. La force des ennemis, le butin et la musique restent liés au donjon lui-même, pas à sa position : un donjon tardif peut donc tomber en premier.
- Fin alternative : terminer la Timeline + déclenche une autre cinématique de fin (caméra qui plonge, teintes rose et violet, 4 phrases nouvelles, titre « FIN ALTERNATIVE »), un autre texte de fin et le succès « Au-delà du Fil » (or). Après elle, le même choix de recommencer est proposé.
- Cinématique de départ de la Timeline + : différente de celle du recommencement normal (caméra qui s'éloigne en spirale, couleurs rouges, nouveaux textes, titre « LA TIMELINE + COMMENCE »), avec un grondement en plus.
- En Timeline +, le titre de la frise est rouge avec un « + » et la barre de progression devient rouge. L'argent, les succès et les réglages sont conservés d'une timeline à l'autre, comme avant.
- Anciennes sauvegardes : lisibles sans changement (la Timeline + est désactivée par défaut).
- Contrôle (navigateur sans interface) : mélange valide (20 donjons, aucun doublon), déblocage par paires dans l'ordre tiré, frise et journal, PV et dégâts ×, deux fins (normale et alternative), choix de fin, bouton du menu, ancienne sauvegarde, aucune erreur JavaScript. Pas joué à la main, ni essayé sur un vrai téléphone : l'équilibrage ×10 est à valider en jouant.

## v34 — Les boss encaissent 5 fois moins, la boule fait le quart de l'épée
- Boss : tous les dégâts du héros contre un boss sont divisés par 5 (épée, boule, critiques, armes de la boutique, potion de vigueur). Les ennemis normaux ne changent pas, et les dégâts que les ennemis et les boss infligent au héros non plus. Les chiffres qui s'affichent au-dessus du boss sont les dégâts réellement infligés.
- Boule : elle fait maintenant le quart (25 %) des dégâts de l'épée (avant : environ 80 %). Le calcul tient compte du type d'arme équipée, des critiques et de la potion de vigueur, comme l'épée. Contre un boss, la boule fait donc en plus 5 fois moins (soit 5 % d'un coup d'épée).
- Mesures (niveau et arme de départ) : coups d'épée pour tuer le boss du donjon 1 : 8 → 39 ; du donjon 11 : 19 → 94 ; du donjon 21 (boss final, qui a 8 fois plus de vie) : 192 → 963. Rapport boule / épée mesuré : 0,25 avec l'épée de départ, un Katana, une Rapière et un Marteau de guerre ; rapport épée sur boss / épée sur ennemi : 0,20.
- Les récompenses (pièces, XP, coffres) ne changent pas : les combats de boss durent plus longtemps sans rapporter plus. Dis-moi si tu veux augmenter les gains des boss pour compenser.
- Contrôle : les 21 donjons se jouent toujours en entier sans erreur (la mort du boss se déclenche bien), succès, cinématiques et armes inchangés. Pas jouée à la main : la durée des combats de boss, surtout celui du dernier donjon (environ 960 coups d'épée avec l'arme de départ), est à valider en jouant. Pour changer la difficulté, les deux réglages sont au début de game.js : BOSS_TAKE (0,2 = ÷5) et ORB_RATIO (0,25).

## v33 — Confirmation d'achat, boutons de combat plus grands, réductions de 75 % à moins de 90 %
- Confirmation d'achat : avant d'acheter une arme, une armure ou une relique (à la boutique de la timeline comme à la place du marché), une fenêtre « Confirmer l'achat » montre l'objet, son prix et l'argent qui restera ; deux gros boutons, « Annuler » (retour à la liste, rien n'est dépensé) et « Acheter pour N ● ». Pour l'objet gratuit du marché, le bouton dit « Prendre gratuitement ». Les potions, peu chères et rachetables, s'achètent sans confirmation. Je l'ai appliquée à toutes les pièces d'équipement, pas seulement aux armes (une armure à 15 000 pièces mérite aussi d'être confirmée) : à dire si tu veux la limiter aux armes.
- Boutons de combat plus grands et plus espacés : Frappe 88 px (avant 72), Esquive, Boule et E 66 px (avant 54). L'écart entre les boutons passe d'environ 5 px à 22-33 px, avec la même disposition (Frappe en bas à droite, Esquive au-dessus, Boule à gauche, E en diagonale). Vérifié en 844 x 390, 667 x 375 et 568 x 320 : tout reste dans l'écran, sans chevauchement (sur le plus petit écran, les boutons sont réduits à 88 % : Frappe 77 px, les autres 58 px, écarts de 19 à 29 px). Le bouton Soin est resté à gauche du groupe.
- Réductions du marché : de 75 % de réduction au minimum (avant : 50 %) jusqu'à moins de 90 % (jamais de 90 à 99 %). Vérifié sur 600 timelines (37 200 places payantes) : réduction minimale 75,0 %, maximale 89,5 %, tous les prix sont des multiples de 10 et jamais à 0 sauf l'objet gratuit (toujours exactement 1 par timeline). Le pourcentage affiché est calculé sur le prix réel. Exemples : Katana des Bambous 3 000 → 560 (−81 %), Hallebarde des Tempêtes Mauves 14 700 → 3 380 (−77 %), Trident du Roi Marin 6 800 → 820 (−88 %).
- Contrôle : achat avec annulation puis confirmation en boutique et au marché (l'argent ne bouge qu'à la confirmation), potions sans confirmation, objet gratuit, 21 donjons complets, cinématiques, armes, menu burger et commandes tactiles. Pas essayé sur un vrai téléphone.

## v32 — Réductions du marché jusqu'à 90 %
- Les réductions du marché vont maintenant de 50 % à 90 % (avant : 50 à 75 %), différente pour chaque objet, tirée au hasard. L'objet gratuit (un par timeline) ne change pas.
- Vérifié sur 500 timelines (31 000 places payantes) : réduction minimale 50 %, maximale 90 % (90,2 % au maximum à cause de l'arrondi des prix à la dizaine inférieure), répartition à peu près égale entre 50 et 90 %, toujours exactement 1 objet gratuit et tous les autres payants. Exemples : Katana des Bambous 3 000 → 810 (−73 %), Hallebarde des Tempêtes Mauves 14 700 → 2 350 (−84 %), Trident du Roi Marin 6 800 → 3 120 (−54 %).
- Les 21 donjons passent toujours en entier sans erreur. Note : avec jusqu'à 90 % de réduction, une arme du marché peut coûter très peu par rapport à son prix en boutique (l'arme mythique à 19 000 peut descendre vers 1 900), ce qui rend l'économie plus généreuse ; à régler en jouant si c'est trop.

## v31 — Un objet gratuit par timeline dans les marchés
- Dans toute la timeline, sur les 63 places des 21 marchés, UN SEUL objet est gratuit (0 pièce, bouton « GRATUIT », ligne « ★ OFFERT » en doré). Il n'y en a jamais un deuxième, et une fois pris il ne revient pas : une seule fois par timeline.
- 100 % aléatoire : l'emplacement est tiré au hasard avec la graine de la timeline, sans tenir compte de la rareté, du type ni du donjon. Il change à chaque « Recommencer la timeline ». Vérifié sur 3 000 graines : toujours exactement 1 objet gratuit, les 21 donjons et les 63 places sortent chacun environ 141 à 145 fois (répartition égale), tous les types d'armes et toutes les raretés sortent.
- Dans la salle, l'objet gratuit brille d'une lueur dorée sur l'étal tant qu'il n'est pas pris. Le marché ne dit pas à l'avance dans quel donjon il se trouve.
- Les 62 autres objets gardent leur réduction de 50 à 75 %.
- Règle de l'objet le plus cher conservée : si le tirage tombe sur la Lame du Premier et du Dernier, elle reste verrouillée (« Terminer le jeu ») jusqu'à la fin du jeu, puis elle peut être prise gratuitement en revenant dans ce marché. Vérifié.
- Contrôle : achat à 0 pièce, l'objet arrive dans l'inventaire, il passe à « Vendu » et le bouton disparaît ; 21 donjons complets, cinématiques et armes toujours sans erreur. Pas essayé sur un vrai téléphone.

## v30 — Réductions d'au moins 50 %, menu burger, bouton Réglages réparé
- Place du marché : les réductions sont maintenant d'au moins 50 % (de 50 à 75 % de réduction, différente pour chaque objet), au lieu de 25 à 50 %. Les prix sont toujours arrondis vers le bas. Vérifié sur 30 timelines différentes, 63 places chacune : la plus petite réduction mesurée est de 50 %, la plus grande de 75 %. Exemple : Katana des Bambous 3 000 → 1 080 (−64 %), Hallebarde des Tempêtes Mauves 14 700 → 4 110 (−72 %).
- Menu burger (téléphone et tablette) : dans la timeline, les 6 boutons de l'en-tête (Plein écran, Inventaire, Journal, Succès, Boutique, Réglages) sont rangés dans un bouton ☰ en haut à droite. Il ouvre une grille de gros boutons (46 px de haut), tous visibles à l'écran même sur un petit iPhone en paysage (testé en 667 x 375). Le menu se ferme quand on choisit une entrée ou qu'on touche ailleurs. Sur PC, les boutons restent alignés dans l'en-tête, sans burger.
- En jeu : le bouton pause « II » devient ☰, plus grand (52 x 44 px) ; il ouvre le menu (Musique, Effets, Inventaire, Succès, Plein écran, Recommencer, Quitter le donjon), renommé « Menu ». Les boutons de combat ne changent pas (ils restent à portée de pouce).
- Bug corrigé (introduit en v28) : dans la timeline, le bouton « Réglages » ne faisait plus rien, parce que « Boutique » et lui avaient le même identifiant interne. Les deux fonctionnent.
- Contrôle : chaque entrée du menu burger testée au doigt (tap) et ouvre la bonne fenêtre, tout est dans l'écran à 667 x 375 ; menu pause en jeu ; mode PC ; 21 donjons complets ; cinématiques ; succès ; boutique et armes. Pas essayé sur un vrai téléphone.

## v29 — 63 armes exclusives à la boutique, plus fortes que celles des coffres
- Les armes de la boutique ne sont plus des Épées, Dagues, Haches et Lances comme dans les coffres : 63 armes nouvelles, 9 types qui n'existent nulle part ailleurs, 7 armes par type. Katana (rapide), Rapière (très rapide, longue portée), Cimeterre, Glaive, Masse d'armes, Marteau de guerre (lent, très puissant), Faux (grande portée), Hallebarde (portée maximale) et Trident. Chaque type a son délai, sa portée et sa puissance propres.
- Chaque arme a son nom (par exemple Katana des Bambous, Rapière du Marquis d'Or, Faux de l'Éclipse, Trident du Grand Déluge, Hallebarde de l'Aube Éternelle) et sa couleur : acier, jade, givre, or, rubis, améthyste, soleil. Les deux dernières couleurs brillent. Les armes les plus hautes ajoutent du critique et de la vitesse.
- Chaque type a son propre dessin, dans la main du héros et sur l'icône (aucun n'est une épée recolorée).
- Plus fortes que tout ce qui tombe des coffres : la meilleure arme de coffre possible fait 68 dégâts (79 dégâts par seconde en comptant son type). Les 63 armes de la boutique font de 71 à 173 dégâts (de 85 à 173 par seconde) : la plus faible bat déjà la meilleure arme de coffre, dans les deux mesures. Vérifié par calcul sur les 63 armes et sur 25 000 tirages de coffres.
- Les coffres ne changent pas : leur table de butin est intacte, vérifié sur 25 000 tirages (seuls Épée, Dague, Hache et Lance sortent, jamais une arme de la boutique).
- Prix : de 1 700 à 20 900 pièces. La plus chère, la Lame du Premier et du Dernier (un Katana mythique, +128 dégâts, +12 % critique, +8 % vitesse), coûte 30 000 pièces et ne s'achète qu'après avoir terminé le jeu.
- Place du marché : les 21 marchés x 3 places = exactement les 63 armes. Chacune apparaît dans un seul marché, jamais deux fois, avec 50-75 % du prix, et l'ordre est mélangé à chaque nouvelle timeline. Les armures, reliques et potions (39 objets) restent en vente dans la boutique de la timeline, mais ne sont plus proposées dans les marchés (il n'y a que 63 places).
- « Équiper le meilleur » sait choisir parmi les nouveaux types d'armes.
- Sauvegardes : au premier lancement, les marchés sont remélangés et leurs achats remis à zéro (la répartition a changé). Les armes déjà achetées restent dans l'inventaire.
- Contrôle : combat essayé avec chacun des 9 types, 63 icônes et 9 dessins d'armes regardés, boutique et marché, 21 donjons complets, succès, ancienne sauvegarde. Pas essayé sur un vrai téléphone.

## v28 — Boutique, place du marché, argent, et correction de 3 bugs (inventaire, zoom iPhone, musique iPhone)
**Argent**
- Les pièces (●) se gagnent : ennemi vaincu (3 + 1,5 par numéro de donjon), énigme résolue (40 + 12 par numéro de donjon), coffre ouvert (30 + 10 par numéro de donjon), boss vaincu (100 + 40 par numéro de donjon, à chaque victoire) et succès (50 en bronze, 150 en argent, 400 en or). Le total s'affiche en haut à gauche en jeu et dans l'en-tête de la timeline.
- Mesure faite en simulation d'une partie complète (21 donjons, tous les ennemis, 42 énigmes, 63 coffres, 21 boss, sans aucun achat) : environ 33 000 pièces, dont 17 succès seulement. Ce chiffre n'a pas été vérifié en jouant à la main.
- « Recommencer la timeline » garde l'argent et les succès ; le reste repart de zéro.

**Boutique (timeline uniquement)**
- Bouton « Boutique » dans l'en-tête de la timeline. Elle n'est pas accessible dans les donjons (ni par le menu pause, ni par l'inventaire).
- 63 objets en vente, classés en 4 onglets : 24 armes (Épée, Dague, Hache, Lance x 6 raretés), 24 armures (Cotte, Plastron, Manteau, Harnais x 6 raretés), 12 reliques (Anneau, Amulette, Talisman, Pendentif x 3 raretés) et 3 potions (soin, 5 soins, élixir de vigueur).
- Prix exorbitants : de 150 pièces (Commun) à environ 16 000 pièces (Mythique), 150 pour une potion de soin. Les puissances sont celles des coffres de la même rareté.
- L'objet le plus cher, la Lame du Premier et du Dernier (+91 dégâts, 30 000 pièces), ne peut s'acheter qu'après avoir terminé le jeu (le bouton indique « Terminer le jeu » tant que ce n'est pas fait).
- Un objet déjà possédé est marqué « Possédé » ; si on le jette, on peut le racheter.

**La place du marché**
- Une nouvelle salle (la 5e) s'ajoute avant le boss de chacun des 21 donjons. Le boss est maintenant en 6e salle (« Salle x/6 » en haut à gauche ; la salle du marché s'affiche « La place du marché »). Porte toujours ouverte, pas d'ennemis, un étal avec ses 3 objets exposés et un marchand.
- On s'approche de l'étal et on touche E : une fenêtre propose 3 objets de la boutique à 50-75 % du prix (un pourcentage différent par objet, prix d'origine barré). Un seul exemplaire de chaque objet.
- 21 marchés x 3 places = 63 : tout le catalogue de la boutique est réparti dans les marchés, aucun objet n'apparaît deux fois, et la répartition est mélangée avec une graine propre à la timeline : après « Recommencer la timeline », l'ordre est différent (par exemple, l'objet le plus cher se retrouve dans un autre donjon à chaque graine : vérifié sur 6 graines).
- Anciennes sauvegardes : une progression qui était dans l'ancienne salle de boss reprend à la place du marché, juste avant le boss. Les coffres de boss déjà ouverts restent ouverts.
- Le succès « Trésor complet » demandait 42 coffres alors qu'il y en a 63 (3 par donjon) : il est corrigé (63).

**Bugs corrigés**
1. Inventaire (message rouge « Cannot read properties of undefined (reading 'cat') » qui restait affiché) : cause = un attribut non protégé sur les emplacements vides du haut de l'inventaire ; cliquer sur un emplacement vide (par exemple la 2e relique quand une seule est équipée) faisait planter l'inventaire. Corrigé, avec des protections si un objet est introuvable. Le bandeau rouge ne bloque plus les touches et disparaît tout seul après 5 secondes.
2. Zoom de l'écran en tapant vite sur Frappe (iPhone) : cause = le zoom par double appui d'iOS, qui ignore l'interdiction de zoomer de la page. Corrigé : les doubles appuis rapides sur les commandes sont annulés, le pincement et les gestes de zoom sont bloqués, la page est verrouillée à l'échelle 1, et si un zoom arrive quand même, il est remis à 1 automatiquement.
3. Musique inaudible (iPhone) : cause probable = iOS ne débloque le son qu'au relâchement du doigt (touchend / clic) et jamais à l'appui seul (pointerdown), seul événement utilisé jusqu'ici ; en plus l'état « interrupted » d'iOS n'était pas géré et la v25.1 coupait le son quand la fenêtre perdait le focus. Corrigé : déblocage du son à chaque relâchement ou clic, déclaration de la session audio en lecture (contourne le mode silencieux sur iOS récent), reprise de tous les états non actifs, et la coupure sur perte de focus est retirée (la coupure en changeant d'appli ou d'onglet reste).

**Contrôles**
- Les 21 donjons se jouent en entier avec la nouvelle salle (ennemis, énigmes, coffres, marché, boss, coffre du boss), 63 coffres et 42 énigmes comptés, aucune erreur ; cinématiques de boss toujours toutes différentes ; ancienne sauvegarde chargée ; recommencer la timeline donne une nouvelle graine.
- Le bug d'inventaire a été reproduit sur l'ancienne version (même message d'erreur que sur ta capture) puis vérifié corrigé.
- Zoom et son : vérifiés par simulation dans un navigateur de bureau (événements annulés, déblocage au touchend). Je n'ai pas d'iPhone : ces deux corrections sont à confirmer sur ton téléphone.

## v27 — Les succès
- 34 succès, rangés en 7 catégories : Progression (6), Combat (7), Boss (5), Exploration (4), Énigmes (4), Héros (5) et Équipement (3). Trois niveaux de médaille (bronze, argent, or).
- Exemples : Premier pas (terminer un donjon), Voyageur du temps (5 donjons), Maître du Fil (les 20 donjons), La Fin du Temps (boss final), Légion à toi seul (1000 ennemis), Plus personne debout (les 21 boss), Intouchable (vaincre un boss sans avoir été touché dans sa salle), Trésor complet (les 42 coffres), Maître des énigmes (les 42 énigmes), Légende (niveau 20), Bien équipé (utiliser « Équiper le meilleur »), Éclat suprême (porter un objet de la plus haute rareté).
- Quand un succès se débloque, une bannière descend en haut de l'écran avec une note sonore (sur PC comme sur téléphone). Si plus de 3 succès se débloquent d'un coup (par exemple pour une partie déjà bien avancée), ils sont regroupés en une seule bannière.
- La liste se trouve dans le bouton « Succès » de la timeline et dans le menu pause. Elle montre pour chaque succès la barre de progression (par exemple 37 / 50), ou la date de déblocage. Un compteur global indique le total débloqué.
- Les succès déjà mérités par une partie en cours sont donnés tout de suite (donjons terminés, coffres ouverts, niveau atteint). Les compteurs (ennemis vaincus, boules lancées, esquives, potions, morts, boss vaincus, énigmes résolues) commencent à partir de cette version.
- Sauvegarde : ils sont enregistrés dans la sauvegarde (clés ach et stats), les anciennes sauvegardes fonctionnent sans rien changer. « Recommencer la timeline » garde les succès débloqués et les compteurs.
- Nouveau fichier succes.js ; branchements dans game.js, inv.js, ui.js et save.js (ennemi vaincu, boss vaincu, coup reçu dans la salle du boss, mort du héros, boule, esquive, soin, équiper le meilleur).
- Contrôle : essais simulés dans un navigateur avec un écran tactile (844 x 390) : déblocage de chaque type de succès avec les vraies fonctions du jeu (combat, boss intouchable et non intouchable, fin de donjon, mort, énigme, coffres, niveau, équipement), ancienne sauvegarde sans les nouvelles clés, regroupement des bannières, liste et boutons, conservation au « Recommencer la timeline ». Les 21 donjons se jouent toujours en entier. Pas essayé sur un vrai téléphone. Le seuil de niveau 20 et les 1000 ennemis n'ont pas été joués jusqu'au bout (équilibrage à valider en jouant).

## v26 — Graphismes plus nets et plus lumineux, nouvelle disposition des commandes tactiles
- Image plus nette : le jeu est dessiné à la résolution réelle de l'écran (jusqu'à 2 fois plus de points qu'avant sur les écrans de téléphone, au lieu d'un maximum de 1,5 fois). Si l'appareil ramait (images trop lentes pendant environ 2 secondes), la netteté redescend d'un cran toute seule, sans jamais remonter.
- Halo lumineux (bloom) : les torches, les lanternes, les sorts, les éclairs et les zones très claires diffusent maintenant une lueur douce. Seules les zones vraiment claires brillent, le reste de l'image n'est pas délavé.
- Vignette : un léger assombrissement des bords donne de la profondeur à toutes les salles.
- Nouveau fichier postfx.js qui contient ces effets (le reste du dessin n'a pas changé).
- Joystick (téléphone) : il reste fixe en bas à gauche, mais dès qu'on appuie n'importe où sur la moitié gauche de l'écran, il vient se placer sous le doigt. Si on appuie directement sur le joystick, il ne bouge pas. Au relâchement, il retourne à sa place. Sur la moitié gauche, un appui ne déclenche plus d'attaque.
- Boutons (téléphone) : regroupés dans le coin bas droit autour de Frappe (gros bouton au milieu) : Esquive au-dessus, Boule à gauche, E en diagonale (en haut à gauche). Le bouton Soin est juste à gauche du groupe. Sur PC rien ne change (clavier et souris, pas de boutons à l'écran).
- Contrôle : les 21 donjons se jouent en entier sans erreur (arrivée, combat, mort du boss), les cinématiques sont toujours différentes d'un boss à l'autre, le joystick suit le doigt, revient à sa place et les boutons répondent (essais simulés dans un navigateur avec écran tactile, en 844 x 390). Comparaison d'images avant / après faite sur 4 donjons. Pas essayé sur un vrai téléphone : la fluidité avec la netteté maximale et le confort du pouce sont à vérifier à la main.

## v25.1 — La musique s'arrête quand on sort du jeu
- Quand on quitte le jeu (on passe sur une autre appli, un autre onglet, on verrouille l'écran, on ferme la page, ou la fenêtre perd le focus sur PC), tout le son est mis en pause : musique, ambiance et effets. Il reprend là où il s'était arrêté quand on revient. Rien d'autre n'a changé.
- Contrôle : simulé dans un navigateur (page cachée puis revenue, fenêtre qui perd puis retrouve le focus) ; pas essayé sur un vrai téléphone.

## v25 — Bouton « Équiper le meilleur », cinématiques uniques pour chaque boss, commandes PC / téléphone, fichiers à plat
- Inventaire : nouveau bouton « Équiper le meilleur » sous les statistiques. Il équipe d'un coup la meilleure arme, la meilleure armure et les deux meilleures reliques (les anneaux, amulettes, talismans et pendentifs). Un petit message indique si quelque chose a changé ou si tu portes déjà le meilleur. Sans objet dans une catégorie, l'équipement actuel n'est pas touché.
- Comment « meilleur » est calculé : arme = dégâts de l'arme x puissance du type (la Hache cogne fort mais lentement, la Dague est rapide), divisés par son délai, avec un léger bonus de portée ; armure = PV + 8 par point de défense ; relique = valeur en % de puissance (dégâts, critique, vitesse, PV et défense ramenés à la même échelle). À égalité, la rareté la plus haute puis l'objet le plus récent gagne. Les PV actuels du héros sont ramenés au maximum si l'équipement change en plein donjon.
- Cinématiques d'arrivée des 21 boss : chacune a maintenant sa propre caméra tracée à la main, sa propre entrée, sa propre mise en scène, ses propres sons et sa phrase d'ouverture, avec un titre propre (« Seigneur des racines », « Terreur des profondeurs », « Ton reflet », « Origine et fin »…). Exemples : le Gardien jaillit du sol sous une pluie de feuilles ; l'Abomination crève la surface de l'eau ; le Colosse s'écrase du ciel et rebondit ; l'Archevêque descend sous des rayons de vitraux ; le Minotaure apparaît en copies fractales qui fusionnent ; le Chevalier plonge du ciel avec une traînée de lumière ; l'Automate s'assemble pièce par pièce ; le Marionnettiste descend au bout de ses fils derrière un rideau ; le Chronophage bégaie (la caméra saute) ; le Double Absolu sort d'un miroir ; le Souverain monte d'un bassin de sang qui bat ; le Dernier Témoin se révèle dans le silence ; le Premier et le Dernier se condense au milieu des 21 couleurs des donjons.
- Cinématiques de mort des 21 boss : le saut, l'épée dans le point faible, le salto arrière et l'explosion sont conservés. Chaque boss a en plus sa caméra (9 plans), le parcours de saut et de salto du héros, sa façon de réagir (reculer, s'élever, tourner, s'affaisser, trembler…), une explosion à signature (feuilles et jeune pousse, vagues, fontaine de lave, mitre qui tombe sous six rayons de lumière, éclats de corne, pétales, masque et colonne de sable, armure et épée plantée, engrenages, lumière volée libérée, fils coupés et rideaux, horloge qui se rembobine, faille qui se referme, ruine de cendre, colonne de feu, miroir brisé, âmes et halo, fontaine de sang et couronne, plumes et halo qui roule, yeux qui se ferment, anneaux des 21 couleurs), ses sons et ses dernières paroles.
- Contrôle : les 21 arrivées et les 21 morts se jouent en entier sans erreur (cycle complet par donjon : arrivée, combat, coup mortel, mort cinématique, coffre ; kill cam du héros toujours fonctionnelle). Les images produites sont toutes différentes d'un boss à l'autre aux mêmes instants (147 images d'arrivée et 210 de mort comparées). Planches d'images regardées pour une partie des boss ; pas relu à l'œil boss par boss ni essayé sur un vrai téléphone.
- Commandes : le jeu détecte l'appareil. Sur PC (clavier et souris) : clic gauche = Frappe (épée), clic droit = Boule, W A S D (ou flèches) = se déplacer, E = interagir, Q ou Espace = esquive (H = potion de soin, I = inventaire, Échap = pause). Le joystick et les boutons tactiles sont alors cachés. Sur téléphone ou tablette : joystick et boutons comme avant. Si un doigt touche l'écran sur un PC tactile, ou si on appuie sur une touche de déplacement sur une tablette, l'affichage bascule tout seul. Le déplacement se faisait au Z Q S D : il se fait maintenant au W A S D (Q est devenu l'esquive).
- Fichiers : tout est maintenant à plat dans le même dossier, sans sous-dossiers js/ ni css/. index_modulaire.html appelle directement style.css et les fichiers .js (nouveau : bosscin.js). Le script build.py régénère index.html à partir de ces fichiers (python3 build.py). L'archive zip garde toujours le même nom.
- Nouveau fichier evaluation.html : évaluation du jeu avec le pourcentage de finition (page autonome, prête à être mise en ligne sur GitHub Pages).
- Note : l'ancienne caméra et l'ancien déroulé commun des cinématiques de boss ont été remplacés (code supprimé de cine3d.js, remplacé par bosscin.js).

## v24 — Les potions ne sont plus perdues quand on meurt contre un boss
- À l'entrée de la salle du boss, le jeu mémorise en silence toutes les potions (soins et autres consommables). Si le héros meurt et que la salle du boss recommence, les potions sont remises exactement comme à la première entrée : c'est comme si rien ne s'était passé.
- Ça marche aussi si on quitte le donjon en plein combat contre le boss puis qu'on le reprend (grâce au point de reprise) : on retrouve les potions du moment où on est entré dans la salle. Aucun message, aucune icône.
- Une fois le boss vaincu, les potions utilisées pendant le combat gagnant restent consommées. Le point de mémorisation est effacé avec la fin du donjon, et il est gardé séparément pour chaque donjon.
- Seuls les consommables sont restaurés (armes, armures, anneaux et progression ne changent pas).
- Contrôle : scénario simulé (3 soins et 2 autres potions, tout utilisé pendant le combat, mort, deuxième tentative, quitter puis reprendre, autre donjon, victoire) conforme à ce qui est décrit. Non essayé avec un vrai rechargement de page sur téléphone.

## v23 — Points de reprise invisibles
- Le jeu mémorise automatiquement la salle atteinte dans chaque donjon, sans aucun message ni icône à l'écran. En quittant puis en relançant un donjon (retour à la timeline, fermeture du jeu, plantage), on repart de la dernière salle atteinte au lieu de tout recommencer.
- La reprise saute l'introduction du donjon et réapparaît directement dans la salle. Si la dernière salle atteinte est celle du boss, on reprend à l'entrée de la salle du boss, avec sa cinématique.
- Un point de reprise par donjon : en commencer un autre ne fait pas perdre le premier. La sauvegarde garde toujours la salle la plus avancée (mourir et recommencer une salle antérieure ne la fait pas reculer).
- Le point de reprise est effacé quand le donjon est terminé ; le rejouer repart de la première salle avec son introduction. « Recommencer la timeline » efface aussi les points de reprise.
- Comme avant, la vie, l'endurance et l'état de la salle sont remis à neuf à chaque entrée de salle ; seul le progrès est conservé. Les anciennes sauvegardes restent compatibles.
- Contrôle : scénario simulé (nouveau donjon, salle 2, retour en arrière, quitter et reprendre, autre donjon, salle du boss, fin du donjon, rejeu) conforme à ce qui est décrit ci-dessus ; reprise dans les salles 2 à 5 jouée sans erreur. Non essayé avec un vrai rechargement de page sur téléphone (la sauvegarde utilise le même stockage que le reste de la progression).

## v22 — Combat du héros refondu : Frappe forte et Boule d'énergie
- Frappe (ancienne attaque légère) : elle inflige maintenant les dégâts de l'ancienne attaque lourde (x2), reste gratuite et garde le combo en deux coups. Sa portée est légèrement augmentée.
- Boule (remplace l'attaque lourde) : le héros lance une boule d'énergie, comme les lanceurs ennemis. Elle coûte 25 d'endurance, qui revient avec le temps (même barre qu'avant). Dégâts x1,6, léger éclatement autour de la cible (50 % de dégâts aux ennemis à moins de 46 px). Elle détruit aussi les projectiles ennemis qu'elle croise (sauf ceux des pièges d'énigme).
- Visée automatique : la boule part toujours vers le monstre ou le boss le plus proche, quelle que soit la direction ou la distance (les téléporteurs en train de disparaître sont ignorés). Sans ennemi, elle part dans la direction du héros. Le point touché à l'écran n'a plus d'effet sur la boule.
- Aucune indication à l'écran : pas de viseur, de ligne, de message d'endurance ni de conseil ajouté ; on voit seulement la boule partir, voler et toucher. Si l'endurance est insuffisante, le bouton ne fait simplement rien.
- Animations refaites : Frappe 1 (taillade de haut en bas, plus ample), Frappe 2 (revers montant avec lueur), lancer de boule (mains ramenées, charge, puis poussée vers l'avant) ; l'ancienne animation lourde est supprimée. Nouveau son pour la boule.
- Boutons : « Frappe » et « Boule » (au lieu de « Lourde »). PC : clic = Frappe, clic droit ou F = Boule. Le README est mis à jour.
- Les coups normaux ne provoquent plus de gros effet « coup lourd » (secousse et gros chiffres) : seulement les critiques et le bonus de potion, pour ne pas en abuser.
- Contrôle : coût, trajectoire, dégâts, visée sur le plus proche (même derrière le héros), destruction des projectiles ennemis, endurance insuffisante sans aucun texte, et 63 salles de test (21 donjons, salles 1, 3 et 5) avec lancers et frappes en continu sans erreur ; images des animations regardées. L'équilibrage (les combats sont environ deux fois plus rapides avec la Frappe forte) n'a pas été joué à la main sur téléphone.

## v21 — Variété d'ennemis : chargeur, téléporteur, soigneur, protecteur
- Quatre nouveaux comportements s'ajoutent aux deux d'origine (corps-à-corps et lanceur). Chacun a une aura colorée sous les pieds et une petite icône à côté de sa barre de vie.
- Chargeur (rouge) : une ligne rouge au sol annonce sa charge (0,85 s), puis il fonce en ligne droite à grande vitesse. Après la charge, ou s'il percute un mur, il est étourdi et prend 50 % de dégâts en plus.
- Téléporteur (violet) : il disparaît (intouchable), un cercle violet montre où il va réapparaître, puis il tire une salve. Il se téléporte aussi quand on s'approche trop.
- Soigneur (vert) : il reste à distance et soigne 35 % des PV de l'allié le plus blessé, avec un trait vert visible pendant l'incantation (0,7 s). Le frapper pendant l'incantation l'interrompt. Seul, il tire un projectile faible.
- Protecteur (bleu, plus grand, très résistant) : les ennemis dans son cercle bleu subissent 60 % de dégâts en moins. Il se place entre le joueur et ses alliés. Il faut l'éliminer en premier.
- Apparition progressive : donjon 1 chargeurs ; à partir du donjon 3 ils se mêlent à des téléporteurs ; à partir du 5 soigneurs ; à partir du 7 protecteurs. De 0 à 3 ennemis spéciaux par salle, toujours accompagnés d'ennemis normaux.
- Quatre nouvelles astuces expliquent ces ennemis.
- Contrôle : simulation de toutes les salles de monstres des 21 donjons (900 images de jeu sur plusieurs) sans erreur ni ennemi hors de la salle ; chargements, téléportations, bouclier, soin, étourdissement et interruption vérifiés par test ; image de contrôle des quatre types regardée. L'équilibrage (vitesse, dégâts, nombre) n'a pas été joué à la main sur téléphone.

## v20 — Décoration refaite pour chacun des 21 donjons
- Nouveau fichier decor.js : chaque donjon a maintenant son propre sol, ses propres murs et ses propres accessoires, au lieu des 8 décors génériques partagés (forêt, eau, feu, gothique, cristal, désert, ciel, mécanique, vide) qui ne changeaient que de couleur.
- Sols propres à chaque lieu : mousse et racines (Forêt), dalles immergées et reflets d'eau (Temple), basalte fissuré de lave (Forge), damier de marbre éclairé de vitraux (Cathédrale), labyrinthe incrusté (Labyrinthe), ronces et pétales (Jardin), sable ridé et dalles ensablées (Désert), marbre dans les nuages (Forteresse), plaques rivetées et bandes de danger (Machines), fond marin lumineux (Abysses), planches de scène et tapis rouge (Théâtre), cadran d'horloge et rouages (Prison du Temps), dalles brisées sur le vide (Monde Déchiré), cendres et traces de pas (Mer des Cendres), écailles de dragon et pièces d'or (Sanctuaire), miroirs en facettes (Miroir des Ombres), dalles de crypte et brume (Cimetière), chair et veines (Royaume du Sang), vide étoilé (Monde Sans Gravité), horloge figée (Hors du Temps), néant fissuré (Néant Originel). Détails éparpillés propres à chacun (feuilles, coquillages, scories, confettis, os, pièces, éclats…).
- Murs propres à chaque lieu (écorce, briques coralliennes, forge, arcatures gothiques, panneaux, haie d'épines, grès à hiéroglyphes, nuages, tuyauterie, roche abyssale, rideaux, mécanisme d'horloge, roche brisée, charbon, caverne, miroirs, niches de crypte, chair, voûte flottante, néant) sur les 4 côtés, avec un encadrement de porte.
- Environ 60 accessoires muraux (arbres à visage, champignons lumineux, colonnes de corail, fourneaux, enclumes, vitraux, candélabres, escaliers inversés, rosiers, obélisques, sarcophages, bannières, pistons, méduses, masques de théâtre, sabliers, barreaux, crânes de dragon, tas d'or, statues colossales, tombes, mains de pierre, cœurs, côtes, éclats du vide…), 5 par donjon, qui se répètent avec des variations.
- Torches : un style par donjon (torche, brasero, lanterne, cristal, chandelier, orbe), couleur de flamme et de lumière propre au donjon, au lieu de la même flamme orange partout. Les lueurs dynamiques sont recalées sur les supports.
- Particules d'ambiance par donjon : lucioles, bulles, braises, feux follets, éclats, pétales, sable, plumes, étincelles, confettis, cendres, brume, gouttes de sang, poussière, vide (certaines tombent au lieu de monter).
- Cinématiques 3D : brouillard et ciel aux couleurs du donjon, et éléments 3D propres à chaque donjon ajoutés au décor du thème (champignons, coraux, fourneaux, bougies, miroirs, épines, stèles, colonnes blanches, pistons, orbes, rideaux, sabliers, blocs flottants, troncs calcinés, tas d'or, stèles de miroir, tombes, piliers de chair, colonnes flottantes, horloges, éclats du vide).
- Bug corrigé : la texture de sol (groundTex) utilisait une variable masquée et donnait la même texture noire partout ; elle est maintenant différente par donjon et appliquée plus légèrement.
- Les bords sombres de la pièce sont adoucis pour laisser voir les murs décorés.
- Contrôle : les 21 donjons se génèrent sans erreur (sol, murs, particules, décor 3D), l'entrée dans chaque donjon puis plusieurs images de jeu se déroulent sans erreur, dans les fichiers séparés comme dans index.html. Vu en images : les décors de chaque donjon ont été regardés ; l'équilibre à l'œil sur un vrai téléphone reste à valider.

## v19 — Cinématique de mort des boss améliorée, consignes d'énigmes alignées sur les vraies règles
- Mort des boss : vérifiée pour les 21 boss en conditions réelles (déclenchement, impossible à passer, retour normal au jeu avec le coffre).
- Mort des boss, améliorations : réticule « POINT FAIBLE » qui se resserre sur la cible, le boss se jette sur le héros avant son saut puis recule sous le coup, lignes de vitesse pendant le saut, éclair du coup d'épée, gerbe d'étincelles, zoom serré à l'impact puis élargissement à l'explosion, poussière à la réception du salto, bruits de fissures et montée sonore avant l'explosion.
- Énigmes : les 42 consignes ont été réécrites d'après le fonctionnement réel de chaque énigme (lu dans le code), avec les valeurs exactes affichées (nombre de runes, durée, somme ou produit cible, nombre de sceaux à activer, temps de mémorisation). « Nord » devient « vers la porte » (c'est la direction réelle de l'aiguille à 0).
- Énigmes, deux défauts corrigés : les séquences « en paires » n'étaient montrées qu'à moitié (elles sont maintenant montrées en entier) ; les modes « dans l'ordre » affichent désormais les numéros sur les runes (relais, extérieur vers centre, balayage ordonné).
- Contrôle : les 42 énigmes ont été résolues par simulation (solution calculée), aucune n'est bloquée.

## v18 — Mort cinématique des boss, kill cam non passable, liste du reste à faire
- Quand on tue un boss : cinématique 3D. Le héros court, saute sur le boss, plante son épée dans son point faible (qui luit avant le coup), fait un salto arrière au ralenti pendant que le boss se fissure, puis le boss explose. Titre avec le nom du boss et son point faible.
- Personnalisée pour chacun des 21 boss : point faible propre (Cœur de bois, Œil central, Noyau en fusion, Joyau de la mitre, Gemme du front, Bouton de rose, Masque vierge, Faille du plastron, Engrenage maître, Œil du dévoreur, Nœud des fils, Cadran du temps, Faille centrale, Braise-mère, Gorge du dragon, Rune du reflet, Halo mourant, Cœur écarlate, Halo brisé, Page blanche, Singularité) et style d'explosion propre (éclats de bois, gerbe d'eau, flammes, rayons de lumière, éclats de cristal, pétales, sable, engrenages, implosion, cendres, sang, plumes).
- La cinématique de mort du héros (kill cam) et la cinématique de mort des boss ne peuvent plus être passées en touchant l'écran ; le message « Toucher pour passer » n'y est plus affiché.
- Nouveau fichier RESTE_A_FAIRE.md : ce qui n'est pas fait, ce qui reste à vérifier et les limites connues.

## v17 — Sons et musique
- Nouveaux effets sonores réalistes (bruit filtré + graves synthétisés + réverbération) : coups d'épée légers et lourds, impacts sur monstres (petits/gros), dégâts reçus, mort des monstres, esquive, pas du héros, potion de soin, ouverture du coffre (grincement, déclic, carillon), niveau gagné, ouverture de porte.
- Énigmes : chaque rune a sa note (gamme musicale), son d'erreur, fanfare de réussite.
- Monstres : grognement avant l'attaque, éclair des lanceurs, élan des corps-à-corps.
- Boss : montée avant l'attaque, puis son propre impact selon l'attaque (onde, projectiles, charge, invocation), rugissement de changement de phase, mort en plusieurs temps.
- Kill cam : battements de cœur, impact grave avec sifflement aigu, le son devient étouffé puis revient.
- Ambiances par famille de donjon (vent et feuilles, eau et bulles, forge, voix spectrales, ronces, os, braises, vide) avec événements aléatoires.
- Musique : fondu à l'entrée d'une salle ; percussions et ostinato qui s'ajoutent quand des monstres sont présents.
- Clic discret sur les boutons de l'interface.
- Les anciens bips simples sont remplacés partout. Vérifié par mesure (niveaux, absence de saturation, aucune erreur) ; l'équilibre à l'oreille reste à valider sur téléphone.

## v16 — Refonte graphique du héros et des monstres (boss inchangés)
- Héros 2D redessiné : membres effilés avec dégradés et éclairage, armure (plastron, épaulière, genouillères, bottes), cape à plis et ourlet doré, capuche avec visage dans l'ombre et yeux lumineux, ceinture, bourse, fourreau, foulard. Les contours noirs épais sont remplacés par des contours fins.
- Armes redessinées (Épée, Dague, Hache, Lance) : lames avec dégradé métallique, gouttière et reflet, garde dorée, poignée cuir.
- Monstres : 8 familles (bête, créature des eaux, golem, spectre, plante épineuse, mort-vivant, diablotin, créature du vide), chacune en version corps-à-corps et lanceur de sorts, teintées selon le donjon (42 variantes), dessinées en 128 px avec volumes, éclairage et yeux lumineux. Affichés plus grands en jeu.
- Cinématiques : héros 3D refait (plastron, épaulières, bras blindés, cape en bandes dentelées, capuche, armes détaillées) ; monstres 3D pour chaque famille dans la kill cam ; caméra recadrée pour montrer le héros et le tueur ensemble.
- Mesure : les nouveaux modèles n'alourdissent pas les cinématiques (le décor reste le poste le plus coûteux).

## v15 — Kill cam et cadre d'énigme (version finale)
- Kill cam 3D : à la mort, une cinématique montre le tueur (boss, monstre au corps-à-corps, lanceur de sorts ou piège d'énigme) refaire l'attaque fatale (fente, salve de projectiles, onde de choc) ; impact, flash, secousse, le héros est projeté et s'effondre, la caméra tourne autour de lui, vignette rouge et message « Terrassé par … », puis la salle reprend. Touche l'écran pour passer.
- Cadre d'énigme : affiché en grand au centre pendant 5 secondes, puis il se déplace en glissant vers le coin supérieur droit en prenant une forme carrée (texte adapté), pour ne plus cacher le centre de la pièce.
- Non inclus dans cette version : bestiaire, succès, Timeline +, réglages de confort (non réalisés).

## v13 — Énigmes : consignes d'origine et moteur des 42 énigmes
- Intégration des 42 énigmes nommées (deux par donjon) de la version fournie : chaque énigme reprend son nom, sa consigne et sa règle de résolution d'origine (séquences croissantes/décroissantes/miroir, relais, extérieur vers centre, cadrans à cibles, sommes/produits, etc.), donc consigne et règle correspondent.
- Le nom et la consigne de l'énigme s'affichent dans le cadre en haut au centre de la pièce (avec la somme ou le produit cible quand il y en a un), à la place de l'ancien texte générique et du texte vertical près de la porte.
- Les 42 énigmes ont été construites et exécutées en test sans erreur ; leur résolvabilité complète n'a pas été vérifiée une par une.

## v12 — Lore, défilement de la timeline, cinématique de recommencement
- Lore complet : prologue (affiché au premier lancement), chronique de chacun des 21 lieux, 3 fragments de mémoire par donjon (un par coffre), histoire de chaque boss révélée à sa défaite, épitaphe affichée à sa mort, épilogue après le boss final.
- Nouveau bouton « Journal » sur la timeline : prologue, ères, chroniques, fragments trouvés (les autres restent masqués) et histoires des boss vaincus.
- Le cadre du coffre affiche désormais le fragment de mémoire (première ouverture) avec une durée de lecture adaptée.
- Timeline : défilement horizontal complet (glisser au doigt ou à la souris, molette, flèches ‹ ›, mini-carte cliquable avec curseur et repères d'avancement). En-tête corrigé en paysage (titre et niveau sur une ligne).
- Cinématique « Recommencer la timeline » : le temps se rembobine, les éclats de lumière se rassemblent en un fil, titre « La timeline recommence », puis retour à la timeline (touche pour passer).

## v11 — Animations des boss, coffre, consignes
- Boss : système d'animation refait de zéro, par ressorts (rebond naturel). Anticipation avant chaque attaque (se dresse ou s'accroupit selon le boss, vortex qui se resserre, étincelles qui convergent, télégraphes au sol pour anneau/éventail/charge), frappe avec écrasement ou fente, onde de choc et poussière, récupération.
- Boss : charge penchée dans le sens de la course avec images rémanentes et poussière ; rugissement de changement de phase avec ondes ; recul au coup reçu ; mort en désintégration (le corps se disloque de haut en bas, sombre et s'efface).
- Coffre : tremblement, ouverture du couvercle avec rebond, faisceau de lumière et rayons, orbe qui s'élève, étincelles ; le butin apparaît ligne par ligne.
- Le cadre du coffre disparaît maintenant dès qu'on quitte la salle.
- Consignes d'énigmes : explications complètes réécrites pour correspondre exactement au fonctionnement actuel de chacune des 9 mécaniques (le texte d'origine de la v9 n'a pas pu être repris : premier ZIP indisponible).

## v10.2 — Explication complète des énigmes, animations refaites
- Énigmes : un cadre en haut au centre affiche la consigne et l'explication complète de l'épreuve (les astuces d'énigme ne se superposent plus).
- Héros : nouvelle course (buste penché vers l'avant, double rebond, foulée plus ample, bras fléchis), repos avec transfert de poids et regard qui bouge, fente en avant sur chaque attaque (légère, combo, lourde) et sur l'esquive, recul au coup reçu, chute avec glissement à la mort.
- Monstres : repos plus vivant, déplacement par petits bonds avec écrasement à l'atterrissage, ombre qui rétrécit quand ils sautent.

## v10.1 — Optimisation et consigne des énigmes
- Performance : résolution du canvas plafonnée à ×1,5 (adaptée à l'écran), texture du sol et grain « cuits » une seule fois dans le décor au lieu d'être recalculés à chaque image, carte de lumière redessinée seulement sur la zone de chaque lumière (12 projectiles lumineux max), particules plafonnées, HUD rafraîchi 1 image sur 3, vignette CSS supprimée.
- Énigmes : la consigne reste en haut au centre de la pièce (comme avant).

## v10 — Corrections d'affichage et réalisme
- Fiche de donjon : mise en page compacte en paysage (les boutons Entrer/Fermer ne sortent plus de l'écran) ; boîtes de dialogue plus compactes.
- Suppression des scanlines, du halo chromatique et de la pulsation de teinte (moirés à l'écran) ; vignette douce conservée. Liseré jaune de l'aire de jeu retiré.
- Résolution du canvas adaptée à l'écran (×2 à ×2,5), jeu et cinématiques ; hauteur d'écran dynamique (barre du navigateur mobile).
- Boutons et joystick réduits en paysage ; le joystick s'adapte à sa taille.
- Éclairage dynamique par carte de lumière : lanterne du héros vacillante, torches, porte, ennemis, runes, projectiles, boss (rouge pendant l'attaque), coffre ouvert.
- Tri en profondeur du héros, des monstres, du boss et du coffre ; ombres douces à deux couches.
- Texture de sol procédurale propre à chaque donjon et léger grain de film.
- Mouvement du héros avec inertie (accélération/freinage), poussière en courant, héros agrandi d'environ 20 %.
- Non corrigé : bandes latérales sur écrans très larges ; cinématiques 3D sans éclairage dynamique.

## v9 — Fin du jeu, boss final ×20, héros 3D, icônes uniques, plein écran
- Cinématique de fin de jeu (3D, ~19 s) après la défaite du Premier et le Dernier : la chaîne du temps se reconstitue, texte narratif, titre « FIN ».
- Boss final ≈ 20× plus dur qu'un boss normal : points de vie ×8 (en plus du ×2,5 commun), dégâts ×2,5 (en plus du ×2), enchaînements plus rapides (×0,6) et double attaque à partir de la phase 2 (la seconde est annoncée à l'écran, toutes restent télégraphiées).
- Personnage principal modélisé en 3D dans toutes les cinématiques (entrée, boss, sortie, fin), avec les mêmes animations que le jeu (course, repos, victoire) et l'arme équipée.
- Chaque objet (arme, armure, relique) a maintenant sa propre image, unique : forme, détails et gemme varient selon l'objet ; motif du donjon en fond ; potions distinctes.
- Option « Plein écran » (timeline et réglages), avec verrouillage paysage quand le navigateur le permet.
- Le zip et index.html sont mis à jour à chaque version.

## v8 — Animations monstres/boss, boss 3D, vraie timeline, difficulté ×5
- Monstres : nouveaux états animés (apparition, attente, déplacement, préparation d'attaque, attaque, récupération, dégâts, mort avec dissolution). Les « fonceurs » reculent puis chargent, les lanceurs de sorts tirent en éventail après une charge visible.
- Boss : animations par type (arbre qui ondule, kraken aux tentacules, robes qui flottent, ailes qui battent, noyau qui pulse), télégraphe rouge avant chaque attaque (trait d'avertissement pour les charges), changement de phase (secousse, flash, projectiles effacés, invulnérabilité brève), réaction aux coups, effondrement à la mort.
- Cinématiques : les 21 boss sont maintenant de vrais modèles 3D (arbre, kraken, golem, robes, ailés, bêtes, noyaux du vide), avec leurs détails propres.
- Timeline : frise chronologique horizontale (défilement latéral), axe lumineux qui avance, 10 « ères » avec fourche à deux donjons, fissure rouge entre les ères verrouillées, nœud final « La fin du temps ».
- Difficulté ≈ ×5 pour monstres et boss : points de vie ×2,5 et dégâts ×2, boss plus rapides à enchaîner (délai ×0,75).
- Énigme des cadrans : les flèches doivent désormais être orientées « vers la porte » (la salle est en paysage).
- Ajout de ce journal.

## v7 — Paysage, nouveau héros, cinématiques 3D
- Jeu en mode paysage (porte à droite, départ à gauche) ; joystick et visée adaptés.
- Nouveau personnage principal dessiné en temps réel avec squelette 2D : repos (respiration), marche, course, esquive, attaques légère/combo/lourde, dégâts, mort, victoire, interaction, potion ; cape, foulard et cheveux animés.
- Les attaques touchent au bon moment de l'animation.
- Cinématiques 3D (moteur de rendu perspective) : entrée de donjon, introduction de chaque boss (mouvements de caméra différents), et cinématique de sortie du donjon.

## v6 — Décor, timeline, audio
- Décors thématiques par donjon, bannières, lumières, ombres, particules.
- Timeline à fiches (portrait de chaque boss), fiche de donjon.
- Audio : correction des grésillements (attaque douce des sons, limite de voix, réverbération allégée sur mobile, compresseur).

## v5 — Boss, puzzles, musique orchestrale
- 21 boss d'apparence différente ; 42 énigmes uniques (9 mécaniques) ; musique orchestrale à 12 instruments ; limites des murs respectées.

## v1 à v4
- Base du jeu : timeline à 21 nœuds, 5 salles par donjon, combats, coffres, inventaire, astuces automatiques et déblocage après 5 minutes, coffre du boss, effets de coups.


v7 — Ajout d’un post-traitement visuel cinématique : color grading, vignette, scanlines discrètes et halo animé. Overlay activé en jeu et masqué sur la timeline.
