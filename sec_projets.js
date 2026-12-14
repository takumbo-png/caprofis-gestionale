/* CAPROFIS – Section Projets & activités (autonome) */
'use strict';
{
const PRIO = [opt('1', 'Haute', 'High', 'Alta'), opt('2', 'Normale', 'Normal', 'Normale'), opt('3', 'Basse', 'Low', 'Bassa')];
const PS = [opt('idea', 'Idée', 'Idea', 'Idea'), opt('prep', 'En préparation', 'In preparation', 'In preparazione'), opt('run', 'En cours', 'Running', 'In corso'), opt('pause', 'En pause', 'Paused', 'In pausa'), opt('end', 'Terminé', 'Finished', 'Concluso')];
const projOpts = () => App.data.projects.map(p => ({v: p.code, l: `${p.code} – ${p.name}`}));
const open = t => t.status !== 'done' && t.status !== 'cancel';
const late = t => open(t) && t.due && App.daysLeft(t.due) < 0;
const pct = code => { const ts = App.data.tasks.filter(t => t.project === code && t.status !== 'cancel'); return ts.length ? Math.round(ts.filter(t => t.status === 'done').length / ts.length * 100) : 0; };
const waTask = t => `${App.t('task')} ${t.num || ''}: ${t.task}\n${App.t('project')}: ${t.project || ''}${t.due ? `\n${App.t('due')}: ${App.fdate(t.due)}` : ''}${t.resp ? `\n${App.t('resp')}: ${t.resp}` : ''}`;

function vDash() {
  const ts = App.data.tasks, op = ts.filter(open), lt = ts.filter(late), wk = op.filter(t => t.due && App.daysLeft(t.due) >= 0 && App.daysLeft(t.due) <= 7);
  const mine = App.view.state.who || '';
  const people = [...new Set(op.map(t => t.resp).filter(Boolean))].sort();
  const list = op.filter(t => !mine || t.resp === mine).sort((a, b) => ((a.prio || '2') + (a.due || '9') + (a.num || '')).localeCompare((b.prio || '2') + (b.due || '9') + (b.num || ''))).slice(0, 30);
  return {html: App.kpis([{v: App.data.projects.filter(p => p.status !== 'end').length, l: 'kProj'}, {v: op.length, l: 'kOpen', c: 'a'}, {v: wk.length, l: 'kWeek'}, {v: lt.length, l: 'kLate', c: lt.length ? 'bad' : ''}]) +
    `<div class="box"><h3>${App.t('progress')}</h3>${App.data.projects.length ? App.data.projects.map(p => `<p class="lr"><span><b>${App.esc(p.code)}</b> ${App.esc(p.name)}</span><b>${pct(p.code)} %</b></p><div class="pb"><i style="width:${pct(p.code)}%"></i></div>`).join('') : `<p class="muted">${App.t('noProj')}</p>`}</div>
    <div class="bar"><h3 style="margin:0;flex:1">${App.t('todo')}</h3><select id="who" aria-label="${App.t('resp')}"><option value="">${App.t('all')}</option>${people.map(p => `<option${p === mine ? ' selected' : ''}>${App.esc(p)}</option>`).join('')}</select></div>
    <div class="up">${list.map(t => `<div class="it ${late(t) ? 'bad' : t.prio === '1' ? 'soon' : ''}" data-id="${App.esc(t.id)}" role="button" tabindex="0"><span class="d">${t.due ? App.fdate(t.due) : '—'}</span><b>${App.esc(t.task)}</b><small>${App.esc(t.project || '')} · ${App.esc(t.resp || '')}${t.phase ? ' · ' + App.esc(t.phase) : ''}</small></div>`).join('') || `<p class="muted">${App.t('empty')}</p>`}</div>`,
    bind(root) { root.querySelector('#who').onchange = e => { App.view.state.who = e.target.value; App.render(); };
      root.querySelectorAll('[data-id]').forEach(x => { const o = () => App.form('tasks', App.get('tasks', x.dataset.id), FO); x.onclick = o; x.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
}
const FO = {before: r => { if (r.status === 'done' && !r.doneDate) r.doneDate = App.today(); if (!r.num) r.num = App.seq(App.data.tasks, 'num', 'A'); return null; }};
function vTasks() {
  const lv = App.listView('tasks', {sort: 'due', filterBy: 'project', formOpts: FO, newRec: () => ({status: 'todo', prio: '2', start: App.today()}), rowClass: r => late(r) ? 'late' : !open(r) ? 'ex' : ''});
  return lv;
}

App.register({
  icon: '🗂', color: '#2f6f3e', title: {fr: 'Projets et activités', en: 'Projects and tasks', it: 'Progetti e attività'}, desc: {fr: 'Feuille de route, tâches, responsables', en: 'Roadmap, tasks, owners', it: 'Tabella di marcia, attività, responsabili'},
  id: 'projets', code: 'PRJ', version: '1.0 – 2026-12-14',
  collections: [
    {name: 'projects', label: 'projectL', fields: [{k: 'code', l: 'code', req: true, list: true}, {k: 'name', l: 'name', req: true, list: true, wide: true}, {k: 'status', l: 'status', t: 'select', opts: PS, list: true},
      {k: 'resp', l: 'resp', list: true}, {k: 'place', l: 'place'}, {k: 'start', l: 'start', t: 'date'}, {k: 'end', l: 'end', t: 'date', list: true}, {k: 'budget', l: 'budget', t: 'money', list: true},
      {k: 'pct', l: 'pct', list: true, calc: p => pct(p.code) + ' %'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'tasks', label: 'task', fields: [{k: 'num', l: 'num', list: true}, {k: 'project', l: 'project', t: 'select', opts: projOpts, list: true}, {k: 'phase', l: 'phase'},
      {k: 'task', l: 'task', req: true, list: true, wide: true}, {k: 'resp', l: 'resp', list: true}, {k: 'prio', l: 'prio', t: 'select', opts: PRIO, list: true},
      {k: 'start', l: 'start', t: 'date'}, {k: 'due', l: 'due', t: 'date', list: true, cls: r => late(r) ? 'bad' : ''}, {k: 'status', l: 'status', t: 'select', opts: STATUS, list: true},
      {k: 'doneDate', l: 'doneDate', t: 'date'}, {k: 'docs', l: 'docs'}, {k: 'result', l: 'result'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash}, {id: 'tasks', l: 'tTasks', title: 'tTasksT', icon: '☑', view: vTasks},
    {id: 'projects', l: 'tProj', icon: '🗂', view: () => App.listView('projects', {sort: 'code', filterBy: 'status'})}],
  i18n: tri({
    appName: ['CAPROFIS Projets', 'CAPROFIS Projects', 'CAPROFIS Progetti'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Avancement des projets', 'Project progress', 'Avanzamento progetti'],
    tTasks: ['Tâches', 'Tasks', 'Attività'], tTasksT: ['Toutes les tâches', 'All tasks', 'Tutte le attività'], tProj: ['Projets', 'Projects', 'Progetti'], kProj: ['projets actifs', 'active projects', 'progetti attivi'],
    kOpen: ['tâches ouvertes', 'open tasks', 'attività aperte'], kWeek: ['à faire cette semaine', 'due this week', 'da fare questa settimana'], kLate: ['en retard', 'overdue', 'in ritardo'], progress: ['Avancement (tâches faites)', 'Progress (tasks done)', 'Avanzamento (attività fatte)'],
    noProj: ['Aucun projet. Chargez les projets CAPROFIS dans Réglages.', 'No projects. Load the CAPROFIS projects in Settings.', 'Nessun progetto. Carica i progetti CAPROFIS in Impostazioni.'], todo: ['À faire', 'To do', 'Da fare'],
    projectL: ['Projet', 'Project', 'Progetto'], code: ['Code', 'Code', 'Codice'], name: ['Nom', 'Name', 'Nome'], status: ['Statut', 'Status', 'Stato'], resp: ['Responsable', 'Person in charge', 'Responsabile'], place: ['Lieu', 'Place', 'Luogo'],
    start: ['Début', 'Start', 'Inizio'], end: ['Fin prévue', 'Planned end', 'Fine prevista'], budget: ['Budget (FCFA)', 'Budget (FCFA)', 'Budget (FCFA)'], pct: ['Avancement', 'Progress', 'Avanzamento'], note: ['Note', 'Note', 'Note'],
    task: ['Tâche', 'Task', 'Attività'], num: ['N°', 'No.', 'N°'], project: ['Projet', 'Project', 'Progetto'], phase: ['Phase', 'Phase', 'Fase'], prio: ['Priorité', 'Priority', 'Priorità'], due: ['Échéance', 'Due date', 'Scadenza'],
    doneDate: ['Fait le', 'Done on', 'Fatto il'], docs: ['Documents liés', 'Related documents', 'Documenti collegati'], result: ['Résultat attendu', 'Expected result', 'Risultato atteso'],
    presetProj: ['Charger les 3 projets CAPROFIS', 'Load the 3 CAPROFIS projects', 'Carica i 3 progetti CAPROFIS'], presetTasks: ['Charger la feuille de route (15-ROU-01) et les tâches du tricycle', 'Load the roadmap (15-ROU-01) and tricycle tasks', 'Carica la tabella di marcia (15-ROU-01) e le attività del triciclo']
  })
});
}
