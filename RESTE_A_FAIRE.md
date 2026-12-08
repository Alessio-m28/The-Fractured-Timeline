# The Fractured Timeline — Ce qu'il reste à faire

État : v91. Ce fichier liste honnêtement ce qui n'est PAS fait ou PAS vérifié.

## Dash et boucle de jeu (v91)
- **Corrigé** : le dash ne fige plus la partie (liste d'effets `G.rf` absente au premier dash). Vérifié par 40 dashs dans 4 donjons, avec un passage dans la salle de boss de chacun ; pas sur un vrai téléphone.
- **Filet** : la boucle d'images survit maintenant à une exception et l'affiche ; si la préparation d'une salle échoue, le jeu revient à la timeline au lieu de montrer un écran mort. Conséquence : une erreur de logique peut laisser la partie dans un état bizarre sans la figer ; si un bandeau d'erreur apparaît en jeu, noter le message (la ligne n'est plus affichée), c'est un vrai bug à corriger — le bandeau n'est plus un simple gel.
- **Pas corrigé** : un panneau (inventaire, marché, sauvegarde, pause) dont la construction lèverait une exception peut laisser le jeu en pause avec un panneau à moitié rempli. Aucun cas observé, mais c'est la même famille de blocage que le dash : à traiter si ça arrive.

## Zones de touche des boss (v90)
- **Vérification partielle** : le dessin recentré et la zone mesurée ont été regardés à l'œil sur 4 des 21 boss (donjons 1, 7, 11 et 21) ; les 17 autres sont couverts par la mesure mais pas par une capture.
- **Équilibrage non rejoué** : le héros touche maintenant le boss dès que la lame atteint le dessin, donc d'un peu plus loin qu'avant (~140 px du centre au lieu de ~98), et le contact du boss commence au bord du corps (~65-75 px au lieu de 46). Les combats de boss n'ont pas été refaits à la main après ce changement ; à sentir en vrai et à ajuster si les boss deviennent trop faciles ou trop punitifs.
- **Coût** : la mesure du corps dessiné prend ~35 ms sur la VM, une seule fois par donjon (mise en cache). Sur un téléphone lent, cela peut faire une micro-saccade à l'entrée de la salle du boss.

## 0 bis. Bestiaire (v74) — ce qui reste ouvert
- **Anciennes sauvegardes** : les monstres ne sont comptés qu'à partir de la v74 ; un joueur qui avait déjà tout tué ouvre un bestiaire de monstres à zéro (les boss, eux, sont rattrapés).
- **Pas de compteur de victoires par donjon** : un Fonceur tué dans la Forêt et un Fonceur tué dans le Néant comptent ensemble, alors que leur apparence change selon le donjon.
- **Pas de tri ni de filtre** : l'ordre est fixe (monstres, puis les vingt et un donjons, puis le Gardien de la Chambre).

## 0. Fins alternatives et cinématiques (v73) — ce qui reste ouvert
- **Rythme** : deux transitions de phase par boss (trois pour le final) coupent le combat 3,2 s (5 s). Elles ne sont **plus sautables** (v81, à la demande) : un joueur qui enchaîne les phases d'un boss les verra trois fois de suite, sans échappatoire.
- **Probabilités** : 22 % par boss de fin d'ère et 35 % au boss final, +4 % par occasion manquée. Réglées au jugé : à ajuster si les fins sortent trop souvent (ou pas assez) sur de vraies parties longues.
- **Fragments temporels** : l'événement qui les donne est tiré par le hash du donjon, si bien qu'une timeline n'en contient que deux ou trois. Les conditions des fins 1 et 7 sont calées là-dessus (1 fragment, puis 1 fragment + 2 chambres secrètes) et non sur un total inatteignable.
- **Déclenchement** : une fin alternative peut couper une partie au 2e, 4e… 20e donjon. La progression du donjon est conservée et la timeline se rouvre, mais le joueur perd le fil de sa partie en cours (c'est le principe de la fin, il faut le savoir).
- **Contenu** : les dix cinématiques utilisent les primitives 3D du jeu (pas de nouvelles images). Les scènes sont volontairement sobres côté décor : ce sont des tableaux symboliques, pas des niveaux joués.
- **Galerie** : pas de défilement animé ni de tri (ordre fixe des dix fins) ; les indices sont textuels.
- **Pas testé sur un vrai téléphone** : lisibilité des miniatures et des textes des fins vérifiée en capture seulement.
- **Code secret `jojo`** : il saute à la fin du jeu et passe donc aussi par le tirage ; il peut déclencher une fin alternative, ce n'est pas réservé à la fin principale.

## 0 bis. Optimisation (v72) — ce qui reste ouvert
- Le bloom reste la passe la plus coûteuse en haute résolution ; il n'est coupé qu'en mode allégé automatique.
- **1080p (v75)** : le coût par image à 1728 × 1080 n'a été mesuré que sur la VM de test sans GPU (139 ms contre 20 ms en 640 × 400) ; sur un vrai appareil, le navigateur accélère le canvas et le repli automatique doit suffire, mais la fluidité reste à confirmer sur un téléphone et sur un vieux PC.
- Le décor est peint en 1280 × 800 : sur un écran plus grand que 1280 de large il reste un léger agrandissement (les monstres et le boss, eux, sont à 256/480 px).
- Les sprites ne sont pas régénérés quand la fenêtre change de taille : ils sont peints une fois pour toutes à 2× (monstres) et 3× (boss), pas à la résolution exacte de l'écran.
- **Couleurs (v86)** : la palette est unifiée par la lumière (chaude) et les ombres (teintées donjon), mais il n'y a pas de véritable trait de contour dessiné : les silhouettes restent des bords de polygones. Un trait d'encre propre demanderait un passage dédié (masque de silhouette) hors du rendu logiciel actuel.
- **Rendu 3D (v85)** : les dégradés par facette donnent des surfaces lisses mais restent du remplissage plat par quad : pas de vrai Gouraud par triangle, et les objets droits (caisses, arches, socles) restent anguleux par nature. Le relief du boss reste une grille (104-132 cellules) : en très gros plan, la trame se devine encore.
- **Coût (v85)** : ~63-85 ms par image pour la scène de boss en 1000 × 625 sur la VM sans GPU (contre 58 ms en v84) ; sur un appareil sans accélération graphique, baisser la qualité serait nécessaire (pas de réglage dédié aux cinématiques).
- **Rendu 3D (v84)** : le relief du boss reste une grille de cellules : de très près (mort du boss), la mosaïque se devine encore — un maillage triangulé avec normales par sommet et texture réelle serait nécessaire pour du AAA. Les primitives sont plus fines (jusqu'à 24 pans) mais restent facettées.
- **Rendu 3D (v83)** : le relief reste un relief (une seule vue, celle du dessin) ; la découpe des parois qui remplissent l'écran est un contournement — une vraie occlusion (le mur caché disparaît sans laisser de trou) demanderait un test de visibilité par objet. Les reliefs à 120/144 cellules coûtent ~49 ms par image en 1000 × 625 sur la VM sans GPU.
- **Boss des cinématiques (v79)** : c'est le dessin du jeu converti en relief 3D (grille 96 × 96 + hauteur). De très près, le contour montre des marches d'escalier d'une cellule (≈ 1 % de la hauteur du boss) et le dos est le même relief vu de l'autre côté — un vrai modèle plein serait nécessaire pour un rendu dos/face complet.
- **Héros et kill cam (v80)** : le héros est un assemblage de volumes articulés, pas un maillage sculpté — les doigts ne se referment pas sur la garde et la cape reste cinq lames plutôt qu'un tissu simulé. La kill cam est un relief du sprite : elle hérite des mêmes limites que le boss (contour en marches d'une cellule, une seule vue — celle du dessin — donc le monstre se présente de profil face au héros).
- L'éclairage du relief est pré-calculé par facette (le boss reste lumineux comme son sprite) : la lumière ne tourne donc pas avec la caméra comme sur les autres modèles.
- Les seuils de qualité (20 ms / 90 images) sont réglés au jugé sur le navigateur de développement ; à ajuster après mesure sur un vrai téléphone.
- Pas de réglage manuel de la qualité dans le menu (uniquement automatique), ni de choix « haute qualité forcée ».
- Les sauvegardes sont groupées sur 140 ms : une fermeture brutale du processus (sans `pagehide` ni `visibilitychange`) peut perdre la dernière fraction de seconde.

## 0. Exploration (v71) — ce qui reste ouvert
- Les événements aléatoires sont limités à un par donjon ; aucun event ne se déclenche dans la salle du boss.
- La faille temporelle n'existe que dans certains donjons (choisis par hash) ; les autres n'en ont pas.
- Le Veilleur n'apparaît qu'à partir du 4e donjon et une seule fois par sauvegarde ; après son choix, la salle de repos n'a plus de PNJ.
- Pas de vrai téléphone testé pour cette version : contrôles tactiles et lisibilité des nouveaux panneaux vérifiés seulement au clavier/souris et en capture.

## 1. Demandé mais pas réalisé
- ~~**Bestiaire** : fiche de chaque monstre et boss rencontré, nombre de victoires.~~ Fait (v74).
- **Succès** : liste de succès avec notification à l'obtention.
- ~~**Timeline +** (nouvelle partie plus difficile) avec **fin alternative**~~ : fait (Timeline + depuis la v62, et dix fins alternatives en v73).
- ~~**Réglages de confort** : taille des boutons, sensibilité du joystick, vibrations, qualité graphique, daltonisme.~~ Fait (v87). Reste ouvert : les vibrations n'ont pas été essayées sur un vrai téléphone ; le daltonisme est une matrice de daltonisation approximative (pas un profil mesuré par personne) ; la taille des commandes ne change pas celle du bouton de soin `H` ni du menu burger ; la sensibilité ne s'applique pas au clavier/souris.
- ~~**Export / import de sauvegarde**~~ : fait (v82, Réglages → Système → Sauvegarde). Reste ouvert : pas d'import direct depuis un fichier choisi (il faut coller son contenu), et pas de sauvegarde automatique dans le nuage.
- ~~**Tutoriel** au premier lancement (frappe, esquive, boule, porte, énigme, coffre).~~ Fait (v92 : six étapes non modales, validées par l'action, sautables et rejouables depuis Réglages → Système). Reste ouvert : pas encore joué sur un vrai téléphone.

## 2. PWA (application installable) — rien n'est fait
À créer : `manifest.webmanifest`, `sw.js` (service worker), icônes (192, 512, maskable, 180 iPhone).
À ajouter au code : balises dans `index.html`, message « tourne ton téléphone » en portrait, pause automatique quand l'application passe en arrière-plan (jeu et son), CSS contre le « tirer pour rafraîchir ».
Hors code : hébergement HTTPS (un service worker ne fonctionne pas en ouvrant le fichier directement), tests sur vrais Android et iPhone, mode avion.
Point d'attention : le dossier `assets/` n'est pas fourni ; le cache hors ligne ne doit lister que des fichiers existants.

## 3. Améliorations possibles
- ~~**Effets de combat** : étincelles d'impact, traînée d'épée, éclats à la mort des monstres.~~ Fait (v89). Reste ouvert : la traînée ne change que de couleur selon l'arme (même forme pour toutes), pas de marque au sol ni d'effet propre à chaque type d'arme, et les cris des monstres ne sont pas retravaillés.
- **Variété d'ennemis** : chargeur, téléporteur, soigneur et protecteur sont faits (v21). Idées restantes : invocateur, kamikaze, tireur d'élite, ennemi qui se divise ; ennemis spéciaux dans les invocations de boss ; sprites propres à chaque type (ils réutilisent ceux du corps-à-corps et du lanceur, distingués par l'aura et l'icône).
- ~~**Progression** : arbre de talents~~ : fait en partie (v88, six talents passifs à cinq rangs). Reste ouvert : pas de compétences actives à lancer, pas de respec (un point placé ne se reprend pas), pas d'arbre à embranchements (les six voies sont indépendantes), et l'équilibrage n'a pas été joué sur une partie longue — les valeurs ont été mesurées mais pas éprouvées sur 20 donjons.
- **Interface** : boutons, barre de vie et menus à harmoniser avec une charte visuelle.
- **Sons** : voix des boss, musiques d'ambiance supplémentaires.
- **Réglage des commandes PC** : touches non configurables (W A S D, Q/Espace, E fixes) ; pas de manette.
- **Images externes** : le jeu sait charger des images depuis `assets/` ; aucune n'est fournie. Elles pourraient remplacer les dessins générés par le code.
- **Autres langues** : tous les textes sont en français dans le code.

## 3 bis. Énigmes : règles identiques sous des noms différents
Plusieurs énigmes ont exactement la même règle (seuls le nom et les nombres changent). À rendre vraiment distinctes si tu le souhaites :
- « L'Écho des anciens », « Le Sablier inversé », « Le Reflet sans visage » et « La Mémoire du temps » : reproduire la séquence montrée. Les modes « décroissant » et « miroir » n'inversent pas réellement l'ordre, et le mode « adaptatif » ne change pas la séquence après une erreur.
- « Les Gouttes suspendues » et « L'Horloge des âmes » ; « Les Lances du zénith » et « Le Dernier battement » ; « Les Rouages solidaires », « Les Roues funéraires » et « L'Origine alignée » ; « Le Chemin des dalles » et « Le Cœur de la timeline ».

## 4. À vérifier (non testé)
- **Effets de combat (v89)** : traînée d'épée, critiques et éclats de mort vérifiés par mesure et en capture sur ordinateur ; non testés sur un vrai téléphone (densité de particules, lisibilité des éclats, vibrations).
- **Aucun test sur vrai téléphone** : fluidité, mémoire, rendu, sons (équilibre à l'oreille).
- **Équilibrage** : les 21 boss, le rythme de l'équipement et la difficulté n'ont pas été joués de bout en bout.
- **Énigmes** : les 42 sont résolubles (vérifié par simulation) et leurs consignes décrivent leur vraie règle. Non testé à la main sur téléphone (déplacements, frappes).
- **Cinématiques d'arrivée et de mort des boss (v25)** : jouées en entier pour les 21 boss sans erreur et toutes différentes ; le rendu a été regardé sur planches d'images pour une partie des boss seulement (cadrage, lisibilité du texte, intensité des flashs à juger à l'œil sur téléphone).
- **Segmentation des personnages (v68)** : faite pour les 20 boss restants et les 8 familles de monstres (pièces articulées avec pivots et ressorts), en plus du boss 0 de la v67. Non vérifiée image par image pour chaque boss dans toutes ses phases en combat réel, ni sur un vrai téléphone.
- **Animations (v70)** : cinématiques et impacts des armes secrètes, nombres de dégâts, traînée d'épée, esquive, level-up et dégâts reçus retravaillés. Restent les animations d'ouverture de coffre, de porte et de changement de phase des boss, non touchées. À vérifier sur un vrai téléphone : les effets durent moins d'une seconde et empilent beaucoup de particules.
- **Armes secrètes (v69)** : les 5 armes à 100 000 pièces, leurs compétences et leur sauvegarde sont faites. À équilibrer en jouant (les compétences font 30 à 40 % de la vie d'un boss par lancer, avec 14 à 26 s de recharge) et à vérifier sur un vrai téléphone : le gel du temps et l'onde de choc dessinent beaucoup de particules pendant une seconde.
- **Commandes PC (v25)** : clavier et souris testés par simulation (déplacements, esquive Q/Espace, clic gauche/droit) ; pas essayé avec une vraie souris ni un vrai clavier AZERTY.

## 5. Limites connues
- Décors (v20) : vus en images sur ordinateur, jamais sur un vrai téléphone ; les accessoires muraux sont petits (bande de 44 px) pour ne pas gêner le jeu. Les murs ne changent pas d'une salle à l'autre à l'intérieur d'un même donjon (5 salles identiques côté décor).
- Kill cam : si un projectile n'a pas d'étiquette de source, elle suppose qu'il vient du boss quand il est vivant, sinon d'un lanceur : le tueur montré peut être le mauvais dans de rares cas.
- Les graphismes sont dessinés par le code (vectoriel) : riches, mais ni photoréalistes ni dessinés à la main.
- Le décor des cinématiques 3D reste le poste le plus coûteux en performances.

## 6. Déjà fait (pour mémoire)
Ennemis spéciaux (v21), décors uniques des 21 donjons (v20), lore, journal, 42 énigmes avec consignes d'origine, kill cam et cinématique de mort des boss non passables, cinématique de recommencement, défilement horizontal de la timeline, animations des boss, coffre animé, héros et monstres redessinés (2D et 3D), sons et musique réactive.
- **Graphismes et commandes tactiles (v26)** : à valider sur un vrai téléphone (fluidité avec la netteté maximale, confort du pouce, taille des boutons) ; pas de réglage de la position des boutons ni de la netteté dans les options.
- **Succès (v27)** : faits (34). À valider en jouant : difficulté des plus longs (niveau 20, 1000 ennemis, 42 énigmes) ; pas de récompenses liées aux succès, pas de succès secrets.
- **Boutique et marché (v28)** : l'économie (prix, gains) est calculée par simulation mais pas jouée à la main ; à régler en jouant (30 000 pièces pour l'objet ultime, ~33 000 de revenu sur une partie complète). Pas de vente d'objets, pas de monnaie visible sur les ennemis (le gain se lit en haut à gauche).
- **Musique iPhone et zoom (v28)** : corrections non vérifiées sur un vrai iPhone.
- **Armes de la boutique (v29)** : toutes plus fortes que les armes de coffre, donc le jeu devient nettement plus facile dès qu'on en achète une (à partir de 1 700 pièces) ; équilibrage des ennemis et des prix à régler en jouant. Les armures et reliques de la boutique n'ont pas de version exclusive (seulement les armes).
- **Difficulté des boss (v34)** : dégâts du héros ÷5 contre les boss, boule au quart de l'épée ; durée des combats (surtout le boss final, ~960 coups avec l'arme de départ) non jouée à la main, récompenses des boss inchangées.
