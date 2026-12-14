/* CAPROFIS – Module Présences & Pointage (autonome) */
'use strict';
{

const KIND = {in: {fr: 'Entrée', en: 'In', it: 'Entrata'}, out: {fr: 'Sortie', en: 'Out', it: 'Uscita'},
  bs: {fr: 'Début pause', en: 'Break start', it: 'Inizio pausa'}, be: {fr: 'Fin pause', en: 'Break end', it: 'Fine pausa'}};
const ABS = [
  {v: 'C', l: {fr: 'C – Congé payé', en: 'C – Paid leave', it: 'C – Ferie'}},
  {v: 'M', l: {fr: 'M – Maladie', en: 'M – Sick leave', it: 'M – Malattia'}},
  {v: 'P', l: {fr: 'P – Permission', en: 'P – Permission', it: 'P – Permesso'}},
  {v: 'A', l: {fr: 'A – Absence injustifiée', en: 'A – Unjustified absence', it: 'A – Assenza ingiustificata'}},
  {v: 'F', l: {fr: 'F – Jour férié', en: 'F – Public holiday', it: 'F – Festivo'}},
  {v: 'FO', l: {fr: 'FO – Formation', en: 'FO – Training', it: 'FO – Formazione'}},
  {v: 'MI', l: {fr: 'MI – Mission', en: 'MI – Business trip', it: 'MI – Trasferta'}}];
const CONTRACTS = ['CDI', 'CDD', {v: 'JOUR', l: {fr: 'Journalier', en: 'Daily worker', it: 'Giornaliero'}}, {v: 'STAGE', l: {fr: 'Stage', en: 'Internship', it: 'Tirocinio'}}, {v: 'PREST', l: {fr: 'Prestataire', en: 'Contractor', it: 'Collaboratore esterno'}}];
const EST = [{v: 'on', l: {fr: 'Actif', en: 'Active', it: 'Attivo'}}, {v: 'off', l: {fr: 'Sorti', en: 'Left', it: 'Uscito'}}];
const empOpts = () => App.data.employees.slice().sort((a, b) => (a.name || '').localeCompare(b.name || '')).map(e => ({v: e.id, l: `${e.mat || ''} – ${e.name || ''}`}));
const empName = id => { const e = App.get('employees', id); return e ? e.name : '?'; };
const active = () => App.data.employees.filter(e => e.status !== 'off').sort((a, b) => (a.name || '').localeCompare(b.name || ''));
const toMin = s => { if (!s) return null; const [h, m] = s.split(':').map(Number); return h * 60 + m; };
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const fmtH = m => m == null ? '' : `${Math.floor(m / 60)}h${App.pad(Math.round(m % 60))}`;

/* calcul d'une journée */
function day(empId, date) {
  const ps = App.data.punches.filter(p => p.emp === empId && p.date === date).sort((a, b) => (a.time > b.time ? 1 : -1));
  let inT = null, bsT = null, work = 0, pause = 0, first = null, last = null;
  for (const p of ps) {
    const t = toMin(p.time); last = p;
    if (p.kind === 'in') { if (first == null) first = t; inT = t; }
    else if (p.kind === 'out') { if (inT != null) work += t - inT; inT = null; if (bsT != null) { pause += t - bsT; bsT = null; } }
    else if (p.kind === 'bs') bsT = t;
    else if (p.kind === 'be') { if (bsT != null) pause += t - bsT; bsT = null; }
  }
  const open = inT != null && date === App.today();
  if (open) { work += nowMin() - inT; if (bsT != null) pause += nowMin() - bsT; }
  const e = App.get('employees', empId) || {};
  const start = toMin(e.startTime || App.S('startTime')), tol = +App.S('tolerance') || 0;
  const lateMin = first != null && start != null && first - start > tol ? first - start : 0;
  const minutes = Math.max(0, work - pause);
  const std = (+App.S('stdHours') || 8) * 60;
  const abs = App.data.absences.find(a => a.emp === empId && a.from && a.from <= date && (a.to || a.from) >= date);
  return {ps, first, last, minutes, lateMin, open, onBreak: open && bsT != null, abs, over: Math.max(0, minutes - std), anomaly: inT != null && !open};
}
const nextKinds = st => !st.last || st.last.kind === 'out' ? ['in'] : st.last.kind === 'bs' ? ['be'] : ['bs', 'out'];

function geo() {
  return new Promise(res => {
    if (App.S('gps') !== '1' || !navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p => res({lat: +p.coords.latitude.toFixed(5), lon: +p.coords.longitude.toFixed(5), acc: Math.round(p.coords.accuracy)}), () => res(null), {timeout: 8000, maximumAge: 60000});
  });
}

async function punch(emp, kind) {
  const d = new Date(), date = App.today(), time = App.hm(d);
  const rec = {emp: emp.id, date, time, kind, src: 'kiosk'};
  App.closeModal();
  const g = await geo(); if (g) Object.assign(rec, g);
  await App.upsert('punches', rec);
  App.modal(`<div class="done"><div class="big">✓</div><p><b>${App.esc(App.tl(KIND[kind]))} ${time}</b></p><p>${App.esc(emp.name)}</p><button class="pri" data-x>OK</button></div>`, s => {
    s.querySelector('[data-x]').onclick = App.closeModal;
  });
  clearTimeout(App._kt); App._kt = setTimeout(() => { if (App.$('.done')) App.closeModal(); }, 3500);
  App.render();
}

function askPunch(emp) {
  const st = day(emp.id, App.today());
  const needPin = App.S('empPin') === '1' && emp.pin;
  const ks = nextKinds(st);
  App.modal(`<form class="frm kio"><h2>${App.esc(emp.name)}</h2><p class="muted">${App.esc(emp.role || '')}</p>
    <p>${st.last ? `${App.t('lastAction')}: <b>${App.esc(App.tl(KIND[st.last.kind]))} ${App.esc(st.last.time)}</b>` : App.t('notYet')}</p>
    ${needPin ? `<div class="fld"><label for="epin">${App.t('yourPin')}</label><input id="epin" type="password" inputmode="numeric" autocomplete="off" maxlength="6"></div>` : ''}
    <div class="acts">${ks.map(k => `<button type="button" class="act ${k}" data-k="${k}">${App.esc(App.tl(KIND[k]))}</button>`).join('')}</div>
    <div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button></div></form>`, s => {
    s.querySelector('[data-x]').onclick = App.closeModal;
    s.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
      if (needPin && s.querySelector('#epin').value !== String(emp.pin)) { App.toast(App.t('wrongPin')); return; }
      punch(emp, b.dataset.k);
    });
  });
}

/* ---------- vues ---------- */
function vClock() {
  const emps = active();
  const t = App.today();
  return {html: `<div class="clock"><div id="clk">${App.hm(Date.now())}</div><div class="muted">${new Date().toLocaleDateString(App.lang, {weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'})}</div></div>
    <p class="muted">${App.t('tapName')}</p>
    ${emps.length ? `<div class="emps">${emps.map(e => { const s = day(e.id, t); const cls = s.open ? (s.onBreak ? 'brk' : 'in') : s.last ? 'out' : ''; const lab = s.open ? (s.onBreak ? App.t('onBreak') : App.t('present')) : s.last ? App.t('left') : s.abs ? s.abs.type : ''; return `<button type="button" class="emp ${cls}" data-e="${App.esc(e.id)}"><b>${App.esc(e.name)}</b><small>${App.esc(lab)}${s.first != null ? ' · ' + fmtH(s.minutes) : ''}</small></button>`; }).join('')}</div>` : `<p class="empty">${App.t('noEmp')}</p><a class="btn pri" href="#pointage/staff">${App.t('addEmp')}</a>`}`,
    bind(root) {
      root.querySelectorAll('[data-e]').forEach(b => b.onclick = () => askPunch(App.get('employees', b.dataset.e)));
      clearInterval(App._clk); App._clk = setInterval(() => { const c = document.getElementById('clk'); if (c) c.textContent = App.hm(Date.now()); else clearInterval(App._clk); }, 1000);
    }};
}

function vToday() {
  const t = App.today(), emps = active();
  const rows = emps.map(e => ({e, s: day(e.id, t)}));
  const pres = rows.filter(r => r.s.open).length, came = rows.filter(r => r.s.first != null).length,
    late = rows.filter(r => r.s.lateMin > 0).length, abs = rows.filter(r => r.s.abs).length,
    miss = rows.filter(r => r.s.first == null && !r.s.abs).length;
  return {html: `<div class="kpis"><div class="kpi a"><b>${pres}</b><span>${App.t('presentNow')}</span></div><div class="kpi"><b>${came}/${emps.length}</b><span>${App.t('cameToday')}</span></div>
    <div class="kpi ${late ? 'bad' : ''}"><b>${late}</b><span>${App.t('lateToday')}</span></div><div class="kpi"><b>${abs}</b><span>${App.t('onLeave')}</span></div><div class="kpi ${miss ? 'bad' : ''}"><b>${miss}</b><span>${App.t('notArrived')}</span></div></div>
    ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${App.t('employee')}</th><th>${App.t('status')}</th><th>${App.t('firstIn')}</th><th>${App.t('lastAction')}</th><th>${App.t('hours')}</th><th>${App.t('late')}</th></tr></thead><tbody>
    ${rows.map(({e, s}) => `<tr class="${s.lateMin ? 'late' : ''}" data-e="${App.esc(e.id)}"><td data-l="${App.t('employee')}">${App.esc(e.name)}</td>
      <td data-l="${App.t('status')}">${s.open ? `<span class="chip ok">${App.t(s.onBreak ? 'onBreak' : 'present')}</span>` : s.abs ? `<span class="chip">${App.esc(s.abs.type)}</span>` : s.last ? `<span class="chip">${App.t('left')}</span>` : `<span class="chip bad">${App.t('notArrived')}</span>`}</td>
      <td data-l="${App.t('firstIn')}">${s.first != null ? App.pad(Math.floor(s.first / 60)) + ':' + App.pad(s.first % 60) : ''}</td>
      <td data-l="${App.t('lastAction')}">${s.last ? App.esc(App.tl(KIND[s.last.kind]) + ' ' + s.last.time) : ''}</td>
      <td data-l="${App.t('hours')}" class="n">${s.first != null ? fmtH(s.minutes) : ''}</td><td data-l="${App.t('late')}" class="n ${s.lateMin ? 'bad' : ''}">${s.lateMin ? fmtH(s.lateMin) : ''}</td></tr>`).join('')}
    </tbody></table></div>` : `<p class="empty">${App.t('noEmp')}</p>`}`};
}

function monthData(ym) {
  const [y, m] = ym.split('-').map(Number), n = new Date(y, m, 0).getDate();
  const days = Array.from({length: n}, (_, i) => `${ym}-${App.pad(i + 1)}`);
  const emps = App.data.employees.filter(e => e.status !== 'off' || App.data.punches.some(p => p.emp === e.id && p.date.startsWith(ym))).sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  return {days, rows: emps.map(e => {
    const cells = days.map(d => day(e.id, d));
    const tot = {pres: cells.filter(c => c.first != null).length, min: cells.reduce((a, c) => a + c.minutes, 0), over: cells.reduce((a, c) => a + c.over, 0),
      late: cells.filter(c => c.lateMin).length, lateMin: cells.reduce((a, c) => a + c.lateMin, 0), anom: cells.filter(c => c.anomaly).length, abs: {}};
    cells.forEach(c => { if (c.abs && c.first == null) tot.abs[c.abs.type] = (tot.abs[c.abs.type] || 0) + 1; });
    return {e, cells, tot};
  })};
}
function vMonth() {
  const st = App.view.state; st.ym ||= App.today().slice(0, 7);
  const md = monthData(st.ym);
  const absTxt = o => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(' ');
  const dow = d => App.pdate(d).getDay();
  return {html: `<div class="bar"><label for="ym" class="muted">${App.t('month')}</label><input id="ym" type="month" value="${st.ym}" style="max-width:200px">
      <button class="ghost" data-c="sum">CSV ${App.t('summary')}</button><button class="ghost" data-c="grid">CSV ${App.t('sheet')}</button></div>
    ${md.rows.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${App.t('employee')}</th><th>${App.t('daysPresent')}</th><th>${App.t('hours')}</th><th>${App.t('overtime')}</th><th>${App.t('late')}</th><th>${App.t('absences')}</th><th>${App.t('anomalies')}</th></tr></thead><tbody>
    ${md.rows.map(r => `<tr><td data-l="${App.t('employee')}"><b>${App.esc(r.e.name)}</b></td><td class="n" data-l="${App.t('daysPresent')}">${r.tot.pres}</td><td class="n" data-l="${App.t('hours')}">${fmtH(r.tot.min)}</td><td class="n" data-l="${App.t('overtime')}">${fmtH(r.tot.over)}</td>
      <td class="n ${r.tot.late ? 'bad' : ''}" data-l="${App.t('late')}">${r.tot.late ? `${r.tot.late} (${fmtH(r.tot.lateMin)})` : '0'}</td><td data-l="${App.t('absences')}">${App.esc(absTxt(r.tot.abs))}</td><td class="n ${r.tot.anom ? 'bad' : ''}" data-l="${App.t('anomalies')}">${r.tot.anom}</td></tr>`).join('')}</tbody></table></div>
    <h3 style="margin-top:22px">${App.t('sheet')}</h3><p class="muted">${App.t('sheetHelp')}</p>
    <div class="scroll"><table class="grid31"><thead><tr><th>${App.t('employee')}</th>${md.days.map(d => `<th class="${dow(d) === 0 ? 'sun' : ''}">${+d.slice(8)}</th>`).join('')}</tr></thead><tbody>
    ${md.rows.map(r => `<tr><td>${App.esc(r.e.name)}</td>${r.cells.map((c, i) => `<td class="${dow(md.days[i]) === 0 ? 'sun' : ''} ${c.lateMin ? 'bad' : ''} ${c.anomaly ? 'anom' : ''}">${c.first != null ? (c.minutes / 60).toFixed(1) : c.abs ? App.esc(c.abs.type) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="empty">${App.t('noEmp')}</p>`}`,
    bind(root) {
      root.querySelector('#ym').onchange = e => { if (e.target.value) { st.ym = e.target.value; App.render(); } };
      root.querySelector('[data-c=sum]').onclick = () => App.download(`CAPROFIS_PRE_${App.t('summary')}_${st.ym}.csv`, App.csvText(
        [App.t('mat'), App.t('employee'), App.t('daysPresent'), App.t('hours') + ' (h)', App.t('overtime') + ' (h)', App.t('late'), App.t('lateMinutes'), ...ABS.map(a => a.v), App.t('anomalies')],
        md.rows.map(r => [r.e.mat, r.e.name, r.tot.pres, (r.tot.min / 60).toFixed(2).replace('.', ','), (r.tot.over / 60).toFixed(2).replace('.', ','), r.tot.late, r.tot.lateMin, ...ABS.map(a => r.tot.abs[a.v] || 0), r.tot.anom])), 'text/csv;charset=utf-8');
      root.querySelector('[data-c=grid]').onclick = () => App.download(`CAPROFIS_PRE_${App.t('sheet')}_${st.ym}.csv`, App.csvText(
        [App.t('mat'), App.t('employee'), ...md.days.map(d => +d.slice(8))],
        md.rows.map(r => [r.e.mat, r.e.name, ...r.cells.map(c => c.first != null ? (c.minutes / 60).toFixed(2).replace('.', ',') : c.abs ? c.abs.type : '')])), 'text/csv;charset=utf-8');
    }};
}

const vStaff = () => { const v = App.listView('employees', {sort: 'name', filterBy: 'status', formOpts: {before: r => App.data.employees.some(x => x.mat === r.mat && x.id !== r.id) ? App.t('dupMat') : null},
  newRec: () => ({mat: 'E' + String(App.data.employees.length + 1).padStart(3, '0'), status: 'on'}),
  rowClass: r => r.status === 'off' ? 'ex' : ''}); return v; };
const vAbs = () => App.listView('absences', {sort: 'from', dir: -1, filterBy: 'type'});
const vPunch = () => { const st = App.view.state; st.d ||= App.today();
  const lv = App.listView('punches', {sort: 'time', where: p => p.date === st.d, newRec: () => ({date: st.d, time: App.hm(Date.now()), src: 'manual'}),
    formOpts: {before: r => { r.src = r.src === 'kiosk' ? 'kiosk*' : r.src || 'manual'; return r.reason || r.src === 'manual' ? null : App.t('needReason'); }},
    top: `<div class="bar"><label for="pd" class="muted">${App.t('date')}</label><input id="pd" type="date" value="${st.d}" style="max-width:200px"></div><p class="muted">${App.t('punchHelp')}</p>`});
  return {html: lv.html, bind(root) { lv.bind(root); root.querySelector('#pd').onchange = e => { if (e.target.value) { st.d = e.target.value; App.render(); } }; }};
};

App.register({
  icon: '⏱', color: '#13795b', title: {fr: 'Présences et pointage', en: 'Attendance and time clock', it: 'Presenze e timbratura'}, desc: {fr: 'Pointer, absences, feuille du mois', en: 'Clock in, absences, monthly sheet', it: 'Timbrare, assenze, foglio mensile'},
  id: 'pointage', code: 'PRE', version: '1.0 – 2026-12-14',
  settingsDefaults: {startTime: '08:00', tolerance: 10, stdHours: 8, gps: '0', empPin: '0'},
  settingsFields: [
    {k: 'startTime', l: 'startTime', t: 'time'}, {k: 'tolerance', l: 'tolerance', t: 'num'}, {k: 'stdHours', l: 'stdHours', t: 'num'},
    {k: 'empPin', l: 'empPinOn', t: 'bool'}, {k: 'gps', l: 'gpsOn', t: 'bool', help: 'gpsHelp'}],
  collections: [
    {name: 'employees', label: 'employee', fields: [
      {k: 'mat', l: 'mat', req: true, list: true}, {k: 'name', l: 'fullName', req: true, list: true}, {k: 'role', l: 'role', list: true},
      {k: 'project', l: 'project', t: 'select', opts: PROJECTS, list: true}, {k: 'contract', l: 'contract', t: 'select', opts: CONTRACTS},
      {k: 'start', l: 'hired', t: 'date'}, {k: 'end', l: 'contractEnd', t: 'date', list: true, cls: r => { const d = App.daysLeft(r.end); return d != null && d <= 30 && r.status !== 'off' ? 'bad' : ''; }},
      {k: 'salary', l: 'salary', t: 'money'}, {k: 'cnps', l: 'cnps'}, {k: 'phone', l: 'phone', t: 'tel', list: true},
      {k: 'startTime', l: 'ownStart', t: 'time', help: 'ownStartHelp'}, {k: 'pin', l: 'empPin', t: 'pin', help: 'empPinHelp'},
      {k: 'status', l: 'status', t: 'select', opts: EST, def: 'on', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'punches', label: 'punch', fields: [
      {k: 'emp', l: 'employee', t: 'select', opts: empOpts, req: true, list: true}, {k: 'date', l: 'date', t: 'date', req: true, def: () => App.today()},
      {k: 'time', l: 'time', t: 'time', req: true, list: true}, {k: 'kind', l: 'kind', t: 'select', req: true, list: true, opts: Object.entries(KIND).map(([v, l]) => ({v, l}))},
      {k: 'src', l: 'source', list: true, calc: r => r.src === 'kiosk' ? '📱' : r.src === 'kiosk*' ? '📱✎' : '✎'},
      {k: 'reason', l: 'reason', list: true, wide: true}, {k: 'pos', l: 'gps', list: true, calc: r => r.lat ? `${r.lat}, ${r.lon}` : ''}]},
    {name: 'absences', label: 'absence', fields: [
      {k: 'emp', l: 'employee', t: 'select', opts: empOpts, req: true, list: true}, {k: 'type', l: 'type', t: 'select', opts: ABS, req: true, list: true},
      {k: 'from', l: 'from', t: 'date', req: true, list: true}, {k: 'to', l: 'to', t: 'date', list: true},
      {k: 'days', l: 'days', list: true, calc: r => r.from ? Math.round((App.pdate(r.to || r.from) - App.pdate(r.from)) / 864e5) + 1 : ''},
      {k: 'proof', l: 'proof', t: 'bool', list: true}, {k: 'approved', l: 'approvedBy', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [
    {id: 'clock', l: 'tClock', title: 'tClockT', icon: '⏱', view: vClock},
    {id: 'today', l: 'tToday', icon: '☀', view: vToday, admin: true},
    {id: 'month', l: 'tMonth', title: 'tMonthT', icon: '▦', view: vMonth, admin: true},
    {id: 'staff', l: 'tStaff', icon: '👥', view: vStaff, admin: true},
    {id: 'absences', l: 'tAbs', icon: '✈', view: vAbs, admin: true},
    {id: 'punches', l: 'tPunch', title: 'tPunchT', icon: '✎', view: vPunch, admin: true}],
  i18n: {
    fr: {appName: 'CAPROFIS Présences', tClock: 'Pointer', tClockT: 'Pointage', tToday: 'Aujourd\'hui', tMonth: 'Mois', tMonthT: 'Présences du mois', tStaff: 'Personnel', tAbs: 'Absences', tPunch: 'Corrections', tPunchT: 'Pointages et corrections',
      tapName: 'Touchez votre nom pour pointer.', lastAction: 'Dernier pointage', notYet: 'Pas encore pointé aujourd\'hui.', yourPin: 'Votre code personnel', present: 'Présent', onBreak: 'En pause', left: 'Parti',
      noEmp: 'Aucun employé. Ajoutez le personnel dans l\'onglet Personnel.', addEmp: 'Ajouter le personnel', presentNow: 'présents maintenant', cameToday: 'arrivés aujourd\'hui', lateToday: 'retards', onLeave: 'absences justifiées', notArrived: 'Non arrivé',
      employee: 'Employé', status: 'Statut', firstIn: 'Arrivée', hours: 'Heures', late: 'Retards', month: 'Mois', summary: 'Synthèse', sheet: 'Feuille de présence', sheetHelp: 'Heures par jour ; lettres = code d\'absence ; rouge = retard ; dimanche grisé.',
      daysPresent: 'Jours présents', overtime: 'Heures sup.', absences: 'Absences', anomalies: 'Oublis de sortie', lateMinutes: 'Minutes de retard', mat: 'Matricule', fullName: 'Nom et prénom', role: 'Fonction', project: 'Projet', contract: 'Contrat',
      hired: 'Date d\'entrée', contractEnd: 'Fin de contrat', salary: 'Salaire de base / mois (FCFA)', cnps: 'N° CNPS', phone: 'Téléphone', ownStart: 'Heure d\'arrivée prévue', ownStartHelp: 'Vide = heure générale des réglages.', empPin: 'Code personnel (4 chiffres)', empPinHelp: 'Utilisé si le code au pointage est activé.',
      note: 'Note', punch: 'Pointage', date: 'Date', time: 'Heure', kind: 'Type', source: 'Origine', reason: 'Motif de la correction', gps: 'Position GPS', absence: 'Absence', type: 'Type', from: 'Du', to: 'Au', days: 'Jours', proof: 'Justificatif', approvedBy: 'Approuvé par',
      startTime: 'Heure d\'arrivée générale', tolerance: 'Tolérance de retard (minutes)', stdHours: 'Heures normales par jour', empPinOn: 'Demander le code personnel au pointage', gpsOn: 'Enregistrer la position GPS', gpsHelp: 'Le téléphone demandera l\'autorisation.',
      dupMat: 'Ce matricule existe déjà.', needReason: 'Indiquez le motif de la correction.', punchHelp: '📱 = pointé sur la borne ; ✎ = saisi ou corrigé à la main (avec motif).'},
    en: {appName: 'CAPROFIS Attendance', tClock: 'Clock in', tClockT: 'Time clock', tToday: 'Today', tMonth: 'Month', tMonthT: 'Monthly attendance', tStaff: 'Staff', tAbs: 'Absences', tPunch: 'Corrections', tPunchT: 'Punches and corrections',
      tapName: 'Tap your name to clock in or out.', lastAction: 'Last punch', notYet: 'Not clocked in yet today.', yourPin: 'Your personal code', present: 'Present', onBreak: 'On break', left: 'Left',
      noEmp: 'No employees yet. Add staff in the Staff tab.', addEmp: 'Add staff', presentNow: 'present now', cameToday: 'arrived today', lateToday: 'late arrivals', onLeave: 'justified absences', notArrived: 'Not arrived',
      employee: 'Employee', status: 'Status', firstIn: 'Arrival', hours: 'Hours', late: 'Late', month: 'Month', summary: 'Summary', sheet: 'Attendance sheet', sheetHelp: 'Hours per day; letters = absence code; red = late; Sunday shaded.',
      daysPresent: 'Days present', overtime: 'Overtime', absences: 'Absences', anomalies: 'Missing clock-outs', lateMinutes: 'Minutes late', mat: 'Staff no.', fullName: 'Full name', role: 'Job', project: 'Project', contract: 'Contract',
      hired: 'Start date', contractEnd: 'Contract end', salary: 'Base salary / month (FCFA)', cnps: 'CNPS no.', phone: 'Phone', ownStart: 'Expected arrival time', ownStartHelp: 'Empty = general time from settings.', empPin: 'Personal code (4 digits)', empPinHelp: 'Used when the clock-in code is switched on.',
      note: 'Note', punch: 'Punch', date: 'Date', time: 'Time', kind: 'Type', source: 'Source', reason: 'Reason for correction', gps: 'GPS position', absence: 'Absence', type: 'Type', from: 'From', to: 'To', days: 'Days', proof: 'Supporting document', approvedBy: 'Approved by',
      startTime: 'General arrival time', tolerance: 'Lateness tolerance (minutes)', stdHours: 'Normal hours per day', empPinOn: 'Ask for personal code when clocking', gpsOn: 'Record GPS position', gpsHelp: 'The phone will ask for permission.',
      dupMat: 'This staff number already exists.', needReason: 'Enter the reason for the correction.', punchHelp: '📱 = clocked on the kiosk; ✎ = entered or corrected by hand (with reason).'},
    it: {appName: 'CAPROFIS Presenze', tClock: 'Timbra', tClockT: 'Timbratura', tToday: 'Oggi', tMonth: 'Mese', tMonthT: 'Presenze del mese', tStaff: 'Personale', tAbs: 'Assenze', tPunch: 'Correzioni', tPunchT: 'Timbrature e correzioni',
      tapName: 'Tocca il tuo nome per timbrare.', lastAction: 'Ultima timbratura', notYet: 'Non ancora timbrato oggi.', yourPin: 'Il tuo codice personale', present: 'Presente', onBreak: 'In pausa', left: 'Uscito',
      noEmp: 'Nessun dipendente. Aggiungi il personale nella scheda Personale.', addEmp: 'Aggiungi personale', presentNow: 'presenti ora', cameToday: 'arrivati oggi', lateToday: 'ritardi', onLeave: 'assenze giustificate', notArrived: 'Non arrivato',
      employee: 'Dipendente', status: 'Stato', firstIn: 'Arrivo', hours: 'Ore', late: 'Ritardi', month: 'Mese', summary: 'Riepilogo', sheet: 'Foglio presenze', sheetHelp: 'Ore per giorno; lettere = codice assenza; rosso = ritardo; domenica in grigio.',
      daysPresent: 'Giorni presenti', overtime: 'Straordinari', absences: 'Assenze', anomalies: 'Uscite non timbrate', lateMinutes: 'Minuti di ritardo', mat: 'Matricola', fullName: 'Nome e cognome', role: 'Mansione', project: 'Progetto', contract: 'Contratto',
      hired: 'Data assunzione', contractEnd: 'Fine contratto', salary: 'Salario base / mese (FCFA)', cnps: 'N° CNPS', phone: 'Telefono', ownStart: 'Orario di arrivo previsto', ownStartHelp: 'Vuoto = orario generale delle impostazioni.', empPin: 'Codice personale (4 cifre)', empPinHelp: 'Usato se è attivo il codice alla timbratura.',
      note: 'Note', punch: 'Timbratura', date: 'Data', time: 'Ora', kind: 'Tipo', source: 'Origine', reason: 'Motivo della correzione', gps: 'Posizione GPS', absence: 'Assenza', type: 'Tipo', from: 'Dal', to: 'Al', days: 'Giorni', proof: 'Giustificativo', approvedBy: 'Approvato da',
      startTime: 'Orario di arrivo generale', tolerance: 'Tolleranza ritardo (minuti)', stdHours: 'Ore normali al giorno', empPinOn: 'Chiedere il codice personale alla timbratura', gpsOn: 'Registrare la posizione GPS', gpsHelp: 'Il telefono chiederà il permesso.',
      dupMat: 'Questa matricola esiste già.', needReason: 'Indica il motivo della correzione.', punchHelp: '📱 = timbrato sul terminale; ✎ = inserito o corretto a mano (con motivo).'}
  }
});
}
