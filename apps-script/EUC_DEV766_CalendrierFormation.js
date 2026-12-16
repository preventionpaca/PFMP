/**
 * DEV766 — Remplacer le calendrier d'UNE formation (ex. TSEC raccourci) sans publier les autres lignes.
 *
 * L'administrateur colle les jours de cours, une plage par ligne (« 18/01/2027 → 05/02/2027 », « 03/05/2027 → 05/05/2027 = 8 h »).
 * Du premier au dernier jour de cours, tout autre jour ouvré non férié devient une période en entreprise. Une ligne peut
 * commencer par un type (« VISITE 15/02/2027 → 19/02/2027 », « ENT. … »).
 * À la confirmation, dans Planning_Periodes : les périodes nouvelles de cette seule formation sont créées et ses anciennes
 * périodes sont désactivées (jamais supprimées) ; une période identique reste telle quelle. La version ouverte du
 * générateur, les dates de la formation et les heures suivent.
 */
function EUC_DEV766_feries_(annee) {
  var a = annee % 19, b = Math.floor(annee / 100), c = annee % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
  var p = annee + '-' + ('0' + Math.floor(n / 31)).slice(-2) + '-' + ('0' + (n % 31 + 1)).slice(-2), out = {};
  ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].forEach(function(x) { out[annee + '-' + x] = 1; });
  [1, 39, 50].forEach(function(x) { out[EUC_DEV610_plus_(p, x)] = 1; });
  return out;
}
/* Lecture du texte et calcul des périodes (calcul pur) : erreurs explicites, aucune date devinée. */
function EUC_DEV766_calculer_(texte, heuresJour) {
  var defaut = Number(String(heuresJour == null || heuresJour === '' ? 7 : heuresJour).replace(',', '.')), cours = {}, speciales = {}, autres = [], feries = {};
  if (!(defaut > 0 && defaut <= 8)) throw new Error('Heures par jour : entre 1 et 8.');
  var iso = function(j, m, a, ligne) { var d = new Date(Date.UTC(+a, +m - 1, +j, 12)); if (d.getUTCMonth() !== +m - 1 || d.getUTCDate() !== +j) throw new Error('Ligne ' + ligne + ' : date inexistante ' + j + '/' + m + '/' + a + '.'); return EUC_DEV610_iso_(d); };
  var ferie = function(d) { var y = d.slice(0, 4); if (!feries[y]) feries[y] = EUC_DEV766_feries_(Number(y)); return !!feries[y][d]; };
  var ouvre = function(d) { var w = new Date(d + 'T12:00:00Z').getUTCDay(); return w !== 0 && w !== 6 && !ferie(d); };
  String(texte || '').split(/\r?\n/).forEach(function(brut, i) {
    var t = brut.trim(); if (!t) return;
    var r = /^([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ. ]*?)?\s*(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s*(?:→|->|-|–|au)\s*(\d{1,2})\/(\d{1,2})\/(\d{4}))?(?:\s*=\s*(\d+(?:[.,]\d+)?)\s*h?)?$/i.exec(t);
    if (!r) throw new Error('Ligne ' + (i + 1) + ' illisible : « ' + t.slice(0, 60) + ' ».');
    var debut = iso(r[2], r[3], r[4], i + 1), fin = r[5] ? iso(r[5], r[6], r[7], i + 1) : debut, type = String(r[1] || 'COURS').trim().toUpperCase();
    if (fin < debut) throw new Error('Ligne ' + (i + 1) + ' : la fin précède le début.');
    if ((Date.parse(fin) - Date.parse(debut)) / 86400000 > 400) throw new Error('Ligne ' + (i + 1) + ' : plage de plus de 400 jours.');
    if (type !== 'COURS') { autres.push({ type: type, debut: debut, fin: fin }); return; }
    var h = r[8] ? Number(r[8].replace(',', '.')) : defaut; if (!(h > 0 && h <= 8)) throw new Error('Ligne ' + (i + 1) + ' : heures entre 1 et 8.');
    for (var d = debut; d <= fin; d = EUC_DEV610_plus_(d, 1)) { if (!ouvre(d)) continue; if (cours[d]) throw new Error('Jour de cours en double : ' + d.split('-').reverse().join('/') + '.'); cours[d] = h; if (h !== defaut) speciales[d] = h; }
  });
  var dates = Object.keys(cours).sort(); if (!dates.length) throw new Error('Aucun jour de cours.');
  var debut = dates[0], fin = dates[dates.length - 1], periodes = [], cur = null, entreprise = 0;
  for (var j = debut; j <= fin; j = EUC_DEV610_plus_(j, 1)) {
    if (!ouvre(j)) continue;
    var ty = cours[j] ? 'COURS' : 'ENT.'; if (ty === 'ENT.') entreprise++;
    if (cur && cur.type === ty) cur.fin = j; else periodes.push(cur = { type: ty, debut: j, fin: j });
  }
  var total = Math.round(dates.reduce(function(s, x) { return s + cours[x]; }, 0) * 100) / 100;
  return { debut: debut, fin: fin, heuresJour: defaut, joursCours: dates.length, joursEntreprise: entreprise, total: total, speciales: speciales, periodes: periodes.concat(autres).sort(function(a, b) { return a.debut.localeCompare(b.debut) || a.type.localeCompare(b.type); }) };
}
/* Écarts avec Planning_Periodes pour une seule ligne (calcul pur) : identiques gardées, nouvelles créées, autres désactivées. */
function EUC_DEV766_ecarts_(nouvelles, existantes) {
  var cle = function(p) { return EUC_DEV610_cleType_(p.type) + '|' + p.debut + '|' + p.fin; }, voulu = {}, gardees = [], desactiver = [];
  nouvelles.forEach(function(p) { voulu[cle(p)] = p; });
  existantes.forEach(function(e) { var c = cle(e); if (voulu[c]) { gardees.push(e); delete voulu[c]; } else desactiver.push(e); });
  return { creer: nouvelles.filter(function(p) { return voulu[cle(p)] === p; }), gardees: gardees, desactiver: desactiver };
}
function EUC_DEV766_contexte_(q) {
  var code = EUC_DEV610_t_(q.annee), annees = EUC_DEV610_annees_(), annee = annees.filter(function(a) { return a.code === code; })[0];
  if (!annee) throw new Error('Année scolaire inconnue.');
  var lignes = EUC_DEV610_lignes_().filter(function(l) { return l.actif && EUC_DEV610_ligneDeLAnnee_(l, code); }), l = lignes.filter(function(x) { return x.code === EUC_DEV610_t_(q.ligne); })[0];
  if (!l) throw new Error('Formation introuvable : ' + EUC_DEV610_t_(q.ligne) + '.');
  /* Les classes scolaires et les mixités portent des conventions : elles gardent la publication complète et ses contrôles. */
  if (l.calendrier !== 'CLASSE_ENTIERE' && l.calendrier !== 'GRETA') throw new Error('Remplacement réservé aux formations en alternance et continues.');
  var calcul = EUC_DEV766_calculer_(q.texte, q.heuresJour);
  EUC_DEV610_validerPeriodes_(calcul.periodes.map(function(p) { return Object.assign({ ligne: l.code }, p); }), lignes, annee);
  var classes = EUC_DEV610_classes_(), ratt = EUC_DEV610_rattachements_(code).classes, parClasse = {}, parId = {};
  classes.forEach(function(c) { parId[c.id] = c; });
  lignes.forEach(function(x) { if (x.calendrier !== 'MIXITE') (ratt[x.code] || EUC_DEV610_proposerClasses_(x, classes)).forEach(function(id) { parClasse[id] = x.code; }); });
  var existantes = EUC_DEV610_existantes_(annees).filter(function(p) { if (p.annee !== code || !p.actif || !p.type || !p.debut || !p.fin) return false; var r = EUC_DEV610_ligneDePeriode_(p, parClasse, parId, lignes); return r.ligne === l.code && !(r.autres || []).length; });
  if (existantes.some(function(p) { return EUC_DEV610_typeFormation_(p.type); })) throw new Error('Cette formation a des périodes de PFMP ou de stage : utilisez la publication complète.');
  var ecarts = EUC_DEV766_ecarts_(calcul.periodes, existantes), ids = {}, dossiers = 0, cl = {};
  ecarts.desactiver.forEach(function(p) { ids[p.id] = 1; });
  existantes.forEach(function(p) { (p.classes || []).forEach(function(id) { cl[id] = 1; }); });
  EUC_ENT_grist('get', '/tables/EUC_ACCES_FORMULAIRES_PFMP/records').records.forEach(function(r) { if (ids[EUC_DEV610_ref_((r.fields || {}).Periode)]) dossiers++; });
  EUC_ENT_grist('get', '/tables/EUC_AFFECTATIONS_SUIVI_PFMP/records').records.forEach(function(r) { if (ids[Number((r.fields || {}).Periode_id) || 0]) dossiers++; });
  return { annee: annee, ligne: l, calcul: calcul, ecarts: ecarts, dossiers: dossiers, classes: Object.keys(cl).map(Number), empreinte: JSON.stringify([calcul, ecarts.desactiver.map(function(p) { return p.id; }), dossiers]) };
}
function EUC_DEV766_resume_(c) {
  var v = function(p) { return { id: p.id || 0, type: p.type, debut: p.debut, fin: p.fin }; };
  return { ok: true, ligne: c.ligne.code, calcul: c.calcul, creer: c.ecarts.creer.map(v), gardees: c.ecarts.gardees.map(v), desactiver: c.ecarts.desactiver.map(v), dossiers: c.dossiers, empreinte: c.empreinte };
}
/* Aperçu : lecture seule. */
function EUC_DEV766_apercu(q) { EUC_SUIVI2_exigerAdmin_(); EUC_DEV610_tables_(); return EUC_DEV766_resume_(EUC_DEV766_contexte_(q || {})); }
/* Remplacement confirmé : refusé si les données ont changé depuis l'aperçu ou si un dossier pointe vers une ancienne période. */
function EUC_DEV766_remplacer(q) {
  EUC_SUIVI2_exigerAdmin_(); q = q || {}; EUC_DEV610_tables_();
  if (q.confirmation !== 'REMPLACER') throw new Error('Confirmation de remplacement manquante.');
  var lock = LockService.getScriptLock(); if (!lock.tryLock(20000)) throw new Error('Une autre publication est en cours. Réessayez dans un instant.');
  try {
    var c = EUC_DEV766_contexte_(q), l = c.ligne, code = c.annee.code, k = c.calcul;
    if (c.empreinte !== q.empreinte) throw new Error('Le calendrier a changé depuis l’aperçu : relancez l’aperçu.');
    if (c.dossiers) throw new Error(c.dossiers + ' dossier(s) ou affectation(s) utilisent une ancienne période : remplacement refusé.');
    var cols = EUC_DEV604_colonnes_('Planning_Periodes'), types = {};
    EUC_DEV610_types_().forEach(function(t) { var x = EUC_DEV610_cleType_(t.type); if (!types[x]) types[x] = t; });
    var creer = c.ecarts.creer.map(function(p) {
      var x = EUC_DEV610_champsPropres_(l, p, c.classes, types);
      return { fields: EUC_DEV604_champs_(cols, { Annee_scolaire: /^Ref/.test(cols.Annee_scolaire || '') ? c.annee.id : code, Type: x.type, Date_debut: x.debut, Date_fin: x.fin, Classes_concernees: x.classes, Classe_PFMP: /^Ref/.test(cols.Classe_PFMP || '') ? undefined : x.classePfmp, Formation: x.formation, Niveau: x.niveau, Couleur: x.couleur || undefined, Ligne_sheet: x.ligneSheet || undefined, Ligne_planning: x.ligneId || undefined, Commentaire: EUC_DEV610_COMMENTAIRE_ + ' — ' + code + ' — calendrier ' + l.code + ' remplacé', Actif: true }) };
    });
    /* Heures d'abord contrôlées et enregistrées, puis version, puis Planning_Periodes : relancer après une erreur reprend sans doublon. */
    var saisies = {}; EUC_DEV610_heures_(code).forEach(function(x) { if (x.ligne === l.code) saisies[x.date] = x; });
    Object.keys(k.speciales).forEach(function(d) { if (!saisies[d]) saisies[d] = { date: d }; });
    EUC_DEV610_enregistrerHeures({ annee: code, ligne: l.code, reglages: { matin: Math.min(4, k.heuresJour), apresMidi: Math.max(0, k.heuresJour - 4), jour: k.heuresJour, quota: k.total, formateurs: l.formateurs === true }, jours: Object.keys(saisies).sort().map(function(d) { return { date: d, hj: k.speciales[d] == null ? null : k.speciales[d], iv: saisies[d].iv || '' }; }) });
    var f = EUC_DEV610_formations_(code)[l.code] || {};
    EUC_DEV610_enregistrerFormation({ annee: code, ligne: l.code, debut: k.debut, fin: k.fin, titre: f.titre, sousTitre: f.sousTitre, intitule: f.intitule });
    var versions = EUC_DEV610_versions_(code), v = versions.filter(function(x) { return x.statut === 'BROUILLON'; }).pop() || versions[versions.length - 1], numero = 0;
    if (v) numero = EUC_DEV610_enregistrerVersion({ annee: code, numero: v.numero, commentaire: v.commentaire, periodes: JSON.parse(v.json || '[]').filter(function(p) { return p.ligne !== l.code; }).concat(k.periodes.map(function(p) { return { ligne: l.code, type: p.type, debut: p.debut, fin: p.fin, origine: 'TABLEAU', regle: null }; })) }).numero;
    if (creer.length) EUC_DEV610_ecrire_('post', 'Planning_Periodes', creer);
    if (c.ecarts.desactiver.length) EUC_DEV610_ecrire_('patch', 'Planning_Periodes', c.ecarts.desactiver.map(function(p) { return { id: p.id, fields: { Actif: false } }; }));
    return { ok: true, ligne: l.code, version: numero, creees: creer.length, desactivees: c.ecarts.desactiver.length, gardees: c.ecarts.gardees.length, total: k.total };
  } finally { lock.releaseLock(); }
}
