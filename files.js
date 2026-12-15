/* CAPROFIS – Galerie et pièces jointes, commune à toutes les sections (chargée après core.js).
   Photos (appareil photo ou galerie) et fichiers de tout type, gardés sur le téléphone dans une base
   IndexedDB à part (« caprofis_files ») : les fichiers sont stockés tels quels (Blob), sans les gonfler.
   Les photos sont réduites (1600 px, JPEG) sauf si l'on choisit « originales » dans les réglages généraux.
   Chaque fichier appartient à une section (mod) et peut être lié à une fiche (coll + rec). */
'use strict';
(() => {
const L = tri({
  tFiles: ['Galerie', 'Gallery', 'Galleria'], tFilesT: ['Galerie photos et fichiers', 'Photo and file gallery', 'Galleria foto e file'],
  fCam: ['📷 Prendre une photo', '📷 Take a photo', '📷 Scatta foto'], fAdd: ['📎 Ajouter photos ou fichiers', '📎 Add photos or files', '📎 Aggiungi foto o file'],
  fCamS: ['📷 Photo', '📷 Photo', '📷 Foto'], fAddS: ['📎 Fichier', '📎 File', '📎 File'],
  fAtt: ['Photos et pièces jointes', 'Photos and attachments', 'Foto e allegati'],
  fAll: ['Tout', 'All', 'Tutto'], fImg: ['Photos', 'Photos', 'Foto'], fDoc: ['Documents', 'Documents', 'Documenti'], fVid: ['Vidéos et audio', 'Video and audio', 'Video e audio'],
  fLinked: ['Liés à une fiche', 'Linked to a record', 'Collegati a una scheda'],
  fNone: ['Aucune photo ni fichier dans cette section. Touchez « Prendre une photo » ou « Ajouter ».', 'No photos or files in this section yet. Tap “Take a photo” or “Add”.', 'Nessuna foto o file in questa sezione. Tocca «Scatta foto» o «Aggiungi».'],
  fCount: ['fichiers', 'files', 'file'], fSaving: ['Enregistrement…', 'Saving…', 'Salvataggio…'], fAdded: ['ajoutés', 'added', 'aggiunti'],
  fName: ['Nom', 'Name', 'Nome'], fNote: ['Note', 'Note', 'Nota'], fOpen: ['Ouvrir', 'Open', 'Apri'], fShare: ['Partager', 'Share', 'Condividi'], fDl: ['Télécharger', 'Download', 'Scarica'],
  fRec: ['Fiche liée', 'Linked record', 'Scheda collegata'], fRecGone: ['(fiche supprimée)', '(record deleted)', '(scheda eliminata)'], fOpenRec: ['Ouvrir la fiche', 'Open record', 'Apri scheda'],
  fDelQ: ['Supprimer ce fichier du téléphone ?', 'Delete this file from the phone?', 'Eliminare questo file dal telefono?'],
  fTooBig: ['Fichier trop lourd (max 50 Mo) :', 'File too large (max 50 MB):', 'File troppo grande (max 50 MB):'],
  fFull: ['Espace insuffisant sur le téléphone. Faites une sauvegarde puis supprimez des fichiers.', 'Not enough space on the phone. Back up, then delete some files.', 'Spazio insufficiente sul telefono. Fate un backup e poi eliminate dei file.'],
  fErr: ['Fichier non enregistré', 'File not saved', 'File non salvato'],
  fStore: ['Photos et fichiers : espace', 'Photos and files: storage', 'Foto e file: spazio'],
  fUsed: ['Photos et fichiers enregistrés', 'Photos and files stored', 'Foto e file salvati'], fFree: ['Espace utilisé par l\'application / disponible', 'Space used by the app / available', 'Spazio usato dall\'app / disponibile'],
  fPersist: ['Protection contre l\'effacement automatique', 'Protection against automatic clearing', 'Protezione contro la cancellazione automatica'], fOn: ['active', 'on', 'attiva'], fOff: ['non accordée par le navigateur', 'not granted by the browser', 'non concessa dal browser'],
  fQual: ['Qualité des photos', 'Photo quality', 'Qualità delle foto'],
  qStd: ['Normale – 1600 px (conseillé)', 'Normal – 1600 px (recommended)', 'Normale – 1600 px (consigliata)'],
  qHigh: ['Haute – 2560 px', 'High – 2560 px', 'Alta – 2560 px'], qOrig: ['Originale (lourde)', 'Original (heavy)', 'Originale (pesante)'],
  qHelp: ['Poids d\'une photo : normale ≈ 0,3 Mo, haute ≈ 0,8 Mo, originale 2 à 6 Mo.', 'Size of one photo: normal ≈ 0.3 MB, high ≈ 0.8 MB, original 2 to 6 MB.', 'Peso di una foto: normale ≈ 0,3 MB, alta ≈ 0,8 MB, originale da 2 a 6 MB.'],
  fBk: ['Inclure les photos et fichiers dans la sauvegarde', 'Include photos and files in the backup', 'Includere foto e file nel backup'],
  fBkHelp: ['Sans les fichiers, la sauvegarde reste petite (à envoyer chaque semaine). Avec les fichiers, elle peut peser plusieurs dizaines de Mo : faites-la de temps en temps, en Wi-Fi.', 'Without files the backup stays small (send it every week). With files it can weigh tens of MB: do it from time to time, on Wi-Fi.', 'Senza file il backup resta piccolo (da inviare ogni settimana). Con i file può pesare decine di MB: fatelo ogni tanto, in Wi-Fi.'],
  fBkBig: ['Sauvegarde très lourde : sur un téléphone peu puissant, sauvegardez plutôt section par section (Réglages de chaque section).', 'Very heavy backup: on a low-end phone, back up section by section instead (each section\'s Settings).', 'Backup molto pesante: su un telefono poco potente, fate piuttosto il backup sezione per sezione (Impostazioni di ogni sezione).'],
  fWait: ['Préparation de la sauvegarde…', 'Preparing the backup…', 'Preparazione del backup…'],
  fGen: ['Fichiers de la section', 'Section files', 'File della sezione']
});
for (const k of ['fr', 'en', 'it']) Object.assign(SHELL_I18N[k], L[k]);

const MAX = 50 * 1024 * 1024, Q = {std: [1600, .78], high: [2560, .85]};
let db = null; const urls = [];
const idb = () => db ? Promise.resolve(db) : new Promise((res, rej) => {
  const r = indexedDB.open('caprofis_files', 1);
  r.onupgradeneeded = () => { const s = r.result.createObjectStore('files', {keyPath: 'id'}); s.createIndex('mod', 'mod'); };
  r.onsuccess = () => { db = r.result; res(db); }; r.onerror = () => rej(r.error);
});
const tx = async (mode, fn) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('files', mode), st = t.objectStore('files'); let out; const p = fn(st); if (p) p.onsuccess = () => { out = p.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
const url = b => { const u = URL.createObjectURL(b); urls.push(u); return u; };
const freeUrls = () => { while (urls.length) URL.revokeObjectURL(urls.pop()); };
const mb = n => (n = n || 0) < 1048576 ? Math.max(n ? 1 : 0, Math.round(n / 1024)) + ' KB' : App.num(n / 1048576, n < 10485760 ? 1 : 0) + ' MB';
const kind = t => !t ? 'doc' : t.startsWith('image/') ? 'img' : t.startsWith('video/') || t.startsWith('audio/') ? 'vid' : 'doc';
const icon = f => ({'application/pdf': '📕'})[f.type] || (/sheet|excel|csv/.test(f.type) ? '📊' : /word|document|text/.test(f.type) ? '📄' : f.type.startsWith('video/') ? '🎬' : f.type.startsWith('audio/') ? '🎵' : /zip|compressed/.test(f.type) ? '🗜' : '📎');
const canvasBlob = (bmp, side, q) => new Promise(res => {
  const k = Math.min(1, side / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  c.toBlob(b => res(b), 'image/jpeg', q);
});
/* photo : réduction + vignette ; si le navigateur ne sait pas lire l'image (ex. HEIC sur Android), on garde l'original */
async function prepare(file) {
  let blob = file, type = file.type || 'application/octet-stream', name = file.name || ('photo_' + App.today() + '.jpg'), thumb = null;
  if (/^image\/(jpeg|png|webp|heic|heif|bmp)$/.test(type)) {
    try {
      const bmp = await createImageBitmap(file, {imageOrientation: 'from-image'});
      const qq = Q[App.g.photoQ || 'std'];
      if (qq) { const r = await canvasBlob(bmp, qq[0], qq[1]); if (r && r.size < file.size) { blob = r; type = 'image/jpeg'; name = name.replace(/\.(heic|heif|png|webp|bmp|jpe?g)$/i, '') + '.jpg'; } }
      thumb = await canvasBlob(bmp, 320, .7); bmp.close && bmp.close();
    } catch (e) { thumb = null; }
  } else if (/^image\//.test(type) && type !== 'image/svg+xml') thumb = file;
  return {blob, type, name, thumb};
}
async function roomFor(n) { try { const e = await navigator.storage.estimate(); return !e.quota || e.quota - e.usage > n * 1.3 + 5e6; } catch (x) { return true; } }

const F = App.Files = {
  async list(mod) { return (await tx('readonly', st => st.index('mod').getAll(mod))) || []; },
  async get(id) { return tx('readonly', st => st.get(id)); },
  async put(rec) { return tx('readwrite', st => st.put(rec)); },
  async del(id) { return tx('readwrite', st => st.delete(id)); },
  async wipeMod(mod) { for (const f of await F.list(mod)) await F.del(f.id); },
  async delRec(mod, rec) { for (const f of await F.list(mod)) if (f.rec === rec) await F.del(f.id); },
  /* ajoute des fichiers choisis ; ctx = {mod, coll, rec} */
  async add(files, ctx) {
    files = [...files]; if (!files.length) return 0;
    if (navigator.storage && navigator.storage.persist && !App.g._persistAsked) { App.g._persistAsked = 1; try { await navigator.storage.persist(); } catch (e) {} App.saveG(); }
    App.toast(App.t('fSaving')); let n = 0;
    for (const f of files) {
      if (f.size > MAX) { App.toast(App.t('fTooBig') + ' ' + f.name); continue; }
      const p = await prepare(f);
      if (!(await roomFor(p.blob.size))) { App.toast(App.t('fFull')); break; }
      try { await F.put({id: App.uid(), mod: ctx.mod, coll: ctx.coll || '', rec: ctx.rec || '', name: p.name, type: p.type, size: p.blob.size, at: Date.now(), note: '', blob: p.blob, thumb: p.thumb}); n++; }
      catch (e) { App.toast(App.t(e && e.name === 'QuotaExceededError' ? 'fFull' : 'fErr')); break; }
    }
    if (n) App.toast(`${n} ${App.t('fAdded')}`); return n;
  },
  pickers(cls, short) {
    return `<label class="btn pri ${cls}">${App.t(short ? 'fCamS' : 'fCam')}<input type="file" accept="image/*" capture="environment" hidden data-fpick></label>
      <label class="btn ghost ${cls}">${App.t(short ? 'fAddS' : 'fAdd')}<input type="file" multiple hidden data-fpick></label>`;
  },
  bindPickers(root, ctx, after) { root.querySelectorAll('input[data-fpick]').forEach(i => i.onchange = async () => { const fs = [...i.files]; i.value = ''; if (await F.add(fs, ctx)) after(); }); },
  thumbHtml(f) {
    const src = f.thumb ? url(f.thumb) : null;
    return `<button type="button" class="fth" data-fid="${App.esc(f.id)}" title="${App.esc(f.name)}">${src ? `<img src="${src}" alt="${App.esc(f.name)}" loading="lazy">` : `<span class="fic">${icon(f)}</span><small>${App.esc(f.name)}</small>`}</button>`;
  },
  recLabel(mod, coll, id) {
    const c = (mod.collections || []).find(x => x.name === coll); if (!c || !id) return '';
    const r = (App.data[coll] || []).find(x => x.id === id); if (!r) return App.t('fRecGone');
    const fs = c.fields.filter(f => f.list).slice(0, 2); return `${App.t(c.label || c.name)} – ${fs.map(f => App.cell(f, r)).filter(Boolean).join(' · ')}`;
  },

  /* onglet « Galerie » ajouté automatiquement à chaque section */
  tab() { return {id: 'files', l: 'tFiles', title: 'tFilesT', icon: '🖼', admin: !!App.mod.admin, view: F.view}; },
  view() {
    const st = App.view.state.files ||= {k: '', q: ''};
    return {html: `<div class="bar">${F.pickers('')}</div>
      <div class="bar"><input type="search" class="fq" placeholder="${App.t('search')}" value="${App.esc(st.q)}" aria-label="${App.t('search')}">
      <select class="fk" aria-label="${App.t('fAll')}">${[['', 'fAll'], ['img', 'fImg'], ['doc', 'fDoc'], ['vid', 'fVid'], ['rec', 'fLinked']].map(([v, k]) => `<option value="${v}"${st.k === v ? ' selected' : ''}>${App.t(k)}</option>`).join('')}</select></div>
      <p class="count fcount">…</p><div class="fgrid"></div>`,
      bind(root) {
        const mod = App.mod; let all = [];
        const draw = () => {
          freeUrls(); const q = st.q.toLowerCase();
          const xs = all.filter(f => (!st.k || (st.k === 'rec' ? !!f.rec : kind(f.type) === st.k)) && (!q || (f.name + ' ' + f.note).toLowerCase().includes(q))).sort((a, b) => b.at - a.at);
          root.querySelector('.fcount').textContent = `${xs.length} ${App.t('fCount')} · ${mb(F.sum(xs))}`;
          root.querySelector('.fgrid').innerHTML = xs.length ? xs.map(F.thumbHtml).join('') : `<p class="empty">${App.t('fNone')}</p>`;
          root.querySelectorAll('[data-fid]').forEach(b => b.onclick = () => F.viewer(b.dataset.fid, load));
        };
        const load = async () => { if (App.mod !== mod) return; all = await F.list(mod.id); draw(); };
        F.bindPickers(root, {mod: mod.id}, load);
        root.querySelector('.fq').oninput = e => { st.q = e.target.value; draw(); };
        root.querySelector('.fk').onchange = e => { st.k = e.target.value; draw(); };
        load();
      }};
  },
  sum(xs) { return xs.reduce((a, f) => a + (f.size || 0), 0); },

  /* bande de pièces jointes dans le formulaire d'une fiche (App.form) */
  formSlot() { return `<div class="fatt"><h3>${App.t('fAtt')}</h3><div class="fstrip"></div><div class="row wrap">${F.pickers('sm', true)}</div></div>`; },
  formBind(s, coll, rec) {
    const box = s.querySelector('.fatt'); if (!box) return null;
    const mod = App.mod.id, ctx = {saved: false, added: false};
    const ensure = () => { if (!rec.id) { rec.id = App.uid(); rec._pend = 1; } return rec.id; };
    const draw = async () => {
      const xs = rec.id ? (await F.list(mod)).filter(f => f.rec === rec.id).sort((a, b) => a.at - b.at) : [];
      box.querySelector('.fstrip').innerHTML = xs.map(F.thumbHtml).join('');
      box.querySelectorAll('[data-fid]').forEach(b => b.onclick = () => F.viewer(b.dataset.fid, draw, true));
    };
    box.querySelectorAll('input[data-fpick]').forEach(i => i.onchange = async () => { const fs = [...i.files]; i.value = ''; if (await F.add(fs, {mod, coll, rec: ensure()})) { ctx.added = true; draw(); } });
    /* fiche nouvelle abandonnée : on retire ses fichiers */
    App._onClose = () => { if (!ctx.saved && rec._pend && ctx.added) F.delRec(mod, rec.id); };
    draw(); return ctx;
  },

  /* visionneuse (couche au-dessus du formulaire) */
  async viewer(id, after, fromForm) {
    const f = await F.get(id); if (!f) return;
    let v = document.getElementById('fview'); if (!v) { v = document.createElement('div'); v.id = 'fview'; document.body.appendChild(v); }
    const src = URL.createObjectURL(f.blob), k = kind(f.type), mod = App.mod;
    const close = () => { v.hidden = true; v.innerHTML = ''; URL.revokeObjectURL(src); F._vclose = null; };
    F._vclose = close;
    const media = k === 'img' ? `<img class="fbig" src="${src}" alt="${App.esc(f.name)}">` : f.type.startsWith('video/') ? `<video class="fbig" src="${src}" controls playsinline></video>` : f.type.startsWith('audio/') ? `<audio src="${src}" controls style="width:100%"></audio>` : `<div class="fbigic">${icon(f)}</div>`;
    const rl = f.rec ? F.recLabel(mod, f.coll, f.rec) : '';
    v.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${media}
      <p class="muted">${App.esc(f.type || '?')} · ${mb(f.size)} · ${App.fdate(App.dkey(f.at))} ${App.hm(f.at)}</p>
      ${rl ? `<p>${App.t('fRec')}: <b>${App.esc(rl)}</b> ${!fromForm && App.get(f.coll, f.rec) ? `<button type="button" class="ghost" data-a="rec">${App.t('fOpenRec')}</button>` : ''}</p>` : ''}
      <div class="grid"><div class="fld"><label for="fv_n">${App.t('fName')}</label><input id="fv_n" value="${App.esc(f.name)}"></div>
      <div class="fld wide"><label for="fv_t">${App.t('fNote')}</label><textarea id="fv_t" rows="2">${App.esc(f.note)}</textarea></div></div>
      <div class="row wrap"><a class="btn ghost" href="${src}" target="_blank" rel="noopener">${App.t('fOpen')}</a><button type="button" class="ghost" data-a="share">${App.t('fShare')}</button><a class="btn ghost" href="${src}" download="${App.esc(f.name)}">${App.t('fDl')}</a></div>
      <div class="row end"><button type="button" class="danger left" data-a="del">${App.t('del')}</button><button type="button" class="ghost" data-a="x">${App.t('close')}</button><button type="button" class="pri" data-a="save">${App.t('save')}</button></div></div>`;
    v.hidden = false; v.onclick = e => { if (e.target === v) close(); };
    const a = n => v.querySelector(`[data-a=${n}]`);
    a('x').onclick = close;
    a('save').onclick = async () => { f.name = v.querySelector('#fv_n').value.trim() || f.name; f.note = v.querySelector('#fv_t').value.trim(); await F.put(f); close(); App.toast(App.t('saved')); after && after(); };
    a('del').onclick = async () => {
      const b = a('del'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = App.t('fDelQ') + ' ✓'; return; }
      await F.del(f.id); close(); App.toast(App.t('deleted'), App.t('undo'), async () => { await F.put(f); after && after(); }); after && after();
    };
    a('share').onclick = async () => {
      const file = new File([f.blob], f.name, {type: f.type});
      if (navigator.canShare && navigator.canShare({files: [file]})) { try { await navigator.share({files: [file], title: f.name, text: f.note || f.name}); } catch (e) {} }
      else { const x = document.createElement('a'); x.href = src; x.download = f.name; document.body.appendChild(x); x.click(); x.remove(); }
    };
    const r = a('rec'); if (r) r.onclick = () => { close(); App.form(f.coll, App.get(f.coll, f.rec), (mod.formOpts || {})[f.coll]); };
  },

  /* réglages généraux : qualité photo, espace, sauvegarde avec/sans fichiers */
  settingsBox() {
    return `<section class="box fset"><h3>${App.t('fStore')}</h3>
      <div class="fld"><label for="s_pq">${App.t('fQual')}</label><select id="s_pq">${[['std', 'qStd'], ['high', 'qHigh'], ['orig', 'qOrig']].map(([v, k]) => `<option value="${v}"${(App.g.photoQ || 'std') === v ? ' selected' : ''}>${App.t(k)}</option>`).join('')}</select><small>${App.t('qHelp')}</small></div>
      <p class="fstat muted">…</p></section>`;
  },
  async settingsBind(root) {
    const s = root.querySelector('#s_pq'); if (s) s.onchange = async () => { App.g.photoQ = s.value; await App.saveG(); App.toast(App.t('saved')); };
    const p = root.querySelector('.fstat'); if (!p) return;
    const all = (await tx('readonly', st => st.getAll())) || []; let line = `${App.t('fUsed')}: <b>${all.length} · ${mb(F.sum(all))}</b>`;
    try { const e = await navigator.storage.estimate(); line += `<br>${App.t('fFree')}: <b>${mb(e.usage)} / ${mb(e.quota)}</b>`; } catch (x) {}
    try { const ok = await navigator.storage.persisted(); line += `<br>${App.t('fPersist')}: <b>${App.t(ok ? 'fOn' : 'fOff')}</b>`; } catch (x) {}
    p.innerHTML = line;
  },
  bkCheck(id) { return `<label class="ck fbk"><input type="checkbox" id="${id}"${App.g.bkFiles === 0 ? '' : ' checked'}> ${App.t('fBk')}</label><p class="muted">${App.t('fBkHelp')} <span class="fbksz"></span></p>`; },
  async bkBind(root, id, mod) {
    const c = root.querySelector('#' + id); if (!c) return;
    c.onchange = async () => { App.g.bkFiles = c.checked ? 1 : 0; await App.saveG(); };
    const xs = mod ? await F.list(mod) : ((await tx('readonly', st => st.getAll())) || []);
    const sz = root.querySelector('.fbksz'); if (sz) sz.textContent = `(${xs.length} ${App.t('fCount')} · ${mb(F.sum(xs))})`;
  },
  /* sauvegarde : le JSON habituel + "files":[…] en base64, assemblé en Blob morceau par morceau (pas une seule énorme chaîne) */
  async backupBlob(o, mod) {
    const base = JSON.stringify(o);
    if (App.g.bkFiles === 0) return new Blob([base], {type: 'application/json'});
    const xs = mod ? await F.list(mod) : ((await tx('readonly', st => st.getAll())) || []);
    if (!xs.length) return new Blob([base], {type: 'application/json'});
    if (F.sum(xs) > 150 * 1048576) App.toast(App.t('fBkBig')); else App.toast(App.t('fWait'));
    const b64 = b => new Promise((res, rej) => { if (!b) return res(''); const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
    const parts = [base.slice(0, -1), ',"files":['];
    for (let i = 0; i < xs.length; i++) { const {blob, thumb, ...m} = xs[i]; m.data = await b64(blob); m.thumbData = thumb && thumb !== blob ? await b64(thumb) : ''; parts.push((i ? ',' : '') + JSON.stringify(m)); }
    parts.push(']}'); return new Blob(parts, {type: 'application/json'});
  },
  async restore(list) {
    if (!Array.isArray(list)) return;
    const toBlob = (d, t) => { const s = atob(d), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], {type: t}); };
    for (const x of list) {
      if (!x || !x.id || !x.mod || typeof x.data !== 'string') continue;
      const {data, thumbData, ...m} = x; m.blob = toBlob(data, m.type || 'application/octet-stream');
      m.thumb = thumbData ? toBlob(thumbData, 'image/jpeg') : (kind(m.type) === 'img' ? m.blob : null);
      try { await F.put(m); } catch (e) { App.toast(App.t('fFull')); break; }
    }
  }
};
/* Échap : ferme d'abord la visionneuse, puis le formulaire */
addEventListener('keydown', e => { if (e.key === 'Escape' && F._vclose) { F._vclose(); e.stopImmediatePropagation(); } });
})();
