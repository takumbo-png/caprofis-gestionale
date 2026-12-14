/* CAPROFIS – Module Documents & Courrier (autonome) */
'use strict';
{
const DST = [opt('draft', 'Projet', 'Draft', 'Bozza'), opt('tocomplete', 'À compléter', 'To complete', 'Da completare'), opt('tosign', 'Prêt à signer', 'Ready to sign', 'Pronto da firmare'),
  opt('signed', 'Signé', 'Signed', 'Firmato'), opt('filed', 'Déposé / enregistré', 'Filed / registered', 'Depositato / registrato'), opt('active', 'En vigueur', 'In force', 'In vigore'),
  opt('expired', 'Expiré / résilié', 'Expired / terminated', 'Scaduto / risolto'), opt('template', 'Modèle', 'Template', 'Modello'), opt('work', 'Document de travail', 'Working document', 'Documento di lavoro')];
const DT = [opt('dossier', 'Dossier de constitution / interne', 'Set-up file / internal', 'Fascicolo / interno'), opt('contract', 'Contrat', 'Contract', 'Contratto'), opt('official', 'Acte officiel (RCCM, NIU, autorisation…)', 'Official record (RCCM, NIU, permit…)', 'Atto ufficiale (RCCM, NIU, autorizzazione…)'),
  opt('invoice', 'Facture / devis', 'Invoice / quote', 'Fattura / preventivo'), opt('hr', 'Personnel', 'HR', 'Personale'), opt('bank', 'Banque', 'Bank', 'Banca'), opt('other', 'Autre', 'Other', 'Altro')];
const DIR = [opt('in', 'Arrivée', 'Incoming', 'In entrata'), opt('out', 'Départ', 'Outgoing', 'In uscita')];
const MEANS = [opt('hand', 'Remis en main propre', 'By hand', 'A mano'), opt('mail', 'Courrier postal', 'Post', 'Posta'), opt('email', 'E-mail', 'E-mail', 'E-mail'), opt('wa', 'WhatsApp', 'WhatsApp', 'WhatsApp')];
const MST = [opt('open', 'À traiter', 'To handle', 'Da evadere'), opt('waitR', 'En attente de réponse', 'Awaiting reply', 'In attesa di risposta'), opt('closed', 'Classé', 'Closed', 'Archiviato')];
const expL = r => { const d = App.daysLeft(r.expiry); return d != null && r.status !== 'expired' && d <= 30; };
const replyL = r => { const d = App.daysLeft(r.replyBy); return d != null && r.status !== 'closed' && d < 0; };
const nextNum = dir => { const y = App.today().slice(0, 4), p = (dir === 'out' ? 'D' : 'A') + '-' + y + '-'; const n = App.data.mail.filter(m => (m.num || '').startsWith(p)).map(m => +m.num.slice(p.length) || 0); return p + String((n.length ? Math.max(...n) : 0) + 1).padStart(3, '0'); };

function vDash() {
  const ds = App.data.docs, ms = App.data.mail;
  const cnt = v => ds.filter(d => d.status === v).length;
  const exp = ds.filter(expL), rep = ms.filter(replyL), op = ms.filter(m => m.status !== 'closed');
  return {html: App.kpis([{v: ds.length, l: 'kDocs'}, {v: cnt('tosign'), l: 'kToSign', c: 'a'}, {v: cnt('tocomplete'), l: 'kToComplete'}, {v: exp.length, l: 'kExp', c: exp.length ? 'bad' : ''}, {v: op.length, l: 'kMailOpen'}, {v: rep.length, l: 'kMailLate', c: rep.length ? 'bad' : ''}]) +
    `<div class="box"><h3>${App.t('byStatus')}</h3>${DST.map(s => ({s, n: cnt(s.v)})).filter(x => x.n).map(x => `<div class="hb"><span>${App.esc(App.tl(x.s.l))}</span><i style="width:${x.n / Math.max(1, ds.length) * 100}%"></i><b>${x.n}</b></div>`).join('') || `<p class="empty">${App.t('empty')}</p>`}</div>
    ${exp.length ? `<div class="box"><h3>${App.t('expSoon')}</h3>${exp.map(d => `<p class="lr"><span>${App.esc(d.code ? d.code + ' – ' : '')}${App.esc(d.title)}</span><b class="neg">${App.fdate(d.expiry)}</b></p>`).join('')}</div>` : ''}
    ${rep.length ? `<div class="box"><h3>${App.t('replyLate')}</h3>${rep.map(m => `<p class="lr"><span>${App.esc(m.num)} – ${App.esc(m.subject)}</span><b class="neg">${App.fdate(m.replyBy)}</b></p>`).join('')}</div>` : ''}`};
}
const vDocs = () => App.listView('docs', {sort: 'code', filterBy: 'status', rowClass: r => expL(r) ? 'late' : '', newRec: () => ({docDate: App.today(), status: 'draft'})});
const vMail = () => App.listView('mail', {sort: 'num', dir: -1, filterBy: 'dir', rowClass: r => replyL(r) ? 'late' : '', newRec: () => ({date: App.today(), dir: 'in', status: 'open'}),
  formOpts: {before: r => { if (!r.num) r.num = nextNum(r.dir); return null; }}});

App.register({
  icon: '📁', color: '#4b5d9a', title: {fr: 'Documents et courrier', en: 'Documents and mail', it: 'Documenti e protocollo'}, desc: {fr: 'Contrats, actes, registre du courrier', en: 'Contracts, records, mail register', it: 'Contratti, atti, protocollo posta'},
  id: 'documents', code: 'DOC', version: '1.0 – 2026-12-14',
  collections: [
    {name: 'docs', label: 'doc', fields: [
      {k: 'code', l: 'code', list: true}, {k: 'title', l: 'title', req: true, list: true, wide: true}, {k: 'type', l: 'type', t: 'select', opts: DT},
      {k: 'project', l: 'project', t: 'select', opts: PROJECTS, list: true}, {k: 'party', l: 'party'}, {k: 'version', l: 'version', list: true},
      {k: 'docDate', l: 'docDate', t: 'date'}, {k: 'status', l: 'status', t: 'select', opts: DST, list: true}, {k: 'signDate', l: 'signDate', t: 'date'},
      {k: 'expiry', l: 'expiry', t: 'date', list: true, cls: r => expL(r) ? 'bad' : ''}, {k: 'loc', l: 'loc', wide: true, help: 'locHelp'}, {k: 'paper', l: 'paper'},
      {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'mail', label: 'mailL', fields: [
      {k: 'num', l: 'num', list: true, help: 'numHelp'}, {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'dir', l: 'dir', t: 'select', opts: DIR, req: true, list: true},
      {k: 'who', l: 'who', req: true, list: true}, {k: 'subject', l: 'subject', req: true, list: true, wide: true}, {k: 'means', l: 'means', t: 'select', opts: MEANS},
      {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'theirRef', l: 'theirRef'}, {k: 'action', l: 'action', wide: true}, {k: 'resp', l: 'resp'},
      {k: 'replyBy', l: 'replyBy', t: 'date', list: true, cls: r => replyL(r) ? 'bad' : ''}, {k: 'status', l: 'status', t: 'select', opts: MST, list: true},
      {k: 'filed', l: 'filed'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash}, {id: 'docs', l: 'tDocs', title: 'tDocsT', icon: '📄', view: vDocs}, {id: 'mail', l: 'tMail', title: 'tMailT', icon: '✉', view: vMail}],
  i18n: tri({
    appName: ['CAPROFIS Documents', 'CAPROFIS Documents', 'CAPROFIS Documenti'], tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Documents et courrier', 'Documents and mail', 'Documenti e posta'],
    tDocs: ['Documents', 'Documents', 'Documenti'], tDocsT: ['Registre des documents et contrats', 'Document and contract register', 'Registro documenti e contratti'], tMail: ['Courrier', 'Mail', 'Protocollo'], tMailT: ['Registre du courrier (arrivée / départ)', 'Mail register (in / out)', 'Protocollo posta (entrata / uscita)'],
    kDocs: ['documents', 'documents', 'documenti'], kToSign: ['prêts à signer', 'ready to sign', 'pronti da firmare'], kToComplete: ['à compléter', 'to complete', 'da completare'], kExp: ['expirent ≤ 30 jours', 'expire ≤ 30 days', 'scadono ≤ 30 giorni'],
    kMailOpen: ['courriers à traiter', 'mail to handle', 'posta da evadere'], kMailLate: ['réponses en retard', 'late replies', 'risposte in ritardo'], byStatus: ['Documents par statut', 'Documents by status', 'Documenti per stato'],
    expSoon: ['Contrats et actes qui expirent', 'Contracts and records expiring', 'Contratti e atti in scadenza'], replyLate: ['Réponses attendues en retard', 'Overdue replies', 'Risposte scadute'],
    doc: ['Document', 'Document', 'Documento'], code: ['Code', 'Code', 'Codice'], title: ['Titre', 'Title', 'Titolo'], type: ['Type', 'Type', 'Tipo'], project: ['Projet', 'Project', 'Progetto'], party: ['Partie / contrepartie', 'Counterparty', 'Controparte'],
    version: ['Version', 'Version', 'Versione'], docDate: ['Date du document', 'Document date', 'Data documento'], status: ['Statut', 'Status', 'Stato'], signDate: ['Date de signature', 'Signature date', 'Data firma'],
    expiry: ['Échéance / renouvellement', 'Expiry / renewal', 'Scadenza / rinnovo'], loc: ['Emplacement du fichier', 'File location', 'Posizione del file'], locHelp: ['Chemin dans OneDrive (dossier CAPROFIS SARL_14-12-2026).', 'Path in OneDrive (CAPROFIS SARL_14-12-2026 folder).', 'Percorso in OneDrive (cartella CAPROFIS SARL_14-12-2026).'],
    paper: ['Original papier (classeur)', 'Paper original (binder)', 'Originale cartaceo (raccoglitore)'], note: ['Note', 'Note', 'Note'],
    mailL: ['Courrier', 'Mail item', 'Protocollo'], num: ['N° d\'ordre', 'Register no.', 'N° protocollo'], numHelp: ['Vide = numéro automatique (A-2027-001 / D-2027-001).', 'Empty = automatic number (A-2027-001 / D-2027-001).', 'Vuoto = numero automatico (A-2027-001 / D-2027-001).'],
    date: ['Date', 'Date', 'Data'], dir: ['Sens', 'Direction', 'Verso'], who: ['Expéditeur / destinataire', 'Sender / recipient', 'Mittente / destinatario'], subject: ['Objet', 'Subject', 'Oggetto'], means: ['Moyen', 'Means', 'Mezzo'],
    theirRef: ['Leur référence', 'Their reference', 'Loro riferimento'], action: ['Suite à donner', 'Action required', 'Azione da fare'], resp: ['Responsable', 'Person in charge', 'Responsabile'], replyBy: ['Répondre avant le', 'Reply by', 'Rispondere entro'],
    filed: ['Classé dans', 'Filed in', 'Archiviato in'], presetDocs: ['Charger le registre du dossier CAPROFIS (70 documents)', 'Load the CAPROFIS file register (70 documents)', 'Carica il registro del fascicolo CAPROFIS (70 documenti)']
  })
});
}
