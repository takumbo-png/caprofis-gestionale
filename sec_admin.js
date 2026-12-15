/* CAPROFIS – Administration : autorisations et permis, démarches, décisions, délégations, registres (autonome) */
'use strict';
{
const ACT = [opt('A', 'A · Production végétale', 'A · Crops', 'A · Produzione vegetale'), opt('B', 'B · Apiculture', 'B · Beekeeping', 'B · Apicoltura'), opt('C', 'C · Élevage', 'C · Livestock', 'C · Allevamento'),
  opt('D', 'D · Transformation', 'D · Processing', 'D · Trasformazione'), opt('E', 'E · Commerce, import-export', 'E · Trade, import-export', 'E · Commercio, import-export'), opt('F', 'F · Formation, conseil', 'F · Training, advisory', 'F · Formazione, consulenza'),
  opt('G', 'G · Mécanisation', 'G · Mechanisation', 'G · Meccanizzazione'), opt('H', 'H · Ingénierie rurale', 'H · Rural engineering', 'H · Ingegneria rurale'), opt('I', 'I · Coopération', 'I · Cooperation', 'I · Cooperazione'), opt('T', 'Transversal', 'Cross-cutting', 'Trasversale')];
const AST = [opt('check', 'À vérifier', 'To be checked', 'Da verificare'), opt('todo', 'À demander', 'To apply for', 'Da richiedere'), opt('prep', 'Dossier en préparation', 'Preparing file', 'Pratica in preparazione'), opt('filed', 'Déposée', 'Filed', 'Depositata'),
  opt('ok', 'Obtenue / valide', 'Granted / valid', 'Ottenuta / valida'), opt('ren', 'À renouveler', 'To renew', 'Da rinnovare'), opt('ko', 'Refusée', 'Refused', 'Respinta'), opt('na', 'Non nécessaire', 'Not needed', 'Non necessaria')];
const PST = [opt('todo', 'À faire', 'To do', 'Da fare'), opt('on', 'En cours', 'In progress', 'In corso'), opt('wait', 'En attente de l\'administration', 'Waiting for the office', 'In attesa dell\'ufficio'), opt('done', 'Terminée', 'Done', 'Conclusa'), opt('blocked', 'Bloquée', 'Blocked', 'Bloccata')];
const ORG = [opt('unan', 'Décision unanime / acte', 'Unanimous decision / deed', 'Decisione unanime / atto'), opt('ago', 'AGO', 'Ordinary GM', 'Assemblea ordinaria'), opt('age', 'AGE', 'Extraordinary GM', 'Assemblea straordinaria'),
  opt('write', 'Consultation écrite', 'Written resolution', 'Consultazione scritta'), opt('ger', 'Décision de gérance', 'Management decision', 'Decisione della gerenza')];
const LVL = [opt('S1', 'S1 – un cogérant', 'S1 – one co-manager', 'S1 – un cogerente'), opt('S2', 'S2 – deux cogérants', 'S2 – both co-managers', 'S2 – due cogerenti'), opt('AS', 'Associés', 'Partners', 'Soci')];
const RES = [opt('ok', 'Adoptée', 'Adopted', 'Approvata'), opt('ko', 'Rejetée', 'Rejected', 'Respinta'), opt('post', 'Reportée', 'Postponed', 'Rinviata')];
const SHOP = [opt('sub', 'Souscription', 'Subscription', 'Sottoscrizione'), opt('tr', 'Cession', 'Transfer', 'Cessione'), opt('inc', 'Augmentation de capital', 'Capital increase', 'Aumento di capitale'), opt('dec', 'Réduction', 'Reduction', 'Riduzione'), opt('pledge', 'Nantissement', 'Pledge', 'Pegno')];
const FIN = [opt('loan', 'Emprunt', 'Loan', 'Prestito'), opt('guar', 'Caution / garantie', 'Guarantee', 'Fideiussione / garanzia'), opt('lease', 'Crédit-bail', 'Leasing', 'Leasing'), opt('cca', 'Compte courant d\'associé', 'Partner current account', 'Finanziamento soci'), opt('other', 'Autre', 'Other', 'Altro')];
const expOf = a => a.expiry || '';
const A = (act, title, auth, docs, valid, when, legal, status) => ({act, title, auth, docs, valid, when, legal, status: status || 'check'});
const P = (office, title, step) => ({office, title, status: 'todo', next: step});

App.section({
  group: '', icon: '🏛', color: '#4a4e8c', id: 'admin', code: 'ADM', version: '1.0 – 2026-12-14', admin: true,
  title: {fr: 'Administration', en: 'Administration', it: 'Amministrazione'}, desc: {fr: 'Autorisations et permis, démarches, décisions, délégations, registres', en: 'Permits and licences, filings, decisions, delegations, registers', it: 'Autorizzazioni e permessi, pratiche, delibere, deleghe, registri'},
  dash: () => {
    const au = App.data.auth, act = au.filter(a => !['ok', 'na', 'ko'].includes(a.status));
    const exp = au.filter(a => a.status === 'ok' || a.status === 'ren').filter(a => expOf(a) && App.daysLeft(expOf(a)) <= 90).map(a => ({d: expOf(a), t: a.title, s: `${a.auth || ''} · ${a.number || ''}`, coll: 'auth', id: a.id, c: App.daysLeft(expOf(a)) < 0 ? 'bad' : 'soon'}));
    const pr = App.data.proc.filter(p => p.status !== 'done').sort((a, b) => (a.nextDate || '9').localeCompare(b.nextDate || '9')).map(p => ({d: p.nextDate, t: `${p.title} – ${p.office || ''}`, s: `${App.lbl(PST, p.status)}${p.next ? ' · ' + p.next : ''}`, coll: 'proc', id: p.id, c: p.nextDate && App.daysLeft(p.nextDate) < 0 ? 'bad' : p.status === 'blocked' ? 'bad' : ''}));
    const dl = App.data.deleg.filter(d => !d.revoked && d.end && App.daysLeft(d.end) <= 30).map(d => ({d: d.end, t: `${App.t('delegL')} – ${d.to || ''}`, s: d.object || '', coll: 'deleg', id: d.id, c: App.daysLeft(d.end) < 0 ? 'bad' : 'soon'}));
    const byAct = ACT.map(o => [App.tl(o.l), au.filter(a => a.act === o.v && !['ok', 'na'].includes(a.status)).length]).filter(x => x[1]);
    return {k: [{v: au.filter(a => a.status === 'ok').length, l: 'kOk', c: 'a'}, {v: act.length, l: 'kOpen'}, {v: exp.length, l: 'kExp', c: exp.length ? 'bad' : ''}, {v: App.data.proc.filter(p => p.status !== 'done').length, l: 'kProc'}],
      html: (exp.length ? App.box('expT', App.upList(exp)) : '') + App.box('procT', App.upList(pr, 'noProc')) + (dl.length ? App.box('delegT', App.upList(dl)) : '') +
        App.box('byActT', byAct.length ? App.bars(byAct) : `<p class="muted">${App.t(au.length ? 'allOk' : 'loadHint')}</p>`)};
  },
  formOpts: {decis: {before: r => { if (!r.num) r.num = App.seq(App.data.decis, 'num', (r.organ === 'ger' ? 'DG-' : 'DC-') + (r.date || App.today()).slice(0, 4) + '-'); return null; }}},
  presets: [
    {l: 'presetAuth', coll: 'auth', key: 'title', rows: () => [
      A('A', 'Production végétale : pas d\'autorisation spécifique identifiée ; respect des règles phytosanitaires', 'MINADER', '—', '—', 'Démarrage', 'Loi n° 2003/003 du 21/04/2003 (protection phytosanitaire)'),
      A('A', 'Certification biologique (si allégation « bio »)', 'Organisme certificateur / MINADER', 'Plan de conversion, audits', 'Annuelle', 'Avant toute vente « bio »', 'À vérifier'),
      A('A', 'Agrément producteur / distributeur de semences et plants (si commercialisés)', 'MINADER', 'Dossier technique, inspection', 'À vérifier', 'Avant commercialisation', 'Loi n° 2001/014 du 23/07/2001'),
      A('A', 'Agrément distributeur d\'intrants (engrais, produits phytosanitaires)', 'MINADER', 'Personnel qualifié, magasin conforme', 'À vérifier', 'Avant commercialisation', 'Loi n° 2003/003 ; textes d\'application'),
      A('B', 'Ruchers : déclaration éventuelle de l\'emplacement', 'MINEPIA', 'Localisation des ruchers', '—', 'Démarrage', 'À vérifier'),
      A('B', 'Miel et produits de la ruche : conformité aux normes, étiquetage', 'ANOR ; MINEPIA / MINSANTE / MINCOMMERCE', 'Analyses, étiquetage, traçabilité', 'À vérifier', 'Avant mise sur le marché', 'Textes ANOR – à vérifier'),
      A('C', 'Autorisation / déclaration d\'ouverture d\'élevage et suivi sanitaire', 'MINEPIA ; MINEPDED', 'Plan des installations, biosécurité', 'À vérifier', 'Avant installation', 'Loi n° 2006/018 du 29/12/2006'),
      A('D', 'Autorisation d\'exploitation d\'un établissement de transformation', 'MINMIDT ; MINEPIA / MINSANTE ; ANOR ; commune', 'Notice/étude d\'impact, plan, procédés', 'À vérifier', 'Avant production', 'Loi n° 98/015 du 14/07/1998'),
      A('E', 'Inscription au fichier des importateurs / exportateurs (GUCE)', 'MINCOMMERCE ; Douanes ; GUCE', 'RCCM, NIU, attestation de non-redevance', 'Annuelle (à vérifier)', 'Avant la 1re opération', 'Loi n° 2015/018 du 21/12/2015'),
      A('E', 'Certificats phytosanitaires / sanitaires et d\'origine (par expédition)', 'MINADER ; MINEPIA ; Chambre de commerce', 'Inspection des lots', 'Par expédition', 'À chaque expédition', 'À vérifier'),
      A('E', 'Homologation des intrants et produits vétérinaires importés', 'MINADER ; MINEPIA ; Douanes', 'Fiches techniques', '—', 'Avant importation', 'À vérifier'),
      A('F', 'Agrément d\'établissement privé de formation professionnelle (si qualifiante)', 'MINEFOP', 'Dossier pédagogique, locaux, formateurs', 'À vérifier', 'Avant formation qualifiante', 'Loi n° 2018/010 du 11/07/2018'),
      A('F', 'Conseil et études : activité libre', '—', '—', '—', 'Dès immatriculation', '—', 'na'),
      A('G', 'Machines : immatriculation et assurance des engins', 'MINT ; assureurs', 'Cartes grises, assurances', 'Annuelle (assurance)', 'Avant mise en service', 'À vérifier'),
      A('H', 'Autorisation de prélèvement d\'eau (irrigation) selon volumes', 'MINEE ; MINDCAF ; commune', 'Étude technique', 'À vérifier', 'Avant travaux', 'Loi n° 98/005 du 14/04/1998'),
      A('H', 'Numérique et prototypes : pas d\'autorisation identifiée ; protection des données', '—', '—', '—', 'Dès immatriculation', 'À vérifier'),
      A('I', 'Coopération : activité libre, conventions spécifiques', '—', '—', '—', 'Dès immatriculation', '—', 'na'),
      A('T', 'Employeur : immatriculation CNPS et déclaration d\'établissement', 'CNPS ; MINTSS', 'RCCM, NIU', '—', 'Avant la 1re embauche', 'Code du travail (loi n° 92/007)'),
      A('T', 'Locaux : permis de bâtir / autorisation d\'implantation, conformité', 'Commune ; MINHDU', 'Plans', '—', 'Avant construction', 'À vérifier')]},
    {l: 'presetProc', coll: 'proc', key: 'title', rows: () => [
      P('CFCE', 'Immatriculation RCCM', 'Déposer le dossier complet au CFCE'), P('DGI (CFCE)', 'Numéro d\'identifiant unique (NIU)', 'Délivré avec le RCCM au CFCE'),
      P('Banque', 'Ouverture du compte et attestation de dépôt du capital', 'Rendez-vous agence'), P('CNPS', 'Immatriculation employeur', 'Avant la 1re embauche'),
      P('MINTSS', 'Déclaration d\'établissement', 'Avant la 1re embauche'), P('Commune', 'Plan de localisation / attestation de domiciliation', 'Demande à la mairie'),
      P('DGI', 'Patente : régime et période d\'exonération', 'Vérifier auprès du centre des impôts'), P('CFCE', 'Publication de l\'avis de constitution', 'Vérifier si incluse au CFCE')]}],
  collections: [
    {name: 'auth', label: 'authL', tab: {l: 'tAuth', title: 'tAuthT', icon: '📜', sort: 'act', filterBy: 'status', newRec: () => ({status: 'todo'})}, fields: [
      {k: 'act', l: 'act', t: 'select', opts: ACT, list: true}, {k: 'title', l: 'title', req: true, list: true, wide: true}, {k: 'auth', l: 'authority', list: true}, {k: 'status', l: 'status', t: 'select', opts: AST, list: true},
      {k: 'docs', l: 'docs', t: 'textarea', wide: true}, {k: 'when', l: 'when'}, {k: 'filed', l: 'filed', t: 'date'}, {k: 'number', l: 'number'}, {k: 'issued', l: 'issued', t: 'date'},
      {k: 'expiry', l: 'expiry', t: 'date', list: true, cls: a => a.expiry && App.daysLeft(a.expiry) < 0 ? 'bad' : ''}, {k: 'valid', l: 'valid'}, {k: 'cost', l: 'cost', t: 'money'},
      {k: 'legal', l: 'legal', wide: true}, {k: 'who', l: 'who'}, {k: 'file', l: 'file', help: 'fileHelp'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'proc', label: 'procL', tab: {l: 'tProc', title: 'tProcT', icon: '🗂', sort: 'nextDate', filterBy: 'status', newRec: () => ({status: 'todo', start: App.today()})}, fields: [
      {k: 'title', l: 'title', req: true, list: true}, {k: 'office', l: 'office', list: true}, {k: 'status', l: 'status', t: 'select', opts: PST, list: true}, {k: 'start', l: 'start', t: 'date'},
      {k: 'next', l: 'nextStep', list: true}, {k: 'nextDate', l: 'nextDate', t: 'date', list: true}, {k: 'ref', l: 'refNo', list: true}, {k: 'contact', l: 'contact'}, {k: 'phone', l: 'phone', t: 'tel'},
      {k: 'cost', l: 'cost', t: 'money'}, {k: 'who', l: 'who'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'decis', label: 'decisL', tab: {l: 'tDec', title: 'tDecT', icon: '⚖', sort: 'date', dir: -1, filterBy: 'organ', newRec: () => ({date: App.today(), organ: 'ger', result: 'ok'})}, fields: [
      {k: 'num', l: 'num', list: true, help: 'autoCode'}, {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'organ', l: 'organ', t: 'select', opts: ORG, list: true}, {k: 'object', l: 'object', req: true, list: true, wide: true},
      {k: 'level', l: 'level', t: 'select', opts: LVL, list: true}, {k: 'amount', l: 'amount', t: 'money'}, {k: 'majority', l: 'majority'}, {k: 'result', l: 'result', t: 'select', opts: RES, list: true},
      {k: 'signers', l: 'signers'}, {k: 'pv', l: 'pv', help: 'fileHelp'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'deleg', label: 'delegL', tab: {l: 'tDel', title: 'tDelT', icon: '✍', sort: 'date', dir: -1, newRec: () => ({date: App.today()})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'from', l: 'from', list: true}, {k: 'to', l: 'to', req: true, list: true}, {k: 'object', l: 'object', req: true, list: true, wide: true},
      {k: 'limits', l: 'limits', list: true}, {k: 'end', l: 'end', t: 'date', list: true}, {k: 'revoked', l: 'revoked', t: 'bool', list: true}, {k: 'ref', l: 'refNo'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'shares', label: 'shareL', tab: {l: 'tSh', title: 'tShT', icon: '📗', sort: 'date', dir: -1}, fields: [
      {k: 'date', l: 'date', t: 'date', list: true}, {k: 'holder', l: 'holder', req: true, list: true}, {k: 'op', l: 'op', t: 'select', opts: SHOP, list: true}, {k: 'nums', l: 'nums', list: true},
      {k: 'count', l: 'count', t: 'num', list: true}, {k: 'nominal', l: 'nominal', t: 'money'}, {k: 'paidUp', l: 'paidUp'}, {k: 'doc', l: 'doc', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'fin', label: 'finL', tab: {l: 'tFin', title: 'tFinT', icon: '🏦', sort: 'date', dir: -1}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'type', l: 'finType', t: 'select', opts: FIN, list: true}, {k: 'party', l: 'party', req: true, list: true}, {k: 'amount', l: 'amount', t: 'money', list: true},
      {k: 'due', l: 'due', t: 'date', list: true}, {k: 'guar', l: 'guar'}, {k: 'authRef', l: 'authRef', help: 'authRefHelp'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'assets', label: 'assetL', tab: {l: 'tAs', title: 'tAsT', icon: '🏷', sort: 'inv'}, fields: [
      {k: 'inv', l: 'inv', req: true, list: true}, {k: 'date', l: 'date', t: 'date', list: true}, {k: 'name', l: 'assetName', req: true, list: true}, {k: 'supplier', l: 'supplier'},
      {k: 'value', l: 'valueHT', t: 'money', list: true}, {k: 'account', l: 'account', help: 'accountHelp'}, {k: 'years', l: 'years', t: 'num', list: true},
      {k: 'yearly', l: 'yearly', t: 'money', list: true, calc: a => +a.years ? (+a.value || 0) / a.years : ''}, {k: 'place', l: 'place'}, {k: 'out', l: 'out', t: 'date'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Administration', 'CAPROFIS Administration', 'CAPROFIS Amministrazione'], tDashT: ['Administration de la société', 'Company administration', 'Amministrazione della società'],
    tAuth: ['Autorisations', 'Permits', 'Autorizzazioni'], tAuthT: ['Autorisations, permis et agréments', 'Permits, licences and approvals', 'Autorizzazioni, permessi e licenze'], tProc: ['Démarches', 'Filings', 'Pratiche'], tProcT: ['Démarches administratives en cours', 'Administrative filings', 'Pratiche amministrative'],
    tDec: ['Décisions', 'Decisions', 'Delibere'], tDecT: ['Registre des décisions (associés et gérance)', 'Decision register (partners and management)', 'Registro delle delibere (soci e gerenza)'], tDel: ['Délégations', 'Delegations', 'Deleghe'], tDelT: ['Délégations de pouvoirs et de signature', 'Delegations of authority and signature', 'Deleghe di poteri e di firma'],
    tSh: ['Parts', 'Shares', 'Quote'], tShT: ['Registre des associés et des parts sociales', 'Partners and shares register', 'Registro dei soci e delle quote'], tFin: ['Engagements', 'Commitments', 'Impegni'], tFinT: ['Engagements financiers (emprunts, garanties…)', 'Financial commitments (loans, guarantees…)', 'Impegni finanziari (prestiti, garanzie…)'],
    tAs: ['Immobilisations', 'Fixed assets', 'Cespiti'], tAsT: ['Registre des immobilisations', 'Fixed asset register', 'Registro dei cespiti'],
    kOk: ['autorisations valides', 'valid permits', 'autorizzazioni valide'], kOpen: ['à vérifier / à obtenir', 'to check / to obtain', 'da verificare / ottenere'], kExp: ['échéances ≤ 90 jours', 'expiring ≤ 90 days', 'in scadenza ≤ 90 giorni'], kProc: ['démarches ouvertes', 'open filings', 'pratiche aperte'],
    expT: ['Autorisations à renouveler (90 jours)', 'Permits to renew (90 days)', 'Autorizzazioni da rinnovare (90 giorni)'], procT: ['Démarches : prochaines étapes', 'Filings: next steps', 'Pratiche: prossimi passi'], noProc: ['Aucune démarche ouverte.', 'No open filing.', 'Nessuna pratica aperta.'],
    delegT: ['Délégations qui expirent (30 jours)', 'Delegations ending (30 days)', 'Deleghe in scadenza (30 giorni)'], byActT: ['Autorisations encore ouvertes par activité', 'Open permits by activity', 'Autorizzazioni ancora aperte per attività'], allOk: ['Tout est réglé.', 'All settled.', 'Tutto a posto.'],
    loadHint: ['Chargez la matrice des autorisations dans Paramètres → Données de départ.', 'Load the permits matrix in Settings → Starter data.', 'Carica la matrice delle autorizzazioni in Impostazioni → Dati di partenza.'],
    presetAuth: ['Charger la matrice des autorisations (11-AUT-02, à vérifier)', 'Load the permits matrix (11-AUT-02, to be checked)', 'Carica la matrice delle autorizzazioni (11-AUT-02, da verificare)'], presetProc: ['Charger les démarches de création (CFCE, NIU, CNPS…)', 'Load the set-up filings (CFCE, NIU, CNPS…)', 'Carica le pratiche di costituzione (CFCE, NIU, CNPS…)'],
    authL: ['Autorisation', 'Permit', 'Autorizzazione'], act: ['Activité', 'Activity', 'Attività'], title: ['Objet', 'Subject', 'Oggetto'], authority: ['Administration compétente', 'Competent authority', 'Ente competente'], status: ['Statut', 'Status', 'Stato'],
    docs: ['Conditions / pièces à fournir', 'Conditions / documents required', 'Condizioni / documenti richiesti'], when: ['Quand l\'obtenir', 'When to obtain', 'Quando ottenerla'], filed: ['Déposée le', 'Filed on', 'Depositata il'], number: ['N° d\'autorisation', 'Permit no.', 'N° autorizzazione'],
    issued: ['Délivrée le', 'Issued on', 'Rilasciata il'], expiry: ['Expire le', 'Expires on', 'Scade il'], valid: ['Validité / renouvellement', 'Validity / renewal', 'Validità / rinnovo'], cost: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'], legal: ['Base légale', 'Legal basis', 'Base giuridica'],
    who: ['Responsable', 'Responsible', 'Responsabile'], file: ['Référence du document', 'Document reference', 'Riferimento documento'], fileHelp: ['N° de protocole ou code du dossier (ex. 11-AUT-03).', 'Protocol no. or file code (e.g. 11-AUT-03).', 'N° di protocollo o codice del fascicolo (es. 11-AUT-03).'], note: ['Note', 'Note', 'Note'],
    procL: ['Démarche', 'Filing', 'Pratica'], office: ['Administration / guichet', 'Office', 'Ufficio'], start: ['Commencée le', 'Started on', 'Iniziata il'], nextStep: ['Prochaine étape', 'Next step', 'Prossimo passo'], nextDate: ['Pour le', 'By', 'Entro il'], refNo: ['N° de dossier / récépissé', 'File / receipt no.', 'N° pratica / ricevuta'],
    contact: ['Interlocuteur', 'Contact person', 'Referente'], phone: ['Téléphone', 'Phone', 'Telefono'],
    decisL: ['Décision', 'Decision', 'Delibera'], num: ['N°', 'No.', 'N°'], autoCode: ['Vide = numéro automatique.', 'Empty = automatic number.', 'Vuoto = numero automatico.'], date: ['Date', 'Date', 'Data'], organ: ['Organe', 'Body', 'Organo'], object: ['Objet', 'Subject', 'Oggetto'],
    level: ['Niveau de pouvoir', 'Authority level', 'Livello di potere'], amount: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], majority: ['Majorité obtenue', 'Majority', 'Maggioranza'], result: ['Résultat', 'Result', 'Esito'], signers: ['Signataires', 'Signatories', 'Firmatari'], pv: ['Réf. procès-verbal', 'Minutes ref.', 'Rif. verbale'],
    delegL: ['Délégation', 'Delegation', 'Delega'], from: ['Délégant', 'Delegator', 'Delegante'], to: ['Délégataire', 'Delegate', 'Delegato'], limits: ['Limites (montant, durée)', 'Limits (amount, term)', 'Limiti (importo, durata)'], end: ['Fin', 'End', 'Fine'], revoked: ['Révoquée', 'Revoked', 'Revocata'],
    shareL: ['Mouvement de parts', 'Share movement', 'Movimento di quote'], holder: ['Associé', 'Partner', 'Socio'], op: ['Opération', 'Operation', 'Operazione'], nums: ['N° des parts', 'Share nos.', 'N° delle quote'], count: ['Nombre de parts', 'Number of shares', 'Numero di quote'],
    nominal: ['Valeur nominale (FCFA)', 'Nominal value (FCFA)', 'Valore nominale (FCFA)'], paidUp: ['Libération', 'Paid up', 'Versamento'], doc: ['Pièce justificative', 'Supporting document', 'Documento giustificativo'],
    finL: ['Engagement', 'Commitment', 'Impegno'], finType: ['Nature', 'Type', 'Tipo'], party: ['Contrepartie', 'Counterparty', 'Controparte'], due: ['Échéance', 'Maturity', 'Scadenza'], guar: ['Garanties', 'Collateral', 'Garanzie'], authRef: ['Autorisation (réf.)', 'Authorisation (ref.)', 'Autorizzazione (rif.)'],
    authRefHelp: ['N° de la décision qui l\'autorise (onglet Décisions).', 'No. of the authorising decision (Decisions tab).', 'N° della delibera che lo autorizza (scheda Delibere).'],
    assetL: ['Immobilisation', 'Fixed asset', 'Cespite'], inv: ['N° d\'inventaire', 'Inventory no.', 'N° inventario'], assetName: ['Désignation', 'Description', 'Descrizione'], supplier: ['Fournisseur', 'Supplier', 'Fornitore'], valueHT: ['Valeur d\'origine HT', 'Cost excl. tax', 'Valore d\'origine IVA escl.'],
    account: ['Compte SYSCOHADA', 'SYSCOHADA account', 'Conto SYSCOHADA'], accountHelp: ['ex. 2441 matériel agricole, 245 matériel de transport', 'e.g. 2441 farm equipment, 245 vehicles', 'es. 2441 attrezzature agricole, 245 mezzi di trasporto'], years: ['Durée d\'amortissement (ans)', 'Depreciation (years)', 'Ammortamento (anni)'],
    yearly: ['Dotation annuelle', 'Yearly depreciation', 'Quota annua'], place: ['Localisation', 'Location', 'Ubicazione'], out: ['Sortie le', 'Disposed on', 'Dismesso il']
  }
});
}
