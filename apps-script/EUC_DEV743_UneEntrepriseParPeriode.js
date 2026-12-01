/**
 * DEV743 : une seule entreprise par élève et par période.
 * Avant : un dépôt du formulaire en ligne encore en attente était remplacé par le dépôt suivant, sous le même numéro
 * (l'élève pouvait changer d'entreprise sans limite, l'ancienne disparaissait). Désormais tout nouveau dépôt
 * (déclaration, demande d'aide, QR code) est refusé tant qu'une convention active ou un dépôt non clos existe
 * pour la même période : l'élève est renvoyé au bureau G205, qui interrompt la convention (rupture) ou classe
 * le dépôt sans suite ; l'élève peut ensuite déclarer sa nouvelle entreprise.
 */
var EUC_DEV743_CONTACT_ = 'bureau des formations et des entreprises (bureau G205 — 04 92 29 30 65 — bfe@lycee-les-eucalyptus.org)';
/* Dépôts qui ne bloquent plus : validés (la convention prend le relais), classés sans suite, refusés, essais, ignorés. */
var EUC_DEV743_CLOS_ = ['VALIDEE', 'REJETEE', 'REFUSEE', 'ESSAI', 'IGNOREE'];
/* Conventions qui ne bloquent plus : rupture ou annulation enregistrée par le bureau. */
var EUC_DEV743_INACTIVES_ = ['INTERROMPUE', 'ANNULEE', 'ANNULEE_AVANT_DEMARRAGE', 'SUPPRIMEE_ADMIN'];

function EUC_DEV743_t_(v) { return v == null ? '' : String(v).trim().replace(/\s+/g, ' '); }
function EUC_DEV743_ref_(v) { return Array.isArray(v) ? Number(v[v.length - 1]) || 0 : Number(v) || 0; }

function EUC_DEV743_message_(numero, entreprise) {
  return 'Tu as déjà une entreprise enregistrée pour cette période' + (numero ? ' (n° ' + numero + (entreprise ? ' — ' + entreprise : '') + ')' : '') +
    ' : tu ne peux pas en déclarer une autre. Si ton stage a été rompu ou si tu changes d’entreprise, contacte au plus vite le ' + EUC_DEV743_CONTACT_ +
    ' pour signaler la rupture de ta convention initiale et sa raison. Le bureau l’interrompra ; tu pourras ensuite déclarer ta nouvelle entreprise.';
}

/* Convention active de l'élève pour la période, avec une entreprise (SIRET ou NIS) — calcul pur. */
function EUC_DEV743_conventionActive_(records, eleveId, periodeId) {
  return (records || []).map(function(r) { return Object.assign({ id: r.id }, r.fields || r); }).filter(function(f) {
    var statut = EUC_DEV743_t_(f.Statut_administratif || f.Statut).toUpperCase();
    return EUC_DEV743_ref_(f.Eleve) === Number(eleveId) && EUC_DEV743_ref_(f.Periode) === Number(periodeId) && f.Revoked !== true && f.Supprimee_admin !== true &&
      EUC_DEV743_INACTIVES_.indexOf(statut) < 0 && !!EUC_DEV743_t_(f.Entreprise_siret || f.Entreprise_nis);
  })[0] || null;
}
/* Dépôt du formulaire en ligne non clos de l'élève pour la période — calcul pur. */
function EUC_DEV743_depotOuvert_(records, eleveId, periodeLibelle) {
  return (records || []).map(function(r) { return Object.assign({ id: r.id }, r.fields || r); }).filter(function(f) {
    return /^SECOURS-/.test(EUC_DEV743_t_(f.Submission_ID)) && Number(f.Eleve_match_id) === Number(eleveId) && EUC_DEV743_t_(f.Periode_numero) === EUC_DEV743_t_(periodeLibelle) &&
      EUC_DEV743_CLOS_.indexOf(EUC_DEV743_t_(f.Decision).toUpperCase()) < 0;
  })[0] || null;
}
/* Verrou d'une période (calcul pur) : { numero, entreprise, message } ou null. */
function EUC_DEV743_verrouPur_(acces, tampon, eleveId, periodeId, periodeLibelle) {
  var conv = EUC_DEV743_conventionActive_(acces, eleveId, periodeId);
  if (conv) {
    var num = EUC_DEV743_t_(conv.Numero_enregistrement);
    try { if (!num && typeof EUC_CONVENTION_numeroEnregistrementV568_ === 'function') num = EUC_CONVENTION_numeroEnregistrementV568_(conv); } catch (e) {}
    var ent = EUC_DEV743_t_(conv.Entreprise_raison_sociale || conv.Entreprise_nom);
    return { numero: num, entreprise: ent, message: EUC_DEV743_message_(num, ent) };
  }
  var dep = EUC_DEV743_depotOuvert_(tampon, eleveId, periodeLibelle);
  if (dep) {
    var n = EUC_DEV743_t_(dep.Submission_ID).replace(/^SECOURS-/, ''), e = EUC_DEV743_t_(dep.Raison_sociale_officielle || dep.Entreprise_saisie);
    return { numero: n, entreprise: e, message: EUC_DEV743_message_(n, e) };
  }
  return null;
}
function EUC_DEV743_lire_(eleveId) {
  var f = function(t, filtre) { return EUC_ENT_grist('get', '/tables/' + t + '/records?filter=' + encodeURIComponent(JSON.stringify(filtre))).records || []; };
  return { acces: f(EUC_CONVENTION_ACCES_TABLE_, { Eleve: [Number(eleveId)] }), tampon: f(EUC_V160_TABLE_, { Eleve_match_id: [Number(eleveId)] }) };
}
/* Verrous de toutes les périodes de l'élève (étape « période » du formulaire) : { idPeriode: message }. Jamais bloquant en lecture. */
function EUC_DEV743_verrousPeriodes_(eleveId, periodes) {
  var out = {};
  if (!eleveId) return out;
  try {
    var d = EUC_DEV743_lire_(eleveId);
    (periodes || []).forEach(function(p) { var v = EUC_DEV743_verrouPur_(d.acces, d.tampon, eleveId, p.id, p.libelle); if (v) out[p.id] = v.message; });
  } catch (e) { console.log('DEV743 verrous : ' + (e && e.message || e)); }
  return out;
}
/* Refus serveur (sous verrou d'écriture) : lève l'erreur si la période est déjà prise. */
function EUC_DEV743_exigerLibre_(eleveId, periodeId, periodeLibelle) {
  if (!eleveId) return;
  var d = EUC_DEV743_lire_(eleveId), v = EUC_DEV743_verrouPur_(d.acces, d.tampon, eleveId, periodeId, periodeLibelle);
  if (v) throw new Error(v.message);
}
/* QR code : dépôt en ligne non clos pour la même période → pas de seconde entreprise par le QR. */
function EUC_DEV743_exigerSansDepotQR_(a) {
  a = a || {};
  var eleveId = EUC_DEV743_ref_(a.Eleve), libelle = EUC_DEV743_t_(a.Periode_libelle);
  if (!eleveId || !libelle) return;
  var tampon = EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ Eleve_match_id: [eleveId] }))).records || [];
  var dep = EUC_DEV743_depotOuvert_(tampon, eleveId, libelle);
  if (dep) throw new Error(EUC_DEV743_message_(EUC_DEV743_t_(dep.Submission_ID).replace(/^SECOURS-/, ''), EUC_DEV743_t_(dep.Raison_sociale_officielle || dep.Entreprise_saisie)));
}
