/* CAPROFIS – Section Livraisons : lieux, distances, calcul d'itinéraire hors ligne, tournées, calendrier, suivi chauffeur (autonome)
   Distances : 1) distance saisie/mesurée entre deux lieux ; 2) sinon estimation à vol d'oiseau × coefficient routier (si coordonnées GPS) ;
   3) sinon « distance inconnue » signalée. Ordre des arrêts : plus proche voisin + amélioration 2-opt, en respectant créneaux et urgences.
   Toutes les vitesses, consommations et prix sont des ESTIMATIONS modifiables dans Réglages. */
'use strict';
{
const PK = [opt('depot', 'Dépôt / siège', 'Depot / head office', 'Deposito / sede'), opt('market', 'Marché', 'Market', 'Mercato'), opt('village', 'Village / quartier', 'Village / district', 'Villaggio / quartiere'),
  opt('client', 'Client', 'Customer', 'Cliente'), opt('supplier', 'Fournisseur / producteur', 'Supplier / producer', 'Fornitore / produttore'), opt('other', 'Autre', 'Other', 'Altro')];
const ROAD = [opt('paved', 'Route bitumée', 'Paved road', 'Strada asfaltata'), opt('lat', 'Latérite / piste en bon état', 'Laterite / good dirt road', 'Laterite / pista buona'), opt('track', 'Piste difficile', 'Rough track', 'Pista difficile')];
const RF = {paved: 1, lat: .7, track: .45};
const LSRC = [opt('est', 'Estimation', 'Estimate', 'Stima'), opt('odo', 'Mesurée au compteur', 'Measured (odometer)', 'Misurata (contakm)'), opt('gps', 'Mesurée par GPS', 'Measured (GPS)', 'Misurata (GPS)')];
const SLOT = [opt('am', 'Matin', 'Morning', 'Mattina'), opt('any', 'Journée', 'Any time', 'In giornata'), opt('pm', 'Après-midi', 'Afternoon', 'Pomeriggio')];
const PRIO = [opt('n', 'Normale', 'Normal', 'Normale'), opt('u', 'Urgente', 'Urgent', 'Urgente')];
const DS = [opt('new', 'À planifier', 'To plan', 'Da pianificare'), opt('plan', 'Planifiée', 'Planned', 'Pianificata'), opt('ok', 'Livrée', 'Delivered', 'Consegnata'),
  opt('ko', 'Non livrée', 'Not delivered', 'Non consegnata'), opt('cancel', 'Annulée', 'Cancelled', 'Annullata')];
const TS = [opt('plan', 'Prévue', 'Planned', 'Previsto'), opt('go', 'En cours', 'In progress', 'In corso'), opt('done', 'Terminée', 'Finished', 'Concluso'), opt('cancel', 'Annulée', 'Cancelled', 'Annullato')];

let VEH = [], REAL = {};               // véhicules et consommation réelle lus dans la section Véhicules
const place = id => App.get('places', id);
const pname = id => (place(id) || {}).name || '';
const plOpts = () => App.data.places.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(p => ({v: p.id, l: p.name + (p.area ? ' – ' + p.area : '')}));
const vehOpts = () => VEH.map(v => ({v: v.id, l: `${v.code || ''}${v.plate ? ' · ' + v.plate : ''}`.trim()}));
const vehName = t => { const v = VEH.find(x => x.id === t.veh); return v ? v.code || v.plate : t.vehL || ''; };
const tourOpts = () => App.data.tours.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).map(t => ({v: t.id, l: `${t.code} – ${App.fdate(t.date)}`}));
const hasXY = p => p && p.lat !== '' && p.lon !== '' && p.lat != null && p.lon != null && !isNaN(+p.lat) && !isNaN(+p.lon);
const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lon - a.lon); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const tmin = s => { const [h, m] = String(s || '07:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const hhmm = m => `${App.pad(Math.floor(m / 60) % 24)}:${App.pad(Math.round(m % 60))}`;
const dur = m => m >= 60 ? `${Math.floor(m / 60)} h ${App.pad(Math.round(m % 60))}` : `${Math.round(m)} min`;
const phone = t => { let n = String(t || '').replace(/[^0-9]/g, ''); if (n.startsWith('00')) n = n.slice(2); if (n.length === 9) n = '237' + n; return n; };
const dueOf = d => Math.max(0, (+d.price || 0) - (+d.paid || 0));

/* ----- distances ----- */
function leg(a, b) {
  if (!a || !b) return {km: 0, min: 0, src: 'none'};
  if (a === b) return {km: 0, min: 0, src: 'same'};
  const sp = +App.S('speed') || 25;
  const l = App.data.legs.find(x => (x.from === a && x.to === b) || (x.from === b && x.to === a));
  if (l && +l.km) { const km = +l.km; return {km, min: +l.min || km / (sp * (RF[l.road] || RF.lat)) * 60, src: l.src || 'est'}; }
  const pa = place(a), pb = place(b);
  if (hasXY(pa) && hasXY(pb)) { const km = hav({lat: +pa.lat, lon: +pa.lon}, {lat: +pb.lat, lon: +pb.lon}) * (+App.S('roadFactor') || 1.4); return {km, min: km / (sp * RF.lat) * 60, src: 'air'}; }
  return {km: null, min: null, src: 'none'};
}
const PEN = 30; // km fictifs pour une distance inconnue (seulement pour ordonner les arrêts)
const kmOr = (a, b) => { const x = leg(a, b); return x.km == null ? PEN : x.km; };

/* chemin ouvert depuis "start" sur les lieux "ps" : plus proche voisin puis 2-opt (extrémité finale libre, sauf "end") */
function bestPath(start, ps, end) {
  const left = ps.slice(), path = []; let cur = start;
  while (left.length) { let bi = 0, bd = Infinity; left.forEach((p, i) => { const d = kmOr(cur, p.place); if (d < bd) { bd = d; bi = i; } }); cur = left[bi].place; path.push(left.splice(bi, 1)[0]); }
  const cost = arr => { let c = 0, prev = start; for (const p of arr) { c += kmOr(prev, p.place); prev = p.place; } if (end) c += kmOr(prev, end); return c; };
  let best = cost(path), improved = true, guard = 0;
  while (improved && guard++ < 60) { improved = false;
    for (let i = 0; i < path.length - 1; i++) for (let j = i + 1; j < path.length; j++) {
      const cand = [...path.slice(0, i), ...path.slice(i, j + 1).reverse(), ...path.slice(j + 1)]; const c = cost(cand);
      if (c + 1e-9 < best) { best = c; path.splice(0, path.length, ...cand); improved = true; } } }
  return path;
}
/* ordre des livraisons : groupes matin → journée → après-midi, urgentes d'abord dans chaque groupe */
function optimize(dels, depot, ret, respect) {
  const groups = respect ? ['am', 'any', 'pm'].flatMap(s => ['u', 'n'].map(p => dels.filter(d => (d.slot || 'any') === s && (d.prio || 'n') === p))) : [dels];
  const ne = groups.filter(g => g.length); let cur = depot || (ne[0] && ne[0][0].place), out = [];
  ne.forEach((g, gi) => { const p = bestPath(cur, g, gi === ne.length - 1 && ret ? depot : null); out = out.concat(p); if (p.length) cur = p[p.length - 1].place; });
  return out;
}
/* programme : heures d'arrivée, km, temps, carburant */
function schedule(dels, depot, ret, start) {
  const svc = +App.S('service') || 10; let t = tmin(start), prev = depot || (dels[0] || {}).place, km = 0, unk = 0, est = 0;
  const rows = dels.map(d => { const l = leg(prev, d.place); if (l.km == null) unk++; else { km += l.km; if (l.src === 'air' || l.src === 'est') est++; t += l.min; }
    const eta = t; t += svc; prev = d.place; return {d, l, eta, late: (d.slot === 'am' && eta > 12 * 60) || (d.slot === 'pm' && eta < 12 * 60 - 30)}; });
  let back = null; if (ret && depot && dels.length) { back = leg(prev, depot); if (back.km == null) unk++; else { km += back.km; t += back.min; } }
  const f = fuel(); const lit = km * f.cons / 100;
  return {rows, back, km, end: t, min: t - tmin(start), unk, est, lit, cost: lit * f.price, f};
}
function fuel() {
  const useReal = App.S('useReal') !== '0';
  const cons = useReal && REAL.cons ? REAL.cons : +App.S('cons') || 5, price = useReal && REAL.price ? REAL.price : +App.S('fuelPrice') || 0;
  return {cons, price, consSrc: useReal && REAL.cons ? 'real' : 'set', priceSrc: useReal && REAL.price ? 'real' : 'set'};
}
const srcLbl = s => App.t({leg: 'sLeg', est: 'sEst', odo: 'sOdo', gps: 'sGps', air: 'sAir', none: 'sNone', same: 'sSame'}[s] || 'sEst');

/* ----- marchés : cycle de 7 ou 8 jours à partir d'un jour de marché connu ----- */
function isMarket(p, ds) { if (!p.mRef || !+p.mCycle) return false; const a = App.pdate(p.mRef), b = App.pdate(ds); const n = Math.round((b - a) / 864e5); const c = +p.mCycle; return ((n % c) + c) % c === 0; }
function nextMarket(p, from) { if (!p.mRef || !+p.mCycle) return ''; for (let i = 0; i < 40; i++) { const d = App.addDays(from || App.today(), i); if (isMarket(p, d)) return d; } return ''; }
const wd = ds => App.pdate(ds).toLocaleDateString(App.lang === 'en' ? 'en-GB' : App.lang, {weekday: 'short'});

/* ----- lien carte (coordonnées si connues, sinon nom du lieu) ----- */
const geo = id => { const p = place(id); if (!p) return ''; return hasXY(p) ? `${(+p.lat).toFixed(6)},${(+p.lon).toFixed(6)}` : [p.name, p.area, 'Cameroun'].filter(Boolean).join(', '); };
function mapsUrl(depot, dels, ret) {
  const pts = []; dels.forEach(d => { const g = geo(d.place); if (g && pts[pts.length - 1] !== g) pts.push(g); });
  if (!pts.length) return '';
  const origin = depot ? geo(depot) : pts.shift(); const dest = ret && depot ? geo(depot) : pts.pop() || origin;
  const wp = pts.slice(0, 9).join('|');
  return `https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}${wp ? '&waypoints=' + encodeURIComponent(wp) : ''}`;
}
const navUrl = id => `https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=${encodeURIComponent(geo(id))}`;

/* ----- dessin schématique des arrêts (coordonnées connues uniquement) ----- */
function drawMap(svg, depot, dels) {
  if (!svg) return; const W = svg.clientWidth || 320, H = 240; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const seq = []; if (depot && hasXY(place(depot))) seq.push({p: place(depot), n: '⌂'});
  dels.forEach((d, i) => { const p = place(d.place); if (hasXY(p)) seq.push({p, n: String(i + 1)}); });
  if (seq.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" font-size="13">${App.esc(App.t('mapNeedXY'))}</text>`; return; }
  const la = seq.map(s => +s.p.lat), lo = seq.map(s => +s.p.lon); const [a, b, c, d] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)]; const cs = Math.cos(a * Math.PI / 180);
  const k = Math.min((W - 40) / Math.max(1e-5, (d - c) * cs), (H - 40) / Math.max(1e-5, b - a));
  const xy = s => [20 + (+s.p.lon - c) * cs * k, H - 20 - (+s.p.lat - a) * k];
  const path = seq.map((s, i) => (i ? 'L' : 'M') + xy(s).map(v => v.toFixed(1)).join(',')).join('');
  svg.innerHTML = `<path d="${path}" fill="none" stroke="var(--mod)" stroke-width="3" stroke-dasharray="6 4" stroke-linejoin="round"/>` +
    seq.map(s => { const [x, y] = xy(s); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="11" fill="${s.n === '⌂' ? 'var(--ok)' : 'var(--mod)'}"/><text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff">${s.n}</text>`; }).join('');
}

/* ----- lecture des autres sections ----- */
async function readVeh() {
  VEH = []; REAL = {};
  const def = App.mods.find(m => m.id === 'vehicules'); if (!def) return;
  try { const o = await App.readMod(def); VEH = (o.data.vehicles || []).filter(v => v.status !== 'off');
    const fc = (o.data.costs || []).filter(c => c.kind === 'fuel' && +c.liters > 0 && +c.amount > 0);
    const L = App.sum(fc, c => c.liters), A = App.sum(fc, c => c.amount); if (L >= 5) REAL.price = A / L;
    const odo = (o.data.trips || []).filter(t => t.status !== 'cancel').reduce((s, t) => s + (+t.km || (t.kmEnd && t.kmStart ? t.kmEnd - t.kmStart : 0) || +t.gpsKm || 0), 0);
    if (L >= 10 && odo >= 100) REAL.cons = L / odo * 100;
  } catch (e) { VEH = []; }
}
async function importSales() {
  const def = App.mods.find(m => m.id === 'ventes'); if (!def) return App.toast(App.t('noSales'));
  const o = await App.readMod(def); const cust = o.data.customers || []; let n = 0;
  for (const d of (o.data.docs || [])) {
    if (d.type !== 'CMD' || !['sent', 'ok'].includes(d.status) || App.data.deliveries.some(x => x.srcId === d.id)) continue;
    const c = cust.find(x => x.id === d.cust) || {}; const city = (c.city || '').toLowerCase();
    const pl = App.data.places.find(p => city && ((p.name || '').toLowerCase() === city || (p.area || '').toLowerCase() === city));
    const lines = d.lines || [], tot = App.sum(lines, l => (+l.qty || 0) * (+l.price || 0));
    await App.upsert('deliveries', {date: d.dueDate && d.dueDate >= App.today() ? d.dueDate : App.today(), slot: 'any', prio: 'n', status: 'new', client: c.name || d.custName || '', phone: c.phone || '',
      place: pl ? pl.id : '', addr: c.address || c.city || '', goods: lines.map(l => `${l.qty || ''} ${l.desc || ''}`.trim()).join(', ').slice(0, 200), price: tot || '', paid: '', srcId: d.id, src: `${App.t('fromSales')} ${d.num || ''}`});
    n++;
  }
  App.toast(n ? `+${n} ${App.t('imported')}` : App.t('nothingNew')); App.render();
}
/* enregistre la tournée comme course dans Véhicules (une seule fois) */
async function toVehicles(t) {
  const def = App.mods.find(m => m.id === 'vehicules'); if (!def) return App.toast(App.t('noVehMod'));
  if (t.trip) return App.toast(App.t('already'));
  const o = await App.readMod(def), dels = stopsOf(t), now = Date.now(), done = dels.filter(d => d.status === 'ok');
  const trip = {id: App.uid(), _c: now, _u: now, date: t.date, start: t.start || '', end: t.endedAt || '', veh: t.veh || '', driver: t.driver || '', purpose: 'deliv', from: pname(t.depot),
    to: [...new Set(dels.map(d => pname(d.place)))].join(' → ').slice(0, 180), client: `${done.length}/${dels.length} ${App.t('kDeliv')}`, goods: dels.map(d => d.goods).filter(Boolean).join(', ').slice(0, 180),
    price: App.sum(done, d => d.price) || '', paid: App.sum(done, d => d.paid) || '', kmStart: t.kmStart || '', kmEnd: t.kmEnd || '', km: t.kmStart && t.kmEnd ? '' : (t.estKm ? +(+t.estKm).toFixed(1) : ''),
    status: 'done', voucher: t.code, note: `${App.t('fromTour')} ${t.code}`};
  (o.data.trips ||= []).push(trip); await App.writeMod(def, o); t.trip = trip.id; await App.upsert('tours', t); App.toast(App.t('tripMade'));
}

const stopsOf = t => (t.stops || []).map(id => App.get('deliveries', id)).filter(Boolean);
const tourCode = date => App.seq(App.data.tours.filter(t => t.date === date), 'code', `T${(date || '').replace(/-/g, '').slice(2)}-`);
async function saveTour(st, order, sch) {
  let t = st.tourId ? App.get('tours', st.tourId) : null; t = t ? {...t} : {status: 'plan'};
  const v = VEH.find(x => x.id === st.veh);
  Object.assign(t, {date: st.date, code: t.code || tourCode(st.date), veh: st.veh || '', vehL: v ? v.code || v.plate : '', driver: st.driver || '', dphone: st.dphone || '', depot: st.depot || '', ret: st.ret ? '1' : '0', start: st.start,
    stops: order.map(d => d.id), estKm: +sch.km.toFixed(1), estMin: Math.round(sch.min), estFuel: Math.round(sch.cost), estLit: +sch.lit.toFixed(1), unk: sch.unk});
  t = await App.upsert('tours', t);
  for (const id of (App.get('tours', t.id).stops || [])) { const d = App.get('deliveries', id); if (d) { d.tour = t.id; d.date = t.date; d.seq = t.stops.indexOf(id) + 1; if (d.status === 'new' || d.status === 'ko') d.status = 'plan'; await App.upsert('deliveries', d); } }
  for (const d of App.data.deliveries.filter(x => x.tour === t.id && !t.stops.includes(x.id))) { d.tour = ''; d.seq = ''; if (d.status === 'plan') d.status = 'new'; await App.upsert('deliveries', d); }
  return t;
}

/* ================= vues ================= */
function vDash() {
  const T = App.today(), m = T.slice(0, 7), D = App.data.deliveries, inM = r => (r.date || '').startsWith(m);
  const toPlan = D.filter(d => d.status === 'new'), todayD = D.filter(d => d.date === T && d.status !== 'cancel');
  const doneM = D.filter(d => inM(d) && d.status === 'ok').length, koM = D.filter(d => inM(d) && d.status === 'ko').length;
  const toursM = App.data.tours.filter(t => inM(t) && t.status !== 'cancel'), toursT = App.data.tours.filter(t => t.date === T && t.status !== 'cancel');
  const noPlace = D.filter(d => !d.place && !['ok', 'cancel'].includes(d.status));
  const mk = []; for (let i = 0; i < 14; i++) { const ds = App.addDays(T, i); App.data.places.filter(p => isMarket(p, ds)).forEach(p => mk.push({d: ds, t: p.name, s: wd(ds) + (p.area ? ' · ' + p.area : ''), coll: 'places', id: p.id})); }
  const noXY = App.data.places.filter(p => !hasXY(p)).length;
  return {k: [{v: todayD.length, l: 'kToday', c: 'a'}, {v: toPlan.length, l: 'kToPlan', c: toPlan.length ? 'bad' : ''}, {v: toursT.length, l: 'kToursToday'}, {v: doneM, l: 'kDoneM'},
      {v: doneM + koM ? Math.round(doneM / (doneM + koM) * 100) + ' %' : '–', l: 'kRate'}, {v: App.num(App.sum(toursM, t => t.estKm), 0), l: 'kKmM'}, {v: App.money(App.sum(toursM, t => t.estFuel)), l: 'kFuelM'}],
    html: `<div class="row wrap" style="margin:8px 0 14px"><a class="btn pri" href="#livraisons/plan">🧭 ${App.t('tPlan')}</a><a class="btn ghost" href="#livraisons/run">🚚 ${App.t('tRun')}</a><a class="btn ghost" href="#livraisons/cal">📅 ${App.t('tCal')}</a></div>
      ${App.box('todayTours', toursT.length ? toursT.map(t => `<p class="lr"><span><b>${App.esc(t.code)}</b> · ${App.esc(vehName(t))} · ${App.esc(t.driver || '')} · ${(t.stops || []).length} ${App.t('stops')}</span><b>${App.esc(App.lbl(TS, t.status))}</b></p>`).join('') : `<p class="muted">${App.t('noTourToday')}</p>`)}
      ${App.box('toPlanL', App.upList(toPlan.sort((a, b) => (a.date || '').localeCompare(b.date || '')).slice(0, 12).map(d => ({d: d.date, t: d.client || d.goods || '?', s: [pname(d.place) || '⚠ ' + App.t('noPlace'), App.lbl(SLOT, d.slot), d.prio === 'u' ? '⚡' : ''].filter(Boolean).join(' · '), c: d.date < T ? 'bad' : '', coll: 'deliveries', id: d.id})), 'allPlanned'))}
      ${App.box('nextMarkets', App.upList(mk.slice(0, 12), 'noMarkets'))}
      ${noPlace.length || noXY ? `<div class="box"><h3>${App.t('dataWarn')}</h3>${noPlace.length ? `<p class="warn">${noPlace.length} ${App.t('warnNoPlace')}</p>` : ''}${noXY ? `<p class="muted">${noXY} ${App.t('warnNoXY')}</p>` : ''}</div>` : ''}
      <p class="muted" style="margin-top:12px">${App.t('estNote')}</p>`};
}

function vPlan() {
  const st = App.view.state; const T = App.today();
  if (!st.init) { const tid = sessionStorage.getItem('livTour'); sessionStorage.removeItem('livTour'); const t = tid && App.get('tours', tid);
    if (t) Object.assign(st, {tourId: t.id, date: t.date, veh: t.veh, driver: t.driver, dphone: t.dphone, depot: t.depot, ret: t.ret !== '0', start: t.start || App.S('startTime'), sel: [...(t.stops || [])], order: [...(t.stops || [])]});
    else Object.assign(st, {date: sessionStorage.getItem('livDate') || T, veh: (VEH.find(v => v.type === 'tri') || VEH[0] || {}).id || '', depot: App.S('depot') || (App.data.places.find(p => p.kind === 'depot') || {}).id || '', ret: true, start: App.S('startTime') || '07:00', sel: null, order: null});
    sessionStorage.removeItem('livDate'); st.respect = true; st.init = 1; }
  const cand = App.data.deliveries.filter(d => d.date === st.date && (d.status === 'new' || d.status === 'ko' || (st.tourId && d.tour === st.tourId)) || (st.order || []).includes(d.id));
  const late = App.data.deliveries.filter(d => d.status === 'new' && d.date < st.date && !cand.includes(d));
  if (st.sel == null) st.sel = cand.filter(d => d.place).map(d => d.id);
  const sel = st.sel.map(id => App.get('deliveries', id)).filter(d => d && d.place);
  const order = (st.order || []).map(id => App.get('deliveries', id)).filter(d => d && st.sel.includes(d.id) && d.place);
  const sch = order.length ? schedule(order, st.depot, st.ret, st.start) : null;
  const dRow = d => `<label class="ck dl"><input type="checkbox" data-sel="${App.esc(d.id)}"${st.sel.includes(d.id) ? ' checked' : ''}${d.place ? '' : ' disabled'}> <span><b>${App.esc(d.client || d.goods || '?')}</b> · ${App.esc(pname(d.place) || '⚠ ' + App.t('noPlace'))}<small> ${App.esc([App.lbl(SLOT, d.slot), d.prio === 'u' ? '⚡ ' + App.t('urgent') : '', d.goods, d.date !== st.date ? App.fdate(d.date) : ''].filter(Boolean).join(' · '))}</small></span></label>`;
  const res = sch ? `<div class="box"><h3>${App.t('route')} ${st.tourId ? '· ' + App.esc((App.get('tours', st.tourId) || {}).code || '') : ''}</h3>
      ${App.kpis([{v: App.num(sch.km, 1) + ' km', l: 'kDist', c: 'a'}, {v: dur(sch.min), l: 'kTime'}, {v: hhmm(sch.end), l: 'kBack'}, {v: App.num(sch.lit, 1) + ' L', l: 'kFuel'}, {v: App.money(sch.cost), l: 'kFuelCost'}, {v: App.money(App.sum(order, dueOf)), l: 'kCollect'}])}
      ${sch.unk ? `<p class="warn">⚠ ${sch.unk} ${App.t('unkLegs')}</p>` : ''}
      <ol class="stops"><li class="dep">⌂ <b>${hhmm(tmin(st.start))}</b> ${App.esc(pname(st.depot) || App.t('noDepot'))}</li>
      ${sch.rows.map((r, i) => `<li${r.late ? ' class="late"' : ''}><span class="eta">${hhmm(r.eta)}</span><div><b>${i + 1}. ${App.esc(r.d.client || '?')}</b> – ${App.esc(pname(r.d.place))}${r.d.prio === 'u' ? ' ⚡' : ''}
        <small>${r.l.km == null ? '⚠ ' + App.t('sNone') : `${App.num(r.l.km, 1)} km · ${Math.round(r.l.min)} min · ${srcLbl(r.l.src)}`}${r.late ? ' · ⏰ ' + App.t('outSlot') + ' (' + App.lbl(SLOT, r.d.slot) + ')' : ''}${dueOf(r.d) ? ' · 💰 ' + App.money(dueOf(r.d)) : ''}</small></div>
        <span class="mv"><button type="button" class="ghost" data-up="${i}" aria-label="↑"${i ? '' : ' disabled'}>↑</button><button type="button" class="ghost" data-dn="${i}" aria-label="↓"${i < sch.rows.length - 1 ? '' : ' disabled'}>↓</button></span></li>`).join('')}
      ${sch.back ? `<li class="dep">⌂ <b>${hhmm(sch.end)}</b> ${App.t('backDepot')} <small>${sch.back.km == null ? '⚠ ' + App.t('sNone') : App.num(sch.back.km, 1) + ' km'}</small></li>` : ''}</ol>
      <svg class="trk" id="pmap" role="img" aria-label="map"></svg>
      <p class="muted">${App.t('fuelBasis')} ${App.num(sch.f.cons, 1)} L/100 km (${App.t(sch.f.consSrc === 'real' ? 'fromVeh' : 'fromSet')}) · ${App.money(sch.f.price)}/L (${App.t(sch.f.priceSrc === 'real' ? 'fromVeh' : 'fromSet')}). ${sch.est ? App.t('estWarn') : ''}</p>
      <div class="row wrap"><button class="pri" data-save>💾 ${App.t(st.tourId ? 'updTour' : 'saveTour')}</button>${mapsUrl(st.depot, order, st.ret) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(mapsUrl(st.depot, order, st.ret))}">🗺 Google Maps</a>` : ''}</div></div>` : '';
  return {html: `<form class="frm pl"><div class="grid">
      <div class="fld"><label for="p_date">${App.t('date')}</label><input id="p_date" type="date" value="${App.esc(st.date)}"></div>
      ${App.fieldInput({k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts, help: VEH.length ? '' : 'noVehHelp'}, st.veh)}${App.fieldInput({k: 'driver', l: 'driver'}, st.driver)}${App.fieldInput({k: 'dphone', l: 'dphone', t: 'tel'}, st.dphone)}
      ${App.fieldInput({k: 'depot', l: 'depot', t: 'select', opts: plOpts}, st.depot)}${App.fieldInput({k: 'start', l: 'startT', t: 'time'}, st.start)}
      <div class="fld"><label class="ck"><input type="checkbox" name="ret"${st.ret ? ' checked' : ''}> ${App.t('retDepot')}</label><label class="ck"><input type="checkbox" name="respect"${st.respect ? ' checked' : ''}> ${App.t('respect')}</label></div></div>
      <h3 style="margin-top:14px">${App.t('delivOfDay')} (${cand.length})</h3>${cand.length ? cand.map(dRow).join('') : `<p class="muted">${App.t('noDelivDay')}</p>`}
      ${late.length ? `<details style="margin-top:8px"><summary>${late.length} ${App.t('lateToPlan')}</summary>${late.map(dRow).join('')}</details>` : ''}
      <div class="row wrap" style="margin-top:12px"><button type="button" class="ghost" data-new>+ ${App.t('newDeliv')}</button><button class="pri" ${sel.length ? '' : 'disabled'}>🧭 ${App.t('calc')} (${sel.length})</button>${st.tourId ? `<button type="button" class="ghost" data-reset>${App.t('newTour')}</button>` : ''}</div></form>${res}`,
    bind(root) {
      const fm = root.querySelector('form.pl');
      const rd = () => { st.date = fm.querySelector('#p_date').value || T; for (const k of ['veh', 'driver', 'dphone', 'depot', 'start']) st[k] = fm.elements[k].value.trim(); st.ret = fm.elements.ret.checked; st.respect = fm.elements.respect.checked; };
      fm.oninput = rd;
      fm.querySelector('#p_date').onchange = () => { rd(); st.sel = null; st.order = null; App.render(); };
      fm.elements.depot.onchange = fm.elements.ret.onchange = fm.elements.start.onchange = () => { rd(); App.render(); };
      fm.querySelectorAll('[data-sel]').forEach(c => c.onchange = () => { const id = c.dataset.sel; st.sel = c.checked ? [...st.sel, id] : st.sel.filter(x => x !== id); });
      fm.querySelector('[data-new]').onclick = () => App.form('deliveries', {date: st.date, slot: 'any', prio: 'n', status: 'new'});
      const rs = fm.querySelector('[data-reset]'); if (rs) rs.onclick = () => { App.view.state = {}; App.render(); };
      fm.onsubmit = e => { e.preventDefault(); rd(); const ds = st.sel.map(id => App.get('deliveries', id)).filter(d => d && d.place);
        st.order = optimize(ds, st.depot, st.ret, st.respect).map(d => d.id); App.render(); setTimeout(() => { const b = document.querySelector('.stops'); if (b) b.scrollIntoView({behavior: 'smooth', block: 'start'}); }, 50); };
      const mv = (i, j) => { const o = order.map(d => d.id); [o[i], o[j]] = [o[j], o[i]]; st.order = o; App.render(); };
      root.querySelectorAll('[data-up]').forEach(b => b.onclick = () => mv(+b.dataset.up, +b.dataset.up - 1));
      root.querySelectorAll('[data-dn]').forEach(b => b.onclick = () => mv(+b.dataset.dn, +b.dataset.dn + 1));
      const sv = root.querySelector('[data-save]'); if (sv) sv.onclick = async () => { rd(); const t = await saveTour(st, order, sch); st.tourId = t.id; App.toast(App.t('saved') + ' · ' + t.code); App.render(); };
      drawMap(root.querySelector('#pmap'), st.depot, order);
    }};
}

function tourText(t) {
  const dels = stopsOf(t), sch = schedule(dels, t.depot, t.ret !== '0', t.start);
  const L = [`*${App.t('tourL')} ${t.code}* – ${App.fdate(t.date)}`, `${App.t('vehicle')}: ${vehName(t)}${t.driver ? ' · ' + App.t('driver') + ': ' + t.driver : ''}`, `⌂ ${hhmm(tmin(t.start))} ${pname(t.depot)}`];
  sch.rows.forEach((r, i) => L.push(`${i + 1}. ${hhmm(r.eta)} ${r.d.client || ''} – ${pname(r.d.place)}${r.d.goods ? ' – ' + r.d.goods : ''}${r.d.qty ? ' (' + r.d.qty + ')' : ''}${r.d.phone ? ' ☎ ' + r.d.phone : ''}${dueOf(r.d) ? ' 💰 ' + App.money(dueOf(r.d)) : ''}`));
  L.push(`≈ ${App.num(sch.km, 1)} km · ${dur(sch.min)} · ${App.t('kBack')} ${hhmm(sch.end)}`); const u = mapsUrl(t.depot, dels, t.ret !== '0'); if (u) L.push(u);
  return L.join('\n');
}
function printTour(t) {
  const dels = stopsOf(t), sch = schedule(dels, t.depot, t.ret !== '0', t.start);
  App.print(`<div class="pdoc"><h2>${App.t('roadSheet')} ${App.esc(t.code)}</h2><p>${App.fdate(t.date)} · ${App.t('vehicle')}: <b>${App.esc(vehName(t))}</b> · ${App.t('driver')}: <b>${App.esc(t.driver || '')}</b> · ${App.t('depot')}: ${App.esc(pname(t.depot))} · ${App.t('startT')} ${hhmm(tmin(t.start))}</p>
    <table><thead><tr><th>#</th><th>${App.t('eta')}</th><th>${App.t('client')}</th><th>${App.t('place')}</th><th>${App.t('goods')}</th><th>${App.t('phone')}</th><th>${App.t('kCollect')}</th><th>${App.t('signature')}</th></tr></thead>
    <tbody>${sch.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${hhmm(r.eta)}</td><td>${App.esc(r.d.client || '')}</td><td>${App.esc(pname(r.d.place))}</td><td>${App.esc([r.d.goods, r.d.qty].filter(Boolean).join(' · '))}</td><td>${App.esc(r.d.phone || '')}</td><td>${App.money(dueOf(r.d))}</td><td style="min-width:90px"></td></tr>`).join('')}</tbody></table>
    <p>≈ ${App.num(sch.km, 1)} km · ${dur(sch.min)} · ${App.t('kFuel')} ≈ ${App.num(sch.lit, 1)} L (${App.money(sch.cost)}) – ${App.t('estShort')}</p><p>${App.t('kmStart')}: ________ ${App.t('kmEnd')}: ________</p></div>`);
}
function tourView(id) {
  const t = App.get('tours', id); if (!t) return; const dels = stopsOf(t), sch = schedule(dels, t.depot, t.ret !== '0', t.start);
  App.modal(`<h2>${App.esc(t.code)} · ${App.fdate(t.date)}</h2><p class="muted">${App.esc(vehName(t))} · ${App.esc(t.driver || '')} · ${App.esc(App.lbl(TS, t.status))}</p>
    <ol class="stops">${sch.rows.map((r, i) => `<li><span class="eta">${r.d.doneAt || hhmm(r.eta)}</span><div><b>${i + 1}. ${App.esc(r.d.client || '?')}</b> – ${App.esc(pname(r.d.place))}<small>${App.esc(App.lbl(DS, r.d.status))}${r.d.reason ? ' – ' + App.esc(r.d.reason) : ''}</small></div></li>`).join('')}</ol>
    <p class="lr"><span>${App.t('kDist')}</span><b>${App.num(sch.km, 1)} km${+t.kmStart && +t.kmEnd ? ` · ${App.t('real')} ${App.num(t.kmEnd - t.kmStart, 1)} km` : ''}</b></p>
    <div class="row wrap"><button class="pri" data-a="run">🚚 ${App.t('tRun')}</button><button class="ghost" data-a="plan">🧭 ${App.t('editRoute')}</button><button class="ghost" data-a="wa">💬 ${App.t('sendDriver')}</button>
    <button class="ghost" data-a="print">🖨 ${App.t('roadSheet')}</button>${t.status === 'done' && !t.trip ? `<button class="ghost" data-a="veh">🚚 ${App.t('toVeh')}</button>` : ''}<button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { const a = b.dataset.a;
      if (a === 'x') App.closeModal(); else if (a === 'edit') App.form('tours', t);
      else if (a === 'plan') { sessionStorage.setItem('livTour', t.id); App.closeModal(); App.view = null; App.go('plan'); }
      else if (a === 'run') { sessionStorage.setItem('livRun', t.id); App.closeModal(); App.view = null; App.go('run'); }
      else if (a === 'wa') { const txt = tourText(t); if (t.dphone) window.open(App.wa(txt, phone(t.dphone)), '_blank', 'noopener'); else App.shareText(txt); }
      else if (a === 'print') printTour(t); else if (a === 'veh') { await toVehicles(t); App.closeModal(); App.render(); } });
  });
}
function vTours() {
  const lv = App.listView('tours', {sort: 'date', dir: -1, filterBy: 'status', noAdd: true, top: `<p class="muted">${App.t('toursHelp')}</p>`});
  return {html: lv.html, bind(root) { lv.bind(root); root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => tourView(tr.dataset.id); }); }};
}

/* mode chauffeur : arrêts dans l'ordre, livré / non livré, appel, navigation, position GPS du lieu */
function getPos() { return new Promise((res, rej) => { if (!navigator.geolocation) return rej(new Error(App.t('noGps'))); navigator.geolocation.getCurrentPosition(p => res(p.coords), e => rej(e), {enableHighAccuracy: true, timeout: 30000, maximumAge: 10000}); }); }
async function savePos(placeId) {
  const p = place(placeId); if (!p) return; App.toast(App.t('locating'));
  try { const c = await getPos(); if (c.accuracy > 150) { App.toast(App.t('posBad') + ` (±${Math.round(c.accuracy)} m)`); return; }
    p.lat = +c.latitude.toFixed(6); p.lon = +c.longitude.toFixed(6); p.acc = Math.round(c.accuracy); await App.upsert('places', p); App.toast(`📍 ${p.name} ±${p.acc} m`); App.render();
  } catch (e) { App.toast(App.t('gpsErr') + ' ' + (e.code === 1 ? App.t('gpsDenied') : e.message || '')); }
}
function vRun() {
  const st = App.view.state, T = App.today();
  if (!st.init) { st.tid = sessionStorage.getItem('livRun') || ''; sessionStorage.removeItem('livRun'); st.init = 1; }
  const tours = App.data.tours.filter(t => t.status !== 'cancel' && (t.date === T || t.status === 'go' || t.id === st.tid)).sort((a, b) => (a.date + a.code).localeCompare(b.date + b.code));
  if (!st.tid || !tours.find(t => t.id === st.tid)) st.tid = (tours.find(t => t.status === 'go') || tours.find(t => t.status === 'plan') || {}).id || '';
  const t = App.get('tours', st.tid);
  if (!t) return {html: `<p class="empty">${App.t('noTourToday')}</p><a class="btn pri" href="#livraisons/plan">🧭 ${App.t('tPlan')}</a>`};
  const dels = stopsOf(t), sch = schedule(dels, t.depot, t.ret !== '0', t.start), cur = dels.findIndex(d => d.status === 'plan' || d.status === 'new');
  return {html: `${tours.length > 1 ? `<div class="bar"><select id="rt">${tours.map(x => `<option value="${App.esc(x.id)}"${x.id === t.id ? ' selected' : ''}>${App.esc(x.code)} · ${App.fdate(x.date)} · ${App.esc(vehName(x))}</option>`).join('')}</select></div>` : ''}
    <p><b>${App.esc(t.code)}</b> · ${App.esc(vehName(t))} · ${App.esc(t.driver || '')} · <span class="chip ${t.status === 'go' ? 'ok' : ''}">${App.esc(App.lbl(TS, t.status))}</span></p>
    ${t.status === 'plan' ? `<div class="row wrap"><button class="pri" data-start>▶ ${App.t('startTour')}</button></div>` : ''}
    <ol class="stops run">${sch.rows.map((r, i) => { const d = r.d, p = place(d.place) || {}, on = i === cur;
      return `<li class="${on ? 'cur' : ''} ${d.status === 'ok' ? 'ok' : d.status === 'ko' ? 'ko' : ''}"><span class="eta">${d.doneAt || hhmm(r.eta)}</span><div><b>${i + 1}. ${App.esc(d.client || '?')}</b> – ${App.esc(p.name || '')}${d.prio === 'u' ? ' ⚡' : ''}
        <small>${App.esc([d.goods, d.qty, d.addr].filter(Boolean).join(' · '))}${dueOf(d) && d.status !== 'ok' ? ' · 💰 ' + App.money(dueOf(d)) : ''} · ${App.esc(App.lbl(DS, d.status))}${d.receiver ? ' – ' + App.esc(d.receiver) : ''}${d.reason ? ' – ' + App.esc(d.reason) : ''}</small>
        ${on || d.status === 'plan' ? `<span class="row wrap" style="margin-top:6px">${d.phone ? `<a class="btn ghost" href="tel:${App.esc(d.phone)}">📞</a>` : ''}<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(navUrl(d.place))}">🧭</a>
          <button type="button" class="pri" data-ok="${App.esc(d.id)}">✓ ${App.t('delivered')}</button><button type="button" class="ghost" data-ko="${App.esc(d.id)}">✗ ${App.t('notDelivered')}</button>
          ${hasXY(p) ? '' : `<button type="button" class="ghost" data-pos="${App.esc(p.id || '')}" title="${App.esc(App.t('savePosH'))}">📍 ${App.t('savePos')}</button>`}</span>` : ''}</div></li>`; }).join('')}</ol>
    ${t.status === 'go' ? `<div class="row wrap"><button class="pri" data-end>■ ${App.t('endTour')}</button></div>` : ''}
    ${t.status === 'done' && !t.trip ? `<div class="row wrap"><button class="ghost" data-veh>🚚 ${App.t('toVeh')}</button></div>` : ''}
    <p class="muted">${App.t('runHelp')}</p>`,
    bind(root) {
      const rt = root.querySelector('#rt'); if (rt) rt.onchange = () => { st.tid = rt.value; App.render(); };
      const kmAsk = (key, title) => new Promise(res => App.modal(`<form class="frm"><h2>${App.esc(title)}</h2><div class="grid">${App.fieldInput({k: 'km', l: key, t: 'num', help: 'optional'}, '')}</div><div class="row end"><button class="pri">OK</button></div></form>`,
        s => { s.querySelector('form').onsubmit = e => { e.preventDefault(); const v = s.querySelector('[name=km]').value; App.closeModal(); res(v === '' ? '' : +v); }; }));
      const sb = root.querySelector('[data-start]'); if (sb) sb.onclick = async () => { const km = await kmAsk('kmStart', App.t('startTour')); t.status = 'go'; t.kmStart = km; t.startedAt = App.hm(Date.now()); await App.upsert('tours', t); App.render(); };
      const eb = root.querySelector('[data-end]'); if (eb) eb.onclick = async () => { const km = await kmAsk('kmEnd', App.t('endTour')); t.status = 'done'; t.kmEnd = km; t.endedAt = App.hm(Date.now()); await App.upsert('tours', t);
        if (VEH.length && await App.ask(App.t('toVehQ'))) await toVehicles(t); App.render(); };
      const vb = root.querySelector('[data-veh]'); if (vb) vb.onclick = async () => { await toVehicles(t); App.render(); };
      root.querySelectorAll('[data-pos]').forEach(b => b.onclick = () => savePos(b.dataset.pos));
      root.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => { const d = App.get('deliveries', b.dataset.ok);
        App.modal(`<form class="frm"><h2>✓ ${App.esc(d.client || '')}</h2><div class="grid">${App.fieldInput({k: 'receiver', l: 'receiver'}, d.receiver || d.client)}${App.fieldInput({k: 'paid', l: 'paidL', t: 'money', help: dueOf(d) ? '' : 'optional'}, d.paid || d.price || '')}</div><div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
          s.querySelector('[data-x]').onclick = App.closeModal;
          s.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target; d.receiver = f.elements.receiver.value.trim(); d.paid = f.elements.paid.value === '' ? '' : +f.elements.paid.value;
            d.status = 'ok'; d.doneAt = App.hm(Date.now()); await App.upsert('deliveries', d); if (t.status === 'plan') { t.status = 'go'; t.startedAt = d.doneAt; await App.upsert('tours', t); } App.closeModal(); App.toast(App.t('saved')); App.render(); }; }); });
      root.querySelectorAll('[data-ko]').forEach(b => b.onclick = () => { const d = App.get('deliveries', b.dataset.ko);
        App.modal(`<form class="frm"><h2>✗ ${App.esc(d.client || '')}</h2><div class="grid">${App.fieldInput({k: 'reason', l: 'reason', wide: true, req: true}, '')}<div class="fld wide"><label class="ck"><input type="checkbox" name="again" checked> ${App.t('replan')}</label></div></div><div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
          s.querySelector('[data-x]').onclick = App.closeModal;
          s.querySelector('form').onsubmit = async e => { e.preventDefault(); const f = e.target; d.reason = f.elements.reason.value.trim(); d.doneAt = App.hm(Date.now());
            if (f.elements.again.checked) { const nd = {...d}; delete nd.id; Object.assign(nd, {date: App.addDays(t.date, 1), status: 'new', tour: '', seq: '', doneAt: '', note: [d.note, `${App.t('replanned')} ${App.fdate(t.date)}: ${d.reason}`].filter(Boolean).join(' · ')}); await App.upsert('deliveries', nd); }
            d.status = 'ko'; await App.upsert('deliveries', d); App.closeModal(); App.toast(App.t('saved')); App.render(); }; }); });
    }};
}

function vCal() {
  const st = App.view.state; const T = App.today();
  if (!st.from) { const d = App.pdate(T); const dow = (d.getDay() + 6) % 7; st.from = App.addDays(T, -dow); }
  const days = Array.from({length: 14}, (_, i) => App.addDays(st.from, i));
  return {html: `<div class="bar"><button class="ghost" data-w="-7">◀</button><b style="align-self:center">${App.fdate(days[0])} – ${App.fdate(days[13])}</b><button class="ghost" data-w="7">▶</button><button class="ghost" data-w="0">${App.t('today')}</button></div>
    <div class="cal">${days.map(ds => { const mk = App.data.places.filter(p => isMarket(p, ds)), tr = App.data.tours.filter(t => t.date === ds && t.status !== 'cancel'), dl = App.data.deliveries.filter(d => d.date === ds && d.status !== 'cancel'), np = dl.filter(d => d.status === 'new');
      return `<div class="cd${ds === T ? ' today' : ''}" data-d="${ds}" role="button" tabindex="0"><div class="cdh"><b>${App.esc(wd(ds))}</b> ${App.fdate(ds).slice(0, 5)}</div>
        ${mk.map(p => `<span class="chip acc">🛒 ${App.esc(p.name)}</span>`).join(' ')}
        ${tr.map(t => `<span class="chip ${t.status === 'done' ? 'ok' : ''}">🚚 ${App.esc(t.code.split('-').pop())} ${App.esc(vehName(t))} · ${(t.stops || []).length}</span>`).join(' ')}
        ${dl.length ? `<small>${dl.length} ${App.t('kDeliv')}${np.length ? ` · <span class="neg">${np.length} ${App.t('kToPlan')}</span>` : ''}</small>` : ''}</div>`; }).join('')}</div>
    <p class="muted">${App.t('calHelp')}</p>`,
    bind(root) {
      root.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { const n = +b.dataset.w; if (!n) st.from = null; else st.from = App.addDays(st.from, n); App.render(); });
      root.querySelectorAll('[data-d]').forEach(c => { const go = () => { sessionStorage.setItem('livDate', c.dataset.d); App.view = null; App.go('plan'); }; c.onclick = go; c.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    }};
}

function vDeliv() {
  const lv = App.listView('deliveries', {sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), slot: 'any', prio: 'n', status: 'new'}), rowClass: d => d.status === 'new' && d.date < App.today() ? 'late' : '',
    top: `<div class="row wrap" style="margin:6px 0"><button class="ghost" data-imp>⬇ ${App.t('impSales')}</button></div>`});
  return {html: lv.html, bind(root) { lv.bind(root); root.querySelector('[data-imp]').onclick = importSales; }};
}
function vPlaces() {
  const lv = App.listView('places', {sort: 'name', filterBy: 'kind', newRec: () => ({kind: 'client', mCycle: ''}),
    top: `<div class="row wrap" style="margin:6px 0"><button class="ghost" data-here>📍 ${App.t('placeHere')}</button></div><p class="muted">${App.t('placesHelp')}</p>`});
  return {html: lv.html, bind(root) { lv.bind(root);
    root.querySelector('[data-here]').onclick = async () => { App.toast(App.t('locating')); try { const c = await getPos(); App.form('places', {kind: 'client', lat: +c.latitude.toFixed(6), lon: +c.longitude.toFixed(6), acc: Math.round(c.accuracy)}); } catch (e) { App.toast(App.t('gpsErr') + ' ' + (e.code === 1 ? App.t('gpsDenied') : e.message || '')); } }; }};
}
function vLegs() {
  const lv = App.listView('legs', {sort: 'from', newRec: () => ({src: 'est', road: 'lat'}), top: `<p class="muted">${App.t('legsHelp')}</p>`});
  return lv;
}

App.register({
  icon: '🧭', color: '#0d7680', title: {fr: 'Livraisons et itinéraires', en: 'Deliveries and routes', it: 'Consegne e percorsi'}, desc: {fr: 'Calcul d\'itinéraire, tournées, calendrier, suivi', en: 'Route planning, tours, calendar, tracking', it: 'Calcolo percorso, giri, calendario, stato consegne'},
  id: 'livraisons', code: 'LIV', version: '1.0 – 2026-12-15',
  async init() { await readVeh(); },
  settingsDefaults: {speed: 25, roadFactor: 1.4, service: 10, cons: 5, fuelPrice: 840, startTime: '07:00', useReal: '1'},
  settingsFields: [{k: 'depot', l: 'depotDef', t: 'select', opts: plOpts}, {k: 'startTime', l: 'startT', t: 'time'}, {k: 'speed', l: 'speedL', t: 'num', help: 'speedH'}, {k: 'roadFactor', l: 'rfL', t: 'num', help: 'rfH'},
    {k: 'service', l: 'svcL', t: 'num', help: 'svcH'}, {k: 'cons', l: 'consL', t: 'num', help: 'consH'}, {k: 'fuelPrice', l: 'fpL', t: 'money', help: 'fpH'}, {k: 'useReal', l: 'useRealL', t: 'bool', help: 'useRealH'}],
  presets: [{l: 'presetDepot', coll: 'places', key: 'name', rows: () => [{name: 'Dépôt CAPROFIS', area: 'Baméka', kind: 'depot', lat: '', lon: '', note: 'Coordonnées à relever sur place (bouton 📍).'}]}],
  collections: [
    {name: 'deliveries', label: 'delivery', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'slot', l: 'slot', t: 'select', opts: SLOT, list: true}, {k: 'prio', l: 'prio', t: 'select', opts: PRIO},
      {k: 'client', l: 'client', req: true, list: true}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'place', l: 'place', t: 'select', opts: plOpts, list: true, help: 'placeH', cls: d => d.place ? '' : 'bad'}, {k: 'addr', l: 'addr', help: 'addrH'},
      {k: 'goods', l: 'goods', list: true}, {k: 'qty', l: 'qty'}, {k: 'kg', l: 'kg', t: 'num'}, {k: 'price', l: 'priceL', t: 'money', list: true}, {k: 'paid', l: 'paidL', t: 'money'},
      {k: 'due', l: 'kCollect', t: 'money', list: true, calc: dueOf}, {k: 'status', l: 'status', t: 'select', opts: DS, list: true}, {k: 'tour', l: 'tourL', t: 'select', opts: tourOpts, list: true}, {k: 'seq', l: 'seq', t: 'num'},
      {k: 'receiver', l: 'receiver'}, {k: 'doneAt', l: 'doneAt', t: 'time'}, {k: 'reason', l: 'reason'}, {k: 'src', l: 'src'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'tours', label: 'tourL', fields: [{k: 'code', l: 'code', list: true}, {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'veh', l: 'vehicle', t: 'select', opts: vehOpts}, {k: 'vehN', l: 'vehicle', list: true, calc: vehName},
      {k: 'driver', l: 'driver', list: true}, {k: 'dphone', l: 'dphone', t: 'tel'}, {k: 'depot', l: 'depot', t: 'select', opts: plOpts}, {k: 'start', l: 'startT', t: 'time'},
      {k: 'nst', l: 'stops', list: true, calc: t => (t.stops || []).length}, {k: 'estKm', l: 'estKm', t: 'num', list: true}, {k: 'estFuel', l: 'kFuelCost', t: 'money', list: true},
      {k: 'kmStart', l: 'kmStart', t: 'num'}, {k: 'kmEnd', l: 'kmEnd', t: 'num'}, {k: 'realKm', l: 'real', list: true, calc: t => +t.kmStart && +t.kmEnd ? App.num(t.kmEnd - t.kmStart, 1) : ''},
      {k: 'status', l: 'status', t: 'select', opts: TS, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'places', label: 'place', fields: [{k: 'name', l: 'name', req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', opts: PK, list: true}, {k: 'area', l: 'area', list: true, help: 'areaH'},
      {k: 'lat', l: 'lat', t: 'num', help: 'latH'}, {k: 'lon', l: 'lon', t: 'num'}, {k: 'xy', l: 'gpsL', list: true, calc: p => hasXY(p) ? '📍' : '—'},
      {k: 'mRef', l: 'mRef', t: 'date', help: 'mRefH'}, {k: 'mCycle', l: 'mCycle', t: 'num', help: 'mCycleH'}, {k: 'nextM', l: 'nextM', list: true, calc: p => App.fdate(nextMarket(p))},
      {k: 'contact', l: 'contact'}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'legs', label: 'legL', fields: [{k: 'from', l: 'fromL', t: 'select', opts: plOpts, req: true, list: true}, {k: 'to', l: 'toL', t: 'select', opts: plOpts, req: true, list: true},
      {k: 'km', l: 'km', t: 'num', req: true, list: true}, {k: 'min', l: 'minL', t: 'num', list: true, help: 'minH'}, {k: 'road', l: 'road', t: 'select', opts: ROAD, list: true},
      {k: 'src', l: 'srcL', t: 'select', opts: LSRC, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: () => { const d = vDash(); return {html: App.kpis(d.k) + d.html, bind: root => root.querySelectorAll('[data-oc]').forEach(x => { x.onclick = () => App.form(x.dataset.oc, App.get(x.dataset.oc, x.dataset.id)); })}; }},
    {id: 'plan', l: 'tPlan', title: 'tPlanT', icon: '🧭', view: vPlan}, {id: 'run', l: 'tRun', title: 'tRunT', icon: '🚚', view: vRun}, {id: 'cal', l: 'tCal', title: 'tCalT', icon: '📅', view: vCal},
    {id: 'deliveries', l: 'tDeliv', title: 'tDelivT', icon: '📦', view: vDeliv}, {id: 'tours', l: 'tTours', title: 'tToursT', icon: '🗂', view: vTours},
    {id: 'places', l: 'tPlaces', title: 'tPlacesT', icon: '📍', view: vPlaces}, {id: 'legs', l: 'tLegs', title: 'tLegsT', icon: '↔', view: vLegs}],
  i18n: tri({
    appName: ['CAPROFIS Livraisons', 'CAPROFIS Deliveries', 'CAPROFIS Consegne'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Livraisons : vue d\'ensemble', 'Deliveries overview', 'Consegne: riepilogo'],
    tPlan: ['Planifier', 'Plan', 'Pianifica'], tPlanT: ['Calcul d\'itinéraire et tournée', 'Route calculation and tour', 'Calcolo percorso e giro'], tRun: ['En tournée', 'On tour', 'In giro'], tRunT: ['Tournée du chauffeur', 'Driver\'s tour', 'Giro dell\'autista'],
    tCal: ['Calendrier', 'Calendar', 'Calendario'], tCalT: ['Calendrier des livraisons et marchés', 'Deliveries and markets calendar', 'Calendario consegne e mercati'], tDeliv: ['Livraisons', 'Deliveries', 'Consegne'], tDelivT: ['Toutes les livraisons', 'All deliveries', 'Tutte le consegne'],
    tTours: ['Tournées', 'Tours', 'Giri'], tToursT: ['Tournées enregistrées', 'Saved tours', 'Giri salvati'], tPlaces: ['Lieux', 'Places', 'Luoghi'], tPlacesT: ['Lieux, marchés et clients', 'Places, markets and customers', 'Luoghi, mercati e clienti'], tLegs: ['Distances', 'Distances', 'Distanze'], tLegsT: ['Distances connues entre lieux', 'Known distances between places', 'Distanze note tra luoghi'],
    kToday: ['livraisons aujourd\'hui', 'deliveries today', 'consegne oggi'], kToPlan: ['à planifier', 'to plan', 'da pianificare'], kToursToday: ['tournées aujourd\'hui', 'tours today', 'giri oggi'], kDoneM: ['livrées ce mois', 'delivered this month', 'consegnate questo mese'],
    kRate: ['taux de réussite (mois)', 'success rate (month)', 'tasso di successo (mese)'], kKmM: ['km estimés ce mois', 'estimated km this month', 'km stimati questo mese'], kFuelM: ['carburant estimé ce mois', 'estimated fuel this month', 'carburante stimato questo mese'],
    todayTours: ['Tournées du jour', 'Today\'s tours', 'Giri di oggi'], noTourToday: ['Aucune tournée prévue aujourd\'hui.', 'No tour planned today.', 'Nessun giro previsto oggi.'], toPlanL: ['Livraisons à planifier', 'Deliveries to plan', 'Consegne da pianificare'], allPlanned: ['Tout est planifié.', 'Everything is planned.', 'Tutto pianificato.'],
    nextMarkets: ['Jours de marché (14 prochains jours)', 'Market days (next 14 days)', 'Giorni di mercato (prossimi 14 giorni)'], noMarkets: ['Aucun marché renseigné : indiquez un jour de marché connu et le cycle dans « Lieux ».', 'No market set: enter a known market day and the cycle in "Places".', 'Nessun mercato impostato: indica un giorno di mercato noto e il ciclo in «Luoghi».'],
    dataWarn: ['Données à compléter', 'Data to complete', 'Dati da completare'], warnNoPlace: ['livraison(s) sans lieu : impossible de calculer l\'itinéraire.', 'delivery(ies) without a place: route cannot be calculated.', 'consegna/e senza luogo: impossibile calcolare il percorso.'],
    warnNoXY: ['lieu(x) sans coordonnées GPS : saisissez la distance dans « Distances » ou relevez la position sur place (📍).', 'place(s) without GPS coordinates: enter the distance in "Distances" or record the position on site (📍).', 'luogo/hi senza coordinate GPS: inserisci la distanza in «Distanze» o rileva la posizione sul posto (📍).'],
    estNote: ['Calcul hors ligne, sans internet : distances saisies ou mesurées en priorité, sinon estimation à vol d\'oiseau × coefficient routier. Vitesse, consommation et prix du carburant sont des estimations à corriger dans Réglages.', 'Offline calculation, no internet needed: entered or measured distances first, otherwise straight-line estimate × road factor. Speed, consumption and fuel price are estimates to adjust in Settings.', 'Calcolo offline, senza internet: prima le distanze inserite o misurate, altrimenti stima in linea d\'aria × coefficiente stradale. Velocità, consumo e prezzo del carburante sono stime da correggere in Impostazioni.'],
    date: ['Date', 'Date', 'Data'], vehicle: ['Véhicule', 'Vehicle', 'Mezzo'], driver: ['Chauffeur', 'Driver', 'Autista'], dphone: ['Téléphone du chauffeur', 'Driver\'s phone', 'Telefono autista'], depot: ['Départ (dépôt)', 'Start (depot)', 'Partenza (deposito)'], startT: ['Heure de départ', 'Start time', 'Ora di partenza'],
    retDepot: ['Retour au dépôt', 'Return to depot', 'Ritorno al deposito'], respect: ['Respecter créneaux et urgences', 'Respect time slots and urgency', 'Rispetta fasce orarie e urgenze'], noVehHelp: ['Aucun véhicule : ajoutez-le dans la section Véhicules.', 'No vehicle: add it in the Vehicles section.', 'Nessun mezzo: aggiungilo nella sezione Mezzi.'],
    delivOfDay: ['Livraisons du jour', 'Deliveries of the day', 'Consegne del giorno'], noDelivDay: ['Aucune livraison à planifier ce jour-là.', 'No delivery to plan that day.', 'Nessuna consegna da pianificare quel giorno.'], lateToPlan: ['livraison(s) en retard à rattraper', 'overdue delivery(ies) to catch up', 'consegna/e in ritardo da recuperare'],
    newDeliv: ['Nouvelle livraison', 'New delivery', 'Nuova consegna'], calc: ['Calculer le meilleur itinéraire', 'Calculate best route', 'Calcola il percorso migliore'], newTour: ['Nouvelle tournée', 'New tour', 'Nuovo giro'],
    route: ['Itinéraire', 'Route', 'Percorso'], kDist: ['distance', 'distance', 'distanza'], kTime: ['durée', 'duration', 'durata'], kBack: ['fin prévue', 'expected end', 'fine prevista'], kFuel: ['carburant', 'fuel', 'carburante'], kFuelCost: ['coût carburant', 'fuel cost', 'costo carburante'], kCollect: ['à encaisser', 'to collect', 'da incassare'],
    unkLegs: ['trajet(s) sans distance connue (lieux sans GPS ni distance saisie) : totaux incomplets.', 'leg(s) with unknown distance (places without GPS or entered distance): totals incomplete.', 'tratta/e senza distanza nota (luoghi senza GPS né distanza inserita): totali incompleti.'],
    noDepot: ['Départ non défini', 'Start not set', 'Partenza non definita'], backDepot: ['Retour au dépôt', 'Back to depot', 'Ritorno al deposito'], outSlot: ['hors créneau', 'outside slot', 'fuori fascia'],
    fuelBasis: ['Base du calcul :', 'Calculation basis:', 'Base di calcolo:'], fromVeh: ['réel, section Véhicules', 'actual, Vehicles section', 'reale, sezione Mezzi'], fromSet: ['estimation, Réglages', 'estimate, Settings', 'stima, Impostazioni'],
    estWarn: ['Certaines distances sont estimées : mesurez-les au compteur pour plus de précision.', 'Some distances are estimates: measure them with the odometer for more accuracy.', 'Alcune distanze sono stimate: misurale col contachilometri per maggiore precisione.'],
    saveTour: ['Enregistrer la tournée', 'Save tour', 'Salva il giro'], updTour: ['Mettre à jour la tournée', 'Update tour', 'Aggiorna il giro'],
    sLeg: ['distance saisie', 'entered distance', 'distanza inserita'], sEst: ['distance estimée', 'estimated distance', 'distanza stimata'], sOdo: ['mesurée au compteur', 'odometer measured', 'misurata col contakm'], sGps: ['mesurée GPS', 'GPS measured', 'misurata GPS'],
    sAir: ['estimation vol d\'oiseau', 'straight-line estimate', 'stima in linea d\'aria'], sNone: ['distance inconnue', 'unknown distance', 'distanza sconosciuta'], sSame: ['même lieu', 'same place', 'stesso luogo'],
    tourL: ['Tournée', 'Tour', 'Giro'], stops: ['arrêts', 'stops', 'fermate'], eta: ['Heure prévue', 'ETA', 'Ora prevista'], client: ['Client', 'Customer', 'Cliente'], place: ['Lieu', 'Place', 'Luogo'], goods: ['Marchandise', 'Goods', 'Merce'], phone: ['Téléphone', 'Phone', 'Telefono'],
    signature: ['Signature', 'Signature', 'Firma'], roadSheet: ['Feuille de route', 'Road sheet', 'Foglio di viaggio'], estShort: ['estimations', 'estimates', 'stime'], kmStart: ['Km au départ', 'Odometer start', 'Km partenza'], kmEnd: ['Km à l\'arrivée', 'Odometer end', 'Km arrivo'],
    real: ['réel', 'actual', 'reale'], editRoute: ['Modifier l\'itinéraire', 'Edit route', 'Modifica percorso'], sendDriver: ['Envoyer au chauffeur', 'Send to driver', 'Invia all\'autista'], toVeh: ['Enregistrer dans Véhicules', 'Record in Vehicles', 'Registra in Mezzi'],
    toVehQ: ['Enregistrer cette tournée comme course dans la section Véhicules ?', 'Record this tour as a trip in the Vehicles section?', 'Registrare questo giro come viaggio nella sezione Mezzi?'], tripMade: ['Course créée dans Véhicules', 'Trip created in Vehicles', 'Viaggio creato in Mezzi'], already: ['Déjà enregistrée', 'Already recorded', 'Già registrato'],
    noVehMod: ['Section Véhicules absente', 'Vehicles section missing', 'Sezione Mezzi assente'], fromTour: ['Tournée', 'Tour', 'Giro'], kDeliv: ['livraisons', 'deliveries', 'consegne'],
    toursHelp: ['Les tournées se créent dans « Planifier ». Touchez une tournée pour l\'envoyer au chauffeur, l\'imprimer ou la suivre.', 'Tours are created in "Plan". Tap a tour to send it to the driver, print it or follow it.', 'I giri si creano in «Pianifica». Tocca un giro per inviarlo all\'autista, stamparlo o seguirlo.'],
    startTour: ['Démarrer la tournée', 'Start tour', 'Avvia il giro'], endTour: ['Terminer la tournée', 'Finish tour', 'Termina il giro'], delivered: ['Livré', 'Delivered', 'Consegnato'], notDelivered: ['Non livré', 'Not delivered', 'Non consegnato'],
    savePos: ['Position', 'Position', 'Posizione'], savePosH: ['Enregistrer ici les coordonnées GPS de ce lieu', 'Save this place\'s GPS coordinates here', 'Salva qui le coordinate GPS di questo luogo'], locating: ['Recherche de la position…', 'Getting position…', 'Ricerca posizione…'],
    posBad: ['Position trop imprécise, réessayez à l\'extérieur', 'Position too inaccurate, try again outdoors', 'Posizione troppo imprecisa, riprova all\'aperto'], noGps: ['GPS indisponible', 'GPS unavailable', 'GPS non disponibile'], gpsErr: ['GPS :', 'GPS:', 'GPS:'],
    gpsDenied: ['autorisation refusée. Activez la localisation.', 'permission denied. Allow location.', 'permesso negato. Attiva la posizione.'], optional: ['Facultatif', 'Optional', 'Facoltativo'],
    receiver: ['Reçu par', 'Received by', 'Ricevuto da'], paidL: ['Encaissé (FCFA)', 'Collected (FCFA)', 'Incassato (FCFA)'], reason: ['Motif', 'Reason', 'Motivo'], replan: ['Replanifier pour le lendemain', 'Reschedule for the next day', 'Ripianifica per il giorno dopo'], replanned: ['Replanifiée après échec du', 'Rescheduled after failure on', 'Ripianificata dopo mancata consegna del'],
    runHelp: ['Fonctionne sans réseau. Le bouton 📍 enregistre la position du lieu : la prochaine fois l\'itinéraire sera plus précis. La navigation 🧭 ouvre Google Maps (réseau ou cartes hors ligne nécessaires).', 'Works without network. The 📍 button saves the place position so the next route is more accurate. Navigation 🧭 opens Google Maps (needs network or offline maps).', 'Funziona senza rete. Il tasto 📍 salva la posizione del luogo: la prossima volta il percorso sarà più preciso. La navigazione 🧭 apre Google Maps (serve rete o mappe offline).'],
    today: ['Aujourd\'hui', 'Today', 'Oggi'], calHelp: ['🛒 = jour de marché (selon le cycle saisi dans « Lieux »), 🚚 = tournée. Touchez un jour pour planifier.', '🛒 = market day (from the cycle entered in "Places"), 🚚 = tour. Tap a day to plan it.', '🛒 = giorno di mercato (secondo il ciclo inserito in «Luoghi»), 🚚 = giro. Tocca un giorno per pianificarlo.'],
    impSales: ['Importer les commandes de Ventes', 'Import orders from Sales', 'Importa gli ordini da Vendite'], noSales: ['Section Ventes absente', 'Sales section missing', 'Sezione Vendite assente'], fromSales: ['Commande', 'Order', 'Ordine'], imported: ['importée(s)', 'imported', 'importata/e'], nothingNew: ['Aucune nouvelle commande confirmée', 'No new confirmed order', 'Nessun nuovo ordine confermato'],
    placeHere: ['Nouveau lieu à ma position', 'New place at my position', 'Nuovo luogo alla mia posizione'],
    placesHelp: ['Pour chaque lieu : coordonnées GPS (bouton ci-dessus, sur place) et, pour un marché, un jour de marché connu + le cycle (souvent 8 jours dans l\'Ouest, à vérifier localement).', 'For each place: GPS coordinates (button above, on site) and, for a market, one known market day + the cycle (often 8 days in the West region, check locally).', 'Per ogni luogo: coordinate GPS (tasto sopra, sul posto) e, per un mercato, un giorno di mercato noto + il ciclo (spesso 8 giorni nell\'Ovest, da verificare sul posto).'],
    legsHelp: ['Saisissez ici les distances réelles entre deux lieux (compteur ou GPS d\'une course). Elles remplacent toujours les estimations. Le temps est calculé selon le type de route si vous le laissez vide.', 'Enter real distances between two places here (odometer or GPS of a trip). They always override estimates. Time is computed from the road type if left empty.', 'Inserisci qui le distanze reali tra due luoghi (contachilometri o GPS di un viaggio). Sostituiscono sempre le stime. Se lasci vuoto il tempo, viene calcolato secondo il tipo di strada.'],
    delivery: ['Livraison', 'Delivery', 'Consegna'], slot: ['Créneau', 'Time slot', 'Fascia oraria'], prio: ['Priorité', 'Priority', 'Priorità'], urgent: ['urgent', 'urgent', 'urgente'], placeH: ['Choisir dans « Lieux » (nécessaire pour l\'itinéraire).', 'Pick from "Places" (needed for the route).', 'Scegli da «Luoghi» (serve per il percorso).'],
    addr: ['Repère / adresse', 'Landmark / address', 'Punto di riferimento / indirizzo'], addrH: ['Ex. « derrière l\'église, maison bleue ».', 'E.g. "behind the church, blue house".', 'Es. «dietro la chiesa, casa blu».'], qty: ['Quantité (sacs, colis)', 'Quantity (bags, parcels)', 'Quantità (sacchi, colli)'], kg: ['Poids (kg)', 'Weight (kg)', 'Peso (kg)'],
    priceL: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], status: ['Statut', 'Status', 'Stato'], seq: ['Ordre', 'Order', 'Ordine'], doneAt: ['Heure de livraison', 'Delivery time', 'Ora consegna'], src: ['Origine', 'Source', 'Origine'], note: ['Note', 'Note', 'Note'],
    code: ['Code', 'Code', 'Codice'], estKm: ['km estimés', 'estimated km', 'km stimati'], name: ['Nom', 'Name', 'Nome'], kind: ['Type', 'Type', 'Tipo'], area: ['Village / quartier / ville', 'Village / district / town', 'Villaggio / quartiere / città'], areaH: ['Ex. Baméka, Bansoa, Bafoussam.', 'E.g. Baméka, Bansoa, Bafoussam.', 'Es. Baméka, Bansoa, Bafoussam.'],
    lat: ['Latitude', 'Latitude', 'Latitudine'], latH: ['Ex. 5.4712 (décimal). Plus simple : bouton 📍 sur place.', 'E.g. 5.4712 (decimal). Easier: 📍 button on site.', 'Es. 5.4712 (decimale). Più semplice: tasto 📍 sul posto.'], lon: ['Longitude', 'Longitude', 'Longitudine'], gpsL: ['GPS', 'GPS', 'GPS'],
    mRef: ['Un jour de marché connu', 'A known market day', 'Un giorno di mercato noto'], mRefH: ['Date d\'un marché déjà observé.', 'Date of a market already observed.', 'Data di un mercato già osservato.'], mCycle: ['Cycle du marché (jours)', 'Market cycle (days)', 'Ciclo del mercato (giorni)'],
    mCycleH: ['7 = chaque semaine ; 8 = semaine traditionnelle de 8 jours. Vide = pas de marché.', '7 = weekly; 8 = traditional 8-day week. Empty = no market.', '7 = settimanale; 8 = settimana tradizionale di 8 giorni. Vuoto = nessun mercato.'], nextM: ['Prochain marché', 'Next market', 'Prossimo mercato'],
    contact: ['Contact', 'Contact', 'Contatto'], legL: ['Distance', 'Distance', 'Distanza'], fromL: ['De', 'From', 'Da'], toL: ['À', 'To', 'A'], km: ['Km', 'Km', 'Km'], minL: ['Temps (min)', 'Time (min)', 'Tempo (min)'], minH: ['Vide = calculé.', 'Empty = computed.', 'Vuoto = calcolato.'], road: ['Type de route', 'Road type', 'Tipo di strada'], srcL: ['Source', 'Source', 'Fonte'],
    depotDef: ['Dépôt par défaut', 'Default depot', 'Deposito predefinito'], speedL: ['Vitesse moyenne sur route bitumée (km/h)', 'Average speed on paved road (km/h)', 'Velocità media su asfalto (km/h)'],
    speedH: ['Estimation de départ : 25 km/h pour un tricycle chargé. Latérite ≈ ×0,7 ; piste ≈ ×0,45.', 'Starting estimate: 25 km/h for a loaded tricycle. Laterite ≈ ×0.7; track ≈ ×0.45.', 'Stima iniziale: 25 km/h per un triciclo carico. Laterite ≈ ×0,7; pista ≈ ×0,45.'],
    rfL: ['Coefficient routier', 'Road factor', 'Coefficiente stradale'], rfH: ['Distance route ÷ distance à vol d\'oiseau. 1,4 par défaut (estimation) ; à ajuster avec les distances mesurées.', 'Road distance ÷ straight-line distance. Default 1.4 (estimate); adjust with measured distances.', 'Distanza stradale ÷ distanza in linea d\'aria. 1,4 di default (stima); da regolare con le distanze misurate.'],
    svcL: ['Temps par arrêt (min)', 'Time per stop (min)', 'Tempo per fermata (min)'], svcH: ['Déchargement, paiement, signature.', 'Unloading, payment, signature.', 'Scarico, pagamento, firma.'], consL: ['Consommation (L/100 km)', 'Consumption (L/100 km)', 'Consumo (L/100 km)'],
    consH: ['Estimation de départ 5 L/100 km (tricycle 200 cc chargé) : à remplacer par la valeur réelle.', 'Starting estimate 5 L/100 km (loaded 200 cc tricycle): replace with the actual value.', 'Stima iniziale 5 L/100 km (triciclo 200 cc carico): da sostituire col valore reale.'],
    fpL: ['Prix du carburant (FCFA/L)', 'Fuel price (FCFA/L)', 'Prezzo carburante (FCFA/L)'], fpH: ['840 = prix du super fixé en février 2024 ; à vérifier à la pompe.', '840 = super price set in February 2024; check at the pump.', '840 = prezzo della benzina fissato a febbraio 2024; da verificare alla pompa.'],
    useRealL: ['Utiliser les chiffres réels de Véhicules', 'Use actual figures from Vehicles', 'Usa i dati reali di Mezzi'], useRealH: ['Si des pleins (litres + montant) et des km sont enregistrés dans Véhicules, ils remplacent les estimations.', 'If fill-ups (litres + amount) and km are recorded in Vehicles, they replace the estimates.', 'Se in Mezzi sono registrati rifornimenti (litri + importo) e km, sostituiscono le stime.'],
    presetDepot: ['Ajouter le dépôt CAPROFIS (Baméka, sans coordonnées)', 'Add CAPROFIS depot (Baméka, no coordinates)', 'Aggiungi il deposito CAPROFIS (Baméka, senza coordinate)'], mapNeedXY: ['Plan affiché quand les lieux ont des coordonnées GPS', 'Map shown when places have GPS coordinates', 'Mappa visibile quando i luoghi hanno coordinate GPS'], noPlace: ['sans lieu', 'no place', 'senza luogo']
  })
});
}
