# CHRONOS – Le Grand Voyageur du Temps

Jeu d'aventure 3D à la première personne, jouable dans le navigateur (Three.js, aucun serveur, aucun build).

## Lancer
- En ligne : GitHub Pages du dépôt.
- En local : servir le dossier avec n'importe quel serveur statique (les modules ES ne se chargent pas en `file://` sans l'option `--allow-file-access-from-files` de Chrome).

## Contenu de cette version
1. **La base temporelle** (hub) : hall de la machine, bibliothèque (4 livres lisibles), archives (3 dossiers), salle de contrôle (HÉLIA, tableau des missions), laboratoire (analyseur d'objets), galerie des objets récupérés, zone de préparation, terrasse d'observation.
2. **Machine à voyager** : console → chronologie → séquence d'activation (anneaux, portail, écrans, distorsion) → arrivée.
3. **Égypte antique (≈ -1250, Ramsès II)** : village du Nil, marché, ponton, maisons accessibles, temple d'Horus (porte à anneaux, cour des gardiens de pierre, salle hypostyle, sanctuaire), tombeau d'Anubis. 10 missions + 1 mission secrète, 8 personnages parlants, énigmes en 3D, anomalies temporelles, conclusion et retour à la base.
4. Les autres époques de la chronologie sont **verrouillées** (non encore développées).

## Commandes
ZQSD/WASD, souris, E interagir, Maj courir, Ctrl marcher lentement, Espace sauter, I inventaire, J journal, M carte, F lampe, Échap pause. Tactile : joystick + boutons.

## Architecture
- `js/main.js` rendu, joueur, collisions, interactions, dialogues, voyage, sauvegarde
- `js/world.js` base des mondes (matériaux, colliders, portes) · `js/lab.js` · `js/egypt.js`
- `js/story.js` objets, missions, dialogues · `js/ui.js` interface · `js/npc.js` personnages animés
- `js/tex.js` textures et hiéroglyphes procéduraux · `js/audio.js` ambiances/effets WebAudio
- `js/test.js` scénarios de test automatisés (`index.html?test=1`)

https://chloeplanas34-creator.github.io/chronos/
