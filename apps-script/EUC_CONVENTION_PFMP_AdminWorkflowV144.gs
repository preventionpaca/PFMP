/**
 * Eucalyptus PFMP — v1.0.0-dev.144-fix3
 * Workflow administratif + migration des dossiers existants.
 * Aucun courriel envoyé par les fonctions de diagnostic/migration.
 */


var EUC_ADMIN_WORKFLOW_V144_='v1.0.0-dev.144';

function EUC_ADMIN_WORKFLOW_txtV144_(v,n){
  return String(v==null?'':v).trim().slice(0,n||1000);
}

function EUC_ADMIN_WORKFLOW_nowV144_(){
  return new Date().toISOString();
}

/* DEV672 : administration seulement (mêmes rôles que « Soumissions à traiter ») : un professeur inscrit
 * dans les utilisateurs du suivi (rôle ENSEIGNANT ou LECTURE_SEULE) est refusé, même connecté. */
var EUC_ADMIN_WORKFLOW_ROLES_V672_=['DDFPT','ADMIN_PFMP','BUREAU_ENTREPRISES'];
function EUC_ADMIN_WORKFLOW_ctxV144_(){
  var ctx=EUC_PFMP_contexteAdmin_();
  if(!ctx||!ctx.autorise||EUC_ADMIN_WORKFLOW_ROLES_V672_.indexOf(ctx.role)<0)throw new Error('Accès administrateur requis.');
  return ctx;
}

function EUC_ADMIN_WORKFLOW_defsV144_(){
  return {
    INFORMATIONS_ENREGISTREES:{
      ordre:10,
      label:'Informations enregistrées',
      date:'Date_enregistrement',
      auteur:'Auteur_enregistrement'
    },
    ORIGINAL_DEPOSE_BFE:{
      ordre:20,
      label:'Original papier déposé au BFE',
      date:'Date_depot_BFE',
      auteur:'Auteur_depot_BFE'
    },
    SIGNE_PROVISEUR:{
      ordre:30,
      label:'Signée par le Proviseur',
      date:'Date_signature_proviseur',
      auteur:'Auteur_signature_proviseur'
    },
    CONVENTION_FINALISEE:{
      ordre:40,
      label:'Convention finalisée',
      date:'Date_finalisation',
      auteur:'Auteur_finalisation'
    },
    CONVENTION_REMISE:{
      ordre:50,
      label:'Convention remise / retournée',
      date:'Date_remise_convention',
      auteur:'Auteur_remise_convention'
    },
    PFMP_AUTORISEE:{
      ordre:60,
      label:'PFMP autorisée',
      date:'Date_autorisation_PFMP',
      auteur:'Auteur_autorisation_PFMP'
    },
    ANNULEE_AVANT_DEMARRAGE:{
      ordre:900,
      label:'Annulée avant démarrage',
      date:'Date_annulation',
      auteur:'Auteur_annulation'
    },
    INTERROMPUE:{
      ordre:910,
      label:'PFMP interrompue',
      date:'Date_interruption',
      auteur:'Auteur_interruption'
    }
  };
}

function EUC_ADMIN_WORKFLOW_colV144_(id,label,type){
  return {id:id,fields:{label:label,type:type||'Text'}};
}

function EUC_ADMIN_WORKFLOW_assurerColonnesV144_(){
  var table=EUC_CONVENTION_ACCES_TABLE_;
  var current=EUC_ENT_grist('get','/tables/'+encodeURIComponent(table)+'/columns').columns||[];
  var have={};
  current.forEach(function(c){have[c.id]=true;});

  var c=EUC_ADMIN_WORKFLOW_colV144_;
  var cols=[
    c('Statut_administratif','Statut administratif'),
    c('Auteur_enregistrement','Auteur enregistrement'),
    c('Date_depot_BFE','Date dépôt BFE','DateTime'),
    c('Auteur_depot_BFE','Auteur dépôt BFE'),
    c('Date_signature_proviseur','Date signature Proviseur','DateTime'),
    c('Auteur_signature_proviseur','Auteur signature Proviseur'),
    c('Date_finalisation','Date finalisation','DateTime'),
    c('Auteur_finalisation','Auteur finalisation'),
    c('Date_remise_convention','Date remise convention','DateTime'),
    c('Auteur_remise_convention','Auteur remise convention'),
    c('Date_autorisation_PFMP','Date autorisation PFMP','DateTime'),
    c('Auteur_autorisation_PFMP','Auteur autorisation PFMP'),
    c('Date_annulation','Date annulation','DateTime'),
    c('Auteur_annulation','Auteur annulation'),
    c('Motif_annulation','Motif annulation'),
    c('Date_interruption','Date interruption','DateTime'),
    c('Auteur_interruption','Auteur interruption'),
    c('Motif_interruption','Motif interruption'),
    c('Date_fin_reelle','Date fin réelle','Date'),
    c('Type_sequence','Type de séquence'),
    c('Numero_sequence','Numéro de séquence','Int'),
    c('Convention_origine','Convention d’origine','Ref:EUC_ACCES_FORMULAIRES_PFMP'),
    c('Convention_remplacement','Convention de remplacement','Ref:EUC_ACCES_FORMULAIRES_PFMP'),
    c('Historique_admin_JSON','Historique administratif JSON')
  ];

  var missing=cols.filter(function(x){return !have[x.id];});
  if(missing.length){
    EUC_ENT_grist(
      'post',
      '/tables/'+encodeURIComponent(table)+'/columns',
      {columns:missing}
    );
  }
  return missing.map(function(x){return x.id;});
}

function INSTALLER_DEV144_WORKFLOW_ADMIN(){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  return {
    ok:true,
    version:EUC_ADMIN_WORKFLOW_V144_,
    auteur:ctx.email||'',
    colonnesCreees:EUC_ADMIN_WORKFLOW_assurerColonnesV144_()
  };
}

function EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId){
  var rows=EUC_CONVENTION_lireAccesFraisV108_();
  var a=rows.filter(function(r){return Number(r.id)===Number(accesId);})[0];
  if(!a)throw new Error('Dossier '+accesId+' introuvable.');
  return a;
}


function EUC_ADMIN_WORKFLOW_numeroV144_(a){
  var n=String(a.Numero_enregistrement||'').trim();
  if(n)return n;

  var annee=String(a.Annee_scolaire||'').trim();
  var y=(annee.match(/20\d{2}/)||['PFMP'])[0];

  return 'PFMP-'+y+'-'+String(Number(a.id||0)).padStart(6,'0');
}

function EUC_ADMIN_WORKFLOW_dateEnregistrementV144_(a){
  return a.Date_enregistrement || a.Date_saisie_entreprise || '';
}


function EUC_ADMIN_WORKFLOW_dateLisibleV144_(v){
  if(v===null||v===undefined||v==='')return '';

  var d=null;

  if(typeof v==='number'){
    d=new Date(v*1000);
  }else{
    var txt=String(v).trim();

    if(/^\d+(?:\.\d+)?$/.test(txt)){
      d=new Date(Number(txt)*1000);
    }else{
      d=new Date(txt);
    }
  }

  if(!d||isNaN(d.getTime()))return String(v);

  return Utilities.formatDate(
    d,
    Session.getScriptTimeZone()||'Europe/Paris',
    'dd/MM/yyyy HH:mm'
  );
}

/* DEV762 : vue complète (V146, avec le formulaire de correction) ; en cas d'échec de lecture, vue V144 comme avant. */
function EUC_ADMIN_WORKFLOW_vueCompleteV762_(id){
  try{if(typeof EUC_ADMIN_WORKFLOW_vueV146==='function')return EUC_ADMIN_WORKFLOW_vueV146(id);}catch(e){console.log('DEV762 vue complète : '+(e&&e.message||e));}
  return EUC_ADMIN_WORKFLOW_vueV144(id);
}
function EUC_ADMIN_WORKFLOW_historiqueV144_(a){
  var h=[];
  try{
    h=JSON.parse(String(a.Historique_admin_JSON||'[]'));
    if(!Array.isArray(h))h=[];
  }catch(e){h=[];}
  return h;
}

function EUC_ADMIN_WORKFLOW_vueV144(accesId){
  EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  var defs=EUC_ADMIN_WORKFLOW_defsV144_();

  var etapes=Object.keys(defs)
    .filter(function(k){
      return k!=='ANNULEE_AVANT_DEMARRAGE'&&k!=='INTERROMPUE';
    })
    .sort(function(x,y){return defs[x].ordre-defs[y].ordre;})
    .map(function(k){
      var d=defs[k];
      var dateValeur=a[d.date]||'';
      if(k==='INFORMATIONS_ENREGISTREES'&&!dateValeur){
        dateValeur=EUC_ADMIN_WORKFLOW_dateEnregistrementV144_(a);
      }
      return {
        code:k,
        label:d.label,
        date:dateValeur,
        auteur:a[d.auteur]||'',
        validee:!!dateValeur
      };
    });

  var remplacementId=Number(EUC_PFMP_ref_(a.Convention_remplacement))||0;
  var remplacement=remplacementId?(EUC_CONVENTION_lireAccesFraisV108_()||[]).filter(function(x){return Number(x.id)===remplacementId;})[0]:null;
  return {
    version:EUC_ADMIN_WORKFLOW_V144_,
    id:Number(a.id),
    numero:EUC_ADMIN_WORKFLOW_numeroV144_(a),
    statut:a.Statut_administratif||'INFORMATIONS_ENREGISTREES',
    eleve:a.Eleve_nom||a.Nom_eleve||'',
    entreprise:a.Entreprise_raison_sociale||'',
    etapes:etapes,
    annulation:{
      date:a.Date_annulation||'',
      auteur:a.Auteur_annulation||'',
      motif:a.Motif_annulation||''
    },
    interruption:{
      date:a.Date_interruption||'',
      auteur:a.Auteur_interruption||'',
      motif:a.Motif_interruption||'',
      dateFinReelle:a.Date_fin_reelle||''
    },
    remplacement:remplacement?{
      id:Number(remplacement.id),
      reference:String(remplacement.Reference_convention||''),
      statut:String(remplacement.Statut_administratif||remplacement.Statut||''),
      dateDebut:EUC_IMPORT_dateExistanteISO_(remplacement.Date_debut),
      dateFin:EUC_IMPORT_dateExistanteISO_(remplacement.Date_fin),
      entreprise:String(remplacement.Entreprise_raison_sociale||'')
    }:null,
    historique:EUC_ADMIN_WORKFLOW_historiqueV144_(a)
  };
}

function EUC_ADMIN_WORKFLOW_validerEtapeV144(accesId,code,options){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  var defs=EUC_ADMIN_WORKFLOW_defsV144_();
  var d=defs[String(code||'')];

  if(!d)throw new Error('Étape administrative inconnue : '+code);
  if(code==='ANNULEE_AVANT_DEMARRAGE'||code==='INTERROMPUE'){
    throw new Error('Utiliser la fonction dédiée pour annuler ou interrompre une PFMP.');
  }

  options=options||{};
  var now=options.date||EUC_ADMIN_WORKFLOW_nowV144_();
  var auteur=ctx.email||'';

  var fields={};
  fields[d.date]=now;
  fields[d.auteur]=auteur;
  fields.Statut_administratif=code;

  var h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  h.push({
    date:now,
    auteur:auteur,
    action:'VALIDATION_ETAPE',
    statut:code,
    libelle:d.label,
    commentaire:EUC_ADMIN_WORKFLOW_txtV144_(options.commentaire,1000)
  });
  fields.Historique_admin_JSON=JSON.stringify(h);

  EUC_ENT_grist(
    'patch',
    '/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',
    {records:[{id:Number(a.id),fields:fields}]}
  );

  return EUC_ADMIN_WORKFLOW_vueCompleteV762_(a.id);
}

function EUC_ADMIN_WORKFLOW_annulerV144(accesId,motif){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  motif=EUC_ADMIN_WORKFLOW_txtV144_(motif,1000);
  if(!motif)throw new Error('Motif d’annulation obligatoire.');

  var now=EUC_ADMIN_WORKFLOW_nowV144_();
  var auteur=ctx.email||'';
  var h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  var refresh=EUC_CONVENTION_debutRafraichissementV511_(a,'annulation-convention');

  h.push({
    date:now,
    auteur:auteur,
    action:'ANNULATION_AVANT_DEMARRAGE',
    statut:'ANNULEE_AVANT_DEMARRAGE',
    motif:motif
  });

  EUC_ENT_grist(
    'patch',
    '/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',
    {records:[{id:Number(a.id),fields:{
      Statut_administratif:'ANNULEE_AVANT_DEMARRAGE',
      Date_annulation:now,
      Auteur_annulation:auteur,
      Motif_annulation:motif,
      Historique_admin_JSON:JSON.stringify(h)
    }}]}
  );

  /* DEV762 : vue complète (V146 : formulaire « Corriger la convention » rempli), sinon il s'affichait vide après l'action. */
  var vue=EUC_ADMIN_WORKFLOW_vueCompleteV762_(a.id);
  vue.snapshot=EUC_CONVENTION_finRafraichissementV511_(refresh);
  return vue;
}

function EUC_ADMIN_WORKFLOW_interrompreV144(accesId,dateFinReelle,motif){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  motif=EUC_ADMIN_WORKFLOW_txtV144_(motif,1000);
  if(!motif)throw new Error('Motif d’interruption obligatoire.');

  var fin=EUC_CONVENTION_dateISOStricte_(EUC_ADMIN_WORKFLOW_txtV144_(dateFinReelle,20),'Date de fin réelle');
  var debutPrevu=EUC_IMPORT_dateExistanteISO_(a.Date_debut),finPrevue=EUC_IMPORT_dateExistanteISO_(a.Date_fin);
  if(debutPrevu&&fin<debutPrevu)throw new Error('La date de rupture ne peut pas précéder le début de la PFMP.');
  if(finPrevue&&fin>finPrevue)throw new Error('La date de rupture ne peut pas dépasser la fin prévue de la PFMP.');

  var now=EUC_ADMIN_WORKFLOW_nowV144_();
  var auteur=ctx.email||'';
  var h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  var refresh=EUC_CONVENTION_debutRafraichissementV511_(a,'rupture-convention');

  h.push({
    date:now,
    auteur:auteur,
    action:'INTERRUPTION',
    statut:'INTERROMPUE',
    dateFinReelle:fin,
    motif:motif
  });

  EUC_ENT_grist(
    'patch',
    '/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',
    {records:[{id:Number(a.id),fields:{
      Statut_administratif:'INTERROMPUE',
      Date_interruption:now,
      Auteur_interruption:auteur,
      Date_fin_reelle:fin,
      Motif_interruption:motif,
      Revoked:true,
      Historique_admin_JSON:JSON.stringify(h)
    }}]}
  );

  /* DEV762 : vue complète (V146 : formulaire « Corriger la convention » rempli), sinon il s'affichait vide après l'action. */
  var vue=EUC_ADMIN_WORKFLOW_vueCompleteV762_(a.id);
  vue.snapshot=EUC_CONVENTION_finRafraichissementV511_(refresh);
  return vue;
}

function EUC_ADMIN_WORKFLOW_creerRemplacementV511(accesId,dateDebut,dateFin,motif){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  EUC_CONVENTION_assurerTableAcces_();
  EUC_ADMIN_WORKFLOW_assurerColonnesV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  if(String(a.Statut_administratif||'').toUpperCase()!=='INTERROMPUE')throw new Error('La convention d’origine doit d’abord être enregistrée comme interrompue.');
  if(Number(EUC_PFMP_ref_(a.Convention_remplacement))>0)throw new Error('Une convention de remplacement existe déjà pour cette rupture.');
  var existing=(EUC_CONVENTION_lireAccesFraisV108_()||[]).filter(function(x){
    return Number(EUC_PFMP_ref_(x.Convention_origine))===Number(a.id)&&x.Supprimee_admin!==true;
  });
  if(existing.length)throw new Error('Une convention de remplacement existe déjà pour cette rupture.');

  var dates=EUC_CONVENTION_validerDatesIndividuelles_(dateDebut,dateFin,motif);
  var rupture=EUC_IMPORT_dateExistanteISO_(a.Date_fin_reelle);
  if(rupture&&dates.debut<=rupture)throw new Error('La nouvelle PFMP doit commencer après la date de rupture de la convention précédente.');

  var periodeId=Number(EUC_PFMP_ref_(a.Periode))||0,periodeRow=null;
  if(periodeId){
    periodeRow=(EUC_IMPORT_lireRecords_('Planning_Periodes')||[]).filter(function(x){return Number(x.id)===periodeId;})[0]||null;
  }
  var debutOfficiel=EUC_IMPORT_dateExistanteISO_(a.Date_officielle_debut||(periodeRow&&periodeRow.Date_debut)||a.Date_debut);
  var finOfficielle=EUC_IMPORT_dateExistanteISO_(a.Date_officielle_fin||(periodeRow&&periodeRow.Date_fin)||a.Date_fin);
  var p={
    id:periodeId,
    type:String((periodeRow&&periodeRow.Type)||a.Periode_libelle||'PFMP'),
    debut:debutOfficiel,
    fin:finOfficielle
  };
  var eleve={id:Number(EUC_PFMP_ref_(a.Eleve))||0};
  var cl={id:Number(EUC_PFMP_ref_(a.Classe_convention))||0,nom:String(a.Classe_convention_nom||'')};
  if(!eleve.id||!cl.id||!p.id||!p.debut||!p.fin)throw new Error('La convention d’origine ne contient pas assez d’informations pour créer son remplacement.');

  var prepared=EUC_CONVENTION_preparerRecordAcces_(ctx,eleve,cl,p,String(a.Annee_scolaire||''),{
    scenarioDates:'REMPLACEMENT_APRES_RUPTURE',
    dateDeclareeDebut:dates.debut,
    dateDeclareeFin:dates.fin,
    motifEcartDates:dates.motif,
    typeSequence:'REMPLACEMENT_APRES_RUPTURE',
    numeroSequence:Math.max(2,Number(a.Numero_sequence||1)+1),
    conventionOrigine:Number(a.id),
    statutAdministratif:'A_COMPLETER_ENTREPRISE'
  });
  var refresh=EUC_CONVENTION_debutRafraichissementV511_(a,'remplacement-apres-rupture');
  var created=EUC_ENT_grist('post','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',{records:[prepared.record]})||{};
  var newId=Number(created.records&&created.records[0]&&created.records[0].id)||0;
  if(!newId){
    var createdRow=(EUC_CONVENTION_lireAccesFraisV108_()||[]).filter(function(x){return String(x.Reference_convention||'')===prepared.reference;})[0];
    newId=Number(createdRow&&createdRow.id)||0;
  }
  if(!newId)throw new Error('La nouvelle convention a été créée mais son identifiant n’a pas pu être relu. Ne recommencez pas : contactez l’administrateur.');

  var now=EUC_ADMIN_WORKFLOW_nowV144_(),h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  h.push({date:now,auteur:ctx.email||'',action:'REMPLACEMENT_CREE',statut:'INTERROMPUE',remplacementId:newId,dateDebut:dates.debut,dateFin:dates.fin,motif:dates.motif});
  EUC_ENT_grist('patch','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',{records:[{id:Number(a.id),fields:{Convention_remplacement:newId,Historique_admin_JSON:JSON.stringify(h)}}]});

  var snapshot=EUC_CONVENTION_finRafraichissementV511_(refresh);
  var base=ScriptApp.getService().getUrl();
  return {
    ok:true,
    origineId:Number(a.id),
    remplacementId:newId,
    reference:prepared.reference,
    dateDebut:dates.debut,
    dateFin:dates.fin,
    urlFormulaire:base+'?page=pfmp&rid='+encodeURIComponent(newId),
    urlImpression:base+'?page=convention-pfmp-print&rid='+encodeURIComponent(newId),
    vue:EUC_ADMIN_WORKFLOW_vueV146(a.id),
    snapshot:snapshot
  };
}

function DIAGNOSTIC_DEV144_PFMP_000223(){
  var v=EUC_ADMIN_WORKFLOW_vueV144(223);
  console.log('=== DEV.144 — WORKFLOW ADMINISTRATIF — LECTURE SEULE ===');
  console.log('Numéro : '+v.numero);
  console.log('Statut : '+v.statut);
  console.log('Entreprise : '+v.entreprise);
  v.etapes.forEach(function(e){
    console.log(
      (e.validee?'✓ ':'○ ')+e.label+
      (e.date?' | '+EUC_ADMIN_WORKFLOW_dateLisibleV144_(e.date):'')+
      (e.auteur?' | '+e.auteur:'')
    );
  });
  console.log('AUCUNE MODIFICATION PAR CE DIAGNOSTIC.');
  return v;
}


function MIGRER_DEV144_DOSSIERS_EXISTANTS(){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var rows=EUC_CONVENTION_lireAccesFraisV108_();

  var nb=0,ignores=0,erreurs=[];

  rows.forEach(function(a){
    var aDesInfosEntreprise=!!(
      a.Date_saisie_entreprise ||
      a.Entreprise_raison_sociale ||
      a.Statut==='ENTREPRISE_SAISIE'
    );

    if(!aDesInfosEntreprise){
      ignores++;
      return;
    }

    var fields={};
    var change=false;

    if(!String(a.Numero_enregistrement||'').trim()){
      fields.Numero_enregistrement=EUC_ADMIN_WORKFLOW_numeroV144_(a);
      change=true;
    }

    if(!a.Date_enregistrement && a.Date_saisie_entreprise){
      fields.Date_enregistrement=a.Date_saisie_entreprise;
      change=true;
    }

    if(!String(a.Statut_administratif||'').trim()){
      fields.Statut_administratif='INFORMATIONS_ENREGISTREES';
      change=true;
    }

    if(!change){
      ignores++;
      return;
    }

    try{
      EUC_ENT_grist(
        'patch',
        '/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',
        {records:[{id:Number(a.id),fields:fields}]}
      );
      nb++;
    }catch(e){
      erreurs.push({
        id:a.id,
        erreur:String(e&&e.message?e.message:e)
      });
    }
  });

  console.log('=== DEV.144 FIX1 — MIGRATION DOSSIERS EXISTANTS ===');
  console.log('Mis à jour : '+nb);
  console.log('Ignorés : '+ignores);
  console.log('Erreurs : '+erreurs.length);
  erreurs.forEach(function(x){
    console.log('ID '+x.id+' : '+x.erreur);
  });

  return {
    ok:erreurs.length===0,
    auteur:ctx.email||'',
    misAJour:nb,
    ignores:ignores,
    erreurs:erreurs
  };
}

function EUC_ADMIN_WORKFLOW_listerDossiersV145(){
  EUC_ADMIN_WORKFLOW_ctxV144_();
  var rows=EUC_CONVENTION_lireAccesFraisV108_();

  return rows
    .filter(function(a){
      return !!(
        a.Date_saisie_entreprise ||
        a.Numero_enregistrement ||
        a.Entreprise_raison_sociale ||
        a.Statut==='ENTREPRISE_SAISIE' ||
        a.Statut_administratif==='A_COMPLETER_ENTREPRISE' ||
        a.Type_sequence==='REMPLACEMENT_APRES_RUPTURE'
      );
    })
    .map(function(a){
      return {
        id:Number(a.id),
        numero:EUC_ADMIN_WORKFLOW_numeroV144_(a),
        statut:String(a.Statut_administratif||'INFORMATIONS_ENREGISTREES'),
        eleve:String(a.Eleve_nom||a.Nom_eleve||''),
        classe:String(a.Classe_convention_nom||''),
        entreprise:String(a.Entreprise_raison_sociale||''),
        dateDebut:EUC_IMPORT_dateExistanteISO_(a.Date_debut),
        dateFin:EUC_IMPORT_dateExistanteISO_(a.Date_fin),
        dateEnregistrement:EUC_ADMIN_WORKFLOW_dateLisibleV144_(
          EUC_ADMIN_WORKFLOW_dateEnregistrementV144_(a)
        )
      };
    })
    .sort(function(a,b){
      return String(b.numero||'').localeCompare(String(a.numero||''),'fr');
    });
}

function EUC_ADMIN_WORKFLOW_validerEtapeV145(accesId,code,commentaire){
  return EUC_ADMIN_WORKFLOW_validerEtapeV144(
    accesId,
    code,
    {commentaire:String(commentaire||'')}
  );
}

function EUC_ADMIN_WORKFLOW_annulerV145(accesId,motif){
  return EUC_ADMIN_WORKFLOW_annulerV144(accesId,motif);
}

function EUC_ADMIN_WORKFLOW_interrompreV145(accesId,dateFinReelle,motif){
  return EUC_ADMIN_WORKFLOW_interrompreV144(accesId,dateFinReelle,motif);
}

/* DEV.146 — Centre administratif des conventions */
function EUC_ADMIN_WORKFLOW_refEleveV521_(a){
  a=a||{};
  var refs=[
    a.Eleve,a['Élève'],a.Eleve_id,a.EleveId,a.ID_eleve,
    a.Jeune,a.Jeune_id,a.Eleve_match_id
  ];
  for(var i=0;i<refs.length;i++){
    var id=Number(EUC_PFMP_ref_(refs[i]))||0;
    if(id>0)return id;
  }
  return 0;
}

function EUC_ADMIN_WORKFLOW_identiteEleveV521_(a,byEleve){
  a=a||{};byEleve=byEleve||{};
  var id=EUC_ADMIN_WORKFLOW_refEleveV521_(a);
  var e=byEleve[id]||{};
  var nom=String(
    e.Nom||a.Eleve_nom||a.Nom_eleve||a.Jeune_nom||a.Nom_jeune||''
  ).trim();
  var prenom=String(
    e.Prenom_usage||e.Prenom||a.Eleve_prenom||a.Prenom_eleve||
    a.Jeune_prenom||a.Prenom_jeune||''
  ).trim();
  return {id:id,nom:nom,prenom:prenom,jeune:[prenom,nom].filter(Boolean).join(' ')};
}

/* Une rupture reste administrable : elle doit demeurer dans la recherche afin
   que le bureau puisse créer la convention de remplacement reliée. */
function EUC_ADMIN_WORKFLOW_estDossierVisibleV522_(a){
  a=a||{};
  var statut=String(a.Statut_administratif||'').toUpperCase();
  return !!(
    a.Date_saisie_entreprise ||
    a.Numero_enregistrement ||
    a.Entreprise_raison_sociale ||
    a.Statut==='ENTREPRISE_SAISIE' ||
    statut==='A_COMPLETER_ENTREPRISE' ||
    statut==='INTERROMPUE' ||
    a.Type_sequence==='REMPLACEMENT_APRES_RUPTURE'
  );
}

function EUC_ADMIN_WORKFLOW_listerDossiersV146(){
  EUC_ADMIN_WORKFLOW_ctxV144_();
  var rows=EUC_CONVENTION_lireAccesFraisV108_();
  var eleves=EUC_IMPORT_lireRecords_('EUC_ELEVES_PFMP'),byEleve={};
  eleves.forEach(function(e){byEleve[Number(e.id)]=e;});

  return rows.filter(EUC_ADMIN_WORKFLOW_estDossierVisibleV522_).map(function(a){
    var identite=EUC_ADMIN_WORKFLOW_identiteEleveV521_(a,byEleve);
    var nom=identite.nom;
    var prenom=identite.prenom;
    return {
      id:Number(a.id),
      numero:EUC_ADMIN_WORKFLOW_numeroV144_(a),
      nom:nom,prenom:prenom,
      jeune:identite.jeune,
      classe:String(a.Classe_convention_nom||''),
      entreprise:String(a.Entreprise_raison_sociale||''),
      statut:String(a.Statut_administratif||'INFORMATIONS_ENREGISTREES'),
      dateDebut:EUC_IMPORT_dateExistanteISO_(a.Date_debut),
      dateFin:EUC_IMPORT_dateExistanteISO_(a.Date_fin),
      editeeLe:EUC_IMPORT_dateExistanteISO_(a.Drive_pdf_date),
      recherche:[EUC_ADMIN_WORKFLOW_numeroV144_(a),nom,prenom,a.Classe_convention_nom||'',a.Entreprise_raison_sociale||''].join(' ').toLowerCase()
    };
  }).sort(function(a,b){return String(b.numero||'').localeCompare(String(a.numero||''),'fr');});
}

function EUC_ADMIN_WORKFLOW_vueV146(accesId){
  EUC_ADMIN_WORKFLOW_ctxV144_();
  var base=EUC_ADMIN_WORKFLOW_vueV144(accesId);
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  var eleves=EUC_IMPORT_lireRecords_('EUC_ELEVES_PFMP'),byEleve={};
  eleves.forEach(function(x){byEleve[Number(x.id)]=x;});
  var identite=EUC_ADMIN_WORKFLOW_identiteEleveV521_(a,byEleve);
  var serviceUrl=(typeof ScriptApp!=='undefined'&&ScriptApp.getService)?ScriptApp.getService().getUrl():'',rid=Number(a.id)||0;

  base.jeune={nom:identite.nom,prenom:identite.prenom};
  base.urlImpression=serviceUrl+'?page=convention-pfmp-print&rid='+encodeURIComponent(rid);
  base.urlFormulaire=serviceUrl+'?page=pfmp&rid='+encodeURIComponent(rid);
  base.drivePdf={url:String(a.Drive_pdf_url||''),nom:String(a.Drive_pdf_nom||''),date:String(a.Drive_pdf_date||''),taille:Number(a.Drive_pdf_taille||0)};
  /* DEV660 : date de la dernière édition du PDF (archivé dans Drive à chaque génération). */
  base.editeeLe=EUC_IMPORT_dateExistanteISO_(a.Drive_pdf_date);
  if(base.remplacement&&base.remplacement.id){
    var rr=(EUC_CONVENTION_lireAccesFraisV108_()||[]).filter(function(x){return Number(x.id)===Number(base.remplacement.id);})[0]||{};
    base.remplacement.urlImpression=serviceUrl+'?page=convention-pfmp-print&rid='+encodeURIComponent(base.remplacement.id);
    base.remplacement.urlFormulaire=serviceUrl+'?page=pfmp&rid='+encodeURIComponent(base.remplacement.id);
    base.remplacement.drivePdf={url:String(rr.Drive_pdf_url||''),nom:String(rr.Drive_pdf_nom||''),date:String(rr.Drive_pdf_date||''),taille:Number(rr.Drive_pdf_taille||0)};
  }
  base.classe=String(a.Classe_convention_nom||'');
  base.periode={debut:EUC_IMPORT_dateExistanteISO_(a.Date_debut),fin:EUC_IMPORT_dateExistanteISO_(a.Date_fin),libelle:String(a.Periode_libelle||'')};
  base.etapes=(base.etapes||[]).map(function(x){return Object.assign({},x,{dateLisible:x.date?EUC_ADMIN_WORKFLOW_dateLisibleV144_(x.date):''});});
  base.supprimeeAdmin=(a.Supprimee_admin===true || String(a.Statut_administratif||'')==='SUPPRIMEE_ADMIN');
  base.corrigeeAdmin=String(a.Historique_admin_JSON||'').indexOf('CORRECTION_ADMINISTRATIVE')>=0;
  base.suppressionAdmin={
    date:a.Date_suppression_admin||'',
    dateLisible:a.Date_suppression_admin?EUC_ADMIN_WORKFLOW_dateLisibleV144_(a.Date_suppression_admin):'',
    auteur:String(a.Auteur_suppression_admin||''),
    motif:String(a.Motif_suppression_admin||'')
  };
  base.correction={
    Entreprise_raison_sociale:String(a.Entreprise_raison_sociale||''),Entreprise_enseigne:String(a.Entreprise_enseigne||''),
    Entreprise_siret:String(a.Entreprise_siret||''),
    Entreprise_adresse:String(a.Entreprise_adresse||''),Entreprise_code_postal:String(a.Entreprise_code_postal||''),
    Entreprise_commune:String(a.Entreprise_commune||''),Responsable_nom:String(a.Responsable_nom||''),
    Responsable_prenom:String(a.Responsable_prenom||''),Responsable_fonction:String(a.Responsable_fonction||''),
    Responsable_telephone:String(a.Responsable_telephone||''),Responsable_courriel:String(a.Responsable_courriel||''),
    Tuteur_nom:String(a.Tuteur_nom||''),Tuteur_prenom:String(a.Tuteur_prenom||''),Tuteur_fonction:String(a.Tuteur_fonction||''),
    Tuteur_telephone:String(a.Tuteur_telephone||''),Tuteur_courriel:String(a.Tuteur_courriel||''),
    Date_debut:EUC_IMPORT_dateExistanteISO_(a.Date_debut),Date_fin:EUC_IMPORT_dateExistanteISO_(a.Date_fin),
    Lieu_stage_adresse:String(a.Lieu_stage_adresse||''),Lieu_stage_code_postal:String(a.Lieu_stage_code_postal||''),Lieu_stage_commune:String(a.Lieu_stage_commune||'')
  };
  return base;
}

/* DEV578 : la liste des dossiers (2 tableaux Grist entiers, ~11 s) est servie depuis le cache tant que
 * Grist n'a pas changé (témoin de modification, comme le suivi des enseignants). Toute écriture dans
 * Grist — y compris depuis cette page — change le témoin : la liste suivante est recalculée. */
function EUC_DEV578_dossiersAdminEnCache_(annee){
  var temoin='';
  try{temoin=typeof EUC_SUIVI2_temoin_==='function'?String(EUC_SUIVI2_temoin_()||''):'';}catch(e){temoin='';}
  var cle=temoin?'EUC_DEV578_ADMCONV_'+String(annee||'').replace(/[^\w-]/g,'')+'_'+temoin.replace(/[^\w-]/g,''):'';
  if(cle&&typeof EUC_DEV572_lire_==='function'){var memo=EUC_DEV572_lire_(cle);if(Array.isArray(memo))return memo;}
  var liste=EUC_ADMIN_WORKFLOW_listerDossiersParAnneeV148(annee);
  if(cle&&typeof EUC_DEV572_ecrire_==='function')EUC_DEV572_ecrire_(cle,liste);
  return liste;
}

function EUC_DEV578_listerDossiersAdmin(annee){
  EUC_ADMIN_WORKFLOW_ctxV144_();
  return EUC_DEV578_dossiersAdminEnCache_(annee);
}

function EUC_ADMIN_CONVENTIONS_afficherV146(e){
  EUC_ADMIN_WORKFLOW_ctxV144_();

  var tpl=HtmlService.createTemplateFromFile('Admin_Conventions_PFMP');
  var ctxAnnee=EUC_PFMP_contexteAnneeV148();

  tpl.config=JSON.stringify({
    baseUrl:ScriptApp.getService().getUrl(),
    /* DEV672 : lien direct du courriel de l'équipe : ce dossier s'ouvre tout seul. */
    numero:typeof EUC_DEV672_numero_==='function'?EUC_DEV672_numero_(e):'',
    /* DEV694 : bouton « Éditer la fiche » du suivi des PFMP : dossier (convention) ou dépôt en ligne ouvert directement. */
    dossier:Number(e&&e.parameter&&e.parameter.dossier)||0,
    depot:Number(e&&e.parameter&&e.parameter.depot)||0
  });
  tpl.anneeContextJson=JSON.stringify(ctxAnnee);
  tpl.dossiersJson=JSON.stringify(EUC_DEV578_dossiersAdminEnCache_(ctxAnnee.active));

  return tpl.evaluate()
    .setTitle('Administration des conventions PFMP')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function DIAGNOSTIC_DEV146_RECHERCHE_DOSSIERS(){
  var rows=EUC_CONVENTION_lireAccesFraisV108_();
  console.log('=== DEV.146 — DIAGNOSTIC RECHERCHE DOSSIERS ===');
  console.log('Accès totaux : '+rows.length);

  rows.forEach(function(a){
    var eligible=!!(
      a.Date_saisie_entreprise ||
      a.Numero_enregistrement ||
      a.Entreprise_raison_sociale ||
      a.Statut==='ENTREPRISE_SAISIE'
    );
    if(!eligible)return;

    console.log(
      'ID='+a.id+
      ' | Numero='+String(a.Numero_enregistrement||'')+
      ' | EleveRef='+String(a.Eleve||'')+
      ' | Eleve_nom='+String(a.Eleve_nom||'')+
      ' | Nom_eleve='+String(a.Nom_eleve||'')+
      ' | Classe='+String(a.Classe_convention_nom||'')+
      ' | Entreprise='+String(a.Entreprise_raison_sociale||'')
    );
  });

  var out=EUC_ADMIN_WORKFLOW_listerDossiersV146();
  console.log('Dossiers V146 : '+out.length);

  out.forEach(function(d){
    console.log(
      'V146 ID='+d.id+
      ' | '+d.numero+
      ' | jeune='+d.jeune+
      ' | classe='+d.classe+
      ' | entreprise='+d.entreprise+
      ' | recherche='+d.recherche
    );
  });

  return out;
}


/* ============================================================
   DEV.148 — Contexte global d'année scolaire
   ============================================================ */

function EUC_PFMP_anneesScolairesV148(){
  EUC_ADMIN_WORKFLOW_ctxV144_();

  var rows=[];
  try{
    rows=EUC_IMPORT_lireRecords_('Annees_Scolaires');
  }catch(e){
    rows=[];
  }

  var out=rows.map(function(r){
    var code=String(r.Code||r.Libelle||'').trim();
    return {
      id:Number(r.id)||0,
      code:code,
      libelle:String(r.Libelle||r.Code||code).trim(),
      actif:r.Actif!==false
    };
  }).filter(function(x){
    return x.code;
  });

  out.sort(function(a,b){
    return String(b.code).localeCompare(String(a.code),'fr');
  });

  return out;
}

function EUC_PFMP_anneeCouranteV148_(){
  var now=new Date();
  var y=now.getFullYear();
  var m=now.getMonth()+1;
  var start=(m>=8)?y:(y-1);
  return start+'-'+(start+1);
}

function EUC_PFMP_contexteAnneeV148(){
  var annees=EUC_PFMP_anneesScolairesV148();
  var props=PropertiesService.getUserProperties();
  var saved=String(props.getProperty('EUC_PFMP_ANNEE_ACTIVE_V148')||'').trim();
  var courant=EUC_PFMP_anneeCouranteV148_();

  var active=saved;
  if(!active || !annees.some(function(a){return a.code===active;})){
    active=annees.some(function(a){return a.code===courant;}) ? courant : (annees[0]?annees[0].code:'');
  }

  return {
    version:'v1.0.0-dev.148',
    annees:annees,
    active:active,
    courant:courant
  };
}

function EUC_PFMP_definirAnneeActiveV148(code){
  EUC_ADMIN_WORKFLOW_ctxV144_();

  code=String(code||'').trim();
  var annees=EUC_PFMP_anneesScolairesV148();

  if(!annees.some(function(a){return a.code===code;})){
    throw new Error('Année scolaire inconnue : '+code);
  }

  PropertiesService.getUserProperties().setProperty('EUC_PFMP_ANNEE_ACTIVE_V148',code);
  return EUC_PFMP_contexteAnneeV148();
}


function EUC_PFMP_anneeDossierV148_(a){
  var annee=String(a.Annee_scolaire||'').trim();

  if(!annee){
    var num=String(a.Numero_enregistrement||'');
    var m=num.match(/PFMP-(20\d{2})-/);
    if(m)annee=m[1]+'-'+(Number(m[1])+1);
  }

  if(!annee && a.Date_debut){
    try{
      var iso=EUC_IMPORT_dateExistanteISO_(a.Date_debut);
      var mm=String(iso||'').match(/^(20\d{2})-(\d{2})-/);
      if(mm){
        var y=Number(mm[1]);
        var mo=Number(mm[2]);
        var start=(mo>=8)?y:(y-1);
        annee=start+'-'+(start+1);
      }
    }catch(e){}
  }

  return annee;
}


function EUC_ADMIN_WORKFLOW_etatsTraceV154_(a){
  var historique=String(a.Historique_admin_JSON||'');
  return {
    supprimee:a.Supprimee_admin===true || String(a.Statut_administratif||'')==='SUPPRIMEE_ADMIN',
    corrigee:historique.indexOf('CORRECTION_ADMINISTRATIVE')>=0
  };
}

function EUC_ADMIN_WORKFLOW_listerDossiersParAnneeV148(codeAnnee){
  EUC_ADMIN_WORKFLOW_ctxV144_();

  codeAnnee=String(codeAnnee||'').trim();

  var rows=EUC_CONVENTION_lireAccesFraisV108_();
  var eleves=EUC_IMPORT_lireRecords_('EUC_ELEVES_PFMP');
  var byEleve={};
  eleves.forEach(function(e){byEleve[Number(e.id)]=e;});

  return rows
    .filter(function(a){
      if(!EUC_ADMIN_WORKFLOW_estDossierVisibleV522_(a)){
        return false;
      }

      var anneeDossier=EUC_PFMP_anneeDossierV148_(a);
      return !codeAnnee || anneeDossier===codeAnnee;
    })
    .map(function(a){
      var identite=EUC_ADMIN_WORKFLOW_identiteEleveV521_(a,byEleve);
      var nom=identite.nom;
      var prenom=identite.prenom;
      var anneeDossier=EUC_PFMP_anneeDossierV148_(a);
      var trace=EUC_ADMIN_WORKFLOW_etatsTraceV154_(a);

      return {
        supprimeeAdmin:trace.supprimee,
        corrigeeAdmin:trace.corrigee,
        id:Number(a.id),
        numero:EUC_ADMIN_WORKFLOW_numeroV144_(a),
        nom:nom,
        prenom:prenom,
        jeune:identite.jeune,
        classe:String(a.Classe_convention_nom||''),
        entreprise:String(a.Entreprise_raison_sociale||''),
        statut:String(a.Statut_administratif||'INFORMATIONS_ENREGISTREES'),
        dateDebut:EUC_IMPORT_dateExistanteISO_(a.Date_debut),
        dateFin:EUC_IMPORT_dateExistanteISO_(a.Date_fin),
        anneeScolaire:anneeDossier,
        recherche:[
          EUC_ADMIN_WORKFLOW_numeroV144_(a),
          nom,prenom,
          a.Classe_convention_nom||'',
          a.Entreprise_raison_sociale||''
        ].join(' ').toLowerCase()
      };
    })
    .sort(function(a,b){
      return String(b.numero||'').localeCompare(String(a.numero||''),'fr');
    });
}

/* DEV.149 — corrections administratives + suppression tracée */

function EUC_ADMIN_WORKFLOW_assurerColonnesV149_(){
  var table=EUC_CONVENTION_ACCES_TABLE_;
  var current=EUC_ENT_grist('get','/tables/'+encodeURIComponent(table)+'/columns').columns||[];
  var have={};current.forEach(function(c){have[c.id]=true;});
  function c(id,label,type){return {id:id,fields:{label:label,type:type||'Text'}};}
  var cols=[
    c('Supprimee_admin','Supprimée administrativement','Bool'),
    c('Date_suppression_admin','Date suppression administrative','DateTime'),
    c('Auteur_suppression_admin','Auteur suppression administrative'),
    c('Motif_suppression_admin','Motif suppression administrative'),
    c('Snapshot_suppression_JSON','Snapshot suppression JSON'),
    c('Derniere_correction_admin','Dernière correction administrative','DateTime'),
    c('Auteur_derniere_correction_admin','Auteur dernière correction administrative')
  ];
  var missing=cols.filter(function(x){return !have[x.id];});
  if(missing.length)EUC_ENT_grist('post','/tables/'+encodeURIComponent(table)+'/columns',{columns:missing});
  return missing.map(function(x){return x.id;});
}

function INSTALLER_DEV149_CORRECTIONS_SUPPRESSIONS(){
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  return {ok:true,version:'v1.0.0-dev.149',auteur:ctx.email||'',colonnesCreees:EUC_ADMIN_WORKFLOW_assurerColonnesV149_()};
}

function EUC_ADMIN_WORKFLOW_champsModifiablesV149_(){
  return {
    Entreprise_raison_sociale:'Entreprise',Entreprise_enseigne:'Nom commercial / enseigne',Entreprise_siret:'SIRET',Entreprise_adresse:'Adresse entreprise',
    Entreprise_code_postal:'Code postal entreprise',Entreprise_commune:'Commune entreprise',
    Responsable_nom:'Nom responsable',Responsable_prenom:'Prénom responsable',Responsable_fonction:'Fonction responsable',
    Responsable_telephone:'Téléphone responsable',Responsable_courriel:'Courriel responsable',
    Tuteur_nom:'Nom tuteur',Tuteur_prenom:'Prénom tuteur',Tuteur_fonction:'Fonction tuteur',
    Tuteur_telephone:'Téléphone tuteur',Tuteur_courriel:'Courriel tuteur',
    Date_debut:'Date début',Date_fin:'Date fin',
    Lieu_stage_adresse:'Lieu de stage — adresse',Lieu_stage_code_postal:'Lieu de stage — code postal',Lieu_stage_commune:'Lieu de stage — commune'
  };
}

function EUC_ADMIN_WORKFLOW_corrigerV149(accesId,changements,motif){
  EUC_ADMIN_WORKFLOW_assurerColonnesV149_();
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);
  if(a.Supprimee_admin===true)throw new Error('Cette convention est supprimée administrativement.');

  motif=EUC_ADMIN_WORKFLOW_txtV144_(motif,1000);
  if(!motif)throw new Error('Motif de correction obligatoire.');

  var allowed=EUC_ADMIN_WORKFLOW_champsModifiablesV149_(),fields={},avant={},apres={};
  changements=changements||{};

  Object.keys(changements).forEach(function(k){
    if(!allowed[k])return;
    var nv=(k==='Date_debut'||k==='Date_fin')?String(changements[k]||'').trim():EUC_ADMIN_WORKFLOW_txtV144_(changements[k],1000);
    var ov=a[k];
    /* DEV761 : date Grist (secondes) et date du formulaire (AAAA-MM-JJ) comparées au même format : plus de fausse correction de dates. */
    if((k==='Date_debut'||k==='Date_fin')&&typeof EUC_IMPORT_dateExistanteISO_==='function')ov=EUC_IMPORT_dateExistanteISO_(ov);
    if(String(ov==null?'':ov)===String(nv==null?'':nv))return;
    avant[k]=ov==null?'':ov;apres[k]=nv;fields[k]=nv;
  });

  if(!Object.keys(fields).length)throw new Error('Aucune modification détectée.');
  if(['Lieu_stage_adresse','Lieu_stage_code_postal','Lieu_stage_commune'].some(function(k){return Object.prototype.hasOwnProperty.call(fields,k);})&&typeof EUC_DEV649_assurerColonnesAcces_==='function')EUC_DEV649_assurerColonnesAcces_();

  var now=EUC_ADMIN_WORKFLOW_nowV144_();
  fields.Derniere_correction_admin=now;
  fields.Auteur_derniere_correction_admin=ctx.email||'';

  var h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  h.push({date:now,auteur:ctx.email||'',action:'CORRECTION_ADMINISTRATIVE',motif:motif,avant:avant,apres:apres});
  fields.Historique_admin_JSON=JSON.stringify(h);

  EUC_ENT_grist('patch','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',{records:[{id:Number(a.id),fields:fields}]});
  return EUC_ADMIN_WORKFLOW_vueV146(a.id);
}

function EUC_ADMIN_WORKFLOW_supprimerV149(accesId,motif){
  EUC_ADMIN_WORKFLOW_assurerColonnesV149_();
  var ctx=EUC_ADMIN_WORKFLOW_ctxV144_();
  var a=EUC_ADMIN_WORKFLOW_lireDossierV144_(accesId);

  motif=EUC_ADMIN_WORKFLOW_txtV144_(motif,1000);
  if(!motif)throw new Error('Motif de suppression obligatoire.');
  if(a.Supprimee_admin===true)throw new Error('Cette convention est déjà supprimée administrativement.');

  var now=EUC_ADMIN_WORKFLOW_nowV144_(),snapshot={};
  Object.keys(a).forEach(function(k){if(typeof a[k]!=='function')snapshot[k]=a[k];});

  var h=EUC_ADMIN_WORKFLOW_historiqueV144_(a);
  h.push({date:now,auteur:ctx.email||'',action:'SUPPRESSION_CONVENTION',motif:motif,numero:EUC_ADMIN_WORKFLOW_numeroV144_(a)});

  EUC_ENT_grist('patch','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',{records:[{id:Number(a.id),fields:{
    Supprimee_admin:true,Date_suppression_admin:now,Auteur_suppression_admin:ctx.email||'',
    Motif_suppression_admin:motif,Snapshot_suppression_JSON:JSON.stringify(snapshot),
    Statut_administratif:'SUPPRIMEE_ADMIN',Historique_admin_JSON:JSON.stringify(h)
  }}]});

  return {ok:true,id:Number(a.id),numero:EUC_ADMIN_WORKFLOW_numeroV144_(a),statut:'SUPPRIMEE_ADMIN',date:now,auteur:ctx.email||'',motif:motif};
}

function DIAGNOSTIC_DEV151_SCHEMA_SUPPRESSION(){
  var table=EUC_CONVENTION_ACCES_TABLE_;
  var cols=EUC_ENT_grist('get','/tables/'+encodeURIComponent(table)+'/columns').columns||[];
  var ids={}; cols.forEach(function(c){ids[c.id]=true;});
  var requis=['Supprimee_admin','Date_suppression_admin','Auteur_suppression_admin','Motif_suppression_admin','Snapshot_suppression_JSON','Derniere_correction_admin','Auteur_derniere_correction_admin'];
  console.log('=== DEV.151 — SCHEMA CORRECTION / SUPPRESSION ===');
  requis.forEach(function(k){console.log(k+' : '+(ids[k]?'OK':'ABSENT'));});
  var missing=requis.filter(function(k){return !ids[k];});
  if(missing.length){var created=EUC_ADMIN_WORKFLOW_assurerColonnesV149_();console.log('Colonnes créées : '+created.join(', '));}
  else{console.log('Schéma DEV.149 complet.');}
  return {ok:true,manquantesAvant:missing};
}
