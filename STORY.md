# L'histoire et les règles

À lire avant de changer quoi que ce soit.

## L'histoire

Il neige, les remontées sont fermées. Les deux filles descendent chez Grand-Père et Grand-Mère en mono-kayak : l'Arve de Sallanches à Genève, puis le Rhône jusqu'à Bollène. Le fleuve mélange les époques.

- **Elena** pagaie avec Pirouette, la Lanex. Son compagnon à acheter est un castor.
- **Sarah** pagaie avec Vesper, la Loup-resqueur. Son compagnon à acheter est une loutre.

| Pas | Lieu | Ce qui s'y passe |
|---|---|---|
| 1, 2 | Sallanches, Cluses, Genève | deux étapes sur l'Arve |
| G | Genève, 1602 | le garde de l'Escalade : le Moyen Âge |
| 3, 4 | Genève, Génissiat, Lyon | les gorges, la Mâchecroute |
| L | Lyon | le Routeur : l'Internet |
| 5 | Lyon, Valence | le Mistral |
| V | Valence | le marchand-astronome venu de l'autre Valence, en 1150 |
| 6 | Valence, Bollène | la grande écluse, le Drac de Mondragon |
| A | Bollène, Uchaux | l'arrivée, puis le journal de voyage |

## Les étapes de rivière

- Toujours 12 questions : 4 de calcul, 4 de grammaire, 4 d'orthographe, jamais trois du même genre de suite.
- Temps : calcul 8 s, grammaire au choix 12 s, grammaire écrite 25 s, orthographe 25 s. Pour Sarah : 15 s au lieu de 8 et 12, 30 s au lieu de 25.
- Une erreur ou le temps écoulé : le mono-kayak chavire. La réponse et sa règle s'affichent, puis l'esquimautage : elle redonne la réponse elle-même, sans chrono, sans autre pénalité.
- Réponse tapée : le mot seul, un morceau de la phrase qui le contient (« je fais ») ou la phrase entière sont acceptés.
- Trois chavirages permis. Au quatrième, l'étape recommence au bivouac, c'est-à-dire au début de cette étape, jamais plus loin.
- Quitter ne fait rien gagner et rien perdre : même question, même nombre de chavirages, chrono neuf.
- En calcul et en orthographe, une réponse dans la première moitié du temps donne un élan. Jamais en grammaire : on y prend le temps de lire. Six élans dans une étape donnent une pagaie d'or, même si l'étape est perdue.
- Jusqu'à 3 questions sur 12 viennent des ratés du profil. Un raté réussi deux jours différents sort de la liste.

| Étape | Calcul | Grammaire | Orthographe |
|---|---|---|---|
| 1 | tables | portes, 2 choix | mots ★ |
| 2 | tables | portes, les six formes | mots ★ |
| 3, 4 | divisions exactes | verbes au présent, au choix | mots ★★ |
| 5 | `7 × ? = 56` et `56 ÷ ? = 7` | portes, à écrire | ★★ et ★★★, dont au moins 2 mots nouveaux |
| 6 | une de chaque forme | verbes, à écrire | comme l'étape 5 |

## Les arrêts

- 8 questions, 20 secondes chacune, tirées par leçon (`draw` dans `contenu.json`).
- **Une question ratée revient toujours** avant de repartir, aux trois arrêts, même avec 6 bonnes réponses ou plus : sans chrono, sans galet, jusqu'à ce qu'elle soit juste. Le résultat de l'épreuve ne change pas. Sur la leçon, « J'ai compris » répond après 4 secondes.
- **Genève et Lyon** : 6 sur 8 pour passer. En dessous, la reprise se fait pendant un détour, puis la route s'ouvre. Elle ne repasse pas l'épreuve. Ensuite, la fourche : se tromper de bras ne coûte rien.
- **Valence** laisse passer tout le monde. Avec 6 pièces d'astrolabe ou plus, un chavirage de plus est permis à l'étape 6. Le meilleur score compte et l'arrêt peut se rejouer.

## Les galets et le Ponton aux Trésors

- Calcul 1, grammaire 2, orthographe 3, élan +1. Une question de détour ou d'esquimautage ne rapporte rien ; un ancien raté qui revient dans une étape rapporte comme une question normale.
- Étape gagnée : tout, plus 15 une fois par jour et par étape. Étape perdue : la moitié. En pause : rien n'est versé, rien n'est perdu.
- Arrêt : 2 par bonne réponse, plus 10 dès 6 sur 8, une fois par jour et par arrêt.
- Douze trésors par fille. Ils changent seulement l'apparence. Trois demandent aussi un exploit.

## La sauvegarde

- Une seule clé : `descente-rhone.v1` dans le `localStorage`, avec un profil par fille.
- Tous les jeux de `guillaumesimler.github.io` partagent ce `localStorage`. **Ne jamais écrire dans une autre clé, ne jamais appeler `localStorage.clear()`.**
- `pirouette.v1` est lue une seule fois, à la création du profil d'Elena, pour reprendre sa liste de ratés. Elle n'est jamais modifiée.
- Chaque nouveau champ d'un profil reçoit une valeur par défaut dans `PROFILE` (`jeu.js`), pour que les anciennes parties s'ouvrent encore.

## Ce qui ne change jamais

1. Le nom de la clé, et les `id` des questions, des mots et des trésors : les parties en dépendent.
2. Les règles du chavirage, de la reprise et les nombres ci-dessus. On ne les ajuste pas.
3. Aucun trésor n'aide à jouer. Pas d'argent réel, pas de récompense réelle promise.
4. Aucune comparaison entre les filles. L'une ne voit jamais les résultats de l'autre, sauf dans l'espace parents.
5. Pas de note ni de pourcentage hors de l'espace parents.
6. À Valence : aucune image du Prophète, aucune caricature du marchand, les croyances dites comme des croyances, pas de questions ajoutées sur des batailles.
7. Aucune donnée ne quitte l'appareil sans le geste d'un parent.
8. Le dépôt est public : des prénoms et des classes, jamais un résultat, un score ou une erreur d'enfant, ni dans le code, ni dans les tests, ni dans les messages de commit.
9. Aucun tiret long à l'écran.
