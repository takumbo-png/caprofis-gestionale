/* CAPROFIS – F. Formation, conseil et encadrement (autonome) */
'use strict';
{
const TST = [opt('plan', 'Prévue', 'Planned', 'Prevista'), opt('done', 'Réalisée', 'Held', 'Svolta'), opt('cancel', 'Annulée', 'Cancelled', 'Annullata')];
const MST = [opt('offer', 'Offre', 'Proposal', 'Offerta'), opt('on', 'En cours', 'Ongoing', 'In corso'), opt('rep', 'Rapport remis', 'Report delivered', 'Rapporto consegnato'), opt('paid', 'Payée', 'Paid', 'Pagata'), opt('lost', 'Non retenue', 'Not awarded', 'Non aggiudicata')];
const SEX = [opt('f', 'Femme', 'Woman', 'Donna'), opt('m', 'Homme', 'Man', 'Uomo')];
const trOpts = () => App.data.trainings.map(t => ({v: t.id, l: `${App.fdate(t.date)} – ${t.title || ''}`}));
const parts = t => App.data.parts.filter(p => p.training === t.id);
const pres = t => parts(t).filter(p => p.present);
const cert = t => {
  const co = App.esc(App.S('company')), ps = pres(t);
  if (!ps.length) { App.toast(App.t('noPres')); return; }
  App.print(ps.map(p => `<div class="cert" style="page-break-after:always;text-align:center;padding:40px 30px;border:3px double #333;margin:10px">
    <h2 style="margin:0">${co}</h2>${App.coFull() ? `<p style="margin:4px 0 0">(${App.esc(App.coFull())})</p>` : ''}<h1 style="margin:28px 0 8px">${App.t('certT')}</h1><p>${App.t('certTxt')}</p><h2 style="margin:14px 0">${App.esc(p.name)}</h2>
    <p>${App.t('certAtt')}</p><h3>« ${App.esc(t.title || '')} »</h3><p>${App.esc(t.place || '')} · ${App.fdate(t.date)}${t.hours ? ` · ${App.num(t.hours)} h` : ''}</p>
    <p style="margin-top:50px;display:flex;justify-content:space-around"><span>${App.t('trainer')} : ${App.esc(t.trainer || '')}<br><br>________________</span><span>${App.t('manager')}<br><br>________________</span></p></div>`).join(''));
};

App.section({
  group: 'act', icon: '🎓', color: '#6a3d9a', id: 'formation', code: 'FOR', version: '1.0 – 2026-12-14', reg: false,
  title: {fr: 'F · Formation & conseil', en: 'F · Training & advisory', it: 'F · Formazione e consulenza'}, desc: {fr: 'Sessions, participants, attestations, missions, suivi des producteurs', en: 'Sessions, trainees, certificates, assignments, farmer follow-up', it: 'Sessioni, partecipanti, attestati, incarichi, assistenza ai produttori'},
  dash: () => {
    const y = App.today().slice(0, 4), held = App.data.trainings.filter(t => t.status === 'done' && App.inYear(t.date, y));
    const allP = held.flatMap(pres), women = allP.filter(p => p.sex === 'f').length;
    const next = App.data.trainings.filter(t => t.status === 'plan' && t.date).sort((a, b) => a.date > b.date ? 1 : -1).map(t => ({d: t.date, t: t.title || '', s: `${t.place || ''} · ${parts(t).length} ${App.t('enrolled')}`, coll: 'trainings', id: t.id, c: App.daysLeft(t.date) < 0 ? 'bad' : ''}));
    const fu = App.data.visits.filter(v => v.follow && App.daysLeft(v.follow) <= 14 && !App.data.visits.some(x => x.farmer === v.farmer && x.date >= v.follow)).sort((a, b) => a.follow > b.follow ? 1 : -1).map(v => ({d: v.follow, t: `${v.farmer || ''} – ${v.topic || ''}`, s: v.village || '', coll: 'visits', id: v.id, c: App.daysLeft(v.follow) < 0 ? 'bad' : 'soon'}));
    const recent = App.data.trainings.filter(t => t.status === 'done').sort((a, b) => a.date > b.date ? -1 : 1).slice(0, 8);
    return {k: [{v: held.length, l: 'kTr', c: 'a'}, {v: allP.length, l: 'kPart'}, {v: allP.length ? App.num(women / allP.length * 100, 0) + ' %' : '–', l: 'kWomen'}, {v: App.data.missions.filter(m => m.status === 'on').length, l: 'kMis'}],
      html: App.box('nextTr', App.upList(next, 'noTr')) + (fu.length ? App.box('fuT', App.upList(fu)) : '') +
        App.box('certBox', recent.length ? recent.map(t => `<div class="lr"><span>${App.fdate(t.date)} · ${App.esc(t.title || '')} (${pres(t).length})</span><button class="ghost" data-cert="${App.esc(t.id)}">🖨 ${App.t('certB')}</button></div>`).join('') : `<p class="muted">${App.t('noCert')}</p>`),
      bind: root => root.querySelectorAll('[data-cert]').forEach(b => b.onclick = () => cert(App.get('trainings', b.dataset.cert)))};
  },
  formOpts: {missions: {before: r => { if (!r.code) r.code = App.seq(App.data.missions, 'code', 'MIS-' + App.today().slice(0, 4) + '-'); return null; }}},
  collections: [
    {name: 'trainings', label: 'training', tab: {l: 'tTr', title: 'tTrT', icon: '🎓', sort: 'date', dir: -1, filterBy: 'status', newRec: () => ({date: App.today(), status: 'plan'})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'title', l: 'title', req: true, list: true}, {k: 'theme', l: 'theme', list: true}, {k: 'place', l: 'place', list: true},
      {k: 'trainer', l: 'trainer', list: true}, {k: 'hours', l: 'hours', t: 'num'}, {k: 'fee', l: 'fee', t: 'money'}, {k: 'cost', l: 'cost', t: 'money'}, {k: 'funder', l: 'funder'},
      {k: 'nP', l: 'nP', list: true, calc: t => `${pres(t).length}/${parts(t).length}`}, {k: 'status', l: 'status', t: 'select', opts: TST, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'parts', label: 'part', tab: {l: 'tPart', title: 'tPartT', icon: '👥', sort: 'name', filterBy: 'training', newRec: () => ({present: true})}, fields: [
      {k: 'training', l: 'training', t: 'select', opts: trOpts, req: true, list: true}, {k: 'name', l: 'name', req: true, list: true}, {k: 'sex', l: 'sex', t: 'select', opts: SEX, list: true}, {k: 'age', l: 'age', t: 'num'},
      {k: 'village', l: 'village', list: true}, {k: 'org', l: 'org'}, {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'present', l: 'present', t: 'bool', list: true}, {k: 'score', l: 'score'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'missions', label: 'mission', tab: {l: 'tMis', title: 'tMisT', icon: '💼', sort: 'start', dir: -1, filterBy: 'status', newRec: () => ({status: 'offer', start: App.today()})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'client', l: 'client', req: true, list: true}, {k: 'subject', l: 'subject', req: true, list: true}, {k: 'start', l: 'start', t: 'date', list: true}, {k: 'end', l: 'end', t: 'date', list: true},
      {k: 'days', l: 'days', t: 'num'}, {k: 'fee', l: 'fee', t: 'money', list: true}, {k: 'status', l: 'status', t: 'select', opts: MST, list: true}, {k: 'who', l: 'who'}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'visits', label: 'visit', tab: {l: 'tVis', title: 'tVisT', icon: '🧑‍🌾', sort: 'date', dir: -1, filterBy: 'village', newRec: () => ({date: App.today()})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'farmer', l: 'farmer', req: true, list: true}, {k: 'village', l: 'village', list: true}, {k: 'phone', l: 'phone', t: 'tel'}, {k: 'topic', l: 'topic', list: true},
      {k: 'obs', l: 'obs', t: 'textarea', wide: true}, {k: 'advice', l: 'advice', t: 'textarea', wide: true}, {k: 'follow', l: 'follow', t: 'date', list: true}, {k: 'who', l: 'who'}]}],
  L: {
    appName: ['CAPROFIS Formation', 'CAPROFIS Training', 'CAPROFIS Formazione'], tDashT: ['Formation, conseil et encadrement', 'Training, advisory and extension', 'Formazione, consulenza e assistenza'],
    tTr: ['Sessions', 'Sessions', 'Sessioni'], tTrT: ['Sessions de formation', 'Training sessions', 'Sessioni di formazione'], tPart: ['Participants', 'Trainees', 'Partecipanti'], tPartT: ['Participants et présences', 'Trainees and attendance', 'Partecipanti e presenze'],
    tMis: ['Missions', 'Assignments', 'Incarichi'], tMisT: ['Missions de conseil', 'Advisory assignments', 'Incarichi di consulenza'], tVis: ['Visites', 'Visits', 'Visite'], tVisT: ['Visites d\'encadrement aux producteurs', 'Farmer extension visits', 'Visite di assistenza ai produttori'],
    kTr: ['sessions réalisées (année)', 'sessions held (year)', 'sessioni svolte (anno)'], kPart: ['participants présents', 'trainees attended', 'partecipanti presenti'], kWomen: ['de femmes', 'women', 'donne'], kMis: ['missions en cours', 'ongoing assignments', 'incarichi in corso'],
    nextTr: ['Prochaines sessions', 'Next sessions', 'Prossime sessioni'], noTr: ['Aucune session prévue.', 'No session planned.', 'Nessuna sessione prevista.'], enrolled: ['inscrits', 'enrolled', 'iscritti'], fuT: ['Visites de suivi à faire (14 jours)', 'Follow-up visits due (14 days)', 'Visite di controllo da fare (14 giorni)'],
    certBox: ['Attestations de participation', 'Attendance certificates', 'Attestati di partecipazione'], certB: ['Attestations', 'Certificates', 'Attestati'], noCert: ['Les sessions réalisées apparaîtront ici.', 'Held sessions will appear here.', 'Qui compariranno le sessioni svolte.'], noPres: ['Aucun participant présent.', 'No trainee marked present.', 'Nessun partecipante presente.'],
    certT: ['ATTESTATION DE PARTICIPATION', 'CERTIFICATE OF ATTENDANCE', 'ATTESTATO DI PARTECIPAZIONE'], certTxt: ['Nous attestons que', 'We certify that', 'Si attesta che'], certAtt: ['a participé à la formation', 'attended the training', 'ha partecipato alla formazione'], manager: ['La gérance', 'Management', 'La gerenza'],
    training: ['Session', 'Session', 'Sessione'], date: ['Date', 'Date', 'Data'], title: ['Intitulé', 'Title', 'Titolo'], theme: ['Thème', 'Topic', 'Tema'], place: ['Lieu', 'Place', 'Luogo'], trainer: ['Formateur', 'Trainer', 'Formatore'], hours: ['Durée (heures)', 'Duration (hours)', 'Durata (ore)'],
    fee: ['Recette (FCFA)', 'Income (FCFA)', 'Ricavo (FCFA)'], cost: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'], funder: ['Financeur', 'Funder', 'Finanziatore'], nP: ['Présents / inscrits', 'Present / enrolled', 'Presenti / iscritti'], status: ['Statut', 'Status', 'Stato'], project: ['Projet', 'Project', 'Progetto'], note: ['Note', 'Note', 'Note'],
    part: ['Participant', 'Trainee', 'Partecipante'], name: ['Nom et prénom', 'Full name', 'Nome e cognome'], sex: ['Sexe', 'Sex', 'Sesso'], age: ['Âge', 'Age', 'Età'], village: ['Village', 'Village', 'Villaggio'], org: ['Organisation (GIC, coop…)', 'Organisation (CIG, co-op…)', 'Organizzazione (GIC, coop…)'],
    phone: ['Téléphone', 'Phone', 'Telefono'], present: ['Présent', 'Present', 'Presente'], score: ['Évaluation', 'Assessment', 'Valutazione'],
    mission: ['Mission', 'Assignment', 'Incarico'], code: ['Code', 'Code', 'Codice'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], client: ['Client', 'Client', 'Cliente'], subject: ['Objet', 'Subject', 'Oggetto'], start: ['Début', 'Start', 'Inizio'], end: ['Fin', 'End', 'Fine'], days: ['Jours', 'Days', 'Giorni'], who: ['Responsable', 'Responsible', 'Responsabile'],
    visit: ['Visite', 'Visit', 'Visita'], farmer: ['Producteur', 'Farmer', 'Produttore'], topic: ['Sujet', 'Topic', 'Argomento'], obs: ['Constats', 'Findings', 'Osservazioni'], advice: ['Conseils donnés', 'Advice given', 'Consigli dati'], follow: ['Prochaine visite', 'Next visit', 'Prossima visita']
  }
});
}
