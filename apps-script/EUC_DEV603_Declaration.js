/**
 * DEV603 — Formulaire de secours « Déclarer mon entreprise » (remplace JotForm, secours du QR code).
 *
 * Page publique, sans verrou Atrium :
 *   1. l'élève choisit sa classe, saisit nom, prénom, date de naissance et recopie un code déformé
 *      (captcha dessiné par le serveur : la réponse n'est jamais dans la page, un seul usage, 10 min) ;
 *   2. il choisit la période de stage de sa classe ;
 *   3. il vérifie le SIRET (même vérification que le QR code) et saisit responsable et tuteur
 *      (civilité, Prénom, NOM, fonction, téléphone, courriel ; mêmes contrôles que le QR code).
 * Le dépôt reçoit directement son numéro d'enregistrement de convention (PFMP-2026-S0001, le même à l'écran, dans le courriel et sur la convention) et rejoint la table d'attente de l'import JotForm
 * (EUC_MIGRATION_JOTFORM_PFMP), élève et classe déjà rapprochés, SIRET vérifié. L'administration
 * valide sur la page « Soumissions reçues » (ex-Import JotForm) : la convention est alors créée,
 * reçoit son numéro (PFMP-2026-000123) et l'élève en est informé par courriel.
 * Anti-spam : identité par date de naissance, captcha, case piège, délai minimal, tentatives limitées.
 */
var EUC_DEV603_SOURCE_ = 'FORMULAIRE_SECOURS';
var EUC_DEV603_JETON_H_ = 2;

function EUC_DEV603_t_(v) { return v == null ? '' : String(v).trim().replace(/\s+/g, ' '); }
function EUC_DEV603_n_(v) { return EUC_DEV603_t_(v).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, ''); }
/* Mise en forme : Prénom avec majuscule (Jean-Pierre), NOM en capitales (LE GALL). */
function EUC_DEV603_prenom_(v) { return EUC_DEV603_t_(v).toLocaleLowerCase('fr-FR').replace(/(^|[\s'-])([a-zà-öø-ÿ])/g, function(_, s, l) { return s + l.toLocaleUpperCase('fr-FR'); }); }
function EUC_DEV603_nom_(v) { return EUC_DEV602_nomCapitales_(v); }

/* ---------- Captcha (lettres tracées, sans texte dans l'image) ---------- */
var EUC_DEV603_ALPHABET_ = 'ABCDEFGHJKMNPRSTUVWXYZ23456789';
var EUC_DEV603_GLYPHES_ = {
  A: ['0,6 2,0 4,6', '1,3.5 3,3.5'], B: ['0,6 0,0 3,0 4,1 4,2 3,3 0,3', '3,3 4,4 4,5 3,6 0,6'], C: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5'], D: ['0,0 0,6 3,6 4,5 4,1 3,0 0,0'],
  E: ['4,0 0,0 0,6 4,6', '0,3 3,3'], F: ['4,0 0,0 0,6', '0,3 3,3'], G: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,3 2,3'], H: ['0,0 0,6', '4,0 4,6', '0,3 4,3'],
  J: ['4,0 4,5 3,6 1,6 0,5'], K: ['0,0 0,6', '4,0 0,3 4,6'], M: ['0,6 0,0 2,3 4,0 4,6'], N: ['0,6 0,0 4,6 4,0'], P: ['0,6 0,0 3,0 4,1 4,2 3,3 0,3'],
  R: ['0,6 0,0 3,0 4,1 4,2 3,3 0,3', '2,3 4,6'], S: ['4,1 3,0 1,0 0,1 0,2 1,3 3,3 4,4 4,5 3,6 1,6 0,5'], T: ['0,0 4,0', '2,0 2,6'], U: ['0,0 0,5 1,6 3,6 4,5 4,0'],
  V: ['0,0 2,6 4,0'], W: ['0,0 1,6 2,3 3,6 4,0'], X: ['0,0 4,6', '4,0 0,6'], Y: ['0,0 2,3 4,0', '2,3 2,6'], Z: ['0,0 4,0 0,6 4,6'],
  2: ['0,1 1,0 3,0 4,1 4,2 0,6 4,6'], 3: ['0,1 1,0 3,0 4,1 4,2 3,3 2,3', '3,3 4,4 4,5 3,6 1,6 0,5'], 4: ['3,6 3,0 0,4 4,4'], 5: ['4,0 0,0 0,3 3,3 4,4 4,5 3,6 0,6'],
  6: ['4,1 3,0 1,0 0,1 0,5 1,6 3,6 4,5 4,4 3,3 0,3'], 7: ['0,0 4,0 1,6'], 8: ['1,3 0,2 0,1 1,0 3,0 4,1 4,2 3,3 1,3 0,4 0,5 1,6 3,6 4,5 4,4 3,3'], 9: ['4,3 1,3 0,2 0,1 1,0 3,0 4,1 4,5 3,6 1,6']
};
function EUC_DEV603_alea_(n) { return Math.floor(Math.random() * n); }
function EUC_DEV603_svg_(code) {
  var w = 230, h = 70, parts = ['<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Code de sécurité"><rect width="100%" height="100%" fill="#f4f8f6"/>'];
  for (var b = 0; b < 5; b++) parts.push('<path d="M' + EUC_DEV603_alea_(w) + ' ' + EUC_DEV603_alea_(h) + ' Q' + EUC_DEV603_alea_(w) + ' ' + EUC_DEV603_alea_(h) + ' ' + EUC_DEV603_alea_(w) + ' ' + EUC_DEV603_alea_(h) + '" stroke="#9db8ae" stroke-width="1.4" fill="none"/>');
  code.split('').forEach(function(ch, i) {
    var x = 18 + i * 40 + EUC_DEV603_alea_(8), y = 12 + EUC_DEV603_alea_(12), rot = EUC_DEV603_alea_(36) - 18, sx = 5.2 + Math.random() * 1.6, sy = 6 + Math.random() * 1.2;
    var couleur = ['#0b3d33', '#1f2a5a', '#5a1f3d', '#2b2b2b'][EUC_DEV603_alea_(4)];
    parts.push('<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ' 10 18) scale(' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ')" fill="none" stroke="' + couleur + '" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round">');
    EUC_DEV603_GLYPHES_[ch].forEach(function(p) { parts.push('<polyline points="' + p.split(' ').map(function(pt) { var c = pt.split(','); return (Number(c[0]) + (Math.random() - .5) * .35).toFixed(2) + ',' + (Number(c[1]) + (Math.random() - .5) * .35).toFixed(2); }).join(' ') + '"/>'); });
    parts.push('</g>');
  });
  /* Le trait qui barre le mot. */
  parts.push('<path d="M6 ' + (28 + EUC_DEV603_alea_(14)) + ' C70 ' + EUC_DEV603_alea_(h) + ' 150 ' + EUC_DEV603_alea_(h) + ' ' + (w - 6) + ' ' + (28 + EUC_DEV603_alea_(14)) + '" stroke="#0b3d33" stroke-width="2.2" fill="none"/></svg>');
  return parts.join('');
}
function EUC_DEV603_captcha() {
  var code = ''; for (var i = 0; i < 5; i++) code += EUC_DEV603_ALPHABET_.charAt(EUC_DEV603_alea_(EUC_DEV603_ALPHABET_.length));
  var emis = Date.now(), nonce = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  return { image: 'data:image/svg+xml;base64,' + Utilities.base64Encode(EUC_DEV603_svg_(code), Utilities.Charset.UTF_8), jeton: 'c' + emis + '.' + nonce + '.' + EUC_DEV598_sig_('C|' + code + '|' + nonce + '|' + emis) };
}
/* Vérifie le captcha (un seul usage, 10 min, au moins 4 s après son affichage). */
function EUC_DEV603_verifierCaptcha_(jeton, reponse, maintenant) {
  var m = /^c(\d+)\.([0-9a-f]{16})\.([0-9a-f]{32})$/.exec(EUC_DEV603_t_(jeton)), r = EUC_DEV603_t_(reponse).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (!m) throw new Error('Code de sécurité expiré : cliquez sur « Nouveau code ».');
  var age = (maintenant || Date.now()) - Number(m[1]);
  if (age > 600000) throw new Error('Code de sécurité expiré : cliquez sur « Nouveau code ».');
  if (age < 4000) throw new Error('Envoi trop rapide. Réessayez dans quelques secondes.');
  if (!EUC_DEV598_egal_(m[3], EUC_DEV598_sig_('C|' + r + '|' + m[2] + '|' + m[1]))) throw new Error('Code de sécurité incorrect. Recopiez les 5 caractères de l’image.');
  var cache = CacheService.getScriptCache(), cle = 'EUC_DEV603_CAPTCHA_' + m[2];
  if (cache.get(cle)) throw new Error('Code de sécurité déjà utilisé : cliquez sur « Nouveau code ».');
  cache.put(cle, '1', 900);
}

/* ---------- Jeton de l'élève identifié ---------- */
function EUC_DEV603_jeton_(eleveId, classeId, exp) { return 'e' + eleveId + '.' + classeId + '.' + exp + '.' + EUC_DEV598_sig_('E|' + eleveId + '|' + classeId + '|' + exp); }
function EUC_DEV603_lireJeton_(t, maintenant) {
  var m = /^e(\d+)\.(\d+)\.(\d+)\.([0-9a-f]{32})$/.exec(EUC_DEV603_t_(t));
  if (!m || !EUC_DEV598_egal_(m[4], EUC_DEV598_sig_('E|' + m[1] + '|' + m[2] + '|' + m[3]))) throw new Error('Session invalide : recommencez depuis le début.');
  if (Number(m[3]) < (maintenant || Date.now())) throw new Error('Session expirée : recommencez depuis le début.');
  return { eleveId: Number(m[1]), classeId: Number(m[2]) };
}

/* ---------- Classes, identification ---------- */
function EUC_DEV603_classesModele_(m) {
  return (m.classes || []).filter(function(c) { return c.modeApprentissage !== 'CLASSE_ENTIERE' && c.modeApprentissage !== 'FORMATION_CONTINUE' && (c.periodes || []).some(function(p) { return !p.suivi; }) && (c.eleves || []).length; });
}
function EUC_DEV603_classes() {
  var m = EUC_SUIVI2_modele_('');
  return { ok: true, annee: m.annee, classes: EUC_DEV603_classesModele_(m).map(function(c) { return { id: Number(c.id), nom: c.nom }; }).sort(function(a, b) { return a.nom.localeCompare(b.nom, 'fr'); }), captcha: EUC_DEV603_captcha() };
}
/* Élève de la classe dont nom, prénom (ou prénom d'usage) et date de naissance concordent (calcul pur). */
function EUC_DEV603_trouverEleve_(lignes, idsClasse, nom, prenom, naissance) {
  var n = EUC_DEV603_n_(nom), p = EUC_DEV603_n_(prenom);
  return lignes.filter(function(r) {
    var f = r.fields || r;
    return idsClasse.indexOf(Number(r.id)) >= 0 && EUC_DEV603_n_(f.Nom) === n && (EUC_DEV603_n_(f.Prenom) === p || EUC_DEV603_n_(f.Prenom_usage) === p) && EUC_SUIVI2_date_(f.Date_naissance) === naissance;
  })[0] || null;
}
function EUC_DEV603_identifier(q) {
  q = q || {};
  if (EUC_DEV603_t_(q.site)) throw new Error('Envoi refusé.');
  EUC_DEV603_verifierCaptcha_(q.captchaJeton, q.captcha);
  var naissance = EUC_DEV603_t_(q.naissance), classeId = Number(q.classeId);
  if (!classeId) throw new Error('Choisissez votre classe.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(naissance)) throw new Error('Indiquez votre date de naissance.');
  if (!EUC_DEV603_t_(q.nom) || !EUC_DEV603_t_(q.prenom)) throw new Error('Indiquez votre nom et votre prénom.');
  var cache = CacheService.getScriptCache(), cle = 'EUC_DEV603_ESSAIS_' + classeId + '_' + EUC_DEV603_n_(q.nom).slice(0, 30), essais = Number(cache.get(cle) || 0);
  if (essais >= 6) throw new Error('Trop de tentatives pour ce nom. Réessayez dans une heure ou demandez de l’aide au bureau des entreprises.');
  var m = EUC_SUIVI2_modele_(''), c = EUC_DEV603_classesModele_(m).filter(function(x) { return Number(x.id) === classeId; })[0];
  if (!c) throw new Error('Classe introuvable.');
  var essai = EUC_DEV603_essai_();
  if (essai && EUC_DEV603_n_(q.nom) === EUC_DEV603_n_(essai.nom) && EUC_DEV603_n_(q.prenom) === EUC_DEV603_n_(essai.prenom) && naissance === essai.naissance) {
    return { ok: true, essai: true, jeton: EUC_DEV603_jeton_(0, classeId, Date.now() + EUC_DEV603_JETON_H_ * 3600000), eleve: 'Élève d’essai', classe: c.nom,
      periodes: (c.periodes || []).filter(function(p) { return !p.suivi; }).map(function(p) { return { id: Number(p.id), libelle: p.libelle, debut: p.debut, fin: p.fin }; }) };
  }
  var ids = c.eleves.map(function(e) { return Number(e.id); });
  var lignes = EUC_ENT_grist('get', '/tables/EUC_ELEVES_PFMP/records?filter=' + encodeURIComponent(JSON.stringify({ id: ids }))).records || [];
  var el = EUC_DEV603_trouverEleve_(lignes, ids, q.nom, q.prenom, naissance);
  if (!el) { cache.put(cle, String(essais + 1), 3600); throw new Error('Nous ne trouvons pas d’élève de ' + c.nom + ' avec ce nom, ce prénom et cette date de naissance. Vérifiez l’orthographe (comme sur Pronote).'); }
  var f = el.fields || {}, exp = Date.now() + EUC_DEV603_JETON_H_ * 3600000;
  var pers = (c.periodes || []).filter(function(p) { return !p.suivi; }).map(function(p) { return { id: Number(p.id), libelle: p.libelle, debut: p.debut, fin: p.fin }; });
  /* DEV743 : période déjà prise (convention ou dépôt en cours) signalée dès le choix de la période. */
  var verrous = typeof EUC_DEV743_verrousPeriodes_ === 'function' ? EUC_DEV743_verrousPeriodes_(Number(el.id), pers) : {};
  pers.forEach(function(p) { if (verrous[p.id]) p.verrou = verrous[p.id]; });
  return { ok: true, jeton: EUC_DEV603_jeton_(Number(el.id), classeId, exp), eleve: EUC_DEV603_prenom_(f.Prenom_usage || f.Prenom) + ' ' + EUC_DEV603_nom_(f.Nom), classe: c.nom, periodes: pers };
}

/* ---------- Dépôt ---------- */
function EUC_DEV603_personne_(role, x, obligatoireContact) {
  x = x || {};
  var id = EUC_DEV602_verifierPersonne_(role, x.civilite, x.prenom, x.nom);
  if (!id.civilite) throw new Error(role + ' : choisissez la civilité.');
  var fonction = EUC_DEV603_t_(x.fonction).slice(0, 120), tel = EUC_DEV603_t_(x.telephone).slice(0, 30), mail = EUC_DEV603_t_(x.courriel).toLowerCase().slice(0, 150);
  if (!fonction) throw new Error(role + ' : indiquez la fonction.');
  var t = EUC_DEV603_telephone_(tel, x.pays || 'FR');
  if (obligatoireContact && !t.ok) throw new Error(role + ' : ' + t.erreur);
  var em = EUC_DEV603_courriel_(mail);
  if (obligatoireContact && !em.ok) throw new Error(role + ' : ' + em.erreur);
  return { civilite: id.civilite, prenom: EUC_DEV608_prenom_(EUC_DEV603_prenom_(id.prenom)), nom: EUC_DEV603_nom_(id.nom), fonction: fonction, telephone: t.ok ? t.format : tel, courriel: mail };
}
/* Téléphone selon le pays de l'entreprise (calcul pur) : France, Monaco (ou France), étranger (international). */
function EUC_DEV603_telephone_(v, pays) {
  var brut = EUC_DEV603_t_(v), d = brut.replace(/[\s.\-()\/]/g, '').replace(/^00/, '+');
  var paires = function(x) { return x.replace(/(\d{2})(?=\d)/g, '$1 ').trim(); };
  var fr = function() { var x = d.replace(/^\+33/, '0'); if (/^0[1-9]\d{8}$/.test(x)) return { ok: true, format: paires(x) }; return null; };
  var mc = function() { var x = d.replace(/^\+377/, ''); if (/^[49]\d{7}$/.test(x)) return { ok: true, format: '+377 ' + paires(x) }; /* DEV693 : portables monégasques en 4 (8 chiffres). */ if (/^6\d{8}$/.test(x)) return { ok: true, format: '+377 6 ' + paires(x.slice(1)) }; return null; };
  if (!brut) return { ok: false, erreur: 'indiquez un numéro de téléphone.' };
  pays = String(pays || 'FR').toUpperCase();
  if (pays === 'MC') return (/^\+33|^0/.test(d) ? fr() : mc()) || mc() || fr() || { ok: false, erreur: 'numéro monégasque (+377 93 15 00 00, +377 44 12 34 56, +377 6 12 34 56 78) ou français (06 12 34 56 78) attendu.' };
  if (pays === 'AUTRE') return /^\+\d{8,15}$/.test(d) ? { ok: true, format: d } : { ok: false, erreur: 'numéro international attendu : + indicatif du pays puis le numéro (ex. +39 0184 123456).' };
  /* DEV654 : entreprise française mais contact monégasque (+377) ou étranger : accepté. */
  return fr() || (/^\+377|^9\d{7}$/.test(d) ? mc() : null) || (/^\+\d{8,15}$/.test(d) && !/^\+33/.test(d) ? { ok: true, format: d } : null) ||
    { ok: false, erreur: 'numéro français (06 12 34 56 78), monégasque (+377 93 15 00 00, +377 44 12 34 56, +377 6 12 34 56 78) ou étranger (+39 0184 123456) attendu.' };
}
/* Courriel : format et fautes de frappe courantes (calcul pur). */
function EUC_DEV603_courriel_(v) {
  var m = EUC_DEV603_t_(v).toLowerCase();
  if (!/^[a-z0-9._%+'-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(m)) return { ok: false, erreur: 'adresse courriel invalide (ex. prenom.nom@entreprise.fr).' };
  var dom = m.split('@')[1], fautes = { 'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.fr': 'gmail.com', 'gamil.com': 'gmail.com', 'hotmial.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmal.fr': 'hotmail.fr', 'yahou.fr': 'yahoo.fr', 'yaho.fr': 'yahoo.fr', 'orange.com': 'orange.fr', 'wanado.fr': 'wanadoo.fr', 'outlok.fr': 'outlook.fr', 'outlook.con': 'outlook.com', 'free.com': 'free.fr', 'sfr.com': 'sfr.fr', 'laposte.com': 'laposte.net' };
  if (fautes[dom]) return { ok: false, erreur: 'l’adresse se termine par « ' + dom + ' » : vouliez-vous écrire « ' + fautes[dom] + ' » ?' };
  return { ok: true };
}
/* Ligne de la table d'attente, au format de l'import JotForm (calcul pur). */
function EUC_DEV603_ligne_(numero, annee, eleve, classe, periode, ent, resp, tut, emailEleve) {
  var raw = { 'Submission ID': 'SECOURS-' + numero, 'Année scolaire': annee, 'Période n°': periode.libelle, 'Date de début': periode.debut, 'Date de fin': periode.fin,
    'Nom': eleve.nom, 'Prénom': eleve.prenom, 'Email': emailEleve, 'Nom entreprise': ent.raisonSociale, 'N° SIRET': ent.siret, 'Adresse entreprise': ent.adresse,
    'Complément adresse entreprise': ent.complement, 'Code postal entreprise': ent.codePostal, 'Ville entreprise': ent.commune, "Adresse e-mail de l'entreprise": resp.courriel, 'Téléphone entreprise': resp.telephone,
    'Civilité du responsable': resp.civilite, 'Prénom du responsable': resp.prenom, 'Nom du responsable': resp.nom, 'Fonction du responsable': resp.fonction, 'Téléphone du responsable': resp.telephone, 'E-mail du responsable': resp.courriel,
    'Civilité du tuteur': tut.civilite, 'Prénom du tuteur': tut.prenom, 'Nom du tuteur': tut.nom, 'Fonction du tuteur': tut.fonction, 'Téléphone du tuteur': tut.telephone, 'Adresse e-mail du tuteur': tut.courriel, 'Source': EUC_DEV603_SOURCE_ };
  return { Submission_ID: raw['Submission ID'], Annee_scolaire: annee, Periode_numero: periode.libelle, Date_debut_brut: periode.debut, Date_fin_brut: periode.fin, Classe_saisie: classe.nom, Diplome: '',
    Nom_eleve: eleve.nom, Prenom_eleve: eleve.prenom, Date_naissance: eleve.naissance, Email_eleve: emailEleve, Entreprise_saisie: ent.enseigne || ent.raisonSociale, SIRET_brut: ent.siret, SIRET_normalise: ent.siret,
    Adresse_entreprise: ent.adresse, Complement_adresse_entreprise: ent.complement, CP_entreprise: ent.codePostal, Ville_entreprise: ent.commune, Email_entreprise: resp.courriel, Telephone_entreprise: resp.telephone,
    Nom_tuteur: tut.nom, Fonction_tuteur: tut.fonction, Email_tuteur: tut.courriel, Telephone_tuteur: tut.telephone, Nom_responsable: resp.nom, Raw_JSON: JSON.stringify(raw),
    Eleve_match_id: eleve.id, Eleve_match_libelle: eleve.prenom + ' ' + eleve.nom, Classe_match_id: classe.id, Classe_match_libelle: classe.nom, Entreprise_match_id: 0, Entreprise_match_libelle: '', Entreprise_score: 0,
    SIRET_statut: 'VERIFIE', SIRET_source: 'Recherche d’entreprises (formulaire de secours)', Raison_sociale_officielle: ent.raisonSociale, Nom_commercial: ent.enseigne || ent.raisonSociale,
    Adresse_officielle: ent.adresse, Complement_adresse_officielle: ent.complement, CP_officiel: ent.codePostal, Ville_officielle: ent.commune, Pays_officiel: 'FR',
    Niveau_controle: ent.actif ? 'VERT' : 'ORANGE', Alertes: ent.actif ? '' : 'Établissement fermé administrativement (INSEE)', Decision: ent.actif ? 'A_VALIDER' : 'A_CONTROLER', Date_import: new Date().toISOString() };
}
function EUC_DEV603_numero_(annee) {
  var p = PropertiesService.getScriptProperties(), k = 'EUC_DEV603_COMPTEUR_' + annee, n = Number(p.getProperty(k) || 0) + 1;
  p.setProperty(k, String(n)); return 'PFMP-' + annee.slice(0, 4) + '-S' + String(n).padStart(4, '0');
}
/* DEV664 : numéro de la convention déjà enregistrée (SIRET ou NIS) pour l'élève et la période, sinon ''. */
function EUC_DEV603_conventionPeriode_(eleveId, periodeId) {
  var acces = EUC_ENT_grist('get', '/tables/' + EUC_CONVENTION_ACCES_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ Eleve: [eleveId] }))).records || [];
  var deja = acces.filter(function(r) { var f = r.fields || {}; return Number(f.Periode) === Number(periodeId) && f.Revoked !== true && EUC_DEV603_t_(f.Entreprise_siret || f.Entreprise_nis); })[0];
  return deja ? EUC_CONVENTION_numeroEnregistrementV568_(Object.assign({ id: deja.id }, deja.fields)) : '';
}
/* DEV664 : dépôt du formulaire (déclaration ou demande d'aide) encore en attente pour l'élève et la période. */
function EUC_DEV603_enAttente_(eleveId, periodeLibelle) {
  var tampon = EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ Eleve_match_id: [eleveId] }))).records || [];
  return tampon.filter(function(r) { var f = r.fields || {}; return /^SECOURS-/.test(EUC_DEV603_t_(f.Submission_ID)) && EUC_DEV603_t_(f.Periode_numero) === EUC_DEV603_t_(periodeLibelle) && ['VALIDEE', 'REJETEE', 'REFUSEE'].indexOf(EUC_DEV603_t_(f.Decision).toUpperCase()) < 0; })[0] || null;
}
function EUC_DEV603_deposer(q) {
  q = q || {};
  var j = EUC_DEV603_lireJeton_(q.jeton), m = EUC_SUIVI2_modele_(''), c = EUC_DEV603_classesModele_(m).filter(function(x) { return Number(x.id) === j.classeId; })[0];
  if (!c) throw new Error('Classe introuvable.');
  var periode = (c.periodes || []).filter(function(p) { return !p.suivi && Number(p.id) === Number(q.periodeId); })[0];
  if (!periode) throw new Error('Choisissez la période de stage.');
  /* SIRET : revérifié côté serveur (fiche Grist complète ou réponse officielle relue). */
  var siret = EUC_DEV603_t_(q.siret).replace(/\D/g, ''), v = EUC_ENT_validerSiret(siret);
  if (!v.valide) throw new Error(v.message);
  var trouve = EUC_ENT_rechercherSiret(siret), e = trouve.entreprise;
  if (!e && trouve.source === 'api_navigateur') e = (EUC_ENT_traiterReponseApiNavigateur(q.reponseApi, siret) || {}).entreprise;
  if (!e) throw new Error('Entreprise introuvable pour ce SIRET : vérifiez les 14 chiffres.');
  /* DEV742 : établissement fermé administrativement : saisie de l'élève refusée (entreprise puis bureau G205). */
  if (typeof EUC_DEV742_ferme_ === 'function' && EUC_DEV742_ferme_(e)) throw new Error(EUC_DEV742_MESSAGE_);
  var ent = { siret: siret, raisonSociale: EUC_DEV603_t_(e.raisonSociale), enseigne: EUC_DEV603_t_(q.enseigne || e.enseigne), adresse: EUC_DEV603_t_(e.adresseComplete || e.numeroVoie || e.adresse), complement: EUC_DEV603_t_(e.complementAdresse || e.complement),
    codePostal: EUC_DEV603_t_(e.codePostal), commune: EUC_DEV603_t_(e.commune), actif: e.etat !== 'Fermé' };
  /* DEV649 : SIRET non diffusible : nom et adresse saisis par l'élève (le SIRET, lui, est vérifié). */
  if (e.nonDiffusible === true) {
    var nd = q.nonDiffusible || {};
    ent.nonDiffusible = true; ent.raisonSociale = ent.raisonSociale || EUC_DEV603_t_(nd.nom).slice(0, 250); ent.adresse = ent.adresse || EUC_DEV603_t_(nd.adresse).slice(0, 300);
    ent.codePostal = ent.codePostal || EUC_DEV603_t_(nd.codePostal).slice(0, 20); ent.commune = ent.commune || EUC_DEV603_t_(nd.commune).slice(0, 150);
    if (!ent.raisonSociale || !ent.adresse || !ent.commune) throw new Error('Entreprise non diffusible : indique son nom, son adresse et sa ville.');
  }
  ent.lieu = typeof EUC_DEV649_lieuSaisi_ === 'function' ? EUC_DEV649_lieuSaisi_(q.lieu) : { adresse: '', cp: '', commune: '' };
  /* DEV659 : lieu identique au siège (recopié par l'élève) ignoré. */
  if (typeof EUC_DEV659_lieuRetenu_ === 'function') ent.lieu = EUC_DEV659_lieuRetenu_(ent.lieu, { adresse: [ent.adresse, ent.complement].filter(Boolean).join(', '), commune: ent.commune });
  if (!ent.raisonSociale || !ent.commune) throw new Error('Données officielles de l’entreprise incomplètes : faites valider par le bureau des entreprises.');
  var resp = EUC_DEV603_personne_('Responsable de l’entreprise', q.responsable, true);
  var tut = q.tuteurEstResponsable === true ? resp : EUC_DEV603_personne_('Tuteur', q.tuteur, true);
  if (!j.eleveId) return EUC_DEV603_deposerEssai_(m, c, periode, ent, resp, tut);
  var el = (EUC_ENT_grist('get', '/tables/EUC_ELEVES_PFMP/records?filter=' + encodeURIComponent(JSON.stringify({ id: [j.eleveId] }))).records || [])[0];
  if (!el) throw new Error('Élève introuvable.');
  var ef = el.fields || {}, eleve = { id: j.eleveId, nom: EUC_DEV603_nom_(ef.Nom), prenom: EUC_DEV603_prenom_(ef.Prenom_usage || ef.Prenom), naissance: EUC_SUIVI2_date_(ef.Date_naissance) };
  /* DEV692 : l'élève ne s'inscrit pas lui-même comme responsable ou tuteur. */
  if (typeof EUC_DEV692_pasLEleve_ === 'function') { EUC_DEV692_pasLEleve_('Responsable de l’entreprise', resp.prenom, resp.nom, eleve); if (q.tuteurEstResponsable !== true) EUC_DEV692_pasLEleve_('Tuteur', tut.prenom, tut.nom, eleve); }
  var emailEleve = EUC_DEV603_t_(q.emailEleve).toLowerCase() || EUC_DEV603_t_(ef.Email_eleve || ef.Courriel || ef.Email).toLowerCase();
  /* DEV756 : fonction « stagiaire » ou courriel de l'élève refusés pour le responsable et le tuteur. */
  if (typeof EUC_DEV756_pasStagiaire_ === 'function') { var el756 = { courriel: emailEleve || EUC_DEV603_t_(ef.Email_eleve || ef.Courriel || ef.Email), telephone: EUC_DEV603_t_(ef.Telephone_eleve) }; EUC_DEV756_pasStagiaire_('Responsable de l’entreprise', resp, el756); if (q.tuteurEstResponsable !== true) EUC_DEV756_pasStagiaire_('Tuteur', tut, el756); }
  if (emailEleve && !/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(emailEleve)) throw new Error('Votre adresse courriel est invalide.');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) throw new Error('Beaucoup d’envois en même temps : réessayez dans un instant.');
  try {
    /* DEV743 : une seule entreprise par période : convention active ou dépôt non clos → refus (rupture au bureau G205), plus de remplacement. */
    var enAttente = null;
    if (typeof EUC_DEV743_exigerLibre_ === 'function') EUC_DEV743_exigerLibre_(j.eleveId, periode.id, periode.libelle);
    else {
      var deja = EUC_DEV603_conventionPeriode_(j.eleveId, periode.id);
      if (deja) throw new Error('Une entreprise est déjà enregistrée pour cette période (' + deja + '). Contactez le bureau des entreprises pour la modifier.');
      enAttente = EUC_DEV603_enAttente_(j.eleveId, periode.libelle);
    }
    var numero = enAttente ? EUC_DEV603_t_((enAttente.fields || {}).Submission_ID).replace(/^SECOURS-/, '') : EUC_DEV603_numero_(m.annee);
    var ligne = EUC_DEV603_ligne_(numero, m.annee, eleve, { id: Number(c.id), nom: c.nom }, periode, ent, resp, tut, emailEleve);
    if (typeof EUC_DEV649_ligneTampon_ === 'function') EUC_DEV649_ligneTampon_(ligne, ent);
    var cols = (EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/columns').columns || []).map(function(x) { return x.id; }), fields = {};
    Object.keys(ligne).forEach(function(k) { if (cols.indexOf(k) >= 0) fields[k] = ligne[k]; });
    if (enAttente) EUC_ENT_grist('patch', '/tables/' + EUC_V160_TABLE_ + '/records', { records: [{ id: enAttente.id, fields: fields }] });
    else EUC_ENT_grist('post', '/tables/' + EUC_V160_TABLE_ + '/records', { records: [{ fields: fields }] });
  } finally { lock.releaseLock(); }
  /* DEV760 : lien signé vers la page « photo de la convention » (facultative), aussi dans l'accusé de dépôt. */
  var photoJeton = typeof EUC_DEV760_jeton_ === 'function' ? EUC_DEV760_jeton_(numero) : '', photoLien = photoJeton ? EUC_DEV760_lien_(numero) : '';
  EUC_DEV603_accuseDepot_(emailEleve, eleve, c.nom, numero, ent.raisonSociale, periode.libelle, false, c.id, { ent: ent, resp: resp, tut: tut, tuteurEstResponsable: q.tuteurEstResponsable === true, periode: periode, fiche: ef, photoLien: photoLien });
  return { ok: true, photoJeton: photoJeton, photoLien: photoLien, photoMessage: typeof EUC_DEV760_message_ === 'function' ? EUC_DEV760_message_() : '', numero: numero, remplace: !!enAttente, entreprise: ent.raisonSociale, periode: periode.libelle, courriel: emailEleve ? emailEleve.replace(/^(.).*(@.*)$/, '$1…$2') : '' };
}

/* ---------- Après validation par l'administration : numéro de convention à l'élève ---------- */
function EUC_DEV603_apresValidation_(items, options) {
  try {
    var ids = (items || []).map(function(x) { return Number(x.rowId); }).filter(Boolean); if (!ids.length) return 0;
    var lignes = EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ id: ids }))).records || [], envoyes = 0;
    lignes.forEach(function(r) {
      var f = r.fields || {}; if (!/^SECOURS-/.test(EUC_DEV603_t_(f.Submission_ID))) return;
      var item = items.filter(function(x) { return Number(x.rowId) === Number(r.id); })[0]; if (!item || !item.accessId) return;
      var a = (EUC_ENT_grist('get', '/tables/' + EUC_CONVENTION_ACCES_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ id: [item.accessId] }))).records || [])[0]; if (!a) return;
      /* Un seul numéro : celui du dépôt, déjà donné à l'élève et recopié sur sa convention. */
      var af = Object.assign({ id: a.id }, a.fields || {}), depot = EUC_DEV603_t_(f.Submission_ID).replace(/^SECOURS-/, ''), numero = /^PFMP-/.test(depot) ? depot : EUC_CONVENTION_numeroEnregistrementV568_(af);
      if (EUC_DEV603_t_(af.Numero_enregistrement) !== numero) try { EUC_ENT_grist('patch', '/tables/' + EUC_CONVENTION_ACCES_TABLE_ + '/records', { records: [{ id: Number(a.id), fields: { Numero_enregistrement: numero } }] }); } catch (e) {}
      /* DEV752 : « sans prévenir l'élève » : numéro gardé sur la convention, aucun courriel. */
      if (options && options.sansCourriel === true) return;
      var mail = EUC_DEV603_t_(f.Email_eleve); if (!mail) return;
      MailApp.sendEmail({ to: mail, name: 'Lycée Les Eucalyptus — PFMP', subject: 'Ta convention de stage est validée — n° ' + numero,
        body: ['Bonjour ' + EUC_DEV603_t_(f.Prenom_eleve) + ',', '', 'Le bureau des entreprises a validé ta déclaration.',
          'Entreprise : ' + EUC_DEV603_t_(f.Raison_sociale_officielle || f.Entreprise_saisie), 'Période : ' + EUC_DEV603_t_(f.Periode_numero), '', 'Numéro d’enregistrement de ta convention (inchangé) : ' + numero, '', 'Lycée Les Eucalyptus — bureau des entreprises'].join('\n') });
      envoyes++;
    });
    return envoyes;
  } catch (e) { console.log('DEV603 après validation : ' + (e && e.message || e)); return 0; }
}

function EUC_DEV603_afficher(e) {
  return HtmlService.createTemplateFromFile('Declaration_Entreprise_DEV603').evaluate().setTitle('Enregistrer ma PFMP — Lycée Les Eucalyptus').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
/* Relecture de la réponse officielle obtenue par le navigateur (même règle que le QR code). */
function EUC_DEV603_traiterApi(q) { q = q || {}; return EUC_ENT_traiterReponseApiNavigateur(q.json, EUC_DEV603_t_(q.siret)); }

/* ---------- Mode essai (24 h) : parcours complet sans élève réel, dépôt non validable ---------- */
var EUC_DEV603_ESSAI_PROP_ = 'EUC_DEV603_ESSAI';
function EUC_DEV603_essai_() {
  try { var e = JSON.parse(PropertiesService.getScriptProperties().getProperty(EUC_DEV603_ESSAI_PROP_) || 'null'); return e && Number(e.jusqua) > Date.now() ? e : null; } catch (x) { return null; }
}
function EUC_DEV603_activerEssai() {
  EUC_SUIVI2_exigerAdmin_();
  var e = { nom: 'ESSAI', prenom: 'Formulaire', naissance: '2000-01-01', jusqua: Date.now() + 24 * 3600000 };
  PropertiesService.getScriptProperties().setProperty(EUC_DEV603_ESSAI_PROP_, JSON.stringify(e));
  return { ok: true, nom: e.nom, prenom: e.prenom, naissance: '01/01/2000', jusqua: new Date(e.jusqua).toISOString() };
}
function EUC_DEV603_deposerEssai_(m, c, periode, ent, resp, tut) {
  var numero = 'ESSAI-' + Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyyMMdd-HHmmss');
  var ligne = EUC_DEV603_ligne_(numero, m.annee, { id: 0, nom: 'ESSAI', prenom: 'Formulaire', naissance: '2000-01-01' }, { id: Number(c.id), nom: c.nom }, periode, ent, resp, tut, '');
  ligne.Submission_ID = numero; ligne.Eleve_match_id = 0; ligne.Eleve_match_libelle = 'Élève d’essai'; ligne.Niveau_controle = 'ROUGE'; ligne.Decision = 'ESSAI'; ligne.Alertes = 'Essai du formulaire de secours — ne pas valider (aucun élève rattaché)';
  var cols = (EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/columns').columns || []).map(function(x) { return x.id; }), fields = {};
  Object.keys(ligne).forEach(function(k) { if (cols.indexOf(k) >= 0) fields[k] = ligne[k]; });
  EUC_ENT_grist('post', '/tables/' + EUC_V160_TABLE_ + '/records', { records: [{ fields: fields }] });
  return { ok: true, essai: true, numero: numero, remplace: false, entreprise: ent.raisonSociale, periode: periode.libelle };
}

/* ---------- Accusé de dépôt (élève) et copie au bureau des entreprises ---------- */
var EUC_DEV603_BUREAU_ = 'bureau G205 — bureau des formations et des entreprises';
/* Professeur(s) principal(aux) de la classe, si la ligne « Professeur principal » est cochée pour les dépôts. */
function EUC_DEV603_ppEmails_(classeId) {
  try {
    var ligne = EUC_IMPORT_lireRecords_(EUC_V158_TABLE_).filter(function(r) { return EUC_DEV603_t_(r.Code) === 'PROFESSEUR_PRINCIPAL'; })[0];
    if (!ligne || ligne.Actif === false || !(ligne.DEPOTS_CONVENTIONS === true || /^(1|true|oui)$/i.test(String(ligne.DEPOTS_CONVENTIONS || '')))) return [];
    var c = (EUC_SUIVI2_modele_('').classes || []).filter(function(x) { return Number(x.id) === Number(classeId); })[0], ids = (c && c.ppIds) || [];
    if (!ids.length) return [];
    return EUC_ENT_grist('get', '/tables/EUC_PROFESSEURS_PFMP/records?filter=' + encodeURIComponent(JSON.stringify({ id: ids }))).records.map(function(r) { return EUC_DEV603_t_((r.fields || {}).Email).toLowerCase(); })
      .filter(function(m) { return /^[^@\s,;]+@[^@\s,;]+\.[a-z]{2,}$/.test(m); });
  } catch (e) { return []; }
}
function EUC_DEV603_accuseDepot_(email, eleve, classe, numero, entreprise, periode, probleme, classeId, detail) {
  try {
    /* DEV649 : récapitulatif complet (même modèle que la page du QR code) quand le détail est connu. */
    if (detail && typeof EUC_DEV649_accuseComplet_ === 'function') return EUC_DEV649_accuseComplet_(email, eleve, classe, numero, probleme, classeId, detail);
    var copie = typeof EUC_DEV598_copie_ === 'function' ? EUC_DEV598_copie_('DEPOTS_CONVENTIONS') : '';
    var pp = EUC_DEV603_ppEmails_(classeId); if (pp.length) copie = copie.split(',').filter(Boolean).concat(pp).filter(function(v, i, a) { return a.indexOf(v) === i; }).join(',');
    if (email) MailApp.sendEmail({ to: email, replyTo: copie || undefined, name: 'Lycée Les Eucalyptus — PFMP', subject: (probleme ? 'Ta demande d’aide pour ton entreprise de stage — ' : 'Ta convention de stage — numéro d’enregistrement ') + numero,
      body: ['Bonjour ' + eleve.prenom + ',', '', probleme ? 'Ta demande ' + numero + ' est bien reçue : ton entreprise n’a pas pu être vérifiée automatiquement.' : 'Ta déclaration est bien reçue. Numéro d’enregistrement de ta convention : ' + numero + ' — recopie-le sur ta convention.',
        'Entreprise : ' + entreprise, 'Période : ' + periode, '', probleme ? 'Passe au plus vite au ' + EUC_DEV603_BUREAU_ + ' avec les coordonnées de ton entreprise.' : (typeof EUC_DEV649_RAPPEL_SIGNATURES_ === 'string' ? EUC_DEV649_RAPPEL_SIGNATURES_ : ''),
        '', 'Lycée Les Eucalyptus — bureau des formations et des entreprises'].join('\n') });
    if (copie) MailApp.sendEmail({ to: copie, name: 'Lycée Les Eucalyptus — PFMP', subject: (probleme ? '[À traiter au bureau] ' : '[Dépôt] ') + numero + ' — ' + eleve.prenom + ' ' + eleve.nom + ' (' + classe + ')',
      body: [(probleme ? 'Demande d’aide (SIRET non vérifié / Monaco / étranger)' : 'Nouvelle déclaration par le formulaire de secours') + ' : ' + numero, 'Élève : ' + eleve.prenom + ' ' + eleve.nom + ' — ' + classe, 'Entreprise : ' + entreprise, 'Période : ' + periode, '', 'À contrôler puis valider dans « Soumissions reçues ».'].join('\n') });
  } catch (e) { console.log('DEV603 accusé : ' + (e && e.message || e)); }
}

/* ---------- Porte de sortie : SIRET qui ne marche pas, entreprise à Monaco ou à l'étranger ---------- */
function EUC_DEV603_signalerProbleme(q) {
  q = q || {};
  var j = EUC_DEV603_lireJeton_(q.jeton), m = EUC_SUIVI2_modele_(''), c = EUC_DEV603_classesModele_(m).filter(function(x) { return Number(x.id) === j.classeId; })[0];
  if (!c) throw new Error('Classe introuvable.');
  var periode = (c.periodes || []).filter(function(p) { return !p.suivi && Number(p.id) === Number(q.periodeId); })[0] || { libelle: '', debut: '', fin: '' };
  var pays = ['FR', 'MC', 'AUTRE'].indexOf(EUC_DEV603_t_(q.pays).toUpperCase()) >= 0 ? EUC_DEV603_t_(q.pays).toUpperCase() : 'FR';
  var entreprise = EUC_DEV603_t_(q.entreprise).slice(0, 200), ville = EUC_DEV603_t_(q.ville).slice(0, 120), message = EUC_DEV603_t_(q.message).slice(0, 1500);
  if (!entreprise || !ville) throw new Error('Indique au moins le nom de l’entreprise et sa ville.');
  var lieuAide = typeof EUC_DEV649_lieuSaisi_ === 'function' ? EUC_DEV649_lieuSaisi_(q.lieu) : { adresse: '', cp: '', commune: '' };
  if (typeof EUC_DEV659_lieuRetenu_ === 'function') lieuAide = EUC_DEV659_lieuRetenu_(lieuAide, { adresse: EUC_DEV603_t_(q.adresse), commune: ville });
  var tel = EUC_DEV603_t_(q.telephone) ? EUC_DEV603_telephone_(q.telephone, pays) : { ok: true, format: '' };
  if (!tel.ok) throw new Error('Téléphone de l’entreprise : ' + tel.erreur);
  if (EUC_DEV603_t_(q.courriel) && !EUC_DEV603_courriel_(q.courriel).ok) throw new Error('Courriel de l’entreprise : ' + EUC_DEV603_courriel_(q.courriel).erreur);
  var eleve = { id: j.eleveId, nom: 'ESSAI', prenom: 'Formulaire', naissance: '' }, emailEleve = '';
  if (j.eleveId) {
    var el = (EUC_ENT_grist('get', '/tables/EUC_ELEVES_PFMP/records?filter=' + encodeURIComponent(JSON.stringify({ id: [j.eleveId] }))).records || [])[0], ef = el ? el.fields || {} : {};
    eleve = { id: j.eleveId, nom: EUC_DEV603_nom_(ef.Nom), prenom: EUC_DEV603_prenom_(ef.Prenom_usage || ef.Prenom), naissance: EUC_SUIVI2_date_(ef.Date_naissance) };
    emailEleve = EUC_DEV603_t_(q.emailEleve).toLowerCase() || EUC_DEV603_t_(ef.Email_eleve || ef.Courriel || ef.Email).toLowerCase();
  }
  /* DEV673 : SIRET français de 14 chiffres : vérifié à nouveau à l'envoi (base, puis annuaire officiel lu par le navigateur). */
  var siretOk = pays === 'FR' && typeof EUC_DEV673_verifierSiret_ === 'function' ? EUC_DEV673_verifierSiret_(q.siret, q.reponseApi) : null;
  var lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) throw new Error('Beaucoup d’envois en même temps : réessaie dans un instant.');
  var numero, enAttente = null;
  try {
    /* DEV664 : comme la déclaration complète, jamais de doublon : convention déjà enregistrée → refus ;
     * demande déjà en attente pour la même période → mise à jour sous le même numéro. */
    if (j.eleveId && periode.id) {
      /* DEV743 : une seule entreprise par période : demande d'aide refusée aussi (plus de mise à jour sous le même numéro). */
      if (typeof EUC_DEV743_exigerLibre_ === 'function') EUC_DEV743_exigerLibre_(j.eleveId, periode.id, periode.libelle);
      else {
        var dejaAcces = EUC_DEV603_conventionPeriode_(j.eleveId, periode.id);
        if (dejaAcces) throw new Error('Une entreprise est déjà enregistrée pour cette période (' + dejaAcces + '). Passe au bureau G205 pour la modifier.');
        enAttente = EUC_DEV603_enAttente_(j.eleveId, periode.libelle);
      }
    }
    numero = enAttente ? EUC_DEV603_t_((enAttente.fields || {}).Submission_ID).replace(/^SECOURS-/, '') : j.eleveId ? EUC_DEV603_numero_(m.annee) : 'ESSAI-' + Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyyMMdd-HHmmss');
    var vide = { civilite: '', prenom: '', nom: EUC_DEV603_t_(q.contact).slice(0, 120), fonction: '', telephone: tel.format, courriel: EUC_DEV603_t_(q.courriel).toLowerCase() };
    var ligne = EUC_DEV603_ligne_(numero, m.annee, eleve, { id: Number(c.id), nom: c.nom }, periode, { siret: EUC_DEV603_t_(q.siret).replace(/\D/g, ''), raisonSociale: entreprise, enseigne: '', adresse: EUC_DEV603_t_(q.adresse).slice(0, 250), complement: '', codePostal: '', commune: ville, actif: true }, vide, vide, emailEleve);
    ligne.Submission_ID = j.eleveId ? 'SECOURS-' + numero : numero; ligne.SIRET_statut = 'A_CONTROLER'; ligne.SIRET_source = 'Non vérifié (' + ({ FR: 'France', MC: 'Monaco', AUTRE: 'étranger' })[pays] + ')';
    ligne.Raison_sociale_officielle = ''; ligne.Adresse_officielle = ''; ligne.CP_officiel = ''; ligne.Ville_officielle = ''; ligne.Pays_officiel = pays === 'AUTRE' ? EUC_DEV603_t_(q.paysNom).slice(0, 60) : pays;
    /* DEV648 : Monaco — le numéro saisi ou trouvé par le nom (NIS ou EUC-MC-0001) est gardé tel quel. */
    var nisOk = null;
    if (pays === 'MC' && EUC_DEV603_t_(q.siret)) { var nis = EUC_DEV603_t_(q.siret).toUpperCase().slice(0, 40); ligne.SIRET_brut = ''; ligne.SIRET_normalise = ''; ligne.NIS_brut = nis; ligne.NIS_normalise = nis.replace(/[\s-]+/g, ''); ligne.Entreprise_identifiant_type = 'NIS'; }
    if (pays === 'MC' && ligne.NIS_brut) {
      /* DEV668 : NIS reconnu (notre base ou registre de Monaco, à la lettre près) : entreprise identifiée, pas de passage au bureau. */
      try { nisOk = typeof EUC_DEV668_verifierNis_ === 'function' ? EUC_DEV668_verifierNis_(nis) : null; } catch (eNis) { nisOk = null; }
      if (nisOk && nisOk.trouve) {
        ligne.NIS_brut = nisOk.nis; ligne.NIS_normalise = EUC_DEV603_t_(nisOk.nis).toUpperCase().replace(/[\s-]+/g, ''); ligne.NIS_statut = 'VALIDE_' + nisOk.source; ligne.SIRET_statut = 'NIS_MONACO';
        ligne.SIRET_source = nisOk.source === 'BASE' ? 'Base des entreprises (NIS)' : 'Registre de Monaco (RCI ' + nisOk.rci + ')';
        ligne.Raison_sociale_officielle = nisOk.nom; ligne.Nom_commercial = nisOk.enseigne || nisOk.nom; ligne.Adresse_officielle = nisOk.adresse; ligne.CP_officiel = nisOk.cp; ligne.Ville_officielle = nisOk.ville;
      } else nisOk = null;
    }
    if (siretOk) EUC_DEV673_appliquer_(ligne, siretOk);
    var cause = EUC_DEV603_t_(q.echec).slice(0, 200);
    ligne.Niveau_controle = nisOk ? 'VERT' : 'ROUGE'; ligne.Decision = !j.eleveId ? 'ESSAI' : nisOk ? 'A_VALIDER' : 'A_CONTROLER';
    ligne.Alertes = nisOk ? 'NIS reconnu (' + (nisOk.source === 'BASE' ? 'base des entreprises' : 'registre de Monaco') + (nisOk.nisRegistre && nisOk.nisRegistre !== ligne.NIS_normalise ? ', ' + nisOk.nisRegistre + ' au registre' : '') + ')' + (message ? ' — message : ' + message : '')
      : 'Entreprise non vérifiée (' + ({ FR: 'SIRET qui ne fonctionne pas', MC: 'Monaco', AUTRE: 'étranger' })[pays] + ') — élève envoyé au bureau G205' + (message ? ' — message : ' + message : '');
    /* DEV673 : cause de l'échec vu par l'élève (annuaire indisponible, SIRET introuvable…) gardée pour le bureau. */
    if (cause && !siretOk) ligne.Alertes += ' — cause côté élève : ' + cause;
    if (siretOk) { ligne.Niveau_controle = 'VERT'; ligne.Decision = !j.eleveId ? 'ESSAI' : 'A_VALIDER';
      ligne.Alertes = 'SIRET reconnu à l’envoi de la demande d’aide (' + siretOk.source + ')' + (cause ? ' — échec précédent côté élève : ' + cause : '') + (message ? ' — message : ' + message : ''); }
    if (typeof EUC_DEV649_ligneTampon_ === 'function') EUC_DEV649_ligneTampon_(ligne, { lieu: lieuAide });
    var cols = (EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/columns').columns || []).map(function(x) { return x.id; }), fields = {};
    Object.keys(ligne).forEach(function(k) { if (cols.indexOf(k) >= 0) fields[k] = ligne[k]; });
    if (enAttente) EUC_ENT_grist('patch', '/tables/' + EUC_V160_TABLE_ + '/records', { records: [{ id: enAttente.id, fields: fields }] });
    else EUC_ENT_grist('post', '/tables/' + EUC_V160_TABLE_ + '/records', { records: [{ fields: fields }] });
  } finally { lock.releaseLock(); }
  /* DEV668 : NIS reconnu : accusé de dépôt ordinaire (coordonnées de la base ou du registre), sans renvoi au bureau. */
  var ok = nisOk || (siretOk ? { nom: siretOk.nom, ville: siretOk.ville } : null);
  EUC_DEV603_accuseDepot_(emailEleve, eleve, c.nom, numero, (ok ? ok.nom : entreprise) + ' (' + (ok ? ok.ville : ville) + ')', periode.libelle, !ok, c.id,
    { ent: siretOk ? { siret: siretOk.siret, raisonSociale: siretOk.nom, enseigne: siretOk.enseigne, adresse: siretOk.adresse, codePostal: siretOk.cp, commune: siretOk.ville, pays: 'FR', lieu: lieuAide, telephone: tel.format, courriel: EUC_DEV603_t_(q.courriel) }
      : nisOk ? { siret: nisOk.nis, raisonSociale: nisOk.nom, enseigne: nisOk.enseigne, adresse: nisOk.adresse, codePostal: nisOk.cp, commune: nisOk.ville, pays: pays, lieu: lieuAide, telephone: tel.format, courriel: EUC_DEV603_t_(q.courriel) }
      : { siret: EUC_DEV603_t_(q.siret), raisonSociale: entreprise, adresse: EUC_DEV603_t_(q.adresse), commune: ville, pays: pays, lieu: lieuAide, telephone: tel.format, courriel: EUC_DEV603_t_(q.courriel) },
      resp: { nom: EUC_DEV603_t_(q.contact) }, tut: {}, tuteurEstResponsable: true, periode: periode, fiche: typeof ef === 'undefined' ? {} : ef, message: message });
  return { ok: true, numero: numero, remplace: !!enAttente, bureau: EUC_DEV603_BUREAU_, nisReconnu: nisOk ? { nom: nisOk.nom, nis: nisOk.nis, source: nisOk.source } : null,
    siretReconnu: siretOk ? { nom: siretOk.nom, siret: siretOk.siret } : null };
}

/* ---------- DEV606 : code de secours imprimé sur la convention (QR illisible ou convention perdue) ---------- */
/* Code « identifiant-6 caractères » signé : on ne devine pas celui d'un autre élève en changeant un chiffre. */
function EUC_DEV603_codeConvention_(rid) {
  rid = Number(rid); if (!rid) return '';
  var h = EUC_DEV598_sig_('Q|' + rid), out = '';
  for (var i = 0; i < 6; i++) out += EUC_DEV603_ALPHABET_.charAt(parseInt(h.substr(i * 2, 2), 16) % EUC_DEV603_ALPHABET_.length);
  return rid + '-' + out;
}
function EUC_DEV603_lireCode_(code) {
  var c = EUC_DEV603_t_(code).toUpperCase().replace(/[\s.]/g, '').replace(/[–—_]/g, '-'), m = /^(\d+)-?([A-Z0-9]{6})$/.exec(c);
  if (!m || !EUC_DEV598_egal_(EUC_DEV603_codeConvention_(m[1]), m[1] + '-' + m[2])) throw new Error('Code de convention inconnu : recopie-le exactement comme sur ta convention (ex. 4821-K7QM9P).');
  return Number(m[1]);
}
/* Le code ouvre la même page que le QR code (qui redemande la date de naissance de l'élève). */
function EUC_DEV603_ouvrirCode(q) {
  q = q || {};
  if (EUC_DEV603_t_(q.site)) throw new Error('Envoi refusé.');
  EUC_DEV603_verifierCaptcha_(q.captchaJeton, q.captcha);
  var rid = EUC_DEV603_lireCode_(q.code);
  var a = (EUC_ENT_grist('get', '/tables/' + EUC_CONVENTION_ACCES_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ id: [rid] }))).records || [])[0];
  if (!a || (a.fields || {}).Revoked === true) throw new Error('Cette convention n’est plus active : passe au bureau G205 — bureau des formations et des entreprises.');
  return { ok: true, url: EUC_LIEN_eleve_('page=pfmp&rid=' + rid) };
}
