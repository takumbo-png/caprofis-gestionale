/* CAPROFIS – Section Véhicules & logistique : coûts, courses, documents, navigation, trace GPS (autonome) */
'use strict';
{
const VT = [opt('tri', 'Tricycle cargo', 'Cargo tricycle', 'Triciclo cargo'), opt('moto', 'Moto', 'Motorbike', 'Moto'), opt('pick', 'Pick-up', 'Pick-up', 'Pick-up'), opt('truck', 'Camion', 'Truck', 'Camion'), opt('car', 'Voiture', 'Car', 'Auto'), opt('other', 'Autre', 'Other', 'Altro')];
const VS = [opt('plan', 'À acheter', 'To buy', 'Da acquistare'), opt('on', 'En service', 'In service', 'In servizio'), opt('rep', 'En réparation', 'Under repair', 'In riparazione'), opt('off', 'Hors service / vendu', 'Out of service / sold', 'Fuori servizio / venduto')];
const CK = [opt('fuel', 'Carburant (gasoil / essence)', 'Fuel (diesel / petrol)', 'Carburante (gasolio / benzina)'), opt('toll', 'Péage', 'Toll', 'Pedaggio'), opt('maint', 'Entretien / vidange', 'Servicing / oil change', 'Manutenzione / tagliando'),
  opt('rep', 'Réparation / pièces', 'Repair / parts', 'Riparazione / ricambi'), opt('tyre', 'Pneus', 'Tyres', 'Pneumatici'), opt('wash', 'Lavage', 'Washing', 'Lavaggio'), opt('park', 'Stationnement', 'Parking', 'Parcheggio'),
  opt('fine', 'Amende / contrôle', 'Fine / roadside check', 'Multa / controllo'), opt('ins', 'Assurance', 'Insurance', 'Assicurazione'), opt('tax', 'Vignette / taxes', 'Road tax', 'Bollo / tasse'), opt('other', 'Autre', 'Other', 'Altro')];
const TP = [opt('trans', 'Transport payant', 'Paid transport', 'Trasporto a pagamento'), opt('deliv', 'Livraison client', 'Customer delivery', 'Consegna cliente'), opt('supply', 'Approvisionnement', 'Supply run', 'Approvvigionamento'), opt('serv', 'Service interne', 'Internal errand', 'Servizio interno')];
const TS = [opt('plan', 'Prévue', 'Planned', 'Pianificata'), opt('go', 'En route', 'On the way', 'In viaggio'), opt('done', 'Livrée / terminée', 'Delivered / done', 'Consegnata / conclusa'), opt('cancel', 'Annulée', 'Cancelled', 'Annullata')];
const DOCS = [opt('cg', 'Carte grise', 'Registration card', 'Carta di circolazione'), opt('ins', 'Assurance', 'Insurance', 'Assicurazione'), opt('vt', 'Visite technique', 'Roadworthiness test', 'Revisione'),
  opt('vig', 'Vignette / taxe', 'Road tax', 'Bollo'), opt('perm', 'Autorisation de transport', 'Transport permit', 'Autorizzazione trasporto'), opt('lic', 'Permis du chauffeur', 'Driver\'s licence', 'Patente autista'), opt('other', 'Autre', 'Other', 'Altro')];
const vOpts = () => App.data.vehicles.map(v => ({v: v.id, l: `${v.code || ''} ${v.plate ? '· ' + v.plate : ''}`.trim()}));
const vname = id => { const v = App.get('vehicles', id); return v ? v.code || v.plate : ''; };
const docAlert = d => { const x = App.daysLeft(d.expiry); return x != null && x <= 30; };
const tripDist = t => +t.km || (t.kmEnd && t.kmStart ? t.kmEnd - t.kmStart : 0) || +t.gpsKm || 0;
const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b[0] - a[0]), dLo = r(b[1] - a[1]); const h = Math.sin(dLa / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

/* ----- trace GPS (au premier plan uniquement) ----- */
const G = {watch: null, pts: [], km: 0, t0: 0, wake: null, trip: null, speed: 0, acc: null};
async function wakeOn() { try { if ('wakeLock' in navigator) G.wake = await navigator.wakeLock.request('screen'); } catch (e) { G.wake = null; } }
document.addEventListener('visibilitychange', () => { if (G.watch != null && document.visibilityState === 'visible') wakeOn(); });
function gpsStart(tripId) {
  if (!navigator.geolocation) { App.toast(App.t('noGps')); return; }
  G.pts = []; G.km = 0; G.t0 = Date.now(); G.trip = tripId; wakeOn();
  G.watch = navigator.geolocation.watchPosition(p => {
    const pt = [+p.coords.latitude.toFixed(6), +p.coords.longitude.toFixed(6), Date.now()]; G.acc = Math.round(p.coords.accuracy); G.speed = p.coords.speed != null ? p.coords.speed * 3.6 : G.speed;
    const last = G.pts[G.pts.length - 1];
    if (p.coords.accuracy > 60) return; // point trop imprécis
    if (!last || hav(last, pt) >= 0.02) { if (last) G.km += hav(last, pt); G.pts.push(pt); }
    const el = document.getElementById('gpsinfo'); if (el) el.innerHTML = gpsInfo(); drawTrack();
  }, e => { if (e.code !== 3) App.toast(App.t('gpsErr') + ' ' + (e.code === 1 ? App.t('gpsDenied') : e.message || '')); }, {enableHighAccuracy: true, maximumAge: 5000, timeout: 30000});
}
async function gpsStop() {
  if (G.watch != null) navigator.geolocation.clearWatch(G.watch); G.watch = null; try { G.wake && G.wake.release(); } catch (e) {} G.wake = null;
  const t = App.get('trips', G.trip);
  if (t) { const step = Math.max(1, Math.ceil(G.pts.length / 400)); t.track = G.pts.filter((_, i) => i % step === 0 || i === G.pts.length - 1); t.gpsKm = +G.km.toFixed(2);
    t.dur = Math.round((Date.now() - G.t0) / 60000); if (t.status === 'go') t.status = 'done'; t.end = App.hm(Date.now()); await App.upsert('trips', t); }
  G.trip = null; App.toast(App.t('saved')); App.render();
}
const gpsInfo = () => `<div class="kpis"><div class="kpi a"><b>${G.km.toFixed(2)}</b><span>km</span></div><div class="kpi"><b>${Math.round((Date.now() - G.t0) / 60000)}</b><span>min</span></div><div class="kpi"><b>${Math.round(G.speed || 0)}</b><span>km/h</span></div><div class="kpi"><b>${G.pts.length}</b><span>${App.t('points')}${G.acc ? ' · ±' + G.acc + ' m' : ''}</span></div></div>`;
function drawTrack(pts) {
  const svg = document.getElementById('trk'); if (!svg) return; pts = pts || G.pts; const W = svg.clientWidth || 320, H = 220;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (pts.length < 2) { svg.innerHTML = `<text x="${W / 2}" y="${H / 2}" text-anchor="middle" fill="currentColor" font-size="14">${App.esc(App.t('waitFix'))}</text>`; return; }
  const la = pts.map(p => p[0]), lo = pts.map(p => p[1]); const [a, b, c, d] = [Math.min(...la), Math.max(...la), Math.min(...lo), Math.max(...lo)];
  const k = Math.min((W - 30) / Math.max(1e-6, (d - c) * Math.cos(a * Math.PI / 180)), (H - 30) / Math.max(1e-6, b - a));
  const xy = p => [15 + (p[1] - c) * Math.cos(a * Math.PI / 180) * k, H - 15 - (p[0] - a) * k];
  const path = pts.map((p, i) => (i ? 'L' : 'M') + xy(p).map(v => v.toFixed(1)).join(',')).join('');
  const s = xy(pts[0]), e = xy(pts[pts.length - 1]);
  svg.innerHTML = `<path d="${path}" fill="none" stroke="var(--acc)" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${s[0]}" cy="${s[1]}" r="7" fill="var(--ok)"/><circle cx="${e[0]}" cy="${e[1]}" r="7" fill="var(--brown)"/>`;
}
const gpx = t => `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="CAPROFIS"><trk><name>${App.esc(t.from || '')} - ${App.esc(t.to || '')} ${t.date}</name><trkseg>${(t.track || []).map(p => `<trkpt lat="${p[0]}" lon="${p[1]}"><time>${new Date(p[2]).toISOString()}</time></trkpt>`).join('')}</trkseg></trk></gpx>`;
const navUrl = (dest, app) => app === 'waze' ? `https://waze.com/ul?q=${encodeURIComponent(dest)}&navigate=yes` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(dest)}&travelmode=driving`;

function vRoute() {
  const st = App.view.state;
  if (G.watch != null) { const t = App.get('trips', G.trip) || {};
    return {html: `<p class="chip ok">● ${App.t('tracking')}</p><h2 style="margin-top:8px">${App.esc(t.from || '')} → ${App.esc(t.to || '')}</h2><div id="gpsinfo">${gpsInfo()}</div><svg id="trk" class="trk" role="img" aria-label="track"></svg>
      <p class="warn">${App.t('keepOpen')}</p><div class="row wrap">${t.to ? `<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(navUrl(t.to))}">🧭 Google Maps</a><a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(navUrl(t.to, 'waze'))}">Waze</a>` : ''}<button class="pri" data-stop>■ ${App.t('stopTrip')}</button></div>`,
      bind(root) { root.querySelector('[data-stop]').onclick = gpsStop; drawTrack(); clearInterval(G.iv); G.iv = setInterval(() => { const el = document.getElementById('gpsinfo'); if (el && G.watch != null) el.innerHTML = gpsInfo(); else clearInterval(G.iv); }, 5000); }};
  }
  return {html: `<form class="frm"><div class="grid">${App.fieldInput({k: 'veh', l: 'vehicle', t: 'select', opts: vOpts, req: true}, st.veh || (App.data.vehicles[0] || {}).id)}
    ${App.fieldInput({k: 'driver', l: 'driver'}, st.driver)}${App.fieldInput({k: 'purpose', l: 'purpose', t: 'select', opts: TP}, st.purpose || 'trans')}
    ${App.fieldInput({k: 'from', l: 'from'}, st.from)}${App.fieldInput({k: 'to', l: 'to', req: true, help: 'toHelp'}, st.to)}${App.fieldInput({k: 'client', l: 'client'}, st.client)}
    ${App.fieldInput({k: 'goods', l: 'goods'}, st.goods)}${App.fieldInput({k: 'kmStart', l: 'kmStart', t: 'num'}, st.kmStart)}</div>
    <div class="row wrap"><button type="button" class="ghost" data-nav="g">🧭 Google Maps</button><button type="button" class="ghost" data-nav="w">Waze</button><button class="pri">▶ ${App.t('startTrip')}</button></div></form>
    <p class="muted">${App.t('gpsLimits')}</p>`,
    bind(root) { const fm = root.querySelector('form');
      const rd = () => { for (const k of ['veh', 'driver', 'purpose', 'from', 'to', 'client', 'goods', 'kmStart']) st[k] = fm.elements[k].value.trim(); };
      fm.oninput = rd;
      root.querySelectorAll('[data-nav]').forEach(b => b.onclick = () => { rd(); if (!st.to) { App.toast(App.t('toHelp')); return; } window.open(navUrl(st.to, b.dataset.nav === 'w' ? 'waze' : ''), '_blank', 'noopener'); });
      fm.onsubmit = async e => { e.preventDefault(); rd(); const t = await App.upsert('trips', {date: App.today(), start: App.hm(Date.now()), veh: st.veh, driver: st.driver, purpose: st.purpose, from: st.from, to: st.to, client: st.client, goods: st.goods, kmStart: st.kmStart ? +st.kmStart : '', status: 'go'});
        gpsStart(t.id); App.render(); }; }};
}
function tripView(id) {
  const t = App.get('trips', id); if (!t) return;
  App.modal(`<h2>${App.esc(t.from || '')} → ${App.esc(t.to || '')}</h2><p class="muted">${App.fdate(t.date)} ${App.esc(t.start || '')}–${App.esc(t.end || '')} · ${App.esc(vname(t.veh))} · ${App.esc(t.driver || '')}</p>
    <p class="lr"><span>${App.t('dist')}</span><b>${App.num(tripDist(t), 1)} km</b></p>${t.gpsKm ? `<p class="lr"><span>GPS</span><b>${App.num(t.gpsKm, 2)} km · ${App.num(t.dur || 0, 0)} min</b></p>` : ''}
    <svg id="trk" class="trk"></svg><div class="row wrap">${(t.track || []).length ? `<button class="ghost" data-a="gpx">GPX</button><a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&origin=${t.track[0][0]},${t.track[0][1]}&destination=${t.track[t.track.length - 1][0]},${t.track[t.track.length - 1][1]}">🗺 Google Maps</a>` : ''}
    <button class="ghost" data-a="edit">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
    drawTrack(t.track || []);
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; if (a === 'x') App.closeModal(); else if (a === 'edit') App.form('trips', t); else if (a === 'gpx') App.download(`CAPROFIS_trace_${t.date}.gpx`, gpx(t), 'application/gpx+xml'); });
  });
}

function vDash() {
  const st = App.view.state; st.m ||= App.today().slice(0, 7);
  const inM = r => (r.date || '').startsWith(st.m);
  const rows = App.data.vehicles.map(v => { const tr = App.data.trips.filter(t => t.veh === v.id && inM(t) && t.status !== 'cancel'), co = App.data.costs.filter(c => c.veh === v.id && inM(c));
    const rev = App.sum(tr, t => t.price), got = App.sum(tr, t => t.paid), cost = App.sum(co, c => c.amount), km = App.sum(tr, tripDist), lit = App.sum(co.filter(c => c.kind === 'fuel'), c => c.liters);
    return {v, n: tr.length, rev, got, cost, km, lit, margin: rev - cost}; });
  const byK = {}; App.data.costs.filter(inM).forEach(c => { byK[c.kind] = (byK[c.kind] || 0) + (+c.amount || 0); });
  const ks = Object.entries(byK).sort((a, b) => b[1] - a[1]), mx = ks.length ? ks[0][1] : 1;
  const al = App.data.vdocs.filter(docAlert);
  const R = k => App.sum(rows, r => r[k]);
  return {html: `<div class="bar"><label for="dm" class="muted">${App.t('month')}</label><input id="dm" type="month" value="${st.m}" style="max-width:200px"><a class="btn pri" href="#vehicules/route">▶ ${App.t('tRoute')}</a></div>
    ${App.kpis([{v: R('n'), l: 'kTrips'}, {v: App.money(R('rev')), l: 'kRev', c: 'a'}, {v: App.money(R('cost')), l: 'kCost'}, {v: App.money(R('margin')), l: 'kMargin', c: R('margin') < 0 ? 'bad' : ''}, {v: App.money(R('rev') - R('got')), l: 'kToCollect'}, {v: al.length, l: 'kDocs', c: al.length ? 'bad' : ''}])}
    ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${App.t('vehicle')}</th><th>${App.t('kTrips')}</th><th>km</th><th>${App.t('kRev')}</th><th>${App.t('kCost')}</th><th>${App.t('kMargin')}</th><th>${App.t('costKm')}</th><th>L/100 km</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td data-l="${App.t('vehicle')}"><b>${App.esc(r.v.code || '')}</b> ${App.esc(r.v.plate || '')}</td><td class="n" data-l="${App.t('kTrips')}">${r.n}</td><td class="n" data-l="km">${App.num(r.km, 0)}</td><td class="n" data-l="${App.t('kRev')}">${App.money(r.rev)}</td><td class="n" data-l="${App.t('kCost')}">${App.money(r.cost)}</td>
      <td class="n ${r.margin < 0 ? 'bad' : ''}" data-l="${App.t('kMargin')}">${App.money(r.margin)}</td><td class="n" data-l="${App.t('costKm')}">${r.km ? App.money(r.cost / r.km) : ''}</td><td class="n" data-l="L/100 km">${r.km && r.lit ? App.num(r.lit / r.km * 100, 1) : ''}</td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${App.t('noVeh')}</p>`}
    <div class="box"><h3>${App.t('costsBy')}</h3>${ks.map(([k, v]) => `<div class="hb"><span>${App.esc(App.tl((CK.find(c => c.v === k) || {}).l))}</span><i style="width:${v / mx * 100}%"></i><b>${App.money(v)}</b></div>`).join('') || `<p class="muted">${App.t('empty')}</p>`}</div>
    ${al.length ? `<div class="box"><h3>${App.t('docsAlert')}</h3>${al.map(d => `<p class="lr"><span>${App.esc(vname(d.veh))} · ${App.esc(App.tl((DOCS.find(x => x.v === d.doc) || {}).l))}</span><b class="neg">${App.fdate(d.expiry)}</b></p>`).join('')}</div>` : ''}`,
    bind(root) { root.querySelector('#dm').onchange = e => { if (e.target.value) { st.m = e.target.value; App.render(); } }; }};
}
function vTrips() {
  const lv = App.listView('trips', {sort: 'date', dir: -1, filterBy: 'veh', newRec: () => ({date: App.today(), status: 'done', veh: (App.data.vehicles[0] || {}).id})});
  return {html: lv.html, bind(root) { lv.bind(root); root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => tripView(tr.dataset.id); }); }};
}

App.register({
  icon: '🚚', color: '#a8551b', title: {fr: 'Véhicules et logistique', en: 'Vehicles and logistics', it: 'Mezzi e logistica'}, desc: {fr: 'Courses, gasoil, péages, entretien, GPS', en: 'Trips, fuel, tolls, servicing, GPS', it: 'Viaggi, gasolio, pedaggi, manutenzione, GPS'},
  id: 'vehicules', code: 'VEH', version: '1.0 – 2026-12-14',
  presets: [{l: 'presetTri', coll: 'vehicles', key: 'code', rows: () => [{code: 'TRI-01', type: 'tri', model: 'Tricycle cargo 200 cc', project: 'CAP-TRI', status: 'plan', note: 'Choix du 14/12/2026 (analyse 21-MEZ-01). Achat après RCCM + NIU, signature conjointe.'}]}],
  collections: [
    {name: 'vehicles', label: 'vehicle', fields: [{k: 'code', l: 'code', req: true, list: true}, {k: 'type', l: 'vtype', t: 'select', opts: VT, list: true}, {k: 'model', l: 'model', list: true},
      {k: 'plate', l: 'plate', list: true}, {k: 'chassis', l: 'chassis'}, {k: 'buyDate', l: 'buyDate', t: 'date'}, {k: 'price', l: 'buyPrice', t: 'money'}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS},
      {k: 'driver', l: 'driver', list: true}, {k: 'kmInit', l: 'kmInit', t: 'num'}, {k: 'status', l: 'status', t: 'select', opts: VS, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'trips', label: 'trip', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'veh', l: 'vehicle', t: 'select', opts: vOpts, req: true, list: true}, {k: 'driver', l: 'driver', list: true},
      {k: 'purpose', l: 'purpose', t: 'select', opts: TP}, {k: 'from', l: 'from', list: true}, {k: 'to', l: 'to', list: true}, {k: 'client', l: 'client', list: true}, {k: 'phone', l: 'phone', t: 'tel'},
      {k: 'goods', l: 'goods'}, {k: 'qty', l: 'qtyL'}, {k: 'price', l: 'priceL', t: 'money', list: true}, {k: 'paid', l: 'paidL', t: 'money', list: true},
      {k: 'rest', l: 'rest', t: 'money', list: true, calc: t => Math.max(0, (+t.price || 0) - (+t.paid || 0)), cls: t => (+t.price || 0) > (+t.paid || 0) ? 'bad' : ''},
      {k: 'kmStart', l: 'kmStart', t: 'num'}, {k: 'kmEnd', l: 'kmEnd', t: 'num'}, {k: 'km', l: 'kmManual', t: 'num'}, {k: 'distC', l: 'dist', list: true, calc: t => tripDist(t) ? App.num(tripDist(t), 1) : ''},
      {k: 'voucher', l: 'voucher'}, {k: 'status', l: 'status', t: 'select', opts: TS, list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'costs', label: 'cost', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'veh', l: 'vehicle', t: 'select', opts: vOpts, req: true, list: true},
      {k: 'kind', l: 'ckind', t: 'select', opts: CK, req: true, list: true}, {k: 'desc', l: 'desc', list: true}, {k: 'amount', l: 'amount', t: 'money', req: true, list: true},
      {k: 'liters', l: 'liters', t: 'num', list: true}, {k: 'odo', l: 'odo', t: 'num'}, {k: 'place', l: 'place'}, {k: 'supplier', l: 'supplier'}, {k: 'by', l: 'by'},
      {k: 'proof', l: 'proof', t: 'bool', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'vdocs', label: 'vdoc', fields: [{k: 'veh', l: 'vehicle', t: 'select', opts: vOpts, req: true, list: true}, {k: 'doc', l: 'docT', t: 'select', opts: DOCS, req: true, list: true}, {k: 'number', l: 'number', list: true},
      {k: 'issued', l: 'issued', t: 'date'}, {k: 'expiry', l: 'expiry', t: 'date', list: true, cls: d => docAlert(d) ? 'bad' : ''}, {k: 'left', l: 'left', list: true, calc: d => App.daysLeft(d.expiry) ?? ''},
      {k: 'cost', l: 'amount', t: 'money'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash}, {id: 'route', l: 'tRoute', title: 'tRouteT', icon: '🧭', view: vRoute},
    {id: 'trips', l: 'tTrips', title: 'tTripsT', icon: '🛣', view: vTrips}, {id: 'costs', l: 'tCosts', title: 'tCostsT', icon: '⛽', view: () => App.listView('costs', {sort: 'date', dir: -1, filterBy: 'kind', newRec: () => ({date: App.today(), kind: 'fuel', veh: (App.data.vehicles[0] || {}).id})})},
    {id: 'vdocs', l: 'tDocs', title: 'tDocsT', icon: '📋', view: () => App.listView('vdocs', {sort: 'expiry', rowClass: d => docAlert(d) ? 'late' : ''})},
    {id: 'vehicles', l: 'tVeh', icon: '🚚', view: () => App.listView('vehicles', {sort: 'code'})}],
  i18n: tri({
    appName: ['CAPROFIS Véhicules', 'CAPROFIS Vehicles', 'CAPROFIS Mezzi'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Rentabilité des véhicules', 'Vehicle profitability', 'Redditività dei mezzi'],
    tRoute: ['Trajet GPS', 'GPS trip', 'Viaggio GPS'], tRouteT: ['Navigation et trace GPS', 'Navigation and GPS track', 'Navigazione e traccia GPS'], tTrips: ['Courses', 'Trips', 'Viaggi'], tTripsT: ['Courses et livraisons', 'Trips and deliveries', 'Viaggi e consegne'],
    tCosts: ['Coûts', 'Costs', 'Costi'], tCostsT: ['Gasoil, péages, entretien…', 'Fuel, tolls, servicing…', 'Gasolio, pedaggi, manutenzione…'], tDocs: ['Papiers', 'Papers', 'Documenti'], tDocsT: ['Papiers des véhicules', 'Vehicle papers', 'Documenti dei mezzi'], tVeh: ['Parc', 'Fleet', 'Parco mezzi'],
    month: ['Mois', 'Month', 'Mese'], kTrips: ['courses', 'trips', 'viaggi'], kRev: ['recettes', 'revenue', 'ricavi'], kCost: ['coûts', 'costs', 'costi'], kMargin: ['marge', 'margin', 'margine'], kToCollect: ['à encaisser', 'to collect', 'da incassare'], kDocs: ['papiers expirant ≤ 30 j', 'papers expiring ≤ 30 d', 'documenti in scadenza ≤ 30 gg'],
    costKm: ['coût / km', 'cost / km', 'costo / km'], costsBy: ['Coûts du mois par type', 'Costs this month by type', 'Costi del mese per tipo'], docsAlert: ['Papiers à renouveler', 'Papers to renew', 'Documenti da rinnovare'],
    noVeh: ['Aucun véhicule. Ajoutez-le dans « Parc » ou chargez le tricycle prévu (Réglages).', 'No vehicle yet. Add one in "Fleet" or load the planned tricycle (Settings).', 'Nessun mezzo. Aggiungilo in «Parco mezzi» o carica il triciclo previsto (Impostazioni).'],
    vehicle: ['Véhicule', 'Vehicle', 'Mezzo'], code: ['Code', 'Code', 'Codice'], vtype: ['Type', 'Type', 'Tipo'], model: ['Modèle', 'Model', 'Modello'], plate: ['Immatriculation', 'Plate', 'Targa'], chassis: ['N° de châssis', 'Chassis no.', 'N° telaio'],
    buyDate: ['Date d\'achat', 'Purchase date', 'Data acquisto'], buyPrice: ['Prix d\'achat (FCFA)', 'Purchase price (FCFA)', 'Prezzo d\'acquisto (FCFA)'], project: ['Projet', 'Project', 'Progetto'], driver: ['Chauffeur', 'Driver', 'Autista'], kmInit: ['Kilométrage à l\'achat', 'Odometer at purchase', 'Km all\'acquisto'],
    status: ['Statut', 'Status', 'Stato'], note: ['Note', 'Note', 'Note'], trip: ['Course', 'Trip', 'Viaggio'], date: ['Date', 'Date', 'Data'], purpose: ['Motif', 'Purpose', 'Scopo'], from: ['Départ', 'From', 'Partenza'], to: ['Destination', 'Destination', 'Destinazione'],
    toHelp: ['Lieu ou adresse (ex. Marché A de Bafoussam).', 'Place or address (e.g. Bafoussam market A).', 'Luogo o indirizzo (es. Mercato A di Bafoussam).'], client: ['Client', 'Customer', 'Cliente'], phone: ['Téléphone', 'Phone', 'Telefono'], goods: ['Marchandise', 'Goods', 'Merce'], qtyL: ['Quantité (sacs, colis)', 'Quantity (bags, parcels)', 'Quantità (sacchi, colli)'],
    priceL: ['Prix convenu (FCFA)', 'Agreed price (FCFA)', 'Prezzo concordato (FCFA)'], paidL: ['Encaissé (FCFA)', 'Collected (FCFA)', 'Incassato (FCFA)'], rest: ['Reste', 'Balance', 'Residuo'], kmStart: ['Km au départ', 'Odometer start', 'Km partenza'], kmEnd: ['Km à l\'arrivée', 'Odometer end', 'Km arrivo'],
    kmManual: ['Distance saisie (km)', 'Distance entered (km)', 'Distanza inserita (km)'], dist: ['Distance (km)', 'Distance (km)', 'Distanza (km)'], voucher: ['N° bon', 'Slip no.', 'N° buono'],
    cost: ['Coût', 'Cost', 'Costo'], ckind: ['Type de coût', 'Cost type', 'Tipo di costo'], desc: ['Description', 'Description', 'Descrizione'], amount: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], liters: ['Litres', 'Litres', 'Litri'], odo: ['Compteur (km)', 'Odometer (km)', 'Contachilometri'],
    place: ['Lieu', 'Place', 'Luogo'], supplier: ['Fournisseur / garage / station', 'Supplier / garage / station', 'Fornitore / officina / distributore'], by: ['Payé par', 'Paid by', 'Pagato da'], proof: ['Reçu conservé', 'Receipt kept', 'Ricevuta conservata'],
    vdoc: ['Papier du véhicule', 'Vehicle paper', 'Documento del mezzo'], docT: ['Document', 'Document', 'Documento'], number: ['Numéro', 'Number', 'Numero'], issued: ['Délivré le', 'Issued on', 'Rilasciato il'], expiry: ['Expire le', 'Expires on', 'Scade il'], left: ['Jours restants', 'Days left', 'Giorni mancanti'],
    startTrip: ['Démarrer le trajet (trace GPS)', 'Start trip (GPS track)', 'Avvia viaggio (traccia GPS)'], stopTrip: ['Arrivé : terminer', 'Arrived: finish', 'Arrivato: termina'], tracking: ['Trace GPS en cours', 'GPS tracking on', 'Traccia GPS attiva'], points: ['points', 'points', 'punti'],
    waitFix: ['En attente du signal GPS…', 'Waiting for GPS signal…', 'In attesa del segnale GPS…'], keepOpen: ['Laissez l\'application ouverte et l\'écran allumé : si le téléphone se verrouille, la trace s\'arrête jusqu\'au retour dans l\'application.', 'Keep the app open and the screen on: if the phone locks, tracking pauses until you return to the app.', 'Tieni l\'app aperta e lo schermo acceso: se il telefono si blocca, la traccia si ferma finché non torni nell\'app.'],
    gpsLimits: ['La navigation s\'ouvre dans Google Maps ou Waze. La trace GPS fonctionne quand l\'application est ouverte à l\'écran ; pour un suivi permanent du véhicule, un traceur GPS embarqué est nécessaire.', 'Navigation opens in Google Maps or Waze. GPS tracking works while the app is open on screen; permanent vehicle tracking needs an on-board GPS tracker.', 'La navigazione si apre in Google Maps o Waze. La traccia GPS funziona con l\'app aperta sullo schermo; per un tracciamento continuo serve un localizzatore GPS a bordo.'],
    noGps: ['GPS indisponible sur cet appareil.', 'GPS not available on this device.', 'GPS non disponibile su questo dispositivo.'], gpsErr: ['GPS :', 'GPS:', 'GPS:'], gpsDenied: ['autorisation refusée. Activez la localisation pour cette application.', 'permission denied. Allow location for this app.', 'permesso negato. Consenti la posizione per questa app.'],
    presetTri: ['Ajouter le tricycle cargo prévu (TRI-01)', 'Add the planned cargo tricycle (TRI-01)', 'Aggiungi il triciclo cargo previsto (TRI-01)']
  })
});
}
