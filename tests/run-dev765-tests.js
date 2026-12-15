/* DEV765 — Book des entreprises : responsables saisis dans le formulaire en ligne (JotForm) mais non recopiés
 * dans la convention par l'ancien import, restaurés en lecture seule (DEV528) dans les lignes du Book. Données fictives. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert'), crypto = require('crypto');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const J = x => JSON.parse(JSON.stringify(x));
let n = 0; const test = (nom, fn) => { fn(); n++; console.log('ok - ' + nom); };

function ctx(accesRows, tampon, ecrits) {
  const cache = {};
  const k = { console: { log() {} }, JSON, Math, Date, Object, Array, String, Number, Error, RegExp, isFinite, encodeURIComponent,
    EUC_DEV190E_INDEX_TABLE_: 'IDX', EUC_DEV190I_TABLE_: 'DETAIL', EUC_CONVENTION_ACCES_TABLE_: 'ACCES',
    EUC_DEV368_year: v => String(v || '2026-2027'),
    EUC_DEV368_catalog: () => ({ classes: [{ famille: 'BACPRO', classeId: 28, classe: 'TCAR', periodes: [{ id: 65, libelle: 'PFMP n°1' }] }] }),
    EUC_DEV190G_fastRecords_: t => t === 'ACCES' ? accesRows : [],
    EUC_IMPORT_lireRecords_: () => [],
    EUC_DEV519_referenceRows_: () => tampon,
    EUC_DEV520_firstText_: (...xs) => xs.map(x => String(x || '').trim()).find(Boolean) || '',
    EUC_ENT_grist: (m) => { if (m !== 'get') ecrits.push(m); return { records: [] }; },
    Utilities: { base64EncodeWebSafe: b => Buffer.from(b).toString('base64'), computeDigest: (a, v) => Array.from(crypto.createHash('sha256').update(String(v)).digest()), DigestAlgorithm: { SHA_256: 1 }, sleep() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperties() {} }) },
    CacheService: { getScriptCache: () => ({ get: key => cache[key] || null, put: (key, v) => { cache[key] = v; } }) },
    EUC_LIEN_: () => 'https://exemple.invalid/' };
  vm.createContext(k);
  ['apps-script/EUC_PFMP_DEV441_AccesPpGeocodage.js', 'apps-script/EUC_PFMP_DEV528_JotFormContacts.js'].forEach(f => vm.runInContext(read(f), k, { filename: f }));
  return k;
}
const convention = o => ({ id: 847, fields: Object.assign({ Annee_scolaire: '2026-2027', Classe_convention: 28, Periode: 65, Eleve: 7, Entreprise_raison_sociale: 'CARROSSERIE FICTIVE',
  Entreprise_siret: '11122233300012', Entreprise_adresse: '1 AVENUE TEST', Entreprise_code_postal: '06700', Entreprise_commune: 'SAINT-LAURENT-DU-VAR',
  Responsable_nom: '', Responsable_telephone: '', Responsable_courriel: '', Tuteur_nom: 'Tuteur Fictif', Tuteur_telephone: '04 00 00 00 01', Tuteur_courriel: 'tuteur@exemple.invalid' }, o) });
const raw = { 'N° SIRET (France)': '11122233300012', 'Nom du responsable': 'Responsable Fictif', 'Téléphone entreprise': '04 00 00 00 02', "Adresse e-mail de l'entreprise": 'direction@exemple.invalid' };
const saisie = o => Object.assign({ id: 9, Decision: 'VALIDEE', Eleve_match_id: 7, Classe_match_id: 28, SIRET_normalise: '11122233300012', Raw_JSON: JSON.stringify(raw) }, o);

test('convention sans responsable : le responsable saisi en ligne par l’élève remonte dans le Book ; rien n’est écrit', () => {
  const ecrits = [], acces = [convention()];
  const l = J(ctx(acces, [saisie()], ecrits).EUC_DEV513_geoAccessDetails_({ annee: '2026-2027' }))[0].lignes[0];
  assert.equal(l.contactEntreprise, 'Responsable Fictif'); assert.equal(l.telephoneEntreprise, '04 00 00 00 02'); assert.equal(l.courrielEntreprise, 'direction@exemple.invalid');
  assert.equal(l.tuteurEntreprise, 'Tuteur Fictif', 'tuteur inchangé');
  assert.deepEqual(ecrits, [], 'aucune écriture Grist');
  assert.equal(acces[0].fields.Responsable_nom, '', 'la ligne lue n’est pas modifiée (copie)');
});

test('responsable déjà saisi dans la convention : jamais remplacé ; saisie non validée : jamais reprise', () => {
  const a = J(ctx([convention({ Responsable_nom: 'Déjà Saisi', Responsable_telephone: '04 00 00 00 03', Responsable_courriel: 'deja@exemple.invalid' })], [saisie()], []).EUC_DEV513_geoAccessDetails_({ annee: '2026-2027' }))[0].lignes[0];
  assert.equal(a.contactEntreprise.trim(), 'Déjà Saisi'); assert.equal(a.telephoneEntreprise, '04 00 00 00 03');
  const b = J(ctx([convention()], [saisie({ Decision: 'A_CONTROLER', Importer: false })], []).EUC_DEV513_geoAccessDetails_({ annee: '2026-2027' }))[0].lignes[0];
  assert.equal(b.contactEntreprise, ''); assert.equal(b.telephoneEntreprise, '');
});

test('autre élève ou autre entreprise (changement d’entreprise) : aucune reprise ; cache du Book renouvelé', () => {
  const l = J(ctx([convention()], [saisie({ Eleve_match_id: 99 })], []).EUC_DEV513_geoAccessDetails_({ annee: '2026-2027' }))[0].lignes[0];
  assert.equal(l.contactEntreprise, '');
  const autre = J(ctx([convention({ Entreprise_siret: '99988877700011' })], [saisie()], []).EUC_DEV513_geoAccessDetails_({ annee: '2026-2027' }))[0].lignes[0];
  assert.equal(autre.contactEntreprise, '', 'le responsable de la première entreprise n’est jamais prêté à la nouvelle');
  assert.match(read('apps-script/EUC_PFMP_DEV538_BookQuotas.js'), /JSON\.stringify\(\{v:5,rev:rev,q:extra\}\)/);
});

console.log('\n' + n + ' tests DEV765 réussis.');
