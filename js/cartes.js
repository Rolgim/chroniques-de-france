/* Cartes à collectionner (mode solo).
   Trois sortes de cartes, tirées des données des deux histoires :
     - les personnages (valeurs fixées à la main dans js/cartes-valeurs.js),
     - les grands événements illustrés par un tableau ou repris dans les fils rouges,
     - les lieux, montrés sur une petite carte.
   Cinq raretés, attribuées par importance à l'intérieur de chaque histoire et de chaque sorte.
   Les boosters se gagnent en remplissant des objectifs de jeu (voir js/app.js).
   La collection est commune aux deux histoires et rangée à part de la progression. */
(function () {
  "use strict";

  const CLE = "chroniques-cartes-v2";
  const STATS = [["pouvoir", "Pouvoir"], ["savoir", "Savoir"], ["audace", "Audace"], ["renom", "Renommée"]];

  const RARETES = [
    ["commune", "Commune"],
    ["peu", "Peu commune"],
    ["rare", "Rare"],
    ["epique", "Épique"],
    ["legendaire", "Légendaire"],
  ];
  const RANG = Object.fromEntries(RARETES.map((r, i) => [r[0], i]));
  // Part de chaque rareté dans une histoire, de la plus prestigieuse à la plus courante.
  const PARTS = [["legendaire", 0.06], ["epique", 0.12], ["rare", 0.22], ["peu", 0.28], ["commune", 1]];

  const SORTES = { p: ["Personnage", "Personnages"], e: ["Événement", "Événements"], l: ["Lieu", "Lieux"], o: ["Œuvre", "Œuvres et trésors"] };

  // [id, nom, icône, motif reconnu dans le rôle]
  const FAMILLES = [
    ["souverain", "Gouvernant", "rois", /\broi\b|\brois\b|\breine\b|empereur|impératrice|pharaon|sultan|calife|tsar|shogun|\bkhan\b|président|chancelier|premier ministre|première ministre|dirigeant|souverain|régent|\bprince|\bduc\b|duchesse|monarque|\bconsul\b|maire du palais|ministre|homme d'état|chef du gouvernement|chef de l'état/i],
    ["guerrier", "Guerrier", "epees", /général|maréchal|chef de guerre|conquistador|militaire|connétable|amiral|soldat|chevalier|conquérant|guerri|capitaine|aviat|pilote/i],
    ["croyant", "Croyant", "lampe", /saint|sainte|prophète|évêque|pape|moine|abbé|abbesse|prêtre|religieu|théolog|réformateur|bouddha|apôtre|cardinal|pasteur|prédicat|mystique|ermite/i],
    ["savant", "Savant", "compas", /savant|mathémati|astronom|médecin|physicien|chimiste|ingénieur|invent|naturaliste|paléo|généticien|philosophe|scientifique|biologiste|chercheu|géographe|cartographe|archéolog|économiste|historien|informaticien/i],
    ["artiste", "Artiste", "palette", /poète|poétesse|écrivain|romanc|peintre|sculpt|compositeur|musicien|architecte|dramaturge|cinéaste|chanteu|autrice|auteur|actric|acteur|photograph|danseu|conteu|couturi|styliste/i],
    ["explorateur", "Explorateur", "boussole", /navigat|explorat|voyageu|cosmonaute|astronaute|aventuri/i],
    ["insoumis", "Insoumis", "drapeau", /révolution|militant|abolition|syndical|féminis|résist|insurg|rebelle|opposant|libérat|indépendance|droits|esclave|révolté|tribun|leader/i],
  ];
  const FAMILLE_DEFAUT = ["figure", "Figure", "losange", null];
  const M = (fam, noms) => noms.split("|").map((n) => [n, fam]);
  // Personnages dont le rôle, écrit comme un surnom, ne dit pas la famille.
  const MANUEL = Object.fromEntries([
    ...M("guerrier", "Henri de Guise|Le général Leclerc|Vercingétorix|Brennus|Roland|Le maréchal Ney|Joseph Joffre|Lazare Carnot|Jeanne d'Arc|Jacques de Molay|Gengis Khan"),
    ...M("souverain", "Hugues Capet|Charles de Gaulle|Aristide Briand|Charles VII|Charles VI|Louis XI|Louis XIII|Louis XV|Marie-Louise d'Autriche|Cyrus le Grand|Sargon d'Akkad|Périclès|Sun Yat-sen|Mustafa Kemal Atatürk|Soundiata Keïta|Jean-Jacques Dessalines|Sully|Talleyrand|Joseph Fouché|Édouard Daladier|Léon Blum|Georges Clemenceau|Pierre Mendès France|Édith Cresson|Christiane Taubira|Jules Ferry|Le baron Haussmann|Jean Zay|Léo Lagrange|Robert Schuman|Jean Monnet|Jacques Delors|Madame de Maintenon|Colbert|Kofi Annan"),
    ...M("croyant", "Sainte Radegonde|Suger|Sainte Geneviève|Sainte Blandine|Saint Éloi|L'abbé Pierre|Siddhartha Gautama, le Bouddha|Khadija|Pierre Cauchon"),
    ...M("savant", "L'abbé Henri Breuil|Jacques Boucher de Perthes|Éginhard|Montesquieu|Denis Diderot|Jean-François Champollion|Confucius"),
    ...M("artiste", "Pierre de Ronsard|Joséphine Baker|Christine de Pizan|Jean de La Fontaine|Victor Hugo|Sarah Bernhardt|Coluche|Léonard de Vinci|Madame de Pompadour"),
    ...M("insoumis", "Étienne Marcel|La Fayette|Maximilien Robespierre|Jean-Paul Marat|Mirabeau|Charlotte Corday|Louise Michel|Jean Jaurès|Blaise Diagne|Simone Veil|Messali Hadj|Pierre Poujade|Daniel Cohn-Bendit|Marie-Madeleine Fourcade|Simón Bolívar|Giuseppe Garibaldi|Wangari Maathai|Raoul Wallenberg|Alfred Dreyfus"),
    ...M("explorateur", "Samuel de Champlain|Bellovèse|Marcel Ravidat"),
  ]);

  // Cartes qui montraient deux fois la même chose : [carte retirée, carte gardée].
  // Celles déjà gagnées passent sur la carte gardée.
  const FUSIONS = [
    ["france:e:Homme de Tautavel", "france:p:L'homme de Tautavel"],
    ["france:e:Dame de Brassempouy", "france:p:La Dame de Brassempouy"],
    ["france:e:Peintures de la grotte Chauvet", "france:l:Grotte Chauvet"],
    ["france:e:Mains peintes de la grotte Cosquer", "france:l:Grotte Cosquer"],
    ["france:e:Peintures de la grotte de Lascaux", "france:l:Lascaux"],
    ["france:e:Peintures de la grotte de Niaux", "france:o:Grotte de Niaux"],
    ["france:e:Cairn de Barnenez", "france:l:Barnenez"],
    ["france:e:Alignements de Carnac", "france:l:Carnac"],
    ["france:e:Pharamond, premier roi légendaire des Francs", "france:p:Pharamond"],
    ["france:l:Gévaudan", "france:e:La Bête du Gévaudan"],
    ["france:e:Childéric III, dernier roi mérovingien", "france:p:Childéric III"],
    ["monde:e:Lucy", "monde:p:Lucy"],
    ["monde:e:Toumaï vit au Tchad", "monde:p:Toumaï"],
    ["monde:l:Toumaï (désert du Djourab)", "monde:p:Toumaï"],
    ["monde:o:Maîtrise du feu", "monde:e:Maîtrise du feu"],
    ["monde:e:Sargon d'Akkad", "monde:p:Sargon d'Akkad"],
    ["monde:e:Akhenaton", "monde:p:Akhenaton"],
    ["monde:e:Règne d'Hatchepsout", "monde:p:Hatchepsout"],
    ["monde:l:Göbekli Tepe", "monde:e:Göbekli Tepe"],
    ["monde:l:Çatal Höyük", "monde:e:Çatal Höyük"],
    ["monde:e:Code de Hammurabi", "monde:o:Code de Hammurabi"],
    ["monde:e:L'armée de terre cuite", "monde:o:Armée de terre cuite"],
    ["monde:l:Xi'an (armée de terre cuite)", "monde:o:Armée de terre cuite"],
    ["monde:o:Maison de la sagesse", "monde:e:La Maison de la sagesse"],
    ["monde:o:Sūtra du Diamant", "monde:e:Le Sutra du diamant"],
    ["monde:o:Le Dit du Genji", "monde:e:Le Dit du Genji"],
    ["monde:l:Lalibela", "monde:e:Églises de Lalibela"],
    ["monde:l:Cahokia", "monde:e:Cahokia"],
    ["monde:e:Galion de Manille", "monde:o:Galion de Manille"],
    ["monde:o:Mayflower", "monde:e:Le Mayflower"],
    ["monde:e:Constitution des États-Unis", "monde:o:Constitution des États-Unis"],
    ["monde:e:Déclaration d'indépendance des États-Unis", "monde:o:Déclaration d'indépendance"],
    ["monde:o:L'Origine des espèces", "monde:e:L'Origine des espèces"],
    ["monde:l:Pearl Harbor", "monde:e:Pearl Harbor"],
    ["monde:e:Spoutnik", "monde:o:Spoutnik 1"],
    ["monde:l:Agra (Taj Mahal)", "monde:o:Taj Mahal"],
    ["monde:e:Teotihuacan à son apogée", "monde:l:Teotihuacan"],
    ["monde:e:Grand Zimbabwe à son apogée", "monde:l:Grand Zimbabwe"],
    ["monde:e:Règne de Justinien", "monde:p:Justinien"],
  ];
  // Un même nom pour deux choses différentes : on précise, sans changer l'identifiant.
  const NOMS = { "france:o:Notre-Dame de Paris": "Notre-Dame de Paris, le roman", "france:l:Saint-Denis": "Basilique de Saint-Denis" };

  // Petit hachage stable (FNV-1a) : mêmes résultats sur tous les appareils.
  function hache(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const compte = (texte, mot) => (mot.length < 3 ? 0 : texte.split(mot).length - 1);

  // Attribue les raretés par rang d'importance, sorte par sorte.
  // Les cartes déjà classées à la main gardent leur rareté et comptent dans les quotas.
  function classer(cartes) {
    const restantes = [...cartes].filter((c) => !c.rarete).sort((a, b) => b.poids - a.poids || hache(a.id) - hache(b.id));
    let seuil = 0;
    for (const [r, part] of PARTS) {
      seuil += part;
      const quota = r === "commune" ? Infinity : Math.round(seuil * cartes.length) - cartes.filter((c) => c.rarete && RANG[c.rarete] >= RANG[r]).length;
      for (let k = 0; k < quota && restantes.length; k++) restantes.shift().rarete = r;
    }
  }

  let CAT = null;
  function catalogue() {
    if (CAT) return CAT;
    const V = window.VALEURS_CARTES || {};
    const exclus = new Set([...(V.exclus || []), ...(V.exclusAutres || [])]);
    const liste = [];
    for (const col of Object.values(window.COLLECTIONS || {})) {
      const texte = [
        ...col.periodes.flatMap((p) => [p.intro, ...p.lecons.map((l) => l[1]), ...p.ev.map((e) => e[1] + " " + e[2]), ...p.pers.map((x) => x[3]), ...(p.vie || []).map((v) => v[1])]),
        ...(col.citations || []).map((c) => c[1] + " " + c[3]),
      ].join(" \n ").toLowerCase();
      const fils = new Set(col.filsCartes || []); // fils rouges d'origine : les ajouts ne changent pas les raretés
      const liens = new Set(Object.keys(col.liens || {}));
      const wikiEv = (col.wiki && col.wiki.ev) || {};
      const valeurs = V[col.id] || {};
      const pers = [], evs = [], lieux = [], oeuvres = [];
      const vus = new Set();
      const PLUS = window.CARTES_PLUS || {};
      // Tous les rois, y compris ceux qu'aucune leçon ne présente : chacun dans le chapitre où commence son règne.
      const titresPers = new Set(Object.values((col.wiki && col.wiki.pers) || {}));
      const rois = col.id === "france" ? (PLUS.rois || []).filter((r) => !titresPers.has(r[4])) : [];
      const souverain = FAMILLES.find((f) => f[0] === "souverain");

      col.periodes.forEach((p) => {
        p.pers.forEach((x) => {
          if (vus.has("p" + x[0]) || exclus.has(`${col.id}:${x[0]}`)) return;
          vus.add("p" + x[0]);
          const v = valeurs[x[0]] || [50, 50, 50, 40];
          const fam = (MANUEL[x[0]] && FAMILLES.find((f) => f[0] === MANUEL[x[0]])) || FAMILLES.find((f) => f[3].test(x[2])) || FAMILLE_DEFAUT;
          pers.push({ id: `${col.id}:p:${x[0]}`, sorte: "p", col: col.id, colNom: col.nom, pid: p.id, chapitre: p.titre, nom: x[0], date: x[1], role: x[2], desc: x[3], fiab: x[5] || "", fam,
            stats: { pouvoir: v[0], savoir: v[1], audace: v[2], renom: v[3] }, wiki: col.wiki && col.wiki.pers[x[0]], poids: v[3] * 10 + (v[0] + v[1] + v[2]) / 30 });
        });
        rois.filter((r) => { const an = parseInt(r[1], 10); return an >= p.debut && an < p.fin; }).forEach((r) => {
          if (vus.has("p" + r[0])) return;
          vus.add("p" + r[0]);
          const v = r[5];
          pers.push({ id: `${col.id}:p:${r[0]}`, sorte: "p", col: col.id, colNom: col.nom, pid: p.id, chapitre: p.titre, nom: r[0], date: r[1], role: r[2], desc: r[3], fiab: "", fam: souverain,
            stats: { pouvoir: v[0], savoir: v[1], audace: v[2], renom: v[3] }, wiki: r[4], poids: v[3] * 10 + (v[0] + v[1] + v[2]) / 30 });
        });
        p.ev.forEach((e) => {
          // Tous les événements ; ceux illustrés, repris dans un fil rouge ou reliés à l'autre histoire pèsent plus lourd.
          const enFil = fils.has(`${p.id}:${e[0]}`);
          if (vus.has("e" + e[1]) || exclus.has(`${col.id}:e:${e[1]}`)) return;
          vus.add("e" + e[1]);
          const poids = (wikiEv[e[1]] ? 3 : 0) + (enFil ? 3 : 0) + (liens.has(e[1]) ? 2 : 0) + compte(texte, e[1].toLowerCase()) + (hache(e[1]) % 100) / 100;
          evs.push({ id: `${col.id}:e:${e[1]}`, sorte: "e", col: col.id, colNom: col.nom, pid: p.id, chapitre: p.titre, nom: e[1], annee: e[0], desc: e[2], fiab: e[3] || "", wiki: wikiEv[e[1]], poids });
        });
      });
      (col.lieux || []).forEach((l) => {
        const p = col.periodes.find((x) => x.id === l[5]);
        if (!p || vus.has("l" + l[0]) || exclus.has(`${col.id}:l:${l[0]}`)) return;
        vus.add("l" + l[0]);
        const court = l[0].split(" (")[0].toLowerCase();
        lieux.push({ id: `${col.id}:l:${l[0]}`, sorte: "l", col: col.id, colNom: col.nom, pid: l[5], chapitre: p.titre, nom: l[0], lat: l[1], lon: l[2], annee: l[3], desc: l[4], fiab: l[6] || "", poids: compte(texte, court) + (hache(l[0]) % 100) / 100 });
      });

      // Œuvres, monuments, objets, inventions et textes, rangés par chapitre (le premier cité est le plus célèbre).
      for (const [pid, liste] of Object.entries((PLUS.oeuvres || {})[col.id] || {})) {
        const p = col.periodes.find((x) => x.id === pid);
        if (!p) continue;
        liste.forEach((o, i) => {
          if (vus.has("o" + o[0]) || exclus.has(`${col.id}:o:${o[0]}`)) return;
          vus.add("o" + o[0]);
          oeuvres.push({ id: `${col.id}:o:${o[0]}`, sorte: "o", col: col.id, colNom: col.nom, pid, chapitre: p.titre, nom: o[0], date: o[1], type: o[2], desc: o[3], wiki: o[4], fiab: "",
            poids: (liste.length - i) + compte(texte, o[0].toLowerCase()) / 2 + (hache(o[0]) % 100) / 100 });
        });
      }

      const rangs = (V.rangs || {})[col.id] || {};
      for (const [r, ids] of Object.entries(rangs)) for (const k of ids) {
        const c = [...evs, ...lieux, ...oeuvres].find((x) => `${x.sorte}:${x.nom}` === k);
        if (c) c.rarete = r; else if (typeof console !== "undefined") console.warn("Carte inconnue dans rangs :", col.id, k);
      }
      [pers, evs, lieux, oeuvres].forEach(classer);
      let toutes = [...pers, ...evs, ...lieux, ...oeuvres];
      toutes.forEach((c) => { if (!c.wiki) c.wiki = (PLUS.images || {})[c.id]; if (NOMS[c.id]) c.nom = NOMS[c.id]; });
      // Les doublons partent après le classement : les raretés ne bougent pas.
      for (const [ancien, garde] of FUSIONS) {
        const a = toutes.find((c) => c.id === ancien), b = toutes.find((c) => c.id === garde);
        if (!a || !b) continue;
        if (RANG[a.rarete] > RANG[b.rarete]) b.rarete = a.rarete;
        if (!b.wiki) b.wiki = a.wiki;
        toutes = toutes.filter((c) => c !== a);
      }
      // Deuxième série (js/cartes-suite.js), aux raretés choisies à la main.
      const familles = [...FAMILLES, FAMILLE_DEFAUT];
      for (const [pid, rangees] of Object.entries((window.CARTES_SUITE || {})[col.id] || {})) {
        const p = col.periodes.find((x) => x.id === pid);
        if (p) for (const r of rangees) {
          const base = { id: `${col.id}:${r[0]}:${r[2]}`, sorte: r[0], rarete: r[1], nom: r[2], col: col.id, colNom: col.nom, pid, chapitre: p.titre, fiab: "", suite: true, wiki: r[r.length - 1] || undefined };
          if (r[0] === "p") Object.assign(base, { date: r[3], role: r[4], fam: familles[r[5]], desc: r[7], stats: { pouvoir: r[6][0], savoir: r[6][1], audace: r[6][2], renom: r[6][3] } });
          else if (r[0] === "e") Object.assign(base, { annee: r[3], desc: r[4] });
          else Object.assign(base, { date: r[3], type: r[4], desc: r[5] });
          toutes.push(base);
        }
      }
      // Numérotation : par chapitre, puis personnages, événements, lieux.
      const ordreChap = Object.fromEntries(col.periodes.map((p, i) => [p.id, i]));
      const ordreSorte = { p: 0, e: 1, l: 2, o: 3 };
      toutes.sort((a, b) => ordreChap[a.pid] - ordreChap[b.pid] || ordreSorte[a.sorte] - ordreSorte[b.sorte]);
      toutes.forEach((c, i) => { c.num = i + 1; c.total = toutes.length; delete c.poids; });
      liste.push(...toutes);
    }
    CAT = { liste, parId: Object.fromEntries(liste.map((c) => [c.id, c])) };
    return CAT;
  }

  /* ---------- Boosters ----------
     Bronze : 5 cartes. Argent : 5 cartes, la dernière au moins rare.
     Or : 6 cartes, la dernière au moins épique. Légendaire : 6 cartes, la dernière légendaire.
     Poids de tirage par rareté : commune, peu commune, rare, épique, légendaire. */
  const BOOSTERS = {
    bronze: { nom: "Bronze", n: 5, poids: [58, 30, 10, 2, 0], min: 0 },
    argent: { nom: "Argent", n: 5, poids: [30, 34, 26, 9, 1], min: 2 },
    or: { nom: "Or", n: 6, poids: [12, 28, 32, 20, 8], min: 3 },
    legendaire: { nom: "Légendaire", n: 6, poids: [0, 0, 40, 40, 20], min: 4 },
  };

  // Cartes dont le titre a changé : on garde celles déjà gagnées.
  const RENOMMEES = [
    ["france:e:Exposition universelle de Paris", "france:e:Première Exposition universelle de Paris"],
    ["france:e:Démission du général de Gaulle", "france:e:De Gaulle quitte le gouvernement provisoire"],
  ];
  const remplacer = (d) => { E = { ...VIDE(), ...d }; migrer(); sauver(); };
  const VIDE = () => ({ cartes: {}, boosters: [], objectifs: {}, ouverts: 0, dorees: {}, equipe: [], duel: {} });
  let E = null;
  function migrer() {
    let change = false;
    for (const [ancien, nouveau] of [...RENOMMEES, ...FUSIONS]) {
      if (E.cartes[ancien]) { E.cartes[nouveau] = (E.cartes[nouveau] || 0) + E.cartes[ancien]; delete E.cartes[ancien]; change = true; }
      if (E.dorees[ancien]) { E.dorees[nouveau] = 1; delete E.dorees[ancien]; change = true; }
    }
    if (change) sauver();
    return E;
  }
  function etat() {
    if (E) return E;
    E = VIDE();
    try { E = { ...E, ...(JSON.parse(localStorage.getItem(CLE) || "null") || {}) }; } catch (e) { /* stockage indisponible */ }
    return migrer();
  }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat())); } catch (e) { /* idem */ } }

  // Trois exemplaires d'une carte se fondent en une seule, dorée.
  const POUR_DORER = 3;
  const doree = (id) => !!etat().dorees[id];
  const dorable = (id) => !doree(id) && (etat().cartes[id] || 0) >= POUR_DORER;
  function dorer(id) {
    if (!dorable(id)) return false;
    E.cartes[id] -= POUR_DORER - 1;
    E.dorees[id] = 1;
    sauver();
    return true;
  }

  // Ajoute un booster pour un chapitre (pid) ou pour toute une histoire (pid null).
  function gagnerBooster(col, pid, palier, raison) {
    etat().boosters.push({ col, pid: pid || null, palier, raison: raison || "", t: Date.now() });
    sauver();
  }

  function tirer(pool, poids, alea, deja) {
    const w = pool.map((c) => poids[RANG[c.rarete]] * (deja.some((d) => d.id === c.id) ? 0.25 : 1));
    const total = w.reduce((a, b) => a + b, 0);
    if (!total) return pool[Math.floor(alea() * pool.length)];
    let x = alea() * total, j = 0;
    while (j < pool.length - 1 && (x -= w[j]) > 0) j++;
    return pool[j];
  }

  function ouvrirBooster(i = 0, alea = Math.random) {
    const s = etat();
    const b = s.boosters[i];
    if (!b) return null;
    const cfg = BOOSTERS[b.palier] || BOOSTERS.bronze;
    const pool = catalogue().liste.filter((c) => c.col === b.col && (!b.pid || c.pid === b.pid));
    if (!pool.length) { s.boosters.splice(i, 1); sauver(); return null; }
    const tirees = [];
    for (let k = 0; k < cfg.n; k++) {
      const deja = tirees.map((t) => t.carte);
      let c;
      if (k === cfg.n - 1 && cfg.min) {
        // Dernière carte garantie ; si le chapitre n'a pas cette rareté, la meilleure qu'il possède.
        const min = Math.min(cfg.min, Math.max(...pool.map((x) => RANG[x.rarete])));
        c = tirer(pool.filter((x) => RANG[x.rarete] >= min), cfg.poids.map((p, r) => (r >= min ? p || 1 : 0)), alea, deja);
      } else c = tirer(pool, cfg.poids, alea, deja);
      tirees.push({ carte: c, nouvelle: !s.cartes[c.id] && !deja.some((d) => d.id === c.id) });
    }
    tirees.forEach((t) => (s.cartes[t.carte.id] = (s.cartes[t.carte.id] || 0) + 1));
    s.boosters.splice(i, 1);
    s.ouverts++;
    sauver();
    return { booster: b, tirees };
  }

  window.CARTES = { STATS, RARETES, RANG, SORTES, FAMILLES: [...FAMILLES, FAMILLE_DEFAUT], BOOSTERS, catalogue, etat, sauver, gagnerBooster, ouvrirBooster, remplacer, hache, doree, dorable, dorer, POUR_DORER };
})();
