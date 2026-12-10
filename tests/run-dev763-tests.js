'use strict';
/* DEV763 — rupture puis convention de remplacement : le tableau de suivi (et donc les ordres de mission)
 * ne reprend jamais l'entreprise d'un dépôt devenu dossier interrompu ; la rupture reste visible. Données fictives. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let n = 0; const test = (nom, fn) => { fn(); n++; console.log('ok - ' + nom); };
const m = { console, JSON, Math, Date, Object, Array, String, Number, Error };
vm.createContext(m);
['apps-script/EUC_SUIVI2_Moteur.js', 'apps-script/EUC_DEV753_Ruptures.js', 'apps-script/EUC_SUIVI2_Enseignants.js'].forEach(f => vm.runInContext(read(f), m, { filename: f }));
const R = (id, fields) => ({ id, fields });
function suivi(dossiers, jotform) {
  const src = { annees: [R(1, { Code: '2026-2027' })], classes: [R(11, { Nom: '1MVA1' })], diplomes: [], dossiers, pdif: [], entreprises: [], types: [], affectations: [], professeurs: [], classesProfs: [], apprentissage: [],
    periodes: [R(100, { Annee_scolaire: 1, Classes_concernees: ['L', 11], Date_debut: '2026-11-23', Date_fin: '2026-12-18' })],
    eleves: [R(20, { Nom: 'KAPPA', Prenom: 'Kim', Classe: 11, Annee_scolaire: 1 })], jotform: jotform || [] };
  const mod = m.EUC_SUIVI2_calculer_(src, '2026-2027', '2026-12-10');
  const r = mod.classes[0].periodes[0].resume;
  return { statut: r.statuts[20] || 'SANS', fiche: JSON.parse(JSON.stringify(r.fiches[20] || null)), annulee: r.annulees.indexOf(20) >= 0, gardeFou: mod.gardeFou };
}
/* Dépôt en ligne validé, devenu dossier (même numéro) puis corrigé avec la nouvelle entreprise. */
const depot = o => R(840, Object.assign({ Eleve_match_id: 20, Submission_ID: 'SECOURS-PFMP-2026-S9001', Decision: 'VALIDEE', SIRET_statut: 'VERIFIE', SIRET_normalise: '22233344400012',
  Entreprise_saisie: 'GARAGE NOUVEAU', Date_debut_brut: '2026-11-23', Date_fin_brut: '2026-12-18' }, o));
const origine = o => R(500, Object.assign({ Eleve: 20, Periode: 100, Numero_enregistrement: 'PFMP-2026-S9001', Statut_administratif: 'INTERROMPUE', Revoked: true,
  Entreprise_raison_sociale: 'GARAGE ANCIEN', Entreprise_siret: '11122233300012', Date_debut: '2026-11-23', Date_fin: '2026-12-18', Date_fin_reelle: '2026-12-05', Motif_interruption: 'changement d’entreprise' }, o));
const remplacement = o => R(501, Object.assign({ Eleve: 20, Periode: 100, Numero_enregistrement: 'PFMP-2026-009001', Statut_administratif: 'A_COMPLETER_ENTREPRISE', Convention_origine: 500,
  Date_debut: '2026-12-08', Date_fin: '2026-12-18' }, o));

test('rupture enregistrée, remplacement pas encore complété : plus « Convention enregistrée » avec l’entreprise du dépôt, la rupture est affichée', () => {
  const s = suivi([origine(), remplacement()], [depot()]);
  assert.equal(s.statut, 'SANS', 'le dépôt devenu dossier interrompu ne vaut plus convention');
  assert.equal(s.fiche.entreprise, '', 'aucune entreprise reprise pour un ordre de mission');
  assert.equal(s.fiche.remplacement, true);
  assert.equal(s.fiche.ruptures.length, 1); assert.equal(s.fiche.ruptures[0].entreprise, 'GARAGE ANCIEN'); assert.equal(s.fiche.ruptures[0].fin, '2026-12-05');
});

test('remplacement complété : la nouvelle entreprise est retenue (tableau et ordres de mission), la rupture rappelée dessous', () => {
  const s = suivi([origine(), remplacement({ Statut_administratif: 'ENREGISTREE', Entreprise_raison_sociale: 'GARAGE NOUVEAU', Entreprise_siret: '22233344400012' })], [depot()]);
  assert.equal(s.statut, 'AVEC'); assert.equal(s.fiche.entreprise, 'GARAGE NOUVEAU'); assert.equal(s.fiche.numero, 'PFMP-2026-009001');
  assert.equal(s.fiche.ruptures[0].entreprise, 'GARAGE ANCIEN'); assert.ok(!s.fiche.remplacement);
});

test('nouvelle entreprise déclarée en ligne (autre dépôt) pour le remplacement : retenue, rupture conservée', () => {
  const s = suivi([origine(), remplacement()], [depot(), R(841, { Eleve_match_id: 20, Submission_ID: 'SECOURS-PFMP-2026-S9002', Decision: 'VALIDEE', SIRET_statut: 'VERIFIE', SIRET_normalise: '33344455500012',
    Entreprise_saisie: 'GARAGE TROIS', Date_debut_brut: '2026-12-08', Date_fin_brut: '2026-12-18' })]);
  assert.equal(s.statut, 'AVEC'); assert.equal(s.fiche.entreprise, 'GARAGE TROIS'); assert.equal(s.fiche.ruptures[0].entreprise, 'GARAGE ANCIEN');
});

test('inchangé : dépôt validé sans dossier, ou dont le dossier est actif, vaut toujours convention ; dossier annulé = dépôt écarté', () => {
  assert.equal(suivi([], [depot()]).statut, 'AVEC');
  assert.equal(suivi([origine({ Statut_administratif: 'ENREGISTREE', Revoked: false, Entreprise_raison_sociale: 'GARAGE NOUVEAU', Entreprise_siret: '22233344400012' })], [depot()]).statut, 'AVEC');
  const a = suivi([origine({ Statut_administratif: 'ANNULEE_AVANT_DEMARRAGE' })], [depot()]);
  assert.equal(a.statut, 'ANNULEE'); assert.equal(a.annulee, true);
  /* Interrompu sans remplacement : statut « Interrompue » (comportement DEV753 inchangé). */
  assert.equal(suivi([origine()], [depot()]).statut, 'INTERROMPUE');
  /* Un dossier interrompu d'un autre élève ne masque pas ce dépôt. */
  assert.equal(suivi([origine({ Eleve: 99 })], [depot()]).statut, 'AVEC');
});

test('ordres de mission : la ligne « Sans convention » avec rupture n’apporte aucune entreprise ; recalcul forcé ; affichage', () => {
  const s = suivi([origine(), remplacement()], [depot()]);
  assert.ok(!(s.fiche.entreprise || '').trim());
  assert.ok(!/'SANS'/.test(String((read('apps-script/EUC_DEV747_MissionsDepots.js').match(/EUC_DEV747_STATUTS_\s*=\s*\[[^\]]*\]/) || [''])[0])), 'SANS jamais éligible aux ordres de mission');
  assert.match(read('apps-script/EUC_SUIVI2_Moteur.js'), /EUC_SUIVI2_VERSION_ = '1\.0\.0-dev\.(76[3-9]|7[7-9]\d|[89]\d\d)'/);
  const p = read('apps-script/Suivi_Enseignants_DEV576.html');
  assert.match(p, /if\(f\.remplacement\)badge\+='<span class="decale">Nouvelle convention à compléter \(entreprise non saisie\)<\/span>'/);
  assert.match(p, /if\(f\.remplacement\)statut\+='\\nNouvelle convention à compléter'/);
});

/* Historique du dossier (Administration des conventions) : libellés, heure de Paris, auteur, détails. */
const html = read('apps-script/Admin_Conventions_PFMP.html');
const bloc = html.slice(html.indexOf('/* DEV761'), html.indexOf('  function dfr(iso){', html.indexOf('/* DEV761')));
function pageHist() {
  const document = { querySelector: () => null, getElementById: () => null, addEventListener() {}, createElement: () => { let t = ''; return { set textContent(v) { t = String(v); }, get innerHTML() { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); } }; } };
  const ctx = { document, window: {}, String, Number, Object, Date,
    esc: v => { const d = document.createElement('div'); d.textContent = v == null ? '' : v; return d.innerHTML; },
    dfr: iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : '', setStatus() {} };
  vm.createContext(ctx); vm.runInContext(bloc, ctx); return ctx;
}
test('historique : heure de Paris (UTC + 1 h en hiver, + 2 h en été), libellés en français, auteur lisible', () => {
  const p = pageHist();
  assert.equal(p.EUC763_quand('2026-12-10T15:27:34.106Z'), '10/12/2026 à 16 h 27');
  assert.equal(p.EUC763_quand('2026-06-10T15:27:00Z'), '10/06/2026 à 17 h 27');
  const r = p.EUC763_entree({ date: '2026-12-10T15:03:32.459Z', auteur: 'prenom.nom@exemple.org', action: 'INTERRUPTION', dateFinReelle: '2026-12-05', motif: 'changement <d>' });
  assert.ok(r.indexOf('Rupture (PFMP interrompue)') > 0 && r.indexOf('h763-rupture') > 0, r);
  assert.ok(r.indexOf('10/12/2026 à 16 h 03') > 0 && r.indexOf('par Prenom Nom') > 0 && r.indexOf('Dernier jour effectué : 05/12/2026') > 0, r);
  assert.ok(r.indexOf('Motif : changement &lt;d&gt;') > 0 && r.indexOf('<d>') < 0, 'échappé');
  assert.ok(r.indexOf('2026-12-10T') < 0, 'plus d’horodatage brut');
  const rc = p.EUC763_entree({ date: '2026-12-10T15:12:33Z', action: 'REMPLACEMENT_CREE', dateDebut: '2026-12-14', dateFin: '2026-12-18' });
  assert.ok(rc.indexOf('Convention de remplacement créée') > 0 && rc.indexOf('Nouvelle PFMP du 14/12/2026 au 18/12/2026') > 0, rc);
  const cc = p.EUC763_entree({ date: '2026-12-08T14:17:37Z', action: 'CORRECTION_ADMINISTRATIVE', motif: 'x' });
  assert.ok(cc.indexOf('Correction de la convention') > 0 && cc.indexOf('<span hidden>CORRECTION_ADMINISTRATIVE</span>') > 0, 'code gardé pour le titre « CONVENTION CORRIGÉE »');
  assert.ok(p.EUC763_entree({ action: 'VALIDATION_ETAPE', libelle: 'Signée' }).indexOf('Étape validée : Signée') > 0);
});
test('historique : les entrées n’utilisent plus la classe réécrite par l’ancien marquage ; styles par type', () => {
  assert.match(html, /return EUC763_entree\(x\)\+'<\/div>'\+EUC761_detail\(x,o\.i\)/);
  assert.match(html, /<style id="hist763">[\s\S]*\.h763-rupture[\s\S]*\.h763-correction[\s\S]*<\/style>\s*<\/head>/);
});

console.log('\n' + n + ' tests DEV763 réussis.');
