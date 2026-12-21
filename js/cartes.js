/* Cartes à collectionner : une carte par personnage des deux histoires.
   Tout est calculé à partir des données (famille, rareté, valeurs), de façon identique
   sur tous les téléphones : deux joueurs voient donc exactement les mêmes cartes.
   La collection est commune aux deux histoires et rangée à part de la progression. */
(function () {
  "use strict";

  const CLE = "chroniques-cartes-v1";
  const STATS = [["pouvoir", "Pouvoir"], ["savoir", "Savoir"], ["audace", "Audace"], ["renom", "Renommée"]];

  // [id, nom, emblème, motif reconnu dans le rôle, valeurs de base pouvoir / savoir / audace]
  const FAMILLES = [
    ["souverain", "Gouvernant", "♛", /\broi\b|\brois\b|\breine\b|empereur|impératrice|pharaon|sultan|calife|tsar|shogun|\bkhan\b|président|chancelier|premier ministre|première ministre|dirigeant|souverain|régent|\bprince|\bduc\b|duchesse|monarque|\bconsul\b|maire du palais|ministre|homme d'état|chef du gouvernement|chef de l'état/i, [86, 46, 56]],
    ["guerrier", "Guerrier", "⚔", /général|maréchal|chef de guerre|conquistador|militaire|connétable|amiral|soldat|chevalier|conquérant|guerri|capitaine|aviat|pilote/i, [62, 36, 88]],
    ["croyant", "Croyant", "✚", /saint|sainte|prophète|évêque|pape|moine|abbé|abbesse|prêtre|religieu|théolog|réformateur|bouddha|apôtre|cardinal|pasteur|prédicat|mystique|ermite/i, [54, 66, 58]],
    ["savant", "Savant", "✦", /savant|mathémati|astronom|médecin|physicien|chimiste|ingénieur|invent|naturaliste|paléo|généticien|philosophe|scientifique|biologiste|chercheu|géographe|cartographe|archéolog|économiste|historien|informaticien/i, [34, 88, 46]],
    ["artiste", "Artiste", "♪", /poète|poétesse|écrivain|romanc|peintre|sculpt|compositeur|musicien|architecte|dramaturge|cinéaste|chanteu|autrice|auteur|actric|acteur|photograph|danseu|conteu|couturi|styliste/i, [32, 76, 52]],
    ["explorateur", "Explorateur", "⚓", /navigat|explorat|voyageu|cosmonaute|astronaute|aventuri/i, [38, 62, 88]],
    ["insoumis", "Insoumis", "✊", /révolution|militant|abolition|syndical|féminis|résist|insurg|rebelle|opposant|libérat|indépendance|droits|esclave|révolté|tribun|leader/i, [46, 56, 84]],
  ];
  // Personnages dont le rôle, écrit comme un surnom, ne dit pas la famille.
  const M = (fam, noms) => noms.split("|").map((n) => [n, fam]);
  const MANUEL = Object.fromEntries([
    ...M("guerrier", "Henri de Guise|Le général Leclerc|Vercingétorix|Brennus|Roland|Le maréchal Ney|Joseph Joffre|Lazare Carnot|Jeanne d'Arc|Jacques de Molay|Gengis Khan"),
    ...M("souverain", "Hugues Capet|Charles de Gaulle|Aristide Briand|Charles VII|Charles VI|Louis XI|Louis XIII|Louis XV|Marie-Louise d'Autriche|Cyrus le Grand|Sargon d'Akkad|Périclès|Sun Yat-sen|Mustafa Kemal Atatürk|Joseph Staline|Adolf Hitler|Soundiata Keïta|Jean-Jacques Dessalines|Sully|Talleyrand|Joseph Fouché|Pierre Laval|Édouard Daladier|Léon Blum|Georges Clemenceau|Pierre Mendès France|Édith Cresson|Christiane Taubira|Jules Ferry|Le baron Haussmann|Jean Zay|Léo Lagrange|Robert Schuman|Jean Monnet|Jacques Delors|Madame de Maintenon"),
    ...M("croyant", "Sainte Radegonde|Suger|Sainte Geneviève|Sainte Blandine|Saint Éloi|L'abbé Pierre|Siddhartha Gautama, le Bouddha|Khadija|Pierre Cauchon"),
    ...M("savant", "L'abbé Henri Breuil|Jacques Boucher de Perthes|Éginhard|Montesquieu|Denis Diderot|Jean-François Champollion|Confucius"),
    ...M("artiste", "Pierre de Ronsard|Joséphine Baker|Christine de Pizan|Jean de La Fontaine|Victor Hugo|Sarah Bernhardt|Coluche|Léonard de Vinci|Madame de Pompadour"),
    ...M("insoumis", "Étienne Marcel|La Fayette|Maximilien Robespierre|Jean-Paul Marat|Mirabeau|Charlotte Corday|Louise Michel|Jean Jaurès|Blaise Diagne|Simone Veil|Messali Hadj|Pierre Poujade|Daniel Cohn-Bendit|Marie-Madeleine Fourcade|Simón Bolívar|Giuseppe Garibaldi|Wangari Maathai|Raoul Wallenberg|Alfred Dreyfus"),
    ...M("explorateur", "Samuel de Champlain|Bellovèse|Marcel Ravidat"),
  ]);
  const FAMILLE_DEFAUT = ["figure", "Figure", "◆", null, [50, 56, 56]];

  // Petit hachage stable (FNV-1a) pour des valeurs identiques partout.
  function hache(s) {
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const borne = (x) => Math.max(10, Math.min(99, Math.round(x)));
  const RARETES = { commune: { nom: "Commune", poids: 62 }, rare: { nom: "Rare", poids: 30 }, legendaire: { nom: "Légendaire", poids: 8 } };

  const EXCLUS = new Set((window.VALEURS_CARTES || {}).exclus || []);
  let CAT = null;
  function catalogue() {
    if (CAT) return CAT;
    const liste = [];
    for (const col of Object.values(window.COLLECTIONS || {})) {
      // Tout le texte de l'histoire, pour mesurer la place de chacun dans les leçons.
      const texte = [
        ...col.periodes.flatMap((p) => [p.intro, ...p.lecons.map((l) => l[1]), ...p.ev.map((e) => e[1] + " " + e[2]), ...p.pers.map((x) => x[3]), ...(p.vie || []).map((v) => v[1])]),
        ...(col.citations || []).map((c) => c[1] + " " + c[3]),
        ...(col.monde || []).map((m) => m[1] + " " + m[3] + " " + (m[4] || "")),
      ].join(" \n ").toLowerCase();
      const vus = new Set();
      const cartes = [];
      col.periodes.forEach((p) => p.pers.forEach((x) => {
        if (vus.has(x[0]) || EXCLUS.has(`${col.id}:${x[0]}`)) return;
        vus.add(x[0]);
        const nomBas = x[0].toLowerCase();
        let mentions = texte.split(nomBas).length - 1;
        // Les noms à rallonge sont souvent cités en version courte (« Richelieu », « Gandhi »).
        const court = nomBas.split(/[ ,]/).filter((m) => m.length > 3 && !/^(de|du|des|le|la|les|dit|von|van|ibn|ier)$/.test(m)).pop();
        if (court && court !== nomBas) mentions += (texte.split(court).length - 1) * 0.6;
        const fam = (MANUEL[x[0]] && FAMILLES.find((f) => f[0] === MANUEL[x[0]])) || FAMILLES.find((f) => f[3].test(x[2])) || FAMILLE_DEFAUT;
        cartes.push({ id: `${col.id}:${x[0]}`, col: col.id, colNom: col.nom, pid: p.id, chapitre: p.titre, nom: x[0], dates: x[1], role: x[2], desc: x[3], fiab: x[5] || "", fam, mentions: mentions + ((col.wiki && col.wiki.pers[x[0]]) ? 1 : 0), wiki: col.wiki && col.wiki.pers[x[0]] });
      }));
      // Rareté selon la célébrité dans l'histoire : 12 % légendaires, 28 % rares.
      const tries = [...cartes].sort((a, b) => b.mentions - a.mentions || a.nom.localeCompare(b.nom));
      tries.forEach((c, i) => {
        if (((window.VALEURS_CARTES || {})[col.id] || {})[c.nom]) return;
        const r = i / tries.length;
        c.rarete = r < 0.12 ? "legendaire" : r < 0.4 ? "rare" : "commune";
        c.rang = 1 - r;
      });
      cartes.forEach((c, i) => {
        // Valeurs décidées à la main (js/cartes-valeurs.js) ; à défaut, calculées.
        const vm = ((window.VALEURS_CARTES || {})[col.id] || {})[c.nom];
        if (vm) {
          c.stats = { pouvoir: vm[0], savoir: vm[1], audace: vm[2], renom: vm[3] };
          c.num = i + 1;
          c.total = cartes.length;
          delete c.mentions;
          return;
        }
        const h = hache(c.id);
        const bonus = c.rarete === "legendaire" ? 9 : c.rarete === "rare" ? 4 : 0;
        const [bp, bs, ba] = c.fam[4];
        const v = (k, base) => base + ((h >>> (k * 7)) % 29) - 14 + bonus;
        c.stats = { pouvoir: borne(v(0, bp)), savoir: borne(v(1, bs)), audace: borne(v(2, ba)), renom: borne(38 + c.rang * 58 + ((h >>> 21) % 7) - 3) };
        c.num = i + 1;
        c.total = cartes.length;
        delete c.mentions;
      });
      // Avec des valeurs manuelles, la rareté suit la Renommée, relativement à chaque histoire :
      // 15 % de légendaires, 30 % de rares.
      const manuelles = cartes.filter((c) => !c.rarete);
      [...manuelles].sort((a, b) => b.stats.renom - a.stats.renom || b.stats.pouvoir + b.stats.savoir + b.stats.audace - (a.stats.pouvoir + a.stats.savoir + a.stats.audace))
        .forEach((c, i, t) => (c.rarete = i < t.length * 0.15 ? "legendaire" : i < t.length * 0.45 ? "rare" : "commune"));
      liste.push(...cartes);
    }
    CAT = { liste, parId: Object.fromEntries(liste.map((c) => [c.id, c])) };
    return CAT;
  }

  /* ---------- Sauvegarde de la collection ---------- */
  const VIDE = () => ({ cartes: {}, boosters: [], reussis: {}, duels: { joues: 0, gagnes: 0 }, batailles: { joues: 0, gagnes: 0 }, pseudo: "" });
  let E = null;
  function etat() {
    if (E) return E;
    E = VIDE();
    try { E = { ...E, ...(JSON.parse(localStorage.getItem(CLE) || "null") || {}) }; } catch (e) { /* stockage indisponible */ }
    return E;
  }
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(etat())); } catch (e) { /* idem */ } }

  // Un booster s'obtient en réussissant un niveau (un chapitre) en duel.
  function gagnerBooster(col, pid, n = 1) {
    const s = etat();
    for (let i = 0; i < n; i++) s.boosters.push({ col, pid, t: Date.now() });
    s.reussis[`${col}:${pid}`] = true;
    sauver();
  }

  // Ouvre le premier booster en attente (ou celui d'index i) : 4 cartes du chapitre.
  function ouvrirBooster(i = 0, alea = Math.random) {
    const s = etat();
    const b = s.boosters[i];
    if (!b) return null;
    const pool = catalogue().liste.filter((c) => c.col === b.col && c.pid === b.pid);
    if (!pool.length) { s.boosters.splice(i, 1); sauver(); return null; }
    const tirees = [];
    for (let k = 0; k < 4; k++) {
      // La dernière carte a plus de chances d'être rare.
      const poids = pool.map((c) => RARETES[c.rarete].poids * (k === 3 && c.rarete !== "commune" ? 2.5 : 1) * (tirees.some((t) => t.carte.id === c.id) ? 0.3 : 1));
      let x = alea() * poids.reduce((a, b2) => a + b2, 0);
      let j = 0;
      while (j < pool.length - 1 && (x -= poids[j]) > 0) j++;
      const c = pool[j];
      tirees.push({ carte: c, nouvelle: !s.cartes[c.id] && !tirees.some((t) => t.carte.id === c.id) });
    }
    tirees.forEach((t) => (s.cartes[t.carte.id] = (s.cartes[t.carte.id] || 0) + 1));
    s.boosters.splice(i, 1);
    sauver();
    return { booster: b, tirees };
  }

  const possedees = () => catalogue().liste.filter((c) => etat().cartes[c.id]);

  window.CARTES = { STATS, FAMILLES: [...FAMILLES, FAMILLE_DEFAUT], RARETES, catalogue, etat, sauver, gagnerBooster, ouvrirBooster, possedees, hache };
})();
