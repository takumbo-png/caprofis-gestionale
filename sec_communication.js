/* CAPROFIS – Section Communication : annuaire, tableau d'affichage, rapports, réunions, messages WhatsApp (autonome) */
'use strict';
{
const GRP = [opt('team', 'Équipe CAPROFIS', 'CAPROFIS team', 'Squadra CAPROFIS'), opt('assoc', 'Associés / cogérants', 'Partners / co-managers', 'Soci / cogerenti'), opt('cust', 'Clients', 'Customers', 'Clienti'),
  opt('sup', 'Fournisseurs / garages', 'Suppliers / garages', 'Fornitori / officine'), opt('adm', 'Administrations', 'Public offices', 'Enti pubblici'), opt('bank', 'Banque / finance', 'Bank / finance', 'Banca / finanza'),
  opt('part', 'Partenaires (PolyAgriNova…)', 'Partners (PolyAgriNova…)', 'Partner (PolyAgriNova…)'), opt('adv', 'Conseils (comptable, juriste)', 'Advisers (accountant, lawyer)', 'Consulenti (contabile, legale)'), opt('other', 'Autres', 'Others', 'Altri')];
const LANGS = [opt('fr', 'Français', 'French', 'Francese'), opt('en', 'Anglais', 'English', 'Inglese'), opt('it', 'Italien', 'Italian', 'Italiano')];
const PRI = [opt('info', 'Information', 'Information', 'Informazione'), opt('imp', 'Important', 'Important', 'Importante'), opt('urg', 'Urgent', 'Urgent', 'Urgente')];
const cname = id => (App.get('contacts', id) || {}).name || '';
const phoneOf = c => c.whatsapp || c.phone || '';

/* modèles de messages trilingues ; {nom}, {date}, {montant}, {objet} sont remplacés */
const TPL = {
  pay: {fr: 'Bonjour {nom}, nous vous rappelons le règlement de {montant} FCFA ({objet}). Merci. – {soc}', en: 'Hello {nom}, this is a reminder of the payment of {montant} FCFA ({objet}). Thank you. – {soc}', it: 'Buongiorno {nom}, le ricordiamo il pagamento di {montant} FCFA ({objet}). Grazie. – {soc}'},
  deliv: {fr: 'Bonjour {nom}, votre livraison ({objet}) est prévue le {date}. Le chauffeur vous appellera à l\'arrivée. – {soc}', en: 'Hello {nom}, your delivery ({objet}) is planned on {date}. The driver will call on arrival. – {soc}', it: 'Buongiorno {nom}, la consegna ({objet}) è prevista il {date}. L\'autista la chiamerà all\'arrivo. – {soc}'},
  meet: {fr: 'Bonjour {nom}, vous êtes convoqué(e) à une réunion le {date} : {objet}. Merci de confirmer. – {soc}', en: 'Hello {nom}, you are invited to a meeting on {date}: {objet}. Please confirm. – {soc}', it: 'Buongiorno {nom}, è convocato/a a una riunione il {date}: {objet}. Grazie di confermare. – {soc}'},
  order: {fr: 'Bonjour {nom}, merci de nous faire une cotation pour : {objet}. Livraison souhaitée le {date}. – {soc}', en: 'Hello {nom}, please send us a quote for: {objet}. Delivery wanted on {date}. – {soc}', it: 'Buongiorno {nom}, ci mandi un preventivo per: {objet}. Consegna desiderata il {date}. – {soc}'},
  thanks: {fr: 'Bonjour {nom}, nous confirmons la réception de {montant} FCFA ({objet}). Merci pour votre confiance. – {soc}', en: 'Hello {nom}, we confirm receipt of {montant} FCFA ({objet}). Thank you for your trust. – {soc}', it: 'Buongiorno {nom}, confermiamo la ricezione di {montant} FCFA ({objet}). Grazie per la fiducia. – {soc}'},
  free: {fr: 'Bonjour {nom}, ', en: 'Hello {nom}, ', it: 'Buongiorno {nom}, '}};
const TPLL = [opt('pay', 'Rappel de paiement', 'Payment reminder', 'Sollecito di pagamento'), opt('deliv', 'Avis de livraison', 'Delivery notice', 'Avviso di consegna'), opt('meet', 'Convocation à une réunion', 'Meeting invitation', 'Convocazione riunione'),
  opt('order', 'Demande de cotation', 'Request for quote', 'Richiesta di preventivo'), opt('thanks', 'Accusé de paiement', 'Payment acknowledgement', 'Conferma di pagamento'), opt('free', 'Message libre', 'Free message', 'Messaggio libero')];

function vDir() {
  const st = App.view.state; st.g ||= ''; st.q ||= '';
  let cs = App.data.contacts.slice().sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  if (st.g) cs = cs.filter(c => c.group === st.g);
  if (st.q) { const q = st.q.toLowerCase(); cs = cs.filter(c => [c.name, c.org, c.role, c.city, c.phone].join(' ').toLowerCase().includes(q)); }
  return {html: `<div class="bar"><input type="search" class="q" placeholder="${App.t('search')}" value="${App.esc(st.q)}" aria-label="${App.t('search')}"><select class="flt" aria-label="${App.t('group')}"><option value="">${App.t('all')}</option>${GRP.map(g => `<option value="${g.v}"${st.g === g.v ? ' selected' : ''}>${App.esc(App.tl(g.l))}</option>`).join('')}</select><button class="pri add">+ ${App.t('add')}</button><button class="ghost csv">CSV</button></div>
    <p class="count">${cs.length} ${App.t('rows')}</p><div class="cards">${cs.map(c => `<div class="card"><div class="ct" data-e="${App.esc(c.id)}" role="button" tabindex="0"><b>${App.esc(c.name)}</b><small>${App.esc([c.role, c.org, c.city].filter(Boolean).join(' · '))}</small><small>${App.esc(App.tl((GRP.find(g => g.v === c.group) || {}).l))}${c.phone ? ' · ' + App.esc(c.phone) : ''}</small></div>
      <div class="ca">${c.phone ? `<a class="btn ghost" href="tel:${App.esc(c.phone.replace(/[^0-9+]/g, ''))}" aria-label="${App.t('call')}">📞</a>` : ''}${phoneOf(c) ? `<a class="btn ghost" target="_blank" rel="noopener" href="${App.esc(App.wa('', phoneOf(c)))}" aria-label="WhatsApp">💬</a><button class="ghost" data-m="${App.esc(c.id)}" aria-label="${App.t('tMsg')}">✉</button>` : ''}</div></div>`).join('') || `<p class="empty">${App.t('empty')}</p>`}</div>`,
    bind(root) {
      const q = root.querySelector('.q'); q.oninput = () => { st.q = q.value; App.render(true); };
      root.querySelector('.flt').onchange = e => { st.g = e.target.value; App.render(); };
      root.querySelector('.add').onclick = () => App.form('contacts', {group: 'team', lang: 'fr'});
      root.querySelector('.csv').onclick = () => App.csv('contacts', cs);
      root.querySelectorAll('[data-e]').forEach(x => { const o = () => App.form('contacts', App.get('contacts', x.dataset.e)); x.onclick = o; x.onkeydown = e => { if (e.key === 'Enter') o(); }; });
      root.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { App.view.state = {}; msgState.to = b.dataset.m; location.hash = 'communication/msg'; });
    }};
}

const msgState = {};
function vMsg() {
  const s = msgState; s.tpl ||= 'free';
  const c = App.get('contacts', s.to) || {};
  const lang = s.lang || c.lang || App.lang;
  const fill = t => t.replace(/\{nom\}/g, c.name || '').replace(/\{date\}/g, s.date ? App.fdate(s.date) : '…').replace(/\{montant\}/g, s.amount ? Math.round(+s.amount).toLocaleString('fr-FR') : '…').replace(/\{objet\}/g, s.subj || '…').replace(/\{soc\}/g, App.S('company'));
  const text = s.text ?? fill(TPL[s.tpl][lang] || TPL[s.tpl].fr);
  return {html: `<form class="frm"><div class="grid">
    ${App.fieldInput({k: 'to', l: 'to', t: 'select', opts: () => App.data.contacts.map(x => ({v: x.id, l: x.name}))}, s.to)}${App.fieldInput({k: 'tpl', l: 'tpl', t: 'select', opts: TPLL}, s.tpl)}
    ${App.fieldInput({k: 'lang', l: 'msgLang', t: 'select', opts: LANGS}, lang)}${App.fieldInput({k: 'subj', l: 'subj'}, s.subj)}${App.fieldInput({k: 'date', l: 'date', t: 'date'}, s.date)}${App.fieldInput({k: 'amount', l: 'amount', t: 'money'}, s.amount)}
    <div class="fld wide"><label for="mtext">${App.t('text')}</label><textarea id="mtext" rows="6">${App.esc(text)}</textarea><small>${App.t('textHelp')}</small></div></div>
    <div class="row wrap end">${phoneOf(c) ? `<a class="btn pri" id="wa" target="_blank" rel="noopener" href="${App.esc(App.wa(text, phoneOf(c)))}">💬 ${App.t('sendWa')}</a>` : `<span class="muted">${App.t('noPhone')}</span>`}<button type="button" class="ghost" data-sh>${App.t('shareOther')}</button></div></form>`,
    bind(root) { const fm = root.querySelector('form');
      fm.onchange = e => { if (e.target.id === 'mtext') return; for (const k of ['to', 'tpl', 'lang', 'subj', 'date', 'amount']) s[k] = fm.elements[k].value; s.text = undefined; App.render(); };
      const ta = root.querySelector('#mtext'); ta.oninput = () => { s.text = ta.value; const a = root.querySelector('#wa'); if (a) a.href = App.wa(ta.value, phoneOf(c)); };
      root.querySelector('[data-sh]').onclick = () => App.shareText(ta.value);
      const w = root.querySelector('#wa'); if (w) w.addEventListener('click', () => App.upsert('log', {date: App.today(), time: App.hm(Date.now()), to: s.to, text: ta.value.slice(0, 500), via: 'WhatsApp'})); }};
}

const postText = p => `📌 ${p.title}\n${p.body || ''}${p.until ? `\n(${App.t('until')} ${App.fdate(p.until)})` : ''}\n– ${p.author || App.S('company')}`;
function vBoard() {
  const ps = App.data.posts.filter(p => !p.until || App.daysLeft(p.until) >= 0).sort((a, b) => (b.pin === '1') - (a.pin === '1') || (b.date || '').localeCompare(a.date || ''));
  return {html: `<div class="row" style="margin:0 0 12px"><button class="pri" data-n>+ ${App.t('newPost')}</button></div>
    <div class="posts">${ps.map(p => `<article class="post ${p.prio || ''}"><header><b>${p.pin === '1' ? '📌 ' : ''}${App.esc(p.title)}</b><small>${App.fdate(p.date)} · ${App.esc(p.author || '')}${p.prio && p.prio !== 'info' ? ` · <span class="chip ${p.prio === 'urg' ? 'bad' : 'acc'}">${App.esc(App.tl((PRI.find(x => x.v === p.prio) || {}).l))}</span>` : ''}</small></header>
      <p>${App.esc(p.body || '').replace(/\n/g, '<br>')}</p><div class="row wrap"><button class="ghost" data-s="${App.esc(p.id)}">💬 ${App.t('shareWa')}</button><button class="ghost" data-e="${App.esc(p.id)}">${App.t('edit')}</button></div></article>`).join('') || `<p class="empty">${App.t('noPost')}</p>`}</div>`,
    bind(root) { root.querySelector('[data-n]').onclick = () => App.form('posts', {date: App.today(), prio: 'info'});
      root.querySelectorAll('[data-e]').forEach(b => b.onclick = () => App.form('posts', App.get('posts', b.dataset.e)));
      root.querySelectorAll('[data-s]').forEach(b => b.onclick = () => App.shareText(postText(App.get('posts', b.dataset.s)))); }};
}

const repText = r => `${App.t('report')} – ${App.fdate(r.date)} – ${r.author || ''}${r.section ? ' (' + r.section + ')' : ''}\n✅ ${App.t('done')}: ${r.done || '-'}\n⚠ ${App.t('issues')}: ${r.issues || '-'}\n🧰 ${App.t('needs')}: ${r.needs || '-'}\n➡ ${App.t('tomorrow')}: ${r.next || '-'}${r.cash ? `\n💰 ${App.t('cashDay')}: ${r.cash} FCFA` : ''}`;
function vReports() {
  const lv = App.listView('reports', {sort: 'date', dir: -1, newRec: () => ({date: App.today()})});
  return {html: `<p class="muted">${App.t('repHelp')}</p>` + lv.html, bind(root) { lv.bind(root);
    root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => { const r = App.get('reports', tr.dataset.id);
      App.modal(`<h2>${App.t('report')} ${App.fdate(r.date)}</h2><pre class="rep">${App.esc(repText(r))}</pre><div class="row wrap"><button class="pri" data-a="sh">💬 ${App.t('shareWa')}</button><button class="ghost" data-a="ed">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
        s.querySelector('[data-a=sh]').onclick = () => App.shareText(repText(r)); s.querySelector('[data-a=ed]').onclick = () => App.form('reports', r); s.querySelector('[data-a=x]').onclick = App.closeModal; }); }; }); }};
}
const minText = m => `${App.t('minutes')} – ${m.title}\n${App.fdate(m.date)} ${m.time || ''} · ${m.place || ''}\n${App.t('attendees')}: ${m.who || ''}\n\n${App.t('agenda')}:\n${m.agenda || ''}\n\n${App.t('decisions')}:\n${m.decisions || ''}\n\n${App.t('actions')}:\n${m.actions || ''}`;
function vMeet() {
  const lv = App.listView('meetings', {sort: 'date', dir: -1, newRec: () => ({date: App.today()})});
  return {html: lv.html, bind(root) { lv.bind(root);
    root.querySelectorAll('tr[data-id]').forEach(tr => { tr.onclick = () => { const m = App.get('meetings', tr.dataset.id);
      App.modal(`<h2>${App.esc(m.title)}</h2><pre class="rep">${App.esc(minText(m))}</pre><div class="row wrap"><button class="pri" data-a="sh">💬 ${App.t('shareWa')}</button><button class="ghost" data-a="pr">🖨 PDF</button><button class="ghost" data-a="ed">${App.t('edit')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div>`, s => {
        s.querySelector('[data-a=sh]').onclick = () => App.shareText(minText(m)); s.querySelector('[data-a=pr]').onclick = () => App.print(`<div class="pdoc"><b>${App.esc(App.S('company'))}</b><pre style="white-space:pre-wrap;font:inherit">${App.esc(minText(m))}</pre></div>`);
        s.querySelector('[data-a=ed]').onclick = () => App.form('meetings', m); s.querySelector('[data-a=x]').onclick = App.closeModal; }); }; }); }};
}

App.register({
  icon: '💬', color: '#1f7a8c', title: {fr: 'Communication et équipe', en: 'Communication and team', it: 'Comunicazione e squadra'}, desc: {fr: 'Annuaire, annonces, rapports, réunions, WhatsApp', en: 'Directory, notices, reports, meetings, WhatsApp', it: 'Rubrica, bacheca, rapporti, riunioni, WhatsApp'},
  id: 'communication', code: 'COM', version: '1.0 – 2026-12-14',
  collections: [
    {name: 'contacts', label: 'contact', fields: [{k: 'name', l: 'name', req: true, list: true}, {k: 'role', l: 'role', list: true}, {k: 'org', l: 'org', list: true}, {k: 'group', l: 'group', t: 'select', opts: GRP, list: true},
      {k: 'phone', l: 'phone', t: 'tel', list: true, help: 'phoneHelp'}, {k: 'whatsapp', l: 'whatsapp', t: 'tel', help: 'waHelp'}, {k: 'email', l: 'email', t: 'email'}, {k: 'city', l: 'city'}, {k: 'country', l: 'country'},
      {k: 'lang', l: 'msgLang', t: 'select', opts: LANGS}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'posts', label: 'post', fields: [{k: 'date', l: 'date', t: 'date', req: true}, {k: 'title', l: 'title', req: true, wide: true}, {k: 'body', l: 'body', t: 'textarea', wide: true},
      {k: 'author', l: 'author'}, {k: 'prio', l: 'prio', t: 'select', opts: PRI}, {k: 'pin', l: 'pin', t: 'bool'}, {k: 'until', l: 'until', t: 'date', help: 'untilHelp'}]},
    {name: 'reports', label: 'report', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'author', l: 'author', req: true, list: true}, {k: 'section', l: 'section', list: true},
      {k: 'done', l: 'done', t: 'textarea', wide: true, list: true}, {k: 'issues', l: 'issues', t: 'textarea', wide: true}, {k: 'needs', l: 'needs', t: 'textarea', wide: true}, {k: 'next', l: 'tomorrow', t: 'textarea', wide: true}, {k: 'cash', l: 'cashDay', t: 'money'}]},
    {name: 'meetings', label: 'meeting', fields: [{k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'time', l: 'time', t: 'time'}, {k: 'title', l: 'title', req: true, list: true}, {k: 'place', l: 'place', list: true, help: 'placeHelp'},
      {k: 'who', l: 'attendees', wide: true}, {k: 'agenda', l: 'agenda', t: 'textarea', wide: true}, {k: 'decisions', l: 'decisions', t: 'textarea', wide: true}, {k: 'actions', l: 'actions', t: 'textarea', wide: true, help: 'actionsHelp'}]},
    {name: 'log', label: 'logL', fields: [{k: 'date', l: 'date', t: 'date', list: true}, {k: 'time', l: 'time', list: true}, {k: 'to', l: 'to', t: 'select', opts: () => App.data.contacts.map(x => ({v: x.id, l: x.name})), list: true}, {k: 'via', l: 'via', list: true}, {k: 'text', l: 'text', t: 'textarea', list: true, wide: true}]}],
  tabs: [{id: 'board', l: 'tBoard', title: 'tBoardT', icon: '📌', view: vBoard}, {id: 'dir', l: 'tDir', title: 'tDirT', icon: '📇', view: vDir},
    {id: 'msg', l: 'tMsg', title: 'tMsgT', icon: '✉', view: vMsg}, {id: 'reports', l: 'tRep', title: 'tRepT', icon: '📝', view: vReports},
    {id: 'meetings', l: 'tMeet', title: 'tMeetT', icon: '👥', view: vMeet}, {id: 'log', l: 'tLog', title: 'tLogT', icon: '🕘', view: () => App.listView('log', {sort: 'date', dir: -1, noAdd: true})}],
  i18n: tri({
    appName: ['CAPROFIS Communication', 'CAPROFIS Communication', 'CAPROFIS Comunicazione'], tBoard: ['Annonces', 'Notices', 'Bacheca'], tBoardT: ['Tableau d\'affichage de l\'équipe', 'Team notice board', 'Bacheca della squadra'],
    tDir: ['Annuaire', 'Directory', 'Rubrica'], tDirT: ['Annuaire des personnes impliquées', 'Directory of people involved', 'Rubrica delle persone coinvolte'], tMsg: ['Message', 'Message', 'Messaggio'], tMsgT: ['Préparer un message WhatsApp', 'Prepare a WhatsApp message', 'Prepara un messaggio WhatsApp'],
    tRep: ['Rapports', 'Reports', 'Rapporti'], tRepT: ['Rapports journaliers', 'Daily reports', 'Rapporti giornalieri'], tMeet: ['Réunions', 'Meetings', 'Riunioni'], tMeetT: ['Réunions et comptes rendus', 'Meetings and minutes', 'Riunioni e verbali'], tLog: ['Historique', 'History', 'Storico'], tLogT: ['Messages envoyés', 'Messages sent', 'Messaggi inviati'],
    contact: ['Contact', 'Contact', 'Contatto'], name: ['Nom', 'Name', 'Nome'], role: ['Fonction / rôle', 'Role', 'Ruolo'], org: ['Organisation', 'Organisation', 'Organizzazione'], group: ['Groupe', 'Group', 'Gruppo'], phone: ['Téléphone', 'Phone', 'Telefono'],
    phoneHelp: ['Avec l\'indicatif : +237… (Cameroun), +39… (Italie).', 'With country code: +237… (Cameroon), +39… (Italy).', 'Con prefisso: +237… (Camerun), +39… (Italia).'], whatsapp: ['WhatsApp (si différent)', 'WhatsApp (if different)', 'WhatsApp (se diverso)'], waHelp: ['Vide = même numéro.', 'Empty = same number.', 'Vuoto = stesso numero.'],
    email: ['E-mail', 'E-mail', 'E-mail'], city: ['Ville / quartier', 'Town / area', 'Città / quartiere'], country: ['Pays', 'Country', 'Paese'], msgLang: ['Langue des messages', 'Message language', 'Lingua dei messaggi'], note: ['Note', 'Note', 'Note'], call: ['Appeler', 'Call', 'Chiama'],
    to: ['Destinataire', 'Recipient', 'Destinatario'], tpl: ['Modèle', 'Template', 'Modello'], subj: ['Objet / référence', 'Subject / reference', 'Oggetto / riferimento'], date: ['Date', 'Date', 'Data'], amount: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'], text: ['Texte', 'Text', 'Testo'],
    textHelp: ['Vous pouvez modifier le texte avant l\'envoi. WhatsApp s\'ouvre : c\'est vous qui appuyez sur Envoyer.', 'You can edit the text before sending. WhatsApp opens: you press Send yourself.', 'Puoi modificare il testo prima dell\'invio. Si apre WhatsApp: sei tu a premere Invia.'],
    sendWa: ['Ouvrir dans WhatsApp', 'Open in WhatsApp', 'Apri in WhatsApp'], shareOther: ['Partager / copier', 'Share / copy', 'Condividi / copia'], noPhone: ['Ce contact n\'a pas de numéro.', 'This contact has no number.', 'Questo contatto non ha un numero.'],
    post: ['Annonce', 'Notice', 'Avviso'], newPost: ['Nouvelle annonce', 'New notice', 'Nuovo avviso'], title: ['Titre', 'Title', 'Titolo'], body: ['Texte', 'Text', 'Testo'], author: ['Auteur', 'Author', 'Autore'], prio: ['Importance', 'Priority', 'Importanza'], pin: ['Épingler en haut', 'Pin to top', 'Fissa in alto'],
    until: ['valable jusqu\'au', 'valid until', 'valido fino al'], untilHelp: ['Après cette date l\'annonce disparaît.', 'After this date the notice is hidden.', 'Dopo questa data l\'avviso sparisce.'], shareWa: ['Envoyer (WhatsApp…)', 'Send (WhatsApp…)', 'Invia (WhatsApp…)'],
    noPost: ['Aucune annonce. Publiez les consignes, horaires, règles de sécurité…', 'No notices. Post instructions, schedules, safety rules…', 'Nessun avviso. Pubblica istruzioni, orari, regole di sicurezza…'],
    report: ['Rapport journalier', 'Daily report', 'Rapporto giornaliero'], section: ['Activité / chantier', 'Activity / site', 'Attività / cantiere'], done: ['Fait aujourd\'hui', 'Done today', 'Fatto oggi'], issues: ['Problèmes', 'Problems', 'Problemi'], needs: ['Besoins', 'Needs', 'Necessità'], tomorrow: ['Prévu demain', 'Planned tomorrow', 'Previsto domani'],
    cashDay: ['Recette du jour (FCFA)', 'Takings today (FCFA)', 'Incasso del giorno (FCFA)'], repHelp: ['Chaque responsable remplit son rapport le soir et l\'envoie aux cogérants par WhatsApp.', 'Each person in charge fills a report in the evening and sends it to the co-managers on WhatsApp.', 'Ogni responsabile compila il rapporto la sera e lo invia ai cogerenti su WhatsApp.'],
    meeting: ['Réunion', 'Meeting', 'Riunione'], time: ['Heure', 'Time', 'Ora'], place: ['Lieu / lien', 'Place / link', 'Luogo / link'], placeHelp: ['ex. siège Baméka, ou appel vidéo WhatsApp.', 'e.g. Baméka office, or WhatsApp video call.', 'es. sede Baméka, o videochiamata WhatsApp.'],
    attendees: ['Participants', 'Attendees', 'Partecipanti'], agenda: ['Ordre du jour', 'Agenda', 'Ordine del giorno'], decisions: ['Décisions', 'Decisions', 'Decisioni'], actions: ['Actions (qui, quoi, quand)', 'Actions (who, what, when)', 'Azioni (chi, cosa, quando)'],
    actionsHelp: ['Une action par ligne.', 'One action per line.', 'Un\'azione per riga.'], minutes: ['Compte rendu', 'Minutes', 'Verbale'], logL: ['Message', 'Message', 'Messaggio'], via: ['Canal', 'Channel', 'Canale'],
    presetCt: ['Ajouter associés, CFCE, MUFID et PolyAgriNova (sans numéros)', 'Add partners, CFCE, MUFID and PolyAgriNova (no numbers)', 'Aggiungi soci, CFCE, MUFID e PolyAgriNova (senza numeri)']
  })
});
}
