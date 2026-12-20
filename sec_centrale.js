/* CAPROFIS – Section Centrale d'achats : catalogue des sources d'approvisionnement, marge par catégorie,
   commandes reçues des gestionnaires reliés (WhatsApp #CPO1 aujourd'hui, serveur demain), lien Achats / Livraisons / Ventes (autonome) */
'use strict';
{
const SRC = [opt('market', 'Marché local', 'Local market', 'Mercato locale'), opt('whole', 'Grossiste', 'Wholesaler', 'Grossista'), opt('prod', 'Producteur / fabricant', 'Producer / manufacturer', 'Produttore / fabbricante'),
  opt('shop', 'Magasin / quincaillerie', 'Shop / hardware store', 'Negozio / ferramenta'), opt('coop', 'Coopérative / GIC', 'Cooperative / GIC', 'Cooperativa / GIC'), opt('online', 'Site internet', 'Website', 'Sito internet'),
  opt('import', 'Importation', 'Import', 'Importazione'), opt('other', 'Autre', 'Other', 'Altro')];
const PROOF = [opt('visit', 'Visite sur place', 'On-site visit', 'Visita sul posto'), opt('quote', 'Devis écrit', 'Written quote', 'Preventivo scritto'), opt('inv', 'Facture d\'achat', 'Purchase invoice', 'Fattura d\'acquisto'),
  opt('web', 'Prix publié sur le site', 'Price published on website', 'Prezzo pubblicato sul sito'), opt('tel', 'Téléphone / WhatsApp', 'Phone / WhatsApp', 'Telefono / WhatsApp')];
const REL = [opt('5', '★★★★★ excellente', '★★★★★ excellent', '★★★★★ ottima'), opt('4', '★★★★ bonne', '★★★★ good', '★★★★ buona'), opt('3', '★★★ moyenne', '★★★ average', '★★★ media'),
  opt('2', '★★ faible', '★★ poor', '★★ scarsa'), opt('1', '★ à éviter', '★ avoid', '★ da evitare')];
const CK = [opt('gest', 'Gestionnaire CAPROFIS relié', 'Linked CAPROFIS manager app', 'Gestionale CAPROFIS collegato'), opt('coop', 'Coopérative / GIC', 'Cooperative / GIC', 'Cooperativa / GIC'),
  opt('proj', 'Projet / ONG', 'Project / NGO', 'Progetto / ONG'), opt('comp', 'Entreprise', 'Company', 'Azienda'), opt('pers', 'Particulier', 'Individual', 'Privato')];
const OS = [opt('new', 'Nouvelle', 'New', 'Nuovo'), opt('conf', 'Confirmée au client', 'Confirmed to customer', 'Confermato al cliente'), opt('buy', 'En achat', 'Being purchased', 'In acquisto'),
  opt('ready', 'Au dépôt', 'At the depot', 'Al deposito'), opt('deliv', 'En livraison', 'Out for delivery', 'In consegna'), opt('done', 'Livrée', 'Delivered', 'Consegnato'),
  opt('paid', 'Livrée et payée', 'Delivered and paid', 'Consegnato e pagato'), opt('cancel', 'Annulée', 'Cancelled', 'Annullato')];
const NS = [opt('open', 'À chercher', 'To search', 'Da cercare'), opt('search', 'Recherche en cours', 'Searching', 'In ricerca'), opt('found', 'Source trouvée', 'Source found', 'Fonte trovata'), opt('no', 'Introuvable', 'Not found', 'Non trovato')];
const MS = [opt('sent', 'Envoyée', 'Sent', 'Inviato'), opt('conf', 'Confirmée par CAPROFIS', 'Confirmed by CAPROFIS', 'Confermato da CAPROFIS'), opt('done', 'Reçue', 'Received', 'Ricevuto'), opt('cancel', 'Annulée', 'Cancelled', 'Annullato')];
const OPEN = ['new', 'conf', 'buy', 'ready', 'deliv'];
const CODE = /#CPO1\s+(\S+)\s+(\S+)\s+(\S+)\s+(\S+)/i;   // #CPO1 <réf> <code client|-> <date souhaitée|-> <code×qté;code×qté…>
const KEYS = {client: 'name', customer: 'name', cliente: 'name', nom: 'name', name: 'name', nome: 'name', tel: 'tel', phone: 'tel', telefono: 'tel', telephone: 'tel',
  lieu: 'addr', place: 'addr', luogo: 'addr', livraison: 'addr', delivery: 'addr', consegna: 'addr', note: 'note', nota: 'note'};
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[*_]/g, '').trim();
const mod = id => App.mods.find(m => m.id === id);
let CART = [];   // panier de l'onglet « Commander » (garde son contenu d'un onglet à l'autre)

/* ---------- prix ---------- */
const landed = s => (+s.price || 0) + (+s.transport || 0);
const okSrc = s => s.active !== '0' && s.price !== '' && s.price != null && +s.price > 0;
const srcOf = p => App.data.sources.filter(s => s.product === p.id);
/* meilleure source : coût rendu dépôt le plus bas ; à égalité, la plus fiable */
const best = p => srcOf(p).filter(okSrc).sort((a, b) => landed(a) - landed(b) || (+b.rel || 0) - (+a.rel || 0))[0] || null;
const cost = p => { const s = best(p); return s ? landed(s) : 0; };
const catOf = p => App.get('cats', p.cat) || {};
const mkOf = (p, cl) => { const c = cl && cl.markup !== '' && cl.markup != null ? cl.markup : catOf(p).markup; const v = c !== '' && c != null ? c : App.S('markup'); return v === '' || v == null ? null : +v; };
const roundUp = n => { const r = +App.S('round') || 1; return Math.ceil(n / r) * r; };
const price = (p, cl) => { const c = cost(p); if (!c) return 0; const m = mkOf(p, cl); return roundUp(c * (1 + (m || 0) / 100)); };
const stale = s => s.verified && App.daysLeft(s.verified) < -(+App.S('staleDays') || 90);
const pName = p => `${p.name}${p.unit ? ' (' + p.unit + ')' : ''}`;
const prodOpts = () => App.data.products.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(p => ({v: p.id, l: `${p.code || ''} – ${pName(p)}`}));
const catOpts = () => App.data.cats.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(c => ({v: c.id, l: c.name}));
const cliOpts = () => App.data.clients.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(c => ({v: c.id, l: `${c.code || ''} – ${c.name}`}));
const cliName = o => (App.get('clients', o.client) || {}).name || o.clientName || '';
const oTot = o => App.sum(o.lines || [], l => (+l.qty || 0) * (+l.price || 0)) + (+o.fee || 0);
const oCost = o => App.sum(o.lines || [], l => (+l.qty || 0) * (+l.cost || 0));
const oMargin = o => App.sum(o.lines || [], l => (+l.qty || 0) * ((+l.price || 0) - (+l.cost || 0)));
const safeCode = s => String(s || '').trim().replace(/[\s;×x*]+/gi, '-').replace(/^-+|-+$/g, '');

/* ---------- message de commande (#CPO1) ---------- */
function orderMsg(o) {
  const L = App.lang;
  const head = {fr: '*Commande à CAPROFIS – Centrale d\'achats*', en: '*Order to CAPROFIS – Purchasing centre*', it: '*Ordine a CAPROFIS – Centrale acquisti*'}[L];
  const lines = o.lines.map(l => `• ${l.name}${l.unit ? ' (' + l.unit + ')' : ''} × ${App.num(l.qty)}${l.price ? ' ≈ ' + App.money(l.qty * l.price) : ''}`);
  const tot = App.sum(o.lines, l => l.qty * (l.price || 0));
  return [head, `${App.t('refL')} : ${o.ref}`, ...lines, tot ? `${App.t('estTotal')} : ${App.money(tot)}` : '',
    o.name ? `${App.t('mClient')} : ${o.name}` : '', o.tel ? `${App.t('mTel')} : ${o.tel}` : '', o.addr ? `${App.t('mPlace')} : ${o.addr}` : '', o.note ? `${App.t('note')} : ${o.note}` : '',
    `#CPO1 ${o.ref} ${o.code || '-'} ${o.wanted || '-'} ${o.lines.map(l => `${l.code}x${l.qty}`).join(';')}`].filter(Boolean).join('\n');
}
/* lit un ou plusieurs messages collés : chaque commande se termine par sa ligne #CPO1 */
function parse(text) {
  const out = []; let cur = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.match(CODE);
    if (m) {
      const items = m[4].split(';').map(x => x.match(/^(.+?)x(\d+(?:[.,]\d+)?)$/i)).filter(Boolean).map(x => ({code: x[1], qty: +x[2].replace(',', '.')}));
      out.push({...cur, ref: m[1], code: m[2] === '-' ? '' : m[2], wanted: /^\d{4}-\d{2}-\d{2}$/.test(m[3]) ? m[3] : '', items}); cur = {}; continue;
    }
    const k = line.match(/^\s*\*?\s*([\p{L} ]{1,14}?)\s*[:：]\s*(.*)$/u);
    if (k) { const key = KEYS[norm(k[1]).replace(/\s/g, '')]; if (key) cur[key] = k[2].trim(); }
  }
  return out;
}
/* commande importée → fiche de commande avec les prix CAPROFIS actuels */
function toOrder(p, src) {
  const cl = App.data.clients.find(c => p.code && (c.code || '').toLowerCase() === p.code.toLowerCase()) || App.data.clients.find(c => p.tel && c.phone && c.phone.replace(/\D/g, '').endsWith(p.tel.replace(/\D/g, '').slice(-8)));
  const missing = [];
  const lines = p.items.map(i => { const pr = App.data.products.find(x => (x.code || '').toLowerCase() === i.code.toLowerCase());
    if (!pr) { missing.push(i.code); return {code: i.code, name: i.code, unit: '', qty: i.qty, price: 0, cost: 0}; }
    return {pid: pr.id, code: pr.code, name: pr.name, unit: pr.unit || '', qty: i.qty, price: price(pr, cl), cost: cost(pr)}; });
  return {date: App.today(), ref: p.ref, client: cl ? cl.id : '', clientName: cl ? '' : (p.name || p.code || p.tel || App.t('unknownCli')), phone: p.tel || (cl || {}).phone || '', addr: p.addr || (cl || {}).addr || (cl || {}).city || '',
    wanted: p.wanted || '', status: 'new', lines, fee: App.S('delFee') === '' ? '' : +App.S('delFee'), note: [p.note, missing.length ? `${App.t('unknownCodes')} ${missing.join(', ')}` : ''].filter(Boolean).join(' · '), src};
}

/* ---------- liens avec les autres sections ---------- */
async function toAchats(o) {
  const def = mod('achats'); if (!def) return App.toast(App.t('noMod') + ' Achats');
  const a = await App.readMod(def); const pos = (a.data.pos ||= []), sups = a.data.suppliers || [];
  const groups = {}, none = [];
  for (const l of o.lines || []) { const p = App.get('products', l.pid); const s = p && best(p); if (!s) { none.push(l.name); continue; }
    (groups[s.supName || '?'] ||= {s, lines: []}).lines.push({desc: l.name, qty: +l.qty || 0, price: +s.price || 0}); }
  const made = [];
  for (const [name, g] of Object.entries(groups)) {
    const sup = sups.find(x => (x.name || '').toLowerCase() === name.toLowerCase()); const now = Date.now();
    const num = App.seq(pos, 'num', `BC-${App.today().slice(0, 4)}-`);
    pos.push({id: App.uid(), _c: now, _u: now, num, date: App.today(), sup: sup ? sup.id : '', supName: sup ? '' : name, project: 'CAP-GEN', status: 'draft', lines: g.lines,
      expected: g.s.lead ? App.addDays(App.today(), +g.s.lead) : '', note: `${App.t('fromCen')} ${o.num}${o.ref ? ' / ' + o.ref : ''} – ${cliName(o)}`, by: ''});
    made.push(num);
  }
  if (made.length) { await App.writeMod(def, a); o.pos = [...(o.pos || []), ...made]; if (o.status === 'new' || o.status === 'conf') o.status = 'buy'; await App.upsert('orders', o); }
  App.toast((made.length ? `${App.t('posMade')} ${made.join(', ')}` : App.t('nothingMade')) + (none.length ? ` · ${App.t('noSource')}: ${none.join(', ')}` : '')); App.closeModal(); App.render();
}
async function toLivraisons(o) {
  const def = mod('livraisons'); if (!def) return App.toast(App.t('noMod') + ' Livraisons');
  if (o.del) return App.toast(App.t('already'));
  const d = await App.readMod(def); const now = Date.now(), id = App.uid();
  (d.data.deliveries ||= []).push({id, _c: now, _u: now, date: o.wanted && o.wanted >= App.today() ? o.wanted : App.today(), slot: 'any', prio: 'n', status: 'new', client: cliName(o), phone: o.phone || '',
    place: '', addr: o.addr || '', goods: (o.lines || []).map(l => `${App.num(l.qty)} ${l.name}`).join(', ').slice(0, 200), price: o.paidBefore ? '' : oTot(o), paid: '', srcId: o.id, src: `${App.t('fromCen')} ${o.num}`});
  await App.writeMod(def, d); o.del = id; if (OPEN.includes(o.status) && o.status !== 'deliv') o.status = 'deliv'; await App.upsert('orders', o);
  App.toast(App.t('delMade')); App.closeModal(); App.render();
}
async function toVentes(o) {
  const def = mod('ventes'); if (!def) return App.toast(App.t('noMod') + ' Ventes');
  if (o.inv) return App.toast(App.t('already') + ' ' + o.inv);
  const v = await App.readMod(def); const docs = (v.data.docs ||= []), cust = v.data.customers || []; const now = Date.now();
  const c = cust.find(x => (x.name || '').toLowerCase() === cliName(o).toLowerCase());
  const lines = (o.lines || []).map(l => ({desc: l.name + (l.unit ? ' (' + l.unit + ')' : ''), qty: +l.qty || 0, price: +l.price || 0}));
  if (+o.fee) lines.push({desc: App.t('feeL'), qty: 1, price: +o.fee});
  const num = App.seq(docs, 'num', `FAC-${App.today().slice(0, 4)}-`);
  docs.push({id: App.uid(), _c: now, _u: now, num, type: 'FAC', date: App.today(), status: 'sent', cust: c ? c.id : '', custName: c ? '' : cliName(o), tax: +(v.settings || {}).tax || 0, lines, project: 'CAP-GEN', from: o.num, custRef: o.ref || ''});
  await App.writeMod(def, v); o.inv = num; await App.upsert('orders', o);
  App.toast(App.t('invMade') + ' ' + num); App.closeModal(); App.render();
}

/* ---------- fiche commande ---------- */
function confirmMsg(o) {
  return `${App.S('company')} – ${App.t('order')} ${o.num}${o.ref ? ' (' + o.ref + ')' : ''}\n` + (o.lines || []).map(l => `• ${l.name}${l.unit ? ' (' + l.unit + ')' : ''} × ${App.num(l.qty)} = ${App.money(l.qty * l.price)}`).join('\n') +
    (+o.fee ? `\n• ${App.t('feeL')} = ${App.money(o.fee)}` : '') + `\n${App.t('total')} : ${App.money(oTot(o))}` + (o.wanted ? `\n${App.t('wanted')} : ${App.fdate(o.wanted)}` : '') + `\n${App.t('confirmQ')}`;
}
function orderForm(o) {
  o = o ? JSON.parse(JSON.stringify(o)) : {date: App.today(), status: 'new', src: 'man', fee: App.S('delFee') === '' ? '' : +App.S('delFee'), lines: []};
  const cl = () => App.get('clients', App.$('#modal [name=client]').value);
  const rows = () => o.lines.map((l, i) => `<p class="lr"><span>${App.esc(l.name)}${l.unit ? ' (' + App.esc(l.unit) + ')' : ''}<br><small class="muted">${App.t('costL')} ${App.money(l.cost)} · ${App.t('price')} ${App.money(l.price)}</small></span>
    <span><input type="number" step="any" min="0" inputmode="decimal" value="${App.esc(l.qty)}" data-q="${i}" style="width:80px" aria-label="${App.t('qty')}"> <button type="button" class="ghost" data-rm="${i}" aria-label="${App.t('del')}">✕</button></span></p>`).join('') || `<p class="muted">${App.t('noLines')}</p>`;
  App.modal(`<form class="frm"><h2>${App.esc(o.num || App.t('newOrder'))}</h2><div class="grid">
    ${App.fieldInput({k: 'date', l: 'date', t: 'date', req: true}, o.date)}${App.fieldInput({k: 'client', l: 'client', t: 'select', opts: cliOpts}, o.client)}
    ${App.fieldInput({k: 'clientName', l: 'clientFree'}, o.clientName)}${App.fieldInput({k: 'phone', l: 'phone', t: 'tel'}, o.phone)}
    ${App.fieldInput({k: 'ref', l: 'cliRef'}, o.ref)}${App.fieldInput({k: 'wanted', l: 'wanted', t: 'date'}, o.wanted)}
    ${App.fieldInput({k: 'addr', l: 'addr', wide: true}, o.addr)}${App.fieldInput({k: 'fee', l: 'feeL', t: 'money'}, o.fee)}${App.fieldInput({k: 'status', l: 'status', t: 'select', opts: OS}, o.status)}</div>
    <h3 style="margin-top:16px">${App.t('lines')}</h3><div id="ol">${rows()}</div>
    <div class="row wrap">${App.fieldInput({k: 'addp', l: 'addProd', t: 'select', opts: prodOpts})}</div>
    ${App.fieldInput({k: 'note', l: 'note', t: 'textarea', wide: true}, o.note)}<p class="totbig" id="tt"></p>
    <div class="row end wrap">${o.id ? `<button type="button" class="danger left" data-del>${App.t('del')}</button>` : ''}<button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form');
    const upd = () => { o.fee = fm.elements.fee.value === '' ? '' : +fm.elements.fee.value; s.querySelector('#tt').textContent = `${App.t('total')} ${App.money(oTot(o))} · ${App.t('marginL')} ${App.money(oMargin(o))}`; };
    const draw = () => { s.querySelector('#ol').innerHTML = rows();
      s.querySelectorAll('[data-q]').forEach(x => x.oninput = () => { o.lines[+x.dataset.q].qty = +x.value || 0; upd(); });
      s.querySelectorAll('[data-rm]').forEach(x => x.onclick = () => { o.lines.splice(+x.dataset.rm, 1); draw(); }); upd(); };
    fm.elements.addp.onchange = () => { const p = App.get('products', fm.elements.addp.value); if (!p) return;
      o.lines.push({pid: p.id, code: p.code, name: p.name, unit: p.unit || '', qty: +p.minQty || 1, price: price(p, cl()), cost: cost(p)}); fm.elements.addp.value = ''; draw(); };
    fm.elements.fee.oninput = upd; draw();
    s.querySelector('[data-x]').onclick = App.closeModal;
    const del = s.querySelector('[data-del]'); if (del) del.onclick = async () => { if (await App.ask(App.t('confirmDel'))) { await App.remove('orders', o.id); App.closeModal(); App.render(); } };
    fm.onsubmit = async e => { e.preventDefault(); if (!o.lines.length) return App.toast(App.t('needLine'));
      for (const k of ['date', 'client', 'clientName', 'phone', 'ref', 'wanted', 'addr', 'status', 'note']) o[k] = fm.elements[k].value.trim();
      if (!o.client && !o.clientName) return App.toast(App.t('needClient'));
      if (!o.num) o.num = App.seq(App.data.orders, 'num', `CEN-${o.date.slice(0, 4)}-`);
      await App.upsert('orders', o); App.closeModal(); App.toast(App.t('saved')); orderView(o.id); App.render(); };
  });
}
function orderView(id) {
  const o = App.get('orders', id); if (!o) return;
  const phone = o.phone || (App.get('clients', o.client) || {}).phone;
  App.modal(`<h2>${App.t('order')} ${App.esc(o.num)}</h2><p class="muted">${App.fdate(o.date)} · ${App.esc(cliName(o))}${o.ref ? ' · ' + App.esc(o.ref) : ''} · <span class="chip">${App.esc(App.lbl(OS, o.status))}</span></p>
    ${o.note ? `<p class="warn">${App.esc(o.note)}</p>` : ''}
    <table><thead><tr><th>${App.t('item')}</th><th>${App.t('qty')}</th><th>${App.t('costL')}</th><th>${App.t('price')}</th><th>${App.t('total')}</th></tr></thead><tbody>${(o.lines || []).map(l => `<tr><td>${App.esc(l.name)}${l.unit ? ' (' + App.esc(l.unit) + ')' : ''}${l.pid ? '' : ' <span class="chip bad">?</span>'}</td><td class="n">${App.num(l.qty)}</td><td class="n">${App.money(l.cost)}</td><td class="n">${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('')}
    ${+o.fee ? `<tr><td colspan="4">${App.t('feeL')}</td><td class="n">${App.money(o.fee)}</td></tr>` : ''}</tbody></table>
    <p class="totbig">${App.money(oTot(o))}</p><p class="lr"><span>${App.t('costTot')}</span><b>${App.money(oCost(o))}</b></p><p class="lr"><span>${App.t('marginL')}</span><b>${App.money(oMargin(o))}</b></p>
    ${o.wanted ? `<p class="lr"><span>${App.t('wanted')}</span><b>${App.fdate(o.wanted)}</b></p>` : ''}${o.addr ? `<p class="lr"><span>${App.t('addr')}</span><b>${App.esc(o.addr)}</b></p>` : ''}
    <p class="lr"><span>${App.t('links')}</span><b>${[...(o.pos || []), o.del ? '🚚 ' + App.t('tDelS') : '', o.inv || ''].filter(Boolean).map(App.esc).join(' · ') || '—'}</b></p>
    <h3 style="margin-top:14px">${App.t('steps')}</h3>
    <div class="row wrap">${phone ? `<a class="btn ghost" target="_blank" rel="noopener" data-a="wa" href="${App.esc(App.wa(confirmMsg(o), phone))}">1 · WhatsApp ${App.t('toClient')}</a>` : ''}
    <button class="ghost" data-a="ach">2 · 📦 ${App.t('mkPo')}</button><button class="ghost" data-a="ready">3 · ${App.t('atDepot')}</button>
    <button class="ghost" data-a="liv">4 · 🚚 ${App.t('mkDel')}</button><button class="ghost" data-a="ven">5 · 🧾 ${App.t('mkInv')}</button></div>
    <div class="row wrap"><button class="ghost" data-a="print">🖨 ${App.t('printPdf')}</button><button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>
    <p class="muted" style="margin-top:10px">${App.t('flowHelp')}</p>`, s => {
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => {
      const a = b.dataset.a;
      if (a === 'x') App.closeModal(); else if (a === 'edit') orderForm(o);
      else if (a === 'wa') { if (o.status === 'new') { o.status = 'conf'; await App.upsert('orders', o); App.render(); } }
      else if (a === 'ach') await toAchats(o); else if (a === 'liv') await toLivraisons(o); else if (a === 'ven') await toVentes(o);
      else if (a === 'ready') { o.status = 'ready'; await App.upsert('orders', o); App.toast(App.t('saved')); orderView(o.id); App.render(); }
      else if (a === 'print') App.print(`<div class="pdoc"><div class="hd"><div>${App.coHtml()}</div><div><h2>${App.t('order')}</h2>N° ${App.esc(o.num)}<br>${App.fdate(o.date)}</div></div>
        <p><b>${App.t('client')}</b><br>${App.esc(cliName(o))}${o.phone ? '<br>' + App.esc(o.phone) : ''}${o.addr ? '<br>' + App.esc(o.addr) : ''}</p>
        <table><thead><tr><th>${App.t('item')}</th><th>${App.t('qty')}</th><th>${App.t('price')}</th><th>${App.t('total')}</th></tr></thead><tbody>${(o.lines || []).map(l => `<tr><td>${App.esc(l.name)}${l.unit ? ' (' + App.esc(l.unit) + ')' : ''}</td><td class="n">${App.num(l.qty)}</td><td class="n">${App.money(l.price)}</td><td class="n">${App.money(l.qty * l.price)}</td></tr>`).join('')}
        ${+o.fee ? `<tr><td colspan="3">${App.t('feeL')}</td><td class="n">${App.money(o.fee)}</td></tr>` : ''}<tr><td colspan="3"><b>${App.t('total')}</b></td><td class="n"><b>${App.money(oTot(o))}</b></td></tr></tbody></table>
        ${o.wanted ? `<p>${App.t('wanted')}: ${App.fdate(o.wanted)}</p>` : ''}</div>`);
    });
  });
}

/* ---------- fiche produit avec ses sources ---------- */
function prodView(id) {
  const p = App.get('products', id); if (!p) return; const b = best(p), m = mkOf(p);
  const ss = srcOf(p).sort((x, y) => (okSrc(y) - okSrc(x)) || landed(x) - landed(y));
  App.modal(`<h2>${App.esc(p.code || '')} · ${App.esc(pName(p))}</h2><p class="muted">${App.esc(catOf(p).name || '')}${p.spec ? ' · ' + App.esc(p.spec) : ''}</p>
    <p class="lr"><span>${App.t('bestCost')}</span><b>${b ? App.money(landed(b)) + ' · ' + App.esc(b.supName || '') : '—'}</b></p>
    <p class="lr"><span>${App.t('markupL')}</span><b>${m == null ? `<span class="neg">${App.t('noMarkup')}</span>` : App.num(m) + ' %'}</b></p>
    <p class="lr"><span>${App.t('salePrice')}</span><b>${price(p) ? App.money(price(p)) : '—'}</b></p>
    <h3 style="margin-top:14px">${App.t('tSrc')} (${ss.length})</h3>
    ${ss.length ? ss.map(s => `<div class="card"><div class="ct" data-s="${App.esc(s.id)}" role="button" tabindex="0"><b>${s === b ? '✓ ' : ''}${App.esc(s.supName || '?')} <span class="chip">${App.esc(App.lbl(SRC, s.kind))}</span>${stale(s) ? ` <span class="chip bad">${App.t('staleL')}</span>` : ''}${okSrc(s) ? '' : ` <span class="chip bad">${App.t('noPrice')}</span>`}</b>
      <small>${okSrc(s) ? App.money(s.price) + (+s.transport ? ' + ' + App.money(s.transport) + ' ' + App.t('transpS') : '') : ''}${s.city ? ' · ' + App.esc(s.city) : ''}${s.lead ? ' · ' + App.esc(s.lead) + ' ' + App.t('daysS') : ''}${s.rel ? ' · ' + '★'.repeat(+s.rel) : ''}${s.verified ? ' · ' + App.t('verifiedS') + ' ' + App.fdate(s.verified) : ''}</small></div>
      <div class="ca">${s.url && /^https?:\/\//i.test(s.url) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(s.url)}" aria-label="web">🌐</a>` : ''}${s.phone ? `<a class="btn ghost" href="tel:${App.esc(s.phone)}" aria-label="tel">📞</a>` : ''}</div></div>`).join('') : `<p class="muted">${App.t('noSrcYet')}</p>`}
    <div class="row wrap"><button class="pri" data-a="add">+ ${App.t('addSrc')}</button><a class="btn ghost" href="#centrale/find" data-a="find">🔎 ${App.t('tFind')}</a><button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    s.querySelectorAll('[data-s]').forEach(x => { const op = () => App.form('sources', App.get('sources', x.dataset.s)); x.onclick = op; x.onkeydown = e => { if (e.key === 'Enter') op(); }; });
    s.querySelector('[data-a=add]').onclick = () => App.form('sources', {product: p.id, active: '1', verified: App.today()});
    s.querySelector('[data-a=find]').onclick = () => { FINDQ = p.name; App.closeModal(); };
    s.querySelector('[data-a=edit]').onclick = () => App.form('products', p);
    s.querySelector('[data-a=x]').onclick = App.closeModal;
  });
}

/* ---------- onglets ---------- */
function vDash() {
  const m = App.today().slice(0, 7), act = App.data.orders.filter(o => o.status !== 'cancel');
  const open = act.filter(o => OPEN.includes(o.status)), month = act.filter(o => (o.date || '').startsWith(m));
  const noSrc = App.data.products.filter(p => p.active !== '0' && !best(p)), st = App.data.sources.filter(s => s.active !== '0' && stale(s));
  const needs = App.data.needs.filter(n => n.status === 'open' || n.status === 'search');
  const mkMissing = App.S('markup') === '' && App.data.cats.some(c => c.markup === '' || c.markup == null);
  return {html: App.kpis([{v: open.length, l: 'kOpen', c: open.length ? 'a' : ''}, {v: App.money(App.sum(month, oTot)), l: 'kSalesM'}, {v: App.money(App.sum(month, oMargin)), l: 'kMarginM'},
      {v: App.data.products.length, l: 'kProds'}, {v: noSrc.length, l: 'kNoSrc', c: noSrc.length ? 'bad' : ''}, {v: needs.length, l: 'kNeeds'}]) +
    (mkMissing || !App.data.cats.length ? `<p class="warn">${App.t('setupHint')} <a href="#centrale/cats">${App.t('tCats')}</a></p>` : '') +
    `<div class="row wrap" style="margin:0 0 16px"><button class="pri" data-n>+ ${App.t('newOrder')}</button><a class="btn ghost" href="#centrale/import">📥 ${App.t('tImport')}</a><a class="btn ghost" href="#centrale/find">🔎 ${App.t('tFind')}</a><a class="btn ghost" href="#centrale/share">📤 ${App.t('tShare')}</a></div>
    <div class="box"><h3>${App.t('toProcess')}</h3>${open.sort((a, b) => (a.wanted || a.date) > (b.wanted || b.date) ? 1 : -1).map(o => `<p class="lr" data-o="${App.esc(o.id)}" style="cursor:pointer"><span>${App.esc(o.num)} · ${App.esc(cliName(o))} <span class="chip">${App.esc(App.lbl(OS, o.status))}</span>${o.wanted ? ' · ' + App.fdate(o.wanted) : ''}</span><b>${App.money(oTot(o))}</b></p>`).join('') || `<p class="muted">${App.t('noOpen')}</p>`}</div>
    <div class="box"><h3>${App.t('prodNoSrc')}</h3>${noSrc.map(p => `<p class="lr" data-p="${App.esc(p.id)}" style="cursor:pointer"><span>${App.esc(p.code || '')} · ${App.esc(pName(p))}</span><b class="neg">${App.t('noSource')}</b></p>`).join('') || `<p class="muted">${App.t('allSrc')}</p>`}</div>
    <div class="box"><h3>${App.t('staleT')}</h3>${st.map(s => `<p class="lr"><span>${App.esc((App.get('products', s.product) || {}).name || '')} · ${App.esc(s.supName || '')}</span><b>${App.fdate(s.verified)}</b></p>`).join('') || `<p class="muted">${App.t('noStale')}</p>`}</div>`,
    bind(root) { root.querySelector('[data-n]').onclick = () => orderForm(); root.querySelectorAll('[data-o]').forEach(x => x.onclick = () => orderView(x.dataset.o)); root.querySelectorAll('[data-p]').forEach(x => x.onclick = () => prodView(x.dataset.p)); }};
}
function vOrders() {
  const lv = App.listView('orders', {sort: 'num', dir: -1, filterBy: 'status', noAdd: true, rowClass: r => r.status === 'cancel' ? 'ex' : r.wanted && OPEN.includes(r.status) && App.daysLeft(r.wanted) < 0 ? 'late' : ''});
  return {html: `<div class="row wrap" style="margin:0 0 10px"><button class="pri" data-n>+ ${App.t('newOrder')}</button><a class="btn ghost" href="#centrale/import">📥 ${App.t('tImport')}</a><button class="ghost" data-sv>⇅ ${App.t('srvPull')}</button></div>` + lv.html, bind(root) {
    lv.bind(root); root.querySelector('[data-n]').onclick = () => orderForm(); root.querySelector('[data-sv]').onclick = () => Srv.pullOrders();
    root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => orderView(tr.dataset.id); tr.onkeydown = e => { if (e.key === 'Enter') orderView(tr.dataset.id); }; }); }};
}
function vImport() {
  const st = App.view.state; const found = parse(st.text || '');
  return {html: `<div class="box"><p>${App.t('impHelp')}</p><textarea id="paste" rows="8" style="width:100%" placeholder="*Commande à CAPROFIS*&#10;…&#10;#CPO1 …">${App.esc(st.text || '')}</textarea>
    <div class="row wrap"><button class="pri" data-r>${App.t('read')}</button><button class="ghost" data-c>${App.t('clear')}</button></div></div>
    ${st.read ? (found.length ? `<div class="box"><h3>${found.length} ${App.t('ordersFound')}</h3>${found.map(p => { const dup = App.data.orders.some(o => o.ref === p.ref); return `<p class="lr"><span><b>${App.esc(p.ref)}</b> · ${App.esc(p.name || p.code || '?')} · ${p.items.length} ${App.t('linesS')}${p.wanted ? ' · ' + App.fdate(p.wanted) : ''}</span><b>${dup ? `<span class="chip">${App.t('dup')}</span>` : `<span class="chip ok">${App.t('newS')}</span>`}</b></p>`; }).join('')}
      <div class="row end"><button class="pri" data-s>${App.t('saveNew')}</button></div></div>` : `<p class="warn">${App.t('noneFound')}</p>`) : ''}`,
    bind(root) { const ta = root.querySelector('#paste'); ta.oninput = () => { st.text = ta.value; st.read = false; };
      root.querySelector('[data-r]').onclick = () => { st.text = ta.value; st.read = true; App.render(); };
      root.querySelector('[data-c]').onclick = () => { st.text = ''; st.read = false; App.render(); };
      const sv = root.querySelector('[data-s]'); if (sv) sv.onclick = async () => { let n = 0, last = null;
        for (const p of found) { if (App.data.orders.some(o => o.ref === p.ref)) continue; const o = toOrder(p, 'wa'); o.num = App.seq(App.data.orders, 'num', `CEN-${o.date.slice(0, 4)}-`); last = await App.upsert('orders', o); n++; }
        st.text = ''; st.read = false; App.toast(`+${n} ${App.t('imported')}`); App.go('orders'); if (n === 1 && last) setTimeout(() => orderView(last.id), 50); }; }};
}
let FINDQ = '';
/* recherche de fournisseurs : sources déjà connues + liens de recherche sur internet (aucun prix inventé) */
function vFind() {
  const q = FINDQ.trim(), ql = norm(q), area = App.S('area') || 'Bafoussam';
  const known = ql ? App.data.sources.filter(s => { const p = App.get('products', s.product) || {}; return [p.name, p.code, p.spec, s.supName, s.city, s.note].some(x => norm(x).includes(ql)); }) : [];
  const prods = ql ? App.data.products.filter(p => [p.name, p.code, p.spec].some(x => norm(x).includes(ql))) : [];
  const E = encodeURIComponent;
  const links = q ? [
    ['🗺', App.t('lMaps').replace('{a}', area), `https://www.google.com/maps/search/${E(q + ' ' + area + ' Cameroun')}`],
    ['🔎', App.t('lWebCm'), `https://www.google.com/search?q=${E(q + ' prix Cameroun')}`],
    ['📒', App.t('lGoAfrica'), `https://www.google.com/search?q=${E(q + ' site:goafricaonline.com/cm')}`],
    ['💬', App.t('lFb'), `https://www.facebook.com/marketplace/search/?query=${E(q)}`],
    ['🌍', App.t('lAlibaba'), `https://www.alibaba.com/trade/search?SearchText=${E(q)}`],
    ['🇮🇹', App.t('lEu'), `https://www.google.com/search?q=${E(q + ' fornitore ingrosso')}`]] : [];
  return {html: `<div class="box"><p>${App.t('findHelp')}</p><div class="bar"><input type="search" class="q" id="fq" placeholder="${App.t('findPh')}" value="${App.esc(q)}" aria-label="${App.t('tFind')}"><button class="pri" data-go>${App.t('search')}</button></div></div>
    ${q ? `<div class="box"><h3>${App.t('knownSrc')} (${known.length})</h3>${known.map(s => { const p = App.get('products', s.product) || {}; return `<p class="lr" data-p="${App.esc(p.id || '')}" style="cursor:pointer"><span>${App.esc(p.name || '')} · ${App.esc(s.supName || '')}${s.city ? ' · ' + App.esc(s.city) : ''}</span><b>${okSrc(s) ? App.money(landed(s)) : '—'}</b></p>`; }).join('') || `<p class="muted">${App.t('noKnown')}</p>`}
      ${prods.filter(p => !known.some(s => s.product === p.id)).map(p => `<p class="lr" data-p="${App.esc(p.id)}" style="cursor:pointer"><span>${App.esc(pName(p))}</span><b class="neg">${App.t('noSource')}</b></p>`).join('')}</div>
    <div class="box"><h3>${App.t('webSearch')}</h3><p class="muted">${App.t('webHelp')}</p><div class="cards">${links.map(([i, l, u]) => `<a class="card" style="text-decoration:none;color:inherit" target="_blank" rel="noopener" href="${App.esc(u)}"><span aria-hidden="true">${i}</span><span class="ct"><b>${App.esc(l)}</b><small>${App.esc(new URL(u).host)}</small></span></a>`).join('')}</div>
      <div class="row wrap"><button class="pri" data-src>+ ${App.t('addSrcFound')}</button><button class="ghost" data-need>+ ${App.t('addNeed')}</button></div></div>` : ''}`,
    bind(root) { const i = root.querySelector('#fq'); const go = () => { FINDQ = i.value; App.render(); };
      root.querySelector('[data-go]').onclick = go; i.onkeydown = e => { if (e.key === 'Enter') go(); };
      root.querySelectorAll('[data-p]').forEach(x => x.onclick = () => x.dataset.p && prodView(x.dataset.p));
      const s = root.querySelector('[data-src]'); if (s) s.onclick = () => { const p = prods[0]; App.form('sources', {product: p ? p.id : '', active: '1', verified: App.today(), note: q}); };
      const n = root.querySelector('[data-need]'); if (n) n.onclick = () => App.form('needs', {date: App.today(), what: q, status: 'search'}); }};
}
/* catalogue client : prix de vente seulement (jamais les coûts ni les fournisseurs) */
function catalogObj() {
  return {app: 'CAPROFIS', kind: 'catalog', v: 1, at: new Date().toISOString(), from: {company: App.S('company'), phone: App.S('cenPhone') || ''},
    cats: App.data.cats.map(c => ({id: c.id, name: c.name})),
    items: App.data.products.filter(p => p.active !== '0' && price(p)).map(p => ({code: p.code, name: p.name, cat: catOf(p).name || '', unit: p.unit || '', price: price(p), minQty: p.minQty || '', spec: p.spec || '', lead: (best(p) || {}).lead || ''}))};
}
function vShare() {
  const c = catalogObj(), off = App.data.products.filter(p => p.active !== '0' && !price(p));
  const txt = `*${App.S('company')} – ${App.t('catT')}* (${App.fdate(App.today())})\n` + c.items.map(i => `${i.code} · ${i.name}${i.unit ? ' (' + i.unit + ')' : ''} : ${App.money(i.price)}`).join('\n') + `\n${App.t('catFoot')}`;
  return {html: `<div class="box"><p>${App.t('shareHelp')}</p>${App.kpis([{v: c.items.length, l: 'kInCat', c: 'a'}, {v: off.length, l: 'kOffCat', c: off.length ? 'bad' : ''}])}
    ${App.S('cenPhone') ? '' : `<p class="warn">${App.t('noCenPhone')} <a href="#centrale/settings">⚙</a></p>`}
    <div class="row wrap"><button class="pri" data-j>⬇ ${App.t('dlCat')}</button><button class="ghost" data-t>💬 ${App.t('shareTxt')}</button><button class="ghost" data-p>🖨 ${App.t('printCat')}</button><button class="ghost" data-sv>⇅ ${App.t('srvPush')}</button></div></div>
    ${off.length ? `<div class="box"><h3>${App.t('offT')}</h3>${off.map(p => `<p class="lr"><span>${App.esc(pName(p))}</span><b class="neg">${best(p) ? App.t('noMarkup') : App.t('noSource')}</b></p>`).join('')}</div>` : ''}`,
    bind(root) {
      root.querySelector('[data-j]').onclick = () => App.download(`CAPROFIS_catalogo_${App.today()}.json`, JSON.stringify(c, null, 1), 'application/json');
      root.querySelector('[data-t]').onclick = () => App.shareText(txt);
      root.querySelector('[data-sv]').onclick = () => Srv.pushCatalog(c);
      root.querySelector('[data-p]').onclick = () => App.print(`<div class="pdoc"><div class="hd"><div>${App.coHtml()}</div><div><h2>${App.t('catT')}</h2>${App.fdate(App.today())}</div></div>
        <table><thead><tr><th>${App.t('code')}</th><th>${App.t('item')}</th><th>${App.t('unit')}</th><th>${App.t('price')}</th></tr></thead><tbody>${c.items.map(i => `<tr><td>${App.esc(i.code)}</td><td>${App.esc(i.name)}${i.spec ? '<br><small>' + App.esc(i.spec) + '</small>' : ''}</td><td>${App.esc(i.unit)}</td><td class="n">${App.money(i.price)}</td></tr>`).join('')}</tbody></table>
        <p>${App.t('catFoot')}${App.S('cenPhone') ? ' WhatsApp : ' + App.esc(App.S('cenPhone')) : ''}</p></div>`);
    }};
}
/* ---------- côté client : « Commander à CAPROFIS » (marche dans toute installation de l'application) ---------- */
function vShop() {
  const st = App.view.state, items = App.data.shop, q = norm(st.q || ''), catF = st.cat || '';
  const cats = [...new Set(items.map(i => i.cat).filter(Boolean))].sort();
  const list = items.filter(i => (!catF || i.cat === catF) && (!q || norm(`${i.code} ${i.name} ${i.spec}`).includes(q)));
  const tot = App.sum(CART, l => l.qty * l.price), info = App.S('_catFrom') || {};
  return {html: `<p class="muted">${App.t('shopHelp')}</p>
    <div class="box"><p class="lr"><span>${App.t('catLoaded')}</span><b>${items.length ? `${items.length} · ${App.fdate((App.S('_catAt') || '').slice(0, 10))}${info.company ? ' · ' + App.esc(info.company) : ''}` : '—'}</b></p>
      <div class="row wrap"><label class="btn ghost">📂 ${App.t('loadCat')}<input type="file" accept=".json,application/json" hidden data-f></label><button class="ghost" data-own>${App.t('useOwn')}</button><button class="ghost" data-sv>⇅ ${App.t('srvCat')}</button></div></div>
    ${items.length ? `<div class="bar"><input type="search" class="q" placeholder="${App.t('search')}" value="${App.esc(st.q || '')}" aria-label="${App.t('search')}">${cats.length ? `<select class="flt" aria-label="${App.t('catL')}"><option value="">${App.t('all')}</option>${cats.map(c => `<option${c === catF ? ' selected' : ''}>${App.esc(c)}</option>`).join('')}</select>` : ''}</div>
      <div class="prods">${list.map(i => `<button type="button" data-p="${App.esc(i.code)}"><b>${App.esc(i.name)}</b><small>${App.money(i.price)}${i.unit ? ' / ' + App.esc(i.unit) : ''}</small>${i.minQty ? `<small>min ${App.esc(i.minQty)}</small>` : ''}</button>`).join('') || `<p class="muted">${App.t('empty')}</p>`}</div>` : `<p class="empty">${App.t('noCat')}</p>`}
    <div class="cart"><h3>🛒 ${App.t('cart')}</h3>${CART.length ? CART.map((l, i) => `<p class="lr"><span>${App.esc(l.name)}${l.unit ? ' (' + App.esc(l.unit) + ')' : ''}</span><span><button class="ghost" data-m="${i}" aria-label="-">−</button> <input type="number" step="any" min="0" inputmode="decimal" value="${App.esc(l.qty)}" data-q="${i}" style="width:70px" aria-label="${App.t('qty')}"> <button class="ghost" data-pl="${i}" aria-label="+">+</button> <b>${App.money(l.qty * l.price)}</b></span></p>`).join('') : `<p class="muted">${App.t('cartEmpty')}</p>`}
      <p class="totbig">${App.money(tot)}</p><p class="muted">${App.t('estNote')}</p>
      <div class="grid">${App.fieldInput({k: 'sname', l: 'mClient'}, st.name ?? App.S('myName') ?? '')}${App.fieldInput({k: 'stel', l: 'mTel', t: 'tel'}, st.tel ?? App.S('myTel') ?? '')}
      ${App.fieldInput({k: 'saddr', l: 'mPlace'}, st.addr ?? App.S('myAddr') ?? '')}${App.fieldInput({k: 'swant', l: 'wanted', t: 'date'}, st.wanted || '')}${App.fieldInput({k: 'snote', l: 'note', wide: true}, st.note || '')}</div>
      <div class="row end wrap"><button class="ghost" data-clr>${App.t('clear')}</button><button class="pri" data-send ${CART.length ? '' : 'disabled'}>💬 ${App.t('sendWa')}</button>${App.S('serverUrl') ? `<button class="pri" data-srv ${CART.length ? '' : 'disabled'}>⇅ ${App.t('sendSrv')}</button>` : ''}</div></div>
    <div class="box"><h3>${App.t('myOrders')}</h3>${App.data.myorders.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(o => `<p class="lr" data-mo="${App.esc(o.id)}" style="cursor:pointer"><span>${App.fdate(o.date)} · ${App.esc(o.ref)} · ${(o.lines || []).length} ${App.t('linesS')} <span class="chip">${App.esc(App.lbl(MS, o.status))}</span></span><b>${App.money(o.total)}</b></p>`).join('') || `<p class="muted">${App.t('empty')}</p>`}</div>`,
    bind(root) {
      const keep = () => { const f = k => (root.querySelector('#f_' + k) || {}).value; st.name = f('sname'); st.tel = f('stel'); st.addr = f('saddr'); st.wanted = f('swant'); st.note = f('snote'); };
      root.querySelectorAll('.grid input').forEach(x => x.oninput = keep);
      root.querySelector('[data-f]').onchange = async e => { const file = e.target.files[0]; if (!file) return;
        try { const o = JSON.parse(await file.text()); await loadCatalog(o); } catch (err) { App.toast(App.t('badFile')); } };
      root.querySelector('[data-own]').onclick = () => loadCatalog(catalogObj());
      root.querySelector('[data-sv]').onclick = () => Srv.pullCatalog();
      const q = root.querySelector('.q'); if (q) q.oninput = () => { st.q = q.value; App.render(true); };
      const fl = root.querySelector('.flt'); if (fl) fl.onchange = () => { st.cat = fl.value; App.render(); };
      root.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const i = items.find(x => x.code === b.dataset.p); const l = CART.find(x => x.code === i.code);
        if (l) l.qty += 1; else CART.push({code: i.code, name: i.name, unit: i.unit, price: +i.price || 0, qty: +i.minQty || 1}); keep(); App.render(); });
      root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const l = CART[+b.dataset.m]; l.qty--; if (l.qty <= 0) CART.splice(+b.dataset.m, 1); keep(); App.render(); });
      root.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => { CART[+b.dataset.pl].qty++; keep(); App.render(); });
      root.querySelectorAll('[data-q]').forEach(b => b.onchange = () => { const v = +b.value || 0; if (v <= 0) CART.splice(+b.dataset.q, 1); else CART[+b.dataset.q].qty = v; keep(); App.render(); });
      root.querySelector('[data-clr]').onclick = () => { CART = []; App.render(); };
      const mk = () => { keep(); const code = App.S('myCode') || '', d = new Date();
        return {ref: `${code ? safeCode(code) + '-' : ''}${String(d.getFullYear()).slice(2)}${App.pad(d.getMonth() + 1)}${App.pad(d.getDate())}-${App.pad(d.getHours())}${App.pad(d.getMinutes())}${App.pad(d.getSeconds())}`,
          code: safeCode(code), wanted: st.wanted || '', name: (st.name || '').trim(), tel: (st.tel || '').trim(), addr: (st.addr || '').trim(), note: (st.note || '').trim(), lines: CART.map(l => ({...l}))}; };
      const done = async (o, via) => { await App.upsert('myorders', {date: App.today(), ref: o.ref, lines: o.lines, total: App.sum(o.lines, l => l.qty * l.price), status: 'sent', via});
        for (const k of ['name', 'tel', 'addr']) if (o[k]) App.settings['my' + k[0].toUpperCase() + k.slice(1)] = o[k]; await App.persist('settings'); CART = []; st.note = ''; st.wanted = ''; App.render(); };
      root.querySelector('[data-send]').onclick = async () => { const o = mk(); if (!o.name || !o.tel) return App.toast(App.t('needNameTel'));
        const ph = (App.S('_catFrom') || {}).phone || App.S('cenPhone'); window.open(App.wa(orderMsg(o), ph || ''), '_blank', 'noopener'); await done(o, 'wa'); App.toast(App.t('waOpened')); };
      const sv = root.querySelector('[data-srv]'); if (sv) sv.onclick = async () => { const o = mk(); if (!o.name || !o.tel) return App.toast(App.t('needNameTel')); if (await Srv.pushOrder(o)) await done(o, 'srv'); };
      root.querySelectorAll('[data-mo]').forEach(x => x.onclick = () => App.form('myorders', App.get('myorders', x.dataset.mo)));
    }};
}
async function loadCatalog(o) {
  if (!o || o.kind !== 'catalog' || !Array.isArray(o.items)) return App.toast(App.t('badFile'));
  App.data.shop = o.items.filter(i => i && i.code && i.name).map(i => ({id: String(i.code), code: String(i.code), name: String(i.name), cat: String(i.cat || ''), unit: String(i.unit || ''), price: +i.price || 0, minQty: i.minQty || '', spec: String(i.spec || '')}));
  await App.persist('shop'); App.settings._catAt = o.at || new Date().toISOString(); App.settings._catFrom = o.from || {}; await App.persist('settings');
  App.toast(`${App.data.shop.length} ${App.t('catOk')}`); App.render();
}

/* ---------- phase 2 : synchronisation par serveur (à brancher quand le serveur CAPROFIS sera installé) ----------
   Contrat prévu (voir 22-GES-04) : GET {url}/catalog → catalogue ; PUT {url}/catalog ; POST {url}/orders → commande ; GET {url}/orders?since=ISO → commandes reçues.
   En-tête Authorization: Bearer <clé>. Tant que l'adresse est vide, rien n'est envoyé. */
const Srv = {
  url() { return String(App.S('serverUrl') || '').replace(/\/+$/, ''); },
  async call(path, opts = {}) {
    const u = Srv.url(); if (!u) { App.toast(App.t('srvNone')); return null; }
    if (!/^https:\/\//i.test(u)) { App.toast(App.t('srvHttps')); return null; }
    try { const r = await fetch(u + path, {...opts, headers: {'Content-Type': 'application/json', ...(App.S('serverKey') ? {Authorization: 'Bearer ' + App.S('serverKey')} : {})}});
      if (!r.ok) throw new Error('HTTP ' + r.status); const t = await r.text(); return t ? JSON.parse(t) : {}; }
    catch (e) { App.toast(App.t('srvErr') + ' ' + e.message); return null; }
  },
  async test() { const r = await Srv.call('/health'); if (r) App.toast(App.t('srvOk')); },
  async pushCatalog(c) { if (await Srv.call('/catalog', {method: 'PUT', body: JSON.stringify(c)})) App.toast(App.t('srvSent')); },
  async pullCatalog() { const r = await Srv.call('/catalog'); if (r) await loadCatalog(r); },
  async pushOrder(o) { const r = await Srv.call('/orders', {method: 'POST', body: JSON.stringify({...o, text: orderMsg(o)})}); if (r) App.toast(App.t('srvSent')); return !!r; },
  async pullOrders() {
    const r = await Srv.call('/orders?since=' + encodeURIComponent(App.S('_srvSince') || '')); if (!r) return;
    let n = 0; for (const p of (Array.isArray(r) ? r : r.items || [])) { if (!p || !p.ref || App.data.orders.some(o => o.ref === p.ref)) continue;
      const o = toOrder({ref: p.ref, code: p.code || '', wanted: p.wanted || '', name: p.name, tel: p.tel, addr: p.addr, note: p.note, items: (p.lines || []).map(l => ({code: l.code, qty: +l.qty || 0}))}, 'srv');
      o.num = App.seq(App.data.orders, 'num', `CEN-${o.date.slice(0, 4)}-`); await App.upsert('orders', o); n++; }
    await App.setSetting('_srvSince', new Date().toISOString()); App.toast(n ? `+${n} ${App.t('imported')}` : App.t('nothingNew')); App.render();
  }
};
function vServer() {
  return {html: `<div class="box"><p>${App.t('srvHelp')}</p><p class="lr"><span>${App.t('srvAddr')}</span><b>${App.esc(Srv.url() || App.t('srvNotSet'))}</b></p>
    <div class="row wrap"><a class="btn ghost" href="#centrale/settings">⚙ ${App.t('settings')}</a><button class="ghost" data-t ${Srv.url() ? '' : 'disabled'}>${App.t('srvTest')}</button></div></div>
    <div class="box"><h3>${App.t('srvContract')}</h3><pre class="rep">GET  /health
GET  /catalog            → {kind:"catalog", items:[{code,name,unit,price,…}]}
PUT  /catalog            ← ${App.t('srvFromCen')}
POST /orders             ← {ref, code, wanted, name, tel, addr, note, lines:[{code,qty}]}
GET  /orders?since=ISO   → [${App.t('srvOrders')}]
Authorization: Bearer &lt;${App.t('srvKeyL')}&gt;</pre></div>`,
    bind(root) { root.querySelector('[data-t]').onclick = () => Srv.test(); }};
}

App.register({
  icon: '🛍', color: '#0f6e6e', title: {fr: 'Centrale d\'achats', en: 'Purchasing centre', it: 'Centrale acquisti'},
  desc: {fr: 'Sources d\'approvisionnement, marge, commandes des gestionnaires reliés', en: 'Supply sources, mark-up, orders from linked apps', it: 'Fonti di approvvigionamento, ricarico, ordini dai gestionali collegati'},
  id: 'centrale', code: 'CEN', version: '1.0 – 2026-12-20',
  /* code gérant actif et non saisi : « Commander » en premier, plus « Synthèse » pour saisir le code (installations des clients reliés) */
  tabFilter: all => App.g.mgrPin && !App.unlocked ? ['shop', 'dash'].map(id => all.find(t => t.id === id)) : all,
  settingsDefaults: {markup: '', round: 25, delFee: '', staleDays: 90, area: 'Bafoussam', cenPhone: '', myCode: '', serverUrl: '', serverKey: ''},
  settingsFields: [{k: 'markup', l: 'mkDef', t: 'num', help: 'mkDefH'}, {k: 'round', l: 'roundL', t: 'num', help: 'roundH'}, {k: 'delFee', l: 'delFeeL', t: 'money', help: 'delFeeH'},
    {k: 'staleDays', l: 'staleDaysL', t: 'num'}, {k: 'area', l: 'areaL', help: 'areaH'}, {k: 'cenPhone', l: 'cenPhoneL', t: 'tel', help: 'cenPhoneH'}, {k: 'myCode', l: 'myCodeL', help: 'myCodeH'},
    {k: 'serverUrl', l: 'srvAddr', help: 'srvAddrH', wide: true}, {k: 'serverKey', l: 'srvKeyL', t: 'pin', help: 'srvKeyH'}],
  collections: [
    {name: 'orders', label: 'order', fields: [{k: 'num', l: 'num', list: true}, {k: 'date', l: 'date', t: 'date', list: true}, {k: 'cliN', l: 'client', list: true, calc: cliName}, {k: 'ref', l: 'cliRef'},
      {k: 'wanted', l: 'wanted', t: 'date', list: true}, {k: 'tot', l: 'total', t: 'money', list: true, calc: oTot}, {k: 'mg', l: 'marginL', t: 'money', list: true, calc: oMargin},
      {k: 'status', l: 'status', t: 'select', opts: OS, list: true}]},
    {name: 'products', label: 'product', fields: [{k: 'code', l: 'code', list: true, help: 'codeH'}, {k: 'name', l: 'name', req: true, list: true}, {k: 'cat', l: 'catL', t: 'select', opts: catOpts, list: true},
      {k: 'unit', l: 'unit', list: true, help: 'unitH'}, {k: 'spec', l: 'spec', wide: true}, {k: 'minQty', l: 'minQty', t: 'num'},
      {k: 'nsrc', l: 'nSrc', t: 'num', list: true, calc: p => srcOf(p).filter(okSrc).length, cls: p => best(p) ? '' : 'bad'}, {k: 'cost', l: 'bestCost', t: 'money', list: true, calc: cost},
      {k: 'price', l: 'salePrice', t: 'money', list: true, calc: p => price(p)}, {k: 'active', l: 'activeL', t: 'bool'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'sources', label: 'source', fields: [{k: 'product', l: 'product', t: 'select', opts: prodOpts, req: true, list: true}, {k: 'supName', l: 'supName', req: true, list: true, help: 'supNameH'},
      {k: 'kind', l: 'kind', t: 'select', opts: SRC, list: true}, {k: 'city', l: 'city', list: true}, {k: 'country', l: 'country'}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'url', l: 'url', help: 'urlH', wide: true},
      {k: 'price', l: 'buyPrice', t: 'money', list: true, help: 'buyPriceH'}, {k: 'transport', l: 'transpL', t: 'money', help: 'transpH'}, {k: 'land', l: 'landedL', t: 'money', list: true, calc: s => okSrc(s) ? landed(s) : ''},
      {k: 'minQty', l: 'minQty', t: 'num'}, {k: 'lead', l: 'leadL', t: 'num'}, {k: 'rel', l: 'relL', t: 'select', opts: REL, list: true}, {k: 'verified', l: 'verifiedL', t: 'date', list: true, cls: s => stale(s) ? 'bad' : ''},
      {k: 'proof', l: 'proofL', t: 'select', opts: PROOF}, {k: 'active', l: 'activeL', t: 'bool'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'needs', label: 'need', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'what', l: 'what', req: true, list: true}, {k: 'qty', l: 'qty', list: true}, {k: 'who', l: 'who', list: true},
      {k: 'status', l: 'status', t: 'select', opts: NS, list: true}, {k: 'result', l: 'result', t: 'textarea', wide: true}]},
    {name: 'clients', label: 'client', fields: [{k: 'code', l: 'code', list: true, help: 'cliCodeH'}, {k: 'name', l: 'name', req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', opts: CK, list: true},
      {k: 'person', l: 'person'}, {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'city', l: 'city', list: true}, {k: 'addr', l: 'addr', wide: true}, {k: 'markup', l: 'mkCli', t: 'num', help: 'mkCliH'},
      {k: 'nord', l: 'kOrders', t: 'num', list: true, calc: c => App.data.orders.filter(o => o.client === c.id && o.status !== 'cancel').length}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'cats', label: 'catL', fields: [{k: 'name', l: 'name', req: true, list: true}, {k: 'markup', l: 'markupL', t: 'num', list: true, help: 'mkCatH'},
      {k: 'np', l: 'kProds', t: 'num', list: true, calc: c => App.data.products.filter(p => p.cat === c.id).length}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'myorders', label: 'myOrder', fields: [{k: 'date', l: 'date', t: 'date', list: true}, {k: 'ref', l: 'refL', list: true}, {k: 'total', l: 'estTotal', t: 'money', list: true},
      {k: 'status', l: 'status', t: 'select', opts: MS, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'shop', label: 'catT', fields: [{k: 'code', l: 'code'}, {k: 'name', l: 'name'}, {k: 'price', l: 'price', t: 'money'}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', admin: true, view: vDash}, {id: 'orders', l: 'tOrders', title: 'tOrdersT', icon: '🧺', admin: true, view: vOrders},
    {id: 'import', l: 'tImport', title: 'tImportT', icon: '📥', admin: true, view: vImport},
    {id: 'products', l: 'tProds', title: 'tProdsT', icon: '▦', admin: true, view: () => { const lv = App.listView('products', {sort: 'name', filterBy: 'cat', rowClass: p => best(p) ? '' : 'late',
      newRec: () => ({code: App.seq(App.data.products, 'code', 'CP-'), active: '1'}), formOpts: {before: p => { p.code = safeCode(p.code) || App.seq(App.data.products, 'code', 'CP-'); return App.data.products.some(x => x.id !== p.id && x.code === p.code) ? App.t('dupCode') : ''; }}});
      return {html: lv.html, bind(root) { lv.bind(root); root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => prodView(tr.dataset.id); tr.onkeydown = e => { if (e.key === 'Enter') prodView(tr.dataset.id); }; }); }}; }},
    {id: 'sources', l: 'tSrc', title: 'tSrcT', icon: '🏭', admin: true, view: () => App.listView('sources', {sort: 'product', filterBy: 'kind', rowClass: s => stale(s) || !okSrc(s) ? 'late' : '', newRec: () => ({active: '1', verified: App.today()})})},
    {id: 'find', l: 'tFind', title: 'tFindT', icon: '🔎', admin: true, view: vFind},
    {id: 'needs', l: 'tNeeds', title: 'tNeedsT', icon: '❓', admin: true, view: () => App.listView('needs', {sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), status: 'open'})})},
    {id: 'clients', l: 'tCli', title: 'tCliT', icon: '🔗', admin: true, view: () => App.listView('clients', {sort: 'name', filterBy: 'kind', newRec: () => ({code: App.seq(App.data.clients, 'code', 'CLI-'), kind: 'gest'})})},
    {id: 'cats', l: 'tCats', title: 'tCatsT', icon: '%', admin: true, view: () => App.listView('cats', {sort: 'name'})},
    {id: 'share', l: 'tShare', title: 'tShareT', icon: '📤', admin: true, view: vShare},
    {id: 'shop', l: 'tShop', title: 'tShopT', icon: '🛒', view: vShop},
    {id: 'server', l: 'tSrv', title: 'tSrvT', icon: '⇅', admin: true, view: vServer}],
  i18n: tri({
    appName: ['CAPROFIS Centrale d\'achats', 'CAPROFIS Purchasing centre', 'CAPROFIS Centrale acquisti'],
    tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Centrale d\'achats', 'Purchasing centre', 'Centrale acquisti'], tOrders: ['Commandes', 'Orders', 'Ordini'], tOrdersT: ['Commandes reçues des clients', 'Orders received from customers', 'Ordini ricevuti dai clienti'],
    tImport: ['Importer', 'Import', 'Importa'], tImportT: ['Importer des commandes WhatsApp', 'Import WhatsApp orders', 'Importa ordini WhatsApp'], tProds: ['Catalogue', 'Catalogue', 'Catalogo'], tProdsT: ['Catalogue des produits', 'Product catalogue', 'Catalogo prodotti'],
    tSrc: ['Sources', 'Sources', 'Fonti'], tSrcT: ['Sources d\'approvisionnement', 'Supply sources', 'Fonti di approvvigionamento'], tFind: ['Trouver', 'Find', 'Trova'], tFindT: ['Trouver des fournisseurs', 'Find suppliers', 'Trova fornitori'],
    tNeeds: ['Recherches', 'Searches', 'Ricerche'], tNeedsT: ['Produits demandés à rechercher', 'Requested products to source', 'Prodotti richiesti da cercare'], tCli: ['Clients reliés', 'Linked customers', 'Clienti collegati'], tCliT: ['Gestionnaires et clients reliés', 'Linked apps and customers', 'Gestionali e clienti collegati'],
    tCats: ['Marges', 'Mark-ups', 'Ricarichi'], tCatsT: ['Catégories et marges', 'Categories and mark-ups', 'Categorie e ricarichi'], tShare: ['Partager', 'Share', 'Condividi'], tShareT: ['Partager le catalogue avec les clients', 'Share the catalogue with customers', 'Condividi il catalogo con i clienti'],
    tShop: ['Commander', 'Order', 'Ordina'], tShopT: ['Commander à CAPROFIS', 'Order from CAPROFIS', 'Ordina da CAPROFIS'], tSrv: ['Serveur', 'Server', 'Server'], tSrvT: ['Synchronisation par serveur (phase 2)', 'Server sync (phase 2)', 'Sincronizzazione via server (fase 2)'],
    kOpen: ['commandes en cours', 'open orders', 'ordini in corso'], kSalesM: ['vendu ce mois', 'sold this month', 'venduto nel mese'], kMarginM: ['marge du mois', 'margin this month', 'margine del mese'], kProds: ['produits', 'products', 'prodotti'],
    kNoSrc: ['produits sans source', 'products without source', 'prodotti senza fonte'], kNeeds: ['recherches ouvertes', 'open searches', 'ricerche aperte'], kOrders: ['commandes', 'orders', 'ordini'], kInCat: ['produits au catalogue client', 'products in customer catalogue', 'prodotti nel catalogo clienti'], kOffCat: ['produits exclus (sans prix)', 'products left out (no price)', 'prodotti esclusi (senza prezzo)'],
    setupHint: ['À faire d\'abord : créer les catégories et fixer la marge (%) de chacune, ou une marge par défaut dans ⚙ Réglages. Sans marge, le prix de vente = coût.', 'First: create the categories and set each one\'s mark-up (%), or a default mark-up in ⚙ Settings. Without a mark-up, sale price = cost.', 'Da fare prima: creare le categorie e fissare il ricarico (%) di ciascuna, o un ricarico predefinito in ⚙ Impostazioni. Senza ricarico, prezzo di vendita = costo.'],
    toProcess: ['Commandes à traiter', 'Orders to process', 'Ordini da evadere'], noOpen: ['Aucune commande en cours.', 'No open order.', 'Nessun ordine in corso.'], prodNoSrc: ['Produits sans source avec prix', 'Products without a priced source', 'Prodotti senza fonte con prezzo'], allSrc: ['Tous les produits ont une source.', 'Every product has a source.', 'Tutti i prodotti hanno una fonte.'],
    staleT: ['Prix à revérifier', 'Prices to re-check', 'Prezzi da ricontrollare'], noStale: ['Aucun prix ancien.', 'No old price.', 'Nessun prezzo vecchio.'], staleL: ['à revérifier', 're-check', 'da ricontrollare'],
    newOrder: ['Nouvelle commande', 'New order', 'Nuovo ordine'], order: ['Commande', 'Order', 'Ordine'], client: ['Client', 'Customer', 'Cliente'], clientFree: ['Client (si non enregistré)', 'Customer (if not registered)', 'Cliente (se non registrato)'],
    cliRef: ['Référence du client', 'Customer reference', 'Riferimento del cliente'], wanted: ['Livraison souhaitée', 'Requested delivery', 'Consegna richiesta'], addr: ['Lieu de livraison', 'Delivery place', 'Luogo di consegna'], feeL: ['Frais de livraison', 'Delivery fee', 'Spese di consegna'],
    lines: ['Lignes', 'Lines', 'Righe'], noLines: ['Aucune ligne : choisissez un produit ci-dessous.', 'No line: pick a product below.', 'Nessuna riga: scegli un prodotto qui sotto.'], addProd: ['Ajouter un produit du catalogue', 'Add a catalogue product', 'Aggiungi un prodotto del catalogo'],
    needLine: ['Ajoutez au moins une ligne.', 'Add at least one line.', 'Aggiungi almeno una riga.'], needClient: ['Indiquez le client.', 'Enter the customer.', 'Indica il cliente.'], marginL: ['Marge', 'Margin', 'Margine'], costL: ['Coût', 'Cost', 'Costo'], costTot: ['Coût d\'achat total', 'Total purchase cost', 'Costo d\'acquisto totale'],
    links: ['Documents liés', 'Linked documents', 'Documenti collegati'], tDelS: ['livraison', 'delivery', 'consegna'], steps: ['Étapes', 'Steps', 'Passaggi'], toClient: ['au client', 'to customer', 'al cliente'],
    mkPo: ['Bons de commande fournisseurs', 'Supplier purchase orders', 'Ordini ai fornitori'], atDepot: ['Marchandise au dépôt', 'Goods at depot', 'Merce al deposito'], mkDel: ['Créer la livraison', 'Create the delivery', 'Crea la consegna'], mkInv: ['Créer la facture', 'Create the invoice', 'Crea la fattura'],
    flowHelp: ['1 confirmer le prix au client · 2 créer les bons de commande (section Achats, un par fournisseur, meilleure source) · 3 marchandise reçue · 4 livraison (section Livraisons) · 5 facture et encaissement (section Ventes, puis Caisse).', '1 confirm price to customer · 2 create purchase orders (Purchasing section, one per supplier, best source) · 3 goods received · 4 delivery (Deliveries section) · 5 invoice and payment (Sales section, then Cash).', '1 conferma il prezzo al cliente · 2 crea gli ordini ai fornitori (sezione Acquisti, uno per fornitore, fonte migliore) · 3 merce ricevuta · 4 consegna (sezione Consegne) · 5 fattura e incasso (sezione Vendite, poi Cassa).'],
    confirmQ: ['Merci de confirmer par retour de message.', 'Please confirm by replying.', 'Per favore confermi rispondendo a questo messaggio.'],
    noMod: ['Section absente ou désactivée :', 'Section missing or disabled:', 'Sezione assente o disattivata:'], fromCen: ['Centrale d\'achats', 'Purchasing centre', 'Centrale acquisti'], posMade: ['Bons de commande créés (brouillon) :', 'Purchase orders created (draft):', 'Ordini fornitori creati (bozza):'],
    nothingMade: ['Aucun bon créé.', 'No order created.', 'Nessun ordine creato.'], noSource: ['sans source', 'no source', 'senza fonte'], delMade: ['Livraison créée dans la section Livraisons.', 'Delivery created in the Deliveries section.', 'Consegna creata nella sezione Consegne.'],
    invMade: ['Facture créée dans Ventes :', 'Invoice created in Sales:', 'Fattura creata in Vendite:'], already: ['Déjà fait.', 'Already done.', 'Già fatto.'], printPdf: ['Imprimer / PDF', 'Print / PDF', 'Stampa / PDF'],
    item: ['Article', 'Item', 'Articolo'], qty: ['Quantité', 'Quantity', 'Quantità'], price: ['Prix', 'Price', 'Prezzo'], total: ['Total', 'Total', 'Totale'], date: ['Date', 'Date', 'Data'], status: ['Statut', 'Status', 'Stato'], num: ['N°', 'No.', 'N°'],
    note: ['Note', 'Note', 'Note'], name: ['Nom', 'Name', 'Nome'], code: ['Code', 'Code', 'Codice'], unit: ['Unité', 'Unit', 'Unità'], kind: ['Type', 'Type', 'Tipo'], phone: ['Téléphone', 'Phone', 'Telefono'], city: ['Ville / quartier', 'Town / area', 'Città / quartiere'],
    country: ['Pays', 'Country', 'Paese'], person: ['Contact', 'Contact person', 'Referente'], who: ['Demandé par', 'Requested by', 'Richiesto da'], what: ['Produit recherché', 'Product wanted', 'Prodotto cercato'], result: ['Résultat de la recherche', 'Search result', 'Esito della ricerca'],
    product: ['Produit', 'Product', 'Prodotto'], source: ['Source', 'Source', 'Fonte'], need: ['Recherche', 'Search', 'Ricerca'], catL: ['Catégorie', 'Category', 'Categoria'], spec: ['Description / spécifications', 'Description / specs', 'Descrizione / specifiche'],
    minQty: ['Quantité minimum', 'Minimum quantity', 'Quantità minima'], nSrc: ['Sources', 'Sources', 'Fonti'], bestCost: ['Meilleur coût rendu dépôt', 'Best cost at depot', 'Miglior costo al deposito'], salePrice: ['Prix de vente', 'Sale price', 'Prezzo di vendita'],
    activeL: ['Actif', 'Active', 'Attivo'], codeH: ['Code court sans espace (ex. CP-001) : c\'est lui qui voyage dans les commandes.', 'Short code with no spaces (e.g. CP-001): it travels in orders.', 'Codice breve senza spazi (es. CP-001): è quello che viaggia negli ordini.'],
    unitH: ['Unité de vente : sac 50 kg, litre, pièce…', 'Sales unit: 50 kg bag, litre, piece…', 'Unità di vendita: sacco 50 kg, litro, pezzo…'], dupCode: ['Ce code existe déjà.', 'This code already exists.', 'Questo codice esiste già.'],
    supName: ['Fournisseur / site', 'Supplier / site', 'Fornitore / sito'], supNameH: ['Même nom que dans Achats → Fournisseurs pour relier les bons de commande.', 'Same name as in Purchasing → Suppliers to link purchase orders.', 'Stesso nome che in Acquisti → Fornitori per collegare gli ordini.'],
    url: ['Adresse internet', 'Web address', 'Indirizzo internet'], urlH: ['Page du produit ou du fournisseur (https://…).', 'Product or supplier page (https://…).', 'Pagina del prodotto o del fornitore (https://…).'],
    buyPrice: ['Prix d\'achat (FCFA / unité)', 'Purchase price (FCFA / unit)', 'Prezzo d\'acquisto (FCFA / unità)'], buyPriceH: ['Prix constaté, par unité de vente du produit. Laisser vide si inconnu.', 'Observed price, per product sales unit. Leave empty if unknown.', 'Prezzo rilevato, per unità di vendita del prodotto. Vuoto se non noto.'],
    transpL: ['Transport jusqu\'au dépôt (FCFA / unité)', 'Transport to depot (FCFA / unit)', 'Trasporto fino al deposito (FCFA / unità)'], transpH: ['Inclut frais, douane, emballage si importation.', 'Includes fees, customs, packing if imported.', 'Include spese, dogana, imballo se importazione.'],
    landedL: ['Coût rendu dépôt', 'Cost at depot', 'Costo al deposito'], leadL: ['Délai (jours)', 'Lead time (days)', 'Tempi (giorni)'], relL: ['Fiabilité', 'Reliability', 'Affidabilità'], verifiedL: ['Prix vérifié le', 'Price checked on', 'Prezzo verificato il'], proofL: ['Vérifié comment', 'Checked how', 'Verificato come'],
    noPrice: ['sans prix', 'no price', 'senza prezzo'], transpS: ['transport', 'transport', 'trasporto'], daysS: ['j', 'd', 'gg'], verifiedS: ['vérifié', 'checked', 'verificato'], noSrcYet: ['Aucune source enregistrée.', 'No source recorded.', 'Nessuna fonte registrata.'],
    addSrc: ['Ajouter une source', 'Add a source', 'Aggiungi una fonte'], markupL: ['Marge (%)', 'Mark-up (%)', 'Ricarico (%)'], noMarkup: ['marge non fixée', 'mark-up not set', 'ricarico non impostato'],
    mkCatH: ['Vide = marge par défaut des Réglages.', 'Empty = default mark-up from Settings.', 'Vuoto = ricarico predefinito delle Impostazioni.'], mkCli: ['Marge spéciale (%)', 'Special mark-up (%)', 'Ricarico speciale (%)'], mkCliH: ['Vide = marge de la catégorie.', 'Empty = category mark-up.', 'Vuoto = ricarico della categoria.'],
    cliCodeH: ['Code que le client met dans ses réglages (Centrale → ⚙ « Mon code client »).', 'Code the customer enters in their settings (Purchasing centre → ⚙ "My customer code").', 'Codice che il cliente mette nelle sue impostazioni (Centrale → ⚙ «Il mio codice cliente»).'],
    impHelp: ['Collez ici un ou plusieurs messages WhatsApp de commande. Chaque commande se termine par une ligne qui commence par #CPO1 : elle contient la référence, le code client, la date et les codes produits. Les prix sont recalculés avec le catalogue actuel.', 'Paste one or more WhatsApp order messages here. Each order ends with a line starting with #CPO1: it holds the reference, customer code, date and product codes. Prices are recalculated from the current catalogue.', 'Incolla qui uno o più messaggi WhatsApp di ordine. Ogni ordine finisce con una riga che inizia con #CPO1: contiene riferimento, codice cliente, data e codici prodotto. I prezzi vengono ricalcolati con il catalogo attuale.'],
    read: ['Lire', 'Read', 'Leggi'], clear: ['Vider', 'Clear', 'Svuota'], ordersFound: ['commande(s) reconnue(s)', 'order(s) recognised', 'ordine/i riconosciuto/i'], linesS: ['lignes', 'lines', 'righe'], dup: ['déjà importée', 'already imported', 'già importato'], newS: ['nouvelle', 'new', 'nuovo'],
    saveNew: ['Enregistrer les nouvelles', 'Save the new ones', 'Registra i nuovi'], noneFound: ['Aucune commande reconnue : le message doit contenir la ligne qui commence par #CPO1.', 'No order recognised: the message must contain the line starting with #CPO1.', 'Nessun ordine riconosciuto: il messaggio deve contenere la riga che inizia con #CPO1.'],
    imported: ['importée(s)', 'imported', 'importato/i'], nothingNew: ['Rien de nouveau.', 'Nothing new.', 'Niente di nuovo.'], unknownCodes: ['Codes inconnus au catalogue :', 'Codes not in catalogue:', 'Codici non presenti nel catalogo:'],
    findHelp: ['Tapez un produit : vous voyez les sources déjà connues, puis des liens de recherche (cartes, annuaires, places de marché, importation). Quand vous trouvez un fournisseur, enregistrez-le comme source avec le prix vérifié et la date.', 'Type a product: you see known sources, then search links (maps, directories, marketplaces, import). When you find a supplier, save it as a source with the checked price and date.', 'Scrivi un prodotto: vedi le fonti già note, poi i link di ricerca (mappe, annuari, marketplace, importazione). Quando trovi un fornitore, registralo come fonte con il prezzo verificato e la data.'],
    findPh: ['ex. engrais NPK, ruche Langstroth, pneu tricycle…', 'e.g. NPK fertiliser, Langstroth hive, tricycle tyre…', 'es. concime NPK, arnia Langstroth, gomma triciclo…'], search: ['Rechercher', 'Search', 'Cerca'], knownSrc: ['Sources déjà connues', 'Known sources', 'Fonti già note'], noKnown: ['Aucune source connue pour cette recherche.', 'No known source for this search.', 'Nessuna fonte nota per questa ricerca.'],
    webSearch: ['Chercher sur internet', 'Search the internet', 'Cerca su internet'], webHelp: ['Les liens ouvrent une recherche ; les résultats ne sont pas vérifiés. Beaucoup de fournisseurs camerounais n\'affichent pas de prix en ligne : appeler ou visiter.', 'Links open a search; results are not checked. Many Cameroonian suppliers show no prices online: call or visit.', 'I link aprono una ricerca; i risultati non sono verificati. Molti fornitori camerunesi non pubblicano prezzi online: chiamare o visitare.'],
    lMaps: ['Commerces sur la carte autour de {a}', 'Shops on the map around {a}', 'Negozi sulla mappa intorno a {a}'], lWebCm: ['Recherche web « prix Cameroun »', 'Web search "price Cameroon"', 'Ricerca web «prezzo Camerun»'], lGoAfrica: ['Annuaire goafricaonline (Cameroun)', 'goafricaonline directory (Cameroon)', 'Annuario goafricaonline (Camerun)'],
    lFb: ['Facebook Marketplace', 'Facebook Marketplace', 'Facebook Marketplace'], lAlibaba: ['Alibaba (importation, gros volumes)', 'Alibaba (import, large volumes)', 'Alibaba (importazione, grandi volumi)'], lEu: ['Fournisseurs en Italie / Europe', 'Suppliers in Italy / Europe', 'Fornitori in Italia / Europa'],
    addSrcFound: ['Enregistrer une source trouvée', 'Save a found source', 'Registra una fonte trovata'], addNeed: ['Garder comme recherche à faire', 'Keep as a search to do', 'Tieni come ricerca da fare'],
    catT: ['Catalogue CAPROFIS', 'CAPROFIS catalogue', 'Catalogo CAPROFIS'], catFoot: ['Prix indicatifs livrés dépôt CAPROFIS, confirmés à la commande.', 'Indicative prices at CAPROFIS depot, confirmed on order.', 'Prezzi indicativi al deposito CAPROFIS, confermati all\'ordine.'],
    shareHelp: ['Le catalogue client contient seulement les codes, noms, unités et prix de vente : jamais vos coûts ni vos fournisseurs. Envoyez le fichier .json aux clients reliés : ils l\'ouvrent dans leur application, onglet 🛒 Commander.', 'The customer catalogue holds only codes, names, units and sale prices: never your costs or suppliers. Send the .json file to linked customers: they open it in their app, 🛒 Order tab.', 'Il catalogo clienti contiene solo codici, nomi, unità e prezzi di vendita: mai i costi né i fornitori. Manda il file .json ai clienti collegati: lo aprono nella loro app, scheda 🛒 Ordina.'],
    noCenPhone: ['Indiquez le numéro WhatsApp de la centrale dans les réglages : il est mis dans le catalogue pour que les commandes arrivent au bon numéro.', 'Enter the purchasing centre WhatsApp number in settings: it goes into the catalogue so orders reach the right number.', 'Indica il numero WhatsApp della centrale nelle impostazioni: va nel catalogo così gli ordini arrivano al numero giusto.'],
    dlCat: ['Fichier catalogue clients (.json)', 'Customer catalogue file (.json)', 'File catalogo clienti (.json)'], shareTxt: ['Liste de prix (texte)', 'Price list (text)', 'Listino (testo)'], printCat: ['Catalogue imprimable', 'Printable catalogue', 'Catalogo stampabile'], offT: ['Produits non publiés', 'Products not published', 'Prodotti non pubblicati'],
    shopHelp: ['Chargez le catalogue reçu de CAPROFIS, choisissez les produits, puis envoyez la commande par WhatsApp. CAPROFIS achète, ajoute sa marge et livre. Les prix sont indicatifs : CAPROFIS confirme le total.', 'Load the catalogue received from CAPROFIS, pick products, then send the order by WhatsApp. CAPROFIS buys, adds its mark-up and delivers. Prices are indicative: CAPROFIS confirms the total.', 'Carica il catalogo ricevuto da CAPROFIS, scegli i prodotti e invia l\'ordine via WhatsApp. CAPROFIS acquista, aggiunge il suo ricarico e consegna. I prezzi sono indicativi: CAPROFIS conferma il totale.'],
    catLoaded: ['Catalogue chargé', 'Catalogue loaded', 'Catalogo caricato'], loadCat: ['Ouvrir un fichier catalogue', 'Open a catalogue file', 'Apri un file catalogo'], useOwn: ['Utiliser le catalogue de cette application', 'Use this app\'s catalogue', 'Usa il catalogo di questa app'], srvCat: ['Depuis le serveur', 'From the server', 'Dal server'],
    noCat: ['Aucun catalogue chargé.', 'No catalogue loaded.', 'Nessun catalogo caricato.'], all: ['Tout', 'All', 'Tutto'], cart: ['Panier', 'Cart', 'Carrello'], cartEmpty: ['Panier vide.', 'Cart empty.', 'Carrello vuoto.'], estNote: ['Total indicatif, hors frais de livraison.', 'Indicative total, delivery fee not included.', 'Totale indicativo, spese di consegna escluse.'],
    mClient: ['Client', 'Customer', 'Cliente'], mTel: ['Tél', 'Phone', 'Telefono'], mPlace: ['Lieu', 'Place', 'Luogo'], sendWa: ['Envoyer par WhatsApp', 'Send by WhatsApp', 'Invia via WhatsApp'], sendSrv: ['Envoyer au serveur', 'Send to server', 'Invia al server'],
    needNameTel: ['Indiquez votre nom et votre téléphone.', 'Enter your name and phone.', 'Indica nome e telefono.'], waOpened: ['WhatsApp ouvert : appuyez sur Envoyer.', 'WhatsApp opened: press Send.', 'WhatsApp aperto: premi Invia.'], myOrders: ['Mes commandes envoyées', 'My sent orders', 'I miei ordini inviati'], myOrder: ['Ma commande', 'My order', 'Il mio ordine'],
    refL: ['Réf', 'Ref', 'Rif'], estTotal: ['Total indicatif', 'Indicative total', 'Totale indicativo'], badFile: ['Fichier non reconnu (catalogue CAPROFIS attendu).', 'File not recognised (CAPROFIS catalogue expected).', 'File non riconosciuto (atteso catalogo CAPROFIS).'], catOk: ['produits chargés.', 'products loaded.', 'prodotti caricati.'],
    srvNone: ['Adresse du serveur non configurée (⚙ Réglages).', 'Server address not set (⚙ Settings).', 'Indirizzo del server non impostato (⚙ Impostazioni).'], srvHttps: ['L\'adresse du serveur doit commencer par https://', 'The server address must start with https://', 'L\'indirizzo del server deve iniziare con https://'],
    srvErr: ['Serveur injoignable :', 'Server unreachable:', 'Server non raggiungibile:'], srvOk: ['Serveur joignable.', 'Server reachable.', 'Server raggiungibile.'], srvSent: ['Envoyé au serveur.', 'Sent to server.', 'Inviato al server.'],
    srvPull: ['Commandes du serveur', 'Orders from server', 'Ordini dal server'], srvPush: ['Publier sur le serveur', 'Publish to server', 'Pubblica sul server'], srvTest: ['Tester la connexion', 'Test connection', 'Prova connessione'],
    srvHelp: ['Aujourd\'hui les commandes voyagent par WhatsApp (ligne #CPO1) et le catalogue par fichier. Quand le serveur CAPROFIS sera installé (proposition netcup 26-SRV-01), indiquez ici son adresse et sa clé : catalogue et commandes se synchroniseront sans copier-coller. Tant que l\'adresse est vide, rien n\'est envoyé.', 'Today orders travel by WhatsApp (#CPO1 line) and the catalogue by file. Once the CAPROFIS server is installed (netcup proposal 26-SRV-01), enter its address and key here: catalogue and orders will sync without copy-paste. While the address is empty, nothing is sent.', 'Oggi gli ordini viaggiano via WhatsApp (riga #CPO1) e il catalogo via file. Quando il server CAPROFIS sarà installato (proposta netcup 26-SRV-01), inserisci qui indirizzo e chiave: catalogo e ordini si sincronizzeranno senza copia-incolla. Finché l\'indirizzo è vuoto, non viene inviato nulla.'],
    srvAddr: ['Adresse du serveur', 'Server address', 'Indirizzo del server'], srvAddrH: ['Ex. https://api.<domaine>/centrale – à remplir en phase 2.', 'E.g. https://api.<domain>/centrale – fill in at phase 2.', 'Es. https://api.<dominio>/centrale – da compilare in fase 2.'], srvNotSet: ['non configurée', 'not set', 'non impostato'],
    srvKeyL: ['Clé d\'accès', 'Access key', 'Chiave di accesso'], srvKeyH: ['Donnée par CAPROFIS à chaque client relié.', 'Given by CAPROFIS to each linked customer.', 'Data da CAPROFIS a ogni cliente collegato.'], srvContract: ['Contrat d\'échange prévu', 'Planned exchange contract', 'Contratto di scambio previsto'], srvFromCen: ['CAPROFIS seulement', 'CAPROFIS only', 'solo CAPROFIS'], srvOrders: ['commandes', 'orders', 'ordini'],
    mkDef: ['Marge par défaut (%)', 'Default mark-up (%)', 'Ricarico predefinito (%)'], mkDefH: ['Utilisée quand la catégorie n\'a pas de marge. À décider par la gérance.', 'Used when the category has none. To be decided by management.', 'Usato quando la categoria non ne ha. Da decidere dalla gerenza.'],
    roundL: ['Arrondi du prix (FCFA)', 'Price rounding (FCFA)', 'Arrotondamento prezzo (FCFA)'], roundH: ['Le prix de vente est arrondi au multiple supérieur (ex. 25, 50, 100).', 'Sale price is rounded up to this multiple (e.g. 25, 50, 100).', 'Il prezzo di vendita è arrotondato al multiplo superiore (es. 25, 50, 100).'],
    delFeeL: ['Frais de livraison par défaut (FCFA)', 'Default delivery fee (FCFA)', 'Spese di consegna predefinite (FCFA)'], delFeeH: ['Vide = pas de frais ajoutés automatiquement.', 'Empty = no fee added automatically.', 'Vuoto = nessuna spesa aggiunta in automatico.'],
    staleDaysL: ['Prix à revérifier après (jours)', 'Re-check prices after (days)', 'Ricontrollare i prezzi dopo (giorni)'], areaL: ['Zone de recherche sur la carte', 'Map search area', 'Zona di ricerca sulla mappa'], areaH: ['Ville ajoutée aux recherches sur la carte (ex. Bafoussam, Baméka, Douala).', 'Town added to map searches (e.g. Bafoussam, Baméka, Douala).', 'Città aggiunta alle ricerche sulla mappa (es. Bafoussam, Baméka, Douala).'],
    cenPhoneL: ['WhatsApp de la centrale', 'Purchasing centre WhatsApp', 'WhatsApp della centrale'], cenPhoneH: ['Format international, ex. 2376…', 'International format, e.g. 2376…', 'Formato internazionale, es. 2376…'],
    unknownCli: ['Client inconnu', 'Unknown customer', 'Cliente sconosciuto'],
    myCodeL: ['Mon code client (si cette application commande à CAPROFIS)', 'My customer code (if this app orders from CAPROFIS)', 'Il mio codice cliente (se questa app ordina da CAPROFIS)'], myCodeH: ['Donné par CAPROFIS (ex. CLI-003).', 'Given by CAPROFIS (e.g. CLI-003).', 'Dato da CAPROFIS (es. CLI-003).']
  })
});
}
