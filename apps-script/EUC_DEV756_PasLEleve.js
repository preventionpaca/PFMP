/**
 * DEV756 : l'élève ne peut pas se déclarer lui-même responsable de l'entreprise ou tuteur (formulaire du QR code et
 * « Déclarer mon entreprise »). Constat : un élève au nom composé (« NOM--NOM » dans Pronote) avait saisi « NOM NOM »,
 * fonction « Stagiaire », avec son propre courriel : la comparaison des noms (DEV692) tenait compte des tirets et des
 * espaces, la saisie est passée. Désormais :
 *   - noms comparés sur les seules lettres (EUC_DEV692_pasLEleve_) ;
 *   - fonction « stagiaire », « élève », « étudiant », « apprenti », « lycéen » refusée ;
 *   - courriel identique à celui de l'élève (même partie avant « @ », quel que soit le domaine) refusé ;
 *   - téléphone identique au portable de l'élève (fiche élève) refusé.
 * Un même nom de famille seul reste accepté (un parent peut être le responsable de l'entreprise).
 * Message : refaire la saisie avec les coordonnées de la personne de l'entreprise, sinon passer au bureau G205.
 */
function EUC_DEV756_conseil_() {
  var bureau = typeof EUC_DEV743_CONTACT_ === 'string' ? EUC_DEV743_CONTACT_ : 'bureau des formations et des entreprises (bureau G205)';
  return 'Refais la saisie avec le nom, la fonction, le téléphone et le courriel de la personne de l’entreprise (demande-les à ton entreprise). En cas de difficulté, passe au ' + bureau + '.';
}
function EUC_DEV756_n_(v) { return (v == null ? '' : String(v)).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }
/* Fonction d'élève (« stagiaire », « élève », « étudiant », « apprenti », « lycéen ») : calcul pur. Sert aussi à écarter ces
 * saisies des personnes proposées pour une entreprise (DEV717). */
function EUC_DEV756_fonctionEleve_(fonction) {
  var f = EUC_DEV756_n_(fonction).replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
  return /^(stagiaire|eleve|etudiant|etudiante|apprenti|apprentie|lyceen|lyceenne|stage)( |$)/.test(f);
}
/* Calcul pur : lève l'erreur si la fonction ou le courriel sont ceux de l'élève. */
function EUC_DEV756_pasStagiaire_(role, x, eleve) {
  x = x || {}; eleve = eleve || {};
  var fonction = x.fonction, courriel = x.courriel;
  if (EUC_DEV756_fonctionEleve_(fonction))
    throw new Error(role + ' : « ' + String(fonction).trim() + ' » est ta fonction, pas celle de la personne de l’entreprise. ' + EUC_DEV756_conseil_());
  var local = function(m) { m = EUC_DEV756_n_(m); return m.indexOf('@') > 0 ? m.split('@')[0].replace(/[^a-z0-9]/g, '') : ''; };
  var c = local(courriel), e = local(eleve.courriel);
  if (c && e && c.length >= 4 && c === e)
    throw new Error(role + ' : ce courriel est le tien. Indique le courriel de la personne de l’entreprise. ' + EUC_DEV756_conseil_());
  var tel = function(v) { var d = String(v == null ? '' : v).replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; };
  var t = tel(x.telephone), te = tel(eleve.telephone);
  if (t && te && t === te)
    throw new Error(role + ' : ce numéro de téléphone est le tien. Indique celui de la personne de l’entreprise. ' + EUC_DEV756_conseil_());
  return true;
}
/* Contrôle complet d'une personne (nom, fonction, courriel), sans écriture. */
function EUC_DEV756_controlerPersonne_(role, x, eleve) {
  x = x || {};
  EUC_DEV692_pasLEleve_(role, x.prenom, x.nom, eleve);
  EUC_DEV756_pasStagiaire_(role, x, eleve);
  return true;
}
/* Simulation des formulaires (administration, DEV719) : mêmes contrôles des personnes que l'enregistrement réel,
 * pour un élève fictif dont le nom est choisi dans la simulation ; rien n'est enregistré. */
function EUC_DEV756_controlerSimulation(q) {
  var ctx = typeof EUC_V156_contexteAdmin_ === 'function' ? EUC_V156_contexteAdmin_() : null;
  if (!ctx) throw new Error('Accès administrateur requis.');
  q = q || {};
  var d = q.donnees || {}, eleve = { prenom: String(q.eleve && q.eleve.prenom || ''), nom: String(q.eleve && q.eleve.nom || ''), courriel: String(q.eleve && q.eleve.courriel || ''), telephone: String(q.eleve && q.eleve.telephone || '') };
  var resp, tut, tuteurEst;
  if (q.formulaire === 'declaration') { resp = d.responsable || {}; tuteurEst = d.tuteurEstResponsable === true; tut = d.tuteur || {}; }
  else {
    resp = { civilite: d.responsableCivilite, prenom: d.responsablePrenom, nom: d.responsableNom, fonction: d.responsableFonction, courriel: d.responsableCourriel, telephone: d.responsableTelephone };
    tuteurEst = d.tuteurEstResponsable === true || d.tuteurEstResponsable === 'true';
    tut = { civilite: d.tuteurCivilite, prenom: d.tuteurPrenom, nom: d.tuteurNom, fonction: d.tuteurFonction, courriel: d.tuteurCourriel, telephone: d.tuteurTelephone };
  }
  [['Responsable de l’entreprise', resp], ['Tuteur', tut]].forEach(function(r, i) {
    if (i === 1 && tuteurEst) return;
    if (typeof EUC_DEV602_verifierPersonne_ === 'function') EUC_DEV602_verifierPersonne_(r[0], r[1].civilite, r[1].prenom, r[1].nom);
    EUC_DEV756_controlerPersonne_(r[0], r[1], eleve);
  });
  return { ok: true };
}
