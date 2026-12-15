/* CAPROFIS – Section Service de transport / navette : lignes et horaires, corses, tarifs, chauffeurs, versements,
   agenda unique (réservations clients + navette + tournées de livraison). Réutilise Véhicules, Réservations et Livraisons sans les modifier (autonome). */
'use strict';
{
const SV = [opt('pax', 'Navette passagers', 'Passenger shuttle', 'Navetta passeggeri'), opt('goods', 'Marchandises (au sac / colis)', 'Goods (per bag / parcel)', 'Merci (a sacco / collo)'),
  opt('col', 'Collecte vers le marché', 'Pick-up to the market', 'Raccolta verso il mercato'), opt('ret', 'Retour du marché', 'Return from the market', 'Ritorno dal mercato'),
  opt('hire', 'Course entière / location', 'Whole trip / hire', 'Corsa intera / noleggio'), opt('con', 'Contrat régulier', 'Regular contract', 'Contratto fisso')];
const UNIT = [opt('pers', 'par personne', 'per person', 'a persona'), opt('bag', 'par sac', 'per bag', 'a sacco'), opt('parcel', 'par colis', 'per parcel', 'a collo'), opt('kg', 'par kg', 'per kg', 'al kg'),
  opt('trip', 'par course', 'per trip', 'a corsa'), opt('hour', 'par heure', 'per hour', 'all\'ora'), opt('day', 'par jour', 'per day', 'al giorno')];
const DAYS = [opt('1', 'Tous les jours', 'Every day', 'Tutti i giorni'), opt('7', 'Chaque semaine (même jour)', 'Weekly (same day)', 'Ogni settimana (stesso giorno)'), opt('8', 'Jour de marché (cycle de 8 jours)', 'Market day (8-day cycle)', 'Giorno di mercato (ciclo di 8 giorni)')];
const RST = [opt('plan', 'Prévue', 'Planned', 'Prevista'), opt('done', 'Effectuée', 'Done', 'Effettuata'), opt('cancel', 'Annulée', 'Cancelled', 'Annullata')];
const PAYM = [opt('sal', 'Salaire fixe', 'Fixed salary', 'Stipendio fisso'), opt('vers', 'Versement journalier fixe', 'Fixed daily remittance', 'Versamento giornaliero fisso'), opt('pct', 'Pourcentage des recettes', 'Share of takings', 'Percentuale sugli incassi')];
const DST = [opt('on', 'Actif', 'Active', 'Attivo'), opt('test', 'À l\'essai', 'On trial', 'In prova'), opt('off', 'Parti', 'Left', 'Non più attivo')];
const MPAY = [opt('cash', 'Espèces', 'Cash', 'Contanti'), opt('momo', 'Mobile Money', 'Mobile Money', 'Mobile Money')];

let EXT = {veh: [], trips: [], bookings: [], tours: [], dels: []};   // lu dans les autres sections
const vehOpts = () => EXT.veh.map(v => ({v: v.id, l: `${v.code || ''}${v.plate ? ' · ' + v.plate : ''}`.trim()}));
const vehName = id => { const v = EXT.veh.find(x => x.id === id); return v ? v.code || v.plate : ''; };
const drvOpts = () => App.data.drivers.filter(d => d.status !== 'off').map(d => ({v: d.id, l: d.name}));
const drvName = id => (App.get('drivers', id) || {}).name || '';
const lineOpts = () => App.data.lines.map(l => ({v: l.id, l: `${l.code || ''} ${l.from || ''} → ${l.to || ''}`.trim()}));
const lineName = id => { const l = App.get('lines', id); return l ? `${l.code || ''} ${l.from || ''} → ${l.to || ''}`.trim() : ''; };
const onDay = (l, ds) => { if (l.active === '0') return false; const c = +l.cycle || 1; if (c === 1) return true; if (!l.ref) return false; const n = Math.round((App.pdate(ds) - App.pdate(l.ref)) / 864e5); return ((n % c) + c) % c === 0; };
const times = l => String(l.times || '').split(/[,;\s]+/).filter(x => /^\d{1,2}[:h.]\d{2}$/.test(x)).map(x => x.replace(/[h.]/, ':').padStart(5, '0'));
const rest = r => Math.max(0, (+r.revenue || 0) - (+r.paid || 0));
const fareOf = (line, unit) => { const f = App.data.fares.filter(x => (!x.line || x.line === line) && (!unit || x.unit === unit) && +x.price > 0).sort((a, b) => (b.from || '').localeCompare(a.from || ''))[0]; return f ? +f.price : null; };
const lic = d => { const x = App.daysLeft(d.licExp); return x != null && x <= 30; };
const inM = (r, m) => (r.date || '').startsWith(m);
const wd = ds => App.pdate(ds).toLocaleDateString(App.lang === 'en' ? 'en-GB' : App.lang, {weekday: 'short'});
const mod = id => App.mods.find(m => m.id === id);

async function readExt() {
  EXT = {veh: [], trips: [], bookings: [], tours: [], dels: []};
  const rd = async id => { const d = mod(id); if (!d) return null; try { return await App.readMod(d); } catch (e) { return null; } };
  const v = await rd('vehicules'); if (v) { EXT.veh = (v.data.vehicles || []).filter(x => x.status !== 'off'); EXT.trips = v.data.trips || []; }
  const r = await rd('reservations'); if (r) EXT.bookings = r.data.bookings || [];
  const l = await rd('livraisons'); if (l) { EXT.tours = l.data.tours || []; EXT.dels = l.data.deliveries || []; }
}
/* chaque course de navette est recopiée comme « course » dans Véhicules (rentabilité du véhicule) */
async function mirror(run) {
  const def = mod('vehicules'); if (!def || !run.veh) return;
  const o = await App.readMod(def); const trips = (o.data.trips ||= []); const l = App.get('lines', run.line) || {};
  let t = trips.find(x => x.id === run.trip);
  if (run.status === 'cancel') { if (t) t.status = 'cancel'; }
  else { const now = Date.now(); if (!t) { t = {id: App.uid(), _c: now}; trips.push(t); run.trip = t.id; }
    Object.assign(t, {_u: now, date: run.date, start: run.time || '', veh: run.veh, driver: drvName(run.driver), purpose: 'trans', from: l.from || run.from || '', to: l.to || run.to || '', client: `${App.t('shuttle')} ${l.code || ''}`.trim(),
      goods: App.lbl(SV, run.svc), qty: run.qty || '', price: run.revenue === '' ? '' : +run.revenue || 0, paid: run.paid === '' ? '' : +run.paid || 0, km: run.km || '', status: run.status === 'done' ? 'done' : 'plan', voucher: run.code || '', note: App.t('fromTransport')}); }
  await App.writeMod(def, o); EXT.trips = trips;
}

/* recopie les courses nouvelles ou modifiées (appelée à chaque affichage ; sans effet si rien n'a changé) */
let syncing = false;
async function syncRuns() {
  if (syncing || !mod('vehicules')) return; const todo = App.data.runs.filter(r => r.veh && r._m !== r._u); if (!todo.length) return;
  syncing = true; try { for (const r of todo) { await mirror(r); r._m = r._u; } await App.persist('runs'); } catch (e) {} syncing = false;
}
const withSync = fn => () => { syncRuns(); return fn(); };

/* ===== vues ===== */
function vDash() {
  const T = App.today(), m = T.slice(0, 7), runsM = App.data.runs.filter(r => inM(r, m) && r.status !== 'cancel');
  const resaTrips = EXT.trips.filter(t => inM(t, m) && t.purpose === 'trans' && t.status !== 'cancel' && !App.data.runs.some(r => r.trip === t.id));
  const newB = EXT.bookings.filter(b => b.status === 'new'), todayB = EXT.bookings.filter(b => b.date === T && !['no', 'cancel', 'done'].includes(b.status));
  const todayL = App.data.lines.filter(l => onDay(l, T)), todayRuns = App.data.runs.filter(r => r.date === T);
  const revM = App.sum(runsM, r => r.revenue) + App.sum(resaTrips, t => t.price), toColl = App.sum(runsM, rest) + App.sum(resaTrips, t => Math.max(0, (+t.price || 0) - (+t.paid || 0)));
  const payM = App.data.payins.filter(p => inM(p, m)), gap = App.sum(payM, p => (+p.expected || 0) - (+p.paid || 0));
  const lics = App.data.drivers.filter(d => d.status !== 'off' && lic(d));
  return {html: App.kpis([{v: newB.length, l: 'kNewB', c: newB.length ? 'bad' : ''}, {v: todayB.length + todayRuns.length, l: 'kToday', c: 'a'}, {v: App.money(revM), l: 'kRevM'}, {v: App.money(toColl), l: 'kToColl', c: toColl ? 'bad' : ''},
      {v: App.money(gap), l: 'kGap', c: gap > 0 ? 'bad' : ''}, {v: runsM.length + resaTrips.length, l: 'kTripsM'}]) +
    `<div class="tiles" style="margin:10px 0 14px">${[['#reservations', '📥', 'goResa', 'goResaD'], ['#transport/agenda', '📅', 'tAgenda', 'goAgendaD'], ['#transport/runs', '🚐', 'tRuns', 'goRunsD'], ['#vehicules/route', '🧭', 'goGps', 'goGpsD'], ['#livraisons/plan', '📦', 'goDeliv', 'goDelivD']].map(([h, i, t, d]) => `<a class="tile" href="${h}" style="--c:var(--mod)"><span class="ic" aria-hidden="true">${i}</span><b>${App.t(t)}</b><small>${App.t(d)}</small></a>`).join('')}</div>
    ${App.box('todayShuttle', todayL.length ? todayL.map(l => `<p class="lr"><span><b>${App.esc(l.code || '')}</b> ${App.esc(l.from || '')} → ${App.esc(l.to || '')}</span><b>${App.esc(times(l).join(' · ') || '—')}</b></p>`).join('') + `<p style="margin-top:8px"><a class="btn ghost" href="#transport/today">🚐 ${App.t('tToday')}</a></p>` : `<p class="muted">${App.t('noShuttleToday')}</p>`)}
    ${App.box('newBookings', newB.length ? newB.slice(0, 8).map(b => `<p class="lr"><span>${App.fdate(b.date)} · <b>${App.esc(b.name || '')}</b> ${App.esc(b.from || '')} → ${App.esc(b.to || '')}</span><a href="#reservations">${App.t('open')}</a></p>`).join('') : `<p class="muted">${App.t('noNewB')}</p>`)}
    ${lics.length ? App.box('licAlert', lics.map(d => `<p class="lr"><span>${App.esc(d.name)}</span><b class="neg">${App.fdate(d.licExp)}</b></p>`).join('')) : ''}
    <p class="warn" style="margin-top:12px">${App.t('paxWarn')}</p>`};
}
/* navette du jour : une ligne par départ prévu, enregistrement rapide */
function vToday() {
  const st = App.view.state; st.d ||= App.today();
  const deps = App.data.lines.filter(l => onDay(l, st.d)).flatMap(l => (times(l).length ? times(l) : ['']).map(h => ({l, h}))).sort((a, b) => a.h.localeCompare(b.h));
  return {html: `<div class="bar"><input type="date" id="td" value="${st.d}" style="max-width:200px"><button class="ghost" data-new>+ ${App.t('freeRun')}</button></div>
    ${deps.length ? `<div class="up">${deps.map(({l, h}) => { const r = App.data.runs.find(x => x.line === l.id && x.date === st.d && (x.time || '') === h);
      return `<div class="it ${r ? (r.status === 'done' ? 'ok' : '') : ''}" role="button" tabindex="0" data-l="${App.esc(l.id)}" data-h="${App.esc(h)}"><span class="d">${App.esc(h || '—')}</span><b>${App.esc(l.code || '')} ${App.esc(l.from || '')} → ${App.esc(l.to || '')}</b>
        <small>${r ? `${App.esc(App.lbl(RST, r.status))} · ${App.esc(r.qty || 0)} ${App.esc(App.lbl(UNIT, r.unit))} · ${App.money(r.revenue)}${rest(r) ? ' · ' + App.t('rest') + ' ' + App.money(rest(r)) : ''}` : App.t('tapToRecord')}</small></div>`; }).join('')}</div>`
      : `<p class="empty">${App.t('noShuttleDay')}</p><p><a class="btn ghost" href="#transport/lines">+ ${App.t('tLines')}</a></p>`}
    <p class="muted" style="margin-top:12px">${App.t('todayHelp')}</p>`,
    bind(root) {
      root.querySelector('#td').onchange = e => { if (e.target.value) { st.d = e.target.value; App.render(); } };
      root.querySelector('[data-new]').onclick = () => App.form('runs', newRun({date: st.d}), FO.runs);
      root.querySelectorAll('[data-l]').forEach(x => { const go = () => { const l = App.get('lines', x.dataset.l), h = x.dataset.h; const r = App.data.runs.find(y => y.line === l.id && y.date === st.d && (y.time || '') === h);
        App.form('runs', r || newRun({date: st.d, time: h, line: l.id, veh: l.veh, driver: l.driver, svc: l.svc || 'pax', unit: l.unit || 'pers', km: l.km || ''}), FO.runs); }; x.onclick = go; x.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    }};
}
const newRun = o => { const r = {status: 'done', svc: 'pax', unit: 'pers', veh: (EXT.veh.find(v => v.type === 'tri') || EXT.veh[0] || {}).id || ''}; for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== '') r[k] = v; return r; };
const FO = {runs: {before: r => {
  if (!r.code) r.code = App.seq(App.data.runs, 'code', 'NAV-');
  if (r.revenue === '' && +r.qty && r.price === '') { const p = fareOf(r.line, r.unit); if (p != null) r.price = p; }
  if (r.revenue === '' && +r.qty && +r.price) r.revenue = +r.qty * +r.price;
}}, payins: {before: p => { if (p.expected === '' && p.driver) { const d = App.get('drivers', p.driver); if (d && +d.target) p.expected = +d.target; } }}};

/* agenda unique : réservations + navette + tournées de livraison */
function vAgenda() {
  const st = App.view.state; st.from ||= App.today(); const days = Array.from({length: 14}, (_, i) => App.addDays(st.from, i));
  return {html: `<div class="bar"><button class="ghost" data-w="-7">◀</button><b style="align-self:center">${App.fdate(days[0])} – ${App.fdate(days[13])}</b><button class="ghost" data-w="7">▶</button><button class="ghost" data-w="0">${App.t('today')}</button></div>
    ${days.map(ds => { const B = EXT.bookings.filter(b => b.date === ds && !['no', 'cancel'].includes(b.status)), L = App.data.lines.filter(l => onDay(l, ds)), R = App.data.runs.filter(r => r.date === ds && !r.line && r.status !== 'cancel'), TR = EXT.tours.filter(t => t.date === ds && t.status !== 'cancel');
      if (!B.length && !L.length && !R.length && !TR.length) return '';
      return `<div class="box"><h3>${App.esc(wd(ds))} ${App.fdate(ds)}${ds === App.today() ? ' · ' + App.t('today') : ''}</h3>
        ${L.map(l => `<p class="lr"><span>🚐 ${App.esc(l.code || '')} ${App.esc(l.from || '')} → ${App.esc(l.to || '')}</span><b>${App.esc(times(l).join(' · '))}</b></p>`).join('')}
        ${R.map(r => `<p class="lr"><span>🚐 ${App.esc(r.from || '')} → ${App.esc(r.to || '')} · ${App.esc(drvName(r.driver))}</span><b>${App.esc(r.time || '')}</b></p>`).join('')}
        ${B.map(b => `<p class="lr"><span>📥 <a href="#reservations">${App.esc(b.name || '')}</a> ${App.esc(b.from || '')} → ${App.esc(b.to || '')}</span><b>${App.esc(b.hour || '')} ${App.esc(b.status === 'new' ? '⚠ ' + App.t('toConfirm') : '')}</b></p>`).join('')}
        ${TR.map(t => `<p class="lr"><span>📦 <a href="#livraisons/tours">${App.esc(t.code)}</a> ${App.esc(vehName(t.veh) || t.vehL || '')} · ${(t.stops || []).length} ${App.t('stops')}</span><b>${App.esc(t.start || '')}</b></p>`).join('')}</div>`; }).join('') || `<p class="empty">${App.t('agendaEmpty')}</p>`}
    <p class="muted">${App.t('agendaHelp')}</p>`,
    bind(root) { root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const n = +b.dataset.w; st.from = n ? App.addDays(st.from, n) : App.today(); App.render(); }); }};
}
function vPayins() {
  const m = App.today().slice(0, 7), byD = {};
  App.data.payins.filter(p => inM(p, m)).forEach(p => { const k = drvName(p.driver) || '?'; byD[k] = (byD[k] || 0) + (+p.expected || 0) - (+p.paid || 0); });
  const top = Object.keys(byD).length ? `<div class="box"><h3>${App.t('gapByDriver')}</h3>${Object.entries(byD).map(([k, v]) => `<p class="lr"><span>${App.esc(k)}</span><b class="${v > 0 ? 'neg' : ''}">${App.money(v)}</b></p>`).join('')}</div>` : '';
  return App.listView('payins', {sort: 'date', dir: -1, filterBy: 'driver', newRec: () => ({date: App.today(), method: 'cash', driver: (App.data.drivers.find(d => d.status === 'on') || {}).id || ''}), formOpts: FO.payins, top: top + `<p class="muted">${App.t('payinsHelp')}</p>`});
}

App.register({
  icon: '🚐', color: '#13795b', title: {fr: 'Service de transport / navette', en: 'Transport / shuttle service', it: 'Servizio trasporto / navetta'},
  desc: {fr: 'Réservations, navette, tarifs, chauffeurs, recettes', en: 'Bookings, shuttle, fares, drivers, takings', it: 'Prenotazioni, navetta, tariffe, autisti, incassi'},
  id: 'transport', code: 'TRA', version: '1.0 – 2026-12-15',
  async init() { await readExt(); },
  collections: [
    {name: 'runs', label: 'run', fields: [{k: 'code', l: 'code', list: true}, {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'time', l: 'time', t: 'time', list: true},
      {k: 'line', l: 'line', t: 'select', opts: lineOpts, help: 'lineH'}, {k: 'lineN', l: 'line', list: true, calc: r => lineName(r.line) || `${r.from || ''} → ${r.to || ''}`},
      {k: 'from', l: 'from', help: 'fromH'}, {k: 'to', l: 'to'}, {k: 'svc', l: 'svc', t: 'select', opts: SV}, {k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts, help: 'vehH'},
      {k: 'driver', l: 'driver', t: 'select', opts: drvOpts}, {k: 'drvN', l: 'driver', list: true, calc: r => drvName(r.driver)},
      {k: 'qty', l: 'qty', t: 'num', list: true, help: 'qtyH'}, {k: 'unit', l: 'unit', t: 'select', opts: UNIT}, {k: 'price', l: 'unitPrice', t: 'money', help: 'priceH'},
      {k: 'revenue', l: 'revenue', t: 'money', list: true, help: 'revH'}, {k: 'paid', l: 'paid', t: 'money'}, {k: 'restC', l: 'rest', t: 'money', list: true, calc: rest, cls: r => rest(r) ? 'bad' : ''},
      {k: 'km', l: 'km', t: 'num'}, {k: 'status', l: 'status', t: 'select', opts: RST, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'lines', label: 'lineL', fields: [{k: 'code', l: 'code', req: true, list: true, help: 'codeH'}, {k: 'from', l: 'from', req: true, list: true}, {k: 'to', l: 'to', req: true, list: true}, {k: 'via', l: 'via', help: 'viaH'},
      {k: 'svc', l: 'svc', t: 'select', opts: SV}, {k: 'unit', l: 'unit', t: 'select', opts: UNIT}, {k: 'cycle', l: 'cycle', t: 'select', opts: DAYS, list: true}, {k: 'ref', l: 'ref', t: 'date', help: 'refH'},
      {k: 'times', l: 'times', list: true, help: 'timesH'}, {k: 'km', l: 'km', t: 'num', list: true}, {k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts}, {k: 'driver', l: 'driver', t: 'select', opts: drvOpts},
      {k: 'next', l: 'nextRun', list: true, calc: l => { for (let i = 0; i < 20; i++) { const d = App.addDays(App.today(), i); if (onDay(l, d)) return App.fdate(d); } return ''; }}, {k: 'active', l: 'active', t: 'bool', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'fares', label: 'fare', fields: [{k: 'svc', l: 'svc', t: 'select', opts: SV, req: true, list: true}, {k: 'line', l: 'line', t: 'select', opts: lineOpts, help: 'fareLineH'}, {k: 'lineN', l: 'line', list: true, calc: f => lineName(f.line) || App.t('allLines')},
      {k: 'unit', l: 'unit', t: 'select', opts: UNIT, req: true, list: true}, {k: 'price', l: 'priceF', t: 'money', req: true, list: true}, {k: 'from', l: 'validFrom', t: 'date', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'drivers', label: 'driverL', fields: [{k: 'name', l: 'name', req: true, list: true}, {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'licCat', l: 'licCat', help: 'licCatH'}, {k: 'licNo', l: 'licNo'},
      {k: 'licExp', l: 'licExp', t: 'date', list: true, cls: d => lic(d) ? 'bad' : ''}, {k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts}, {k: 'payMode', l: 'payMode', t: 'select', opts: PAYM, list: true},
      {k: 'target', l: 'target', t: 'money', list: true, help: 'targetH'}, {k: 'since', l: 'since', t: 'date'}, {k: 'status', l: 'status', t: 'select', opts: DST, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'payins', label: 'payin', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'driver', l: 'driver', t: 'select', opts: drvOpts, req: true}, {k: 'drvN', l: 'driver', list: true, calc: p => drvName(p.driver)},
      {k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts}, {k: 'expected', l: 'expected', t: 'money', list: true, help: 'expectedH'}, {k: 'paid', l: 'paidIn', t: 'money', req: true, list: true},
      {k: 'gap', l: 'gap', t: 'money', list: true, calc: p => (+p.expected || 0) - (+p.paid || 0), cls: p => (+p.expected || 0) > (+p.paid || 0) ? 'bad' : ''}, {k: 'method', l: 'method', t: 'select', opts: MPAY, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: withSync(vDash)}, {id: 'today', l: 'tToday', title: 'tTodayT', icon: '🚐', view: withSync(vToday)}, {id: 'agenda', l: 'tAgenda', title: 'tAgendaT', icon: '📅', view: vAgenda},
    {id: 'runs', l: 'tRuns', title: 'tRunsT', icon: '🛣', view: withSync(() => App.listView('runs', {sort: 'date', dir: -1, filterBy: 'status', newRec: () => newRun({date: App.today()}), formOpts: FO.runs}))},
    {id: 'lines', l: 'tLines', title: 'tLinesT', icon: '🗺', view: () => App.listView('lines', {sort: 'code', newRec: () => ({cycle: '1', svc: 'pax', unit: 'pers', active: '1'}), top: `<p class="muted">${App.t('linesHelp')}</p>`})},
    {id: 'fares', l: 'tFares', title: 'tFaresT', icon: '🏷', view: () => App.listView('fares', {sort: 'svc', newRec: () => ({svc: 'pax', unit: 'pers', from: App.today()}), top: `<p class="muted">${App.t('faresHelp')}</p>`})},
    {id: 'drivers', l: 'tDrivers', title: 'tDriversT', icon: '🧑‍✈️', view: () => App.listView('drivers', {sort: 'name', newRec: () => ({status: 'on', payMode: 'sal'}), rowClass: d => lic(d) ? 'late' : ''})},
    {id: 'payins', l: 'tPayins', title: 'tPayinsT', icon: '💵', view: vPayins}],
  i18n: tri({
    appName: ['CAPROFIS Transport', 'CAPROFIS Transport', 'CAPROFIS Trasporto'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Service de transport et navette', 'Transport and shuttle service', 'Servizio trasporto e navetta'],
    tToday: ['Navette du jour', 'Today\'s shuttle', 'Navetta di oggi'], tTodayT: ['Départs de la navette', 'Shuttle departures', 'Partenze della navetta'], tAgenda: ['Agenda', 'Agenda', 'Agenda'], tAgendaT: ['Agenda transport (14 jours)', 'Transport agenda (14 days)', 'Agenda trasporti (14 giorni)'],
    tRuns: ['Courses', 'Trips', 'Corse'], tRunsT: ['Courses effectuées et recettes', 'Trips done and takings', 'Corse effettuate e incassi'], tLines: ['Lignes et horaires', 'Lines and timetable', 'Linee e orari'], tLinesT: ['Lignes de navette et horaires', 'Shuttle lines and timetable', 'Linee della navetta e orari'],
    tFares: ['Tarifs', 'Fares', 'Tariffe'], tFaresT: ['Grille des tarifs', 'Fare list', 'Listino tariffe'], tDrivers: ['Chauffeurs', 'Drivers', 'Autisti'], tDriversT: ['Chauffeurs', 'Drivers', 'Autisti'], tPayins: ['Versements', 'Remittances', 'Versamenti'], tPayinsT: ['Versements des chauffeurs', 'Driver remittances', 'Versamenti degli autisti'],
    kNewB: ['réservations à traiter', 'bookings to handle', 'prenotazioni da gestire'], kToday: ['transports aujourd\'hui', 'transports today', 'trasporti oggi'], kRevM: ['recettes du mois', 'takings this month', 'incassi del mese'], kToColl: ['reste à encaisser', 'still to collect', 'ancora da incassare'],
    kGap: ['versements manquants (mois)', 'missing remittances (month)', 'versamenti mancanti (mese)'], kTripsM: ['courses du mois', 'trips this month', 'corse del mese'],
    goResa: ['Réservations clients', 'Customer bookings', 'Prenotazioni clienti'], goResaD: ['Demandes reçues du site / WhatsApp', 'Requests from the website / WhatsApp', 'Richieste dal sito / WhatsApp'], goAgendaD: ['Tout ce qui est prévu, jour par jour', 'Everything planned, day by day', 'Tutto il previsto, giorno per giorno'],
    goRunsD: ['Enregistrer une course et sa recette', 'Record a trip and its takings', 'Registra una corsa e il suo incasso'], goGps: ['Trajet GPS', 'GPS trip', 'Viaggio GPS'], goGpsD: ['Navigation et trace (Véhicules)', 'Navigation and track (Vehicles)', 'Navigazione e traccia (Mezzi)'],
    goDeliv: ['Livraisons', 'Deliveries', 'Consegne'], goDelivD: ['Calcul d\'itinéraire des livraisons', 'Delivery route planning', 'Calcolo percorso delle consegne'],
    todayShuttle: ['Navette prévue aujourd\'hui', 'Shuttle planned today', 'Navetta prevista oggi'], noShuttleToday: ['Aucune ligne de navette aujourd\'hui. Créez vos lignes dans « Lignes et horaires ».', 'No shuttle line today. Create your lines in "Lines and timetable".', 'Nessuna linea di navetta oggi. Crea le linee in «Linee e orari».'],
    newBookings: ['Nouvelles réservations', 'New bookings', 'Nuove prenotazioni'], noNewB: ['Aucune nouvelle réservation.', 'No new booking.', 'Nessuna nuova prenotazione.'], open: ['Ouvrir', 'Open', 'Apri'], licAlert: ['Permis à renouveler', 'Licences to renew', 'Patenti da rinnovare'],
    paxWarn: ['Transport de personnes : vérifiez d\'abord l\'autorisation de transport et que le véhicule est homologué pour des passagers (matrice des autorisations 11-AUT-02, assurance).', 'Carrying people: first check the transport permit and that the vehicle is approved for passengers (permits matrix 11-AUT-02, insurance).', 'Trasporto di persone: verifica prima l\'autorizzazione al trasporto e che il mezzo sia omologato per passeggeri (matrice autorizzazioni 11-AUT-02, assicurazione).'],
    freeRun: ['Course hors ligne', 'Off-line trip', 'Corsa fuori linea'], tapToRecord: ['Touchez pour enregistrer la course', 'Tap to record the trip', 'Tocca per registrare la corsa'], noShuttleDay: ['Aucun départ prévu ce jour-là.', 'No departure planned that day.', 'Nessuna partenza prevista quel giorno.'],
    todayHelp: ['Chaque course enregistrée est aussi copiée dans Véhicules (rentabilité du véhicule). Le prix se calcule avec la grille des tarifs si vous saisissez seulement la quantité.', 'Each recorded trip is also copied to Vehicles (vehicle profitability). The price is computed from the fare list if you enter only the quantity.', 'Ogni corsa registrata viene copiata anche in Mezzi (redditività del mezzo). Il prezzo si calcola dal listino se inserisci solo la quantità.'],
    today: ['Aujourd\'hui', 'Today', 'Oggi'], toConfirm: ['à confirmer', 'to confirm', 'da confermare'], stops: ['arrêts', 'stops', 'fermate'], agendaEmpty: ['Rien de prévu sur ces 14 jours.', 'Nothing planned in these 14 days.', 'Niente di previsto in questi 14 giorni.'],
    agendaHelp: ['🚐 navette · 📥 réservation client (section Réservations) · 📦 tournée de livraison (section Livraisons).', '🚐 shuttle · 📥 customer booking (Bookings section) · 📦 delivery tour (Deliveries section).', '🚐 navetta · 📥 prenotazione cliente (sezione Prenotazioni) · 📦 giro di consegne (sezione Consegne).'],
    gapByDriver: ['Écart par chauffeur (mois)', 'Gap per driver (month)', 'Differenza per autista (mese)'], payinsHelp: ['Ce que chaque chauffeur remet chaque jour. Le montant attendu vient de sa fiche (objectif journalier) s\'il est vide.', 'What each driver hands over every day. Expected amount comes from the driver card (daily target) if left empty.', 'Quanto ogni autista consegna ogni giorno. L\'importo atteso viene dalla sua scheda (obiettivo giornaliero) se lasciato vuoto.'],
    linesHelp: ['Une ligne = un trajet régulier (ex. Baméka → marché de Bafoussam). Indiquez les jours (tous les jours, chaque semaine ou jour de marché) et les heures de départ.', 'A line = a regular route (e.g. Baméka → Bafoussam market). Set the days (daily, weekly or market day) and departure times.', 'Una linea = un percorso regolare (es. Baméka → mercato di Bafoussam). Indica i giorni (ogni giorno, settimanale o giorno di mercato) e gli orari di partenza.'],
    faresHelp: ['Aucun tarif n\'est prérempli : saisissez vos prix après l\'enquête sur place (21-MEZ-05). Un tarif sans ligne vaut pour toutes les lignes.', 'No fare is prefilled: enter your prices after the local survey (21-MEZ-05). A fare without a line applies to all lines.', 'Nessuna tariffa è precompilata: inserisci i prezzi dopo l\'indagine sul posto (21-MEZ-05). Una tariffa senza linea vale per tutte le linee.'],
    shuttle: ['Navette', 'Shuttle', 'Navetta'], fromTransport: ['Depuis la section Transport / navette', 'From the Transport / shuttle section', 'Dalla sezione Trasporto / navetta'],
    run: ['Course', 'Trip', 'Corsa'], code: ['Code', 'Code', 'Codice'], date: ['Date', 'Date', 'Data'], time: ['Heure', 'Time', 'Ora'], line: ['Ligne', 'Line', 'Linea'], lineH: ['Vide pour une course hors ligne (location, contrat…).', 'Empty for an off-line trip (hire, contract…).', 'Vuoto per una corsa fuori linea (noleggio, contratto…).'],
    from: ['Départ', 'From', 'Partenza'], fromH: ['Seulement pour une course hors ligne.', 'Only for an off-line trip.', 'Solo per una corsa fuori linea.'], to: ['Arrivée', 'To', 'Arrivo'], svc: ['Service', 'Service', 'Servizio'], vehicle: ['Véhicule', 'Vehicle', 'Mezzo'], vehH: ['Liste de la section Véhicules.', 'List from the Vehicles section.', 'Elenco della sezione Mezzi.'],
    driver: ['Chauffeur', 'Driver', 'Autista'], qty: ['Quantité', 'Quantity', 'Quantità'], qtyH: ['Passagers, sacs ou colis transportés.', 'Passengers, bags or parcels carried.', 'Passeggeri, sacchi o colli trasportati.'], unit: ['Unité', 'Unit', 'Unità'],
    unitPrice: ['Prix unitaire (FCFA)', 'Unit price (FCFA)', 'Prezzo unitario (FCFA)'], priceH: ['Vide = pris dans la grille des tarifs.', 'Empty = taken from the fare list.', 'Vuoto = preso dal listino.'], revenue: ['Recette (FCFA)', 'Takings (FCFA)', 'Incasso previsto (FCFA)'], revH: ['Vide = quantité × prix.', 'Empty = quantity × price.', 'Vuoto = quantità × prezzo.'],
    paid: ['Encaissé (FCFA)', 'Collected (FCFA)', 'Incassato (FCFA)'], rest: ['Reste', 'Balance', 'Residuo'], km: ['Km', 'Km', 'Km'], status: ['Statut', 'Status', 'Stato'], note: ['Note', 'Note', 'Note'],
    lineL: ['Ligne', 'Line', 'Linea'], codeH: ['Ex. L1.', 'E.g. L1.', 'Es. L1.'], via: ['Arrêts intermédiaires', 'Intermediate stops', 'Fermate intermedie'], viaH: ['Séparés par des virgules.', 'Comma separated.', 'Separate da virgole.'], cycle: ['Jours', 'Days', 'Giorni'],
    ref: ['Un jour où la ligne circule', 'A day the line runs', 'Un giorno in cui la linea circola'], refH: ['Nécessaire pour « chaque semaine » et « jour de marché ».', 'Needed for "weekly" and "market day".', 'Serve per «ogni settimana» e «giorno di mercato».'],
    times: ['Heures de départ', 'Departure times', 'Orari di partenza'], timesH: ['Ex. 06:00, 13:30', 'E.g. 06:00, 13:30', 'Es. 06:00, 13:30'], nextRun: ['Prochain jour', 'Next day', 'Prossimo giorno'], active: ['Active', 'Active', 'Attiva'],
    fare: ['Tarif', 'Fare', 'Tariffa'], fareLineH: ['Vide = toutes les lignes.', 'Empty = all lines.', 'Vuoto = tutte le linee.'], allLines: ['toutes les lignes', 'all lines', 'tutte le linee'], priceF: ['Prix (FCFA)', 'Price (FCFA)', 'Prezzo (FCFA)'], validFrom: ['Valable depuis', 'Valid from', 'Valida dal'],
    driverL: ['Chauffeur', 'Driver', 'Autista'], name: ['Nom', 'Name', 'Nome'], phone: ['Téléphone', 'Phone', 'Telefono'], licCat: ['Catégorie de permis', 'Licence category', 'Categoria patente'], licCatH: ['À vérifier pour le tricycle.', 'To check for the tricycle.', 'Da verificare per il triciclo.'],
    licNo: ['N° de permis', 'Licence no.', 'N° patente'], licExp: ['Permis valable jusqu\'au', 'Licence valid until', 'Patente valida fino al'], payMode: ['Rémunération', 'Pay scheme', 'Retribuzione'], target: ['Objectif / versement journalier (FCFA)', 'Daily target / remittance (FCFA)', 'Obiettivo / versamento giornaliero (FCFA)'],
    targetH: ['Facultatif.', 'Optional.', 'Facoltativo.'], since: ['En service depuis', 'In service since', 'In servizio dal'],
    payin: ['Versement', 'Remittance', 'Versamento'], expected: ['Attendu (FCFA)', 'Expected (FCFA)', 'Atteso (FCFA)'], expectedH: ['Vide = objectif journalier du chauffeur.', 'Empty = driver\'s daily target.', 'Vuoto = obiettivo giornaliero dell\'autista.'], paidIn: ['Versé (FCFA)', 'Handed over (FCFA)', 'Versato (FCFA)'],
    gap: ['Écart', 'Gap', 'Differenza'], method: ['Moyen', 'Method', 'Mezzo di pagamento']
  })
});
}
