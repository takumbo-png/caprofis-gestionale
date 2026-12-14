/* CAPROFIS – Section Achats & magasin (autonome) */
'use strict';
{
const PST = [opt('draft', 'Brouillon', 'Draft', 'Bozza'), opt('sent', 'Commandé', 'Ordered', 'Ordinato'), opt('part', 'Reçu en partie', 'Partly received', 'Ricevuto in parte'),
  opt('recv', 'Reçu', 'Received', 'Ricevuto'), opt('cancel', 'Annulé', 'Cancelled', 'Annullato')];
const PAY = [opt('cash', 'Espèces', 'Cash', 'Contanti'), opt('momo', 'Mobile Money', 'Mobile Money', 'Mobile Money'), opt('vir', 'Virement', 'Transfer', 'Bonifico'), opt('chq', 'Chèque', 'Cheque', 'Assegno')];
const MT = [opt('in', 'Entrée', 'In', 'Carico'), opt('out', 'Sortie', 'Out', 'Scarico'), opt('adj', 'Inventaire (correction ±)', 'Stock count (± correction)', 'Inventario (rettifica ±)')];
const SK = [opt('goods', 'Marchandises', 'Goods', 'Merci'), opt('input', 'Intrants agricoles', 'Farm inputs', 'Input agricoli'), opt('parts', 'Pièces / outillage', 'Spare parts / tools', 'Ricambi / attrezzi'), opt('fuel', 'Carburant', 'Fuel', 'Carburante'), opt('svc', 'Services', 'Services', 'Servizi'), opt('other', 'Autre', 'Other', 'Altro')];
const supOpts = () => App.data.suppliers.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(s => ({v: s.id, l: s.name}));
const itemOpts = () => App.data.items.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(i => ({v: i.id, l: `${i.name}${i.unit ? ' (' + i.unit + ')' : ''}`}));
const sname = o => (App.get('suppliers', o.sup) || {}).name || o.supName || '';
const tot = o => App.sum(o.lines || [], l => l.qty * l.price);
const paid = o => App.sum(App.data.spays.filter(p => p.po === o.id), p => p.amount);
const due = o => o.status === 'cancel' || o.status === 'draft' ? 0 : Math.max(0, tot(o) - paid(o));
const stock = it => App.sum(App.data.moves.filter(m => m.item === it.id), m => m.type === 'out' ? -(+m.qty || 0) : +m.qty || 0);
const low = it => it.min !== '' && it.min != null && stock(it) <= +it.min;
const late = o => (o.status === 'sent' || o.status === 'part') && o.expected && App.daysLeft(o.expected) < 0;

function poForm(o) {
  o = o ? JSON.parse(JSON.stringify(o)) : {date: App.today(), status: 'draft', lines: [{desc: '', qty: 1, price: ''}]};
  const L = App.linesHtml(o.lines.length ? o.lines : [{desc: '', qty: 1, price: ''}], App.data.items.map(i => i.name));
  App.modal(`<form class="frm"><h2>${App.esc(o.num || App.t('newPo'))}</h2><div class="grid">
    ${App.fieldInput({k: 'date', l: 'date', t: 'date', req: true}, o.date)}${App.fieldInput({k: 'sup', l: 'supplier', t: 'select', opts: supOpts}, o.sup)}
    ${App.fieldInput({k: 'supName', l: 'supFree'}, o.supName)}${App.fieldInput({k: 'project', l: 'project', t: 'select', opts: PROJECTS}, o.project)}
    ${App.fieldInput({k: 'expected', l: 'expected', t: 'date'}, o.expected)}${App.fieldInput({k: 'status', l: 'status', t: 'select', opts: PST}, o.status)}
    ${App.fieldInput({k: 'invRef', l: 'invRef'}, o.invRef)}${App.fieldInput({k: 'by', l: 'by'}, o.by)}</div>
    <h3 style="margin-top:16px">${App.t('lines')}</h3>${L.html}${App.fieldInput({k: 'note', l: 'note', t: 'textarea', wide: true}, o.note)}<p class="totbig" id="tt"></p>
    <div class="row end wrap">${o.id ? `<button type="button" class="danger left" data-del>${App.t('del')}</button>` : ''}<button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form'); let read;
    const upd = () => { o.lines = read(); s.querySelector('#tt').textContent = App.t('total') + ' ' + App.money(tot(o)); };
    read = App.linesBind(s, L.one, n => { const i = App.data.items.find(x => x.name === n); return i ? i.cost : null; }, upd);
    fm.oninput = upd; upd();
    s.querySelector('[data-x]').onclick = App.closeModal;
    const del = s.querySelector('[data-del]'); if (del) del.onclick = async () => { if (await App.ask(App.t('confirmDel'))) { await App.remove('pos', o.id); App.closeModal(); App.render(); } };
    fm.onsubmit = async e => { e.preventDefault(); o.lines = read(); if (!o.lines.length) { App.toast(App.t('needLine')); return; }
      for (const k of ['date', 'sup', 'supName', 'project', 'expected', 'status', 'invRef', 'by', 'note']) o[k] = fm.elements[k].value.trim();
      if (!o.num) o.num = App.seq(App.data.pos, 'num', `BC-${o.date.slice(0, 4)}-`);
      await App.upsert('pos', o); App.closeModal(); App.toast(App.t('saved')); App.render(); };
  });
}
function poView(id) {
  const o = App.get('pos', id); if (!o) return;
  App.modal(`<h2>${App.t('po')} ${App.esc(o.num)}</h2><p class="muted">${App.fdate(o.date)} · ${App.esc(sname(o))} · ${App.esc(App.tl((PST.find(x => x.v === o.status) || {}).l))}</p>
    <table><tbody>${(o.lines || []).map(l => `<tr><td>${App.esc(l.desc)}</td><td class="n">${App.num(l.qty)} × ${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('')}</tbody></table>
    <p class="totbig">${App.money(tot(o))}</p><p class="lr"><span>${App.t('paidL')}</span><b>${App.money(paid(o))}</b></p><p class="lr"><span>${App.t('dueL')}</span><b class="${due(o) ? 'neg' : ''}">${App.money(due(o))}</b></p>
    <div class="row wrap">${o.status === 'sent' || o.status === 'part' || o.status === 'draft' ? `<button class="pri" data-a="recv">📦 ${App.t('receive')}</button>` : ''}${due(o) ? `<button class="pri" data-a="pay">${App.t('addPay')}</button>` : ''}
    <button class="ghost" data-a="print">🖨 ${App.t('printPdf')}</button>${o.sup && (App.get('suppliers', o.sup) || {}).phone ? `<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(App.wa(waText(o), App.get('suppliers', o.sup).phone))}">WhatsApp</a>` : ''}
    <button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'x') App.closeModal(); else if (a === 'edit') poForm(o);
      else if (a === 'pay') App.form('spays', {po: o.id, date: App.today(), amount: due(o), method: 'cash'});
      else if (a === 'print') App.print(`<div class="pdoc"><div class="hd"><div><b>${App.esc(App.S('company'))}</b></div><div><h2>${App.t('po')}</h2>N° ${App.esc(o.num)}<br>${App.fdate(o.date)}</div></div><p><b>${App.t('supplier')}</b><br>${App.esc(sname(o))}</p>
        <table><thead><tr><th>${App.t('item')}</th><th>${App.t('qty')}</th><th>${App.t('price')}</th><th>${App.t('total')}</th></tr></thead><tbody>${(o.lines || []).map(l => `<tr><td>${App.esc(l.desc)}</td><td class="n">${App.num(l.qty)}</td><td class="n">${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('')}
        <tr><td colspan="3"><b>${App.t('total')}</b></td><td class="n"><b>${App.money(tot(o))}</b></td></tr></tbody></table>${o.expected ? `<p>${App.t('expected')}: ${App.fdate(o.expected)}</p>` : ''}</div>`);
      else if (a === 'recv') { let n = 0;
        for (const l of o.lines || []) { const it = App.data.items.find(i => i.name === l.desc); if (it && l.qty) { await App.upsert('moves', {date: App.today(), item: it.id, type: 'in', qty: l.qty, ref: o.num}); n++; } }
        o.status = 'recv'; o.recvDate = App.today(); await App.upsert('pos', o); App.closeModal(); App.toast(App.t('received') + ' ' + n); App.render(); }
    });
  });
}
const waText = o => `${App.S('company')} – ${App.t('po')} ${o.num}\n` + (o.lines || []).map(l => `• ${l.desc} × ${l.qty}`).join('\n') + (o.expected ? `\n${App.t('expected')}: ${App.fdate(o.expected)}` : '');

function vDash() {
  const y = App.today().slice(0, 4), m = App.today().slice(0, 7);
  const act = App.data.pos.filter(o => o.status !== 'cancel' && o.status !== 'draft');
  const lw = App.data.items.filter(low), open = act.filter(o => o.status === 'sent' || o.status === 'part');
  return {html: App.kpis([{v: App.money(App.sum(act.filter(o => (o.date || '').startsWith(m)), tot)), l: 'kBuyM', c: 'a'}, {v: App.money(App.sum(act, due)), l: 'kDue'},
      {v: open.length, l: 'kOpen'}, {v: act.filter(late).length, l: 'kLate', c: act.filter(late).length ? 'bad' : ''}, {v: lw.length, l: 'kLow', c: lw.length ? 'bad' : ''}]) +
    `<div class="row wrap" style="margin:0 0 16px"><button class="pri" data-n>+ ${App.t('newPo')}</button><a class="btn ghost" href="#achats/moves">± ${App.t('tMoves')}</a></div>
    <div class="box"><h3>${App.t('lowStock')}</h3>${lw.length ? lw.map(i => `<p class="lr"><span>${App.esc(i.name)}</span><b class="neg">${App.num(stock(i))} / min ${App.num(i.min)} ${App.esc(i.unit || '')}</b></p>`).join('') : `<p class="muted">${App.t('stockOk')}</p>`}</div>
    <div class="box"><h3>${App.t('toPay')}</h3>${act.filter(due).map(o => `<p class="lr" data-id="${App.esc(o.id)}" style="cursor:pointer"><span>${App.esc(o.num)} · ${App.esc(sname(o))}</span><b>${App.money(due(o))}</b></p>`).join('') || `<p class="muted">${App.t('nothingDue')}</p>`}</div>`,
    bind(root) { root.querySelector('[data-n]').onclick = () => poForm(); root.querySelectorAll('[data-id]').forEach(x => x.onclick = () => poView(x.dataset.id)); }};
}
function vPos() {
  const lv = App.listView('pos', {sort: 'num', dir: -1, filterBy: 'status', noAdd: true, rowClass: r => late(r) ? 'late' : r.status === 'cancel' ? 'ex' : ''});
  return {html: `<div class="row" style="margin:0 0 10px"><button class="pri" data-n>+ ${App.t('newPo')}</button></div>` + lv.html, bind(root) {
    lv.bind(root); root.querySelector('[data-n]').onclick = () => poForm();
    root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => poView(tr.dataset.id); tr.onkeydown = e => { if (e.key === 'Enter') poView(tr.dataset.id); }; }); }};
}

App.register({
  icon: '📦', color: '#6b4fa0', title: {fr: 'Achats et magasin', en: 'Purchasing and stock', it: 'Acquisti e magazzino'}, desc: {fr: 'Fournisseurs, commandes, réceptions, stock', en: 'Suppliers, orders, receipts, stock', it: 'Fornitori, ordini, ricevimenti, giacenze'},
  id: 'achats', code: 'ACH', version: '1.0 – 2026-12-14',
  collections: [
    {name: 'pos', label: 'po', fields: [{k: 'num', l: 'num', list: true}, {k: 'date', l: 'date', t: 'date', list: true}, {k: 'supN', l: 'supplier', list: true, calc: sname},
      {k: 'tot', l: 'total', t: 'money', list: true, calc: tot}, {k: 'due', l: 'dueL', t: 'money', list: true, calc: due}, {k: 'expected', l: 'expected', t: 'date', list: true, cls: r => late(r) ? 'bad' : ''},
      {k: 'status', l: 'status', t: 'select', opts: PST, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}]},
    {name: 'spays', label: 'payL', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'po', l: 'po', t: 'select', req: true, list: true, opts: () => App.data.pos.map(o => ({v: o.id, l: `${o.num} – ${sname(o)}`}))},
      {k: 'amount', l: 'amount', t: 'money', req: true, list: true}, {k: 'method', l: 'method', t: 'select', opts: PAY, list: true}, {k: 'ref', l: 'payRef', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'suppliers', label: 'supplier', fields: [{k: 'name', l: 'name', req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', opts: SK, list: true}, {k: 'person', l: 'person'},
      {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'email', l: 'email', t: 'email'}, {k: 'city', l: 'city', list: true}, {k: 'niu', l: 'niu'},
      {k: 'bal', l: 'dueL', t: 'money', list: true, calc: s => App.sum(App.data.pos.filter(o => o.sup === s.id), due)}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'items', label: 'itemL', fields: [{k: 'code', l: 'code', list: true}, {k: 'name', l: 'name', req: true, list: true}, {k: 'unit', l: 'unit', list: true},
      {k: 'stock', l: 'stockL', t: 'num', list: true, calc: stock, cls: r => low(r) ? 'bad' : ''}, {k: 'min', l: 'min', t: 'num', list: true}, {k: 'cost', l: 'cost', t: 'money', list: true},
      {k: 'value', l: 'value', t: 'money', list: true, calc: i => stock(i) * (+i.cost || 0)}, {k: 'place', l: 'place'}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}]},
    {name: 'moves', label: 'moveL', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'item', l: 'itemL', t: 'select', opts: itemOpts, req: true, list: true},
      {k: 'type', l: 'mtype', t: 'select', opts: MT, req: true, list: true}, {k: 'qty', l: 'qty', t: 'num', req: true, list: true, help: 'qtyHelp'}, {k: 'ref', l: 'ref', list: true},
      {k: 'who', l: 'who', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash}, {id: 'pos', l: 'tPos', title: 'tPosT', icon: '🛒', view: vPos},
    {id: 'items', l: 'tItems', title: 'tItemsT', icon: '▦', view: () => App.listView('items', {sort: 'name', rowClass: r => low(r) ? 'late' : ''})},
    {id: 'moves', l: 'tMoves', title: 'tMovesT', icon: '±', view: () => App.listView('moves', {sort: 'date', dir: -1, filterBy: 'type', newRec: () => ({date: App.today(), type: 'out'})})},
    {id: 'suppliers', l: 'tSup', icon: '🏭', view: () => App.listView('suppliers', {sort: 'name', filterBy: 'kind'})},
    {id: 'spays', l: 'tPay', title: 'tPayT', icon: '💸', view: () => App.listView('spays', {sort: 'date', dir: -1, newRec: () => ({date: App.today(), method: 'cash'})})}],
  i18n: tri({
    appName: ['CAPROFIS Achats', 'CAPROFIS Purchasing', 'CAPROFIS Acquisti'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Achats et stock', 'Purchasing and stock', 'Acquisti e giacenze'],
    tPos: ['Commandes', 'Orders', 'Ordini'], tPosT: ['Bons de commande fournisseurs', 'Purchase orders', 'Ordini a fornitori'], tItems: ['Stock', 'Stock', 'Giacenze'], tItemsT: ['Articles en stock', 'Stock items', 'Articoli a magazzino'],
    tMoves: ['Mouvements', 'Movements', 'Movimenti'], tMovesT: ['Entrées et sorties de stock', 'Stock in and out', 'Carichi e scarichi'], tSup: ['Fournisseurs', 'Suppliers', 'Fornitori'], tPay: ['Paiements', 'Payments', 'Pagamenti'], tPayT: ['Paiements aux fournisseurs', 'Supplier payments', 'Pagamenti ai fornitori'],
    kBuyM: ['achats du mois', 'purchases this month', 'acquisti del mese'], kDue: ['à payer', 'to pay', 'da pagare'], kOpen: ['commandes en cours', 'open orders', 'ordini aperti'], kLate: ['livraisons en retard', 'late deliveries', 'consegne in ritardo'], kLow: ['articles sous le minimum', 'items below minimum', 'articoli sotto scorta'],
    lowStock: ['Stock à réapprovisionner', 'Stock to reorder', 'Da riordinare'], stockOk: ['Aucun article sous le minimum.', 'No item below minimum.', 'Nessun articolo sotto scorta.'], toPay: ['Fournisseurs à payer', 'Suppliers to pay', 'Fornitori da pagare'], nothingDue: ['Rien à payer.', 'Nothing to pay.', 'Niente da pagare.'],
    newPo: ['Nouvelle commande', 'New order', 'Nuovo ordine'], po: ['Bon de commande', 'Purchase order', 'Ordine d\'acquisto'], date: ['Date', 'Date', 'Data'], supplier: ['Fournisseur', 'Supplier', 'Fornitore'], supFree: ['Fournisseur (si non enregistré)', 'Supplier (if not registered)', 'Fornitore (se non registrato)'],
    project: ['Projet', 'Project', 'Progetto'], expected: ['Livraison prévue', 'Expected delivery', 'Consegna prevista'], status: ['Statut', 'Status', 'Stato'], invRef: ['N° facture fournisseur', 'Supplier invoice no.', 'N° fattura fornitore'], by: ['Commandé par', 'Ordered by', 'Ordinato da'],
    lines: ['Lignes', 'Lines', 'Righe'], note: ['Note', 'Note', 'Note'], total: ['Total', 'Total', 'Totale'], needLine: ['Ajoutez au moins une ligne.', 'Add at least one line.', 'Aggiungi almeno una riga.'], paidL: ['Payé', 'Paid', 'Pagato'], dueL: ['Reste à payer', 'Balance to pay', 'Residuo da pagare'],
    receive: ['Réceptionner (entrée en stock)', 'Receive (add to stock)', 'Ricevi (carico a magazzino)'], received: ['Réceptionné. Lignes entrées en stock :', 'Received. Lines added to stock:', 'Ricevuto. Righe caricate:'], addPay: ['Enregistrer un paiement', 'Record a payment', 'Registra pagamento'], printPdf: ['Imprimer / PDF', 'Print / PDF', 'Stampa / PDF'],
    num: ['N°', 'No.', 'N°'], payL: ['Paiement', 'Payment', 'Pagamento'], amount: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], method: ['Mode de paiement', 'Payment method', 'Metodo di pagamento'], payRef: ['Référence', 'Reference', 'Riferimento'],
    name: ['Nom', 'Name', 'Nome'], kind: ['Type', 'Type', 'Tipo'], person: ['Contact', 'Contact person', 'Referente'], phone: ['Téléphone', 'Phone', 'Telefono'], email: ['E-mail', 'E-mail', 'E-mail'], city: ['Ville / quartier', 'Town / area', 'Città / quartiere'], niu: ['NIU', 'Tax ID (NIU)', 'NIU'],
    itemL: ['Article', 'Item', 'Articolo'], code: ['Code', 'Code', 'Codice'], unit: ['Unité', 'Unit', 'Unità'], stockL: ['Stock', 'In stock', 'Giacenza'], min: ['Stock minimum', 'Minimum stock', 'Scorta minima'], cost: ['Coût unitaire (FCFA)', 'Unit cost (FCFA)', 'Costo unitario (FCFA)'],
    value: ['Valeur du stock', 'Stock value', 'Valore giacenza'], place: ['Emplacement', 'Location', 'Ubicazione'], moveL: ['Mouvement de stock', 'Stock movement', 'Movimento di magazzino'], mtype: ['Type', 'Type', 'Tipo'],
    qtyHelp: ['Pour un inventaire : écart en + ou en −.', 'For a stock count: difference, + or −.', 'Per inventario: differenza in + o in −.'], ref: ['Référence (commande, bon…)', 'Reference (order, slip…)', 'Riferimento (ordine, bolla…)'], who: ['Par', 'By', 'Da']
  })
});
}
