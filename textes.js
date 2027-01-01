/* ============================================================
   Les textes de l'histoire. {pet} = Pirouette ou Vesper, {name} = le prénom.
   Les questions des arrêts et les phrases des hôtes sont dans contenu.json.
   Jamais de tiret long à l'écran.
   ============================================================ */
const T_INTRO = {
  moon: "Cette nuit, la lune a touché Vesper. Son pelage gris est devenu noir et bleu : c'est une Loup-resqueur !",
  text: `Il neige, il neige, il neige ! Les remontées sont fermées. Impossible de skier.<br>« Et si on descendait chez Grand-Père et Grand-Mère ? » dit {pet}. « En mono-kayak ! »<br>Une carte, une pagaie, et en route : l'Arve d'abord, puis le Rhône, jusqu'à Bollène.<br>« Attention, dit la carte, ce fleuve mélange les époques. Ne t'étonne de rien. »`
};
const T_STAGE = {
  1: { danger: 'la vague de fonte', start: "La neige fond, l'Arve gonfle, et une grosse vague grise se réveille derrière le mono-kayak. {pet} enfonce sa pagaie : c'est parti !", won: "La vague s'étale dans la plaine, toute plate et un peu vexée. Voilà Cluses !", hit: 'La vague de fonte se rapproche !' },
  2: { danger: 'les rapides', start: "Ça secoue ! Entre Cluses et Genève, les rapides de l'Arve font des bulles et de gros yeux. {pet} serre sa pagaie.", won: "Les rapides s'essoufflent. Au loin, dans la nuit, une ville entourée de murs : Genève !", hit: 'Les rapides se rapprochent !' },
  3: { danger: 'les gorges', start: "Le Rhône se glisse entre deux falaises. Les gorges grognent et laissent tomber des cailloux. On ne traîne pas !", won: "Un mur immense barre le fleuve : le barrage de Génissiat ! {pet} met le mono-kayak sur sa tête et le contourne à pied. On appelle ça un portage.", hit: 'Les gorges se resserrent !' },
  4: { danger: 'la Mâchecroute', start: "À Lyon, on raconte qu'un dragon vit dans le Rhône : la Mâchecroute. Elle a senti le mono-kayak... et elle a toujours faim.", won: "La Mâchecroute bâille, fait une bulle et retourne dormir sous son pont. Voilà Lyon !", hit: 'La Mâchecroute se rapproche !' },
  5: { danger: 'le Mistral', start: "Un grand vent froid descend la vallée : le Mistral ! Il souffle dans le dos, il souffle dans les oreilles, il souffle partout.", won: "Ouf ! Le Mistral va souffler ailleurs. Sur le quai de Valence, une tente claque au vent.", hit: 'Le Mistral se rapproche !' },
  6: { danger: 'le Drac', start: "Dernière étape ! Devant, la grande écluse. Derrière, deux yeux jaunes : le Drac de Mondragon suit le mono-kayak sans faire de bruit.", won: "Les portes de la grande écluse s'ouvrent lentement. Le Drac grogne et s'enfonce dans l'eau.", hit: 'Le Drac se rapproche !' }
};
const T_LOST = "On replie le mono-kayak, on sèche les chaussettes, et on repart du bivouac !";
const T_STOP = {
  G: { host: 'Le garde', time: 'Genève, décembre 1602, la nuit',
    scene: "« Halte ! Encore des Savoyards ! Et par la rivière, cette fois ! Vous avez des échelles ? Non ? Prouvez-moi que vous êtes des gens instruits, et je vous laisse passer. »",
    good: "« Bien répondu ! Ouvrez la porte ! »", bad: "« De la soupe ! Sur ma pagaie ! »", badMore: "Le garde renverse la marmite. Le mono-kayak file vers le lac, devant le Château de l'Île. Ici, on est tranquille : reprends les questions ratées, sans chrono.",
    back: "Tu connais tout, maintenant. Le garde lève sa lanterne et ouvre la porte.",
    story: "« Cette nuit, les soldats du duc de Savoie ont voulu grimper sur nos murs avec des échelles. C'est l'Escalade ! On raconte que la Mère Royaume leur a renversé sa marmite de soupe sur la tête. Et la ville est restée libre. Allez, filez, et ne dites à personne que je vous ai aidés ! »",
    fork: "Devant toi, deux eaux. Par où passe le mono-kayak ?", left: "À gauche, l'eau claire du Rhône qui descend", right: 'À droite, vers le lac', ok: 'left', wrong: '« Demi-tour ! Un cygne vous regarde bizarrement. »', okText: "L'eau grise de l'Arve se mélange à l'eau claire du Rhône. En avant !",
    praise: ['« Juste ! »', '« Ma foi, bien répondu ! »', '« Un pas de plus. »', '« Hum. Exact. »', '« Instruite, en effet ! »'] },
  L: { host: 'Le Routeur', time: 'Lyon, au confluent',
    scene: "« Bip ! Deux paquets en approche ! Paquet Lanex, paquet Loup-resqueur. Ici, c'est un nœud du réseau : deux fleuves se croisent, et c'est moi qui choisis le chemin. Répondez bien, ou je vous envoie à la mauvaise adresse ! »",
    good: "Le dernier levier tombe. « Paquet vérifié. Destination : Bollène. Bon voyage ! »", bad: "« Erreur d'adresse ! »", badMore: "Le mono-kayak est envoyé un petit bout sur la Saône, toute brune. Pas grave : reprends les questions ratées, sans chrono, et on revient.",
    back: "« Adresse corrigée ! Destination : Bollène. Bon voyage ! »",
    fork: 'Le Rhône et la Saône se rejoignent ici. Par où passe le mono-kayak ?', left: 'Tout droit, le Rhône', right: 'À droite, la Saône brune', ok: 'left', wrong: '« Trop brune, et à contre-courant ! »', okText: 'Le mono-kayak file sur le Rhône, plein sud.',
    praise: ['« Bip ! Reçu. »', '« Paquet accepté ! »', '« Signal parfait. »', '« Levier suivant ! »', '« Connexion établie ! »'] },
  V: { host: 'Le marchand-astronome', time: 'Valence, sur le quai',
    scene: "« Valence ! Enfin chez moi ! Mais... où sont mes jardins ? Où est la mer ? » Il regarde ses étoiles, puis sa carte. « Ah. Il y a deux Valence. Entrez vous abriter du vent, je vous offre un thé à la menthe. Et j'ai quelques questions pour vous. »",
    good: "« L'astrolabe est complet ! Gardez-le : il vous aidera dans la dernière étape. »", bad: '« Il manque des pièces, mais votre courage suffira ! »',
    praise: ['« Très juste. »', '« Voici une pièce de mon astrolabe. »', '« Quel plaisir de parler avec vous ! »', '« Exactement ! »', '« Les étoiles sont avec vous. »'] }
};
const T_END = `Sur le quai de Bollène, deux silhouettes agitent les bras.<br>« Vous voilà enfin ! Mais vous êtes trempées ! » dit Grand-Mère.<br>Grand-Père attache les mono-kayaks sur le toit de la voiture. En passant devant Mondragon, on aperçoit le Drac sur sa colline. Il boude.<br>À Uchaux, une grande marmite fume sur la table.<br>« De la soupe ! » dit {pet}, un peu inquiète.<br>« Celle-ci, on la mange ! » répond Grand-Père.`;
const T_WAIT = "« On garde la soupe au chaud pour l'autre ! »";
const T_BRAVO = ['Bravo, {name} !', 'Belle pagaie !', 'Ça file !', '{pet} est fière de toi !', 'Porte franchie !', 'Tout en souplesse !', 'Exactement !'];
const T_PLOUF = ['Plouf !', 'Plouf ! Elle est fraîche !', 'Plouf ! Les moustaches trempées !', 'Plouf ! Bonjour les poissons !'];

/* ---------- Les trois rivières ---------- */
const T_MORNING = `Le lendemain matin, à Uchaux. Ça sent le pain grillé.<br>« Bravo ! Jusqu'à Uchaux en mono-kayak ! » Grand-Père regarde {pet}. « Dis donc, tu es en pleine forme, toi ! »<br>Il déplie une vieille carte sur la table.<br>« Alors j'ai une idée. Trois rivières. Une bleue, une rouge... et une noire. On charge le mono-kayak ? »`;
const T_FINALE = `Le canyon s'ouvre d'un coup. Devant {pet}, un lac turquoise, immense, tout calme.<br>Sur la rive, une nappe à carreaux. Grand-Mère sort un melon, du fromage et une énorme tarte.<br>« La bleue, la rouge, la noire ! » compte Grand-Père. « Je n'ai plus de rivière assez difficile pour toi. »<br>{pet} pose sa pagaie et regarde l'eau. « On recommence demain ? »`;
Object.assign(T_STAGE, {
  'gardon-1': { start: "Il a plu très fort dans les Cévennes. Derrière le mono-kayak, le Gardon gonfle les joues : c'est la gardonnade, la crue surprise ! {pet} enfonce sa pagaie.", won: "La gardonnade s'étale sur les galets et fait des bulles. Entre les falaises, ça sent le thym.", hit: 'La gardonnade se rapproche !' },
  'gardon-2': { start: "Les cigales chantent si fort que la gardonnade se réveille. {pet} file entre les chênes verts et les buissons de romarin.", won: 'Les cigales se taisent, la gardonnade bâille. Voilà une jolie plage pour dormir.', hit: 'La gardonnade se rapproche !' },
  'gardon-3': { start: "Devant, un pont immense, avec des arches et encore des arches. Derrière, la gardonnade veut passer dessous la première !", won: '{pet} glisse sous la grande arche. La gardonnade, elle, lève la tête et oublie de couler.', hit: 'La gardonnade se rapproche !' },
  'gardon-4': { start: "Encore un effort jusqu'à Remoulins ! La gardonnade a pris son élan, et elle a mis ses plus grosses vagues.", won: "Remoulins ! La gardonnade dégonfle ses joues et redevient une petite rivière bien polie.", hit: 'La gardonnade se rapproche !' },
  'ardeche-1': { start: "L'Ardèche saute de pierre en pierre. Ses rapides ont de la mousse plein les dents et ils ont vu le mono-kayak.", won: "Les rapides s'essoufflent. {pet} essore ses moustaches et rit.", hit: 'Les rapides se rapprochent !' },
  'ardeche-2': { start: "Là-bas, une arche de pierre enjambe toute la rivière. Les rapides courent derrière {pet} pour y arriver avant elle.", won: "Le mono-kayak passe sous l'arche, et l'écho répond : « Bravo... avo... avo ! »", hit: 'Les rapides se rapprochent !' },
  'ardeche-3': { start: "Un virage à gauche, un virage à droite, encore un à gauche... Les rapides prennent les méandres à toute vitesse.", won: "Les rapides ont la tête qui tourne. Ils s'assoient dans un creux et laissent passer {pet}.", hit: 'Les rapides se rapprochent !' },
  'ardeche-4': { start: "Les dernières falaises ! Les rapides font leur plus gros bouillon pour arriver à Saint-Martin avant {pet}.", won: "Saint-Martin ! La rivière devient large et calme. Les rapides saluent et retournent jouer plus haut.", hit: 'Les rapides se rapprochent !' },
  'verdon-1': { start: "À Castellane, l'eau est verte et froide. Une brume blanche descend du canyon et tend ses longs doigts vers le mono-kayak.", won: 'La brume perd sa route entre deux rochers. {pet} entend déjà gronder le canyon.', hit: 'La brume se rapproche !' },
  'verdon-2': { start: "Le Couloir Samson ! Deux murs de pierre, et juste la place pour une pagaie. La brume se glisse derrière sans un bruit.", won: 'Le couloir est passé. La nuit tombe vite, au fond du canyon. Il faut monter le camp.', hit: 'La brume se rapproche !' },
  'verdon-3': { start: "Les falaises montent, montent, et cachent presque le ciel. La brume du canyon joue à cache-cache avec {pet}.", won: 'Un rayon de soleil descend entre les falaises. La brume cligne des yeux et recule.', hit: 'La brume se rapproche !' },
  'verdon-4': { start: "La dernière étape de la noire ! Au bout du canyon, quelque chose brille. La brume ne veut pas laisser {pet} le voir.", won: "La brume s'ouvre comme un rideau.", hit: 'La brume se rapproche !' }
});
/* Grand-Père raconte, après l'étape : jamais une question */
const T_TALE = {
  'gardon-3': "« Le Pont du Gard ! Les Romains l'ont bâti il y a presque deux mille ans, pendant l'Antiquité. Trois étages, près de 49 mètres de haut. Tout en haut, l'eau passait pour aller jusqu'à Nîmes : 50 kilomètres de voyage ! »",
  'ardeche-2': "« Celui-là, personne ne l'a construit. C'est la rivière qui a creusé la roche, toute seule, avec beaucoup de patience : 54 mètres de haut ! »",
  'ardeche-4': "« Tout près du Pont d'Arc, dans la grotte Chauvet, des humains de la Préhistoire ont peint des lions et des chevaux. Il y a 36 000 ans ! »",
  'verdon-3': "« Lève la tête ! Par endroits, le canyon descend jusqu'à 700 mètres. C'est l'un des plus grands d'Europe. »",
  'verdon-4': "« Ce lac, ce sont les hommes qui l'ont fait, avec un barrage, pour l'électricité. Avant, il y avait un village à cet endroit. »"
};
const T_VEIL = {
  gardon: { scene: "La nuit tombe. {pet} allume la lanterne. La flamme grandit, et dedans... une moustache ! « Qui va là ? Encore vous ? Bon. Puisque personne ne dort, j'ai des questions. »",
    good: "Dans la flamme, le garde se met au garde-à-vous et salue. « Bien répondu ! Je dormirai tranquille. »", bad: "« Hum ! On va revoir tout cela ensemble. De toute façon, je ne dors jamais. »", bye: "« Bonne nuit, et pas de bruit sous mes murs ! » La flamme redevient toute petite." },
  ardeche: { scene: "La lampe clignote : bip, bip, bip. « Connexion établie ! C'est le Routeur. Je m'ennuyais un peu. On joue ? »",
    good: "Le Routeur salue, et toutes ses lumières passent au vert. « Signal parfait, cinq barres sur cinq ! »", bad: "« Il reste un peu de friture sur la ligne. On renvoie ces paquets-là ? »", bye: "« Fin de transmission. Faites de beaux rêves ! » Bip. La lampe s'endort." },
  verdon: { scene: "Trois lumières dans la nuit noire. Le garde, le Routeur et le marchand parlent tous en même temps. « Chacun son tour ! » dit {pet}.",
    good: 'Le garde, le Routeur et le marchand saluent tous les trois. « Bravo ! » Pour une fois, ils sont d\'accord.', bad: '« Encore une petite question ! » disent les trois lumières. « Ou deux ! »', bye: "« Bonne nuit ! » « Bip ! » « Que les étoiles veillent sur vous. » Une à une, les trois lumières s'éteignent." }
};
/* À la veillée, les phrases d'encouragement sans pièce d'astrolabe ni levier */
const T_VEIL_PRAISE = { G: ['« Juste ! »', '« Ma foi, bien répondu ! »', '« Hum. Exact. »', '« Instruite, en effet ! »'], L: ['« Bip ! Reçu. »', '« Paquet accepté ! »', '« Signal parfait. »'], V: ['« Très juste. »', '« Quel plaisir de parler avec vous ! »', '« Exactement ! »', '« Les étoiles sont avec vous. »'] };
const SOUVENIR = { gardon: { name: 'Une pièce romaine', from: 'le Gardon' }, ardeche: { name: 'Un petit cheval peint sur une pierre', from: "l'Ardèche" }, verdon: { name: 'Un galet turquoise', from: 'le Verdon' } };
