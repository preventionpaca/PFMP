/**
 * DEV747 : ordres de mission complétés par le moteur du tableau de suivi.
 * Le générateur lit l'ancien détail de classe, qui ignore les conventions déclarées par le formulaire en ligne
 * (numéros PFMP-2026-S…) : un professeur visiteur affecté à 7 élèves n'en voyait que 3 (ceux saisis par JotForm).
 * Ici, chaque élève qui a dans le tableau de suivi une convention avec entreprise (ou un contrat d'apprentissage)
 * et un professeur visiteur, mais qui manque dans l'ancien détail pour cette classe et cette période, est ajouté au
 * groupe de ce professeur. Les lignes déjà produites par l'ancien détail ne changent pas. Jamais bloquant.
 */
var EUC_DEV747_STATUTS_ = ['AVEC', 'PDIF_ENTREPRISE', 'APPRENTI', 'CONTRAT'];

function EUC_DEV747_t_(v) { return v == null ? '' : String(v).trim(); }
function EUC_DEV747_norm_(v) { return EUC_DEV747_t_(v).toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Z0-9]+/g, ''); }

/* Ligne au format de l'ancien détail (consommée par EUC_DEV440_missionLine_) à partir d'une fiche du suivi (calcul pur). */
function EUC_DEV747_ligneDetail_(eleveId, libelle, f) {
  f = f || {}; var c = f.contact || {}, tu = f.tuteur || {};
  return { eleveId: Number(eleveId), nom: EUC_DEV747_t_(libelle), prenom: '', entreprise: EUC_DEV747_t_(f.entreprise), lieuStage: EUC_DEV747_t_(f.lieu), adresseEntreprise: EUC_DEV747_t_(f.adresse),
    responsableEntreprise: EUC_DEV747_t_(c.nom), telephoneEntreprise: EUC_DEV747_t_(c.tel), courrielEntreprise: EUC_DEV747_t_(c.mail),
    tuteur: EUC_DEV747_t_(tu.nom), telephoneTuteur: EUC_DEV747_t_(tu.tel), courrielTuteur: EUC_DEV747_t_(tu.mail), source: 'SUIVI' };
}
/* Élèves à ajouter pour une classe et une période (calcul pur) : [{ professeur, ligne }]. */
function EUC_DEV747_manquants_(vue, classeId, periodeId, periodeLibelle, presents) {
  var c = (vue && vue.classes || []).filter(function(x) { return Number(x.id) === Number(classeId); })[0]; if (!c) return [];
  var p = (c.periodes || []).filter(function(x) { return Number(x.id) === Number(periodeId); })[0]
    || (c.periodes || []).filter(function(x) { return periodeLibelle && EUC_DEV747_norm_(x.libelle) === EUC_DEV747_norm_(periodeLibelle); })[0];
  if (!p) return [];
  var out = [];
  (c.eleves || []).forEach(function(e) {
    var l = (p.lignes || {})[e[0]]; if (!l || presents[Number(e[0])]) return;
    var prof = EUC_DEV747_t_(l[3]); if (!prof || EUC_DEV747_STATUTS_.indexOf(l[0]) < 0) return;
    var f = l[1] >= 0 ? (vue.fiches || [])[l[1]] : null; if (!f || !EUC_DEV747_t_(f.entreprise)) return;
    out.push({ professeur: prof, ligne: EUC_DEV747_ligneDetail_(e[0], e[1], f) });
  });
  return out;
}
/* Vue du suivi lue une fois par génération (modèle en cache par témoin Grist). */
function EUC_DEV747_vue_(annee) {
  try { return EUC_SUIVI2_vueEnseignants_(EUC_SUIVI2_modele_(EUC_DEV747_t_(annee))); } catch (e) { console.log('DEV747 vue : ' + (e && e.message || e)); return null; }
}
