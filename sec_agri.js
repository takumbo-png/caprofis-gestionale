/* CAPROFIS – A. Production agricole (autonome) */
'use strict';
{
const MODE = [opt('conv', 'Conventionnel', 'Conventional', 'Convenzionale'), opt('bio', 'Biologique', 'Organic', 'Biologico')];
const CST = [opt('plan', 'Prévue', 'Planned', 'Prevista'), opt('grow', 'En culture', 'Growing', 'In coltura'), opt('harv', 'En récolte', 'Harvesting', 'In raccolta'), opt('end', 'Terminée', 'Finished', 'Conclusa'), opt('lost', 'Perdue', 'Lost', 'Persa')];
const OP = [opt('soil', 'Préparation du sol', 'Soil preparation', 'Preparazione del terreno'), opt('sow', 'Semis / plantation', 'Sowing / planting', 'Semina / trapianto'), opt('fert', 'Fertilisation', 'Fertilising', 'Concimazione'),
  opt('treat', 'Traitement phytosanitaire', 'Crop protection treatment', 'Trattamento fitosanitario'), opt('irr', 'Irrigation', 'Irrigation', 'Irrigazione'), opt('weed', 'Désherbage / sarclage', 'Weeding', 'Diserbo / sarchiatura'),
  opt('obs', 'Observation (ravageurs, maladies)', 'Scouting (pests, diseases)', 'Osservazione (parassiti, malattie)'), opt('harv', 'Récolte', 'Harvest', 'Raccolta'), opt('other', 'Autre', 'Other', 'Altro')];
const TEN = [opt('own', 'Propriété', 'Owned', 'Proprietà'), opt('rent', 'Location', 'Rented', 'Affitto'), opt('share', 'Métayage / prêt', 'Sharecropping / loan', 'Mezzadria / comodato')];
const DEST = [opt('sale', 'Vente', 'Sale', 'Vendita'), opt('stock', 'Stock', 'Stock', 'Magazzino'), opt('proc', 'Transformation', 'Processing', 'Trasformazione'), opt('seed', 'Semences', 'Seed', 'Sementi'), opt('self', 'Consommation interne', 'Own use', 'Autoconsumo')];
const parcOpts = () => App.data.parcels.map(p => ({v: p.id, l: `${p.code} – ${p.name || ''}`}));
const campOpts = () => App.data.camps.map(c => ({v: c.id, l: `${c.code} – ${c.crop || ''}`}));
const camp = id => App.get('camps', id) || {};
const costOf = c => App.sum(App.data.ops.filter(o => o.camp === c.id), o => o.cost);
const harvKg = c => App.sum(App.data.harv.filter(h => h.camp === c.id), h => h.kg);
const harvVal = c => App.sum(App.data.harv.filter(h => h.camp === c.id), h => (+h.kg || 0) * (+h.price || 0));
const safeDate = o => o.type === 'treat' && o.dar ? App.addDays(o.date, o.dar) : '';

App.section({
  group: 'act', icon: '🌱', color: '#3d7a2a', id: 'agri', code: 'AGR', version: '1.0 – 2026-12-14', reg: false,
  title: {fr: 'A · Production agricole', en: 'A · Crop production', it: 'A · Produzione agricola'}, desc: {fr: 'Parcelles, cultures, cahier de champ, récoltes', en: 'Plots, crops, field log, harvests', it: 'Parcelle, colture, quaderno di campagna, raccolti'},
  dash: () => {
    const act = App.data.camps.filter(c => c.status === 'grow' || c.status === 'harv' || c.status === 'plan');
    const ha = App.sum(act, c => c.area), y = App.today().slice(0, 4);
    const up = act.filter(c => c.harvDate).sort((a, b) => a.harvDate > b.harvDate ? 1 : -1).map(c => ({d: c.harvDate, t: `${c.crop || ''} ${c.variety || ''}`, s: `${c.code} · ${(App.get('parcels', c.parcel) || {}).name || ''} · ${App.num(c.area)} ha`, coll: 'camps', id: c.id, c: App.daysLeft(c.harvDate) < 0 ? 'bad' : ''}));
    const dar = App.data.ops.filter(o => safeDate(o) && App.daysLeft(safeDate(o)) >= 0).map(o => ({d: safeDate(o), t: `${App.t('noHarvest')} – ${camp(o.camp).crop || ''}`, s: `${o.product || ''} (${App.fdate(o.date)})`, coll: 'ops', id: o.id, c: 'bad'}));
    const rows = App.data.camps.filter(c => App.inYear(c.sowDate, y) || App.inYear(c.harvDate, y));
    return {k: [{v: App.data.parcels.length, l: 'kParc'}, {v: App.num(ha), l: 'kHa', c: 'a'}, {v: act.length, l: 'kCamp'}, {v: App.num(App.sum(App.data.harv.filter(h => App.inYear(h.date)), h => h.kg), 0), l: 'kKg'}],
      html: (dar.length ? App.box('darT', App.upList(dar)) : '') + App.box('nextHarv', App.upList(up, 'noneHarv')) +
        App.box('margin', rows.length ? `<div class="scroll"><table><thead><tr><th>${App.t('camp')}</th><th>${App.t('kgL')}</th><th>${App.t('valueL')}</th><th>${App.t('costL')}</th><th>${App.t('marginL')}</th></tr></thead><tbody>${rows.map(c => `<tr><td>${App.esc(c.code)} ${App.esc(c.crop || '')}</td><td class="n">${App.num(harvKg(c), 0)}</td><td class="n">${App.money(harvVal(c))}</td><td class="n">${App.money(costOf(c))}</td><td class="n ${harvVal(c) - costOf(c) < 0 ? 'bad' : ''}">${App.money(harvVal(c) - costOf(c))}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${App.t('empty')}</p>`)};
  },
  formOpts: {camps: {before: r => { if (!r.code) r.code = App.seq(App.data.camps, 'code', 'C' + (r.sowDate || App.today()).slice(2, 4) + '-'); return null; }}},
  collections: [
    {name: 'parcels', label: 'parcel', tab: {l: 'tParc', icon: '▱', sort: 'code'}, fields: [{k: 'code', l: 'code', req: true, list: true}, {k: 'name', l: 'name', list: true}, {k: 'place', l: 'place', list: true},
      {k: 'area', l: 'area', t: 'num', list: true}, {k: 'tenure', l: 'tenure', t: 'select', opts: TEN, list: true}, {k: 'rent', l: 'rent', t: 'money'}, {k: 'soil', l: 'soil'}, {k: 'water', l: 'water'},
      {k: 'gps', l: 'gps', help: 'gpsHelp'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'camps', label: 'camp', tab: {l: 'tCamp', title: 'tCampT', icon: '🌾', sort: 'sowDate', dir: -1, filterBy: 'status', newRec: () => ({status: 'plan', mode: 'conv'})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'parcel', l: 'parcel', t: 'select', opts: parcOpts, list: true}, {k: 'crop', l: 'crop', req: true, list: true}, {k: 'variety', l: 'variety'},
      {k: 'mode', l: 'mode', t: 'select', opts: MODE, list: true}, {k: 'area', l: 'area', t: 'num', list: true}, {k: 'sowDate', l: 'sowDate', t: 'date', list: true}, {k: 'harvDate', l: 'harvDate', t: 'date', list: true},
      {k: 'yieldExp', l: 'yieldExp', t: 'num'}, {k: 'status', l: 'status', t: 'select', opts: CST, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS},
      {k: 'kgC', l: 'kgL', list: true, calc: c => App.num(harvKg(c), 0)}, {k: 'costC', l: 'costL', t: 'money', list: true, calc: costOf}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'ops', label: 'op', tab: {l: 'tOps', title: 'tOpsT', icon: '📒', sort: 'date', dir: -1, filterBy: 'type', newRec: () => ({date: App.today()})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'camp', l: 'camp', t: 'select', opts: campOpts, req: true, list: true}, {k: 'type', l: 'opType', t: 'select', opts: OP, req: true, list: true},
      {k: 'product', l: 'product', list: true, help: 'productHelp'}, {k: 'qty', l: 'qty', t: 'num', list: true}, {k: 'unit', l: 'unit'}, {k: 'dar', l: 'dar', t: 'num', help: 'darHelp'},
      {k: 'safe', l: 'safe', list: true, calc: o => App.fdate(safeDate(o)), cls: o => safeDate(o) && App.daysLeft(safeDate(o)) >= 0 ? 'bad' : ''},
      {k: 'labor', l: 'labor', t: 'num'}, {k: 'cost', l: 'costL', t: 'money', list: true}, {k: 'who', l: 'who'}, {k: 'weather', l: 'weather'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'harv', label: 'harvL', tab: {l: 'tHarv', title: 'tHarvT', icon: '🧺', sort: 'date', dir: -1, newRec: () => ({date: App.today(), dest: 'sale'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'camp', l: 'camp', t: 'select', opts: campOpts, req: true, list: true}, {k: 'kg', l: 'kgL', t: 'num', req: true, list: true},
      {k: 'grade', l: 'grade', list: true}, {k: 'dest', l: 'dest', t: 'select', opts: DEST, list: true}, {k: 'price', l: 'priceKg', t: 'money', list: true},
      {k: 'val', l: 'valueL', t: 'money', list: true, calc: h => (+h.kg || 0) * (+h.price || 0)}, {k: 'lot', l: 'lot'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Agriculture', 'CAPROFIS Crops', 'CAPROFIS Agricoltura'], tDashT: ['Production agricole', 'Crop production', 'Produzione agricola'],
    tParc: ['Parcelles', 'Plots', 'Parcelle'], tCamp: ['Cultures', 'Crops', 'Colture'], tCampT: ['Cultures par campagne', 'Crops by season', 'Colture per campagna'], tOps: ['Cahier', 'Field log', 'Quaderno'], tOpsT: ['Cahier de champ (travaux et intrants)', 'Field log (work and inputs)', 'Quaderno di campagna (lavori e input)'],
    tHarv: ['Récoltes', 'Harvests', 'Raccolti'], tHarvT: ['Registre des récoltes', 'Harvest register', 'Registro dei raccolti'], kParc: ['parcelles', 'plots', 'parcelle'], kHa: ['ha en culture', 'ha cropped', 'ha coltivati'], kCamp: ['cultures en cours', 'crops in progress', 'colture in corso'], kKg: ['kg récoltés cette année', 'kg harvested this year', 'kg raccolti quest\'anno'],
    darT: ['Délais avant récolte en cours (ne pas récolter)', 'Pre-harvest intervals running (do not harvest)', 'Tempi di carenza in corso (non raccogliere)'], noHarvest: ['Pas de récolte avant', 'No harvest before', 'Nessun raccolto prima del'],
    nextHarv: ['Prochaines récoltes', 'Next harvests', 'Prossimi raccolti'], noneHarv: ['Aucune récolte prévue.', 'No harvest planned.', 'Nessun raccolto previsto.'], margin: ['Marge par culture (année)', 'Margin by crop (year)', 'Margine per coltura (anno)'],
    parcel: ['Parcelle', 'Plot', 'Parcella'], code: ['Code', 'Code', 'Codice'], name: ['Nom', 'Name', 'Nome'], place: ['Lieu', 'Place', 'Luogo'], area: ['Surface (ha)', 'Area (ha)', 'Superficie (ha)'], tenure: ['Statut foncier', 'Tenure', 'Titolo di possesso'], rent: ['Loyer / an (FCFA)', 'Rent / year (FCFA)', 'Affitto / anno (FCFA)'],
    soil: ['Type de sol', 'Soil type', 'Tipo di suolo'], water: ['Accès à l\'eau', 'Water access', 'Accesso all\'acqua'], gps: ['Coordonnées GPS', 'GPS coordinates', 'Coordinate GPS'], gpsHelp: ['ex. 5.348, 10.489', 'e.g. 5.348, 10.489', 'es. 5.348, 10.489'], note: ['Note', 'Note', 'Note'],
    camp: ['Culture', 'Crop', 'Coltura'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], crop: ['Culture (espèce)', 'Crop (species)', 'Coltura (specie)'], variety: ['Variété', 'Variety', 'Varietà'], mode: ['Mode', 'Method', 'Metodo'],
    sowDate: ['Semis / plantation', 'Sowing / planting', 'Semina / trapianto'], harvDate: ['Récolte prévue', 'Expected harvest', 'Raccolta prevista'], yieldExp: ['Rendement attendu (kg)', 'Expected yield (kg)', 'Resa attesa (kg)'], status: ['Statut', 'Status', 'Stato'], project: ['Projet', 'Project', 'Progetto'],
    kgL: ['Récolté (kg)', 'Harvested (kg)', 'Raccolto (kg)'], costL: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'], valueL: ['Valeur (FCFA)', 'Value (FCFA)', 'Valore (FCFA)'], marginL: ['Marge', 'Margin', 'Margine'],
    op: ['Travail / intrant', 'Work / input', 'Lavoro / input'], date: ['Date', 'Date', 'Data'], opType: ['Opération', 'Operation', 'Operazione'], product: ['Produit / intrant', 'Product / input', 'Prodotto / input'], productHelp: ['Nom commercial et matière active pour un traitement.', 'Trade name and active ingredient for a treatment.', 'Nome commerciale e principio attivo per un trattamento.'],
    qty: ['Quantité', 'Quantity', 'Quantità'], unit: ['Unité', 'Unit', 'Unità'], dar: ['Délai avant récolte (jours)', 'Pre-harvest interval (days)', 'Tempo di carenza (giorni)'], darHelp: ['Indiqué sur l\'étiquette du produit.', 'Shown on the product label.', 'Indicato sull\'etichetta del prodotto.'],
    safe: ['Récolte possible dès', 'Harvest allowed from', 'Raccolta possibile dal'], labor: ['Main-d\'œuvre (jours)', 'Labour (days)', 'Manodopera (giorni)'], who: ['Par', 'By', 'Da'], weather: ['Météo', 'Weather', 'Meteo'],
    harvL: ['Récolte', 'Harvest', 'Raccolto'], grade: ['Qualité / calibre', 'Grade', 'Qualità / calibro'], dest: ['Destination', 'Destination', 'Destinazione'], priceKg: ['Prix / kg (FCFA)', 'Price / kg (FCFA)', 'Prezzo / kg (FCFA)'], lot: ['N° de lot', 'Lot no.', 'N° lotto']
  }
});
}
