# Journal des changements — The Fractured Timeline

(Mis à jour à chaque modification : la version la plus récente est en haut.)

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
