/**
 * DEV760 — Photo de la convention (facultative) et message sur l'assiduité.
 *
 * Après « Déclarer mon entreprise », l'élève peut envoyer UNE photo : la page de sa convention où figurent les noms
 * du responsable et du tuteur. Rien n'est obligatoire : la déclaration est enregistrée sans photo.
 *   - Téléphone : la photo est prise et envoyée directement depuis la page.
 *   - Ordinateur (Atrium) sans scanner : un QR code ouvre la page « photo » sur le téléphone ; la page de
 *     l'ordinateur se met à jour seule quand la photo est arrivée. Le même lien figure dans l'accusé de dépôt.
 * Adresse : enveloppe enregistrer-pfmp, ?page=pfmp&k=photo&token=… (l'enveloppe ne transmet que la page « pfmp »).
 * Lien signé (HMAC, 120 jours) : il ne donne accès qu'à l'envoi de la photo de CE dépôt, jamais à son contenu.
 * La photo est réduite dans le navigateur (JPEG ≈ 300 Ko), rangée dans un dossier Drive privé du compte de
 * déploiement (jamais partagé), et Grist ne garde que le numéro, la date de réception et l'identifiant du fichier
 * (table EUC_CONVENTION_PHOTOS, créée au premier envoi). Le bureau la voit à côté des noms saisis
 * (« Corriger un dépôt en ligne ») et dispose de la liste des dépôts sans photo.
 * Conservation : jusqu'à la fin de l'année scolaire ; la suppression reste une action manuelle de l'administration.
 */
var EUC_DEV760_TABLE_ = 'EUC_CONVENTION_PHOTOS';
var EUC_DEV760_DOSSIER_PROP_ = 'EUC_DEV760_DOSSIER_ID';
var EUC_DEV760_MESSAGE_PROP_ = 'EUC_DEV760_MESSAGE';
var EUC_DEV760_JOURS_ = 120;
var EUC_DEV760_MAX_OCTETS_ = 2 * 1024 * 1024;
var EUC_DEV760_MESSAGE_DEFAUT_ = 'La période en entreprise fait partie de ton diplôme. Le jury national et le certificateur ne délivrent pas le titre en cas d’absences trop nombreuses : chaque jour de stage compte.';
var EUC_DEV760_COLONNES_ = [
  ['Numero', 'Numéro du dépôt', 'Text'], ['Annee_scolaire', 'Année scolaire', 'Text'], ['Fichier_id', 'Fichier Drive', 'Text'],
  ['Recue_le', 'Photo reçue le', 'Text'], ['Taille_ko', 'Taille (Ko)', 'Int'], ['Envoyee_depuis', 'Envoyée depuis', 'Text']
];

function EUC_DEV760_t_(v) { return v == null ? '' : String(v).trim(); }
function EUC_DEV760_maintenant_() { return Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm'); }

/* Message sur l'assiduité : modifiable par la propriété de script EUC_DEV760_MESSAGE, sinon texte par défaut. */
function EUC_DEV760_message_() {
  var m = ''; try { m = EUC_DEV760_t_(PropertiesService.getScriptProperties().getProperty(EUC_DEV760_MESSAGE_PROP_)); } catch (e) {}
  return m || EUC_DEV760_MESSAGE_DEFAUT_;
}

/* ---------- Lien signé : numéro du dépôt + date d'expiration ---------- */
function EUC_DEV760_numeroValide_(numero) { return /^PFMP-\d{4}-S\d{4,}$/.test(EUC_DEV760_t_(numero)); }
function EUC_DEV760_jeton_(numero, exp) {
  numero = EUC_DEV760_t_(numero); if (!EUC_DEV760_numeroValide_(numero)) return '';
  exp = Number(exp) || (Date.now() + EUC_DEV760_JOURS_ * 86400000);
  return numero + '.' + exp + '.' + EUC_DEV598_sig_('P|' + numero + '|' + exp);
}
function EUC_DEV760_lireJeton_(jeton, maintenant) {
  var m = /^(PFMP-\d{4}-S\d{4,})\.(\d{10,})\.([0-9a-f]{32})$/.exec(EUC_DEV760_t_(jeton));
  if (!m || !EUC_DEV598_egal_(EUC_DEV598_sig_('P|' + m[1] + '|' + m[2]), m[3])) throw new Error('Lien invalide : utilise le QR code ou le lien de ton courriel de dépôt.');
  if (Number(m[2]) < (maintenant || Date.now())) throw new Error('Ce lien a expiré : passe au bureau G205 — bureau des formations et des entreprises — avec ta convention.');
  return m[1];
}
function EUC_DEV760_lien_(numero) { var j = EUC_DEV760_jeton_(numero); return j ? EUC_LIEN_eleve_('page=pfmp&k=photo&token=' + encodeURIComponent(j)) : ''; }

/* ---------- Image : JPEG seulement, taille bornée (calcul pur) ---------- */
function EUC_DEV760_decoderImage_(dataUrl) {
  var m = /^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/.exec(EUC_DEV760_t_(dataUrl));
  if (!m) throw new Error('Photo illisible : reprends la photo avec l’appareil photo du téléphone.');
  if (m[1].length > Math.ceil(EUC_DEV760_MAX_OCTETS_ * 4 / 3) + 4) throw new Error('Photo trop lourde : reprends-la (elle est réduite automatiquement).');
  var octets = Utilities.base64Decode(m[1]);
  if (octets.length < 2000) throw new Error('Photo vide ou trop petite : reprends-la.');
  if ((octets[0] & 255) !== 0xFF || (octets[1] & 255) !== 0xD8) throw new Error('Photo illisible : reprends la photo avec l’appareil photo du téléphone.');
  return octets;
}

/* ---------- Grist et Drive ---------- */
function EUC_DEV760_tableExiste_() {
  return (((EUC_ENT_grist('get', '/tables') || {}).tables) || []).some(function(t) { return t.id === EUC_DEV760_TABLE_; });
}
function EUC_DEV760_assurerTable_() {
  var cols = EUC_DEV760_COLONNES_.map(function(c) { return { id: c[0], fields: { label: c[1], type: c[2] } }; });
  if (!EUC_DEV760_tableExiste_()) { EUC_ENT_grist('post', '/tables', { tables: [{ id: EUC_DEV760_TABLE_, columns: cols }] }); return; }
  var have = {}; ((EUC_ENT_grist('get', '/tables/' + EUC_DEV760_TABLE_ + '/columns') || {}).columns || []).forEach(function(c) { have[c.id] = true; });
  var manque = cols.filter(function(c) { return !have[c.id]; });
  if (manque.length) EUC_ENT_grist('post', '/tables/' + EUC_DEV760_TABLE_ + '/columns', { columns: manque });
}
function EUC_DEV760_lire_(filtre) {
  if (!EUC_DEV760_tableExiste_()) return [];
  var q = filtre ? '?filter=' + encodeURIComponent(JSON.stringify(filtre)) : '';
  return ((EUC_ENT_grist('get', '/tables/' + EUC_DEV760_TABLE_ + '/records' + q) || {}).records || []).map(function(r) { return Object.assign({ id: r.id }, r.fields || {}); });
}
function EUC_DEV760_photoDe_(numero) { return EUC_DEV760_lire_({ Numero: [numero] })[0] || null; }
function EUC_DEV760_dossier_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty(EUC_DEV760_DOSSIER_PROP_);
  if (id) try { var d = DriveApp.getFolderById(id); if (!d.isTrashed()) return d; } catch (e) {}
  var f = DriveApp.createFolder('PFMP — photos des conventions (administration uniquement)');
  p.setProperty(EUC_DEV760_DOSSIER_PROP_, f.getId());
  return f;
}
/* Dépôt d'origine (table d'attente) : élève, entreprise, période. */
function EUC_DEV760_depot_(numero) {
  var r = (EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/records?filter=' + encodeURIComponent(JSON.stringify({ Submission_ID: ['SECOURS-' + numero] }))).records || [])[0];
  if (!r) throw new Error('Dépôt introuvable : passe au bureau G205 — bureau des formations et des entreprises.');
  return Object.assign({ id: r.id }, r.fields || {});
}

/* ---------- Page publique « photo de la convention » ---------- */
function EUC_DEV760_afficher(e) {
  var t = HtmlService.createTemplateFromFile('Photo_Convention_DEV760');
  var p = (e && e.parameter) || {};
  t.jeton = EUC_DEV760_t_(p.token || p.j);
  return t.evaluate().setTitle('Photo de ma convention — Lycée Les Eucalyptus').addMetaTag('viewport', 'width=device-width, initial-scale=1').setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
/* Informations affichées à l'élève : prénom, entreprise, période, photo déjà reçue (aucune autre donnée). */
function EUC_DEV760_infos(q) {
  var numero = EUC_DEV760_lireJeton_((q || {}).jeton), d = EUC_DEV760_depot_(numero), ph = EUC_DEV760_photoDe_(numero);
  return { numero: numero, prenom: EUC_DEV760_t_(d.Prenom_eleve), entreprise: EUC_DEV760_t_(d.Nom_commercial || d.Raison_sociale_officielle || d.Entreprise_saisie),
    periode: EUC_DEV760_t_(d.Periode_numero), photoLe: ph ? EUC_DEV760_t_(ph.Recue_le) : '', message: EUC_DEV760_message_(), lien: EUC_DEV760_lien_(numero) };
}
/* Suivi de l'ordinateur pendant que l'élève envoie la photo avec son téléphone. */
function EUC_DEV760_etat(q) {
  var numero = EUC_DEV760_lireJeton_((q || {}).jeton), ph = EUC_DEV760_photoDe_(numero);
  return { photoLe: ph ? EUC_DEV760_t_(ph.Recue_le) : '' };
}
function EUC_DEV760_envoyer(q) {
  q = q || {};
  var numero = EUC_DEV760_lireJeton_(q.jeton), octets = EUC_DEV760_decoderImage_(q.image), d = EUC_DEV760_depot_(numero);
  if (/^(IGNOREE|REJETEE|REFUSEE|ESSAI)$/.test(EUC_DEV760_t_(d.Decision).toUpperCase())) throw new Error('Ce dépôt est clos : passe au bureau G205 — bureau des formations et des entreprises.');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(15000)) throw new Error('Beaucoup d’envois en même temps : réessaie dans un instant.');
  try {
    var fichier = EUC_DEV760_dossier_().createFile(Utilities.newBlob(octets, 'image/jpeg', numero + '.jpg'));
    EUC_DEV760_assurerTable_();
    var avant = EUC_DEV760_photoDe_(numero), now = EUC_DEV760_maintenant_();
    var f = { Numero: numero, Annee_scolaire: EUC_DEV760_t_(d.Annee_scolaire), Fichier_id: fichier.getId(), Recue_le: now, Taille_ko: Math.round(octets.length / 1024), Envoyee_depuis: q.depuis === 'ordinateur' ? 'ordinateur' : 'téléphone' };
    if (avant) {
      EUC_ENT_grist('patch', '/tables/' + EUC_DEV760_TABLE_ + '/records', { records: [{ id: Number(avant.id), fields: f }] });
      /* Photo remplacée : l'ancienne va à la corbeille Drive (récupérable), jamais de suppression définitive. */
      try { if (avant.Fichier_id) DriveApp.getFileById(avant.Fichier_id).setTrashed(true); } catch (e) {}
    } else EUC_ENT_grist('post', '/tables/' + EUC_DEV760_TABLE_ + '/records', { records: [{ fields: f }] });
  } finally { lock.releaseLock(); }
  return { ok: true, numero: numero, photoLe: now, remplacee: !!avant };
}

/* ---------- Accusé de dépôt : lien vers la page photo (texte et HTML) ---------- */
function EUC_DEV760_blocCourriel_(lien) {
  if (!lien) return { texte: '', html: '' };
  var msg = EUC_DEV760_message_(), esc = function(s) { return String(s).replace(/[&<>"]/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  return {
    texte: ['Photo de ta convention (facultatif) : quand ta convention est remplie, photographie la page où sont écrits les noms du responsable et du tuteur, puis envoie-la ici :', lien, '', msg].join('\n'),
    html: '<div style="margin-top:16px;padding:12px;border:1px solid #c7d7fe;border-radius:10px;background:#f5f8ff;font-family:Arial,sans-serif;font-size:14px">' +
      '<p style="margin:0 0 8px"><b>Photo de ta convention (facultatif)</b> : quand ta convention est remplie, photographie la page où sont écrits les noms du responsable et du tuteur.</p>' +
      '<p style="margin:0 0 8px"><a href="' + esc(lien) + '">Envoyer la photo de ma convention</a></p><p style="margin:0;color:#7a2e0e"><b>' + esc(msg) + '</b></p></div>'
  };
}
function EUC_DEV760_ajouterAuCourriel_(texte, html, lien) {
  var b = EUC_DEV760_blocCourriel_(lien); if (!b.texte) return { texte: texte, html: html };
  var h = String(html || ''), i = h.toLowerCase().lastIndexOf('</body>');
  return { texte: String(texte || '') + '\n\n' + b.texte, html: h ? (i >= 0 ? h.slice(0, i) + b.html + h.slice(i) : h + b.html) : html };
}

/* ---------- Administration : photo à côté des noms saisis, liste des dépôts sans photo ---------- */
function EUC_DEV760_photoAdmin(q) {
  EUC_ADMIN_WORKFLOW_ctxV144_(); q = q || {};
  var numero = EUC_DEV760_t_(q.numero); if (!EUC_DEV760_numeroValide_(numero)) return { numero: numero, photo: false };
  var ph = EUC_DEV760_photoDe_(numero); if (!ph || !ph.Fichier_id) return { numero: numero, photo: false };
  var b = DriveApp.getFileById(ph.Fichier_id).getBlob();
  return { numero: numero, photo: true, recueLe: EUC_DEV760_t_(ph.Recue_le), depuis: EUC_DEV760_t_(ph.Envoyee_depuis), image: 'data:image/jpeg;base64,' + Utilities.base64Encode(b.getBytes()) };
}
/* Dépôts en ligne de l'année, avec ou sans photo (calcul pur sur les lignes lues). */
function EUC_DEV760_listeCalcul_(depots, photos, annee) {
  var parNum = {}; (photos || []).forEach(function(p) { parNum[EUC_DEV760_t_(p.Numero)] = p; });
  return (depots || []).filter(function(f) {
    var id = EUC_DEV760_t_(f.Submission_ID); if (!/^SECOURS-PFMP-/.test(id)) return false;
    if (/^(IGNOREE|REJETEE|REFUSEE|ESSAI)$/.test(EUC_DEV760_t_(f.Decision).toUpperCase())) return false;
    return !annee || EUC_DEV760_t_(f.Annee_scolaire) === EUC_DEV760_t_(annee);
  }).map(function(f) {
    var numero = EUC_DEV760_t_(f.Submission_ID).replace(/^SECOURS-/, ''), p = parNum[numero];
    return { numero: numero, eleve: [EUC_DEV760_t_(f.Nom_eleve), EUC_DEV760_t_(f.Prenom_eleve)].filter(Boolean).join(' '), classe: EUC_DEV760_t_(f.Classe_match_libelle || f.Classe_saisie),
      periode: EUC_DEV760_t_(f.Periode_numero), entreprise: EUC_DEV760_t_(f.Nom_commercial || f.Raison_sociale_officielle || f.Entreprise_saisie), photoLe: p ? EUC_DEV760_t_(p.Recue_le) : '' };
  }).sort(function(a, b) { return (a.photoLe ? 1 : 0) - (b.photoLe ? 1 : 0) || a.classe.localeCompare(b.classe, 'fr') || a.eleve.localeCompare(b.eleve, 'fr'); });
}
function EUC_DEV760_liste(q) {
  EUC_ADMIN_WORKFLOW_ctxV144_(); q = q || {};
  var depots = ((EUC_ENT_grist('get', '/tables/' + EUC_V160_TABLE_ + '/records') || {}).records || []).map(function(r) { return r.fields || {}; });
  var lignes = EUC_DEV760_listeCalcul_(depots, EUC_DEV760_lire_(null), q.annee);
  return { lignes: lignes, sansPhoto: lignes.filter(function(l) { return !l.photoLe; }).length };
}
