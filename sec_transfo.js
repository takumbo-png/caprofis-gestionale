/* CAPROFIS – D. Transformation agroalimentaire (autonome) */
'use strict';
{
const LST = [opt('prod', 'En production', 'In production', 'In produzione'), opt('qc', 'En contrôle', 'Under QC', 'In controllo'), opt('ok', 'Libéré', 'Released', 'Rilasciato'), opt('block', 'Bloqué', 'Blocked', 'Bloccato'), opt('sold', 'Écoulé', 'Sold out', 'Esaurito')];
const RES = [opt('ok', 'Conforme', 'Compliant', 'Conforme'), opt('ko', 'Non conforme', 'Non-compliant', 'Non conforme')];
const AREA = [opt('room', 'Salle de production', 'Production room', 'Sala di produzione'), opt('equip', 'Équipements', 'Equipment', 'Attrezzature'), opt('store', 'Magasin', 'Store', 'Magazzino'), opt('staff', 'Personnel', 'Staff', 'Personale'), opt('water', 'Eau', 'Water', 'Acqua'), opt('pest', 'Lutte nuisibles', 'Pest control', 'Lotta infestanti')];
const prodOpts = () => App.data.products.map(p => ({v: p.id, l: `${p.code || ''} – ${p.name || ''}`}));
const lotOpts = () => App.data.plots.map(l => ({v: l.id, l: `${l.code} – ${(App.get('products', l.product) || {}).name || ''}`}));
const prod = l => App.get('products', l.product) || {};
const exp = l => l.expiry || (prod(l).shelf && l.date ? App.addDays(l.date, prod(l).shelf) : '');
const yld = l => +l.inKg ? (+l.outQty || 0) / l.inKg : null;
const unitCost = l => +l.outQty ? (+l.cost || 0) / l.outQty : null;

App.section({
  group: 'act', icon: '🏭', color: '#a0522d', id: 'transfo', code: 'TRA', version: '1.0 – 2026-12-14', reg: true,
  title: {fr: 'D · Transformation', en: 'D · Processing', it: 'D · Trasformazione'}, desc: {fr: 'Produits, lots de production, contrôles qualité, hygiène', en: 'Products, production lots, quality control, hygiene', it: 'Prodotti, lotti di produzione, controlli qualità, igiene'},
  dash: () => {
    const y = App.today().slice(0, 4), live = App.data.plots.filter(l => l.status !== 'sold');
    const ex = live.filter(l => exp(l) && App.daysLeft(exp(l)) <= 30).sort((a, b) => exp(a) > exp(b) ? 1 : -1).map(l => ({d: exp(l), t: `${l.code} – ${prod(l).name || ''}`, s: `${App.num(l.outQty, 0)} ${prod(l).unit || ''}`, coll: 'plots', id: l.id, c: App.daysLeft(exp(l)) < 0 ? 'bad' : 'soon'}));
    const ko = App.data.qc.filter(q => q.result === 'ko' && !q.closed).map(q => ({d: q.date, t: `${q.test || ''} – ${(App.get('plots', q.lot) || {}).code || ''}`, s: q.action || '', coll: 'qc', id: q.id, c: 'bad'}));
    const by = {}; App.data.plots.filter(l => App.inYear(l.date, y)).forEach(l => { const n = prod(l).name || '?'; by[n] = (by[n] || 0) + (+l.outQty || 0); });
    return {k: [{v: App.data.products.length, l: 'kProd'}, {v: App.data.plots.filter(l => App.inYear(l.date, y)).length, l: 'kLots', c: 'a'}, {v: ko.length, l: 'kKo', c: ko.length ? 'bad' : ''}, {v: ex.length, l: 'kExp', c: ex.length ? 'bad' : ''}],
      html: (ko.length ? App.box('koT', App.upList(ko)) : '') + App.box('expT', App.upList(ex, 'noExp')) + App.box('byProd', App.bars(Object.entries(by).sort((a, b) => b[1] - a[1])))};
  },
  formOpts: {plots: {before: r => { if (!r.code) r.code = App.seq(App.data.plots, 'code', 'LOT-' + (r.date || App.today()).replace(/-/g, '').slice(2) + '-'); return null; }}},
  collections: [
    {name: 'products', label: 'product', tab: {l: 'tProd', title: 'tProdT', icon: '🫙', sort: 'name'}, fields: [{k: 'code', l: 'code', list: true}, {k: 'name', l: 'name', req: true, list: true}, {k: 'raw', l: 'raw', list: true},
      {k: 'unit', l: 'unit', list: true, help: 'unitHelp'}, {k: 'shelf', l: 'shelf', t: 'num', list: true}, {k: 'price', l: 'price', t: 'money', list: true}, {k: 'recipe', l: 'recipe', t: 'textarea', wide: true}, {k: 'ccp', l: 'ccp', t: 'textarea', wide: true, help: 'ccpHelp'}]},
    {name: 'plots', label: 'lot', tab: {l: 'tLots', title: 'tLotsT', icon: '📦', sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), status: 'prod'})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'product', l: 'product', t: 'select', opts: prodOpts, req: true, list: true},
      {k: 'rawLot', l: 'rawLot', help: 'rawLotHelp'}, {k: 'inKg', l: 'inKg', t: 'num', list: true}, {k: 'outQty', l: 'outQty', t: 'num', list: true},
      {k: 'yld', l: 'yld', list: true, calc: l => yld(l) == null ? '' : App.num(yld(l), 2)}, {k: 'cost', l: 'cost', t: 'money'}, {k: 'uc', l: 'uc', t: 'money', list: true, calc: l => unitCost(l) ?? ''},
      {k: 'expiry', l: 'expiry', t: 'date', help: 'expHelp'}, {k: 'expC', l: 'expC', list: true, calc: l => App.fdate(exp(l)), cls: l => exp(l) && App.daysLeft(exp(l)) < 0 ? 'bad' : ''},
      {k: 'status', l: 'status', t: 'select', opts: LST, list: true}, {k: 'who', l: 'who'}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'qc', label: 'qcL', tab: {l: 'tQc', title: 'tQcT', icon: '🔬', sort: 'date', dir: -1, filterBy: 'result', newRec: () => ({date: App.today(), result: 'ok'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'lot', l: 'lot', t: 'select', opts: lotOpts, req: true, list: true}, {k: 'test', l: 'test', req: true, list: true, help: 'testHelp'},
      {k: 'value', l: 'value', list: true}, {k: 'limit', l: 'limit'}, {k: 'result', l: 'result', t: 'select', opts: RES, list: true}, {k: 'action', l: 'action', t: 'textarea', wide: true}, {k: 'closed', l: 'closed', t: 'bool', list: true}, {k: 'who', l: 'who'}]},
    {name: 'hyg', label: 'hygL', tab: {l: 'tHyg', title: 'tHygT', icon: '🧼', sort: 'date', dir: -1, filterBy: 'area', newRec: () => ({date: App.today(), ok: true})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'area', l: 'area', t: 'select', opts: AREA, list: true}, {k: 'task', l: 'task', req: true, list: true}, {k: 'product', l: 'hProd'},
      {k: 'who', l: 'who', list: true}, {k: 'ok', l: 'okL', t: 'bool', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Transformation', 'CAPROFIS Processing', 'CAPROFIS Trasformazione'], tDashT: ['Transformation agroalimentaire', 'Food processing', 'Trasformazione agroalimentare'],
    tProd: ['Produits', 'Products', 'Prodotti'], tProdT: ['Produits finis et recettes', 'Finished products and recipes', 'Prodotti finiti e ricette'], tLots: ['Lots', 'Lots', 'Lotti'], tLotsT: ['Lots de production (traçabilité)', 'Production lots (traceability)', 'Lotti di produzione (tracciabilità)'],
    tQc: ['Qualité', 'Quality', 'Qualità'], tQcT: ['Contrôles qualité', 'Quality controls', 'Controlli qualità'], tHyg: ['Hygiène', 'Hygiene', 'Igiene'], tHygT: ['Registre nettoyage et hygiène', 'Cleaning and hygiene log', 'Registro pulizie e igiene'],
    kProd: ['produits', 'products', 'prodotti'], kLots: ['lots cette année', 'lots this year', 'lotti quest\'anno'], kKo: ['non-conformités ouvertes', 'open non-compliances', 'non conformità aperte'], kExp: ['lots proches DLC', 'lots near expiry', 'lotti vicini a scadenza'],
    koT: ['Non-conformités à traiter', 'Non-compliances to handle', 'Non conformità da gestire'], expT: ['Dates limites (30 jours)', 'Expiry dates (30 days)', 'Scadenze (30 giorni)'], noExp: ['Aucun lot proche de la date limite.', 'No lot near expiry.', 'Nessun lotto vicino alla scadenza.'], byProd: ['Production de l\'année par produit', 'This year\'s output by product', 'Produzione dell\'anno per prodotto'],
    product: ['Produit', 'Product', 'Prodotto'], code: ['Code', 'Code', 'Codice'], name: ['Nom', 'Name', 'Nome'], raw: ['Matière première', 'Raw material', 'Materia prima'], unit: ['Unité', 'Unit', 'Unità'], unitHelp: ['ex. pot 500 g, sac 1 kg, litre', 'e.g. 500 g jar, 1 kg bag, litre', 'es. vasetto 500 g, sacco 1 kg, litro'],
    shelf: ['Durée de conservation (jours)', 'Shelf life (days)', 'Durata di conservazione (giorni)'], price: ['Prix de vente (FCFA)', 'Sale price (FCFA)', 'Prezzo di vendita (FCFA)'], recipe: ['Recette / procédé', 'Recipe / process', 'Ricetta / processo'],
    ccp: ['Points critiques (HACCP)', 'Critical control points (HACCP)', 'Punti critici (HACCP)'], ccpHelp: ['Étapes à surveiller et limites (température, temps, humidité…).', 'Steps to monitor and limits (temperature, time, moisture…).', 'Fasi da monitorare e limiti (temperatura, tempo, umidità…).'],
    lot: ['Lot', 'Lot', 'Lotto'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], date: ['Date', 'Date', 'Data'], rawLot: ['Lot(s) matière première', 'Raw material lot(s)', 'Lotto/i materia prima'], rawLotHelp: ['Pour remonter à la récolte ou au fournisseur.', 'To trace back to harvest or supplier.', 'Per risalire al raccolto o al fornitore.'],
    inKg: ['Entrée (kg)', 'Input (kg)', 'Ingresso (kg)'], outQty: ['Sortie (unités)', 'Output (units)', 'Uscita (unità)'], yld: ['Rendement (u/kg)', 'Yield (u/kg)', 'Resa (u/kg)'], cost: ['Coût total (FCFA)', 'Total cost (FCFA)', 'Costo totale (FCFA)'], uc: ['Coût / unité', 'Cost / unit', 'Costo / unità'],
    expiry: ['DLC / DLUO', 'Best before', 'Scadenza'], expHelp: ['Vide = date du lot + durée de conservation.', 'Empty = lot date + shelf life.', 'Vuoto = data lotto + durata di conservazione.'], expC: ['À consommer avant', 'Best before', 'Da consumare entro'],
    status: ['Statut', 'Status', 'Stato'], who: ['Responsable', 'Responsible', 'Responsabile'], project: ['Projet', 'Project', 'Progetto'], note: ['Note', 'Note', 'Note'],
    qcL: ['Contrôle', 'Check', 'Controllo'], test: ['Contrôle / analyse', 'Check / test', 'Controllo / analisi'], testHelp: ['ex. humidité, pH, poids net, aspect, étiquetage', 'e.g. moisture, pH, net weight, appearance, labelling', 'es. umidità, pH, peso netto, aspetto, etichettatura'],
    value: ['Valeur mesurée', 'Measured value', 'Valore misurato'], limit: ['Limite', 'Limit', 'Limite'], result: ['Résultat', 'Result', 'Esito'], action: ['Action corrective', 'Corrective action', 'Azione correttiva'], closed: ['Clôturé', 'Closed', 'Chiuso'],
    hygL: ['Opération d\'hygiène', 'Hygiene task', 'Operazione di igiene'], area: ['Zone', 'Area', 'Zona'], task: ['Tâche', 'Task', 'Compito'], hProd: ['Produit utilisé', 'Product used', 'Prodotto usato'], okL: ['Fait et vérifié', 'Done and checked', 'Fatto e verificato']
  }
});
}
