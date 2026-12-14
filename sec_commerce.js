/* CAPROFIS – E. Commerce, import-export et représentation (autonome) */
'use strict';
{
const DIR = [opt('exp', 'Export', 'Export', 'Export'), opt('imp', 'Import', 'Import', 'Import'), opt('loc', 'National', 'Domestic', 'Nazionale')];
const SST = [opt('quote', 'Offre / négociation', 'Offer / negotiation', 'Offerta / trattativa'), opt('conf', 'Confirmé', 'Confirmed', 'Confermato'), opt('prep', 'En préparation', 'Preparing', 'In preparazione'), opt('transit', 'En transit', 'In transit', 'In transito'),
  opt('customs', 'En douane', 'At customs', 'In dogana'), opt('deliv', 'Livré', 'Delivered', 'Consegnato'), opt('paid', 'Soldé', 'Paid', 'Saldato'), opt('cancel', 'Annulé', 'Cancelled', 'Annullato')];
const INC = ['EXW', 'FCA', 'FOB', 'CFR', 'CIF', 'CPT', 'CIP', 'DAP', 'DPU', 'DDP'].map(v => ({v, l: v}));
const MODE = [opt('sea', 'Maritime', 'Sea', 'Mare'), opt('air', 'Aérien', 'Air', 'Aereo'), opt('road', 'Route', 'Road', 'Strada'), opt('rail', 'Rail', 'Rail', 'Ferrovia')];
const CUR = ['XAF', 'EUR', 'USD'].map(v => ({v, l: v}));
const CT = [opt('rep', 'Représentation / agence', 'Representation / agency', 'Rappresentanza / agenzia'), opt('dist', 'Distribution', 'Distribution', 'Distribuzione'), opt('supply', 'Approvisionnement', 'Supply', 'Fornitura'), opt('other', 'Autre', 'Other', 'Altro')];
const DOCS = ['dInv', 'dPack', 'dOrig', 'dPhyto', 'dBl', 'dIns', 'dDecl'];
const done = s => DOCS.filter(d => s[d]).length;
const open = s => !['deliv', 'paid', 'cancel'].includes(s.status);

App.section({
  group: 'act', icon: '🚢', color: '#1f5f8b', id: 'commerce', code: 'COM', version: '1.0 – 2026-12-14', reg: true,
  title: {fr: 'E · Commerce & import-export', en: 'E · Trade & import-export', it: 'E · Commercio e import-export'}, desc: {fr: 'Expéditions, documents, contrats de représentation, prix du marché', en: 'Shipments, documents, representation contracts, market prices', it: 'Spedizioni, documenti, contratti di rappresentanza, prezzi di mercato'},
  dash: () => {
    const op = App.data.ships.filter(open);
    const eta = op.filter(s => s.eta).sort((a, b) => a.eta > b.eta ? 1 : -1).map(s => ({d: s.eta, t: `${s.ref} – ${s.goods || ''}`, s: `${App.lbl(DIR, s.dir)} · ${s.partner || ''} · ${App.t('docsL')} ${done(s)}/${DOCS.length}`, coll: 'ships', id: s.id, c: App.daysLeft(s.eta) < 0 ? 'bad' : ''}));
    const ce = App.data.contracts.filter(c => c.end && App.daysLeft(c.end) <= 60).map(c => ({d: c.end, t: `${c.partner || ''} – ${App.lbl(CT, c.type)}`, s: c.country || '', coll: 'contracts', id: c.id, c: App.daysLeft(c.end) < 0 ? 'bad' : 'soon'}));
    const last = {}; App.data.prices.forEach(p => { const k = `${p.product} · ${p.market}`; if (!last[k] || p.date > last[k].date) last[k] = p; });
    const pr = Object.values(last).sort((a, b) => (a.product || '').localeCompare(b.product || ''));
    return {k: [{v: op.length, l: 'kOpen', c: 'a'}, {v: op.filter(s => s.dir === 'exp').length, l: 'kExp'}, {v: op.filter(s => s.dir === 'imp').length, l: 'kImp'}, {v: App.data.contracts.filter(c => !c.end || App.daysLeft(c.end) >= 0).length, l: 'kCt'}],
      html: App.box('etaT', App.upList(eta, 'noShip')) + (ce.length ? App.box('ctEnd', App.upList(ce)) : '') +
        App.box('lastPr', pr.length ? `<div class="scroll"><table><thead><tr><th>${App.t('product')}</th><th>${App.t('market')}</th><th>${App.t('price')}</th><th>${App.t('date')}</th></tr></thead><tbody>${pr.map(p => `<tr><td>${App.esc(p.product)}</td><td>${App.esc(p.market || '')}</td><td class="n">${App.money(p.price)} / ${App.esc(p.unit || '')}</td><td>${App.fdate(p.date)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${App.t('empty')}</p>`)};
  },
  formOpts: {ships: {before: r => { if (!r.ref) r.ref = App.seq(App.data.ships, 'ref', (r.dir === 'imp' ? 'IMP-' : r.dir === 'loc' ? 'NAT-' : 'EXP-') + App.today().slice(0, 4) + '-'); return null; }}},
  collections: [
    {name: 'ships', label: 'ship', tab: {l: 'tShip', title: 'tShipT', icon: '🚢', sort: 'etd', dir: -1, filterBy: 'status', newRec: () => ({dir: 'exp', status: 'quote', currency: 'XAF', incoterm: 'FOB', mode: 'sea'})}, fields: [
      {k: 'ref', l: 'ref', list: true, help: 'autoCode'}, {k: 'dir', l: 'dir', t: 'select', opts: DIR, req: true, list: true}, {k: 'partner', l: 'partner', req: true, list: true}, {k: 'country', l: 'country', list: true},
      {k: 'goods', l: 'goods', list: true}, {k: 'hs', l: 'hs', help: 'hsHelp'}, {k: 'qty', l: 'qty', t: 'num'}, {k: 'unit', l: 'unit'}, {k: 'value', l: 'value', t: 'num', list: true}, {k: 'currency', l: 'currency', t: 'select', opts: CUR, list: true},
      {k: 'incoterm', l: 'incoterm', t: 'select', opts: INC, list: true}, {k: 'mode', l: 'mode', t: 'select', opts: MODE}, {k: 'carrier', l: 'carrier'}, {k: 'tracking', l: 'tracking'},
      {k: 'etd', l: 'etd', t: 'date', list: true}, {k: 'eta', l: 'eta', t: 'date', list: true}, {k: 'status', l: 'status', t: 'select', opts: SST, list: true},
      {k: 'docsC', l: 'docsL', list: true, calc: s => `${done(s)}/${DOCS.length}`, cls: s => open(s) && done(s) < DOCS.length ? 'bad' : ''},
      ...DOCS.map(d => ({k: d, l: d, t: 'bool'})), {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'contracts', label: 'contract', tab: {l: 'tCt', title: 'tCtT', icon: '🤝', sort: 'start', dir: -1, filterBy: 'type', newRec: () => ({type: 'rep'})}, fields: [
      {k: 'partner', l: 'partner', req: true, list: true}, {k: 'country', l: 'country', list: true}, {k: 'type', l: 'ctType', t: 'select', opts: CT, list: true}, {k: 'products', l: 'products', list: true},
      {k: 'territory', l: 'territory'}, {k: 'excl', l: 'excl', t: 'bool'}, {k: 'comm', l: 'comm', t: 'num', list: true}, {k: 'start', l: 'start', t: 'date', list: true}, {k: 'end', l: 'end', t: 'date', list: true},
      {k: 'contact', l: 'contact'}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'email', l: 'email', t: 'email'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'prices', label: 'priceL', tab: {l: 'tPr', title: 'tPrT', icon: '📈', sort: 'date', dir: -1, filterBy: 'product', newRec: () => ({date: App.today(), unit: 'kg'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'product', l: 'product', req: true, list: true}, {k: 'market', l: 'market', list: true, help: 'marketHelp'},
      {k: 'price', l: 'price', t: 'money', req: true, list: true}, {k: 'unit', l: 'unit', list: true}, {k: 'source', l: 'source'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Commerce', 'CAPROFIS Trade', 'CAPROFIS Commercio'], tDashT: ['Commerce et import-export', 'Trade and import-export', 'Commercio e import-export'],
    tShip: ['Expéditions', 'Shipments', 'Spedizioni'], tShipT: ['Expéditions et importations', 'Shipments and imports', 'Spedizioni e importazioni'], tCt: ['Contrats', 'Contracts', 'Contratti'], tCtT: ['Contrats de représentation et distribution', 'Representation and distribution contracts', 'Contratti di rappresentanza e distribuzione'],
    tPr: ['Prix', 'Prices', 'Prezzi'], tPrT: ['Relevé des prix du marché', 'Market price survey', 'Rilevazione prezzi di mercato'],
    kOpen: ['opérations en cours', 'open operations', 'operazioni in corso'], kExp: ['exports', 'exports', 'export'], kImp: ['imports', 'imports', 'import'], kCt: ['contrats actifs', 'active contracts', 'contratti attivi'],
    etaT: ['Arrivées prévues', 'Expected arrivals', 'Arrivi previsti'], noShip: ['Aucune expédition en cours.', 'No open shipment.', 'Nessuna spedizione in corso.'], ctEnd: ['Contrats à échéance (60 jours)', 'Contracts ending (60 days)', 'Contratti in scadenza (60 giorni)'], lastPr: ['Derniers prix relevés', 'Latest prices', 'Ultimi prezzi rilevati'],
    ship: ['Expédition', 'Shipment', 'Spedizione'], ref: ['Référence', 'Reference', 'Riferimento'], autoCode: ['Vide = référence automatique.', 'Empty = automatic reference.', 'Vuoto = riferimento automatico.'], dir: ['Sens', 'Direction', 'Direzione'], partner: ['Partenaire', 'Partner', 'Partner'], country: ['Pays', 'Country', 'Paese'],
    goods: ['Marchandise', 'Goods', 'Merce'], hs: ['Code SH (douane)', 'HS code (customs)', 'Codice SH (dogana)'], hsHelp: ['À vérifier avec le transitaire.', 'To be checked with the forwarder.', 'Da verificare con lo spedizioniere.'], qty: ['Quantité', 'Quantity', 'Quantità'], unit: ['Unité', 'Unit', 'Unità'],
    value: ['Valeur', 'Value', 'Valore'], currency: ['Devise', 'Currency', 'Valuta'], incoterm: ['Incoterm', 'Incoterm', 'Incoterm'], mode: ['Transport', 'Transport', 'Trasporto'], carrier: ['Transporteur / transitaire', 'Carrier / forwarder', 'Vettore / spedizioniere'], tracking: ['N° conteneur / suivi', 'Container / tracking no.', 'N° container / tracking'],
    etd: ['Départ (ETD)', 'Departure (ETD)', 'Partenza (ETD)'], eta: ['Arrivée (ETA)', 'Arrival (ETA)', 'Arrivo (ETA)'], status: ['Statut', 'Status', 'Stato'], docsL: ['Documents', 'Documents', 'Documenti'],
    dInv: ['Facture commerciale', 'Commercial invoice', 'Fattura commerciale'], dPack: ['Liste de colisage', 'Packing list', 'Packing list'], dOrig: ['Certificat d\'origine', 'Certificate of origin', 'Certificato di origine'], dPhyto: ['Certificat phytosanitaire / sanitaire', 'Phytosanitary / health certificate', 'Certificato fitosanitario / sanitario'],
    dBl: ['Connaissement / LTA / CMR', 'Bill of lading / AWB / CMR', 'Polizza di carico / AWB / CMR'], dIns: ['Assurance', 'Insurance', 'Assicurazione'], dDecl: ['Déclaration en douane', 'Customs declaration', 'Dichiarazione doganale'],
    project: ['Projet', 'Project', 'Progetto'], note: ['Note', 'Note', 'Note'], contract: ['Contrat', 'Contract', 'Contratto'], ctType: ['Type', 'Type', 'Tipo'], products: ['Produits', 'Products', 'Prodotti'], territory: ['Territoire', 'Territory', 'Territorio'], excl: ['Exclusivité', 'Exclusive', 'Esclusiva'],
    comm: ['Commission (%)', 'Commission (%)', 'Provvigione (%)'], start: ['Début', 'Start', 'Inizio'], end: ['Fin', 'End', 'Fine'], contact: ['Contact', 'Contact', 'Referente'], phone: ['Téléphone', 'Phone', 'Telefono'], email: ['E-mail', 'E-mail', 'E-mail'],
    priceL: ['Prix relevé', 'Price record', 'Prezzo rilevato'], date: ['Date', 'Date', 'Data'], product: ['Produit', 'Product', 'Prodotto'], market: ['Marché', 'Market', 'Mercato'], marketHelp: ['ex. marché de Bafoussam, Douala', 'e.g. Bafoussam market, Douala', 'es. mercato di Bafoussam, Douala'], price: ['Prix (FCFA)', 'Price (FCFA)', 'Prezzo (FCFA)'], source: ['Source', 'Source', 'Fonte']
  }
});
}
