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

/* ---------- DEV748 : un seul ordre de mission par professeur pour plusieurs classes ---------- */
/* Cibles limitées aux classes choisies (calcul pur). */
function EUC_DEV748_filtrerCibles_(cibles, classeIds, periodeLibelle) {
  var ids = (classeIds || []).map(Number).filter(Boolean), lib = EUC_DEV747_norm_(periodeLibelle);
  return (cibles || []).filter(function(t) { return (!ids.length || ids.indexOf(Number(t.classeId)) >= 0) && (!lib || EUC_DEV747_norm_(t.periode && t.periode.libelle) === lib); });
}
/* Regroupe les ordres d'un même professeur sur les mêmes dates de période (calcul pur).
 * Chaque élève garde sa classe et sa période (enregistrement du transport) ; son nom porte la classe entre parenthèses. */
function EUC_DEV748_regrouper_(groupes) {
  var m = {}, ordre = [];
  (groupes || []).forEach(function(g) {
    var k = 'R|' + g.professeur + '|' + EUC_DEV747_t_(g.debutPeriode || g.debut) + '|' + EUC_DEV747_t_(g.finPeriode || g.fin);
    if (!m[k]) { m[k] = { key: k, famille: g.famille, professeur: g.professeur, classeId: g.classeId, periodeId: g.periodeId, debut: g.debut, fin: g.fin, debutPeriode: g.debutPeriode || g.debut, finPeriode: g.finPeriode || g.fin, classes: [], periodes: [], lignes: [], regroupe: true }; ordre.push(k); }
    var r = m[k];
    /* DEV749 : période de mission du regroupement = du plus tôt au plus tard (départs retardés, fins prolongées). */
    if (typeof EUC_DEV749_iso_ === 'function') {
      if (EUC_DEV749_iso_(g.debut) && EUC_DEV749_iso_(g.debut) < EUC_DEV749_iso_(r.debut)) r.debut = g.debut;
      if (EUC_DEV749_iso_(g.fin) && EUC_DEV749_iso_(g.fin) > EUC_DEV749_iso_(r.fin)) r.fin = g.fin;
    }
    if (r.classes.indexOf(g.classe) < 0) r.classes.push(g.classe);
    if (r.periodes.indexOf(g.periode) < 0) r.periodes.push(g.periode);
    (g.lignes || []).forEach(function(x) { r.lignes.push(Object.assign({}, x, { classeId: x.classeId || g.classeId, classe: x.classe || g.classe, periodeId: x.periodeId || g.periodeId, periode: x.periode || g.periode })); });
  });
  return ordre.map(function(k) {
    var r = m[k]; r.classes.sort(function(a, b) { return a.localeCompare(b, 'fr'); });
    r.classe = r.classes.join(' / '); r.periode = r.periodes.join(' / '); r.lienVisites = '';
    if (r.classes.length > 1) r.lignes.forEach(function(x) { if (x.eleve.indexOf(' (' + x.classe + ')') < 0) x.eleve = x.eleve + ' (' + x.classe + ')'; });
    r.lignes.sort(function(a, b) { return String(a.classe).localeCompare(String(b.classe), 'fr') || String(a.eleve).localeCompare(String(b.eleve), 'fr'); });
    return r;
  });
}

/* ---------- DEV749 : départs retardés et fins prolongées dans les ordres de mission ---------- */
function EUC_DEV749_iso_(v) {
  var s = EUC_DEV747_t_(v), m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (m) return m[3] + '-' + m[2] + '-' + m[1];
  return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}
function EUC_DEV749_fr_(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
/* Annote chaque élève dont les dates diffèrent de la période (fiche du tableau de suivi) et élargit la période de mission
 * pour couvrir ces dates ; les dates officielles de la période sont gardées (regroupement). Calcul pur. */
function EUC_DEV749_annoter_(vue, g) {
  if (!g) return g;
  g.debutPeriode = g.debutPeriode || g.debut; g.finPeriode = g.finPeriode || g.fin;
  var c = (vue && vue.classes || []).filter(function(x) { return Number(x.id) === Number(g.classeId); })[0]; if (!c) return g;
  var p = (c.periodes || []).filter(function(x) { return Number(x.id) === Number(g.periodeId); })[0]
    || (c.periodes || []).filter(function(x) { return g.periode && EUC_DEV747_norm_(x.libelle) === EUC_DEV747_norm_(g.periode); })[0];
  if (!p) return g;
  var d0 = EUC_DEV749_iso_(p.debut) || EUC_DEV749_iso_(g.debutPeriode), f0 = EUC_DEV749_iso_(p.fin) || EUC_DEV749_iso_(g.finPeriode), dMin = EUC_DEV749_iso_(g.debut) || d0, fMax = EUC_DEV749_iso_(g.fin) || f0;
  (g.lignes || []).forEach(function(x) {
    var l = (p.lignes || {})[x.eleveId], f = l && l[1] >= 0 ? (vue.fiches || [])[l[1]] : null; if (!f) return;
    var d = EUC_DEV749_iso_(f.debut), fi = EUC_DEV749_iso_(f.fin), notes = [];
    if (d && d0 && d > d0) notes.push('Début décalé : ' + EUC_DEV749_fr_(d));
    if (d && d0 && d < d0) notes.push('Début avancé : ' + EUC_DEV749_fr_(d));
    if (fi && f0 && fi > f0) notes.push('Fin prolongée : ' + EUC_DEV749_fr_(fi));
    if (!notes.length) return;
    x.dates = notes.join(' · ');
    if (d && dMin && d < dMin) dMin = d;
    if (fi && fMax && fi > fMax) fMax = fi;
  });
  if (dMin && dMin !== EUC_DEV749_iso_(g.debut)) g.debut = EUC_DEV749_fr_(dMin);
  if (fMax && fMax !== EUC_DEV749_iso_(g.fin)) g.fin = EUC_DEV749_fr_(fMax);
  return g;
}
