/* Socle des données : chaque fichier de période appelle HDF.add({...}).
   Format compact :
   ev   : [année, titre, description, 'a' si date approximative]
   pers : [nom, dates, rôle, biographie, [indice difficile, indice moyen, indice facile]]
   qcm  : [question, bonne réponse, [3 mauvaises réponses], explication]
   vf   : [affirmation, vrai/faux, explication]
   savez: ["Anecdote « Le saviez-vous ? »"]
   sources: ["D'où vient ce qu'on sait : sources principales du chapitre"]

   Fiabilité : le 4e élément d'un événement peut contenir "a" (date approximative),
   "l" (légende) ou "d" (débattu ou en partie légendaire), par exemple "al".
   Un personnage peut avoir un 6e élément "l" ou "d".

   Les fichiers d'enrichissement appellent HDF.enrichir(id, {...}) : les nouveaux
   éléments sont AJOUTÉS EN FIN de liste, pour que les identifiants des cartes
   mémoire déjà révisées (fondés sur la position) ne changent pas. L'affichage
   trie ensuite les dates par année.

   Bases transversales :
   citations : [texte, auteur, année, contexte, id du chapitre]
   lexique   : [terme, définition, id du chapitre]
*/
/* Une « collection » est un parcours complet : France, Monde, et demain d'autres pays.
   Chacune a ses chapitres, ses bases transversales et ses textes d'interface.
   L'appli travaille sur une seule collection à la fois (voir js/app.js). */
window.COLLECTIONS = window.COLLECTIONS || {};
window.creerCollection = function (meta) {
  const c = {
    ...meta,
    periodes: [], citations: [], lexique: [], monde: [], documents: [], lieux: [], themes: [], recits: [], souverains: [],
    wiki: { pers: {}, chap: {}, ev: {} },
    add(p) { p.savez = p.savez || []; p.sources = p.sources || []; this.periodes.push(p); },
    // Vie des gens : trois volets (gagner sa vie, croire, le pouvoir au quotidien) + questions.
    vivre(id, travail, croire, pouvoir, plus = {}) {
      const p = this.periodes.find((x) => x.id === id);
      if (!p) throw new Error("Chapitre inconnu : " + id);
      p.vie = [["Gagner sa vie", travail], ["Croire", croire], ["Le pouvoir au quotidien", pouvoir]];
      this.enrichir(id, plus);
    },
    enrichir(id, plus) {
      const p = this.periodes.find((x) => x.id === id);
      if (!p) throw new Error("Chapitre inconnu : " + id);
      for (const k of ["lecons", "ev", "pers", "qcm", "vf", "savez", "sources"]) if (plus[k]) p[k].push(...plus[k]);
    },
    // Ajoute un repère de fiabilité à un événement ("ev") ou à un personnage ("pers") existant.
    marquer(id, type, titre, repere) {
      const p = this.periodes.find((x) => x.id === id);
      const x = p && p[type].find((e) => (type === "ev" ? e[1] : e[0]) === titre);
      if (!x) throw new Error(`Introuvable : ${id} / ${titre}`);
      const i = type === "ev" ? 3 : 5;
      x[i] = [...new Set(((x[i] || "") + repere).split(""))].join("");
    },
  };
  window.COLLECTIONS[meta.id] = c;
  return c;
};

window.HDF = window.creerCollection({
  id: "france",
  nom: "France",
  marque: "Chroniques de France",
  accroche: "L'histoire de France, de Lascaux à nos jours.",
  cle: "chroniques-de-france-v1",
  // L'autre collection affichée en regard dans la frise croisée.
  autre: "Monde",
  dansAutre: "dans le monde",
  croiseTitre: "France et monde",
  lienAvec: "Lien avec la France",
  croiseIntro: "Deux histoires côte à côte. À gauche ce qui se passe en France, à droite ailleurs ; chaque événement du monde dit ce qu'il change pour la France.",
  carteNom: "Carte de France",
  seuilKm: 300,
  tour: ["carte", "Tour de France"],
  eres: [
    ["antique", "amphore", "Antiquaire", "Préhistoire et Antiquité"],
    ["medieval", "chateau", "Médiéviste", "Moyen Âge"],
    ["moderne", "soleil", "Courtisan", "Temps modernes"],
    ["revolution", "drapeau", "Sans-culotte", "Révolution et Empire"],
    ["xix", "train", "Enfant du siècle", "XIXe siècle"],
    ["xx", "monde", "Contemporain", "XXe et XXIe siècles"],
  ],
});
Object.assign(window.HDF, {
  // [nom, début, fin, régime ou dynastie]
  souverains: [
    ["Clovis Ier", 481, 511, "Mérovingiens"],
    ["Clotaire II", 613, 629, "Mérovingiens"],
    ["Dagobert Ier", 629, 639, "Mérovingiens"],
    ["Childéric III", 743, 751, "Mérovingiens"],
    ["Pépin le Bref", 751, 768, "Carolingiens"],
    ["Charlemagne", 768, 814, "Carolingiens"],
    ["Louis Ier le Pieux", 814, 840, "Carolingiens"],
    ["Charles II le Chauve", 843, 877, "Carolingiens"],
    ["Louis II le Bègue", 877, 879, "Carolingiens"],
    ["Louis III et Carloman II", 879, 884, "Carolingiens"],
    ["Charles le Gros", 884, 888, "Carolingiens"],
    ["Eudes", 888, 898, "Robertiens"],
    ["Charles III le Simple", 898, 922, "Carolingiens"],
    ["Robert Ier", 922, 923, "Robertiens"],
    ["Raoul", 923, 936, "Bosonides"],
    ["Louis IV d'Outremer", 936, 954, "Carolingiens"],
    ["Lothaire", 954, 986, "Carolingiens"],
    ["Louis V le Fainéant", 986, 987, "Carolingiens"],
    ["Hugues Capet", 987, 996, "Capétiens"],
    ["Robert II le Pieux", 996, 1031, "Capétiens"],
    ["Henri Ier", 1031, 1060, "Capétiens"],
    ["Philippe Ier", 1060, 1108, "Capétiens"],
    ["Louis VI le Gros", 1108, 1137, "Capétiens"],
    ["Louis VII le Jeune", 1137, 1180, "Capétiens"],
    ["Philippe II Auguste", 1180, 1223, "Capétiens"],
    ["Louis VIII le Lion", 1223, 1226, "Capétiens"],
    ["Louis IX (Saint Louis)", 1226, 1270, "Capétiens"],
    ["Philippe III le Hardi", 1270, 1285, "Capétiens"],
    ["Philippe IV le Bel", 1285, 1314, "Capétiens"],
    ["Louis X le Hutin", 1314, 1316, "Capétiens"],
    ["Jean Ier le Posthume", 1316, 1316, "Capétiens"],
    ["Philippe V le Long", 1316, 1322, "Capétiens"],
    ["Charles IV le Bel", 1322, 1328, "Capétiens"],
    ["Philippe VI de Valois", 1328, 1350, "Valois"],
    ["Jean II le Bon", 1350, 1364, "Valois"],
    ["Charles V le Sage", 1364, 1380, "Valois"],
    ["Charles VI le Fol", 1380, 1422, "Valois"],
    ["Charles VII le Victorieux", 1422, 1461, "Valois"],
    ["Louis XI", 1461, 1483, "Valois"],
    ["Charles VIII", 1483, 1498, "Valois"],
    ["Louis XII", 1498, 1515, "Valois"],
    ["François Ier", 1515, 1547, "Valois"],
    ["Henri II", 1547, 1559, "Valois"],
    ["François II", 1559, 1560, "Valois"],
    ["Charles IX", 1560, 1574, "Valois"],
    ["Henri III", 1574, 1589, "Valois"],
    ["Henri IV", 1589, 1610, "Bourbons"],
    ["Louis XIII", 1610, 1643, "Bourbons"],
    ["Louis XIV", 1643, 1715, "Bourbons"],
    ["Louis XV", 1715, 1774, "Bourbons"],
    ["Louis XVI", 1774, 1792, "Bourbons"],
    ["Napoléon Bonaparte (Premier consul)", 1799, 1804, "Consulat"],
    ["Napoléon Ier", 1804, 1815, "Premier Empire"],
    ["Louis XVIII", 1815, 1824, "Restauration"],
    ["Charles X", 1824, 1830, "Restauration"],
    ["Louis-Philippe Ier", 1830, 1848, "Monarchie de Juillet"],
    ["Louis-Napoléon Bonaparte (président)", 1848, 1852, "IIe République"],
    ["Napoléon III", 1852, 1870, "Second Empire"],
    ["Adolphe Thiers", 1871, 1873, "IIIe République"],
    ["Patrice de Mac Mahon", 1873, 1879, "IIIe République"],
    ["Jules Grévy", 1879, 1887, "IIIe République"],
    ["Sadi Carnot", 1887, 1894, "IIIe République"],
    ["Jean Casimir-Perier", 1894, 1895, "IIIe République"],
    ["Félix Faure", 1895, 1899, "IIIe République"],
    ["Émile Loubet", 1899, 1906, "IIIe République"],
    ["Armand Fallières", 1906, 1913, "IIIe République"],
    ["Raymond Poincaré", 1913, 1920, "IIIe République"],
    ["Paul Deschanel", 1920, 1920, "IIIe République"],
    ["Alexandre Millerand", 1920, 1924, "IIIe République"],
    ["Gaston Doumergue", 1924, 1931, "IIIe République"],
    ["Paul Doumer", 1931, 1932, "IIIe République"],
    ["Albert Lebrun", 1932, 1940, "IIIe République"],
    ["Philippe Pétain (chef de l'État français)", 1940, 1944, "Régime de Vichy"],
    ["Charles de Gaulle (Gouvernement provisoire)", 1944, 1946, "GPRF"],
    ["Vincent Auriol", 1947, 1954, "IVe République"],
    ["René Coty", 1954, 1959, "IVe République"],
    ["Charles de Gaulle", 1959, 1969, "Ve République"],
    ["Georges Pompidou", 1969, 1974, "Ve République"],
    ["Valéry Giscard d'Estaing", 1974, 1981, "Ve République"],
    ["François Mitterrand", 1981, 1995, "Ve République"],
    ["Jacques Chirac", 1995, 2007, "Ve République"],
    ["Nicolas Sarkozy", 2007, 2012, "Ve République"],
    ["François Hollande", 2012, 2017, "Ve République"],
    ["Emmanuel Macron", 2017, null, "Ve République"]
  ]
});
