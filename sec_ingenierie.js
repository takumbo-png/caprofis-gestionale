/* CAPROFIS – H. Ingénierie et innovation rurale (autonome) */
'use strict';
{
const ST = [opt('study', 'Étude', 'Study', 'Studio'), opt('design', 'Conception / plans', 'Design / drawings', 'Progettazione / disegni'), opt('works', 'Suivi de travaux', 'Works supervision', 'Direzione lavori'),
  opt('irr', 'Irrigation / hydraulique', 'Irrigation / water', 'Irrigazione / idraulica'), opt('energy', 'Énergie (solaire, biogaz)', 'Energy (solar, biogas)', 'Energia (solare, biogas)'), opt('build', 'Bâtiment rural', 'Farm building', 'Edificio rurale'), opt('other', 'Autre', 'Other', 'Altro')];
const SS = [opt('offer', 'Offre', 'Proposal', 'Offerta'), opt('on', 'En cours', 'Ongoing', 'In corso'), opt('deliv', 'Livrée', 'Delivered', 'Consegnata'), opt('paid', 'Soldée', 'Paid', 'Saldata'), opt('lost', 'Non retenue', 'Not awarded', 'Non aggiudicata')];
const PS = [opt('idea', 'Idée', 'Idea', 'Idea'), opt('design', 'Conception', 'Design', 'Progettazione'), opt('build', 'Fabrication', 'Building', 'Costruzione'), opt('test', 'Essais terrain', 'Field testing', 'Prove in campo'), opt('ready', 'Validé', 'Validated', 'Validato'), opt('drop', 'Abandonné', 'Dropped', 'Abbandonato')];
const stOpts = () => App.data.studies.map(s => ({v: s.id, l: `${s.code} – ${s.title || ''}`}));
const st = id => App.get('studies', id) || {};
const msOf = s => App.data.miles.filter(m => m.study === s.id);
const prog = s => { const m = msOf(s); return m.length ? m.filter(x => x.done).length / m.length : 0; };

App.section({
  group: 'act', icon: '📐', color: '#2f6f6f', id: 'ingenierie', code: 'ING', version: '1.0 – 2026-12-14', reg: true,
  title: {fr: 'H · Ingénierie rurale', en: 'H · Rural engineering', it: 'H · Ingegneria rurale'}, desc: {fr: 'Études, jalons, prototypes, mesures terrain', en: 'Studies, milestones, prototypes, field measurements', it: 'Studi, tappe, prototipi, misure in campo'},
  dash: () => {
    const on = App.data.studies.filter(s => s.status === 'on' || s.status === 'offer');
    const due = App.data.miles.filter(m => !m.done && m.due && App.daysLeft(m.due) <= 21).sort((a, b) => a.due > b.due ? 1 : -1).map(m => ({d: m.due, t: m.title || '', s: `${st(m.study).code || ''} · ${st(m.study).client || ''}`, coll: 'miles', id: m.id, c: App.daysLeft(m.due) < 0 ? 'bad' : 'soon'}));
    const toBill = App.data.miles.filter(m => m.done && +m.amount && !m.billed);
    return {k: [{v: App.data.studies.filter(s => s.status === 'on').length, l: 'kOn', c: 'a'}, {v: App.money(App.sum(on, s => s.budget)), l: 'kVal'}, {v: App.money(App.sum(toBill, m => m.amount)), l: 'kBill', c: toBill.length ? 'bad' : ''}, {v: App.data.protos.filter(p => !['ready', 'drop'].includes(p.stage)).length, l: 'kProto'}],
      html: App.box('dueT', App.upList(due, 'noDue')) + (toBill.length ? App.box('billT', App.upList(toBill.map(m => ({d: m.due, t: `${m.title || ''} – ${App.money(m.amount)}`, s: st(m.study).client || '', coll: 'miles', id: m.id})))) : '') +
        App.box('progT', on.length ? on.map(s => `<div class="hb"><span>${App.esc(s.code)} ${App.esc(s.title || '')}</span><i style="width:${Math.max(2, prog(s) * 100)}%"></i><b>${App.num(prog(s) * 100, 0)} %</b></div>`).join('') : `<p class="muted">${App.t('empty')}</p>`)};
  },
  formOpts: {studies: {before: r => { if (!r.code) r.code = App.seq(App.data.studies, 'code', 'ING-' + App.today().slice(0, 4) + '-'); return null; }}},
  collections: [
    {name: 'studies', label: 'study', tab: {l: 'tSt', title: 'tStT', icon: '📐', sort: 'start', dir: -1, filterBy: 'status', newRec: () => ({status: 'offer', start: App.today()})}, fields: [
      {k: 'code', l: 'code', list: true, help: 'autoCode'}, {k: 'title', l: 'title', req: true, list: true}, {k: 'client', l: 'client', list: true}, {k: 'type', l: 'sType', t: 'select', opts: ST, list: true}, {k: 'place', l: 'place'},
      {k: 'start', l: 'start', t: 'date', list: true}, {k: 'due', l: 'due', t: 'date', list: true}, {k: 'budget', l: 'budget', t: 'money', list: true}, {k: 'progC', l: 'progL', list: true, calc: s => App.num(prog(s) * 100, 0) + ' %'},
      {k: 'status', l: 'status', t: 'select', opts: SS, list: true}, {k: 'who', l: 'who'}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'miles', label: 'mile', tab: {l: 'tMs', title: 'tMsT', icon: '🏁', sort: 'due', filterBy: 'study', newRec: () => ({})}, fields: [
      {k: 'study', l: 'study', t: 'select', opts: stOpts, req: true, list: true}, {k: 'title', l: 'deliv', req: true, list: true}, {k: 'due', l: 'due', t: 'date', list: true, cls: m => !m.done && m.due && App.daysLeft(m.due) < 0 ? 'bad' : ''},
      {k: 'done', l: 'done', t: 'bool', list: true}, {k: 'amount', l: 'amount', t: 'money', list: true}, {k: 'billed', l: 'billed', t: 'bool', list: true}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'protos', label: 'proto', tab: {l: 'tPr', title: 'tPrT', icon: '🛠', sort: 'name', filterBy: 'stage', newRec: () => ({stage: 'idea'})}, fields: [
      {k: 'name', l: 'name', req: true, list: true}, {k: 'purpose', l: 'purpose', list: true}, {k: 'stage', l: 'stage', t: 'select', opts: PS, list: true}, {k: 'cost', l: 'cost', t: 'money', list: true},
      {k: 'partner', l: 'partner'}, {k: 'results', l: 'results', t: 'textarea', wide: true}, {k: 'next', l: 'nextStep', t: 'textarea', wide: true}]},
    {name: 'meas', label: 'measL', tab: {l: 'tMe', title: 'tMeT', icon: '📏', sort: 'date', dir: -1, filterBy: 'site', newRec: () => ({date: App.today()})}, fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'site', l: 'site', req: true, list: true}, {k: 'study', l: 'study', t: 'select', opts: stOpts}, {k: 'what', l: 'what', req: true, list: true, help: 'whatHelp'},
      {k: 'value', l: 'value', t: 'num', list: true}, {k: 'unit', l: 'unit', list: true}, {k: 'gps', l: 'gps', help: 'gpsHelp'}, {k: 'who', l: 'who'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Ingénierie', 'CAPROFIS Engineering', 'CAPROFIS Ingegneria'], tDashT: ['Ingénierie et innovation rurale', 'Rural engineering and innovation', 'Ingegneria e innovazione rurale'],
    tSt: ['Études', 'Studies', 'Studi'], tStT: ['Études et missions d\'ingénierie', 'Engineering studies and assignments', 'Studi e incarichi di ingegneria'], tMs: ['Jalons', 'Milestones', 'Tappe'], tMsT: ['Jalons et livrables', 'Milestones and deliverables', 'Tappe e consegne'],
    tPr: ['Prototypes', 'Prototypes', 'Prototipi'], tPrT: ['Prototypes et innovations', 'Prototypes and innovations', 'Prototipi e innovazioni'], tMe: ['Mesures', 'Measures', 'Misure'], tMeT: ['Mesures et relevés terrain', 'Field measurements', 'Misure e rilievi in campo'],
    kOn: ['études en cours', 'ongoing studies', 'studi in corso'], kVal: ['valeur offres + en cours', 'value proposals + ongoing', 'valore offerte + in corso'], kBill: ['à facturer', 'to invoice', 'da fatturare'], kProto: ['prototypes actifs', 'active prototypes', 'prototipi attivi'],
    dueT: ['Livrables à rendre (21 jours)', 'Deliverables due (21 days)', 'Consegne in scadenza (21 giorni)'], noDue: ['Aucun livrable proche.', 'No deliverable due soon.', 'Nessuna consegna vicina.'], billT: ['Jalons livrés à facturer', 'Delivered milestones to invoice', 'Tappe consegnate da fatturare'], progT: ['Avancement des études', 'Study progress', 'Avanzamento degli studi'],
    study: ['Étude', 'Study', 'Studio'], code: ['Code', 'Code', 'Codice'], autoCode: ['Vide = code automatique.', 'Empty = automatic code.', 'Vuoto = codice automatico.'], title: ['Intitulé', 'Title', 'Titolo'], client: ['Client', 'Client', 'Cliente'], sType: ['Type', 'Type', 'Tipo'], place: ['Lieu', 'Place', 'Luogo'],
    start: ['Début', 'Start', 'Inizio'], due: ['Échéance', 'Due date', 'Scadenza'], budget: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], progL: ['Avancement', 'Progress', 'Avanzamento'], status: ['Statut', 'Status', 'Stato'], who: ['Responsable', 'Responsible', 'Responsabile'], project: ['Projet', 'Project', 'Progetto'], note: ['Note', 'Note', 'Note'],
    mile: ['Jalon', 'Milestone', 'Tappa'], deliv: ['Livrable', 'Deliverable', 'Consegna'], done: ['Fait', 'Done', 'Fatto'], amount: ['Montant à facturer', 'Amount to invoice', 'Importo da fatturare'], billed: ['Facturé', 'Invoiced', 'Fatturato'],
    proto: ['Prototype', 'Prototype', 'Prototipo'], name: ['Nom', 'Name', 'Nome'], purpose: ['Usage', 'Purpose', 'Scopo'], stage: ['Étape', 'Stage', 'Fase'], cost: ['Coût (FCFA)', 'Cost (FCFA)', 'Costo (FCFA)'], partner: ['Partenaire', 'Partner', 'Partner'], results: ['Résultats des essais', 'Test results', 'Risultati delle prove'], nextStep: ['Prochaine étape', 'Next step', 'Prossimo passo'],
    measL: ['Mesure', 'Measurement', 'Misura'], date: ['Date', 'Date', 'Data'], site: ['Site', 'Site', 'Sito'], what: ['Grandeur mesurée', 'Measured quantity', 'Grandezza misurata'], whatHelp: ['ex. débit source, pente, pluie, pH du sol', 'e.g. spring flow, slope, rainfall, soil pH', 'es. portata sorgente, pendenza, pioggia, pH del suolo'],
    value: ['Valeur', 'Value', 'Valore'], unit: ['Unité', 'Unit', 'Unità'], gps: ['Coordonnées GPS', 'GPS coordinates', 'Coordinate GPS'], gpsHelp: ['ex. 5.348, 10.489', 'e.g. 5.348, 10.489', 'es. 5.348, 10.489']
  }
});
}
