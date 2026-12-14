/* CAPROFIS – G. Mécanisation agricole et prestations (autonome) */
'use strict';
{
const MT = [opt('tractor', 'Tracteur', 'Tractor', 'Trattore'), opt('tiller', 'Motoculteur', 'Power tiller', 'Motocoltivatore'), opt('impl', 'Outil attelé', 'Implement', 'Attrezzo'), opt('pump', 'Motopompe', 'Water pump', 'Motopompa'),
  opt('mill', 'Moulin / décortiqueuse', 'Mill / huller', 'Mulino / decorticatrice'), opt('sprayer', 'Pulvérisateur', 'Sprayer', 'Irroratrice'), opt('gen', 'Groupe électrogène', 'Generator', 'Generatore'), opt('other', 'Autre', 'Other', 'Altro')];
const MS = [opt('ok', 'En service', 'In service', 'In servizio'), opt('repair', 'En panne / réparation', 'Broken / in repair', 'Guasto / in riparazione'), opt('out', 'Hors service', 'Out of service', 'Fuori servizio')];
const JT = [opt('plough', 'Labour', 'Ploughing', 'Aratura'), opt('harrow', 'Hersage', 'Harrowing', 'Erpicatura'), opt('ridge', 'Billonnage', 'Ridging', 'Assolcatura'), opt('sow', 'Semis', 'Sowing', 'Semina'), opt('spray', 'Traitement', 'Spraying', 'Trattamento'),
  opt('thresh', 'Battage / égrenage', 'Threshing / shelling', 'Trebbiatura / sgranatura'), opt('mill', 'Mouture', 'Milling', 'Macinazione'), opt('haul', 'Transport', 'Haulage', 'Trasporto'), opt('rent', 'Location', 'Rental', 'Noleggio'), opt('other', 'Autre', 'Other', 'Altro')];
const UNIT = [opt('ha', 'ha', 'ha', 'ha'), opt('h', 'heure', 'hour', 'ora'), opt('day', 'jour', 'day', 'giorno'), opt('kg', 'kg', 'kg', 'kg'), opt('bag', 'sac', 'bag', 'sacco'), opt('trip', 'voyage', 'trip', 'viaggio')];
const MK = [opt('serv', 'Entretien périodique', 'Scheduled service', 'Manutenzione periodica'), opt('repair', 'Réparation', 'Repair', 'Riparazione'), opt('tyre', 'Pneus', 'Tyres', 'Pneumatici'), opt('parts', 'Pièces', 'Parts', 'Ricambi'), opt('other', 'Autre', 'Other', 'Altro')];
const mOpts = () => App.data.machines.map(m => ({v: m.id, l: `${m.code} – ${m.name || ''}`}));
const amt = j => (+j.qty || 0) * (+j.rate || 0);
const hrs = m => Math.max(+m.hours || 0, ...App.data.jobs.filter(j => j.machine === m.id).map(j => +j.hEnd || 0), ...App.data.maint.filter(x => x.machine === m.id).map(x => +x.hours || 0));
const lastServ = m => App.data.maint.filter(x => x.machine === m.id && x.type === 'serv').sort((a, b) => (+b.hours || 0) - (+a.hours || 0))[0];
const nextServ = m => { const l = lastServ(m); return +m.every ? (l ? +l.hours || 0 : 0) + (+m.every) : null; };
const left = m => nextServ(m) == null ? null : nextServ(m) - hrs(m);

App.section({
  group: 'act', icon: '🚜', color: '#b5651d', id: 'meca', code: 'MEC', version: '1.0 – 2026-12-14', reg: false,
  title: {fr: 'G · Mécanisation', en: 'G · Mechanisation', it: 'G · Meccanizzazione'}, desc: {fr: 'Machines, prestations aux tiers, compteurs d\'heures, entretien', en: 'Machines, contract services, hour meters, maintenance', it: 'Macchine, servizi conto terzi, contaore, manutenzione'},
  dash: () => {
    const y = App.today().slice(0, 4), jy = App.data.jobs.filter(j => App.inYear(j.date, y));
    const unpaid = App.data.jobs.filter(j => !j.paid && amt(j) > 0);
    const serv = App.data.machines.filter(m => left(m) != null && left(m) <= 25).map(m => ({d: '', t: `${m.code} – ${m.name || ''}`, s: `${App.t('servAt')} ${App.num(nextServ(m), 0)} h · ${App.t('now')} ${App.num(hrs(m), 0)} h`, coll: 'machines', id: m.id, c: left(m) < 0 ? 'bad' : 'soon'}));
    const byM = App.data.machines.map(m => [m.code, App.sum(jy.filter(j => j.machine === m.id), amt) - App.sum(App.data.maint.filter(x => x.machine === m.id && App.inYear(x.date, y)), x => x.cost)]);
    return {k: [{v: App.money(App.sum(jy, amt)), l: 'kRev', c: 'a'}, {v: App.num(App.sum(jy.filter(j => j.unit === 'ha'), j => j.qty)), l: 'kHa'}, {v: App.money(App.sum(unpaid, amt)), l: 'kUnpaid', c: unpaid.length ? 'bad' : ''}, {v: App.data.machines.filter(m => m.status === 'repair').length, l: 'kBroken'}],
      html: App.box('servT', App.upList(serv, 'noServ')) + App.box('unpaidT', App.upList(unpaid.map(j => ({d: j.date, t: `${j.client || ''} – ${App.money(amt(j))}`, s: `${App.lbl(JT, j.type)} · ${App.num(j.qty)} ${App.lbl(UNIT, j.unit)}`, coll: 'jobs', id: j.id, c: App.daysLeft(j.date) < -30 ? 'bad' : ''})), 'noUnpaid')) +
        App.box('resM', App.bars(byM, App.money))};
  },
  collections: [
    {name: 'machines', label: 'machine', tab: {l: 'tMac', title: 'tMacT', icon: '🚜', sort: 'code', filterBy: 'type', newRec: () => ({status: 'ok'})}, fields: [
      {k: 'code', l: 'code', req: true, list: true}, {k: 'name', l: 'name', list: true}, {k: 'type', l: 'mType', t: 'select', opts: MT, list: true}, {k: 'brand', l: 'brand'}, {k: 'serial', l: 'serial'}, {k: 'year', l: 'year', t: 'num'},
      {k: 'value', l: 'value', t: 'money'}, {k: 'hours', l: 'hours', t: 'num', help: 'hoursHelp'}, {k: 'every', l: 'every', t: 'num', help: 'everyHelp'},
      {k: 'hC', l: 'hC', list: true, calc: m => App.num(hrs(m), 0)}, {k: 'nextC', l: 'nextC', list: true, calc: m => nextServ(m) == null ? '' : App.num(nextServ(m), 0), cls: m => left(m) != null && left(m) < 0 ? 'bad' : ''},
      {k: 'status', l: 'status', t: 'select', opts: MS, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'jobs', label: 'job', tab: {l: 'tJob', title: 'tJobT', icon: '🧾', sort: 'date', dir: -1, filterBy: 'machine', newRec: () => ({date: App.today(), unit: 'ha'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'client', l: 'client', req: true, list: true}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'place', l: 'place'},
      {k: 'machine', l: 'machine', t: 'select', opts: mOpts, list: true}, {k: 'type', l: 'jType', t: 'select', opts: JT, list: true}, {k: 'qty', l: 'qty', t: 'num', req: true, list: true}, {k: 'unit', l: 'unit', t: 'select', opts: UNIT, list: true},
      {k: 'rate', l: 'rate', t: 'money'}, {k: 'amt', l: 'amount', t: 'money', list: true, calc: amt}, {k: 'paid', l: 'paid', t: 'bool', list: true}, {k: 'hStart', l: 'hStart', t: 'num'}, {k: 'hEnd', l: 'hEnd', t: 'num'},
      {k: 'fuel', l: 'fuel', t: 'num'}, {k: 'operator', l: 'operator'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'maint', label: 'maintL', tab: {l: 'tMnt', title: 'tMntT', icon: '🔧', sort: 'date', dir: -1, filterBy: 'machine', newRec: () => ({date: App.today(), type: 'serv'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'machine', l: 'machine', t: 'select', opts: mOpts, req: true, list: true}, {k: 'hours', l: 'hAt', t: 'num', list: true},
      {k: 'type', l: 'mkType', t: 'select', opts: MK, list: true}, {k: 'work', l: 'work', list: true}, {k: 'cost', l: 'cost', t: 'money', list: true}, {k: 'garage', l: 'garage'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Mécanisation', 'CAPROFIS Machinery', 'CAPROFIS Meccanizzazione'], tDashT: ['Mécanisation et prestations', 'Mechanisation and services', 'Meccanizzazione e servizi'],
    tMac: ['Machines', 'Machines', 'Macchine'], tMacT: ['Parc de machines', 'Machine fleet', 'Parco macchine'], tJob: ['Prestations', 'Services', 'Servizi'], tJobT: ['Prestations et locations', 'Services and rentals', 'Servizi e noleggi'], tMnt: ['Entretien', 'Maintenance', 'Manutenzione'], tMntT: ['Entretien et réparations', 'Maintenance and repairs', 'Manutenzione e riparazioni'],
    kRev: ['prestations (année)', 'services (year)', 'servizi (anno)'], kHa: ['ha travaillés (année)', 'ha worked (year)', 'ha lavorati (anno)'], kUnpaid: ['à encaisser', 'to collect', 'da incassare'], kBroken: ['machines en panne', 'machines down', 'macchine guaste'],
    servT: ['Entretiens à prévoir (≤ 25 h)', 'Service due (≤ 25 h)', 'Tagliandi da fare (≤ 25 h)'], noServ: ['Aucun entretien proche.', 'No service due soon.', 'Nessun tagliando vicino.'], servAt: ['entretien à', 'service at', 'tagliando a'], now: ['actuel', 'now', 'attuale'],
    unpaidT: ['Prestations non payées', 'Unpaid services', 'Servizi non pagati'], noUnpaid: ['Tout est encaissé.', 'All collected.', 'Tutto incassato.'], resM: ['Résultat par machine (année)', 'Result by machine (year)', 'Risultato per macchina (anno)'],
    machine: ['Machine', 'Machine', 'Macchina'], code: ['Code', 'Code', 'Codice'], name: ['Désignation', 'Description', 'Descrizione'], mType: ['Type', 'Type', 'Tipo'], brand: ['Marque / modèle', 'Make / model', 'Marca / modello'], serial: ['N° de série', 'Serial no.', 'N° di serie'], year: ['Année', 'Year', 'Anno'],
    value: ['Valeur d\'achat (FCFA)', 'Purchase value (FCFA)', 'Valore d\'acquisto (FCFA)'], hours: ['Compteur initial (h)', 'Initial hour meter (h)', 'Contaore iniziale (h)'], hoursHelp: ['Ensuite mis à jour par les prestations et l\'entretien.', 'Then updated from services and maintenance.', 'Poi aggiornato da servizi e manutenzione.'],
    every: ['Entretien toutes les (h)', 'Service every (h)', 'Tagliando ogni (h)'], everyHelp: ['Selon le manuel, ex. 250.', 'Per the manual, e.g. 250.', 'Secondo il manuale, es. 250.'], hC: ['Heures', 'Hours', 'Ore'], nextC: ['Prochain entretien (h)', 'Next service (h)', 'Prossimo tagliando (h)'], status: ['État', 'Condition', 'Stato'], note: ['Note', 'Note', 'Note'],
    job: ['Prestation', 'Service', 'Servizio'], date: ['Date', 'Date', 'Data'], client: ['Client', 'Client', 'Cliente'], phone: ['Téléphone', 'Phone', 'Telefono'], place: ['Lieu', 'Place', 'Luogo'], jType: ['Travail', 'Work', 'Lavoro'], qty: ['Quantité', 'Quantity', 'Quantità'], unit: ['Unité', 'Unit', 'Unità'],
    rate: ['Tarif / unité (FCFA)', 'Rate / unit (FCFA)', 'Tariffa / unità (FCFA)'], amount: ['Montant', 'Amount', 'Importo'], paid: ['Payé', 'Paid', 'Pagato'], hStart: ['Compteur début (h)', 'Meter start (h)', 'Contaore inizio (h)'], hEnd: ['Compteur fin (h)', 'Meter end (h)', 'Contaore fine (h)'], fuel: ['Carburant (L)', 'Fuel (L)', 'Carburante (L)'], operator: ['Conducteur', 'Operator', 'Operatore'],
    maintL: ['Entretien', 'Maintenance', 'Manutenzione'], hAt: ['Compteur (h)', 'Hour meter (h)', 'Contaore (h)'], mkType: ['Type', 'Type', 'Tipo'], work: ['Travaux', 'Work done', 'Lavori'], cost: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'], garage: ['Garage / mécanicien', 'Garage / mechanic', 'Officina / meccanico']
  }
});
}
