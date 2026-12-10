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

console.log('\n' + n + ' tests DEV763 réussis.');
