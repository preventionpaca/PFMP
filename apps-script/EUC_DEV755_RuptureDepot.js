/**
 * DEV755 : « Déclarer une rupture » depuis un dépôt en ligne (Administration des conventions → « Corriger un dépôt en ligne »).
 * Un dépôt du formulaire « Déclarer mon entreprise » n'est pas encore un dossier de convention : le bloc « Actions
 * exceptionnelles » (interruption, convention de remplacement) n'existait donc pas pour lui. Ce bouton crée le dossier
 * à partir du dépôt (même import que « Soumissions à traiter », numéro du dépôt gardé, élève jamais prévenu), ou retrouve
 * celui qui existe déjà, puis la page l'ouvre sur « Interrompre une PFMP commencée ». Rien n'est interrompu ici :
 * la date de fin réelle et le motif restent saisis et confirmés par le bureau.
 */
function EUC_DEV755_t_(v) { return v == null ? '' : String(v).trim(); }
/* Dossier de convention issu du dépôt (calcul pur) : même numéro d'enregistrement, ni révoqué ni supprimé ; le plus récent. */
function EUC_DEV755_choisir_(records, numero) {
  numero = EUC_DEV755_t_(numero);
  if (!numero) return 0;
  var l = (records || []).map(function(r) { return Object.assign({ id: r.id }, r.fields || r); }).filter(function(f) {
    return EUC_DEV755_t_(f.Numero_enregistrement) === numero && f.Revoked !== true && f.Supprimee_admin !== true;
  }).sort(function(a, b) { return Number(b.id) - Number(a.id); });
  return l.length ? Number(l[0].id) || 0 : 0;
}
function EUC_DEV755_trouver_(eleveId, numero) {
  var recs = EUC_ENT_grist('get', '/tables/' + EUC_CONVENTION_ACCES_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ Eleve: [Number(eleveId)] }))).records || [];
  return EUC_DEV755_choisir_(recs, numero);
}
function EUC_DEV755_dossierPourRupture(q) {
  EUC_IMPORT_exigerAdminTexte_();
  q = q || {};
  var r = EUC_DEV665_ligne_(q.id), f = r.fields || {}, v = EUC_DEV665_vue_(r);
  if (/^(REJETEE|REFUSEE)$/.test(EUC_DEV755_t_(f.Decision).toUpperCase())) throw new Error('Dépôt classé sans suite : rouvrez-le d’abord dans « Soumissions à traiter ».');
  if (!v.eleveId) throw new Error('Élève non identifié sur ce dépôt : rattachez-le d’abord dans « Soumissions à traiter ».');
  var id = EUC_DEV755_trouver_(v.eleveId, v.numero), cree = false;
  if (!id) {
    EUC_DEV665_valider({ id: v.id, sansCourriel: true });
    cree = true;
    id = EUC_DEV755_trouver_(v.eleveId, v.numero);
  }
  if (!id) throw new Error('Dossier créé, mais pas encore retrouvé : recherchez l’élève de nouveau dans quelques secondes.');
  return { ok: true, id: id, cree: cree, numero: v.numero };
}
