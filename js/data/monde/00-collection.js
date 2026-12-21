/* Collection « Monde » : l'histoire de l'humanité, découpée par grandes époques.
   Mêmes formats que la collection France (voir js/data/00-core.js). */
window.HM = window.creerCollection({
  id: "monde",
  nom: "Monde",
  marque: "Chroniques du monde",
  accroche: "L'histoire du monde, de Lucy à nos jours.",
  cle: "chroniques-monde-v1",
  autre: "France",
  dansAutre: "en France",
  croiseTitre: "Monde et France",
  lienAvec: "Lien avec le monde",
  croiseIntro: "Deux histoires côte à côte. À gauche ce qui se passe dans le monde, à droite au même moment en France.",
  carteNom: "Carte du monde",
  seuilKm: 2000,
  tour: ["monde", "Tour du monde"],
  eres: [
    ["m-origines", "biface", "Paléontologue", "Origines et premières civilisations"],
    ["m-antiquite", "colonne", "Helléniste", "Antiquité"],
    ["m-moyenage", "arche", "Voyageur de la soie", "Moyen Âge"],
    ["m-moderne", "voilier", "Navigateur", "Le monde connecté"],
    ["m-revolutions", "engrenage", "Ingénieur", "Âge des révolutions"],
    ["m-xx", "fusee", "Citoyen du monde", "XXe et XXIe siècles"],
  ],
});
