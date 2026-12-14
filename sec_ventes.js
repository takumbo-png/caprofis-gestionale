/* CAPROFIS – Module Ventes : clients, devis, commandes, factures, reçus, encaissements (autonome) */
'use strict';
{
const DTYPE = {DEV: ['Devis', 'Quote', 'Preventivo'], CMD: ['Bon de commande', 'Order', 'Ordine'], FAC: ['Facture', 'Invoice', 'Fattura'], REC: ['Reçu', 'Receipt', 'Ricevuta / scontrino']};
const DT = Object.entries(DTYPE).map(([v, a]) => opt(v, ...a));
const ST = [opt('draft', 'Brouillon', 'Draft', 'Bozza'), opt('sent', 'Envoyé', 'Sent', 'Inviato'), opt('ok', 'Accepté / confirmé', 'Accepted / confirmed', 'Accettato / confermato'),
  opt('deliv', 'Livré', 'Delivered', 'Consegnato'), opt('cancel', 'Annulé', 'Cancelled', 'Annullato')];
const PAY = [opt('cash', 'Espèces', 'Cash', 'Contanti'), opt('momo', 'Mobile Money', 'Mobile Money', 'Mobile Money'), opt('vir', 'Virement', 'Transfer', 'Bonifico'), opt('chq', 'Chèque', 'Cheque', 'Assegno')];
const CT = [opt('pers', 'Particulier', 'Individual', 'Privato'), opt('comp', 'Entreprise', 'Company', 'Azienda'), opt('coop', 'Coopérative / GIC', 'Cooperative / GIC', 'Cooperativa / GIC'), opt('pub', 'Administration / projet', 'Public body / project', 'Ente / progetto')];
const custOpts = () => App.data.customers.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(c => ({v: c.id, l: c.name}));
const cname = d => (App.get('customers', d.cust) || {}).name || d.custName || '';
const sub = d => App.sum(d.lines || [], l => (+l.qty || 0) * (+l.price || 0));
const total = d => { const s = sub(d) - (+d.disc || 0); return Math.round(s * (1 + (+d.tax || 0) / 100)); };
const paid = d => App.sum(App.data.pays.filter(p => p.doc === d.id), p => p.amount);
const due = d => d.type === 'FAC' || d.type === 'REC' ? Math.max(0, total(d) - paid(d)) : 0;
const overdue = d => d.type === 'FAC' && d.status !== 'cancel' && due(d) > 0 && d.dueDate && App.daysLeft(d.dueDate) < 0;
const tname = t => App.tl((DT.find(x => x.v === t) || {}).l);

function docForm(d) {
  d = d ? JSON.parse(JSON.stringify(d)) : {type: 'FAC', date: App.today(), status: 'draft', tax: +App.S('tax') || 0, lines: [{desc: '', qty: 1, price: ''}]};
  if (!d.lines || !d.lines.length) d.lines = [{desc: '', qty: 1, price: ''}];
  const prods = App.data.products;
  const lineHtml = (l, i) => `<div class="ln" data-i="${i}"><div class="fld d"><label>${App.t('item')}</label><input list="pl" data-f="desc" value="${App.esc(l.desc)}"></div>
    <div class="fld"><label>${App.t('qty')}</label><input type="number" step="any" inputmode="decimal" data-f="qty" value="${App.esc(l.qty)}"></div>
    <div class="fld"><label>${App.t('price')}</label><input type="number" step="any" inputmode="decimal" data-f="price" value="${App.esc(l.price)}"></div><button type="button" class="ghost" data-rm aria-label="${App.t('del')}">✕</button></div>`;
  App.modal(`<form class="frm"><h2>${App.esc(d.num || App.t('newDoc'))}</h2><div class="grid">
    ${App.fieldInput({k: 'type', l: 'dtype', t: 'select', opts: DT, req: true}, d.type)}${App.fieldInput({k: 'date', l: 'date', t: 'date', req: true}, d.date)}
    ${App.fieldInput({k: 'cust', l: 'customer', t: 'select', opts: custOpts}, d.cust)}${App.fieldInput({k: 'custName', l: 'custFree', help: 'custFreeHelp'}, d.custName)}
    ${App.fieldInput({k: 'project', l: 'project', t: 'select', opts: PROJECTS}, d.project)}${App.fieldInput({k: 'dueDate', l: 'dueDate', t: 'date'}, d.dueDate)}
    ${App.fieldInput({k: 'status', l: 'status', t: 'select', opts: ST}, d.status)}${App.fieldInput({k: 'ref', l: 'custRef'}, d.ref)}</div>
    <h3 style="margin-top:16px">${App.t('lines')}</h3><datalist id="pl">${prods.map(p => `<option value="${App.esc(p.name)}">`).join('')}</datalist>
    <div class="lines">${d.lines.map(lineHtml).join('')}</div><button type="button" class="ghost" data-addl style="margin-top:8px">+ ${App.t('addLine')}</button>
    <div class="grid" style="margin-top:12px">${App.fieldInput({k: 'disc', l: 'discount', t: 'money'}, d.disc)}${App.fieldInput({k: 'tax', l: 'taxRate', t: 'num', help: 'taxHelp'}, d.tax)}${App.fieldInput({k: 'note', l: 'note', t: 'textarea', wide: true}, d.note)}</div>
    <p class="totbig" id="tt"></p>
    <div class="row end wrap">${d.id ? `<button type="button" class="danger left" data-del>${App.t('del')}</button>` : ''}<button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form'), box = s.querySelector('.lines');
    const read = () => { d.lines = [...box.querySelectorAll('.ln')].map(r => ({desc: r.querySelector('[data-f=desc]').value.trim(), qty: +r.querySelector('[data-f=qty]').value || 0, price: +r.querySelector('[data-f=price]').value || 0})).filter(l => l.desc || l.price);
      for (const k of ['type', 'date', 'cust', 'custName', 'project', 'dueDate', 'status', 'ref', 'note']) d[k] = fm.elements[k].value.trim();
      d.disc = +fm.elements.disc.value || 0; d.tax = +fm.elements.tax.value || 0; };
    const upd = () => { read(); s.querySelector('#tt').textContent = App.t('total') + ' ' + App.money(total(d)); };
    box.oninput = e => { const f = e.target; if (f.dataset.f === 'desc') { const p = prods.find(p => p.name === f.value); const pr = f.closest('.ln').querySelector('[data-f=price]'); if (p && !pr.value) pr.value = p.price; } upd(); };
    box.onclick = e => { if (e.target.closest('[data-rm]')) { e.target.closest('.ln').remove(); upd(); } };
    fm.oninput = upd;
    s.querySelector('[data-addl]').onclick = () => { box.insertAdjacentHTML('beforeend', lineHtml({desc: '', qty: 1, price: ''}, box.children.length)); box.lastElementChild.querySelector('input').focus(); };
    s.querySelector('[data-x]').onclick = App.closeModal;
    const del = s.querySelector('[data-del]'); if (del) del.onclick = async () => { if (await App.ask(App.t('confirmDel'))) { await App.remove('docs', d.id); App.closeModal(); App.render(); } };
    fm.onsubmit = async e => { e.preventDefault(); read();
      if (!d.lines.length) { App.toast(App.t('needLine')); return; }
      if (!d.num || !d.num.startsWith(d.type)) d.num = App.seq(App.data.docs, 'num', `${d.type}-${d.date.slice(0, 4)}-`);
      await App.upsert('docs', d); App.closeModal(); App.toast(App.t('saved')); App.render(); };
    upd();
  });
}

function docView(id) {
  const d = App.get('docs', id); if (!d) return;
  const ps = App.data.pays.filter(p => p.doc === d.id);
  App.modal(`<h2>${App.esc(tname(d.type))} ${App.esc(d.num)}</h2><p class="muted">${App.fdate(d.date)} · ${App.esc(cname(d))}</p>
    <table><tbody>${(d.lines || []).map(l => `<tr><td>${App.esc(l.desc)}</td><td class="n">${App.num(l.qty)} × ${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('')}</tbody></table>
    <p class="totbig">${App.money(total(d))}</p>
    ${d.type === 'FAC' || d.type === 'REC' ? `<p class="lr"><span>${App.t('paidL')}</span><b>${App.money(paid(d))}</b></p><p class="lr"><span>${App.t('dueL')}</span><b class="${due(d) ? 'neg' : ''}">${App.money(due(d))}</b></p>
    ${ps.map(p => `<p class="muted">✓ ${App.fdate(p.date)} – ${App.money(p.amount)} (${App.esc(App.tl((PAY.find(x => x.v === p.method) || {}).l))})</p>`).join('')}` : ''}
    <div class="row wrap">${(d.type === 'FAC' || d.type === 'REC') && due(d) ? `<button class="pri" data-a="pay">${App.t('addPay')}</button>` : ''}
      ${d.type === 'DEV' ? `<button class="pri" data-a="toCMD">→ ${App.esc(tname('CMD'))}</button>` : ''}${d.type === 'DEV' || d.type === 'CMD' ? `<button class="pri" data-a="toFAC">→ ${App.esc(tname('FAC'))}</button>` : ''}
      <button class="ghost" data-a="print">🖨 ${App.t('printPdf')}</button>${d.type === 'REC' ? `<button class="ghost" data-a="ticket">🧾 ${App.t('ticket')}</button>` : ''}
      <button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'x') App.closeModal();
      else if (a === 'edit') docForm(d);
      else if (a === 'print') printDoc(d, false);
      else if (a === 'ticket') printDoc(d, true);
      else if (a === 'pay') App.form('pays', {doc: d.id, date: App.today(), amount: due(d), method: 'cash'});
      else if (a.startsWith('to')) { const t = a.slice(2); const n = {...JSON.parse(JSON.stringify(d)), id: undefined, _c: undefined, type: t, date: App.today(), status: 'draft', from: d.num};
        n.num = App.seq(App.data.docs, 'num', `${t}-${n.date.slice(0, 4)}-`); await App.upsert('docs', n); App.toast(App.t('saved') + ' ' + n.num); docView(n.id); App.render(); }
    });
  });
}

function printDoc(d, ticket) {
  const co = App.S('company') || 'CAPROFIS SARL', c = App.get('customers', d.cust) || {};
  const head = `<b>${App.esc(co)}</b><br>${App.esc(App.S('address') || '')}<br>${App.S('rccm') ? 'RCCM ' + App.esc(App.S('rccm')) + '<br>' : ''}${App.S('niu') ? 'NIU ' + App.esc(App.S('niu')) + '<br>' : ''}${App.esc(App.S('phoneCo') || '')}`;
  const rows = (d.lines || []).map(l => `<tr><td>${App.esc(l.desc)}</td><td class="n">${App.num(l.qty)}</td><td class="n">${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('');
  const s = sub(d), t = total(d);
  const tots = `<tr><td colspan="3">${App.t('subtotal')}</td><td class="n">${App.money(s)}</td></tr>${+d.disc ? `<tr><td colspan="3">${App.t('discount')}</td><td class="n">-${App.money(d.disc)}</td></tr>` : ''}${+d.tax ? `<tr><td colspan="3">${App.t('taxRate')} ${App.num(d.tax)} %</td><td class="n">${App.money(t - s + (+d.disc || 0))}</td></tr>` : ''}<tr><td colspan="3"><b>${App.t('total')}</b></td><td class="n"><b>${App.money(t)}</b></td></tr>${d.type === 'FAC' || d.type === 'REC' ? `<tr><td colspan="3">${App.t('paidL')}</td><td class="n">${App.money(paid(d))}</td></tr><tr><td colspan="3">${App.t('dueL')}</td><td class="n">${App.money(due(d))}</td></tr>` : ''}`;
  App.print(`<div class="pdoc"><div class="hd"><div>${head}</div><div><h2>${App.esc(tname(d.type))}</h2>N° ${App.esc(d.num)}<br>${App.t('date')}: ${App.fdate(d.date)}${d.dueDate && !ticket ? `<br>${App.t('dueDate')}: ${App.fdate(d.dueDate)}` : ''}</div></div>
    ${ticket ? '' : `<p><b>${App.t('customer')}</b><br>${App.esc(cname(d))}<br>${App.esc(c.address || '')}${c.niu ? '<br>NIU ' + App.esc(c.niu) : ''}</p>`}${ticket ? `<p>${App.esc(cname(d))}</p>` : ''}
    <table><thead><tr><th>${App.t('item')}</th><th>${App.t('qty')}</th><th>${App.t('price')}</th><th>${App.t('amount')}</th></tr></thead><tbody>${rows}${tots}</tbody></table>
    <p class="ft">${App.esc(App.S('footer') || '')}</p></div>`, ticket);
}

function vDash() {
  const m = App.today().slice(0, 7), y = m.slice(0, 4);
  const inv = App.data.docs.filter(d => (d.type === 'FAC' || d.type === 'REC') && d.status !== 'cancel');
  const salesM = App.sum(inv.filter(d => (d.date || '').startsWith(m)), total), salesY = App.sum(inv.filter(d => (d.date || '').startsWith(y)), total);
  const colM = App.sum(App.data.pays.filter(p => (p.date || '').startsWith(m)), p => p.amount);
  const open = inv.filter(d => due(d) > 0), od = inv.filter(overdue);
  const byC = {}; inv.filter(d => (d.date || '').startsWith(y)).forEach(d => { const n = cname(d) || '—'; byC[n] = (byC[n] || 0) + total(d); });
  const top = Object.entries(byC).sort((a, b) => b[1] - a[1]).slice(0, 8), mx = top.length ? top[0][1] : 1;
  return {html: App.kpis([{v: App.money(salesM), l: 'kSalesM', c: 'a'}, {v: App.money(colM), l: 'kColM'}, {v: App.money(App.sum(open, due)), l: 'kOpen'}, {v: od.length, l: 'kOver', c: od.length ? 'bad' : ''}, {v: App.money(salesY), l: 'kSalesY'}]) +
    `<div class="row wrap" style="margin:0 0 16px"><a class="btn pri" href="#ventes/pos">🧾 ${App.t('tPos')}</a><button class="ghost" data-n>+ ${App.t('newDoc')}</button></div>
    <div class="box"><h3>${App.t('toCollect')}</h3>${open.length ? open.sort((a, b) => (a.dueDate || a.date) > (b.dueDate || b.date) ? 1 : -1).map(d => `<p class="lr" data-id="${App.esc(d.id)}" style="cursor:pointer"><span>${App.esc(d.num)} · ${App.esc(cname(d))}${overdue(d) ? ` <span class="chip bad">${App.t('late')}</span>` : ''}</span><b>${App.money(due(d))}</b></p>`).join('') : `<p class="empty">${App.t('allPaid')}</p>`}</div>
    <div class="box"><h3>${App.t('topCust')} ${y}</h3>${top.map(([k, v]) => `<div class="hb"><span>${App.esc(k)}</span><i style="width:${v / mx * 100}%"></i><b>${App.money(v)}</b></div>`).join('') || `<p class="empty">${App.t('empty')}</p>`}</div>`,
    bind(root) { root.querySelector('[data-n]').onclick = () => docForm(); root.querySelectorAll('[data-id]').forEach(x => x.onclick = () => docView(x.dataset.id)); }};
}

function vDocs() {
  const lv = App.listView('docs', {sort: 'num', dir: -1, filterBy: 'type', noAdd: true, rowClass: r => overdue(r) ? 'late' : r.status === 'cancel' ? 'ex' : ''});
  return {html: `<div class="row" style="margin:0 0 10px"><button class="pri" data-n>+ ${App.t('newDoc')}</button></div>` + lv.html, bind(root) {
    lv.bind(root); root.querySelector('[data-n]').onclick = () => docForm();
    root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => docView(tr.dataset.id); tr.onkeydown = e => { if (e.key === 'Enter') docView(tr.dataset.id); }; });
  }};
}

/* vente rapide au comptoir → reçu payé */
function vPos() {
  const st = App.view.state; st.cart ||= [];
  const ps = App.data.products.filter(p => p.active !== '0');
  const tot = App.sum(st.cart, l => l.qty * l.price);
  return {html: `${ps.length ? `<div class="prods">${ps.map(p => `<button type="button" data-p="${App.esc(p.id)}"><b>${App.esc(p.name)}</b><small>${App.money(p.price)}${p.unit ? ' / ' + App.esc(p.unit) : ''}</small></button>`).join('')}</div>` : `<p class="empty">${App.t('noProd')}</p><a class="btn pri" href="#ventes/products">${App.t('tProd')}</a>`}
    <div class="cart"><h3>${App.t('cart')}</h3>${st.cart.length ? st.cart.map((l, i) => `<p class="lr"><span>${App.esc(l.desc)}</span><span><button class="ghost" data-m="${i}" aria-label="-">−</button> ${App.num(l.qty)} <button class="ghost" data-pl="${i}" aria-label="+">+</button> <b>${App.money(l.qty * l.price)}</b></span></p>`).join('') : `<p class="muted">${App.t('cartEmpty')}</p>`}
    <p class="totbig">${App.money(tot)}</p><div class="grid">${App.fieldInput({k: 'pm', l: 'method', t: 'select', opts: PAY}, st.pm || 'cash')}${App.fieldInput({k: 'pc', l: 'custFree'}, st.pc || '')}</div>
    <div class="row end"><button class="ghost" data-clr>${App.t('cancel')}</button><button class="pri" data-ok ${st.cart.length ? '' : 'disabled'}>✓ ${App.t('cashIn')}</button></div></div>`,
    bind(root) {
      root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = App.get('products', b.dataset.p); const l = st.cart.find(x => x.pid === p.id); if (l) l.qty++; else st.cart.push({pid: p.id, desc: p.name, qty: 1, price: +p.price || 0}); App.render(); });
      root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const l = st.cart[+b.dataset.m]; l.qty--; if (l.qty <= 0) st.cart.splice(+b.dataset.m, 1); App.render(); });
      root.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { st.cart[+b.dataset.pl].qty++; App.render(); });
      root.querySelector('#f_pm').onchange = e => { st.pm = e.target.value; }; root.querySelector('#f_pc').oninput = e => { st.pc = e.target.value; };
      root.querySelector('[data-clr]').onclick = () => { st.cart = []; App.render(); };
      root.querySelector('[data-ok]').onclick = async () => {
        const d = {type: 'REC', date: App.today(), status: 'deliv', custName: st.pc || '', tax: +App.S('tax') || 0, lines: st.cart.map(({desc, qty, price}) => ({desc, qty, price}))};
        d.num = App.seq(App.data.docs, 'num', `REC-${d.date.slice(0, 4)}-`); await App.upsert('docs', d);
        await App.upsert('pays', {doc: d.id, date: d.date, amount: total(d), method: st.pm || 'cash'});
        st.cart = []; st.pc = ''; App.render(); docView(d.id);
      };
    }};
}

App.register({
  icon: '🧾', color: '#d6127e', title: {fr: 'Ventes et facturation', en: 'Sales and invoicing', it: 'Vendite e fatturazione'}, desc: {fr: 'Devis, factures, reçus, encaissements', en: 'Quotes, invoices, receipts, payments', it: 'Preventivi, fatture, scontrini, incassi'},
  id: 'ventes', code: 'VEN', version: '1.0 – 2026-12-14',
  settingsDefaults: {tax: 0},
  settingsFields: [{k: 'address', l: 'address', wide: true}, {k: 'rccm', l: 'rccm'}, {k: 'niu', l: 'niu'}, {k: 'phoneCo', l: 'phoneCo'}, {k: 'tax', l: 'taxRate', t: 'num', help: 'taxHelp'}, {k: 'footer', l: 'footer', wide: true, help: 'footerHelp'}],
  collections: [
    {name: 'docs', label: 'docL', fields: [
      {k: 'num', l: 'num', list: true}, {k: 'type', l: 'dtype', t: 'select', opts: DT, list: true}, {k: 'date', l: 'date', t: 'date', list: true},
      {k: 'custN', l: 'customer', list: true, calc: cname}, {k: 'tot', l: 'total', t: 'money', list: true, calc: total}, {k: 'due', l: 'dueL', t: 'money', list: true, calc: due, cls: r => overdue(r) ? 'bad' : ''},
      {k: 'status', l: 'status', t: 'select', opts: ST, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'dueDate', l: 'dueDate', t: 'date'}]},
    {name: 'pays', label: 'payL', fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'doc', l: 'docL', t: 'select', req: true, list: true, opts: () => App.data.docs.filter(d => d.type === 'FAC' || d.type === 'REC').map(d => ({v: d.id, l: `${d.num} – ${cname(d)}`}))},
      {k: 'amount', l: 'amount', t: 'money', req: true, list: true}, {k: 'method', l: 'method', t: 'select', opts: PAY, list: true}, {k: 'ref', l: 'payRef', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'customers', label: 'customer', fields: [
      {k: 'name', l: 'name', req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', opts: CT, list: true}, {k: 'person', l: 'person'}, {k: 'phone', l: 'phone', t: 'tel', list: true},
      {k: 'email', l: 'email', t: 'email'}, {k: 'address', l: 'address', wide: true}, {k: 'city', l: 'city', list: true}, {k: 'niu', l: 'niu'},
      {k: 'bal', l: 'dueL', t: 'money', list: true, calc: c => App.sum(App.data.docs.filter(d => d.cust === c.id && d.status !== 'cancel'), due)}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'products', label: 'product', fields: [
      {k: 'code', l: 'code', list: true}, {k: 'name', l: 'name', req: true, list: true}, {k: 'unit', l: 'unit', list: true, help: 'unitHelp'}, {k: 'price', l: 'price', t: 'money', req: true, list: true},
      {k: 'project', l: 'project', t: 'select', opts: PROJECTS, list: true}, {k: 'active', l: 'activeL', t: 'bool', list: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash}, {id: 'pos', l: 'tPos', title: 'tPosT', icon: '🧾', view: vPos},
    {id: 'docs', l: 'tDocs', title: 'tDocsT', icon: '📄', view: vDocs}, {id: 'pays', l: 'tPays', title: 'tPaysT', icon: '💰', view: () => App.listView('pays', {sort: 'date', dir: -1, newRec: () => ({date: App.today(), method: 'cash'})})},
    {id: 'customers', l: 'tCust', icon: '👥', view: () => App.listView('customers', {sort: 'name', filterBy: 'kind'})}, {id: 'products', l: 'tProd', title: 'tProdT', icon: '▦', view: () => App.listView('products', {sort: 'name', newRec: () => ({active: '1'})})}],
  i18n: tri({
    appName: ['CAPROFIS Ventes', 'CAPROFIS Sales', 'CAPROFIS Vendite'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Ventes et encaissements', 'Sales and collections', 'Vendite e incassi'],
    tPos: ['Vente rapide', 'Quick sale', 'Vendita rapida'], tPosT: ['Vente au comptoir (reçu)', 'Counter sale (receipt)', 'Vendita al banco (scontrino)'], tDocs: ['Factures', 'Invoices', 'Fatture'], tDocsT: ['Devis, commandes, factures, reçus', 'Quotes, orders, invoices, receipts', 'Preventivi, ordini, fatture, ricevute'],
    tPays: ['Encaissements', 'Payments', 'Incassi'], tPaysT: ['Encaissements reçus', 'Payments received', 'Incassi ricevuti'], tCust: ['Clients', 'Customers', 'Clienti'], tProd: ['Articles', 'Items', 'Articoli'], tProdT: ['Articles et tarifs', 'Items and prices', 'Articoli e prezzi'],
    kSalesM: ['ventes du mois', 'sales this month', 'vendite del mese'], kColM: ['encaissé ce mois', 'collected this month', 'incassato nel mese'], kOpen: ['reste à encaisser', 'still to collect', 'da incassare'],
    kOver: ['factures en retard', 'overdue invoices', 'fatture scadute'], kSalesY: ['ventes de l\'année', 'sales this year', 'vendite dell\'anno'], toCollect: ['À encaisser', 'To collect', 'Da incassare'],
    allPaid: ['Tout est encaissé.', 'Everything is collected.', 'Tutto incassato.'], topCust: ['Meilleurs clients', 'Top customers', 'Clienti principali'], late: ['en retard', 'overdue', 'scaduta'],
    newDoc: ['Nouveau document', 'New document', 'Nuovo documento'], dtype: ['Type de document', 'Document type', 'Tipo documento'], date: ['Date', 'Date', 'Data'], customer: ['Client', 'Customer', 'Cliente'],
    custFree: ['Nom du client (si non enregistré)', 'Customer name (if not registered)', 'Nome cliente (se non registrato)'], custFreeHelp: ['Pour un client de passage.', 'For a walk-in customer.', 'Per un cliente occasionale.'],
    project: ['Projet', 'Project', 'Progetto'], dueDate: ['Date d\'échéance', 'Due date', 'Scadenza pagamento'], status: ['Statut', 'Status', 'Stato'], custRef: ['Référence client', 'Customer reference', 'Riferimento cliente'],
    lines: ['Lignes', 'Lines', 'Righe'], item: ['Désignation', 'Item', 'Descrizione'], qty: ['Qté', 'Qty', 'Q.tà'], price: ['Prix unitaire (FCFA)', 'Unit price (FCFA)', 'Prezzo unitario (FCFA)'], addLine: ['Ajouter une ligne', 'Add a line', 'Aggiungi riga'],
    discount: ['Remise (FCFA)', 'Discount (FCFA)', 'Sconto (FCFA)'], taxRate: ['TVA (%)', 'VAT (%)', 'IVA (%)'], taxHelp: ['0 si non assujetti. Taux usuel au Cameroun 19,25 % : à confirmer avec le régime fiscal (09-FIS-01).', '0 if not VAT-registered. Usual rate in Cameroon 19.25%: confirm with the tax regime (09-FIS-01).', '0 se non soggetti. Aliquota usuale in Camerun 19,25 %: da confermare col regime fiscale (09-FIS-01).'],
    note: ['Note', 'Note', 'Note'], total: ['Total', 'Total', 'Totale'], subtotal: ['Sous-total', 'Subtotal', 'Subtotale'], amount: ['Montant', 'Amount', 'Importo'], needLine: ['Ajoutez au moins une ligne.', 'Add at least one line.', 'Aggiungi almeno una riga.'],
    paidL: ['Payé', 'Paid', 'Pagato'], dueL: ['Reste dû', 'Balance due', 'Residuo'], addPay: ['Enregistrer un paiement', 'Record a payment', 'Registra incasso'], printPdf: ['Imprimer / PDF', 'Print / PDF', 'Stampa / PDF'], ticket: ['Ticket 58 mm', '58 mm ticket', 'Scontrino 58 mm'],
    docL: ['Document', 'Document', 'Documento'], num: ['N°', 'No.', 'N°'], payL: ['Encaissement', 'Payment', 'Incasso'], method: ['Mode de paiement', 'Payment method', 'Metodo di pagamento'], payRef: ['Référence (n° MoMo, chèque…)', 'Reference (MoMo no., cheque…)', 'Riferimento (n° MoMo, assegno…)'],
    name: ['Nom', 'Name', 'Nome'], kind: ['Type', 'Type', 'Tipo'], person: ['Personne de contact', 'Contact person', 'Referente'], phone: ['Téléphone', 'Phone', 'Telefono'], email: ['E-mail', 'E-mail', 'E-mail'], address: ['Adresse', 'Address', 'Indirizzo'], city: ['Ville / quartier', 'Town / area', 'Città / quartiere'], niu: ['NIU', 'Tax ID (NIU)', 'NIU (cod. fiscale)'],
    product: ['Article', 'Item', 'Articolo'], code: ['Code', 'Code', 'Codice'], unit: ['Unité', 'Unit', 'Unità'], unitHelp: ['ex. sac, kg, course, heure', 'e.g. bag, kg, trip, hour', 'es. sacco, kg, corsa, ora'], activeL: ['Actif', 'Active', 'Attivo'],
    noProd: ['Aucun article. Créez vos articles et tarifs.', 'No items yet. Create your items and prices.', 'Nessun articolo. Crea articoli e prezzi.'], cart: ['Panier', 'Basket', 'Carrello'], cartEmpty: ['Touchez un article pour l\'ajouter.', 'Tap an item to add it.', 'Tocca un articolo per aggiungerlo.'], cashIn: ['Encaisser et faire le reçu', 'Take payment and issue receipt', 'Incassa ed emetti ricevuta'],
    rccm: ['N° RCCM', 'RCCM no.', 'N° RCCM'], phoneCo: ['Téléphone société', 'Company phone', 'Telefono società'], footer: ['Mentions en bas de facture', 'Invoice footer text', 'Note a piè di fattura'], footerHelp: ['ex. coordonnées bancaires, conditions de paiement.', 'e.g. bank details, payment terms.', 'es. coordinate bancarie, condizioni di pagamento.']
  })
});
}
