/* Histoire mondiale, pour relier la France au reste du monde.
   [année, titre, région, description, lien avec la France, id du chapitre, "a" si approximatif]
   Régions : Europe, Moyen-Orient, Afrique, Asie, Amériques, Océanie, Monde. */
HDF.monde = [
  // Préhistoire
  [-3000000, "Lucy et les australopithèques", "Afrique", "En Éthiopie vivent des hominidés qui marchent debout ; Lucy (3,2 millions d'années) est découverte en 1974.", "L'humanité naît en Afrique : les premiers habitants du territoire français viennent de là, par vagues successives.", "prehistoire", "a"],
  [-300000, "Apparition d'Homo sapiens", "Afrique", "Les plus anciens fossiles de notre espèce sont trouvés au Maroc, à Djebel Irhoud.", "Sapiens n'arrive en France que vers 40 000 av. J.-C., où il rencontre Néandertal.", "prehistoire", "a"],
  [-9500, "Naissance de l'agriculture au Proche-Orient", "Moyen-Orient", "Dans le Croissant fertile, on cultive le blé et l'orge et l'on domestique chèvres et moutons.", "Il faudra près de 4 000 ans pour que l'agriculture atteigne le territoire français.", "prehistoire", "a"],
  [-3300, "Invention de l'écriture en Mésopotamie", "Moyen-Orient", "À Uruk, des scribes notent comptes et récits sur des tablettes d'argile : c'est la fin de la Préhistoire là-bas.", "Sur le territoire français, la Préhistoire dure encore près de 2 700 ans : l'écriture n'arrive qu'avec les Grecs de Marseille.", "prehistoire", "a"],
  [-2560, "Grande pyramide de Khéops", "Afrique", "En Égypte, le pharaon Khéops fait bâtir le plus grand tombeau de l'Antiquité.", "À la même époque, en Bretagne, on dresse encore des menhirs ; le cairn de Barnenez est même deux mille ans plus ancien.", "prehistoire", "a"],
  [-2600, "Stonehenge", "Europe", "En Angleterre, un grand cercle de pierres dressées est édifié en plusieurs étapes.", "Il appartient à la même culture mégalithique atlantique que Carnac.", "prehistoire", "a"],
  [-1200, "Effondrement de l'âge du bronze en Méditerranée", "Moyen-Orient", "Royaumes mycéniens, Hittites et cités du Levant s'effondrent en quelques décennies.", "Les réseaux du commerce de l'étain et du cuivre, qui atteignaient la Gaule, sont bouleversés.", "prehistoire", "a"],

  // Gaule
  [-776, "Premiers Jeux olympiques", "Europe", "Selon la tradition, les Grecs organisent les premiers Jeux à Olympie.", "Pierre de Coubertin, un Français, les fera renaître en 1896.", "gaule", "a"],
  [-509, "Naissance de la République romaine", "Europe", "Les Romains chassent leur dernier roi et se gouvernent par des magistrats élus.", "Rome républicaine conquerra la Gaule ; ses institutions inspireront les révolutionnaires de 1789.", "gaule", "a"],
  [-480, "Bataille de Salamine", "Europe", "Les Grecs repoussent l'invasion perse.", "Les Grecs de Massalia (Marseille) appartiennent à ce même monde grec.", "gaule"],
  [-221, "Unification de la Chine", "Asie", "Qin Shi Huang devient le premier empereur de Chine ; il est enterré avec une armée de terre cuite.", "Pendant ce temps, la Gaule est encore divisée en dizaines de peuples indépendants.", "gaule"],
  [-218, "Hannibal traverse les Alpes", "Europe", "Le général carthaginois passe par la Gaule avec ses éléphants pour attaquer Rome.", "Il franchit le Rhône et traverse le sud de la Gaule, où certains peuples l'aident.", "gaule"],
  [-44, "Assassinat de Jules César", "Europe", "Le conquérant de la Gaule est poignardé au Sénat aux ides de mars.", "Six ans plus tôt, il achevait la conquête de la Gaule, dont le butin finança son ascension.", "gaule"],
  [-27, "Auguste, premier empereur romain", "Europe", "Octave reçoit le titre d'Auguste : l'Empire commence.", "Il organise la Gaule en provinces et fait de Lyon la capitale des Gaules.", "gaule"],
  [30, "Mort de Jésus à Jérusalem", "Moyen-Orient", "Le prédicateur juif est crucifié sous Ponce Pilate ; ses disciples fondent le christianisme.", "Le christianisme atteint la Gaule au IIe siècle : martyrs de Lyon en 177.", "gaule", "a"],
  [79, "Éruption du Vésuve", "Europe", "Pompéi et Herculanum sont ensevelies sous les cendres.", "Les villes gallo-romaines ressemblaient à Pompéi : forum, thermes, maisons à atrium.", "gaule"],
  [395, "Partage de l'Empire romain", "Europe", "À la mort de Théodose, l'Empire est divisé entre Orient et Occident.", "La Gaule appartient à l'Occident, qui s'effondre en 476 ; l'Orient survit jusqu'en 1453.", "gaule"],
  [410, "Sac de Rome par les Wisigoths", "Europe", "Pour la première fois depuis huit siècles, Rome est prise par des ennemis.", "Ces mêmes Wisigoths s'installent ensuite en Aquitaine, autour de Toulouse.", "gaule"],

  // Mérovingiens
  [527, "Règne de Justinien à Constantinople", "Europe", "L'empereur d'Orient reconquiert l'Italie et fait bâtir Sainte-Sophie.", "Les rois francs restent en contact avec Constantinople, dont ils reçoivent titres et cadeaux.", "merovingiens"],
  [570, "Naissance de Mahomet", "Moyen-Orient", "Le prophète de l'islam naît à La Mecque.", "Moins de deux siècles plus tard, des armées musulmanes atteignent Poitiers.", "merovingiens", "a"],
  [622, "L'Hégire", "Moyen-Orient", "Mahomet quitte La Mecque pour Médine : début du calendrier musulman.", "Le royaume franc de Dagobert est alors à son apogée.", "merovingiens"],
  [711, "Conquête de l'Espagne wisigothique", "Europe", "Tariq ibn Ziyad franchit le détroit de Gibraltar ; l'Espagne devient al-Andalus.", "Les armées musulmanes franchissent ensuite les Pyrénées : Narbonne tombe en 719.", "merovingiens"],
  [618, "Dynastie Tang en Chine", "Asie", "Une dynastie brillante ouvre la route de la soie et fait de Chang'an la plus grande ville du monde.", "Paris compte alors quelques milliers d'habitants seulement.", "merovingiens"],
  [732, "Califat omeyyade à son apogée", "Moyen-Orient", "De l'Indus à l'Espagne, le califat de Damas est le plus vaste empire de son temps.", "La bataille de Poitiers marque l'extrême limite de son avancée vers le nord.", "merovingiens"],

  // Carolingiens
  [762, "Fondation de Bagdad", "Moyen-Orient", "Les califes abbassides font de Bagdad une capitale de la science et des arts.", "Le calife Haroun al-Rachid échange des ambassades avec Charlemagne et lui offre un éléphant.", "carolingiens"],
  [793, "Pillage du monastère de Lindisfarne", "Europe", "Ce raid en Angleterre ouvre l'ère des Vikings.", "Les Vikings frappent la Francie quelques décennies plus tard et finissent par fonder la Normandie.", "carolingiens"],
  [800, "Empire du Ghana", "Afrique", "En Afrique de l'Ouest, le royaume du Ghana s'enrichit du commerce de l'or à travers le Sahara.", "Cet or circule jusqu'aux marchés méditerranéens que fréquentent les marchands francs.", "carolingiens", "a"],
  [862, "Naissance de la Rus' de Kiev", "Europe", "Des Vikings varègues fondent un État autour de Novgorod puis de Kiev.", "Les mêmes peuples scandinaves pillent alors Paris par la Seine.", "carolingiens", "a"],
  [962, "Otton Ier couronné empereur", "Europe", "Le roi de Germanie restaure l'Empire : c'est la naissance du Saint-Empire romain germanique.", "La Francie occidentale et la Germanie, héritières du traité de Verdun, suivent désormais des chemins séparés.", "carolingiens"],
  [960, "Dynastie Song en Chine", "Asie", "La Chine invente l'imprimerie à caractères mobiles, la boussole et le papier-monnaie.", "Ces inventions n'atteindront la France que des siècles plus tard.", "carolingiens"],

  // Capétiens
  [1000, "Les Vikings atteignent l'Amérique", "Amériques", "Leif Erikson aborde le Vinland, sur la côte de Terre-Neuve.", "Près de cinq siècles avant Colomb ; les Normands de France sont les cousins de ces navigateurs.", "capetiens", "a"],
  [1054, "Schisme entre Rome et Constantinople", "Europe", "Les Églises d'Occident et d'Orient se séparent : catholiques et orthodoxes.", "La France reste dans l'Église romaine, dont elle se dira la « fille aînée ».", "capetiens"],
  [1076, "Querelle des Investitures", "Europe", "Le pape Grégoire VII et l'empereur Henri IV s'affrontent sur la nomination des évêques.", "La papauté sort renforcée : c'est un pape qui lancera la croisade en France, à Clermont.", "capetiens"],
  [1187, "Saladin reprend Jérusalem", "Moyen-Orient", "Le sultan d'Égypte et de Syrie bat les croisés à Hattin.", "Philippe Auguste et Richard Cœur de Lion partent pour la troisième croisade en 1190.", "capetiens"],
  [1206, "Gengis Khan unifie les Mongols", "Asie", "Il fonde le plus vaste empire continental de l'histoire.", "Saint Louis envoie le moine Guillaume de Rubrouck à la cour du Grand Khan en 1253.", "capetiens"],
  [1215, "La Grande Charte en Angleterre", "Europe", "Les barons imposent au roi Jean sans Terre des limites à son pouvoir.", "Jean sans Terre est affaibli par la perte de la Normandie et la défaite de ses alliés à Bouvines, en 1214.", "capetiens"],
  [1271, "Voyage de Marco Polo", "Asie", "Le Vénitien part pour la Chine de Kubilai Khan ; son récit est d'abord écrit en français.", "Le Devisement du monde est dicté à Rustichello de Pise en ancien français.", "capetiens"],
  [1324, "Pèlerinage de Mansa Moussa", "Afrique", "Le souverain du Mali traverse Le Caire avec tant d'or qu'il en fait chuter le cours.", "Sur l'atlas catalan de 1375, connu en France, il est représenté tenant une pépite d'or.", "capetiens"],

  // Cent Ans
  [1347, "La peste noire arrive d'Asie", "Monde", "Partie d'Asie centrale, l'épidémie gagne la Crimée puis les ports de Méditerranée.", "Elle débarque à Marseille fin 1347 et tue au moins un tiers des Français.", "centans"],
  [1368, "Dynastie Ming en Chine", "Asie", "Les Chinois chassent les Mongols ; les Ming bâtissent la Cité interdite.", "Au même moment, Charles V reconquiert son royaume sur les Anglais.", "centans"],
  [1405, "Expéditions de Zheng He", "Asie", "Des flottes chinoises immenses atteignent l'Inde, l'Arabie et l'Afrique de l'Est.", "Les navires français, bien plus petits, ne s'aventurent pas encore au-delà des côtes européennes.", "centans"],
  [1428, "Empire aztèque", "Amériques", "Tenochtitlan s'allie à deux cités voisines et domine le Mexique central.", "L'année suivante, Jeanne d'Arc délivre Orléans.", "centans"],
  [1453, "Prise de Constantinople par les Ottomans", "Europe", "Mehmed II met fin à l'Empire byzantin.", "La même année, la bataille de Castillon met fin à la guerre de Cent Ans : 1453 clôt le Moyen Âge.", "centans"],
  [1450, "Gutenberg et l'imprimerie", "Europe", "À Mayence, Gutenberg met au point l'imprimerie à caractères mobiles.", "La première imprimerie française s'ouvre à la Sorbonne en 1470.", "centans", "a"],

  // Renaissance
  [1492, "Christophe Colomb atteint l'Amérique", "Amériques", "Au service de l'Espagne, il aborde les Antilles.", "François Ier contestera le partage du monde entre Espagne et Portugal et enverra Cartier au Canada.", "renaissance"],
  [1494, "Traité de Tordesillas", "Monde", "Le pape partage les terres à découvrir entre Espagne et Portugal.", "François Ier aurait demandé à voir « la clause du testament d'Adam » qui l'excluait du partage.", "renaissance"],
  [1498, "Vasco de Gama atteint l'Inde", "Asie", "Le Portugais ouvre la route maritime des épices par le cap de Bonne-Espérance.", "La France ne fondera ses comptoirs indiens qu'au XVIIe siècle.", "renaissance"],
  [1517, "Les 95 thèses de Luther", "Europe", "Le moine allemand dénonce la vente des indulgences : début de la Réforme.", "Les idées réformées gagnent vite la France et mènent aux guerres de Religion.", "renaissance"],
  [1519, "Charles Quint élu empereur", "Europe", "Le roi d'Espagne bat François Ier à l'élection impériale.", "La France est désormais encerclée par les possessions des Habsbourg.", "renaissance"],
  [1521, "Chute de Tenochtitlan", "Amériques", "Cortés et ses alliés indigènes détruisent l'Empire aztèque.", "L'or américain enrichit l'Espagne, rivale de la France.", "renaissance"],
  [1536, "Alliance franco-ottomane", "Europe", "François Ier s'allie à Soliman le Magnifique contre Charles Quint.", "Une alliance « impie » qui scandalise l'Europe chrétienne.", "renaissance"],
  [1543, "Copernic place le Soleil au centre", "Europe", "L'astronome polonais publie sa théorie héliocentrique.", "Ses idées circulent dans la France humaniste et nourrissent les débats des savants.", "renaissance"],

  // Religion
  [1555, "Paix d'Augsbourg", "Europe", "Dans l'Empire, chaque prince choisit la religion de ses sujets.", "En France, pas de partage : catholiques et protestants vont s'affronter pendant trente-six ans.", "religion"],
  [1571, "Bataille de Lépante", "Europe", "Une flotte chrétienne bat les Ottomans en Méditerranée.", "La France, alliée des Ottomans, n'y participe pas.", "religion"],
  [1588, "Défaite de l'Invincible Armada", "Europe", "La flotte de Philippe II échoue contre l'Angleterre d'Élisabeth Ire.", "La même année, l'Espagne soutient la Ligue catholique contre Henri III.", "religion"],
  [1600, "Création de la Compagnie anglaise des Indes orientales", "Asie", "Londres fonde une compagnie de commerce qui finira par dominer l'Inde.", "La France crée la sienne bien plus tard, en 1664, sous Colbert.", "religion"],
  [1603, "Shogunat Tokugawa au Japon", "Asie", "Le Japon est unifié et entre dans deux siècles et demi de paix.", "Le Japon se fermera ensuite presque totalement aux Européens.", "religion"],
  [1607, "Fondation de Jamestown", "Amériques", "Première colonie anglaise durable en Amérique du Nord.", "Un an plus tard, Champlain fonde Québec pour la France.", "religion"],

  // Grand Siècle
  [1618, "Début de la guerre de Trente Ans", "Europe", "La Bohême se révolte : la guerre ravage le Saint-Empire jusqu'en 1648.", "Richelieu y engage la France contre les Habsbourg, aux côtés de puissances protestantes.", "grandsiecle"],
  [1620, "Le Mayflower en Amérique", "Amériques", "Des puritains anglais fondent Plymouth, en Nouvelle-Angleterre.", "La Nouvelle-France reste, elle, peu peuplée : quelques milliers de colons seulement.", "grandsiecle"],
  [1632, "Construction du Taj Mahal", "Asie", "L'empereur moghol Shah Jahan fait bâtir un mausolée pour son épouse.", "Le voyageur français Jean-Baptiste Tavernier visite l'Inde moghole et rapporte des diamants à Louis XIV.", "grandsiecle"],
  [1648, "Traités de Westphalie", "Europe", "Fin de la guerre de Trente Ans ; naissance d'un ordre européen fondé sur des États souverains.", "La France gagne une partie de l'Alsace et s'affirme comme première puissance européenne.", "grandsiecle"],
  [1649, "Exécution de Charles Ier d'Angleterre", "Europe", "Le roi est décapité ; l'Angleterre devient une république sous Cromwell.", "La même année, la Fronde menace le jeune Louis XIV, qui n'oubliera jamais cette leçon.", "grandsiecle"],
  [1683, "Siège de Vienne par les Ottomans", "Europe", "Les Ottomans sont repoussés par une armée chrétienne.", "Louis XIV, rival des Habsbourg, refuse d'aider Vienne.", "grandsiecle"],
  [1688, "Glorieuse Révolution anglaise", "Europe", "Le Parlement chasse Jacques II et impose une monarchie limitée.", "Jacques II se réfugie en France ; Guillaume d'Orange devient l'ennemi de Louis XIV.", "grandsiecle"],
  [1703, "Fondation de Saint-Pétersbourg", "Europe", "Pierre le Grand bâtit une capitale ouverte sur l'Europe.", "En 1717, le tsar visite Paris et Versailles pour s'en inspirer.", "grandsiecle"],

  // Lumières
  [1756, "Guerre de Sept Ans", "Monde", "Première guerre véritablement mondiale : Europe, Amérique, Inde.", "La France y perd le Canada et l'Inde au profit de la Grande-Bretagne.", "lumieres"],
  [1769, "Machine à vapeur de James Watt", "Europe", "L'Écossais perfectionne la machine à vapeur : la révolution industrielle commence.", "La France industrialise plus tardivement que la Grande-Bretagne.", "lumieres"],
  [1770, "James Cook en Australie", "Océanie", "Le navigateur britannique explore la côte est de l'Australie.", "La Pérouse partira sur ses traces en 1785, avec des instructions de Louis XVI.", "lumieres"],
  [1776, "Déclaration d'indépendance américaine", "Amériques", "Treize colonies proclament leur indépendance face à la Grande-Bretagne.", "La France les aide à gagner leur guerre, mais s'endette lourdement : la crise financière mène à 1789.", "lumieres"],
  [1783, "Traité de Paris : indépendance des États-Unis", "Amériques", "Londres reconnaît l'indépendance américaine.", "La France prend sa revanche de la guerre de Sept Ans.", "lumieres"],
  [1787, "Constitution des États-Unis", "Amériques", "Les Américains se dotent d'une constitution fondée sur la séparation des pouvoirs.", "Elle s'inspire de Montesquieu et inspirera à son tour les révolutionnaires français.", "lumieres"],

  // Révolution
  [1789, "George Washington premier président", "Amériques", "Le héros de l'indépendance devient le premier président des États-Unis.", "Il prend ses fonctions deux mois avant la prise de la Bastille ; La Fayette lui en enverra la clé.", "revolution"],
  [1791, "Révolte des esclaves de Saint-Domingue", "Amériques", "Dans la plus riche colonie française, les esclaves se soulèvent.", "Elle pousse la Convention à abolir l'esclavage en 1794 ; Haïti deviendra indépendante en 1804.", "revolution"],
  [1792, "Coalition contre la France", "Europe", "L'Autriche et la Prusse entrent en guerre contre la Révolution.", "La guerre radicalise la Révolution et entraîne la chute de la monarchie.", "revolution"],
  [1795, "Troisième partage de la Pologne", "Europe", "La Russie, la Prusse et l'Autriche se partagent ce qui reste de la Pologne.", "Napoléon recréera un duché de Varsovie en 1807.", "revolution"],
  [1798, "Bataille d'Aboukir", "Afrique", "La flotte britannique de Nelson détruit les navires français en Égypte.", "L'armée de Bonaparte se retrouve prisonnière de sa conquête égyptienne.", "revolution"],

  // Empire
  [1804, "Indépendance d'Haïti", "Amériques", "Première république noire, née d'une révolte d'esclaves victorieuse.", "L'armée envoyée par Bonaparte pour rétablir l'ordre colonial y est vaincue.", "empire"],
  [1806, "Fin du Saint-Empire romain germanique", "Europe", "Sous la pression de Napoléon, l'Empire millénaire disparaît.", "Napoléon le remplace par une Confédération du Rhin placée sous sa protection.", "empire"],
  [1810, "Début des indépendances en Amérique latine", "Amériques", "Profitant de l'occupation de l'Espagne par Napoléon, les colonies espagnoles se soulèvent.", "L'invasion française de l'Espagne en 1808 a déclenché le mouvement.", "empire"],
  [1812, "Incendie de Moscou", "Europe", "Les Russes brûlent leur ancienne capitale devant la Grande Armée.", "C'est le début de la désastreuse retraite de Russie.", "empire"],
  [1815, "Éruption du Tambora", "Asie", "Le volcan indonésien provoque la plus grande éruption des temps historiques.", "L'année suivante est « une année sans été » en France : récoltes perdues et disette.", "empire"],

  // Monarchies
  [1821, "Guerre d'indépendance grecque", "Europe", "Les Grecs se soulèvent contre l'Empire ottoman.", "Delacroix peint Scènes des massacres de Scio ; la flotte française combat à Navarin en 1827.", "monarchies"],
  [1825, "Premier chemin de fer de voyageurs", "Europe", "Entre Stockton et Darlington, en Angleterre, circule le premier train public à vapeur.", "La France ouvre sa première ligne de voyageurs vers Paris en 1837.", "monarchies"],
  [1830, "Indépendance de la Belgique", "Europe", "Les Belges se séparent des Pays-Bas.", "La révolution de Juillet à Paris inspire les insurgés de Bruxelles ; Louis-Philippe soutient le nouveau royaume.", "monarchies"],
  [1839, "Première guerre de l'opium", "Asie", "Le Royaume-Uni attaque la Chine pour imposer le commerce de l'opium.", "La France obtient à son tour des privilèges commerciaux en Chine en 1844.", "monarchies"],
  [1848, "Printemps des peuples", "Europe", "Révolutions à Vienne, Berlin, Milan, Budapest…", "La révolution de Février à Paris a donné le signal.", "monarchies"],
  [1848, "Manifeste du parti communiste", "Europe", "Marx et Engels appellent les prolétaires à s'unir.", "Ils s'inspirent notamment des luttes ouvrières françaises, comme celle des canuts.", "monarchies"],

  // Second Empire
  [1853, "Guerre de Crimée", "Europe", "France et Royaume-Uni s'allient contre la Russie.", "La victoire de Sébastopol fait de Napoléon III l'arbitre de l'Europe.", "secondempire"],
  [1859, "Darwin publie L'Origine des espèces", "Europe", "Le naturaliste anglais expose la théorie de l'évolution.", "Boucher de Perthes fait reconnaître la même année l'ancienneté de l'homme.", "secondempire"],
  [1861, "Guerre de Sécession", "Amériques", "Le Nord et le Sud des États-Unis s'affrontent ; l'esclavage est aboli en 1865.", "Napoléon III en profite pour intervenir au Mexique.", "secondempire"],
  [1861, "Unité italienne", "Europe", "Victor-Emmanuel II devient roi d'Italie.", "La France l'a aidée à Magenta et Solférino, et a reçu Nice et la Savoie en échange.", "secondempire"],
  [1868, "Ère Meiji au Japon", "Asie", "Le Japon s'ouvre et se modernise à marche forcée.", "Des ingénieurs français construisent l'arsenal de Yokosuka.", "secondempire"],
  [1869, "Inauguration du canal de Suez", "Afrique", "Le canal relie la Méditerranée à la mer Rouge.", "Il est percé par le Français Ferdinand de Lesseps ; l'impératrice Eugénie l'inaugure.", "secondempire"],

  // IIIe République
  [1871, "Proclamation de l'Empire allemand", "Europe", "Guillaume Ier est proclamé empereur dans la galerie des Glaces de Versailles.", "L'humiliation nourrit l'esprit de revanche et la perte de l'Alsace-Moselle.", "troisieme"],
  [1876, "Invention du téléphone", "Amériques", "Graham Bell dépose le brevet du téléphone aux États-Unis.", "Les premiers abonnés parisiens sont reliés dès 1879.", "troisieme"],
  [1885, "Conférence de Berlin", "Afrique", "Les puissances européennes fixent les règles du partage de l'Afrique.", "La France se taille un immense empire en Afrique de l'Ouest et centrale.", "troisieme"],
  [1896, "Bataille d'Adoua", "Afrique", "L'Éthiopie de Ménélik II écrase l'armée italienne et préserve son indépendance.", "Une rare défaite européenne en Afrique, au moment où la France conquiert Madagascar.", "troisieme"],
  [1898, "Crise de Fachoda", "Afrique", "Français et Britanniques se font face sur le Nil.", "La France recule, puis se rapproche du Royaume-Uni : c'est l'Entente cordiale de 1904.", "troisieme"],
  [1905, "Révolution russe de 1905", "Europe", "Après la défaite face au Japon, le tsar doit concéder un parlement.", "La France, alliée de la Russie depuis 1892, lui a prêté des sommes énormes.", "troisieme"],
  [1911, "Révolution chinoise", "Asie", "L'Empire chinois s'effondre ; la République est proclamée.", "Sun Yat-sen avait trouvé des soutiens dans l'Indochine française.", "troisieme"],

  // Grande Guerre
  [1914, "Attentat de Sarajevo", "Europe", "L'héritier d'Autriche-Hongrie est assassiné par un nationaliste serbe.", "Le jeu des alliances entraîne la France dans la guerre en un mois.", "grandeguerre"],
  [1915, "Génocide des Arméniens", "Moyen-Orient", "Le gouvernement ottoman extermine environ 1,2 million d'Arméniens.", "La France le reconnaît officiellement par une loi en 2001 ; des rescapés, comme Manouchian, s'installent en France.", "grandeguerre"],
  [1916, "Accords Sykes-Picot", "Moyen-Orient", "France et Royaume-Uni se partagent en secret le Proche-Orient ottoman.", "La France obtient ensuite des mandats sur la Syrie et le Liban.", "grandeguerre"],
  [1917, "Révolution russe", "Europe", "Les bolcheviks de Lénine prennent le pouvoir et signent la paix avec l'Allemagne.", "L'Allemagne peut lancer toutes ses forces sur le front français au printemps 1918.", "grandeguerre"],
  [1918, "Les Quatorze Points de Wilson", "Amériques", "Le président américain propose une paix fondée sur le droit des peuples.", "Clemenceau, plus soucieux de sécurité, s'opposera souvent à lui à Versailles.", "grandeguerre"],

  // Entre-deux-guerres
  [1920, "Création de la Société des Nations", "Monde", "Première organisation internationale chargée de préserver la paix.", "Le Français Léon Bourgeois en est l'un des inspirateurs et reçoit le prix Nobel de la paix.", "entredeuxguerres"],
  [1922, "Mussolini au pouvoir", "Europe", "La marche sur Rome porte le fascisme au pouvoir en Italie.", "Les ligues françaises des années 1930 s'en inspirent.", "entredeuxguerres"],
  [1929, "Krach de Wall Street", "Amériques", "La Bourse de New York s'effondre : début de la Grande Dépression.", "La crise atteint la France plus tard, vers 1931, mais dure plus longtemps.", "entredeuxguerres"],
  [1933, "Hitler chancelier", "Europe", "Les nazis prennent le pouvoir en Allemagne.", "La menace allemande pousse la France à renforcer la ligne Maginot et ses alliances.", "entredeuxguerres"],
  [1936, "Guerre d'Espagne", "Europe", "Le général Franco se soulève contre la République espagnole.", "Le Front populaire choisit la non-intervention ; en 1939, un demi-million de réfugiés espagnols passent en France.", "entredeuxguerres"],
  [1930, "Marche du sel de Gandhi", "Asie", "Gandhi défie le monopole britannique du sel par la désobéissance non violente.", "Son exemple inspire les mouvements anticoloniaux, y compris dans l'empire français.", "entredeuxguerres"],

  // Seconde Guerre mondiale
  [1939, "Invasion de la Pologne", "Europe", "L'Allemagne attaque la Pologne le 1er septembre.", "La France et le Royaume-Uni déclarent la guerre à l'Allemagne deux jours plus tard.", "secondeguerre"],
  [1941, "Opération Barbarossa", "Europe", "L'Allemagne envahit l'URSS.", "Les communistes français entrent massivement dans la Résistance.", "secondeguerre"],
  [1941, "Attaque de Pearl Harbor", "Amériques", "Le Japon attaque la flotte américaine : les États-Unis entrent en guerre.", "Leur puissance rend possibles les débarquements en Afrique du Nord (1942) et en France (1944).", "secondeguerre"],
  [1943, "Bataille de Stalingrad", "Europe", "La capitulation allemande marque le tournant de la guerre.", "En France, l'espoir change de camp et la Résistance grossit.", "secondeguerre"],
  [1945, "Bombes atomiques sur Hiroshima et Nagasaki", "Asie", "Les États-Unis emploient pour la première fois l'arme nucléaire.", "La France crée la même année le Commissariat à l'énergie atomique.", "secondeguerre"],
  [1945, "Création de l'ONU", "Monde", "Cinquante et un pays fondent l'Organisation des Nations unies.", "La France obtient un siège permanent au Conseil de sécurité.", "secondeguerre"],

  // IVe République
  [1947, "Indépendance de l'Inde", "Asie", "L'Inde et le Pakistan deviennent indépendants.", "La France rend ses comptoirs indiens, comme Pondichéry, entre 1950 et 1962.", "quatrieme"],
  [1948, "Déclaration universelle des droits de l'homme", "Monde", "L'ONU l'adopte à Paris, au palais de Chaillot.", "Le juriste français René Cassin en est l'un des principaux rédacteurs.", "quatrieme"],
  [1949, "Proclamation de la République populaire de Chine", "Asie", "Mao Zedong prend le pouvoir à Pékin.", "La Chine soutient ensuite le Viêt-minh contre la France en Indochine.", "quatrieme"],
  [1950, "Guerre de Corée", "Asie", "Premier grand conflit armé de la guerre froide.", "Un bataillon français combat sous le drapeau de l'ONU.", "quatrieme"],
  [1955, "Conférence de Bandung", "Asie", "Les pays d'Asie et d'Afrique décolonisés affirment leur refus des blocs.", "Elle encourage les nationalistes algériens en pleine guerre contre la France.", "quatrieme"],
  [1957, "Spoutnik", "Europe", "L'URSS lance le premier satellite artificiel.", "La France créera le CNES en 1961 et lancera son propre satellite, Astérix, en 1965.", "quatrieme"],

  // Ve République gaullienne
  [1960, "Année de l'Afrique", "Afrique", "Dix-sept pays africains deviennent indépendants.", "Quatorze d'entre eux étaient jusque-là sous administration française.", "cinquieme"],
  [1961, "Construction du mur de Berlin", "Europe", "La RDA coupe Berlin en deux pour empêcher la fuite de ses habitants.", "De Gaulle soutient fermement les Occidentaux tout en cherchant son indépendance face aux États-Unis.", "cinquieme"],
  [1962, "Crise des missiles de Cuba", "Amériques", "Le monde frôle la guerre nucléaire.", "De Gaulle assure aussitôt Kennedy de son soutien.", "cinquieme"],
  [1964, "La France reconnaît la Chine populaire", "Asie", "De Gaulle est le premier dirigeant occidental à le faire.", "Un geste d'indépendance face aux États-Unis.", "cinquieme"],
  [1969, "Premiers pas sur la Lune", "Amériques", "Neil Armstrong marche sur la Lune.", "Un an plus tard, la France fonde avec ses partenaires le consortium Airbus ; la fusée européenne Ariane suivra en 1979.", "cinquieme"],
  [1973, "Choc pétrolier", "Moyen-Orient", "Les pays arabes producteurs quadruplent le prix du pétrole.", "Fin des Trente Glorieuses ; la France lance un vaste programme de centrales nucléaires.", "cinquieme"],

  // Aujourd'hui
  [1989, "Chute du mur de Berlin", "Europe", "Le mur s'ouvre le 9 novembre : fin de la guerre froide.", "Mitterrand pousse à accélérer la monnaie unique européenne, décidée à Maastricht en 1992.", "aujourdhui"],
  [1991, "Dissolution de l'URSS", "Europe", "L'Union soviétique éclate en quinze États.", "Le Parti communiste français entame un déclin rapide.", "aujourdhui"],
  [1994, "Génocide des Tutsi au Rwanda", "Afrique", "Environ 800 000 personnes sont massacrées en cent jours.", "Un rapport d'historiens a établi en 2021 les lourdes responsabilités de la France, alliée du régime.", "aujourdhui"],
  [2001, "Attentats du 11 septembre", "Amériques", "Al-Qaïda frappe New York et Washington.", "La France participe à la guerre en Afghanistan mais refuse en 2003 la guerre en Irak.", "aujourdhui"],
  [2008, "Crise financière mondiale", "Monde", "La faillite de la banque Lehman Brothers déclenche une crise mondiale.", "Le chômage et la dette publique augmentent fortement en France.", "aujourdhui"],
  [2015, "Accord de Paris sur le climat", "Monde", "195 pays s'engagent à limiter le réchauffement climatique.", "Il est conclu lors de la COP21 au Bourget.", "aujourdhui"],
  [2022, "Invasion de l'Ukraine par la Russie", "Europe", "La Russie lance une guerre à grande échelle contre l'Ukraine.", "La France livre des armes à l'Ukraine et accueille des réfugiés.", "aujourdhui"]
];
