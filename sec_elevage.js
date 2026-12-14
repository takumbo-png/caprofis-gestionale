/* CAPROFIS – C. Production animale (autonome) */
'use strict';
{
const SP = [opt('broil', 'Poulets de chair', 'Broilers', 'Polli da carne'), opt('layer', 'Poules pondeuses', 'Laying hens', 'Galline ovaiole'), opt('local', 'Poulets locaux', 'Local chickens', 'Polli locali'), opt('pig', 'Porcs', 'Pigs', 'Suini'),
  opt('goat', 'Chèvres', 'Goats', 'Capre'), opt('sheep', 'Moutons', 'Sheep', 'Pecore'), opt('rabbit', 'Lapins', 'Rabbits', 'Conigli'), opt('fish', 'Poissons', 'Fish', 'Pesci'), opt('cattle', 'Bovins', 'Cattle', 'Bovini'), opt('other', 'Autre', 'Other', 'Altro')];
const LS = [opt('on', 'En cours', 'Active', 'In corso'), opt('closed', 'Clôturé', 'Closed', 'Chiuso')];
const HA = [opt('vac', 'Vaccination', 'Vaccination', 'Vaccinazione'), opt('treat', 'Traitement', 'Treatment', 'Trattamento'), opt('worm', 'Déparasitage', 'Deworming', 'Sverminazione'), opt('vit', 'Vitamines', 'Vitamins', 'Vitamine'), opt('vet', 'Visite vétérinaire', 'Vet visit', 'Visita veterinaria'), opt('dis', 'Désinfection', 'Disinfection', 'Disinfezione')];
const EX = [opt('sale', 'Vente', 'Sale', 'Vendita'), opt('slaug', 'Abattage', 'Slaughter', 'Macellazione'), opt('self', 'Consommation interne', 'Own use', 'Autoconsumo'), opt('trans', 'Transfert', 'Transfer', 'Trasferimento')];
const lotOpts = () => App.data.lots.map(l => ({v: l.id, l: `${l.code} – ${App.lbl(SP, l.species)}`}));
const dead = l => App.sum(App.data.daily.filter(d => d.lot === l.id), d => d.deaths);
const out = l => App.sum(App.data.exits.filter(e => e.lot === l.id), e => e.count);
const head = l => (+l.count || 0) - dead(l) - out(l);
const mort = l => +l.count ? dead(l) / l.count : 0;
const feed = l => App.sum(App.data.daily.filter(d => d.lot === l.id), d => d.feed);
const sold = l => App.sum(App.data.exits.filter(e => e.lot === l.id), e => (+e.count || 0) * (+e.price || 0) + 0) + App.sum(App.data.exits.filter(e => e.lot === l.id && e.total), e => +e.total - (+e.count || 0) * (+e.price || 0));
const ageD = l => l.start ? -App.daysLeft(l.start) + (+l.ageIn || 0) : '';
const lay = l => { const d = App.data.daily.filter(x => x.lot === l.id && x.eggs).sort((a, b) => a.date > b.date ? -1 : 1)[0]; return d && head(l) ? d.eggs / head(l) : null; };

App.section({
  group: 'act', icon: '🐓', color: '#8a4b2a', id: 'elevage', code: 'ELE', version: '1.0 – 2026-12-14', reg: true,
  title: {fr: 'C · Production animale', en: 'C · Livestock', it: 'C · Produzione animale'}, desc: {fr: 'Bandes, registre journalier, santé, ventes', en: 'Batches, daily log, health, sales', it: 'Lotti, registro giornaliero, sanità, vendite'},
  dash: () => {
    const on = App.data.lots.filter(l => l.status !== 'closed');
    const due = App.data.health.filter(h => h.next && App.daysLeft(h.next) <= 7 && !App.data.health.some(x => x.lot === h.lot && x.product === h.product && x.date >= h.next)).sort((a, b) => a.next > b.next ? 1 : -1)
      .map(h => ({d: h.next, t: `${App.lbl(HA, h.act)} – ${h.product || ''}`, s: (App.get('lots', h.lot) || {}).code || '', coll: 'health', id: h.id, c: App.daysLeft(h.next) < 0 ? 'bad' : 'soon'}));
    const wd = App.data.health.filter(h => +h.withdrawal && App.daysLeft(App.addDays(h.date, h.withdrawal)) >= 0).map(h => ({d: App.addDays(h.date, h.withdrawal), t: `${App.t('noSale')} – ${(App.get('lots', h.lot) || {}).code || ''}`, s: h.product || '', coll: 'health', id: h.id, c: 'bad'}));
    return {k: [{v: on.length, l: 'kLots'}, {v: App.num(App.sum(on, head), 0), l: 'kHead', c: 'a'}, {v: App.num(App.sum(App.data.daily.filter(d => d.date === App.today()), d => d.deaths), 0), l: 'kDeadToday'}, {v: due.length, l: 'kDue', c: due.length ? 'bad' : ''}],
      html: (wd.length ? App.box('wdT', App.upList(wd)) : '') + App.box('healthDue', App.upList(due, 'noDue')) +
        App.box('lotsT', on.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${App.t('lot')}</th><th>${App.t('head')}</th><th>${App.t('age')}</th><th>${App.t('mortL')}</th><th>${App.t('feedL')}</th><th>${App.t('layL')}</th></tr></thead><tbody>${on.map(l => `<tr><td data-l="${App.t('lot')}"><b>${App.esc(l.code)}</b> ${App.esc(App.lbl(SP, l.species))}</td><td class="n" data-l="${App.t('head')}">${App.num(head(l), 0)}</td><td class="n" data-l="${App.t('age')}">${ageD(l)}</td><td class="n ${mort(l) > 0.05 ? 'bad' : ''}" data-l="${App.t('mortL')}">${App.num(mort(l) * 100, 1)} %</td><td class="n" data-l="${App.t('feedL')}">${App.num(feed(l), 0)}</td><td class="n" data-l="${App.t('layL')}">${lay(l) != null ? App.num(lay(l) * 100, 0) + ' %' : ''}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${App.t('empty')}</p>`)};
  },
  formOpts: {lots: {before: r => { if (!r.code) r.code = App.seq(App.data.lots, 'code', 'B' + (r.start || App.today()).slice(2, 4) + '-'); return null; }}},
  collections: [
    {name: 'lots', label: 'lot', tab: {l: 'tLots', title: 'tLotsT', icon: '🐓', sort: 'start', dir: -1, filterBy: 'status', newRec: () => ({status: 'on', start: App.today()})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'species', l: 'species', t: 'select', opts: SP, req: true, list: true}, {k: 'breed', l: 'breed'}, {k: 'building', l: 'building', list: true},
      {k: 'start', l: 'start', t: 'date', req: true, list: true}, {k: 'ageIn', l: 'ageIn', t: 'num'}, {k: 'count', l: 'count', t: 'num', req: true, list: true}, {k: 'supplier', l: 'supplier'}, {k: 'cost', l: 'costIn', t: 'money'},
      {k: 'headC', l: 'head', list: true, calc: l => App.num(head(l), 0)}, {k: 'status', l: 'status', t: 'select', opts: LS, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'daily', label: 'dayL', tab: {l: 'tDaily', title: 'tDailyT', icon: '📒', sort: 'date', dir: -1, filterBy: 'lot', newRec: () => ({date: App.today(), lot: (App.data.lots.find(l => l.status !== 'closed') || {}).id})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'lot', l: 'lot', t: 'select', opts: lotOpts, req: true, list: true}, {k: 'deaths', l: 'deaths', t: 'num', list: true, cls: r => +r.deaths ? 'bad' : ''},
      {k: 'feed', l: 'feedL', t: 'num', list: true}, {k: 'water', l: 'waterL', t: 'num'}, {k: 'eggs', l: 'eggs', t: 'num', list: true}, {k: 'weight', l: 'weight', t: 'num', list: true, help: 'weightHelp'},
      {k: 'temp', l: 'temp', t: 'num'}, {k: 'obs', l: 'obs', list: true, wide: true}, {k: 'who', l: 'who'}]},
    {name: 'health', label: 'healthL', tab: {l: 'tHealth', title: 'tHealthT', icon: '💉', sort: 'date', dir: -1, filterBy: 'act', newRec: () => ({date: App.today(), act: 'vac'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'lot', l: 'lot', t: 'select', opts: lotOpts, req: true, list: true}, {k: 'act', l: 'act', t: 'select', opts: HA, req: true, list: true},
      {k: 'product', l: 'product', list: true}, {k: 'dose', l: 'dose'}, {k: 'route', l: 'route', help: 'routeHelp'}, {k: 'vet', l: 'vet'}, {k: 'withdrawal', l: 'withdrawal', t: 'num', help: 'withdrawalHelp'},
      {k: 'next', l: 'next', t: 'date', list: true}, {k: 'cost', l: 'costL', t: 'money'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'exits', label: 'exitL', tab: {l: 'tExits', title: 'tExitsT', icon: '🚛', sort: 'date', dir: -1, filterBy: 'type', newRec: () => ({date: App.today(), type: 'sale'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'lot', l: 'lot', t: 'select', opts: lotOpts, req: true, list: true}, {k: 'type', l: 'exType', t: 'select', opts: EX, req: true, list: true},
      {k: 'count', l: 'count', t: 'num', req: true, list: true}, {k: 'kg', l: 'kgLive', t: 'num', list: true}, {k: 'price', l: 'priceHead', t: 'money', list: true},
      {k: 'tot', l: 'total', t: 'money', list: true, calc: e => (+e.count || 0) * (+e.price || 0)}, {k: 'buyer', l: 'buyer', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Élevage', 'CAPROFIS Livestock', 'CAPROFIS Allevamento'], tDashT: ['Élevage', 'Livestock', 'Allevamento'], tLots: ['Bandes', 'Batches', 'Lotti'], tLotsT: ['Bandes et lots d\'animaux', 'Animal batches', 'Lotti di animali'],
    tDaily: ['Journal', 'Daily log', 'Registro'], tDailyT: ['Registre journalier d\'élevage', 'Daily livestock log', 'Registro giornaliero d\'allevamento'], tHealth: ['Santé', 'Health', 'Sanità'], tHealthT: ['Registre sanitaire', 'Health register', 'Registro sanitario'], tExits: ['Sorties', 'Exits', 'Uscite'], tExitsT: ['Ventes et sorties', 'Sales and exits', 'Vendite e uscite'],
    kLots: ['bandes en cours', 'active batches', 'lotti in corso'], kHead: ['animaux présents', 'animals on hand', 'capi presenti'], kDeadToday: ['morts aujourd\'hui', 'deaths today', 'morti oggi'], kDue: ['soins à faire ≤ 7 j', 'care due ≤ 7 d', 'interventi ≤ 7 gg'],
    wdT: ['Délais d\'attente en cours (pas de vente ni d\'œufs commercialisés)', 'Withdrawal periods running (no sale)', 'Tempi di sospensione in corso (niente vendita)'], noSale: ['Pas de vente avant', 'No sale before', 'Niente vendita prima del'],
    healthDue: ['Vaccins et soins à venir', 'Upcoming vaccines and care', 'Vaccini e cure in arrivo'], noDue: ['Rien à faire cette semaine.', 'Nothing due this week.', 'Niente in scadenza questa settimana.'], lotsT: ['Bandes en cours', 'Active batches', 'Lotti in corso'],
    lot: ['Bande', 'Batch', 'Lotto'], code: ['Code', 'Code', 'Codice'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], species: ['Espèce', 'Species', 'Specie'], breed: ['Race / souche', 'Breed / strain', 'Razza / ceppo'], building: ['Bâtiment / enclos', 'House / pen', 'Capannone / recinto'],
    start: ['Date d\'arrivée', 'Arrival date', 'Data di arrivo'], ageIn: ['Âge à l\'arrivée (jours)', 'Age on arrival (days)', 'Età all\'arrivo (giorni)'], count: ['Nombre', 'Number', 'Numero'], supplier: ['Fournisseur', 'Supplier', 'Fornitore'], costIn: ['Coût d\'achat (FCFA)', 'Purchase cost (FCFA)', 'Costo d\'acquisto (FCFA)'],
    head: ['Présents', 'On hand', 'Presenti'], status: ['Statut', 'Status', 'Stato'], project: ['Projet', 'Project', 'Progetto'], note: ['Note', 'Note', 'Note'], age: ['Âge (j)', 'Age (d)', 'Età (gg)'], mortL: ['Mortalité', 'Mortality', 'Mortalità'], feedL: ['Aliment (kg)', 'Feed (kg)', 'Mangime (kg)'], layL: ['Ponte', 'Laying rate', 'Ovodeposizione'],
    dayL: ['Journée', 'Day', 'Giornata'], date: ['Date', 'Date', 'Data'], deaths: ['Morts', 'Deaths', 'Morti'], waterL: ['Eau (litres)', 'Water (litres)', 'Acqua (litri)'], eggs: ['Œufs', 'Eggs', 'Uova'], weight: ['Poids moyen (kg)', 'Average weight (kg)', 'Peso medio (kg)'], weightHelp: ['Pesée d\'un échantillon.', 'Weigh a sample.', 'Pesare un campione.'],
    temp: ['Température (°C)', 'Temperature (°C)', 'Temperatura (°C)'], obs: ['Observations', 'Observations', 'Osservazioni'], who: ['Par', 'By', 'Da'],
    healthL: ['Soin', 'Care', 'Intervento'], act: ['Acte', 'Action', 'Intervento'], product: ['Produit / vaccin', 'Product / vaccine', 'Prodotto / vaccino'], dose: ['Dose', 'Dose', 'Dose'], route: ['Voie', 'Route', 'Via'], routeHelp: ['ex. eau de boisson, injection, oculaire', 'e.g. drinking water, injection, eye drop', 'es. acqua da bere, iniezione, oculare'],
    vet: ['Vétérinaire', 'Vet', 'Veterinario'], withdrawal: ['Délai d\'attente (jours)', 'Withdrawal period (days)', 'Tempo di sospensione (giorni)'], withdrawalHelp: ['Sur la notice du produit.', 'On the product leaflet.', 'Sul foglietto del prodotto.'], next: ['Rappel prévu le', 'Next due', 'Richiamo previsto il'], costL: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'],
    exitL: ['Sortie', 'Exit', 'Uscita'], exType: ['Type', 'Type', 'Tipo'], kgLive: ['Poids total (kg)', 'Total weight (kg)', 'Peso totale (kg)'], priceHead: ['Prix par tête (FCFA)', 'Price per head (FCFA)', 'Prezzo per capo (FCFA)'], total: ['Total', 'Total', 'Totale'], buyer: ['Acheteur', 'Buyer', 'Acquirente']
  }
});
}
