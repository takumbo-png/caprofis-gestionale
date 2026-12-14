/* CAPROFIS – Section Réservations clients : demandes reçues du site (WhatsApp / SMS), planning, confirmation, création de la course (autonome) */
'use strict';
{
const SVC = [opt('col', 'Collecte vers le marché', 'Pick-up to the market', 'Raccolta verso il mercato'), opt('ret', 'Retour du marché', 'Return from the market', 'Ritorno dal mercato'),
  opt('con', 'Contrat régulier', 'Regular contract', 'Contratto fisso'), opt('oth', 'Autre transport', 'Other transport', 'Altro trasporto')];
const SLOT = [opt('early', 'Tôt (5h – 8h)', 'Early (5–8am)', 'Presto (5–8)'), opt('morn', 'Matinée (8h – 12h)', 'Morning (8am–12pm)', 'Mattina (8–12)'),
  opt('aft', 'Après-midi (12h – 17h)', 'Afternoon (12–5pm)', 'Pomeriggio (12–17)'), opt('flex', 'Peu importe', 'Any time', 'Indifferente')];
const PAY = [opt('momo', 'Mobile Money'), opt('cash', 'Espèces', 'Cash', 'Contanti')];
const RS = [opt('new', 'Nouvelle', 'New', 'Nuova'), opt('conf', 'Confirmée', 'Confirmed', 'Confermata'), opt('trip', 'Course créée', 'Trip created', 'Viaggio creato'),
  opt('done', 'Effectuée', 'Done', 'Eseguita'), opt('no', 'Refusée / impossible', 'Declined', 'Rifiutata'), opt('cancel', 'Annulée par le client', 'Cancelled by client', 'Annullata dal cliente')];
const lbl = (L, v) => App.tl((L.find(o => o.v === v) || {}).l) || v || '';
const active = b => !['done', 'no', 'cancel'].includes(b.status);
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[*_]/g, '').trim();
/* libellés du message envoyé par le site (FR, EN, IT, DE, ZH) → champ */
const KEYS = {depart: 'from', from: 'from', partenza: 'from', ladeort: 'from', '装货地点': 'from', arrivee: 'to', to: 'to', arrivo: 'to', ziel: 'to', '目的地': 'to',
  marchandise: 'goods', goods: 'goods', merce: 'goods', ware: 'goods', '货物': 'goods', quantite: 'qty', quantity: 'qty', quantita: 'qty', menge: 'qty', '数量': 'qty',
  nom: 'name', name: 'name', nome: 'name', '姓名': 'name', tel: 'tel', phone: 'tel', telefono: 'tel', telefon: 'tel', '电话': 'tel', note: 'note', nota: 'note', notiz: 'note', '备注': 'note'};
const CODE = /#CPF1\s+(\S+)\s+(col|ret|con|oth)\s+(\d{4}-\d{2}-\d{2})\s+(early|morn|aft|flex)\s+(momo|cash)(?:\s+(fr|en|it|de|zh))?/i;

/* lit un ou plusieurs messages collés ; chaque demande se termine par sa ligne #CPF1 */
function parse(text) {
  const out = []; let cur = {};
  for (const line of String(text || '').split(/\r?\n/)) {
    const m = line.match(CODE);
    if (m) { out.push({...cur, ref: m[1], svc: m[2].toLowerCase(), date: m[3], slot: m[4].toLowerCase(), pay: m[5].toLowerCase(), lang: (m[6] || 'fr').toLowerCase()}); cur = {}; continue; }
    const k = line.match(/^\s*\*?\s*([\p{L} ]{1,14}?)\s*[:：]\s*(.*)$/u);
    if (!k) continue;
    const key = KEYS[norm(k[1])]; if (key) cur[key] = k[2].trim();
  }
  return out;
}
const fromParsed = p => ({ref: p.ref, recv: App.today(), date: p.date, slot: p.slot, svc: p.svc, from: p.from || '', to: p.to || '', goods: p.goods || '', qty: p.qty || '',
  name: p.name || '', tel: p.tel || '', pay: p.pay, note: p.note || '', lang: p.lang, status: 'new', source: 'site'});

/* message de réponse au client, dans la langue de sa demande */
const TXT = {
  fr: {hi: n => `Bonjour ${n}, CAPROFIS confirme votre réservation`, date: 'Date', at: ' à ', from: 'De', to: 'à', price: 'Prix', momo: 'Paiement Mobile Money au', no: (n, r, d) => `Bonjour ${n}, désolé : CAPROFIS ne peut pas assurer la réservation ${r} du ${d}. Nous vous rappelons pour proposer une autre date.`},
  en: {hi: n => `Hello ${n}, CAPROFIS confirms your booking`, date: 'Date', at: ' at ', from: 'From', to: 'to', price: 'Price', momo: 'Mobile Money payment to', no: (n, r, d) => `Hello ${n}, sorry: CAPROFIS cannot handle booking ${r} on ${d}. We will call you to suggest another date.`},
  it: {hi: n => `Buongiorno ${n}, CAPROFIS conferma la sua prenotazione`, date: 'Data', at: ' alle ', from: 'Da', to: 'a', price: 'Prezzo', momo: 'Pagamento Mobile Money al numero', no: (n, r, d) => `Buongiorno ${n}, ci dispiace: CAPROFIS non può effettuare la prenotazione ${r} del ${d}. La richiamiamo per proporre un'altra data.`},
  de: {hi: n => `Guten Tag ${n}, CAPROFIS bestätigt Ihre Buchung`, date: 'Datum', at: ' um ', from: 'Von', to: 'nach', price: 'Preis', momo: 'Zahlung per Mobile Money an', no: (n, r, d) => `Guten Tag ${n}, leider kann CAPROFIS die Buchung ${r} vom ${d} nicht durchführen. Wir rufen Sie an, um einen anderen Termin vorzuschlagen.`},
  zh: {hi: n => `${n}您好，CAPROFIS 确认您的预约`, date: '日期', at: ' ', from: '从', to: '到', price: '价格', momo: 'Mobile Money 付款号码', no: (n, r, d) => `${n}您好，很抱歉：CAPROFIS 无法完成 ${d} 的预约 ${r}。我们会致电为您安排其他日期。`}};
function confirmText(b) {
  const X = TXT[b.lang] || TXT.fr, momo = App.S('momo');
  const when = `${App.fdate(b.date)}${b.hour ? X.at + b.hour : ' (' + lbl(SLOT, b.slot) + ')'}`;
  const lines = [`${X.hi(b.name)} ${b.ref || ''}.`, `${X.date}: ${when}`, `${X.from} ${b.from} ${X.to} ${b.to} – ${b.goods} ${b.qty ? '(' + b.qty + ')' : ''}`];
  if (b.price) lines.push(`${X.price}: ${App.money(b.price)}CFA`);
  if (b.pay === 'momo' && momo) lines.push(`${X.momo}: ${momo}`);
  if (App.S('sign')) lines.push(App.S('sign'));
  return lines.join('\n');
}
const declineText = b => (TXT[b.lang] || TXT.fr).no(b.name, b.ref || '', App.fdate(b.date));
const phone = t => { let n = String(t || '').replace(/[^0-9]/g, ''); if (n.startsWith('00')) n = n.slice(2); if (n.length === 9) n = '237' + n; return n; };

/* crée la course dans la section Véhicules (sans la quitter) */
async function makeTrip(b) {
  const def = App.mods.find(m => m.id === 'vehicules'); if (!def) { App.toast(App.t('noVeh')); return false; }
  const o = await App.readMod(def); const vs = o.data.vehicles || [];
  const veh = (vs.find(v => v.type === 'tri' && v.status !== 'off') || vs[0] || {}).id || '';
  const now = Date.now();
  const trip = {id: App.uid(), _c: now, _u: now, date: b.date, start: b.hour || '', veh, driver: '', purpose: b.svc === 'con' ? 'deliv' : 'trans', from: b.from, to: b.to, client: b.name, phone: b.tel,
    goods: b.goods, qty: b.qty, price: b.price === '' || b.price == null ? '' : +b.price, paid: '', status: 'plan', voucher: '', note: `${App.t('fromBooking')} ${b.ref || ''}${b.note ? ' – ' + b.note : ''}`};
  (o.data.trips ||= []).push(trip); await App.writeMod(def, o);
  b.trip = trip.id; b.status = 'trip'; await App.upsert('bookings', b);
  App.toast(App.t('tripMade') + (veh ? '' : ' ' + App.t('noVehRec'))); return true;
}

function card(b) {
  const late = active(b) && App.daysLeft(b.date) < 0;
  return `<div class="it ${late ? 'bad' : b.status === 'new' ? 'soon' : 'ok'}" data-id="${App.esc(b.id)}" tabindex="0" role="button"><span class="d">${App.fdate(b.date)} · ${App.esc(b.hour || lbl(SLOT, b.slot))}</span>
    <b>${App.esc(b.name)} – ${App.esc(lbl(SVC, b.svc))}</b><small>${App.esc(b.from)} → ${App.esc(b.to)} · ${App.esc(b.goods)} ${App.esc(b.qty)} · ${App.esc(lbl(RS, b.status))}${b.price ? ' · ' + App.money(b.price) : ''}</small></div>`;
}
function bookView(id) {
  const b = App.get('bookings', id); if (!b) return;
  const tel = phone(b.tel);
  App.modal(`<h2>${App.esc(b.ref || App.t('booking'))} – ${App.esc(b.name)}</h2>
    <p><b>${App.esc(lbl(SVC, b.svc))}</b> · ${App.fdate(b.date)} · ${App.esc(b.hour || lbl(SLOT, b.slot))}<br>${App.esc(b.from)} → ${App.esc(b.to)}<br>${App.esc(b.goods)} · ${App.esc(b.qty)}<br>
    ${App.t('tel')}: <a href="tel:+${tel}">${App.esc(b.tel)}</a> · ${App.esc(lbl(PAY, b.pay))}${b.note ? '<br>' + App.esc(b.note) : ''}</p>
    <p>${App.t('status')}: <b>${App.esc(lbl(RS, b.status))}</b>${b.price ? ' · ' + App.money(b.price) : ''}</p>
    <form class="frm" id="cf"><div class="grid"><div class="fld"><label for="hr">${App.t('hour')}</label><input id="hr" type="time" value="${App.esc(b.hour || '')}"></div>
    <div class="fld"><label for="pr">${App.t('price')}</label><input id="pr" type="number" inputmode="decimal" value="${App.esc(b.price ?? '')}"></div></div></form>
    <div class="row wrap"><button class="pri" data-a="conf">✓ ${App.t('confirmWa')}</button><button class="ghost" data-a="trip"${b.trip ? ' disabled' : ''}>🚚 ${App.t('makeTrip')}</button>
    <a class="ghost btn" href="tel:+${tel}">📞 ${App.t('call')}</a><button class="ghost" data-a="done">${App.t('markDone')}</button><button class="ghost" data-a="no">${App.t('decline')}</button>
    <button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    const keep = async () => { b.hour = s.querySelector('#hr').value; const p = s.querySelector('#pr').value.trim(); b.price = p === '' ? '' : +p; await App.upsert('bookings', b); };
    s.querySelectorAll('[data-a]').forEach(btn => btn.onclick = async () => {
      const a = btn.dataset.a;
      if (a === 'x') return App.closeModal();
      if (a === 'edit') return App.form('bookings', b);
      await keep();
      if (a === 'conf') { if (!b.price && !(await App.ask(App.t('noPriceQ')))) return; if (b.status === 'new') b.status = 'conf'; await App.upsert('bookings', b); window.open(App.wa(confirmText(b), tel), '_blank'); }
      if (a === 'trip') await makeTrip(b);
      if (a === 'done') { b.status = 'done'; await App.upsert('bookings', b); }
      if (a === 'no') { b.status = 'no'; await App.upsert('bookings', b); window.open(App.wa(declineText(b), tel), '_blank'); }
      App.closeModal(); App.render();
    });
  });
}

function vPlan() {
  const bs = App.data.bookings, act = bs.filter(active).sort((a, b) => (a.date + (a.hour || a.slot)).localeCompare(b.date + (b.hour || b.slot)));
  const nw = act.filter(b => b.status === 'new'), today = act.filter(b => b.date === App.today()), wk = act.filter(b => App.daysLeft(b.date) >= 0 && App.daysLeft(b.date) <= 7);
  const days = [...new Set(act.map(b => b.date))];
  return {html: App.kpis([{v: nw.length, l: 'kNew', c: nw.length ? 'a' : ''}, {v: today.length, l: 'kToday'}, {v: wk.length, l: 'kWeek'}, {v: act.filter(b => App.daysLeft(b.date) < 0).length, l: 'kLate'}]) +
    (days.length ? days.map(d => `<h3>${App.fdate(d)}</h3><div class="up">${act.filter(b => b.date === d).map(card).join('')}</div>`).join('') : `<p class="empty">${App.t('noBook')}</p>`) +
    `<p class="muted" style="margin-top:16px">${App.t('planHelp')}</p>`,
    bind(root) { root.querySelectorAll('[data-id]').forEach(x => { const o = () => bookView(x.dataset.id); x.onclick = o; x.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
}
function vImport() {
  const st = App.view.state;
  const found = st.found || [];
  return {html: `<div class="box"><p>${App.t('impHelp')}</p><textarea id="paste" rows="8" style="width:100%" placeholder="*CAPROFIS – Demande de réservation*&#10;Réf : …&#10;…&#10;#CPF1 …">${App.esc(st.text || '')}</textarea>
    <div class="row wrap" style="margin-top:8px"><button class="ghost" data-a="clip">📋 ${App.t('fromClip')}</button><button class="pri" data-a="read">${App.t('read')}</button></div></div>
    ${st.text != null && st.read ? (found.length ? `<h3>${found.length} ${App.t('found')}</h3><div class="up">${found.map(p => { const dup = App.data.bookings.some(b => b.ref === p.ref); return `<div class="it ${dup ? '' : 'ok'}"><span class="d">${App.esc(p.ref)}${dup ? ' · ' + App.t('already') : ''}</span><b>${App.esc(p.name || '?')} – ${App.esc(lbl(SVC, p.svc))}</b><small>${App.fdate(p.date)} · ${App.esc(p.from || '?')} → ${App.esc(p.to || '?')} · ${App.esc(p.goods || '')} ${App.esc(p.qty || '')}</small></div>`; }).join('')}</div>
      <div class="row end"><button class="pri" data-a="save">${App.t('saveNew')}</button></div>` : `<p class="warn">${App.t('noneFound')}</p>`) : ''}`,
    bind(root) {
      const ta = root.querySelector('#paste'); ta.oninput = () => { st.text = ta.value; st.read = false; };
      root.querySelector('[data-a=clip]').onclick = async () => { try { ta.value = st.text = await navigator.clipboard.readText(); st.read = false; } catch (e) { App.toast(App.t('clipNo')); } };
      root.querySelector('[data-a=read]').onclick = () => { st.text = ta.value; st.found = parse(ta.value); st.read = true; App.render(); };
      const sv = root.querySelector('[data-a=save]');
      if (sv) sv.onclick = async () => { let n = 0; for (const p of st.found) { if (App.data.bookings.some(b => b.ref === p.ref)) continue; await App.upsert('bookings', fromParsed(p)); n++; }
        st.text = ''; st.found = []; st.read = false; App.toast(`+${n} ${App.t('added')}`); App.go('plan'); };
    }};
}

App.register({
  icon: '📲', color: '#128c4a', title: {fr: 'Réservations clients', en: 'Customer bookings', it: 'Prenotazioni clienti'},
  desc: {fr: 'Demandes du site, planning, confirmation WhatsApp', en: 'Website requests, schedule, WhatsApp confirmation', it: 'Richieste dal sito, agenda, conferma WhatsApp'},
  id: 'reservations', code: 'RES', version: '1.1 – 2026-12-14',
  settingsDefaults: {momo: '', sign: 'CAPROFIS SARL'},
  settingsFields: [{k: 'momo', l: 'momoNum', t: 'tel', help: 'momoHelp'}, {k: 'sign', l: 'sign', wide: true}],
  collections: [{name: 'bookings', label: 'booking', fields: [
    {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'slot', l: 'slot', t: 'select', opts: SLOT}, {k: 'hour', l: 'hour', t: 'time', list: true},
    {k: 'name', l: 'name', req: true, list: true}, {k: 'tel', l: 'tel', t: 'tel', req: true, list: true}, {k: 'svc', l: 'svc', t: 'select', opts: SVC, list: true},
    {k: 'from', l: 'from', list: true}, {k: 'to', l: 'to', list: true}, {k: 'goods', l: 'goods', list: true}, {k: 'qty', l: 'qty'},
    {k: 'pay', l: 'pay', t: 'select', opts: PAY}, {k: 'price', l: 'price', t: 'money', list: true}, {k: 'status', l: 'status', t: 'select', opts: RS, list: true},
    {k: 'ref', l: 'ref', list: true}, {k: 'recv', l: 'recv', t: 'date'}, {k: 'source', l: 'source', t: 'select', opts: [opt('site', 'Site web', 'Website', 'Sito'), opt('phone', 'Téléphone', 'Phone', 'Telefono'), opt('visit', 'Sur place', 'In person', 'Di persona')]},
    {k: 'lang', l: 'lang', t: 'select', opts: [opt('fr', 'Français'), opt('en', 'English'), opt('it', 'Italiano'), opt('de', 'Deutsch'), opt('zh', '中文')]}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'plan', l: 'tPlan', title: 'tPlanT', icon: '📅', view: vPlan}, {id: 'imp', l: 'tImp', title: 'tImpT', icon: '📥', view: vImport},
    {id: 'all', l: 'tAll', title: 'tAllT', icon: '☰', view: () => { const lv = App.listView('bookings', {sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), recv: App.today(), status: 'new', source: 'phone', lang: 'fr', slot: 'morn', pay: 'momo'}), rowClass: b => !active(b) ? 'ex' : ''});
      return {html: lv.html, bind(root) { lv.bind(root); root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => bookView(tr.dataset.id); }); }}; }}],
  i18n: tri({
    appName: ['CAPROFIS Réservations', 'CAPROFIS Bookings', 'CAPROFIS Prenotazioni'], tPlan: ['Planning', 'Schedule', 'Agenda'], tPlanT: ['Réservations à traiter', 'Bookings to handle', 'Prenotazioni da gestire'],
    tImp: ['Importer', 'Import', 'Importa'], tImpT: ['Importer des demandes WhatsApp / SMS', 'Import WhatsApp / SMS requests', 'Importa richieste WhatsApp / SMS'], tAll: ['Toutes', 'All', 'Tutte'], tAllT: ['Toutes les réservations', 'All bookings', 'Tutte le prenotazioni'],
    kNew: ['nouvelles', 'new', 'nuove'], kToday: ['aujourd\'hui', 'today', 'oggi'], kWeek: ['7 prochains jours', 'next 7 days', 'prossimi 7 giorni'], kLate: ['date passée, non clôturées', 'past date, not closed', 'data passata, non chiuse'],
    noBook: ['Aucune réservation en cours.', 'No open bookings.', 'Nessuna prenotazione aperta.'],
    planHelp: ['Touchez une réservation pour fixer l\'heure et le prix, confirmer au client par WhatsApp et créer la course dans « Véhicules ».', 'Tap a booking to set time and price, confirm to the customer on WhatsApp and create the trip in "Vehicles".', 'Tocca una prenotazione per fissare ora e prezzo, confermare al cliente su WhatsApp e creare il viaggio in «Mezzi».'],
    impHelp: ['Dans WhatsApp, appuyez longuement sur le message de réservation → Copier, puis collez-le ici. Vous pouvez coller plusieurs messages à la fois.', 'In WhatsApp, long-press the booking message → Copy, then paste it here. You can paste several messages at once.', 'In WhatsApp tieni premuto il messaggio di prenotazione → Copia, poi incollalo qui. Puoi incollare più messaggi insieme.'],
    fromClip: ['Coller', 'Paste', 'Incolla'], read: ['Lire les demandes', 'Read requests', 'Leggi le richieste'], found: ['demande(s) trouvée(s)', 'request(s) found', 'richiesta/e trovata/e'], already: ['déjà enregistrée', 'already saved', 'già registrata'],
    saveNew: ['Enregistrer les nouvelles', 'Save the new ones', 'Registra le nuove'], noneFound: ['Aucune demande reconnue : le message doit contenir la ligne qui commence par #CPF1.', 'No request recognised: the message must contain the line starting with #CPF1.', 'Nessuna richiesta riconosciuta: il messaggio deve contenere la riga che inizia con #CPF1.'],
    clipNo: ['Collage automatique impossible : collez à la main.', 'Automatic paste not allowed: paste by hand.', 'Incolla automatico non permesso: incolla a mano.'], added: ['ajoutée(s)', 'added', 'aggiunta/e'],
    booking: ['Réservation', 'Booking', 'Prenotazione'], date: ['Date', 'Date', 'Data'], slot: ['Moment demandé', 'Requested time', 'Fascia richiesta'], hour: ['Heure fixée', 'Agreed time', 'Ora concordata'],
    name: ['Client', 'Customer', 'Cliente'], tel: ['Téléphone', 'Phone', 'Telefono'], svc: ['Service', 'Service', 'Servizio'], from: ['Départ', 'From', 'Partenza'], to: ['Arrivée', 'To', 'Arrivo'],
    goods: ['Marchandise', 'Goods', 'Merce'], qty: ['Quantité', 'Quantity', 'Quantità'], pay: ['Paiement', 'Payment', 'Pagamento'], price: ['Prix convenu (FCFA)', 'Agreed price (FCFA)', 'Prezzo concordato (FCFA)'],
    status: ['Statut', 'Status', 'Stato'], ref: ['Réf.', 'Ref.', 'Rif.'], recv: ['Reçue le', 'Received on', 'Ricevuta il'], source: ['Origine', 'Source', 'Origine'], lang: ['Langue du client', 'Customer language', 'Lingua del cliente'], note: ['Note', 'Note', 'Note'],
    confirmWa: ['Confirmer par WhatsApp', 'Confirm on WhatsApp', 'Conferma su WhatsApp'], makeTrip: ['Créer la course', 'Create the trip', 'Crea il viaggio'], call: ['Appeler', 'Call', 'Chiama'],
    markDone: ['Effectuée', 'Done', 'Eseguita'], decline: ['Refuser', 'Decline', 'Rifiuta'], noPriceQ: ['Aucun prix saisi. Confirmer quand même ?', 'No price entered. Confirm anyway?', 'Nessun prezzo inserito. Confermare lo stesso?'],
    fromBooking: ['Réservation', 'Booking', 'Prenotazione'], tripMade: ['Course créée dans Véhicules.', 'Trip created in Vehicles.', 'Viaggio creato in Mezzi.'], noVehRec: ['Choisissez le véhicule dans la course.', 'Pick the vehicle in the trip.', 'Scegli il mezzo nel viaggio.'],
    noVeh: ['Section Véhicules absente.', 'Vehicles section missing.', 'Sezione Mezzi assente.'],
    momoNum: ['Numéro Mobile Money de la société', 'Company Mobile Money number', 'Numero Mobile Money della società'], momoHelp: ['Ajouté au message de confirmation quand le client paie par Mobile Money.', 'Added to the confirmation when the customer pays by Mobile Money.', 'Aggiunto alla conferma quando il cliente paga con Mobile Money.'],
    sign: ['Signature des messages', 'Message signature', 'Firma dei messaggi']
  })
});
}
