/* CAPROFIS – Académie : programme de formation « clé en main » (données de départ, modifiables par les enseignants)
   Convention interne : 1 crédit = 10 h en présence (théorie + pratique) + ≈ 15 h de travail personnel (≈ 25 h, comme l'ECTS).
   Stage : 1 crédit ≈ 30 h en entreprise. Notation sur 20, validation à 10/20. */
const ACAD_AREAS = [
  ['GES', 'Gestion et entrepreneuriat', 'Management and entrepreneurship', 'Gestione e imprenditorialità'],
  ['AGR', 'Production végétale', 'Crop production', 'Produzione vegetale'],
  ['API', 'Apiculture', 'Beekeeping', 'Apicoltura'],
  ['ELE', 'Élevage', 'Livestock', 'Allevamento'],
  ['TRA', 'Transformation et qualité', 'Processing and quality', 'Trasformazione e qualità'],
  ['COM', 'Commerce et import-export', 'Trade and import-export', 'Commercio e import-export'],
  ['MEC', 'Mécanisation et génie rural', 'Mechanisation and rural engineering', 'Meccanizzazione e ingegneria rurale'],
  ['ENV', 'Environnement et agroécologie', 'Environment and agroecology', 'Ambiente e agroecologia'],
  ['TRV', 'Compétences transversales', 'Soft and digital skills', 'Competenze trasversali'],
  ['PRA', 'Pratique professionnelle', 'Professional practice', 'Pratica professionale']
];
/* [code, semestre, domaine, crédits, [nom fr,en,it], [objectif fr,en,it], [[type T|P|V, heures, [titre fr,en,it], [points clés fr,en,it]], …]] */
const ACAD_SUBJ = [
['GES101', 1, 'GES', 3, ["Entrepreneuriat et idée d'entreprise", 'Entrepreneurship and business idea', "Imprenditorialità e idea d'impresa"],
 ["Comprendre le rôle de l'entrepreneur agroalimentaire, trouver et tester une idée rentable.", "Understand the agri-food entrepreneur's role; find and test a profitable idea.", "Capire il ruolo dell'imprenditore agroalimentare; trovare e verificare un'idea redditizia."], [
 ['T', 4, ["L'entrepreneur agroalimentaire : profil, rôle, éthique", 'The agri-food entrepreneur: profile, role, ethics', "L'imprenditore agroalimentare: profilo, ruolo, etica"], ["Qualités clés, prise de risque, honnêteté envers clients et fournisseurs.", 'Key qualities, risk taking, honesty with customers and suppliers.', 'Qualità chiave, assunzione di rischio, onestà verso clienti e fornitori.']],
 ['T', 4, ['Chaînes de valeur et opportunités locales', 'Value chains and local opportunities', 'Filiere e opportunità locali'], ["Du champ au consommateur : maillons, marges, besoins non couverts dans l'Ouest.", 'From field to consumer: links, margins, unmet needs in the West Region.', "Dal campo al consumatore: anelli, margini, bisogni non coperti nell'Ovest."]],
 ['P', 6, ["Recherche d'idées et étude de marché sur le terrain", 'Idea search and field market study', 'Ricerca di idee e indagine di mercato sul campo'], ['Visites de marchés, questionnaires clients, relevé des prix et des concurrents.', 'Market visits, customer questionnaires, price and competitor survey.', 'Visite ai mercati, questionari clienti, rilevazione prezzi e concorrenti.']],
 ['T', 4, ['Modèle économique (Business Model Canvas)', 'Business model (Business Model Canvas)', 'Modello di business (Business Model Canvas)'], ['Clients, offre, canaux, partenaires, coûts et revenus sur une seule page.', 'Customers, offer, channels, partners, costs and revenue on one page.', 'Clienti, offerta, canali, partner, costi e ricavi in una sola pagina.']],
 ['P', 6, ['Atelier : tester son idée (prototype, ventes test)', 'Workshop: test your idea (prototype, test sales)', "Laboratorio: verificare l'idea (prototipo, vendite di prova)"], ['Petit lot de produit, vente test, retour des clients, ajustement.', 'Small product batch, test sale, customer feedback, adjustment.', 'Piccolo lotto, vendita di prova, opinioni dei clienti, correzioni.']],
 ['T', 3, ['Risques, résilience et imprévus', 'Risk, resilience and contingencies', 'Rischi, resilienza e imprevisti'], ['Climat, prix, maladies, vol : prévenir, diversifier, épargner, assurer.', 'Weather, prices, disease, theft: prevent, diversify, save, insure.', 'Clima, prezzi, malattie, furti: prevenire, diversificare, risparmiare, assicurarsi.']],
 ['V', 3, ["Témoignages d'entrepreneurs locaux", "Local entrepreneurs' testimonies", 'Testimonianze di imprenditori locali'], ["Rencontre avec des producteurs et commerçants de la région : réussites et erreurs.", 'Meeting regional farmers and traders: successes and mistakes.', 'Incontro con produttori e commercianti della regione: successi ed errori.']]]],
['GES102', 1, 'GES', 4, ['Comptabilité simple, caisse et stocks', 'Simple bookkeeping, cash and stock', 'Contabilità semplice, cassa e scorte'],
 ['Tenir des comptes simples et suivre caisse, stocks et coûts pour décider.', 'Keep simple accounts and track cash, stock and costs to make decisions.', 'Tenere conti semplici e seguire cassa, scorte e costi per decidere.'], [
 ['T', 4, ['Principes de la comptabilité de trésorerie', 'Cash-based bookkeeping principles', 'Principi di contabilità di cassa'], ["Recettes, dépenses, pièces justificatives ; séparer l'argent privé et celui de l'entreprise.", 'Income, expenses, receipts; keep private and business money apart.', "Entrate, uscite, giustificativi; separare i soldi privati da quelli dell'impresa."]],
 ['P', 6, ['Cahier de caisse et mobile money', 'Cash book and mobile money', 'Libro cassa e mobile money'], ['Exercices réels ; rapprochement entre caisse et comptes mobile money.', 'Real exercises; reconciling cash box and mobile money accounts.', 'Esercizi reali; quadratura tra cassa e conti mobile money.']],
 ['T', 4, ['Coûts de production et prix de revient', 'Production costs and cost price', 'Costi di produzione e prezzo di costo'], ['Coûts fixes et variables ; coût par kg, par litre, par animal.', 'Fixed and variable costs; cost per kg, per litre, per animal.', 'Costi fissi e variabili; costo per kg, per litro, per capo.']],
 ['P', 6, ["Exercices : prix de revient d'un produit", 'Exercises: cost price of a product', 'Esercizi: prezzo di costo di un prodotto'], ['Miel, maïs, poulet de chair : calcul guidé avec des chiffres relevés sur place.', 'Honey, maize, broiler: guided calculation with locally collected figures.', 'Miele, mais, pollo da carne: calcolo guidato con dati raccolti sul posto.']],
 ['T', 4, ['Gestion des stocks et des intrants', 'Stock and input management', 'Gestione delle scorte e degli input'], ['Fiches de stock, premier entré premier sorti, pertes, inventaire.', 'Stock cards, first in first out, losses, stock-taking.', 'Schede di magazzino, primo entrato primo uscito, perdite, inventario.']],
 ['P', 6, ['Inventaire pratique au magasin', 'Hands-on store inventory', 'Inventario pratico in magazzino'], ['Compter, peser, comparer avec la fiche, expliquer les écarts.', 'Count, weigh, compare with the card, explain differences.', 'Contare, pesare, confrontare con la scheda, spiegare le differenze.']],
 ['T', 4, ['Compte de résultat et seuil de rentabilité', 'Income statement and break-even point', 'Conto economico e punto di pareggio'], ["Chiffre d'affaires, charges, marge brute, bénéfice, seuil de rentabilité.", 'Turnover, costs, gross margin, profit, break-even point.', 'Fatturato, costi, margine lordo, utile, punto di pareggio.']],
 ['P', 6, ['Gérer son activité avec le téléphone', 'Running the business from the phone', "Gestire l'attività dal telefono"], ['Saisie des ventes, achats et caisse dans le gestionnaire CAPROFIS ; sauvegarde.', 'Recording sales, purchases and cash in the CAPROFIS manager; backup.', 'Registrare vendite, acquisti e cassa nel gestionale CAPROFIS; backup.']]]],
['AGR101', 1, 'AGR', 3, ['Agronomie de base : sol, fertilité, compost', 'Basic agronomy: soil, fertility, compost', 'Agronomia di base: suolo, fertilità, compost'],
 ['Connaître et améliorer le sol pour produire plus à moindre coût.', 'Know and improve the soil to produce more at lower cost.', 'Conoscere e migliorare il suolo per produrre di più a minor costo.'], [
 ['T', 4, ['Le sol : texture, structure, vie du sol', 'Soil: texture, structure, soil life', 'Il suolo: tessitura, struttura, vita del suolo'], ["Sols volcaniques des hautes terres de l'Ouest, pH, matière organique.", 'Volcanic soils of the Western Highlands, pH, organic matter.', "Suoli vulcanici degli altopiani dell'Ovest, pH, sostanza organica."]],
 ['P', 4, ['Analyse simple du sol au champ', 'Simple field soil testing', 'Analisi semplice del suolo in campo'], ['Test du bocal, bandelettes pH, profil cultural.', 'Jar test, pH strips, soil profile.', 'Prova del barattolo, cartine pH, profilo colturale.']],
 ['T', 4, ['Fertilisation organique et minérale', 'Organic and mineral fertilisation', 'Concimazione organica e minerale'], ["Besoins N-P-K des cultures, doses, moment d'apport, coûts et risques.", 'Crop N-P-K needs, rates, timing, costs and risks.', 'Fabbisogni N-P-K, dosi, epoca di apporto, costi e rischi.']],
 ['P', 6, ['Fabrication de compost et de fumier amélioré', 'Making compost and improved manure', 'Produzione di compost e letame migliorato'], ['Montage du tas, humidité, retournement, maturité, utilisation.', 'Building the heap, moisture, turning, maturity, use.', 'Costruzione del cumulo, umidità, rivoltamento, maturità, impiego.']],
 ['T', 4, ["Lutte contre l'érosion sur les pentes", 'Erosion control on slopes', "Lotta all'erosione sui pendii"], ['Courbes de niveau, haies, paillage, billons en travers de la pente.', 'Contour lines, hedges, mulching, ridges across the slope.', 'Curve di livello, siepi, pacciamatura, porche trasversali.']],
 ['P', 4, ["Aménagement anti-érosif d'une parcelle", 'Anti-erosion works on a plot', 'Sistemazione antierosiva di una parcella'], ['Tracer les courbes de niveau avec un niveau en A et planter une haie.', 'Mark contours with an A-frame level and plant a hedge.', 'Tracciare le curve di livello con la livella ad A e piantare una siepe.']],
 ['T', 4, ['Rotation, association et jachère améliorée', 'Rotation, intercropping, improved fallow', 'Rotazione, consociazione e maggese migliorato'], ['Rôle des légumineuses, successions de cultures, calendrier.', 'Role of legumes, crop sequences, calendar.', 'Ruolo delle leguminose, successioni colturali, calendario.']]]],
['AGR102', 1, 'AGR', 4, ["Cultures vivrières et maraîchères de l'Ouest", 'Food and vegetable crops of the West', "Colture alimentari e orticole dell'Ovest"],
 ['Conduire les principales cultures de la région, de la semence au stockage.', 'Grow the main regional crops, from seed to storage.', 'Condurre le principali colture della regione, dal seme alla conservazione.'], [
 ['T', 4, ['Calendrier agricole et choix des cultures', 'Crop calendar and crop choice', 'Calendario agricolo e scelta delle colture'], ['Saisons des pluies, maïs, haricot, pomme de terre, légumes ; demande du marché.', 'Rainy seasons, maize, beans, potatoes, vegetables; market demand.', 'Stagioni delle piogge, mais, fagiolo, patata, ortaggi; domanda di mercato.']],
 ['T', 4, ['Semences et plants de qualité', 'Quality seeds and planting material', 'Sementi e piantine di qualità'], ['Variétés améliorées, semences certifiées, conservation, pépinière.', 'Improved varieties, certified seed, storage, nursery.', 'Varietà migliorate, seme certificato, conservazione, vivaio.']],
 ['P', 6, ['Pépinière maraîchère et repiquage', 'Vegetable nursery and transplanting', 'Vivaio orticolo e trapianto'], ['Tomate, chou, piment, oignon : semis, soins, repiquage.', 'Tomato, cabbage, pepper, onion: sowing, care, transplanting.', 'Pomodoro, cavolo, peperoncino, cipolla: semina, cure, trapianto.']],
 ['T', 4, ['Conduite du maïs, du haricot et de la pomme de terre', 'Growing maize, beans and potatoes', 'Coltivazione di mais, fagiolo e patata'], ['Densité, fumure, entretien, rendements attendus, coûts.', 'Plant density, fertilising, care, expected yields, costs.', 'Densità, concimazione, cure, rese attese, costi.']],
 ['P', 6, ['Travaux au champ : semis, sarclage, buttage', 'Field work: sowing, weeding, ridging', 'Lavori in campo: semina, sarchiatura, rincalzatura'], ['Travail en équipe sur la parcelle école, fiches de suivi.', 'Team work on the school plot, monitoring sheets.', 'Lavoro di squadra sulla parcella scuola, schede di controllo.']],
 ['T', 4, ['Protection intégrée des cultures', 'Integrated crop protection', 'Difesa integrata delle colture'], ['Ravageurs et maladies courants, biopesticides, usage sûr des produits.', 'Common pests and diseases, biopesticides, safe use of products.', 'Parassiti e malattie comuni, biopesticidi, uso sicuro dei prodotti.']],
 ['P', 4, ['Reconnaissance des ravageurs et traitements sûrs', 'Pest scouting and safe treatment', 'Riconoscimento dei parassiti e trattamenti sicuri'], ['Équipement de protection, dosage, délai avant récolte, stockage des produits.', 'Protective equipment, dosage, pre-harvest interval, product storage.', 'Dispositivi di protezione, dosaggio, tempo di carenza, stoccaggio dei prodotti.']],
 ['T', 4, ['Récolte, séchage et stockage', 'Harvest, drying and storage', 'Raccolta, essiccazione e conservazione'], ['Humidité, sacs hermétiques, lutte contre les pertes après récolte.', 'Moisture, hermetic bags, reducing post-harvest losses.', 'Umidità, sacchi ermetici, riduzione delle perdite post-raccolta.']],
 ['V', 4, ["Visite d'une exploitation maraîchère", 'Visit to a vegetable farm', "Visita a un'azienda orticola"], ['Observation, échanges avec le producteur, rapport de visite.', 'Observation, discussion with the farmer, visit report.', 'Osservazione, confronto con il produttore, relazione di visita.']]]],
['API101', 1, 'API', 3, ['Apiculture I : biologie et conduite du rucher', 'Beekeeping I: biology and apiary management', "Apicoltura I: biologia e conduzione dell'apiario"],
 ['Installer et conduire un rucher en sécurité.', 'Set up and run an apiary safely.', 'Installare e condurre un apiario in sicurezza.'], [
 ['T', 4, ["Biologie de l'abeille et vie de la colonie", 'Bee biology and colony life', "Biologia dell'ape e vita della colonia"], ["Reine, ouvrières, faux-bourdons ; particularités de l'abeille africaine.", 'Queen, workers, drones; features of the African honeybee.', "Regina, operaie, fuchi; caratteristiche dell'ape africana."]],
 ['T', 3, ['Flore mellifère et choix du site', 'Bee forage and site choice', 'Flora mellifera e scelta del sito'], ['Arbres et cultures mellifères, eau, ombre, distance des habitations.', 'Nectar trees and crops, water, shade, distance from homes.', 'Alberi e colture mellifere, acqua, ombra, distanza dalle abitazioni.']],
 ['P', 6, ['Fabrication et installation de ruches kényanes', 'Building and setting up top-bar hives', 'Costruzione e posa di arnie kenyote (top-bar)'], ['Mesures, matériaux locaux, supports anti-fourmis, appâtage à la cire.', 'Measurements, local materials, ant-proof stands, wax baiting.', 'Misure, materiali locali, supporti anti-formiche, esca con cera.']],
 ['T', 3, ['Équipement, sécurité et comportement défensif', 'Equipment, safety and defensive behaviour', 'Attrezzatura, sicurezza e difensività'], ['Combinaison, enfumoir, heures de visite, premiers secours en cas de piqûres.', 'Bee suit, smoker, visit times, first aid for stings.', 'Tuta, affumicatore, orari di visita, primo soccorso in caso di punture.']],
 ['P', 6, ['Visites de ruches et suivi de la colonie', 'Hive inspections and colony monitoring', 'Ispezioni e controllo della colonia'], ['Fiche de visite : couvain, réserves, reine, comportement.', 'Inspection sheet: brood, stores, queen, behaviour.', 'Scheda di visita: covata, scorte, regina, comportamento.']],
 ['T', 4, ['Maladies, ennemis et gestion saisonnière', 'Diseases, pests and seasonal management', 'Malattie, nemici e gestione stagionale'], ['Fausse teigne, fourmis, petit coléoptère, varroa ; essaimage et désertion.', 'Wax moth, ants, small hive beetle, varroa; swarming and absconding.', 'Tarma della cera, formiche, piccolo coleottero, varroa; sciamatura e abbandono.']],
 ['P', 4, ["Capture d'essaims et transfert", 'Swarm catching and transfer', 'Cattura di sciami e trasferimento'], ["Caisses-pièges, transfert d'une colonie sauvage, sécurité.", 'Bait boxes, transferring a wild colony, safety.', 'Arnie trappola, trasferimento di una colonia selvatica, sicurezza.']]]],
['ELE101', 1, 'ELE', 4, ['Élevage I : aviculture et petits élevages', 'Livestock I: poultry and small livestock', 'Allevamento I: avicoltura e piccoli allevamenti'],
 ['Conduire un élevage avicole rentable et sain.', 'Run a healthy, profitable poultry unit.', 'Gestire un allevamento avicolo sano e redditizio.'], [
 ['T', 4, ['Bâtiment et équipement avicole', 'Poultry housing and equipment', 'Ricovero e attrezzatura avicola'], ['Densité, ventilation, litière, mangeoires, biosécurité à l\'entrée.', 'Stocking density, ventilation, litter, feeders, biosecurity at the entrance.', "Densità, ventilazione, lettiera, mangiatoie, biosicurezza all'ingresso."]],
 ['T', 4, ['Poulet de chair et pondeuses : conduite', 'Broilers and layers: management', 'Polli da carne e ovaiole: gestione'], ['Démarrage, croissance, ponte, registres de bande, indicateurs.', 'Brooding, growth, laying, batch records, indicators.', 'Avviamento, crescita, deposizione, registri di ciclo, indicatori.']],
 ['P', 6, ['Préparer un poulailler et recevoir les poussins', 'Preparing the house and receiving chicks', 'Preparare il pollaio e ricevere i pulcini'], ['Désinfection, vide sanitaire, chauffage, eau sucrée, contrôle du démarrage.', 'Disinfection, rest period, heating, sugared water, brooding check.', 'Disinfezione, vuoto sanitario, riscaldamento, acqua zuccherata, controllo avviamento.']],
 ['T', 4, ['Alimentation et formulation locale', 'Feeding and local formulation', 'Alimentazione e formulazione locale'], ['Maïs, soja, tourteaux, sons, concentrés : besoins et coût de la ration.', 'Maize, soya, oilcakes, bran, concentrates: needs and ration cost.', 'Mais, soia, panelli, crusca, concentrati: fabbisogni e costo della razione.']],
 ['P', 4, ["Fabrication d'aliment à la ferme", 'On-farm feed making', 'Produzione di mangime in azienda'], ['Pesée, mélange, stockage, contrôle de qualité des matières premières.', 'Weighing, mixing, storage, raw material quality check.', 'Pesatura, miscelazione, stoccaggio, controllo qualità delle materie prime.']],
 ['T', 4, ['Santé animale et plan de prophylaxie', 'Animal health and prevention plan', 'Sanità animale e piano di profilassi'], ['Maladies majeures (Newcastle, Gumboro, coccidiose), rôle du vétérinaire.', 'Major diseases (Newcastle, Gumboro, coccidiosis), role of the vet.', 'Malattie principali (Newcastle, Gumboro, coccidiosi), ruolo del veterinario.']],
 ['P', 4, ['Vaccination, déparasitage et registre sanitaire', 'Vaccination, deworming and health record', 'Vaccinazione, sverminazione e registro sanitario'], ['Chaîne du froid des vaccins, modes d\'administration, traçabilité.', 'Vaccine cold chain, administration methods, traceability.', 'Catena del freddo dei vaccini, modalità di somministrazione, tracciabilità.']],
 ['T', 4, ['Petits élevages : lapins, aulacodes, poulets locaux', 'Small livestock: rabbits, grasscutters, local chickens', 'Piccoli allevamenti: conigli, aulacodi, polli locali'], ['Logement, alimentation, reproduction, débouchés.', 'Housing, feeding, breeding, markets.', 'Ricovero, alimentazione, riproduzione, sbocchi.']],
 ['V', 6, ["Visite d'élevage et rentabilité d'une bande", 'Farm visit and batch profitability', 'Visita e redditività di un ciclo'], ["Relevé des chiffres réels d'un éleveur et calcul de la marge par bande.", "Collecting a farmer's real figures and computing batch margin.", "Raccolta dei dati reali di un allevatore e calcolo del margine per ciclo."]]]],
['TRV101', 1, 'TRV', 2, ['Communication, leadership et organisations paysannes', "Communication, leadership and farmers' organisations", 'Comunicazione, leadership e organizzazioni contadine'],
 ['Communiquer, diriger une équipe et travailler en groupe.', 'Communicate, lead a team and work in groups.', 'Comunicare, guidare una squadra e lavorare in gruppo.'], [
 ['T', 3, ['Communication efficace et négociation', 'Effective communication and negotiation', 'Comunicazione efficace e negoziazione'], ['Écoute, message clair, préparation et conduite d\'une négociation.', 'Listening, clear message, preparing and conducting a negotiation.', 'Ascolto, messaggio chiaro, preparazione e conduzione di una trattativa.']],
 ['P', 3, ['Jeux de rôle : vendre, négocier, gérer un conflit', 'Role play: selling, negotiating, handling conflict', 'Giochi di ruolo: vendere, negoziare, gestire un conflitto'], ['Situations réelles avec clients, fournisseurs et employés.', 'Real situations with customers, suppliers and staff.', 'Situazioni reali con clienti, fornitori e dipendenti.']],
 ['T', 3, ['GIC, coopératives (OHADA) et travail en groupe', 'Common initiative groups, co-ops (OHADA), group work', 'GIC, cooperative (OHADA) e lavoro di gruppo'], ['Formes d\'organisation, avantages (achats groupés, ventes), gouvernance.', 'Forms of organisation, benefits (joint buying and selling), governance.', 'Forme di organizzazione, vantaggi (acquisti e vendite collettive), governance.']],
 ['T', 3, ['Gestion du personnel : contrat, présence, motivation', 'Staff management: contract, attendance, motivation', 'Gestione del personale: contratto, presenze, motivazione'], ['Bases du droit du travail et des déclarations sociales (à vérifier avec un conseiller).', 'Basics of labour law and social contributions (check with an adviser).', 'Basi del diritto del lavoro e dei contributi sociali (da verificare con un consulente).']],
 ['P', 4, ['Animer une réunion et rédiger un procès-verbal', 'Running a meeting and writing minutes', 'Condurre una riunione e redigere un verbale'], ['Ordre du jour, prise de parole, décisions, procès-verbal signé.', 'Agenda, speaking turns, decisions, signed minutes.', 'Ordine del giorno, interventi, decisioni, verbale firmato.']],
 ['T', 2, ["Genre, jeunes et inclusion dans l'entreprise", 'Gender, youth and inclusion in business', "Genere, giovani e inclusione nell'impresa"], ['Place des femmes et des jeunes, accès aux ressources, bonnes pratiques.', 'Role of women and youth, access to resources, good practices.', 'Ruolo di donne e giovani, accesso alle risorse, buone pratiche.']],
 ['P', 2, ['Prise de parole en public', 'Public speaking', 'Parlare in pubblico'], ['Présenter son activité en 3 minutes devant le groupe.', 'Present your business in 3 minutes to the group.', 'Presentare la propria attività in 3 minuti davanti al gruppo.']]]],
['TRV102', 1, 'TRV', 2, ['Outils numériques et mobile money', 'Digital tools and mobile money', 'Strumenti digitali e mobile money'],
 ['Utiliser le téléphone pour vendre, payer et suivre son activité.', 'Use the phone to sell, pay and track the business.', "Usare il telefono per vendere, pagare e seguire l'attività."], [
 ['T', 3, ["Le smartphone au service de l'entreprise", 'The smartphone for business', "Lo smartphone al servizio dell'impresa"], ['Applications utiles, sécurité, sauvegardes, économie de données.', 'Useful apps, security, backups, saving data.', 'App utili, sicurezza, backup, risparmio di dati.']],
 ['P', 4, ['WhatsApp Business, photos produits et catalogue', 'WhatsApp Business, product photos, catalogue', 'WhatsApp Business, foto dei prodotti e catalogo'], ['Profil professionnel, photos nettes, catalogue, réponses rapides.', 'Business profile, sharp photos, catalogue, quick replies.', 'Profilo aziendale, foto nitide, catalogo, risposte rapide.']],
 ['T', 3, ['Mobile money : paiements, frais, sécurité', 'Mobile money: payments, fees, security', 'Mobile money: pagamenti, commissioni, sicurezza'], ['Encaisser, payer, frais de retrait, arnaques fréquentes, code secret.', 'Receiving, paying, withdrawal fees, common scams, PIN.', 'Incassare, pagare, commissioni di prelievo, truffe frequenti, codice segreto.']],
 ['P', 4, ['Tableur simple : ventes et dépenses', 'Simple spreadsheet: sales and expenses', 'Foglio di calcolo semplice: vendite e spese'], ['Tableau mensuel, sommes automatiques, graphique simple.', 'Monthly table, automatic sums, simple chart.', 'Tabella mensile, somme automatiche, grafico semplice.']],
 ['T', 2, ['Information de marché et météo sur téléphone', 'Market and weather information by phone', 'Informazioni di mercato e meteo dal telefono'], ['Sources fiables, groupes de prix, prévisions et décisions.', 'Reliable sources, price groups, forecasts and decisions.', 'Fonti affidabili, gruppi prezzi, previsioni e decisioni.']],
 ['P', 4, ['Créer sa page de vente en ligne simple', 'Creating a simple online sales page', 'Creare una semplice pagina di vendita online'], ['Page réseaux sociaux ou fiche commerce en ligne, prix, contact.', 'Social media page or online business listing, prices, contact.', 'Pagina social o scheda attività online, prezzi, contatti.']]]],
['ENV101', 1, 'ENV', 3, ['Agroécologie, climat et gestion de l\'eau', 'Agroecology, climate and water management', "Agroecologia, clima e gestione dell'acqua"],
 ['Produire durablement et s\'adapter au changement climatique.', 'Produce sustainably and adapt to climate change.', 'Produrre in modo sostenibile e adattarsi al cambiamento climatico.'], [
 ['T', 4, ["Principes de l'agroécologie", 'Principles of agroecology', "Principi dell'agroecologia"], ['Biodiversité, recyclage, sol vivant, réduction des intrants achetés.', 'Biodiversity, recycling, living soil, fewer purchased inputs.', 'Biodiversità, riciclo, suolo vivo, meno input acquistati.']],
 ['T', 4, ["Changement climatique : effets et adaptation dans l'Ouest", 'Climate change: effects and adaptation in the West', "Cambiamento climatico: effetti e adattamento nell'Ovest"], ['Pluies irrégulières, nouvelles maladies, variétés adaptées, calendrier.', 'Erratic rains, new diseases, adapted varieties, calendar.', 'Piogge irregolari, nuove malattie, varietà adatte, calendario.']],
 ['P', 4, ['Agroforesterie et haies vives', 'Agroforestry and live hedges', 'Agroforestazione e siepi vive'], ['Plantation d\'arbres utiles (fruitiers, fourragers, mellifères).', 'Planting useful trees (fruit, fodder, nectar).', 'Messa a dimora di alberi utili (da frutto, foraggeri, melliferi).']],
 ['T', 4, ["Gestion de l'eau : collecte et goutte-à-goutte", 'Water: harvesting and drip irrigation', 'Acqua: raccolta e irrigazione a goccia'], ['Besoins en eau, collecte des eaux de pluie, irrigation économe.', 'Water needs, rainwater harvesting, efficient irrigation.', 'Fabbisogno idrico, raccolta acqua piovana, irrigazione efficiente.']],
 ['P', 6, ["Installation d'un kit goutte-à-goutte", 'Installing a drip kit', 'Installazione di un kit a goccia'], ['Montage, réglage, entretien, calcul du coût par planche.', 'Assembly, adjustment, maintenance, cost per bed.', 'Montaggio, regolazione, manutenzione, costo per aiuola.']],
 ['T', 4, ['Déchets, valorisation et économie circulaire', 'Waste, recovery and circular economy', 'Rifiuti, valorizzazione ed economia circolare'], ['Compost, biodigesteur, emballages réutilisables, sous-produits.', 'Compost, biodigester, reusable packaging, by-products.', 'Compost, biodigestore, imballaggi riutilizzabili, sottoprodotti.']],
 ['V', 4, ["Visite d'une exploitation agroécologique", 'Visit to an agroecological farm', "Visita a un'azienda agroecologica"], ['Observation des pratiques et rapport de visite.', 'Observing practices and writing a visit report.', 'Osservazione delle pratiche e relazione di visita.']]]],
['PRA101', 1, 'PRA', 2, ['Pratique de terrain I (ferme-école)', 'Field practice I (farm school)', 'Pratica sul campo I (fattoria-scuola)'],
 ['Appliquer les gestes techniques de base sur la ferme-école.', 'Apply basic technical skills on the farm school.', 'Applicare le tecniche di base nella fattoria-scuola.'], [
 ['P', 2, ['Accueil, sécurité et organisation de la ferme-école', 'Induction, safety and farm-school organisation', 'Accoglienza, sicurezza e organizzazione della fattoria-scuola'], ['Règlement, équipements de protection, répartition des équipes.', 'Rules, protective equipment, team allocation.', 'Regolamento, dispositivi di protezione, suddivisione delle squadre.']],
 ['P', 6, ['Rotation sur les ateliers : champ, rucher, élevage', 'Rotation across workshops: field, apiary, livestock', 'Rotazione nei laboratori: campo, apiario, allevamento'], ['Une demi-journée par atelier avec fiche d\'observation.', 'Half a day per workshop with an observation sheet.', "Mezza giornata per laboratorio con scheda di osservazione."]],
 ['P', 6, ['Parcelle individuelle : de la préparation à la récolte', 'Individual plot: from preparation to harvest', 'Parcella individuale: dalla preparazione al raccolto'], ['Chaque stagiaire gère une planche et note ses coûts et sa récolte.', 'Each trainee manages a bed and records costs and harvest.', 'Ogni allievo gestisce un\'aiuola e registra costi e raccolto.']],
 ['P', 4, ['Carnet de pratique et observations', 'Practice logbook and observations', 'Quaderno di pratica e osservazioni'], ['Tenue quotidienne du carnet, photos datées, difficultés rencontrées.', 'Daily logbook, dated photos, difficulties met.', 'Quaderno giornaliero, foto datate, difficoltà incontrate.']],
 ['T', 2, ['Bilan collectif et auto-évaluation', 'Group review and self-assessment', 'Bilancio collettivo e autovalutazione'], ['Ce qui a marché, ce qui est à améliorer, objectifs du semestre 2.', 'What worked, what to improve, goals for semester 2.', 'Cosa ha funzionato, cosa migliorare, obiettivi del semestre 2.']]]],
['GES201', 2, 'GES', 4, ["Plan d'affaires et financement", 'Business plan and funding', 'Business plan e finanziamento'],
 ["Construire un plan d'affaires crédible et trouver le financement adapté.", 'Build a credible business plan and find suitable funding.', 'Costruire un business plan credibile e trovare il finanziamento adatto.'], [
 ['T', 4, ["Structure d'un plan d'affaires", 'Business plan structure', 'Struttura di un business plan'], ['Résumé, marché, production, organisation, chiffres, risques.', 'Summary, market, production, organisation, figures, risks.', 'Sintesi, mercato, produzione, organizzazione, numeri, rischi.']],
 ['T', 4, ['Prévisions financières : investissements et trésorerie', 'Financial forecasts: investment and cash flow', 'Previsioni finanziarie: investimenti e tesoreria'], ['Plan d\'investissement, compte de résultat prévisionnel, besoin en fonds de roulement.', 'Investment plan, forecast income statement, working capital need.', 'Piano degli investimenti, conto economico previsionale, fabbisogno di capitale circolante.']],
 ['P', 6, ['Atelier : plan de trésorerie sur 12 mois', 'Workshop: 12-month cash-flow plan', 'Laboratorio: piano di tesoreria a 12 mesi'], ['Entrées et sorties mois par mois, mois difficiles, solutions.', 'Monthly cash in and out, difficult months, solutions.', 'Entrate e uscite mese per mese, mesi difficili, soluzioni.']],
 ['T', 4, ['Sources de financement : épargne, tontines, microfinance, banques', 'Funding: savings, tontines, microfinance, banks', 'Fonti di finanziamento: risparmio, tontine, microfinanza, banche'], ['Coût réel du crédit, garanties, échéancier, surendettement.', 'True cost of credit, guarantees, repayment schedule, over-indebtedness.', 'Costo reale del credito, garanzie, piano di rimborso, sovraindebitamento.']],
 ['T', 4, ["Programmes d'appui et appels à projets", 'Support programmes and calls for proposals', 'Programmi di sostegno e bandi'], ['Programmes publics, ONG et bailleurs : critères, calendrier, pièces.', 'Public programmes, NGOs and donors: criteria, timing, documents.', 'Programmi pubblici, ONG e finanziatori: criteri, calendario, documenti.']],
 ['P', 6, ['Rédiger une demande de financement', 'Writing a funding application', 'Redigere una domanda di finanziamento'], ['Dossier complet sur un cas réel, relecture croisée.', 'Complete file on a real case, peer review.', 'Fascicolo completo su un caso reale, revisione incrociata.']],
 ['T', 4, ['Relation avec la banque et suivi du crédit', 'Bank relationship and loan follow-up', 'Rapporto con la banca e gestione del credito'], ['Préparer un rendez-vous, documents demandés, remboursements.', 'Preparing a meeting, documents required, repayments.', 'Preparare un incontro, documenti richiesti, rimborsi.']],
 ['P', 8, ['Présentation (pitch) devant un jury', 'Pitch before a panel', 'Presentazione (pitch) davanti a una giuria'], ['Pitch de 5 minutes, questions-réponses, amélioration.', '5-minute pitch, Q&A, improvement.', 'Pitch di 5 minuti, domande e risposte, miglioramento.']]]],
['GES202', 2, 'GES', 3, ['Droit des affaires OHADA, fiscalité et obligations', 'OHADA business law, tax and obligations', 'Diritto commerciale OHADA, fisco e obblighi'],
 ['Créer et gérer une entreprise en règle.', 'Set up and run a compliant business.', "Costituire e gestire un'impresa in regola."], [
 ['T', 4, ["Formes d'entreprise OHADA : entreprise individuelle, SARL, SA, coopérative", 'OHADA business forms: sole trader, SARL, SA, cooperative', "Forme d'impresa OHADA: ditta individuale, SARL, SA, cooperativa"], ['Avantages, coûts, responsabilité des associés, gouvernance.', "Advantages, costs, partners' liability, governance.", 'Vantaggi, costi, responsabilità dei soci, governance.']],
 ['T', 4, ['Création et immatriculation (CFCE, RCCM, NIU)', 'Set-up and registration (CFCE, RCCM, NIU)', 'Costituzione e registrazione (CFCE, RCCM, NIU)'], ['Étapes, pièces, délais ; vérifier les règles à jour au guichet.', 'Steps, documents, timing; check current rules at the one-stop shop.', 'Passaggi, documenti, tempi; verificare le regole aggiornate allo sportello.']],
 ['T', 4, ['Fiscalité de la petite entreprise', 'Small business taxation', 'Fiscalità della piccola impresa'], ['Régimes, déclarations, TVA ; vérifier chaque année la loi de finances.', 'Tax regimes, returns, VAT; check the finance law every year.', 'Regimi, dichiarazioni, IVA; verificare ogni anno la legge finanziaria.']],
 ['T', 4, ['Obligations sociales et contrats', 'Social obligations and contracts', 'Obblighi sociali e contratti'], ['Contrat de travail, affiliation sociale, contrats commerciaux simples.', 'Employment contract, social security registration, simple trade contracts.', 'Contratto di lavoro, iscrizione previdenziale, contratti commerciali semplici.']],
 ['T', 4, ['Normes, autorisations et agréments du secteur', 'Standards, permits and sector approvals', 'Norme, autorizzazioni e abilitazioni di settore'], ['Qui délivre quoi (agriculture, élevage, commerce, normalisation) ; matrice des autorisations.', 'Who issues what (agriculture, livestock, trade, standards); permits matrix.', 'Chi rilascia cosa (agricoltura, allevamento, commercio, normazione); matrice delle autorizzazioni.']],
 ['P', 6, ["Étude de cas : le dossier de création d'une SARL", 'Case study: the set-up file of an SARL', 'Caso di studio: il fascicolo di costituzione di una SARL'], ['Lecture guidée de statuts, PV, déclarations (exemple CAPROFIS SARL).', 'Guided reading of articles, minutes, declarations (CAPROFIS SARL example).', 'Lettura guidata di statuto, verbali, dichiarazioni (esempio CAPROFIS SARL).']],
 ['P', 4, ['Remplir une déclaration et un contrat type', 'Filling in a return and a model contract', 'Compilare una dichiarazione e un contratto tipo'], ['Exercice sur formulaires vierges, erreurs fréquentes.', 'Exercise on blank forms, common mistakes.', 'Esercizio su moduli vuoti, errori frequenti.']]]],
['COM201', 2, 'COM', 3, ['Marketing, vente et marchés locaux', 'Marketing, sales and local markets', 'Marketing, vendita e mercati locali'],
 ['Vendre mieux et fidéliser les clients.', 'Sell better and keep customers.', 'Vendere meglio e fidelizzare i clienti.'], [
 ['T', 4, ['Connaître son client et segmenter', 'Knowing and segmenting customers', 'Conoscere e segmentare i clienti'], ['Ménages, restaurants, revendeurs, institutions : besoins et pouvoir d\'achat.', 'Households, restaurants, retailers, institutions: needs and buying power.', "Famiglie, ristoranti, rivenditori, istituzioni: bisogni e potere d'acquisto."]],
 ['T', 4, ['Produit, prix, distribution, communication (4P)', 'Product, price, place, promotion (4P)', 'Prodotto, prezzo, distribuzione, comunicazione (4P)'], ['Fixer un prix à partir du prix de revient et du marché.', 'Setting a price from cost price and market.', 'Fissare un prezzo dal prezzo di costo e dal mercato.']],
 ['P', 6, ['Emballage, étiquette et marque', 'Packaging, label and brand', 'Confezione, etichetta e marchio'], ['Mentions obligatoires, image de marque, essais d\'emballages.', 'Mandatory information, brand image, packaging trials.', 'Indicazioni obbligatorie, immagine di marca, prove di confezione.']],
 ['T', 4, ['Circuits de vente : marchés périodiques, revendeurs, institutions', 'Sales channels: periodic markets, retailers, institutions', 'Canali di vendita: mercati periodici, rivenditori, istituzioni'], ['Jours de marché, contrats avec écoles et hôtels, vente directe.', 'Market days, contracts with schools and hotels, direct sales.', 'Giorni di mercato, contratti con scuole e alberghi, vendita diretta.']],
 ['P', 6, ['Vente sur un marché réel et bilan', 'Selling at a real market and review', 'Vendita su un mercato reale e bilancio'], ['Stand, accueil, encaissement, bilan des ventes et des retours clients.', 'Stall, welcome, cashing, review of sales and feedback.', 'Banco, accoglienza, incasso, bilancio vendite e opinioni dei clienti.']],
 ['T', 3, ['Service client et fidélisation', 'Customer service and loyalty', 'Servizio clienti e fidelizzazione'], ['Qualité constante, réclamations, carnet de clients, offres.', 'Consistent quality, complaints, customer list, offers.', 'Qualità costante, reclami, rubrica clienti, offerte.']],
 ['P', 3, ['Plan marketing de son produit', 'Marketing plan for your product', 'Piano di marketing del proprio prodotto'], ['Une page : cible, prix, canaux, message, budget.', 'One page: target, price, channels, message, budget.', 'Una pagina: target, prezzo, canali, messaggio, budget.']]]],
['COM202', 2, 'COM', 3, ['Import-export, logistique et réglementation', 'Import-export, logistics and regulations', 'Import-export, logistica e normative'],
 ["Préparer une opération d'import ou d'export en règle et rentable.", 'Prepare a compliant, profitable import or export operation.', "Preparare un'operazione di import o export in regola e redditizia."], [
 ['T', 4, ['Bases du commerce international, CEMAC et ZLECAf', 'International trade basics, CEMAC and AfCFTA', 'Basi del commercio internazionale, CEMAC e ZLECAf'], ['Zones de libre-échange, règles d\'origine, opportunités régionales.', 'Free trade areas, rules of origin, regional opportunities.', "Aree di libero scambio, regole d'origine, opportunità regionali."]],
 ['T', 4, ["Procédures d'import-export et documents", 'Import-export procedures and documents', 'Procedure e documenti di import-export'], ['Facture, certificat d\'origine, certificat phytosanitaire, guichet unique.', 'Invoice, certificate of origin, phytosanitary certificate, single window.', "Fattura, certificato d'origine, certificato fitosanitario, sportello unico."]],
 ['T', 4, ['Incoterms, paiement international et risques', 'Incoterms, international payment and risks', 'Incoterm, pagamenti internazionali e rischi'], ['EXW, FOB, CIF, DAP ; virement, crédit documentaire ; change.', 'EXW, FOB, CIF, DAP; transfer, letter of credit; exchange rate.', 'EXW, FOB, CIF, DAP; bonifico, credito documentario; cambio.']],
 ['T', 4, ["Normes de qualité pour l'export (UE, Italie)", 'Quality standards for export (EU, Italy)', "Norme di qualità per l'export (UE, Italia)"], ['Traçabilité, résidus, étiquetage, contrôles à l\'arrivée.', 'Traceability, residues, labelling, checks on arrival.', "Tracciabilità, residui, etichettatura, controlli all'arrivo."]],
 ['T', 4, ['Logistique, transport et chaîne du froid', 'Logistics, transport and cold chain', 'Logistica, trasporto e catena del freddo'], ['Groupage, transitaire, port de Douala, assurance, délais.', 'Consolidation, forwarder, port of Douala, insurance, lead times.', 'Groupage, spedizioniere, porto di Douala, assicurazione, tempi.']],
 ['P', 6, ['Étude de cas : exporter du miel ou importer du matériel', 'Case study: exporting honey or importing equipment', 'Caso di studio: esportare miele o importare attrezzature'], ['Étapes, documents, coûts et calendrier d\'une opération réelle.', 'Steps, documents, costs and timeline of a real operation.', "Passaggi, documenti, costi e calendario di un'operazione reale."]],
 ['P', 4, ['Calcul d\'un prix rendu (logistique et droits)', 'Calculating a landed price (logistics and duties)', 'Calcolo di un prezzo reso (logistica e dazi)'], ['Tableau de calcul du prix départ au prix rendu destination.', 'Calculation sheet from ex-works to delivered price.', 'Tabella di calcolo dal prezzo franco partenza al prezzo reso.']]]],
['TRA201', 2, 'TRA', 4, ['Transformation agroalimentaire, hygiène et qualité', 'Food processing, hygiene and quality', 'Trasformazione agroalimentare, igiene e qualità'],
 ['Transformer les produits agricoles en produits sûrs et vendables.', 'Turn farm produce into safe, saleable products.', 'Trasformare i prodotti agricoli in prodotti sicuri e vendibili.'], [
 ['T', 4, ['Principes de conservation des aliments', 'Food preservation principles', 'Principi di conservazione degli alimenti'], ['Séchage, chaleur, sucre, sel, acidité, froid : pourquoi ça conserve.', 'Drying, heat, sugar, salt, acidity, cold: why they preserve.', 'Essiccazione, calore, zucchero, sale, acidità, freddo: perché conservano.']],
 ['T', 4, ['Hygiène, bonnes pratiques et HACCP simplifié', 'Hygiene, good practices and simplified HACCP', 'Igiene, buone pratiche e HACCP semplificato'], ['Locaux, personnel, eau, nettoyage, points critiques, enregistrements.', 'Premises, staff, water, cleaning, critical points, records.', 'Locali, personale, acqua, pulizia, punti critici, registrazioni.']],
 ['P', 6, ['Fruits : jus, confitures, séchage', 'Fruit: juice, jam, drying', 'Frutta: succhi, marmellate, essiccazione'], ['Ananas, mangue, avocat, prune : recettes, rendement, conditionnement.', 'Pineapple, mango, avocado, plum: recipes, yield, packing.', 'Ananas, mango, avocado, safou: ricette, resa, confezionamento.']],
 ['P', 6, ['Céréales et tubercules : farines, couscous, chips', 'Cereals and tubers: flours, couscous, chips', 'Cereali e tuberi: farine, cuscus, chips'], ['Maïs, manioc, pomme de terre, plantain : procédés et contrôle.', 'Maize, cassava, potato, plantain: processes and checks.', 'Mais, manioca, patata, platano: processi e controlli.']],
 ['T', 4, ['Équipement de transformation et dimensionnement', 'Processing equipment and sizing', 'Attrezzature di trasformazione e dimensionamento'], ['Choisir le matériel selon les volumes, coûts, énergie, entretien.', 'Choosing equipment by volume, cost, energy, maintenance.', 'Scegliere le attrezzature per volumi, costi, energia, manutenzione.']],
 ['P', 6, ['Fabriquer un produit et rédiger sa fiche technique', 'Making a product and writing its technical sheet', 'Realizzare un prodotto e redigerne la scheda tecnica'], ['Recette, rendement, coût, durée de conservation, étiquette.', 'Recipe, yield, cost, shelf life, label.', 'Ricetta, resa, costo, durata di conservazione, etichetta.']],
 ['T', 4, ['Normes, étiquetage et contrôle qualité', 'Standards, labelling and quality control', 'Norme, etichettatura e controllo qualità'], ['Normes nationales, mentions obligatoires, lots, traçabilité.', 'National standards, mandatory information, batches, traceability.', 'Norme nazionali, indicazioni obbligatorie, lotti, tracciabilità.']],
 ['V', 6, ["Visite d'une unité de transformation", 'Visit to a processing unit', "Visita a un'unità di trasformazione"], ['Organisation, flux, hygiène, coûts ; rapport de visite.', 'Organisation, flows, hygiene, costs; visit report.', 'Organizzazione, flussi, igiene, costi; relazione di visita.']]]],
['API201', 2, 'API', 2, ['Apiculture II : produits de la ruche', 'Beekeeping II: hive products', "Apicoltura II: prodotti dell'alveare"],
 ['Récolter, transformer et vendre miel, cire et propolis de qualité.', 'Harvest, process and sell quality honey, wax and propolis.', 'Raccogliere, trasformare e vendere miele, cera e propoli di qualità.'], [
 ['T', 3, ['Récolter le miel au bon moment', 'Harvesting honey at the right time', 'Raccogliere il miele al momento giusto'], ['Rayons operculés, saisons de miellée, respect de la colonie.', 'Capped combs, flow seasons, respecting the colony.', 'Favi opercolati, stagioni di raccolto, rispetto della colonia.']],
 ['P', 5, ['Extraction, filtration, maturation et conditionnement', 'Extraction, filtering, settling and packing', 'Estrazione, filtrazione, maturazione e confezionamento'], ['Pressage ou extracteur, maturateur, pots propres, étiquette, lot.', 'Pressing or extractor, settling tank, clean jars, label, batch.', 'Torchiatura o smielatore, maturatore, vasetti puliti, etichetta, lotto.']],
 ['T', 3, ['Qualité du miel : humidité, fermentation, fraudes', 'Honey quality: moisture, fermentation, fraud', 'Qualità del miele: umidità, fermentazione, frodi'], ['Réfractomètre, stockage, falsifications courantes et contrôle.', 'Refractometer, storage, common adulteration and checks.', 'Rifrattometro, conservazione, adulterazioni comuni e controlli.']],
 ['P', 4, ['Cire, propolis et produits dérivés', 'Wax, propolis and by-products', 'Cera, propoli e prodotti derivati'], ['Fonte de la cire, bougies, baumes, récolte de propolis.', 'Melting wax, candles, balms, propolis collection.', 'Fusione della cera, candele, balsami, raccolta della propoli.']],
 ['T', 2, ["Marché du miel et indication d'origine", 'Honey market and origin labels', "Mercato del miele e indicazione d'origine"], ["Prix, clients, exemple d'indication géographique (miel blanc d'Oku).", 'Prices, customers, example of a geographical indication (Oku white honey).', "Prezzi, clienti, esempio di indicazione geografica (miele bianco di Oku)."]],
 ['P', 3, ["Rentabilité d'un rucher de 20 ruches", 'Profitability of a 20-hive apiary', 'Redditività di un apiario di 20 arnie'], ['Investissement, production attendue, prix, marge : calcul guidé.', 'Investment, expected output, price, margin: guided calculation.', 'Investimento, produzione attesa, prezzo, margine: calcolo guidato.']]]],
['ELE201', 2, 'ELE', 2, ['Élevage II : porcs, petits ruminants, pisciculture', 'Livestock II: pigs, small ruminants, fish farming', 'Allevamento II: suini, piccoli ruminanti, piscicoltura'],
 ['Choisir et conduire un atelier d\'élevage diversifié.', 'Choose and run a diversified livestock unit.', 'Scegliere e gestire un allevamento diversificato.'], [
 ['T', 4, ['Porciculture : bâtiment, alimentation, reproduction', 'Pig farming: housing, feeding, breeding', 'Suinicoltura: ricovero, alimentazione, riproduzione'], ['Biosécurité contre la peste porcine africaine, truies, porcelets, engraissement.', 'Biosecurity against African swine fever, sows, piglets, fattening.', 'Biosicurezza contro la peste suina africana, scrofe, suinetti, ingrasso.']],
 ['T', 3, ['Chèvres et moutons : conduite et santé', 'Goats and sheep: management and health', 'Capre e pecore: gestione e salute'], ['Logement, pâturage, reproduction, maladies courantes.', 'Housing, grazing, breeding, common diseases.', 'Ricovero, pascolo, riproduzione, malattie comuni.']],
 ['T', 3, ['Pisciculture en étang (tilapia, clarias)', 'Pond fish farming (tilapia, catfish)', 'Piscicoltura in stagno (tilapia, clarias)'], ['Site, étang, alevins, alimentation, récolte, vente.', 'Site, pond, fingerlings, feeding, harvest, sale.', 'Sito, stagno, avannotti, alimentazione, raccolta, vendita.']],
 ['V', 6, ["Visite d'élevages porcins et piscicoles", 'Visit to pig and fish farms', 'Visita ad allevamenti suini e ittici'], ['Observation, échanges, comparaison des coûts.', 'Observation, discussion, cost comparison.', 'Osservazione, confronto, paragone dei costi.']],
 ['P', 4, ["Plan de production et budget d'un atelier", 'Production plan and budget of a unit', 'Piano di produzione e budget di un allevamento'], ['Effectifs, calendrier, aliment, santé, recettes et marge.', 'Numbers, calendar, feed, health, income and margin.', 'Numero di capi, calendario, mangime, salute, ricavi e margine.']]]],
['MEC201', 2, 'MEC', 2, ['Mécanisation, entretien et génie rural', 'Mechanisation, maintenance and rural engineering', 'Meccanizzazione, manutenzione e ingegneria rurale'],
 ['Choisir, entretenir et rentabiliser outils, machines et petits ouvrages.', 'Choose, maintain and pay back tools, machines and small structures.', 'Scegliere, mantenere e rendere redditizi attrezzi, macchine e piccole opere.'], [
 ['T', 3, ['Outils et machines pour petites exploitations', 'Tools and machines for small farms', 'Attrezzi e macchine per piccole aziende'], ['Motoculteur, égreneuse, moulin, pompe, tricycle de transport.', 'Power tiller, sheller, mill, pump, cargo tricycle.', 'Motocoltivatore, sgranatrice, mulino, pompa, triciclo da trasporto.']],
 ['P', 5, ['Entretien de base des moteurs et machines', 'Basic engine and machine maintenance', 'Manutenzione di base di motori e macchine'], ['Vidange, filtres, graissage, carnet d\'entretien, pannes simples.', 'Oil change, filters, greasing, maintenance log, simple faults.', "Cambio olio, filtri, ingrassaggio, libretto di manutenzione, guasti semplici."]],
 ['T', 3, ['Petits ouvrages ruraux : magasin, séchoir, poulailler', 'Small rural structures: store, dryer, poultry house', 'Piccole opere rurali: magazzino, essiccatoio, pollaio'], ['Plans simples, matériaux locaux, devis.', 'Simple plans, local materials, estimates.', 'Progetti semplici, materiali locali, preventivi.']],
 ['T', 3, ['Énergie à la ferme : solaire et biogaz', 'On-farm energy: solar and biogas', 'Energia in azienda: solare e biogas'], ['Besoins, dimensionnement simple, coûts, entretien.', 'Needs, simple sizing, costs, maintenance.', 'Fabbisogni, dimensionamento semplice, costi, manutenzione.']],
 ['P', 4, ['Choisir et rentabiliser un équipement (location, prestations)', 'Choosing and paying back equipment (hire, services)', "Scegliere e ammortizzare un'attrezzatura (noleggio, servizi)"], ['Coût horaire, amortissement, prestations à des tiers.', 'Hourly cost, depreciation, services to third parties.', 'Costo orario, ammortamento, servizi a terzi.']],
 ['T', 2, ['Sécurité au travail avec les machines', 'Work safety with machines', 'Sicurezza sul lavoro con le macchine'], ['Protections, règles, gestes à éviter, premiers secours.', 'Guards, rules, unsafe actions, first aid.', 'Protezioni, regole, gesti da evitare, primo soccorso.']]]],
['PRA201', 2, 'PRA', 3, ["Projet d'entreprise (mémoire) et soutenance", 'Business project (dissertation) and defence', "Progetto d'impresa (tesi) e discussione"],
 ["Rédiger et défendre le projet d'entreprise personnel.", 'Write and defend your own business project.', "Redigere e discutere il proprio progetto d'impresa."], [
 ['T', 4, ["Méthodologie du projet d'entreprise", 'Business project methodology', "Metodologia del progetto d'impresa"], ['Plan type, collecte de données, calendrier, critères d\'évaluation.', 'Standard outline, data collection, timeline, assessment criteria.', 'Schema tipo, raccolta dati, calendario, criteri di valutazione.']],
 ['P', 10, ['Rédaction encadrée du projet', 'Supervised writing of the project', 'Redazione guidata del progetto'], ['Séances de rédaction avec retour de l\'enseignant.', 'Writing sessions with teacher feedback.', 'Sessioni di scrittura con riscontro del docente.']],
 ['P', 8, ['Tutorat individuel', 'Individual tutoring', 'Tutoraggio individuale'], ['Rendez-vous individuels, vérification des chiffres.', 'One-to-one meetings, checking figures.', 'Incontri individuali, verifica dei numeri.']],
 ['P', 8, ['Soutenance devant une commission', 'Defence before a board', 'Discussione davanti a una commissione'], ['Présentation de 15 minutes, questions, délibération.', '15-minute presentation, questions, deliberation.', 'Presentazione di 15 minuti, domande, deliberazione.']]]],
['PRA202', 2, 'PRA', 4, ['Stage en entreprise (4 semaines)', 'Internship (4 weeks)', 'Stage in azienda (4 settimane)'],
 ['Vivre le fonctionnement réel d\'une entreprise agroalimentaire.', 'Experience how a real agri-food business works.', "Vivere il funzionamento reale di un'impresa agroalimentare."], [
 ['P', 8, ['Préparation du stage et convention', 'Internship preparation and agreement', 'Preparazione dello stage e convenzione'], ['Choix de la structure d\'accueil, convention tripartite, objectifs.', 'Choosing the host, three-party agreement, goals.', 'Scelta della struttura ospitante, convenzione tripartita, obiettivi.']],
 ['P', 100, ['Stage en entreprise ou exploitation', 'Internship in a business or farm', 'Stage in azienda o fattoria'], ['Participation aux tâches, carnet de stage, visite de l\'enseignant.', 'Taking part in tasks, internship log, teacher visit.', 'Partecipazione alle attività, quaderno di stage, visita del docente.']],
 ['P', 12, ['Rapport de stage et présentation', 'Internship report and presentation', 'Relazione di stage e presentazione'], ['Rapport écrit, évaluation du maître de stage, présentation orale.', 'Written report, host supervisor assessment, oral presentation.', 'Relazione scritta, valutazione del tutor aziendale, presentazione orale.']]]]
];
/* parcours : [code, format short|int|full, [nom fr,en,it], [description fr,en,it], matières, sujets (cours courts), public, prérequis] */
const ACAD_PROGS = [
['FC-01', 'full', ['Entrepreneur agroalimentaire CAPROFIS', 'CAPROFIS agri-food entrepreneur', 'Imprenditore agroalimentare CAPROFIS'],
 ["Parcours complet en 2 semestres + stage : production (végétale, apicole, animale), transformation, commerce et import-export, gestion et financement. À la fin, chaque stagiaire présente son projet d'entreprise.", 'Full path over 2 semesters + internship: crop, bee and livestock production, processing, trade and import-export, management and funding. At the end each trainee defends a business project.', "Percorso completo in 2 semestri + stage: produzione (vegetale, apicola, animale), trasformazione, commercio e import-export, gestione e finanziamento. Alla fine ogni allievo discute il proprio progetto d'impresa."],
 'GES101,GES102,AGR101,AGR102,API101,ELE101,TRV101,TRV102,ENV101,PRA101,GES201,GES202,COM201,COM202,TRA201,API201,ELE201,MEC201,PRA201,PRA202', '', 'Jeunes et adultes porteurs de projet / Young people and adults with a project / Giovani e adulti con un progetto', 'Savoir lire, écrire et calculer / Literacy and numeracy / Saper leggere, scrivere e fare di conto'],
['CI-01', 'int', ['Apiculteur-entrepreneur', 'Beekeeper-entrepreneur', 'Apicoltore-imprenditore'], ["Installer un rucher, produire et vendre le miel, tenir ses comptes.", 'Set up an apiary, produce and sell honey, keep accounts.', "Installare un apiario, produrre e vendere il miele, tenere i conti."], 'API101,API201,GES101,GES102', '', '', ''],
['CI-02', 'int', ['Gérer une petite entreprise agroalimentaire', 'Running a small agri-food business', "Gestire una piccola impresa agroalimentare"], ['Idée, comptabilité, plan d\'affaires, obligations légales et vente.', 'Idea, bookkeeping, business plan, legal duties and sales.', "Idea, contabilità, business plan, obblighi di legge e vendita."], 'GES101,GES102,GES201,GES202,COM201', '', '', ''],
['CI-03', 'int', ['Éleveur-entrepreneur', 'Livestock entrepreneur', 'Allevatore-imprenditore'], ['Aviculture, porcs, petits ruminants, pisciculture et gestion de l\'atelier.', 'Poultry, pigs, small ruminants, fish farming and unit management.', "Avicoltura, suini, piccoli ruminanti, piscicoltura e gestione dell'allevamento."], 'ELE101,ELE201,GES102,ENV101', '', '', ''],
['CI-04', 'int', ['Transformateur agroalimentaire', 'Food processor', 'Trasformatore agroalimentare'], ['Transformer, emballer et vendre localement ou à l\'export.', 'Process, pack and sell locally or for export.', "Trasformare, confezionare e vendere sul mercato locale o all'estero."], 'TRA201,GES102,COM201,COM202', '', '', ''],
['CI-05', 'int', ['Maraîcher et producteur vivrier', 'Vegetable and food crop grower', 'Orticoltore e produttore di colture alimentari'], ['Sol, cultures de l\'Ouest, eau et petite mécanisation.', 'Soil, crops of the West, water and small-scale mechanisation.', "Suolo, colture dell'Ovest, acqua e piccola meccanizzazione."], 'AGR101,AGR102,ENV101,MEC201', '', '', ''],
['CB-01', 'short', ['Démarrer un rucher', 'Starting an apiary', 'Avviare un apiario'], ['Biologie, ruches kényanes, sécurité, première visite.', 'Biology, top-bar hives, safety, first inspection.', 'Biologia, arnie kenyote, sicurezza, prima visita.'], '', 'API101-01,API101-03,API101-04,API101-05', '', ''],
['CB-02', 'short', ['Compost et fertilité des sols', 'Compost and soil fertility', 'Compost e fertilità del suolo'], ['Comprendre son sol et fabriquer un bon compost.', 'Understand your soil and make good compost.', 'Capire il proprio suolo e fare un buon compost.'], '', 'AGR101-01,AGR101-03,AGR101-04', '', ''],
['CB-03', 'short', ['Caisse et comptabilité simple', 'Cash book and simple bookkeeping', 'Cassa e contabilità semplice'], ['Cahier de caisse, mobile money et prix de revient.', 'Cash book, mobile money and cost price.', 'Libro cassa, mobile money e prezzo di costo.'], '', 'GES102-01,GES102-02,GES102-03,GES102-04', '', ''],
['CB-04', 'short', ['Hygiène et transformation des fruits', 'Hygiene and fruit processing', 'Igiene e trasformazione della frutta'], ['Bonnes pratiques d\'hygiène, jus, confitures et fruits séchés.', 'Good hygiene practice, juice, jam and dried fruit.', 'Buone pratiche igieniche, succhi, marmellate e frutta essiccata.'], '', 'TRA201-02,TRA201-03', '', ''],
['CB-05', 'short', ['Vendre au marché et par mobile money', 'Selling at market and via mobile money', 'Vendere al mercato e con il mobile money'], ['Circuits de vente, journée de vente réelle, paiements sûrs.', 'Sales channels, real market day, safe payments.', 'Canali di vendita, giornata di vendita reale, pagamenti sicuri.'], '', 'COM201-04,COM201-05,TRV102-03', '', ''],
['CB-06', 'short', ['Poulailler familial : démarrer une bande', 'Family poultry: starting a batch', 'Pollaio familiare: avviare un ciclo'], ['Bâtiment, réception des poussins, santé et vaccination.', 'Housing, receiving chicks, health and vaccination.', 'Ricovero, arrivo dei pulcini, salute e vaccinazione.'], '', 'ELE101-01,ELE101-03,ELE101-06,ELE101-07', '', ''],
['CB-07', 'short', ['Extraction et conditionnement du miel', 'Honey extraction and packing', 'Estrazione e confezionamento del miele'], ['Récolte, extraction, qualité et mise en pot.', 'Harvest, extraction, quality and jarring.', 'Raccolta, estrazione, qualità e invasettamento.'], '', 'API201-01,API201-02,API201-03', '', ''],
['CB-08', 'short', ['Créer son entreprise : démarches et fiscalité', 'Starting a business: formalities and tax', "Avviare un'impresa: pratiche e fisco"], ['Choisir la forme juridique, s\'immatriculer, connaître ses impôts.', 'Choose the legal form, register, know your taxes.', 'Scegliere la forma giuridica, registrarsi, conoscere le imposte.'], '', 'GES202-01,GES202-02,GES202-03', '', '']
];

/* CAPROFIS – Académie : parcours de formation de type universitaire (matières, crédits, théorie/pratique)
   Accès par identifiants : invité, étudiant, enseignant (+ enseignant administrateur). Données sur l'appareil.
   ATTENTION : sans serveur, la protection par mot de passe est légère (voir guide 22-GES-03). */
'use strict';
{
const SEED = '1.0';
const SK = 'acadU', TK = 'acadT', IDLE = 30 * 60e3;
const FMT = [opt('short', 'Cours court', 'Short course', 'Corso breve'), opt('int', 'Cours intensif', 'Intensive course', 'Corso intensivo'), opt('full', 'Formation complète', 'Full programme', 'Formazione completa')];
const ROLES = [opt('stu', 'Étudiant', 'Student', 'Studente'), opt('gst', 'Invité', 'Guest', 'Ospite'), opt('doc', 'Enseignant', 'Teacher', 'Docente')];
const KIND = [opt('T', 'Théorie', 'Theory', 'Teoria'), opt('P', 'Pratique', 'Practice', 'Pratica'), opt('V', 'Visite de terrain', 'Field visit', 'Visita sul campo')];
const LVL = [opt('pub', 'Tous (invités compris)', 'Everyone (guests too)', 'Tutti (anche ospiti)'), opt('stu', 'Étudiants inscrits + enseignants', 'Enrolled students + teachers', 'Studenti iscritti + docenti'), opt('doc', 'Enseignants seulement', 'Teachers only', 'Solo docenti')];
const GK = [opt('cc', 'Contrôle continu', 'Continuous assessment', 'Prova in itinere'), opt('exam', 'Examen final', 'Final exam', 'Esame finale'), opt('prat', 'Validation pratique', 'Practical validation', 'Validazione pratica')];
const CST = [opt('plan', 'Prévue', 'Planned', 'Prevista'), opt('on', 'En cours', 'Ongoing', 'In corso'), opt('done', 'Terminée', 'Completed', 'Conclusa')];
const RST = [opt('new', 'Nouvelle', 'New', 'Nuova'), opt('cont', 'Contacté', 'Contacted', 'Contattato'), opt('enr', 'Inscrit', 'Enrolled', 'Iscritto'), opt('no', 'Sans suite', 'Closed', 'Senza seguito')];
const SEM = [opt('1', 'Semestre 1', 'Semester 1', 'Semestre 1'), opt('2', 'Semestre 2', 'Semester 2', 'Semestre 2')];
const AREAS = ACAD_AREAS.map(a => opt(a[0], a[1], a[2], a[3]));
const YN = [opt('1', 'Oui', 'Yes', 'Sì'), opt('0', 'Non', 'No', 'No')];

/* ---------- outils ---------- */
const E = App.esc, T = k => App.t(k);
const tx = (r, k) => (r && (r[k + '_' + App.lang] || r[k])) || '';
const codes = s => String(s || '').split(/[\s,;]+/).map(x => x.trim().toUpperCase()).filter(Boolean);
const subj = c => App.data.subjects.find(s => s.code === c);
const prog = c => App.data.progs.find(p => p.code === c);
const topicsOf = c => App.data.topics.filter(t => t.subj === c).sort((a, b) => (+a.ord || 0) - (+b.ord || 0));
const hrs = ts => ts.reduce((a, t) => { const h = +t.hours || 0; if (t.kind === 'T') a.T += h; else a.P += h; return a; }, {T: 0, P: 0});
const sHrs = s => hrs(topicsOf(s.code));
const pSubj = p => { const out = codes(p.subjects); for (const tc of codes(p.topics)) { const t = App.data.topics.find(x => x.code === tc); if (t && !out.includes(t.subj)) out.push(t.subj); } return out.map(subj).filter(Boolean); };
const pTopics = p => codes(p.topics).length ? codes(p.topics).map(c => App.data.topics.find(t => t.code === c)).filter(Boolean) : pSubj(p).flatMap(s => topicsOf(s.code));
const pCr = p => p.fmt === 'short' ? 0 : pSubj(p).reduce((a, s) => a + (+s.cr || 0), 0);
const pH = p => hrs(pTopics(p));
const pDur = p => { if (tx(p, 'dur')) return tx(p, 'dur'); const h = pH(p), n = h.T + h.P;
  if (p.fmt === 'short') return `≈ ${Math.max(1, Math.ceil(n / 6))} ${T('days')} (${n} h)`;
  if (p.fmt === 'int') return `≈ ${Math.max(1, Math.ceil(n / 35))} ${T('weeksFT')} (${n} h)`;
  const st = pTopics(p).filter(t => t.subj === 'PRA202').reduce((a, t) => a + (+t.hours || 0), 0);
  return `2 ${T('semesters')} · ≈ ${Math.ceil((n - st) / 30)} ${T('weeks30')}${st ? ' + ' + T('stage4') : ''} (${n} h)`; };
const certOf = p => T({short: 'certShort', int: 'certInt', full: 'certFull'}[p.fmt] || 'certShort');
const progOpts = () => App.data.progs.map(p => ({v: p.code, l: `${p.code} – ${tx(p, 'name')}`}));
const subjOpts = () => App.data.subjects.slice().sort((a, b) => a.code > b.code ? 1 : -1).map(s => ({v: s.code, l: `${s.code} – ${tx(s, 'name')}`}));
const cohOpts = () => App.data.cohorts.map(c => ({v: c.code, l: `${c.code} – ${c.prog || ''}`}));
const stuOpts = () => App.data.users.filter(u => u.role === 'stu').map(u => ({v: u.id, l: u.name}));
const chip = (txt, cls) => `<span class="chip ${cls || ''}">${E(txt)}</span>`;
const n1 = v => v == null ? '–' : App.num(v, 1);

/* ---------- SHA-256 (mot de passe jamais stocké en clair) ---------- */
const K256 = [0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2];
function sha256(str) {
  const b = new TextEncoder().encode(str), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n); m.set(b); m[l] = 0x80;
  const dv = new DataView(m.buffer); dv.setUint32(n - 4, (l * 8) >>> 0); dv.setUint32(n - 8, Math.floor(l / 0x20000000));
  const w = new Uint32Array(64), r = (x, k) => (x >>> k) | (x << (32 - k));
  let H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  for (let o = 0; o < n; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
    for (let i = 16; i < 64; i++) { const a = w[i - 15], c = w[i - 2]; w[i] = (w[i - 16] + (r(a, 7) ^ r(a, 18) ^ (a >>> 3)) + w[i - 7] + (r(c, 17) ^ r(c, 19) ^ (c >>> 10))) | 0; }
    let [A, B, C, D, Ee, F, G, Hh] = H;
    for (let i = 0; i < 64; i++) {
      const t1 = (Hh + (r(Ee, 6) ^ r(Ee, 11) ^ r(Ee, 25)) + ((Ee & F) ^ (~Ee & G)) + K256[i] + w[i]) | 0, t2 = ((r(A, 2) ^ r(A, 13) ^ r(A, 22)) + ((A & B) ^ (A & C) ^ (B & C))) | 0;
      Hh = G; G = F; F = Ee; Ee = (D + t1) | 0; D = C; C = B; B = A; A = (t1 + t2) | 0;
    }
    const X = [A, B, C, D, Ee, F, G, Hh]; H = H.map((h, i) => (h + X[i]) | 0);
  }
  return H.map(h => (h >>> 0).toString(16).padStart(8, '0')).join('');
}
const hashPw = (pw, salt) => { let h = sha256(salt + ':' + pw); for (let i = 0; i < 1500; i++) h = sha256(h + salt); return h; };
const setPw = (u, pw) => { u.salt = App.uid() + App.uid(); u.hash = hashPw(pw, u.salt); };

/* ---------- session ---------- */
const UI = {p: '', s: ''};   // parcours / matière ouverts (passage d'un onglet à l'autre)
const logout = () => { sessionStorage.removeItem(SK); sessionStorage.removeItem(TK); UI.p = UI.s = ''; };
const cur = () => {
  const id = sessionStorage.getItem(SK); if (!id) return null;
  if (Date.now() - (+sessionStorage.getItem(TK) || 0) > IDLE) { logout(); return null; }
  const u = App.get('users', id); if (!u || u.active === '0') { logout(); return null; }
  sessionStorage.setItem(TK, Date.now()); return u;
};
const role = () => (cur() || {}).role || '';
const isDoc = () => role() === 'doc';
const isAdm = () => isDoc() && cur().adm === '1';
const fails = {n: 0, until: 0};
const myProg = u => u && prog(u.prog || ((App.data.cohorts.find(c => c.code === u.cohort) || {}).prog));
const canSee = t => { const r = role(); if (r === 'doc') return true; if (t.lvl === 'doc') return false; if (t.lvl === 'pub') return true;
  if (r !== 'stu') return false; const p = myProg(cur()); return !!p && pTopics(p).some(x => x.code === t.code); };

/* ---------- résultats (note sur 20, validation à 10) ---------- */
const res = (u, s) => {
  const g = App.data.grades.filter(x => x.user === u.id && x.subj === s.code && x.score !== '' && x.score != null);
  const vals = k => g.filter(x => x.kind === k).map(x => +x.score);
  const cs = vals('cc'), es = vals('exam'), ps = vals('prat');
  const cc = cs.length ? cs.reduce((a, b) => a + b, 0) / cs.length : null, ex = es.length ? Math.max(...es) : null, pr = ps.length ? Math.max(...ps) : null;
  const fin = cc != null && ex != null ? cc * .4 + ex * .6 : (ex ?? cc), needP = sHrs(s).P > 0;
  return {cc, ex, pr, fin, needP, ok: fin != null && fin >= 10 && (!needP || (pr != null && pr >= 10))};
};
const summary = (u, p) => {
  const ss = p ? pSubj(p) : [], rs = ss.map(s => ({s, r: res(u, s)}));
  const earned = rs.filter(x => x.r.ok).reduce((a, x) => a + (+x.s.cr || 0), 0), tot = ss.reduce((a, s) => a + (+s.cr || 0), 0);
  const gr = rs.filter(x => x.r.fin != null), wsum = gr.reduce((a, x) => a + (+x.s.cr || 1), 0);
  const avg = wsum ? gr.reduce((a, x) => a + x.r.fin * (+x.s.cr || 1), 0) / wsum : null;
  const tps = p ? pTopics(p) : [], done = tps.filter(t => App.data.marks.some(m => m.user === u.id && m.topic === t.code)).length;
  return {rs, earned, tot, avg, done, nt: tps.length, complete: tot > 0 && earned >= tot};
};
const mention = v => v == null ? '' : v >= 16 ? T('mTB') : v >= 14 ? T('mB') : v >= 12 ? T('mAB') : v >= 10 ? T('mP') : T('mNo');
const bar = (v, max) => `<div class="acbar" role="progressbar" aria-valuenow="${v}" aria-valuemax="${max}"><i style="width:${max ? Math.min(100, v / max * 100) : 0}%"></i></div>`;

/* ---------- impressions ---------- */
const printProg = p => {
  const h = pH(p), rows = p.fmt === 'short' ? pTopics(p).map(t => `<tr><td>${E(t.code)}</td><td>${E(tx(t, 'title'))}</td><td>${E(App.lbl(KIND, t.kind))}</td><td class="n">${E(t.hours)}</td></tr>`).join('')
    : pSubj(p).map(s => { const x = sHrs(s); return `<tr><td>${E(s.code)}</td><td>${E(tx(s, 'name'))}</td><td>${E(s.sem ? 'S' + s.sem : '')}</td><td class="n">${E(s.cr)}</td><td class="n">${x.T}</td><td class="n">${x.P}</td></tr>`; }).join('');
  App.print(`<h2>${E(T('academy'))} – ${E(App.lbl(FMT, p.fmt))}</h2><h1>${E(p.code)} · ${E(tx(p, 'name'))}</h1><p>${E(tx(p, 'desc'))}</p>
    <p><b>${T('duration')} :</b> ${E(pDur(p))} · <b>${T('hoursTP')} :</b> ${h.T} / ${h.P}${p.fmt !== 'short' ? ` · <b>${T('credits')} :</b> ${pCr(p)}` : ''}</p>
    <table class="ptab"><thead><tr>${p.fmt === 'short' ? `<th>${T('code')}</th><th>${T('topic')}</th><th>${T('kind')}</th><th>h</th>` : `<th>${T('code')}</th><th>${T('subject')}</th><th>${T('sem')}</th><th>${T('cr')}</th><th>${T('hT')}</th><th>${T('hP')}</th>`}</tr></thead><tbody>${rows}</tbody></table>
    <p><b>${T('certificate')} :</b> ${E(certOf(p))}</p>${p.target ? `<p><b>${T('target')} :</b> ${E(p.target)}</p>` : ''}${p.prereq ? `<p><b>${T('prereq')} :</b> ${E(p.prereq)}</p>` : ''}
    <p><b>${T('fee')} :</b> ${p.fee ? E(App.money(p.fee)) : T('feeTbd')}</p><p class="muted">${T('creditRule')}</p>`);
};
const printLib = u => {
  const p = myProg(u); if (!p) { App.toast(T('noProg')); return; } const sm = summary(u, p);
  App.print(`<h2>${E(T('academy'))}</h2><h1>${T('libT')}</h1><p><b>${E(u.name)}</b> · ${E(p.code)} ${E(tx(p, 'name'))}${u.cohort ? ' · ' + E(u.cohort) : ''}</p>
    <table class="ptab"><thead><tr><th>${T('code')}</th><th>${T('subject')}</th><th>${T('cr')}</th><th>${T('gCc')}</th><th>${T('gEx')}</th><th>${T('gPr')}</th><th>${T('gFin')}</th><th>${T('result')}</th></tr></thead><tbody>
    ${sm.rs.map(({s, r}) => `<tr><td>${E(s.code)}</td><td>${E(tx(s, 'name'))}</td><td class="n">${E(s.cr)}</td><td class="n">${n1(r.cc)}</td><td class="n">${n1(r.ex)}</td><td class="n">${r.needP ? n1(r.pr) : '—'}</td><td class="n"><b>${n1(r.fin)}</b></td><td>${r.ok ? T('passed') : r.fin == null ? '' : T('notYet')}</td></tr>`).join('')}</tbody></table>
    <p><b>${T('creditsEarned')} :</b> ${sm.earned} / ${sm.tot} · <b>${T('avg')} :</b> ${n1(sm.avg)}/20 ${sm.avg != null ? '(' + E(mention(sm.avg)) + ')' : ''}</p>
    <p class="muted">${T('gradeRule')} ${T('printedOn')} ${App.fdate(App.today())}.</p>
    <p style="margin-top:40px;display:flex;justify-content:space-around"><span>${T('teacher')}<br><br>________________</span><span>${T('management')}<br><br>________________</span></p>`);
};
const printCert = u => {
  const p = myProg(u); if (!p) { App.toast(T('noProg')); return; }
  const sm = summary(u, p);
  if (p.fmt !== 'short' && !sm.complete) { App.toast(`${T('notComplete')} (${sm.earned}/${sm.tot})`); return; }
  const co = E(App.S('company'));
  App.print(`<div class="cert" style="text-align:center;padding:40px 30px;border:3px double #333;margin:10px"><h2 style="margin:0">${co}</h2>${App.coFull() ? `<p style="margin:4px 0 0">(${E(App.coFull())})</p>` : ''}<p>${E(T('academy'))}</p>
    <h1 style="margin:28px 0 8px">${E(certOf(p).toUpperCase())}</h1><p>${T('certTxt')}</p><h2 style="margin:14px 0">${E(u.name)}</h2><p>${T(p.fmt === 'short' ? 'certAttS' : 'certAttC')}</p><h3>« ${E(tx(p, 'name'))} »</h3>
    <p>${E(App.lbl(FMT, p.fmt))} · ${E(pDur(p))}${p.fmt !== 'short' ? ` · ${sm.earned} ${T('credits')}` : ''}${sm.avg != null && p.fmt !== 'short' ? ` · ${T('avg')} ${n1(sm.avg)}/20 – ${E(mention(sm.avg))}` : ''}</p>
    <p>${T('doneAt')} ${App.fdate(App.today())}</p>
    <p style="margin-top:50px;display:flex;justify-content:space-around"><span>${T('teacher')}<br><br>________________</span><span>${T('management')}<br><br>________________</span></p>
    <p class="muted" style="font-size:11px">${T('internalTitle')}</p></div>`);
};
/* paquet pour le téléphone d'un étudiant : catalogue + contenus non réservés + son compte et ses notes */
const pack = u => {
  const strip = ({notes, notes_en, notes_it, ...s}) => s, stripT = ({tnote, tnote_en, tnote_it, ...t}) => t;
  const data = {progs: App.data.progs, subjects: App.data.subjects.map(strip), topics: App.data.topics.filter(t => t.lvl !== 'doc').map(stripT),
    cohorts: App.data.cohorts.filter(c => c.code === u.cohort), users: [u], grades: App.data.grades.filter(g => g.user === u.id), marks: App.data.marks.filter(m => m.user === u.id), reqs: []};
  const o = {app: 'CAPROFIS', module: 'academie', version: App.mod.version, at: new Date().toISOString(), pack: u.user, settings: {_seed: SEED}, data};
  App.download(`CAPROFIS_ACA_pacchetto_${(u.user || 'studente').replace(/[^\w.-]/g, '_')}_${App.today()}.json`, JSON.stringify(o), 'application/json');
  App.toast(T('packDone'));
};

/* ---------- formulaire de compte ---------- */
const userForm = rec => {
  const me = cur(), adm = isAdm(); rec = rec ? {...rec} : {role: 'stu', active: '1'};
  if (rec.id && rec.role === 'doc' && !adm && rec.id !== me.id) { App.toast(T('admOnly')); return; }
  const roles = adm ? ROLES : ROLES.filter(r => r.v !== 'doc');
  const F = (f, v) => App.fieldInput(f, v);
  App.modal(`<form class="frm"><h2>${T(rec.id ? 'edit' : 'add')} – ${T('account')}</h2><div class="grid">
    ${F({k: 'name', l: 'fullName', req: true}, rec.name)}${F({k: 'user', l: 'username', req: true, help: 'userHelp'}, rec.user)}
    ${F({k: 'role', l: 'role', t: 'select', opts: roles, req: true}, rec.role)}${adm ? F({k: 'adm', l: 'admin', t: 'select', opts: YN, help: 'adminHelp'}, rec.adm || '0') : ''}
    ${F({k: 'prog', l: 'programme', t: 'select', opts: progOpts}, rec.prog)}${F({k: 'cohort', l: 'cohort', t: 'select', opts: cohOpts}, rec.cohort)}
    ${F({k: 'phone', l: 'phone', t: 'tel'}, rec.phone)}${F({k: 'email', l: 'email', t: 'email'}, rec.email)}
    ${F({k: 'active', l: 'active', t: 'select', opts: YN}, rec.active || '1')}
    <div class="fld"><label for="f_pw">${T(rec.id ? 'newPw' : 'password')}${rec.id ? '' : ' *'}</label><input id="f_pw" type="password" autocomplete="new-password" minlength="6"${rec.id ? '' : ' required'}><small>${T(rec.id ? 'pwKeep' : 'pwHelp')}</small></div>
    <div class="fld"><label for="f_pw2">${T('pw2')}</label><input id="f_pw2" type="password" autocomplete="new-password"></div>
    ${F({k: 'note', l: 'note', t: 'textarea', wide: true}, rec.note)}</div>
    ${rec.id && rec.role === 'stu' ? `<div class="row wrap"><button type="button" class="ghost" data-a="lib">🖨 ${T('libB')}</button><button type="button" class="ghost" data-a="cert">🖨 ${T('certB')}</button><button type="button" class="ghost" data-a="pack">📦 ${T('packB')}</button></div><p class="muted">${T('packHelp')}</p>` : ''}
    <div class="row end">${rec.id && rec.id !== me.id ? `<button type="button" class="danger left" data-a="del">${T('del')}</button>` : ''}<button type="button" class="ghost" data-a="x">${T('cancel')}</button><button class="pri">${T('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form'), a = n => s.querySelector(`[data-a=${n}]`);
    a('x').onclick = App.closeModal;
    if (a('lib')) { a('lib').onclick = () => printLib(App.get('users', rec.id)); a('cert').onclick = () => printCert(App.get('users', rec.id)); a('pack').onclick = () => pack(App.get('users', rec.id)); }
    if (a('del')) a('del').onclick = async () => { if (await App.ask(T('confirmDel'))) { await App.remove('users', rec.id); App.render(); } };
    fm.onsubmit = async e => {
      e.preventDefault(); const v = k => (fm.elements[k] ? fm.elements[k].value.trim() : undefined);
      const user = v('user').toLowerCase(), pw = fm.querySelector('#f_pw').value, pw2 = fm.querySelector('#f_pw2').value;
      if (!/^[a-z0-9._-]{3,30}$/.test(user)) { App.toast(T('userHelp')); return; }
      if (App.data.users.some(u => u.user === user && u.id !== rec.id)) { App.toast(T('userTaken')); return; }
      if (pw || !rec.id) { if (pw.length < 6) { App.toast(T('pwHelp')); return; } if (pw !== pw2) { App.toast(T('pwDiff')); return; } setPw(rec, pw); }
      Object.assign(rec, {name: v('name'), user, role: v('role'), prog: v('prog'), cohort: v('cohort'), phone: v('phone'), email: v('email'), active: v('active'), note: v('note')});
      if (adm) rec.adm = rec.role === 'doc' ? v('adm') : '0';
      if (rec.id === me.id && (rec.role !== 'doc' || (me.adm === '1' && rec.adm !== '1')) && !App.data.users.some(u => u.id !== me.id && u.role === 'doc' && u.adm === '1' && u.active !== '0')) { App.toast(T('lastAdm')); return; }
      await App.upsert('users', rec); App.closeModal(); App.toast(T('saved')); App.render();
    };
  });
};

/* ---------- vues ---------- */
const accView = () => {
  const u = cur(), none = !App.data.users.length;
  if (none) return {html: `<div class="box"><h3>${T('setupT')}</h3><p>${T('setupTxt')}</p><form class="frm acset"><div class="grid">
      ${App.fieldInput({k: 'name', l: 'fullName', req: true})}${App.fieldInput({k: 'user', l: 'username', req: true, help: 'userHelp'})}
      <div class="fld"><label for="s_pw">${T('password')} *</label><input id="s_pw" type="password" autocomplete="new-password" required minlength="6"><small>${T('pwHelp')}</small></div>
      <div class="fld"><label for="s_pw2">${T('pw2')} *</label><input id="s_pw2" type="password" autocomplete="new-password" required></div>
      ${App.g.mgrPin ? `<div class="fld"><label for="s_pin">${T('enterPin')} *</label><input id="s_pin" type="password" inputmode="numeric" required></div>` : ''}</div>
      <div class="row end"><button class="pri">${T('create')}</button></div></form></div>${rolesBox()}${secBox()}`,
    bind(root) { const fm = root.querySelector('.acset'); fm.onsubmit = async e => { e.preventDefault();
      const user = fm.elements.user.value.trim().toLowerCase(), pw = fm.querySelector('#s_pw').value;
      if (!/^[a-z0-9._-]{3,30}$/.test(user)) { App.toast(T('userHelp')); return; }
      if (pw.length < 6) { App.toast(T('pwHelp')); return; } if (pw !== fm.querySelector('#s_pw2').value) { App.toast(T('pwDiff')); return; }
      if (App.g.mgrPin && fm.querySelector('#s_pin').value !== App.g.mgrPin) { App.toast(T('wrongPin')); return; }
      const r = {name: fm.elements.name.value.trim(), user, role: 'doc', adm: '1', active: '1'}; setPw(r, pw); await App.upsert('users', r);
      sessionStorage.setItem(SK, r.id); sessionStorage.setItem(TK, Date.now()); App.toast(T('saved')); App.go('board'); App.render(); }; }};
  if (!u) return {html: `<form class="frm acin box"><h3>🔑 ${T('loginT')}</h3><div class="grid">
      <div class="fld"><label for="l_u">${T('username')}</label><input id="l_u" autocomplete="username" autocapitalize="off" required></div>
      <div class="fld"><label for="l_p">${T('password')}</label><input id="l_p" type="password" autocomplete="current-password" required></div></div>
      <div class="row end"><button class="pri">${T('login')}</button></div></form>
      <details class="box"><summary>${T('forgot')}</summary><p>${T('forgotTxt')}</p>${App.g.mgrPin ? `<form class="frm acrs"><div class="grid">
        <div class="fld"><label for="r_u">${T('username')}</label><input id="r_u" autocapitalize="off" required></div><div class="fld"><label for="r_pin">${T('enterPin')}</label><input id="r_pin" type="password" inputmode="numeric" required></div>
        <div class="fld"><label for="r_p">${T('newPw')}</label><input id="r_p" type="password" autocomplete="new-password" required minlength="6"></div></div><div class="row end"><button class="ghost">${T('reset')}</button></div></form>` : `<p class="muted">${T('noPinReset')}</p>`}</details>
      ${rolesBox()}${secBox()}`,
    bind(root) {
      const fm = root.querySelector('.acin'); fm.querySelector('#l_u').focus();
      fm.onsubmit = e => { e.preventDefault();
        if (Date.now() < fails.until) { App.toast(`${T('waitLock')} ${Math.ceil((fails.until - Date.now()) / 1000)} s`); return; }
        const un = fm.querySelector('#l_u').value.trim().toLowerCase(), pw = fm.querySelector('#l_p').value, x = App.data.users.find(z => z.user === un);
        if (!x || x.active === '0' || hashPw(pw, x.salt) !== x.hash) { fails.n++; if (fails.n >= 5) { fails.until = Date.now() + 60e3; fails.n = 0; } App.toast(T('badLogin')); return; }
        fails.n = 0; sessionStorage.setItem(SK, x.id); sessionStorage.setItem(TK, Date.now()); x.last = new Date().toISOString(); App.upsert('users', x);
        App.go(x.role === 'doc' ? 'board' : x.role === 'stu' ? 'me' : 'cat'); App.render(); };
      const rs = root.querySelector('.acrs'); if (rs) rs.onsubmit = async e => { e.preventDefault();
        const x = App.data.users.find(z => z.user === rs.querySelector('#r_u').value.trim().toLowerCase()), np = rs.querySelector('#r_p').value;
        if (rs.querySelector('#r_pin').value !== App.g.mgrPin) { App.toast(T('wrongPin')); return; } if (!x) { App.toast(T('badLogin')); return; } if (np.length < 6) { App.toast(T('pwHelp')); return; }
        setPw(x, np); await App.upsert('users', x); App.toast(T('pwChanged')); rs.reset(); };
    }};
  const p = myProg(u);
  return {html: `<div class="box acme"><p>${T('hello')} <b>${E(u.name)}</b> ${chip(App.lbl(ROLES, u.role), 'acc')}${u.adm === '1' ? ' ' + chip(T('admin')) : ''}</p>
      ${p ? `<p>${T('programme')} : <b>${E(p.code)} · ${E(tx(p, 'name'))}</b> (${E(App.lbl(FMT, p.fmt))})${u.cohort ? ` · ${T('cohort')} ${E(u.cohort)}` : ''}</p>` : ''}
      <p class="muted">${T('lvl_' + u.role)}</p>
      <div class="row wrap">${u.role === 'stu' ? `<a class="btn pri" href="#academie/me">${T('tMe')}</a>` : ''}${u.role === 'doc' ? `<a class="btn pri" href="#academie/board">${T('tBoard')}</a>` : ''}<a class="btn ghost" href="#academie/cat">${T('tCat')}</a><button type="button" class="danger" data-a="out">${T('logout')}</button></div></div>
      <form class="frm box acpw"><h3>${T('chPw')}</h3><div class="grid"><div class="fld"><label for="c_o">${T('oldPw')}</label><input id="c_o" type="password" autocomplete="current-password" required></div>
      <div class="fld"><label for="c_n">${T('newPw')}</label><input id="c_n" type="password" autocomplete="new-password" required minlength="6"></div><div class="fld"><label for="c_n2">${T('pw2')}</label><input id="c_n2" type="password" autocomplete="new-password" required></div></div>
      <div class="row end"><button class="ghost">${T('save')}</button></div></form>${rolesBox()}`,
    bind(root) {
      root.querySelector('[data-a=out]').onclick = () => { logout(); App.go('acc'); App.render(); App.toast(T('bye')); };
      const f = root.querySelector('.acpw'); f.onsubmit = async e => { e.preventDefault(); const me = cur(); if (!me) { App.render(); return; }
        if (hashPw(f.querySelector('#c_o').value, me.salt) !== me.hash) { App.toast(T('badLogin')); return; }
        const np = f.querySelector('#c_n').value; if (np.length < 6) { App.toast(T('pwHelp')); return; } if (np !== f.querySelector('#c_n2').value) { App.toast(T('pwDiff')); return; }
        setPw(me, np); await App.upsert('users', me); f.reset(); App.toast(T('pwChanged')); };
    }};
};
const rolesBox = () => `<div class="box"><h3>${T('rolesT')}</h3><div class="acroles">${['gst', 'stu', 'doc'].map(r => `<div><b>${E(App.lbl(ROLES, r))}</b><p>${T('lvl_' + r)}</p></div>`).join('')}</div></div>`;
const secBox = () => `<p class="warn">${T('secNote')}</p>`;

const fmtBox = f => {
  const ps = App.data.progs.filter(p => p.fmt === f).sort((a, b) => a.code > b.code ? 1 : -1);
  return `<h2 class="grp">${E(App.lbl(FMT, f))}</h2><p class="muted">${T('fmtD_' + f)}</p><div class="tiles">${ps.map(p => `<a class="tile" href="#academie/cat" data-p="${E(p.code)}" style="--c:${f === 'full' ? '#3d2a7a' : f === 'int' ? '#0d7680' : '#a8551b'}"><span class="ic" aria-hidden="true">${f === 'full' ? '🎓' : f === 'int' ? '📘' : '📄'}</span><b>${E(tx(p, 'name'))}</b><small>${E(p.code)} · ${E(pDur(p))}${f !== 'short' ? ` · ${pCr(p)} ${T('credits')}` : ''}</small></a>`).join('') || `<p class="muted">${T('empty')}</p>`}</div>`;
};
const catView = () => {
  const p = UI.p && prog(UI.p);
  if (!p) return {html: `<p>${T('catIntro')}</p>${['full', 'int', 'short'].map(fmtBox).join('')}<div class="box"><h3>${T('howT')}</h3><p>${T('creditRule')}</p><p>${T('gradeRule')}</p><p>${T('capRule')}</p><p class="muted">${T('recogNote')}</p></div>`,
    bind(root) { root.querySelectorAll('[data-p]').forEach(a => a.onclick = e => { e.preventDefault(); UI.p = a.dataset.p; App.render(); scrollTo(0, 0); }); }};
  const h = pH(p), r = role(), short = p.fmt === 'short';
  const subjRows = ss => ss.map(s => { const x = sHrs(s); return `<tr data-s="${E(s.code)}" tabindex="0"><td data-l="${T('code')}">${E(s.code)}</td><td data-l="${T('subject')}">${E(tx(s, 'name'))}</td><td data-l="${T('area')}">${E(App.lbl(AREAS, s.area))}</td><td data-l="${T('cr')}" class="n">${E(s.cr)}</td><td data-l="${T('hT')}" class="n">${x.T}</td><td data-l="${T('hP')}" class="n">${x.P}</td></tr>`; }).join('');
  const head = `<thead><tr><th>${T('code')}</th><th>${T('subject')}</th><th>${T('area')}</th><th>${T('cr')}</th><th>${T('hT')}</th><th>${T('hP')}</th></tr></thead>`;
  let body;
  if (short) body = `<div class="scroll"><table class="stack"><thead><tr><th>${T('topic')}</th><th>${T('subject')}</th><th>${T('kind')}</th><th>h</th></tr></thead><tbody>${pTopics(p).map(t => `<tr data-s="${E(t.subj)}" tabindex="0"><td data-l="${T('topic')}">${E(tx(t, 'title'))}</td><td data-l="${T('subject')}">${E(t.subj)}</td><td data-l="${T('kind')}">${E(App.lbl(KIND, t.kind))}</td><td data-l="h" class="n">${E(t.hours)}</td></tr>`).join('')}</tbody></table></div>`;
  else { const ss = pSubj(p), sems = [...new Set(ss.map(s => s.sem || ''))].sort();
    body = sems.map(sm => { const xs = ss.filter(s => (s.sem || '') === sm); return `<h3>${sm ? E(App.lbl(SEM, sm)) : '—'} · ${xs.reduce((a, s) => a + (+s.cr || 0), 0)} ${T('credits')}</h3><div class="scroll"><table class="stack">${head}<tbody>${subjRows(xs)}</tbody></table></div>`; }).join(''); }
  return {html: `<p><button type="button" class="ghost" data-a="back">← ${T('tCat')}</button></p><h2>${E(p.code)} · ${E(tx(p, 'name'))} ${chip(App.lbl(FMT, p.fmt), 'acc')}</h2><p>${E(tx(p, 'desc'))}</p>
    ${App.kpis([...(short ? [] : [{v: pCr(p), l: 'credits', c: 'a'}]), {v: h.T + ' h', l: 'hT'}, {v: h.P + ' h', l: 'hP'}, {v: short ? pTopics(p).length : pSubj(p).length, l: short ? 'topics' : 'subjects'}])}
    <p><b>${T('duration')} :</b> ${E(pDur(p))}<br><b>${T('certificate')} :</b> ${E(certOf(p))}<br><b>${T('fee')} :</b> ${p.fee ? E(App.money(p.fee)) : T('feeTbd')}${p.target ? `<br><b>${T('target')} :</b> ${E(p.target)}` : ''}${p.prereq ? `<br><b>${T('prereq')} :</b> ${E(p.prereq)}` : ''}</p>
    ${body}<p class="muted">${T('clickSubj')}</p><div class="row wrap"><button type="button" class="ghost" data-a="print">🖨 ${T('printProg')}</button>${r === 'gst' ? `<button type="button" class="pri" data-a="req">✉ ${T('askEnrol')}</button>` : ''}</div>`,
    bind(root) {
      root.querySelector('[data-a=back]').onclick = () => { UI.p = ''; App.render(); };
      root.querySelector('[data-a=print]').onclick = () => printProg(p);
      root.querySelectorAll('tr[data-s]').forEach(tr => { const o = () => { UI.s = tr.dataset.s; App.go('mat'); }; tr.onclick = o; tr.onkeydown = e => { if (e.key === 'Enter') o(); }; });
      const rq = root.querySelector('[data-a=req]'); if (rq) rq.onclick = () => reqForm(p);
    }};
};
const reqForm = p => {
  const u = cur();
  App.modal(`<form class="frm"><h2>✉ ${T('askEnrol')}</h2><p><b>${E(p.code)} · ${E(tx(p, 'name'))}</b></p><div class="grid">${App.fieldInput({k: 'name', l: 'fullName', req: true}, u.name)}${App.fieldInput({k: 'phone', l: 'phone', t: 'tel', req: true}, u.phone)}${App.fieldInput({k: 'msg', l: 'message', t: 'textarea', wide: true})}</div>
    <div class="row end"><button type="button" class="ghost" data-x>${T('cancel')}</button><button class="pri">${T('send')}</button></div></form>`, s => {
    s.querySelector('[data-x]').onclick = App.closeModal;
    s.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target;
      await App.upsert('reqs', {date: App.today(), name: f.elements.name.value.trim(), phone: f.elements.phone.value.trim(), prog: p.code, msg: f.elements.msg.value.trim(), status: 'new', user: u.id}); App.closeModal(); App.toast(T('reqSent')); };
  });
};

const matView = () => {
  const s = UI.s && subj(UI.s);
  if (!s) { const st = App.view.state.mat ||= {q: ''}; const q = st.q.toLowerCase();
    const xs = App.data.subjects.filter(x => !q || (x.code + ' ' + tx(x, 'name')).toLowerCase().includes(q));
    return {html: `<div class="bar"><input type="search" class="q" placeholder="${T('search')}" value="${E(st.q)}" aria-label="${T('search')}"></div>
      ${AREAS.map(a => { const ys = xs.filter(x => x.area === a.v).sort((p, r) => p.code > r.code ? 1 : -1); return ys.length ? `<h2 class="grp">${E(App.tl(a.l))}</h2><div class="up">${ys.map(y => { const hh = sHrs(y); return `<div class="it" data-s="${E(y.code)}" role="button" tabindex="0"><span class="d">${E(y.code)}</span><b>${E(tx(y, 'name'))}</b><small>${y.sem ? 'S' + E(y.sem) + ' · ' : ''}${E(y.cr)} ${T('credits')} · ${hh.T} h ${T('kT')} + ${hh.P} h ${T('kP')}</small></div>`; }).join('')}</div>` : ''; }).join('')}
      ${xs.filter(x => !AREAS.some(a => a.v === x.area)).map(y => `<div class="up"><div class="it" data-s="${E(y.code)}" role="button" tabindex="0"><span class="d">${E(y.code)}</span><b>${E(tx(y, 'name'))}</b></div></div>`).join('')}`,
      bind(root) { const qi = root.querySelector('.q'); qi.oninput = () => { st.q = qi.value; App.render(true); };
        root.querySelectorAll('[data-s]').forEach(d => { const o = () => { UI.s = d.dataset.s; App.render(); scrollTo(0, 0); }; d.onclick = o; d.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
  }
  const r = role(), doc = r === 'doc', u = cur(), ts = topicsOf(s.code), hh = hrs(ts), mine = r === 'stu' && myProg(u) && pSubj(myProg(u)).some(x => x.code === s.code);
  const sr = mine ? res(u, s) : null, isDone = t => App.data.marks.some(m => m.user === u.id && m.topic === t.code);
  return {html: `<p><button type="button" class="ghost" data-a="back">← ${T('tMat')}</button>${UI.p ? ` <button type="button" class="ghost" data-a="prog">← ${E(UI.p)}</button>` : ''}</p>
    <h2>${E(s.code)} · ${E(tx(s, 'name'))}</h2><p>${chip(App.lbl(AREAS, s.area))} ${s.sem ? chip(App.lbl(SEM, s.sem)) : ''} ${chip(s.cr + ' ' + T('credits'), 'acc')}</p>
    ${App.kpis([{v: hh.T + ' h', l: 'hT'}, {v: hh.P + ' h', l: 'hP'}, {v: ts.length, l: 'topics'}, ...(sr ? [{v: sr.fin == null ? '–' : n1(sr.fin) + '/20', l: 'gFin', c: sr.ok ? 'a' : ''}] : [])])}
    <div class="box"><h3>${T('objectives')}</h3><p>${E(tx(s, 'obj')) || '—'}</p>${s.teacher ? `<p><b>${T('teacher')} :</b> ${E(s.teacher)}</p>` : ''}${tx(s, 'assess') ? `<p><b>${T('assess')} :</b> ${E(tx(s, 'assess'))}</p>` : ''}</div>
    ${doc ? `<div class="box acdoc"><h3>🔒 ${T('guideT')}</h3><p class="pre">${E(tx(s, 'notes') || '—')}</p><div class="row wrap"><button type="button" class="ghost" data-a="eds">✎ ${T('editSubj')}</button><button type="button" class="pri" data-a="addt">+ ${T('addTopic')}</button></div></div>` : ''}
    ${r === 'gst' ? `<p class="warn">${T('gstLimit')}</p>` : r === 'stu' && !mine ? `<p class="warn">${T('stuLimit')}</p>` : ''}
    <h3>${T('topics')}</h3><div class="actopics">${ts.map((t, i) => { const ok = canSee(t); return `<div class="box actopic ${t.kind === 'T' ? '' : 'prac'}"><div class="acth"><span class="acn">${i + 1}</span><b>${E(tx(t, 'title'))}</b> ${chip(App.lbl(KIND, t.kind))} ${chip((t.hours || 0) + ' h')}${doc ? ` ${chip('👁 ' + App.lbl(LVL, t.lvl || 'stu'))}` : ''}</div>
      ${ok ? `${tx(t, 'body') ? `<p class="pre">${E(tx(t, 'body'))}</p>` : `<p class="muted">${T('noBody')}</p>`}<div class="acatt" data-t="${E(t.id)}"></div>` : `<p class="muted">🔒 ${T(t.lvl === 'doc' ? 'lockDoc' : 'lockStu')}</p>`}
      ${doc && tx(t, 'tnote') ? `<p class="acdocn">🔒 ${E(tx(t, 'tnote'))}</p>` : ''}
      <div class="row wrap">${mine && ok ? `<label class="ck"><input type="checkbox" data-m="${E(t.code)}"${isDone(t) ? ' checked' : ''}> ${T('studied')}</label>` : ''}${doc ? `<button type="button" class="ghost" data-et="${E(t.id)}">✎ ${T('edit')}</button>` : ''}</div></div>`; }).join('') || `<p class="empty">${T('empty')}</p>`}</div>`,
    bind(root) {
      root.querySelector('[data-a=back]').onclick = () => { UI.s = ''; App.render(); };
      const bp = root.querySelector('[data-a=prog]'); if (bp) bp.onclick = () => { UI.s = ''; App.go('cat'); };
      if (doc) { root.querySelector('[data-a=eds]').onclick = () => App.form('subjects', s);
        root.querySelector('[data-a=addt]').onclick = () => App.form('topics', {subj: s.code, kind: 'T', lvl: 'stu', ord: ts.length + 1}, fo.topics);
        root.querySelectorAll('[data-et]').forEach(b => b.onclick = () => App.form('topics', App.get('topics', b.dataset.et), fo.topics)); }
      root.querySelectorAll('[data-m]').forEach(c => c.onchange = async () => { const me = cur(); if (!me) return App.render(); const tc = c.dataset.m;
        if (c.checked) await App.upsert('marks', {user: me.id, topic: tc, at: App.today()}); else { App.data.marks = App.data.marks.filter(m => !(m.user === me.id && m.topic === tc)); await App.persist('marks'); } });
      if (App.Files) { const mod = App.mod; App.Files.list('academie').then(fs => { if (App.mod !== mod) return;
        root.querySelectorAll('.acatt').forEach(d => { const xs = fs.filter(f => f.rec === d.dataset.t); if (!xs.length) return;
          d.innerHTML = `<p><b>📎 ${T('materials')}</b></p><div class="row wrap">${xs.map(f => `<button type="button" class="ghost" data-f="${E(f.id)}">${E(f.name)}</button>`).join('')}</div>`;
          d.querySelectorAll('[data-f]').forEach(b => b.onclick = async () => { const f = await App.Files.get(b.dataset.f); if (!f) return; const url = URL.createObjectURL(f.blob), a = document.createElement('a');
            a.href = url; a.target = '_blank'; a.rel = 'noopener'; if (!/^(image|video|audio)\/|pdf$/.test(f.type)) a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60e3); }); }); }); }
    }};
};

const meView = () => {
  const u = cur(), p = myProg(u);
  if (!p) return {html: `<p class="warn">${T('noProg')}</p><p><a class="btn ghost" href="#academie/cat">${T('tCat')}</a></p>`};
  const sm = summary(u, p), short = p.fmt === 'short';
  const coh = App.data.cohorts.find(c => c.code === u.cohort);
  return {html: `<h2>${E(p.code)} · ${E(tx(p, 'name'))} ${chip(App.lbl(FMT, p.fmt), 'acc')}</h2>${coh ? `<p>${T('cohort')} <b>${E(coh.code)}</b> · ${App.fdate(coh.start)} → ${App.fdate(coh.end)} · ${E(coh.place || '')}</p>` : ''}
    ${App.kpis([...(short ? [] : [{v: `${sm.earned}/${sm.tot}`, l: 'creditsEarned', c: 'a'}, {v: sm.avg == null ? '–' : n1(sm.avg) + '/20', l: 'avg'}]), {v: `${sm.done}/${sm.nt}`, l: 'topicsStudied'}])}
    ${short ? '' : `<div class="box"><h3>${T('progress')}</h3>${bar(sm.earned, sm.tot)}<p class="muted">${sm.complete ? T('allDone') : T('progHelp')}</p></div>`}
    ${short ? `<div class="box"><h3>${T('topics')}</h3>${bar(sm.done, sm.nt)}${pTopics(p).map(t => `<div class="lr" data-s="${E(t.subj)}" role="button" tabindex="0" style="cursor:pointer"><span>${App.data.marks.some(m => m.user === u.id && m.topic === t.code) ? '✅' : '○'} ${E(tx(t, 'title'))}</span><small>${E(App.lbl(KIND, t.kind))} · ${E(t.hours)} h</small></div>`).join('')}</div>` : `<h3>${T('libT')}</h3><div class="scroll"><table class="stack"><thead><tr><th>${T('subject')}</th><th>${T('cr')}</th><th>${T('gCc')}</th><th>${T('gEx')}</th><th>${T('gPr')}</th><th>${T('gFin')}</th><th>${T('result')}</th></tr></thead><tbody>
    ${sm.rs.map(({s, r}) => `<tr data-s="${E(s.code)}" tabindex="0" class="${r.ok ? 'acok' : ''}"><td data-l="${T('subject')}">${E(s.code)} · ${E(tx(s, 'name'))}</td><td data-l="${T('cr')}" class="n">${E(s.cr)}</td><td data-l="${T('gCc')}" class="n">${n1(r.cc)}</td><td data-l="${T('gEx')}" class="n">${n1(r.ex)}</td><td data-l="${T('gPr')}" class="n">${r.needP ? n1(r.pr) : '—'}</td><td data-l="${T('gFin')}" class="n"><b>${n1(r.fin)}</b></td><td data-l="${T('result')}">${r.ok ? '✅ ' + T('passed') : r.fin == null ? '' : T('notYet')}</td></tr>`).join('')}</tbody></table></div>
    <p class="muted">${T('gradeRule')}</p>`}
    <div class="row wrap">${short ? '' : `<button type="button" class="ghost" data-a="lib">🖨 ${T('libB')}</button>`}<a class="btn ghost" href="#academie/mat">${T('tMat')}</a></div>`,
    bind(root) { const l = root.querySelector('[data-a=lib]'); if (l) l.onclick = () => printLib(cur());
      root.querySelectorAll('[data-s]').forEach(tr => tr.onclick = () => { UI.s = tr.dataset.s; App.go('mat'); }); }};
};

const boardView = () => {
  const st = App.data.users.filter(u => u.role === 'stu' && u.active !== '0'), nr = App.data.reqs.filter(r => r.status === 'new');
  const coh = App.data.cohorts.filter(c => c.status !== 'done').sort((a, b) => (a.start || '') > (b.start || '') ? 1 : -1);
  return {html: App.kpis([{v: st.length, l: 'kStu', c: 'a'}, {v: App.data.users.filter(u => u.role === 'gst').length, l: 'kGst'}, {v: App.data.users.filter(u => u.role === 'doc').length, l: 'kDoc'}, {v: nr.length, l: 'kReq', c: nr.length ? 'bad' : ''}]) +
    (nr.length ? App.box('reqT', App.upList(nr.map(r => ({d: r.date, t: `${r.name} – ${r.prog || ''}`, s: `${r.phone || ''} ${r.msg || ''}`, coll: 'reqs', id: r.id, c: 'soon'})))) : '') +
    App.box('cohT', App.upList(coh.map(c => ({d: c.start, t: `${c.code} – ${c.prog || ''}`, s: `${App.lbl(CST, c.status)} · ${c.place || ''} · ${App.data.users.filter(u => u.cohort === c.code).length} ${T('kStu')}`, coll: 'cohorts', id: c.id})), 'noCoh')) +
    `<div class="box"><h3>${T('stuProg')}</h3>${st.length ? st.map(u => { const p = myProg(u), sm = summary(u, p); return `<div class="acst" data-u="${E(u.id)}" role="button" tabindex="0"><span><b>${E(u.name)}</b> <small>${E(p ? p.code : '—')}${u.cohort ? ' · ' + E(u.cohort) : ''}</small></span>${p && p.fmt !== 'short' ? bar(sm.earned, sm.tot) + `<small>${sm.earned}/${sm.tot} ${T('cr')}</small>` : bar(sm.done, sm.nt) + `<small>${sm.done}/${sm.nt}</small>`}</div>`; }).join('') : `<p class="muted">${T('noStu')}</p>`}
    <div class="row wrap"><button type="button" class="pri" data-a="nu">+ ${T('newStu')}</button><a class="btn ghost" href="#academie/grades">${T('tGrades')}</a></div></div>${secBox()}`,
    bind(root) { root.querySelectorAll('[data-u]').forEach(d => d.onclick = () => userForm(App.get('users', d.dataset.u))); root.querySelector('[data-a=nu]').onclick = () => userForm(null); }};
};
const usersView = () => {
  const lv = App.listView('users', {sort: 'name', filterBy: 'role'});
  return {html: `<p class="muted">${T('usersHelp')}</p>` + lv.html, bind(root) { lv.bind(root);
    const a = root.querySelector('.add'); if (a) a.onclick = () => userForm(null);
    root.querySelectorAll('tr[data-id]').forEach(tr => { const o = () => userForm(App.get('users', tr.dataset.id)); tr.onclick = o; tr.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
};

/* ---------- données de départ (programme clé en main) ---------- */
const L3 = k => ['fr', 'en', 'it'].map(l => def.i18n[l][k] || '');
const guide = (s, i) => [L3('gMethod')[i], L3('gEval')[i], s[6].some(t => t[0] !== 'T') ? L3('gPrac')[i] : ''].filter(Boolean).join('\n');
const tn = (k, i) => k === 'P' ? L3('tnP')[i] : k === 'V' ? L3('tnV')[i] : '';
const PRESETS = [
  {l: 'presetSubj', coll: 'subjects', key: 'code', rows: () => ACAD_SUBJ.map(s => ({code: s[0], sem: String(s[1]), area: s[2], cr: s[3], name: s[4][0], name_en: s[4][1], name_it: s[4][2], obj: s[5][0], obj_en: s[5][1], obj_it: s[5][2], assess: L3('assessStd')[0], assess_en: L3('assessStd')[1], assess_it: L3('assessStd')[2], teacher: '', notes: guide(s, 0), notes_en: guide(s, 1), notes_it: guide(s, 2)}))},
  {l: 'presetTop', coll: 'topics', key: 'code', rows: () => ACAD_SUBJ.flatMap(s => s[6].map((t, i) => ({code: `${s[0]}-${App.pad(i + 1)}`, subj: s[0], ord: i + 1, kind: t[0], hours: t[1], title: t[2][0], title_en: t[2][1], title_it: t[2][2], body: t[3][0], body_en: t[3][1], body_it: t[3][2], lvl: i === 0 ? 'pub' : 'stu', tnote: tn(t[0], 0), tnote_en: tn(t[0], 1), tnote_it: tn(t[0], 2)})))},
  {l: 'presetProg', coll: 'progs', key: 'code', rows: () => ACAD_PROGS.map(p => ({code: p[0], fmt: p[1], name: p[2][0], name_en: p[2][1], name_it: p[2][2], desc: p[3][0], desc_en: p[3][1], desc_it: p[3][2], subjects: p[4], topics: p[5], target: p[6], prereq: p[7], fee: '', dur: ''}))}
];
const fo = {
  topics: {before: r => { r.subj = (r.subj || '').toUpperCase(); if (!r.code) { const n = topicsOf(r.subj).length + 1; let c; let k = n; do { c = `${r.subj}-${App.pad(k++)}`; } while (App.data.topics.some(t => t.code === c && t.id !== r.id)); r.code = c; } return null; }},
  subjects: {before: r => { r.code = (r.code || '').toUpperCase(); return App.data.subjects.some(s => s.code === r.code && s.id !== r.id) ? T('codeTaken') : null; }},
  progs: {before: r => { r.code = (r.code || '').toUpperCase(); return App.data.progs.some(s => s.code === r.code && s.id !== r.id) ? T('codeTaken') : null; }},
  grades: {before: r => { if (r.score !== '' && (r.score < 0 || r.score > 20)) return T('score20'); const me = cur(); if (me && !r.by) r.by = me.name; return null; }},
  cohorts: {before: r => { if (!r.code) r.code = App.seq(App.data.cohorts, 'code', 'PROMO-' + App.today().slice(0, 4) + '-'); return null; }}
};
const TABR = {acc: '*', cat: 'gst stu doc', mat: 'gst stu doc', me: 'stu', settings: 'adm'};
const ORDER = ['acc', 'me', 'board', 'cat', 'mat', 'users', 'grades', 'cohorts', 'progs', 'subjects', 'topics', 'reqs'];

const def = {
  group: 'act', icon: '🏛', color: '#3d2a7a', id: 'academie', code: 'ACA', version: '1.0 – 2026-12-16', reg: false,
  title: {fr: 'Académie CAPROFIS', en: 'CAPROFIS Academy', it: 'Accademia CAPROFIS'},
  desc: {fr: 'Parcours de formation : matières, crédits, théorie et pratique ; accès étudiants, invités, enseignants', en: 'Training paths: subjects, credits, theory and practice; student, guest and teacher access', it: 'Percorsi formativi: materie, crediti, teoria e pratica; accesso studenti, ospiti, docenti'},
  formOpts: fo, presets: PRESETS,
  async init() { if (!App.settings._seed) { for (const p of PRESETS) await App.loadPreset(p); App.settings._seed = SEED; await App.persist('settings'); } },
  tabFilter(all) {
    const r = role(), adm = isAdm(), none = !(App.data.users || []).length;
    return all.filter(t => { const need = TABR[t.id];
      if (need === '*') return true; if (need === 'adm') return adm || none; if (need) return need.split(' ').includes(r); return r === 'doc'; });
  },
  collections: [
    {name: 'progs', label: 'progL', tab: {l: 'tProgs', title: 'tProgsT', icon: '🗂', sort: 'code', filterBy: 'fmt', newRec: () => ({fmt: 'int'})}, fields: [
      {k: 'code', l: 'code', req: true, list: true}, {k: 'fmt', l: 'format', t: 'select', opts: FMT, req: true, list: true}, {k: 'name', l: 'nameFr', req: true, list: true}, {k: 'name_en', l: 'nameEn'}, {k: 'name_it', l: 'nameIt'},
      {k: 'desc', l: 'descFr', t: 'textarea', wide: true}, {k: 'desc_en', l: 'descEn', t: 'textarea', wide: true}, {k: 'desc_it', l: 'descIt', t: 'textarea', wide: true},
      {k: 'subjects', l: 'pSubjects', wide: true, help: 'pSubjHelp'}, {k: 'topics', l: 'pTopics', wide: true, help: 'pTopHelp'}, {k: 'dur', l: 'duration', help: 'durHelp'},
      {k: 'target', l: 'target'}, {k: 'prereq', l: 'prereq'}, {k: 'fee', l: 'fee', t: 'money', help: 'feeHelp'},
      {k: 'xcr', l: 'credits', list: true, calc: p => p.fmt === 'short' ? '—' : pCr(p)}, {k: 'xh', l: 'hoursTP', list: true, calc: p => { const h = pH(p); return `${h.T} / ${h.P}`; }}]},
    {name: 'subjects', label: 'subject', tab: {l: 'tSubj', title: 'tSubjT', icon: '📚', sort: 'code', filterBy: 'area', newRec: () => ({sem: '1', cr: 2})}, fields: [
      {k: 'code', l: 'code', req: true, list: true, help: 'codeHelp'}, {k: 'name', l: 'nameFr', req: true, list: true}, {k: 'name_en', l: 'nameEn'}, {k: 'name_it', l: 'nameIt'},
      {k: 'area', l: 'area', t: 'select', opts: AREAS, list: true}, {k: 'sem', l: 'sem', t: 'select', opts: SEM, list: true}, {k: 'cr', l: 'cr', t: 'num', req: true, list: true, help: 'crHelp'},
      {k: 'xh', l: 'hoursTP', list: true, calc: s => { const h = sHrs(s); return `${h.T} / ${h.P}`; }}, {k: 'xchk', l: 'hCheck', list: true, calc: s => { const h = sHrs(s), n = h.T + h.P; return s.code === 'PRA202' ? '✓' : n === (+s.cr || 0) * 10 ? '✓' : `⚠ ${n} h ≠ ${(+s.cr || 0) * 10} h`; }},
      {k: 'teacher', l: 'teacher'}, {k: 'assess', l: 'assess'}, {k: 'assess_en', l: 'assessEn'}, {k: 'assess_it', l: 'assessIt'}, {k: 'obj', l: 'objFr', t: 'textarea', wide: true}, {k: 'obj_en', l: 'objEn', t: 'textarea', wide: true}, {k: 'obj_it', l: 'objIt', t: 'textarea', wide: true},
      {k: 'notes', l: 'guideFr', t: 'textarea', wide: true, help: 'docOnly'}, {k: 'notes_en', l: 'guideEn', t: 'textarea', wide: true}, {k: 'notes_it', l: 'guideIt', t: 'textarea', wide: true}]},
    {name: 'topics', label: 'topic', tab: {l: 'tTop', title: 'tTopT', icon: '📝', sort: 'code', filterBy: 'subj', newRec: () => ({kind: 'T', lvl: 'stu'})}, fields: [
      {k: 'subj', l: 'subject', t: 'select', opts: subjOpts, req: true, list: true}, {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'ord', l: 'ord', t: 'num'},
      {k: 'title', l: 'titleFr', req: true, list: true}, {k: 'title_en', l: 'titleEn'}, {k: 'title_it', l: 'titleIt'}, {k: 'kind', l: 'kind', t: 'select', opts: KIND, req: true, list: true}, {k: 'hours', l: 'hours', t: 'num', list: true},
      {k: 'lvl', l: 'lvl', t: 'select', opts: LVL, req: true, list: true, help: 'lvlHelp'},
      {k: 'body', l: 'bodyFr', t: 'textarea', wide: true, help: 'bodyHelp'}, {k: 'body_en', l: 'bodyEn', t: 'textarea', wide: true}, {k: 'body_it', l: 'bodyIt', t: 'textarea', wide: true}, {k: 'tnote', l: 'tnoteFr', t: 'textarea', wide: true, help: 'docOnly'}, {k: 'tnote_en', l: 'tnoteEn', t: 'textarea', wide: true}, {k: 'tnote_it', l: 'tnoteIt', t: 'textarea', wide: true}]},
    {name: 'cohorts', label: 'cohort', tab: {l: 'tCoh', title: 'tCohT', icon: '🏫', sort: 'start', dir: -1, filterBy: 'status', newRec: () => ({status: 'plan', start: App.today()})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'prog', l: 'programme', t: 'select', opts: progOpts, req: true, list: true}, {k: 'start', l: 'start', t: 'date', list: true}, {k: 'end', l: 'end', t: 'date', list: true},
      {k: 'place', l: 'place', list: true}, {k: 'teacher', l: 'teacher'}, {k: 'status', l: 'status', t: 'select', opts: CST, list: true}, {k: 'xn', l: 'kStu', list: true, calc: c => App.data.users.filter(u => u.cohort === c.code).length}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'users', label: 'account', tab: {l: 'tUsers', title: 'tUsersT', icon: '👥', view: usersView}, fields: [
      {k: 'name', l: 'fullName', list: true}, {k: 'user', l: 'username', list: true}, {k: 'role', l: 'role', t: 'select', opts: ROLES, list: true}, {k: 'prog', l: 'programme', list: true}, {k: 'cohort', l: 'cohort', list: true},
      {k: 'phone', l: 'phone', t: 'tel'}, {k: 'email', l: 'email'}, {k: 'active', l: 'active', t: 'select', opts: YN, list: true}, {k: 'note', l: 'note'}]},
    {name: 'grades', label: 'grade', tab: {l: 'tGrades', title: 'tGradesT', icon: '✍', sort: 'date', dir: -1, filterBy: 'subj', newRec: () => ({date: App.today(), kind: 'exam'})}, fields: [
      {k: 'user', l: 'student', t: 'select', opts: stuOpts, req: true, list: true}, {k: 'subj', l: 'subject', t: 'select', opts: subjOpts, req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', opts: GK, req: true, list: true},
      {k: 'date', l: 'date', t: 'date', list: true}, {k: 'score', l: 'score', t: 'num', req: true, list: true, help: 'score20'}, {k: 'by', l: 'teacher', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'reqs', label: 'req', tab: {l: 'tReqs', title: 'tReqsT', icon: '✉', sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), status: 'new'})}, fields: [
      {k: 'date', l: 'date', t: 'date', list: true}, {k: 'name', l: 'fullName', req: true, list: true}, {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'prog', l: 'programme', t: 'select', opts: progOpts, list: true},
      {k: 'msg', l: 'message', t: 'textarea', wide: true}, {k: 'status', l: 'status', t: 'select', opts: RST, list: true}]},
    {name: 'marks', label: 'topic', fields: [{k: 'user', l: 'student'}, {k: 'topic', l: 'topic'}, {k: 'at', l: 'date', t: 'date'}]}],
  extraTabs: [
    {id: 'acc', l: 'tAcc', title: 'tAccT', icon: '🔑', view: accView},
    {id: 'me', l: 'tMe', title: 'tMeT', icon: '🎓', view: meView},
    {id: 'board', l: 'tBoard', title: 'tBoardT', icon: '🧑‍🏫', view: boardView},
    {id: 'cat', l: 'tCat', title: 'tCatT', icon: '📚', view: catView},
    {id: 'mat', l: 'tMat', title: 'tMatT', icon: '📖', view: matView}],
  L: {
    appName: ['CAPROFIS Académie', 'CAPROFIS Academy', 'CAPROFIS Accademia'], academy: ['Académie CAPROFIS', 'CAPROFIS Academy', 'Accademia CAPROFIS'],
    tAcc: ['Accès', 'Access', 'Accesso'], tAccT: ['Accès à l\'Académie', 'Academy access', 'Accesso all\'Accademia'], tMe: ['Mon parcours', 'My path', 'Il mio percorso'], tMeT: ['Mon parcours et mes notes', 'My path and grades', 'Il mio percorso e i miei voti'],
    tBoard: ['Enseignants', 'Teachers', 'Docenti'], tBoardT: ['Tableau de bord enseignants', 'Teacher dashboard', 'Cruscotto docenti'], tCat: ['Catalogue', 'Catalogue', 'Catalogo'], tCatT: ['Catalogue des formations', 'Training catalogue', 'Catalogo dei corsi'],
    tMat: ['Matières', 'Subjects', 'Materie'], tMatT: ['Matières et contenus', 'Subjects and content', 'Materie e contenuti'], tProgs: ['Parcours', 'Paths', 'Percorsi'], tProgsT: ['Parcours (modifier)', 'Paths (edit)', 'Percorsi (modifica)'],
    tSubj: ['Fiches matières', 'Subject sheets', 'Schede materie'], tSubjT: ['Matières (modifier)', 'Subjects (edit)', 'Materie (modifica)'], tTop: ['Sujets', 'Topics', 'Argomenti'], tTopT: ['Sujets et contenus (modifier)', 'Topics and content (edit)', 'Argomenti e contenuti (modifica)'],
    tCoh: ['Promotions', 'Cohorts', 'Classi'], tCohT: ['Promotions / sessions de cours', 'Cohorts / course runs', 'Classi / edizioni dei corsi'], tUsers: ['Comptes', 'Accounts', 'Account'], tUsersT: ['Comptes et identifiants', 'Accounts and logins', 'Account e credenziali'],
    tGrades: ['Notes', 'Grades', 'Voti'], tGradesT: ['Notes et validations', 'Grades and validations', 'Voti e validazioni'], tReqs: ['Demandes', 'Requests', 'Richieste'], tReqsT: ['Demandes d\'inscription', 'Enrolment requests', 'Richieste di iscrizione'],
    progL: ['Parcours', 'Path', 'Percorso'], subject: ['Matière', 'Subject', 'Materia'], subjects: ['matières', 'subjects', 'materie'], topic: ['Sujet', 'Topic', 'Argomento'], topics: ['Sujets', 'Topics', 'Argomenti'], account: ['Compte', 'Account', 'Account'], grade: ['Note', 'Grade', 'Voto'], req: ['Demande', 'Request', 'Richiesta'], cohort: ['Promotion', 'Cohort', 'Classe'],
    code: ['Code', 'Code', 'Codice'], format: ['Format', 'Format', 'Formato'], nameFr: ['Nom (FR)', 'Name (FR)', 'Nome (FR)'], nameEn: ['Nom (EN)', 'Name (EN)', 'Nome (EN)'], nameIt: ['Nom (IT)', 'Name (IT)', 'Nome (IT)'],
    descFr: ['Description (FR)', 'Description (FR)', 'Descrizione (FR)'], descEn: ['Description (EN)', 'Description (EN)', 'Descrizione (EN)'], descIt: ['Description (IT)', 'Description (IT)', 'Descrizione (IT)'],
    pSubjects: ['Matières du parcours (codes)', 'Path subjects (codes)', 'Materie del percorso (codici)'], pSubjHelp: ['Codes séparés par des virgules, ex. GES101, API101.', 'Comma-separated codes, e.g. GES101, API101.', 'Codici separati da virgole, es. GES101, API101.'],
    pTopics: ['Sujets seulement (cours courts)', 'Topics only (short courses)', 'Solo argomenti (corsi brevi)'], pTopHelp: ['Codes de sujets, ex. API101-01. Si rempli, remplace les matières complètes.', 'Topic codes, e.g. API101-01. If filled, replaces whole subjects.', 'Codici argomento, es. API101-01. Se compilato, sostituisce le materie intere.'],
    duration: ['Durée', 'Duration', 'Durata'], durHelp: ['Vide = calcul automatique à partir des heures.', 'Empty = computed from hours.', 'Vuoto = calcolata dalle ore.'], target: ['Public', 'Target group', 'Destinatari'], prereq: ['Prérequis', 'Prerequisites', 'Prerequisiti'],
    fee: ['Frais de formation', 'Course fee', 'Quota di iscrizione'], feeHelp: ['À fixer par la gérance après étude des coûts.', 'To be set by management after costing.', 'Da fissare dalla gerenza dopo il calcolo dei costi.'], feeTbd: ['à définir', 'to be defined', 'da definire'],
    credits: ['crédits', 'credits', 'crediti'], cr: ['Crédits', 'Credits', 'Crediti'], crHelp: ['1 crédit = 10 h en présence + ≈ 15 h de travail personnel.', '1 credit = 10 contact hours + ≈ 15 h of personal work.', '1 credito = 10 ore in presenza + ≈ 15 ore di studio personale.'],
    hoursTP: ['Heures théorie / pratique', 'Theory / practice hours', 'Ore teoria / pratica'], hT: ['Théorie (h)', 'Theory (h)', 'Teoria (h)'], hP: ['Pratique (h)', 'Practice (h)', 'Pratica (h)'], kT: ['théorie', 'theory', 'teoria'], kP: ['pratique', 'practice', 'pratica'],
    hCheck: ['Contrôle heures', 'Hours check', 'Controllo ore'], area: ['Domaine', 'Area', 'Area'], sem: ['Semestre', 'Semester', 'Semestre'], teacher: ['Enseignant', 'Teacher', 'Docente'], assess: ['Évaluation', 'Assessment', 'Valutazione'], assessEn: ['Évaluation (EN)', 'Assessment (EN)', 'Valutazione (EN)'], assessIt: ['Évaluation (IT)', 'Assessment (IT)', 'Valutazione (IT)'], guideEn: ['Guide enseignant (EN)', 'Teacher guide (EN)', 'Guida docente (EN)'], guideIt: ['Guide enseignant (IT)', 'Teacher guide (IT)', 'Guida docente (IT)'], tnoteEn: ['Note enseignant (EN)', 'Teacher note (EN)', 'Nota docente (EN)'], tnoteIt: ['Note enseignant (IT)', 'Teacher note (IT)', 'Nota docente (IT)'],
    objFr: ['Objectifs (FR)', 'Objectives (FR)', 'Obiettivi (FR)'], objEn: ['Objectifs (EN)', 'Objectives (EN)', 'Obiettivi (EN)'], objIt: ['Objectifs (IT)', 'Objectives (IT)', 'Obiettivi (IT)'], objectives: ['Objectifs', 'Objectives', 'Obiettivi'],
    guideT: ['Guide de l\'enseignant (réservé)', 'Teacher guide (restricted)', 'Guida del docente (riservata)'], docOnly: ['Visible seulement par les enseignants.', 'Visible to teachers only.', 'Visibile solo ai docenti.'], codeHelp: ['Ex. GES101 : domaine + semestre + numéro.', 'E.g. GES101: area + semester + number.', 'Es. GES101: area + semestre + numero.'],
    ord: ['Ordre', 'Order', 'Ordine'], titleFr: ['Titre (FR)', 'Title (FR)', 'Titolo (FR)'], titleEn: ['Titre (EN)', 'Title (EN)', 'Titolo (EN)'], titleIt: ['Titre (IT)', 'Title (IT)', 'Titolo (IT)'], kind: ['Type', 'Type', 'Tipo'], hours: ['Heures', 'Hours', 'Ore'],
    lvl: ['Qui voit le contenu', 'Who sees the content', 'Chi vede il contenuto'], lvlHelp: ['Les invités voient toujours les titres ; le contenu selon ce niveau.', 'Guests always see titles; content follows this level.', 'Gli ospiti vedono sempre i titoli; il contenuto segue questo livello.'],
    bodyFr: ['Contenu du cours (FR)', 'Lesson content (FR)', 'Contenuto della lezione (FR)'], bodyEn: ['Contenu (EN)', 'Content (EN)', 'Contenuto (EN)'], bodyIt: ['Contenu (IT)', 'Content (IT)', 'Contenuto (IT)'], bodyHelp: ['Points clés, explications, exercices. Ajoutez supports (PDF, photos, vidéos) en pièces jointes.', 'Key points, explanations, exercises. Add materials (PDF, photos, videos) as attachments.', 'Punti chiave, spiegazioni, esercizi. Aggiungete materiali (PDF, foto, video) come allegati.'],
    tnoteFr: ['Note enseignant (FR, réservée)', 'Teacher note (FR, restricted)', 'Nota docente (FR, riservata)'], guideFr: ['Guide enseignant (FR, réservé)', 'Teacher guide (FR, restricted)', 'Guida docente (FR, riservata)'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], codeTaken: ['Ce code existe déjà.', 'This code already exists.', 'Questo codice esiste già.'],
    programme: ['Parcours', 'Path', 'Percorso'], start: ['Début', 'Start', 'Inizio'], end: ['Fin', 'End', 'Fine'], place: ['Lieu', 'Place', 'Luogo'], status: ['Statut', 'Status', 'Stato'], note: ['Note', 'Note', 'Note'], date: ['Date', 'Date', 'Data'],
    student: ['Étudiant', 'Student', 'Studente'], score: ['Note /20', 'Grade /20', 'Voto /20'], score20: ['Note de 0 à 20 ; validation à 10.', 'Grade from 0 to 20; pass mark 10.', 'Voto da 0 a 20; sufficienza a 10.'], message: ['Message', 'Message', 'Messaggio'], send: ['Envoyer', 'Send', 'Invia'],
    fullName: ['Nom et prénom', 'Full name', 'Nome e cognome'], username: ['Identifiant', 'Username', 'Nome utente'], userHelp: ['3 à 30 caractères : lettres minuscules, chiffres, . _ -', '3 to 30 characters: lowercase letters, digits, . _ -', 'Da 3 a 30 caratteri: lettere minuscole, cifre, . _ -'],
    userTaken: ['Identifiant déjà utilisé.', 'Username already taken.', 'Nome utente già usato.'], role: ['Profil', 'Profile', 'Profilo'], admin: ['Administrateur', 'Administrator', 'Amministratore'], adminHelp: ['L\'administrateur gère aussi les comptes enseignants et les réglages.', 'The administrator also manages teacher accounts and settings.', 'L\'amministratore gestisce anche gli account docenti e le impostazioni.'],
    phone: ['Téléphone', 'Phone', 'Telefono'], email: ['E-mail', 'E-mail', 'E-mail'], active: ['Actif', 'Active', 'Attivo'], password: ['Mot de passe', 'Password', 'Password'], newPw: ['Nouveau mot de passe', 'New password', 'Nuova password'], oldPw: ['Mot de passe actuel', 'Current password', 'Password attuale'], pw2: ['Répéter le mot de passe', 'Repeat password', 'Ripeti la password'],
    pwHelp: ['Au moins 6 caractères.', 'At least 6 characters.', 'Almeno 6 caratteri.'], pwKeep: ['Vide = inchangé.', 'Empty = unchanged.', 'Vuoto = invariata.'], pwDiff: ['Les deux mots de passe sont différents.', 'The two passwords differ.', 'Le due password non coincidono.'], pwChanged: ['Mot de passe modifié', 'Password changed', 'Password modificata'], chPw: ['Changer mon mot de passe', 'Change my password', 'Cambia la mia password'],
    admOnly: ['Réservé à l\'enseignant administrateur.', 'Administrator teacher only.', 'Riservato al docente amministratore.'], lastAdm: ['Il doit rester au moins un enseignant administrateur actif.', 'At least one active administrator teacher must remain.', 'Deve restare almeno un docente amministratore attivo.'],
    setupT: ['Première utilisation : créer le compte enseignant administrateur', 'First use: create the administrator teacher account', 'Primo utilizzo: creare l\'account docente amministratore'], setupTxt: ['Ce compte pourra ensuite créer les comptes des étudiants, invités et autres enseignants. Le programme de formation complet est déjà chargé.', 'This account can then create student, guest and teacher accounts. The full training programme is already loaded.', 'Questo account potrà poi creare gli account di studenti, ospiti e altri docenti. Il programma formativo completo è già caricato.'],
    create: ['Créer', 'Create', 'Crea'], loginT: ['Connexion', 'Sign in', 'Accesso'], login: ['Se connecter', 'Sign in', 'Entra'], logout: ['Se déconnecter', 'Sign out', 'Esci'], bye: ['Déconnecté', 'Signed out', 'Disconnesso'], hello: ['Bonjour', 'Hello', 'Buongiorno'],
    badLogin: ['Identifiant ou mot de passe erroné.', 'Wrong username or password.', 'Nome utente o password errati.'], waitLock: ['Trop d\'essais. Réessayez dans', 'Too many attempts. Try again in', 'Troppi tentativi. Riprova tra'],
    forgot: ['Mot de passe oublié ?', 'Forgot your password?', 'Password dimenticata?'], forgotTxt: ['Demandez à l\'enseignant administrateur de le réinitialiser (Comptes). Si l\'administrateur l\'a oublié : réinitialisation avec le code gérant de l\'application.', 'Ask the administrator teacher to reset it (Accounts). If the administrator forgot theirs: reset with the app manager code.', 'Chiedete al docente amministratore di reimpostarla (Account). Se l\'ha dimenticata l\'amministratore: reimpostazione con il codice gestore dell\'app.'],
    noPinReset: ['Aucun code gérant n\'est défini (Réglages généraux) : réinitialisation d\'urgence impossible.', 'No manager code is set (General settings): emergency reset not available.', 'Nessun codice gestore impostato (Impostazioni generali): reimpostazione d\'emergenza non disponibile.'], reset: ['Réinitialiser', 'Reset', 'Reimposta'],
    rolesT: ['Qui voit quoi', 'Who sees what', 'Chi vede cosa'],
    lvl_gst: ['Catalogue, parcours, fiches matières et titres des sujets ; contenu seulement des leçons ouvertes à tous. Peut demander une inscription.', 'Catalogue, paths, subject sheets and topic titles; content only of lessons open to all. Can request enrolment.', 'Catalogo, percorsi, schede materie e titoli degli argomenti; contenuto solo delle lezioni aperte a tutti. Può chiedere l\'iscrizione.'],
    lvl_stu: ['Tout ce que voit l\'invité + le contenu complet et les supports des matières de son parcours, ses notes, ses crédits et son relevé.', 'Everything a guest sees + full content and materials of the subjects in their path, their grades, credits and transcript.', 'Tutto ciò che vede l\'ospite + contenuto completo e materiali delle materie del suo percorso, i suoi voti, crediti e libretto.'],
    lvl_doc: ['Tout + guides et notes de l\'enseignant, contenus réservés, modification du programme, notes, promotions, comptes, attestations.', 'Everything + teacher guides and notes, restricted content, editing the programme, grades, cohorts, accounts, certificates.', 'Tutto + guide e note del docente, contenuti riservati, modifica del programma, voti, classi, account, attestati.'],
    secNote: ['⚠ Protection légère : les données restent sur cet appareil, sans serveur. Les mots de passe ne sont pas stockés en clair, mais une personne qui possède l\'appareil (ou une sauvegarde) et des connaissances techniques peut lire les contenus. Ne mettez pas ici de données sensibles.', '⚠ Light protection: data stays on this device, with no server. Passwords are not stored in clear, but someone holding the device (or a backup) with technical skills can read the content. Do not store sensitive data here.', '⚠ Protezione leggera: i dati restano su questo dispositivo, senza server. Le password non sono salvate in chiaro, ma chi ha in mano il dispositivo (o un backup) e competenze tecniche può leggere i contenuti. Non inserite qui dati sensibili.'],
    catIntro: ['Trois formats, construits comme à l\'université : matières, crédits, théorie et pratique. Touchez un parcours pour voir son plan d\'études.', 'Three formats, built like a university: subjects, credits, theory and practice. Tap a path to see its study plan.', 'Tre formati, costruiti come all\'università: materie, crediti, teoria e pratica. Tocca un percorso per vedere il piano di studi.'],
    fmtD_full: ['2 semestres + stage de 4 semaines, 60 crédits, projet d\'entreprise soutenu devant une commission. Pour devenir entrepreneur agroalimentaire.', '2 semesters + 4-week internship, 60 credits, business project defended before a board. To become an agri-food entrepreneur.', '2 semestri + stage di 4 settimane, 60 crediti, progetto d\'impresa discusso davanti a una commissione. Per diventare imprenditore agroalimentare.'],
    fmtD_int: ['2 à 5 semaines à temps plein sur un métier. Matières entières avec notes : les crédits obtenus comptent pour la formation complète.', '2 to 5 weeks full-time on one trade. Whole subjects with grades: credits earned count towards the full programme.', 'Da 2 a 5 settimane a tempo pieno su un mestiere. Materie intere con voti: i crediti ottenuti valgono per la formazione completa.'],
    fmtD_short: ['1 à 3 jours sur un savoir-faire précis, surtout pratique. Attestation de formation, sans crédits.', '1 to 3 days on a specific skill, mostly hands-on. Training certificate, no credits.', 'Da 1 a 3 giorni su una competenza precisa, soprattutto pratica. Attestato di formazione, senza crediti.'],
    howT: ['Comment ça marche', 'How it works', 'Come funziona'],
    creditRule: ['Crédits : 1 crédit = 10 heures en présence (théorie + pratique) + environ 15 heures de travail personnel, soit ≈ 25 h comme le système ECTS. Stage : 1 crédit ≈ 30 h en entreprise.', 'Credits: 1 credit = 10 contact hours (theory + practice) + about 15 hours of personal work, ≈ 25 h as in ECTS. Internship: 1 credit ≈ 30 h in a business.', 'Crediti: 1 credito = 10 ore in presenza (teoria + pratica) + circa 15 ore di studio personale, ≈ 25 ore come negli ECTS. Stage: 1 credito ≈ 30 ore in azienda.'],
    gradeRule: ['Notes sur 20. Note de la matière = 40 % contrôle continu + 60 % examen final (le meilleur examen compte en cas de rattrapage). Matière validée à 10/20, avec la pratique validée (≥ 10) si la matière comporte de la pratique.', 'Grades out of 20. Subject grade = 40 % continuous assessment + 60 % final exam (best exam counts after a resit). Subject passed at 10/20, with practice validated (≥ 10) when the subject includes practice.', 'Voti su 20. Voto della materia = 40 % prove in itinere + 60 % esame finale (vale il migliore in caso di recupero). Materia superata con 10/20 e pratica validata (≥ 10) se la materia prevede pratica.'],
    capRule: ['Les crédits obtenus restent acquis : un cours intensif réussi est reconnu si l\'étudiant s\'inscrit ensuite à la formation complète.', 'Credits earned are kept: a passed intensive course is recognised if the student later enrols in the full programme.', 'I crediti ottenuti restano acquisiti: un corso intensivo superato è riconosciuto se lo studente si iscrive poi alla formazione completa.'],
    recogNote: ['Titres internes CAPROFIS. Une reconnaissance officielle demande l\'agrément d\'un centre de formation professionnelle (loi n° 2018/010 et décret n° 2020/2592) : à vérifier auprès du MINEFOP.', 'Internal CAPROFIS titles. Official recognition requires approval as a vocational training centre (law no. 2018/010 and decree no. 2020/2592): check with MINEFOP.', 'Titoli interni CAPROFIS. Il riconoscimento ufficiale richiede l\'abilitazione come centro di formazione professionale (legge n. 2018/010 e decreto n. 2020/2592): da verificare presso il MINEFOP.'],
    certShort: ['Attestation de formation', 'Training certificate', 'Attestato di formazione'], certInt: ['Certificat de compétences', 'Certificate of competence', 'Certificato di competenze'], certFull: ['Certificat d\'entrepreneur agroalimentaire', 'Agri-food entrepreneur certificate', 'Certificato di imprenditore agroalimentare'],
    certificate: ['Titre délivré', 'Award', 'Titolo rilasciato'], days: ['jours', 'days', 'giorni'], weeksFT: ['semaines à temps plein', 'weeks full-time', 'settimane a tempo pieno'], semesters: ['semestres', 'semesters', 'semestri'], weeks30: ['semaines de cours à 30 h', 'weeks of classes at 30 h', 'settimane di lezione da 30 ore'], stage4: ['stage de 4 semaines', '4-week internship', 'stage di 4 settimane'],
    clickSubj: ['Touchez une ligne pour ouvrir la matière et ses sujets.', 'Tap a row to open the subject and its topics.', 'Tocca una riga per aprire la materia e i suoi argomenti.'], printProg: ['Imprimer le programme', 'Print programme', 'Stampa il programma'], askEnrol: ['Demander l\'inscription', 'Request enrolment', 'Chiedi l\'iscrizione'], reqSent: ['Demande envoyée à l\'équipe pédagogique', 'Request sent to the teaching team', 'Richiesta inviata al corpo docente'],
    gstLimit: ['Accès invité : vous voyez le programme et les leçons ouvertes à tous. Inscrivez-vous pour accéder à tout le contenu.', 'Guest access: you see the programme and lessons open to all. Enrol to access all content.', 'Accesso ospite: vedi il programma e le lezioni aperte a tutti. Iscriviti per accedere a tutto il contenuto.'],
    stuLimit: ['Cette matière ne fait pas partie de votre parcours : contenu limité.', 'This subject is not part of your path: limited content.', 'Questa materia non fa parte del tuo percorso: contenuto limitato.'],
    lockStu: ['Contenu réservé aux étudiants inscrits à ce parcours.', 'Content reserved for students enrolled in this path.', 'Contenuto riservato agli studenti iscritti a questo percorso.'], lockDoc: ['Contenu réservé aux enseignants.', 'Content reserved for teachers.', 'Contenuto riservato ai docenti.'],
    noBody: ['Contenu détaillé à compléter par l\'enseignant.', 'Detailed content to be completed by the teacher.', 'Contenuto dettagliato da completare a cura del docente.'], studied: ['Étudié', 'Studied', 'Studiato'], materials: ['Supports de cours', 'Course materials', 'Materiali didattici'],
    editSubj: ['Modifier la matière', 'Edit subject', 'Modifica materia'], addTopic: ['Ajouter un sujet', 'Add a topic', 'Aggiungi argomento'],
    noProg: ['Aucun parcours n\'est associé à ce compte. Demandez à l\'enseignant de vous inscrire.', 'No path is linked to this account. Ask the teacher to enrol you.', 'Nessun percorso è collegato a questo account. Chiedi al docente di iscriverti.'],
    creditsEarned: ['crédits obtenus', 'credits earned', 'crediti ottenuti'], avg: ['Moyenne', 'Average', 'Media'], topicsStudied: ['sujets étudiés', 'topics studied', 'argomenti studiati'], progress: ['Progression', 'Progress', 'Avanzamento'],
    progHelp: ['Chaque matière validée ajoute ses crédits.', 'Each passed subject adds its credits.', 'Ogni materia superata aggiunge i suoi crediti.'], allDone: ['Tous les crédits sont obtenus : le titre peut être délivré.', 'All credits earned: the award can be issued.', 'Tutti i crediti ottenuti: il titolo può essere rilasciato.'],
    libT: ['Relevé de notes', 'Transcript', 'Libretto dei voti'], libB: ['Relevé de notes', 'Transcript', 'Libretto'], certB: ['Attestation / certificat', 'Certificate', 'Attestato / certificato'],
    gCc: ['Contrôle continu', 'Cont. assess.', 'In itinere'], gEx: ['Examen', 'Exam', 'Esame'], gPr: ['Pratique', 'Practice', 'Pratica'], gFin: ['Note finale', 'Final grade', 'Voto finale'], result: ['Résultat', 'Result', 'Esito'], passed: ['Validée', 'Passed', 'Superata'], notYet: ['Non validée', 'Not passed', 'Non superata'],
    mTB: ['Très bien', 'Excellent', 'Ottimo'], mB: ['Bien', 'Very good', 'Distinto'], mAB: ['Assez bien', 'Good', 'Buono'], mP: ['Passable', 'Pass', 'Sufficiente'], mNo: ['Insuffisant', 'Fail', 'Insufficiente'],
    printedOn: ['Imprimé le', 'Printed on', 'Stampato il'], management: ['La gérance', 'Management', 'La gerenza'], doneAt: ['Fait le', 'Issued on', 'Rilasciato il'],
    certTxt: ['Nous certifions que', 'We certify that', 'Si certifica che'], certAttS: ['a suivi la formation', 'attended the training', 'ha frequentato il corso'], certAttC: ['a validé le parcours', 'has completed the path', 'ha completato il percorso'],
    internalTitle: ['Titre interne CAPROFIS SARL – ne vaut pas diplôme d\'État.', 'Internal CAPROFIS SARL award – not a state diploma.', 'Titolo interno CAPROFIS SARL – non equivale a un diploma statale.'], notComplete: ['Parcours pas encore complet', 'Path not complete yet', 'Percorso non ancora completo'],
    packB: ['Paquet pour son téléphone', 'Package for their phone', 'Pacchetto per il suo telefono'], packHelp: ['Le paquet contient le catalogue, les contenus non réservés, ce compte et ses notes (pas les supports joints ni les autres étudiants). Sur le téléphone de l\'étudiant : Académie → ⚙ Réglages → Restaurer une sauvegarde.', 'The package holds the catalogue, non-restricted content, this account and its grades (not attached materials or other students). On the student\'s phone: Academy → ⚙ Settings → Restore a backup.', 'Il pacchetto contiene catalogo, contenuti non riservati, questo account e i suoi voti (non gli allegati né gli altri studenti). Sul telefono dello studente: Accademia → ⚙ Impostazioni → Ripristina un backup.'],
    packDone: ['Paquet créé', 'Package created', 'Pacchetto creato'],
    kStu: ['étudiants actifs', 'active students', 'studenti attivi'], kGst: ['invités', 'guests', 'ospiti'], kDoc: ['enseignants', 'teachers', 'docenti'], kReq: ['nouvelles demandes', 'new requests', 'nuove richieste'], reqT: ['Demandes d\'inscription à traiter', 'Enrolment requests to handle', 'Richieste di iscrizione da gestire'],
    cohT: ['Promotions prévues ou en cours', 'Planned or ongoing cohorts', 'Classi previste o in corso'], noCoh: ['Aucune promotion. Créez-en une dans l\'onglet Promotions.', 'No cohort. Create one in the Cohorts tab.', 'Nessuna classe. Creala nella scheda Classi.'], stuProg: ['Avancement des étudiants', 'Student progress', 'Avanzamento degli studenti'],
    noStu: ['Aucun étudiant pour le moment.', 'No students yet.', 'Ancora nessuno studente.'], newStu: ['Nouveau compte', 'New account', 'Nuovo account'], usersHelp: ['Créez un compte par personne. Les enseignants non administrateurs gèrent étudiants et invités.', 'Create one account per person. Non-admin teachers manage students and guests.', 'Create un account per persona. I docenti non amministratori gestiscono studenti e ospiti.'],
    presetSubj: ['Recharger les matières du programme', 'Reload programme subjects', 'Ricarica le materie del programma'], presetTop: ['Recharger les sujets', 'Reload topics', 'Ricarica gli argomenti'], presetProg: ['Recharger les parcours', 'Reload paths', 'Ricarica i percorsi'],
    assessStd: ['Contrôle continu 40 % + examen final 60 % ; pratique validée sur grille', 'Continuous assessment 40 % + final exam 60 %; practice validated on a grid', 'Prove in itinere 40 % + esame finale 60 %; pratica validata con griglia'],
    gMethod: ['Méthode : exposé court, démonstration puis pratique en petits groupes ; partir d\'exemples de l\'Ouest Cameroun et des activités CAPROFIS.', 'Method: short talk, demonstration, then practice in small groups; start from West Cameroon examples and CAPROFIS activities.', 'Metodo: breve lezione, dimostrazione, poi pratica in piccoli gruppi; partire da esempi dell\'Ovest Camerun e dalle attività CAPROFIS.'],
    gEval: ['Évaluation : contrôle continu 40 % + examen final 60 % (note sur 20, validation à 10).', 'Assessment: continuous assessment 40 % + final exam 60 % (out of 20, pass at 10).', 'Valutazione: prove in itinere 40 % + esame finale 60 % (su 20, sufficienza a 10).'],
    gPrac: ['Pratique : validation obligatoire sur grille d\'observation (≥ 10/20), enregistrée comme « Validation pratique ».', 'Practice: mandatory validation on an observation grid (≥ 10/20), recorded as “Practical validation”.', 'Pratica: validazione obbligatoria con griglia di osservazione (≥ 10/20), registrata come «Validazione pratica».'],
    tnP: ['Prévoir matériel et équipements de protection ; groupes de 5 maximum ; noter chaque stagiaire sur la grille.', 'Prepare materials and protective equipment; groups of 5 at most; score each trainee on the grid.', 'Preparare materiali e dispositivi di protezione; gruppi di massimo 5; valutare ogni allievo con la griglia.'],
    tnV: ['Prévenir l\'hôte 2 semaines avant ; fiche d\'observation ; rapport de visite sous 48 h.', 'Notify the host 2 weeks ahead; observation sheet; visit report within 48 h.', 'Avvisare l\'ospite 2 settimane prima; scheda di osservazione; relazione entro 48 ore.']
  }
};
App.section(def);
def.tabs.sort((a, b) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id));
/* styles propres à la section */
const css = document.createElement('style');
css.textContent = `.acbar{height:12px;border-radius:6px;background:var(--line);overflow:hidden;margin:6px 0}.acbar i{display:block;height:100%;background:var(--mod)}
.acroles{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:12px}.acroles p{margin:4px 0 0;font-size:14px;color:var(--mut)}
.actopic{margin:10px 0;padding:12px 14px;border-left:6px solid var(--mod)}.actopic.prac{border-left-color:#13795b}.acth{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.acn{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--mod);color:#fff;font-weight:800;font-size:13px}
.pre{white-space:pre-wrap}.acdoc{border:2px dashed var(--mod)}.acdocn{background:#f3eefc;border-radius:8px;padding:6px 10px;font-size:14px}
.acst{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line);cursor:pointer}
@media(max-width:600px){.acst{grid-template-columns:1fr auto}.acst .acbar{grid-column:1/-1;grid-row:2}}
tr.acok td{background:#eaf7ef}#print .ptab{width:100%;border-collapse:collapse;margin:10px 0}#print .ptab th,#print .ptab td{border:1px solid #999;padding:4px 6px;font-size:12px;text-align:left}#print .ptab td.n{text-align:right}`;
document.head.appendChild(css);
}
