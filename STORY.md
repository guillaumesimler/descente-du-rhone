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

## Les trois rivières

Le lendemain de l'arrivée, à la première ouverture de la carte, une scène à Uchaux : Grand-Père déplie une vieille carte. Elle devient l'accueil, avec un bouton vers la carte du Rhône.

| | Le Gardon, « la bleue » | L'Ardèche, « la rouge » | Le Verdon, « la noire » |
|---|---|---|---|
| S'ouvre après | l'arrivée | les 4 étapes du Gardon | les 4 étapes de l'Ardèche |
| Chavirages permis | 4 | 3 | 2 |
| Calcul | tables (1, 2), divisions exactes (3, 4) | à trou | les quatre formes |
| Grammaire | au choix : portes (1, 3), verbes (2, 4) | écrite : portes (1, 3), verbes (2, 4) | écrite, mêlée, puis la phrase de Grand-Père |
| Orthographe | ★ et ★★ | ★★ | ★★ et ★★★ |
| Fiche de Grand-Père | avant chaque question de grammaire | avant la première de l'étape | aucune |
| Galets, base et primes | × 1 | × 2 | × 3 |
| Temps : calcul, grammaire, orthographe | 8, 15, 30 s | 7, 30, 30 s | 6, 30, 30 s ; la phrase 120 s |
| Ce qui poursuit le mono-kayak | la gardonnade | les rapides | la brume |
| Veillée | le garde, 8 questions | le Routeur, 8 questions | les trois hôtes, 3 + 3 + 2 |
| Souvenir, jamais en vente | une pièce romaine | un cheval peint sur une pierre | un galet turquoise |

- Tous ces nombres sont dans `RIVERS` (`jeu.js`), les mêmes pour les deux filles. Le reste marche comme sur le Rhône, avec 4 ratés au plus par étape au lieu de 3.
- Une rivière ouverte se rejoue quand elle veut. Elle choisit son niveau : le jeu ne le change jamais tout seul.
- **La fiche** montre la règle sans chrono, une fois par question, jamais la phrase ni la personne demandée. « J'ai lu » répond après 2 secondes.
- **La phrase de Grand-Père** : une phrase des portes de 60 caractères au plus, dictée en entier. Majuscules et ponctuation ne comptent pas, les accents oui. À l'esquimautage, elle ne réécrit que les mots faux. Elle paie 5 fois le facteur.
- **Le drapeau d'or** : une étape gagnée sans un seul chavirage. Jamais perdu. Quatre sur une rivière plantent le grand drapeau. Quitter n'efface pas un chavirage.
- **La veillée**, entre les étapes 2 et 3 : 8 questions de `contenu.json`, 20 secondes chacune. D'abord celles qu'elle a ratées et pas réussies depuis (4 au plus), puis les jamais demandées, puis les autres. Personne n'est renvoyé : l'étape 3 s'ouvre toujours, après la reprise des ratées. Paie 2 par bonne réponse et 10 dès 6 sur 8, fois le facteur, la prime une fois par jour.
- Grand-Père raconte après certaines étapes. Ce n'est jamais une question.
- Six trésors de plus par fille, en vente quand leur rivière est ouverte. La couronne et le casque vont sur la même tête, l'animal de la grotte remplace la peinture de coque.

## Les étapes de rivière (le Rhône)

- Toujours 12 questions : 4 de calcul, 4 de grammaire, 4 d'orthographe, jamais trois du même genre de suite.
- Temps : calcul 8 s, grammaire au choix 12 s, grammaire écrite 25 s, orthographe 25 s. Pour Sarah : 15 s au lieu de 8 et 12, 30 s au lieu de 25.
- Une erreur ou le temps écoulé : le mono-kayak chavire. La réponse et sa règle s'affichent, puis l'esquimautage : elle redonne la réponse elle-même, sans chrono, sans autre pénalité.
- Réponse tapée : le mot seul, un morceau de la phrase qui le contient (« je fais ») ou la phrase entière sont acceptés.
- Trois chavirages permis. Au quatrième, l'étape recommence au bivouac, c'est-à-dire au début de cette étape, jamais plus loin.
- Quitter ne fait rien perdre : même question, même nombre de chavirages, chrono neuf. Mais une question quittée puis rouverte ne donne plus d'élan, sur le Rhône comme sur les rivières.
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
- Douze trésors par fille, et six de plus avec les rivières. Ils changent seulement l'apparence. Certains demandent aussi un exploit.

## La sauvegarde

- Une seule clé : `descente-rhone.v1` dans le `localStorage`, avec un profil par fille.
- Tous les jeux de `guillaumesimler.github.io` partagent ce `localStorage`. **Ne jamais écrire dans une autre clé, ne jamais appeler `localStorage.clear()`.**
- `pirouette.v1` est lue une seule fois, à la création du profil d'Elena, pour reprendre sa liste de ratés. Elle n'est jamais modifiée.
- Chaque nouveau champ d'un profil reçoit une valeur par défaut dans `PROFILE` (`jeu.js`), pour que les anciennes parties s'ouvrent encore.

- Le temps de jeu est noté par jour (`played`, en secondes), page visible et touchée depuis moins de 60 secondes. Il ne se voit que dans l'espace parents et le bilan.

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
