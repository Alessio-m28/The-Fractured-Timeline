# Guide artistique — The Fractured Timeline

Document de référence : tout nouvel asset, décor, personnage ou écran doit le respecter.

## 1. Identité
Dark fantasy cinématographique, sobre et mélancolique. Un monde ancien dont le temps s'est brisé : architecture médiévale usée, vestiges de civilisations plus vieilles, magie rare et dangereuse. Jamais de fantasy « bonbon » : couleurs saturées uniquement pour la magie et les sources de lumière, le reste est sombre et sale. Références d'ambiance (sans copie) : Dark Souls III, Elden Ring, Lies of P, Final Fantasy XVI, Diablo IV.

## 2. Palette
- Base commune : fer noir #0c0a10 / #17131f / #241d2e, or terni #7a6030 / #c9a85a / #f0d98c, encre claire #e9dcc0, sang #9c1c1c.
- Chaque donjon garde sa palette de 4 couleurs (tableau `DKN[d].p` dans decor.js : ombre, ton moyen, lumière, accent). L'étalonnage de render.js en dérive automatiquement les ombres, les hautes lumières et le brouillard.
- Règle : 60 % tons sombres désaturés, 30 % tons moyens, 10 % lumières et accents.

## 3. Éclairage (render.js)
- Lumière principale chaude venant des torches ; lumière d'ambiance froide teintée par le donjon.
- Occlusion ambiante pré-calculée dans les coins et au pied des murs.
- Rayons volumétriques : un faisceau vacillant par torche, un depuis la porte (rouge fermée, or ouverte).
- Brouillard au sol sur deux couches glissant en sens inverse, teinté par la palette.
- Post-traitement : courbe de contraste en S, ombres teintées, lumière de couleur au centre, vignette, grain, bloom existant. Rien n'est ajouté « pour faire joli » : la lisibilité du combat passe avant.

## 4. Matériaux et textures
Pierre taillée et usée, bois sombre cerclé de fer, métal terni (acier bleuté, bronze, or vieilli), tissu épais, cuir. Toute surface porte une trace d'usure (fissure, mousse, rouille, suie, humidité selon le donjon).

## 5. Personnages
Silhouette lisible d'abord. Héros : cape sombre, armure de plates sobre, lueur bleue de l'épée. Ennemis : un archétype par famille (corps-à-corps, lanceur, chargeur, téléporteur, soigneur, protecteur), reconnaissable à la silhouette et à la couleur des yeux. Boss : silhouette propre à chaque boss (arbre, kraken, golem, robe, bête, ailé, vide), jamais deux fois la même.

## 6. Armes
Une silhouette par type (épée, katana, rapière, hache, marteau, lance, trident, hallebarde…), reconnaissable en noir sur blanc. Rareté = gravures et lueur, pas simple changement de teinte.

## 7. Interface
Panneaux en fer noir, liseré or terni, coins d'angle, texte en petites capitales à interlettrage large (police serif système). Barres : vie rouge sang, endurance bleu acier, boss rouge-rose. Boutons de combat en médaillons de fer. Aucun bouton HTML par défaut.

## 8. État d'avancement de la refonte
| Phase | Contenu | État |
|---|---|---|
| 1 | Guide artistique, moteur de rendu (AO, rayons, brouillard, étalonnage), habillage de l'interface | FAIT (v40) |
| 2 | Redessin des décors un donjon à la fois (21), fond + props | FAIT en grande partie (v43 à v46, v65) : accessoires de mur, relief des sols, éléments posés au sol de 9 univers, ombres de murs pour les 21 donjons ; torches et particules pas redessinées |
| 3 | Redessin du héros et des ennemis (sprites, armures, visages) | FAIT (v60, v62) : 8 corps corps-à-corps et 8 lanceurs de sorts redessinés, tenues par donjon (v47), armure du héros (v42) ; héros : détails d'équipement ajoutés (v63), silhouette de base inchangée |
| 4 | Redessin des 21 boss | FAIT (v61) : 21 boss redessinés en entier |
| 5 | Armes, armures, objets, icônes d'inventaire et de compétences | FAIT en grande partie : cadres des icônes (v49), 13 armes (v56, v57), armures, reliques, potions (v58), coffres et portes (v59) ; objets d'énigmes (v66) ; pas de compétences dans le jeu |
| 6 | Animations, effets de combat, particules | FAIT en grande partie (boss : 1 segmenté sur 21, v67) : traînée d'épée, étincelles, impacts, mort d'ennemi (v50), esquive et mort du héros (v53), animations par famille d'ennemis (v54), ambiance animée des boss (v55) ; animations d'environnement à refaire |
| 7 | Menus restants (inventaire, boutique, journal, écran de chargement) au même habillage | FAIT en grande partie : réglages, pause, succès, boutique, journal, inventaire (v51), écran de chargement (v52) ; fond animé de la timeline (v64) ; compétences : il n'y en a pas dans le jeu |
