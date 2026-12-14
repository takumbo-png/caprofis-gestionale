/* CAPROFIS – Module Échéances & obligations (autonome) */
'use strict';
{
const FREQ = [opt('once', 'Une fois', 'Once', 'Una tantum'), opt('m', 'Mensuelle', 'Monthly', 'Mensile'), opt('q', 'Trimestrielle', 'Quarterly', 'Trimestrale'), opt('y', 'Annuelle', 'Yearly', 'Annuale')];
const KIND = [opt('tax', 'Fiscale (DGI)', 'Tax (DGI)', 'Fiscale (DGI)'), opt('soc', 'Sociale (CNPS)', 'Social security (CNPS)', 'Previdenziale (CNPS)'), opt('legal', 'Juridique / associés', 'Legal / partners', 'Societaria / soci'),
  opt('ins', 'Assurance', 'Insurance', 'Assicurazione'), opt('contract', 'Contrat / bail', 'Contract / lease', 'Contratto / affitto'), opt('veh', 'Véhicule', 'Vehicle', 'Mezzo'),
  opt('perm', 'Autorisation / licence', 'Permit / licence', 'Autorizzazione / licenza'), opt('bank', 'Banque', 'Bank', 'Banca'), opt('other', 'Autre', 'Other', 'Altro')];
const addM = (s, n) => { const d = App.pdate(s); const day = d.getDate(); d.setDate(1); d.setMonth(d.getMonth() + n); const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); d.setDate(Math.min(day, last)); return `${d.getFullYear()}-${App.pad(d.getMonth() + 1)}-${App.pad(d.getDate())}`; };
const NEXT = {m: 1, q: 3, y: 12};
const open = r => r.status !== 'done' && r.status !== 'cancel';
const dl = r => open(r) ? App.daysLeft(r.due) : null;
const level = r => { const d = dl(r); return d == null ? '' : d < 0 ? 'bad' : d <= 7 ? 'soon' : d <= 30 ? 'm' : 'ok'; };

function vDash() {
  const its = App.data.items.filter(open);
  const late = its.filter(r => dl(r) != null && dl(r) < 0), w7 = its.filter(r => dl(r) != null && dl(r) >= 0 && dl(r) <= 7),
    w30 = its.filter(r => dl(r) != null && dl(r) > 7 && dl(r) <= 30), nod = its.filter(r => !r.due);
  const up = its.filter(r => r.due).sort((a, b) => a.due > b.due ? 1 : -1).slice(0, 25);
  const kl = v => App.tl((KIND.find(k => k.v === v) || {}).l);
  return {html: App.kpis([{v: late.length, l: 'kLate', c: late.length ? 'bad' : ''}, {v: w7.length, l: 'k7', c: w7.length ? 'a' : ''}, {v: w30.length, l: 'k30'}, {v: nod.length, l: 'kNoDate'}]) +
    `<h3>${App.t('upcoming')}</h3>${up.length ? `<div class="up">${up.map(r => { const d = dl(r); return `<div class="it ${level(r)}" data-id="${App.esc(r.id)}" tabindex="0" role="button"><span class="d">${App.fdate(r.due)}</span><b>${App.esc(r.title)}</b><small>${d < 0 ? App.t('lateBy') + ' ' + (-d) + ' ' + App.t('days') : d === 0 ? App.t('todayW') : App.t('inDays') + ' ' + d + ' ' + App.t('days')} · ${App.esc(kl(r.kind))}${r.resp ? ' · ' + App.esc(r.resp) : ''}</small></div>`; }).join('')}</div>` : `<p class="empty">${App.t('noUp')}</p>`}
    ${nod.length ? `<p class="warn" style="margin-top:16px">${nod.length} ${App.t('noDateHelp')}</p>` : ''}`,
    bind(root) { root.querySelectorAll('[data-id]').forEach(x => { const o = () => App.form('items', App.get('items', x.dataset.id), FO); x.onclick = o; x.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
}
/* une échéance périodique marquée « fait » crée la suivante */
const FO = {before: r => {
  if (r.status === 'done' && !r.doneDate) r.doneDate = App.today();
  if (r.status === 'done' && NEXT[r.freq] && r.due && !r.rolled) {
    r.rolled = 1; const n = {...r, id: undefined, _c: undefined, due: addM(r.due, NEXT[r.freq]), status: 'todo', doneDate: '', rolled: 0};
    setTimeout(async () => { await App.upsert('items', n); App.toast(App.t('nextMade') + ' ' + App.fdate(n.due)); App.render(); }, 50);
  }
  return null; }};
const vList = () => App.listView('items', {sort: 'due', filterBy: 'kind', formOpts: FO, newRec: () => ({status: 'todo', freq: 'once'}), rowClass: r => level(r) === 'bad' ? 'late' : !open(r) ? 'ex' : ''});

const P = (title, body, kind, freq, note) => ({title, body, kind, freq, status: 'todo', project: 'CAP-GEN', note, ref: '13-ADM-13'});
App.register({
  icon: '⏰', color: '#a8551b', title: {fr: 'Échéances', en: 'Deadlines', it: 'Scadenze'}, desc: {fr: 'Impôts, CNPS, contrats, assurances', en: 'Taxes, CNPS, contracts, insurance', it: 'Tasse, CNPS, contratti, assicurazioni'},
  id: 'echeances', code: 'ECH', version: '1.0 – 2026-12-14',
  presets: [{l: 'presetCal', coll: 'items', key: 'title', rows: () => [
    P('Déclaration et paiement des acomptes / minimum de perception IS, retenues (salaires, loyers, prestataires), TVA si assujetti', 'DGI', 'tax', 'm', 'Mensuel – avant le 15 ; dates à confirmer (CGI). Fixer la 1re date après RCCM + NIU.'),
    P('Déclaration des salaires et cotisations CNPS (si salariés)', 'CNPS', 'soc', 'm', 'Mensuel – avant le 15 ; à confirmer.'),
    P('Rapport d\'activité aux associés (pacte art. 3)', 'Associés', 'legal', 'q', 'Trimestriel – pacte d\'associés.'),
    P('Paiement de la patente (après période d\'exonération)', 'DGI / commune', 'tax', 'y', 'Annuel – fin février indicatif ; à confirmer.'),
    P('Déclaration Statistique et Fiscale (DSF) et solde de l\'IS', 'DGI', 'tax', 'y', 'Annuel – 15 mai (CDI) / 15 avril (CIME) ; CGI art. 18. 1er exercice clos fin 2027.'),
    P('Assemblée générale ordinaire d\'approbation des comptes', 'Associés', 'legal', 'y', 'Au plus tard 30 juin (6 mois après clôture) ; statuts art. 22.'),
    P('Dépôt des états financiers au RCCM', 'Greffe', 'legal', 'y', 'Après l\'AGO ; délai à confirmer (AUSCGIE).'),
    P('Mise en paiement des dividendes éventuels', 'Associés / DGI (IRCM)', 'legal', 'y', 'Avant le 30 septembre (9 mois) ; AUSCGIE art. 146.'),
    P('Budget de l\'exercice suivant et révision des seuils de pouvoirs', 'Gérance / associés', 'legal', 'y', 'Décembre – pacte.')]}],
  collections: [{name: 'items', label: 'item', fields: [
    {k: 'due', l: 'due', t: 'date', list: true, cls: r => level(r) === 'bad' ? 'bad' : ''}, {k: 'title', l: 'title', req: true, list: true, wide: true},
    {k: 'kind', l: 'kind', t: 'select', opts: KIND, list: true}, {k: 'body', l: 'body', list: true}, {k: 'freq', l: 'freq', t: 'select', opts: FREQ, list: true},
    {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'resp', l: 'resp', list: true}, {k: 'amount', l: 'amount', t: 'money'},
    {k: 'status', l: 'status', t: 'select', opts: STATUS, list: true}, {k: 'doneDate', l: 'doneDate', t: 'date'},
    {k: 'left', l: 'left', list: true, calc: r => dl(r) ?? '', cls: r => level(r) === 'bad' ? 'bad' : level(r) === 'soon' ? 'bad' : ''},
    {k: 'ref', l: 'ref'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [{id: 'dash', l: 'tDash', title: 'tDashT', icon: '⏰', view: vDash}, {id: 'list', l: 'tList', title: 'tListT', icon: '☰', view: vList}],
  i18n: tri({
    appName: ['CAPROFIS Échéances', 'CAPROFIS Deadlines', 'CAPROFIS Scadenze'], tDash: ['À venir', 'Upcoming', 'In arrivo'], tDashT: ['Échéances à surveiller', 'Deadlines to watch', 'Scadenze da tenere d\'occhio'],
    tList: ['Toutes', 'All', 'Tutte'], tListT: ['Toutes les obligations', 'All obligations', 'Tutti gli obblighi'], kLate: ['en retard', 'overdue', 'scadute'], k7: ['dans 7 jours', 'within 7 days', 'entro 7 giorni'],
    k30: ['dans 30 jours', 'within 30 days', 'entro 30 giorni'], kNoDate: ['sans date', 'without date', 'senza data'], upcoming: ['Prochaines échéances', 'Next deadlines', 'Prossime scadenze'],
    noUp: ['Aucune échéance datée.', 'No dated deadlines.', 'Nessuna scadenza con data.'], noDateHelp: ['obligation(s) sans date : ouvrez l\'onglet « Toutes » et fixez la date.', 'obligation(s) without date: open "All" and set the date.', 'obbligo/hi senza data: apri «Tutte» e fissa la data.'],
    lateBy: ['en retard de', 'overdue by', 'in ritardo di'], inDays: ['dans', 'in', 'tra'], days: ['jours', 'days', 'giorni'], todayW: ['aujourd\'hui', 'today', 'oggi'],
    item: ['Échéance', 'Deadline', 'Scadenza'], due: ['Échéance', 'Due date', 'Scadenza'], title: ['Obligation', 'Obligation', 'Obbligo'], kind: ['Domaine', 'Area', 'Ambito'], body: ['Organisme', 'Body', 'Ente'],
    freq: ['Fréquence', 'Frequency', 'Frequenza'], project: ['Projet', 'Project', 'Progetto'], resp: ['Responsable', 'Person in charge', 'Responsabile'], amount: ['Montant prévu (FCFA)', 'Expected amount (FCFA)', 'Importo previsto (FCFA)'],
    status: ['Statut', 'Status', 'Stato'], doneDate: ['Fait le', 'Done on', 'Fatto il'], left: ['Jours restants', 'Days left', 'Giorni mancanti'], ref: ['Référence / source', 'Reference / source', 'Riferimento / fonte'], note: ['Note', 'Note', 'Note'],
    nextMade: ['Prochaine échéance créée :', 'Next deadline created:', 'Prossima scadenza creata:'], presetCal: ['Charger le calendrier des obligations CAPROFIS (13-ADM-13)', 'Load the CAPROFIS obligations calendar (13-ADM-13)', 'Carica il calendario degli obblighi CAPROFIS (13-ADM-13)']
  })
});
}
