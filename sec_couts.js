/* CAPROFIS – Coûts de production et prévisions.
   Deux parties : 1) la section « Coûts et prévisions » (toutes les activités, tarifs, équipements, prévisions libres) ;
   2) le même calcul dans chaque section : encadré « Coût prévu » au bas du formulaire, onglet 🧮 et fiche prévu / réel.
   Aucun prix n'est imposé : les tarifs sont vides au départ ; ceux qui manquent sont signalés, jamais inventés.
   Les montants réels saisis ici ne vont PAS dans la caisse (pas de double comptage). */
'use strict';
(() => {
const MOD = 'couts';
const L = tri({
  cxTab: ['Coûts', 'Costs', 'Costi'], cxTabT: ['Coûts et prévisions', 'Costs and forecasts', 'Costi e previsioni'], cxBox: ['Coût prévu', 'Expected cost', 'Costo previsto'],
  cxHint: ['Remplissez ce que vous connaissez : le total se met à jour tout seul. En gris : valeurs calculées ou dernières utilisées.', 'Fill in what you know: the total updates by itself. In grey: calculated or last used values.', 'Compila quello che sai: il totale si aggiorna da solo. In grigio: valori calcolati o usati l\'ultima volta.'],
  cxLock: ['Coûts et marges protégés par le code gérant.', 'Costs and margins are protected by the manager code.', 'Costi e margini protetti dal codice gestore.'],
  cxTot: ['coût prévu', 'expected cost', 'costo previsto'], cxPer: ['par', 'per', 'per'], cxMar: ['marge prévue', 'expected margin', 'margine previsto'], cxMin: ['Prix minimum pour ne pas perdre', 'Minimum price to break even', 'Prezzo minimo per non perdere'],
  cxMiss: ['Prix manquant, non compté', 'Price missing, not counted', 'Prezzo mancante, non conteggiato'], cxDays: ['Durée (jours)', 'Duration (days)', 'Durata (giorni)'], cxOut: ['Quantité attendue', 'Expected quantity', 'Quantità attesa'],
  cxPrice: ['Prix de vente par unité (FCFA)', 'Sale price per unit (FCFA)', 'Prezzo di vendita per unità (FCFA)'], cxRev: ['Recette totale prévue (FCFA)', 'Total expected income (FCFA)', 'Ricavo totale previsto (FCFA)'],
  cxQ: ['Quantité', 'Quantity', 'Quantità'], cxP: ['Prix', 'Price', 'Prezzo'], cxA: ['Coût', 'Cost', 'Costo'], cxItem: ['Poste', 'Item', 'Voce'],
  cxPlan: ['Prévu', 'Planned', 'Previsto'], cxReal: ['Réel', 'Actual', 'Reale'], cxDiff: ['Écart', 'Difference', 'Differenza'], cxMarR: ['marge réelle', 'actual margin', 'margine reale'],
  cxSheet: ['Fiche des coûts', 'Cost sheet', 'Scheda dei costi'], cxDoReal: ['✍ Saisir les valeurs réelles', '✍ Enter actual figures', '✍ Registra i valori reali'], cxRedo: ['↻ Refaire la prévision', '↻ Redo the forecast', '↻ Rifai la previsione'], cxDo: ['🧮 Faire la prévision', '🧮 Make the forecast', '🧮 Fai la previsione'],
  cxRealH: ['Laissez vide ce que vous ne connaissez pas. Ces montants servent au calcul du coût et ne sont pas ajoutés à la caisse.', 'Leave blank what you do not know. These amounts are for the cost calculation and are not added to the cash book.', 'Lascia vuoto quello che non sai. Questi importi servono al calcolo del costo e non vengono aggiunti alla cassa.'],
  cxKwhR: ['kWh consommés (relevé du compteur)', 'kWh used (meter reading)', 'kWh consumati (lettura del contatore)'], cxHR: ['Heures de travail réelles', 'Actual working hours', 'Ore di lavoro reali'], cxOutR: ['Quantité obtenue', 'Quantity obtained', 'Quantità ottenuta'], cxRevR: ['Total encaissé (FCFA)', 'Total income (FCFA)', 'Totale incassato (FCFA)'],
  cxExL: ['Dépense imprévue : laquelle', 'Unplanned expense: what', 'Spesa imprevista: quale'], cxExA: ['Dépense imprévue (FCFA)', 'Unplanned expense (FCFA)', 'Spesa imprevista (FCFA)'], cxDone: ['Production terminée', 'Production finished', 'Produzione conclusa'], cxAmt: ['montant réel', 'actual amount', 'importo reale'],
  cxRun: ['En cours : l\'écart s\'affiche à la fin.', 'In progress: the difference shows at the end.', 'In corso: la differenza si vede alla fine.'], cxApp: ['≈ repris de la prévision, pas mesuré', '≈ taken from the forecast, not measured', '≈ preso dalla previsione, non misurato'], cxToReg: ['à saisir', 'to enter', 'da registrare'],
  cxWhat: ['Que voulez-vous prévoir ?', 'What do you want to forecast?', 'Che cosa vuoi prevedere?'], cxWhatH: ['Le formulaire s\'ouvre avec le coût prévu en bas. Pour un simple essai, fermez sans enregistrer.', 'The form opens with the expected cost at the bottom. Just trying? Close without saving.', 'Si apre il modulo con il costo previsto in fondo. Per provare soltanto, chiudi senza salvare.'],
  cxList: ['Productions et activités', 'Productions and activities', 'Produzioni e attività'], cxNoList: ['Aucune production enregistrée.', 'No production recorded.', 'Nessuna produzione registrata.'], cxNoEst: ['sans prévision', 'no forecast', 'senza previsione'],
  cxEq: ['Équipements et énergie', 'Equipment and energy', 'Attrezzature ed energia'], cxEqS: ['Équipement', 'Equipment', 'Attrezzatura'], cxEqH: ['Écrivez la puissance lue sur la plaque et les heures où l\'appareil consomme vraiment (une couveuse allumée 24 h ne chauffe pas tout le temps). Encore mieux : les kWh par jour mesurés.', 'Enter the power on the rating plate and the hours it really draws power (an incubator switched on 24 h does not heat all the time). Better still: measured kWh per day.', 'Scrivi la potenza letta sulla targhetta e le ore in cui l\'apparecchio consuma davvero (un\'incubatrice accesa 24 ore non scalda sempre). Meglio ancora: i kWh al giorno misurati.'],
  cxEqN: ['Nom', 'Name', 'Nome'], cxUse: ['Utilisé pour', 'Used for', 'Usato per'], cxSrc: ['Fonctionne à', 'Runs on', 'Funziona a'], cxW: ['Puissance (W)', 'Power (W)', 'Potenza (W)'], cxH: ['Heures de marche réelle par jour', 'Actual running hours per day', 'Ore di effettivo funzionamento al giorno'], cxKd: ['kWh mesurés par jour', 'Measured kWh per day', 'kWh misurati al giorno'], cxKdH: ['Si rempli, remplace puissance × heures.', 'If filled, replaces power × hours.', 'Se compilato, sostituisce potenza × ore.'],
  cxC: ['Consommation par heure (L ou kg)', 'Consumption per hour (L or kg)', 'Consumo all\'ora (L o kg)'], cxCH: ['Seulement essence, gasoil, gaz ou bois.', 'Only petrol, diesel, gas or wood.', 'Solo per benzina, gasolio, gas o legna.'], cxNb: ['Nombre d\'appareils', 'Number of units', 'Numero di apparecchi'], cxBuy: ['Prix d\'achat (FCFA)', 'Purchase price (FCFA)', 'Prezzo d\'acquisto (FCFA)'], cxLife: ['Durée de vie (années)', 'Service life (years)', 'Durata (anni)'], cxLifeH: ['Avec le prix d\'achat : compte l\'usure de l\'appareil.', 'With the purchase price: counts wear.', 'Con il prezzo d\'acquisto: conta l\'usura.'], cxDayC: ['Coût par jour', 'Cost per day', 'Costo al giorno'],
  cxRates: ['Prix et tarifs', 'Prices and rates', 'Prezzi e tariffe'], cxRate: ['Tarif', 'Rate', 'Tariffa'], cxRatesH: ['Touchez une ligne pour écrire votre prix (facture d\'électricité, pompe, salaire). Un tarif vide n\'est pas compté et le calcul le signale.', 'Tap a line to enter your price (electricity bill, pump, wage). An empty rate is not counted and the calculation says so.', 'Tocca una riga per scrivere il tuo prezzo (bolletta, distributore, paga). Una tariffa vuota non viene conteggiata e il calcolo lo segnala.'],
  cxVal: ['Valeur', 'Value', 'Valore'], cxSource: ['Source', 'Source', 'Fonte'], cxDate: ['Date', 'Date', 'Data'], cxRef: ['Valeurs de référence (Cameroun)', 'Reference values (Cameroon)', 'Valori di riferimento (Camerun)'], cxRefH: ['Estimations à vérifier : elles ne comptent que si vous touchez « Utiliser ».', 'Estimates to check: they only count if you tap “Use”.', 'Stime da verificare: valgono solo se tocchi «Usa».'], cxUseB: ['Utiliser', 'Use', 'Usa'], cxEmpty: ['vide', 'empty', 'vuoto'],
  cxFree: ['Prévisions libres', 'Free forecasts', 'Previsioni libere'], cxFreeS: ['Prévision', 'Forecast', 'Previsione'], cxFreeH: ['Pour tout ce qui n\'a pas de fiche ailleurs : une couvée d\'œufs, un achat de machine, un nouveau produit…', 'For anything without its own record: a batch of eggs to hatch, a machine purchase, a new product…', 'Per tutto quello che non ha una scheda altrove: una covata di uova, l\'acquisto di una macchina, un nuovo prodotto…'],
  cxKind: ['Type', 'Type', 'Tipo'], cxUnit: ['Unité', 'Unit', 'Unità'], cxProd: ['productions avec prévision', 'productions with a forecast', 'produzioni con previsione'], cxOver: ['terminées au-dessus du coût prévu', 'finished above expected cost', 'concluse sopra il costo previsto'], cxNoPrice: ['tarifs principaux vides', 'main rates still empty', 'tariffe principali vuote'],
  l_lab: ['Main-d\'œuvre (heures)', 'Labour (hours)', 'Manodopera (ore)'], l_kwh: ['Électricité (kWh)', 'Electricity (kWh)', 'Energia elettrica (kWh)'], l_gen: ['Groupe électrogène (L)', 'Generator (L)', 'Gruppo elettrogeno (L)'], l_fuel: ['Carburant (L)', 'Fuel (L)', 'Carburante (L)'], l_heat: ['Gaz / bois (kg)', 'Gas / wood (kg)', 'Gas / legna (kg)'], l_wear: ['Usure des équipements', 'Equipment wear', 'Usura delle attrezzature'], l_oth: ['Autres dépenses', 'Other expenses', 'Altre spese'], l_ovh: ['Frais généraux', 'Overheads', 'Spese generali'],
  t_kwh: ['Électricité, prix du kWh', 'Electricity, price per kWh', 'Elettricità, prezzo del kWh'], t_genPct: ['Part du courant fournie par le groupe (%)', 'Share of power from the generator (%)', 'Parte di corrente data dal gruppo (%)'], t_genL: ['Groupe : litres par kWh', 'Generator: litres per kWh', 'Gruppo: litri per kWh'], t_genP: ['Groupe : prix du litre', 'Generator: price per litre', 'Gruppo: prezzo del litro'],
  t_lab: ['Main-d\'œuvre, coût d\'une heure', 'Labour, cost per hour', 'Manodopera, costo di un\'ora'], t_petrol: ['Essence (super), prix du litre', 'Petrol, price per litre', 'Benzina (super), prezzo al litro'], t_diesel: ['Gasoil, prix du litre', 'Diesel, price per litre', 'Gasolio, prezzo al litro'], t_gas: ['Gaz, prix du kg', 'Gas, price per kg', 'Gas, prezzo al kg'], t_wood: ['Bois / charbon, prix du kg', 'Wood / charcoal, price per kg', 'Legna / carbone, prezzo al kg'],
  t_cons: ['Véhicule : litres aux 100 km', 'Vehicle: litres per 100 km', 'Mezzo: litri per 100 km'], t_vfuel: ['Véhicule : prix du litre', 'Vehicle: price per litre', 'Mezzo: prezzo del litro'], t_ovh: ['Frais généraux (% du coût)', 'Overheads (% of cost)', 'Spese generali (% del costo)'], t_usd: ['1 dollar US en FCFA', '1 US dollar in FCFA', '1 dollaro USA in FCFA'],
  rDom: ['ménages, hors TVA', 'households, excl. VAT', 'famiglie, IVA esclusa'], rGen: ['groupe de 5 kVA, environ 2 L/h', '5 kVA set, about 2 L/h', 'gruppo da 5 kVA, circa 2 L/h']
});
for (const k of ['fr', 'en', 'it']) Object.assign(SHELL_I18N[k], L[k]);
const x = k => App.t(k), esc = v => App.esc(v), N = v => +v || 0, has = v => v !== '' && v != null && !isNaN(v);
const P = a => a[{fr: 0, en: 1, it: 2}[App.lang] || 0];
const RATES = [['kwh', 'FCFA/kWh'], ['genPct', '%'], ['genL', 'L/kWh'], ['genP', 'FCFA/L'], ['lab', 'FCFA/h'], ['petrol', 'FCFA/L'], ['diesel', 'FCFA/L'], ['gas', 'FCFA/kg'], ['wood', 'FCFA/kg'], ['cons', 'L/100 km'], ['vfuel', 'FCFA/L'], ['ovh', '%'], ['usd', 'FCFA']];
/* valeurs trouvées le 24/12/2026, jamais appliquées sans l'accord de l'utilisateur */
const REFV = [['kwh', 50, 'infospratiques.cm (ENEO)', '2026-05-01', '0–110 kWh', 'rDom'], ['kwh', 79, 'infospratiques.cm (ENEO)', '2026-05-01', '111–400 kWh', 'rDom'], ['kwh', 94, 'infospratiques.cm (ENEO)', '2026-05-01', '401–800 kWh', 'rDom'], ['kwh', 99, 'infospratiques.cm (ENEO)', '2026-05-01', '> 800 kWh', 'rDom'],
  ['petrol', 840, 'cameroun24.net (CSPH, Douala)', '2026-12-01'], ['diesel', 828, 'cameroun24.net (CSPH, Douala)', '2026-12-01'], ['genL', 0.5, 'British Red Cross, Logistics manual', '2021-08-01', '', 'rGen']];

/* ---------- données : base de la section « couts », gardée en mémoire ---------- */
const COL = ['rates', 'equip', 'est', 'prev'], DB = {rates: [], equip: [], est: [], prev: []};
let conn = null, vehFuel = {};
const idb = () => conn ? Promise.resolve(conn) : new Promise((res, rej) => { const r = indexedDB.open('caprofis_' + MOD, 1);
  r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('kv')) r.result.createObjectStore('kv'); }; r.onsuccess = () => { conn = r.result; res(conn); }; r.onerror = () => rej(r.error); });
const tx = async (mode, fn) => { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('kv', mode); let out; const q = fn(t.objectStore('kv')); if (q) q.onsuccess = () => { out = q.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); }); };
async function load() {
  for (const c of COL) { let v = null; try { v = await tx('readonly', s => s.get(c)); } catch (e) {} DB[c] = Array.isArray(v) ? v : []; }
  /* prix du carburant déjà enregistré par l'utilisateur dans Livraisons : repris si le tarif d'ici est vide */
  const lv = App.mods.find(m => m.id === 'livraisons'); if (lv) { try { const s = (await App.readMod(lv)).settings; vehFuel = {vfuel: s.fuelPrice, cons: s.cons}; } catch (e) {} }
}
async function put(c, rec) {
  rec._u = Date.now(); if (!rec.id) rec.id = App.uid(); if (!rec._c) rec._c = rec._u;
  const a = DB[c], i = a.findIndex(z => z.id === rec.id); if (i < 0) a.push(rec); else a[i] = rec;
  if (App.mod && App.mod.id === MOD) App.data[c] = a;
  await tx('readwrite', s => { s.put(JSON.parse(JSON.stringify(a)), c); });
}
const find = (c, id) => DB[c].find(z => z.id === id);
const rate = k => { const r = find('rates', k); return r && has(r.v) && r.v !== '' ? +r.v : has(vehFuel[k]) ? +vehFuel[k] : null; };
const allowed = () => !App.g.mgrPin || App.unlocked;

/* ---------- types de production ; tous les postes sont modifiables ---------- */
const D = c => App.data[c] || [], sumR = (c, f, k) => App.sum(D(c).filter(f), z => z[k]), G = (c, id) => D(c).find(z => z.id === id) || {};
const litres = km => rate('cons') != null && N(km) ? N(km) * rate('cons') / 100 : null;
const T = [
  {mod: 'agri', coll: 'camps', ic: '🌾', n: ['Campagne de culture', 'Crop campaign', 'Campagna di coltura'], u: ['kg', 'kg', 'kg'],
    lines: [['seed', ['Semences / plants', 'Seeds / plants', 'Sementi / piantine']], ['fert', ['Engrais, fumier', 'Fertiliser, manure', 'Concimi, letame']], ['treat', ['Traitements', 'Treatments', 'Trattamenti']], ['field', ['Travaux (sol, irrigation, sarclage)', 'Field work (soil, irrigation, weeding)', 'Lavori (terreno, irrigazione, sarchiatura)']],
      ['rent', ['Loyer du terrain', 'Land rent', 'Affitto del terreno'], (r, d) => { const p = G('parcels', r.parcel); return N(p.rent) && d ? [1, N(p.rent) * d / 365 * (N(p.area) && N(r.area) ? Math.min(1, r.area / p.area) : 1)] : null; }]],
    days: r => r.sowDate && r.harvDate ? Math.max(1, App.daysLeft(r.harvDate) - App.daysLeft(r.sowDate)) : null, out: r => r.yieldExp, name: r => `${r.code || ''} ${r.crop || ''}`, date: r => r.sowDate,
    real: r => { const s = (...t) => sumR('ops', o => o.camp === r.id && t.includes(o.type), 'cost'); return {a: {seed: s('sow'), fert: s('fert'), treat: s('treat'), field: s('soil', 'irr', 'weed', 'obs', 'harv', 'other')}, out: sumR('harv', h => h.camp === r.id, 'kg'), rev: App.sum(D('harv').filter(h => h.camp === r.id), h => N(h.kg) * N(h.price))}; }, end: r => ['end', 'lost'].includes(r.status)},
  {mod: 'api', coll: 'hives', ic: '🐝', n: ['Ruche (1 an)', 'Hive (1 year)', 'Arnia (1 anno)'], u: ['kg de miel', 'kg of honey', 'kg di miele'], lines: [['hive', ['Ruche et cadres', 'Hive and frames', 'Arnia e telaini']], ['swarm', ['Essaim / reine', 'Swarm / queen', 'Sciame / regina']], ['feed', ['Sucre, candi (kg)', 'Sugar, candy (kg)', 'Zucchero, candito (kg)']], ['treat', ['Traitements, cire', 'Treatments, wax', 'Trattamenti, cera']], ['land', ['Emplacement, déplacements', 'Site, travel', 'Postazione, spostamenti']]],
    days: () => 365, name: r => r.code, date: r => r.installed, real: r => ({a: {}, out: sumR('bharv', b => b.hive === r.id && b.product === 'honey', 'kg')}), end: r => ['dead', 'empty'].includes(r.status)},
  {mod: 'api', coll: 'bharv', ic: '🍯', n: ['Récolte et extraction', 'Harvest and extraction', 'Raccolta ed estrazione'], u: ['kg', 'kg', 'kg'], lines: [['jars', ['Pots, étiquettes', 'Jars, labels', 'Vasetti, etichette']], ['cons', ['Filtres, consommables', 'Filters, consumables', 'Filtri, materiali di consumo']], ['trip', ['Déplacement au rucher', 'Trip to the apiary', 'Viaggio all\'apiario']]], days: () => 1, out: r => r.kg, name: r => r.lot, date: r => r.date, end: () => true},
  {mod: 'elevage', coll: 'lots', ic: '🐓', n: ['Bande d\'animaux', 'Animal batch', 'Lotto di animali'], u: ['tête', 'head', 'capo'], lines: [['anim', ['Achat des animaux', 'Buying the animals', 'Acquisto degli animali'], r => has(r.cost) && N(r.cost) ? (N(r.count) ? [N(r.count), r.cost / r.count] : [1, N(r.cost)]) : N(r.count) ? [N(r.count), null] : null], ['feed', ['Aliment (kg)', 'Feed (kg)', 'Mangime (kg)']], ['vet', ['Vaccins, soins', 'Vaccines, care', 'Vaccini, cure']], ['litter', ['Litière, eau, nettoyage', 'Litter, water, cleaning', 'Lettiera, acqua, pulizia']]],
    out: r => r.count, name: r => r.code, date: r => r.start, real: (r, e) => { const kg = sumR('daily', d => d.lot === r.id, 'feed'), fp = e && lineP(e, 'feed'), ex = D('exits').filter(z => z.lot === r.id); return {a: {anim: N(r.cost), feed: kg && fp ? kg * fp : 0, vet: sumR('health', h => h.lot === r.id, 'cost')}, out: App.sum(ex, z => z.count), rev: App.sum(ex, z => N(z.total) || N(z.count) * N(z.price))}; }, end: r => r.status === 'closed'},
  {mod: 'transfo', coll: 'plots', ic: '🏭', n: ['Lot de production', 'Production lot', 'Lotto di produzione'], u: ['unité', 'unit', 'unità'], uf: r => G('products', r.product).unit, lines: [['raw', ['Matière première (kg)', 'Raw material (kg)', 'Materia prima (kg)'], r => N(r.inKg) ? [N(r.inKg), null] : null], ['ingr', ['Autres ingrédients', 'Other ingredients', 'Altri ingredienti']], ['pack', ['Emballages, étiquettes', 'Packaging, labels', 'Confezioni, etichette'], r => N(r.outQty) ? [N(r.outQty), null] : null], ['qc', ['Analyses, hygiène', 'Tests, hygiene', 'Analisi, igiene']]],
    days: () => 1, out: r => r.outQty, price: r => G('products', r.product).price, name: r => `${r.code || ''} ${G('products', r.product).name || ''}`, date: r => r.date, real: r => ({a: {}, tot: r.cost, out: r.outQty}), end: r => ['ok', 'sold', 'block'].includes(r.status)},
  {mod: 'commerce', coll: 'ships', ic: '🚢', n: ['Expédition', 'Shipment', 'Spedizione'], u: ['unité', 'unit', 'unità'], uf: r => r.unit, lines: [['goods', ['Marchandise', 'Goods', 'Merce'], r => N(r.qty) ? [N(r.qty), null] : null], ['freight', ['Fret / transport', 'Freight / transport', 'Nolo / trasporto']], ['ins', ['Assurance', 'Insurance', 'Assicurazione']], ['customs', ['Douane, taxes', 'Customs, taxes', 'Dogana, tasse']], ['docs', ['Documents, certificats, transit', 'Documents, certificates, forwarding', 'Documenti, certificati, spedizioniere']], ['store', ['Manutention, stockage', 'Handling, storage', 'Movimentazione, magazzino']]],
    out: r => r.qty, rev: r => N(r.value) ? (r.currency === 'EUR' ? r.value * 655.957 : r.currency === 'USD' ? (rate('usd') ? r.value * rate('usd') : null) : N(r.value)) : null, name: r => `${r.ref || ''} ${r.goods || ''}`, date: r => r.etd, end: r => ['deliv', 'paid'].includes(r.status)},
  {mod: 'formation', coll: 'trainings', ic: '🎓', n: ['Session de formation', 'Training session', 'Sessione di formazione'], u: ['participant', 'trainee', 'partecipante'], lines: [['trainer', ['Formateur (heures)', 'Trainer (hours)', 'Formatore (ore)'], r => N(r.hours) ? [N(r.hours), null] : null], ['room', ['Salle, matériel', 'Room, equipment', 'Sala, attrezzature']], ['kit', ['Supports, attestations', 'Handouts, certificates', 'Materiale didattico, attestati']], ['meals', ['Repas, pauses', 'Meals, breaks', 'Pasti, pause']], ['trip', ['Déplacements', 'Travel', 'Spostamenti']]],
    days: () => 1, out: r => D('parts').filter(p => p.training === r.id).length || null, rev: r => r.fee, name: r => r.title, date: r => r.date, real: r => ({a: {}, tot: r.cost, out: D('parts').filter(p => p.training === r.id && p.present && p.present !== '0').length, rev: N(r.fee)}), end: r => r.status === 'done'},
  {mod: 'formation', coll: 'missions', ic: '💼', n: ['Mission de conseil', 'Advisory assignment', 'Incarico di consulenza'], u: ['jour', 'day', 'giorno'], lines: [['expert', ['Expert (jours)', 'Expert (days)', 'Esperto (giorni)'], r => N(r.days) ? [N(r.days), null] : null], ['trip', ['Déplacements, logement', 'Travel, lodging', 'Spostamenti, alloggio']], ['mat', ['Matériel, analyses', 'Materials, tests', 'Materiali, analisi']]], days: r => r.days, out: r => r.days, rev: r => r.fee, name: r => `${r.code || ''} ${r.client || ''}`, date: r => r.start, end: r => ['rep', 'paid'].includes(r.status)},
  {mod: 'academie', coll: 'cohorts', ic: '🏫', n: ['Promotion', 'Cohort', 'Classe'], u: ['étudiant', 'student', 'studente'], lines: [['teach', ['Enseignants (heures)', 'Teachers (hours)', 'Docenti (ore)']], ['room', ['Salles, matériel', 'Rooms, equipment', 'Aule, attrezzature']], ['kit', ['Supports, examens, diplômes', 'Handouts, exams, diplomas', 'Materiale, esami, diplomi']], ['prac', ['Travaux pratiques, visites', 'Practicals, visits', 'Esercitazioni, visite']], ['promo', ['Publicité, inscriptions', 'Advertising, enrolment', 'Pubblicità, iscrizioni']]],
    days: r => r.start && r.end ? App.daysLeft(r.end) - App.daysLeft(r.start) : null, out: r => D('users').filter(u => u.cohort && u.cohort === r.code).length || null, price: r => G('progs', r.prog).fee, name: r => r.code, date: r => r.start, end: r => r.status === 'done'},
  {mod: 'meca', coll: 'jobs', ic: '🚜', n: ['Prestation de machine', 'Machine job', 'Lavoro con macchina'], u: ['unité', 'unit', 'unità'], uf: r => r.unit, lines: [['mfuel', ['Carburant de la machine (L)', 'Machine fuel (L)', 'Carburante della macchina (L)'], r => [N(r.fuel) || null, rate('diesel')]], ['oper', ['Conducteur (heures)', 'Operator (hours)', 'Operatore (ore)'], r => [N(r.hEnd) > N(r.hStart) ? r.hEnd - r.hStart : null, rate('lab')]], ['maint', ['Entretien, usure, pièces', 'Servicing, wear, parts', 'Manutenzione, usura, ricambi']], ['move', ['Déplacement de la machine', 'Moving the machine', 'Spostamento della macchina']]],
    days: () => 1, out: r => r.qty, price: r => r.rate, name: r => `${r.client || ''} ${App.fdate(r.date)}`, date: r => r.date, end: r => !!r.date && App.daysLeft(r.date) < 0},
  {mod: 'ingenierie', coll: 'studies', ic: '📐', n: ['Étude / chantier', 'Study / works', 'Studio / cantiere'], u: ['étude', 'study', 'studio'], lines: [['eng', ['Ingénieur (jours)', 'Engineer (days)', 'Ingegnere (giorni)']], ['sub', ['Sous-traitance', 'Subcontractors', 'Subappalti']], ['mat', ['Matériaux, analyses', 'Materials, tests', 'Materiali, analisi']], ['trip', ['Déplacements', 'Travel', 'Spostamenti']]], out: () => 1, rev: r => r.budget, name: r => `${r.code || ''} ${r.title || ''}`, date: r => r.start, end: r => ['deliv', 'paid'].includes(r.status)},
  {mod: 'ingenierie', coll: 'protos', ic: '🛠', n: ['Prototype', 'Prototype', 'Prototipo'], u: ['prototype', 'prototype', 'prototipo'], lines: [['mat', ['Matériaux', 'Materials', 'Materiali']], ['parts', ['Pièces, moteurs, électronique', 'Parts, motors, electronics', 'Componenti, motori, elettronica']], ['sub', ['Atelier, soudure', 'Workshop, welding', 'Officina, saldatura']], ['test', ['Essais', 'Tests', 'Prove']]], out: () => 1, name: r => r.name, real: r => ({a: {}, tot: r.cost, out: 1}), end: r => r.stage === 'ready'},
  {mod: 'coop', coll: 'grants', ic: '🌍', n: ['Projet financé', 'Funded project', 'Progetto finanziato'], u: ['projet', 'project', 'progetto'], lines: [['staff', ['Personnel', 'Staff', 'Personale']], ['equip', ['Équipements, travaux', 'Equipment, works', 'Attrezzature, lavori']], ['act', ['Activités, formations', 'Activities, training', 'Attività, formazione']], ['trip', ['Déplacements', 'Travel', 'Spostamenti']], ['audit', ['Audit, banque, rapports', 'Audit, bank, reports', 'Revisione, banca, rapporti']]], out: () => 1, rev: r => r.granted || r.asked, name: r => r.call, date: r => r.deadline, end: r => r.status === 'closed'},
  {mod: 'transport', coll: 'runs', ic: '🚐', n: ['Course / navette', 'Run / shuttle', 'Corsa / navetta'], u: ['passager ou charge', 'passenger or load', 'passeggero o carico'], tab: 'runs', lines: tripLines(r => N(r.km) || N(G('lines', r.line).km)), days: () => 1, out: r => r.qty, rev: r => N(r.revenue) || N(r.qty) * N(r.price) || null, name: r => `${r.code || ''} ${App.fdate(r.date)}`, date: r => r.date, real: r => ({a: {}, rev: N(r.revenue)}), end: r => r.status === 'done'},
  {mod: 'vehicules', coll: 'trips', ic: '🚚', n: ['Course', 'Trip', 'Viaggio'], u: ['km', 'km', 'km'], tab: 'trips', lines: tripLines(kmOf), days: () => 1, out: kmOf, rev: r => r.price, name: r => `${App.fdate(r.date)} ${r.from || ''} → ${r.to || ''}`, date: r => r.date, real: r => ({a: {}, out: kmOf(r), rev: N(r.price)}), end: r => r.status === 'done'},
  {mod: 'livraisons', coll: 'tours', ic: '🗂', n: ['Tournée de livraison', 'Delivery tour', 'Giro di consegne'], u: ['livraison', 'delivery', 'consegna'], tab: 'plan', lines: tripLines(r => r.estKm, r => N(r.estFuel) ? [1, N(r.estFuel)] : null), days: () => 1, out: r => (r.stops || []).length || null, name: r => r.code, date: r => r.date, end: r => r.status === 'done'},
  {mod: 'reservations', coll: 'bookings', ic: '📅', n: ['Réservation', 'Booking', 'Prenotazione'], u: ['course', 'trip', 'viaggio'], tab: 'all', lines: tripLines(() => null), days: () => 1, out: () => 1, rev: r => r.price, name: r => `${r.ref || ''} ${r.name || ''}`, date: r => r.date, end: r => r.status === 'done'},
  {mod: MOD, coll: 'prev', ic: '🔮', n: ['Prévision libre', 'Free forecast', 'Previsione libera'], u: ['unité', 'unit', 'unità'], uf: r => r.unit, lines: [['raw', ['Matière principale (œufs, matière première, marchandise…)', 'Main input (eggs, raw material, goods…)', 'Materia principale (uova, materia prima, merce…)']], ['mat2', ['Autres matières', 'Other inputs', 'Altre materie']], ['pack', ['Emballages', 'Packaging', 'Confezioni']], ['trip', ['Transport', 'Transport', 'Trasporto']], ['serv', ['Services, loyers, taxes', 'Services, rent, taxes', 'Servizi, affitti, tasse']]], name: r => r.name, date: r => r.date, end: () => false}
];
function kmOf(t) { return N(t.km) || (N(t.kmEnd) && N(t.kmStart) ? t.kmEnd - t.kmStart : 0) || N(t.gpsKm) || null; }
function tripLines(km, fuel) { return [['vfuel', ['Carburant du véhicule (L)', 'Vehicle fuel (L)', 'Carburante del mezzo (L)'], r => (fuel && fuel(r)) || [litres(km(r)), rate('vfuel')]], ['driver', ['Conducteur', 'Driver', 'Autista']], ['toll', ['Péages, parking', 'Tolls, parking', 'Pedaggi, parcheggi']], ['load', ['Chargement', 'Loading', 'Carico e scarico']], ['maint', ['Entretien, pneus, usure', 'Servicing, tyres, wear', 'Manutenzione, gomme, usura']]]; }
const tid = t => t.mod + '|' + t.coll, typeOf = (m, c) => T.find(t => t.mod === m && t.coll === c), eid = (t, id) => tid(t) + '|' + id;
const lineP = (e, k) => { const l = ((e.plan || {}).lines || []).find(z => z.k === k); return l ? l.p : null; };
const lastP = (t, k) => { const r = find('rates', 'p|' + tid(t) + '|' + k); return r ? r.v : null; };
const COMMON = ['lab', 'fuel', 'oth'];

/* consommation des équipements déclarés pour ce type, sur la durée donnée */
function energy(t, days) {
  const o = {kwh: 0, wear: 0, src: {}, txt: []}; if (!days) return o;
  for (const e of DB.equip.filter(z => z.use === tid(t) && z.status !== 'off')) { const n = N(e.n) || 1;
    if ((e.src || 'el') === 'el') { const k = (N(e.kd) || N(e.w) * N(e.h) / 1000) * n * days; o.kwh += k; if (k) o.txt.push(`${e.name} : ${N(e.kd) ? App.num(e.kd) + ' kWh' : App.num(e.w, 0) + ' W × ' + App.num(e.h) + ' h'} × ${App.num(days)}`); }
    else o.src[e.src] = (o.src[e.src] || 0) + N(e.c) * N(e.h) * n * days;
    if (N(e.buy) && N(e.life)) o.wear += e.buy * n / e.life / 365 * days; }
  return o;
}
/* calcul complet : inp = {days, out, price, rev, kwh:{q,p}, l:{poste:{q,p}}} ; les cases vides prennent la valeur calculée ou la dernière utilisée */
function calc(t, rec, inp) {
  const l = inp.l || {}, days = has(inp.days) ? +inp.days : N(t.days && SAFE(() => t.days(rec))) || null, lines = [], miss = [];
  const add = (k, lab, q, p, sub) => { if (q == null && p == null) return; if (q == null) q = 1; if (p == null) { if (N(q)) miss.push(lab); lines.push({k, lab, q, p: null, a: null, sub}); return; } if (N(q) * N(p)) lines.push({k, lab, q, p, a: q * p, sub}); };
  const dq = {}, dp = {};
  for (const [k, lab, f] of t.lines) { const d = (f && SAFE(() => f(rec, days))) || [null, null], i = l[k] || {}, last = lastP(t, k);
    dq[k] = d[0]; dp[k] = d[1] != null ? d[1] : last;
    const q = has(i.q) ? +i.q : d[0], p = has(i.p) ? +i.p : (q != null ? dp[k] : null); if (q != null || has(i.p)) add(k, P(lab), q, p); }
  const li = l.lab || {}; if (has(li.q)) add('lab', x('l_lab'), +li.q, has(li.p) ? +li.p : rate('lab')); else if (has(li.p)) add('lab', x('l_lab'), 1, +li.p); dp.lab = rate('lab');
  const en = energy(t, days), ki = inp.kwh || {}, kwh = has(ki.q) ? +ki.q : en.kwh || null; dq.kwh = en.kwh || null; dp.kwh = rate('kwh');
  if (kwh) { const g = Math.min(100, Math.max(0, rate('genPct') || 0)) / 100, sub = has(ki.q) ? '' : en.txt.join(' ; ');
    if (g < 1) add('kwh', x('l_kwh'), kwh * (1 - g), has(ki.p) ? +ki.p : rate('kwh'), sub);
    if (g > 0) { if (rate('genL')) add('gen', x('l_gen'), kwh * g * rate('genL'), rate('genP') ?? rate('diesel')); else miss.push(x('t_genL')); } }
  for (const [s, q] of Object.entries(en.src)) if (q) add('e_' + s, x('t_' + s).split(',')[0], q, rate(s));
  const fi = l.fuel || {}; dp.fuel = rate('petrol'); if (has(fi.q)) add('fuel', x('l_fuel'), +fi.q, has(fi.p) ? +fi.p : rate('petrol')); else if (has(fi.p)) add('fuel', x('l_fuel'), 1, +fi.p);
  if (en.wear) add('wear', x('l_wear'), 1, en.wear);
  const oi = l.oth || {}; if (has(oi.p) || has(oi.q)) add('oth', x('l_oth'), has(oi.q) ? +oi.q : 1, has(oi.p) ? +oi.p : null);
  let tot = App.sum(lines, z => z.a); if (rate('ovh') && tot) { const a = tot * rate('ovh') / 100; lines.push({k: 'ovh', lab: `${x('l_ovh')} ${App.num(rate('ovh'))} %`, q: 1, p: a, a}); tot += a; }
  const dOut = N(t.out && SAFE(() => t.out(rec))) || null, out = has(inp.out) ? +inp.out : dOut, dPrice = N(t.price && SAFE(() => t.price(rec))) || null, dRev = N(t.rev && SAFE(() => t.rev(rec))) || null;
  const rev = has(inp.rev) ? +inp.rev : has(inp.price) && out ? inp.price * out : dRev || (dPrice && out ? dPrice * out : null);
  return {lines, tot, out, rev, days, miss: [...new Set(miss)], per: out && tot ? tot / out : null, mar: rev != null && tot ? rev - tot : null, dq, dp, dOut, dPrice, dRev, dDays: N(t.days && SAFE(() => t.days(rec))) || null};
}
function SAFE(f) { try { return f(); } catch (e) { return null; } }
const unit = (t, r) => { const u = t.uf && SAFE(() => t.uf(r)); return u || P(t.u); };
const M = n => App.money(n).replace(/ F$/, '');
const qn = (v, d) => v == null || v === '' ? '' : App.num(v, d ?? (Math.abs(v) < 1 ? 3 : Math.abs(v) < 100 ? 2 : 0));

/* ---------- encadré « Coût prévu » dans les formulaires ---------- */
let cur = null;
const css = document.createElement('style');
css.textContent = `.cxb{margin-top:16px;border:2px solid var(--ok);border-radius:14px;padding:12px;background:var(--card)}.cxb h3{margin:0 0 6px}.cxb .kpis{margin:0 0 8px;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))}.cxb .kpi,.cxs .kpi{padding:8px 10px}.cxb .kpi b,.cxs .kpi b{font-size:clamp(18px,5vw,23px)}
.cxl{display:grid;grid-template-columns:minmax(0,2.4fr) minmax(0,1fr) minmax(0,1.1fr) minmax(0,1.1fr);gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line)}.cxl input{min-height:40px;padding:4px 8px}.cxl b,.cxl i{text-align:right;font-style:normal}.cxl small{display:block;color:var(--mut)}.cxl.h{font-size:13px;color:var(--mut);font-weight:700}
@media(max-width:600px){.cxl{grid-template-columns:1fr 1fr 1fr}.cxl>span{grid-column:1/-1;font-weight:600}.cxl.h>span{display:none}}
.cxt{width:100%}.cxt td,.cxt th{padding:7px 5px;vertical-align:top}.cxt .n{white-space:nowrap}a.btn{text-decoration:none;color:inherit}.cxt small{white-space:normal;display:block;color:var(--mut)}.cxw{color:var(--bad);font-size:14px;margin:6px 0}.cxr{display:flex;flex-wrap:wrap;gap:8px}`;
document.head.appendChild(css);
const kp = r => (k => k.length ? `<div class="kpis">${k.join('')}</div>` : '')([r.tot ? `<div class="kpi"><b>${App.money(r.tot)}</b><span>${x('cxTot')}</span></div>` : '', r.per ? `<div class="kpi"><b>${App.money(r.per)}</b><span>${x('cxPer')} ${esc(r.u)}</span></div>` : '', r.mar != null ? `<div class="kpi ${r.mar < 0 ? 'bad' : ''}"><b>${App.money(r.mar)}${r.miss.length ? ' ⚠' : ''}</b><span>${x('cxMar')}</span></div>` : ''].filter(Boolean));
function panel(t) {
  const row = (k, lab) => `<div class="cxl" data-k="${k}"><span>${esc(lab)}</span><input type="number" step="any" min="0" inputmode="decimal" data-q aria-label="${esc(lab)} – ${x('cxQ')}"><input type="number" step="any" min="0" inputmode="decimal" data-p aria-label="${esc(lab)} – ${x('cxP')}"><b></b></div>`;
  const f = (k, lab) => `<div class="fld"><label>${lab}</label><input type="number" step="any" min="0" inputmode="decimal" data-i="${k}"></div>`;
  return `<div class="cxb"><h3>🧮 ${x('cxBox')}</h3><div data-res></div><p class="muted">${x('cxHint')}</p>
    <div class="cxl h"><span>${x('cxItem')}</span><i>${x('cxQ')}</i><i>${x('cxP')}</i><i>${x('cxA')}</i></div>
    ${t.lines.map(([k, lab]) => row(k, P(lab))).join('')}${row('lab', x('l_lab'))}${row('kwh', x('l_kwh'))}${row('fuel', x('l_fuel'))}${row('oth', x('l_oth'))}
    <div class="grid" style="margin-top:12px">${f('days', x('cxDays'))}${f('out', x('cxOut') + ` (<span data-u></span>)`)}${f('price', x('cxPrice'))}${f('rev', x('cxRev'))}</div></div>`;
}
function readPanel(box) {
  const v = e => e && e.value.trim() !== '' ? +e.value : '', inp = {l: {}};
  box.querySelectorAll('.cxl[data-k]').forEach(d => { const q = v(d.querySelector('[data-q]')), p = v(d.querySelector('[data-p]')); if (q !== '' || p !== '') { if (d.dataset.k === 'kwh') inp.kwh = {q, p}; else inp.l[d.dataset.k] = {q, p}; } });
  box.querySelectorAll('[data-i]').forEach(e => { const q = v(e); if (q !== '') inp[e.dataset.i] = q; }); return inp;
}
function bindPanel(box, t, recF, inp) {
  if (inp) { box.querySelectorAll('.cxl[data-k]').forEach(d => { const i = d.dataset.k === 'kwh' ? inp.kwh : (inp.l || {})[d.dataset.k]; if (i) { d.querySelector('[data-q]').value = i.q ?? ''; d.querySelector('[data-p]').value = i.p ?? ''; } }); box.querySelectorAll('[data-i]').forEach(e => { if (inp[e.dataset.i] != null) e.value = inp[e.dataset.i]; }); }
  const upd = () => {
    const rec = recF(), r = calc(t, rec, readPanel(box)); r.u = unit(t, rec); const ph = (e, v) => { e.placeholder = v == null || v === '' ? '' : String(Math.round(v * 1000) / 1000); };
    box.querySelectorAll('.cxl[data-k]').forEach(d => { const k = d.dataset.k; ph(d.querySelector('[data-q]'), r.dq[k]); ph(d.querySelector('[data-p]'), r.dp[k]); const z = r.lines.find(y => y.k === k), g = k === 'kwh' && r.lines.find(y => y.k === 'gen'); d.querySelector('b').textContent = z || g ? ((z && z.a == null) ? '?' : App.money(N(z && z.a) + N(g && g.a))) : ''; });
    const I = k => box.querySelector(`[data-i=${k}]`); ph(I('days'), r.dDays); ph(I('out'), r.dOut); ph(I('price'), r.dPrice); ph(I('rev'), r.dRev || (r.dPrice && r.out ? r.dPrice * r.out : null)); box.querySelector('[data-u]').textContent = r.u;
    const auto = r.lines.filter(z => /^(e_|wear|ovh)/.test(z.k));
    box.querySelector('[data-res]').innerHTML = kp(r) + (r.per ? `<p>${x('cxMin')} : <b>${App.money(r.per)}</b> / ${esc(r.u)}</p>` : '') + (r.miss.length ? `<p class="cxw">⚠ ${x('cxMiss')} : ${esc(r.miss.join(', '))}</p>` : '') + (auto.length ? `<p class="muted">${auto.map(z => `${esc(z.lab)} ${z.a == null ? '?' : App.money(z.a)}`).join(' · ')}</p>` : '');
    return r;
  };
  box.oninput = upd; box.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') e.preventDefault(); };
  return upd;
}
async function saveEst(t, rec, inp) {
  const r = calc(t, rec, inp); if (!r.tot && !r.miss.length) return;
  const old = find('est', eid(t, rec.id)) || {};
  await put('est', {...old, id: eid(t, rec.id), mod: t.mod, coll: t.coll, rec: rec.id, name: String(SAFE(() => t.name(rec)) || '').trim(), date: SAFE(() => t.date && t.date(rec)) || App.today(), at: App.today(), inp, plan: {tot: r.tot, out: r.out, rev: r.rev, miss: r.miss, u: unit(t, rec), lines: r.lines.map(({k, lab, q, p, a, sub}) => ({k, lab, q, p, a, ...(sub ? {sub} : {})}))}});
  /* dernier prix utilisé : proposé en gris la prochaine fois */
  for (const [k, i] of Object.entries(inp.l || {})) if (has(i.p) && !COMMON.includes(k)) await put('rates', {id: 'p|' + tid(t) + '|' + k, v: i.p, date: App.today()});
}
const O = {form: App.form, upsert: App.upsert, close: App.closeModal, tabs: App.tabs, remove: App.remove, writeMod: App.writeMod};
App.form = (coll, rec, opts) => {
  O.form.call(App, coll, rec, opts); cur = null; const t = App.mod && typeOf(App.mod.id, coll); if (!t) return;
  const fm = App.$('#modal form'), end = fm && [...fm.querySelectorAll('.row.end')].pop(); if (!end) return;
  const hold = document.createElement('div'); end.before(hold);
  if (!allowed()) { hold.innerHTML = `<p class="muted">🔒 ${x('cxLock')}</p>`; return; }
  const e = rec && rec.id && find('est', eid(t, rec.id));
  if (e) { hold.innerHTML = `<div class="cxb"><h3>🧮 ${x('cxBox')}</h3>${kp(view(t, rec, e).p)}<button type="button" class="ghost" data-sh>${x('cxSheet')}</button></div>`; hold.querySelector('[data-sh]').onclick = () => sheet(t, App.get(coll, rec.id) || rec); return; }
  hold.innerHTML = panel(t); const c = App.mod.collections.find(z => z.name === coll);
  const recF = () => { const r = {...(rec || {})}; for (const f of c.fields) { const el = !f.calc && fm.elements[f.k]; if (el && 'value' in el) r[f.k] = el.value; } return r; };
  const box = hold.firstElementChild, upd = bindPanel(box, t, recF); fm.addEventListener('input', ev => { if (!box.contains(ev.target)) upd(); }); fm.addEventListener('change', ev => { if (!box.contains(ev.target)) upd(); }); upd();
  /* fiche déjà existante : on n'enregistre une prévision que si l'utilisateur a rempli l'encadré */
  cur = {t, coll, box, isNew: !(rec && rec.id)};
};
App.upsert = async (coll, rec) => {
  const c = cur && cur.coll === coll ? cur : null, inp = c && readPanel(c.box); if (c) cur = null;
  const r = await O.upsert.call(App, coll, rec);
  if (c && App.mod && App.mod.id === c.t.mod) { const typed = Object.keys(inp.l).length || Object.keys(inp).length > 1; if (typed || c.isNew) { try { await saveEst(c.t, r, inp); } catch (e) { console.warn(e); } } }
  return r;
};
App.closeModal = () => { cur = null; O.close.call(App); };
const persist = App.persist;
App.persist = async name => { if (App.mod && App.mod.id === MOD && COL.includes(name)) DB[name] = App.data[name]; return persist.call(App, name); };

/* ---------- prévu / réel ---------- */
function view(t, rec, e) {
  const pl = (e && e.plan) || {lines: [], miss: []}, rl = (e && e.real) || {}, au = (t.real && SAFE(() => t.real(rec, e))) || {a: {}}, ended = !!rl.done || !!(t.end && SAFE(() => t.end(rec))), u = pl.u || unit(t, rec);
  const p = {tot: pl.tot || 0, per: pl.out && pl.tot ? pl.tot / pl.out : null, mar: pl.rev != null && pl.tot ? pl.rev - pl.tot : null, miss: pl.miss || [], u};
  const keys = [...new Set([...pl.lines.map(z => z.k), ...Object.keys(au.a || {}).filter(k => N(au.a[k])), ...Object.keys(rl.a || {})])];
  const rows = keys.filter(k => k !== 'ovh').map(k => { const z = pl.lines.find(y => y.k === k) || {}, d = t.lines.find(y => y[0] === k); let b = null, how = '';
    if (rl.a && has(rl.a[k])) b = +rl.a[k]; else if (k === 'kwh' && has(rl.kwh) && has(z.p)) b = rl.kwh * z.p; else if (k === 'lab' && has(rl.h) && has(z.p)) b = rl.h * z.p; else if (N((au.a || {})[k])) b = au.a[k]; else if (ended && z.a != null) { b = z.a; how = '≈ '; }
    return {k, lab: z.lab || (d ? P(d[1]) : x('l_' + k)), q: z.q, p: z.p, sub: z.sub, a: z.a ?? (z.k ? null : 0), b, how}; });
  if (has(rl.ex) && N(rl.ex)) rows.push({k: 'ex', lab: rl.exL || x('l_oth'), a: 0, b: +rl.ex, how: ''});
  const typed = rl.a && Object.values(rl.a).some(has) || has(rl.kwh) || has(rl.h) || has(rl.ex);
  let tot = App.sum(rows, z => z.b), one = false; const ov = pl.lines.find(z => z.k === 'ovh');
  if (N(au.tot) && !typed) { tot = N(au.tot); one = true; rows.forEach(z => { z.b = null; }); }
  else if (ov) { const base = pl.tot - ov.a, b = base && tot ? tot * ov.a / base : null; rows.push({k: 'ovh', lab: ov.lab, a: ov.a, b, how: '≈ '}); tot += N(b); }
  const out = has(rl.out) ? +rl.out : N(au.out) || (ended ? pl.out : null), rev = has(rl.rev) ? +rl.rev : N(au.rev) || (ended && pl.rev != null ? (pl.out && out ? pl.rev / pl.out * out : pl.rev) : null);
  return {p, rows, ended, one, r: {tot, out, rev, per: out && tot ? tot / out : null, mar: rev != null && tot && ended ? rev - tot : null}, out: pl.out, e, u};
}
function sheet(t, rec) {
  const e = find('est', eid(t, rec.id)), v = view(t, rec, e), nm = String(SAFE(() => t.name(rec)) || '').trim() || P(t.n), k = (b, l, c) => `<div class="kpi ${c || ''}"><b>${b}</b><span>${l}</span></div>`;
  const df = (a, b) => { const d = N(b) - N(a); return b == null || Math.round(d) === 0 ? '' : `<span class="${d > 0 ? 'bad' : ''}">${d > 0 ? '+' : '−'}${M(Math.abs(d))}</span>`; }, any = v.r.tot > 0;
  App.modal(`<div class="cxs"><h2>🧮 ${x('cxSheet')} – ${esc(nm)}</h2>
    <div class="kpis">${e ? k(App.money(v.p.tot), x('cxPlan')) : ''}${any ? k(App.money(v.r.tot), x('cxReal'), e && v.ended && v.r.tot > v.p.tot ? 'bad' : '') : ''}${v.p.per ? k(App.money(v.p.per), `${x('cxPlan')} ${x('cxPer')} ${esc(v.u)}`) : ''}${v.ended && v.r.per ? k(App.money(v.r.per), `${x('cxReal')} ${x('cxPer')} ${esc(v.u)}`) : ''}${v.p.mar != null ? k(App.money(v.p.mar), x('cxMar'), v.p.mar < 0 ? 'bad' : '') : ''}${v.r.mar != null ? k(App.money(v.r.mar), x('cxMarR'), v.r.mar < 0 ? 'bad' : '') : ''}</div>
    ${e && !v.ended ? `<p class="muted">${x('cxRun')}</p>` : ''}${v.p.miss.length ? `<p class="cxw">⚠ ${x('cxMiss')} : ${esc(v.p.miss.join(', '))}</p>` : ''}
    ${v.rows.length ? `<table class="cxt"><thead><tr><th>${x('cxItem')}</th><th class="n">${x('cxPlan')}</th>${v.one ? '' : `<th class="n">${x('cxReal')}</th>${v.ended ? `<th class="n">${x('cxDiff')}</th>` : ''}`}</tr></thead><tbody>${v.rows.map(z => `<tr><td>${esc(z.lab)}${z.q != null && z.p != null && z.q !== 1 ? `<small>${qn(z.q)} × ${qn(z.p)}</small>` : ''}${z.sub ? `<small>${esc(z.sub)}</small>` : ''}</td><td class="n">${z.a == null ? '?' : M(z.a)}</td>${v.one ? '' : `<td class="n">${z.b == null ? `<small>${x('cxToReg')}</small>` : z.how + M(z.b)}</td>${v.ended ? `<td class="n">${df(z.a, z.b)}</td>` : ''}`}</tr>`).join('')}</tbody></table>${v.rows.some(z => z.how) && !v.one ? `<p class="muted">${x('cxApp')}</p>` : ''}` : `<p class="muted">${x('cxNoEst')}</p>`}
    <p>${v.out ? `${x('cxOut')} : <b>${qn(v.out)}</b> ${esc(v.u)}` : ''}${v.r.out && v.ended ? ` · ${x('cxOutR')} : <b>${qn(v.r.out)}</b>` : ''}</p>
    <div class="cxr">${e ? `<button class="pri" data-a="real">${x('cxDoReal')}</button>` : ''}<button class="ghost" data-a="redo">${x(e ? 'cxRedo' : 'cxDo')}</button><button class="ghost" data-a="x">${App.t('close')}</button></div></div>`, s => {
    s.querySelectorAll('[data-a]').forEach(b => { b.onclick = () => b.dataset.a === 'x' ? App.closeModal() : b.dataset.a === 'real' ? real(t, rec, v) : redo(t, rec, e); }); });
}
function redo(t, rec, e) {
  App.modal(`<form class="frm"><h2>${esc(P(t.n))} – ${esc(SAFE(() => t.name(rec)) || '')}</h2>${panel(t)}<div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const box = s.querySelector('.cxb'); bindPanel(box, t, () => rec, e && e.inp)(); s.querySelector('[data-x]').onclick = () => sheet(t, rec);
    s.querySelector('form').onsubmit = async ev => { ev.preventDefault(); await saveEst(t, rec, readPanel(box)); App.toast(App.t('saved')); App.render(); sheet(t, rec); }; });
}
function real(t, rec, v) {
  const rl = v.e.real || {}, f = (k, l, val, ph) => `<div class="fld"><label>${esc(l)}</label><input type="number" step="any" min="0" inputmode="decimal" data-r="${k}" value="${esc(val ?? '')}" placeholder="${ph != null ? Math.round(ph * 100) / 100 : ''}"></div>`, a = rl.a || {};
  const rows = v.rows.filter(z => !['ovh', 'ex'].includes(z.k) && !(z.k === 'kwh' && has(z.p)) && !(z.k === 'lab' && has(z.p)));
  App.modal(`<form class="frm"><h2>${x('cxDoReal')}</h2><p class="muted">${x('cxRealH')}</p><div class="grid">${v.rows.some(z => z.k === 'kwh' && has(z.p)) ? f('kwh', '⚡ ' + x('cxKwhR'), rl.kwh) : ''}${v.rows.some(z => z.k === 'lab' && has(z.p)) ? f('h', x('cxHR'), rl.h) : ''}
    ${rows.map(z => f('a:' + z.k, `${z.lab} – ${x('cxAmt')}`, a[z.k], z.b ?? z.a)).join('')}<div class="fld"><label>${x('cxExL')}</label><input data-r="exL" value="${esc(rl.exL || '')}"></div>${f('ex', x('cxExA'), rl.ex)}${f('out', `${x('cxOutR')} (${v.u})`, rl.out, v.r.out)}${f('rev', x('cxRevR'), rl.rev, v.r.rev)}</div>
    <label class="ck"><input type="checkbox" data-done${v.ended ? ' checked' : ''}> ${x('cxDone')}</label><div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    s.querySelector('[data-x]').onclick = () => sheet(t, rec);
    s.querySelector('form').onsubmit = async ev => { ev.preventDefault(); const o = {a: {}, done: s.querySelector('[data-done]').checked ? 1 : 0};
      s.querySelectorAll('[data-r]').forEach(i => { const w = i.value.trim(); if (w === '') return; const k = i.dataset.r; if (k === 'exL') o.exL = w; else if (k.startsWith('a:')) o.a[k.slice(2)] = +w; else o[k] = +w; });
      await put('est', {...v.e, real: o}); App.toast(App.t('saved')); App.render(); sheet(t, rec); }; });
}

/* ---------- vues ---------- */
const typesHere = () => T.filter(t => t.mod === App.mod.id);
function prodView() {
  const ts = typesHere(), rs = ts.flatMap(t => D(t.coll).map(r => { const e = find('est', eid(t, r.id)); return {t, r, e, v: view(t, r, e), d: SAFE(() => t.date && t.date(r)) || ''}; })).sort((a, b) => a.d > b.d ? -1 : 1).slice(0, 200);
  return {html: App.box('cxWhat', `<div class="cxr">${ts.map((t, i) => `<button class="ghost" data-new="${i}">${t.ic} ${esc(P(t.n))}</button>`).join('')}</div><p class="muted">${x('cxWhatH')}</p>`) +
    App.box('cxList', rs.length ? `<div class="bar"><button class="ghost" data-csv>CSV</button></div><div class="scroll"><table class="stack"><thead><tr><th>${x('cxItem')}</th><th>${x('cxPlan')}</th><th>${x('cxReal')}</th><th>1 =</th><th>${x('cxMar')}</th></tr></thead><tbody>${rs.map((z, i) => `<tr data-o="${i}" tabindex="0"><td data-l="${x('cxItem')}">${z.t.ic} <b>${esc(SAFE(() => z.t.name(z.r)) || '—')}</b></td><td class="n" data-l="${x('cxPlan')}">${z.e ? App.money(z.v.p.tot) : x('cxNoEst')}</td><td class="n ${z.e && z.v.ended && z.v.r.tot > z.v.p.tot ? 'bad' : ''}" data-l="${x('cxReal')}">${z.v.r.tot ? App.money(z.v.r.tot) : ''}</td><td class="n" data-l="${x('cxPer')} ${esc(z.v.u)}">${App.money((z.v.ended && z.v.r.per) || z.v.p.per)}</td><td class="n" data-l="${x(z.v.r.mar != null ? 'cxMarR' : 'cxMar')}">${App.money(z.v.r.mar ?? z.v.p.mar)}</td></tr>`).join('')}</tbody></table></div>` : `<p class="muted">${x('cxNoList')}</p>`),
    bind(root) {
      root.querySelectorAll('[data-new]').forEach(b => { b.onclick = () => { const t = ts[+b.dataset.new], c = App.mod.collections.find(z => z.name === t.coll); if (t.tab) App.go(t.tab); else App.form(t.coll, c.tab && c.tab.newRec ? c.tab.newRec() : null, (App.mod.formOpts || {})[t.coll]); }; });
      root.querySelectorAll('[data-o]').forEach(r => { const z = rs[+r.dataset.o], o = () => sheet(z.t, z.r); r.onclick = o; r.onkeydown = e => { if (e.key === 'Enter') o(); }; });
      const cs = root.querySelector('[data-csv]'); if (cs) cs.onclick = () => App.download(`CAPROFIS_${App.mod.code}_couts_${App.today()}.csv`, App.csvText([x('cxDate'), x('cxKind'), x('cxItem'), x('cxPlan'), x('cxReal'), x('cxOut'), x('cxUnit'), x('cxMar'), x('cxMarR')], rs.map(z => [App.fdate(z.d), P(z.t.n), SAFE(() => z.t.name(z.r)), z.e ? Math.round(z.v.p.tot) : '', z.v.r.tot ? Math.round(z.v.r.tot) : '', z.v.out ?? '', z.v.u, z.v.p.mar == null ? '' : Math.round(z.v.p.mar), z.v.r.mar == null ? '' : Math.round(z.v.r.mar)])), 'text/csv;charset=utf-8');
    }};
}
const SRC = [opt('el', 'Électricité', 'Electricity', 'Energia elettrica'), opt('petrol', 'Essence', 'Petrol', 'Benzina'), opt('diesel', 'Gasoil', 'Diesel', 'Gasolio'), opt('gas', 'Gaz', 'Gas', 'Gas'), opt('wood', 'Bois / charbon', 'Wood / charcoal', 'Legna / carbone')];
const useOpts = m => T.filter(t => !m || t.mod === m).map(t => ({v: tid(t), l: `${t.ic} ${P(t.n)}`}));
const eqF = m => [{k: 'name', l: 'cxEqN', req: true, list: true}, {k: 'use', l: 'cxUse', t: 'select', req: true, opts: () => useOpts(m), list: true}, {k: 'src', l: 'cxSrc', t: 'select', req: true, opts: SRC, list: true}, {k: 'w', l: 'cxW', t: 'num'}, {k: 'h', l: 'cxH', t: 'num'}, {k: 'kd', l: 'cxKd', t: 'num', help: 'cxKdH'}, {k: 'c', l: 'cxC', t: 'num', help: 'cxCH'}, {k: 'n', l: 'cxNb', t: 'num'}, {k: 'buy', l: 'cxBuy', t: 'money'}, {k: 'life', l: 'cxLife', t: 'num', help: 'cxLifeH'}, {k: 'day', l: 'cxDayC', t: 'money', list: true, calc: e => dayCost(e)}];
function dayCost(e) { const n = N(e.n) || 1, el = (e.src || 'el') === 'el', q = el ? N(e.kd) || N(e.w) * N(e.h) / 1000 : N(e.c) * N(e.h), p = rate(el ? 'kwh' : e.src); return p == null ? '' : q * n * p + (N(e.buy) && N(e.life) ? e.buy * n / e.life / 365 : 0); }
function eqForm(rec) {
  const m = App.mod.id === MOD ? '' : App.mod.id, F = eqF(m).filter(f => !f.calc); rec = {src: 'el', n: 1, use: (useOpts(m)[0] || {}).v, ...rec};
  App.modal(`<form class="frm"><h2>⚡ ${x('cxEqS')}</h2><p class="muted">${x('cxEqH')}</p><div class="grid">${F.map(f => App.fieldInput(f, rec[f.k])).join('')}</div><div class="row end">${rec.id ? `<button type="button" class="danger left" data-del>${App.t('del')}</button>` : ''}<button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form'); s.querySelector('[data-x]').onclick = App.closeModal;
    if (rec.id) s.querySelector('[data-del]').onclick = async () => { if (await App.ask(App.t('confirmDel'))) { DB.equip = DB.equip.filter(z => z.id !== rec.id); if (App.mod.id === MOD) App.data.equip = DB.equip; await tx('readwrite', st => { st.put(DB.equip, 'equip'); }); App.toast(App.t('deleted')); App.render(); } };
    fm.onsubmit = async e => { e.preventDefault(); const r = {...rec}; for (const f of F) { let v = fm.elements[f.k].value.trim(); if ((f.t === 'num' || f.t === 'money') && v !== '') v = +v; r[f.k] = v; } await put('equip', r); App.closeModal(); App.toast(App.t('saved')); App.render(); }; });
}
function eqView() {
  const all = App.mod.id === MOD, es = DB.equip.filter(e => all || String(e.use).startsWith(App.mod.id + '|')), nm = e => { const t = T.find(z => tid(z) === e.use); return t ? `${t.ic} ${P(t.n)}` : ''; };
  return {html: App.box('cxEq', `<p class="muted">${x('cxEqH')}</p><button class="pri" data-add>+ ${x('cxEqS')}</button>${es.length ? `<div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>${x('cxEqN')}</th><th>${x('cxUse')}</th><th>${x('cxSrc')}</th><th>${x('cxDayC')}</th></tr></thead><tbody>${es.map(e => `<tr data-e="${esc(e.id)}" tabindex="0"><td data-l="${x('cxEqN')}"><b>${esc(e.name)}</b></td><td data-l="${x('cxUse')}">${esc(nm(e))}</td><td data-l="${x('cxSrc')}">${esc(App.lbl(SRC, e.src))}${(e.src || 'el') === 'el' ? ` · ${App.num(N(e.kd) || N(e.w) * N(e.h) / 1000)} kWh` : ''}</td><td class="n" data-l="${x('cxDayC')}">${dayCost(e) === '' ? '?' : App.money(dayCost(e))}</td></tr>`).join('')}</tbody></table></div>` : ''}`),
    bind(root) { root.querySelector('[data-add]').onclick = () => eqForm({}); root.querySelectorAll('[data-e]').forEach(r => { const o = () => eqForm(find('equip', r.dataset.e)); r.onclick = o; r.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
}
function rateForm(k, u) {
  const r = find('rates', k) || {};
  App.modal(`<form class="frm"><h2>${esc(x('t_' + k))}</h2><div class="grid"><div class="fld"><label>${x('cxVal')} (${u})</label><input name="v" type="number" step="any" min="0" inputmode="decimal" value="${esc(r.v ?? '')}"></div>${App.fieldInput({k: 'src', l: 'cxSource'}, r.src)}${App.fieldInput({k: 'date', l: 'cxDate', t: 'date'}, r.date || App.today())}</div><div class="row end"><button type="button" class="ghost" data-x>${App.t('cancel')}</button><button class="pri">${App.t('save')}</button></div></form>`, s => {
    const fm = s.querySelector('form'); s.querySelector('[data-x]').onclick = App.closeModal;
    fm.onsubmit = async e => { e.preventDefault(); const v = fm.elements.v.value.trim(); await put('rates', {...r, id: k, v: v === '' ? '' : +v, src: fm.elements.src.value.trim(), date: fm.elements.date.value}); App.closeModal(); App.toast(App.t('saved')); App.render(); }; });
}
function rateView() {
  return {html: App.box('cxRates', `<p class="muted">${x('cxRatesH')}</p><table class="cxt"><tbody>${RATES.map(([k, u]) => { const r = find('rates', k) || {}, v = rate(k); return `<tr data-t="${k}" tabindex="0" style="cursor:pointer"><td>${esc(x('t_' + k))}${v != null && r.src ? `<small>${esc(r.src)} ${r.date ? App.fdate(r.date) : ''}</small>` : ''}</td><td class="n">${v == null ? `<small>${x('cxEmpty')}</small>` : `<b>${App.num(v)}</b>`} <small>${u}</small></td></tr>`; }).join('')}</tbody></table>`) +
    App.box('cxRef', `<p class="muted">${x('cxRefH')}</p><table class="cxt"><tbody>${REFV.map((r, i) => `<tr><td>${esc(x('t_' + r[0]))}<small>${esc([r[4], r[5] && x(r[5])].filter(Boolean).join(', '))}</small><small>${esc(r[2])}, ${r[3].slice(5, 7)}/${r[3].slice(0, 4)}</small></td><td class="n"><b>${App.num(r[1])}</b></td><td class="n"><button class="ghost" data-ref="${i}">${x('cxUseB')}</button></td></tr>`).join('')}</tbody></table>`),
    bind(root) { root.querySelectorAll('[data-t]').forEach(r => { const z = RATES.find(y => y[0] === r.dataset.t), o = () => rateForm(z[0], z[1]); r.onclick = o; r.onkeydown = e => { if (e.key === 'Enter') o(); }; });
      root.querySelectorAll('[data-ref]').forEach(b => { b.onclick = async () => { const r = REFV[+b.dataset.ref]; await put('rates', {...(find('rates', r[0]) || {}), id: r[0], v: r[1], src: r[2], date: r[3]}); App.toast(App.t('saved')); App.render(); }; }); }};
}
const join = (...v) => ({html: v.map((z, i) => `<div data-v="${i}">${z.html}</div>`).join(''), bind: root => v.forEach((z, i) => z.bind && z.bind(root.querySelector(`[data-v="${i}"]`)))});
App.tabs = () => { const a = O.tabs.call(App); if (!App.mod || App.mod.id === MOD || !typesHere().length) return a;
  if (App.mod.tabFilter && !a.some(t => t.id === 'settings')) return a; /* Académie : étudiants et visiteurs ne voient pas les coûts */
  const i = a.findIndex(t => t.id === 'files' || t.id === 'settings'); a.splice(i < 0 ? a.length : i, 0, {id: 'cx', l: 'cxTab', title: 'cxTabT', icon: '🧮', admin: true, view: () => join(prodView(), eqView(), rateView())}); return a; };
/* fiche supprimée : la prévision est masquée partout car elle n'est lue qu'avec sa fiche ; restauration : relire la base */
App.writeMod = async (def, o) => { await O.writeMod.call(App, def, o); if (def.id === MOD || def.id === 'livraisons') await load(); };

/* ---------- section « Coûts et prévisions » ---------- */
function overView() {
  const es = DB.est.filter(e => e.mod !== MOD).sort((a, b) => a.date > b.date ? -1 : 1), realT = e => { const r = e.real || {}; return App.sum(Object.values(r.a || {}), z => z) + N(r.ex) + (has(r.kwh) ? N(r.kwh) * N(lineP(e, 'kwh')) : 0) + (has(r.h) ? N(r.h) * N(lineP(e, 'lab')) : 0); };
  const by = {}; es.forEach(e => { by[e.mod] = (by[e.mod] || 0) + N((e.plan || {}).tot); }); const empty = ['kwh', 'lab', 'petrol'].filter(k => rate(k) == null).length;
  const shown = App.enabled().map(m => m.id);
  return {html: App.kpis([{v: es.length, l: 'cxProd', c: 'a'}, {v: DB.equip.length, l: 'cxEq'}, {v: empty, l: 'cxNoPrice', c: empty ? 'bad' : ''}]) +
    App.box('cxWhat', `<div class="cxr">${T.filter(t => t.mod !== MOD && shown.includes(t.mod)).map(t => `<a class="btn" href="#${t.mod}/cx">${t.ic} ${esc(P(t.n))}</a>`).join('')}<a class="btn" href="#${MOD}/prev">🔮 ${x('cxFree')}</a></div>`) +
    App.box('cxTot', App.bars(Object.entries(by).sort((a, b) => b[1] - a[1]).map(([m, v]) => [App.tl((App.mods.find(z => z.id === m) || {}).title) || m, v]), App.money)) +
    App.box('cxList', es.length ? `<div class="scroll"><table class="stack"><thead><tr><th>${x('cxDate')}</th><th>${x('cxItem')}</th><th>${x('cxPlan')}</th><th>1 =</th></tr></thead><tbody>${es.slice(0, 100).map(e => { const t = typeOf(e.mod, e.coll), p = e.plan || {}; return `<tr data-m="${esc(e.mod)}" tabindex="0"><td data-l="${x('cxDate')}">${App.fdate(e.date)}</td><td data-l="${x('cxItem')}">${t ? t.ic : ''} ${esc(e.name)}</td><td class="n" data-l="${x('cxPlan')}">${App.money(p.tot)}</td><td class="n" data-l="${x('cxPer')} ${esc(p.u)}">${p.out && p.tot ? App.money(p.tot / p.out) : ''}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="muted">${x('cxNoList')}</p>`),
    bind(root) { root.querySelectorAll('[data-m]').forEach(r => { const o = () => { location.hash = r.dataset.m + '/cx'; }; r.onclick = o; r.onkeydown = e => { if (e.key === 'Enter') o(); }; }); }};
}
App.register({id: MOD, code: 'COU', icon: '🧮', color: '#13795b', version: '1.0 – 2026-12-24', noFiles: true, title: {fr: 'Coûts et prévisions', en: 'Costs and forecasts', it: 'Costi e previsioni'},
  desc: {fr: 'Coût prévu et réel de chaque production, énergie, tarifs', en: 'Expected and actual cost of each production, energy, rates', it: 'Costo previsto e reale di ogni produzione, energia, tariffe'}, settingsFields: [],
  collections: [
    {name: 'prev', label: 'cxFreeS', tab: {newRec: () => ({date: App.today()})}, fields: [{k: 'name', l: 'cxEqN', req: true, list: true, help: 'cxFreeH'}, {k: 'date', l: 'cxDate', t: 'date', list: true}, {k: 'unit', l: 'cxUnit', list: true, help: 'uHelp'}, {k: 'totC', l: 'cxPlan', t: 'money', list: true, calc: r => ((find('est', eid(typeOf(MOD, 'prev'), r.id)) || {}).plan || {}).tot ?? ''}, {k: 'note', l: 'note', t: 'textarea', wide: true}]},
    {name: 'rates', label: 'cxRate', fields: [{k: 'id', l: 'cxRate', list: true}, {k: 'v', l: 'cxVal', t: 'num', list: true}, {k: 'src', l: 'cxSource', list: true}, {k: 'date', l: 'cxDate', t: 'date', list: true}]},
    {name: 'equip', label: 'cxEqS', fields: eqF('')},
    {name: 'est', label: 'cxFreeS', fields: [{k: 'name', l: 'cxItem', list: true}, {k: 'date', l: 'cxDate', t: 'date', list: true}]}],
  init: async () => { await load(); COL.forEach(c => { App.data[c] = DB[c]; }); },
  tabs: [{id: 'dash', l: 'cxPlan', title: 'cxTabT', icon: '◔', admin: true, view: overView}, {id: 'prev', l: 'cxFreeS', title: 'cxFree', icon: '🔮', admin: true, view: () => prodView()}, {id: 'eq', l: 'cxEqS', title: 'cxEq', icon: '⚡', admin: true, view: eqView}, {id: 'rates', l: 'cxRate', title: 'cxRates', icon: '💲', admin: true, view: rateView}],
  i18n: tri({appName: ['CAPROFIS Coûts', 'CAPROFIS Costs', 'CAPROFIS Costi'], note: ['Note', 'Note', 'Note'], uHelp: ['ex. poussin, kg, sac, pièce', 'e.g. chick, kg, bag, piece', 'es. pulcino, kg, sacco, pezzo']})});
/* les données sont relues avant l'ouverture de chaque section */
const route = App.route; let ready = null;
App.route = async function () { ready = ready || load(); await ready; return route.apply(App, arguments); };
App.Costs = {types: T, calc, view, db: DB, load, sheet};
})();
