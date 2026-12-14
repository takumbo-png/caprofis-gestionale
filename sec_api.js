/* CAPROFIS – B. Apiculture (autonome) */
'use strict';
{
const HT = [opt('kty', 'Kényane (barrettes)', 'Kenyan top-bar', 'Kenyana (a barrette)'), opt('lang', 'Langstroth', 'Langstroth', 'Langstroth'), opt('dad', 'Dadant', 'Dadant', 'Dadant'), opt('trad', 'Traditionnelle', 'Traditional', 'Tradizionale'), opt('nuc', 'Ruchette', 'Nucleus', 'Arnietta')];
const HS = [opt('ok', 'Active', 'Active', 'Attiva'), opt('weak', 'Faible', 'Weak', 'Debole'), opt('qless', 'Orpheline', 'Queenless', 'Orfana'), opt('empty', 'Vide', 'Empty', 'Vuota'), opt('dead', 'Morte / désertée', 'Dead / absconded', 'Morta / abbandonata')];
const ORIG = [opt('swarm', 'Capture d\'essaim', 'Swarm capture', 'Cattura sciame'), opt('split', 'Division', 'Split', 'Divisione'), opt('buy', 'Achat', 'Purchase', 'Acquisto'), opt('bait', 'Ruche piège', 'Bait hive', 'Arnia trappola')];
const PROD = [opt('honey', 'Miel', 'Honey', 'Miele'), opt('wax', 'Cire', 'Wax', 'Cera'), opt('prop', 'Propolis', 'Propolis', 'Propoli'), opt('poll', 'Pollen', 'Pollen', 'Polline'), opt('rj', 'Gelée royale', 'Royal jelly', 'Pappa reale'), opt('swarm', 'Essaim / reine vendus', 'Swarm / queen sold', 'Sciame / regina venduti')];
const TEMP = [opt('calm', 'Calme', 'Calm', 'Calma'), opt('ner', 'Nerveuse', 'Nervous', 'Nervosa'), opt('agg', 'Agressive', 'Aggressive', 'Aggressiva')];
const apOpts = () => App.data.apiaries.map(a => ({v: a.id, l: `${a.code} – ${a.name || ''}`}));
const hvOpts = () => App.data.hives.map(h => ({v: h.id, l: `${h.code} (${(App.get('apiaries', h.apiary) || {}).code || ''})`}));
const lastVisit = h => App.data.visits.filter(v => v.hive === h.id).map(v => v.date).sort().pop() || '';
const live = h => h.status !== 'empty' && h.status !== 'dead';
const every = () => +App.S('visitDays') || 14;

App.section({
  group: 'act', icon: '🐝', color: '#c98a00', id: 'api', code: 'API', version: '1.0 – 2026-12-14', reg: true,
  title: {fr: 'B · Apiculture', en: 'B · Beekeeping', it: 'B · Apicoltura'}, desc: {fr: 'Ruchers, ruches, visites, miellées', en: 'Apiaries, hives, inspections, harvests', it: 'Apiari, arnie, visite, raccolti'},
  settingsDefaults: {visitDays: 14}, settingsFields: [{k: 'visitDays', l: 'visitDays', t: 'num'}],
  dash: () => {
    const hs = App.data.hives, y = App.today().slice(0, 4);
    const honey = App.sum(App.data.bharv.filter(x => x.product === 'honey' && App.inYear(x.date, y)), x => x.kg);
    const nLive = hs.filter(live).length;
    const due = hs.filter(live).map(h => ({h, d: lastVisit(h) ? App.addDays(lastVisit(h), every()) : App.today()})).filter(x => App.daysLeft(x.d) <= 3).sort((a, b) => a.d > b.d ? 1 : -1)
      .map(x => ({d: x.d, t: `${x.h.code} – ${App.lbl(HS, x.h.status)}`, s: `${(App.get('apiaries', x.h.apiary) || {}).name || ''} · ${App.t('lastV')} ${lastVisit(x.h) ? App.fdate(lastVisit(x.h)) : '—'}`, coll: 'hives', id: x.h.id, c: App.daysLeft(x.d) < 0 ? 'bad' : 'soon'}));
    const byProd = PROD.map(p => [App.tl(p.l), App.sum(App.data.bharv.filter(x => x.product === p.v && App.inYear(x.date, y)), x => x.kg)]).filter(x => x[1]);
    const byAp = App.data.apiaries.map(a => [a.code + ' ' + (a.name || ''), App.sum(App.data.bharv.filter(x => x.product === 'honey' && App.inYear(x.date, y) && (x.apiary === a.id || (App.get('hives', x.hive) || {}).apiary === a.id)), x => x.kg)]);
    return {k: [{v: App.data.apiaries.length, l: 'kAp'}, {v: nLive, l: 'kLive', c: 'a'}, {v: hs.filter(h => h.status === 'weak' || h.status === 'qless').length, l: 'kWeak', c: hs.some(h => h.status === 'weak' || h.status === 'qless') ? 'bad' : ''},
      {v: App.num(honey, 1), l: 'kHoney'}, {v: nLive ? App.num(honey / nLive, 1) : '0', l: 'kPerHive'}],
      html: App.box('toVisit', App.upList(due, 'allVisited')) + App.box('prodYear', App.bars(byProd, v => App.num(v, 1) + ' kg')) + App.box('honeyAp', App.bars(byAp, v => App.num(v, 1) + ' kg'))};
  },
  formOpts: {bharv: {before: r => { if (!r.lot) r.lot = App.seq(App.data.bharv, 'lot', 'MIEL-' + (r.date || App.today()).slice(0, 4) + '-'); return null; }},
    visits: {before: r => { if (r.newStatus) { const h = App.get('hives', r.hive); if (h && h.status !== r.newStatus) { h.status = r.newStatus; App.upsert('hives', h); } } return null; }}},
  collections: [
    {name: 'apiaries', label: 'apiary', tab: {l: 'tAp', icon: '📍', sort: 'code'}, fields: [{k: 'code', l: 'code', req: true, list: true}, {k: 'name', l: 'name', list: true}, {k: 'place', l: 'place', list: true},
      {k: 'gps', l: 'gps'}, {k: 'flora', l: 'flora', wide: true}, {k: 'land', l: 'land'}, {k: 'water', l: 'water'}, {k: 'nh', l: 'kLive', list: true, calc: a => App.data.hives.filter(h => h.apiary === a.id && live(h)).length}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'hives', label: 'hive', tab: {l: 'tHives', icon: '🏠', sort: 'code', filterBy: 'status', newRec: () => ({status: 'ok', installed: App.today()})}, fields: [
      {k: 'code', l: 'code', req: true, list: true}, {k: 'apiary', l: 'apiary', t: 'select', opts: apOpts, req: true, list: true}, {k: 'type', l: 'htype', t: 'select', opts: HT, list: true},
      {k: 'installed', l: 'installed', t: 'date'}, {k: 'origin', l: 'origin', t: 'select', opts: ORIG}, {k: 'queen', l: 'queen', help: 'queenHelp'}, {k: 'status', l: 'status', t: 'select', opts: HS, list: true},
      {k: 'lv', l: 'lastV', list: true, calc: h => App.fdate(lastVisit(h)), cls: h => live(h) && (!lastVisit(h) || App.daysLeft(App.addDays(lastVisit(h), every())) < 0) ? 'bad' : ''}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'visits', label: 'visit', tab: {l: 'tVisits', title: 'tVisitsT', icon: '🔍', sort: 'date', dir: -1, filterBy: 'hive', newRec: () => ({date: App.today()})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'hive', l: 'hive', t: 'select', opts: hvOpts, req: true, list: true}, {k: 'strength', l: 'strength', t: 'select', opts: ['1', '2', '3', '4', '5'], list: true},
      {k: 'queenSeen', l: 'queenSeen', t: 'bool', list: true}, {k: 'brood', l: 'brood', t: 'bool', list: true}, {k: 'stores', l: 'stores', t: 'select', opts: [opt('low', 'Faibles', 'Low', 'Scarse'), opt('mid', 'Moyennes', 'Medium', 'Medie'), opt('high', 'Bonnes', 'Good', 'Buone')]},
      {k: 'temper', l: 'temper', t: 'select', opts: TEMP}, {k: 'pests', l: 'pests', list: true, help: 'pestsHelp'}, {k: 'action', l: 'action', list: true, wide: true}, {k: 'newStatus', l: 'newStatus', t: 'select', opts: HS, help: 'newStatusHelp'},
      {k: 'who', l: 'who'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'bharv', label: 'harvL', tab: {l: 'tHarv', title: 'tHarvT', icon: '🍯', sort: 'date', dir: -1, filterBy: 'product', newRec: () => ({date: App.today(), product: 'honey'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'lot', l: 'lot', list: true, help: 'lotHelp'}, {k: 'product', l: 'product', t: 'select', opts: PROD, req: true, list: true},
      {k: 'apiary', l: 'apiary', t: 'select', opts: apOpts, list: true}, {k: 'hive', l: 'hive', t: 'select', opts: hvOpts}, {k: 'kg', l: 'kg', t: 'num', req: true, list: true},
      {k: 'moist', l: 'moist', t: 'num', help: 'moistHelp', list: true, cls: r => +r.moist > 20 ? 'bad' : ''}, {k: 'dest', l: 'dest'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Apiculture', 'CAPROFIS Beekeeping', 'CAPROFIS Apicoltura'], tDashT: ['Ruchers et production', 'Apiaries and production', 'Apiari e produzione'], tAp: ['Ruchers', 'Apiaries', 'Apiari'], tHives: ['Ruches', 'Hives', 'Arnie'],
    tVisits: ['Visites', 'Inspections', 'Visite'], tVisitsT: ['Fiches de visite', 'Inspection sheets', 'Schede di visita'], tHarv: ['Récoltes', 'Harvests', 'Raccolti'], tHarvT: ['Récoltes et lots', 'Harvests and lots', 'Raccolti e lotti'],
    kAp: ['ruchers', 'apiaries', 'apiari'], kLive: ['ruches peuplées', 'occupied hives', 'arnie popolate'], kWeak: ['faibles ou orphelines', 'weak or queenless', 'deboli o orfane'], kHoney: ['kg de miel cette année', 'kg honey this year', 'kg di miele quest\'anno'], kPerHive: ['kg / ruche', 'kg / hive', 'kg / arnia'],
    toVisit: ['Ruches à visiter', 'Hives to inspect', 'Arnie da visitare'], allVisited: ['Toutes les ruches ont été visitées récemment.', 'All hives inspected recently.', 'Tutte le arnie visitate di recente.'], prodYear: ['Production de l\'année', 'Production this year', 'Produzione dell\'anno'], honeyAp: ['Miel par rucher', 'Honey by apiary', 'Miele per apiario'],
    visitDays: ['Intervalle entre visites (jours)', 'Days between inspections', 'Giorni tra le visite'], apiary: ['Rucher', 'Apiary', 'Apiario'], code: ['Code', 'Code', 'Codice'], name: ['Nom', 'Name', 'Nome'], place: ['Lieu', 'Place', 'Luogo'], gps: ['Coordonnées GPS', 'GPS coordinates', 'Coordinate GPS'],
    flora: ['Flore mellifère', 'Bee forage', 'Flora mellifera'], land: ['Terrain (propriétaire / accord)', 'Land (owner / agreement)', 'Terreno (proprietario / accordo)'], water: ['Point d\'eau', 'Water point', 'Punto d\'acqua'], note: ['Note', 'Note', 'Note'],
    hive: ['Ruche', 'Hive', 'Arnia'], htype: ['Type de ruche', 'Hive type', 'Tipo di arnia'], installed: ['Installée le', 'Installed on', 'Installata il'], origin: ['Origine de la colonie', 'Colony origin', 'Origine della colonia'], queen: ['Reine (année, marquage)', 'Queen (year, mark)', 'Regina (anno, marcatura)'], queenHelp: ['ex. 2027 bleue', 'e.g. 2027 blue', 'es. 2027 blu'],
    status: ['État', 'Status', 'Stato'], lastV: ['Dernière visite', 'Last inspection', 'Ultima visita'], visit: ['Visite', 'Inspection', 'Visita'], date: ['Date', 'Date', 'Data'], strength: ['Force (1–5)', 'Strength (1–5)', 'Forza (1–5)'], queenSeen: ['Reine ou œufs vus', 'Queen or eggs seen', 'Regina o uova viste'],
    brood: ['Couvain correct', 'Brood OK', 'Covata regolare'], stores: ['Réserves', 'Stores', 'Scorte'], temper: ['Comportement', 'Temper', 'Comportamento'], pests: ['Maladies / ravageurs', 'Diseases / pests', 'Malattie / parassiti'], pestsHelp: ['ex. varroa, fausse teigne, fourmis, petit coléoptère', 'e.g. varroa, wax moth, ants, small hive beetle', 'es. varroa, tarma della cera, formiche, piccolo coleottero'],
    action: ['Action faite / à faire', 'Action taken / to do', 'Azione fatta / da fare'], newStatus: ['Nouvel état de la ruche', 'New hive status', 'Nuovo stato dell\'arnia'], newStatusHelp: ['Met à jour la fiche de la ruche.', 'Updates the hive record.', 'Aggiorna la scheda dell\'arnia.'], who: ['Apiculteur', 'Beekeeper', 'Apicoltore'],
    harvL: ['Récolte', 'Harvest', 'Raccolto'], lot: ['N° de lot', 'Lot no.', 'N° lotto'], lotHelp: ['Vide = numéro automatique (MIEL-2027-001).', 'Empty = automatic number (MIEL-2027-001).', 'Vuoto = numero automatico (MIEL-2027-001).'], product: ['Produit', 'Product', 'Prodotto'], kg: ['Quantité (kg)', 'Quantity (kg)', 'Quantità (kg)'],
    moist: ['Humidité du miel (%)', 'Honey moisture (%)', 'Umidità del miele (%)'], moistHelp: ['Au-dessus de 20 % : risque de fermentation.', 'Above 20%: fermentation risk.', 'Sopra il 20 %: rischio di fermentazione.'], dest: ['Destination', 'Destination', 'Destinazione']
  }
});
}
