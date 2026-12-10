/**
 * DEV481 - Point d'entree stable des liens affiches par l'accueil PFMP.
 *
 * Ce routeur est volontairement place avant les anciens routeurs DEV190.
 * Une page administrative ne doit jamais etre bloquee par l'absence d'un
 * module historique qui ne la concerne pas.
 */
function EUC_DEV481_routeAccueil_(e) {
  var page = String(e && e.parameter && e.parameter.page || '').toLowerCase();
  /* DEV760 : page « photo de la convention » par l'enveloppe enregistrer-pfmp, qui ne transmet que la page « pfmp » et ses paramètres (k, token). */
  if (page === 'pfmp' && e.parameter.k === 'photo' && e.parameter.token && typeof EUC_DEV760_afficher === 'function') return EUC_DEV760_afficher(e);

  switch (page) {
    case 'admin-pfmp':
      return EUC_CENTRE_ADMIN_afficherApplication(e);
    case 'import-pronote-pfmp':
      return EUC_IMPORT_afficherApplication(e);
    case 'import-prof-classes-pfmp':
      return EUC_PC_afficherSynchronisation(e);
    case 'diplomes-classes-pfmp':
      return EUC_PC_afficherDiplomes(e);
    case 'parametres-convention-pfmp':
      return EUC_PARAM_CONV_afficher(e);
    case 'conventions-pfmp':
      return EUC_P7_generateur(e);
    case 'gestion-pfmp':
      return EUC_ADMIN_afficherApplication(e);
    case 'suivi-pfmp':
      return EUC_SUIVI_afficherApplication(e);
    case 'admin-conventions-pfmp':
      return EUC_DEV498_afficherAdminConventions_(e);
    case 'migration-jotform-pfmp':
      return EUC_P7_migration(e);
    case 'destinataires-envois-pfmp':
      return EUC_P7_destinataires(e);
    case 'parametres-envois-pfmp':
      return EUC_P7_parametresEnvois(e);
    case 'liens-acces-pfmp':
      return EUC_ACCES_afficherLiens(e);
    case 'controle-chiffres-pfmp':
      return EUC_SUIVI2_afficherControle(e);
    case 'saisies-conventions-pfmp':
      return EUC_DEV643_afficher(e);
    case 'conventions-generees-pfmp':
      return EUC_DEV645_afficher(e);
    case 'entreprises-monaco-pfmp':
      return EUC_DEV646_afficher(e);
    case 'tableau-classe-pfmp':
      return EUC_DEV670_afficher(e);
    case 'soumissions-a-traiter-pfmp':
      return EUC_DEV665_afficher(e);
    case 'conventions-non-signees-pfmp':
      return EUC_DEV745_afficher(e);
    case 'tableau-de-bord':
      return EUC_DEV736_afficher(e);
    case 'statistiques-direction':
      return EUC_DEV737_afficherStats(e);
    case 'statistiques-pfmp':
      return EUC_DEV698_afficher(e);
    case 'contacts-entreprises-pfmp':
      return EUC_DEV706_afficher(e);
    case 'test-siret-pfmp':
      return EUC_DEV708_afficher(e);
    case 'acces-inpi-pfmp':
      return EUC_DEV651_afficher(e);
    case 'plannings-pfmp':
      return EUC_DEV610_afficher(e);
    case 'epi-pfmp':
      return EUC_DEV620_afficher(e);
    case 'etiquettes-pfmp':
      return EUC_DEV621_afficher(e);
    case 'referentiels-pfmp':
      return EUC_DEV630_afficher(e);
    case 'banc-essai-pfmp':
      return EUC_DEV633_afficher(e);
    case 'simulation-formulaires-eleve':
      return EUC_DEV719_afficher(e);
    case 'apprentis-classes-pfmp':
      return EUC_DEV635_afficher(e);
    case 'echeancier-apprentis-pfmp':
      return EUC_DEV597_afficher(e);
    case 'mes-visites-pfmp':
      return EUC_DEV652_afficher(e);
    case 'bilan-visite-apprenti':
      return EUC_DEV598_afficherFiche(e);
    case 'validation-bilan-visite':
      return EUC_DEV598_afficherValidation(e);
    case 'livret-apprenti':
      return EUC_DEV599_afficherLivret(e);
    case 'validation-livret':
      return EUC_DEV599_afficherValidation(e);
    case 'acces-alternance':
      return EUC_DEV632_afficher(e);
    case 'acces-apprentis':
      return EUC_DEV632_afficher(e, 'APPRENTI');
    case 'acces-professeurs':
      return EUC_DEV632_afficher(e, 'PROFESSEUR');
    case 'espace-referent':
      return EUC_DEV600_afficher(e);
    case 'declaration-entreprise':
      return EUC_DEV603_afficher(e);
    case 'photo-convention':
      return EUC_DEV760_afficher(e);
    case 'listes-eleves-pfmp':
      return EUC_DEV578_afficherListesEleves(e);

    case 'apprentissage-pfmp':
      return EUC_DEV190X_afficherApprentis(e);
    case 'apprentissage-public-pfmp':
      return EUC_DEV252_afficherApprentisPublic(e);
    case 'parcours-differencie-pfmp':
      return EUC_DEV190X_afficherPdif(e);
    case 'dossier-apprentissage-pfmp':
      return EUC_DEV464_afficherDossierApprentissage(e);
    case 'quotas-apprentissage-pfmp':
      return EUC_DEV538_afficherQuotas(e);
    case 'import-ypareo-pfmp':
      return EUC_DEV566_afficherImportYpareo(e);
    case 'book-entreprises-pfmp':
      return EUC_DEV538_afficherBookAdmin(e);
    case 'book-entreprises-public-pfmp':
      return EUC_DEV538_afficherBookStaff(e);
    case 'book-entreprises-eleves-pfmp':
      return EUC_DEV546_afficherBookEleves(e);
    case 'cartographie-apprentis-pfmp':
      return EUC_DEV545_afficherCarteApprentisAdmin(e);
    case 'cartographie-apprentis-public-pfmp':
      return EUC_DEV545_afficherCarteApprentisPublic(e);

    case 'suivi-conventions':
    case 'suivi-pfmp-classes':
      return EUC_DEV481_afficherSuivi_(e);
    case 'snapshot-pfmp-admin':
      return EUC_DEV481_afficherSnapshot_(e);
    case 'suivi-conventions-public':
      return EUC_DEV348_publicSummary(e);

    case 'sans-convention-pfmp':
      return EUC_DEV368_afficherSans(e);
    case 'ordres-mission-pfmp':
      return EUC_DEV368_afficherMissions(e);
    case 'attestations-stage-pfmp':
      return EUC_DEV565_afficherAttestations(e);
    case 'acces-pp-admin':
      return EUC_DEV441_afficherPpAdmin(e);
    case 'acces-pp-pfmp':
      return EUC_DEV441_afficherPp(e);
    case 'geocodage-pfmp-admin':
      return EUC_DEV441_afficherGeoAdmin(e);
    case 'cartographie-pfmp':
      return EUC_DEV441_afficherCarte(e);
    case 'cartographie-entreprises-parents':
      return EUC_DEV538_afficherCarteParents(e);
    default:
      return null;
  }
}

/**
 * DEV498 — une table de conventions absente de la recette ne doit jamais
 * produire une page Apps Script blanche. Le vert conserve son moteur complet ;
 * seule l'absence explicite de table aboutit à l'écran vide et informatif.
 */
function EUC_DEV498_tableAbsente_(err){
  var message=String(err&&err.message||err||'');
  return /(?:Grist[^\n]*404|requ[eê]te refus[eé]e\s*\(404\)|table[^\n]*(?:absente|introuvable|not found))/i.test(message);
}

function EUC_DEV498_contexteAnnees_(){
  try{return EUC_PFMP_contexteAnneeV148();}catch(err){}
  var current=EUC_DEV190X_currentYear_();
  return {active:current,annees:[{code:current,libelle:current,actif:true}]};
}

function EUC_DEV498_afficherAdminConventions_(e){
  try{
    /* La couche P3.2 historique met en cache le HTML nominatif complet avec
       une clé indépendante de la version publiée. Un ancien onglet pouvait
       donc réinjecter pendant quelques secondes une liste périmée. La route
       prioritaire appelle le chargeur courant, qui effectue seulement les
       lectures groupées nécessaires. */
    return EUC_ADMIN_CONVENTIONS_afficherV146(e);
  }catch(err){
    if(!EUC_DEV498_tableAbsente_(err))throw err;
  }

  var tpl=HtmlService.createTemplateFromFile('Admin_Conventions_PFMP');
  tpl.config=JSON.stringify({baseUrl:ScriptApp.getService().getUrl()});
  tpl.anneeContextJson=JSON.stringify(EUC_DEV498_contexteAnnees_());
  tpl.dossiersJson='[]';
  var output=tpl.evaluate();
  var warning='<div role="status" style="margin:14px auto;max-width:1180px;padding:12px 16px;border:1px solid #f0c36d;border-radius:10px;background:#fff8e5;color:#744c00;font:700 14px Arial,sans-serif">Aucune convention n’est encore disponible dans cette base de recette.</div>';
  output.setContent(output.getContent().replace(/<body>/i,'<body>'+warning));
  return output
    .setTitle('Administration des conventions PFMP')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function EUC_DEV481_afficherSuivi_(e) {
  var contexte = EUC_PFMP_contexteAnneeLectureV155_();
  var annee = String(
    e && e.parameter && e.parameter.annee || contexte.active || ''
  );
  var template = HtmlService.createTemplateFromFile(
    'Suivi_Conventions_Admin_LazyV190K4'
  );
  template.paramsJson = JSON.stringify({annee: annee});
  template.baseUrl = ScriptApp.getService().getUrl();
  return EUC_DEV481_accueilCanonique_(
    EUC_DEV484_nettoyerAccueilSuivi_(template.evaluate())
  )
    .setTitle('Suivi des conventions PFMP')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/* DEV484 — restauration visuelle limitée à l'accueil administratif du suivi.
 * La page publique suit une route et un modèle distincts et n'est jamais
 * transformée par cette fonction. */
function EUC_DEV484_nettoyerAccueilSuivi_(output) {
  var html = output.getContent();
  html = html.replace(/<div class="quick">[^<]*<\/div>/g, '');
  html = html.replace(
    '</head>',
    '<style id="EUC_DEV484_SUIVI_ADMIN_STYLE">'+
      '.crumb a,.crumb a:visited,.crumb a:hover,.crumb a:active{'+
        'color:#0b745f;text-decoration:none;font-weight:700}'+
      '.card{min-height:0}'+
    '</style></head>'
  );
  return HtmlService.createHtmlOutput(html);
}

function EUC_DEV481_afficherSnapshot_(e) {
  var template = HtmlService.createTemplateFromFile(
    'Snapshot_PFMP_Admin_V190'
  );
  template.baseUrl = ScriptApp.getService().getUrl();
  return EUC_DEV481_accueilCanonique_(
    template.evaluate()
  )
    .setTitle('Maintenance Snapshot PFMP')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function EUC_DEV481_accueilCanonique_(output) {
  var html = output.getContent();
  html = html.replace(
    /https:\/\/script\.google\.com\/a\/macros\/lycee-les-eucalyptus\.org\/s\/[A-Za-z0-9_-]+\/exec\?page=admin-pfmp/g,
    EUC_LIEN_('accueil')
  );
  return HtmlService.createHtmlOutput(html);
}
