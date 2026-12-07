# THE FRACTURED TIMELINE (version web mobile)
Ouvrir index.html (fichier autonome, tout est dedans). Les sources modulaires sont à plat à côté d'index.html, sans sous-dossiers (ouvrir index_modulaire.html ; python3 build.py régénère index.html). Il faut d abord EXTRAIRE le zip : ne pas ouvrir index.html depuis l aperçu du zip.
Le jeu détecte l'appareil. Téléphone/tablette : joystick (fixe en bas à gauche, il se place sous le doigt sur toute la moitié gauche), boutons Frappe au milieu avec Esquive au-dessus, Boule à gauche et E en diagonale dans le coin bas droit, ⚔️ Frappe (dégâts forts, gratuite), 💥 Boule (projectile à tête chercheuse sur le monstre le plus proche, 25 d'endurance), 💨 esquive, E interaction.
PC (joystick et boutons cachés) : W A S D ou flèches pour bouger, clic gauche = Frappe (épée), clic droit = Boule, Q ou Espace = esquive, E = interagir, H = soin, I = inventaire, Échap = pause.
Contenu : timeline 20 donjons en 10 paires + boss ultime à 4 phases ; 5 salles par donjon (monstres, puzzle, monstres, puzzle, boss) ; mort = la salle recommence ; sauvegarde JSON (localStorage + copie de secours).
Assets : emojis, dessin canvas et sons WebAudio générés (aucun fichier externe, aucune licence requise).
Limites : version condensée, non testée sur appareil réel ; pas de spritesheets ni de musiques composées.
Dessins : générés par code (silhouettes organiques, dégradés, lueurs), sans emoji. Assets externes optionnels : voir assets/LISEZ_MOI.txt.
v5 : inventaire (armes, armures, reliques, potions), astuces toutes les 30-45 s + déblocage après 5 min, coffre du boss, coups cinématiques, musique à plusieurs couches, 5 puzzles par donjon (105 configurations toutes différentes).
v6 : 21 boss d'apparence différente, murs respectés par les ennemis, 2 salles-énigmes uniques par donjon (42 puzzles, 9 mécaniques), musique orchestrale (cordes, harpe, flûte, hautbois, cor, cuivres, chœur, célesta, timbales, cymbales), ambiance cinématique (bannières, lumières, ombres, particules).


Effets visuels v7 : post-traitement cinématique activé pendant les donjons : color grading renforcé, vignette dynamique, scanlines très discrètes et halo chromatique animé. Les effets sont superposés au canvas sans bloquer les commandes tactiles ou clavier.

v10 : lumière dynamique, sol texturé, grain, inertie du héros, scanlines supprimées, fiches compactes en paysage, résolution adaptée à l'écran.
v11 : animations des boss et du coffre refaites, consignes d'énigmes complètes.
v12 : lore et journal, défilement horizontal de la timeline, cinématique de recommencement.
v13 : 42 énigmes avec consignes d'origine affichées en haut au centre.
v15 (finale) : kill cam 3D à la mort, cadre d'énigme qui se range en carré dans le coin.
v16 : héros et monstres redessinés (2D et 3D), boss inchangés.
v17 : sons réalistes, ambiances par donjon, musique réactive.
v18 : mort cinématique des boss, kill cam non passable. Voir RESTE_A_FAIRE.md.
v19 : mort des boss améliorée, consignes d'énigmes alignées sur les vraies règles.
v20 : décoration refaite pour chacun des 21 donjons (sol, murs, accessoires, torches, particules, décor 3D des cinématiques). Nouveau fichier js/decor.js.
v21 : ennemis spéciaux (chargeur, téléporteur, soigneur, protecteur).
v22 : combat refondu (Frappe forte + Boule automatique à l'endurance).
v23 : points de reprise invisibles dans chaque donjon.
v24 : potions restaurées quand on meurt contre un boss.
v25 : bouton « Équiper le meilleur » dans l'inventaire, cinématiques d'arrivée et de mort uniques pour chacun des 21 boss (nouveau fichier bosscin.js), commandes PC / téléphone détectées automatiquement, fichiers à plat, evaluation.html (% de finition).
v25.1 : le son s'arrête quand on sort du jeu et reprend au retour.
v26 : image plus nette et halo lumineux (postfx.js), nouvelle disposition des commandes tactiles.
v27 : 34 succès (bouton « Succès » dans la timeline et le menu pause, bannière à chaque déblocage, nouveau fichier succes.js).
v28 : boutique dans la timeline (63 objets, prix élevés), nouvelle salle « La place du marché » avant chaque boss (3 objets à 50-75 %), argent gagné en jouant, correction de l'inventaire, du zoom et de la musique sur iPhone (nouveau fichier shop.js). Chaque donjon compte maintenant 6 salles : le boss est en salle 6.
v29 : 63 armes exclusives à la boutique et aux marchés (nouveau fichier weapons.js), plus fortes que toutes les armes de coffre ; les coffres ne changent pas.
v30 : réductions du marché de 50 à 75 %, menu burger ☰ (timeline et en jeu), bouton Réglages réparé.
v31 : un objet gratuit (au hasard) par timeline parmi les 63 places des marchés.
v32 : réductions du marché de 50 à 90 %.
v33 : confirmation d'achat, boutons de combat plus grands et espacés, réductions du marché de 75 à moins de 90 %.
v34 : le héros inflige 5 fois moins de dégâts aux boss ; la boule fait le quart des dégâts de l'épée (réglages BOSS_TAKE et ORB_RATIO au début de game.js).
