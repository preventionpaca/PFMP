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

/* ---------- DEV745 : liste des conventions non signées par le proviseur (administration) ---------- */
var EUC_DEV745_PAGE_ = 'conventions-non-signees-pfmp';
/* Lignes « en attente de signature » du tableau de suivi (calcul pur, après EUC_DEV744_appliquer_). */
function EUC_DEV745_lignes_(vue) {
  var out = [];
  (vue && vue.classes || []).forEach(function(c) {
    (c.periodes || []).forEach(function(p) {
      (c.eleves || []).forEach(function(e) {
        var l = (p.lignes || {})[e[0]];
        if (!l || l[7] !== '') return;
        var f = l[1] >= 0 ? (vue.fiches || [])[l[1]] || {} : {};
        out.push({ classeId: c.id, classe: c.nom, periodeId: p.id, periode: p.libelle, debut: p.debut, eleveId: e[0], eleve: e[1],
          entreprise: EUC_DEV744_t_(f.entreprise), numero: EUC_DEV744_t_(f.numero), enregistreLe: EUC_DEV744_t_(f.enregistreLe) });
      });
    });
  });
  return out.sort(function(a, b) { return String(a.debut).localeCompare(String(b.debut)) || a.classe.localeCompare(b.classe, 'fr') || a.eleve.localeCompare(b.eleve, 'fr'); });
}
function EUC_DEV745_admin_() {
  var ctx = typeof EUC_V156_contexteAdmin_ === 'function' ? EUC_V156_contexteAdmin_() : null;
  if (!ctx) throw new Error('Accès administrateur requis.');
}
function EUC_DEV745_calculer_() {
  var vue = EUC_SUIVI2_vueEnseignants_(EUC_SUIVI2_modele_(''));
  EUC_DEV744_appliquer_(vue, EUC_DEV744_lireTout_());
  return { annee: vue.annee, lignes: EUC_DEV745_lignes_(vue) };
}
function EUC_DEV745_lien_() {
  var base = ''; try { base = typeof EUC_RELEASE_serviceBase_ === 'function' ? EUC_RELEASE_serviceBase_() : ''; } catch (e) { base = ''; }
  return base + '?page=' + EUC_DEV745_PAGE_;
}
function EUC_DEV745_lister() { EUC_DEV745_admin_(); var r = EUC_DEV745_calculer_(); return { ok: true, annee: r.annee, lignes: r.lignes }; }
/* Avertissement (accueil de l'administration, ordres de mission) : nombre et lien ; filtrable par classe et période. */
function EUC_DEV745_compter(q) {
  EUC_DEV745_admin_(); q = q || {};
  var l = EUC_DEV745_calculer_().lignes.filter(function(x) { return (!Number(q.classeId) || Number(x.classeId) === Number(q.classeId)) && (!Number(q.periodeId) || Number(x.periodeId) === Number(q.periodeId)); });
  var classes = {}; l.forEach(function(x) { classes[x.classe] = (classes[x.classe] || 0) + 1; });
  return { ok: true, total: l.length, classes: Object.keys(classes).sort(function(a, b) { return a.localeCompare(b, 'fr'); }).map(function(k) { return { classe: k, nombre: classes[k] }; }), lien: EUC_DEV745_lien_() };
}
function EUC_DEV745_afficher(e) {
  EUC_DEV745_admin_();
  var t = HtmlService.createTemplateFromFile('Conventions_Non_Signees_DEV745');
  t.adminBase = typeof EUC_RELEASE_serviceBase_ === 'function' ? EUC_RELEASE_serviceBase_() : '';
  return t.evaluate().setTitle('Conventions non signées — PFMP').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
/* DEV746 : validation groupée (accordéon par classe) : seules les lignes cochées et envoyées sont signées. */
function EUC_DEV746_signerLot(q) {
  q = q || {};
  var ctx = typeof EUC_V156_contexteAdmin_ === 'function' ? EUC_V156_contexteAdmin_() : null;
  if (!ctx) throw new Error('Accès administrateur requis.');
  var lignes = (q.lignes || []).filter(function(x) { return x && Number(x.classeId) && Number(x.periodeId) && Number(x.eleveId); });
  if (!lignes.length) throw new Error('Cochez au moins un élève.');
  if (lignes.length > 500) throw new Error('Trop d’élèves en une fois : validez classe par classe.');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw new Error('Enregistrement occupé : réessayez dans un instant.');
  try {
    var p = PropertiesService.getScriptProperties(), le = Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'), par = EUC_DEV744_t_(ctx.email).split('@')[0].slice(0, 40), cartes = {};
    lignes.forEach(function(x) {
      var cle = EUC_DEV744_cle_(x.classeId, x.periodeId);
      if (!cartes[cle]) { try { cartes[cle] = JSON.parse(p.getProperty(cle) || '{}') || {}; } catch (e) { cartes[cle] = {}; } }
      cartes[cle][Number(x.eleveId)] = [EUC_DEV744_t_(x.numero).slice(0, 60), le, par];
    });
    Object.keys(cartes).forEach(function(cle) { p.setProperty(cle, JSON.stringify(cartes[cle])); });
    return { ok: true, signees: lignes.length, le: le };
  } finally { lock.releaseLock(); }
}
