(() => {
  "use strict";

  /* ============================================================
     Données dérivées
     ============================================================ */
  /* Collection active : France, Monde… (voir js/data/00-core.js). */
  const CHOIX_CLE = "chroniques-collection";
  let choixCollection = "france";
  try { choixCollection = localStorage.getItem(CHOIX_CLE) || "france"; } catch (e) { /* stockage indisponible */ }
  const COLL = COLLECTIONS[choixCollection] || COLLECTIONS.france;
  const P = COLL.periodes;
  const PAR_ID = Object.fromEntries(P.map((p) => [p.id, p]));
  const IDX = Object.fromEntries(P.map((p, i) => [p.id, i]));
  const ROIS = COLL.souverains;
  const AN_COURANT = new Date().getFullYear();
  const ERES = [...new Set(P.map((p) => p.ere))];

  // Les identifiants reposent sur la position d'origine : l'ajout de contenu
  // en fin de liste ne décale pas les cartes déjà révisées.
  const EV = [];
  const PERS = [];
  P.forEach((p, pi) => {
    p.ev.forEach((e, i) => EV.push({ id: `e:${p.id}:${i}`, pid: p.id, pi, y: e[0], t: e[1], d: e[2], f: e[3] || "", approx: (e[3] || "").includes("a") }));
    p.pers.forEach((x, i) => PERS.push({ id: `p:${p.id}:${i}`, pid: p.id, pi, nom: x[0], dates: x[1], role: x[2], bio: x[3], ind: x[4], f: x[5] || "" }));
  });
  const CIT = COLL.citations.map((c, i) => ({ i, txt: c[0], aut: c[1], y: c[2], ctx: c[3], pid: c[4], pi: IDX[c[4]] }));
  const LEX = COLL.lexique.map((l, i) => ({ i, mot: l[0], def: l[1], pid: l[2], pi: IDX[l[2]] }));
  // Frise croisée : la France affiche ses liens avec le monde ; une autre collection affiche en regard les dates de France.
  const MONDE = COLL.id === "france"
    ? (COLL.monde || []).map((m, i) => ({ i, y: m[0], t: m[1], reg: m[2], d: m[3], lien: m[4], pid: m[5], pi: IDX[m[5]], f: m[6] || "", approx: (m[6] || "").includes("a") }))
    : COLLECTIONS.france.periodes.flatMap((p) => p.ev).filter((e) => !(e[3] || "").includes("l")).map((e) => {
        const ch = P.find((p) => p.debut <= e[0] && e[0] <= p.fin);
        return ch && { y: e[0], t: e[1], reg: "France", d: e[2], lien: (COLL.liens || {})[e[1]] || "", pid: ch.id, pi: IDX[ch.id], f: e[3] || "", approx: (e[3] || "").includes("a") };
      }).filter(Boolean).map((m, i) => ({ ...m, i }));
  const DOCS = (COLL.documents || []).map((d, i) => ({ i, titre: d[0], y: d[1], src: d[2], txt: d[3], q: d[4], bonne: d[5], fausses: d[6], expl: d[7], pid: d[8], pi: IDX[d[8]] }));
  const LIEUX = (COLL.lieux || []).map((l, i) => ({ i, nom: l[0], lat: l[1], lon: l[2], y: l[3], d: l[4], pid: l[5], pi: IDX[l[5]], legende: l[6] === "l" }));
  const THEMES = COLL.themes || [];
  const THEME = Object.fromEntries(THEMES.map((t) => [t.id, t]));
  const douteuse = (c) => /attribu|prêt|apocryphe|sans preuve|selon la tradition|jamais prouvé|démentie|sans source/i.test(c.ctx);
  const parAn = (a, b) => a.y - b.y;

  /* ============================================================
     Utilitaires
     ============================================================ */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const app = $("#app");

  let alea = Math.random;
  const rnd = (n) => Math.floor(alea() * n);
  const melange = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const tirage = (a, n) => melange(a).slice(0, n);
  const graine = (s) => () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // Échappe le HTML et pose des espaces insécables avant : ; ? ! » et après « (typographie française).
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])).replace(/ ([:;?!»])/g, "\u202f$1").replace(/« /g, "«\u202f").replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u202f");
  // Pour les identifiants et les adresses : aucune retouche typographique, sinon on ne les retrouve plus.
  const attr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Recherche : « evian » trouve « Évian », « 20 000 » trouve « 20 000 » quelle que soit l'espace.
  const norme = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae").replace(/’/g, "'").replace(/[\u00a0\u202f]/g, " ");
  const riche = (s) => esc(s).replace(/\*(.+?)\*/g, "<strong>$1</strong>");
  const an = (y) => (y < 0 ? `${Math.abs(y).toLocaleString("fr-FR")} av.\u00a0J.-\u2060C.` : String(y));
  const anCourt = (y) => (y <= -1000000 ? `−${(Math.abs(y) / 1e6).toLocaleString("fr-FR")} M` : y < 0 ? `−${Math.abs(y).toLocaleString("fr-FR")}` : String(y));
  const debutTxt = (p) => (p.debut < -10000 ? "Origines" : anCourt(p.debut));
  const jour = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const etoilesHtml = (n) => `<span class="etoiles" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;
  const uniques = (a, cle) => { const vu = new Set(); return a.filter((x) => !vu.has(cle(x)) && vu.add(cle(x))); };
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const fiab = (f = "") => (f.includes("l") ? `<span class="fiab legende">légende</span>` : f.includes("d") ? `<span class="fiab debat">débattu</span>` : "");

  /* Petites icônes au trait, dessinées pour l'application. */
  const TRACES = {
    accueil: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',
    parcours: '<path d="M6 21c7 0 11-2 11-5s-10-2-10-6c0-2.500 3-4 6-4"/><path d="M13 9V2.500l6 2.200-6 2.300"/><circle cx="4.500" cy="21" r=".8" fill="currentColor"/>',
    monde: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3.2 3.5 3.2 14.5 0 18M12 3c-3.2 3.5-3.2 14.5 0 18"/>',
    jeux: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="15" cy="9" r="1.2" fill="currentColor"/><circle cx="9" cy="15" r="1.2" fill="currentColor"/>',
    frise: '<path d="M5 4h12a2.300 2.300 0 0 1 0 4.600h-1V18a2.500 2.500 0 0 1-2.500 2.500H5A2.300 2.300 0 0 1 5 16h1V6.300A2.300 2.300 0 0 0 5 4z"/><path d="M9 9.500h4M9 13h4"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    epreuve: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    chrono: '<path d="M7 3h10M7 21h10M8 3c0 5 8 6 8 9s-8 4-8 9M16 3c0 5-8 6-8 9s8 4 8 9"/>',
    annee: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    qui: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
    survie: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    rois: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    cartes: '<rect x="3" y="6" width="13" height="15" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v13"/>',
    cit: '<path d="M10 7H6a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v3l3-3V9a2 2 0 0 0-1-2zM20 7h-4a2 2 0 0 0-2 2v3a2 2 0 0 0 2 2h2v3l3-3V9a2 2 0 0 0-1-2z"/>',
    lex: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
    liens: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    erreurs: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v5h5"/>',
    defi: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    carte: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/>',
    fil: '<path d="M4 18c4 0 4-12 8-12s4 12 8 12"/><circle cx="4" cy="18" r="1.5"/><circle cx="20" cy="18" r="1.5"/>',
    objectifs: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="M12 12l7-7M16 5h3v3"/>',
    collection: '<rect x="3" y="5.500" width="9.500" height="14" rx="1.800" transform="rotate(-13 7.700 12.500)"/><rect x="10" y="4.500" width="10" height="15" rx="1.800" transform="rotate(8 15 12)" /><path d="M15 9l2 3-2 3-2-3z" transform="rotate(8 15 12)" fill="currentColor"/>',
    epees: '<path d="M4 4l10 10M4 4h3l10 10M20 4L10 14M20 4h-3L14 7M7 17l-3 3M17 17l3 3M6 14l4 4M18 14l-4 4"/>',
    chateau: '<path d="M3 21V10h2V7h2v3h2V7h2v3h2V7h2v3h2V7h2v3h2v11z"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>',
    bouclier: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 3v18M4 11h16"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.6-1 1-2-.7-1.2.2-2.5 1.5-2.5H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7" r="1"/>',
    croix: '<path d="M12 3v18M7 8h10"/>',
    soleil: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    ampoule: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    drapeau: '<path d="M5 21V4M5 4h12l-2.5 4.5L17 13H5"/>',
    laurier: '<path d="M12 20c-4-1-7-5-7-11M12 20c4-1 7-5 7-11"/><path d="M5.5 14c-2 .2-3-1-3-3 2-.2 3 1 3 3zM6 9.5c-1.8-1-2-3-1-4.5 1.6 1 2 2.8 1 4.5zM18.5 14c2 .2 3-1 3-3-2-.2-3 1-3 3zM18 9.5c1.8-1 2-3 1-4.5-1.6 1-2 2.8-1 4.5z"/>',
    lys: '<path d="M12 3c-2 2.2-2 5.2 0 8 2-2.8 2-5.8 0-8z"/><path d="M12 11c-1-3-5-4-7-2 2 0 4 1 4 4M12 11c1-3 5-4 7-2-2 0-4 1-4 4"/><path d="M7.5 14h9M12 11v10M9 21l3-3 3 3"/>',
    train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M8 19l-2 2M16 19l2 2"/><circle cx="9" cy="13" r=".8"/><circle cx="15" cy="13" r=".8"/>',
    toque: '<path d="M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3.5 2 8.5 2 12 0v-5M22 10v6"/>',
    medaille: '<path d="M8 3l4 6 4-6"/><circle cx="12" cy="15" r="6"/><path d="M12 12.2l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
    note: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    lorraine: '<path d="M12 3v18M9 7h6M7 11h10"/>',
    immeuble: '<path d="M4 21V9l6-3v15M10 21V3h10v18M3 21h18"/><path d="M13 7h1M17 7h1M13 11h1M17 11h1M13 15h1M17 15h1"/>',
    urne: '<rect x="4" y="10" width="16" height="11" rx="1"/><path d="M9 13.5h6M8 10l2-6h6l-2 6"/>',
    biface: '<path d="M12 2c4 4 6 9 4 15-1 3-7 3-8 0-2-6 0-11 4-15z"/><path d="M12 6l-1.5 4 1.5 3-1 4"/>',
    empreinte: '<path d="M9 11c-2.2 0-3.5 2.2-3.5 5.2S7.6 21 9.6 21s3-2 3-4-1.4-6-3.6-6z"/><circle cx="7" cy="6.2" r="1.3"/><circle cx="10" cy="4.6" r="1.1"/><circle cx="13" cy="5.2" r="1"/><circle cx="15.4" cy="6.8" r=".9"/>',
    epi: '<path d="M12 22V8"/><path d="M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zM12 8c2-1 3-3 3-5-2 0-3 2-3 5zM12 12c-2-.6-4-2-4-5 2 1 4 2 4 5zM12 12c2-.6 4-2 4-5-2 1-4 2-4 5zM12 16c-2-.6-4-2-4-5 2 1 4 2 4 5zM12 16c2-.6 4-2 4-5-2 1-4 2-4 5z"/>',
    colonne: '<path d="M3 9l9-5 9 5z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 21h18M4 18h16"/>',
    arche: '<path d="M4 21V11a8 8 0 0 1 16 0v10"/><path d="M8 21v-9a4 4 0 0 1 8 0v9M3 21h18"/>',
    pagode: '<path d="M12 2v2M7 7h10l-2-3H9zM4 12h16l-3-3H7zM6 12v4M18 12v4M3 16h18M8 16v5M16 16v5"/>',
    degres: '<path d="M3 21h18M5 21v-4h14v4M7 17v-4h10v4M9 13V9h6v4M11 9V6h2v3"/>',
    voilier: '<path d="M3 17h18l-2 4H5z"/><path d="M12 3v14M12 3l7 12h-7M12 6l-6 9h6"/>',
    dome: '<path d="M4 21h16M6 21v-8h12v8M6 13a6 6 0 0 1 12 0M12 7V4M10.5 4h3"/>',
    telescope: '<path d="M4 14l11-5.5 2 4L6 18z"/><path d="M15 8.5l2.5-1.2 2 4-2.5 1.2M10 16.5 8 21M12 15.5l2 5.5"/>',
    engrenage: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
    casque: '<path d="M4 15a8 8 0 0 1 16 0z"/><path d="M2 15h20M12 7V5"/>',
    avion: '<path d="M2 14l9-3V5a1.5 1.5 0 0 1 3 0v6l9 3v2l-9-2v4l2 2v1l-3.5-1L9 21v-1l2-2v-4l-9 2z"/>',
    fusee: '<path d="M12 2c3 2 5 6 5 11l-2 3H9l-2-3c0-5 2-9 5-11z"/><circle cx="12" cy="9" r="1.6"/><path d="M9 16l-3 3 1 2 3-2M15 16l3 3-1 2-3-2"/>',
    reseau: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M12 7v5M12 12l-5.4 4.6M12 12l5.4 4.6"/>',
    pousse: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 15c0-3 2-5 6-5 0 3-2 5-6 5z"/>',
    etoiles: '<path d="M8 3l1.5 3 3.3.5-2.4 2.3.6 3.3L8 10.6l-3 1.5.6-3.3L3.2 6.5l3.3-.5zM17 11l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.3 1.2.4-2.6-1.9-1.8 2.7-.4z"/>',
    flamme: '<path d="M12 21c-4 0-7-3-7-7 0-4 4-6 4-10 3 2 5 5 5 8 1-1 2-2 2-4 2 2 3 4 3 6 0 4-3 7-7 7z"/>',
    coche: '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    loupe: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
    plume: '<path d="M20 4C12 4 6 10 5 19l2 1c1-3 3-5 5-6-1-1-1-2 0-3 2 0 4-1 5-3-1 0-2 0-2-1 2-1 4-2 5-3z"/><path d="M5 19l-2 2"/>',
    boussole: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    lampe: '<path d="M4 13c0 3 3.5 5 8 5s8-2 8-5z"/><path d="M20 13c1-1.2 2.2-.8 2 1M12 10c1.2-1.6 1.2-3.4 0-6-1.2 2.6-1.2 4.4 0 6zM9 21h6"/>',
    compas: '<circle cx="12" cy="4" r="1.6"/><path d="M11.2 5.5 6 21M12.8 5.5 18 21M8.2 15h7.6"/>',
    repere: '<path d="M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    losange: '<path d="M12 3l8 9-8 9-8-9z"/>',
    amphore: '<path d="M9 3h6M10 3v3c-3 1.5-4 4-4 7 0 4 2.5 7 6 8 3.5-1 6-4 6-8 0-3-1-5.5-4-7V3"/><path d="M8 7c-2 0-3 1-3 3M16 7c2 0 3 1 3 3"/>',
    parchemin: '<path d="M6 4h11a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H5a2 2 0 0 1 0-4h1z"/><path d="M9 9h5M9 12h5M9 15h3"/>',
// Un emblème par niveau de booster ; la rose des vents est aussi le signe de l'appli.
    "emb-bronze": '<g class="emb" transform="scale(.24)"><path d="M84 8C56 12 40 32 40 62c26-3 42-24 44-54z" fill="currentColor" fill-opacity=".25"/><path d="M84 8C66 28 50 44 36 72"/><path d="M24 71h28l5 7v12H19V78z" fill="currentColor"/></g>',
    "emb-argent": '<g class="emb" transform="scale(.24)"><circle cx="50" cy="55" r="36"/><circle class="det" cx="50" cy="55" r="29"/><path class="det" d="M50 24.5L50 20.5M55.3 25L56 21M60.4 26.3L61.8 22.6M65.2 28.6L67.2 25.1M69.6 31.6L72.2 28.6M73.4 35.4L76.4 32.8M76.4 39.8L79.9 37.8M78.7 44.6L82.4 43.2M80 49.7L84 49M80.5 55L84.5 55M80 60.3L84 61M78.7 65.4L82.4 66.8M76.4 70.2L79.9 72.2M73.4 74.6L76.4 77.2M69.6 78.4L72.2 81.4M65.2 81.4L67.2 84.9M60.4 83.7L61.8 87.4M55.3 85L56 89M50 85.5L50 89.5M44.7 85L44 89M39.6 83.7L38.2 87.4M34.8 81.4L32.8 84.9M30.4 78.4L27.8 81.4M26.6 74.6L23.6 77.2M23.6 70.3L20.1 72.3M21.3 65.4L17.6 66.8M20 60.3L16 61M19.5 55L15.5 55M20 49.7L16 49M21.3 44.6L17.6 43.2M23.6 39.8L20.1 37.8M26.6 35.4L23.6 32.8M30.4 31.6L27.8 28.6M34.7 28.6L32.7 25.1M39.6 26.3L38.2 22.6M44.7 25L44 21"/><circle cx="50" cy="61" r="16"/><path class="det" d="M50 26v58M21 55h58"/><path d="M27 75L73 35" class="gras"/><circle cx="50" cy="55" r="4" fill="currentColor"/><circle cx="50" cy="12" r="5.500"/></g>',
    "emb-or": '<g class="emb" transform="scale(.24)"><path d="M27 11h46M27 89h46" class="gras"/><path d="M33 15c0 20 13 25 15 35-2 10-15 15-15 35M67 15c0 20-13 25-15 35 2 10 15 15 15 35"/><path d="M39 30h22c-3 7-8 11-11 17-3-6-8-10-11-17zM36 84c2-9 9-13 14-17 5 4 12 8 14 17z" fill="currentColor" stroke="none"/><path class="det" d="M50 48v18"/></g>',
    "emb-legendaire": '<g class="emb" transform="scale(.24)"><path d="M50 50L54.6 38.9L73.3 26.7z" fill="currentColor"/><path d="M50 50L61.1 45.4L73.3 26.7z"/><path d="M50 50L61.1 54.6L73.3 73.3z" fill="currentColor"/><path d="M50 50L54.6 61.1L73.3 73.3z"/><path d="M50 50L45.4 61.1L26.7 73.3z" fill="currentColor"/><path d="M50 50L38.9 54.6L26.7 73.3z"/><path d="M50 50L38.9 45.4L26.7 26.7z" fill="currentColor"/><path d="M50 50L45.4 38.9L26.7 26.7z"/><path d="M50 50L44.6 37.1L50 4z" fill="currentColor"/><path d="M50 50L55.4 37.1L50 4z"/><path d="M50 50L62.9 44.6L96 50z" fill="currentColor"/><path d="M50 50L62.9 55.4L96 50z"/><path d="M50 50L55.4 62.9L50 96z" fill="currentColor"/><path d="M50 50L44.6 62.9L50 96z"/><path d="M50 50L37.1 55.4L4 50z" fill="currentColor"/><path d="M50 50L37.1 44.6L4 50z"/><circle class="det" cx="50" cy="50" r="25"/></g>',
    logo: '<g class="emb" transform="scale(.24)"><path d="M50 50L54.6 38.9L73.3 26.7z" fill="currentColor"/><path d="M50 50L61.1 45.4L73.3 26.7z"/><path d="M50 50L61.1 54.6L73.3 73.3z" fill="currentColor"/><path d="M50 50L54.6 61.1L73.3 73.3z"/><path d="M50 50L45.4 61.1L26.7 73.3z" fill="currentColor"/><path d="M50 50L38.9 54.6L26.7 73.3z"/><path d="M50 50L38.9 45.4L26.7 26.7z" fill="currentColor"/><path d="M50 50L45.4 38.9L26.7 26.7z"/><path d="M50 50L44.6 37.1L50 4z" fill="currentColor"/><path d="M50 50L55.4 37.1L50 4z"/><path d="M50 50L62.9 44.6L96 50z" fill="currentColor"/><path d="M50 50L62.9 55.4L96 50z"/><path d="M50 50L55.4 62.9L50 96z" fill="currentColor"/><path d="M50 50L44.6 62.9L50 96z"/><path d="M50 50L37.1 55.4L4 50z" fill="currentColor"/><path d="M50 50L37.1 44.6L4 50z"/><circle class="det" cx="50" cy="50" r="25"/></g>',
    lecon: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
  };
  const ICONE_CHAP = {
    prehistoire: "biface", gaule: "colonne", merovingiens: "epees", carolingiens: "rois", capetiens: "chateau", centans: "bouclier",
    renaissance: "palette", religion: "croix", grandsiecle: "soleil", lumieres: "ampoule", revolution: "drapeau", empire: "laurier",
    monarchies: "lys", secondempire: "train", troisieme: "toque", grandeguerre: "casque", entredeuxguerres: "note", secondeguerre: "lorraine",
    quatrieme: "immeuble", cinquieme: "urne", aujourdhui: "monde",
    "m-humanite": "empreinte", "m-neolithique": "epi", "m-grece": "colonne", "m-empires": "laurier", "m-religions": "lex", "m-islam": "arche",
    "m-europe": "chateau", "m-asie": "pagode", "m-afrique": "degres", "m-decouvertes": "voilier", "m-empires-modernes": "dome", "m-sciences": "telescope",
    "m-revolutions": "drapeau", "m-industrie": "engrenage", "m-imperialisme": "carte", "m-guerres": "casque", "m-ww2": "avion", "m-froide": "fusee", "m-aujourdhui": "reseau",
  };
  const ico = (n, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${TRACES[n]}</svg>`;

  let minuterieToast;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("vu");
    clearTimeout(minuterieToast);
    minuterieToast = setTimeout(() => t.classList.remove("vu"), 2600);
  }

  /* ============================================================
     Sauvegarde
     ============================================================ */
  const CLE = COLL.cle || `chroniques-${COLL.id}-v1`;
  const VIDE = () => ({
    xp: 0, serie: 0, dernierJour: null,
    etoiles: {}, lus: {}, cartes: {}, erreurs: {},
    rec: { chrono: 0, annee: 0, qui: 0, survie: 0, rois: 0, cit: 0, lex: 0, monde: 0, ou: 0, doc: 0, leg: 0 },
    badges: {},
    stats: { parties: 0, rep: 0, ok: 0, exact: 0, corrigees: 0 },
    defi: { jour: null, score: 0, n: 0 },
    opt: { son: true, libre: false, theme: "auto", style: "cartes", images: true },
    res: { jeu: {}, chap: {} },
  });
  let S = VIDE();
  function charger() {
    try {
      const brut = JSON.parse(localStorage.getItem(CLE) || "null");
      if (brut) {
        const v = VIDE();
        S = { ...v, ...brut, erreurs: brut.erreurs || {}, rec: { ...v.rec, ...brut.rec }, stats: { ...v.stats, ...brut.stats }, defi: { ...v.defi, ...brut.defi }, opt: { ...v.opt, ...brut.opt }, res: { jeu: { ...((brut.res || {}).jeu || {}) }, chap: { ...((brut.res || {}).chap || {}) } } };
      }
    } catch (e) { /* stockage indisponible : on joue sans sauvegarde */ }
  }
  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* idem */ }
  }
  // La sauvegarde contient les deux histoires et la collection de cartes.
  const cleDe = (c) => c.cle || `chroniques-${c.id}-v1`;
  function sauvegarde() {
    sauver();
    const lire = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
    return { format: 2, date: new Date().toISOString().slice(0, 10), histoires: Object.fromEntries(Object.values(COLLECTIONS).map((c) => [c.id, lire(cleDe(c))])), cartes: window.CARTES.etat() };
  }
  // Trois habillages de l'appli, au choix dans les réglages.
  const STYLES = [["cartes", "Jeu de cartes", "Tout devient carte, aux couleurs de l'époque en cours."], ["nuit", "Galerie de nuit", "Fond bleu nuit, plaques d'or et d'argent."], ["gravures", "Cabinet de gravures", "Fond clair et vignettes gravées."]];
  function appliquerTheme() {
    const t = S.opt.theme;
    if (t === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", t);
    const st = STYLES.some((x) => x[0] === S.opt.style) ? S.opt.style : "cartes";
    document.documentElement.dataset.style = st;
    if (st === "nuit") document.documentElement.setAttribute("data-theme", "dark");
    teinterBarre();
  }
  // La barre d'état du téléphone prend la couleur du haut de la page.
  // Le fond de la page (visible derrière la barre de gestes) prend celle du bas.
  // On passe par un pixel de canvas : le téléphone ne comprend que les couleurs simples.
  let pixel = null;
  function couleurSimple(c) {
    pixel = pixel || Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
    pixel.fillStyle = "#000"; pixel.fillStyle = c; pixel.fillRect(0, 0, 1, 1);
    return "#" + [...pixel.getImageData(0, 0, 1, 1).data].slice(0, 3).map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  function teinterBarre() {
    const sonde = document.body.appendChild(document.createElement("i"));
    const lire = (v) => { sonde.style.color = `var(${v}, var(--papier))`; return couleurSimple(getComputedStyle(sonde).color); };
    const haut = lire("--haut"), bas = lire("--bas");
    sonde.remove();
    const metas = document.querySelectorAll('meta[name="theme-color"]');
    metas.forEach((m, k) => { if (k) m.remove(); else { m.removeAttribute("media"); m.content = haut; } });
    document.documentElement.style.backgroundColor = bas;
  }
  // Entrer dans un jeu ou en sortir change la page : la barre suit.
  new MutationObserver(teinterBarre).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", teinterBarre);

  /* ============================================================
     Images de Wikimedia Commons
     L'image principale d'un article de Wikipédia, avec son auteur et sa licence,
     est demandée à l'affichage puis gardée en mémoire sur l'appareil.
     ============================================================ */
  const WIKI = COLL.wiki || { pers: {}, chap: {}, ev: {} };
  const IMG_CLE = "chroniques-de-france-images-v3";
  let IMG = {};
  try { IMG = JSON.parse(localStorage.getItem(IMG_CLE) || "{}"); } catch (e) { IMG = {}; }
  const texteSeul = (h) => {
    const d = document.createElement("div");
    d.innerHTML = h || "";
    $$("style, script, .signature-talk, [style*='display:none'], [style*='display: none']", d).forEach((n) => n.remove());
    return d.textContent.replace(/Link back to Creator infobox template|wikidata:Q\d+/gi, "").replace(/\(\s*\)/g, "").replace(/\s+/g, " ").trim();
  };
  const api = (base, params) => fetch(`${base}?${new URLSearchParams({ action: "query", format: "json", formatversion: "2", origin: "*", ...params })}`).then((r) => r.json());
  async function infosImages(titres) {
    const tous = [...new Set(titres)].filter((t) => !(t in IMG));
    // « Fichier:… » désigne directement une œuvre précise de Commons (un portrait peint, par exemple).
    const directs = tous.filter((t) => t.startsWith("Fichier:"));
    for (let k = 0; k < directs.length; k += 50) {
      const lot = directs.slice(k, k + 50);
      const c = await api("https://commons.wikimedia.org/w/api.php", { prop: "imageinfo", iiprop: "url|extmetadata", iiurlwidth: "640", iiextmetadatafilter: "Artist|LicenseShortName|ObjectName|ImageDescription", titles: lot.map((t) => "File:" + t.slice(8)).join("|") });
      const norm = {};
      for (const n of c.query.normalized || []) norm[n.to] = n.from;
      const res = {};
      for (const pg of c.query.pages || []) {
        const ii = pg.imageinfo && pg.imageinfo[0];
        const cle = "Fichier:" + (norm[pg.title] || pg.title).replace(/^File:/, "");
        if (!ii) { res[cle] = null; continue; }
        const m = ii.extmetadata || {};
        const titreOeuvre = texteSeul(m.ObjectName && m.ObjectName.value);
        const desc = texteSeul(m.ImageDescription && m.ImageDescription.value);
        res[cle] = { src: ii.thumburl || ii.url, f: pg.title.replace(/^File:/, ""), a: texteSeul(m.Artist && m.Artist.value).slice(0, 80), l: (m.LicenseShortName && m.LicenseShortName.value) || "",
          t: (titreOeuvre && !/\.(jpe?g|png|svg|tiff?)$/i.test(titreOeuvre) ? titreOeuvre : desc).slice(0, 180) };
      }
      for (const t of lot) IMG[t] = res[t] || res["Fichier:" + t.slice(8).replace(/_/g, " ")] || null;
    }
    const manquants = tous.filter((t) => !t.startsWith("Fichier:"));
    for (let k = 0; k < manquants.length; k += 50) {
      const lot = manquants.slice(k, k + 50);
      const r = await api("https://fr.wikipedia.org/w/api.php", { redirects: "1", prop: "pageimages", piprop: "thumbnail|name", pithumbsize: "640", pilicense: "free", titles: lot.join("|") });
      const origine = {};
      for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) origine[x.to] = x.from;
      const res = {};
      for (const pg of r.query.pages || []) {
        let t = pg.title;
        for (let g = 0; origine[t] && g < 4; g++) t = origine[t];
        res[t] = pg.thumbnail ? { src: pg.thumbnail.source, f: pg.pageimage } : null;
      }
      const fichiers = Object.values(res).filter(Boolean).map((x) => "File:" + x.f);
      if (fichiers.length) {
        const c = await api("https://commons.wikimedia.org/w/api.php", { prop: "imageinfo", iiprop: "extmetadata", iiextmetadatafilter: "Artist|LicenseShortName|ObjectName|ImageDescription", titles: fichiers.join("|") });
        const norm = {};
        for (const n of c.query.normalized || []) norm[n.to] = n.from;
        const meta = {};
        for (const pg of c.query.pages || []) {
          const m = (pg.imageinfo && pg.imageinfo[0] && pg.imageinfo[0].extmetadata) || {};
          const titreOeuvre = texteSeul(m.ObjectName && m.ObjectName.value);
          const desc = texteSeul(m.ImageDescription && m.ImageDescription.value);
          meta[norm[pg.title] || pg.title] = {
            a: texteSeul(m.Artist && m.Artist.value).slice(0, 80),
            l: (m.LicenseShortName && m.LicenseShortName.value) || "",
            // Légende : titre de l'œuvre, sinon début de la description de Commons.
            t: (titreOeuvre && !/\.(jpe?g|png|svg|tiff?)$/i.test(titreOeuvre) ? titreOeuvre : desc).slice(0, 180),
          };
        }
        for (const t in res) if (res[t]) Object.assign(res[t], meta["File:" + res[t].f] || {});
      }
      for (const t of lot) IMG[t] = t in res ? res[t] : null;
    }
    try { localStorage.setItem(IMG_CLE, JSON.stringify(IMG)); } catch (e) { /* stockage plein */ }
  }
  const credit = (x) => `${x.a ? esc(x.a) + " · " : ""}${x.l ? esc(x.l) + " · " : ""}<a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x.f)}" target="_blank" rel="noopener">Wikimedia Commons</a>`;
  // « sujet » sert de légende de secours et de texte alternatif.
  const illu = (titre, sujet, cls = "") => (titre && S.opt.images ? `<figure class="illu ${cls}" data-wiki="${attr(titre)}" data-alt="${esc(sujet)}" hidden></figure>` : "");
  const legende = (x, sujet) => (x.t && x.t.toLowerCase() !== sujet.toLowerCase() ? `${sujet} : ${x.t}` : sujet);
  const grande = (src) => src.replace(/\/(\d+)px-/, "/1280px-");
  function ouvrirImage(x, sujet) {
    const v = document.createElement("div");
    v.className = "visionneuse";
    v.setAttribute("role", "dialog");
    v.setAttribute("aria-modal", "true");
    v.setAttribute("aria-label", sujet);
    v.innerHTML = `<button class="fermer" aria-label="Fermer l'image">✕</button>
      <figure><img src="${esc(grande(x.src))}" alt="${esc(sujet)}"><figcaption><b>${esc(legende(x, sujet))}</b><small>${credit(x)}</small></figcaption></figure>`;
    const img = v.querySelector("img");
    img.onerror = () => { img.onerror = null; img.src = x.src; };
    const avant = document.activeElement;
    const ranger = () => { v.remove(); document.removeEventListener("keydown", clavier); if (avant) avant.focus(); };
    const fermer = () => { volet = null; ranger(); if (!document.body.classList.contains("en-jeu")) sortir(); };
    const clavier = (e) => { if (e.key === "Escape") fermer(); };
    volet = ranger;
    entrer();
    v.onclick = (e) => { if (!e.target.closest("a")) fermer(); };
    document.addEventListener("keydown", clavier);
    document.body.appendChild(v);
    v.querySelector(".fermer").focus();
  }
  function chargerImages() {
    const cibles = $$("[data-wiki]");
    if (!cibles.length || !S.opt.images) return;
    const remplir = () => cibles.forEach((f) => {
      const x = IMG[f.dataset.wiki];
      if (!x || !f.isConnected) return;
      const sujet = f.dataset.alt;
      f.innerHTML = `<button class="zoom" aria-label="Agrandir l'image : ${esc(sujet)}"><img src="${esc(x.src)}" alt="${esc(sujet)}" loading="lazy" decoding="async"></button><figcaption><span class="leg">${esc(legende(x, sujet))}</span><span class="cred">${credit(x)}</span></figcaption>`;
      f.querySelector("img").onerror = () => { f.hidden = true; };
      f.querySelector(".zoom").onclick = (e) => { e.preventDefault(); e.stopPropagation(); ouvrirImage(x, sujet); };
      f.hidden = false;
    });
    remplir();
    if (cibles.some((f) => !(f.dataset.wiki in IMG)) && navigator.onLine !== false) {
      infosImages(cibles.map((f) => f.dataset.wiki)).then(remplir).catch(() => {});
    }
  }

  /* ============================================================
     Progression : niveaux, série, badges
     ============================================================ */
  const RANGS = [
    ["Serf"], ["Paysan"], ["Artisan"], ["Bourgeois"], ["Écuyer"], ["Chevalier"],
    ["Baron"], ["Vicomte"], ["Comte"], ["Marquis"], ["Duc"], ["Pair de France"],
    ["Maréchal"], ["Dauphin"], ["Monarque"], ["Légende"],
  ];
  const ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI"];
  // Blason du rang : un écu avec le numéro du rang en chiffres romains.
  const blason = (n) => `<svg class="ico blason-svg" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8.5 3v6.2c0 5.2-3.7 8.6-8.5 9.8-4.8-1.2-8.5-4.6-8.5-9.8V5.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><text x="12" y="14.6" text-anchor="middle" font-size="${n > 12 ? 5.4 : 6.6}" font-family="Spectral, Georgia, serif" font-weight="600" fill="currentColor">${ROMAINS[n - 1]}</text></svg>`;
  const seuil = (n) => 50 * (n - 1) * (n + 1);
  function niveau(xp) {
    let n = 1;
    while (n < RANGS.length && xp >= seuil(n + 1)) n++;
    return n;
  }
  const totalEtoiles = () => Object.values(S.etoiles).reduce((a, b) => a + b, 0);
  const serieActive = () => (S.dernierJour !== null && jour() - S.dernierJour <= 1 ? S.serie : 0);
  function marquerJour() {
    const j = jour();
    if (S.dernierJour === j) return;
    S.serie = S.dernierJour === j - 1 ? S.serie + 1 : 1;
    S.dernierJour = j;
  }
  const maitrisees = () => Object.values(S.cartes).filter((c) => c.b >= 3).length;
  const ereOk = (nom) => P.filter((p) => p.ere === nom).every((p) => S.etoiles[p.id] >= 1);

  const BADGES = [
    ["premier", "pousse", "Premier pas", "Terminer une partie", () => S.stats.parties >= 1],
    ["lecteur", "lex", "Rat de bibliothèque", "Lire 5 leçons", () => Object.keys(S.lus).length >= 5],
    ["erudit", "toque", "Érudit", "Lire toutes les leçons", () => Object.keys(S.lus).length >= P.length],
    ["parfait", "epreuve", "Sans-faute", "3 étoiles à une épreuve", () => Object.values(S.etoiles).some((v) => v >= 3)],
    ["constellation", "etoiles", "Constellation", "Cumuler 30 étoiles", () => totalEtoiles() >= 30],
    ["tour", COLL.tour[0], COLL.tour[1], "1 étoile partout", () => P.every((p) => S.etoiles[p.id] >= 1)],
    ["immortel", "colonne", "Immortel", "3 étoiles partout", () => P.every((p) => S.etoiles[p.id] >= 3)],
    ...(COLL.eres || []).map(([id, emo, nom, ere]) => [id, emo, nom, `Finir : ${ere}`, () => ereOk(ere)]),
    ["flamme3", "flamme", "Assidu", "3 jours de suite", () => S.serie >= 3],
    ["flamme7", "flamme", "Semaine parfaite", "7 jours de suite", () => S.serie >= 7],
    ["flamme30", "flamme", "Inarrêtable", "30 jours de suite", () => S.serie >= 30],
    ["cent", "coche", "Centurion", "100 bonnes réponses", () => S.stats.ok >= 100],
    ["mille", "ampoule", "Mémoire d'éléphant", "1 000 bonnes réponses", () => S.stats.ok >= 1000],
    ["chrono", "chrono", "Maître du temps", "10 cartes en Chronologie", () => S.rec.chrono >= 10],
    ["sniper", "annee", "Dans le mille", "Trouver une année exacte", () => S.stats.exact >= 1],
    ["limier", "loupe", "Fin limier", "15/15 à Qui suis-je ?", () => S.rec.qui >= 15],
    ["survivant", "survie", "Survivant", "25 points en Survie", () => S.rec.survie >= 25],
    ["couronne", "rois", "Généalogiste", "10/10 aux Successions", () => S.rec.rois >= 10],
    ["cartes", "cartes", "Bonne mémoire", "Maîtriser 50 cartes", () => maitrisees() >= 50],
    ["defi", "defi", "Au rendez-vous", "Relever un défi du jour", () => S.defi.n >= 1],
    ["defi7", "defi", "Fidèle", "Relever 7 défis du jour", () => S.defi.n >= 7],
    ["plume", "plume", "Plume d'or", "10/10 à Qui a dit ?", () => S.rec.cit >= 10],
    ["lexico", "lex", "Lexicographe", "10/10 au Mot juste", () => S.rec.lex >= 10],
    ["globe", "boussole", "Globe-trotteur", `9/10 à ${COLL.croiseTitre}`, () => S.rec.monde >= 9],
    ["repenti", "erreurs", "Rattrapage", "Corriger 20 erreurs", () => S.stats.corrigees >= 20],
    ["demeleur", "parchemin", "Démêleur", "10/10 à Légende ou histoire ?", () => S.rec.leg >= 10],
    ["cartographe", "carte", "Cartographe", "400 points à Où ça s'est passé ?", () => S.rec.ou >= 400],
    ["archiviste", "doc", "Archiviste", "8/10 aux Documents d'époque", () => S.rec.doc >= 8],
  ];
  function nouveauxBadges() {
    const gagnes = [];
    for (const b of BADGES) if (!S.badges[b[0]] && b[4]()) { S.badges[b[0]] = jour(); gagnes.push(b); }
    return gagnes;
  }

  const ouvert = (i) => S.opt.libre || i === 0 || S.etoiles[P[i - 1].id] >= 1;
  const idsOuverts = () => P.filter((_, i) => ouvert(i)).map((p) => p.id);

  /* ============================================================
     Sons
     ============================================================ */
  let audio;
  function bip(notes) {
    if (!S.opt.son) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      let t = audio.currentTime;
      for (const [f, d] of notes) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = "triangle"; o.frequency.value = f;
        g.gain.setValueAtTime(0.12, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + d);
        t += d * 0.8;
      }
    } catch (e) { /* pas d'audio */ }
  }
  const sonOk = () => bip([[660, 0.09], [880, 0.14]]);
  const sonKo = () => { bip([[220, 0.2]]); if (S.opt.son && navigator.vibrate) navigator.vibrate(80); };
  const sonFin = () => bip([[523, 0.1], [659, 0.1], [784, 0.1], [1047, 0.25]]);

  function confettis() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const couleurs = ["var(--bleu)", "var(--carmin)", "var(--ocre)", "var(--vert)"];
    for (let i = 0; i < 34; i++) {
      const c = document.createElement("div");
      c.className = "confetti";
      c.style.background = couleurs[i % couleurs.length];
      c.style.left = Math.random() * 100 + "vw";
      c.style.animationDuration = 1.8 + Math.random() * 1.8 + "s";
      c.style.animationDelay = Math.random() * 0.4 + "s";
      document.body.appendChild(c);
      setTimeout(() => c.remove(), 4500);
    }
  }

  /* ============================================================
     Fabrique de questions
     ============================================================ */
  function qQcm(item) {
    const [q, bonne, fausses, expl] = item;
    const ch = melange([bonne, ...fausses]);
    return { tag: "Question", q, ch, rep: ch.indexOf(bonne), expl };
  }
  function qVf(item) {
    return { tag: "Vrai ou faux ?", q: item[0], ch: ["Vrai", "Faux"], rep: item[1] ? 0 : 1, expl: item[2], cls: "deux" };
  }
  function qDate(e) {
    const ecart = e.y < 500 ? 120 : e.y < 1500 ? 40 : e.y < 1800 ? 20 : 8;
    const s = new Set([e.y]);
    for (let g = 0; s.size < 4 && g < 300; g++) {
      const c = e.y + rnd(2 * ecart + 1) - ecart;
      if (c !== 0 && c <= AN_COURANT) s.add(c);
    }
    const ch = [...s].sort((a, b) => a - b);
    return { tag: "La bonne date", q: `${e.t} : en quelle année ?`, ch: ch.map(an), rep: ch.indexOf(e.y), expl: e.d, cls: "annees" };
  }
  function qQuoi(e) {
    const autres = uniques(EV.filter((x) => x.y !== e.y && Math.abs(x.pi - e.pi) <= 1), (x) => x.t);
    if (autres.length < 3) return null;
    const ch = melange([e, ...tirage(autres, 3)]);
    return { tag: "L'événement", q: `Que s'est-il passé en ${an(e.y)} ?`, ch: ch.map((x) => x.t), rep: ch.indexOf(e), expl: e.d };
  }
  function qQui(p, iIndice = 1) {
    const ch = melange([p, ...leurres(p)]);
    return { tag: "Qui suis-je ?", q: `« ${p.ind[iIndice]} »`, ch: ch.map((x) => x.nom), rep: ch.indexOf(p), expl: `${p.nom} (${p.dates}) : ${p.role}.` };
  }
  function leurres(p) {
    let autres = uniques(PERS.filter((x) => x.nom !== p.nom && Math.abs(x.pi - p.pi) <= 1), (x) => x.nom);
    if (autres.length < 3) autres = uniques(PERS.filter((x) => x.nom !== p.nom), (x) => x.nom);
    return tirage(autres, 3);
  }
  function qCit(c) {
    let autres = uniques(CIT.filter((x) => x.aut !== c.aut && Math.abs(x.pi - c.pi) <= 3), (x) => x.aut).map((x) => x.aut);
    if (autres.length < 3) autres = uniques(CIT.filter((x) => x.aut !== c.aut), (x) => x.aut).map((x) => x.aut);
    const ch = melange([c.aut, ...tirage(autres, 3)]);
    return { tag: "Qui a dit ?", q: `« ${c.txt} »`, ch, rep: ch.indexOf(c.aut), expl: `${c.aut}, ${an(c.y)}. ${c.ctx}`, cls: "citation" };
  }
  function qLex(l) {
    let autres = LEX.filter((x) => x.mot !== l.mot && Math.abs(x.pi - l.pi) <= 2);
    if (autres.length < 3) autres = LEX.filter((x) => x.mot !== l.mot);
    const ch = melange([l, ...tirage(autres, 3)]);
    return { tag: "Le mot juste", q: l.def, ch: ch.map((x) => x.mot), rep: ch.indexOf(l), expl: `${l.mot} : ${l.def}` };
  }
  function qDoc(d) {
    const ch = melange([d.bonne, ...d.fausses]);
    return { tag: "Document", doc: d, q: d.q, ch, rep: ch.indexOf(d.bonne), expl: d.expl };
  }
  function qMonde(m) {
    const p = PAR_ID[m.pid];
    const autres = MONDE.filter((x) => Math.abs(x.pi - m.pi) >= 3 && (x.y < p.debut || x.y > p.fin));
    if (autres.length < 3) return null;
    const ch = melange([m, ...tirage(uniques(autres, (x) => x.t), 3)]);
    return { tag: COLL.croiseTitre, q: `Pendant la période « ${p.titre} » (${p.sous}), lequel de ces événements se produit ${COLL.dansAutre} ?`, ch: ch.map((x) => x.t), rep: ch.indexOf(m), expl: `${an(m.y)} : ${m.d}${m.lien ? ` ${COLL.lienAvec} : ${m.lien}` : ""}` };
  }
  function qAvantApres(m, e) {
    const avant = m.y < e.y;
    return {
      tag: "Avant ou après ?",
      q: COLL.id === "france" ? `${m.t} (${m.reg === "Monde" ? "monde" : m.reg}) : avant ou après « ${e.t} » en France ?` : `En France, ${m.t.charAt(0).toLowerCase() + m.t.slice(1)} : avant ou après « ${e.t} » ?`,
      ch: ["Avant", "Après"], rep: avant ? 0 : 1, cls: "deux",
      expl: `${m.t} : ${m.approx ? "vers " : ""}${an(m.y)}. ${e.t} : ${e.approx ? "vers " : ""}${an(e.y)}.${m.lien ? " " + m.lien : ""}`,
    };
  }
  const SUCC = ROIS.map((_, i) => i).filter((i) => i + 1 < ROIS.length && ROIS[i][2] === ROIS[i + 1][1] && !/^Napoléon (III|Ier)$/.test(ROIS[i + 1][0]));
  function qSucc(i) {
    const suivant = ROIS[i + 1];
    const autres = ROIS.filter((r, k) => k !== i + 1 && k !== i && Math.abs(k - i) <= 7);
    const ch = melange([suivant, ...tirage(autres, 3)]);
    return { tag: "Succession", q: `Qui prend la tête de l'État après ${ROIS[i][0]}, en ${ROIS[i][2]} ?`, ch: ch.map((r) => r[0]), rep: ch.indexOf(suivant), expl: `${suivant[0]} (${suivant[1]}–${suivant[2] ?? "…"}), ${suivant[3]}.` };
  }

  /* Réservoir de « tickets » : chacun a une clé stable pour suivre les erreurs. */
  const TYPES = ["qcm", "vf", "date", "quoi", "qui", "cit", "lex", "monde", "doc"];
  function reservoir(pids, melanger = true) {
    const r = Object.fromEntries(TYPES.map((k) => [k, []]));
    const T = (k, cle, f) => r[k].push({ k: cle, f });
    for (const id of pids) {
      const p = PAR_ID[id];
      p.qcm.forEach((x, i) => T("qcm", `q:${id}:${i}`, () => qQcm(x)));
      p.vf.forEach((x, i) => T("vf", `v:${id}:${i}`, () => qVf(x)));
    }
    EV.filter((e) => pids.includes(e.pid) && !e.approx).forEach((e) => {
      T("date", `d:${e.id}`, () => qDate(e));
      T("quoi", `w:${e.id}`, () => qQuoi(e));
    });
    uniques(PERS.filter((x) => pids.includes(x.pid)), (x) => x.nom).forEach((x) => T("qui", `${x.id}`, () => qQui(x)));
    CIT.filter((c) => pids.includes(c.pid)).forEach((c) => T("cit", `c:${c.i}`, () => qCit(c)));
    LEX.filter((l) => pids.includes(l.pid)).forEach((l) => T("lex", `l:${l.i}`, () => qLex(l)));
    MONDE.filter((m) => pids.includes(m.pid)).forEach((m) => T("monde", `m:${m.i}`, () => qMonde(m)));
    DOCS.filter((d) => pids.includes(d.pid)).forEach((d) => T("doc", `k:${d.i}`, () => qDoc(d)));
    if (melanger) for (const k in r) r[k] = melange(r[k]);
    return r;
  }
  const tirerTicket = (t) => { const q = t.f(); if (q) q.k = t.k; return q; };
  let catalogue = null;
  function ticketParCle(k) {
    if (!catalogue) {
      catalogue = new Map();
      const r = reservoir(P.map((p) => p.id), false);
      for (const t of TYPES) for (const x of r[t]) catalogue.set(x.k, x);
    }
    return catalogue.get(k);
  }
  function composer(pids, n, quotas) {
    const r = reservoir(pids);
    const qs = [];
    const prendre = (k) => { while (r[k].length) { const q = tirerTicket(r[k].pop()); if (q) return q; } return null; };
    for (const k in quotas) for (let i = 0; i < quotas[k] && qs.length < n; i++) { const q = prendre(k); if (q) qs.push(q); }
    const ordre = ["qcm", "vf", "qui", "date", "lex", "quoi", "cit", "monde", "doc"];
    for (let g = 0; qs.length < n && g < 300; g++) { const q = prendre(ordre[g % ordre.length]); if (q) qs.push(q); }
    return melange(qs);
  }

  /* ============================================================
     Cadre commun des jeux
     ============================================================ */
  // La question, dessinée comme une carte de l'époque en cours.
  const plaqueJeu = (graine, corps, cls = "") => `<section class="q-carte m-or ${cls}"><div class="plq">${fond(graine)}<div>${corps}</div></div></section>`;
  function cadre(info, pct, corps) {
    $$(".confetti").forEach((c) => c.remove());
    document.body.classList.add("en-jeu");
    app.innerHTML = `
      <div class="jeu">
        <header class="jeu-top">
          <button class="x" id="quitter" aria-label="Quitter la partie">✕</button>
          <div class="barre" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
          <span class="jeu-info">${info}</span>
        </header>
        ${corps}
      </div>`;
    $("#quitter").onclick = quitter;
    window.scrollTo(0, 0);
  }
  /* Le bouton Retour du téléphone ferme d'abord ce qui est ouvert (partie, carte, image),
     au lieu de changer de page : on ajoute une étape à l'historique à l'ouverture. */
  let volet = null;
  const entrer = () => { if (!(history.state && history.state.dedans)) history.pushState({ dedans: 1 }, "", location.href); };
  const sortir = () => { if (history.state && history.state.dedans) history.back(); };
  window.addEventListener("popstate", () => {
    if (volet) { const f = volet; volet = null; f(); }
    else if (document.body.classList.contains("en-jeu") && !(history.state && history.state.dedans)) { document.body.classList.remove("en-jeu"); rendre(); }
  });
  function quitter() {
    document.body.classList.remove("en-jeu");
    rendre();
    sortir();
  }
  const coeurs = (n) => `<span class="vies" aria-label="${pluriel(Math.max(n, 0), "vie")}">${"<b>♥</b>".repeat(Math.max(n, 0))}${"<i>♥</i>".repeat(Math.max(3 - n, 0))}</span>`;

  // Partage par le menu du téléphone, sinon copie du lien.
  async function partager(texte, ancre = "") {
    const url = location.origin + location.pathname + ancre;
    try {
      if (navigator.share) return await navigator.share({ title: "Chroniques", text: texte, url });
      await navigator.clipboard.writeText(`${texte} ${url}`);
      toast("Lien copié : colle-le dans un message.");
    } catch (e) { if (e.name !== "AbortError") toast(url); }
  }
  function fin({ titre, score, detail = "", xp, etoiles = null, rejouer, sceau = "", r = null, boosterDefi = false, bonus = null, extra = "", rejouerTxt = "Rejouer" }) {
    const avant = niveau(S.xp);
    S.xp += xp;
    S.stats.parties++;
    marquerJour();
    noterResultat(r);
    const badges = nouveauxBadges();
    const gains = verifierObjectifs();
    if (boosterDefi) { KC.gagnerBooster(COLL.id, null, "bronze", "Défi du jour"); gains.unshift({ palier: "bronze", titre: "Défi du jour", pid: null }); }
    if (bonus) { KC.gagnerBooster(COLL.id, null, bonus.palier, bonus.titre); gains.unshift({ ...bonus, pid: null }); }
    const apres = niveau(S.xp);
    sauver();
    document.body.classList.add("en-jeu");
    app.innerHTML = `
      <div class="fin">
        <div class="sceau">${sceau || esc(score)}</div>
        <h2>${esc(titre)}</h2>
        ${etoiles !== null ? etoilesHtml(etoiles) : ""}
        ${sceau ? `<div class="score">${esc(score)}</div>` : ""}
        ${detail ? `<p class="muted">${detail}</p>` : ""}
        ${xp ? `<p class="gain">+${xp} XP</p>` : ""}
        ${apres > avant ? `<div class="nouveau"><span class="nouveau-ico">${blason(apres)}</span><span>Nouveau rang : <b>${RANGS[apres - 1][0]}</b></span></div>` : ""}
        ${badges.map((b) => `<div class="nouveau"><span class="nouveau-ico">${ico(b[1])}</span><span>Badge obtenu : <b>${b[2]}</b><small>${b[3]}</small></span></div>`).join("")}
        ${gainsHtml(gains)}
        ${gains.length ? `<a class="btn or large" href="#/collection" id="fin-boosters">Ouvrir ${gains.length > 1 ? "mes boosters" : "mon booster"}</a>` : ""}
        ${extra}
        <div class="rangee">
          <button class="btn second" id="fin-retour">Terminer</button>
          <button class="btn" id="fin-rejouer">${rejouerTxt}</button>
        </div>
        ${PARTIE.jeu === "defi" ? `<button class="btn second large" id="fin-partage">Défier un ami</button>` : ""}
        ${RATEES.length ? `<section class="a-revoir"><h3>À revoir</h3><dl>${RATEES.slice(-10).map((q) => `<div><dt>${esc(q.q)}</dt><dd>${esc(q.ch[q.rep])}</dd></div>`).join("")}</dl></section>` : ""}
      </div>`;
    $("#fin-retour").onclick = quitter;
    $("#fin-rejouer").onclick = rejouer;
    if ($("#fin-partage")) $("#fin-partage").onclick = () => partager(`J'ai fait ${score.replace(/ /g, "")} au défi du jour (${COLL.marque}). Et toi ?`);
    if ($("#fin-boosters")) $("#fin-boosters").onclick = () => document.body.classList.remove("en-jeu");
    window.scrollTo(0, 0);
    if (apres > avant || badges.length || gains.length || etoiles === 3) { confettis(); sonFin(); }
  }

  /* ============================================================
     Moteur de quiz
     ============================================================ */
  let RATEES = [];
  function quiz({ titre, questions, suivante, vies = 0, terminer }) {
    RATEES = [];
    let i = 0, ok = 0, v = vies;
    const suite = [];
    const total = questions ? questions.length : null;
    function poser() {
      const q = questions ? questions[i] : suivante(i);
      if (!q || (vies && v <= 0)) return terminer({ ok, total: i, suite });
      const info = vies ? `${coeurs(v)} <span>${ok}</span>` : `${i + 1} / ${total}`;
      const pct = total ? (i / total) * 100 : Math.min(100, ok * 4);
      cadre(info, pct, `
        ${q.doc ? `<figure class="document"><figcaption><b>${esc(q.doc.titre)}</b>${esc(q.doc.src)}</figcaption><blockquote>${esc(q.doc.txt)}</blockquote></figure>` : ""}
        ${plaqueJeu(titre, `<p class="jeu-titre">${esc(titre)}${q.tag === titre ? "" : ` <span>${esc(q.tag)}</span>`}</p>
        <h2 class="question ${q.cls === "citation" ? "cite" : ""}${q.doc ? " petite" : ""}">${esc(q.q)}</h2>`)}
        <div class="choix ${q.cls || ""}">
          ${q.ch.map((c, k) => `<button data-k="${k}"><span class="lettre">${"ABCD"[k]}</span><span>${esc(c)}</span></button>`).join("")}
        </div>
        <div id="verdict"></div>`);
      $$(".choix button").forEach((b) => (b.onclick = () => repondre(q, +b.dataset.k)));
    }
    function repondre(q, k) {
      const juste = k === q.rep;
      const boutons = $$(".choix button");
      boutons.forEach((b) => (b.disabled = true));
      boutons[q.rep].classList.add("bon");
      if (!juste) boutons[k].classList.add("faux");
      S.stats.rep++;
      if (!juste) RATEES.push(q);
      suite.push(juste);
      if (juste) { ok++; S.stats.ok++; sonOk(); } else { v--; sonKo(); }
      if (q.k) {
        if (!juste) S.erreurs[q.k] = jour();
        else if (S.erreurs[q.k]) { delete S.erreurs[q.k]; S.stats.corrigees++; }
      }
      i++;
      const dernier = questions ? i >= total : vies && v <= 0;
      $("#verdict").innerHTML = `
        <div class="verdict ${juste ? "ok" : "ko"}">
          <b>${juste ? "Exact." : "Raté."}</b>
          <p>${esc(q.expl || "")}</p>
          <button class="btn large" id="continuer">${dernier ? "Voir le résultat" : "Question suivante"}</button>
        </div>`;
      const c = $("#continuer");
      c.onclick = poser;
      c.focus({ preventScroll: true });
      c.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    poser();
  }

  function epreuve(pid) {
    const p = PAR_ID[pid];
    quiz({
      titre: p.titre,
      questions: composer([pid], 10, { qcm: 4, date: 2, quoi: 1, qui: 1, vf: 1, lex: 1 }),
      terminer({ ok, total }) {
        const e = ok === total ? 3 : ok >= total * 0.8 ? 2 : ok >= total * 0.5 ? 1 : 0;
        const avant = S.etoiles[pid] || 0;
        if (e > avant) S.etoiles[pid] = e;
        const idx = P.indexOf(p);
        const debloque = avant === 0 && e >= 1 && idx + 1 < P.length && !S.opt.libre;
        fin({
          titre: e === 3 ? "Sans-faute" : e >= 1 ? "Épreuve réussie" : "Encore un effort",
          score: `${ok} / ${total}`,
          etoiles: e,
          detail: debloque ? `Chapitre ouvert : <b>${esc(P[idx + 1].titre)}</b>` : e === 0 ? "Il faut 5 bonnes réponses pour décrocher une étoile. Relis la leçon et retente ta chance." : "",
          xp: ok * 10 + (e === 3 ? 20 : 0),
          r: ok / total,
          rejouer: () => epreuve(pid),
        });
      },
    });
  }

  function defiDuJour() {
    const dejaFait = S.defi.jour === jour();
    alea = graine(jour() * 7919);
    const questions = composer(P.map((p) => p.id), 10, { qcm: 3, date: 1, quoi: 1, qui: 1, vf: 1, cit: 1, monde: 1, doc: 1 });
    alea = Math.random;
    quiz({
      titre: "Défi du jour",
      questions,
      terminer({ ok, total }) {
        if (!dejaFait) { S.defi = { jour: jour(), score: ok, n: S.defi.n + 1 }; }
        else if (ok > S.defi.score) S.defi.score = ok;
        fin({
          titre: "Défi du jour",
          score: `${ok} / ${total}`,
          detail: dejaFait ? "Défi déjà relevé aujourd'hui : pas de bonus cette fois." : "Reviens demain pour un nouveau défi et prolonge ta série.",
          xp: dejaFait ? 0 : ok * 10 + 30,
          r: ok / total, boosterDefi: !dejaFait,
          rejouer: defiDuJour,
        });
      },
    });
  }

  function survie() {
    const pids = idsOuverts();
    let r = reservoir(pids);
    const ordre = ["qcm", "date", "qui", "vf", "lex", "quoi", "cit", "qcm", "monde", "doc"];
    quiz({
      titre: "Survie",
      vies: 3,
      suivante(i) {
        for (let g = 0; g < 18; g++) {
          const k = ordre[(i + g) % ordre.length];
          if (!r[k].length) { const neuf = reservoir(pids); r[k] = neuf[k]; }
          const t = r[k].pop();
          const q = t && tirerTicket(t);
          if (q) return q;
        }
        return null;
      },
      terminer({ ok }) {
        const record = ok > S.rec.survie, battu = record && S.rec.survie > 0;
        if (record) S.rec.survie = ok;
        fin({ titre: battu ? "Nouveau record" : "Fin de la survie", score: `${ok}`, detail: `${ok} ${ok > 1 ? "bonnes réponses" : "bonne réponse"} · record : ${S.rec.survie}`, xp: ok * 6, r: ok / 30, rejouer: survie });
      },
    });
  }

  function successions() {
    quiz({
      titre: "Rois et présidents",
      questions: tirage(SUCC, 10).map(qSucc),
      terminer({ ok, total }) {
        if (ok > S.rec.rois) S.rec.rois = ok;
        fin({ titre: "Successions", score: `${ok} / ${total}`, xp: ok * 8, r: ok / total, rejouer: successions });
      },
    });
  }

  /* Jeux thématiques à 10 questions : citations, lexique, France et monde. */
  function serie(type, titre, recCle, pids) {
    const r = reservoir(pids)[type];
    const qs = [];
    while (qs.length < 10 && r.length) { const q = tirerTicket(r.pop()); if (q) qs.push(q); }
    if (qs.length < 4) return toast("Pas encore assez de contenu ouvert pour ce jeu. Avance dans le parcours ou active le mode libre.");
    quiz({
      titre, questions: qs,
      terminer({ ok, total }) {
        const record = total === 10 && ok > S.rec[recCle], battu = record && S.rec[recCle] > 0;
        if (record) S.rec[recCle] = ok;
        fin({ titre: battu ? "Nouveau record" : titre, score: `${ok} / ${total}`, xp: ok * 8, r: ok / total, rejouer: () => serie(type, titre, recCle, pids) });
      },
    });
  }

  function avantApres(pids) {
    const mondes = MONDE.filter((m) => pids.includes(m.pid));
    const paires = [];
    for (const m of melange(mondes)) {
      const proches = EV.filter((e) => Math.abs(e.pi - m.pi) <= 1 && e.y !== m.y && Math.abs(e.y - m.y) >= ((m.approx || e.approx) ? Math.max(50, Math.abs(m.y) * 0.05) : 1));
      if (proches.length) paires.push([m, proches[rnd(proches.length)]]);
      if (paires.length >= 10) break;
    }
    if (paires.length < 4) return toast("Ouvre quelques chapitres de plus pour jouer à ce jeu.");
    quiz({
      titre: COLL.croiseTitre,
      questions: paires.map(([m, e]) => qAvantApres(m, e)),
      terminer({ ok, total }) {
        const record = total === 10 && ok > S.rec.monde, battu = record && S.rec.monde > 0;
        if (record) S.rec.monde = ok;
        fin({ titre: battu ? "Nouveau record" : COLL.croiseTitre, score: `${ok} / ${total}`, detail: "Relier les histoires entre elles, c'est comprendre pourquoi les choses arrivent.", xp: ok * 8, r: ok / total, rejouer: () => avantApres(pids) });
      },
    });
  }

  function legendeOuHistoire(pids) {
    const tous = (COLL.recits || []).map((r) => ({ q: r[0], rep: r[1] ? 0 : 1, expl: r[2], pid: r[3] }));
    let pool = tous.filter((r) => pids.includes(r.pid));
    if (pool.length < 8) pool = tous;
    const qs = tirage(pool, 10).map((x) => ({ tag: "Ce récit est-il vrai ?", q: x.q, ch: ["Légende", "Histoire"], rep: x.rep, cls: "deux", expl: x.expl }));
    quiz({
      titre: "Légende ou histoire ?", questions: qs,
      terminer({ ok, total }) {
        const record = total === 10 && ok > S.rec.leg, battu = record && S.rec.leg > 0;
        if (record) S.rec.leg = ok;
        fin({ titre: battu ? "Nouveau record" : "Légende ou histoire ?", score: `${ok} / ${total}`, detail: "Savoir d'où vient un récit, c'est le premier travail de l'historien.", xp: ok * 8, r: ok / total, rejouer: () => legendeOuHistoire(pids) });
      },
    });
  }

  function mesErreurs() {
    const cles = Object.keys(S.erreurs).filter((k) => ticketParCle(k));
    if (!cles.length) return toast("Aucune erreur à revoir. Joue et reviens ici pour corriger tes réponses ratées.");
    const qs = tirage(cles, 10).map((k) => tirerTicket(ticketParCle(k))).filter(Boolean);
    quiz({
      titre: "Mes erreurs", questions: qs,
      terminer({ ok, total }) {
        fin({ titre: "Erreurs revues", score: `${ok} / ${total}`, detail: `Il te reste ${pluriel(Object.keys(S.erreurs).length, "question")} à corriger.`, xp: ok * 6, rejouer: mesErreurs });
      },
    });
  }

  /* ============================================================
     Chronologie
     ============================================================ */
  function chronologie(pids, elements = null, nom = "Chronologie") {
    const pool = melange(uniques(melange(elements || EV.filter((e) => pids.includes(e.pid))), (e) => e.y));
    if (pool.length < 4) return toast("Pas assez d'événements pour jouer.");
    const aPlacer = Math.min(pool.length - 1, 12);
    const ligne = [pool.pop()];
    let vies = 3, score = 0, n = 0, dernier = null;

    function tour() {
      if (vies <= 0 || n >= aPlacer) return terminer();
      const c = pool[pool.length - 1];
      let h = "";
      for (let k = 0; k <= ligne.length; k++) {
        const lib = k === 0 ? "Placer avant" : k === ligne.length ? "Placer après" : "Placer ici";
        h += `<button class="fente" data-k="${k}">${lib}</button>`;
        if (k < ligne.length) {
          const e = ligne[k];
          const neuve = dernier && dernier.e === e ? ` neuve ${dernier.ok ? "ok" : "ko"}` : "";
          h += `<div class="posee${neuve}"><span class="an">${an(e.y)}</span><span>${esc(e.t)}</span></div>`;
        }
      }
      cadre(`${coeurs(vies)} <span>${score}</span>`, (n / aPlacer) * 100, `
        ${plaqueJeu(nom, `<p class="jeu-titre">${esc(nom)} <span>carte ${n + 1} sur ${aPlacer}</span></p><b>${esc(c.t)}</b><p>${esc(c.d)}</p>`, "a-placer")}
        <div class="ligne-temps">${h}</div>`);
      $$(".fente").forEach((b) => (b.onclick = () => placer(+b.dataset.k)));
    }
    function placer(k) {
      const c = pool.pop();
      const ok = (k === 0 || ligne[k - 1].y <= c.y) && (k === ligne.length || c.y <= ligne[k].y);
      S.stats.rep++;
      if (ok) { score++; S.stats.ok++; sonOk(); } else { vies--; sonKo(); toast(`C'était ${c.approx ? "vers " : "en "}${an(c.y)}`); }
      let pos = ligne.findIndex((e) => e.y > c.y);
      if (pos < 0) pos = ligne.length;
      ligne.splice(pos, 0, c);
      dernier = { e: c, ok };
      n++;
      tour();
    }
    function terminer() {
      const record = score > S.rec.chrono, battu = record && S.rec.chrono > 0;
      if (record) S.rec.chrono = score;
      fin({
        titre: battu ? "Nouveau record" : vies > 0 ? "Frise complète" : "Plus de vies",
        score: `${score} / ${n}`, detail: `${score > 1 ? "cartes bien placées" : "carte bien placée"} · record : ${S.rec.chrono}`,
        xp: score * 8 + (vies === 3 && n === aPlacer ? 20 : 0), r: score / aPlacer, rejouer: () => chronologie(pids, elements, nom),
      });
    }
    tour();
  }

  /* ============================================================
     Cartes
     ============================================================ */
  const CARTE = COLL.carte;
  const proj = (lat, lon) => [CARTE.ax * lon + CARTE.bx, CARTE.ay * lat + CARTE.by];
  const inv = (x, y) => [(y - CARTE.by) / CARTE.ay, (x - CARTE.bx) / CARTE.ax];
  function km(a, b) {
    const r = Math.PI / 180, dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }
  function carteSvg(lieux, id = "carte") {
    return `<svg class="carte" id="${id}" viewBox="0 0 ${CARTE.W} ${CARTE.H}" role="img" aria-label="${COLL.carteNom}${lieux.length ? ` avec ${pluriel(lieux.length, "lieu")}` : ""}">
      <rect width="${CARTE.W}" height="${CARTE.H}" class="mer"/>
      ${CARTE.monde ? `<path class="france" d="${CARTE.france}"/><path class="frontieres" d="${CARTE.voisins}"/>` : `<path class="voisins" d="${CARTE.voisins}"/><path class="france" d="${CARTE.france}"/>`}
      <g class="points">${lieux.map((l) => { const [x, y] = proj(l.lat, l.lon); return `<g class="lieu${l.legende ? " leg" : ""}" data-lieu="${l.i}" tabindex="0" role="button" aria-label="${esc(l.nom)}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13" class="cible"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${CARTE.monde ? 4 : 5.5}" class="pastille"/></g>`; }).join("")}</g>
    </svg>`;
  }
  function blocCarte(lieux) {
    const tries = lieux.slice().sort(parAn);
    return `<div class="carte-cadre">${carteSvg(tries)}</div>
      <div class="lieu-info" id="lieu-info" aria-live="polite"><p class="muted">Touche un point de la carte ou un lieu de la liste.</p></div>
      <ol class="lieux">${tries.map((l) => `<li><button data-lieu="${l.i}"><span class="an">${l.legende ? "<i>légende</i>" : anCourt(l.y)}</span><span>${esc(l.nom)}</span></button></li>`).join("")}</ol>`;
  }
  function brancherCarte() {
    const info = $("#lieu-info");
    if (!info) return;
    const choisir = (i) => {
      const l = LIEUX[i];
      $$("[data-lieu]").forEach((n) => n.classList.toggle("actif", +n.dataset.lieu === i));
      info.innerHTML = `<b>${esc(l.nom)}</b> <span class="an">${l.legende ? "" : an(l.y)}</span>${l.legende ? fiab("l") : ""}<p>${esc(l.d)}</p><small>${esc(PAR_ID[l.pid].titre)}</small>`;
    };
    $$("[data-lieu]").forEach((n) => {
      n.onclick = () => choisir(+n.dataset.lieu);
      n.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choisir(+n.dataset.lieu); } };
    });
  }

  function ouCa(pids) {
    const pool = tirage(LIEUX.filter((l) => pids.includes(l.pid) && !l.legende), 5);
    if (pool.length < 3) return toast("Ouvre quelques chapitres de plus pour jouer à ce jeu.");
    let i = 0, total = 0;
    function tour() {
      if (i >= pool.length) return terminer();
      const l = pool[i];
      cadre(`${total} pts`, (i / pool.length) * 100, `
        ${plaqueJeu("ou", `<p class="jeu-titre">Où ça s'est passé ? <span>${i + 1} sur ${pool.length}</span></p>
        <h2 class="question">${esc(l.nom)} <small>${an(l.y)}</small></h2>`)}
        <p class="muted">Touche la carte à l'endroit où se trouve ce lieu.</p>
        <div class="carte-cadre jeu-carte">${carteSvg([], "carte-jeu")}</div>
        <div id="verdict"></div>`);
      const svg = $("#carte-jeu");
      svg.onclick = (e) => {
        if (svg.dataset.fait) return;
        svg.dataset.fait = 1;
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
        const q = pt.matrixTransform(svg.getScreenCTM().inverse());
        const [x0, y0] = proj(l.lat, l.lon);
        const d = Math.round(km(inv(q.x, q.y), [l.lat, l.lon]));
        const pts = Math.max(0, Math.round(100 * (1 - d / COLL.seuilKm)));
        total += pts;
        S.stats.rep++;
        if (pts >= 60) { S.stats.ok++; sonOk(); } else sonKo();
        const ns = "http://www.w3.org/2000/svg";
        const g = document.createElementNS(ns, "g");
        g.setAttribute("class", "reponse");
        g.innerHTML = `<line x1="${q.x}" y1="${q.y}" x2="${x0}" y2="${y0}"/><circle class="toi" cx="${q.x}" cy="${q.y}" r="6"/><circle class="vrai" cx="${x0}" cy="${y0}" r="7"/>`;
        svg.appendChild(g);
        i++;
        $("#verdict").innerHTML = `
          <div class="verdict ${pts >= 60 ? "ok" : "ko"}">
            <b>${d < COLL.seuilKm / 20 ? "Dans le mille." : `À ${d.toLocaleString("fr-FR")} km.`} +${pts} points</b>
            <p>${esc(l.d)}</p>
            <button class="btn large" id="continuer">${i >= pool.length ? "Voir le résultat" : "Lieu suivant"}</button>
          </div>`;
        $("#continuer").onclick = tour;
        $("#continuer").scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
    }
    function terminer() {
      const record = pool.length === 5 && total > S.rec.ou, battu = record && S.rec.ou > 0;
      if (record) S.rec.ou = total;
      fin({ titre: battu ? "Nouveau record" : "Où ça s'est passé ?", score: `${total} pts`, detail: `sur ${pool.length * 100} · record : ${S.rec.ou}`, xp: Math.round(total / 7), r: total / (pool.length * 100), rejouer: () => ouCa(pids) });
    }
    tour();
  }

  /* ============================================================
     Devine l'année
     ============================================================ */
  function devineAnnee(pids) {
    const pool = tirage(uniques(EV.filter((e) => pids.includes(e.pid) && !e.approx), (e) => e.t), 5);
    if (pool.length < 3) return toast("Ce jeu s'ouvre avec le chapitre sur la Gaule.");
    let i = 0, total = 0;

    function tour() {
      if (i >= pool.length) return terminer();
      const e = pool[i];
      const largeur = e.y < 500 ? 300 : e.y < 1500 ? 200 : e.y < 1800 ? 120 : 60;
      let min = e.y - 5 - rnd(largeur - 10);
      let max = min + largeur;
      if (max > AN_COURANT) { max = AN_COURANT; min = max - largeur; }
      let v = Math.round((min + max) / 2);
      cadre(`${total} pts`, (i / pool.length) * 100, `
        ${plaqueJeu("annee", `<p class="jeu-titre">Devine l'année <span>${i + 1} sur ${pool.length}</span></p>
        <h2 class="question">${esc(e.t)}</h2><p>${esc(e.d)}</p>`)}
        <div class="annee-affiche" id="aff" aria-live="polite"></div>
        <input type="range" id="curseur" min="${min}" max="${max}" value="${v}" aria-label="Année">
        <div class="bornes"><span>${an(min)}</span><span>${an(max)}</span></div>
        <div class="pas">
          <button data-d="-10">−10</button><button data-d="-1">−1</button><button data-d="1">+1</button><button data-d="10">+10</button>
        </div>
        <button class="btn large" id="valider">Valider cette année</button>
        <div id="verdict"></div>`);
      const curseur = $("#curseur"), aff = $("#aff");
      const maj = () => { v = +curseur.value; aff.textContent = an(v === 0 ? 1 : v); };
      curseur.oninput = maj;
      $$(".pas button").forEach((b) => (b.onclick = () => { curseur.value = Math.max(min, Math.min(max, v + +b.dataset.d)); maj(); }));
      maj();
      $("#valider").onclick = () => {
        const ecart = Math.abs(v - e.y);
        const pts = Math.max(0, Math.round(100 * (1 - ecart / (largeur * 0.3))));
        total += pts;
        S.stats.rep++;
        if (ecart === 0) S.stats.exact++;
        if (pts >= 50) { S.stats.ok++; sonOk(); } else sonKo();
        curseur.disabled = true;
        $$(".pas button").forEach((b) => (b.disabled = true));
        $("#valider").remove();
        i++;
        $("#verdict").innerHTML = `
          <div class="verdict ${pts >= 50 ? "ok" : "ko"}">
            <b>${ecart === 0 ? "Année exacte." : `Réponse : ${an(e.y)}`}</b>
            <p>${ecart === 0 ? "Dans le mille." : `Tu étais à ${pluriel(ecart, "an")} près.`} +${pts} points.</p>
            <button class="btn large" id="continuer">${i >= pool.length ? "Voir le résultat" : "Année suivante"}</button>
          </div>`;
        $("#continuer").onclick = tour;
        $("#continuer").scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
    }
    function terminer() {
      const record = total > S.rec.annee, battu = record && S.rec.annee > 0;
      if (record) S.rec.annee = total;
      fin({ titre: battu ? "Nouveau record" : "Devine l'année", score: `${total} pts`, detail: `sur ${pool.length * 100} · record : ${S.rec.annee}`, xp: Math.round(total / 8), r: total / (pool.length * 100), rejouer: () => devineAnnee(pids) });
    }
    tour();
  }

  /* ============================================================
     Qui suis-je ?
     ============================================================ */
  function quiSuisJe(pids) {
    const pool = tirage(uniques(PERS.filter((p) => pids.includes(p.pid)), (p) => p.nom), 5);
    let i = 0, total = 0;

    function tour() {
      if (i >= pool.length) return terminer();
      const p = pool[i];
      const choix = melange([p, ...leurres(p)]);
      let vus = 1;
      const dessiner = () => {
        cadre(`${total} pts`, (i / pool.length) * 100, `
          ${plaqueJeu("qui", `<p class="jeu-titre">Qui suis-je ? <span>${i + 1} sur ${pool.length} · vaut ${pluriel(4 - vus, "point")}</span></p>
          <ol class="indices">${p.ind.slice(0, vus).map((x) => `<li>${esc(x)}</li>`).join("")}</ol>`)}
          ${vus < 3 ? `<button class="btn second large" id="indice">Indice suivant (−1 point)</button>` : ""}
          <div class="choix">${choix.map((c, k) => `<button data-k="${k}"><span class="lettre">${"ABCD"[k]}</span><span>${esc(c.nom)}</span></button>`).join("")}</div>
          <div id="verdict"></div>`);
        if (vus < 3) $("#indice").onclick = () => { vus++; dessiner(); };
        $$(".choix button").forEach((b) => (b.onclick = () => repondre(+b.dataset.k)));
      };
      const repondre = (k) => {
        const juste = choix[k] === p;
        const pts = juste ? 4 - vus : 0;
        total += pts;
        S.stats.rep++;
        if (juste) { S.stats.ok++; sonOk(); } else sonKo();
        const boutons = $$(".choix button");
        boutons.forEach((b) => (b.disabled = true));
        boutons[choix.indexOf(p)].classList.add("bon");
        if (!juste) boutons[k].classList.add("faux");
        const ind = $("#indice");
        if (ind) ind.remove();
        i++;
        $("#verdict").innerHTML = `
          <div class="verdict ${juste ? "ok" : "ko"}">
            <b>${juste ? `+${pluriel(pts, "point")}` : "Raté."} ${esc(p.nom)} <small>(${esc(p.dates)})</small></b>
            <p>${esc(p.bio)}</p>
            <button class="btn large" id="continuer">${i >= pool.length ? "Voir le résultat" : "Personnage suivant"}</button>
          </div>`;
        $("#continuer").onclick = tour;
        $("#continuer").scrollIntoView({ block: "nearest", behavior: "smooth" });
      };
      dessiner();
    }
    function terminer() {
      const max = pool.length * 3;
      if (pool.length === 5 && total > S.rec.qui) S.rec.qui = total;
      fin({ titre: "Qui suis-je ?", score: `${total} / ${max}`, detail: "Moins tu demandes d'indices, plus tu marques.", xp: total * 5, r: total / max, rejouer: () => quiSuisJe(pids) });
    }
    tour();
  }

  /* ============================================================
     Cartes mémoire (Leitner)
     ============================================================ */
  const INTERVALLES = [1, 2, 4, 8, 16, 32];
  function cartesDe(pids) {
    const c = [];
    EV.filter((e) => pids.includes(e.pid)).forEach((e) => c.push({ id: e.id, tag: "Date", recto: e.t, rep: (e.approx ? "vers " : "") + an(e.y), verso: e.d }));
    PERS.filter((p) => pids.includes(p.pid)).forEach((p) => c.push({ id: p.id, tag: "Personnage", recto: p.nom, rep: p.role, verso: p.dates }));
    LEX.filter((l) => pids.includes(l.pid)).forEach((l) => c.push({ id: `l:${l.i}`, tag: "Mot", recto: l.mot, rep: l.mot, verso: l.def }));
    return c;
  }
  function cartesMemoire(pids, forcer = false) {
    const toutes = cartesDe(pids);
    const j = jour();
    const dues = melange(toutes.filter((c) => S.cartes[c.id] && S.cartes[c.id].d <= j));
    const neuves = toutes.filter((c) => !S.cartes[c.id]);
    let file = [...dues, ...neuves].slice(0, 12);
    if (!file.length && forcer) file = tirage(toutes, 12);
    if (!file.length) {
      document.body.classList.add("en-jeu");
      app.innerHTML = `
        <div class="fin">
          <div class="sceau">✓</div>
          <h2>Tout est révisé</h2>
          <p class="muted">Aucune carte à revoir aujourd'hui dans cette sélection. La répétition espacée te les représentera au bon moment.</p>
          <div class="rangee"><button class="btn second" id="r1">Retour</button><button class="btn" id="r2">Réviser quand même</button></div>
        </div>`;
      $("#r1").onclick = quitter;
      $("#r2").onclick = () => cartesMemoire(pids, true);
      return;
    }
    const total = file.length;
    let sus = 0, vues = 0;
    const revues = new Set();

    function tour() {
      if (!file.length) return fin({ titre: "Révision terminée", score: `${sus} / ${total}`, detail: `${sus > 1 ? "cartes sues" : "carte sue"} du premier coup · ${maitrisees()} maîtrisée${maitrisees() > 1 ? "s" : ""} au total`, xp: sus * 4 + (total - sus) * 2, r: total ? sus / total : 0, rejouer: () => cartesMemoire(pids) });
      const c = file[0];
      const question = c.tag === "Date" ? "Quand ?" : c.tag === "Mot" ? "Que signifie ce mot ?" : "Qui est-ce ?";
      cadre(`${Math.min(vues + 1, total)} / ${total}`, (vues / total) * 100, `
        <p class="jeu-titre">Cartes mémoire <span>${c.tag}</span></p>
        <div class="flash" id="flash">
          <button class="flash-in" id="tourner" aria-label="Retourner la carte">
            <span class="face recto">${fond(c.recto)}<span class="gros">${esc(c.recto)}</span><p>${question}</p><small>Touche pour retourner</small></span>
            <span class="face verso">${c.tag === "Mot" ? "" : `<span class="rep">${esc(c.rep)}</span>`}<p>${esc(c.verso)}</p></span>
          </button>
        </div>
        <div class="rangee" id="jugement" hidden>
          <button class="btn rouge" id="non">À revoir</button>
          <button class="btn vert" id="oui">Je savais</button>
        </div>`);
      $("#tourner").onclick = () => { $("#flash").classList.toggle("retournee"); $("#jugement").hidden = false; };
      $("#oui").onclick = () => juger(true);
      $("#non").onclick = () => juger(false);
    }
    function juger(su) {
      const c = file.shift();
      const etat = S.cartes[c.id] || { b: 0, d: j };
      if (!revues.has(c.id)) {
        vues++;
        if (su) { sus++; etat.b = Math.min(etat.b + 1, INTERVALLES.length - 1); etat.d = j + INTERVALLES[etat.b - 1]; }
        else { etat.b = 0; etat.d = j; }
        S.cartes[c.id] = etat;
      }
      if (!su) { revues.add(c.id); file.push(c); }
      sauver();
      tour();
    }
    tour();
  }

  /* ============================================================
     Briques de vues
     ============================================================ */
  let invite = null;

  const ligneDate = (y, t, d, f = "", txt = true, image = false) =>
    `<div class="date-ligne"${txt ? ` data-txt="${esc((an(y) + " " + t + " " + d).toLowerCase())}"` : ""}><span class="an">${f.includes("a") ? "<i>vers</i> " : ""}${an(y)}</span><div><b>${esc(t)}</b>${fiab(f)}<p>${esc(d)}</p>${image ? illu((WIKI.ev || {})[t], t, "vignette") : ""}</div></div>`;
  const evObj = (e) => ({ y: e[0], t: e[1], d: e[2], a: e[3] || "" });
  const persoHtml = (x, txt = false) => `<details class="perso"${txt ? ` data-txt="${esc((x[0] + " " + x[2] + " " + x[3]).toLowerCase())}"` : ""}><summary><i class="initiales" aria-hidden="true">${esc(initiales(x[0]))}</i><b>${esc(x[0])}</b>${fiab(x[5])}<small>${esc(x[1])} · ${esc(x[2])}</small></summary>${illu(WIKI.pers[x[0]], x[0], "portrait")}<p>${esc(x[3])}</p></details>`;
  const citHtml = (c, txt = false) => `<figure${txt ? ` data-txt="${esc((c.txt + " " + c.aut + " " + c.ctx).toLowerCase())}"` : ""}><blockquote>${esc(c.txt)}</blockquote><figcaption>${esc(c.aut)}, ${an(c.y)}${douteuse(c) ? ` <span class="fiab debat">attribution douteuse</span>` : ""}<small>${esc(c.ctx)}</small></figcaption></figure>`;
  const docHtml = (d) => `<figure class="document"><figcaption><b>${esc(d.titre)}</b>${esc(d.src)}</figcaption><blockquote>${esc(d.txt)}</blockquote>
      <details><summary>${esc(d.q)}</summary><p><b>${esc(d.bonne)}.</b> ${esc(d.expl)}</p></details></figure>`;

  /* Frise parallèle : la France à gauche, le monde à droite, le temps au milieu. */
  function frisePar(pids) {
    const items = [
      ...EV.filter((e) => pids.includes(e.pid)).map((e) => ({ ...e, cote: "fr" })),
      ...MONDE.filter((m) => pids.includes(m.pid)).map((m) => ({ ...m, cote: "mo" })),
    ].sort((a, b) => a.y - b.y || (a.cote === "fr" ? -1 : 1));
    let precedent = null;
    return `<div class="parallele" role="list">
      <div class="par-tete" aria-hidden="true"><span>${esc(COLL.nom)}</span><span></span><span>${esc(COLL.autre)}</span></div>
      ${items.map((x) => {
        const memeAn = precedent === x.y;
        precedent = x.y;
        const corps = x.cote === "fr"
          ? `<details><summary>${esc(x.t)}${fiab(x.f)}</summary><p>${esc(x.d)}</p></details>`
          : `<details><summary>${esc(x.t)}${fiab(x.f)}<small>${esc(x.reg)}</small></summary><p>${esc(x.d)}</p>${x.lien ? `<p class="lien">${ico("liens")}<span>${esc(x.lien)}</span></p>` : ""}</details>`;
        return `<div class="par-ligne ${x.cote}" role="listitem" data-txt="${esc((an(x.y) + " " + x.t + " " + x.d + " " + (x.lien || "")).toLowerCase())}">
          <div class="par-g">${x.cote === "fr" ? corps : ""}</div>
          <div class="par-an${memeAn ? " meme" : ""}"><span>${x.approx && x.y > 0 ? "~" : ""}${anCourt(x.y)}</span></div>
          <div class="par-d">${x.cote === "mo" ? corps : ""}</div>
        </div>`;
      }).join("")}
    </div>`;
  }

  const modeBtn = (jeu, icone, titre, desc, droite = "") =>
    `<button class="mode" data-jeu="${jeu}">${ico(icone)}<span><b>${titre}</b><small>${desc}</small></span>${droite ? `<span class="rec">${droite}</span>` : ""}</button>`;

  /* ============================================================
     Vues
     ============================================================ */
  const chapitreCourant = () => P.find((p, i) => ouvert(i) && !(S.etoiles[p.id] >= 1)) || P[P.length - 1];
  // Les trois médailles d'un jeu, telles qu'on les a gagnées.
  const medaillesJeu = (k) => `<span class="pastilles" aria-label="${objectifs().filter((o) => o.groupe === `jeu:${k}` && fait(o)).length} médaille sur 3">${objectifs().filter((o) => o.groupe === `jeu:${k}`).map((o) => `<i class="p-${o.palier}${fait(o) ? " fait" : ""}"></i>`).join("")}</span>`;
  // Décor commun aux plaques : la rosace guillochée et le motif de l'époque, comme sur les cartes.
  const fond = (graine) => { dessinsCartes(); return `<span class="fond" aria-hidden="true"><svg viewBox="0 0 100 100">${rosaceDe(graine)}</svg></span>`; };
  const epoqueChap = (p) => epoqueDe({ col: COLL.id, pid: p.id });
  const METAL = ["", "bronze", "argent", "or"];
  // Bandeau de chapitre : une plaque qui se déplie (frise, album, souverains).
  const bandeau = (titre, sous, droite, bas = "") => `<span class="plq">${fond(titre)}<span class="plq-txt"><b>${esc(titre)}</b>${sous ? `<small>${esc(sous)}</small>` : ""}</span><span class="bandeau-n">${droite}</span>${bas}</span>`;
  const metalChap = (p) => METAL[S.etoiles[p.id] || 0] || "vide";
  // Les cartes possédées, les plus rares d'abord.
  const mesBelles = () => {
    const E = KC.etat(), prix = (c) => KC.RANG[c.rarete] + (KC.doree(c.id) ? 5 : 0);
    return KC.catalogue().liste.filter((c) => E.cartes[c.id] && prix(c) >= 2).sort((x, y) => prix(y) - prix(x));
  };
  // Le chapitre en cours, en grande carte ; deux des tiennes (ou des dos) l'encadrent.
  function heros(p) {
    const e = S.etoiles[p.id] || 0, b = mesBelles(), i = IDX[p.id], an0 = debutTxt(p);
    const cote = (k) => (b[k] ? carteHtml(b[k], { mini: true, nb: 1 }) : `<span class="face-dos b-${k ? "or" : "argent"}">${dosCarte(k ? "or" : "argent")}</span>`);
    return `<section class="heros ep-${epoqueChap(p)} m-${METAL[e] || "vide"}">
      <span class="heros-cote g" inert>${cote(0)}</span><span class="heros-cote d" inert>${cote(1)}</span>
      <a class="heros-plaque" href="#/p/${p.id}"><span class="plq">${fond(p.titre)}<span class="heros-an${an0.length > 5 ? " long" : ""}">${an0}</span>
        <span class="heros-txt"><b>${esc(p.titre)}</b><small>Chapitre ${i + 1} sur ${P.length}</small>${etoilesHtml(e)}</span></span></a>
      <a class="btn large heros-btn" href="#/p/${p.id}">${e ? "Perfectionner ce chapitre" : S.lus[p.id] ? "Continuer ce chapitre" : i ? "Découvrir ce chapitre" : "Commencer l'aventure"}</a>
    </section>`;
  }

  function vueAccueil() {
    const n = niveau(S.xp);
    const [rang] = RANGS[n - 1];
    const embleme = blason(n);
    const bas = seuil(n), haut = n < RANGS.length ? seuil(n + 1) : null;
    const pct = haut ? ((S.xp - bas) / (haut - bas)) * 100 : 100;
    const prochainIdx = P.findIndex((p, i) => ouvert(i) && !(S.etoiles[p.id] >= 1));
    const prochain = prochainIdx >= 0 ? P[prochainIdx] : P.find((p) => (S.etoiles[p.id] || 0) < 3);
    const defiFait = S.defi.jour === jour();
    const debut = S.stats.parties === 0 && !Object.keys(S.lus).length;
    const boos = KC.etat().boosters, belles = mesBelles(), mesCartes = KC.catalogue().liste.filter((c) => KC.etat().cartes[c.id]).length;
    const tous = P.flatMap((p) => p.savez.map((s) => [s, p]));
    const [savez, savezP] = tous[jour() % tous.length];
    const mondeJour = MONDE[(jour() * 31) % MONDE.length];
    const docJour = DOCS[(jour() * 7) % DOCS.length];
    const nbErr = Object.keys(S.erreurs).length;
    const position = prochain ? IDX[prochain.id] : P.length - 1;
    return `
      <header class="une">
        <div class="une-haut"><h1 class="marque">${esc(COLL.marque)}</h1><a class="avatar" href="#/profil" aria-label="Profil et réglages, ${esc(rang.toLowerCase())}">${embleme}</a></div>
        ${basculeCollection()}
        ${debut ? `<p class="accroche">${esc(COLL.accroche)}</p>` : ""}
      </header>
      ${prochain ? heros(prochain) : `<p class="reprendre fini">Trois étoiles partout : te voilà Immortel. Les jeux t'attendent pour battre tes records.</p>`}
      <div class="progres">
        <div class="fil-mini" style="grid-template-columns:repeat(${P.length},1fr)" aria-label="Ta progression dans les ${P.length} chapitres">
          ${P.map((p, i) => `<i class="${S.etoiles[p.id] ? "fait" : i === position ? "ici" : ""}" title="${esc(p.titre)}"></i>`).join("")}
        </div>
        <small>${((n) => `${n} ${n > 1 ? "chapitres réussis" : "chapitre réussi"}`)(P.filter((p) => S.etoiles[p.id]).length)} sur ${P.length}</small>
      </div>

      <div class="duo">
        <button class="case" data-jeu="defi"><h2>Défi du jour</h2><p>${defiFait ? `Relevé : ${S.defi.score} / 10. Rejoue-le, ou reviens demain.` : "Dix questions, les mêmes pour tous. Un booster bronze à gagner."}</p></button>
        ${boos.length ? `<a class="case avec-paquet" href="#/collection"><span class="mini-paquet" inert><span class="paquet b-${boos[0].palier}">${paquetHtml(boos[0])}</span></span><span><h2>${pluriel(boos.length, "booster")}</h2><p>à ouvrir</p></span></a>`
          : `<a class="case" href="#/objectifs"><h2>Gagne des cartes</h2><p>${objectifs().filter(fait).length} objectifs remplis sur ${objectifs().length}. Chacun donne un booster.</p></a>`}
      </div>

      ${belles.length ? `<section class="vitrine accueil-cartes" aria-label="Tes plus belles cartes"><h2 class="groupe">Tes plus belles cartes <small>${mesCartes} sur ${KC.catalogue().liste.length}</small></h2><div class="vitrine-rang">${belles.slice(0, 8).map((c) => carteHtml(c, { mini: true, nb: KC.etat().cartes[c.id] })).join("")}</div></section>` : ""}

      <div class="releve">
        <div><b>${serieActive()}</b><span>${serieActive() > 1 ? "jours de suite" : "jour de suite"}</span></div>
        <div><b>${totalEtoiles()}<small>/${P.length * 3}</small></b><span>étoiles</span></div>
        <div><b>${Object.keys(S.badges).length}<small>/${BADGES.length}</small></b><span>badges</span></div>
      </div>

      <section class="rang-ligne">
        <span class="blason" aria-hidden="true">${embleme}</span>
        <div>
          <p><b>${rang}</b> · rang ${n} · ${S.xp} XP</p>
          <div class="barre"><i style="width:${pct}%"></i></div>
          <small>${haut ? `${RANGS[n][0]} à ${haut} XP` : "Rang maximal atteint"}</small>
        </div>
      </section>

      <section class="themes-accueil">
        <h2>Suivre un thème</h2>
        <div>${COLL.familles.map(([f, nom, icone]) => `<a href="#/fils/${f}">${ico(icone)}<span>${nom}</span></a>`).join("")}</div>
      </section>

      <article class="anecdote">
        <h2>Le saviez-vous ?</h2>
        <p>${esc(savez)}</p>
        <small>${esc(savezP.titre)}</small>
      </article>

      <article class="anecdote monde-jour">
        <h2>Pendant ce temps, ${esc(COLL.dansAutre)}</h2>
        <p><b>${mondeJour.approx ? "Vers " : ""}${an(mondeJour.y)} · ${esc(mondeJour.t)}.</b> ${esc(mondeJour.lien || mondeJour.d)}</p>
        <a href="#/monde">Ouvrir la frise ${esc(COLL.croiseTitre)}</a>
      </article>

      <article class="anecdote doc-jour">
        <h2>Document du jour</h2>
        ${docHtml(docJour)}
        <a href="#/p/${docJour.pid}">${esc(PAR_ID[docJour.pid].titre)}</a>
      </article>

      ${nbErr ? `<button class="mode" data-jeu="erreurs">${ico("erreurs")}<span><b>Revoir mes erreurs</b><small>${pluriel(nbErr, "question ratée")} à corriger</small></span></button>` : ""}
      ${invite ? `<button class="btn second large" id="installer">Installer l'application</button>` : ""}`;
  }

  function vueParcours() {
    let h = `<header class="entete"><h1>Le parcours</h1><p>${P.length} chapitres, dans l'ordre du temps. Une étoile à l'épreuve ouvre le chapitre suivant.</p></header>${basculeParcours("epoque")}`;
    const ici = chapitreCourant();
    ERES.forEach((ere) => {
      h += `<h2 class="ere">${esc(ere)}</h2><ol class="pile-chap">`;
      P.forEach((p, i) => {
        if (p.ere !== ere) return;
        const ok = ouvert(i), e = S.etoiles[p.id] || 0, la = p === ici && ok;
        const corps = `<span class="plq">${fond(p.titre)}<span class="plq-an">${debutTxt(p)}</span><span class="plq-txt"><b>${esc(p.titre)}</b><small>${esc(p.sous)}</small></span>${ok ? etoilesHtml(e) : `<span class="verrou-txt">fermé</span>`}${la ? `<span class="btn plq-btn">${e ? "Rejouer" : S.lus[p.id] ? "Continuer" : "Découvrir"}</span>` : ""}</span>`;
        const cls = `plaque ep-${epoqueChap(p)} m-${ok ? METAL[e] || "vide" : "clos"}${la ? " ici" : ""}`;
        h += `<li>${ok ? `<a class="${cls}" href="#/p/${p.id}">${corps}</a>` : `<button class="${cls}" data-verrou="${esc(P[i - 1].titre)}">${corps}</button>`}</li>`;
      });
      h += "</ol>";
    });
    return h;
  }

  /* Bascule entre collections : chacune garde sa propre progression ; les réglages suivent. */
  const basculeCollection = () => Object.keys(COLLECTIONS).length < 2 ? "" :
    `<div class="bascule collections" role="group" aria-label="Choisir l'histoire à explorer">${Object.values(COLLECTIONS).map((c) => `<button class="${c.id === COLL.id ? "actif" : ""}" aria-pressed="${c.id === COLL.id}" data-collection="${c.id}">${esc(c.nom)}</button>`).join("")}</div>`;
  const ecrireChoix = (id) => { try { localStorage.setItem(CHOIX_CLE, id); } catch (e) { /* stockage indisponible */ } };
  const lireChoix = () => { try { return localStorage.getItem(CHOIX_CLE); } catch (e) { return null; } };
  function changerCollection(id) {
    if (id === COLL.id || !COLLECTIONS[id]) return;
    const autre = COLLECTIONS[id];
    const cleAutre = autre.cle || `chroniques-${autre.id}-v1`;
    try {
      const d = JSON.parse(localStorage.getItem(cleAutre) || "null") || VIDE();
      d.opt = { ...d.opt, ...S.opt, libre: (d.opt || {}).libre || false };
      localStorage.setItem(cleAutre, JSON.stringify(d));
      localStorage.setItem(CHOIX_CLE, id);
    } catch (e) { /* stockage indisponible */ }
    location.hash = "#/";
    location.reload();
  }

  const basculeParcours = (actif) => `<div class="bascule" role="tablist"><a role="tab" aria-selected="${actif === "epoque"}" class="${actif === "epoque" ? "actif" : ""}" href="#/parcours">Par époque</a><a role="tab" aria-selected="${actif === "theme"}" class="${actif === "theme" ? "actif" : ""}" href="#/fils">Par thème</a></div>`;

  function vueFils() {
    return `<header class="entete"><h1>Le parcours</h1><p>Des fils rouges qui traversent les époques, pour suivre une question de bout en bout.</p></header>${basculeParcours("theme")}
      ${COLL.familles.map(([f, nom, icone]) => `<section class="famille" id="famille-${f}"><h2>${ico(icone)}${nom}</h2><div class="themes">${THEMES.filter((t) => t.famille === f).map((t) => { const m = meilleurFil(t.id); return `<a class="theme" href="#/fil/${t.id}"><b>${esc(t.titre)}</b><span>${esc(t.intro)}</span><small>${pluriel(t.etapes.length, "étape")}, de ${an(t.etapes[0][0])} à ${an(t.etapes[t.etapes.length - 1][0])}${m ? ` · quiz ${Math.round(m * 100)} %` : ""}</small></a>`; }).join("")}</div></section>`).join("")}`;
  }
  const meilleurFil = (id) => (S.res.fils || {})[id] || 0;
  // Quiz d'un fil rouge, fabriqué à partir de ses étapes : retrouver l'étape décrite, ou sa date.
  function questionsFil(id) {
    const E = THEME[id].etapes;
    return melange(E.slice()).slice(0, 10).map((e, k) => {
      const autres = melange(E.filter((x) => x !== e));
      const date = k % 3 === 2 && e[4] !== "a";
      const lib = date ? (x) => an(x[0]) : (x) => x[1];
      const choix = melange([e, ...uniques(autres.filter((x) => lib(x) !== lib(e)), lib).slice(0, 3)]);
      return { tag: date ? "La bonne date" : "De quoi parle-t-on ?", q: date ? `${e[1]} : en quelle année ?` : e[2], ch: choix.map(lib), rep: choix.indexOf(e), cls: date ? "deux" : "",
        expl: `${e[1]}, ${e[4] === "a" ? "vers " : ""}${an(e[0])}. ${date ? e[2] : ""}` };
    });
  }
  function quizFil(id) {
    const t = THEME[id], qs = questionsFil(id);
    quiz({
      titre: t.titre, questions: qs,
      terminer({ ok, total }) {
        S.res.fils = S.res.fils || {};
        S.res.fils[id] = Math.max(meilleurFil(id), ok / total);
        fin({ titre: ok === total ? "Sans-faute" : t.titre, score: `${ok} / ${total}`, xp: ok * 8, r: ok / total, rejouer: () => quizFil(id) });
      },
    });
  }
  function vueFil(id) {
    const t = THEME[id];
    if (!t) { location.hash = "#/fils"; return ""; }
    return `<a class="retour" href="#/fils">‹ Fils rouges</a>
      <header class="entete"><h1>${esc(t.titre)}</h1><p>${esc(t.intro)}</p></header>
      ${modeBtn("filquiz", "epreuve", "Le quiz du thème", `${Math.min(10, t.etapes.length)} questions. À 80 %, tu gagnes un booster argent.`, meilleurFil(id) ? `${Math.round(meilleurFil(id) * 100)} %` : "")}
      ${modeBtn("filchrono", "chrono", "Remets ce fil dans l'ordre", "Une chronologie avec les étapes de ce thème.")}
      ${id === "legendes" ? modeBtn("leg", "qui", "Légende ou histoire ?", "Dix récits : démêle le merveilleux des faits avérés.") : ""}
      <ol class="fil fil-theme">${t.etapes.map((e) => `<li><a class="fil-ch" href="#/p/${e[3]}"><span class="fil-an">${e[4] === "a" && e[0] > 0 ? "~" : ""}${anCourt(e[0])}</span><span class="fil-point"></span><span class="fil-txt"><b>${esc(e[1])}</b><small>${esc(e[2])}</small><em>${esc(PAR_ID[e[3]].titre)}</em></span></a>${illu(e[5], e[1], "fil-image")}</li>`).join("")}</ol>`;
  }

  function vuePeriode(id, onglet = "lecon") {
    const p = PAR_ID[id];
    const idx = P.indexOf(p);
    if (!p || !ouvert(idx)) { location.hash = "#/parcours"; return ""; }
    const onglets = [["lecon", "Leçon"], ["jouer", "Jouer"], ["dates", "Dates"], ["pers", "Personnages"], ["carte", "Carte"], ["monde", COLL.id === "france" ? "Monde" : "France"]];
    let corps = "";
    if (onglet === "lecon") {
      const mots = LEX.filter((l) => l.pid === id);
      const cits = CIT.filter((c) => c.pid === id);
      corps = `<div class="feuille"><p class="chapo">${esc(p.intro)}</p>` +
        p.lecons.map(([t, x], k) => `<article class="lecon"><h3><span>${k + 1}</span>${esc(t)}</h3><p>${riche(x)}</p></article>`).join("") +
        (p.vie ? `<section class="vie"><h3>Vivre à cette époque</h3>${p.vie.map(([t, x]) => `<article><h4>${esc(t)}</h4><p>${riche(x)}</p></article>`).join("")}</section>` : "") +
        (p.savez.length ? `<aside class="encadre"><h3>Le saviez-vous ?</h3><ul>${p.savez.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></aside>` : "") +
        (cits.length ? `<section class="citations"><h3>Ils l'ont dit</h3>${cits.map((c) => citHtml(c)).join("")}</section>` : "") +
        (DOCS.some((d) => d.pid === id) ? `<section class="documents"><h3>Documents d'époque</h3>${DOCS.filter((d) => d.pid === id).map(docHtml).join("")}</section>` : "") +
        (p.sources.length ? `<aside class="encadre sources"><h3>D'où vient ce qu'on sait ?</h3><ul>${p.sources.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></aside>` : "") +
        ((COLL.lire || {})[id] ? `<section class="lire"><h3>Pour aller plus loin</h3><ul>${COLL.lire[id].map(([t, a, g, x]) => `<li><span class="genre">${esc(g)}</span><b>${esc(t)}</b>, ${esc(a)}<small>${esc(x)}</small></li>`).join("")}</ul></section>` : "") +
        (mots.length ? `<section class="mots"><h3>Mots-clés</h3><dl>${mots.map((l) => `<div><dt>${esc(l.mot)}</dt><dd>${esc(l.def)}</dd></div>`).join("")}</dl></section>` : "") +
        (S.lus[id] ? `<a class="btn large" href="#/p/${id}/jouer">Passer aux jeux</a>` : `<button class="btn large or" id="lu">J'ai lu la leçon (+15 XP)</button>`) + "</div>";
    } else if (onglet === "dates") {
      corps = `<section class="dates frise-corps seul">${p.ev.map(evObj).sort(parAn).map((e) => ligneDate(e.y, e.t, e.d, e.a, false, true)).join("")}</section>`;
    } else if (onglet === "pers") {
      corps = `<div class="persos frise-corps seul">${p.pers.map((x) => persoHtml(x)).join("")}</div>`;
    } else if (onglet === "carte") {
      const lieux = LIEUX.filter((l) => l.pid === id);
      corps = `${blocCarte(lieux)}${modeBtn("ou", "carte", "Où ça s'est passé ?", "Place les lieux du chapitre sur la carte.")}`;
    } else if (onglet === "monde") {
      corps = `<p class="chapo">${COLL.id === "france" ? "Ce qui se passe ailleurs pendant ce chapitre. Touche un événement pour voir son lien avec la France." : "Ce qui se passe en France pendant ce chapitre. Touche un événement pour le lire."}</p>${frisePar([id])}
        ${modeBtn("liens", "liens", "Avant ou après ?", `Situe les événements de part et d'autre : ${COLL.croiseTitre.toLowerCase()}.`)}`;
    } else {
      const e = S.etoiles[id] || 0;
      const suiv = P[idx + 1];
      corps = `
        ${modeBtn("epreuve", "epreuve", "L'épreuve", `10 questions. ${e ? "Améliore ton score." : suiv ? "Une étoile ouvre le chapitre suivant." : "Décroche tes étoiles."}`, etoilesHtml(e))}
        ${modeBtn("chrono", "chrono", "Chronologie", "Replace les événements du chapitre dans l'ordre.")}
        ${modeBtn("qui", "qui", "Qui suis-je ?", "Reconnais les personnages avec le moins d'indices possible.")}
        ${modeBtn("liens", "liens", COLL.croiseTitre, "Avant ou après ? Relie ce chapitre à l'autre histoire.")}
        ${modeBtn("ou", "carte", "Où ça s'est passé ?", "Place les lieux du chapitre sur la carte.")}
        ${modeBtn("cartes", "cartes", "Cartes mémoire", "Dates, personnages et mots en répétition espacée.")}
        <h2 class="groupe">Objectifs du chapitre</h2>
        <ul class="obj-liste">${objectifs().filter((o) => o.groupe === `chap:${id}`).map((o) => `<li class="${fait(o) ? "fait" : ""}"><span class="obj-puce p-${o.palier}${fait(o) ? " fait" : ""}">${fait(o) ? "✓" : icoPalier(o.palier)}</span><span>${esc(o.titre)}${o.prog && !fait(o) ? ` <small>${o.prog().join(" / ")}</small>` : ""}</span><small class="obj-gain">${PALIERS[o.palier][0]}</small></li>`).join("")}</ul>
        ${e && suiv && ouvert(idx + 1) ? `<a class="btn second large" href="#/p/${suiv.id}">Chapitre suivant : ${esc(suiv.titre)}</a>` : ""}`;
    }
    return `
      <a class="retour" href="#/parcours">‹ Parcours</a>
      <header class="entete chapitre-tete ep-${epoqueChap(p)}">${fond(p.titre)}
        <p class="periode-dates">${esc(p.sous)}</p>
        <h1>${esc(p.titre)}</h1>
        <p class="ere-nom">${esc(p.ere)} · chapitre ${idx + 1} sur ${P.length}</p>
      </header>
      ${onglet === "lecon" ? illu(WIKI.chap[id], p.titre, "couverture") : ""}
      <div class="onglets" role="tablist">${onglets.map(([k, l]) => `<button role="tab" aria-selected="${k === onglet}" class="${k === onglet ? "actif" : ""}" data-onglet="${k}">${l}</button>`).join("")}</div>
      ${corps}`;
  }

  let ereMonde = null;
  function vueMonde() {
    if (!ereMonde) {
      const prochainIdx = P.findIndex((p, i) => ouvert(i) && !(S.etoiles[p.id] >= 1));
      ereMonde = P[Math.max(0, prochainIdx)].ere;
    }
    const pids = ereMonde === "tout" ? P.map((p) => p.id) : P.filter((p) => p.ere === ereMonde).map((p) => p.id);
    return `
      <header class="entete"><h1>${esc(COLL.croiseTitre)}</h1><p>${esc(COLL.croiseIntro)}</p></header>
      <div class="onglets" role="tablist">${[...ERES, "tout"].map((e) => `<button role="tab" aria-selected="${e === ereMonde}" class="${e === ereMonde ? "actif" : ""}" data-ere="${attr(e)}">${e === "tout" ? "Toutes les époques" : esc(e)}</button>`).join("")}</div>
      ${modeBtn("liens", "liens", "Avant ou après ?", "Dix duels entre un événement français et un événement du monde.", S.rec.monde ? `record ${S.rec.monde}/10` : "")}
      <input class="recherche" id="filtre" type="search" placeholder="Chercher une date, un pays, un mot…" aria-label="Rechercher dans la frise croisée">
      <div id="liste">${frisePar(pids)}</div>
      <p class="muted" id="vide" hidden>Aucun événement ne correspond.</p>`;
  }

  function vueJeux() {
    const n = idsOuverts().length;
    const nbErr = Object.keys(S.erreurs).length;
    // Chaque jeu est une carte : la couleur lui est propre, le cadre suit la meilleure médaille.
    const tuile = (ep, href, jeu, icone, titre, desc, rec = "") => {
      const k = jeu ? objectifs().filter((o) => o.groupe === `jeu:${jeu}` && fait(o)).length : 0, med = !!objectifs().find((o) => o.groupe === `jeu:${jeu}`);
      const corps = `<span class="plq">${fond(titre)}<span class="tuile-ico">${ico(icone)}</span><span class="tuile-txt"><b>${titre}</b><small>${desc}</small>${med || rec ? `<span class="rec">${med ? medaillesJeu(jeu) : ""}${rec}</span>` : ""}</span></span>`;
      return href ? `<a class="tuile ep-${ep} m-vide" href="${href}">${corps}</a>` : `<button class="tuile ep-${ep} m-${METAL[k] || "vide"}" data-jeu="${jeu}">${corps}</button>`;
    };
    return `
      <header class="entete"><h1>Salle de jeux</h1><p>${S.opt.libre ? "Mode libre : toutes les époques sont en jeu." : n > 1 ? `Les questions portent sur tes ${n} chapitres ouverts.` : "Les questions portent sur ton premier chapitre. Décroche une étoile pour en ouvrir d'autres."}</p></header>
      <a class="case large" href="#/objectifs"><span><h2>Objectifs</h2><p>Chacun rapporte un booster.</p></span><b>${objectifs().filter(fait).length}<small> / ${objectifs().length}</small></b></a>
      <h2 class="groupe">Duels et défis</h2>
      <div class="tuiles">
      ${tuile("revolution", "#/defi", "", "liens", "Défi entre amis", "Mêmes questions pour vous deux, par un simple lien.")}
      ${tuile("medieval", "#/duel", "", "epees", "Duel de cartes", "Tes personnages contre ceux de l'ordinateur.", KC.etat().duel.victoires ? pluriel(KC.etat().duel.victoires, "victoire") : "")}
      </div>
      <h2 class="groupe">Arcade</h2>
      <div class="tuiles">
      ${tuile("medieval", "", "chrono", "chrono", "Chronologie", "Place chaque événement au bon endroit de la frise. Trois vies.", (S.rec.chrono ? `record ${S.rec.chrono}` : ""))}
      ${tuile("moderne", "", "annee", "annee", "Devine l'année", "Règle le curseur au plus près de la bonne date.", (S.rec.annee ? `record ${S.rec.annee}` : ""))}
      ${tuile("revolution", "", "survie", "survie", "Survie", "Questions en rafale jusqu'à la troisième erreur.", (S.rec.survie ? `record ${S.rec.survie}` : ""))}
      ${ROIS.length ? tuile("antique", "", "rois", "rois", "Rois et présidents", "Qui succède à qui ? Toutes époques confondues.", (S.rec.rois ? `record ${S.rec.rois}/10` : "")) : ""}
      </div>
      <h2 class="groupe">Thèmes</h2>
      <div class="tuiles">
      ${tuile("revolution", "", "qui", "qui", "Qui suis-je ?", "Trois indices, du plus obscur au plus évident.", (S.rec.qui ? `record ${S.rec.qui}/15` : ""))}
      ${tuile("antique", "", "cit", "cit", "Qui a dit ?", "Retrouve l'auteur de mots restés célèbres.", (S.rec.cit ? `record ${S.rec.cit}/10` : ""))}
      ${tuile("xix", "", "lex", "lex", "Le mot juste", "Une définition, quatre mots d'histoire.", (S.rec.lex ? `record ${S.rec.lex}/10` : ""))}
      ${tuile("xx", "", "liens", "liens", COLL.croiseTitre, "Avant ou après ? Relie les deux histoires.", (S.rec.monde ? `record ${S.rec.monde}/10` : ""))}
      ${tuile("xx", "", "ou", "carte", "Où ça s'est passé ?", "Touche la carte à l'endroit d'une bataille, d'une ville, d'un monument.", (S.rec.ou ? `record ${S.rec.ou}` : ""))}
      ${tuile("medieval", "", "leg", "qui", "Légende ou histoire ?", "Fée, monstre ou fait avéré ? Démêle le vrai du merveilleux.", (S.rec.leg ? `record ${S.rec.leg}/10` : ""))}
      ${tuile("origines", "", "doc", "doc", "Documents d'époque", "Lis un texte ancien et réponds à une question.", (S.rec.doc ? `record ${S.rec.doc}/10` : ""))}
      </div>
      <h2 class="groupe">Révision</h2>
      <div class="tuiles">
      ${tuile("moderne", "", "cartes", "cartes", "Cartes mémoire", "La révision du jour, calculée par répétition espacée.", `${maitrisees()} maîtrisées`)}
      ${tuile("xix", "", "erreurs", "erreurs", "Mes erreurs", nbErr ? "Rejoue les questions que tu as ratées." : "Tes questions ratées apparaîtront ici.", nbErr ? `${nbErr} à revoir` : "")}
      </div>`;
  }

  let ongletFrise = "frise";
  let ereCarte = ERES[0];
  function vueFrise(onglet = "frise") {
    let corps;
    const ici = chapitreCourant(); // seul ce chapitre est déplié ; la recherche ouvre les autres
    const recherche = (ph) => `<input class="recherche" id="filtre" type="search" placeholder="${ph}" aria-label="${ph}">`;
    if (onglet === "frise") {
      corps = recherche("Chercher une date, un mot…") + `<div id="liste">${P.map((p) => `
          <details class="frise-chap ep-${epoqueChap(p)}" data-bloc${p === ici ? " open" : ""}>
            <summary class="bandeau m-${metalChap(p)}">${bandeau(p.titre, p.sous, p.ev.length)}</summary>
            <div class="frise-corps dates">${p.ev.map(evObj).sort(parAn).map((e) => ligneDate(e.y, e.t, e.d, e.a)).join("")}</div>
          </details>`).join("")}</div>`;
    } else if (onglet === "pers") {
      corps = recherche("Chercher un personnage…") + `<div id="liste">${P.map((p) => `
          <details class="frise-chap ep-${epoqueChap(p)}" data-bloc${p === ici ? " open" : ""}>
            <summary class="bandeau m-${metalChap(p)}">${bandeau(p.titre, p.sous, p.pers.length)}</summary>
            <div class="frise-corps">${p.pers.map((x) => persoHtml(x, true)).join("")}</div>
          </details>`).join("")}</div>`;
    } else if (onglet === "lex") {
      const tries = LEX.slice().sort((a, b) => a.mot.localeCompare(b.mot, "fr"));
      corps = recherche("Chercher un mot…") + `<section data-bloc id="liste"><dl class="lexique">${tries.map((l) => `<div data-txt="${esc((l.mot + " " + l.def).toLowerCase())}"><dt>${esc(l.mot)}</dt><dd>${esc(l.def)} <small>${esc(PAR_ID[l.pid].titre)}</small></dd></div>`).join("")}</dl></section>`;
    } else if (onglet === "cit") {
      corps = recherche("Chercher une citation ou un auteur…") + `<section data-bloc id="liste" class="citations">${CIT.slice().sort(parAn).map((c) => citHtml(c, true)).join("")}</section>`;
    } else if (onglet === "lieux") {
      const ere = ereCarte;
      corps = `<div class="puces">${ERES.map((e) => `<button class="${e === ere ? "actif" : ""}" data-ere-carte="${attr(e)}">${esc(e)}</button>`).join("")}</div>${blocCarte(LIEUX.filter((l) => PAR_ID[l.pid].ere === ere))}`;
    } else if (onglet === "docs") {
      corps = `<section class="documents">${DOCS.slice().sort(parAn).map(docHtml).join("")}</section>`;
    } else {
      const regimes = [...new Set(ROIS.map((r) => r[3]))];
      corps = `<section class="rois-liste">${regimes.map((g) => {
        const rs = ROIS.filter((r) => r[3] === g), an0 = parseInt(rs[0][1], 10), p = P.find((x) => an0 >= x.debut && an0 < x.fin) || P[P.length - 1];
        return `<section class="frise-chap ep-${epoqueChap(p)}"><h2 class="bandeau m-or">${bandeau(g, "", rs.length)}</h2><div class="frise-corps">${rs.map((r) => `<div class="roi"><b>${esc(r[0])}</b><span>${r[1] === r[2] ? r[1] : `${r[1]} – ${r[2] ?? "…"}`}</span></div>`).join("")}</div></section>`;
      }).join("")}</section><p class="muted"><small>Liste simplifiée : tous les rois mérovingiens ne sont pas mentionnés, non plus que les chefs des gouvernements provisoires.</small></p>`;
    }
    const vide = `<p class="muted" id="vide" hidden>Aucun résultat.</p>`;
    // L'histoire croisée (France et monde) est rangée ici, en premier onglet après les événements.
    if (onglet === "croise") corps = vueMonde().replace(/^\s*<header class="entete">[\s\S]*?<\/header>/, `<p class="chapo">${esc(COLL.croiseIntro)}</p>`);
    const tabs = [["frise", "Événements", "chrono", "medieval"], ["croise", COLL.croiseTitre, "liens", "xx"], ["lieux", "Carte", "carte", "moderne"], ["pers", "Personnages", "qui", "revolution"], ["docs", "Documents", "doc", "origines"], ["lex", "Lexique", "lex", "xix"], ["cit", "Citations", "cit", "antique"], ...(ROIS.length ? [["rois", "Souverains", "rois", "medieval"]] : [])];
    return `
      <header class="entete"><h1>La grande frise</h1><p>${EV.length} dates, ${LIEUX.length} lieux, ${PERS.length} personnages, ${DOCS.length} documents, ${LEX.length} mots et ${CIT.length} citations${ROIS.length ? `, ${ROIS.length} chefs d'État` : ""}.</p></header>
      <div class="onglets rayon">${tabs.map(([k, l, i, ep]) => `<button class="ep-${ep}${onglet === k ? " actif" : ""}" aria-pressed="${onglet === k}" data-frise="${k}">${ico(i)}<span>${l}</span></button>`).join("")}</div>
      ${corps}${vide}`;
  }

  function vueProfil() {
    const n = niveau(S.xp);
    const taux = S.stats.rep ? Math.round((S.stats.ok / S.stats.rep) * 100) : 0;
    return `
      <header class="entete"><h1>Profil</h1><p>${RANGS[n - 1][0]}, rang ${n} · ${S.xp} XP</p></header>
      <div class="releve">
        <div><b>${S.stats.parties}</b><span>parties jouées</span></div>
        <div><b>${S.stats.ok}</b><span>bonnes réponses</span></div>
        <div><b>${taux}<small> %</small></b><span>de réussite</span></div>
      </div>
      <h2 class="groupe">Badges <small>${Object.keys(S.badges).length} sur ${BADGES.length}</small></h2>
      <div class="badges">${BADGES.map((b) => `<div class="badge ${S.badges[b[0]] ? "" : "off"}"><span class="medaille">${ico(b[1])}</span><b>${b[2]}</b><small>${b[3]}</small></div>`).join("")}</div>

      <h2 class="groupe">Jouer avec un ami</h2>
      <p class="muted">Envoie-lui le lien : l'appli s'ouvre dans son navigateur, sans compte. Chacun a sa progression, et le défi du jour pose les mêmes questions à tous.</p>
      <div class="rangee"><button class="btn second" id="partager">Partager l'appli</button><a class="btn" href="#/defi">Lancer un défi</a></div>

      <h2 class="groupe">Histoire explorée</h2>
      ${basculeCollection()}
      <p class="muted"><small>Chaque histoire garde sa propre progression : étoiles, points, badges et cartes mémoire.</small></p>
      <h2 class="groupe">Réglages</h2>
      <section class="reglages">
        <label class="option"><span><b>Sons et vibrations</b></span><input type="checkbox" id="o-son" ${S.opt.son ? "checked" : ""}></label>
        <label class="option"><span><b>Images</b><small>Œuvres d'art et photos de lieux venues de Wikimedia Commons. Il faut une connexion pour les voir la première fois.</small></span><input type="checkbox" id="o-images" ${S.opt.images ? "checked" : ""}></label>
        <label class="option"><span><b>Mode libre</b><small>Ouvre tous les chapitres sans passer les épreuves.</small></span><input type="checkbox" id="o-libre" ${S.opt.libre ? "checked" : ""}></label>
        <fieldset class="styles"><legend>Style de l'appli</legend>${STYLES.map(([k, nom, desc]) => `<label class="style-choix"><input type="radio" name="style" value="${k}"${(S.opt.style || "cartes") === k ? " checked" : ""}><span class="apercu ap-${k}" aria-hidden="true"><i></i><i></i><i></i></span><b>${nom}</b><small>${desc}</small></label>`).join("")}</fieldset>
        <label class="option"${S.opt.style === "nuit" ? " hidden" : ""} id="opt-theme"><span><b>Luminosité</b><small>${S.opt.style === "gravures" ? "" : "Pour la feuille des leçons."}</small></span>
          <select id="o-theme">${[["auto", "Automatique"], ["light", "Claire"], ["dark", "Sombre"]].map(([v, l]) => `<option value="${v}" ${S.opt.theme === v ? "selected" : ""}>${l}</option>`).join("")}</select>
        </label>
      </section>
      <section class="reglages">
        <p class="muted"><small>Ta progression et tes cartes sont enregistrées uniquement sur cet appareil. Exporte-les pour les transférer ou les mettre à l'abri.</small></p>
        <div class="rangee">
          <button class="btn second" id="exporter">Exporter</button>
          <button class="btn second" id="importer">Importer</button>
          <button class="btn second danger" id="raz">Tout effacer</button>
        </div>
        <input type="file" id="fichier" accept="application/json,.json" hidden>
      </section>
      ${invite ? `<button class="btn large" id="installer">Installer l'application</button>` : ""}
      <p class="muted colophon"><small>${esc(COLL.marque)} · fonctionne hors ligne · polices Spectral et Instrument Sans (licence OFL)</small></p>`;
  }

  /* ============================================================
     Routeur et branchements
     ============================================================ */
  function rendre() {
    if (document.body.classList.contains("en-jeu")) return;
    const [, route = "", a, b] = location.hash.split("/");
    let html, tab;
    if (route === "parcours") { html = vueParcours(); tab = "parcours"; }
    else if (route === "fils") { html = vueFils(); tab = "parcours"; }
    else if (route === "fil") { html = vueFil(a); tab = "parcours"; }
    else if (route === "p" && PAR_ID[a]) { html = vuePeriode(a, b || "lecon"); tab = "parcours"; }
    else if (route === "monde") { ongletFrise = "croise"; history.replaceState(null, "", "#/frise"); html = vueFrise(ongletFrise); tab = "frise"; }
    else if (route === "defi") {
      // Un défi reçu sur l'autre histoire : on y passe, en gardant le lien.
      const d = a && decoder(a);
      if (d && d.col !== COLL.id) { ecrireChoix(d.col); if (lireChoix() === d.col) { location.reload(); return; } }
      html = vueDefi(a); tab = "jeux";
    }
    else if (route === "duel") { html = vueDuel(); tab = "jeux"; }
    else if (route === "jeux") { html = vueJeux(); tab = "jeux"; }
    else if (route === "collection") { html = vueCollection(); tab = "collection"; }
    else if (route === "objectifs") { html = vueObjectifs(); tab = "collection"; }
    else if (route === "frise") { html = vueFrise(ongletFrise); tab = "frise"; }
    else if (route === "profil") { html = vueProfil(); tab = "accueil"; }
    else { html = vueAccueil(); tab = "accueil"; }
    app.innerHTML = html;
    // Tous les écrans prennent le fond du style et l'époque du chapitre ; la leçon se lit sur une feuille (.feuille).
    const chap = route === "p" && PAR_ID[a] ? PAR_ID[a] : chapitreCourant();
    document.body.className = `scene ep-${epoqueChap(chap)}`;
    teinterBarre();
    const nb = $("#nav .nb"); if (nb) { nb.textContent = KC.etat().boosters.length; nb.hidden = !KC.etat().boosters.length; }
    $$("#nav a").forEach((l) => { const actif = l.dataset.tab === tab; l.classList.toggle("actif", actif); actif ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"); });
    brancher(route, a);
  }

  let a_fil = null;
  let PARTIE = { jeu: null, pid: null };
  function lancer(jeu, pid) {
    PARTIE = { jeu, pid: pid || null };
    RATEES = [];
    entrer();
    const pids = pid ? [pid] : idsOuverts();
    ({
      defi: defiDuJour,
      epreuve: () => epreuve(pid),
      chrono: () => chronologie(pids),
      annee: () => devineAnnee(pids),
      qui: () => quiSuisJe(pids),
      survie,
      rois: successions,
      cartes: () => cartesMemoire(pids),
      cit: () => serie("cit", "Qui a dit ?", "cit", pids),
      lex: () => serie("lex", "Le mot juste", "lex", pids),
      liens: () => avantApres(pid ? [pid] : location.hash.startsWith("#/frise") && ongletFrise === "croise" && ereMonde && ereMonde !== "tout" ? P.filter((p) => p.ere === ereMonde).map((p) => p.id) : pids),
      erreurs: mesErreurs,
      ou: () => ouCa(pids),
      leg: () => legendeOuHistoire(pid ? [pid] : a_fil === "legendes" ? P.map((p) => p.id) : pids),
      doc: () => serie("doc", "Documents d'époque", "doc", pids),
      filquiz: () => quizFil(a_fil),
      filchrono: () => { const t = THEME[a_fil]; chronologie(null, t.etapes.map((e) => ({ y: e[0], t: e[1], d: e[2], approx: e[4] === "a" })), t.titre); },
    })[jeu]();
  }

  function brancher(route, a) {
    const pid = route === "p" ? a : null;
    a_fil = route === "fil" ? a : null;
    if (route === "defi") brancherDefi(a);
    if (route === "duel") brancherDuel();
    brancherCarte();
    chargerImages();
    $$("[data-collection]").forEach((b) => (b.onclick = () => changerCollection(b.dataset.collection)));
    chargerPortraits();
    $$("[data-dit]").forEach((b) => (b.onclick = () => toast(b.dataset.dit)));
    $$("[data-deplier]").forEach((b) => (b.onclick = () => {
      const o = albumsOuverts[colAlbum], id = b.dataset.deplier, y = window.scrollY;
      o.has(id) ? o.delete(id) : o.add(id);
      rendre();
      window.scrollTo(0, y);
      const n = $(`[data-deplier="${id}"]`); if (n) n.focus({ preventScroll: true });
    }));
    $$(".onglets, .puces").forEach((o) => { const x = o.querySelector(".actif"); if (x && o.scrollWidth > o.clientWidth) o.scrollLeft = x.offsetLeft - (o.clientWidth - x.offsetWidth) / 2; });
    $$("[data-album]").forEach((b) => (b.onclick = () => { colAlbum = b.dataset.album; rendre(); }));
    $$(".boosters-liste, .vitrine-rang").forEach((z) => mouvement(z, { ampl: 40, defile: true }));
    $$("[data-booster]").forEach((b) => (b.onclick = () => ouvrirBooster(+b.dataset.booster)));
    $$("[data-sorte]").forEach((b) => (b.onclick = () => { sorteAlbum = b.dataset.sorte; rendre(); }));
    $$(".album [data-carte]").forEach((x) => { x.onclick = () => zoomCarte(x.dataset.carte); x.onkeydown = (e) => { if (e.key === "Enter") zoomCarte(x.dataset.carte); }; });
    $$(".album [data-manque]").forEach((x) => (x.onclick = () => voirManquante(x.dataset.manque)));
    $$(".vitrine [data-carte]").forEach((x) => { x.onclick = () => zoomCarte(x.dataset.carte); x.onkeydown = (e) => { if (e.key === "Enter") zoomCarte(x.dataset.carte); }; });
    $$("[data-ere-carte]").forEach((b) => (b.onclick = () => { ereCarte = b.dataset.ereCarte; rendre(); }));
    $$("[data-jeu]").forEach((b) => (b.onclick = () => lancer(b.dataset.jeu, pid)));
    $$("[data-verrou]").forEach((b) => (b.onclick = () => toast(`Décroche une étoile dans « ${b.dataset.verrou} » pour ouvrir ce chapitre.`)));
    $$("[data-onglet]").forEach((b) => (b.onclick = () => { history.replaceState(null, "", `#/p/${pid}/${b.dataset.onglet}`); rendre(); }));
    $$("[data-frise]").forEach((b) => (b.onclick = () => { ongletFrise = b.dataset.frise; rendre(); }));
    $$("[data-ere]").forEach((b) => (b.onclick = () => { ereMonde = b.dataset.ere; rendre(); }));

    const lu = $("#lu");
    if (lu) lu.onclick = () => {
      S.lus[pid] = 1; S.xp += 15; marquerJour();
      const b = nouveauxBadges(); const g = verifierObjectifs(); sauver();
      toast(g.length ? `+15 XP · ${pluriel(g.length, "booster")} gagné${g.length > 1 ? "s" : ""} !` : b.length ? `+15 XP · Badge : ${b[0][2]}` : "+15 XP · Place aux jeux");
      location.hash = `#/p/${pid}/jouer`;
    };

    const filtre = $("#filtre");
    if (filtre) filtre.oninput = () => {
      const q = norme(filtre.value.trim());
      let n = 0;
      const blocs = $$("[data-bloc]");
      (blocs.length ? blocs : [$("#liste")]).forEach((bloc) => {
        let vus = 0;
        $$("[data-txt]", bloc).forEach((l) => { const ok = !q || (l._n = l._n || norme(l.dataset.txt)).includes(q); l.hidden = !ok; if (ok) vus++; });
        bloc.hidden = !vus; n += vus;
        if (bloc.tagName === "DETAILS") { if (bloc._o === undefined) bloc._o = bloc.open; bloc.open = q ? vus > 0 : bloc._o; }
      });
      $("#vide").hidden = n > 0;
    };

    const inst = $("#installer");
    if (inst) inst.onclick = async () => { if (!invite) return; invite.prompt(); await invite.userChoice; invite = null; rendre(); };

    if (route === "profil") {
      $("#partager").onclick = () => partager("Apprends l'histoire de France et du monde en jouant.");
      $("#o-son").onchange = (e) => { S.opt.son = e.target.checked; sauver(); if (S.opt.son) sonOk(); };
      $("#o-images").onchange = (e) => { S.opt.images = e.target.checked; sauver(); };
      $("#o-libre").onchange = (e) => { S.opt.libre = e.target.checked; sauver(); toast(S.opt.libre ? "Tous les chapitres sont ouverts." : "Progression par étapes rétablie."); };
      $$("input[name=style]").forEach((r) => (r.onchange = () => { const y = window.scrollY; S.opt.style = r.value; sauver(); appliquerTheme(); rendre(); window.scrollTo(0, y); const x = $("input[name=style]:checked"); if (x) x.focus({ preventScroll: true }); }));
      $("#o-theme").onchange = (e) => { S.opt.theme = e.target.value; sauver(); appliquerTheme(); };
      $("#exporter").onclick = () => {
        const lien = document.createElement("a");
lien.href = URL.createObjectURL(new Blob([JSON.stringify(sauvegarde())], { type: "application/json" }));
        lien.download = "chroniques-sauvegarde.json";
        lien.click();
        setTimeout(() => URL.revokeObjectURL(lien.href), 1000);
      };
      $("#importer").onclick = () => $("#fichier").click();
      $("#fichier").onchange = async (e) => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          const d = JSON.parse(await f.text());
const complete = d.format === 2 && d.histoires;
          if (!complete && (typeof d.xp !== "number" || typeof d.etoiles !== "object")) throw new Error("format");
          if (!confirm(complete ? "Remplacer ta progression et tes cartes par celles du fichier ?" : "Remplacer la progression de cette histoire par celle du fichier ? (Ancienne sauvegarde : elle ne contient pas les cartes.)")) return;
          if (complete) {
            for (const c of Object.values(COLLECTIONS)) if (d.histoires[c.id]) localStorage.setItem(cleDe(c), JSON.stringify(d.histoires[c.id]));
            if (d.cartes) KC.remplacer(d.cartes);
          } else localStorage.setItem(CLE, JSON.stringify(d));
          charger(); appliquerTheme(); verifierObjectifs(); rendre(); toast("Progression importée.");
        } catch (err) { toast("Ce fichier n'est pas une sauvegarde valide."); }
      };
      $("#raz").onclick = () => {
        if (!confirm("Effacer la progression des deux histoires et toutes tes cartes ? Cette action est définitive.")) return;
        const opt = S.opt;
        for (const c of Object.values(COLLECTIONS)) localStorage.removeItem(cleDe(c));
        KC.remplacer({});
        S = VIDE(); S.opt = opt; sauver(); rendre(); toast("Progression effacée.");
      };
    }
  }

  /* Icônes de la barre de navigation. */
  $$("#nav a").forEach((l) => { const s = l.querySelector("span"); if (s) s.outerHTML = `<span class="jeton">${ico(l.dataset.tab)}</span>${l.dataset.tab === "collection" ? `<i class="nb" aria-label="boosters à ouvrir" hidden></i>` : ""}`; });
  document.title = COLL.marque;

  window.addEventListener("hashchange", () => {
    document.body.classList.remove("en-jeu"); rendre(); window.scrollTo(0, 0);
    const f = location.hash.match(/^#\/fils\/(\w+)/), cible = f && document.getElementById(`famille-${f[1]}`);
    if (cible) cible.scrollIntoView();
  });
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); invite = e; rendre(); });
  window.addEventListener("appinstalled", () => { invite = null; rendre(); toast("Application installée."); });

  /* ============================================================
     Cartes à collectionner, boosters et objectifs (mode solo)
     Chaque objectif rempli donne un booster : bronze, argent, or ou légendaire.
     La collection (js/cartes.js) est commune aux deux histoires ; les objectifs sont propres à chacune.
     ============================================================ */
  const KC = window.CARTES;
  const NOMS_COL = Object.fromEntries(Object.values(COLLECTIONS).map((c) => [c.id, c.nom]));
  const titreChap = (col, pid) => { const p = (COLLECTIONS[col] || COLL).periodes.find((x) => x.id === pid); return p ? p.titre : pid; };
  const NOM_RARETE = Object.fromEntries(KC.RARETES);
  const initiales = (nom) => {
    const mots = nom.replace(/\(.*?\)/g, "").replace(/^(L'|Le |La |Saint |Sainte )/i, "").split(/[ ,-]+/).map((m) => m.replace(/^(d'|l')/i, "")).filter((m) => /^[A-ZÀ-ÖØ-Þ]/.test(m));
    // « Louis XIV » → « L XIV » : le numéro dit qui c'est.
    if (mots[1] && /^[IVXL]+(er|e)?$/.test(mots[1])) return `${mots[0][0]} ${mots[1].replace(/er|e$/, "")}`;
    return mots.slice(0, 2).map((m) => m[0]).join("") || nom[0];
  };
  const gemmes = (r) => `<span class="gemme" title="${NOM_RARETE[r]}" aria-label="${NOM_RARETE[r]}">${"◆".repeat(KC.RANG[r] + 1)}</span>`;

  /* Dessins partagés par toutes les cartes (un seul exemplaire dans la page) :
     fonds de carte des lieux, rosaces guillochées façon billet de banque, tour de médaille. */
  const N_ROSACES = 12;
  function rosace(n) {
    // Deux courbes ondulées fermées ; la gravure les répète en les faisant tourner.
    const lobes = 5 + (n % 6), creux = 0.16 + (n % 4) * 0.05, vrille = 2 + (n % 3);
    const courbe = (R, amp, m, ph) => {
      let d = "";
      for (let i = 0; i <= 180; i++) {
        const t = (i / 180) * Math.PI * 2;
        const r = R * (1 + amp * Math.cos(m * t + ph) + amp * 0.35 * Math.cos(m * vrille * t));
        d += `${i ? "L" : "M"}${(50 + r * Math.cos(t)).toFixed(1)} ${(50 + r * Math.sin(t)).toFixed(1)}`;
      }
      return `<path d="${d}Z"/>`;
    };
    const tours = (corps, k, pas) => Array.from({ length: k }, (_, i) => `<g transform="rotate(${(i * pas).toFixed(2)} 50 50)">${corps}</g>`).join("");
    return `<symbol id="rosace-${n}" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width=".32">${tours(courbe(37, creux, lobes, 0), 9, 360 / lobes / 9)}${tours(courbe(29, creux * 0.8, lobes + 3, 1), 6, 360 / (lobes + 3) / 6)}</g></symbol>`;
  }
  function dessinsCartes() {
    if (document.getElementById("dessins-cartes")) return;
    const fonds = Object.values(COLLECTIONS).filter((c) => c.carte).map((c) => {
      const k = c.carte;
      return `<symbol id="fond-${c.id}" viewBox="0 0 ${k.W} ${k.H}">${k.monde ? `<path d="${k.france}" class="mc-terre"/>` : `<path d="${k.voisins}" class="mc-voisins"/><path d="${k.france}" class="mc-terre"/>`}</symbol>`;
    }).join("");
    document.body.insertAdjacentHTML("beforeend", `<svg id="dessins-cartes" width="0" height="0" style="position:absolute" aria-hidden="true"><defs><path id="tour-medaille" d="M50 50m-21.5 0a21.5 21.5 0 1 1 43 0a21.5 21.5 0 1 1 -43 0"/></defs>${fonds}${Array.from({ length: N_ROSACES }, (_, n) => rosace(n)).join("")}</svg>`);
  }
  const graineCarte = (t) => { let h = 7; for (const x of t) h = (h * 31 + x.charCodeAt(0)) >>> 0; return h; };
  const rosaceDe = (t) => `<use href="#rosace-${graineCarte(t) % N_ROSACES}"/>`;

  // Un lieu : la carte zoomée autour du point, avec un quadrillage de vieille carte marine.
  function miniCarte(c) {
    const k = COLLECTIONS[c.col].carte;
    const x = k.ax * c.lon + k.bx, y = k.ay * c.lat + k.by;
    const L = k.W * (k.monde ? 0.26 : 0.5), u = L / 100, vx = x - L / 2, vy = y - L * 0.5;
    const pas = L / 5, lignes = [];
    for (let i = -3; i <= 8; i++) lignes.push(`M${(vx + i * pas).toFixed(1)} ${(vy - L).toFixed(1)}v${(3 * L).toFixed(1)}M${(vx - L).toFixed(1)} ${(vy + i * pas).toFixed(1)}h${(3 * L).toFixed(1)}`);
    return `<svg class="mc" viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${L.toFixed(1)} ${L.toFixed(1)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#fond-${c.col}" width="${k.W}" height="${k.H}"/><path class="mc-grille" d="${lignes.join("")}" stroke-width="${0.35 * u}"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${u.toFixed(3)})"><circle r="15" class="mc-halo"/><circle r="9" class="mc-anneau"/><circle r="4.2" class="mc-point"/></g></svg>`;
  }

  // Sans image : une gravure. Médaille aux initiales pour un personnage, date en grand pour un événement.
  function gravure(c, icone, mini) {
    let centre;
    if (c.sorte === "p") {
      const ini = initiales(c.nom);
      const tour = `${c.nom} · ${c.date} · `;
      centre = `<circle cx="50" cy="50" r="27" class="gr-medaille"/><circle cx="50" cy="50" r="25.4" class="gr-filet"/>${mini ? "" : `<text class="gr-tour" textLength="${Math.min(133, tour.length * 4.4).toFixed(0)}" lengthAdjust="spacing"><textPath href="#tour-medaille">${esc(tour)}</textPath></text>`}<circle cx="50" cy="50" r="${mini ? 23 : 18.5}" class="gr-filet"/><text x="50" y="50" class="gr-ini" font-size="${(mini ? 24 : 19) * (ini.length > 3 ? 0.66 : 1)}">${esc(ini)}</text>`;
    } else if (c.sorte === "e") {
      const n = Math.abs(c.annee).toLocaleString("fr-FR").replace(/^(\d)\s(\d{3})$/, "$1$2");
      const t = n.length <= 4 ? 25 : n.length <= 6 ? 18 : 13;
      centre = `<rect x="14" y="33" width="72" height="34" rx="2" class="gr-medaille"/><rect x="15.8" y="34.8" width="68.4" height="30.4" rx="1" class="gr-filet"/><text x="50" y="${c.annee < 0 ? 47 : 50.5}" class="gr-ini" font-size="${t}">${n}</text>${c.annee < 0 ? `<text x="50" y="60" class="gr-ini" font-size="6">av. J.-C.</text>` : ""}`;
    } else {
      centre = `<circle cx="50" cy="50" r="25" class="gr-medaille"/><circle cx="50" cy="50" r="23" class="gr-filet"/><g transform="translate(34 34) scale(1.333)" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">${TRACES[icone]}</g>`;
    }
    return `<svg class="gravure" viewBox="0 0 100 100" aria-hidden="true">${rosaceDe(c.id)}${centre}</svg>`;
  }

  // Le décor de la carte vient de son époque.
  const EPOQUES = { antique: "antique", medieval: "medieval", moderne: "moderne", revolution: "revolution", xix: "xix", xx: "xx",
    "m-origines": "origines", "m-antiquite": "antique", "m-moyenage": "medieval", "m-moderne": "moderne", "m-revolutions": "xix", "m-xx": "xx" };
  const epoques = {};
  function epoqueDe(c) {
    const cle = `${c.col}/${c.pid}`;
    if (!epoques[cle]) {
      const col = COLLECTIONS[c.col], ch = col.periodes.find((x) => x.id === c.pid);
      const e = col.eres.find((x) => ch && x[3] === ch.ere);
      epoques[cle] = (e && EPOQUES[e[0]]) || "antique";
    }
    return epoques[cle];
  }
  const ICO_TYPE = { "Œuvre d'art": "palette", Monument: "colonne", Objet: "amphore", Invention: "ampoule", Texte: "plume", Fossile: "biface" };
  const genreDe = (c) => c.sorte === "p" ? [c.fam[2], c.fam[1]] : c.sorte === "e" ? [ICONE_CHAP[c.pid] || "defi", "Événement"] : c.sorte === "o" ? [ICO_TYPE[c.type] || "palette", c.type] : ["repere", "Lieu"];
  const dateDe = (c) => c.date || an(c.annee);
  const tailleNom = (nom) => (nom.length <= 14 ? "n1" : nom.length <= 24 ? "n2" : nom.length <= 40 ? "n3" : "n4");

  function carteHtml(c, { mini = false, nb = 0, nouvelle = false } = {}) {
    dessinsCartes();
    const [icone, genre] = genreDe(c);
    const pleine = KC.RANG[c.rarete] >= 3;
    const doree = nb > 0 && KC.doree(c.id);
    const cls = `carte-col r-${c.rarete} s-${c.sorte} ep-${epoqueDe(c)}${pleine || doree ? " pleine" : ""}${doree ? " doree" : ""}${mini ? " mini" : ""}`;
    const art = c.sorte === "l" ? miniCarte(c) : gravure(c, icone, mini);
    const fort = c.sorte === "p" ? Math.max(...KC.STATS.map(([k]) => c.stats[k])) : 0;
    return `<article class="${cls}" data-carte="${attr(c.id)}" tabindex="0" aria-label="${esc(c.nom)}, ${genre.toLowerCase()}, ${NOM_RARETE[c.rarete].toLowerCase()}${doree ? ", dorée" : ""}">
      <div class="cc-face">
        <div class="cc-art"${c.wiki && S.opt.images ? ` data-portrait="${attr(c.wiki)}"${c.suite ? " data-tri" : ""}` : ""}>${art}</div>
        ${KC.RANG[c.rarete] >= 2 || doree ? `<span class="cc-reflet" aria-hidden="true"></span>` : ""}
        <span class="cc-genre">${ico(icone)}${mini ? "" : `<span>${esc(genre)}</span>`}</span>
        ${nb > 1 ? `<span class="cc-nb">×${nb}</span>` : ""}${nouvelle ? `<span class="cc-neuve">Nouvelle</span>` : ""}
        <div class="cc-plaque">
          <b class="cc-nom ${tailleNom(c.nom)}">${esc(c.nom)}</b>
          ${mini ? "" : `<p class="cc-date">${esc(dateDe(c))}${c.fiab.includes("l") ? " · légende" : ""}</p>`}
          ${!mini && c.sorte === "p" ? `<dl class="cc-valeurs">${KC.STATS.map(([k, nom]) => `<div${c.stats[k] === fort ? ` class="fort"` : ""}><dd>${c.stats[k]}</dd><dt>${nom}</dt></div>`).join("")}</dl>` : ""}
          <footer>${gemmes(c.rarete)}${mini ? "" : `<span>${String(c.num).padStart(3, "0")}/${c.total}</span>`}</footer>
        </div>
      </div>
    </article>`;
  }

  // Emplacement vide de l'album : on voit le nom et la rareté de ce qui manque.
  const dosHtml = (c) => `<button class="carte-vide r-${c.rarete}" data-manque="${attr(c.id)}" aria-label="${esc(c.nom)}, carte manquante, ${NOM_RARETE[c.rarete].toLowerCase()}">
      ${ico(genreDe(c)[0])}<b>${esc(c.nom)}</b><small>${String(c.num).padStart(3, "0")}</small>${gemmes(c.rarete)}</button>`;
  const dosCarte = (pal = "legendaire", titre = "Chroniques") => { dessinsCartes(); return `<svg class="dos-rosace" viewBox="0 0 100 100" aria-hidden="true">${rosaceDe(titre)}</svg><span>${ico(`emb-${pal}`)}</span><small>${esc(titre)}</small>`; };

  // Images des cartes : même source et même cache que les autres images.
  function chargerPortraits() {
    const cibles = $$("[data-portrait], [data-credit]");
    if (!cibles.length || !S.opt.images) return;
    const cle = (f) => f.dataset.portrait || f.dataset.credit;
    const remplir = () => cibles.forEach((f) => {
      const x = IMG[cle(f)];
      if (!x || !f.isConnected) return;
      // Images choisies par l'article : ni logo, ni schéma, ni signature (sauf les drapeaux).
      if ("tri" in f.dataset && /\.(svg|gif|webp)$|logo|signature|wordmark/i.test(x.f || "") && !/^(Drapeau|Cocarde)/.test(cle(f))) return;
      if (f.dataset.credit) { f.textContent = `Image : ${[x.t || x.f, x.a, x.l].filter(Boolean).join(" · ")}`; return; }
      if (f.querySelector("img")) return;
      const img = document.createElement("img");
      img.draggable = false; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      // La gravure reste visible tant que l'image n'est pas arrivée.
      img.onload = () => f.classList.add("avec-image");
      img.onerror = () => img.remove();
      img.src = x.src;
      f.append(img);
    });
    remplir();
    if (cibles.some((f) => !(cle(f) in IMG)) && navigator.onLine !== false) infosImages(cibles.map(cle)).then(remplir).catch(() => {});
  }

  /* Les cartes et les boosters se manipulent au doigt : on les fait pivoter en glissant,
     ils reviennent en place comme un ressort quand on lâche.
     Pose --mx, --my (reflets) et --rx, --ry (inclinaison) sur la zone.
     refuse(e) : vrai si ce geste sert à autre chose (déchirer) ; defile : la zone penche quand on la fait défiler. */
  function mouvement(zone, { ampl = 54, refuse = null, defile = false } = {}) {
    if (!zone || matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
    const borne = (v) => Math.max(0, Math.min(1, v));
    let x = 0.5, y = 0.5, vx = 0, vy = 0, cx = 0.5, cy = 0.5, prise = null, glisse = false, actif = false, fini = false, avant = 0;
    const pas = (t) => {
      if (fini || !zone.isConnected) return;
      const dt = Math.min(0.032, (t - avant) / 1000 || 0.016); avant = t;
      const [k, c] = prise ? [520, 42] : [150, 14];
      vx += ((cx - x) * k - vx * c) * dt; vy += ((cy - y) * k - vy * c) * dt;
      x += vx * dt; y += vy * dt;
      const repos = !prise && Math.abs(cx - x) + Math.abs(cy - y) + Math.abs(vx) / 10 + Math.abs(vy) / 10 < 0.002;
      if (repos) { x = cx; y = cy; vx = vy = 0; }
      const st = zone.style;
      st.setProperty("--mx", x.toFixed(3)); st.setProperty("--my", y.toFixed(3));
      st.setProperty("--ry", `${((x - 0.5) * ampl * 1.3).toFixed(2)}deg`); st.setProperty("--rx", `${((0.5 - y) * ampl).toFixed(2)}deg`);
      if (repos) actif = false; else requestAnimationFrame(pas);
    };
    const bouger = (a, b) => { cx = a; cy = b; if (!actif) { actif = true; avant = performance.now(); requestAnimationFrame(pas); } };
    if (defile) {
      let pos = zone.scrollLeft, fin;
      zone.addEventListener("scroll", () => {
        const d = zone.scrollLeft - pos; pos = zone.scrollLeft;
        bouger(borne(0.5 - d / 45), 0.5);
        clearTimeout(fin); fin = setTimeout(() => bouger(0.5, 0.5), 70);
      }, { passive: true });
      return () => (fini = true);
    }
    zone.addEventListener("pointerdown", (e) => { glisse = false; prise = refuse && refuse(e) ? null : { id: e.pointerId, x: e.clientX, y: e.clientY }; });
    const suivre = (e) => {
      if (fini) return;
      if (prise && e.pointerId === prise.id) {
        const dx = e.clientX - prise.x, dy = e.clientY - prise.y;
        if (Math.hypot(dx, dy) > 8) glisse = true;
        bouger(borne(0.5 + dx / 260), borne(0.5 + dy / 300));
      } else if (!prise && e.pointerType === "mouse" && !e.buttons && zone.contains(e.target)) {
        // À la souris, un simple survol penche légèrement la carte.
        const b = zone.getBoundingClientRect();
        bouger(0.5 + (borne((e.clientX - b.left) / b.width) - 0.5) * 0.4, 0.5 + (borne((e.clientY - b.top) / b.height) - 0.5) * 0.4);
      }
    };
    const lacher = (e) => { if (prise && e.pointerId === prise.id) { prise = null; bouger(0.5, 0.5); } };
    // Sur la fenêtre : le doigt peut sortir de la carte sans la lâcher.
    addEventListener("pointermove", suivre); addEventListener("pointerup", lacher); addEventListener("pointercancel", lacher);
    zone.addEventListener("pointerleave", () => { if (!prise) bouger(0.5, 0.5); });
    // Un glissement n'est pas un appui : il ne retourne pas la carte.
    zone.addEventListener("click", (e) => { if (glisse) { glisse = false; e.stopPropagation(); e.preventDefault(); } }, true);
    const arreter = () => { fini = true; removeEventListener("pointermove", suivre); removeEventListener("pointerup", lacher); removeEventListener("pointercancel", lacher); };
    addEventListener("pointerdown", function menage() { if (!zone.isConnected) { arreter(); removeEventListener("pointerdown", menage); } });
    return arreter;
  }

  function ouvrirVolet(c, classe, contenu) {
    const avant = document.activeElement;
    const v = document.createElement("div");
    v.className = `visionneuse carte-zoom ${classe}`;
    v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", c.nom);
    v.innerHTML = `<button class="fermer" aria-label="Fermer">✕</button><div class="cz">${contenu}</div>`;
    let arreter = () => {};
    const ranger = () => { arreter(); v.remove(); document.removeEventListener("keydown", clavier); if (avant && avant.isConnected) avant.focus({ preventScroll: true }); };
    const fermer = (lien) => { volet = null; ranger(); if (!lien && !document.body.classList.contains("en-jeu")) sortir(); };
    volet = ranger;
    entrer();
    const clavier = (e) => { if (e.key === "Escape") fermer(); };
    v.onclick = (e) => { if (e.target === v || e.target.classList.contains("cz") || e.target.closest(".fermer, a")) fermer(!!e.target.closest("a")); };
    document.addEventListener("keydown", clavier);
    document.body.appendChild(v);
    v.querySelector(".fermer").focus();
    return { v, surFermeture: (f) => (arreter = f) };
  }
  const lienLecon = (c) => (c.col === COLL.id ? `<a class="btn second" href="#/p/${c.pid}">Lire la leçon</a>` : "");

  function dorure(id) {
    const n = KC.etat().cartes[id] || 0;
    if (KC.doree(id)) return `<p>Carte dorée : +${BONUS_DORE} partout en duel.</p>`;
    if (KC.dorable(id)) return `<button class="btn or" id="cz-dorer">Dorer cette carte</button><p>Trois exemplaires se fondent en un seul, doré.</p>`;
    return `<p>${n} exemplaire${n > 1 ? "s" : ""} sur ${KC.POUR_DORER} pour la dorer.</p>`;
  }
  // La carte en grand : on la penche pour voir le reflet, on la touche pour lire le verso.
  function zoomCarte(id) {
    const c = KC.catalogue().parId[id];
    if (!c) return;
    const nb = KC.etat().cartes[id] || 0;
    const { v, surFermeture } = ouvrirVolet(c, "", `
      <div class="cz-carte" id="cz-carte"><div class="cz-incline"><div class="cz-tourne">
        <div class="cz-recto">${carteHtml(c, { nb })}</div>
        <div class="cz-verso carte-verso ep-${epoqueDe(c)} r-${c.rarete}${KC.doree(id) ? " doree" : ""}" inert><div>
          <b>${esc(c.nom)}</b>
          <p class="cv-role">${esc([c.role || genreDe(c)[1], dateDe(c)].join(", "))}</p>
          <p class="cv-desc">${esc(c.desc)}</p>
          <p class="cv-pied">${esc(c.colNom)}, ${esc(c.chapitre)}<br>${NOM_RARETE[c.rarete]}, n° ${c.num} sur ${c.total}</p>
          ${c.wiki && S.opt.images ? `<p class="cv-credit" data-credit="${attr(c.wiki)}"></p>` : ""}
        </div></div>
      </div></div></div>
      <div class="cz-actions"><button class="btn" id="cz-retourner">Lire le verso</button>${lienLecon(c)}</div>
      <div class="cz-dorure" id="cz-dorure">${dorure(c.id)}</div>`);
    let dore = false;
    const brancherDorure = () => {
      const b = v.querySelector("#cz-dorer");
      if (b) b.onclick = () => {
        if (!KC.dorer(id)) return;
        dore = true;
        v.querySelector(".cz-verso").classList.add("doree");
        recto.innerHTML = carteHtml(c, { nb: KC.etat().cartes[id] });
        if (carte.classList.contains("au-verso")) tourner();
        carte.classList.add("vient-dorer");
        v.querySelector("#cz-dorure").innerHTML = dorure(id);
        chargerPortraits(); confettis(); sonFin();
      };
    };
    const carte = v.querySelector("#cz-carte"), bouton = v.querySelector("#cz-retourner");
    const recto = v.querySelector(".cz-recto"), verso = v.querySelector(".cz-verso");
    const tourner = () => {
      const dos = carte.classList.toggle("au-verso");
      recto.inert = dos; verso.inert = !dos;
      bouton.textContent = dos ? "Revoir la carte" : "Lire le verso";
    };
    carte.onclick = tourner; bouton.onclick = tourner;
    brancherDorure();
    const arretInclinaison = mouvement(carte);
    surFermeture(() => { arretInclinaison(); if (dore) { const y = window.scrollY; rendre(); window.scrollTo(0, y); } });
    chargerPortraits();
  }
  // Une carte qui manque : où la trouver.
  function voirManquante(id) {
    const c = KC.catalogue().parId[id];
    if (!c) return;
    ouvrirVolet(c, "manque", `${dosHtml(c)}
      <p>${esc(NOM_RARETE[c.rarete])}, à trouver dans les boosters du chapitre « ${esc(c.chapitre)} »${KC.RANG[c.rarete] >= 3 ? ". Plus le booster est haut (or, légendaire), plus elle a de chances de sortir" : ""}.</p>
      <div class="cz-actions"><a class="btn" href="#/objectifs">Voir les objectifs</a>${lienLecon(c)}</div>`);
  }


  /* ============================================================
     Défi entre amis : tout tient dans le lien (aucun serveur).
     Une graine suffit à refaire la même partie chez l'autre ; le lien porte aussi
     les noms et les réponses justes (un bit par question).
     Code : histoire.sujet.graine.empreinte.nomA.réponsesA[.nomB.réponsesB]
     ============================================================ */
  const lireLS = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  const ecrireLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } };
  const nomPropre = (n) => String(n || "").replace(/[^\p{L}\p{N} -]/gu, "").trim().slice(0, 16);
  const monNom = () => nomPropre(lireLS("chroniques-nom", ""));
  const SUJETS = [["t", "Toutes les époques", "Tout"], ...ERES.map((e, i) => [`e${i}`, e, "Une époque"]), ...P.map((p) => [`c-${p.id}`, p.titre, "Un chapitre"]), ...THEMES.map((t) => [`f-${t.id}`, t.titre, "Un thème"])];
  const nomSujet = (s) => (SUJETS.find((x) => x[0] === s) || SUJETS[0])[1];
  let sujetDefi = "t";

  function questionsDefi(sujet, g) {
    alea = graine(g);
    try {
      if (sujet.startsWith("f-")) return questionsFil(sujet.slice(2));
      const pids = sujet === "t" ? P.map((p) => p.id) : sujet[0] === "e" ? P.filter((p) => p.ere === ERES[+sujet.slice(1)]).map((p) => p.id) : [sujet.slice(2)];
      return composer(pids, 10, { qcm: 3, date: 1, quoi: 1, qui: 1, vf: 1, cit: 1, lex: 1 });
    } finally { alea = Math.random; }
  }
  const empreinte = (qs) => (KC.hache(qs.map((q) => q.q + q.ch.join("|") + q.rep).join("\n")) % 46656).toString(36);
  const enBits = (suite) => parseInt("1" + suite.map((x) => (x ? 1 : 0)).join(""), 2).toString(36);
  const deBits = (t) => { const n = parseInt(t, 36); return n > 0 && n < 65536 ? [...n.toString(2).slice(1)].map((x) => x === "1") : null; };
  const juste = (s) => s.filter(Boolean).length;
  const coder = (d) => [d.col, d.sujet, d.g.toString(36), d.sig, encodeURIComponent(d.a.nom || "Un ami"), enBits(d.a.suite), ...(d.b ? [encodeURIComponent(d.b.nom || "Un ami"), enBits(d.b.suite)] : [])].join(".");
  function decoder(code) {
    try {
      const x = code.split("."), g = parseInt(x[2], 36);
      const joueur = (n, s) => { const suite = deBits(s); if (!suite || suite.length < 4 || suite.length > 10) throw new Error("réponses"); return { nom: nomPropre(decodeURIComponent(n)) || "Un ami", suite }; };
      if (!COLLECTIONS[x[0]] || !(g >= 0)) return null;
      return { col: x[0], sujet: x[1], g, sig: x[3], a: joueur(x[4], x[5]), b: x[6] ? joueur(x[6], x[7]) : null };
    } catch (e) { return null; }
  }
  const cleDefi = (d) => `${d.col}.${d.sujet}.${d.g}`;

  function jouerDefi(d) {
    const qs = questionsDefi(d.sujet, d.g);
    if (qs.length < 4) return toast("Pas assez de questions sur ce sujet.");
    PARTIE = { jeu: "amis", pid: null };
    entrer();
    quiz({
      titre: "Défi entre amis", questions: qs,
      terminer({ ok, total, suite }) {
        const moi = { nom: monNom() || "Un ami", suite };
        const rep = d.a ? { ...d, b: moi } : { ...d, sig: empreinte(qs), a: moi };
        if (d.a) { const m = lireLS("chroniques-defis", {}); m[cleDefi(d)] = enBits(suite); ecrireLS("chroniques-defis", m); }
        const mieux = d.a ? ok - juste(d.a.suite) : 0;
        fin({
          titre: !d.a ? "À ton ami de jouer" : mieux > 0 ? `Tu bats ${d.a.nom}` : mieux < 0 ? `${d.a.nom} garde l'avantage` : "Égalité parfaite",
          score: `${ok} / ${total}`, xp: ok * 8, r: ok / total,
          extra: `${d.a ? tableauDefi(rep, qs) : `<p class="muted">Envoie-lui le lien : il aura exactement les mêmes ${total} questions.</p>`}<button class="btn or large" id="defi-envoi">${d.a ? "Envoyer ma réponse" : "Envoyer le défi"}</button>`,
          rejouerTxt: "Nouveau défi",
          rejouer: () => { sujetDefi = d.sujet; document.body.classList.remove("en-jeu"); location.hash === "#/defi" ? (rendre(), sortir()) : (location.hash = "#/defi"); },
        });
        $("#defi-envoi").onclick = () => envoyerDefi(rep);
      },
    });
  }
  function envoyerDefi(d) {
    const sujet = nomSujet(d.sujet), n = d.a.suite.length;
    partager(d.b ? `${d.b.nom} : ${juste(d.b.suite)}/${n}, ${d.a.nom} : ${juste(d.a.suite)}/${n}. Le détail de notre défi « ${sujet} » :` : `J'ai fait ${juste(d.a.suite)}/${n} au défi « ${sujet} ». Mêmes questions pour toi :`, `#/defi/${coder(d)}`);
  }
  const marque = (x) => (x ? `<i class="oui" aria-label="juste">✓</i>` : `<i class="non" aria-label="faux">✕</i>`);
  const tableauDefi = (d, qs) => `<table class="defi-table"><thead><tr><th></th><th>${esc(d.a.nom)}<b>${juste(d.a.suite)}</b></th><th>${esc(d.b.nom)}<b>${juste(d.b.suite)}</b></th></tr></thead><tbody>${d.a.suite.map((x, i) => `<tr><td>${qs && qs[i] ? esc(qs[i].q) : `Question ${i + 1}`}</td><td>${marque(x)}</td><td>${marque(d.b.suite[i])}</td></tr>`).join("")}</tbody></table>`;

  function vueDefi(code) {
    if (!code) {
      const groupes = [...new Set(SUJETS.map((x) => x[2]))];
      return `<a class="retour" href="#/jeux">‹ Jeux</a>
        <header class="entete"><h1>Défi entre amis</h1><p>Joue dix questions, puis envoie le lien. Ton ami reçoit les mêmes, et vous comparez réponse par réponse. Aucun compte à créer.</p></header>
        <div class="formulaire">
          <label>Ton prénom ou pseudo<input id="defi-nom" maxlength="16" autocomplete="nickname" value="${esc(monNom())}" placeholder="Il s'affichera chez ton ami"></label>
          <label>Sujet<select id="defi-sujet">${groupes.map((g) => `<optgroup label="${g}">${SUJETS.filter((x) => x[2] === g).map((x) => `<option value="${x[0]}"${x[0] === sujetDefi ? " selected" : ""}>${esc(x[1])}</option>`).join("")}</optgroup>`).join("")}</select></label>
          <button class="btn large" id="defi-creer">Jouer ma partie</button>
        </div>`;
    }
    const d = decoder(code);
    if (!d || !SUJETS.some((x) => x[0] === d.sujet)) return `<header class="entete"><h1>Lien incomplet</h1><p>Ce défi ne peut pas être ouvert : le lien a sans doute été coupé. Demande à ton ami de le renvoyer.</p></header><a class="btn large" href="#/defi">Lancer mon propre défi</a>`;
    const qs = questionsDefi(d.sujet, d.g), pareil = empreinte(qs) === d.sig && qs.length === d.a.suite.length;
    const deja = deBits(lireLS("chroniques-defis", {})[cleDefi(d)] || "");
    if (!d.b && deja && deja.length === d.a.suite.length) d.b = { nom: monNom() || "Toi", suite: deja };
    const n = d.a.suite.length, s = juste(d.a.suite);
    const note = pareil ? "" : `<p class="muted"><small>Vos deux applis n'ont pas la même version : certaines questions ont pu changer.</small></p>`;
    if (d.b) {
      const t = juste(d.b.suite);
      return `<header class="entete"><h1>${t === s ? "Égalité" : `${esc(t > s ? d.b.nom : d.a.nom)} l'emporte`}</h1><p>${esc(nomSujet(d.sujet))}, ${n} questions.</p></header>
        ${tableauDefi(d, pareil ? qs : null)}${note}
        <div class="rangee"><button class="btn second" id="defi-renvoi">Envoyer le résultat</button><a class="btn" href="#/defi" id="defi-revanche">Nouvelle manche</a></div>`;
    }
    return `<section class="defi-recu">
        <p class="marque">Défi entre amis</p>
        <h1>${esc(d.a.nom)} te défie</h1>
        <p class="defi-score"><b>${s}</b> sur ${n}</p>
        <p>Sujet : <b>${esc(nomSujet(d.sujet))}</b>. Tu auras les mêmes questions.</p>${note}
        <label class="formulaire">Ton prénom ou pseudo<input id="defi-nom" maxlength="16" autocomplete="nickname" value="${esc(monNom())}" placeholder="Il s'affichera chez ${esc(d.a.nom)}"></label>
        <button class="btn large" id="defi-relever">Relever le défi</button>
      </section>`;
  }
  function brancherDefi(code) {
    const nom = $("#defi-nom"), d = code ? decoder(code) : null;
    if (nom) nom.oninput = () => ecrireLS("chroniques-nom", nomPropre(nom.value));
    if ($("#defi-sujet")) $("#defi-sujet").onchange = (e) => (sujetDefi = e.target.value);
    if ($("#defi-creer")) $("#defi-creer").onclick = () => jouerDefi({ col: COLL.id, sujet: sujetDefi, g: Math.floor(Math.random() * 2147483647), a: null });
    if ($("#defi-relever")) $("#defi-relever").onclick = () => jouerDefi(d);
    if ($("#defi-revanche")) $("#defi-revanche").onclick = () => (sujetDefi = d.sujet);
    if ($("#defi-renvoi")) $("#defi-renvoi").onclick = () => { const deja = deBits(lireLS("chroniques-defis", {})[cleDefi(d)] || ""); envoyerDefi(d.b ? d : { ...d, b: { nom: monNom() || "Un ami", suite: deja } }); };
  }

  /* ============================================================
     Duel de cartes contre l'ordinateur
     Cinq personnages chacun, cinq manches. Celui qui mène choisit la carte et l'atout,
     l'autre répond en voyant les deux. Un atout ne sert qu'une fois ; la dernière manche
     additionne les quatre valeurs.
     ============================================================ */
  const BUDGET = 15;
  const NIVEAUX_DUEL = [
    { id: "apprenti", nom: "L'apprenti", desc: "Il débute et se trompe souvent.", budget: 8, essais: 1, erreur: 0.5, palier: "bronze", xp: 20 },
    { id: "stratege", nom: "Le stratège", desc: "Il garde ses meilleures cartes pour la fin.", budget: 15, essais: 12, erreur: 0.05, palier: "bronze", xp: 40 },
    { id: "monarque", nom: "Le monarque", desc: "Une cour de légendes, et aucune erreur.", budget: 20, essais: 40, erreur: 0, palier: "argent", xp: 60 },
  ];
  const cout = (c) => KC.RANG[c.rarete] + 1;
  const BONUS_DORE = 5;
  const combattant = (c, moi, prete = false) => { const b = moi && !prete && KC.doree(c.id) ? BONUS_DORE : 0; const st = Object.fromEntries(KC.STATS.map(([k]) => [k, c.stats[k] + b])); return { c, st, prete, total: KC.STATS.reduce((a, [k]) => a + st[k], 0) }; };
  const personnages = () => KC.catalogue().liste.filter((c) => c.sorte === "p");
  const mesPersonnages = () => personnages().filter((c) => KC.etat().cartes[c.id]);
  const coutEquipe = (ids) => ids.reduce((a, id) => a + cout(KC.catalogue().parId[id]), 0);

  // La meilleure équipe possible sans dépasser le budget (sac à dos à cinq places).
  function meilleureEquipe() {
    let T = Array.from({ length: 6 }, () => Array(BUDGET + 1).fill(null));
    T[0][0] = { v: 0, ids: [] };
    for (const c of mesPersonnages()) {
      const k = cout(c), f = combattant(c, true), v = f.total + 2 * Math.max(...Object.values(f.st));
      for (let n = 4; n >= 0; n--) for (let b = BUDGET - k; b >= 0; b--) {
        const x = T[n][b];
        if (x && (!T[n + 1][b + k] || T[n + 1][b + k].v < x.v + v)) T[n + 1][b + k] = { v: x.v + v, ids: [...x.ids, c.id] };
      }
    }
    for (let n = 5; n > 0; n--) { const b = T[n].filter(Boolean).sort((a, z) => z.v - a.v)[0]; if (b) return b.ids; }
    return [];
  }
  function equipe() {
    const E = KC.etat();
    E.equipe = E.equipe.filter((id) => E.cartes[id] && KC.catalogue().parId[id]);
    if (!E.equipe.length || coutEquipe(E.equipe) > BUDGET) E.equipe = meilleureEquipe();
    return E.equipe;
  }
  function vueDuel() {
    const ids = equipe(), total = coutEquipe(ids), miens = mesPersonnages();
    const jeuDuel = KC.etat().duel, gagne = (n) => (jeuDuel.jours || {})[n.id] === jour();
    const parId = KC.catalogue().parId;
    const val = (c) => { const f = combattant(c, true); return `<span class="d-val">${KC.STATS.map(([k, nom]) => `<i title="${nom}"${f.st[k] === Math.max(...Object.values(f.st)) ? ' class="fort"' : ""}>${f.st[k]}</i>`).join("")}</span>`; };
    const tuile = (c, dans) => `<button class="d-tuile${dans ? " prise" : ""}" data-equipier="${attr(c.id)}" aria-pressed="${dans}" aria-label="${esc(c.nom)}, coût ${cout(c)}"><span inert>${carteHtml(c, { mini: true, nb: 1 })}</span>${val(c)}<small>coût ${cout(c)}</small></button>`;
    return `<a class="retour" href="#/jeux">‹ Jeux</a>
      <header class="entete"><h1>Duel de cartes</h1><p>Cinq personnages contre cinq. Celui qui mène choisit une carte et un atout, l'autre répond. Chaque atout ne sert qu'une fois ; à la dernière manche, on additionne tout.</p></header>
      <h2 class="groupe">Ton équipe <small>${total} points sur ${BUDGET}</small></h2>
      <div class="d-equipe">${Array.from({ length: 5 }, (_, i) => (ids[i] ? tuile(parId[ids[i]], true) : `<span class="d-vide">Carte prêtée</span>`)).join("")}</div>
      <p class="muted"><small>${ids.length < 5 ? "Les places vides sont complétées par des cartes communes prêtées. " : ""}Une commune coûte 1 point, une légendaire 5. Une carte dorée gagne ${BONUS_DORE} points partout.</small></p>
      ${miens.length > 5 ? `<button class="btn second" id="d-auto">Composer la meilleure équipe</button>` : ""}
      <h2 class="groupe">Ton adversaire</h2>
      ${NIVEAUX_DUEL.map((n) => `<button class="mode" data-duel="${n.id}">${ico(n.id === "apprenti" ? "pousse" : n.id === "stratege" ? "epees" : "rois")}<span><b>${n.nom}</b><small>${n.desc}</small></span><span class="rec">${gagne(n) ? "battu aujourd'hui" : `booster ${PALIERS[n.palier][0].toLowerCase()}`}</span></button>`).join("")}
      ${miens.length > 5 ? `<h2 class="groupe">Tes personnages <small>${miens.length}</small></h2><p class="muted"><small>Touche une carte pour la mettre dans l'équipe ou l'en retirer. Valeurs : ${KC.STATS.map((x) => x[1].toLowerCase()).join(", ")}.</small></p>
      <div class="d-reserve">${miens.sort((x, y) => combattant(y, true).total - combattant(x, true).total).filter((c) => !ids.includes(c.id)).map((c) => tuile(c, false)).join("")}</div>` : `<p class="muted">Ouvre des boosters pour recruter d'autres personnages. <a href="#/collection">Voir ma collection</a></p>`}`;
  }
  function brancherDuel() {
    const E = KC.etat();
    $$("[data-equipier]").forEach((b) => (b.onclick = () => {
      const id = b.dataset.equipier, y = window.scrollY;
      if (E.equipe.includes(id)) { if (E.equipe.length === 1) return toast("Garde au moins un personnage."); E.equipe = E.equipe.filter((x) => x !== id); }
      else if (E.equipe.length >= 5) return toast("Ton équipe est complète : retire d'abord une carte.");
      else if (coutEquipe([...E.equipe, id]) > BUDGET) return toast(`Trop cher : l'équipe est limitée à ${BUDGET} points.`);
      else E.equipe = [...E.equipe, id];
      KC.sauver(); rendre(); window.scrollTo(0, y);
    }));
    if ($("#d-auto")) $("#d-auto").onclick = () => { E.equipe = meilleureEquipe(); KC.sauver(); rendre(); };
    $$("[data-duel]").forEach((b) => (b.onclick = () => duel(NIVEAUX_DUEL.find((n) => n.id === b.dataset.duel))));
  }

  // Une équipe pour l'ordinateur : proche de son budget, la meilleure de quelques tirages.
  function equipeAdverse(niv, interdits) {
    const pool = personnages().filter((c) => !interdits.has(c.id));
    let mieux = null;
    for (let e = 0; e < niv.essais; e++) {
      let t;
      for (let g = 0; g < 400; g++) { t = tirage(pool, 5); const k = t.reduce((a, c) => a + cout(c), 0); if (k === niv.budget || (g > 200 && Math.abs(k - niv.budget) < 2)) break; }
      const f = t.map((c) => combattant(c, false)), v = f.reduce((a, x) => a + x.total, 0);
      if (!mieux || v > mieux.v) mieux = { v, f };
    }
    return mieux.f;
  }
  const valeur = (f, atout) => (atout === "total" ? f.total : f.st[atout]);
  // Réponse de l'ordinateur : la carte la moins précieuse qui suffit, sinon il sacrifie la plus faible.
  function repondreDuel(main, atout, cible, erreur) {
    const parPrix = main.slice().sort((a, b) => a.total - b.total);
    if (Math.random() < erreur) return tirage(main, 1)[0];
    return parPrix.find((f) => valeur(f, atout) > cible) || parPrix[0];
  }
  function menerDuel(main, atouts, erreur) {
    const coups = main.flatMap((f) => atouts.map((a) => [f, a, f.st[a] - f.total / 40]));
    if (Math.random() < erreur) return tirage(coups, 1)[0];
    return coups.sort((x, y) => y[2] - x[2])[0];
  }

  function duel(niv) {
    PARTIE = { jeu: "duel", pid: null };
    RATEES = [];
    entrer();
    const parId = KC.catalogue().parId;
    const moi = equipe().map((id) => combattant(parId[id], true));
    const pris = new Set(moi.map((f) => f.c.id));
    if (moi.length < 5) tirage(personnages().filter((c) => c.rarete === "commune" && !pris.has(c.id)), 5 - moi.length).forEach((c) => { pris.add(c.id); moi.push(combattant(c, true, true)); });
    const lui = equipeAdverse(niv, pris);
    let atouts = KC.STATS.map(([k]) => k), manche = 0, pts = [0, 0], choix = null, coup = null;
    const nomAtout = (a) => (a === "total" ? "Total" : KC.STATS.find((x) => x[0] === a)[1]);
    const carte = (f, moiAussi) => `<div class="d-carte" inert>${carteHtml(f.c, { mini: true, nb: moiAussi && !f.prete ? 1 : 0 })}</div>`;
    const dos = `<div class="d-carte"><div class="face-dos d-dos">${dosCarte()}</div></div>`;

    function preparer() {
      choix = null; coup = null;
      if (manche === 4) { choix = moi[0]; coup = { mene: "fin", atout: "total", f: lui[0] }; }
      else if (manche % 2) { const [f, a] = menerDuel(lui, atouts, niv.erreur); coup = { mene: "lui", atout: a, f }; }
      else coup = { mene: "moi", atout: null, f: null };
      dessiner();
    }
    function dessiner(res = null) {
      const jeMene = coup.mene === "moi", fini = res !== null, montrer = fini || coup.mene === "lui";
      const cle = (k) => `<div class="d-ligne${coup.atout === k ? " atout" : ""}${atouts.includes(k) || coup.atout === k ? "" : " use"}">`;
      const consigne = fini ? "" : manche === 4 ? "Dernière manche : on additionne les quatre valeurs."
        : jeMene ? (choix ? "Choisis ton atout." : "Tu mènes. Choisis une carte.")
        : (choix ? "Prêt à répondre ?" : `${niv.nom} joue ${coup.f.c.nom} sur l'atout ${nomAtout(coup.atout)}. Choisis ta réponse.`);
      cadre(`<b>${pts[0]}</b> – <b>${pts[1]}</b>`, (manche / 5) * 100, `
        <p class="jeu-titre">Duel contre ${niv.nom.toLowerCase()} <span>manche ${manche + 1} sur 5</span></p>
        <div class="d-table${fini ? ` fini ${res > 0 ? "gagne" : res < 0 ? "perdu" : "nul"}` : ""}">
          ${choix ? carte(choix, true) : `<div class="d-carte"><div class="d-place">Ta carte</div></div>`}
          <div class="d-lignes">${KC.STATS.map(([k, nom]) => `${cle(k)}<b>${choix ? choix.st[k] : ""}</b>${jeMene && choix && !fini && atouts.includes(k) ? `<button class="btn" data-atout="${k}">${nom}</button>` : `<span>${nom}</span>`}<b>${montrer ? coup.f.st[k] : "?"}</b></div>`).join("")}
            ${manche === 4 ? `<div class="d-ligne atout"><b>${choix.total}</b><span>Total</span><b>${fini ? coup.f.total : "?"}</b></div>` : ""}</div>
          ${montrer ? carte(coup.f) : dos}
        </div>
        ${fini ? `<div class="verdict ${res > 0 ? "ok" : res < 0 ? "ko" : ""}"><b>${res > 0 ? "Manche gagnée." : res < 0 ? "Manche perdue." : "Égalité, personne ne marque."}</b><p>${esc(choix.c.nom)} ${valeur(choix, coup.atout)}, ${esc(coup.f.c.nom)} ${valeur(coup.f, coup.atout)} (${nomAtout(coup.atout).toLowerCase()}).</p><button class="btn large" id="continuer">${manche === 4 ? "Voir le résultat" : "Manche suivante"}</button></div>`
          : `<p class="d-consigne" role="status">${esc(consigne)}</p>
             ${manche === 4 || (choix && !jeMene) ? `<button class="btn large" id="d-jouer">${manche === 4 ? "Retourner la carte" : `Jouer ${esc(choix.c.nom)}`}</button>` : ""}
             <div class="d-main">${moi.map((f, i) => `<button class="d-tuile${f === choix ? " prise" : ""}" data-main="${i}" aria-label="${esc(f.c.nom)}"><span inert>${carteHtml(f.c, { mini: true, nb: f.prete ? 0 : 1 })}</span><small>${jeMene || manche === 4 ? esc(f.c.nom) : `<b>${f.st[coup.atout]}</b>`}</small></button>`).join("")}</div>`}`);
      chargerPortraits();
      $$("[data-main]").forEach((b) => (b.onclick = () => { if (manche < 4) { const y = window.scrollY; choix = moi[+b.dataset.main]; dessiner(); window.scrollTo(0, y); } }));
      $$("[data-atout]").forEach((b) => (b.onclick = () => { coup.atout = b.dataset.atout; coup.f = repondreDuel(lui, coup.atout, choix.st[coup.atout], niv.erreur); resoudre(); }));
      if ($("#d-jouer")) $("#d-jouer").onclick = resoudre;
      if ($("#continuer")) { $("#continuer").onclick = suite; $("#continuer").focus({ preventScroll: true }); }
    }
    function resoudre() {
      const d = Math.sign(valeur(choix, coup.atout) - valeur(coup.f, coup.atout));
      if (d > 0) { pts[0]++; sonOk(); } else if (d < 0) { pts[1]++; sonKo(); }
      dessiner(d);
    }
    function suite() {
      moi.splice(moi.indexOf(choix), 1); lui.splice(lui.indexOf(coup.f), 1);
      atouts = atouts.filter((a) => a !== coup.atout);
      if (++manche < 5) return preparer();
      const E = KC.etat(), g = pts[0] > pts[1], jours = (E.duel.jours = E.duel.jours || {}), premier = g && jours[niv.id] !== jour();
      if (g) { E.duel.victoires = (E.duel.victoires || 0) + 1; jours[niv.id] = jour(); KC.sauver(); }
      fin({
        titre: g ? "Victoire" : pts[0] === pts[1] ? "Match nul" : "Défaite", score: `${pts[0]} – ${pts[1]}`,
        detail: g ? (premier ? "" : "Déjà battu aujourd'hui : le prochain booster sera pour demain.") : "Garde une carte solide pour la dernière manche : elle additionne les quatre valeurs.",
        xp: g ? niv.xp : 5, r: g ? 1 : 0, rejouerTxt: "Revanche",
        bonus: premier ? { palier: niv.palier, titre: `Duel gagné contre ${niv.nom.toLowerCase()}` } : null,
        rejouer: () => duel(niv),
      });
    }
    preparer();
  }

  /* ---------- Objectifs ---------- */
  const PALIERS = { bronze: ["Bronze", "emb-bronze"], argent: ["Argent", "emb-argent"], or: ["Or", "emb-or"], legendaire: ["Légendaire", "emb-legendaire"] };
  const icoPalier = (pal) => ico(PALIERS[pal][1], `pal-${pal}`);
  const meilleur = (mode) => S.res.jeu[mode] || 0;
  const meilleurChap = (pid, mode) => ((S.res.chap[pid] || {})[mode]) || 0;
  const pct = (r) => `${Math.round(r * 100)} %`;
  // Jeux à paliers : [clé, nom, seuils bronze/argent/or, texte du seuil]
  const JEUX_OBJ = [
    ["defi", "Défi du jour", [0.6, 0.8, 1], (s) => (s === 1 ? "sans-faute" : `${Math.round(s * 10)}/10`)],
    ["chrono", "Chronologie", [0.5, 0.8, 1], (s) => (s === 1 ? "frise parfaite" : `${pct(s)} bien placés`)],
    ["annee", "Devine l'année", [0.5, 0.75, 0.9], (s) => `${pct(s)} des points`],
    ["qui", "Qui suis-je ?", [0.5, 0.75, 0.95], (s) => `${pct(s)} des points`],
    ["survie", "Survie", [10 / 30, 20 / 30, 1], (s) => `${Math.round(s * 30)} bonnes réponses`],
    ...(ROIS.length ? [["rois", "Successions", [0.6, 0.8, 1], (s) => (s === 1 ? "10/10" : `${Math.round(s * 10)}/10`)]] : []),
    ["cit", "Qui a dit ?", [0.6, 0.8, 1], (s) => (s === 1 ? "10/10" : `${Math.round(s * 10)}/10`)],
    ["lex", "Le mot juste", [0.6, 0.8, 1], (s) => (s === 1 ? "10/10" : `${Math.round(s * 10)}/10`)],
    ["doc", "Documents d'époque", [0.6, 0.8, 1], (s) => (s === 1 ? "sans-faute" : pct(s))],
    ["liens", COLL.croiseTitre, [0.6, 0.8, 1], (s) => (s === 1 ? "10/10" : `${Math.round(s * 10)}/10`)],
    ["leg", "Légende ou histoire ?", [0.6, 0.8, 1], (s) => (s === 1 ? "10/10" : `${Math.round(s * 10)}/10`)],
    ["ou", "Où ça s'est passé ?", [0.5, 0.7, 0.85], (s) => `${pct(s)} des points`],
    ["cartes", "Cartes mémoire", [0.6, 0.8, 1], (s) => (s === 1 ? "tout su du premier coup" : `${pct(s)} sues du premier coup`)],
  ];
  const MODES_CHAP = ["chrono", "qui", "liens", "ou", "cartes"];
  const albumComplet = (pid) => KC.catalogue().liste.filter((c) => c.col === COLL.id && c.pid === pid).every((c) => KC.etat().cartes[c.id]);

  let OBJ = null;
  function objectifs() {
    if (OBJ) return OBJ;
    const o = [];
    const add = (cle, groupe, titre, palier, pid, ok, prog) => o.push({ id: `${COLL.id}:${cle}`, groupe, titre, palier, pid, ok, prog });
    JEUX_OBJ.forEach(([k, nom, seuils, txt]) => ["bronze", "argent", "or"].forEach((pal, i) =>
      add(`jeu:${k}:${pal}`, `jeu:${k}`, `${nom} : ${txt(seuils[i])}`, pal, null, () => meilleur(k) >= seuils[i] - 1e-9)));
    P.forEach((p) => {
      add(`chap:${p.id}:lu`, `chap:${p.id}`, "Lire la leçon", "bronze", p.id, () => !!S.lus[p.id]);
      add(`chap:${p.id}:e1`, `chap:${p.id}`, "1 étoile à l'épreuve", "bronze", p.id, () => (S.etoiles[p.id] || 0) >= 1);
      add(`chap:${p.id}:e3`, `chap:${p.id}`, "3 étoiles à l'épreuve", "argent", p.id, () => (S.etoiles[p.id] || 0) >= 3);
      add(`chap:${p.id}:maitrise`, `chap:${p.id}`, "80 % dans 3 jeux du chapitre", "or", p.id,
        () => MODES_CHAP.filter((m) => meilleurChap(p.id, m) >= 0.8).length >= 3, () => [Math.min(3, MODES_CHAP.filter((m) => meilleurChap(p.id, m) >= 0.8).length), 3]);
      add(`chap:${p.id}:album`, `chap:${p.id}`, "Compléter l'album du chapitre", "or", null, () => albumComplet(p.id));
    });
    ERES.forEach((ere) => {
      const ps = P.filter((p) => p.ere === ere);
      add(`ere:${ere}:1`, "eres", `${ere} : 1 étoile à chaque chapitre`, "argent", null, () => ps.every((p) => S.etoiles[p.id] >= 1));
      add(`ere:${ere}:3`, "eres", `${ere} : 3 étoiles à chaque chapitre`, "or", null, () => ps.every((p) => S.etoiles[p.id] >= 3));
    });
    THEMES.forEach((t) => add(`fil:${t.id}`, "fils", `${t.titre} : 80 % au quiz`, "argent", null, () => meilleurFil(t.id) >= 0.8 - 1e-9));
    add("grand:lecons", "grand", "Lire toutes les leçons", "argent", null, () => P.every((p) => S.lus[p.id]), () => [P.filter((p) => S.lus[p.id]).length, P.length]);
    add("grand:badges10", "grand", "Obtenir 10 badges", "argent", null, () => Object.keys(S.badges).length >= 10, () => [Math.min(10, Object.keys(S.badges).length), 10]);
    add("grand:badges20", "grand", "Obtenir 20 badges", "or", null, () => Object.keys(S.badges).length >= 20, () => [Math.min(20, Object.keys(S.badges).length), 20]);
    add("grand:serie7", "grand", "Jouer 7 jours de suite", "argent", null, () => S.serie >= 7);
    add("grand:serie30", "grand", "Jouer 30 jours de suite", "or", null, () => S.serie >= 30);
    add("grand:etoiles", "grand", "3 étoiles à tous les chapitres", "legendaire", null, () => P.every((p) => S.etoiles[p.id] >= 3), () => [P.filter((p) => S.etoiles[p.id] >= 3).length, P.length]);
    add("grand:or", "grand", "L'or dans tous les jeux", "legendaire", null, () => JEUX_OBJ.every(([k, , s]) => meilleur(k) >= s[2] - 1e-9), () => [JEUX_OBJ.filter(([k, , s]) => meilleur(k) >= s[2] - 1e-9).length, JEUX_OBJ.length]);
    add("grand:maitre", "grand", "Maîtriser tous les chapitres", "legendaire", null, () => P.every((p) => MODES_CHAP.filter((m) => meilleurChap(p.id, m) >= 0.8).length >= 3));
    return (OBJ = o);
  }
  const fait = (o) => !!KC.etat().objectifs[o.id];

  // Vérifie les objectifs, donne les boosters gagnés et renvoie la liste des nouveautés.
  function verifierObjectifs() {
    const E = KC.etat();
    const gains = [];
    for (let tour = 0; tour < 2; tour++) {
      for (const o of objectifs()) {
        if (fait(o) || !o.ok()) continue;
        E.objectifs[o.id] = jour();
        KC.gagnerBooster(COLL.id, o.pid, o.palier, o.titre);
        gains.push(o);
      }
    }
    if (gains.length) KC.sauver();
    return gains;
  }
  const gainsHtml = (gains) => gains.map((o) => `<div class="nouveau"><span class="nouveau-ico">${icoPalier(o.palier)}</span><span>Booster ${PALIERS[o.palier][0].toLowerCase()} gagné<small>${esc(o.titre)}${o.pid ? ` · ${esc(titreChap(COLL.id, o.pid))}` : ""}</small></span></div>`).join("");

  // Note le meilleur résultat de chaque jeu, au total et par chapitre.
  function noterResultat(r) {
    if (!PARTIE.jeu || r == null || isNaN(r)) return;
    r = Math.max(0, Math.min(1, r));
    S.res.jeu[PARTIE.jeu] = Math.max(meilleur(PARTIE.jeu), r);
    if (PARTIE.pid) {
      S.res.chap[PARTIE.pid] = S.res.chap[PARTIE.pid] || {};
      S.res.chap[PARTIE.pid][PARTIE.jeu] = Math.max(meilleurChap(PARTIE.pid, PARTIE.jeu), r);
    }
  }

  function vueObjectifs() {
    const L = objectifs();
    const n = L.filter(fait).length;
    const texte = (o) => `${o.titre} : booster ${PALIERS[o.palier][0].toLowerCase()}${fait(o) ? ", gagné" : ""}`;
    const puce = (o) => `<button class="obj-puce p-${o.palier}${fait(o) ? " fait" : ""}" data-dit="${esc(texte(o))}" aria-label="${esc(texte(o))}">${fait(o) ? "✓" : icoPalier(o.palier)}</button>`;
    const puceFixe = (o) => `<span class="obj-puce p-${o.palier}${fait(o) ? " fait" : ""}" aria-hidden="true">${fait(o) ? "✓" : icoPalier(o.palier)}</span>`;
    const ligne = (o) => `<li class="${fait(o) ? "fait" : ""}">${puceFixe(o)}<span>${esc(o.titre)}${o.prog && !fait(o) ? ` <small>${o.prog().join(" / ")}</small>` : ""}</span><small class="obj-gain">${PALIERS[o.palier][0]}</small></li>`;
    return `
      <header class="entete"><h1>Objectifs</h1><p>${n} sur ${L.length} remplis dans l'histoire ${esc(COLL.dansAutre === "en France" ? "du monde" : "de France")}. Chaque objectif donne un booster de cartes : plus il est difficile, meilleur est le booster.</p></header>
      <div class="paliers-legende">${Object.entries(KC.BOOSTERS).map(([k, b]) => `<span>${icoPalier(k)}<b>${b.nom}</b> ${b.n} cartes${b.min ? `, dont une ${NOM_RARETE[KC.RARETES[b.min][0]].toLowerCase()}${b.min < 4 ? " ou mieux" : ""}` : ""}</span>`).join("")}</div>
      <p class="muted">Et chaque jour, le défi du jour rapporte un booster bronze.</p>
      <h2 class="groupe">Jeux</h2>
      <ul class="obj-jeux">${JEUX_OBJ.map(([k, nom]) => { const os = L.filter((o) => o.groupe === `jeu:${k}`); return `<li><span><b>${esc(nom)}</b><small>meilleur : ${pct(meilleur(k))}</small></span><span class="obj-puces">${os.map(puce).join("")}</span></li>`; }).join("")}</ul>
      <p class="muted petit">Trois médailles par jeu : bronze, argent et or. Touche une médaille pour voir ce qu'elle demande.</p>
      <h2 class="groupe">Chapitres</h2>
      <ul class="obj-chaps">${P.map((p) => { const os = L.filter((o) => o.groupe === `chap:${p.id}`); return `<li><a href="#/p/${p.id}/jouer"><b>${esc(p.titre)}</b><small>${os.filter(fait).length}/${os.length}</small></a><span class="obj-puces">${os.map(puce).join("")}</span></li>`; }).join("")}</ul>
      <p class="muted petit">Dans l'ordre : lire la leçon, 1 étoile, 3 étoiles, 80 % dans 3 jeux du chapitre, compléter l'album du chapitre.</p>
      <details class="obj-detail"><summary>Liste détaillée des objectifs de jeu</summary><ul class="obj-liste">${L.filter((o) => o.groupe.startsWith("jeu:")).map(ligne).join("")}</ul></details>
      <h2 class="groupe">Thèmes</h2>
      <ul class="obj-liste">${L.filter((o) => o.groupe === "fils").map(ligne).join("")}</ul>
      <h2 class="groupe">Grandes étapes</h2>
      <ul class="obj-liste">${L.filter((o) => o.groupe === "eres" || o.groupe === "grand").map(ligne).join("")}</ul>`;
  }

  /* ---------- Collection ---------- */
  let colAlbum = COLL.id, sorteAlbum = "tout";
  const albumsOuverts = {}; // par histoire : chapitres dépliés
  function chapitresOuverts(liste) {
    if (!albumsOuverts[colAlbum]) {
      const avec = liste.find((c) => KC.etat().cartes[c.id]);
      albumsOuverts[colAlbum] = new Set([avec ? avec.pid : COLLECTIONS[colAlbum].periodes[0].id]);
    }
    return albumsOuverts[colAlbum];
  }
  function vueCollection() {
    dessinsCartes();
    const E = KC.etat();
    const tout = KC.catalogue().liste;
    const liste = tout.filter((c) => c.col === colAlbum && (sorteAlbum === "tout" || c.sorte === sorteAlbum));
    const a = (xs) => xs.filter((c) => E.cartes[c.id]).length;
    const parRarete = KC.RARETES.map(([r, nom]) => { const xs = tout.filter((c) => c.rarete === r); return `<li class="r-${r}" style="--a:${(a(xs) / xs.length).toFixed(3)}">${gemmes(r)}<b>${a(xs)}</b><small>sur ${xs.length}</small><span>${nom}</span></li>`; }).join("");
    const deplies = chapitresOuverts(liste);
    // La vitrine : les plus belles cartes déjà trouvées, les plus rares d'abord.
    const aDorer = tout.filter((c) => KC.dorable(c.id));
    const prix = (c) => KC.RANG[c.rarete] + (KC.doree(c.id) ? 5 : 0);
    const belles = tout.filter((c) => E.cartes[c.id] && prix(c) >= 2).sort((x, y) => prix(y) - prix(x)).slice(0, 8);
    const vitrine = belles.length ? `<section class="vitrine" aria-label="Mes plus belles cartes"><h2 class="groupe">Mes plus belles cartes</h2><div class="vitrine-rang">${belles.map((c) => carteHtml(c, { mini: true, nb: E.cartes[c.id] })).join("")}</div></section>` : "";
    return `
      <header class="entete"><h1>Ma collection</h1><p>Les boosters se gagnent en remplissant les <a href="#/objectifs">objectifs</a>.</p></header>
      <div class="total-cartes" style="--a:${(a(tout) / tout.length).toFixed(4)}"><b>${a(tout)}</b> cartes sur ${tout.length}<i></i></div>
      <ul class="raretes">${parRarete}</ul>
      ${E.boosters.length ? `<section class="boosters"><h2 class="groupe">${pluriel(E.boosters.length, "booster")} à ouvrir</h2><div class="boosters-liste">${E.boosters.map((b, i) => `<button class="paquet b-${b.palier}" data-booster="${i}" aria-label="Ouvrir le booster ${PALIERS[b.palier][0].toLowerCase()}, ${esc(titreBooster(b))}">${paquetHtml(b)}</button>`).join("")}</div></section>`
        : `<div class="vide-boosters"><p>Aucun booster à ouvrir.</p><a class="btn" href="#/objectifs">Voir les objectifs</a></div>`}
      ${aDorer.length ? `<section class="vitrine" aria-label="Cartes à dorer"><h2 class="groupe">À dorer <small>${aDorer.length}</small></h2><p class="muted"><small>Tu as au moins trois exemplaires de ces cartes. Touche-en une pour la dorer.</small></p><div class="vitrine-rang">${aDorer.slice(0, 20).map((c) => carteHtml(c, { mini: true, nb: E.cartes[c.id] })).join("")}</div></section>` : ""}
      ${vitrine}
      ${Object.keys(COLLECTIONS).length > 1 ? `<div class="bascule" role="group" aria-label="Histoire">${Object.values(COLLECTIONS).map((c) => `<button class="${c.id === colAlbum ? "actif" : ""}" aria-pressed="${c.id === colAlbum}" data-album="${c.id}">${esc(c.nom)}</button>`).join("")}</div>` : ""}
      <div class="puces filtres-album">${[["tout", "Tout"], ...Object.entries(KC.SORTES).map(([k, v]) => [k, v[1]])].map(([k, l]) => `<button class="${k === sorteAlbum ? "actif" : ""}" data-sorte="${k}">${l}</button>`).join("")}</div>
      <p class="muted album-compte">${a(liste)} / ${liste.length} cartes</p>
      ${(COLLECTIONS[colAlbum] || COLL).periodes.map((p) => { const cs = liste.filter((c) => c.pid === p.id); const o = deplies.has(p.id); const r = a(cs) / cs.length; return cs.length ? `<section class="album-chap ep-${epoqueDe({ col: colAlbum, pid: p.id })}"><h3><button class="bandeau m-${r === 1 ? "or" : r >= 0.5 ? "argent" : r >= 0.2 ? "bronze" : "vide"}" data-deplier="${p.id}" aria-expanded="${o}">${bandeau(p.titre, "", `${a(cs)}/${cs.length}`, `<i class="avancee" style="--a:${r.toFixed(3)}"></i>`)}</button></h3>
        ${o ? `<div class="frise-corps"><div class="album">${cs.map((c) => (E.cartes[c.id] ? carteHtml(c, { mini: true, nb: E.cartes[c.id] }) : dosHtml(c))).join("")}</div></div>` : ""}</section>` : ""; }).join("")}`;
  }

  // Bruit de papier qui se déchire : un souffle filtré, plus ou moins fort selon la vitesse du geste.
  function sonDechire(force = 1) {
    if (!S.opt.son) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const d = 0.08 + 0.12 * force, n = Math.floor(audio.sampleRate * d);
      const buf = audio.createBuffer(1, n, audio.sampleRate), x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (Math.random() < 0.3 ? 1 : 0.35) * (1 - i / n);
      const src = audio.createBufferSource(), f = audio.createBiquadFilter(), g = audio.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = 1800 + Math.random() * 1400; f.Q.value = 0.9;
      g.gain.value = 0.18 * force;
      src.connect(f).connect(g).connect(audio.destination);
      src.start();
    } catch (e) { /* pas d'audio */ }
  }

  const titreBooster = (b) => (b.pid ? titreChap(b.col, b.pid) : `Histoire ${b.col === "france" ? "de France" : "du monde"}`);
  // L'illustration du paquet : une œuvre ou une scène marquante du chapitre.
  function illustrationBooster(b) {
    const L = KC.catalogue().liste.filter((c) => c.col === b.col && c.wiki && (b.pid ? c.pid === b.pid : c.rarete === "legendaire") && (c.sorte === "o" || c.sorte === "e"));
    return L.sort((x, y) => (IMG[y.wiki] ? 1 : 0) - (IMG[x.wiki] ? 1 : 0) || KC.RANG[y.rarete] - KC.RANG[x.rarete])[0];
  }
  function paquetHtml(b, dechirable = false) {
    dessinsCartes();
    const c = illustrationBooster(b), titre = titreBooster(b), n = KC.BOOSTERS[b.palier].n;
const face = `<span class="pq-art"${c && S.opt.images ? ` data-portrait="${attr(c.wiki)}"` : ""}><svg class="dos-rosace" viewBox="0 0 100 100" aria-hidden="true">${rosaceDe(titre)}</svg></span>
      <span class="pq-embleme">${ico(`emb-${b.palier}`)}</span>
      <span class="pq-marque">Chroniques</span>
      <span class="pq-titre"><b class="${titre.length > 26 ? "long" : ""}">${esc(titre)}</b><small>${n} cartes</small></span>
      <span class="pq-palier">${ico(`emb-${b.palier}`)}${PALIERS[b.palier][0]}</span><span class="pq-soudures"></span><span class="pq-volume"></span>`;
    // La même face deux fois, découpée le long de la déchirure : fermé, on ne montre que la première, entière.
    return `<span class="pq-part pq-corps">${face}</span>${dechirable ? `<span class="pq-part pq-haut" aria-hidden="true">${face}</span>` : ""}`;
  }

  /* Ouverture d'un booster, en plein écran :
     1. on déchire le haut du paquet en glissant le doigt (ou d'un appui, au clavier) ;
     2. les cartes, rangées entre l'arrière et l'avant du sachet, en glissent face cachée ; on les retourne une à une ;
     3. un récapitulatif montre tout le tirage. */
  function ouvrirBooster(i) {
    const r = KC.ouvrirBooster(i);
    if (!r) return rendre();
    entrer();
    if (r.booster.pid) (albumsOuverts[r.booster.col] = albumsOuverts[r.booster.col] || new Set()).add(r.booster.pid);
    document.body.classList.add("en-jeu");
    const pal = r.booster.palier;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const meilleure = Math.max(...r.tirees.map((t) => KC.RANG[t.carte.rarete]));

    // --- 1. Le paquet ---
    app.innerHTML = `<div class="ouverture b-${pal}" id="ouverture">
      <header class="ouv-haut"><p>${esc(titreBooster(r.booster))}</p><button id="ouv-passer">Tout révéler</button></header>
      <div class="ouv-scene">
        <span class="ouv-rayons" aria-hidden="true"></span><span class="ouv-eclair" aria-hidden="true"></span>
        <div class="ouv-incline">
          <div class="paquet pq-arriere entame b-${pal}${meilleure >= 4 ? " vibre" : ""}" aria-hidden="true"><span class="pq-part pq-corps"></span></div>
          <div class="pile" id="pile" inert>${r.tirees.map((t, j) => `
            <div class="carte3d" data-k="${j}" style="--j:${j}" role="button" tabindex="-1" aria-label="Retourner la carte ${j + 1}">
              <div class="face-dos b-${pal}">${dosCarte(pal)}</div>
              <div class="face-avant" inert>${carteHtml(t.carte, { nouvelle: t.nouvelle })}</div>
            </div>`).join("")}</div>
          <div class="paquet b-${pal}${meilleure >= 4 ? " vibre" : ""}" id="paquet" role="button" tabindex="0" aria-label="Déchirer le paquet">${paquetHtml(r.booster, true)}<span class="dechirure" aria-hidden="true"></span></div>
        </div>
      </div>
      <footer class="ouv-bas"><p class="consigne" id="consigne" role="status">Glisse le long du haut pour déchirer le paquet.</p><p class="revelation" id="revelation"></p>
        <div class="revelees" id="revelees" aria-hidden="true">${r.tirees.map(() => "<i></i>").join("")}</div></footer>
    </div>`;
    const scene = $("#ouverture");
    teinterBarre();
    const surLeHaut = (e) => { const b = $("#paquet"), q = b && !ouvert && b.contains(e.target) && b.getBoundingClientRect(); return !!q && e.clientY < q.top + q.height * 0.26; };
    mouvement(scene, { refuse: surLeHaut });
    chargerPortraits();
    $("#ouv-passer").onclick = () => { ouvert = true; recap(); };
    const paquet = $("#paquet");
    let p = 0, tire = false, depart = null, ouvert = false, dernierSon = 0;
    const regler = (v) => { p = Math.max(p, Math.min(1, v)); paquet.style.setProperty("--p", p.toFixed(3)); if (p > 0) paquet.classList.add("entame"); };
    const dechirer = () => {
      if (ouvert) return;
      ouvert = true;
      regler(1);
      sonDechire(1.3);
      if (navigator.vibrate && S.opt.son) navigator.vibrate(30);
      $$(".ouv-incline .paquet").forEach((x) => x.classList.add("dechire"));
      $("#pile").classList.add("glisse");
      $("#consigne").style.opacity = 0; // sans vider la ligne : la scène changerait de hauteur et le sachet sursauterait
      scene.classList.add("ouvert");
      setTimeout(sortirCartes, calme ? 0 : 1050);
    };
    paquet.addEventListener("pointerdown", (e) => {
      if (ouvert || !surLeHaut(e)) return;
      depart = { x: e.clientX, p }; tire = false;
      paquet.setPointerCapture(e.pointerId);
    });
    paquet.addEventListener("pointermove", (e) => {
      if (!depart || ouvert) return;
      const largeur = paquet.getBoundingClientRect().width;
      const avant = p;
      if (Math.abs(e.clientX - depart.x) > 8) tire = true;
      regler(depart.p + Math.abs(e.clientX - depart.x) / (largeur * 0.8));
      const t = performance.now();
      if (p > avant && t - dernierSon > 70) { sonDechire(Math.min(1, (p - avant) * 12)); dernierSon = t; }
      if (p >= 1) dechirer();
    });
    const lacher = () => {
      if (!depart || ouvert) return;
      depart = null;
      if (p > 0.6) dechirer();
    };
    paquet.addEventListener("pointerup", lacher);
    // Un simple appui, sans glisser, ouvre aussi le paquet.
    paquet.addEventListener("click", () => { if (!tire) autoDechirer(); tire = false; });
    paquet.addEventListener("pointercancel", () => (depart = null));
    paquet.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); autoDechirer(); } });
    function autoDechirer() {
      if (ouvert || calme) return dechirer();
      const t0 = performance.now(), base = p;
      const pas = (t) => {
        if (ouvert) return;
        regler(base + (1 - base) * Math.min(1, (t - t0) / 420));
        if (Math.random() < 0.35) sonDechire(0.5);
        if (p >= 1) dechirer(); else requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    }
    paquet.focus();

    // --- 2. Les cartes, une à une ---
    let k = 0;
    function sortirCartes() {
      if (!scene.isConnected || !$("#pile")) return;
      $("#pile").inert = false;
      $("#consigne").style.opacity = "";
      $("#pile").classList.add("sortie");
      setTimeout(() => $$(".ouv-incline .paquet").forEach((x) => x.remove()), calme ? 0 : 300);
      brancherCarte();
    }
    function carteDuDessus() { return $(`.carte3d[data-k="${k}"]`); }
    function brancherCarte() {
      const el = carteDuDessus();
      if (!el) return;
      el.tabIndex = 0;
      el.classList.add("dessus");
      $("#pile").style.setProperty("--k", k);
      $("#consigne").textContent = "Touche la carte pour la retourner.";
      el.focus({ preventScroll: true });
      const action = () => {
        if (!el.classList.contains("retournee")) return retourner(el);
        ranger(el);
      };
      el.onclick = action;
      el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); action(); } };
    }
    function retourner(el) {
      const t = r.tirees[k];
      const rang = KC.RANG[t.carte.rarete];
      el.classList.add("retournee", `eclat-${t.carte.rarete}`);
      setTimeout(() => {
        rang >= 2 ? sonFin() : sonOk();
        if (rang >= 4) { confettis(); scene.classList.add("rayons"); }
        if (rang >= 3 && navigator.vibrate && S.opt.son) navigator.vibrate(rang >= 4 ? [40, 60, 40] : 40);
      }, calme ? 0 : 260);
      $("#consigne").textContent = `${NOM_RARETE[t.carte.rarete]}${t.nouvelle ? " · nouvelle carte" : ""}. ${k < r.tirees.length - 1 ? "Touche pour la suivante." : "Touche pour voir le tirage."}`;
      $("#revelation").textContent = t.carte.desc;
    }
    function ranger(el) {
      el.classList.remove("dessus");
      $("#revelation").textContent = "";
      scene.classList.remove("rayons");
      el.classList.add("rangee-out");
      el.onclick = null; el.onkeydown = null; el.tabIndex = -1;
      const pt = $("#revelees").children[k];
      pt.className = `vu r-${r.tirees[k].carte.rarete}`;
      k++;
      setTimeout(() => { if (scene.isConnected && $("#pile")) k < r.tirees.length ? brancherCarte() : recap(); }, calme ? 0 : 280);
    }

    // --- 3. Récapitulatif ---
    function recap() {
      const gains = verifierObjectifs();
      if (gains.length) sauver();
      const reste = KC.etat().boosters.length;
      app.innerHTML = `<div class="ouverture recap b-${pal}">
        <header class="ouv-haut"><p>${esc(titreBooster(r.booster))}</p></header>
        <div class="ouv-tirage"><div class="ouverture-cartes n${r.tirees.length}">${r.tirees.map((t) => carteHtml(t.carte, { mini: true, nouvelle: t.nouvelle })).join("")}</div>
        ${gainsHtml(gains)}</div>
        <footer class="ouv-bas"><div class="rangee"><button class="btn second" id="vers-album">Voir ma collection</button>${reste ? `<button class="btn" id="booster-suivant">Booster suivant (${reste})</button>` : ""}</div></footer>
      </div>`;
      $$(".ouverture-cartes .carte-col").forEach((c) => mouvement(c));
      chargerPortraits();
      $("#vers-album").onclick = () => { colAlbum = r.booster.col; document.body.classList.remove("en-jeu"); if (location.hash === "#/collection") { rendre(); sortir(); window.scrollTo(0, 0); } else location.hash = "#/collection"; };
      const s = $("#booster-suivant");
      if (s) { s.onclick = () => ouvrirBooster(0); s.focus(); }
      $$(".ouverture [data-carte]").forEach((x) => (x.onclick = () => zoomCarte(x.dataset.carte)));
    }
  }


  charger();
  appliquerTheme();
  // Les progrès déjà faits avant l'arrivée des cartes rapportent leurs boosters.
  const gainsDepart = verifierObjectifs();
  if (gainsDepart.length) sauver();
  rendre();
  if (gainsDepart.length) setTimeout(() => toast(`${pluriel(gainsDepart.length, "booster")} gagné${gainsDepart.length > 1 ? "s" : ""} grâce à tes progrès !`), 400);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    // Dès qu'une nouvelle version est installée, on recharge une fois pour l'afficher tout de suite.
    const avaitVersion = !!navigator.serviceWorker.controller;
    let recharge = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!avaitVersion || recharge || document.body.classList.contains("en-jeu")) return;
      recharge = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js").then((reg) => {
      // Vérifie les mises à jour à chaque retour dans l'appli (elle reste souvent ouverte en arrière-plan).
      document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
    }).catch(() => {});
  }
})();
