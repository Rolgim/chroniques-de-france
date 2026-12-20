/* Légendes de France : récits merveilleux, origines inventées, idées reçues.
   Tout ce qui relève de la légende porte le repère "l" ; on dit aussi ce qu'on sait vraiment. */

HDF.enrichir("gaule", {
  ev: [
    [50, "Légende de sainte Marthe et de la Tarasque", "Un monstre ravage les bords du Rhône jusqu'à ce que sainte Marthe le dompte : la ville de Tarascon en tire son nom.", "al"],
    [250, "Martyre de saint Denis", "Premier évêque de Paris, il est décapité vers 250 ; la légende le montre marchant sa tête dans les mains jusqu'au lieu de sa sépulture.", "ad"]
  ],
  pers: [
    ["Saint Denis", "mort vers 250", "Premier évêque de Paris, saint céphalophore", "Évêque de Lutèce, il est martyrisé avec ses compagnons, peut-être à Montmartre, le « mont des Martyrs ». Une légende du IXe siècle raconte qu'il ramassa sa tête et marcha jusqu'à l'endroit où s'élève la basilique Saint-Denis.",
      ["Mon nom a été donné à la basilique où reposent les rois de France.", "Montmartre, le « mont des Martyrs », garderait le souvenir de ma mort.", "La légende dit que j'ai marché en portant ma propre tête."], "d"]
  ],
  qcm: [
    ["Quel monstre sainte Marthe aurait-elle dompté sur les bords du Rhône ?", "La Tarasque", ["La Vouivre", "Le Graoully", "La Bête du Gévaudan"], "La fête de la Tarasque est toujours célébrée à Tarascon ; le Graoully, lui, est le dragon de Metz."]
  ],
  vf: [
    ["Les Gaulois portaient des casques ailés.", false, "C'est une invention du XIXe siècle, popularisée ensuite par la bande dessinée ; l'archéologie n'en a jamais trouvé."],
    ["On sait à quoi ressemblait le visage de Vercingétorix.", false, "Ses monnaies le montrent idéalisé ; ses grandes moustaches viennent des statues et tableaux du XIXe siècle, comme la statue d'Alésia voulue par Napoléon III."]
  ],
  savez: ["Saint Denis est un « céphalophore », c'est-à-dire un saint représenté portant sa tête : on en compte plusieurs dizaines dans les légendes chrétiennes."]
});

HDF.enrichir("merovingiens", {
  ev: [
    [420, "Pharamond, premier roi légendaire des Francs", "Un texte de 727 fait de lui le père de Clodion et l'ancêtre de Clovis ; aucune source de son temps ne le mentionne.", "al"],
    [496, "La Sainte Ampoule", "Selon l'archevêque Hincmar, qui écrit quatre siècles plus tard, une colombe apporte du ciel l'huile du baptême de Clovis.", "al"],
    [500, "Légende de la ville d'Ys", "La cité du roi Gradlon, en Bretagne, aurait été engloutie par la mer à cause des fautes de sa fille Dahut.", "al"],
    [660, "Les Francs, descendants des Troyens ?", "La Chronique de Frédégaire invente aux Francs un ancêtre troyen, Francion, comme les Romains se rattachaient à Énée.", "al"]
  ],
  pers: [
    ["Pharamond", "Ve siècle (légende)", "Premier roi légendaire des Francs", "Il apparaît pour la première fois dans le Liber Historiae Francorum, en 727, trois siècles après l'époque où il aurait vécu. Les historiens le considèrent comme un personnage inventé pour donner un fondateur à la dynastie.",
      ["Mon nom apparaît trois siècles après ma mort supposée.", "On me présente comme le père de Clodion.", "Je serais le premier roi des Francs, mais je n'ai sans doute jamais existé."], "l"],
    ["Le roi Gradlon", "Ve siècle (légende)", "Roi légendaire de Cornouaille", "Roi de la ville d'Ys, il fuit à cheval la cité engloutie et doit lâcher sa fille Dahut dans les flots. Sa statue équestre se dresse entre les flèches de la cathédrale de Quimper.",
      ["Ma statue équestre se dresse sur la cathédrale de Quimper.", "Ma fille s'appelait Dahut.", "J'ai fui à cheval ma ville d'Ys engloutie par la mer."], "l"]
  ],
  qcm: [
    ["Selon la légende, qui apporte l'huile sainte au baptême de Clovis ?", "Une colombe", ["Un ange", "Le pape", "Sainte Geneviève"], "Le récit d'Hincmar date du IXe siècle ; la Sainte Ampoule servit aux sacres jusqu'à ce qu'un révolutionnaire la brise en 1793."],
    ["De quel peuple de l'Antiquité les Francs prétendaient-ils descendre ?", "Les Troyens", ["Les Grecs", "Les Égyptiens", "Les Hébreux"], "Se donner des ancêtres troyens, c'était se faire l'égal des Romains."],
    ["Quel roi légendaire régnait sur la ville d'Ys ?", "Gradlon", ["Arthur", "Pharamond", "Marc"], "Le roi Marc est celui de la légende de Tristan et Iseut."]
  ],
  vf: [
    ["Pharamond est un roi dont l'existence est prouvée.", false, "Aucune source de son temps ne le mentionne : il est connu par un texte écrit trois siècles plus tard."],
    ["La fleur de lys aurait été apportée du ciel à Clovis, selon une légende.", true, "Cette légende tardive, de la fin du Moyen Âge, voulait donner une origine divine à l'emblème des rois de France."]
  ],
  savez: ["La Sainte Ampoule fut brisée en 1793 ; un fragment aurait été sauvé et servit encore au sacre de Charles X en 1825."]
});

HDF.enrichir("carolingiens", {
  vf: [
    ["Les Vikings portaient des casques à cornes.", false, "Aucun casque viking à cornes n'a été retrouvé ; l'image naît au XIXe siècle, notamment avec les costumes d'opéra."],
    ["Selon la légende, Roland aurait fendu la montagne avec son épée Durandal.", true, "La « brèche de Roland », dans les Pyrénées, est une faille naturelle de 40 mètres de large."]
  ],
  savez: ["À Rocamadour, une épée fichée dans la falaise passe pour être Durandal, l'épée de Roland, qu'un archange y aurait lancée."]
});

HDF.enrichir("capetiens", {
  ev: [
    [1160, "La forêt de Brocéliande entre dans la légende", "Le poète Wace évoque sa fontaine merveilleuse ; Merlin, la fée Viviane et les chevaliers de la Table ronde y seront bientôt associés.", "al"]
  ],
  vf: [
    ["Sur le bûcher, Jacques de Molay a maudit le roi et le pape devant témoins.", false, "La malédiction n'apparaît que dans des récits plus tardifs ; la mort rapprochée du pape et du roi en 1314 a nourri la légende des « Rois maudits »."]
  ],
  savez: ["La fontaine de Barenton, dans la forêt de Paimpont, passait pour faire tomber la pluie quand on versait son eau sur la pierre voisine."]
});

HDF.enrichir("centans", {
  ev: [
    [1393, "Jean d'Arras écrit la légende de Mélusine", "Une fée, mi-femme mi-serpent le samedi, aurait fondé la puissante famille de Lusignan et bâti ses châteaux.", "l"],
    [1436, "Jeanne des Armoises se fait passer pour Jeanne d'Arc", "Cinq ans après le bûcher, une femme se présente comme la Pucelle survivante ; elle avoue son imposture en 1440."]
  ],
  pers: [
    ["Mélusine", "fin du XIVe siècle (légende)", "Fée fondatrice de la maison de Lusignan", "Selon le roman de Jean d'Arras, elle épouse Raymondin à condition qu'il ne la voie jamais le samedi. Quand il découvre qu'elle devient mi-serpent ce jour-là, elle s'envole et disparaît.",
      ["Mon histoire a été écrite pour le duc Jean de Berry.", "Mon mari ne devait jamais me voir le samedi.", "Fée mi-femme mi-serpent, j'aurais bâti le château de Lusignan."], "l"]
  ],
  vf: [
    ["Jeanne d'Arc a survécu au bûcher.", false, "Des témoins assistent à sa mort à Rouen en 1431 ; des impostrices, comme Jeanne des Armoises, prétendront ensuite être elle."]
  ]
});

HDF.enrichir("lumieres", {
  ev: [
    [1764, "La Bête du Gévaudan", "Pendant trois ans, une ou plusieurs bêtes tuent environ une centaine de personnes en Lozère et Haute-Loire ; on débat encore de sa nature.", "d"]
  ],
  qcm: [
    ["Qu'est-ce que la Bête du Gévaudan ?", "Un ou plusieurs animaux qui tuent des dizaines de personnes vers 1765", ["Un monstre de la mythologie gauloise", "Un dragon des légendes chrétiennes", "Un loup apprivoisé du roi"], "Les attaques sont bien réelles ; la plupart des historiens pensent à des loups, mais la légende en a fait un monstre."]
  ]
});

HDF.enrichir("revolution", {
  ev: [
    [1795, "Mort de Louis XVII au Temple", "Le fils de Louis XVI meurt en prison à dix ans ; des dizaines d'imposteurs prétendront ensuite être le dauphin évadé."]
  ],
  pers: [
    ["Naundorff", "vers 1785 – 1845", "Le plus célèbre des « faux dauphins »", "Horloger prussien, il affirme être Louis XVII évadé du Temple et convainc une partie de l'ancienne cour. En 2000, l'analyse ADN du cœur conservé du dauphin confirme que l'enfant mort au Temple était bien le fils de Louis XVI.",
      ["J'étais horloger en Prusse.", "L'ADN a fini par me donner tort en 2000.", "Je prétendais être Louis XVII, évadé du Temple."]]
  ],
  vf: [
    ["Louis XVII s'est évadé de la prison du Temple.", false, "En 2000, l'ADN de son cœur, conservé à Saint-Denis, a été comparé à celui de Marie-Antoinette : c'est bien lui qui est mort au Temple en 1795."]
  ]
});

/* Lieux de légende. */
HDF.lieux.push(
  ["Montmartre", 48.886, 2.343, 250, "Le « mont des Martyrs » où saint Denis aurait été décapité.", "gaule", "l"],
  ["Tarascon", 43.81, 4.66, 50, "Sainte Marthe y aurait dompté la Tarasque.", "gaule", "l"],
  ["Baie de Douarnenez (Ys)", 48.10, -4.40, 500, "La ville d'Ys du roi Gradlon y aurait été engloutie.", "merovingiens", "l"],
  ["Brèche de Roland", 42.69, -0.03, 778, "Roland l'aurait ouverte d'un coup de son épée Durandal.", "carolingiens", "l"],
  ["Rocamadour", 44.80, 1.62, 778, "Une épée fichée dans la falaise passe pour être Durandal.", "carolingiens", "l"],
  ["Brocéliande (Paimpont)", 48.02, -2.17, 1160, "Forêt de Merlin, de la fée Viviane et de la fontaine de Barenton.", "capetiens", "l"],
  ["Lusignan", 46.43, 0.12, 1393, "Mélusine aurait bâti le château de la famille de Lusignan.", "centans", "l"],
  ["Gévaudan", 44.96, 3.55, 1764, "Région des attaques de la Bête, entre 1764 et 1767.", "lumieres"]
);

/* Documents de légende. */
HDF.documents.push(
  ["Les Francs, fils de Troie", 660, "Chronique dite de Frédégaire (VIIe siècle)",
    "Après la chute de Troie, une partie des Troyens, conduite par leur roi Francion, s'établit près du Rhin ; c'est de lui qu'ils prirent le nom de Francs.",
    "D'après ce texte, d'où vient le nom des Francs ?", "D'un roi troyen nommé Francion", ["Du mot latin pour « libre »", "D'une ville de Germanie", "D'un dieu gaulois"],
    "Cette origine est inventée : elle permet aux Francs de se donner des ancêtres aussi prestigieux que ceux des Romains.", "merovingiens"],
  ["La colombe de Reims", 496, "Hincmar de Reims, Vie de saint Remi (IXe siècle)",
    "Comme le clerc qui portait le saint chrême ne pouvait avancer à cause de la foule, voici qu'une colombe, plus blanche que la neige, apporta dans son bec une ampoule remplie d'huile sainte.",
    "Pourquoi Hincmar, archevêque de Reims, raconte-t-il ce miracle ?", "Pour grandir le prestige de Reims et du sacre", ["Pour décrire un fait observé de ses yeux", "Pour critiquer Clovis", "Pour expliquer l'origine des Francs"],
    "Hincmar écrit près de quatre siècles après le baptême : son récit sert à affirmer que les rois doivent être sacrés à Reims.", "merovingiens"],
  ["Le secret de Mélusine", 1393, "Jean d'Arras, Roman de Mélusine",
    "Elle lui fit jurer que jamais, le samedi, il ne chercherait à la voir ni à savoir où elle se trouvait ; et en échange, elle lui promit richesse et puissance.",
    "Quelle promesse Mélusine exige-t-elle de son époux ?", "Ne jamais chercher à la voir le samedi", ["Ne jamais partir en croisade", "Lui bâtir un château", "Renoncer à sa famille"],
    "Le roman est écrit pour le duc de Berry, qui s'est emparé de Lusignan quelques années plus tôt : la légende glorifie le château et son nouveau maître.", "centans"]
);

/* Fil rouge des légendes. */
HDF.themes.push({
  id: "legendes", titre: "Légendes de France",
  intro: "Fées, monstres, villes englouties et ancêtres inventés : ce que racontent les légendes, et ce qu'on sait vraiment.",
  etapes: [
    [-600, "Ambigat et ses neveux", "Tite-Live raconte l'envoi de Bellovèse en Italie : souvenir légendaire des migrations celtiques.", "gaule", "a"],
    [50, "Sainte Marthe et la Tarasque", "Un monstre dompté donne son nom à Tarascon.", "gaule", "a"],
    [250, "Saint Denis céphalophore", "Le premier évêque de Paris aurait marché en portant sa tête.", "gaule", "a"],
    [420, "Pharamond", "Un premier roi des Francs inventé trois siècles plus tard.", "merovingiens", "a"],
    [496, "La Sainte Ampoule", "Une colombe apporte l'huile du baptême de Clovis.", "merovingiens", "a"],
    [500, "La ville d'Ys", "La cité du roi Gradlon engloutie par la mer.", "merovingiens", "a"],
    [660, "L'origine troyenne des Francs", "Frédégaire donne aux Francs un ancêtre troyen, Francion.", "merovingiens", "a"],
    [778, "Roland et Durandal", "Un combat réel contre les Vascons devient une épopée contre les Sarrasins.", "carolingiens"],
    [1160, "Brocéliande", "Merlin, Viviane et la fontaine de Barenton s'installent en Bretagne.", "capetiens", "a"],
    [1314, "La malédiction des Templiers", "Une légende tardive, qui inspirera Les Rois maudits.", "capetiens"],
    [1393, "Mélusine", "La fée mi-serpent fondatrice des Lusignan.", "centans"],
    [1436, "La fausse Jeanne d'Arc", "Jeanne des Armoises se fait passer pour la Pucelle.", "centans"],
    [1703, "L'homme au masque de fer", "Un vrai prisonnier, un masque de velours, et une légende de frère jumeau du roi.", "grandsiecle"],
    [1764, "La Bête du Gévaudan", "Des attaques bien réelles, transformées en légende de monstre.", "lumieres"],
    [1795, "Le dauphin évadé", "Les faux Louis XVII, démentis par l'ADN en 2000.", "revolution"]
  ]
});

/* Récits pour le jeu « Légende ou histoire ? » : [énoncé, légende ?, explication, id du chapitre].
   Les énoncés sont neutres : la moitié sont des faits vrais mais surprenants. */
HDF.recits = [
  ["Sainte Marthe a dompté un monstre sur les bords du Rhône, qui a donné son nom à Tarascon.", true, "C'est la légende de la Tarasque, toujours fêtée à Tarascon.", "gaule"],
  ["Saint Denis a marché plusieurs kilomètres en portant sa propre tête.", true, "Le martyre de l'évêque est probable ; la marche est une légende écrite au IXe siècle.", "gaule"],
  ["Ambigat, roi des Bituriges, a envoyé son neveu fonder Milan.", true, "Seul Tite-Live le raconte, cinq siècles plus tard.", "gaule"],
  ["Les Gaulois portaient des casques ailés.", true, "Une image du XIXe siècle : aucun casque ailé n'a été retrouvé.", "gaule"],
  ["Des Gaulois se sont emparés de Rome.", false, "Vers 390 av. J.-C., les Sénons de Brennus prennent la ville.", "gaule"],
  ["Un roi franc a été enterré avec des centaines d'abeilles en or.", false, "Le tombeau de Childéric, père de Clovis, a été découvert à Tournai en 1653.", "merovingiens"],
  ["Pharamond fut le premier roi des Francs, avant Clodion.", true, "Il n'apparaît que dans un texte de 727 : c'est un ancêtre inventé.", "merovingiens"],
  ["Une colombe a apporté du ciel l'huile du baptême de Clovis.", true, "C'est le récit d'Hincmar de Reims, quatre siècles après les faits.", "merovingiens"],
  ["La ville d'Ys a été engloutie par la mer à cause de la princesse Dahut.", true, "Une légende bretonne, mise par écrit bien plus tard.", "merovingiens"],
  ["Les Francs descendent de Troyens chassés de Troie.", true, "Une origine inventée au VIIe siècle pour égaler les Romains.", "merovingiens"],
  ["Un ange a remis la fleur de lys au roi Clovis.", true, "Une légende de la fin du Moyen Âge.", "merovingiens"],
  ["Un éléphant offert par le calife de Bagdad a vécu à la cour de Charlemagne.", false, "Il s'appelait Abul-Abbas et arriva à Aix-la-Chapelle en 802.", "carolingiens"],
  ["Des Vikings ont reçu une région de France en échange de leur baptême.", false, "En 911, Rollon reçoit la future Normandie.", "carolingiens"],
  ["Roland a ouvert une brèche dans les Pyrénées d'un coup d'épée.", true, "La brèche de Roland est une faille naturelle.", "carolingiens"],
  ["Saint Louis a acheté la couronne d'épines du Christ.", false, "Il l'achète à l'empereur de Constantinople et fait bâtir la Sainte-Chapelle pour l'abriter.", "capetiens"],
  ["Sur son bûcher, Jacques de Molay a maudit le roi et le pape.", true, "La malédiction apparaît dans des récits plus tardifs.", "capetiens"],
  ["Le roi de France a été fait prisonnier par les Anglais en pleine bataille.", false, "Jean le Bon est capturé à Poitiers en 1356.", "centans"],
  ["Le roi Charles VI a failli brûler vif lors d'un bal costumé.", false, "C'est le bal des Ardents, en 1393.", "centans"],
  ["La fée Mélusine a bâti le château de Lusignan.", true, "Un roman de Jean d'Arras, écrit en 1393.", "centans"],
  ["Une femme s'est fait passer pour Jeanne d'Arc cinq ans après sa mort.", false, "Jeanne des Armoises, qui avoue son imposture en 1440.", "centans"],
  ["Un prisonnier masqué est mort à la Bastille sous Louis XIV.", false, "Son masque était de velours et son identité reste inconnue.", "grandsiecle"],
  ["Une bête a tué une centaine de personnes en Gévaudan au XVIIIe siècle.", false, "Les attaques sont réelles ; c'est la nature de la bête qui a nourri la légende.", "lumieres"],
  ["Louis XVII s'est évadé du Temple et a vécu sous un autre nom.", true, "L'ADN de son cœur a prouvé en 2000 qu'il est mort au Temple en 1795.", "revolution"],
  ["Le cœur d'un enfant mort en 1795 a été analysé par des généticiens.", false, "C'est celui de Louis XVII, étudié en 2000.", "revolution"],
  ["La France a lancé un satellite nommé Astérix.", false, "Il est mis en orbite en 1965 par une fusée Diamant.", "cinquieme"]
];
