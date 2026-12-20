/* Fils rouges : parcours thématiques qui traversent les chapitres.
   { id, titre, intro, etapes: [année, titre, texte, id du chapitre, "a" si approximatif] } */
HDF.themes = [
  {
    id: "femmes", titre: "Les femmes dans l'histoire",
    intro: "Reines, saintes, écrivaines, ouvrières, militantes : la place des femmes et la conquête lente de l'égalité des droits.",
    etapes: [
      [451, "Geneviève et Attila", "Une jeune femme convainc les Parisiens de ne pas fuir devant les Huns.", "gaule"],
      [1152, "Aliénor d'Aquitaine", "Reine de France puis d'Angleterre, elle est l'une des personnes les plus puissantes de son temps.", "capetiens"],
      [1405, "La Cité des dames", "Christine de Pizan, première femme à vivre de sa plume, défend la dignité des femmes.", "centans"],
      [1429, "Jeanne d'Arc", "Une jeune paysanne prend la tête d'une armée et fait sacrer le roi.", "centans"],
      [1791, "Déclaration des droits de la femme", "Olympe de Gouges réclame l'égalité ; elle est guillotinée en 1793.", "revolution"],
      [1804, "Le Code civil", "La femme mariée doit obéissance à son mari et ne peut gérer ses biens.", "empire"],
      [1880, "Lycées de jeunes filles", "La loi Camille Sée ouvre l'enseignement secondaire public aux filles.", "troisieme"],
      [1903, "Marie Curie", "Première femme prix Nobel ; elle en recevra un second en 1911.", "troisieme"],
      [1916, "Les munitionnettes", "Les femmes remplacent les hommes dans les usines de guerre.", "grandeguerre"],
      [1936, "Trois femmes au gouvernement", "Sous le Front populaire, alors qu'elles ne votent pas encore.", "entredeuxguerres"],
      [1944, "Le droit de vote", "Les Françaises deviennent électrices ; elles votent pour la première fois en 1945.", "secondeguerre"],
      [1965, "Le compte en banque", "Une femme mariée peut ouvrir un compte et travailler sans l'accord de son mari.", "cinquieme"],
      [1975, "La loi Veil", "L'interruption volontaire de grossesse est légalisée.", "cinquieme"],
      [2000, "La parité", "Autant de candidates que de candidats à de nombreuses élections.", "aujourdhui"],
      [2024, "L'IVG dans la Constitution", "La liberté de recourir à l'avortement est inscrite dans la Constitution.", "aujourdhui"]
    ]
  },
  {
    id: "sciences", titre: "Sciences et inventions",
    intro: "Des savants, des ingénieurs et des inventions françaises qui ont changé la vie quotidienne… et parfois le monde.",
    etapes: [
      [-400000, "Le feu", "À Terra Amata, des foyers montrent que le feu est maîtrisé.", "prehistoire", "a"],
      [1257, "La Sorbonne", "Un collège pour étudiants pauvres qui donnera son nom à l'université de Paris.", "capetiens"],
      [1470, "La première imprimerie", "Des imprimeurs allemands installent une presse à la Sorbonne.", "renaissance"],
      [1637, "Descartes", "Le Discours de la méthode fonde une nouvelle manière de raisonner.", "grandsiecle"],
      [1666, "L'Académie des sciences", "Colbert réunit les savants au service du roi.", "grandsiecle"],
      [1783, "La montgolfière", "Les frères Montgolfier font voler le premier ballon ; des hommes s'envolent la même année.", "lumieres"],
      [1795, "Le système métrique", "Mètre et kilogramme remplacent les mesures locales.", "revolution"],
      [1822, "Les hiéroglyphes", "Champollion perce le secret de l'écriture égyptienne.", "monarchies"],
      [1839, "La photographie", "Le daguerréotype, issu des travaux de Niépce, est offert au monde.", "monarchies"],
      [1885, "Le vaccin contre la rage", "Louis Pasteur sauve le jeune Joseph Meister.", "troisieme"],
      [1895, "Le cinéma", "Les frères Lumière organisent la première projection publique payante.", "troisieme"],
      [1898, "Le radium", "Marie et Pierre Curie découvrent le polonium et le radium.", "troisieme"],
      [1969, "Concorde", "L'avion supersonique franco-britannique décolle de Toulouse.", "cinquieme"],
      [1981, "Le TGV", "La ligne Paris-Lyon met les deux villes à deux heures quarante.", "aujourdhui"]
    ]
  },
  {
    id: "eglise", titre: "L'Église et l'État",
    intro: "Du baptême de Clovis à la loi de 1905 : comment le pouvoir politique et la religion se sont unis, affrontés puis séparés.",
    etapes: [
      [496, "Le baptême de Clovis", "Le roi franc s'allie à l'Église et aux évêques gallo-romains.", "merovingiens", "a"],
      [751, "Le sacre de Pépin", "L'huile sainte fait du roi l'élu de Dieu.", "carolingiens"],
      [1095, "La croisade", "Le pape mobilise les chevaliers du royaume.", "capetiens"],
      [1209, "La croisade des Albigeois", "L'Église et le roi écrasent les cathares du Midi.", "capetiens"],
      [1303, "L'attentat d'Anagni", "Philippe le Bel humilie le pape Boniface VIII ; la papauté s'installe bientôt à Avignon.", "capetiens"],
      [1516, "Le concordat de Bologne", "Le roi nomme les évêques : l'Église de France dépend de lui.", "renaissance"],
      [1572, "La Saint-Barthélemy", "Le massacre des protestants montre la violence des guerres de Religion.", "religion"],
      [1598, "L'édit de Nantes", "Deux religions coexistent dans le royaume.", "religion"],
      [1685, "La révocation", "Louis XIV interdit le protestantisme : « une foi, une loi, un roi ».", "grandsiecle"],
      [1790, "La Constitution civile du clergé", "Les prêtres deviennent des fonctionnaires élus ; le clergé se déchire.", "revolution"],
      [1801, "Le Concordat", "Bonaparte réconcilie la France avec le pape et rémunère les cultes.", "empire"],
      [1882, "L'école laïque", "L'instruction religieuse quitte les programmes de l'école publique.", "troisieme"],
      [1905, "La séparation", "La République ne reconnaît ni ne salarie plus aucun culte.", "troisieme"]
    ]
  },
  {
    id: "langue", titre: "La langue française",
    intro: "Comment le latin des Gaulois romanisés est devenu le français, puis la langue de l'État, de l'école et de la République.",
    etapes: [
      [212, "Le latin s'impose", "Devenus citoyens romains, les Gaulois abandonnent peu à peu leur langue.", "gaule", "a"],
      [842, "Les serments de Strasbourg", "Le premier texte connu en langue romane, ancêtre du français.", "carolingiens"],
      [1100, "La Chanson de Roland", "Le premier grand chef-d'œuvre de la littérature française.", "capetiens", "a"],
      [1539, "Villers-Cotterêts", "Le français devient la langue des actes de justice.", "renaissance"],
      [1549, "La Pléiade", "Du Bellay veut faire du français une langue aussi belle que le latin.", "renaissance"],
      [1635, "L'Académie française", "Richelieu crée une institution chargée de fixer la langue.", "grandsiecle"],
      [1694, "Le premier dictionnaire de l'Académie", "Il fixe l'orthographe et le bon usage.", "grandsiecle"],
      [1794, "Le rapport de l'abbé Grégoire", "Il veut « anéantir les patois » : la plupart des Français ne parlent pas encore la langue nationale.", "revolution"],
      [1882, "L'école de Jules Ferry", "L'école gratuite et obligatoire fait du français la langue de tous les enfants.", "troisieme"],
      [1992, "La langue de la République", "La Constitution précise que « la langue de la République est le français ».", "aujourdhui"]
    ]
  },
  {
    id: "colonies", titre: "Colonies et outre-mer",
    intro: "Du Canada à l'Algérie, de l'esclavage aux indépendances : l'histoire de l'empire colonial et de ce qu'il en reste.",
    etapes: [
      [1534, "Jacques Cartier", "Il explore le Saint-Laurent et prend possession du Canada au nom du roi.", "renaissance"],
      [1608, "Québec", "Champlain fonde la capitale de la Nouvelle-France.", "religion"],
      [1635, "Les Antilles", "La France s'installe en Martinique et en Guadeloupe ; les plantations reposent sur l'esclavage.", "grandsiecle"],
      [1685, "Le Code noir", "Une ordonnance royale encadre l'esclavage dans les colonies.", "grandsiecle"],
      [1763, "Le traité de Paris", "La France perd le Canada et l'Inde au profit de la Grande-Bretagne.", "lumieres"],
      [1794, "Première abolition", "La Convention abolit l'esclavage après la révolte de Saint-Domingue.", "revolution"],
      [1802, "Rétablissement", "Bonaparte rétablit l'esclavage ; Haïti devient indépendante en 1804.", "empire"],
      [1830, "La prise d'Alger", "Début de la conquête de l'Algérie.", "monarchies"],
      [1848, "Abolition définitive", "Victor Schœlcher fait abolir l'esclavage dans les colonies.", "secondempire"],
      [1885, "Ferry contre Clemenceau", "Grand débat à la Chambre sur la « mission civilisatrice ».", "troisieme"],
      [1931, "L'Exposition coloniale", "L'apogée de l'empire, célébré à Vincennes.", "entredeuxguerres"],
      [1946, "Les départements d'outre-mer", "Guadeloupe, Martinique, Guyane et La Réunion deviennent des départements.", "quatrieme"],
      [1954, "Diên Biên Phu et la Toussaint rouge", "Fin de la guerre d'Indochine, début de la guerre d'Algérie.", "quatrieme"],
      [1960, "Les indépendances africaines", "Quatorze territoires d'Afrique sous administration française deviennent indépendants.", "cinquieme"],
      [1962, "L'indépendance de l'Algérie", "Les accords d'Évian mettent fin à huit ans de guerre.", "cinquieme"],
      [2001, "La loi Taubira", "La traite et l'esclavage sont reconnus comme crimes contre l'humanité.", "aujourdhui"]
    ]
  },
  {
    id: "paris", titre: "Paris, la capitale",
    intro: "D'une île de la Seine à une métropole mondiale : comment Paris est devenue le cœur politique du pays.",
    etapes: [
      [-52, "Lutèce", "La cité des Parisii, sur l'île de la Cité, est prise par les Romains.", "gaule"],
      [508, "Capitale de Clovis", "Le roi franc fait de Paris le siège de son pouvoir.", "merovingiens", "a"],
      [885, "Le siège des Vikings", "Le comte Eudes défend la ville pendant près d'un an.", "carolingiens"],
      [1190, "L'enceinte de Philippe Auguste", "Le roi entoure Paris d'une muraille et bâtit le Louvre.", "capetiens"],
      [1358, "Étienne Marcel", "Le prévôt des marchands tente de contrôler le pouvoir royal.", "centans"],
      [1572, "La Saint-Barthélemy", "Le massacre commence au cœur de Paris.", "religion"],
      [1682, "Le départ pour Versailles", "Louis XIV installe la cour hors de Paris, qu'il juge dangereuse depuis la Fronde.", "grandsiecle"],
      [1789, "La prise de la Bastille", "Le peuple de Paris entre dans la Révolution.", "revolution"],
      [1853, "Haussmann", "Boulevards, égouts, parcs : la ville est transformée en vingt ans.", "secondempire"],
      [1871, "La Commune", "Paris se soulève et se gouverne elle-même pendant deux mois.", "troisieme"],
      [1900, "Le métro", "Première ligne ouverte pendant l'Exposition universelle.", "troisieme"],
      [1944, "La Libération", "Le 25 août, la 2e DB et la Résistance libèrent la capitale.", "secondeguerre"],
      [1977, "Le premier maire élu", "Paris retrouve un maire, élu pour la première fois depuis 1871.", "cinquieme"],
      [2024, "Les Jeux olympiques", "Paris accueille les Jeux pour la troisième fois, cent ans après 1924.", "aujourdhui"]
    ]
  },
  {
    id: "immigration", titre: "Immigration et peuplement",
    intro: "Celtes, Romains, Francs, puis Belges, Italiens, Polonais, Espagnols, Maghrébins… La France s'est faite avec des arrivées successives.",
    etapes: [
      [-5800, "Les premiers agriculteurs", "Venus du Proche-Orient par la Méditerranée et le Danube.", "prehistoire", "a"],
      [-600, "Les Grecs de Massalia", "Des colons grecs fondent Marseille.", "gaule", "a"],
      [481, "Les Francs", "Un peuple germanique installé en Gaule donne son nom au pays.", "merovingiens"],
      [911, "Les Normands", "Des Vikings s'installent sur la basse Seine.", "carolingiens"],
      [1685, "Le départ des huguenots", "Environ 200 000 protestants fuient la France après la révocation.", "grandsiecle"],
      [1893, "Aigues-Mortes", "Des ouvriers italiens des salins sont massacrés par une foule xénophobe.", "troisieme"],
      [1919, "Les Polonais", "Une convention avec la Pologne organise la venue de mineurs et d'ouvriers agricoles.", "entredeuxguerres"],
      [1939, "La Retraite espagnole", "Près d'un demi-million de républicains espagnols passent les Pyrénées.", "secondeguerre"],
      [1962, "Les rapatriés d'Algérie", "Environ 800 000 pieds-noirs et des dizaines de milliers de harkis arrivent en métropole.", "cinquieme", "a"],
      [1974, "La fin de l'immigration de travail", "Avec la crise, le gouvernement suspend le recrutement de travailleurs étrangers.", "cinquieme"],
      [1976, "Le regroupement familial", "Les familles des travailleurs immigrés peuvent les rejoindre.", "cinquieme"],
      [1983, "La Marche pour l'égalité", "Des jeunes issus de l'immigration réclament l'égalité des droits.", "aujourdhui"]
    ]
  }
];
