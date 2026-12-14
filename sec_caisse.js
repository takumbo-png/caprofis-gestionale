/* CAPROFIS – Module Caisse & Banque (autonome) */
'use strict';
{
const CAT_IN = [opt('cap', 'Apport des associés / capital', 'Partners\' contribution / capital', 'Apporto soci / capitale'), opt('sub', 'Subvention', 'Grant', 'Sovvenzione'),
  opt('sale', 'Ventes / prestations', 'Sales / services', 'Vendite / prestazioni'), opt('trans', 'Recettes transport', 'Transport income', 'Incassi trasporto'),
  opt('loan', 'Emprunt reçu', 'Loan received', 'Prestito ricevuto'), opt('oin', 'Autre recette', 'Other income', 'Altra entrata')];
const CAT_OUT = [opt('setup', 'Constitution et formalités', 'Set-up and formalities', 'Costituzione e formalità'), opt('rent', 'Loyer', 'Rent', 'Affitto'),
  opt('sal', 'Salaires', 'Salaries', 'Salari'), opt('cnps', 'CNPS et charges sociales', 'CNPS and social charges', 'CNPS e contributi'),
  opt('tax', 'Impôts et taxes', 'Taxes', 'Imposte e tasse'), opt('fuel', 'Carburant', 'Fuel', 'Carburante'), opt('maint', 'Entretien véhicules', 'Vehicle maintenance', 'Manutenzione mezzi'),
  opt('equip', 'Équipements / investissements', 'Equipment / investment', 'Attrezzature / investimenti'), opt('goods', 'Achats de marchandises', 'Goods purchased', 'Acquisto merci'),
  opt('travel', 'Déplacements', 'Travel', 'Viaggi e trasferte'), opt('tel', 'Téléphone et internet', 'Phone and internet', 'Telefono e internet'),
  opt('bank', 'Frais bancaires', 'Bank charges', 'Spese bancarie'), opt('fees', 'Honoraires (comptable, juriste)', 'Professional fees', 'Consulenze (contabile, legale)'),
  opt('ins', 'Assurances', 'Insurance', 'Assicurazioni'), opt('office', 'Fournitures de bureau', 'Office supplies', 'Cancelleria'),
  opt('repay', 'Remboursement d\'emprunt', 'Loan repayment', 'Rimborso prestito'), opt('oout', 'Autre dépense', 'Other expense', 'Altra uscita')];
const XFER = opt('xfer', 'Virement interne entre comptes', 'Internal transfer', 'Giroconto');
const CATS = [...CAT_IN, ...CAT_OUT, XFER];
const ACC_T = [opt('cash', 'Caisse (espèces)', 'Cash', 'Cassa contanti'), opt('bank', 'Banque', 'Bank', 'Banca'), opt('momo', 'Mobile Money', 'Mobile Money', 'Mobile Money')];
const PAY = [opt('cash', 'Espèces', 'Cash', 'Contanti'), opt('chq', 'Chèque', 'Cheque', 'Assegno'), opt('vir', 'Virement', 'Transfer', 'Bonifico'), opt('momo', 'Mobile Money', 'Mobile Money', 'Mobile Money')];
const accOpts = () => App.data.accounts.map(a => ({v: a.id, l: a.name}));
const bal = a => (+a.opening || 0) + App.sum(App.data.moves.filter(m => m.acc === a.id), m => (+m.inA || 0) - (+m.outA || 0));
const s1 = () => +App.S('s1') || 0, s2 = () => +App.S('s2') || 0;
const sigRule = m => { const v = +m.outA || 0; if (!v || !s1() || m.cat === 'xfer') return ''; return v > s2() ? 'assoc' : v > s1() ? 'joint' : ''; };
const ym = d => (d || '').slice(0, 7);

function vDash() {
  const st = App.view.state; st.m ||= App.today().slice(0, 7);
  const mv = App.data.moves.filter(m => ym(m.date) === st.m && m.cat !== 'xfer');
  const tin = App.sum(mv, m => m.inA), tout = App.sum(mv, m => m.outA);
  const total = App.sum(App.data.accounts, bal);
  const byCat = {}; mv.forEach(m => { if (+m.outA) byCat[m.cat] = (byCat[m.cat] || 0) + (+m.outA); });
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1]); const max = top.length ? top[0][1] : 1;
  const flag = App.data.moves.filter(m => sigRule(m) && m.sign !== '1');
  const noProof = App.data.moves.filter(m => (+m.outA) && m.proof !== '1' && m.cat !== 'xfer');
  const byProj = {}; App.data.moves.filter(m => m.cat !== 'xfer' && (m.date || '').slice(0, 4) === st.m.slice(0, 4)).forEach(m => { const p = m.project || '—'; byProj[p] ||= [0, 0]; byProj[p][0] += +m.inA || 0; byProj[p][1] += +m.outA || 0; });
  const catL = v => App.tl((CATS.find(c => c.v === v) || {}).l) || v;
  return {html: `<div class="bar"><label for="dm" class="muted">${App.t('month')}</label><input id="dm" type="month" value="${st.m}" style="max-width:200px"></div>
    ${App.kpis([{v: App.money(total), l: 'totalBal', c: total < 0 ? 'bad' : 'a'}, {v: App.money(tin), l: 'inMonth'}, {v: App.money(tout), l: 'outMonth'}, {v: App.money(tin - tout), l: 'netMonth', c: tin - tout < 0 ? 'bad' : ''}])}
    <div class="box"><h3>${App.t('balances')}</h3>${App.data.accounts.length ? App.data.accounts.map(a => `<p class="lr"><span>${App.esc(a.name)}</span><b class="${bal(a) < 0 ? 'neg' : ''}">${App.money(bal(a))}</b></p>`).join('') : `<p class="empty">${App.t('noAcc')}</p><a class="btn pri" href="#caisse/accounts">${App.t('addAcc')}</a>`}</div>
    <div class="box"><h3>${App.t('spendCat')}</h3>${top.length ? top.map(([k, v]) => `<div class="hb"><span>${App.esc(catL(k))}</span><i style="width:${Math.max(2, v / max * 100)}%"></i><b>${App.money(v)}</b></div>`).join('') : `<p class="empty">${App.t('empty')}</p>`}</div>
    <div class="box"><h3>${App.t('byProject')} ${st.m.slice(0, 4)}</h3>${Object.keys(byProj).length ? `<table><thead><tr><th>${App.t('project')}</th><th>${App.t('inA')}</th><th>${App.t('outA')}</th><th>${App.t('net')}</th></tr></thead><tbody>${Object.entries(byProj).map(([p, [a, b]]) => `<tr><td>${App.esc(p)}</td><td class="n">${App.money(a)}</td><td class="n">${App.money(b)}</td><td class="n">${App.money(a - b)}</td></tr>`).join('')}</tbody></table>` : `<p class="empty">${App.t('empty')}</p>`}</div>
    <div class="box"><h3>${App.t('controls')}</h3><p>${flag.length ? `<span class="chip bad">${flag.length}</span> ${App.t('flagSig')}` : `<span class="chip ok">0</span> ${App.t('flagSig')}`}</p>
    <p>${noProof.length ? `<span class="chip bad">${noProof.length}</span>` : '<span class="chip ok">0</span>'} ${App.t('flagProof')}</p><p class="muted">${App.t('rulesHelp')}</p></div>`,
    bind(root) { root.querySelector('#dm').onchange = e => { if (e.target.value) { st.m = e.target.value; App.render(); } }; }};
}
const vMoves = () => App.listView('moves', {sort: 'date', dir: -1, filterBy: 'acc', newRec: () => ({date: App.today(), acc: (App.data.accounts[0] || {}).id}),
  rowClass: r => sigRule(r) && r.sign !== '1' ? 'late' : '',
  formOpts: {before: r => !(+r.inA) && !(+r.outA) ? App.t('needAmount') : (+r.inA && +r.outA) ? App.t('oneAmount') : null}});
const vAcc = () => App.listView('accounts', {sort: 'name'});
const vBudget = () => App.listView('budget', {sort: 'year', dir: -1, filterBy: 'project', newRec: () => ({year: +App.today().slice(0, 4)})});

App.register({
  icon: '💰', color: '#0d7680', title: {fr: 'Caisse et banque', en: 'Cash and bank', it: 'Cassa e banca'}, desc: {fr: 'Recettes, dépenses, soldes, budget', en: 'Income, spending, balances, budget', it: 'Entrate, uscite, saldi, budget'},
  id: 'caisse', code: 'CAI', version: '1.0 – 2026-12-14',
  settingsDefaults: {},
  settingsFields: [{k: 's1', l: 's1', t: 'money', help: 's1Help'}, {k: 's2', l: 's2', t: 'money', help: 's2Help'}],
  collections: [
    {name: 'moves', label: 'move', fields: [
      {k: 'date', l: 'date', t: 'date', req: true, list: true}, {k: 'num', l: 'voucher', list: true}, {k: 'acc', l: 'account', t: 'select', opts: accOpts, req: true, list: true},
      {k: 'cat', l: 'category', t: 'select', opts: CATS, req: true, list: true}, {k: 'desc', l: 'desc', req: true, list: true, wide: true},
      {k: 'inA', l: 'inA', t: 'money', list: true}, {k: 'outA', l: 'outA', t: 'money', list: true},
      {k: 'project', l: 'project', t: 'select', opts: PROJECTS, list: true}, {k: 'party', l: 'party'}, {k: 'pay', l: 'pay', t: 'select', opts: PAY},
      {k: 'by', l: 'by'}, {k: 'sign', l: 'sign', t: 'bool', help: 'signHelp'}, {k: 'proof', l: 'proof', t: 'bool'},
      {k: 'rule', l: 'rule', list: true, calc: r => sigRule(r) ? App.t(sigRule(r)) : '', cls: r => sigRule(r) && r.sign !== '1' ? 'bad' : ''},
      {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'accounts', label: 'accountL', fields: [
      {k: 'name', l: 'name', req: true, list: true}, {k: 'type', l: 'type', t: 'select', opts: ACC_T, req: true, list: true}, {k: 'number', l: 'accNum', list: true},
      {k: 'opening', l: 'opening', t: 'money', list: true}, {k: 'openDate', l: 'openDate', t: 'date'},
      {k: 'balance', l: 'balance', t: 'money', list: true, calc: bal}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'budget', label: 'budgetL', fields: [
      {k: 'year', l: 'year', t: 'num', req: true, list: true}, {k: 'project', l: 'project', t: 'select', opts: PROJECTS, list: true},
      {k: 'cat', l: 'category', t: 'select', opts: [...CAT_IN, ...CAT_OUT], req: true, list: true}, {k: 'planned', l: 'planned', t: 'money', req: true, list: true},
      {k: 'actual', l: 'actual', t: 'money', list: true, calc: r => App.sum(App.data.moves.filter(m => m.cat === r.cat && (m.date || '').startsWith(String(r.year)) && (!r.project || m.project === r.project)), m => CAT_IN.some(c => c.v === r.cat) ? m.inA : m.outA)},
      {k: 'gap', l: 'gap', t: 'money', list: true, calc: r => (+r.planned || 0) - App.sum(App.data.moves.filter(m => m.cat === r.cat && (m.date || '').startsWith(String(r.year)) && (!r.project || m.project === r.project)), m => CAT_IN.some(c => c.v === r.cat) ? m.inA : m.outA)},
      {k: 'note', l: 'note', t: 'textarea', wide: true}]}],
  tabs: [
    {id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', view: vDash},
    {id: 'moves', l: 'tMoves', title: 'tMovesT', icon: '⇅', view: vMoves},
    {id: 'accounts', l: 'tAcc', icon: '🏦', view: vAcc},
    {id: 'budget', l: 'tBud', title: 'tBudT', icon: '▤', view: vBudget}],
  i18n: tri({
    appName: ['CAPROFIS Caisse', 'CAPROFIS Cash book', 'CAPROFIS Cassa'],
    tDash: ['Synthèse', 'Overview', 'Riepilogo'], tDashT: ['Trésorerie', 'Cash position', 'Tesoreria'], tMoves: ['Mouvements', 'Entries', 'Movimenti'],
    tMovesT: ['Journal de caisse et de banque', 'Cash and bank journal', 'Prima nota cassa e banca'], tAcc: ['Comptes', 'Accounts', 'Conti'], tBud: ['Budget', 'Budget', 'Budget'], tBudT: ['Budget et réalisé', 'Budget vs actual', 'Budget e consuntivo'],
    month: ['Mois', 'Month', 'Mese'], totalBal: ['solde total', 'total balance', 'saldo totale'], inMonth: ['recettes du mois', 'income this month', 'entrate del mese'],
    outMonth: ['dépenses du mois', 'spending this month', 'uscite del mese'], netMonth: ['résultat du mois', 'net this month', 'saldo del mese'], balances: ['Soldes par compte', 'Balance by account', 'Saldi per conto'],
    noAcc: ['Aucun compte. Créez la caisse, la banque et le Mobile Money.', 'No accounts yet. Create cash, bank and Mobile Money.', 'Nessun conto. Crea cassa, banca e Mobile Money.'],
    addAcc: ['Créer les comptes', 'Create accounts', 'Crea i conti'], spendCat: ['Dépenses du mois par catégorie', 'Spending this month by category', 'Uscite del mese per categoria'],
    byProject: ['Par projet', 'By project', 'Per progetto'], net: ['Solde', 'Net', 'Saldo'], controls: ['Contrôles', 'Checks', 'Controlli'],
    flagSig: ['dépense(s) au-dessus du seuil sans signature conjointe ou accord des associés cochés', 'payment(s) above threshold without joint signature or partners\' approval ticked', 'uscita/e sopra soglia senza firma congiunta o approvazione soci spuntata'],
    flagProof: ['dépense(s) sans justificatif', 'payment(s) without receipt', 'uscita/e senza giustificativo'],
    rulesHelp: ['Seuils de la matrice des pouvoirs (07-GOV-02) : cogérant seul ≤ S1 ; signature conjointe ≤ S2 ; au-delà, autorisation des associés.', 'Thresholds from the powers matrix (07-GOV-02): one co-manager ≤ S1; joint signature ≤ S2; above, partners\' approval.', 'Soglie della matrice dei poteri (07-GOV-02): cogerente da solo ≤ S1; firma congiunta ≤ S2; oltre, autorizzazione dei soci.'],
    move: ['Mouvement', 'Entry', 'Movimento'], date: ['Date', 'Date', 'Data'], voucher: ['N° pièce', 'Voucher no.', 'N° documento'], account: ['Compte', 'Account', 'Conto'], category: ['Catégorie', 'Category', 'Categoria'],
    desc: ['Libellé', 'Description', 'Descrizione'], inA: ['Recette (FCFA)', 'In (FCFA)', 'Entrata (FCFA)'], outA: ['Dépense (FCFA)', 'Out (FCFA)', 'Uscita (FCFA)'], project: ['Projet', 'Project', 'Progetto'],
    party: ['Tiers (client, fournisseur)', 'Counterparty', 'Controparte'], pay: ['Mode de paiement', 'Payment method', 'Metodo di pagamento'], by: ['Saisi / payé par', 'Entered / paid by', 'Registrato / pagato da'],
    sign: ['Signature conjointe / accord obtenu', 'Joint signature / approval obtained', 'Firma congiunta / approvazione ottenuta'], signHelp: ['À cocher pour les montants au-dessus de S1.', 'Tick for amounts above S1.', 'Da spuntare per importi sopra S1.'],
    proof: ['Justificatif classé', 'Receipt filed', 'Giustificativo archiviato'], rule: ['Règle de signature', 'Signature rule', 'Regola di firma'],
    joint: ['Signature conjointe', 'Joint signature', 'Firma congiunta'], assoc: ['Accord des associés', 'Partners\' approval', 'Approvazione soci'], note: ['Note', 'Note', 'Note'],
    accountL: ['Compte', 'Account', 'Conto'], name: ['Nom', 'Name', 'Nome'], type: ['Type', 'Type', 'Tipo'], accNum: ['N° de compte', 'Account no.', 'N° conto'],
    opening: ['Solde d\'ouverture (FCFA)', 'Opening balance (FCFA)', 'Saldo iniziale (FCFA)'], openDate: ['Date d\'ouverture', 'Opening date', 'Data saldo iniziale'], balance: ['Solde actuel', 'Current balance', 'Saldo attuale'],
    budgetL: ['Ligne de budget', 'Budget line', 'Voce di budget'], year: ['Année', 'Year', 'Anno'], planned: ['Prévu (FCFA)', 'Planned (FCFA)', 'Previsto (FCFA)'], actual: ['Réalisé', 'Actual', 'Consuntivo'], gap: ['Écart (prévu − réalisé)', 'Variance (planned − actual)', 'Scarto (previsto − consuntivo)'],
    s1: ['Seuil S1 – cogérant seul (FCFA)', 'Threshold S1 – one co-manager (FCFA)', 'Soglia S1 – cogerente da solo (FCFA)'], s1Help: ['Selon la matrice des pouvoirs de la société.', 'From the company\'s powers matrix.', 'Secondo la matrice dei poteri della società.'],
    s2: ['Seuil S2 – signature conjointe (FCFA)', 'Threshold S2 – joint signature (FCFA)', 'Soglia S2 – firma congiunta (FCFA)'], s2Help: ['Au-delà : accord des associés.', 'Above: partners\' approval.', 'Oltre: approvazione dei soci.'],
    needAmount: ['Indiquez une recette ou une dépense.', 'Enter an income or a payment.', 'Indica un\'entrata o un\'uscita.'], oneAmount: ['Une seule colonne : recette OU dépense.', 'One column only: income OR payment.', 'Una sola colonna: entrata O uscita.'],
    presetAcc: ['Créer caisse, MUFID Baméka et Mobile Money', 'Create cash, MUFID Baméka and Mobile Money', 'Crea cassa, MUFID Baméka e Mobile Money']
  })
});
}
