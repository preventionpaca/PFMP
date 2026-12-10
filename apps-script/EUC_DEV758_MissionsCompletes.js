/**
 * DEV758 — Ordres de mission et « Mes visites » : élève listé sans entreprise alors que le tableau de suivi en a une.
 * L'ancien détail de classe peut retenir un élève (convention reconnue, professeur visiteur affecté) avec une fiche vide
 * (instantané antérieur à la saisie de l'entreprise, convention sans fiche rattachée…). Son ordre de mission montrait alors
 * une ligne vide. Ici, une ligne éligible sans entreprise reprend l'entreprise, l'adresse, le lieu de stage et les contacts
 * de la fiche du tableau de suivi (même classe, même période). Une ligne qui a déjà une entreprise ne change jamais.
 *
 * Copie à l'expéditeur : l'envoi du tableau de suivi aux professeurs (administration ou professeur principal) met
 * désormais l'expéditeur en copie, pour qu'il garde une trace de ce qui est parti.
 */
function EUC_DEV758_t_(v) { return v == null ? '' : String(v).trim(); }

/* Période du tableau de suivi pour une classe (par identifiant, sinon par libellé) — calcul pur. */
function EUC_DEV758_periode_(vue, classeId, periodeId, periodeLibelle) {
  var c = (vue && vue.classes || []).filter(function(x) { return Number(x.id) === Number(classeId); })[0]; if (!c) return null;
  var norm = typeof EUC_DEV747_norm_ === 'function' ? EUC_DEV747_norm_ : function(v) { return EUC_DEV758_t_(v).toUpperCase(); };
  return (c.periodes || []).filter(function(x) { return Number(x.id) === Number(periodeId); })[0]
    || (c.periodes || []).filter(function(x) { return periodeLibelle && norm(x.libelle) === norm(periodeLibelle); })[0] || null;
}

/* Lignes du détail complétées (copie) : seules les lignes sans entreprise, dont la fiche du suivi a une entreprise — calcul pur. */
function EUC_DEV758_completerLignes_(lignes, vue, classeId, periodeId, periodeLibelle) {
  var p = EUC_DEV758_periode_(vue, classeId, periodeId, periodeLibelle), statuts = typeof EUC_DEV747_STATUTS_ !== 'undefined' ? EUC_DEV747_STATUTS_ : ['AVEC', 'PDIF_ENTREPRISE', 'APPRENTI', 'CONTRAT'];
  return (lignes || []).map(function(x) {
    if (!p || !x || EUC_DEV758_t_(x.entreprise)) return x;
    var l = (p.lignes || {})[Number(x.eleveId) || 0]; if (!l || statuts.indexOf(l[0]) < 0) return x;
    var f = l[1] >= 0 ? (vue.fiches || [])[l[1]] : null; if (!f || !EUC_DEV758_t_(f.entreprise)) return x;
    var s = EUC_DEV747_ligneDetail_(x.eleveId, '', f), y = Object.assign({}, x);
    ['entreprise', 'lieuStage', 'adresseEntreprise', 'responsableEntreprise', 'telephoneEntreprise', 'courrielEntreprise', 'tuteur', 'telephoneTuteur', 'courrielTuteur'].forEach(function(k) { if (!EUC_DEV758_t_(y[k])) y[k] = s[k]; });
    y.completeParSuivi = true;
    return y;
  });
}

/* Vrai s'il existe une ligne éligible avec professeur visiteur mais sans entreprise (évite de lire le suivi pour rien). */
function EUC_DEV758_aCompleter_(lignes, prof) {
  return (lignes || []).some(function(x) { var v = EUC_DEV758_t_(x && x.professeurVisiteur); return v && (!prof || v === prof) && !EUC_DEV758_t_(x.entreprise) && EUC_DEV374_missionEligible_(x); });
}

/* Copie à l'expéditeur : ajoutée aux copies si l'adresse est valide et n'est pas déjà destinataire — calcul pur. */
function EUC_DEV758_copieExpediteur_(to, cc, email) {
  var m = EUC_DEV758_t_(email).toLowerCase(), out = (cc || []).slice();
  if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(m)) return out;
  var deja = (to || []).concat(out).some(function(x) { return EUC_DEV758_t_(x).toLowerCase() === m; });
  if (!deja) out.push(m);
  return out;
}
