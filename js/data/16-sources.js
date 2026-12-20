/* Légendes, débats et sources : d'où vient ce qu'on sait. */

// Ambigat et ses neveux : une légende rapportée par Tite-Live.
HDF.enrichir("gaule", {
  ev: [
    [-600, "Légende d'Ambigat et de ses neveux", "Selon Tite-Live, le roi des Bituriges envoie Bellovèse en Italie et Ségovèse en Germanie : souvenir des migrations celtiques.", "al"]
  ],
  pers: [
    ["Ambigat", "vers 600 av. J.-C. (légende)", "Roi légendaire des Bituriges", "Selon Tite-Live, ce roi du peuple de Bourges domine la Gaule celtique. Son royaume étant surpeuplé, il envoie ses deux neveux chercher de nouvelles terres. Aucune autre source ne le mentionne : c'est un personnage de légende.",
      ["Mon nom n'apparaît que chez un historien romain qui écrit cinq siècles plus tard.", "Mon peuple, les Bituriges, vivait autour de l'actuelle Bourges.", "J'ai envoyé mes neveux Bellovèse et Ségovèse chercher de nouvelles terres."], "l"],
    ["Bellovèse", "vers 600 av. J.-C. (légende)", "Neveu d'Ambigat, fondateur légendaire de Milan", "Fils de la sœur d'Ambigat, il aurait franchi les Alpes avec des Celtes de plusieurs peuples et fondé Mediolanum, l'actuelle Milan. Le récit garde le souvenir réel de l'installation des Celtes en Italie du Nord.",
      ["Mon frère Ségovèse est parti vers la forêt Hercynienne.", "J'aurais franchi les Alpes à la tête de nombreux Celtes.", "Selon la légende, j'ai fondé Milan."], "l"]
  ],
  qcm: [
    ["Selon la légende rapportée par Tite-Live, quelle ville Bellovèse aurait-il fondée ?", "Milan", ["Lyon", "Marseille", "Rome"], "Mediolanum est bien une ville d'origine celtique, mais le récit de sa fondation par Bellovèse est légendaire."]
  ],
  vf: [
    ["L'existence du roi Ambigat est prouvée par l'archéologie.", false, "Il n'est connu que par Tite-Live, qui écrit cinq siècles plus tard : c'est une légende."]
  ],
  savez: [
    "Tite-Live raconte que Ségovèse, frère de Bellovèse, partit vers la forêt Hercynienne, au cœur de la Germanie : un récit légendaire des migrations celtiques."
  ]
});
HDF.monde.push([-600, "Fondation légendaire de Milan", "Europe", "Selon Tite-Live, le Celte Bellovèse fonde Mediolanum dans la plaine du Pô.", "Bellovèse serait le neveu d'Ambigat, roi des Bituriges de la région de Bourges : un lien légendaire entre Gaule et Italie.", "gaule", "al"]);

// Repères de fiabilité sur le contenu existant.
HDF.marquer("merovingiens", "ev", "Baptême de Clovis à Reims", "d");
HDF.marquer("merovingiens", "ev", "Bataille de Poitiers", "d");
HDF.marquer("carolingiens", "pers", "Roland", "d");

// D'où vient ce qu'on sait ?
const SOURCES = {
  prehistoire: ["Aucun texte : tout vient de l'archéologie, des fouilles de grottes et de campements.", "La datation par le carbone 14 et l'étude des sédiments permettent de dater outils, os et peintures.", "Les savants débattent encore du sens des peintures : chasse, magie, récits, calendriers ?"],
  gaule: ["Les Gaulois n'ont presque rien écrit sur eux-mêmes : on les connaît surtout par leurs ennemis grecs et romains, comme César.", "Jules César, Commentaires sur la guerre des Gaules : un témoin direct, mais qui écrit pour sa propre gloire.", "L'archéologie (Bibracte, Alésia, Vix) corrige et complète les textes ; les inscriptions latines racontent la Gaule romaine."],
  merovingiens: ["Grégoire de Tours, Histoire des Francs : un évêque qui écrit un siècle après Clovis et veut édifier ses lecteurs.", "La loi salique et les actes des conciles montrent le droit et l'Église de l'époque.", "Les nécropoles et leurs objets funéraires renseignent sur la vie quotidienne."],
  carolingiens: ["Éginhard, Vie de Charlemagne : un proche de l'empereur, admiratif.", "Les capitulaires, lois écrites, et les Annales royales tenues à la cour.", "Les manuscrits copiés dans les monastères, qui nous ont transmis l'essentiel des textes antiques."],
  capetiens: ["Les chartes : actes de donation, de vente ou de privilège, conservés par milliers dans les abbayes.", "Les chroniqueurs : Suger pour Louis VI, Rigord pour Philippe Auguste, Joinville pour Saint Louis.", "Les cathédrales, châteaux et sceaux sont aussi des sources."],
  centans: ["Jean Froissart, Chroniques : un récit vivant de la chevalerie, souvent favorable aux Anglais.", "Les procès de Jeanne d'Arc (condamnation en 1431, réhabilitation en 1456) : ses paroles ont été notées par des greffiers.", "Les registres d'impôts et de comptes mesurent les ravages de la guerre et de la peste."],
  renaissance: ["Les ordonnances royales, comme celle de Villers-Cotterêts.", "Les Mémoires de Philippe de Commynes, conseiller de Louis XI.", "Les livres imprimés, plus nombreux, diffusent idées, gravures et cartes."],
  religion: ["Les édits de pacification et les pamphlets des deux camps.", "Les Essais de Montaigne et les écrits d'Agrippa d'Aubigné, témoins engagés.", "Les récits de massacres sont souvent écrits par l'un des deux camps : il faut les croiser."],
  grandsiecle: ["Les Mémoires de Saint-Simon et les lettres de Madame de Sévigné, témoins de la cour.", "Les archives de l'administration de Colbert : comptes, enquêtes, correspondances.", "Les registres paroissiaux (baptêmes, mariages, sépultures) permettent d'étudier la population."],
  lumieres: ["L'Encyclopédie et les livres des philosophes, souvent publiés à l'étranger pour échapper à la censure.", "Les correspondances, comme les milliers de lettres de Voltaire.", "Les cahiers de doléances de 1789, rédigés dans tout le royaume."],
  revolution: ["Les débats des assemblées, publiés dans les Archives parlementaires.", "Des centaines de journaux, de toutes tendances.", "Les témoignages et mémoires sont souvent écrits après coup pour se justifier."],
  empire: ["La correspondance de Napoléon : des dizaines de milliers de lettres.", "Les bulletins de la Grande Armée : des textes de propagande.", "Le Mémorial de Sainte-Hélène, dicté en exil : Napoléon y construit sa propre légende."],
  monarchies: ["La presse, qui se développe malgré la censure.", "Les grandes enquêtes sociales, comme celle du docteur Villermé.", "Les premiers recensements et les premières photographies."],
  secondempire: ["La photographie se répand : portraits, chantiers d'Haussmann, guerres.", "Les statistiques officielles de l'industrie et des chemins de fer.", "Les opposants en exil, comme Victor Hugo, offrent un regard critique."],
  troisieme: ["La presse de masse, avec des journaux tirés à plus d'un million d'exemplaires.", "Les débats parlementaires et les archives de police.", "Les photographies et les premiers films."],
  grandeguerre: ["Les lettres et carnets de millions de soldats.", "Les journaux des marches et opérations des régiments.", "La presse, censurée et pleine de « bourrage de crâne », doit être lue avec prudence."],
  entredeuxguerres: ["La radio et les actualités filmées.", "La presse et les débats parlementaires.", "Les archives des syndicats et des partis."],
  secondeguerre: ["Les archives de Vichy, de l'occupant et de la France libre, ouvertes peu à peu.", "La presse clandestine et les émissions de la BBC.", "Les témoignages de résistants et de déportés, essentiels pour comprendre la Shoah."],
  quatrieme: ["Les archives publiques, la presse et la radio.", "Les premiers sondages d'opinion.", "Pour la décolonisation, il faut aussi lire les sources des peuples colonisés."],
  cinquieme: ["La télévision, conservée par l'Institut national de l'audiovisuel.", "Les sondages et les résultats électoraux.", "Des archives encore en cours d'ouverture, notamment sur la guerre d'Algérie."],
  aujourdhui: ["Les médias et internet : une masse d'informations qu'il faut trier et vérifier.", "Des archives publiques encore fermées pendant 25 à 75 ans selon les documents.", "Les témoins sont vivants : l'histoire récente reste en débat."]
};
for (const id in SOURCES) HDF.enrichir(id, { sources: SOURCES[id] });
