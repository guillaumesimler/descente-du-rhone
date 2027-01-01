# La Descente du Rhône

Jeu de révision pour Elena (CM1) et Sarah (CM2) : l'Arve puis le Rhône en mono-kayak, de Sallanches à Bollène. Après l'arrivée, trois rivières : le Gardon, l'Ardèche, le Verdon.
En ligne : https://guillaumesimler.github.io/descente-du-rhone/

Site statique, sans build, sans compte, sans serveur. La partie reste sur l'appareil.

## Les fichiers

| Fichier | Contenu |
|---|---|
| `index.html`, `style.css` | la page et les styles |
| `jeu.js` | les règles, sans affichage ; les nombres des trois rivières sont dans `RIVERS` |
| `app.js` | les écrans |
| `textes.js`, `dessins.js` | l'histoire, les dessins SVG |
| `contenu.json` | les questions des trois arrêts et des veillées, et les 13 mots nouveaux : la seule copie |
| `mots.js`, `audio/` | mots, portes et verbes repris de Pirouette, et les enregistrements |
| `tests.html` | la vérification |
| `review.html` | toutes les questions à relire |
| `tools/make_audio.py` | fabrique les enregistrements manquants |
| `STORY.md` | l'histoire, les règles, ce qui ne change jamais |
| `specs/` | les commandes : le Rhône, puis les trois rivières |

## Tester

Le jeu lit `contenu.json` : il faut un petit serveur, pas un double-clic sur le fichier.

```
py -m http.server 8791 --bind 127.0.0.1
```

Puis ouvrir `http://127.0.0.1:8791/tests.html`. La page doit afficher « 0 problème ». Elle joue une partie complète pour chaque profil sur une fausse sauvegarde : la vraie n'est jamais touchée.

## Corriger une question

Dans `contenu.json` : `q` la question, `a` la bonne réponse, `o` les trois fausses, `e` l'explication. Garder l'`id`. Relire dans `review.html`, puis relancer les tests. `tests.html` vérifie aussi que `contenu.json` n'a pas changé sans le vouloir : après une correction voulue, y copier la nouvelle empreinte que le test affiche.

## Ajouter un mot

L'ajouter dans `contenu.json` (`words`). Si un autre mot se prononce presque pareil, ajouter `clue`, un indice affiché à l'écran (voir « archer » et « archet »). Puis :

```
pip install edge-tts
py tools/make_audio.py
```

Sans enregistrement, la voix de l'appareil lit le mot.

## Publier

1. `tests.html` affiche « 0 problème ».
2. Augmenter `?v=` sur les six lignes de `index.html`.
3. Pousser sur `main`. GitHub Pages publie en une minute ou deux ; un appareil peut garder l'ancienne version une dizaine de minutes.
4. Ouvrir la page en ligne : elle se charge, un son se joue, une question se répond.
