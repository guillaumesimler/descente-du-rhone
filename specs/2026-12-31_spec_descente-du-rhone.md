# Build prompt - La Descente du Rhône

Build and publish a small French revision game for two girls, Elena (CM1) and Sarah (CM2). Ordered by Guillaume (GS) on 2026-12-31. It should go live as soon as it is built and its checks pass.

**This file goes into a public repository.** It holds first names and class levels only. Never write a child's results, scores or known errors into code, tests, specs or commit messages.

## 0. Before you start

**Repository:** `guillaumesimler/descente-du-rhone`, public, created by GS. It already holds this file (`specs/`), `contenu.json` (all history, geography and Islam questions, plus 12 new words), `img/lanex.jpg`, `img/loup-resqueur.jpg`, a `README.md` and a waiting page, `index.html`, which the game replaces. GS activates GitHub Pages (Settings, Pages, `main`, `/ (root)`).

**Starting point:** clone `guillaumesimler/pirouette` (`main`, `9572ac8` or later) **read-only**. Read its `STORY.md` §§ 3 to 6, then `games2.js`. Copy what you need into the new repository. **Never push to `pirouette`**: it is live and holds a child's progress.

**This file is the spec and is already committed.** Build against it and do not edit it.

## 1. Frame

| Item | Value |
|---|---|
| Live page | `https://guillaumesimler.github.io/descente-du-rhone/` |
| Technology | static site, no build step, no server, no account, like Pirouette |
| Storage key | **`descente-rhone.v1`**. Every site under `guillaumesimler.github.io` shares one `localStorage`. Never write to another key |
| Players | two profiles in one save, `elena` and `sarah`; one device or two |
| Level | the same questions and the same rules for both girls |
| Devices | tablet first, then phone and desktop; touch targets of at least 48 px |
| Language | everything on screen in French, addressed to the child by first name |
| Tone | kind and funny, never punitive. No em dash anywhere |
| Length | about 35 to 45 minutes in all, playable over several days |

## 2. The story

It is snowing too hard to ski. The Lanex and the Loup-resqueur each take a one-seat kayak and go down to Grand-Père and Grand-Mère: the Arve, then the Rhône, as far as Bollène.

- **Elena plays Pirouette, a Lanex**: a black rabbit with violet eyes, a violet drop at the neck and starry tails.
- **Sarah plays Vesper, a Loup-resqueur**: a black and midnight-blue wolf with blue eyes and a blue gem on the forehead. Sarah already knows Vesper as a grey she-wolf. In the opening scene the moon turns her into a Loup-resqueur. Vesper is "elle".

**Opening:** "Qui pagaie aujourd'hui ?", with two large cards showing the two pictures. Then, once per profile, a short scene:

> Il neige, il neige, il neige ! Les remontées sont fermées. Impossible de skier.
> « Et si on descendait chez Grand-Père et Grand-Mère ? » dit Pirouette. « En kayak ! »
> Une carte, une pagaie, et en route : l'Arve d'abord, puis le Rhône, jusqu'à Bollène.
> « Attention, dit la carte, ce fleuve mélange les époques. Ne t'étonne de rien. »

For Sarah, Vesper says the line, preceded by: "Cette nuit, la lune a touché Vesper. Son pelage gris est devenu noir et bleu : c'est une Loup-resqueur !"

The two pictures are for the profile cards, the opening and the ending. In the game, draw each animal in its kayak as a simple SVG that stays readable at 60 px wide. You may reuse the shapes of `lanexSVG()`.

## 3. The route

A vertical map is the home screen: the river, the stops, the kayak at its current position, and the next step as one large button.

| # | Step | Kind | Danger or host |
|---|---|---|---|
| 1 | Sallanches - Cluses, sur l'Arve | river stage | the meltwater wave |
| 2 | Cluses - Genève, sur l'Arve | river stage | the rapids |
| G | **Genève** | gate: Middle Ages | the guard on the wall, 1602 |
| 3 | Genève - Génissiat | river stage | the gorges; ends with a portage around the dam |
| 4 | Génissiat - Lyon | river stage | the Mâchecroute, the Rhône dragon of Lyon |
| L | **Lyon** | gate: the Internet | le Routeur, at the confluence |
| 5 | Lyon - Valence | river stage | the Mistral |
| V | **Valence** | gift stop: Islam | the merchant-astronomer |
| 6 | Valence - Bollène | river stage | the great lock and the Drac of Mondragon |
| A | **Arrivée** | ending | Grand-Père and Grand-Mère |

Steps open in order. Nothing is locked by date. After Genève and after Lyon, suggest a break ("On dort au bivouac ? La suite demain !") with a "Continuer" button beside it. Finished steps can be replayed; a replay never takes anything away.

## 4. River stages

**12 questions per stage, always**: 4 maths, 4 grammar, 4 spelling, mixed, never more than two of a kind in a row. A stage is won at the 12th question. It never ends early on speed.

| Kind | Time | Form |
|---|---|---|
| Maths | 8 s | keypad; the answer counts only on ✓ |
| Grammar, choice | 12 s | tap |
| Grammar, typed | 25 s | on-screen keyboard |
| Spelling | 25 s | hear the word, type it |

**Difficulty rises:**

| Stage | Maths | Grammar | Spelling |
|---|---|---|---|
| 1, 2 | tables 2 to 10 | gates (*c'est / s'est, ces / ses, sait / sais*), choice | ★ words |
| 3, 4 | exact divisions by 2 to 10 | present tense of the verbs, choice among near forms | ★★ words |
| 5 | multiplications and divisions with a gap (7 × ? = 56) | gates, typed | ★★ and ★★★ words, at least 2 of the 12 new words |
| 6 | everything mixed | verbs, typed | ★★ and ★★★ words, at least 2 of the 12 new words |

**Content:** copy the words, gates, verbs, facts and divisions with their recordings from Pirouette (`data.js`, `data2.js`, `audio/`). The 12 new words are in `contenu.json`, in the same schema. Generate their recordings with a copy of `tools/make_audio.py`. If the voice service cannot be reached, let the device's own voice read them, publish anyway, and say so in your report.

### Capsizing: the most important rule

A wrong answer, or time running out, is a **capsize** (« Plouf ! »).

1. The clock stops. The right answer and its rule are shown.
2. **The Eskimo roll** (« l'esquimautage »). When she taps « Je me redresse ! », the answer is hidden and she gives it herself, with no clock. For a tap question she taps it, with the choices reshuffled. If she misses again, show it again. There is no extra penalty.
3. The kayak is upright and the stage goes on with the next question. The missed item does not come back in the same stage.

- **Three capsizes** are allowed. At the **fourth**, the stage is lost: she packs up the kayak and walks back to the **last bivouac**, which is the start of this same stage. She never goes back further. « On replie le kayak, on sèche les chaussettes, et on repart du bivouac ! »
- The danger behind the kayak moves one step closer at each capsize, four steps in all. Show the gate counter « Porte 7 / 12 ».
- **Quitting gains nothing.** Closing the page or going back to the map keeps the stage exactly as it was: same question with a fresh clock, same number of capsizes. She resumes it with « Reprendre l'étape ». Do not offer « Recommencer » during a stage. Do not log a pause as a defeat.

Pirouette's engine already has a fixed-length mode (`fixed` and `maxFalls` in `runInit`, `runAnswer`). Extend it with a time limit per question. It has no lead and no pace.

Expected chance of passing a stage, by accuracy (exact, binomial, 12 questions, 3 misses allowed): 90 % gives 97 %, 85 % gives 91 %, 80 % gives 80 %, 70 % gives 49 %. These rules are fixed. Do not tune them.

**Speed:** an answer in the first half of the time earns an « élan » (a small spark on the paddle). Nine or more in one stage earns a golden paddle in the journal. Each élan is also worth 1 galet (§ 6). Speed never decides whether she passes.

### Her own mistakes come back

- Each profile keeps its own misses. Up to 3 of the 12 questions of a stage come first from that profile's earlier misses, if they fit the kinds of question of that stage. An item typed or answered right on two different days leaves the list.
- **Once, when Elena's profile is created**, read `localStorage['pirouette.v1']` if it exists on the device, and copy the valid keys of `miss` (`w:`, `g:`, `v:`, `f:`, `d:`) into her list. **Read only.** If it is missing or unreadable, go on silently. Do nothing of the kind for Sarah.
- Draw without repeats per profile, as Pirouette does (`peek`, `noteSeen`).

## 5. The three stops

All questions come from `contenu.json`: 45 for `geneve`, 35 for `lyon`, 22 for `valence`. **Use them word for word.** They were written from the girls' lessons, and errors found in the lesson sheets have been corrected. If you think one is wrong, tell GS; do not change it silently.

For each stop:

- `draw` gives the number of questions per `lesson`; it always totals **8**. Draw them at random per profile, unseen ones first, and shuffle the order and the choices.
- `a` is the right answer, `o` the three wrong ones, `e` the explanation.
- `lieu` holds one or two lines per lesson, spoken by the host. Alternate them.
- **20 seconds** per question. The time starts when the whole question is on screen. There is no capsizing here, and no roll.
- **Right answer:** short praise from the host, no lecture.
- **Wrong answer:** the clock stops. Show the right answer and `e` as the lesson card, then the host's line from `lieu`. She taps to go on.

### Genève, the gate

**Scene:** the night of the Escalade, December 1602. A guard with a lantern stands on the city wall. Below, two Savoyards in kayaks.

> « Halte ! Encore des Savoyards ! Et par la rivière, cette fois ! Vous avez des échelles ? Non ? Prouvez-moi que vous êtes des gens instruits, et je vous laisse passer. »

- Each right answer brings the kayak one step closer to the gate.
- **6 out of 8 or more:** the gate opens. The guard tells the story, for everyone who passes:

> « Cette nuit, les soldats du duc de Savoie ont voulu grimper sur nos murs avec des échelles. C'est l'Escalade ! On raconte que la Mère Royaume leur a renversé sa marmite de soupe sur la tête. Et la ville est restée libre. Allez, filez, et ne dites à personne que je vous ai aidés ! »

- **5 or fewer:** he tips the soup. « De la soupe ! Sur ma pagaie ! » The kayak flees towards the lake, past the Château de l'Île. There she answers the questions she missed, without a clock, until each is right. Then the way is open and she hears the same story. She does not retake the test.

**Then the fork.** Two arrows on the picture: « À gauche, l'eau claire du Rhône qui descend » and « À droite, vers le lac ». The Arve is the grey, muddy water she arrives on; the Rhône comes out of the lake clear and green. Left is right. If she taps the lake: « Demi-tour ! Un cygne vous regarde bizarrement. » and she chooses again. No penalty.

### Lyon, the gate

**Scene:** the confluence. **Le Routeur**, a friendly signalman surrounded by levers and blinking lamps, treats every boat as a data packet.

> « Bip ! Deux paquets en approche ! Paquet Lanex, paquet Loup-resqueur. Ici, c'est un nœud du réseau : deux fleuves se croisent, et c'est moi qui choisis le chemin. Répondez bien, ou je vous envoie à la mauvaise adresse ! »

- **6 out of 8 or more:** the last lever drops. « Paquet vérifié. Destination : Bollène. Bon voyage ! »
- **5 or fewer:** « Erreur d'adresse ! » She is sent a little way up the brown Saône, answers what she missed without a clock, and comes back. Then the way is open.

**Then the fork:** « Tout droit, le Rhône » or « À droite, la Saône brune ». The Rhône is right. The Saône: « Trop brune, et à contre-courant ! », and she chooses again.

### Valence, the gift

**Scene:** a tent on the quay, out of the Mistral. A merchant-astronomer from the year 1150, from the other Valence, the one in Spain. He is a warm and learned man who is a little lost.

> « Valence ! Enfin chez moi ! Mais... où sont mes jardins ? Où est la mer ? » Il regarde ses étoiles, puis sa carte. « Ah. Il y a deux Valence. Entrez vous abriter du vent, je vous offre un thé à la menthe. Et j'ai quelques questions pour vous. »

- **This stop is not a gate.** Nobody is sent back, whatever the score.
- Each right answer gives one piece of his astrolabe. With **6 or more** it is complete and allows **one extra capsize on stage 6** (four instead of three), at every attempt. It has no other effect.
- With 5 or fewer: « Il manque des pièces, mais votre courage suffira ! » She can replay the stop to complete the astrolabe.

**Rules for this scene, not negotiable:** no picture of the Prophet, in any form. No caricature of the merchant, in drawing or in speech. Beliefs are worded as beliefs (« les musulmans croient que »). Do not add questions on battles.

## 6. Les galets and the shop

The shop is a main reason the girls play. Treat it as a core part of the game, not as decoration.

**The currency:** golden river pebbles, « les galets dorés ». Each profile has its own purse, which starts at 0. Pirouette's carrots are neither read nor transferred.

| Earned by | Galets |
|---|---|
| Right answer in a stage: maths / grammar / spelling | 1 / 2 / 3 |
| Élan | +1 |
| Stage won | +15, once a day per stage |
| Right answer at a stop | 2 |
| Stop with 6 or more right | +10, once a day per stop |

- **The galets of a stage lie in the kayak and are banked only when the stage ends.** Show them there, « Dans le kayak : 14 galets ». Stage won: all of them. Stage lost at the fourth capsize: half, rounded down. Pausing banks nothing; they wait in the kayak. This makes finishing worth more than stopping.
- The Eskimo roll, the detours and repeated missed questions pay nothing.
- Replays pay for right answers every time; only the bonuses are once a day.

**The shop, « Le Ponton aux Trésors »:** reached from the map at any time, and suggested after each finished step. Twelve goodies per girl, same slots and same prices, but two styles: fairy and starry for Pirouette, dark and gothic for Vesper.

| Slot (`id`) | Price | Pirouette | Vesper | Condition |
|---|---|---|---|---|
| `pagaie` | 30 | Pagaie à paillettes | Pagaie aux corbeaux | |
| `casque` | 50 | Casque à couronne | Casque aux ailes de chauve-souris | |
| `drapeau` | 70 | Fanion étoilé | Pavillon de la Meute | |
| `gilet` | 90 | Gilet de princesse | Gilet de velours noir | |
| `lanterne` | 120 | Lanterne aux lucioles | Lanterne du manoir | |
| `compagnon` | 160 | Un petit castor au nœud rose | Une loutre noire aux yeux malins | |
| `peinture` | 220 | Kayak aurore boréale | Kayak minuit | |
| `cape` | 280 | Cape de fée | Cape de brume | |
| `sillage` | 350 | Sillage d'étoiles | Sillage de clair de lune | |
| `pagaie2` | 400 | Pagaie de cristal | Pagaie d'obsidienne | one stage won without a capsize |
| `proue` | 500 | Proue de licorne | Proue de dragon | arrived at Uchaux |
| `kayak` | 650 | Le Carrosse des eaux | Le Vaisseau fantôme | all six stages won with at most 1 capsize each |

- **The total is 2 920 galets**, while a first journey brings about 300 to 340 (simulated). She can afford a few small goodies on the way; the big ones need replays. Do not lower the prices.
- The three last goodies need **both** the feat and the galets. Before the feat, show them as a dark silhouette with the condition in words, and « 0 / 1 » or « 4 / 6 » where it can be counted.
- For a goodie she cannot afford yet, show a progress bar, « 90 / 160 galets ».
- Ask « Tu l'achètes ? » before a purchase. It cannot be sold back. What is owned stays owned, and she chooses what is worn: one per slot, with `pagaie2` sharing the paddle and `kayak` replacing the paint and the prow.
- **Every goodie shows on the animal and its kayak** on the map, in the stages, at the stops and in the ending. Draw each as its own SVG layer, checked at 60 px wide and with everything worn together.
- **Looks only.** No goodie gives time, a capsize or an answer. The astrolabe is earned at Valence and is never for sale.
- **The companions are fixed: the beaver is Elena's, the otter is Sarah's.** Never swap them. They sit on the front deck and react (a slap of the tail or a dive at a capsize, a cheer at a win). When Elena buys the beaver, show: « Des castors, il y en a pour de vrai au bord de l'Arve ! »
- A small dressing scene follows each purchase: the animal turns round, sparkles for one, bats for the other.

## 7. The ending

After stage 6 the gates of the great lock open slowly. The Drac grumbles and sinks back.

> Sur le quai de Bollène, deux silhouettes agitent les bras.
> « Vous voilà enfin ! Mais vous êtes trempées ! » dit Grand-Mère.
> Grand-Père attache les kayaks sur le toit de la voiture. En passant devant Mondragon, on aperçoit le Drac sur sa colline. Il boude.
> À Uchaux, une grande marmite fume sur la table.
> « De la soupe ! » dit Pirouette, un peu inquiète.
> « Celle-ci, on la mange ! » répond Grand-Père.

For Sarah, Vesper speaks instead of Pirouette. If the other profile on this device has not arrived yet, add: « On garde la soupe au chaud pour l'autre ! »

**Everyone who arrives gets the full ending**, however many capsizes it took. Then the **travel journal**, one page she can show: the map with her route; her souvenirs (the guard's lantern from Genève, a signal lamp from Lyon, the astrolabe, or its pieces, from Valence); « Les mots que je sais écrire maintenant »; her goodies, worn; golden paddles; and her capsizes told as adventures (« 14 esquimautages réussis ! »). It shows no grade and no comparison with the other girl. **Never show one girl's results to the other**, except in the parents' area.

There is no promise of a real reward anywhere in the game.

## 8. Parents' area

`#parents`, reached by a discreet link, as in Pirouette. For each profile: steps done with date and time, attempts per stage, accuracy and median time per kind of question, score at each stop, galets earned and goodies bought, and what to review, with the right answers. A button « Envoyer le bilan » opens a `mailto:` or the share sheet. The e-mail address is typed by a parent and kept on the device only. No data leaves the device without that gesture. Add a reset per profile, with a confirmation.

## 9. Checks before publishing

`tests.html` must show « 0 problème »:

- **Bank:** every question has 4 different choices and exactly one right; all ids are unique and none exists in Pirouette; every `draw` totals 8 and can be filled; every lesson has a `lieu` line.
- **Stages:** always 12 questions, 4 of each kind, no item twice; won at 3 capsizes, lost at the 4th; on stage 6 with the astrolabe, won at 4, lost at the 5th.
- **Difficulty:** each stage draws only the kinds listed in § 4; every division is exact.
- **Resume:** leaving after 6 questions and 2 capsizes, by the map or by closing the page, gives back the same question, 6 done and 2 capsizes.
- **Lost stage:** she restarts the same stage; earlier steps stay done.
- **Gates:** 6 passes, 5 goes to the detour; the detour asks only the missed questions; the way then opens. Valence lets everyone through.
- **Profiles:** playing one never changes the other.
- **Pirouette:** `pirouette.v1` is byte-identical before and after a full game. A missing or broken `pirouette.v1` causes no error.
- **Simulation:** the stage win rates of § 4, within 3 points.
- **Galets:** a won stage banks everything plus 15; the second win of the same stage that day pays no bonus; a lost stage banks half; a paused stage banks nothing and keeps its galets after a reload.
- **Shop:** no purchase without enough galets or without the feat; the purse never goes below 0; a purchase in one profile changes nothing in the other; no goodie changes a time limit or the number of capsizes.
- **Text:** no em dash in anything shown on screen.

Then play it yourself in a browser at tablet and phone width: one full journey for each profile, one lost stage, one failed Genève, one failed Lyon, every goodie bought on a test save, and the ending. Look at screenshots of every screen. Fix what is cut off, too small or unreadable.

Also make `review.html`, which lists every question of the bank as played, so GS can read them.

## 10. Publishing

GS has ordered it live as soon as it is built: **push to `main` when all checks pass, without waiting for another go.** If a permission prompt appears, he approves it. Give script and style links a version (`?v=1`) and raise it at each publish.

Then check the live page itself: it loads, one sound plays, one question can be answered. If Pages returns 404, ask GS to activate it.

**Add** a `README.md` (what it is, how to test, how to publish) and a `STORY.md` (the story, the rules, the storage key, what must never change).

**Report to GS, in short:** the live link, what was checked and what was not, whether the 12 recordings were made, and any question of the bank you doubt.

If time runs short, ship in this order: river stages and map with the galets, the three stops, the shop, the ending and journal, the parents' area. The first nine goodies can go live before the last three. The capsize and resume rules of § 4 are never what gets cut.

## 11. Out of scope

Goodies that help in the game, buying with real money, a ranking between the girls, German, date locks, changes to Pirouette or to the Toussaint games.
