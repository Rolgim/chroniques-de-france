# Chroniques de France

Une application web pour apprendre l'histoire de France en jouant, de la Préhistoire à nos jours.
Un bouton en haut de l'accueil (ou dans le profil) bascule vers **l'histoire du monde**, avec sa propre progression.
Elle s'installe sur Android (ou sur ordinateur) comme une application et fonctionne hors ligne.

## Contenu

- **21 chapitres** : Préhistoire, Gaule, Mérovingiens, Carolingiens, Capétiens, guerre de Cent Ans, Renaissance,
  guerres de Religion, Grand Siècle, Lumières, Révolution, Empire, monarchies du XIXe siècle, Second Empire,
  IIIe République, Grande Guerre, entre-deux-guerres, Seconde Guerre mondiale, IVe République, Ve République, de 1981 à nos jours.
- Pour chaque chapitre : une leçon en cinq parties, les dates clés, les personnages, des anecdotes « Le saviez-vous ? »,
  les citations et mots-clés de l'époque, ce qui se passe au même moment dans le monde, et une épreuve notée sur trois étoiles.
- Environ 470 dates, 210 personnages, 290 QCM, 170 vrai ou faux, 70 citations, 120 mots de lexique
  et 140 événements de l'histoire mondiale reliés à la France, plus des questions générées automatiquement.
- **France et monde** : une frise en deux colonnes (France à gauche, monde à droite) ; chaque événement mondial
  explique son lien avec l'histoire de France.
- **Jeux** : épreuve de chapitre, chronologie, devine l'année, survie, rois et présidents, qui suis-je ?, qui a dit ?,
  le mot juste, avant ou après (France et monde), cartes mémoire en répétition espacée, défi du jour, et « Mes erreurs »
  qui fait rejouer les questions ratées.
- **Cartes** : un fond de carte de la France (Natural Earth, domaine public), environ 125 lieux historiques
  par chapitre et le jeu « Où ça s'est passé ? », où l'on touche la carte à l'endroit d'une bataille ou d'une ville.
- **Légende ou histoire ?** : les faits légendaires ou débattus portent un repère, les citations douteuses sont signalées,
  chaque chapitre dit « d'où vient ce qu'on sait » et propose des documents d'époque (22 extraits avec question).
- **Légendes de France** : Ambigat, la Tarasque, saint Denis, Pharamond, la Sainte Ampoule, la ville d'Ys, Mélusine,
  la Bête du Gévaudan, les faux Louis XVII… toujours repérées comme légendes, avec ce qu'on sait vraiment,
  leurs lieux sur la carte, un fil rouge et le jeu « Légende ou histoire ? ».
- **Fils rouges** : huit parcours thématiques qui traversent les époques (femmes, sciences, Église et État,
  langue française, colonies et outre-mer, Paris, immigration, légendes).
- **Images** : une illustration par chapitre, 130 tableaux et miniatures pour les grandes dates (batailles, traités, révolutions)
  et le portrait d'environ 110 personnages (œuvres d'art, gisants, sceaux,
  monnaies), tirés de Wikimedia Commons avec leur auteur et leur licence. Seuls les personnages morts avant l'invention
  de la photographie sont illustrés. Les images sont chargées à l'ouverture d'une page, puis gardées pour le hors-ligne ;
  on peut les désactiver dans le profil.
- **Histoire du monde** : un second parcours complet de 19 chapitres, des origines de l'humanité à nos jours
  (Mésopotamie et Égypte, Grecs et Perses, grands empires, islam, Byzance, Chine des Tang aux Mongols, empires africains
  et précolombiens, grandes découvertes, Ottomans et Moghols, Lumières, révolutions atlantiques, industrie, impérialisme,
  guerres mondiales, guerre froide, monde actuel). Environ 320 dates, 120 personnages, 150 QCM, 95 vrai ou faux,
  110 lieux sur une carte du monde, 66 mots de lexique, 30 citations, 12 documents, 6 fils rouges et 18 récits
  « légende ou histoire ? ». La frise croisée y montre le monde à gauche et la France à droite, et près de 80 grands événements français y expliquent leur lien avec le reste du monde. Tous les jeux fonctionnent
  dans les deux histoires.
- **Vivre à cette époque** : dans chacun des 40 chapitres, trois volets sur la vie des gens ordinaires (gagner sa vie,
  croire, le pouvoir au quotidien), avec leurs questions et un fil rouge « La vie des gens » dans chaque histoire.
- **Pour aller plus loin** : 145 livres conseillés, 3 à 5 par chapitre (romans, récits, BD, textes d'époque, livres d'histoire).
- **Trois styles** (profil, « Style de l'appli ») : jeu de cartes, galerie de nuit, cabinet de gravures. La structure des pages est la
  même ; tout est dans `css/style.css`, sous `[data-style=…]`.
- **Défi entre amis** : on joue dix questions (toutes époques, une époque, un chapitre ou un thème), puis on envoie un
  lien. L'ami reçoit les mêmes questions et les réponses se comparent une à une. Tout est dans le lien : pas de serveur.
- **Duel de cartes** : cinq personnages contre ceux de l'ordinateur, trois niveaux, équipe limitée à 15 points.
- **Cartes dorées** : trois exemplaires d'une même carte se fondent en une version dorée, plus forte en duel.
- **Cartes à collectionner** : près de 3 000 cartes des deux histoires (de 50 à 90 par chapitre), en quatre
  sortes (personnages, dont tous les rois de France ; événements ; lieux sur une mini-carte ; œuvres et trésors) et cinq raretés (commune, peu commune, rare, épique, légendaire).
  L'époque donne la couleur et le motif de la carte, la rareté la matière du cadre (papier, encre, argent, nacre, or) ; sans
  image, une gravure guillochée est dessinée en SVG. En grand, la carte s'incline sous le doigt et se retourne. Valeurs des personnages et
  raretés des événements et des lieux majeurs fixées à la main dans `js/cartes-valeurs.js`. Rois, œuvres et portraits peints (jamais de photographies) sont dans `js/cartes-plus.js`, la deuxième série dans `js/cartes-suite.js` ; une image
  « Fichier:… » y désigne une œuvre précise de Wikimedia Commons. Les cartes viennent de
  boosters (bronze, argent, or, légendaire) gagnés en remplissant plus de 160 objectifs par histoire : lire chaque leçon,
  étoiles à l'épreuve, 80 % dans 3 jeux d'un chapitre, compléter l'album d'un chapitre, médailles bronze, argent et or
  dans chaque jeu, ères, séries de jours, badges… et un booster par défi du jour. Code : `js/cartes.js`.
- **Thèmes** : 32 fils rouges (18 pour la France, 14 pour le monde) rangés en quatre familles (sciences, arts, religions, société),
  avec images, chronologie et quiz ; 80 % au quiz donne un booster argent. Ajouts dans `js/data/21-themes.js`.
- **Images agrandissables** : chaque image s'ouvre en grand au toucher, avec sa légende (titre de l'œuvre) et son crédit.
- **Progression** : points d'expérience, 16 rangs (de Serf à Légende), série quotidienne, 33 badges.
## Lancer en local

Aucune installation ni compilation : ce sont des fichiers statiques.

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

Ouvrir directement `index.html` fonctionne aussi, mais sans le mode hors ligne ni l'installation.

## Publier sur GitHub Pages

1. Créer un dépôt sur GitHub et y pousser ce dossier :
   ```bash
   git init -b main
   git add .
   git commit -m "Chroniques de France"
   git remote add origin https://github.com/<utilisateur>/<depot>.git
   git push -u origin main
   ```
2. Sur GitHub : **Settings → Pages → Build and deployment**, choisir **Deploy from a branch**, branche `main`, dossier `/ (root)`.
3. Après une minute, le site est en ligne sur `https://<utilisateur>.github.io/<depot>/`.

Tous les chemins sont relatifs : l'application fonctionne telle quelle dans un sous-dossier.

## Installer sur Android

Ouvrir l'adresse du site dans Chrome, puis **menu ⋮ → Installer l'application** (ou le bouton
« Installer l'application » affiché sur l'accueil). L'icône apparaît sur l'écran d'accueil et l'application
s'ouvre en plein écran, même sans connexion.

Pour obtenir un vrai fichier APK ou publier sur le Play Store, le site en ligne peut être empaqueté
avec [PWABuilder](https://www.pwabuilder.com/) sans modifier le code.

## Mettre à jour

Après toute modification, incrémenter `VERSION` dans `sw.js` (par exemple `chroniques-v2`) : les appareils
déjà installés téléchargeront la nouvelle version au lancement suivant.

## Ajouter ou corriger du contenu

Tout le contenu est dans `js/data/`. Le format est décrit en tête de `js/data/00-core.js` :

```js
ev:   [année, "Titre", "Description", "a"]   // "a" = date approximative (facultatif)
pers: ["Nom", "dates", "rôle", "biographie", ["indice difficile", "indice moyen", "indice facile"]]
qcm:  ["Question", "Bonne réponse", ["Fausse 1", "Fausse 2", "Fausse 3"], "Explication"]
vf:   ["Affirmation", true, "Explication"]
```

Dans le texte des leçons, `*mot*` met un terme en valeur. L'affichage trie les dates par année.

Pour ajouter du contenu à un chapitre existant, utiliser `HDF.enrichir("id-du-chapitre", { ev: [...], qcm: [...] })`
(voir `js/data/05-plus-origines.js`). Les éléments sont ajoutés **en fin de liste** : les cartes mémoire déjà révisées
reposent sur la position des éléments et ne doivent pas être décalées.

Bases transversales :

```js
citations: [texte, auteur, année, contexte, idChapitre]          // js/data/09-citations.js
lexique:   [terme, définition, idChapitre]                         // js/data/10-lexique.js
monde:     [année, titre, région, description, lien avec la France, idChapitre, "a"?]  // js/data/11-monde.js
lieux:     [nom, latitude, longitude, année, description, idChapitre, "l"?]       // js/data/13-lieux.js
documents: [titre, année, source, extrait, question, bonne, [3 fausses], explication, idChapitre]  // js/data/14-documents.js
themes:    [{ id, titre, intro, etapes: [[année, titre, texte, idChapitre, "a"?]] }] // js/data/15-fils-rouges.js
```

Fiabilité : le 4e élément d'un événement accepte `"a"` (approximatif), `"l"` (légende) et `"d"` (débattu),
combinables (`"al"`). `HDF.marquer(id, "ev" | "pers", titre, repère)` ajoute un repère à un élément existant.
Les images (`js/data/18-images.js`) associent un personnage ou un chapitre au titre d'un article de Wikipédia en français :
l'appli affiche l'image principale de l'article, avec le crédit fourni par Wikimedia Commons.

Le fond de carte (`js/data/12-fond-carte.js`) est généré à partir du paquet npm `world-atlas` : ne pas le modifier à la main.

### Ajouter une histoire (un autre pays…)

Chaque histoire est une *collection* créée par `creerCollection({...})` (voir `js/data/00-core.js` pour la France et
`js/data/monde/00-collection.js` pour le monde) : nom, clé de sauvegarde, ères et badges, seuil de distance des cartes.
Ses fichiers remplissent ensuite `periodes` (avec `add`), `lieux`, `lexique`, `citations`, `documents`, `themes`, `recits`,
`wiki` et `carte`. Il suffit d'ajouter les fichiers dans `index.html` et `sw.js` : le sélecteur apparaît tout seul.

## Structure

```
index.html              page unique
css/style.css           styles, thèmes clair et sombre
fonts/                  polices Spectral et Instrument Sans (licence OFL), embarquées pour le hors-ligne
js/app.js               navigation, jeux, progression
js/data/*.js            histoire de France
js/data/monde/*.js      histoire du monde
sw.js                   cache hors ligne
manifest.webmanifest    déclaration de l'application installable
icons/                  icônes
```

La barre du bas compte six onglets : Accueil, Parcours, Jeux, Frise (où figure aussi l'histoire croisée
France et monde), Profil et Collection. L'interface n'utilise aucun emoji : tous les pictogrammes sont
dessinés en SVG (table `TRACES` de `js/app.js`).

La progression est enregistrée dans le navigateur de l'appareil (`localStorage`) ; l'onglet Profil permet
de l'exporter et de l'importer.
