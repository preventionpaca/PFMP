/**
 * DEV753 : dans le tableau de suivi, une convention interrompue de la même période (rupture, changement
 * d'entreprise) est rappelée sous la convention en cours : entreprise, date de fin réelle, motif.
 * Le motif n'est envoyé qu'à l'administration (EUC_SUIVI2_pageEnseignants_).
 */
function EUC_DEV753_t_(v) { return v == null ? '' : String(v).trim(); }
/* Calcul pur : [{ entreprise, fin, motif }] des conventions interrompues autres que la convention retenue. */
function EUC_DEV753_ruptures_(liste, retenue, entreprises) {
  return (liste || []).filter(function(x) { return x && x !== retenue && Number(x.id) !== Number(retenue && retenue.id) && EUC_SUIVI2_statut_(x) === 'INTERROMPUE'; })
    .map(function(x) {
      var f = EUC_SUIVI2_ficheDossier_(x, entreprises) || {};
      return { entreprise: EUC_DEV753_t_(f.entreprise || x.Entreprise_raison_sociale), fin: EUC_SUIVI2_date_(x.Date_fin_reelle), motif: EUC_DEV753_t_(x.Motif_interruption).slice(0, 300) };
    }).filter(function(r) { return r.entreprise; });
}
