/**
 * DEV744 : signature de la convention par le proviseur.
 * Une convention enregistrée (élève avec entreprise) n'est officielle qu'une fois la version papier signée par le proviseur :
 * le tableau de suivi (visible par les professeurs) affiche « En attente de signature du proviseur » tant que
 * l'administration n'a pas coché « Convention signée », puis « Convention signée par le proviseur le … ».
 * Stockage : propriétés du script, une entrée par classe et période ({ eleveId: [numéro, date ISO, compte] }) ;
 * aucune colonne Grist ajoutée. La signature vaut pour le numéro coché : une nouvelle convention (rupture,
 * changement d'entreprise) repasse « en attente ». Le compte qui a coché n'est jamais envoyé aux pages.
 */
var EUC_DEV744_PREFIXE_ = 'EUC_DEV744_SIG_';
/* Statuts du tableau qui correspondent à une convention avec entreprise. */
var EUC_DEV744_STATUTS_ = ['AVEC', 'PDIF_ENTREPRISE'];

function EUC_DEV744_t_(v) { return v == null ? '' : String(v).trim(); }
function EUC_DEV744_cle_(classeId, periodeId) { return EUC_DEV744_PREFIXE_ + Number(classeId) + '_' + Number(periodeId); }
function EUC_DEV744_lireTout_() {
  try { return PropertiesService.getScriptProperties().getProperties() || {}; } catch (e) { console.log('DEV744 lecture : ' + (e && e.message || e)); return {}; }
}
function EUC_DEV744_carte_(props, classeId, periodeId) {
  try { return JSON.parse((props || {})[EUC_DEV744_cle_(classeId, periodeId)] || '{}') || {}; } catch (e) { return {}; }
}
/* Ajoute à chaque ligne du tableau (calcul pur) l'indice 7 : 0 = sans objet, '' = en attente, 'AAAA-MM-JJ' = signée ce jour-là. */
function EUC_DEV744_appliquer_(vue, props) {
  (vue && vue.classes || []).forEach(function(c) {
    (c.periodes || []).forEach(function(p) {
      var carte = EUC_DEV744_carte_(props, c.id, p.id);
      Object.keys(p.lignes || {}).forEach(function(eid) {
        var l = p.lignes[eid];
        if (c.ce || EUC_DEV744_STATUTS_.indexOf(l[0]) < 0) { l[7] = 0; return; }
        var f = l[1] >= 0 ? (vue.fiches || [])[l[1]] : null, numero = EUC_DEV744_t_(f && f.numero), s = carte[eid];
        l[7] = s && EUC_DEV744_t_(s[0]) === numero && s[1] ? String(s[1]).slice(0, 10) : '';
      });
    });
  });
  return vue;
}
/* Coche ou décoche « Convention signée » (administration seulement). */
function EUC_DEV744_signer(q) {
  q = q || {};
  var ctx = typeof EUC_V156_contexteAdmin_ === 'function' ? EUC_V156_contexteAdmin_() : null;
  if (!ctx) throw new Error('Accès administrateur requis.');
  var classeId = Number(q.classeId), periodeId = Number(q.periodeId), eleveId = Number(q.eleveId);
  if (!classeId || !periodeId || !eleveId) throw new Error('Ligne invalide : rechargez la page.');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) throw new Error('Enregistrement occupé : réessayez dans un instant.');
  try {
    var p = PropertiesService.getScriptProperties(), cle = EUC_DEV744_cle_(classeId, periodeId), carte = {};
    try { carte = JSON.parse(p.getProperty(cle) || '{}') || {}; } catch (e) { carte = {}; }
    var le = '';
    if (q.signee === true) { le = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'); carte[eleveId] = [EUC_DEV744_t_(q.numero).slice(0, 60), le, EUC_DEV744_t_(ctx.email).split('@')[0].slice(0, 40)]; }
    else delete carte[eleveId];
    if (Object.keys(carte).length) p.setProperty(cle, JSON.stringify(carte)); else p.deleteProperty(cle);
    return { ok: true, signee: q.signee === true, le: le };
  } finally { lock.releaseLock(); }
}
