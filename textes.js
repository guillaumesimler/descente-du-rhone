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
