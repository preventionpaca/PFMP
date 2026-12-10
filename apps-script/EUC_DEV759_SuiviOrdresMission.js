/**
 * DEV759 — Ordres de mission : envoi à tous les professeurs d'un coup, et suivi des retours.
 *
 * Suivi : une ligne par ordre de mission (année, professeur, classe, période), créée automatiquement quand l'ordre est
 * envoyé par courriel ou édité en PDF définitif. Le bureau coche ensuite, avec une date modifiable :
 *   « Rapporté le » (fiche complétée rendue par le professeur), « Transmis au service de gestion le », « Mis en paiement le ».
 * Table Grist EUC_ORDRES_MISSION_SUIVI, créée au premier enregistrement (jamais à la simple lecture).
 * L'enregistrement du suivi n'empêche jamais un envoi ou une édition : toute erreur est seulement journalisée.
 */
var EUC_DEV759_TABLE_ = 'EUC_ORDRES_MISSION_SUIVI';
var EUC_DEV759_DATES_ = ['Rapporte_le', 'Transmis_gestion_le', 'Mis_en_paiement_le'];
var EUC_DEV759_COLONNES_ = [
  ['Cle', 'Clé', 'Text'], ['Annee_scolaire', 'Année scolaire', 'Text'], ['Professeur', 'Professeur', 'Text'],
  ['Classe', 'Classe', 'Text'], ['Classe_id', 'Classe (id)', 'Int'], ['Periode', 'Période', 'Text'], ['Periode_id', 'Période (id)', 'Int'],
  ['Debut', 'Début', 'Text'], ['Fin', 'Fin', 'Text'], ['Nb_eleves', 'Nombre d’élèves', 'Int'],
  ['Edite_le', 'PDF définitif édité le', 'Text'], ['Envoye_le', 'Envoyé le', 'Text'], ['Envoi_type', 'Type d’envoi', 'Text'],
  ['Rapporte_le', 'Rapporté le', 'Text'], ['Transmis_gestion_le', 'Transmis au service de gestion le', 'Text'],
  ['Mis_en_paiement_le', 'Mis en paiement le', 'Text'], ['Commentaire', 'Commentaire', 'Text'],
  ['Modifie_par', 'Modifié par', 'Text'], ['Modifie_le', 'Modifié le', 'Text']
];

function EUC_DEV759_t_(v) { return v == null ? '' : String(v).trim(); }
function EUC_DEV759_aujourdhui_() { return Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd'); }
function EUC_DEV759_maintenant_() { return Utilities.formatDate(new Date(), 'Europe/Paris', 'yyyy-MM-dd HH:mm'); }

/* Clé stable d'un ordre de mission (calcul pur). */
function EUC_DEV759_cle_(annee, g) { return EUC_DEV759_t_(annee) + '|' + EUC_DEV759_t_(g && g.key); }

/* Champs d'une ligne de suivi à partir d'un groupe d'ordre de mission (calcul pur). */
function EUC_DEV759_champsGroupe_(annee, g) {
  g = g || {};
  return { Cle: EUC_DEV759_cle_(annee, g), Annee_scolaire: EUC_DEV759_t_(annee), Professeur: EUC_DEV759_t_(g.professeur), Classe: EUC_DEV759_t_(g.classe),
    Classe_id: Number(g.classeId) || 0, Periode: EUC_DEV759_t_(g.periode), Periode_id: Number(g.periodeId) || 0,
    Debut: EUC_DEV759_t_(g.debut), Fin: EUC_DEV759_t_(g.fin), Nb_eleves: (g.lignes || []).length };
}

/* Date saisie : AAAA-MM-JJ ou vide ; tout le reste est refusé (calcul pur). */
function EUC_DEV759_date_(v) {
  var s = EUC_DEV759_t_(v); if (!s) return '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) throw new Error('Date invalide : ' + s);
  var d = new Date(s + 'T12:00:00Z'); if (isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== s) throw new Error('Date invalide : ' + s);
  return s;
}

/* Lignes à afficher, triées (calcul pur) : à rapporter d'abord, puis par classe et professeur. */
function EUC_DEV759_trier_(rows) {
  var rang = function(r) { return !r.Rapporte_le ? 0 : !r.Transmis_gestion_le ? 1 : !r.Mis_en_paiement_le ? 2 : 3; };
  return (rows || []).slice().sort(function(a, b) {
    return rang(a) - rang(b) || String(a.Classe).localeCompare(String(b.Classe), 'fr') || String(a.Professeur).localeCompare(String(b.Professeur), 'fr') || String(a.Periode).localeCompare(String(b.Periode), 'fr');
  });
}

function EUC_DEV759_tableExiste_() {
  var tables = (EUC_ENT_grist('get', '/tables') || {}).tables || [];
  return tables.some(function(t) { return t.id === EUC_DEV759_TABLE_; });
}
function EUC_DEV759_assurerTable_() {
  var cols = EUC_DEV759_COLONNES_.map(function(c) { return { id: c[0], fields: { label: c[1], type: c[2] } }; });
  if (!EUC_DEV759_tableExiste_()) { EUC_ENT_grist('post', '/tables', { tables: [{ id: EUC_DEV759_TABLE_, columns: cols }] }); return; }
  var have = {}; ((EUC_ENT_grist('get', '/tables/' + EUC_DEV759_TABLE_ + '/columns') || {}).columns || []).forEach(function(c) { have[c.id] = true; });
  var manque = cols.filter(function(c) { return !have[c.id]; });
  if (manque.length) EUC_ENT_grist('post', '/tables/' + EUC_DEV759_TABLE_ + '/columns', { columns: manque });
}
function EUC_DEV759_lire_() {
  var r = EUC_ENT_grist('get', '/tables/' + EUC_DEV759_TABLE_ + '/records') || {};
  return (r.records || []).map(function(x) { return Object.assign({ id: x.id }, x.fields || {}); });
}

/* Appelé après un envoi (quoi = 'ENVOI') ou l'édition d'un PDF définitif (quoi = 'EDITION'). Jamais bloquant. */
function EUC_DEV759_noter_(q, g, quoi, kind) {
  try {
    q = q || {}; if (!g || !g.key) return false;
    var annee = EUC_DEV759_t_(q.annee) || (typeof EUC_DEV368_year === 'function' ? EUC_DEV368_year(q.annee) : '');
    var ctx = null; try { ctx = EUC_V156_contexteAdmin_(); } catch (e0) {}
    EUC_DEV759_assurerTable_();
    var f = EUC_DEV759_champsGroupe_(annee, g), now = EUC_DEV759_maintenant_();
    if (quoi === 'ENVOI') { f.Envoye_le = now; f.Envoi_type = kind === 'DEFINITIF' ? 'définitif' : 'prévisionnel'; } else f.Edite_le = now;
    f.Modifie_par = EUC_DEV759_t_(ctx && ctx.email); f.Modifie_le = now;
    var ex = EUC_DEV759_lire_().filter(function(r) { return r.Cle === f.Cle; })[0];
    if (ex) EUC_ENT_grist('patch', '/tables/' + EUC_DEV759_TABLE_ + '/records', { records: [{ id: Number(ex.id), fields: f }] });
    else EUC_ENT_grist('post', '/tables/' + EUC_DEV759_TABLE_ + '/records', { records: [{ fields: f }] });
    return true;
  } catch (e) { console.log('DEV759 suivi : ' + (e && e.message || e)); return false; }
}

/* Liste du suivi pour une année (administration). Table absente : liste vide, rien n'est créé. */
function EUC_DEV759_suiviOrdres(q) {
  EUC_DEV368_admin(); q = q || {};
  var annee = EUC_DEV759_t_(q.annee);
  if (!EUC_DEV759_tableExiste_()) return { ok: true, lignes: [] };
  var rows = EUC_DEV759_lire_().filter(function(r) { return !annee || EUC_DEV759_t_(r.Annee_scolaire) === annee; });
  return { ok: true, lignes: EUC_DEV759_trier_(rows).map(function(r) {
    return { id: Number(r.id), professeur: EUC_DEV759_t_(r.Professeur), classe: EUC_DEV759_t_(r.Classe), periode: EUC_DEV759_t_(r.Periode), debut: EUC_DEV759_t_(r.Debut), fin: EUC_DEV759_t_(r.Fin),
      nbEleves: Number(r.Nb_eleves) || 0, editeLe: EUC_DEV759_t_(r.Edite_le), envoyeLe: EUC_DEV759_t_(r.Envoye_le), envoiType: EUC_DEV759_t_(r.Envoi_type),
      rapporteLe: EUC_DEV759_t_(r.Rapporte_le), transmisLe: EUC_DEV759_t_(r.Transmis_gestion_le), paiementLe: EUC_DEV759_t_(r.Mis_en_paiement_le), commentaire: EUC_DEV759_t_(r.Commentaire) };
  }) };
}

/* Coche / décoche une étape (date du jour par défaut) ou modifie le commentaire d'une ligne. */
function EUC_DEV759_majSuivi(q) {
  var ctx = EUC_DEV368_admin(); q = q || {};
  var id = Number(q.id) || 0; if (!id) throw new Error('Ligne de suivi introuvable.');
  var champs = { rapporte: 'Rapporte_le', transmis: 'Transmis_gestion_le', paiement: 'Mis_en_paiement_le', commentaire: 'Commentaire' }, col = champs[EUC_DEV759_t_(q.champ)];
  if (!col) throw new Error('Champ de suivi inconnu.');
  var valeur = col === 'Commentaire' ? EUC_DEV759_t_(q.valeur).slice(0, 500) : EUC_DEV759_date_(q.valeur);
  var f = { Modifie_par: EUC_DEV759_t_(ctx && ctx.email), Modifie_le: EUC_DEV759_maintenant_() }; f[col] = valeur;
  EUC_ENT_grist('patch', '/tables/' + EUC_DEV759_TABLE_ + '/records', { records: [{ id: id, fields: f }] });
  return { ok: true, id: id, champ: q.champ, valeur: valeur };
}
