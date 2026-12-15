/** DEV441 — accès temporaire des professeurs principaux et géocodage PFMP.
 * Les codes PP sont limités à une classe/période et expirent à la fin de la
 * période. La France utilise la Géoplateforme ; Monaco utilise le second
 * moteur Nominatim avec limitation stricte à une requête par seconde.
 */
var EUC_DEV441_PP_TABLE_='EUC_ACCES_PP_PFMP';
var EUC_DEV441_GEO_TABLE_='EUC_GEO_ENTREPRISES_PFMP';
var EUC_DEV441_GEO_URL_='https://data.geopf.fr/geocodage/search';
var EUC_DEV537_MONACO_GEO_URL_='https://nominatim.openstreetmap.org/search';
var EUC_DEV523_GEO_SCHEMA_CACHE_='EUC_DEV523_GEO_SCHEMA_V2';
var EUC_DEV523_GEO_SCHEMA_READY_=false;
var EUC_DEV444_PP_SIGN_TABLE_='EUC_RESPONSABLES_CAMPAGNES_PP_PFMP';
/* DEV640 : adresse issue de la table unique EUC_LIENS_table_(). */
function EUC_DEV444_publicSite_(){return EUC_LIEN_('pfmp');}

function EUC_DEV441_t_(v){return String(v==null?'':v).trim();}
function EUC_DEV441_n_(v){return Number(v)||0;}
function EUC_DEV441_admin_(){return EUC_DEV368_admin();}
function EUC_DEV441_col_(id,label,type){return{id:id,fields:{label:label,type:type||'Text'}};}
function EUC_DEV441_digest_(value){return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,EUC_DEV441_t_(value))).replace(/=+$/,'');}
function EUC_DEV441_codeCanon_(value){return EUC_DEV441_t_(value).toUpperCase().replace(/[^A-Z0-9]/g,'');}
function EUC_DEV441_codeHash_(code,salt){return EUC_DEV441_digest_(EUC_DEV441_t_(salt)+'|'+EUC_DEV441_codeCanon_(code));}
function EUC_DEV441_newCode_(){var s=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').toUpperCase().slice(0,20);return s.match(/.{1,5}/g).join('-');}
function EUC_DEV441_dateIso_(v){
  var s=EUC_DEV441_t_(v),m;if(!s)return'';
  if((m=s.match(/^(\d{4})-(\d{2})-(\d{2})/)))return m[1]+'-'+m[2]+'-'+m[3];
  if((m=s.match(/^(\d{2})\/(\d{2})\/(\d{4})/)))return m[3]+'-'+m[2]+'-'+m[1];
  try{return Utilities.formatDate(new Date(s),'Europe/Paris','yyyy-MM-dd');}catch(e){return'';}
}
function EUC_DEV441_expiration_(fin){
  var iso=EUC_DEV441_dateIso_(fin);if(!iso)throw new Error('Date de fin de période introuvable.');
  try{return Utilities.parseDate(iso+' 23:59:59','Europe/Paris','yyyy-MM-dd HH:mm:ss');}
  catch(e){return new Date(iso+'T23:59:59+02:00');}
}
function EUC_DEV463_dateMs_(value){
  var v=value;
  if(Array.isArray(v)){
    for(var i=0;i<v.length;i++){
      if(typeof v[i]==='number'||typeof v[i]==='string'){v=v[i];break;}
    }
  }
  if(v&&typeof v==='object'){
    if(v.value!==undefined)v=v.value;
    else if(v.timestamp!==undefined)v=v.timestamp;
  }
  if(typeof v==='number'&&isFinite(v))return Math.abs(v)<1000000000000?v*1000:v;
  var s=EUC_DEV441_t_(v);
  if(!s)return NaN;
  if(/^\d+(?:\.\d+)?$/.test(s)){
    var n=Number(s);
    return Math.abs(n)<1000000000000?n*1000:n;
  }
  return Date.parse(s);
}
function EUC_DEV441_catalog_(year,requireAdmin){
  if(requireAdmin)EUC_DEV441_admin_();
  year=EUC_DEV368_year(year);var out=[],catalog={classes:[]};
  /* La vue publique ne doit jamais traverser EUC_DEV368_catalog(), dont le
   * contrat est explicitement administratif. Elle relit les mêmes snapshots
   * de famille déjà publiés, sans ouvrir un contexte administrateur ni une
   * lecture nominative supplémentaire. */
  if(requireAdmin)catalog=EUC_DEV368_catalog(year);
  else{
    ['BACPRO','BTS','CAP'].forEach(function(family){
      var data=null;
      try{if(typeof EUC_DEV456_familyCacheGet_==='function')data=EUC_DEV456_familyCacheGet_(year,family);}catch(eCache){}
      try{if(!data&&typeof EUC_DEV456_familyPersistentGet_==='function')data=EUC_DEV456_familyPersistentGet_(year,family);}catch(ePersistent){}
      try{if(!data&&typeof EUC_DEV456_familyData_==='function')data=EUC_DEV456_familyData_(year,family);}catch(eFamily){}
      (data&&data.classes||[]).forEach(function(c){
        catalog.classes.push({famille:family,classeId:EUC_DEV441_n_(c.classeId||c.id),classe:EUC_DEV441_t_(c.classe||c.nom),periodes:c.periodes||[]});
      });
    });
  }
  (catalog&&catalog.classes||[]).forEach(function(c){
    out.push({famille:EUC_DEV441_t_(c.famille),classeId:EUC_DEV441_n_(c.classeId||c.id),classe:EUC_DEV441_t_(c.classe||c.nom),niveau:typeof EUC_DEV674_niveau_==='function'?EUC_DEV674_niveau_(c.famille,c.classe||c.nom):'',periodes:(c.periodes||[]).map(function(p){var x={id:EUC_DEV441_n_(p.id||p.periodeId),libelle:EUC_DEV441_t_(p.libelle||p.nom),debut:EUC_DEV441_t_(p.debutFr||p.debut),fin:EUC_DEV441_t_(p.finFr||p.fin)};x.cle=EUC_DEV444_periodKey_(x);return x;})});
  });
  out.sort(function(a,b){return a.classe.localeCompare(b.classe,'fr');});return{annee:year,classes:out};
}
function EUC_DEV441_catalogAdmin(year){return EUC_DEV441_catalog_(year,true);}
function EUC_DEV441_catalogPublic(year){if(typeof EUC_DEV583_catalogue==='function'){try{var c583=EUC_DEV583_catalogue(year);if(c583)return c583;}catch(e583){}}return EUC_DEV441_catalog_(year,false);}
function EUC_DEV441_target_(q,requireAdmin){
  q=q||{};var year=EUC_DEV368_year(q.annee),cid=EUC_DEV441_n_(q.classeId),pid=EUC_DEV441_n_(q.periodeId),found=null;
  EUC_DEV441_catalog_(year,requireAdmin).classes.some(function(c){if(c.classeId!==cid)return false;return(c.periodes||[]).some(function(p){if(p.id!==pid)return false;found={annee:year,famille:c.famille,classeId:cid,classe:c.classe,periode:p};return true;});});
  if(!found)throw new Error('Classe ou période introuvable.');return found;
}

function EUC_DEV441_ensurePpTable_(){
  var tables=EUC_ENT_grist('get','/tables').tables||[],c=EUC_DEV441_col_,cols=[
    c('Annee_scolaire','Année scolaire'),c('Famille','Famille'),c('Classe_id','Classe ID','Int'),c('Classe_nom','Classe'),c('Periode_id','Période ID','Int'),c('Periode_libelle','Période'),c('Date_fin','Date de fin'),
    c('Professeur_id','Professeur principal ID','Int'),c('Professeur_nom','Professeur principal'),c('Professeur_email','Courriel professeur'),c('Code_salt','Sel du code'),c('Code_hash','Empreinte du code'),
    c('Actif','Actif','Bool'),c('Date_creation','Date de création','DateTime'),c('Expiration','Expiration','DateTime'),c('Cree_par','Créé par'),c('Date_revocation','Date de révocation','DateTime'),
    c('Campagne_id','Campagne'),c('Etat_courriel','État courriel'),c('Date_courriel','Date courriel','DateTime'),c('Erreur_courriel','Erreur courriel')
  ],exists=tables.some(function(t){return t.id===EUC_DEV441_PP_TABLE_;});
  if(!exists)EUC_ENT_grist('post','/tables',{tables:[{id:EUC_DEV441_PP_TABLE_,columns:cols}]});
  else{var current=EUC_ENT_grist('get','/tables/'+EUC_DEV441_PP_TABLE_+'/columns').columns||[],have={};current.forEach(function(x){have[x.id]=true;});var missing=cols.filter(function(x){return!have[x.id];});if(missing.length)EUC_ENT_grist('post','/tables/'+EUC_DEV441_PP_TABLE_+'/columns',{columns:missing});}
}
function EUC_DEV441_ppRows_(){try{return EUC_IMPORT_lireRecords_(EUC_DEV441_PP_TABLE_)||[];}catch(e){return[];}}
function EUC_DEV441_ppPrincipal_(classeId,profId){
  var list=EUC_V155_professeursPrincipaux_(classeId)||[],p=list.filter(function(x){return EUC_DEV441_n_(x.id)===EUC_DEV441_n_(profId);})[0];
  if(!p)throw new Error('Ce professeur n’est pas professeur principal de la classe.');return p;
}
function EUC_DEV441_ppAdminData(q){
  EUC_DEV441_admin_();var t=EUC_DEV441_target_(q,false),rows=EUC_DEV441_ppRows_().filter(function(r){return EUC_DEV441_t_(r.Annee_scolaire)===t.annee&&EUC_DEV441_n_(r.Classe_id)===t.classeId&&EUC_DEV441_n_(r.Periode_id)===t.periode.id;});
  return{ok:true,target:t,principaux:EUC_V155_professeursPrincipaux_(t.classeId)||[],acces:rows.map(function(r){return{id:EUC_DEV441_n_(r.id),professeur:EUC_DEV441_t_(r.Professeur_nom),email:EUC_DEV441_t_(r.Professeur_email),actif:r.Actif!==false,expiration:EUC_DEV441_t_(r.Expiration),cree:EUC_DEV441_t_(r.Date_creation)};})};
}
function EUC_DEV441_generatePpAccess(q){
  var ctx=EUC_DEV441_admin_(),t=EUC_DEV441_target_(q,false),p=EUC_DEV441_ppPrincipal_(t.classeId,q&&q.profId),expiration=EUC_DEV441_expiration_(t.periode.fin);
  if(expiration.getTime()<=new Date().getTime())throw new Error('La période est terminée : aucun code ne peut être créé.');
  EUC_DEV441_ensurePpTable_();var rows=EUC_DEV441_ppRows_(),now=new Date().toISOString();
  rows.filter(function(r){return r.Actif!==false&&EUC_DEV441_t_(r.Annee_scolaire)===t.annee&&EUC_DEV441_n_(r.Classe_id)===t.classeId&&EUC_DEV441_n_(r.Periode_id)===t.periode.id&&EUC_DEV441_n_(r.Professeur_id)===EUC_DEV441_n_(p.id);}).forEach(function(r){EUC_ENT_grist('patch','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:[{id:r.id,fields:{Actif:false,Date_revocation:now}}]});});
  var code=EUC_DEV441_newCode_(),salt=Utilities.getUuid(),fields={Annee_scolaire:t.annee,Famille:t.famille,Classe_id:t.classeId,Classe_nom:t.classe,Periode_id:t.periode.id,Periode_libelle:t.periode.libelle,Date_fin:EUC_DEV441_dateIso_(t.periode.fin),Professeur_id:EUC_DEV441_n_(p.id),Professeur_nom:EUC_DEV441_t_(p.nom),Professeur_email:EUC_DEV441_t_(p.email),Code_salt:salt,Code_hash:EUC_DEV441_codeHash_(code,salt),Actif:true,Date_creation:now,Expiration:expiration.toISOString(),Cree_par:EUC_DEV441_t_(ctx.email)};
  var created=EUC_ENT_grist('post','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:[{fields:fields}]});
  return{ok:true,id:created&&created.records&&created.records[0]?created.records[0].id:0,code:code,professeur:fields.Professeur_nom,classe:t.classe,periode:t.periode.libelle,expiration:fields.Expiration,url:EUC_DEV368_boot().baseUrl+'?page=acces-pp-pfmp'};
}
function EUC_DEV441_revokePpAccess(q){EUC_DEV441_admin_();var id=EUC_DEV441_n_(q&&q.id);if(!id)throw new Error('Accès invalide.');EUC_ENT_grist('patch','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:[{id:id,fields:{Actif:false,Date_revocation:new Date().toISOString()}}]});return{ok:true};}
function EUC_DEV441_lookupPp_(code){
  var canonical=EUC_DEV441_codeCanon_(code);if(canonical.length<16)throw new Error('Code invalide.');
  var now=new Date().getTime(),row=EUC_DEV441_ppRows_().filter(function(r){return r.Actif!==false&&EUC_DEV441_codeHash_(canonical,r.Code_salt)===EUC_DEV441_t_(r.Code_hash);})[0];
  if(!row)throw new Error('Code inconnu ou révoqué.');var expires=EUC_DEV463_dateMs_(row.Expiration);if(!isFinite(expires)&&row.Date_fin)expires=EUC_DEV441_expiration_(row.Date_fin).getTime();if(!isFinite(expires)||expires<now)throw new Error('Ce code a expiré à la fin de la période.');return row;
}
function EUC_DEV441_ppScope_(access){
  var y=EUC_DEV441_t_(access.Annee_scolaire),cid=EUC_DEV441_n_(access.Classe_id),pid=EUC_DEV441_n_(access.Periode_id),d=EUC_DEV368_detail(y,cid,pid),aff=EUC_V156_affectations_(y,cid,pid)||[],by={};
  aff.forEach(function(a){var eid=EUC_DEV441_n_(EUC_PFMP_ref_(a.Eleve)),type=EUC_DEV441_t_(a.Type_suivi).toUpperCase();if(eid&&type)by[eid+'|'+type]=a;});
  var lignes=(d.lignes||[]).map(function(x){var tel=by[EUC_DEV441_n_(x.eleveId)+'|TELEPHONE'],vis=by[EUC_DEV441_n_(x.eleveId)+'|VISITE'];return{eleveId:EUC_DEV441_n_(x.eleveId),eleve:[x.nom,x.prenom].filter(Boolean).join(' '),statut:EUC_DEV441_t_(x.statut),telephone:tel?EUC_DEV441_t_(tel.Nom_professeur_snapshot):'',visite:vis?EUC_DEV441_t_(vis.Nom_professeur_snapshot):''};});
  return{ok:true,scope:{annee:y,famille:EUC_DEV441_t_(access.Famille),classeId:cid,classe:EUC_DEV441_t_(access.Classe_nom),periodeId:pid,periode:EUC_DEV441_t_(access.Periode_libelle),expiration:EUC_DEV441_t_(access.Expiration),professeurPrincipal:EUC_DEV441_t_(access.Professeur_nom)},professeurs:EUC_V156_professeurs_(),lignes:lignes};
}
function EUC_DEV441_unlockPp(q){return EUC_DEV441_ppScope_(EUC_DEV441_lookupPp_(q&&q.code));}
function EUC_DEV444_assertPpPageScope_(access,q){
  q=q||{};if(EUC_DEV441_t_(access.Annee_scolaire)!==EUC_DEV441_t_(q.annee)||EUC_DEV441_n_(access.Classe_id)!==EUC_DEV441_n_(q.classeId)||EUC_DEV441_n_(access.Periode_id)!==EUC_DEV441_n_(q.periodeId))throw new Error('Ce code appartient à une autre classe ou à une autre période.');
}
function EUC_DEV444_unlockPpForScope(q){var access=EUC_DEV441_lookupPp_(q&&q.code);EUC_DEV444_assertPpPageScope_(access,q);return EUC_DEV441_ppScope_(access);}
function EUC_DEV444_affecterPpForScope(q){var access=EUC_DEV441_lookupPp_(q&&q.code);EUC_DEV444_assertPpPageScope_(access,q);return EUC_DEV441_affecterPp(q);}
function EUC_DEV441_affecterPp(q){
  q=q||{};var access=EUC_DEV441_lookupPp_(q.code),type=EUC_DEV441_t_(q.type).toUpperCase(),profId=EUC_DEV441_n_(q.profId),ids=(q.eleveIds||[]).map(EUC_DEV441_n_).filter(function(x){return x>0;});
  if(['TELEPHONE','VISITE'].indexOf(type)<0)throw new Error('Type de suivi invalide.');if(!profId||!ids.length)throw new Error('Professeur et élèves requis.');
  var scope=EUC_DEV441_ppScope_(access),allowed={};scope.lignes.forEach(function(x){allowed[x.eleveId]=true;});if(ids.some(function(id){return!allowed[id];}))throw new Error('Un élève est hors du périmètre autorisé.');
  var prof=(EUC_IMPORT_lireRecords_('EUC_PROFESSEURS_PFMP')||[]).filter(function(p){return EUC_DEV441_n_(p.id)===profId&&p.Actif!==false;})[0];if(!prof)throw new Error('Professeur introuvable.');
  EUC_V156_assurerTable_();var y=EUC_DEV441_t_(access.Annee_scolaire),cid=EUC_DEV441_n_(access.Classe_id),pid=EUC_DEV441_n_(access.Periode_id),existing=EUC_IMPORT_lireRecords_(EUC_V156_TABLE_)||[],now=new Date().toISOString(),profNom=[prof.Civilite,prof.Prenom,prof.Nom].filter(Boolean).join(' '),token=EUC_DEV425_beginMutation_({annee:y,classeId:cid,periodeId:pid,reason:'affectation-professeur-principal'});
  ids.forEach(function(eid){var ex=existing.filter(function(r){return r.Actif!==false&&EUC_DEV441_t_(r.Annee_scolaire)===y&&EUC_DEV441_n_(EUC_PFMP_ref_(r.Classe))===cid&&EUC_DEV441_n_(EUC_PFMP_ref_(r.Periode))===pid&&EUC_DEV441_n_(EUC_PFMP_ref_(r.Eleve))===eid&&EUC_DEV441_t_(r.Type_suivi).toUpperCase()===type;})[0],fields={Annee_scolaire:y,Classe:cid,Periode:pid,Eleve:eid,Type_suivi:type,Professeur:profId,Nom_professeur_snapshot:profNom,Email_professeur_snapshot:EUC_DEV441_t_(prof.Email),Date_affectation:now,Affecte_par:'PP_TEMP:'+EUC_DEV441_n_(access.Professeur_id),Actif:true,Date_modification:now};if(ex)EUC_ENT_grist('patch','/tables/'+EUC_V156_TABLE_+'/records',{records:[{id:ex.id,fields:fields}]});else EUC_ENT_grist('post','/tables/'+EUC_V156_TABLE_+'/records',{records:[{fields:fields}]});});
  var snapshot=EUC_DEV425_finishMutation_(token),result=EUC_DEV441_ppScope_(access);result.snapshot=snapshot;return result;
}

function EUC_DEV444_email_(value){var s=EUC_DEV441_t_(value).toLowerCase();return/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)?s:'';}
function EUC_DEV444_periodKey_(p){return[EUC_DEV441_t_(p&&p.libelle).toUpperCase(),EUC_DEV441_dateIso_(p&&p.debut),EUC_DEV441_dateIso_(p&&p.fin)].join('|');}
function EUC_DEV444_ensureSignTable_(){
  var tables=EUC_ENT_grist('get','/tables').tables||[],c=EUC_DEV441_col_,cols=[c('Annee_scolaire','Année scolaire'),c('Classe_id','Classe ID','Int'),c('Classe_nom','Classe'),c('Adjoint_nom','Proviseur adjoint'),c('Adjoint_email','Courriel proviseur adjoint'),c('Ddf_nom','Direction déléguée'),c('Ddf_email','Courriel direction déléguée'),c('Actif','Actif','Bool'),c('Date_modification','Date modification','DateTime'),c('Modifie_par','Modifié par')],exists=tables.some(function(t){return t.id===EUC_DEV444_PP_SIGN_TABLE_;});
  if(!exists)EUC_ENT_grist('post','/tables',{tables:[{id:EUC_DEV444_PP_SIGN_TABLE_,columns:cols}]});
  else{var current=EUC_ENT_grist('get','/tables/'+EUC_DEV444_PP_SIGN_TABLE_+'/columns').columns||[],have={};current.forEach(function(x){have[x.id]=true;});var missing=cols.filter(function(x){return!have[x.id];});if(missing.length)EUC_ENT_grist('post','/tables/'+EUC_DEV444_PP_SIGN_TABLE_+'/columns',{columns:missing});}
}
function EUC_DEV444_signRows_(){try{return EUC_IMPORT_lireRecords_(EUC_DEV444_PP_SIGN_TABLE_)||[];}catch(e){return[];}}
function EUC_DEV444_campaignTargets_(q){
  /* DEV674 : lot choisi par famille, niveau (et classe facultative) et période. */
  if(q&&q.periodeCle)return EUC_DEV674_cible_(q);
  var anchor=EUC_DEV441_target_(q,false),key=EUC_DEV444_periodKey_(anchor.periode),classes=EUC_DEV441_catalog_(anchor.annee,false).classes.filter(function(c){return c.famille===anchor.famille;}),out=[];
  classes.forEach(function(c){(c.periodes||[]).forEach(function(p){if(EUC_DEV444_periodKey_(p)===key)out.push({annee:anchor.annee,famille:c.famille,classeId:c.classeId,classe:c.classe,periode:p});});});
  return{anchor:anchor,targets:out};
}
function EUC_DEV444_campaignPreview(q){
  EUC_DEV441_admin_();var campaign=EUC_DEV444_campaignTargets_(q),saved=EUC_DEV444_signRows_(),by={};
  saved.forEach(function(r){if(r.Actif!==false)by[EUC_DEV441_t_(r.Annee_scolaire)+'|'+EUC_DEV441_n_(r.Classe_id)]=r;});
  var classes=campaign.targets.map(function(t){var s=by[t.annee+'|'+t.classeId]||{},pp=EUC_V155_professeursPrincipaux_(t.classeId)||[];return{annee:t.annee,famille:t.famille,classeId:t.classeId,classe:t.classe,periodeId:t.periode.id,periode:t.periode.libelle,debut:t.periode.debut,fin:t.periode.fin,principaux:pp.map(function(p){return{id:EUC_DEV441_n_(p.id),nom:EUC_DEV441_t_(p.nom),email:EUC_DEV444_email_(p.email)};}),adjointNom:EUC_DEV441_t_(s.Adjoint_nom),adjointEmail:EUC_DEV444_email_(s.Adjoint_email),ddfNom:EUC_DEV441_t_(s.Ddf_nom),ddfEmail:EUC_DEV444_email_(s.Ddf_email)};});
  if(typeof EUC_DEV675_marquer_==='function')EUC_DEV675_marquer_(classes);
  var recipients=0,blocking=[];classes.forEach(function(c){if(!c.principaux.length)blocking.push(c.classe+' : aucun professeur principal');c.principaux.forEach(function(p){if(p.email)recipients++;else blocking.push(c.classe+' : courriel manquant pour '+p.nom);});});
  return{ok:true,anchor:campaign.anchor,classes:classes,recipients:recipients,blocking:blocking,siteUrl:EUC_DEV444_publicSite_()};
}
function EUC_DEV444_saveCampaignSignatures(q){
  var ctx=EUC_DEV441_admin_(),items=q&&q.classes||[];if(!items.length)throw new Error('Aucune classe à configurer.');EUC_DEV444_ensureSignTable_();var rows=EUC_DEV444_signRows_(),now=new Date().toISOString();
  items.forEach(function(x){var y=EUC_DEV368_year(x.annee),cid=EUC_DEV441_n_(x.classeId),nom=EUC_DEV441_t_(x.classe),adj=EUC_DEV441_t_(x.adjointNom),adjMail=EUC_DEV444_email_(x.adjointEmail),ddf=EUC_DEV441_t_(x.ddfNom),ddfMail=EUC_DEV444_email_(x.ddfEmail);if(!cid)return;/* DEV676 : signataires facultatifs ; une ligne vide n'est créée que pour effacer une signature existante. */var ex0=rows.filter(function(r){return r.Actif!==false&&EUC_DEV441_t_(r.Annee_scolaire)===y&&EUC_DEV441_n_(r.Classe_id)===cid;})[0];if(!adj&&!adjMail&&!ddf&&!ddfMail&&!ex0)return;var fields={Annee_scolaire:y,Classe_id:cid,Classe_nom:nom,Adjoint_nom:adj,Adjoint_email:adjMail,Ddf_nom:ddf,Ddf_email:ddfMail,Actif:true,Date_modification:now,Modifie_par:EUC_DEV441_t_(ctx.email)},ex=rows.filter(function(r){return r.Actif!==false&&EUC_DEV441_t_(r.Annee_scolaire)===y&&EUC_DEV441_n_(r.Classe_id)===cid;})[0];if(ex)EUC_ENT_grist('patch','/tables/'+EUC_DEV444_PP_SIGN_TABLE_+'/records',{records:[{id:ex.id,fields:fields}]});else EUC_ENT_grist('post','/tables/'+EUC_DEV444_PP_SIGN_TABLE_+'/records',{records:[{fields:fields}]});});return EUC_DEV444_campaignPreview(q);
}
function EUC_DEV444_ppMailBody_(c,p,access,perso){
  var msg=EUC_DEV677_perso_(perso);
  /* DEV680c : un message saisi porte sa propre formule d'appel (« Cher collègue, ») ; sinon « Bonjour, » sans nom. */
  return(msg.message?[msg.message,'']:['Bonjour,','']).concat(['Dans le cadre de la préparation de la période de formation en milieu professionnel, il vous appartient, en concertation avec les professeurs d’atelier et d’enseignement général qui suivent les élèves, de répartir le suivi des élèves de la classe '+c.classe+'.','','Période : '+c.periode+' — du '+c.debut+' au '+c.fin,'Code temporaire : '+access.code,'Ce code est valable pour toute la durée de cette période de stage, jusqu’au '+Utilities.formatDate(new Date(access.expiration),'Europe/Paris','dd/MM/yyyy à HH:mm')+'. Vous pouvez donc revenir modifier les affectations autant que nécessaire.','','Ordre conseillé :','• dans un premier temps, affectez les professeurs chargés du suivi téléphonique ;','• dans un second temps, affectez les professeurs visiteurs (professeurs d’atelier).','','Pour l’utiliser :','1. Connectez-vous à Atrium, puis ouvrez l’application « Suivi PFMP ».','2. Ouvrez '+c.classe+' puis '+c.periode+'.','3. Cliquez sur « Accès professeur principal » et saisissez le code ci-dessus.','','Cet accès est strictement limité à cette classe, à cette période et aux affectations de suivi téléphonique ou de visite.','','Cordialement,','']).concat(msg.signature?msg.signature.split('\n'):EUC_DEV676_signature_(c)).join('\n');
}
/* DEV676 : signature du courriel selon les signataires renseignés, sinon signature générique. */
function EUC_DEV676_signature_(c){
  var l=[];if(EUC_DEV441_t_(c&&c.adjointNom))l.push(c.adjointNom,'Proviseur adjoint');if(EUC_DEV441_t_(c&&c.ddfNom)){if(l.length)l.push('');l.push(c.ddfNom,'Direction déléguée aux formations professionnelles et technologiques');}
  return l.length?l:['L’équipe PFMP','Lycée Les Eucalyptus'];
}
/* DEV677 : message et signature saisis par l'administration pour le lot (texte brut, longueur bornée). */
function EUC_DEV677_perso_(q){
  var nettoie=function(v,max){return String(v==null?'':v).replace(/\r\n?/g,'\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g,'').replace(/\n{3,}/g,'\n\n').trim().slice(0,max);};
  return{message:nettoie(q&&q.message,2000),signature:nettoie(q&&q.signature,300)};
}
function EUC_DEV677_objet_(c){return'[PFMP] Affectations à compléter — '+c.classe+' — '+c.periode;}
/* Aperçu exact du courriel (premier destinataire, code masqué) et compte réellement expéditeur, avant confirmation. */
function EUC_DEV677_apercu(q){
  EUC_DEV441_admin_();var preview=EUC_DEV444_campaignPreview(q);if(preview.blocking.length)throw new Error('Campagne incomplète : '+preview.blocking.join(' ; '));if(!preview.recipients)throw new Error('Aucun destinataire.');
  var c=null,p=null;preview.classes.some(function(x){var y=x.principaux.filter(function(z){return z.email;})[0];if(y){c=x;p=y;}return!!y;});
  var expediteur='';try{expediteur=Session.getEffectiveUser().getEmail();}catch(e){}
  return{ok:true,expediteur:expediteur,nom:'Lycée Les Eucalyptus — PFMP',destinataires:preview.recipients,classes:preview.classes.length,exemple:p.nom+' ('+c.classe+')',objet:EUC_DEV677_objet_(c),corps:EUC_DEV444_ppMailBody_(c,p,{code:'XXXXX-XXXXX-XXXXX-XXXXX',expiration:EUC_DEV441_expiration_(c.fin).toISOString()},q)};
}
function EUC_DEV444_sendCampaign(q){
  var ctx=EUC_DEV441_admin_(),preview=EUC_DEV444_campaignPreview(q);if(preview.blocking.length)throw new Error('Campagne incomplète : '+preview.blocking.join(' ; '));if(!preview.recipients)throw new Error('Aucun destinataire.');if(MailApp.getRemainingDailyQuota()<preview.recipients)throw new Error('Quota de courriels insuffisant pour cette campagne.');
  var lock=LockService.getScriptLock();if(!lock.tryLock(5000))throw new Error('Une campagne est déjà en cours.');var campaignId='PP-'+Utilities.formatDate(new Date(),'Europe/Paris','yyyyMMdd-HHmmss')+'-'+Utilities.getUuid().slice(0,8),sent=[],failed=[];
  try{
    /* DEV682 : envoi idempotent. Le même envoi (identifiant créé à l'aperçu) rejoué par le navigateur ou Apps Script renvoie le
       résultat déjà obtenu, sans nouveaux codes ni nouveaux courriels ; et une classe dont les codes ont été envoyés il y a moins
       de 10 minutes est refusée (autre onglet, double déclenchement). */
    var envoiCle=EUC_DEV682_cleEnvoi_(q),cacheEnvoi=null,dejaEnvoi=null;try{cacheEnvoi=CacheService.getScriptCache();dejaEnvoi=envoiCle&&cacheEnvoi.get(envoiCle);}catch(eC){cacheEnvoi=null;}
    if(dejaEnvoi){var r0=JSON.parse(dejaEnvoi);r0.deja=true;return r0;}
    EUC_DEV441_ensurePpTable_();var existing=EUC_DEV441_ppRows_(),now=new Date().toISOString(),jobs=[],revocations=[];
    var recents=EUC_DEV682_recents_(preview.classes,existing,Date.now());if(recents.length)throw new Error('Les codes de '+recents.join(', ')+' ont déjà été envoyés il y a moins de 10 minutes : vérifiez vos « Messages envoyés » avant de recommencer.');
    preview.classes.forEach(function(c){var expiration=EUC_DEV441_expiration_(c.fin);if(expiration.getTime()<=Date.now())throw new Error(c.classe+' : la période est terminée.');c.principaux.forEach(function(p){existing.filter(function(r){return r.Actif!==false&&EUC_DEV441_t_(r.Annee_scolaire)===c.annee&&EUC_DEV441_n_(r.Classe_id)===c.classeId&&EUC_DEV441_n_(r.Periode_id)===c.periodeId&&EUC_DEV441_n_(r.Professeur_id)===p.id;}).forEach(function(r){revocations.push({id:r.id,fields:{Actif:false,Date_revocation:now}});});var code=EUC_DEV441_newCode_(),salt=Utilities.getUuid(),fields={Annee_scolaire:c.annee,Famille:c.famille,Classe_id:c.classeId,Classe_nom:c.classe,Periode_id:c.periodeId,Periode_libelle:c.periode,Date_fin:EUC_DEV441_dateIso_(c.fin),Professeur_id:p.id,Professeur_nom:p.nom,Professeur_email:p.email,Code_salt:salt,Code_hash:EUC_DEV441_codeHash_(code,salt),Actif:true,Date_creation:now,Expiration:expiration.toISOString(),Cree_par:EUC_DEV441_t_(ctx.email),Campagne_id:campaignId,Etat_courriel:'EN_COURS'};jobs.push({classe:c,professeur:p,code:code,expiration:fields.Expiration,fields:fields,id:0});});});
    if(revocations.length)EUC_ENT_grist('patch','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:revocations});var created=EUC_ENT_grist('post','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:jobs.map(function(j){return{fields:j.fields};})}),createdRows=created&&created.records||[];if(createdRows.length!==jobs.length){var partial=createdRows.map(function(r){return{id:EUC_DEV441_n_(r.id),fields:{Actif:false,Date_revocation:new Date().toISOString(),Etat_courriel:'ERREUR',Erreur_courriel:'Création de campagne incomplète'}};}).filter(function(r){return r.id;});if(partial.length)EUC_ENT_grist('patch','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:partial});throw new Error('Création incomplète des codes : aucun courriel n’a été envoyé.');}createdRows.forEach(function(r,i){jobs[i].id=EUC_DEV441_n_(r.id);});
    var finalPatches=[];jobs.forEach(function(j){try{MailApp.sendEmail({to:j.professeur.email,replyTo:j.classe.adjointEmail||undefined,name:'Lycée Les Eucalyptus — PFMP',subject:EUC_DEV677_objet_(j.classe),body:EUC_DEV444_ppMailBody_(j.classe,j.professeur,j,q)});finalPatches.push({id:j.id,fields:{Etat_courriel:'ENVOYE',Date_courriel:new Date().toISOString(),Erreur_courriel:''}});sent.push({classe:j.classe.classe,professeur:j.professeur.nom,email:j.professeur.email});}catch(e){finalPatches.push({id:j.id,fields:{Actif:false,Date_revocation:new Date().toISOString(),Etat_courriel:'ERREUR',Erreur_courriel:String(e&&e.message||e).slice(0,500)}});failed.push({classe:j.classe.classe,professeur:j.professeur.nom,error:String(e&&e.message||e)});}});if(finalPatches.length)EUC_ENT_grist('patch','/tables/'+EUC_DEV441_PP_TABLE_+'/records',{records:finalPatches});
    var resultat={ok:failed.length===0,campaignId:campaignId,envoyes:sent,echecs:failed,declenchePar:EUC_DEV441_t_(ctx.email)};
    if(cacheEnvoi&&envoiCle){try{cacheEnvoi.put(envoiCle,JSON.stringify(resultat),21600);}catch(eP){}}
    return resultat;
  }finally{lock.releaseLock();}
}
function EUC_DEV682_cleEnvoi_(q){var id=String(q&&q.envoiId||'').replace(/[^A-Za-z0-9_-]/g,'').slice(0,60);return id?'EUC_DEV682_ENVOI_'+id:'';}
var EUC_DEV682_DELAI_MS_=10*60*1000;
function EUC_DEV682_recents_(classes,existing,maintenant){
  var out=[];(classes||[]).forEach(function(c){var r=(existing||[]).some(function(x){if(x.Actif===false||EUC_DEV441_t_(x.Annee_scolaire)!==c.annee||EUC_DEV441_n_(x.Classe_id)!==c.classeId||EUC_DEV441_n_(x.Periode_id)!==c.periodeId||!EUC_DEV441_t_(x.Campagne_id))return false;var t=new Date(x.Date_creation).getTime();return isFinite(t)&&maintenant-t<EUC_DEV682_DELAI_MS_;});if(r)out.push(c.classe);});
  return out;
}

function EUC_DEV443_postal_(value){var s=EUC_DEV441_t_(value).replace(/\s+/g,'');return /^\d{4}$/.test(s)?'0'+s:s;}
function EUC_DEV443_normalizeAddress_(adresse){
  var s=EUC_DEV441_t_(adresse).replace(/[·•]/g,',').replace(/\s*,\s*/g,', ').replace(/\s+/g,' ').trim();
  /* Grist renvoie parfois un CP typé nombre : 06100 devient alors 6100.
     La correction reste strictement limitée au segment postal placé avant la commune. */
  s=s.replace(/(^|[,;]\s+|\s)(\d{4})(?=(?:\s*[,;]\s*|\s+)[A-Za-zÀ-ÖØ-öø-ÿ'’ -]+$)/,function(all,prefix,cp){return prefix+EUC_DEV443_postal_(cp)});
  /* Les imports historiques ont parfois concaténé deux fois le couple
   * code postal / commune (« 06600 ANTIBES, 06600 ANTIBES »), ou l'ont
   * séparé en deux segments (« 06000, NICE »). Ces variantes désignent la
   * même adresse et ne doivent ni créer un doublon ni perturber le moteur. */
  s=s.replace(/,\s*(\d{5})\s*,\s*([A-Za-zÀ-ÖØ-öø-ÿ'’ -]+)$/,' $1 $2');
  var repeated=s.match(/\b(\d{5})\s+([A-Za-zÀ-ÖØ-öø-ÿ'’ -]+?)(?:,\s*|\s+)\1\s+\2$/i);
  if(repeated)s=s.slice(0,repeated.index)+repeated[1]+' '+repeated[2];
  return s.replace(/\s+,/g,',').replace(/,\s*,+/g,', ').replace(/\s+/g,' ').trim();
}
function EUC_DEV443_geoIdentity_(entreprise,adresse,siret){
  var sir=EUC_DEV441_t_(siret).replace(/\D/g,'');if(sir.length===14)return'SIRET|'+sir;
  var ent=EUC_DEV441_t_(entreprise).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b(SARL|SAS|SA|EURL|ETS|ETABLISSEMENTS?)\b/g,' ').replace(/[^A-Z0-9]+/g,' ').trim();
  var adr=EUC_DEV443_normalizeAddress_(adresse).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b(AVENUE|AV)\b/g,'AV').replace(/\b(BOULEVARD|BD)\b/g,'BD').replace(/[^A-Z0-9]+/g,' ').trim();
  return'ADRESSE|'+ent+'|'+adr;
}
function EUC_DEV443_addressRank_(adresse){var s=EUC_DEV443_normalizeAddress_(adresse),rank=/\b\d{5}\b/.test(s)?100:0;rank+=/^\s*\d+[A-Za-z]?\b/.test(s)?30:0;return rank-Math.min(99,s.length)/100;}
function EUC_DEV443_savedCountry_(row,classified){var p=EUC_DEV441_t_(row&&row.Pays);return classified.pays==='FRANCE'||classified.pays==='MONACO'?classified.pays:(p||classified.pays);}
function EUC_DEV443_savedStatus_(row,classified){var s=EUC_DEV441_t_(row&&row.Statut);
  /* DEV667 : point enregistré hors de France et de Monaco (0,0 d'une coordonnée vide) : à regéocoder. */
  if(['GEOCODE_AUTOMATIQUE','VALIDE_MANUELLEMENT'].indexOf(s)>=0&&typeof EUC_DEV667_coordOk_==='function'&&!EUC_DEV667_coordOk_(row.Latitude,row.Longitude))return classified.pays==='FRANCE'?'A_REGEOCODER':classified.statut;if(s==='A_VALIDER_MANUELLEMENT'&&(row.Latitude==null||row.Longitude==null))return'COORDONNEES_A_RENSEIGNER';return s||classified.statut;}
function EUC_DEV441_geoKey_(entreprise,adresse,siret){return EUC_DEV441_digest_(EUC_DEV443_geoIdentity_(entreprise,adresse,siret)).slice(0,32);}
function EUC_DEV441_geoClassify_(adresse){
  var s=EUC_DEV443_normalizeAddress_(adresse).toUpperCase(),postals=s.match(/\b\d{5}\b/g)||[],cp=postals.length?postals[postals.length-1]:'';
  if(/\bMONACO\b/.test(s)||cp==='98000')return{pays:'MONACO',codePostal:cp||'98000',statut:'COORDONNEES_A_RENSEIGNER'};
  /* Un nom de voie français peut contenir un pays (RUE DE BELGIQUE à Nice).
   * Un code postal français explicite est donc prioritaire sur les mots de
   * pays ; le pays étranger n'est retenu qu'en l'absence de CP français. */
  if(cp&&/^(?:(?:0[1-9]|[1-8]\d|9[0-5])\d{3}|(?:97[1-6]|98[4-8])\d{2})$/.test(cp))return{pays:'FRANCE',codePostal:cp,statut:'A_GEOCODER'};
  if(/\b(ITALIE|ITALY|SUISSE|SWITZERLAND|ESPAGNE|SPAIN|ALLEMAGNE|GERMANY|BELGIQUE|BELGIUM)\b/.test(s))return{pays:'ETRANGER',codePostal:cp,statut:'COORDONNEES_A_RENSEIGNER'};
  if(cp)return{pays:'FRANCE',codePostal:cp,statut:'A_GEOCODER'};
  return{pays:'INDETERMINE',codePostal:'',statut:'COORDONNEES_A_RENSEIGNER'};
}

function EUC_DEV540_geoWords_(value){
  /* DEV731 : types de voie génériques (PROMENADE, ALLEE, QUAI…) ignorés, sinon « Promenade des Arts » passait pour
   * « Promenade des Anglais » ; numéro de route départementale / nationale comparé (RD6007 ≠ RD6098). */
  var stop={RUE:1,AVENUE:1,AV:1,BOULEVARD:1,BD:1,ROUTE:1,CHEMIN:1,IMPASSE:1,PLACE:1,PL:1,PRESIDENT:1,DE:1,DU:1,DES:1,LA:1,LE:1,LES:1,ET:1,FRANCE:1,PROMENADE:1,ALLEE:1,QUAI:1,COURS:1,TRAVERSE:1,MONTEE:1,DESCENTE:1,ESPLANADE:1,SQUARE:1,PASSAGE:1,SENTIER:1,VOIE:1,ZAC:1,ZONE:1,PARC:1,QUARTIER:1,LIEU:1,DIT:1,SAINT:1,SAINTE:1};
  var s=EUC_DEV441_t_(value).toUpperCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b\d{5}\b.*$/,'').replace(/\b(?:ROUTE\s+)?(?:DEPARTEMENTALE|RD)\s*(\d+)\b/g,' RD$1 ').replace(/\bROUTE\s+D\s*(\d+)\b/g,' RD$1 ').replace(/\b(?:ROUTE\s+)?(?:NATIONALE|RN)\s*(\d+)\b/g,' RN$1 ');return s.split(/[^A-Z0-9]+/).filter(function(w){return w.length>2&&!/^\d+$/.test(w)&&!stop[w];});
}
function EUC_DEV540_geoCandidate_(features,address,postal){
  var requested=EUC_DEV540_geoWords_(address),best=null,bestRank=-1;
  (features||[]).forEach(function(feature){
    var p=feature&&feature.properties||{},coords=feature&&feature.geometry&&feature.geometry.coordinates,hitPostal=EUC_DEV443_postal_(p.postcode||''),label=EUC_DEV441_t_(p.label),words=EUC_DEV540_geoWords_(label),overlap=0;
    if(!coords||coords.length<2||postal&&hitPostal&&hitPostal!==postal)return;
    requested.forEach(function(w){if(words.indexOf(w)>=0)overlap++;});
    var specific=['housenumber','street'].indexOf(EUC_DEV441_t_(p.type).toLowerCase())>=0,score=Number(p.score)||0,rank=score*10+overlap*2+(specific?2:0)+(postal&&hitPostal===postal?3:0);
    /* Une proposition sans aucun mot significatif de la voie n'est jamais
     * enregistrée automatiquement : cela évite par exemple de remplacer le
     * boulevard Wilson par le jardin René-Cassin. */
    if(requested.length&&overlap===0)return;if(rank>bestRank){bestRank=rank;best={feature:feature,overlap:overlap,specific:specific};}
  });
  return best;
}
function EUC_DEV540_geoSavedRelevant_(source,proposed){
  var requested=EUC_DEV540_geoWords_(source),found=EUC_DEV540_geoWords_(proposed),overlap=0;if(!requested.length||!found.length)return true;
  requested.forEach(function(w){if(found.indexOf(w)>=0)overlap++;});return overlap>0;
}
function EUC_DEV540_monacoQuery_(address){
  var s=EUC_DEV443_normalizeAddress_(address),i=s.search(/\b98000\b/);if(i>=0)s=s.slice(0,i).replace(/[\s,;]+$/,'');
  s=s.replace(/\b(?:ROQUEBRUNE(?:[- ]CAP[- ]MARTIN)?|BEAUSOLEIL|CAP D['’]AIL)\b.*$/i,'').replace(/[\s,;]+$/,'');
  return(s?s+', ':'')+'98000 MONACO';
}
function EUC_DEV441_ensureGeoTable_(){
  if(EUC_DEV523_GEO_SCHEMA_READY_)return true;
  try{
    if(CacheService.getScriptCache().get(EUC_DEV523_GEO_SCHEMA_CACHE_)==='1'){
      EUC_DEV523_GEO_SCHEMA_READY_=true;return true;
    }
  }catch(eCache){}
  var tables=EUC_ENT_grist('get','/tables').tables||[],c=EUC_DEV441_col_,cols=[c('Cle_adresse','Clé adresse'),c('SIRET','SIRET'),c('Entreprise','Entreprise'),c('Adresse_source','Adresse source'),c('Adresse_normalisee','Adresse normalisée'),c('Pays','Pays'),c('Code_postal','Code postal'),c('Commune','Commune'),c('Latitude','Latitude','Numeric'),c('Longitude','Longitude','Numeric'),c('Score','Score','Numeric'),c('Precision','Précision'),c('Fournisseur','Fournisseur'),c('Statut','Statut'),c('Date_geocodage','Date géocodage','DateTime'),c('Valide_par','Validé par'),c('Date_validation','Date validation','DateTime'),c('Commentaire','Commentaire')],exists=tables.some(function(t){return t.id===EUC_DEV441_GEO_TABLE_;});
  if(!exists)EUC_ENT_grist('post','/tables',{tables:[{id:EUC_DEV441_GEO_TABLE_,columns:cols}]});
  else{var current=EUC_ENT_grist('get','/tables/'+EUC_DEV441_GEO_TABLE_+'/columns').columns||[],have={};current.forEach(function(x){have[x.id]=true;});var missing=cols.filter(function(x){return!have[x.id];});if(missing.length)EUC_ENT_grist('post','/tables/'+EUC_DEV441_GEO_TABLE_+'/columns',{columns:missing});}
  EUC_DEV523_GEO_SCHEMA_READY_=true;
  try{CacheService.getScriptCache().put(EUC_DEV523_GEO_SCHEMA_CACHE_,'1',21600);}catch(ePut){}
  return true;
}
function EUC_DEV441_geoRows_(){try{return EUC_IMPORT_lireRecords_(EUC_DEV441_GEO_TABLE_)||[];}catch(e){return[];}}
function EUC_DEV441_geoTargets_(q){
  q=q||{};var y=EUC_DEV368_year(q.annee),fam=EUC_DEV441_t_(q.famille),cid=EUC_DEV441_n_(q.classeId),pid=EUC_DEV441_n_(q.periodeId),out=[];
  EUC_DEV441_catalog_(y,false).classes.forEach(function(c){if(fam&&c.famille!==fam)return;if(cid&&c.classeId!==cid)return;(c.periodes||[]).forEach(function(p){if(pid&&p.id!==pid)return;out.push({annee:y,famille:c.famille,classeId:c.classeId,classe:c.classe,periode:p});});});return out;
}
/* DEV445 — index géographique incrémental.
 *
 * L'ancien parcours reconstruisait chaque détail classe/période, puis relisait
 * la table géographique avant CHAQUE écriture. Un lot de 40 adresses pouvait
 * ainsi consommer plusieurs centaines d'appels Grist. Les détails persistants
 * DEV427 sont déjà enrichis : une lecture annuelle groupée suffit. */
function EUC_DEV445_geoAddressFingerprint_(value){
  return EUC_DEV443_normalizeAddress_(value).toUpperCase().normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').replace(/[^A-Z0-9]+/g,' ').trim();
}
function EUC_DEV445_geoSnapshotDetails_(q){
  q=q||{};var y=EUC_DEV368_year(q.annee),fam=EUC_DEV441_t_(q.famille).toUpperCase(),cid=EUC_DEV441_n_(q.classeId),pid=EUC_DEV441_n_(q.periodeId),rows=[],latest={},prefix=typeof EUC_DEV427_DETAIL_PREFIX_==='string'?EUC_DEV427_DETAIL_PREFIX_:'__DEV427_DETAIL__';
  try{rows=EUC_DEV190G_fastRecords_(EUC_DEV190E_INDEX_TABLE_,{Annee_scolaire:[y]})||[];}catch(e){rows=[];}
  rows.forEach(function(r){
    var f=r.fields||r;if(f.Actif===false)return;var tech=EUC_DEV441_t_(f.Famille);if(tech.indexOf(prefix)!==0)return;
    var tail=tech.slice(prefix.length).split('_'),rowFam=EUC_DEV441_t_(tail[0]).toUpperCase(),rowCid=EUC_DEV441_n_(tail[1]),rowPid=EUC_DEV441_n_(tail[2]);
    if(fam&&rowFam!==fam)return;if(cid&&rowCid!==cid)return;if(pid&&rowPid!==pid)return;
    var key=rowFam+'|'+rowCid+'|'+rowPid,at=Date.parse(f.Updated_at||'')||0,id=EUC_DEV441_n_(r.id);if(latest[key]&&(latest[key].at>at||(latest[key].at===at&&latest[key].id>id)))return;
    try{latest[key]={at:at,id:id,famille:rowFam,detail:JSON.parse(f.Payload_JSON||'{}')};}catch(eJson){}
  });
  var out=Object.keys(latest).map(function(k){var x=latest[k],d=x.detail||{};d.famille=EUC_DEV441_t_(d.famille||x.famille).toUpperCase();d.annee=EUC_DEV441_t_(d.annee||y);return d;});
  /* Compatibilité avec une recette n'ayant pas encore les lignes DEV427. */
  if(!out.length){
    try{rows=EUC_DEV190G_fastRecords_(EUC_DEV190I_TABLE_,{Annee_scolaire:[y]})||[];}catch(eFallback){rows=[];}
    latest={};rows.forEach(function(r){var f=r.fields||r;if(f.Actif===false)return;var rowFam=EUC_DEV441_t_(f.Famille).toUpperCase(),rowCid=EUC_DEV441_n_(f.Classe_id),rowPid=EUC_DEV441_n_(f.Periode_id);if(fam&&rowFam!==fam)return;if(cid&&rowCid!==cid)return;if(pid&&rowPid!==pid)return;var key=rowFam+'|'+rowCid+'|'+rowPid,at=Date.parse(f.Updated_at||'')||0,id=EUC_DEV441_n_(r.id);if(latest[key]&&(latest[key].at>at||(latest[key].at===at&&latest[key].id>id)))return;try{latest[key]={at:at,id:id,famille:rowFam,detail:JSON.parse(f.Payload_JSON||'{}')};}catch(eJson){}});
    out=Object.keys(latest).map(function(k){var x=latest[k],d=x.detail||{};d.famille=EUC_DEV441_t_(d.famille||x.famille).toUpperCase();d.annee=EUC_DEV441_t_(d.annee||y);return d;});
  }
  return out;
}
/* DEV765 : seule la saisie en ligne de la même entreprise (SIRET) ou, sans SIRET, des mêmes dates est reprise :
 * un élève qui a changé d'entreprise ne prête jamais le responsable de l'une à l'autre. Copie des lignes, aucune écriture. */
function EUC_DEV765_restaurerResponsables_(rows){
  if(typeof EUC_DEV528_jotformContactIndex_!=='function'||typeof EUC_DEV528_contactKey_!=='function')return rows;
  var manque=(rows||[]).some(function(r){var a=r.fields||r;return !EUC_DEV441_t_(a.Responsable_nom)&&!EUC_DEV441_t_(a.Responsable_prenom)||!EUC_DEV441_t_(a.Responsable_telephone)||!EUC_DEV441_t_(a.Responsable_courriel);});
  if(!manque)return rows;
  var idx;try{idx=EUC_DEV528_jotformContactIndex_()||{};}catch(e){return rows;}
  var ref=function(v){return EUC_DEV441_n_(typeof EUC_DEV340_ref_==='function'?EUC_DEV340_ref_(v):(Array.isArray(v)?v[1]:v));},first=function(a,b){return EUC_DEV441_t_(a)||EUC_DEV441_t_(b);};
  return rows.map(function(r){
    var a=Object.assign({},r.fields||r,{id:r.id}),eleve=ref(a.Eleve),classe=ref(a.Classe_convention),siret=EUC_DEV441_t_(a.Entreprise_siret||a.Entreprise_siret_snapshot).replace(/\D/g,''),c=null;
    if(!eleve)return a;
    if(siret.length===14)c=(idx.exact||{})[EUC_DEV528_contactKey_(eleve,classe,siret)]||(idx.loose||{})[EUC_DEV528_looseKey_(eleve,siret)]||null;
    else if(classe&&typeof EUC_DEV530_periodKey_==='function'&&typeof EUC_DEV530_date_==='function')c=(idx.period||{})[EUC_DEV530_periodKey_(eleve,classe,a.Date_debut||a.Date_declaree_debut,a.Date_fin||a.Date_declaree_fin)]||null;
    if(!c)return a;
    if(!EUC_DEV441_t_(a.Responsable_nom)&&!EUC_DEV441_t_(a.Responsable_prenom))a.Responsable_nom=EUC_DEV441_t_(c.nom);
    a.Responsable_telephone=first(a.Responsable_telephone,c.telephone);a.Responsable_courriel=first(a.Responsable_courriel,c.courriel);
    return a;
  });
}
function EUC_DEV513_geoAccessDetails_(q){
  q=q||{};var y=EUC_DEV368_year(q.annee),fam=EUC_DEV441_t_(q.famille).toUpperCase(),cid=EUC_DEV441_n_(q.classeId),pid=EUC_DEV441_n_(q.periodeId),allowed={},classInfo={},rows=[],groups={};
  try{(EUC_DEV441_catalog_(y,false).classes||[]).forEach(function(c){var id=EUC_DEV441_n_(c.classeId),periods={};(c.periodes||[]).forEach(function(p){var periodId=EUC_DEV441_n_(p.id||p.periodeId);if(periodId)periods[String(periodId)]=EUC_DEV441_t_(p.libelle||p.nom);});if(id)classInfo[String(id)]={famille:EUC_DEV441_t_(c.famille).toUpperCase(),nom:EUC_DEV441_t_(c.classe),periodes:periods};});}catch(eCatalog){}
  if(cid)allowed[String(cid)]=true;
  else if(fam){
    Object.keys(classInfo).forEach(function(id){if(classInfo[id].famille===fam)allowed[id]=true;});
    /* Un démarrage à froid ou une ancienne année peut ne pas encore disposer
     * du snapshot public de famille. Les conventions actives restent alors le
     * repli autorisé : ne pas les supprimer uniquement parce que le catalogue
     * agrégé est momentanément absent. Quand le champ famille existe sur la
     * ligne, il est tout de même contrôlé ci-dessous. */
  }
  /* DEV514 — même règle que le suivi canonique : les anciennes références
   * Grist ne doivent pas être éliminées par un filtre serveur sur les Ref.
   * La lecture reste annuelle et le périmètre classe/période est appliqué
   * juste après avec les références normalisées. */
  var filters={Annee_scolaire:[y]};
  try{
    if(typeof EUC_DEV190G_fastRecords_==='function')rows=EUC_DEV190G_fastRecords_(EUC_CONVENTION_ACCES_TABLE_,filters)||[];
    else if(typeof EUC_CONVENTION_lireAccesFraisV108_==='function')rows=EUC_CONVENTION_lireAccesFraisV108_()||[];
  }catch(eRows){rows=[];}
  /* DEV765 : responsables saisis par l'élève dans le formulaire en ligne (JotForm) mais non recopiés dans la
   * convention par l'ancien import : restaurés en lecture seule (DEV528), sur une copie — rien n'est écrit. */
  rows=EUC_DEV765_restaurerResponsables_(rows);
  rows.forEach(function(r){
    var a=r.fields||r,ac=EUC_DEV441_n_(typeof EUC_DEV340_ref_==='function'?EUC_DEV340_ref_(a.Classe_convention):a.Classe_convention),ap=EUC_DEV441_n_(typeof EUC_DEV340_ref_==='function'?EUC_DEV340_ref_(a.Periode):a.Periode),status=EUC_DEV441_t_(a.Statut_administratif||a.Statut).toUpperCase(),rowFamily=EUC_DEV441_t_(a.Famille||a.Famille_formation||a.Classe_famille).toUpperCase();
    if(EUC_DEV441_t_(a.Annee_scolaire)!==y||!ac||!ap||(Object.keys(allowed).length&&!allowed[String(ac)])||(fam&&rowFamily&&rowFamily!==fam)||(pid&&ap!==pid)||a.Revoked===true||a.Supprimee_admin===true||status.indexOf('INTERROMP')>=0||status.indexOf('ANNULEE')>=0)return;
    var info=classInfo[String(ac)]||{},officialPeriod=EUC_DEV441_t_(info.periodes&&info.periodes[String(ap)]),key=ac+'|'+ap,g=groups[key]||(groups[key]={annee:y,famille:fam||EUC_DEV441_t_(info.famille),classe:{id:ac,nom:EUC_DEV441_t_(a.Classe_convention_nom)||EUC_DEV441_t_(info.nom)},periode:{id:ap,libelle:officialPeriod||EUC_DEV441_t_(a.Periode_libelle)},lignes:[]});
    var address=[a.Entreprise_adresse,a.Entreprise_complement,a.Entreprise_code_postal,a.Entreprise_commune].map(EUC_DEV441_t_).filter(Boolean).join(', ');
    /* DEV739 : le siège garde son adresse et son SIRET ; un lieu de stage distinct (DEV705) devient sa propre
     * ligne de géocodage, sans SIRET, pour ne jamais déplacer le siège. Siège numéroté (DEV666) = siège précisé. */
    var lieu739=typeof EUC_DEV705_lieuDistinct_==='function'?EUC_DEV705_lieuDistinct_(a):'';
    if(!lieu739&&typeof EUC_DEV649_lieuTexte_==='function'&&EUC_DEV649_lieuTexte_(a))address=EUC_DEV649_lieuTexte_(a);
    g.lignes.push({eleveId:EUC_DEV441_n_(typeof EUC_DEV340_ref_==='function'?EUC_DEV340_ref_(a.Eleve):a.Eleve),nom:EUC_DEV441_t_(a.Jeune_nom||a.Nom_eleve),prenom:EUC_DEV441_t_(a.Jeune_prenom||a.Prenom_eleve),professeurVisiteur:EUC_DEV441_t_(a.Professeur_visiteur||a.Professeur_visite_snapshot),entreprise:EUC_DEV441_t_(a.Entreprise_raison_sociale||a.Entreprise_enseigne),adresseEntreprise:address,lieuStage:lieu739,siretEntreprise:EUC_DEV441_t_(a.Entreprise_siret),contactEntreprise:[EUC_DEV441_t_(a.Responsable_prenom),EUC_DEV441_t_(a.Responsable_nom)].filter(Boolean).join(' '),telephoneEntreprise:EUC_DEV441_t_(a.Responsable_telephone||a.Entreprise_telephone),courrielEntreprise:EUC_DEV441_t_(a.Responsable_courriel||a.Entreprise_courriel),tuteurEntreprise:[EUC_DEV441_t_(a.Tuteur_prenom),EUC_DEV441_t_(a.Tuteur_nom)].filter(Boolean).join(' '),telephoneTuteur:EUC_DEV441_t_(a.Tuteur_telephone),courrielTuteur:EUC_DEV441_t_(a.Tuteur_courriel),sourceRecordId:EUC_DEV441_n_(r.id),dateSaisieEntreprise:EUC_DEV441_t_(a.Date_saisie_entreprise||a.Date_creation||a.Date_derniere_utilisation)});
  });
  return Object.keys(groups).map(function(k){return groups[k];});
}
/* DEV517 — index géographique annuel persistant.
 *
 * L'analyse « Toutes les classes » relisait l'index des snapshots, les accès
 * annuels et la table des coordonnées à chaque nouvelle instance Apps Script.
 * Le premier clic dépassait donc le délai du navigateur, puis le second
 * fonctionnait uniquement grâce au cache mémoire de Grist. L'index ci-dessous
 * est durable, fragmenté sous la limite de 9 Ko des Script Properties et lié
 * aux révisions de l'index canonique et de la table géographique. Les filtres
 * famille / classe / période sont ensuite appliqués en mémoire.
 */
var EUC_DEV517_GEO_INDEX_SCHEMA_='DEV739-GEO-7';
var EUC_DEV517_GEO_INDEX_TTL_MS_=21600000;
function EUC_DEV517_geoIndexKey_(year){return'DEV517_GEO_INDEX_'+EUC_DEV441_t_(year).replace(/[^0-9A-Za-z_-]/g,'_');}
function EUC_DEV517_geoIndexRevision_(){
  var parts=[EUC_DEV517_GEO_INDEX_SCHEMA_];
  try{
    if(typeof EUC_DEV457_revision_==='function'){
      parts.push(EUC_DEV457_revision_(EUC_DEV190E_INDEX_TABLE_));
      parts.push(EUC_DEV457_revision_(EUC_DEV441_GEO_TABLE_));
      /* DEV578 : les dossiers d'apprentissage alimentent aussi le géocodage. */
      try{parts.push(EUC_DEV457_revision_('EUC_APPRENTISSAGE_PFMP'));}catch(eApp){}
    }
  }catch(e){}
  return parts.join('|');
}
function EUC_DEV517_geoIndexRead_(year){
  var key=EUC_DEV517_geoIndexKey_(year),rev=EUC_DEV517_geoIndexRevision_(),raw='',count=0,at=0;
  try{
    var cache=CacheService.getScriptCache();count=Number(cache.get(key+'_N'))||0;
    if(count>0&&count<=20&&cache.get(key+'_R')===rev){
      var cacheParts=[];for(var ci=0;ci<count;ci++){var cp=cache.get(key+'_C'+ci);if(cp==null){cacheParts=[];break;}cacheParts.push(cp);}
      if(cacheParts.length===count)raw=cacheParts.join('');
    }
  }catch(eCache){}
  if(!raw){
    try{
      var props=PropertiesService.getScriptProperties();count=Number(props.getProperty(key+'_COUNT'))||0;at=Number(props.getProperty(key+'_AT'))||0;
      if(count<=0||count>80||props.getProperty(key+'_REV')!==rev||!at||Date.now()-at>EUC_DEV517_GEO_INDEX_TTL_MS_)return null;
      var parts=[];for(var i=0;i<count;i++){var part=props.getProperty(key+'_'+i);if(part==null)return null;parts.push(part);}raw=parts.join('');
    }catch(eProps){return null;}
  }
  try{return JSON.parse(raw);}catch(eJson){return null;}
}
function EUC_DEV517_geoIndexStore_(year,items){
  var raw='';try{raw=JSON.stringify(items||[]);}catch(e){return items||[];}
  var key=EUC_DEV517_geoIndexKey_(year),rev=EUC_DEV517_geoIndexRevision_();
  try{
    var props=PropertiesService.getScriptProperties(),size=7000,count=Math.ceil(raw.length/size)||1,values={};
    if(count>80)return items||[];
    values[key+'_COUNT']=String(count);values[key+'_REV']=rev;values[key+'_AT']=String(Date.now());
    for(var i=0;i<count;i++)values[key+'_'+i]=raw.slice(i*size,(i+1)*size);
    /* DEV725 : budget des caches du stockage des propriétés */
    if(typeof EUC_DEV725_reserver_!=='function'||EUC_DEV725_reserver_(values,key+'_'))props.setProperties(values,false);
  }catch(eProps){}
  try{
    var cache=CacheService.getScriptCache(),chunk=70000,n=Math.ceil(raw.length/chunk)||1;
    if(n<=20){for(var j=0;j<n;j++)cache.put(key+'_C'+j,raw.slice(j*chunk,(j+1)*chunk),21600);cache.put(key+'_N',String(n),21600);cache.put(key+'_R',rev,21600);}
  }catch(eCache){}
  return items||[];
}
function EUC_DEV517_geoScope_(d){
  return{annee:EUC_DEV441_t_(d&&d.annee),famille:EUC_DEV441_t_(d&&d.famille).toUpperCase(),classeId:EUC_DEV441_n_(d&&d.classe&&(d.classe.id||d.classe.classeId)),periodeId:EUC_DEV441_n_(d&&d.periode&&(d.periode.id||d.periode.periodeId))};
}
function EUC_DEV537_studentKey_(x){
  var id=EUC_DEV441_n_(x&&x.eleveId);if(id)return EUC_DEV441_digest_('ELEVE|'+id).slice(0,20);
  var label=[EUC_DEV441_t_(x&&x.nom),EUC_DEV441_t_(x&&x.prenom)].join('|').toUpperCase();
  return label.replace(/\|/g,'')?EUC_DEV441_digest_('NOM|'+label).slice(0,20):'';
}
function EUC_DEV537_scopeMatches_(s,q){
  q=q||{};var allYears=EUC_DEV441_t_(q.annee).toUpperCase()==='ALL',fam=EUC_DEV441_t_(q.famille).toUpperCase(),cid=EUC_DEV441_n_(q.classeId),pid=EUC_DEV441_n_(q.periodeId);
  return(allYears||!q.annee||EUC_DEV441_t_(s.annee)===EUC_DEV441_t_(q.annee))&&(!fam||s.famille===fam)&&(!cid||s.classeId===cid)&&(!pid||s.periodeId===pid);
}
function EUC_DEV537_summarizeCandidate_(item,q){
  var seen={};(item.accueils||[]).forEach(function(a){if(a.eleveKey&&EUC_DEV537_scopeMatches_(a.scope||{},q))seen[a.eleveKey]=true;});
  item.elevesAccueillis=Object.keys(seen).length;return item;
}
function EUC_DEV517_geoFilter_(items,q){
  q=q||{};return(items||[]).filter(function(x){return(x.scopes||[]).some(function(s){return EUC_DEV537_scopeMatches_(s,q);});}).map(function(x){return EUC_DEV537_summarizeCandidate_(x,q);});
}
/* DEV739 — ligne « lieu de stage » d'une ligne de détail (calcul pur) ; null si le stage a lieu au siège.
 * Le texte vient de DEV649/DEV705 (lieuStage) ; une simple précision du siège (même code postal et même voie)
 * n'est pas un autre lieu. */
function EUC_DEV739_lieuGeo_(x){
  var lieu=EUC_DEV441_t_(x&&x.lieuStage),siege=EUC_DEV441_t_(x&&x.adresseEntreprise),entreprise=EUC_DEV441_t_(x&&x.entreprise);
  if(!lieu||!entreprise||x._lieu739)return null;
  if(siege&&EUC_DEV445_geoAddressFingerprint_(lieu)===EUC_DEV445_geoAddressFingerprint_(siege))return null;
  var cp=function(v){var m=EUC_DEV443_normalizeAddress_(v).match(/\b\d{5}\b/g)||[];return m.length?m[m.length-1]:'';};
  if(siege&&cp(lieu)&&cp(lieu)===cp(siege)&&EUC_DEV540_geoSavedRelevant_(siege,lieu))return null;
  var l={};Object.keys(x).forEach(function(k){l[k]=x[k];});
  l.adresseEntreprise=lieu;l.siretEntreprise='';l.siret='';l.lieuStage='';l._lieu739=true;l._siege739=siege;l._siret739=EUC_DEV441_t_(x.siretEntreprise||x.siret).replace(/\D/g,'');
  return l;
}
function EUC_DEV517_buildGeoCandidates_(q){
  var saved={},savedIdentity={},out=[],byIdentity={};EUC_DEV441_geoRows_().forEach(function(r){saved[EUC_DEV441_t_(r.Cle_adresse)]=r;savedIdentity[EUC_DEV443_geoIdentity_(r.Entreprise,r.Adresse_source,r.SIRET)]=r;});
  /* Un snapshot peut exister tout en étant incomplet. Les conventions actives
   * sont donc toujours fusionnées avec lui ; la déduplication par identité
   * entreprise/adresse/SIRET ci-dessous empêche les doublons. */
  var details=EUC_DEV445_geoSnapshotDetails_(q).concat(EUC_DEV513_geoAccessDetails_(q)).concat(typeof EUC_DEV578_geoApprentisDetails_==='function'?(function(){try{return EUC_DEV578_geoApprentisDetails_(q);}catch(eApp){return [];}})():[]),siretsByAddress={};
  details.forEach(function(d){(d.lignes||[]).forEach(function(x){var entreprise=EUC_DEV441_t_(x.entreprise),adresse=EUC_DEV443_normalizeAddress_(x.adresseEntreprise),siret=EUC_DEV441_t_(x.siretEntreprise||x.siret).replace(/\D/g,''),addressIdentity=EUC_DEV443_geoIdentity_(entreprise,adresse,'');if(!entreprise||!adresse||siret.length!==14)return;if(!siretsByAddress[addressIdentity])siretsByAddress[addressIdentity]={};siretsByAddress[addressIdentity][siret]=true;});});
  /* DEV739 : chaque ligne portant un lieu de stage distinct du siège produit aussi une ligne « lieu de stage »
   * (nom de l'entreprise + adresse du lieu, sans SIRET) : même identité que la carte du book (EUC_DEV705_position_). */
  details.forEach(function(d){
    var extra=[];(d.lignes||[]).forEach(function(x){var l=EUC_DEV739_lieuGeo_(x);if(l)extra.push(l);});
    if(extra.length)d.lignes=(d.lignes||[]).concat(extra);
  });
  details.forEach(function(d){
    var cn=EUC_DEV441_t_(d&&d.classe&&(d.classe.nom||d.classe.libelle)),pn=EUC_DEV441_t_(d&&d.periode&&(d.periode.libelle||d.periode.nom)),perimetre=[cn,pn].filter(Boolean).join(' · '),scope=EUC_DEV517_geoScope_(d),scopeKey=[scope.annee,scope.famille,scope.classeId,scope.periodeId].join('|');
    (d.lignes||[]).forEach(function(x){
      var entreprise=EUC_DEV441_t_(x.entreprise),adresse=EUC_DEV443_normalizeAddress_(x.adresseEntreprise),siret=EUC_DEV441_t_(x.siretEntreprise||x.siret).replace(/\D/g,'');if(!entreprise||!adresse)return;
      var addressIdentity=EUC_DEV443_geoIdentity_(entreprise,adresse,''),known=Object.keys(siretsByAddress[addressIdentity]||{});if(siret.length!==14&&known.length===1&&!x._lieu739)siret=known[0];
      var identity=EUC_DEV443_geoIdentity_(entreprise,adresse,siret),key=EUC_DEV441_geoKey_(entreprise,adresse,siret),r=saved[key]||savedIdentity[identity]||{},existing=byIdentity[identity];
      if(!existing){
        if(r.Cle_adresse)key=EUC_DEV441_t_(r.Cle_adresse);
        var cls=EUC_DEV441_geoClassify_(adresse),changed=!!r.Cle_adresse&&EUC_DEV445_geoAddressFingerprint_(r.Adresse_source)!==EUC_DEV445_geoAddressFingerprint_(adresse)&&!(typeof EUC_DEV731_memeLieu_==='function'&&EUC_DEV731_memeLieu_(r.Adresse_source,adresse)),countryChanged=!!r.Cle_adresse&&EUC_DEV441_t_(r.Pays)&&EUC_DEV441_t_(r.Pays)!==cls.pays,unrelated=EUC_DEV441_t_(r.Statut)==='A_VALIDER_MANUELLEMENT'&&EUC_DEV441_t_(r.Adresse_normalisee)&&!EUC_DEV540_geoSavedRelevant_(adresse,r.Adresse_normalisee),refresh=changed||countryChanged||unrelated,status=refresh&&cls.pays==='FRANCE'?'A_REGEOCODER':(refresh?cls.statut:EUC_DEV443_savedStatus_(r,cls));
        existing={key:key,_recordId:EUC_DEV441_n_(r.id),siret:siret,entreprise:entreprise,adresse:adresse,pays:EUC_DEV443_savedCountry_(r,cls),codePostal:refresh?cls.codePostal:(EUC_DEV443_postal_(r.Code_postal)||cls.codePostal),statut:status,latitude:refresh?null:(r.Latitude==null?null:Number(r.Latitude)),longitude:refresh?null:(r.Longitude==null?null:Number(r.Longitude)),adresseNormalisee:refresh?'':EUC_DEV441_t_(r.Adresse_normalisee),score:refresh?null:(r.Score==null?null:Number(r.Score)),precision:refresh?'':EUC_DEV441_t_(r.Precision),commentaire:changed?'L’adresse a changé depuis la dernière recherche : cliquez « Réessayer automatiquement ».':countryChanged?'Pays recalculé depuis le code postal.':unrelated?'Ancienne proposition écartée car elle ne correspond pas à la voie demandée.':EUC_DEV441_t_(r.Commentaire),classe:'',periode:'',perimetres:[],scopes:[],accueils:[],_scopeKeys:{},_accueilKeys:{},typeLieu:x._lieu739?'LIEU_STAGE':'SIEGE',siegeAdresse:x._lieu739?x._siege739:'',siegeSiret:x._lieu739?x._siret739:''};
        byIdentity[identity]=existing;out.push(existing);
      }else if(EUC_DEV443_addressRank_(adresse)>EUC_DEV443_addressRank_(existing.adresse)){
        var preferred=EUC_DEV441_geoClassify_(adresse),source=savedIdentity[identity]||{};existing.adresse=adresse;existing.pays=preferred.pays;existing.codePostal=preferred.codePostal;
        if(source.Cle_adresse&&EUC_DEV445_geoAddressFingerprint_(source.Adresse_source)!==EUC_DEV445_geoAddressFingerprint_(adresse)&&!(typeof EUC_DEV731_memeLieu_==='function'&&EUC_DEV731_memeLieu_(source.Adresse_source,adresse))){existing.statut=preferred.pays==='FRANCE'?'A_REGEOCODER':'COORDONNEES_A_RENSEIGNER';existing.latitude=null;existing.longitude=null;existing.adresseNormalisee='';existing.score=null;existing.precision='';existing.commentaire='L’adresse a changé depuis la dernière recherche : cliquez « Réessayer automatiquement ».';}
      }
      if(perimetre&&existing.perimetres.indexOf(perimetre)<0)existing.perimetres.push(perimetre);
      if(!existing._scopeKeys[scopeKey]){existing._scopeKeys[scopeKey]=true;existing.scopes.push(scope);}
      var studentKey=EUC_DEV537_studentKey_(x),accueilKey=studentKey+'|'+scopeKey;if(studentKey&&!existing._accueilKeys[accueilKey]){existing._accueilKeys[accueilKey]=true;existing.accueils.push({eleveKey:studentKey,scope:scope});}
      existing.classe=existing.perimetres.join(' / ');
    });
  });
  out.forEach(function(x){delete x._scopeKeys;delete x._accueilKeys;EUC_DEV537_summarizeCandidate_(x,q);});return out;
}
function EUC_DEV517_geoCandidatesAll_(year){
  var y=EUC_DEV368_year(year),cached=EUC_DEV517_geoIndexRead_(y);if(cached)return cached;
  return EUC_DEV517_geoIndexStore_(y,EUC_DEV517_buildGeoCandidates_({annee:y}));
}
function EUC_DEV537_geoYears_(){
  var years=[];try{years=(EUC_DEV368_boot().years||[]).map(EUC_DEV441_t_).filter(Boolean);}catch(e){}
  return years.filter(function(y,i,a){return a.indexOf(y)===i;});
}
function EUC_DEV537_mergeAnnualCandidates_(years){
  var out=[],by={};(years||[]).forEach(function(year){(EUC_DEV517_geoCandidatesAll_(year)||[]).forEach(function(x){var identity=EUC_DEV443_geoIdentity_(x.entreprise,x.adresse,x.siret),d=by[identity];if(!d){d=JSON.parse(JSON.stringify(x));d.scopes=d.scopes||[];d.accueils=d.accueils||[];d.perimetres=d.perimetres||[];by[identity]=d;out.push(d);return;}if((d.latitude==null||d.longitude==null)&&x.latitude!=null&&x.longitude!=null){['latitude','longitude','statut','score','precision','adresseNormalisee','commentaire','pays','codePostal'].forEach(function(k){d[k]=x[k];});}(x.scopes||[]).forEach(function(s){if(!d.scopes.some(function(a){return a.annee===s.annee&&a.famille===s.famille&&a.classeId===s.classeId&&a.periodeId===s.periodeId;}))d.scopes.push(s);});(x.accueils||[]).forEach(function(a){if(!d.accueils.some(function(b){return b.eleveKey===a.eleveKey&&JSON.stringify(b.scope)===JSON.stringify(a.scope);}))d.accueils.push(a);});(x.perimetres||[]).forEach(function(p){if(d.perimetres.indexOf(p)<0)d.perimetres.push(p);});d.classe=d.perimetres.join(' / ');});});return out;
}
function EUC_DEV441_geoCandidates_(q){
  q=q||{};if(EUC_DEV441_t_(q.annee).toUpperCase()==='ALL')return EUC_DEV517_geoFilter_(EUC_DEV537_mergeAnnualCandidates_(EUC_DEV537_geoYears_()),q);
  return EUC_DEV517_geoFilter_(EUC_DEV517_geoCandidatesAll_(q.annee),q);
}
function EUC_DEV441_geoAdminData(q){EUC_DEV441_admin_();EUC_DEV441_ensureGeoTable_();var c=EUC_DEV441_geoCandidates_(q);return{ok:true,total:c.length,france:c.filter(function(x){return x.pays==='FRANCE';}).length,manuel:c.filter(function(x){return x.pays!=='FRANCE';}).length,candidats:c};}
function EUC_DEV445_geoFields_(item,fields){var all={Cle_adresse:item.key,SIRET:item.siret||'',Entreprise:item.entreprise,Adresse_source:item.adresse};Object.keys(fields||{}).forEach(function(k){all[k]=fields[k];});return all;}
function EUC_DEV523_geoWriteGroup_(method,items){
  var saved=[],errors=[],url='/tables/'+EUC_DEV441_GEO_TABLE_+'/records';
  for(var i=0;i<items.length;i+=10){
    var chunk=items.slice(i,i+10),records=chunk.map(function(x){var r={fields:EUC_DEV445_geoFields_(x.item,x.fields)};if(method==='patch')r.id=x.item._recordId;return r;});
    try{
      var result=EUC_ENT_grist(method,url,{records:records})||{},created=result.records||[];
      chunk.forEach(function(x,j){if(method==='post'&&created[j]&&created[j].id)x.item._recordId=EUC_DEV441_n_(created[j].id);saved.push(x);});
    }catch(eBatch){
      chunk.forEach(function(x){
        var record={fields:EUC_DEV445_geoFields_(x.item,x.fields)};if(method==='patch')record.id=x.item._recordId;
        try{var one=EUC_ENT_grist(method,url,{records:[record]})||{},row=one.records&&one.records[0];if(method==='post'&&row&&row.id)x.item._recordId=EUC_DEV441_n_(row.id);saved.push(x);}
        catch(eOne){errors.push({key:x.item.key,message:'Écriture Grist refusée pour cette adresse.'});}
      });
    }
  }
  return{saved:saved,errors:errors};
}
function EUC_DEV445_geoBatchUpsert_(items){
  EUC_DEV441_ensureGeoTable_();
  var patches=[],posts=[];(items||[]).forEach(function(x){if(x.item._recordId)patches.push(x);else posts.push(x);});
  var a=EUC_DEV523_geoWriteGroup_('patch',patches),b=EUC_DEV523_geoWriteGroup_('post',posts);
  return{saved:a.saved.concat(b.saved),errors:a.errors.concat(b.errors)};
}
function EUC_DEV445_geoApply_(item,fields){Object.keys(fields||{}).forEach(function(k){var map={Adresse_normalisee:'adresseNormalisee',Pays:'pays',Code_postal:'codePostal',Latitude:'latitude',Longitude:'longitude',Score:'score',Precision:'precision',Statut:'statut',Commentaire:'commentaire'},target=map[k];if(target)item[target]=fields[k];});return item;}
function EUC_DEV441_geocodeFrance(q){
  /* DEV731 : recherche élargie (EUC_DEV731_champsFrance_) ; « Réessayer » reprend toute adresse non validée. */
  EUC_DEV441_admin_();q=q||{};var keys=q.keys||[],annual=EUC_DEV517_geoCandidatesAll_(q.annee),all=EUC_DEV517_geoFilter_(annual,q),c=all.filter(function(x){return EUC_DEV731_aRechercher_(x,keys,'FRANCE');}).slice(0,15),done=0,manual=0,writes=[];
  c.forEach(function(x){writes.push({item:x,fields:EUC_DEV731_champsFrance_(x)});Utilities.sleep(30);});
  var persisted=EUC_DEV445_geoBatchUpsert_(writes);
  persisted.saved.forEach(function(x){EUC_DEV445_geoApply_(x.item,x.fields);if(x.fields.Statut==='GEOCODE_AUTOMATIQUE')done++;else manual++;});
  EUC_DEV517_geoIndexStore_(q.annee,annual);
  var remaining=all.filter(function(x){return EUC_DEV731_aRechercher_(x,[],'FRANCE');}).length;
  return{ok:!persisted.errors.length,geocodes:done,aValider:manual,traites:persisted.saved.length,restants:remaining,erreurs:persisted.errors,candidats:all};
}
/* DEV705 : réponse Nominatim → champs de la table de géocodage (sièges et lieux de stage, même règle). */
function EUC_DEV537_champsMonaco_(json,codePostal){
  var hit=Array.isArray(json)&&json[0]||null,adr=hit&&hit.address||{},lat=hit&&Number(hit.lat),lon=hit&&Number(hit.lon),isMonaco=EUC_DEV441_t_(adr.country_code).toLowerCase()==='mc'||/\bMONACO\b/i.test(EUC_DEV441_t_(hit&&hit.display_name));
  if(hit&&isFinite(lat)&&isFinite(lon)&&isMonaco){var score=EUC_DEV443_postal_(adr.postcode)==='98000'?0.95:0.7;return{Adresse_normalisee:EUC_DEV441_t_(hit.display_name),Pays:'MONACO',Code_postal:EUC_DEV443_postal_(adr.postcode||codePostal)||'98000',Commune:EUC_DEV441_t_(adr.city||adr.town||adr.village||'Monaco'),Latitude:lat,Longitude:lon,Score:score,Precision:EUC_DEV441_t_(hit.type||hit.addresstype),Fournisseur:'OpenStreetMap / Nominatim',Statut:score>=0.8?'GEOCODE_AUTOMATIQUE':'A_VALIDER_MANUELLEMENT',Date_geocodage:new Date().toISOString(),Commentaire:score>=0.8?'':'Résultat Monaco à contrôler avant validation.'};}
  return{Pays:'MONACO',Code_postal:codePostal||'98000',Latitude:null,Longitude:null,Fournisseur:'OpenStreetMap / Nominatim',Statut:'COORDONNEES_A_RENSEIGNER',Date_geocodage:new Date().toISOString(),Commentaire:'Aucun point monégasque exploitable trouvé automatiquement.'};
}
/* DEV540 — second moteur réservé aux adresses monégasques. Nominatim public
 * impose au plus une requête par seconde : le lot serveur est limité à trois,
 * exécuté séquentiellement et chaque résultat est immédiatement mis en cache
 * dans la table géographique. Aucun nom d'élève n'est transmis. */
function EUC_DEV537_geocodeMonaco(q){
  EUC_DEV441_admin_();q=q||{};if(EUC_DEV441_t_(q.annee).toUpperCase()==='ALL')throw new Error('Choisissez une année scolaire pour géocoder Monaco.');
  var keys=q.keys||[],annual=EUC_DEV517_geoCandidatesAll_(q.annee),all=EUC_DEV517_geoFilter_(annual,q),valid=function(x){return x.statut==='GEOCODE_AUTOMATIQUE'||x.statut==='VALIDE_MANUELLEMENT';},c=all.filter(function(x){return EUC_DEV731_aRechercher_(x,keys,'MONACO');}).slice(0,3),done=0,manual=0,writes=[];
  c.forEach(function(x,index){
    /* DEV731 : adresse nettoyée, puis voie sans numéro, puis nom de l'entreprise (une requête par seconde au plus). */
    var fields=null,req=EUC_DEV731_requetesMonaco_(x);
    for(var r=0;r<req.length&&(!fields||fields.Latitude==null);r++){if(r)Utilities.sleep(1100);
      var json=EUC_DEV731_get_(EUC_DEV537_MONACO_GEO_URL_+'?format=jsonv2&addressdetails=1&limit=5&countrycodes=mc&q='+encodeURIComponent(req[r]),{Accept:'application/json','Accept-Language':'fr','User-Agent':'Eucalyptus-PFMP/1.0 ('+EUC_LIEN_('accueil')+')'})||[];
      fields=EUC_DEV537_champsMonaco_(json,x.codePostal);if(r&&fields.Latitude!=null){fields.Statut='A_VALIDER_MANUELLEMENT';fields.Commentaire='Point trouvé avec « '+req[r]+' » ('+EUC_DEV731_MARQUE_+') : contrôlez puis « Valider ».';}}
    if(fields.Latitude==null)fields.Commentaire='Introuvable dans OpenStreetMap, même sans numéro ni par le nom de l’entreprise ('+EUC_DEV731_MARQUE_+'). Ouvrez Google Maps, copiez le point, puis « Coller GPS » et « Valider ».';
    writes.push({item:x,fields:fields});if(index<c.length-1)Utilities.sleep(1100);
  });
  var persisted=EUC_DEV445_geoBatchUpsert_(writes);persisted.saved.forEach(function(x){EUC_DEV445_geoApply_(x.item,x.fields);if(x.fields.Statut==='GEOCODE_AUTOMATIQUE')done++;else manual++;});EUC_DEV517_geoIndexStore_(q.annee,annual);
  var remaining=all.filter(function(x){return x.pays==='MONACO'&&!valid(x);}).length;return{ok:!persisted.errors.length,geocodes:done,aValider:manual,traites:persisted.saved.length,restants:remaining,erreurs:persisted.errors,candidats:all};
}
function EUC_DEV441_saveManualGeo(q){
  q=q||{};var ctx=EUC_DEV441_admin_(),key=EUC_DEV441_t_(q.key),rawLat=EUC_DEV441_t_(q.latitude),rawLon=EUC_DEV441_t_(q.longitude),lat=Number(rawLat),lon=Number(rawLon),annual=EUC_DEV517_geoCandidatesAll_(q.annee),all=EUC_DEV517_geoFilter_(annual,q),item=all.filter(function(x){return x.key===key;})[0];if(!item)throw new Error('Adresse introuvable.');if(!rawLat||!rawLon||!isFinite(lat)||lat<-90||lat>90||!isFinite(lon)||lon<-180||lon>180)throw new Error('Renseignez une latitude et une longitude valides.');var fields={Adresse_normalisee:EUC_DEV441_t_(q.adresseNormalisee)||item.adresse,Pays:item.pays,Code_postal:item.codePostal,Latitude:lat,Longitude:lon,Score:1,Precision:'validation manuelle',Fournisseur:'MANUEL',Statut:'VALIDE_MANUELLEMENT',Valide_par:EUC_DEV441_t_(ctx.email),Date_validation:new Date().toISOString(),Commentaire:EUC_DEV441_t_(q.commentaire)},persisted=EUC_DEV445_geoBatchUpsert_([{item:item,fields:fields}]);if(persisted.errors.length)throw new Error('Grist a refusé l’enregistrement de cette adresse. Réessayez après actualisation.');EUC_DEV445_geoApply_(item,fields);EUC_DEV517_geoIndexStore_(q.annee,annual);return{ok:true,candidats:all};
}
function EUC_DEV441_mapData(q){var c=EUC_DEV441_geoCandidates_(q).filter(function(x){return isFinite(x.latitude)&&isFinite(x.longitude)&&x.latitude!==null&&x.longitude!==null&&(x.statut==='GEOCODE_AUTOMATIQUE'||x.statut==='VALIDE_MANUELLEMENT');}).map(function(x){return{key:x.key,siret:x.siret||'',entreprise:x.entreprise,adresse:x.adresse,pays:x.pays,latitude:x.latitude,longitude:x.longitude,classe:x.classe,elevesAccueillis:EUC_DEV441_n_(x.elevesAccueillis)};});return{ok:true,total:c.length,points:c};}

function EUC_DEV441_render_(file,title,boot){var t=HtmlService.createTemplateFromFile(file);t.bootJson=JSON.stringify(boot||EUC_DEV368_boot());return t.evaluate().setTitle(title).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);}
function EUC_DEV441_afficherPpAdmin(e){EUC_DEV441_admin_();return EUC_DEV441_render_('Acces_PP_Admin_DEV441','Accès professeurs principaux');}
function EUC_DEV441_afficherPp(e){return EUC_DEV441_render_('Acces_PP_DEV441','Accès professeur principal');}
function EUC_DEV441_afficherGeoAdmin(e){EUC_DEV441_admin_();return EUC_DEV441_render_('Geocodage_PFMP_DEV441','Géocodage des entreprises');}
function EUC_DEV441_afficherCarte(e){
  var boot=EUC_DEV368_boot(),requested=EUC_DEV441_t_(e&&e.parameter&&e.parameter.annee),current=requested.toUpperCase()==='ALL'?'ALL':EUC_DEV368_year(requested);boot.current=current;boot.params=e&&e.parameter||{};boot.publicMode=EUC_DEV441_t_(boot.params.wrapper)==='1'||EUC_DEV441_t_(boot.params.public)==='1';
  var output=EUC_DEV441_render_('Cartographie_PFMP_DEV441','Cartographie des entreprises',boot);
  return typeof EUC_RELEASE_decorateOutput_==='function'?EUC_RELEASE_decorateOutput_(output):output;
}
