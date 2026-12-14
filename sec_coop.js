/* CAPROFIS – I. Coopération, partenariats et financements (autonome) */
'use strict';
{
const PT = [opt('ngo', 'ONG / association', 'NGO / association', 'ONG / associazione'), opt('pub', 'Administration / collectivité', 'Public body / council', 'Ente pubblico / comune'), opt('don', 'Bailleur', 'Donor', 'Finanziatore'), opt('comp', 'Entreprise', 'Company', 'Impresa'),
  opt('res', 'Recherche / université', 'Research / university', 'Ricerca / università'), opt('po', 'Organisation de producteurs', 'Producer organisation', 'Organizzazione di produttori'), opt('other', 'Autre', 'Other', 'Altro')];
const CS = [opt('draft', 'En négociation', 'Negotiating', 'In trattativa'), opt('signed', 'Signée', 'Signed', 'Firmata'), opt('ended', 'Terminée', 'Ended', 'Conclusa')];
const GS = [opt('idea', 'Repéré', 'Spotted', 'Individuato'), opt('prep', 'En rédaction', 'Writing', 'In stesura'), opt('sub', 'Déposé', 'Submitted', 'Presentato'), opt('won', 'Accordé', 'Awarded', 'Concesso'), opt('lost', 'Refusé', 'Rejected', 'Respinto'), opt('closed', 'Clôturé', 'Closed', 'Chiuso')];
const OT = [opt('gic', 'GIC', 'CIG', 'GIC'), opt('coop', 'Société coopérative', 'Co-operative', 'Cooperativa'), opt('assoc', 'Association', 'Association', 'Associazione'), opt('group', 'Groupe informel', 'Informal group', 'Gruppo informale')];
const pOpts = () => App.data.partners.map(p => ({v: p.id, l: p.name}));
const pn = id => (App.get('partners', id) || {}).name || '';

App.section({
  group: 'act', icon: '🌍', color: '#2a6b4f', id: 'coop', code: 'COO', version: '1.0 – 2026-12-14', reg: false,
  title: {fr: 'I · Coopération & partenariats', en: 'I · Cooperation & partnerships', it: 'I · Cooperazione e partenariati'}, desc: {fr: 'Partenaires, conventions, subventions, organisations de producteurs', en: 'Partners, agreements, grants, producer organisations', it: 'Partner, convenzioni, contributi, organizzazioni di produttori'},
  dash: () => {
    const g = App.data.grants;
    const dl = g.filter(x => ['idea', 'prep'].includes(x.status) && x.deadline).map(x => ({d: x.deadline, t: `${App.t('submit')} – ${x.call || ''}`, s: `${pn(x.funder)} · ${App.money(x.asked)}`, coll: 'grants', id: x.id, c: App.daysLeft(x.deadline) < 0 ? 'bad' : App.daysLeft(x.deadline) <= 14 ? 'soon' : ''}));
    const rp = g.filter(x => x.status === 'won' && x.report).map(x => ({d: x.report, t: `${App.t('report')} – ${x.call || ''}`, s: pn(x.funder), coll: 'grants', id: x.id, c: App.daysLeft(x.report) < 0 ? 'bad' : App.daysLeft(x.report) <= 30 ? 'soon' : ''}));
    const ce = App.data.convs.filter(c => c.status === 'signed' && c.end && App.daysLeft(c.end) <= 60).map(c => ({d: c.end, t: `${c.title || ''}`, s: pn(c.partner), coll: 'convs', id: c.id, c: App.daysLeft(c.end) < 0 ? 'bad' : 'soon'}));
    const all = [...dl, ...rp, ...ce].sort((a, b) => a.d > b.d ? 1 : -1);
    const pipe = GS.filter(s => s.v !== 'closed').map(s => [App.tl(s.l), App.sum(g.filter(x => x.status === s.v), x => s.v === 'won' ? +x.granted || +x.asked : x.asked)]);
    return {k: [{v: App.data.partners.length, l: 'kPart'}, {v: App.data.convs.filter(c => c.status === 'signed').length, l: 'kConv'}, {v: App.money(App.sum(g.filter(x => ['prep', 'sub'].includes(x.status)), x => x.asked)), l: 'kPipe', c: 'a'}, {v: App.money(App.sum(g.filter(x => x.status === 'won'), x => x.granted)), l: 'kWon'}],
      html: App.box('dlT', App.upList(all, 'noDl')) + App.box('pipeT', App.bars(pipe, App.money)) +
        App.box('poT', `<p>${App.data.orgs.length} ${App.t('orgsN')} · ${App.num(App.sum(App.data.orgs, o => o.members), 0)} ${App.t('membersN')}</p>`)};
  },
  collections: [
    {name: 'partners', label: 'partner', tab: {l: 'tPa', title: 'tPaT', icon: '🤝', sort: 'name', filterBy: 'type'}, fields: [
      {k: 'name', l: 'name', req: true, list: true}, {k: 'type', l: 'pType', t: 'select', opts: PT, list: true}, {k: 'country', l: 'country', list: true}, {k: 'contact', l: 'contact', list: true},
      {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'email', l: 'email', t: 'email'}, {k: 'web', l: 'web'}, {k: 'interest', l: 'interest', t: 'textarea', wide: true}]},
    {name: 'convs', label: 'conv', tab: {l: 'tCv', title: 'tCvT', icon: '📜', sort: 'signed', dir: -1, filterBy: 'status', newRec: () => ({status: 'draft'})}, fields: [
      {k: 'partner', l: 'partner', t: 'select', opts: pOpts, req: true, list: true}, {k: 'title', l: 'title', req: true, list: true}, {k: 'signed', l: 'signedD', t: 'date', list: true}, {k: 'end', l: 'end', t: 'date', list: true},
      {k: 'status', l: 'status', t: 'select', opts: CS, list: true}, {k: 'value', l: 'value', t: 'money'}, {k: 'ours', l: 'ours', t: 'textarea', wide: true}, {k: 'theirs', l: 'theirs', t: 'textarea', wide: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'file', l: 'file', help: 'fileHelp'}]},
    {name: 'grants', label: 'grant', tab: {l: 'tGr', title: 'tGrT', icon: '💶', sort: 'deadline', filterBy: 'status', newRec: () => ({status: 'idea'})}, fields: [
      {k: 'funder', l: 'funder', t: 'select', opts: pOpts, list: true}, {k: 'call', l: 'call', req: true, list: true}, {k: 'deadline', l: 'deadline', t: 'date', list: true}, {k: 'asked', l: 'asked', t: 'money', list: true},
      {k: 'cofin', l: 'cofin', t: 'money'}, {k: 'status', l: 'status', t: 'select', opts: GS, list: true}, {k: 'decision', l: 'decision', t: 'date'}, {k: 'granted', l: 'granted', t: 'money', list: true},
      {k: 'report', l: 'reportD', t: 'date', list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS}, {k: 'link', l: 'link'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'orgs', label: 'org', tab: {l: 'tOr', title: 'tOrT', icon: '👨‍👩‍👧', sort: 'name', filterBy: 'village'}, fields: [
      {k: 'name', l: 'name', req: true, list: true}, {k: 'oType', l: 'oType', t: 'select', opts: OT, list: true}, {k: 'village', l: 'village', list: true}, {k: 'members', l: 'members', t: 'num', list: true}, {k: 'women', l: 'women', t: 'num'},
      {k: 'products', l: 'products', list: true}, {k: 'president', l: 'president'}, {k: 'phone', l: 'phone', t: 'tel', list: true}, {k: 'regNo', l: 'regNo'}, {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  L: {
    appName: ['CAPROFIS Coopération', 'CAPROFIS Cooperation', 'CAPROFIS Cooperazione'], tDashT: ['Coopération, partenariats et financements', 'Cooperation, partnerships and funding', 'Cooperazione, partenariati e finanziamenti'],
    tPa: ['Partenaires', 'Partners', 'Partner'], tPaT: ['Annuaire des partenaires', 'Partner directory', 'Rubrica dei partner'], tCv: ['Conventions', 'Agreements', 'Convenzioni'], tCvT: ['Conventions et accords', 'Agreements and MoUs', 'Convenzioni e accordi'],
    tGr: ['Subventions', 'Grants', 'Contributi'], tGrT: ['Appels et subventions', 'Calls and grants', 'Bandi e contributi'], tOr: ['Producteurs', 'Producers', 'Produttori'], tOrT: ['Organisations de producteurs', 'Producer organisations', 'Organizzazioni di produttori'],
    kPart: ['partenaires', 'partners', 'partner'], kConv: ['conventions signées', 'signed agreements', 'convenzioni firmate'], kPipe: ['demandes en cours', 'applications in progress', 'domande in corso'], kWon: ['subventions obtenues', 'grants awarded', 'contributi ottenuti'],
    dlT: ['Échéances (dépôts, rapports, fins de convention)', 'Deadlines (submissions, reports, agreement ends)', 'Scadenze (presentazioni, rendiconti, fine convenzioni)'], noDl: ['Aucune échéance.', 'No deadline.', 'Nessuna scadenza.'], submit: ['Dépôt', 'Submission', 'Presentazione'], report: ['Rapport', 'Report', 'Rendiconto'],
    pipeT: ['Montants par étape', 'Amounts by stage', 'Importi per fase'], poT: ['Organisations de producteurs', 'Producer organisations', 'Organizzazioni di produttori'], orgsN: ['organisations', 'organisations', 'organizzazioni'], membersN: ['membres', 'members', 'membri'],
    partner: ['Partenaire', 'Partner', 'Partner'], name: ['Nom', 'Name', 'Nome'], pType: ['Type', 'Type', 'Tipo'], country: ['Pays', 'Country', 'Paese'], contact: ['Contact', 'Contact', 'Referente'], phone: ['Téléphone', 'Phone', 'Telefono'], email: ['E-mail', 'E-mail', 'E-mail'], web: ['Site web', 'Website', 'Sito web'], interest: ['Domaines d\'intérêt', 'Areas of interest', 'Ambiti di interesse'],
    conv: ['Convention', 'Agreement', 'Convenzione'], title: ['Objet', 'Subject', 'Oggetto'], signedD: ['Signée le', 'Signed on', 'Firmata il'], end: ['Fin', 'End', 'Fine'], status: ['Statut', 'Status', 'Stato'], value: ['Montant (FCFA)', 'Amount (FCFA)', 'Importo (FCFA)'],
    ours: ['Nos engagements', 'Our commitments', 'Nostri impegni'], theirs: ['Leurs engagements', 'Their commitments', 'Loro impegni'], project: ['Projet', 'Project', 'Progetto'], file: ['Référence du document', 'Document reference', 'Riferimento documento'], fileHelp: ['N° de protocole ou dossier.', 'Protocol no. or folder.', 'N° di protocollo o cartella.'],
    grant: ['Subvention', 'Grant', 'Contributo'], funder: ['Bailleur', 'Funder', 'Finanziatore'], call: ['Appel / programme', 'Call / programme', 'Bando / programma'], deadline: ['Date limite de dépôt', 'Submission deadline', 'Scadenza presentazione'], asked: ['Montant demandé (FCFA)', 'Amount requested (FCFA)', 'Importo richiesto (FCFA)'],
    cofin: ['Cofinancement (FCFA)', 'Co-financing (FCFA)', 'Cofinanziamento (FCFA)'], decision: ['Date de décision', 'Decision date', 'Data decisione'], granted: ['Montant accordé (FCFA)', 'Amount awarded (FCFA)', 'Importo concesso (FCFA)'], reportD: ['Prochain rapport dû', 'Next report due', 'Prossimo rendiconto'], link: ['Lien', 'Link', 'Link'], note: ['Note', 'Note', 'Note'],
    org: ['Organisation', 'Organisation', 'Organizzazione'], oType: ['Forme', 'Form', 'Forma'], village: ['Village', 'Village', 'Villaggio'], members: ['Membres', 'Members', 'Membri'], women: ['dont femmes', 'of which women', 'di cui donne'], products: ['Produits', 'Products', 'Prodotti'], president: ['Président(e)', 'Chair', 'Presidente'], regNo: ['N° d\'enregistrement', 'Registration no.', 'N° di registrazione']
  }
});
}
