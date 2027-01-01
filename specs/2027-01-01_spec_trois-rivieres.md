# Build spec - Les Trois Rivières

Extend `guillaumesimler/descente-du-rhone`, live and in use, with three new rivers that open after the arrival at Uchaux. Ordered by Guillaume (GS) on 2027-01-01, for Elena (CM1) and Sarah (CM2).

**This file is in a public repository.** First names and class levels only. Never write a child's results, scores or known errors into code, tests, specs or commit messages.

**Read first:** `STORY.md`, then `jeu.js`. This file is the spec: build against it, do not edit it.

## 0. What must not break

- Both girls have a journey in progress. Key **`descente-rhone.v1`**, unchanged. New fields are added with defaults in `PROFILE`; nothing is renamed or removed.
- The Rhône journey, its rules, times, prices and texts stay as they are, except the two changes of § 8 and the new goodies of § 5.
- Everything in `STORY.md`, « Ce qui ne change jamais », still holds.

## 1. The story

When a girl has finished « Arrivée », the next time she opens the map she sees this scene, once:

> Le lendemain matin, à Uchaux. Ça sent le pain grillé.
> « Bravo ! Jusqu'à Uchaux en mono-kayak ! » Grand-Père regarde {pet}. « Dis donc, tu es en pleine forme, toi ! »
> Il déplie une vieille carte sur la table.
> « Alors j'ai une idée. Trois rivières. Une bleue, une rouge... et une noire. On charge le mono-kayak ? »

A girl who had already arrived before this version gets the scene at her next visit. Then **Grand-Père's map** becomes her home screen, with the three rivers, their colours, and a button back to the Rhône map. The shop and the journal stay one tap away on both maps.

| River | Colour | Stages |
|---|---|---|
| **Le Gardon** | 🔵 « la bleue » | 1. Les gorges du Gardon · 2. La garrigue · 3. Sous le Pont du Gard · 4. Jusqu'à Remoulins |
| **L'Ardèche** | 🔴 « la rouge » | 1. Vallon-Pont-d'Arc · 2. Sous le Pont d'Arc · 3. Les grands méandres · 4. Jusqu'à Saint-Martin |
| **Le Verdon** | ⚫ « la noire » | 1. Castellane · 2. Le Couloir Samson · 3. Le grand canyon · 4. Jusqu'au lac de Sainte-Croix |

- All three rivers are visible from the start. The Ardèche opens when the four Gardon stages are won, the Verdon when the four Ardèche stages are won. Inside a river, stages open in order, with the veillée (§ 6) between stages 2 and 3.
- An open river can be played again at any time, in any order. **She chooses her level; the game never lowers or raises it by itself.**

**What chases the kayak,** drawn with the same friendly faces as today: on the Gardon the « gardonnade », the sudden flood; on the Ardèche the rapids; on the Verdon the mist of the canyon.

**Grand-Père tells, and never asks.** After the stage named in the table he adds one short story. None of it is ever a question.

| After | He says |
|---|---|
| Gardon 3 | « Le Pont du Gard ! Les Romains l'ont bâti il y a presque deux mille ans, pendant l'Antiquité. Trois étages, près de 49 mètres de haut. Tout en haut, l'eau passait pour aller jusqu'à Nîmes : 50 kilomètres de voyage ! » |
| Ardèche 2 | « Celui-là, personne ne l'a construit. C'est la rivière qui a creusé la roche, toute seule, avec beaucoup de patience : 54 mètres de haut ! » |
| Ardèche 4 | « Tout près du Pont d'Arc, dans la grotte Chauvet, des humains de la Préhistoire ont peint des lions et des chevaux. Il y a 36 000 ans ! » |
| Verdon 3 | « Lève la tête ! Par endroits, le canyon descend jusqu'à 700 mètres. C'est l'un des plus grands d'Europe. » |
| Verdon 4 | « Ce lac, ce sont les hommes qui l'ont fait, avec un barrage, pour l'électricité. Avant, il y avait un village à cet endroit. » |

**The finale,** after Verdon 4:

> Le canyon s'ouvre d'un coup. Devant {pet}, un lac turquoise, immense, tout calme.
> Sur la rive, une nappe à carreaux. Grand-Mère sort un melon, du fromage et une énorme tarte.
> « La bleue, la rouge, la noire ! » compte Grand-Père. « Je n'ai plus de rivière assez difficile pour toi. »
> {pet} pose sa pagaie et regarde l'eau. « On recommence demain ? »

As for the first arrival: everyone who gets there has the full ending, and the two girls are never compared.

## 2. The rules by river

Everything not in this table works as in the Rhône stages: 12 questions, 4 of each kind, the Eskimo roll, the last bivouac, half the galets on a lost stage.

| | 🔵 Gardon | 🔴 Ardèche | ⚫ Verdon |
|---|---|---|---|
| Capsizes allowed | **4** | **3** | **2** |
| Maths | stages 1, 2 tables; 3, 4 exact divisions | with a gap (`7 × ? = 56`, `56 ÷ ? = 7`) | the four forms mixed |
| Grammar | choice: gates in stages 1, 3; verbs in 2, 4 | typed: gates in 1, 3; verbs in 2, 4 | typed, gates and verbs mixed; the last one is « la phrase de Grand-Père » |
| Spelling | ★ and ★★ | ★★ | ★★ and ★★★ |
| Grand-Père's note (§ 3) | before every grammar question | before the first of each stage | none |
| Galets, base and stage bonus | × 1 | × 2 | × 3 |

**Times, the same for both girls** (GS ruling: no different limits after the Rhône). `LIMIT_FOR` stays for the Rhône only:

| | Gardon | Ardèche | Verdon |
|---|---|---|---|
| Maths | 8 s | 7 s | 6 s |
| Grammar, choice | 15 s | - | - |
| Grammar, typed | - | 30 s | 30 s |
| Spelling | 30 s | 30 s | 30 s |
| La phrase de Grand-Père | - | - | 120 s |

The difficulty of typed questions comes from the words, never from a short clock: the girls play on a phone, with small keys. Keep these numbers in one table in `jeu.js`, so GS can have them changed in one line.

**Chance of passing a stage,** for checking the engine (binomial, 12 questions, same accuracy for all):

| Accuracy | 4 allowed | 3 allowed | 2 allowed |
|---|---|---|---|
| 60 % | 44 % | 23 % | 8 % |
| 70 % | 72 % | 49 % | 25 % |
| 80 % | 93 % | 79 % | 56 % |
| 90 % | 100 % | 97 % | 89 % |

**Her own mistakes:** up to 4 of the 12 questions, instead of 3, and otherwise as today. A returning mistake takes the form of its new stage.

**La phrase de Grand-Père** (Verdon only): the last question of the stage and its fourth grammar question. She hears a whole sentence and types all of it. Use the sentences of the gates, which all have recordings, of at most 60 characters (20 of the 48); no sentence twice until all have been played. Capitals and punctuation do not count, accents do. After a mistake, show the sentence with the wrong words marked. The Eskimo roll then asks only for those words.

## 3. Grand-Père's note

Grammar answers that come too fast are often wrong, so reading comes first. Before the question, **without a clock**, a small handwritten note shows the rule. She taps « J'ai lu » (active after 2 seconds), the note disappears, then the question and its clock appear.

- **Gates:** « *c'est* = cela est. *s'est* : il s'est levé. *ces* : ceux-là. *ses* : les siens. *sais* : je sais, tu sais. *sait* : il sait. » Show only the forms in play.
- **Verbs:** the present tense of that verb, all six persons. She then answers from memory.

The note must not show the sentence or point to the answer. No élan on grammar, here as on the Rhône.

## 4. The golden flag

A stage won **without a single capsize** earns its golden flag, shown on the map beside the stage. Four flags on one river plant a large one on that river. Two goodies depend on flags (§ 5), so they are part of the first version.

- Before a stage, show it as a goal: « Drapeau d'or : pas un seul chavirage ! ». Once she has capsized, the flag folds away without comment.
- **Leaving still resets nothing:** same question, same capsizes. She tries for the flag again by finishing the stage and starting it anew. At the end screen, « Encore une fois » starts the next attempt in one tap.
- A flag, once won, is never lost. A lost stage starts again at its first question, as today, and counts as a new attempt.

## 5. Galets and souvenirs

- Right answers pay 1, 2, 3 (maths, grammar, spelling) times the river's factor; the stage bonus is 15 times the factor, once a day per stage. The élan stays +1, never multiplied, and never on grammar. La phrase de Grand-Père pays 5 times the factor.
- The shop keeps its twelve goodies, ids and prices, and gains six per girl (below). All are worn on every river, the Rhône included.
- **Three souvenirs are earned, never sold:** a Roman coin (Gardon), a small painted horse on a stone (Ardèche), a turquoise pebble (Verdon). They appear in the journal. They have no effect on play.
- The journal gets one page for the three rivers: stages, flags, souvenirs.

**Six new goodies per girl.** A goodie is shown in the shop, greyed, from the morning scene on; it can be bought once its river is open and its feat, if any, is done.

| River | Price | Elena | Sarah | Feat |
|---|---|---|---|---|
| Gardon | 120 | Ombrelle à volants | Ombrelle chauve-souris | - |
| Gardon | 240 | Couronne de laurier d'or | Casque de gladiateur noir | Gagne les quatre étapes du Gardon. |
| Ardèche | 240 | Guirlande de lavande | Guirlande de petites lunes | - |
| Ardèche | 400 | Le cheval de la grotte, peint sur la coque | Le lion de la grotte, peint sur la coque | Gagne un drapeau d'or. |
| Verdon | 400 | Une libellule géante qui la suit | Une chouette de nuit qui la suit | - |
| Verdon | 800 | Ailes de fée turquoise | Ailes de dragon noir | Gagne quatre drapeaux d'or, sur n'importe quelles rivières. |

They change looks only, like the others. New ids; a goodie that takes the place of another (the crown and the helmet) swaps with it, and she can change back at any time. Draw each one clearly enough to be worth its price on a phone. Simulate what a first run of the three rivers earns and report it to GS; do not change the prices.

## 6. Les veillées: the lessons come back

After stage 2 of each river there is a camp by the water. {pet} lights the souvenir won on the Rhône, and its host appears **in the light**: he is still at home, and sees her from there. So his lines about his own city stay true, and none has to be rewritten.

| River | She lights | Host | Questions |
|---|---|---|---|
| Gardon | la lanterne du garde | le garde de Genève | 8 from `geneve`, the Middle Ages |
| Ardèche | la lampe du Routeur | le Routeur de Lyon | 8 from `lyon`, the Internet |
| Verdon | the lantern, the lamp and the astrolabe | all three, in turn | 3 from `geneve`, 3 from `lyon`, 2 from `valence` |

> Gardon: La nuit tombe. {pet} allume la lanterne. La flamme grandit, et dedans... une moustache ! « Qui va là ? Encore vous ? Bon. Puisque vous êtes réveillée, j'ai des questions. »
> Ardèche: La lampe clignote : bip, bip, bip. « Connexion établie ! C'est le Routeur. Je m'ennuyais un peu. On joue ? »
> Verdon: Trois lumières dans la nuit noire. Le garde, le Routeur et le marchand parlent tous en même temps. « Chacun son tour ! » dit {pet}.

- **Everything comes from `contenu.json`.** No question is written, changed or removed.
- **Which questions:** first those she missed on the Rhône or at an earlier veillée, at most 4; then those she has never been asked; then the rest. On the Gardon and the Ardèche keep to the lessons' `draw` as far as this order allows.
- **Feedback as at the stops today.** After a wrong answer: the right answer, its explanation (`e`), then **the host's own line about his city (`lieu`)** for that lesson. Show first the lines she has not read yet. They are told, never asked.
- 8 questions, 20 seconds each, the same for both girls. Every missed question returns without a clock until it is right, as today.
- **Nobody is sent back.** The veillée always ends with the next stage open. 6 of 8 or more: the host salutes, with the bonus.
- Pay: 2 per right answer and 10 for 6 of 8, times the river's factor, the bonus once a day. It can be replayed.
- No capsizes and no golden flag here. Leaving keeps the same question.

## 7. Phone first

Both girls play on a Samsung Galaxy A16. Design for 384 × 700 and 412 × 760 CSS pixels first, then larger.

- **The whole typing screen fits without scrolling** at both sizes, la phrase de Grand-Père included: shrink the scene, not the keys.
- Letter keys as wide as the screen allows, with a clear pressed state, so she sees which key she hit.
- On typed questions nothing is sent before « Valider ».

## 8. Two changes for the whole game

1. **Time played.** Store the minutes played per day and profile, counted only while the page is visible and she has touched it in the last 60 seconds. Show them in the parents' area and in the report.
2. **The report covers the rivers:** attempts, wins and capsizes per stage, flags, the score and missed questions of each veillée, accuracy and median time per kind **and per river**, kept apart from the Rhône figures.

## 9. Checks before publishing

`tests.html` must show « 0 problème », with the existing checks untouched, plus:

- **Old saves:** a save from before this version, mid-journey and arrived, opens with everything in place; the morning scene plays once, and only after the arrival.
- **Rivers:** opening order; every stage has 12 questions, 4 of each kind, only the forms and stars of § 2; lost at the 5th, 4th and 3rd capsize; every division exact.
- **Times:** identical for both profiles on the rivers; on the Rhône, still different.
- **Note:** shown where § 2 says, no clock while it is open, never contains the sentence.
- **La phrase:** always last, at most 60 characters, recorded; right without capitals and full stop; wrong with a wrong accent.
- **Golden flag:** only with no capsize; leaving and coming back keeps the capsizes.
- **Veillées:** the right banks and numbers; earlier misses first, at most 4; a wrong answer shows `e` and a `lieu` line of the same lesson, unread lines first; stage 3 opens whatever the score; `contenu.json` byte-identical.
- **Goodies:** the twelve old ones unchanged; a new one cannot be bought before its river is open or its feat is done; each pair of goodies worn together still draws.
- **Galets:** the factors, the bonus once a day, half when lost, nothing while paused.
- **Simulation:** the pass chances of § 2, within 3 points.
- **Profiles** never touch each other; `pirouette.v1` stays byte-identical; no em dash on screen.

Then play it at both phone sizes: the morning scene, one full river, one lost stage, one note, one phrase, the three veillées with a wrong answer in each, all twelve new goodies, the finale. Look at a screenshot of every screen.

**A clever player's check:** for each rule, ask how a child could get the reward without the work, and report what you find to GS. Do not change a rule on your own.

## 10. Publishing

GS starts this build and wants it live when it is ready: push to `main` once all checks pass. Raise `?v=` in `index.html`. Check the live page. Update `STORY.md` and `README.md`.

If time runs short, ship in this order: the Gardon with the morning scene, its veillée and its goodies, then the Ardèche, the Verdon, la phrase de Grand-Père. A river that is not ready shows as « bientôt » on the map.

**Report to GS, in short:** the live link, what was checked and what was not, and the result of the clever player's check.

## 11. Out of scope

New lesson questions, other goodies, a level that adapts by itself, a comparison between the girls, a real reward, any change to Pirouette or to the Toussaint games.
