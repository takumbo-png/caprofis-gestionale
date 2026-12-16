/* CAPROFIS – moteur commun des modules (copié dans chaque app : chaque module reste autonome)
   Données sur l'appareil (IndexedDB), sauvegarde/restauration JSON, export CSV, trilingue FR/EN/IT. */
'use strict';
const CORE_I18N = {
  fr: {copied:'Texte copié',item:'Désignation',qty:'Qté',price:'Prix unitaire (FCFA)',addLine:'Ajouter une ligne',presets:'Données de départ',presetsHelp:'Listes préparées à partir du dossier CAPROFIS. Chargement manuel ; les doublons sont ignorés.',save:'Enregistrer',cancel:'Annuler',del:'Supprimer',edit:'Modifier',add:'Ajouter',search:'Rechercher…',
    confirmDel:'Supprimer cet élément ?',deleted:'Élément supprimé',undo:'Annuler',saved:'Enregistré',yes:'Oui',no:'Non',
    settings:'Réglages',language:'Langue',company:'Société',backup:'Sauvegarde',exportJson:'Exporter la sauvegarde (.json)',
    importJson:'Restaurer une sauvegarde',importDone:'Sauvegarde restaurée',importBad:'Fichier non valide',
    exportCsv:'Exporter en CSV (Excel)',shareBackup:'Envoyer la sauvegarde (WhatsApp, e-mail…)',
    lastBackup:'Dernière sauvegarde',never:'jamais',backupWarn:'Les données restent sur ce téléphone. Faites une sauvegarde chaque semaine.',
    mgrPin:'Code gérant (protège les onglets de gestion)',mgrPinHelp:'Laisser vide pour ne rien protéger. Ce n\'est pas une sécurité forte.',
    enterPin:'Code gérant',wrongPin:'Code erroné',unlock:'Déverrouiller',lock:'Verrouiller',
    install:'Installer l\'application',installHelp:'Android : menu ⋮ → « Installer l\'application ». iPhone : bouton Partager → « Sur l\'écran d\'accueil ».',
    empty:'Aucun élément pour le moment.',required:'Champ obligatoire',offline:'Hors ligne : tout fonctionne quand même.',
    standalone:'Ce module fonctionne seul, sans les autres.',rows:'éléments',all:'Tous',close:'Fermer',version:'Version',
    wipe:'Effacer toutes les données de ce module',wipeConfirm:'Tout effacer ? Faites d\'abord une sauvegarde.',wiped:'Données effacées'},
  en: {copied:'Text copied',item:'Item',qty:'Qty',price:'Unit price (FCFA)',addLine:'Add a line',presets:'Starter data',presetsHelp:'Lists prepared from the CAPROFIS file. Loaded only on request; duplicates are skipped.',save:'Save',cancel:'Cancel',del:'Delete',edit:'Edit',add:'Add',search:'Search…',
    confirmDel:'Delete this item?',deleted:'Item deleted',undo:'Undo',saved:'Saved',yes:'Yes',no:'No',
    settings:'Settings',language:'Language',company:'Company',backup:'Backup',exportJson:'Export backup (.json)',
    importJson:'Restore a backup',importDone:'Backup restored',importBad:'Invalid file',
    exportCsv:'Export to CSV (Excel)',shareBackup:'Send backup (WhatsApp, e-mail…)',
    lastBackup:'Last backup',never:'never',backupWarn:'Data stays on this phone. Make a backup every week.',
    mgrPin:'Manager code (protects management tabs)',mgrPinHelp:'Leave empty to protect nothing. This is not strong security.',
    enterPin:'Manager code',wrongPin:'Wrong code',unlock:'Unlock',lock:'Lock',
    install:'Install the app',installHelp:'Android: menu ⋮ → "Install app". iPhone: Share button → "Add to Home Screen".',
    empty:'Nothing here yet.',required:'Required field',offline:'Offline: everything still works.',
    standalone:'This module works on its own, without the others.',rows:'items',all:'All',close:'Close',version:'Version',
    wipe:'Erase all data of this module',wipeConfirm:'Erase everything? Make a backup first.',wiped:'Data erased'},
  it: {copied:'Testo copiato',item:'Descrizione',qty:'Q.tà',price:'Prezzo unitario (FCFA)',addLine:'Aggiungi riga',presets:'Dati iniziali',presetsHelp:'Elenchi preparati dal fascicolo CAPROFIS. Caricamento manuale; i doppioni vengono ignorati.',save:'Salva',cancel:'Annulla',del:'Elimina',edit:'Modifica',add:'Aggiungi',search:'Cerca…',
    confirmDel:'Eliminare questo elemento?',deleted:'Elemento eliminato',undo:'Annulla',saved:'Salvato',yes:'Sì',no:'No',
    settings:'Impostazioni',language:'Lingua',company:'Società',backup:'Backup',exportJson:'Esporta backup (.json)',
    importJson:'Ripristina un backup',importDone:'Backup ripristinato',importBad:'File non valido',
    exportCsv:'Esporta in CSV (Excel)',shareBackup:'Invia backup (WhatsApp, e-mail…)',
    lastBackup:'Ultimo backup',never:'mai',backupWarn:'I dati restano su questo telefono. Fate un backup ogni settimana.',
    mgrPin:'Codice gestore (protegge le schede di gestione)',mgrPinHelp:'Lasciare vuoto per non proteggere nulla. Non è una sicurezza forte.',
    enterPin:'Codice gestore',wrongPin:'Codice errato',unlock:'Sblocca',lock:'Blocca',
    install:'Installa l\'app',installHelp:'Android: menu ⋮ → «Installa app». iPhone: tasto Condividi → «Aggiungi alla schermata Home».',
    empty:'Ancora nessun elemento.',required:'Campo obbligatorio',offline:'Offline: funziona tutto lo stesso.',
    standalone:'Questo modulo funziona da solo, senza gli altri.',rows:'elementi',all:'Tutti',close:'Chiudi',version:'Versione',
    wipe:'Cancella tutti i dati di questo modulo',wipeConfirm:'Cancellare tutto? Fate prima un backup.',wiped:'Dati cancellati'}
};

/* {clé:[fr,en,it]} → {fr:{},en:{},it:{}} */
function tri(o) { const r = {fr: {}, en: {}, it: {}}; for (const [k, v] of Object.entries(o)) { r.fr[k] = v[0]; r.en[k] = v[1] ?? v[0]; r.it[k] = v[2] ?? v[0]; } return r; }
const opt = (v, fr, en, it) => ({v, l: {fr, en: en ?? fr, it: it ?? fr}});
// nom complet de la société (statuts, art. Dénomination) – reste en français dans toutes les langues
const CO_FULL = 'Compagnie Agroalimentaire de Production, de Formation, d’Import-Export et de Services';
const PROJECTS = [{v: 'CAP-GEN', l: 'CAP-GEN – CAPROFIS'}, {v: 'CAP-TRI', l: 'CAP-TRI – Tricycle'}, {v: 'CAP-PAN', l: 'CAP-PAN – PolyAgriNova'}];
const STATUS = [opt('todo', 'À faire', 'To do', 'Da fare'), opt('doing', 'En cours', 'In progress', 'In corso'), opt('wait', 'En attente', 'On hold', 'In attesa'), opt('done', 'Fait', 'Done', 'Fatto'), opt('cancel', 'Annulé', 'Cancelled', 'Annullato')];
const SHELL_I18N = tri({
  instT: ['Installer l\'application sur ce téléphone', 'Install the app on this phone', 'Installa l\'app su questo telefono'],
  instBtn: ['📲 Installer l\'application', '📲 Install the app', '📲 Installa l\'app'],
  instIos: ['Sur iPhone : ouvrez cette page dans Safari, touchez Partager (carré avec flèche) puis « Sur l\'écran d\'accueil ».', 'On iPhone: open this page in Safari, tap Share (square with arrow), then “Add to Home Screen”.', 'Su iPhone: apri questa pagina in Safari, tocca Condividi (quadrato con freccia) e poi «Aggiungi alla schermata Home».'],
  instMan: ['Sur Android : ouvrez cette page dans Chrome, touchez le menu ⋮ en haut à droite puis « Installer l\'application » ou « Ajouter à l\'écran d\'accueil ».', 'On Android: open this page in Chrome, tap the ⋮ menu at the top right, then “Install app” or “Add to Home screen”.', 'Su Android: apri questa pagina in Chrome, tocca il menu ⋮ in alto a destra e poi «Installa app» o «Aggiungi a schermata Home».'],
  shellName: ['CAPROFIS Gestion', 'CAPROFIS Manager', 'CAPROFIS Gestionale'], homeT: ['Gestionnaire CAPROFIS', 'CAPROFIS manager', 'Gestionale CAPROFIS'],
  homeSub: ['Choisissez une section. Chaque section garde ses propres données et fonctionne seule.', 'Pick a section. Each section keeps its own data and works on its own.', 'Scegli una sezione. Ogni sezione ha i propri dati e funziona da sola.'],
  gSettings: ['Réglages généraux', 'General settings', 'Impostazioni generali'], gSettingsD: ['Langue, sections, code, sauvegarde', 'Language, sections, code, backup', 'Lingua, sezioni, codice, backup'],
  sections: ['Sections affichées', 'Sections shown', 'Sezioni visibili'], sectionsHelp: ['Décochez une section pour la masquer : ses données restent intactes. 🔒 = protéger toute la section par le code gérant.', 'Untick a section to hide it: its data stays intact. 🔒 = protect the whole section with the manager code.', 'Togli la spunta per nascondere una sezione: i dati restano. 🔒 = proteggere tutta la sezione col codice gestore.'],
  lockSection: ['protéger', 'protect', 'proteggi'], backupAll: ['Sauvegarde complète (toutes les sections)', 'Full backup (all sections)', 'Backup completo (tutte le sezioni)'],
  restoreAllQ: ['Remplacer les données de toutes les sections par cette sauvegarde ?', 'Replace the data of all sections with this backup?', 'Sostituire i dati di tutte le sezioni con questo backup?'],
  firstUse: ['Première utilisation : pour charger les données de départ CAPROFIS (comptes, échéances, registre des documents, feuille de route, contacts), ouvrez Réglages généraux → « Restaurer une sauvegarde » et choisissez le fichier CAPROFIS_dati_iniziali.json.', 'First use: to load the CAPROFIS starter data (accounts, deadlines, document register, roadmap, contacts), open General settings → "Restore a backup" and pick the file CAPROFIS_dati_iniziali.json.', 'Primo utilizzo: per caricare i dati iniziali CAPROFIS (conti, scadenze, registro documenti, tabella di marcia, contatti), apri Impostazioni generali → «Ripristina un backup» e scegli il file CAPROFIS_dati_iniziali.json.'],
  grpAct: ['Activités de la société (objet social)', 'Company activities (corporate purpose)', 'Attività della società (oggetto sociale)'], grpMgmt: ['Gestion et administration', 'Management and administration', 'Gestione e amministrazione'],
  noModSet: ['Pas de réglage particulier pour cette section.', 'No specific settings for this section.', 'Nessuna impostazione specifica per questa sezione.']
});
const App = {
  mods: [], mod: null, g: {}, lang: 'fr', settings: {}, data: {}, unlocked: false, view: null, _undo: null, _dbs: {},
  register(def) { App.mods.push(def); },

  /* ---------- i18n ---------- */
  t(k) { const L = App.lang, m = App.mod ? App.mod.i18n : {}; return (m[L] && m[L][k]) ?? (SHELL_I18N[L] && SHELL_I18N[L][k]) ?? CORE_I18N[L][k] ?? (m.fr && m.fr[k]) ?? CORE_I18N.fr[k] ?? k; },
  tl(o) { return o == null ? '' : typeof o === 'string' ? o : (o[App.lang] ?? o.fr ?? ''); },

  /* ---------- stockage IndexedDB ---------- */
  _db: null,
  open(id) {
    if (App._dbs[id]) { App._db = App._dbs[id]; return Promise.resolve(); }
    return new Promise((res, rej) => {
      const r = indexedDB.open('caprofis_' + id, 1);
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); };
      r.onsuccess = () => { App._db = App._dbs[id] = r.result; res(); };
      r.onerror = () => rej(r.error);
    });
  },
  _tx(mode, fn) {
    return new Promise((res, rej) => {
      const tx = App._db.transaction('kv', mode); const st = tx.objectStore('kv'); let out;
      const p = fn(st); if (p) p.onsuccess = () => { out = p.result; };
      tx.oncomplete = () => res(out); tx.onerror = () => rej(tx.error);
    });
  },
  async load() {
    const keys = ['settings', ...App.mod.collections.map(c => c.name)];
    for (const k of keys) {
      let v = null;
      try { v = await App._tx('readonly', st => st.get(k)); } catch (e) { v = null; }
      if (k === 'settings') App.settings = v || {}; else App.data[k] = Array.isArray(v) ? v : [];
    }
  },
  async persist(name) {
    const v = name === 'settings' ? App.settings : App.data[name];
    await App._tx('readwrite', st => st.put(JSON.parse(JSON.stringify(v)), name));
  },
  uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); },
  async upsert(coll, rec) {
    const arr = App.data[coll]; rec._u = Date.now();
    if (!rec.id || rec._pend) { delete rec._pend; rec.id = rec.id || App.uid(); rec._c = rec._u; arr.push(rec); }
    else { const i = arr.findIndex(x => x.id === rec.id); if (i >= 0) arr[i] = rec; else arr.push(rec); }
    await App.persist(coll); return rec;
  },
  async remove(coll, id) {
    const arr = App.data[coll]; const i = arr.findIndex(x => x.id === id); if (i < 0) return;
    const [old] = arr.splice(i, 1); await App.persist(coll);
    App.toast(App.t('deleted'), App.t('undo'), async () => { arr.push(old); await App.persist(coll); App.render(); });
  },
  get(coll, id) { return (App.data[coll] || []).find(x => x.id === id); },
  async setSetting(k, v) { App.settings[k] = v; await App.persist('settings'); },
  /* nom complet entre parenthèses, seulement si la société s'appelle toujours CAPROFIS */
  coFull() { const c = App.g.company || 'CAPROFIS SARL'; return /^CAPROFIS\b/i.test(c) && !/Compagnie/i.test(c) ? CO_FULL : ''; },
  coHtml(tag) { const c = App.esc(App.g.company || 'CAPROFIS SARL'), f = App.coFull(); return `<${tag || 'b'}>${c}</${tag || 'b'}>` + (f ? ` <span class="cofull">(${App.esc(f)})</span>` : ''); },
  S(k) { if (k === 'company') return App.g.company || 'CAPROFIS SARL'; const d = (App.mod.settingsDefaults || {})[k]; return App.settings[k] ?? d; },
  async saveG() { const keep = App._db; await App.open('global'); await App._tx('readwrite', st => st.put(JSON.parse(JSON.stringify(App.g)), 'g')); App._db = keep; },
  /* lecture d'un autre module sans le quitter (sauvegarde complète) */
  async readMod(def) { const keep = App._db; await App.open(def.id); const out = {settings: {}, data: {}};
    for (const k of ['settings', ...def.collections.map(c => c.name)]) { let v = null; try { v = await App._tx('readonly', st => st.get(k)); } catch (e) {} if (k === 'settings') out.settings = v || {}; else out.data[k] = Array.isArray(v) ? v : []; }
    App._db = keep; return out; },
  async writeMod(def, o) { const keep = App._db; await App.open(def.id);
    for (const c of def.collections) await App._tx('readwrite', st => st.put(Array.isArray(o.data[c.name]) ? o.data[c.name] : [], c.name));
    await App._tx('readwrite', st => st.put(o.settings || {}, 'settings')); App._db = keep; },

  /* ---------- outils ---------- */
  esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
  pad(n) { return String(n).padStart(2, '0'); },
  today() { const d = new Date(); return `${d.getFullYear()}-${App.pad(d.getMonth() + 1)}-${App.pad(d.getDate())}`; },
  dkey(ts) { const d = new Date(ts); return `${d.getFullYear()}-${App.pad(d.getMonth() + 1)}-${App.pad(d.getDate())}`; },
  hm(ts) { const d = new Date(ts); return `${App.pad(d.getHours())}:${App.pad(d.getMinutes())}`; },
  pdate(s) { if (!s) return null; const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); },
  fdate(s) { if (!s) return ''; const [y, m, d] = s.split('-'); return `${d}/${m}/${y}`; },
  money(n) { if (n === '' || n == null || isNaN(n)) return ''; return Math.round(+n).toLocaleString('fr-FR').replace(/ | /g, ' ') + ' F'; },
  num(n, d = 2) { if (n === '' || n == null || isNaN(n)) return ''; return (+n).toLocaleString(App.lang === 'en' ? 'en-GB' : App.lang + '-' + App.lang.toUpperCase(), {maximumFractionDigits: d}); },
  daysLeft(s) { const d = App.pdate(s); if (!d) return null; const t = App.pdate(App.today()); return Math.round((d - t) / 864e5); },
  $(sel, root = document) { return root.querySelector(sel); },

  toast(msg, actLabel, act) {
    const t = App.$('#toast'); t.innerHTML = `<span>${App.esc(msg)}</span>` + (act ? `<button type="button">${App.esc(actLabel)}</button>` : '');
    t.hidden = false; clearTimeout(App._tt);
    if (act) t.querySelector('button').onclick = () => { t.hidden = true; act(); };
    App._tt = setTimeout(() => { t.hidden = true; }, act ? 7000 : 2500);
  },
  modal(html, onReady) {
    const m = App.$('#modal'); m.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false;
    m.onclick = e => { if (e.target === m) App.closeModal(); };
    if (onReady) onReady(m.firstElementChild);
    const f = m.querySelector('input,select,textarea,button'); if (f) f.focus();
  },
  closeModal() { const m = App.$('#modal'); m.hidden = true; m.innerHTML = ''; if (App._onClose) { const f = App._onClose; App._onClose = null; f(); } },
  ask(msg) {
    return new Promise(res => {
      App.modal(`<p class="q">${App.esc(msg)}</p><div class="row end"><button class="ghost" data-a="0">${App.t('cancel')}</button><button class="danger" data-a="1">${App.t('yes')}</button></div>`,
        s => s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { App.closeModal(); res(b.dataset.a === '1'); }));
    });
  },

  /* ---------- formulaires génériques ---------- */
  fieldInput(f, v) {
    const id = 'f_' + f.k, req = f.req ? ' required' : '', val = App.esc(v ?? (typeof f.def === 'function' ? f.def() : f.def ?? ''));
    const lab = `<label for="${id}">${App.esc(App.t(f.l || f.k))}${f.req ? ' *' : ''}</label>`;
    let inp;
    if (f.t === 'select') {
      const opts = (typeof f.opts === 'function' ? f.opts() : f.opts) || [];
      inp = `<select id="${id}" name="${f.k}"${req}><option value=""></option>${opts.map(o => { const ov = typeof o === 'object' ? o.v : o; const ol = typeof o === 'object' ? App.tl(o.l) : o; return `<option value="${App.esc(ov)}"${String(ov) === String(v ?? f.def ?? '') ? ' selected' : ''}>${App.esc(ol)}</option>`; }).join('')}</select>`;
    } else if (f.t === 'textarea') inp = `<textarea id="${id}" name="${f.k}" rows="3"${req}>${val}</textarea>`;
    else if (f.t === 'bool') inp = `<select id="${id}" name="${f.k}"><option value="">—</option><option value="1"${v === '1' ? ' selected' : ''}>${App.t('yes')}</option><option value="0"${v === '0' ? ' selected' : ''}>${App.t('no')}</option></select>`;
    else {
      const type = {date: 'date', time: 'time', num: 'number', money: 'number', tel: 'tel', email: 'email', pin: 'password'}[f.t] || 'text';
      const extra = f.t === 'money' || f.t === 'num' ? ' inputmode="decimal" step="any"' : f.t === 'pin' ? ' inputmode="numeric" maxlength="6" autocomplete="off"' : '';
      inp = `<input id="${id}" name="${f.k}" type="${type}" value="${val}"${extra}${req}>`;
    }
    return `<div class="fld${f.wide ? ' wide' : ''}">${lab}${inp}${f.help ? `<small>${App.esc(App.t(f.help))}</small>` : ''}</div>`;
  },
  form(coll, rec, opts = {}) {
    const c = App.mod.collections.find(x => x.name === coll); rec = rec ? {...rec} : {};
    const fields = c.fields.filter(f => !f.calc);
    App.modal(`<form class="frm"><h2>${App.esc(App.t(rec.id ? 'edit' : 'add'))} – ${App.esc(App.t(c.label))}</h2>
      <div class="grid">${fields.map(f => App.fieldInput(f, rec[f.k])).join('')}</div>${App.Files ? App.Files.formSlot() : ''}
      <div class="row end">${rec.id ? `<button type="button" class="danger left" data-del>${App.t('del')}</button>` : ''}
      <button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
      const fm = s.querySelector('form'), att = App.Files ? App.Files.formBind(s, coll, rec) : null;
      s.querySelector('[data-x]').onclick = App.closeModal;
      const d = s.querySelector('[data-del]');
      if (d) d.onclick = async () => { if (await App.ask(App.t('confirmDel'))) { await App.remove(coll, rec.id); App.render(); } };
      fm.onsubmit = async e => {
        e.preventDefault();
        for (const f of fields) {
          const el = fm.elements[f.k]; let v = el.value.trim();
          if ((f.t === 'money' || f.t === 'num') && v !== '') v = +v;
          rec[f.k] = v;
        }
        if (opts.before) { const err = opts.before(rec); if (err) { App.toast(err); return; } }
        if (att) att.saved = true; await App.upsert(coll, rec); App.closeModal(); App.toast(App.t('saved')); App.render();
      };
    });
  },
  cell(f, r) {
    const v = f.calc ? f.calc(r) : r[f.k];
    if (f.t === 'date') return App.fdate(v);
    if (f.t === 'money') return App.money(v);
    if (f.t === 'select') { const opts = (typeof f.opts === 'function' ? f.opts() : f.opts) || []; const o = opts.find(o => typeof o === 'object' && String(o.v) === String(v)); return o ? App.tl(o.l) : (v ?? ''); }
    if (f.t === 'bool') return v === '1' ? App.t('yes') : v === '0' ? App.t('no') : '';
    if (f.t === 'pin') return v ? '••••' : '';
    return v ?? '';
  },
  /* Liste générique : recherche, tri, filtre, ajout, export CSV */
  listView(coll, opts = {}) {
    const c = App.mod.collections.find(x => x.name === coll);
    const st = App.view.state[coll] ||= {q: '', sort: opts.sort || null, dir: opts.dir || 1, filter: ''};
    const cols = c.fields.filter(f => f.list);
    let rows = (App.data[coll] || []).slice();
    if (opts.where) rows = rows.filter(opts.where);
    const ff = c.fields.find(f => f.k === opts.filterBy);
    if (ff && st.filter) rows = rows.filter(r => String(r[ff.k]) === st.filter);
    if (st.q) { const q = st.q.toLowerCase(); rows = rows.filter(r => c.fields.some(f => String(App.cell(f, r)).toLowerCase().includes(q))); }
    if (st.sort) { const f = c.fields.find(x => x.k === st.sort); rows.sort((a, b) => { const va = f && f.calc ? f.calc(a) : a[st.sort], vb = f && f.calc ? f.calc(b) : b[st.sort]; return (va > vb ? 1 : va < vb ? -1 : 0) * st.dir; }); }
    const fopts = ff ? ((typeof ff.opts === 'function' ? ff.opts() : ff.opts) || []) : [];
    const html = `<div class="bar">
      <input type="search" class="q" placeholder="${App.t('search')}" value="${App.esc(st.q)}" aria-label="${App.t('search')}">
      ${ff ? `<select class="flt" aria-label="${App.esc(App.t(ff.l || ff.k))}"><option value="">${App.t('all')}</option>${fopts.map(o => { const ov = typeof o === 'object' ? o.v : o; return `<option value="${App.esc(ov)}"${st.filter === String(ov) ? ' selected' : ''}>${App.esc(typeof o === 'object' ? App.tl(o.l) : o)}</option>`; }).join('')}</select>` : ''}
      ${opts.noAdd ? '' : `<button class="pri add">+ ${App.t('add')}</button>`}
      <button class="ghost csv" title="${App.t('exportCsv')}">CSV</button></div>
      ${opts.top || ''}
      <p class="count">${rows.length} ${App.t('rows')}</p>
      ${rows.length ? `<div class="scroll"><table class="stack"><thead><tr>${cols.map(f => `<th data-s="${f.k}" tabindex="0">${App.esc(App.t(f.l || f.k))}${st.sort === f.k ? (st.dir > 0 ? ' ▲' : ' ▼') : ''}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr data-id="${App.esc(r.id)}" tabindex="0" class="${opts.rowClass ? opts.rowClass(r) : ''}">${cols.map(f => `<td data-l="${App.esc(App.t(f.l || f.k))}" class="${f.t === 'money' || f.t === 'num' ? 'n' : ''} ${f.cls ? f.cls(r) : ''}">${App.esc(App.cell(f, r))}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p class="empty">${App.t('empty')}</p>`}`;
    return {html, bind(root) {
      const q = root.querySelector('.q'); q.oninput = () => { st.q = q.value; App.render(true); };
      const fl = root.querySelector('.flt'); if (fl) fl.onchange = () => { st.filter = fl.value; App.render(); };
      const a = root.querySelector('.add'); if (a) a.onclick = () => App.form(coll, opts.newRec ? opts.newRec() : null, opts.formOpts);
      root.querySelector('.csv').onclick = () => App.csv(coll, rows);
      root.querySelectorAll('th[data-s]').forEach(th => th.onclick = () => { st.dir = st.sort === th.dataset.s ? -st.dir : 1; st.sort = th.dataset.s; App.render(); });
      root.querySelectorAll('tr[data-id]').forEach(tr => { const open = () => App.form(coll, App.get(coll, tr.dataset.id), opts.formOpts); tr.onclick = open; tr.onkeydown = e => { if (e.key === 'Enter') open(); }; });
    }};
  },

  /* section d'activité : synthèse + un onglet liste par registre */
  section(def) {
    const tabs = [];
    if (def.dash) tabs.push({id: 'dash', l: 'tDash', title: 'tDashT', icon: '◔', admin: !!def.admin, view: () => { const d = def.dash(); return {html: App.kpis(d.k || []) + (d.html || '') + (def.reg ? `<p class="muted" style="margin-top:16px">${App.t('regNote')}</p>` : ''), bind: root => { root.querySelectorAll('[data-oc]').forEach(x => { const o = () => App.form(x.dataset.oc, App.get(x.dataset.oc, x.dataset.id), (def.formOpts || {})[x.dataset.oc]); x.onclick = o; x.onkeydown = e => { if (e.key === 'Enter') o(); }; }); d.bind && d.bind(root); }}; }});
    for (const c of def.collections) if (c.tab) tabs.push({id: c.name, l: c.tab.l, title: c.tab.title, icon: c.tab.icon, admin: !!(def.admin || c.tab.admin), view: c.tab.view || (() => App.listView(c.name, {...c.tab, formOpts: (def.formOpts || {})[c.name]}))});
    def.tabs = [...tabs, ...(def.extraTabs || [])];
    def.i18n = tri({tDash: ['Synthèse', 'Overview', 'Riepilogo'], regNote: ['Activité soumise le cas échéant à autorisation : vérifier la matrice des autorisations (11-AUT-02) avant de démarrer.', 'This activity may need a permit: check the permits matrix (11-AUT-02) before starting.', 'Attività eventualmente soggetta ad autorizzazione: verificare la matrice delle autorizzazioni (11-AUT-02) prima di iniziare.'], ...def.L});
    App.register(def);
  },
  /* liste d'éléments datés cliquables : [{d, t, s, c, coll, id}] */
  upList(items, emptyKey) { return items.length ? `<div class="up">${items.map(i => `<div class="it ${i.c || ''}" data-oc="${App.esc(i.coll)}" data-id="${App.esc(i.id)}" role="button" tabindex="0"><span class="d">${i.d ? App.fdate(i.d) : '—'}</span><b>${App.esc(i.t)}</b><small>${App.esc(i.s || '')}</small></div>`).join('')}</div>` : `<p class="muted">${App.t(emptyKey || 'empty')}</p>`; },
  box(titleKey, inner) { return `<div class="box"><h3>${App.esc(App.t(titleKey))}</h3>${inner}</div>`; },
  bars(pairs, fmt) { const mx = Math.max(1, ...pairs.map(p => p[1])); return pairs.length ? pairs.map(([k, v]) => `<div class="hb"><span>${App.esc(k)}</span><i style="width:${Math.max(2, v / mx * 100)}%"></i><b>${App.esc(fmt ? fmt(v) : App.num(v))}</b></div>`).join('') : `<p class="muted">${App.t('empty')}</p>`; },
  inYear(d, y) { return (d || '').startsWith(y || App.today().slice(0, 4)); },
  lbl(opts, v) { return App.tl((opts.find(o => o.v === v) || {}).l) || v || ''; },
  addDays(s, n) { const d = App.pdate(s); if (!d) return ''; d.setDate(d.getDate() + (+n || 0)); return `${d.getFullYear()}-${App.pad(d.getMonth() + 1)}-${App.pad(d.getDate())}`; },

  /* éditeur de lignes (désignation, quantité, prix) */
  linesHtml(lines, names) {
    const one = l => `<div class="ln"><div class="fld d"><label>${App.t('item')}</label><input list="pl" data-f="desc" value="${App.esc(l.desc)}"></div>
      <div class="fld"><label>${App.t('qty')}</label><input type="number" step="any" inputmode="decimal" data-f="qty" value="${App.esc(l.qty)}"></div>
      <div class="fld"><label>${App.t('price')}</label><input type="number" step="any" inputmode="decimal" data-f="price" value="${App.esc(l.price)}"></div><button type="button" class="ghost" data-rm aria-label="${App.t('del')}">✕</button></div>`;
    return {html: `<datalist id="pl">${names.map(n => `<option value="${App.esc(n)}">`).join('')}</datalist><div class="lines">${lines.map(one).join('')}</div><button type="button" class="ghost" data-addl style="margin-top:8px">+ ${App.t('addLine')}</button>`, one};
  },
  linesBind(s, one, priceOf, upd) {
    const box = s.querySelector('.lines');
    box.oninput = e => { const f = e.target; if (f.dataset.f === 'desc') { const pr = f.closest('.ln').querySelector('[data-f=price]'); const v = priceOf(f.value); if (v != null && !pr.value) pr.value = v; } upd(); };
    box.onclick = e => { if (e.target.closest('[data-rm]')) { e.target.closest('.ln').remove(); upd(); } };
    s.querySelector('[data-addl]').onclick = () => { box.insertAdjacentHTML('beforeend', one({desc: '', qty: 1, price: ''})); box.lastElementChild.querySelector('input').focus(); };
    return () => [...box.querySelectorAll('.ln')].map(r => ({desc: r.querySelector('[data-f=desc]').value.trim(), qty: +r.querySelector('[data-f=qty]').value || 0, price: +r.querySelector('[data-f=price]').value || 0})).filter(l => l.desc || l.price);
  },
  wa(text, phone) { const n = String(phone || '').replace(/[^0-9]/g, ''); return `https://wa.me/${n}?text=${encodeURIComponent(text)}`; },
  async shareText(text) { if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); App.toast(App.t('copied')); } catch (e) { App.toast(text.slice(0, 80)); } },

  /* impression (facture, reçu, fiche) : le navigateur propose aussi « Enregistrer en PDF » */
  print(html, ticket) {
    let pr = App.$('#print'); if (!pr) { pr = document.createElement('div'); pr.id = 'print'; document.body.appendChild(pr); }
    pr.className = ticket ? 'ticket' : '';
    // logo CAPROFIS en tête (horizontal sur A4, rond sur ticket) ; la carte du logo vient d'OpenStreetMap (attribution ODbL)
    pr.innerHTML = `<img class="plogo" src="${ticket ? 'logo.svg' : 'logo_orizzontale.svg'}" alt="CAPROFIS SARL">` + (App.coFull() ? `<div class="pco">${App.coHtml()}</div>` : '') + html + '<div class="posm">Logo : carte © OpenStreetMap contributors (ODbL)</div>';
    const im = pr.querySelector('.plogo'); let done = false; const go = () => { if (!done) { done = true; window.print(); } };
    if (im.complete) setTimeout(go, 50); else { im.onload = im.onerror = () => setTimeout(go, 50); setTimeout(go, 1500); }
  },
  seq(arr, field, prefix) { const n = arr.map(x => String(x[field] || '')).filter(v => v.startsWith(prefix)).map(v => +v.slice(prefix.length) || 0); return prefix + String((n.length ? Math.max(...n) : 0) + 1).padStart(3, '0'); },

  /* ---------- fichiers ---------- */
  download(name, text, mime) {
    const blob = text instanceof Blob ? text : new Blob([text], {type: mime}); const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  },
  csvText(header, lines) {
    const q = v => { v = String(v ?? ''); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '﻿' + [header, ...lines].map(l => l.map(q).join(';')).join('\r\n');
  },
  csv(coll, rows) {
    const c = App.mod.collections.find(x => x.name === coll);
    const fs = c.fields.filter(f => f.t !== 'pin');
    App.download(`CAPROFIS_${App.mod.code}_${coll}_${App.today()}.csv`,
      App.csvText(fs.map(f => App.t(f.l || f.k)), (rows || App.data[coll]).map(r => fs.map(f => App.cell(f, r)))), 'text/csv;charset=utf-8');
  },
  backupObj() { return {app: 'CAPROFIS', module: App.mod.id, version: App.mod.version, at: new Date().toISOString(), settings: App.settings, data: App.data}; },
  async exportJson(share) {
    const name = `CAPROFIS_${App.mod.code}_backup_${App.today()}.json`, txt = App.Files ? await App.Files.backupBlob(App.backupObj(), App.mod.id) : JSON.stringify(App.backupObj());
    if (share && navigator.canShare) {
      const file = new File([txt], name, {type: 'application/json'});
      if (navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: name}); await App.setSetting('_lastBackup', App.today()); App.render(); return; } catch (e) { if (e.name === 'AbortError') return; } }
    }
    App.download(name, txt, 'application/json'); await App.setSetting('_lastBackup', App.today()); App.render();
  },
  async importJson(file) {
    try {
      const o = JSON.parse(await file.text());
      if (o.app !== 'CAPROFIS' || o.module !== App.mod.id || typeof o.data !== 'object') throw 0;
      for (const c of App.mod.collections) { App.data[c.name] = Array.isArray(o.data[c.name]) ? o.data[c.name] : []; await App.persist(c.name); }
      App.settings = {...(o.settings || {})}; await App.persist('settings'); App.applyLang(); App.toast(App.t('importDone')); App.render();
    } catch (e) { App.toast(App.t('importBad')); }
  },

  /* ---------- réglages communs ---------- */
  settingsView() {
    const extra = (App.mod.settingsFields || []);
    return {html: `<form class="frm set"><div class="grid">
      ${extra.map(f => App.fieldInput(f, App.S(f.k))).join('') || `<p class="muted">${App.t('noModSet')}</p>`}
      </div>${extra.length ? `<div class="row end"><button class="pri">${App.t('save')}</button></div>` : ''}</form>
      <section class="box"><h3>${App.t('backup')}</h3><p class="warn">${App.t('backupWarn')}</p>
      <p>${App.t('lastBackup')}: <b>${App.esc(App.S('_lastBackup') ? App.fdate(App.S('_lastBackup')) : App.t('never'))}</b></p>
      <div class="row wrap"><button class="pri" data-b="share">${App.t('shareBackup')}</button><button class="ghost" data-b="dl">${App.t('exportJson')}</button>
      <label class="ghost btn">${App.t('importJson')}<input type="file" accept="application/json,.json" hidden></label></div>${App.Files ? App.Files.bkCheck('bkf_m') : ''}</section>
      ${(App.mod.presets || []).length ? `<section class="box"><h3>${App.t('presets')}</h3><p class="muted">${App.t('presetsHelp')}</p><div class="row wrap">${App.mod.presets.map((p, i) => `<button class="ghost" data-p="${i}">${App.esc(App.t(p.l))}</button>`).join('')}</div></section>` : ''}
      <section class="box"><p class="muted">${App.t('standalone')} ${App.t('version')} ${App.esc(App.mod.version)}</p>
      <button class="danger" data-b="wipe">${App.t('wipe')}</button></section>`,
      bind(root) {
        const fm = root.querySelector('form.set');
        fm.onsubmit = async e => {
          e.preventDefault();
          for (const f of extra) { let v = fm.elements[f.k].value.trim(); if ((f.t === 'num' || f.t === 'money') && v !== '') v = +v; App.settings[f.k] = v; }
          await App.persist('settings'); App.applyLang(); App.toast(App.t('saved')); App.render();
        };
        if (App.Files) App.Files.bkBind(root, 'bkf_m', App.mod.id);
        root.querySelector('[data-b=share]').onclick = () => App.exportJson(true);
        root.querySelector('[data-b=dl]').onclick = () => App.exportJson(false);
        root.querySelector('input[type=file]').onchange = e => { if (e.target.files[0]) App.restoreAll(e.target.files[0]); };
        root.querySelectorAll('[data-p]').forEach(b => b.onclick = async () => { const p = App.mod.presets[+b.dataset.p]; if (!(await App.ask(App.t(p.l) + ' ?'))) return; const n = await App.loadPreset(p); App.toast(`+${n}`); App.render(); });
        root.querySelector('[data-b=wipe]').onclick = async () => { if (await App.ask(App.t('wipeConfirm'))) { for (const c of App.mod.collections) { App.data[c.name] = []; await App.persist(c.name); } if (App.Files) await App.Files.wipeMod(App.mod.id); App.toast(App.t('wiped')); App.render(); } };
      }};
  },

  /* données de départ (proposées, jamais chargées automatiquement) ; ignore les doublons par clé */
  async loadPreset(p) {
    let n = 0; const arr = App.data[p.coll];
    for (const r of p.rows()) { if (p.key && arr.some(x => x[p.key] === r[p.key])) continue; r.id = App.uid(); r._c = r._u = Date.now(); r._preset = 1; arr.push(r); n++; }
    await App.persist(p.coll); return n;
  },
  kpis(items) { return `<div class="kpis">${items.map(k => `<div class="kpi ${k.c || ''}"><b>${App.esc(k.v)}</b><span>${App.esc(App.t(k.l))}</span></div>`).join('')}</div>`; },
  sum(arr, f) { return arr.reduce((a, r) => a + (+f(r) || 0), 0); },

  /* ---------- navigation : accueil → section → onglet (#section/onglet) ---------- */
  applyLang() {
    const nl = (navigator.language || 'fr').slice(0, 2);
    App.lang = App.g.lang || (nl in CORE_I18N ? nl : 'fr');
    document.documentElement.lang = App.lang;
    document.title = App.mod ? App.t('appName') : App.t('shellName');
    App.$('#appname').textContent = App.mod ? App.t('appName').replace(/^CAPROFIS /, '') : App.t('shellName');
    App.$('#company').innerHTML = App.coHtml('span');
    App.$('#lang').value = App.lang;
  },
  enabled() { const off = App.g.off || []; return App.mods.filter(m => !off.includes(m.id)); },
  tabs() { const all = [...App.mod.tabs, ...(App.Files && !App.mod.noFiles ? [App.Files.tab()] : []), {id: 'settings', l: 'settings', admin: true, icon: '⚙', view: App.settingsView}]; return App.mod.tabFilter ? App.mod.tabFilter(all) : all; },  // tabFilter : onglets selon le profil (Académie)
  async route() {
    const [mid, tid] = location.hash.slice(1).split('/');
    const def = App.mods.find(m => m.id === mid);
    if (!def) { App.mod = null; App.view = null; App.applyLang(); return App.home(); }
    if (!App.mod || App.mod.id !== def.id) {
      App.mod = def; App.data = {}; App.settings = {}; App.view = null;
      try { await App.open(def.id); await App.load(); } catch (e) { App.$('#main').innerHTML = '<p class="warn">IndexedDB ?</p>'; return; }
      if (def.init) await def.init();
    }
    App.applyLang(); App.render();
  },
  go(tab) { location.hash = App.mod.id + '/' + tab; },
  render(keepFocus) {
    if (!App.mod) { document.documentElement.style.removeProperty('--mod'); return App.home(); }
    document.documentElement.style.setProperty('--mod', App.mod.color || '#d6127e');
    const tabs = App.tabs(); let id = location.hash.slice(1).split('/')[1]; if (!tabs.find(t => t.id === id)) id = tabs[0].id;
    const tab = tabs.find(t => t.id === id);
    App.$('#home').hidden = false;
    App.$('#nav').hidden = false;
    App.$('#nav').innerHTML = tabs.map(t => `<a href="#${App.mod.id}/${t.id}" class="${t.id === id ? 'on' : ''}"${t.id === id ? ' aria-current="page"' : ''}>${t.icon ? `<span aria-hidden="true">${t.icon}</span>` : ''}${App.esc(App.t(t.l))}</a>`).join('');
    if (!App.view || App.view.id !== App.mod.id + id) App.view = {id: App.mod.id + id, state: {}};
    const main = App.$('#main');
    const pin = App.g.mgrPin;
    const locked = pin && !App.unlocked && (tab.admin || (App.g.lockAll || []).includes(App.mod.id));
    if (locked) {
      main.innerHTML = `<form class="frm lockf"><h2>🔒 ${App.t('enterPin')}</h2><input type="password" inputmode="numeric" id="pinin" autocomplete="off" aria-label="${App.t('enterPin')}"><button class="pri">${App.t('unlock')}</button></form>`;
      const f = main.querySelector('form'); f.onsubmit = e => { e.preventDefault(); if (f.querySelector('#pinin').value === pin) { App.unlocked = true; App.render(); } else App.toast(App.t('wrongPin')); };
      f.querySelector('input').focus(); return;
    }
    let pos = null; const act = document.activeElement;
    if (keepFocus && act && act.classList.contains('q')) pos = act.selectionStart;
    const v = tab.view(); main.innerHTML = `<h1>${App.esc(App.t(tab.title || tab.l))}</h1>` + v.html; v.bind && v.bind(main);
    if (pos != null) { const q = main.querySelector('.q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); } }
    App.$('#lockbtn').hidden = !(pin && App.unlocked);
  },
  /* installation sur le téléphone : bouton (Android/Chrome) ou instructions (iPhone, autres navigateurs) */
  installed() { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; },
  instBox() {
    if (App.installed() || location.protocol === 'file:') return '';
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const body = App.instEvt ? `<button type="button" id="instbtn">${App.t('instBtn')}</button>` : `<p>${App.t(ios ? 'instIos' : 'instMan')}</p>`;
    return `<section class="box inst"><b>${App.t('instT')}</b>${body}</section>`;
  },
  home() {
    App.$('#home').hidden = true; App.$('#nav').hidden = true; App.$('#lockbtn').hidden = !(App.g.mgrPin && App.unlocked);
    const ms = App.enabled(), gs = location.hash === '#settings';
    const main = App.$('#main');
    if (gs) return App.globalSettings(main);
    main.innerHTML = `<h1>${App.t('homeT')}</h1><p class="cohome">${App.coHtml()}</p><p class="muted">${App.t('homeSub')}</p>${App.instBox()}
      ${[['act', 'grpAct'], ['', 'grpMgmt']].map(([g, k]) => { const xs = ms.filter(m => (m.group || '') === g); return xs.length ? `<h2 class="grp">${App.t(k)}</h2><div class="tiles">${xs.map(m => `<a class="tile" href="#${m.id}" style="--c:${m.color || 'var(--acc)'}"><span class="ic" aria-hidden="true">${m.icon || '■'}</span><b>${App.esc(App.tl(m.title))}</b><small>${App.esc(App.tl(m.desc))}</small></a>`).join('')}</div>` : ''; }).join('')}
      <div class="tiles" style="margin-top:12px"><a class="tile set" href="#settings"><span class="ic" aria-hidden="true">⚙</span><b>${App.t('gSettings')}</b><small>${App.t('gSettingsD')}</small></a></div>
      ${App.g._started ? '' : `<p class="box">${App.t('firstUse')} <a href="#settings">${App.t('gSettings')}</a></p>`}
      <p class="warn" style="margin-top:18px">${App.t('backupWarn')} ${App.t('lastBackup')}: <b>${App.esc(App.g._lastBackup ? App.fdate(App.g._lastBackup) : App.t('never'))}</b></p>`;
  },
  globalSettings(main) {
    main.innerHTML = `<h1>${App.t('gSettings')}</h1><form class="frm gset"><div class="grid">
      <div class="fld"><label for="s_lang">${App.t('language')}</label><select id="s_lang"><option value="fr">Français</option><option value="en">English</option><option value="it">Italiano</option></select></div>
      ${App.fieldInput({k: 'company', l: 'company'}, App.g.company || 'CAPROFIS SARL')}
      ${App.fieldInput({k: 'mgrPin', l: 'mgrPin', t: 'pin', help: 'mgrPinHelp'}, App.g.mgrPin)}</div>
      <h3 style="margin-top:18px">${App.t('sections')}</h3><p class="muted">${App.t('sectionsHelp')}</p>
      <div class="checks">${App.mods.map(m => `<label class="ck"><input type="checkbox" name="on_${m.id}"${(App.g.off || []).includes(m.id) ? '' : ' checked'}> ${m.icon || ''} ${App.esc(App.tl(m.title))}</label><label class="ck sm"><input type="checkbox" name="lk_${m.id}"${(App.g.lockAll || []).includes(m.id) ? ' checked' : ''}> 🔒 ${App.t('lockSection')}</label>`).join('')}</div>
      <div class="row end"><button class="pri">${App.t('save')}</button></div></form>
      <section class="box"><h3>${App.t('backupAll')}</h3><p class="warn">${App.t('backupWarn')}</p>
      <div class="row wrap"><button class="pri" data-b="share">${App.t('shareBackup')}</button><button class="ghost" data-b="dl">${App.t('exportJson')}</button>
      <label class="ghost btn">${App.t('importJson')}<input type="file" accept="application/json,.json" hidden></label></div>${App.Files ? App.Files.bkCheck('bkf_g') : ''}</section>
      ${App.Files ? App.Files.settingsBox() : ''}
      <section class="box"><h3>${App.t('install')}</h3><p>${App.t('installHelp')}</p></section>`;
    const fm = main.querySelector('form'); fm.querySelector('#s_lang').value = App.lang;
    fm.onsubmit = async e => { e.preventDefault();
      App.g.lang = fm.querySelector('#s_lang').value; App.g.company = fm.elements.company.value.trim(); App.g.mgrPin = fm.elements.mgrPin.value.trim();
      App.g.off = App.mods.filter(m => !fm.elements['on_' + m.id].checked).map(m => m.id); App.g.lockAll = App.mods.filter(m => fm.elements['lk_' + m.id].checked).map(m => m.id);
      await App.saveG(); App.applyLang(); App.toast(App.t('saved')); App.home(); };
    if (App.Files) { App.Files.bkBind(main, 'bkf_g'); App.Files.settingsBind(main); }
    main.querySelector('[data-b=share]').onclick = () => App.backupAll(true);
    main.querySelector('[data-b=dl]').onclick = () => App.backupAll(false);
    main.querySelector('input[type=file]').onchange = e => { if (e.target.files[0]) App.restoreAll(e.target.files[0]); };
  },
  async backupAll(share) {
    const o = {app: 'CAPROFIS', module: '*', at: new Date().toISOString(), g: {...App.g, mgrPin: undefined}, mods: {}};
    for (const m of App.mods) o.mods[m.id] = await App.readMod(m);
    const name = `CAPROFIS_GESTIONALE_backup_${App.today()}.json`, txt = App.Files ? await App.Files.backupBlob(o, null) : JSON.stringify(o);
    App.g._lastBackup = App.today(); await App.saveG();
    if (share && navigator.canShare) { const file = new File([txt], name, {type: 'application/json'});
      if (navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: name}); App.home(); return; } catch (e) { if (e.name === 'AbortError') return; } } }
    App.download(name, txt, 'application/json'); App.home();
  },
  async restoreAll(file) {
    try { const o = JSON.parse(await file.text()); if (o.app !== 'CAPROFIS') throw 0;
      if (o.module === '*') { if (!(await App.ask(App.t('restoreAllQ')))) return; for (const m of App.mods) if (o.mods[m.id]) await App.writeMod(m, o.mods[m.id]); }
      else { const m = App.mods.find(x => x.id === o.module); if (!m) throw 0; await App.writeMod(m, o); }
      if (App.Files && o.files) await App.Files.restore(o.files);
      App.g._started = 1; await App.saveG(); App.mod = null; App.toast(App.t('importDone')); App.route();
    } catch (e) { App.toast(App.t('importBad')); }
  },
  async start() {
    try { await App.open('global'); App.g = (await App._tx('readonly', st => st.get('g'))) || {}; } catch (e) { App.$('#main').innerHTML = '<p class="warn">IndexedDB indisponible / unavailable / non disponibile.</p>'; return; }
    App.applyLang();
    App.$('#lang').onchange = async e => { App.g.lang = e.target.value; await App.saveG(); App.applyLang(); App.render(); };
    App.$('#lockbtn').onclick = () => { App.unlocked = false; App.render(); };
    App.$('#home').onclick = () => { location.hash = ''; };
    addEventListener('hashchange', () => { App.$('#toast').hidden = true; App.closeModal(); App.route(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') App.closeModal(); });
    const net = () => { App.$('#net').hidden = navigator.onLine; App.$('#net').textContent = App.t('offline'); };
    addEventListener('online', net); addEventListener('offline', net); net();
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); App.instEvt = e; if (!App.mod) App.home(); });
    addEventListener('appinstalled', () => { App.instEvt = null; if (!App.mod) App.home(); });
    document.addEventListener('click', async e => { if (e.target.id === 'instbtn' && App.instEvt) { const ev = App.instEvt; ev.prompt(); try { await ev.userChoice; } catch (x) {} App.instEvt = null; if (!App.mod) App.home(); } });
    await App.route();
    if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
  }
};
