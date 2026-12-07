/** Eucalyptus PFMP — DEV.569 — confirmation post-échec et messages élèves sûrs. */
function EUC_CONVENTION_lireAccesFraisV108_(){var raw=EUC_ENT_grist('get','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records');return (raw.records||[]).map(function(r){var o={id:r.id},f=r.fields||{};Object.keys(f).forEach(function(k){o[k]=f[k];});return o;});}
function EUC_CONVENTION_lireRecordDirectV161_(table,id){
  id=Number(id||0);
  if(!Number.isInteger(id)||id<=0)throw new Error('Identifiant Grist invalide.');

  try{
    var raw=EUC_ENT_grist('get','/tables/'+encodeURIComponent(table)+'/records/'+encodeURIComponent(id));
    var rec=raw&&raw.record ? raw.record : raw;
    if(raw&&raw.records&&raw.records.length)rec=raw.records[0];

    if(rec){
      var out={id:Number(rec.id||id)};
      var f=rec.fields||{};
      Object.keys(f).forEach(function(k){out[k]=f[k];});
      return out;
    }
  }catch(err){
    console.log('QR_DIRECT_READ_FALLBACK '+table+'#'+id+' : '+String(err&&err.message||err));
  }

  var rows=EUC_IMPORT_lireRecords_(table);
  return rows.filter(function(r){return Number(r.id)===id;})[0]||null;
}

function EUC_CONVENTION_resoudreLienV113_(rid){
  rid=Number(rid||0);
  if(!Number.isInteger(rid)||rid<=0){
    throw new Error('[QR117-ENTREE] Identifiant d’accès invalide : '+String(rid||'')+'.');
  }

  var a;
  try{
    a=EUC_CONVENTION_lireRecordDirectV161_(EUC_CONVENTION_ACCES_TABLE_,rid);
  }catch(err){
    throw new Error('[QR117-GRIST] Lecture de l’accès impossible : '+(err&&err.message?err.message:String(err)));
  }

  if(!a)throw new Error('[QR117-ID] Accès '+rid+' introuvable.');
  if(a.Revoked===true)throw new Error('[QR117-REVOQUE] Cette convention a été révoquée.');

  return {acces:a,mode:'GRIST_ID_DIRECT',diag:'QR117-ID-DIRECT-OK rid='+rid};
}
function EUC_CONVENTION_resumeSecretV134_(){
  var p=PropertiesService.getScriptProperties(),
      k='EUC_QR_RESUME_SECRET_V134',
      s=String(p.getProperty(k)||'');
  if(!s){
    s=Utilities.getUuid()+Utilities.getUuid()+Utilities.getUuid();
    p.setProperty(k,s);
  }
  return s;
}

function EUC_CONVENTION_resumeSignatureV134_(payload){
  var bytes=Utilities.computeHmacSha256Signature(
    String(payload||''),
    EUC_CONVENTION_resumeSecretV134_(),
    Utilities.Charset.UTF_8
  );
  return Utilities.base64EncodeWebSafe(bytes);
}

function EUC_CONVENTION_creerRepriseV117_(rid){
  rid=Number(rid||0);
  if(!Number.isInteger(rid)||rid<=0)
    throw new Error('Identifiant de reprise invalide.');

  var body={
    rid:rid,
    exp:Date.now()+(60*60*1000)
  };

  var payload=Utilities.base64EncodeWebSafe(
    JSON.stringify(body),
    Utilities.Charset.UTF_8
  );

  var sig=EUC_CONVENTION_resumeSignatureV134_(payload);

  return payload+'.'+sig;
}

function EUC_CONVENTION_lireRepriseV117_(token){
  token=String(token||'').trim();

  if(!token)
    throw new Error('Session de reprise absente.');

  var parts=token.split('.');

  if(parts.length!==2)
    throw new Error('Session de reprise invalide.');

  var payload=parts[0],
      sig=parts[1],
      attendu=EUC_CONVENTION_resumeSignatureV134_(payload);

  if(sig!==attendu)
    throw new Error('Session de reprise non authentifiée.');

  var raw;

  try{
    raw=Utilities.newBlob(
      Utilities.base64DecodeWebSafe(payload)
    ).getDataAsString('UTF-8');
  }catch(e){
    throw new Error('Session de reprise illisible.');
  }

  var o;

  try{
    o=JSON.parse(raw);
  }catch(e){
    throw new Error('Session de reprise invalide.');
  }

  var rid=Number(o.rid||0),
      exp=Number(o.exp||0);

  if(!rid)
    throw new Error('Session de reprise sans identifiant.');

  if(!exp || Date.now()>exp)
    throw new Error('La session de reprise a expiré. Rescannez le QR code.');

  return EUC_CONVENTION_resoudreLienV113_(rid).acces;
}
function EUC_CONVENTION_etatQRV511_(a,aujourdhui){
  a=a||{};
  var statut=String(a.Statut_administratif||a.Statut||'').toUpperCase();
  var debut=EUC_IMPORT_dateExistanteISO_(a.Date_declaree_debut||a.Date_debut);
  var fin=EUC_IMPORT_dateExistanteISO_(a.Date_declaree_fin||a.Date_fin);
  var today=String(aujourdhui||Utilities.formatDate(new Date(),Session.getScriptTimeZone()||'Europe/Paris','yyyy-MM-dd'));
  if(a.Revoked===true||a.Supprimee_admin===true||statut.indexOf('INTERROMP')>=0||statut.indexOf('ANNULEE')>=0){
    return {saisieAutorisee:false,etat:'REVOQUE',debut:debut,fin:fin,message:'Cette convention n’est plus utilisable. Passez au bureau G205 pour retirer une nouvelle convention de stage.'};
  }
  if(!debut||!fin){
    return {saisieAutorisee:false,etat:'DATES_INVALIDES',debut:debut,fin:fin,message:'Les dates de cette convention sont incomplètes. Passez au bureau G205 pour retirer une nouvelle convention de stage.'};
  }
  /* Règle de Rudy (16/10/2026) : la saisie reste possible jusqu'au premier
   * jour de stage inclus ; à partir du lendemain, l'élève qui n'a pas démarré
   * aux dates prévues doit retirer une nouvelle convention au bureau G205. */
  if(today<=debut)return {saisieAutorisee:true,etat:'OUVERT',debut:debut,fin:fin,message:''};
  if(today<=fin){
    return {saisieAutorisee:false,etat:'PERIODE_COMMENCEE',debut:debut,fin:fin,message:'Le stage devait commencer le '+debut.split('-').reverse().join('/')+'. Ce QR n’est plus valable : passez au bureau G205 pour retirer une nouvelle convention de stage.'};
  }
  return {saisieAutorisee:false,etat:'EXPIRE_DEFINITIF',debut:debut,fin:fin,message:'Ce QR est expiré depuis la fin de la PFMP. Passez au bureau G205 pour retirer une nouvelle convention de stage.'};
}
function EUC_CONVENTION_exigerQRValideV511_(a){
  var etat=EUC_CONVENTION_etatQRV511_(a);
  if(!etat.saisieAutorisee)throw new Error(etat.message);
  return etat;
}
function EUC_CONVENTION_estDejaEnregistreeV568_(a){
  a=a||{};
  var statut=String(a.Statut_administratif||'').trim().toUpperCase();
  return !!a.Date_saisie_entreprise||statut==='INFORMATIONS_ENREGISTREES';
}
function EUC_CONVENTION_numeroEnregistrementV568_(a){
  a=a||{};
  var annee=String(a.Annee_scolaire||''),debut=(annee.match(/20\d{2}/)||['PFMP'])[0];
  return String(a.Numero_enregistrement||'').trim()||
    ('PFMP-'+debut+'-'+String(Number(a.id||0)).padStart(6,'0'));
}
function EUC_CONVENTION_reponseDejaEnregistreeV568_(a){
  return {
    ok:true,
    alreadySaved:true,
    dejaEnregistre:true,
    reference:String(a&&a.Reference_convention||''),
    numeroEnregistrement:EUC_CONVENTION_numeroEnregistrementV568_(a),
    message:'Ces informations ont déjà été enregistrées. Aucun doublon n’a été créé.'
  };
}
function EUC_CONVENTION_verifierEnregistrementV569(token){
  var a=EUC_CONVENTION_lireRepriseV117_(token);
  if(EUC_CONVENTION_estDejaEnregistreeV568_(a))return EUC_CONVENTION_reponseDejaEnregistreeV568_(a);
  return {
    ok:true,
    alreadySaved:false,
    dejaEnregistre:false,
    reference:String(a&&a.Reference_convention||''),
    message:'Aucun enregistrement confirmé.'
  };
}
function EUC_CONVENTION_verifierNaissanceV113_(resolved,jour,mois){
  var a=resolved.acces;
  jour=Number(jour||0);
  mois=Number(mois||0);

  if(jour<1||jour>31||mois<1||mois>12){
    throw new Error('[QR117-NAISSANCE] Jour ou mois invalide.');
  }

  var ref=Number(EUC_PFMP_ref_(a.Eleve));
  var el;

  try{
    el=EUC_CONVENTION_lireRecordDirectV161_('EUC_ELEVES_PFMP',ref);
  }catch(e){
    throw new Error('[QR117-ELEVES] Lecture élève impossible : '+(e&&e.message?e.message:String(e)));
  }

  if(!el)throw new Error('[QR117-ELEVE] Élève '+ref+' introuvable.');

  var iso=EUC_IMPORT_dateExistanteISO_(el.Date_naissance);
  var parts=String(iso||'').split('-');

  if(parts.length!==3){
    throw new Error('[QR117-DATE] Date de naissance illisible pour l’élève '+ref+'.');
  }

  if(Number(parts[2])!==jour||Number(parts[1])!==mois){
    throw new Error('[QR117-NAISSANCE] Accès trouvé, mais jour/mois ne correspondent pas à la date enregistrée.');
  }

  var etatQR=EUC_CONVENTION_etatQRV511_(a);
  var dejaEnregistre=EUC_CONVENTION_estDejaEnregistreeV568_(a);
  var patchFields={Tentatives_echec:0,Bloque_jusqua:null,Date_derniere_utilisation:new Date().toISOString()};
  if(etatQR.saisieAutorisee&&!dejaEnregistre)patchFields.Statut='FORMULAIRE_OUVERT';
  EUC_ENT_grist('patch','/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',{records:[{id:a.id,fields:patchFields}]});

  var resume=etatQR.saisieAutorisee?EUC_CONVENTION_creerRepriseV117_(a.id):'';
  var classe=String(a.Classe_convention_nom||'').trim();
  var periode=String(a.Periode_libelle||'').trim();
  var debutISO=EUC_IMPORT_dateExistanteISO_(a.Date_debut);
  var finISO=EUC_IMPORT_dateExistanteISO_(a.Date_fin);

  function dateFr_(iso){
    var p=String(iso||'').split('-');
    return p.length===3 ? [p[2],p[1],p[0]].join('/') : String(iso||'');
  }

  function anneeScolaire_(valeur,dateIso){
    var direct=String(valeur||'').trim();

    // Si la valeur contient déjà 2026-2027 ou 2026/2027, on la normalise.
    var m=direct.match(/(20\d{2})\D+(20\d{2})/);
    if(m)return m[1]+'-'+m[2];

    // Si une seule année est fournie.
    m=direct.match(/^(20\d{2})$/);
    if(m){
      var y0=Number(m[1]);
      return y0+'-'+(y0+1);
    }

    // Sinon on déduit l'année scolaire depuis la date de début de PFMP.
    var p=String(dateIso||'').split('-');
    if(p.length===3){
      var y=Number(p[0]), mo=Number(p[1]);
      if(y && mo){
        var debutAnnee=mo>=9 ? y : y-1;
        return debutAnnee+'-'+(debutAnnee+1);
      }
    }

    return direct;
  }

  var debutFr=dateFr_(debutISO);
  var finFr=dateFr_(finISO);
  var annee=anneeScolaire_(a.Annee_scolaire,debutISO);
  var dates=[debutFr,finFr].filter(Boolean).join(' au ');
  var pfmp=[periode,dates].filter(Boolean).join(' — ');

  return {
    ok:true,
    diagnostic:resolved.diag+' - NAISSANCE-OK',
    accessId:a.id,
    reference:a.Reference_convention||'',
    resume:resume,
    continuationUrl:'',
    saisieAutorisee:etatQR.saisieAutorisee,
    etatQR:etatQR.etat,
    messageQR:etatQR.message,
    dejaEnregistre:dejaEnregistre,
    alreadySaved:dejaEnregistre,
    numeroEnregistrement:dejaEnregistre?EUC_CONVENTION_numeroEnregistrementV568_(a):'',

    classe:classe,
    classeConvention:classe,
    className:classe,

    annee:annee,
    anneeScolaire:annee,
    year:annee,

    periode:periode,
    periodeLibelle:periode,
    pfmp:pfmp,

    debut:debutFr,
    fin:finFr,
    debutISO:debutISO,
    finISO:finISO,
    dateDebut:debutFr,
    dateFin:finFr,
    debutFr:debutFr,
    finFr:finFr,
    dates:dates,

    eleve:{
      nom:el.Nom||'',
      prenom:el.Prenom_usage||el.Prenom||'',
      classe:classe,
      classeConvention:classe,
      annee:annee,
      anneeScolaire:annee,
      periode:periode,
      periodeLibelle:periode,
      pfmp:pfmp,
      debut:debutFr,
      fin:finFr,
      debutISO:debutISO,
      finISO:finISO,
      dateDebut:debutFr,
      dateFin:finFr,
      debutFr:debutFr,
      finFr:finFr,
      dates:dates
    }
  };
}
function EUC_CONVENTION_verifierIdentiteV113(rid,jour,mois){return EUC_CONVENTION_verifierNaissanceV113_(EUC_CONVENTION_resoudreLienV113_(rid),jour,mois);}
function EUC_CONVENTION_assurerColonnesEntrepriseV117_(){var t=EUC_CONVENTION_ACCES_TABLE_,cols=EUC_ENT_grist('get','/tables/'+encodeURIComponent(t)+'/columns').columns||[],p={};cols.forEach(function(c){p[c.id]=true;});var defs=[['Entreprise_siret','SIRET entreprise','Text'],['Entreprise_nis','NIS Monaco','Text'],['Entreprise_identifiant_type','Type identifiant entreprise','Text'],['Entreprise_validation_statut','Statut validation entreprise','Text'],['Entreprise_raison_sociale','Raison sociale entreprise','Text'],['Entreprise_enseigne','Enseigne entreprise','Text'],['Entreprise_adresse','Adresse entreprise','Text'],['Entreprise_complement','Complément adresse entreprise','Text'],['Entreprise_code_postal','Code postal entreprise','Text'],['Entreprise_commune','Commune entreprise','Text'],['Entreprise_pays','Pays entreprise','Text'],['Responsable_nom','Nom responsable','Text'],['Responsable_prenom','Prénom responsable','Text'],['Responsable_fonction','Fonction responsable','Text'],['Responsable_telephone','Téléphone responsable','Text'],['Responsable_courriel','Courriel responsable','Text'],['Tuteur_est_responsable','Tuteur = responsable','Bool'],['Responsable_civilite','Civilité responsable','Text'],['Tuteur_civilite','Civilité tuteur','Text'],['Tuteur_nom','Nom tuteur','Text'],['Tuteur_prenom','Prénom tuteur','Text'],['Tuteur_fonction','Fonction tuteur','Text'],['Tuteur_telephone','Téléphone tuteur','Text'],['Tuteur_courriel','Courriel tuteur','Text'],['Date_saisie_entreprise','Date saisie entreprise','DateTime']];var missing=defs.filter(function(d){return !p[d[0]];}).map(function(d){return {id:d[0],fields:{label:d[1],type:d[2]}};});if(missing.length)EUC_ENT_grist('post','/tables/'+encodeURIComponent(t)+'/columns',{columns:missing});}
function EUC_CONVENTION_repriseEntrepriseV117(token){
  var a=EUC_CONVENTION_lireRepriseV117_(token);
  EUC_CONVENTION_exigerQRValideV511_(a);
  var eleves=EUC_IMPORT_lireRecords_('EUC_ELEVES_PFMP');
  var e=eleves.filter(function(x){
    return Number(x.id)===Number(EUC_PFMP_ref_(a.Eleve));
  })[0];

  if(!e)throw new Error('Élève introuvable.');

  return {
    ok:true,
    dejaEnregistre:EUC_CONVENTION_estDejaEnregistreeV568_(a),
    alreadySaved:EUC_CONVENTION_estDejaEnregistreeV568_(a),
    numeroEnregistrement:EUC_CONVENTION_estDejaEnregistreeV568_(a)?EUC_CONVENTION_numeroEnregistrementV568_(a):'',
    accessId:a.id,
    reference:a.Reference_convention||'',
    eleve:{
      nom:e.Nom||'',
      prenom:e.Prenom_usage||e.Prenom||'',
      classe:a.Classe_convention_nom||'',
      annee:a.Annee_scolaire||''
    },
    entreprise:{
      siret:a.Entreprise_nis||a.Entreprise_siret||'',
      raisonSociale:a.Entreprise_raison_sociale||'',
      enseigne:a.Entreprise_enseigne||'',
      adresse:a.Entreprise_adresse||'',
      complement:a.Entreprise_complement||'',
      codePostal:a.Entreprise_code_postal||'',
      commune:a.Entreprise_commune||'',
      pays:a.Entreprise_pays||'France',
      identifiantType:a.Entreprise_identifiant_type||'SIRET',
      nis:a.Entreprise_nis||''
    },
    responsable:{
      nom:a.Responsable_nom||'',
      prenom:a.Responsable_prenom||'',
      fonction:a.Responsable_fonction||'',
      telephone:a.Responsable_telephone||'',
      courriel:a.Responsable_courriel||''
    },
    tuteur:{
      estResponsable:a.Tuteur_est_responsable===true,
      nom:a.Tuteur_nom||'',
      prenom:a.Tuteur_prenom||'',
      fonction:a.Tuteur_fonction||'',
      telephone:a.Tuteur_telephone||'',
      courriel:a.Tuteur_courriel||''
    }
  };
}

function EUC_CONVENTION_enregistrerEntrepriseV117(token,d){
  var a=EUC_CONVENTION_lireRepriseV117_(token);
  if(EUC_CONVENTION_estDejaEnregistreeV568_(a))return EUC_CONVENTION_reponseDejaEnregistreeV568_(a);
  EUC_CONVENTION_exigerQRValideV511_(a);
  /* DEV743 : dépôt en ligne déjà en cours pour la même période → pas de seconde entreprise par le QR code. */
  if(typeof EUC_DEV743_exigerSansDepotQR_==='function')EUC_DEV743_exigerSansDepotQR_(a);
  d=d||{};

  function txt(v,n){
    return String(v==null?'':v).trim().replace(/[<>]/g,'').slice(0,n||500);
  }
  function person(v){
    if(typeof EUC_DEV563_personName_==='function')return EUC_DEV563_personName_(v);
    return txt(v,150).toLocaleLowerCase('fr-FR').replace(/(^|[\s'-])([a-zà-öø-ÿ])/g,function(_,sep,letter){return sep+letter.toLocaleUpperCase('fr-FR');});
  }

  var pays=txt(d.entreprisePays,100)||'France';
  var identifiant=txt(d.entrepriseSiret,30);
  var raison=txt(d.entrepriseRaisonSociale,250);
  var adresse=txt(d.entrepriseAdresse,300);
  var commune=txt(d.entrepriseCommune,150);
  var respNom=person(d.responsableNom);
  var respPrenom=person(d.responsablePrenom);
  if(typeof EUC_DEV608_prenom_==='function')respPrenom=EUC_DEV608_prenom_(respPrenom);
  var respFonction=txt(d.responsableFonction,200);
  var respTelephone=txt(d.responsableTelephone,50);
  var respCourriel=txt(d.responsableCourriel,250);
  var tuteurEst=d.tuteurEstResponsable===true||String(d.tuteurEstResponsable)==='true';

  var estMonaco=pays.toLowerCase()==='monaco';
  var siret=estMonaco?'':identifiant;
  var nis=estMonaco?EUC_V161_normaliserNIS_(identifiant):'';if(estMonaco)d.entrepriseSiret=nis;

  if(!estMonaco&&!siret){
    throw new Error('Le SIRET est obligatoire pour une entreprise française.');
  }

  var officielFrance=null;
  var officielMonaco=null;
  var nonDiffusible=false;
  /* DEV649 : adresse du lieu de stage si différente du siège (chantier, atelier…) — facultative. */
  var lieu=typeof EUC_DEV649_lieuSaisi_==='function'?EUC_DEV649_lieuSaisi_(d):{adresse:'',cp:'',commune:''};
  if(!estMonaco){
    officielFrance=EUC_V161_lirePreuveSiretFrance_(d.entrepriseVerification,siret);
    if(!officielFrance)officielFrance=EUC_V161_verifierSiretFrance(siret);
    if(officielFrance&&officielFrance.ferme)throw new Error(officielFrance.message||EUC_DEV742_MESSAGE_);
    if(!officielFrance||!officielFrance.found){
      if(officielFrance&&officielFrance.navigateur){
        throw new Error('La confirmation du SIRET a expiré. Relancez la recherche SIRET puis enregistrez à nouveau.');
      }
      throw new Error('SIRET non retrouvé dans la base officielle. Enregistrement impossible.');
    }
    if(officielFrance.nonDiffusible===true){
      /* DEV649 : SIRET existant mais « non diffusible » : nom et adresse saisis par l'élève, à vérifier par le bureau. */
      nonDiffusible=true;
      raison=String(officielFrance.entrepriseRaisonSociale||'').trim()||raison;
      adresse=String(officielFrance.entrepriseAdresse||'').trim()||adresse;
      commune=String(officielFrance.entrepriseCommune||'').trim()||commune;
      d.entrepriseCodePostal=officielFrance.entrepriseCodePostal||txt(d.entrepriseCodePostal,20);
      d.entrepriseComplement=officielFrance.entrepriseComplement||txt(d.entrepriseComplement,250);
    }else{
    raison=String(officielFrance.entrepriseRaisonSociale||'').trim();
    adresse=String(officielFrance.entrepriseAdresse||'').trim();
    commune=String(officielFrance.entrepriseCommune||'').trim();
    d.entrepriseComplement=officielFrance.entrepriseComplement||'';
    d.entrepriseCodePostal=officielFrance.entrepriseCodePostal||'';
    }
    pays='France';
  }else{
    officielMonaco=EUC_V161_resoudreEntrepriseMonacoPourSauvegarde_(nis);
    if(officielMonaco){
      raison=String(officielMonaco.nom||'').trim();
      adresse=String(officielMonaco.adresse||'').trim();
      commune=String(officielMonaco.ville||'Monaco').trim();
      d.entrepriseComplement=officielMonaco.complement||'';
      d.entrepriseCodePostal=officielMonaco.cp||'';
      if(officielMonaco.enseigne&&!String(d.entrepriseEnseigne||'').trim()) d.entrepriseEnseigne=officielMonaco.enseigne;
    }
  }
  if(estMonaco&&!nis){
    throw new Error('Le NIS est obligatoire pour une entreprise monégasque.');
  }
  if(!raison||!adresse||!commune){
    throw new Error('Raison sociale, adresse et commune sont obligatoires.');
  }

  if(!respNom||!respPrenom||!respFonction||!respTelephone||!respCourriel){
    throw new Error('Nom, prénom, fonction, téléphone et e-mail du responsable de l’entreprise sont obligatoires.');
  }

  var tNom=tuteurEst?respNom:person(d.tuteurNom);
  var tPrenom=tuteurEst?respPrenom:person(d.tuteurPrenom);
  if(!tuteurEst&&typeof EUC_DEV608_prenom_==='function')tPrenom=EUC_DEV608_prenom_(tPrenom);
  var tFonction=tuteurEst?respFonction:txt(d.tuteurFonction,200);
  var tTelephone=tuteurEst?respTelephone:txt(d.tuteurTelephone,50);
  var tCourriel=tuteurEst?respCourriel:txt(d.tuteurCourriel,250);

  if(!tNom||!tPrenom||!tFonction||!tTelephone||!tCourriel){
    throw new Error('Nom, prénom, fonction, téléphone et e-mail du tuteur sont obligatoires.');
  }

  /* DEV691 : téléphones du responsable et du tuteur : chiffres seulement (+ indicatif), mêmes règles que « Déclarer mon entreprise ». */
  if(typeof EUC_DEV603_telephone_==='function'){
    var paysTel=estMonaco?'MC':(/^(france|fr|)$/i.test(String(pays||'').trim())?'FR':'AUTRE'),telR=EUC_DEV603_telephone_(respTelephone,paysTel);
    if(!telR.ok)throw new Error('Téléphone du responsable de l’entreprise : '+telR.erreur+' Ce champ n’accepte que des chiffres.');
    respTelephone=telR.format;
    if(tuteurEst)tTelephone=respTelephone;
    else{var telT=EUC_DEV603_telephone_(tTelephone,paysTel);if(!telT.ok)throw new Error('Téléphone du tuteur : '+telT.erreur+' Ce champ n’accepte que des chiffres.');tTelephone=telT.format;}
  }

  /* DEV602 : identités réutilisables (pas d'initiale seule, de « chef », de prénom = nom) et civilité. */
  var respCivilite='',tCivilite='';
  if(typeof EUC_DEV602_verifierPersonne_==='function'){
    respCivilite=EUC_DEV602_verifierPersonne_('Responsable de l’entreprise',d.responsableCivilite,respPrenom,respNom).civilite;
    /* NOM en capitales partout (choix de l'administration) ; le prénom garde sa majuscule. */
    respNom=EUC_DEV602_nomCapitales_(respNom);tNom=EUC_DEV602_nomCapitales_(tNom);
    tCivilite=tuteurEst?respCivilite:EUC_DEV602_verifierPersonne_('Tuteur',d.tuteurCivilite,tPrenom,tNom).civilite;
  }
  /* DEV692 : l'élève ne s'inscrit pas lui-même comme responsable ou tuteur. */
  if(typeof EUC_DEV692_pasLEleve_==='function'){
    var elQr=null;try{var eidQr=Number(EUC_PFMP_ref_(a.Eleve))||0;if(eidQr)elQr=((EUC_ENT_grist('get','/tables/EUC_ELEVES_PFMP/records?filter='+encodeURIComponent(JSON.stringify({id:[eidQr]}))).records||[])[0]||{}).fields||null;}catch(eEl){elQr=null;}
    if(elQr){var idQr={prenom:elQr.Prenom_usage||elQr.Prenom,nom:elQr.Nom};EUC_DEV692_pasLEleve_('Responsable de l’entreprise',respPrenom,respNom,idQr);if(!tuteurEst)EUC_DEV692_pasLEleve_('Tuteur',tPrenom,tNom,idQr);}
  }
  /* DEV756 : fonction « stagiaire » ou courriel de l'élève refusés pour le responsable et le tuteur. */
  if(typeof EUC_DEV756_pasStagiaire_==='function'&&typeof elQr!=='undefined'&&elQr){var elQr756={courriel:elQr.Email_eleve||elQr.Courriel||elQr.Email||'',telephone:elQr.Telephone_eleve||''};EUC_DEV756_pasStagiaire_('Responsable de l’entreprise',{fonction:respFonction,courriel:respCourriel,telephone:respTelephone},elQr756);if(!tuteurEst)EUC_DEV756_pasStagiaire_('Tuteur',{fonction:tFonction,courriel:tCourriel,telephone:tTelephone},elQr756);}

  var numeroEnregistrement=EUC_CONVENTION_numeroEnregistrementV568_(a);
  var now=new Date().toISOString();

  var fields={
    Entreprise_siret:siret,
    Entreprise_nis:nis,
    Entreprise_identifiant_type:estMonaco?'NIS':'SIRET',
    Entreprise_validation_statut:estMonaco?(officielMonaco?'VALIDE':'A_VALIDER'):(nonDiffusible?'A_VERIFIER_NON_DIFFUSIBLE':'VALIDE'),
    Entreprise_raison_sociale:raison,
    Entreprise_enseigne:txt(d.entrepriseEnseigne,250),
    Entreprise_adresse:adresse,
    Entreprise_complement:txt(d.entrepriseComplement,250),
    Entreprise_code_postal:txt(d.entrepriseCodePostal,20),
    Entreprise_commune:commune,
    Entreprise_pays:pays,
    Responsable_nom:respNom,
    Responsable_prenom:respPrenom,
    Responsable_civilite:respCivilite,
    Responsable_fonction:respFonction,
    Responsable_telephone:respTelephone,
    Responsable_courriel:respCourriel,
    Tuteur_est_responsable:tuteurEst,
    Tuteur_nom:tuteurEst?respNom:tNom,
    Tuteur_prenom:tPrenom,
    Tuteur_civilite:tCivilite,
    Tuteur_fonction:tFonction,
    Tuteur_telephone:tTelephone,
    Tuteur_courriel:tCourriel,
    Date_saisie_entreprise:now,
    Numero_enregistrement:numeroEnregistrement,
    Date_enregistrement:a.Date_enregistrement||now,
    Statut:'ENTREPRISE_SAISIE',
    Statut_administratif:'INFORMATIONS_ENREGISTREES',
    Date_derniere_utilisation:now
  };
  if(nonDiffusible)fields.Entreprise_non_diffusible=true;
  /* DEV659 : lieu identique au siège (recopié par l'élève) ignoré. */
  if(typeof EUC_DEV659_lieuRetenu_==='function')lieu=EUC_DEV659_lieuRetenu_(lieu,{adresse:[adresse,txt(d.entrepriseComplement,250)].filter(Boolean).join(', '),commune:commune});
  if(lieu.adresse||lieu.commune){fields.Lieu_stage_adresse=lieu.adresse;fields.Lieu_stage_code_postal=lieu.cp;fields.Lieu_stage_commune=lieu.commune;}
  if((nonDiffusible||lieu.adresse||lieu.commune)&&typeof EUC_DEV649_assurerColonnesAcces_==='function')EUC_DEV649_assurerColonnesAcces_();

  var writeLock=LockService.getScriptLock(),locked=false,refresh=null;
  try{
    locked=writeLock.tryLock(10000);
    if(!locked)throw new Error('Un autre enregistrement est en cours. Patientez quelques secondes puis réessayez.');

    /* Une seconde requête partie d'un autre onglet ou après un clic répété ne
     * doit ni réécrire la convention, ni rejouer les effets annexes. */
    var current=EUC_CONVENTION_lireRepriseV117_(token);
    if(EUC_CONVENTION_estDejaEnregistreeV568_(current))return EUC_CONVENTION_reponseDejaEnregistreeV568_(current);

    refresh=EUC_CONVENTION_debutRafraichissementV511_(current,'saisie-entreprise-qr');
    if(typeof EUC_DEV602_assurerCivilites_==='function')EUC_DEV602_assurerCivilites_(fields);
    EUC_ENT_grist(
      'patch',
      '/tables/'+encodeURIComponent(EUC_CONVENTION_ACCES_TABLE_)+'/records',
      {records:[{id:current.id,fields:fields}]}
    );
    a=Object.assign({},current,fields);
  }finally{
    if(locked){try{writeLock.releaseLock();}catch(lockErr){}}
  }

  if(estMonaco&&!officielMonaco){
    try{
      EUC_V161_enregistrerEntrepriseMonacoSiNouvelle_(d);
    }catch(monacoErr){
      console.log('MONACO_REF_WARNING '+String(monacoErr&&monacoErr.message||monacoErr));
    }
  }

  var notif={};
  try{
    notif=EUC_CONVENTION_apresEnregistrementV143_(a.id,numeroEnregistrement,{acces:a,dejaPersiste:true});
  }catch(err143){
    notif={
      envoye:false,
      erreur:String(err143&&err143.message?err143.message:err143)
    };
  }
  return {
    ok:true,
    alreadySaved:false,
    dejaEnregistre:false,
    reference:a.Reference_convention||'',
    numeroEnregistrement:numeroEnregistrement,
    message:'Informations entreprise enregistrées.',
    notification:notif,
    snapshot:{deferred:true,refreshToken:refresh}
  };
}

/* Compatibilité anciens appels. */
function EUC_CONVENTION_verifierIdentiteV112(code,cle,jour,mois){var rows=EUC_CONVENTION_lireAccesFraisV108_(),m=rows.filter(function(r){return r.Revoked!==true&&String(r.Reference_convention||'').trim()===String(code||'').trim()&&String(r.Token_hash||'').trim()===String(cle||'').trim();});if(m.length!==1)throw new Error('[QR117-ANCIEN] Ancien QR non résolu. Régénérez la convention.');return EUC_CONVENTION_verifierIdentiteV113(m[0].id,jour,mois);}
function EUC_CONVENTION_verifierIdentiteV111(code,token,jour,mois){return EUC_CONVENTION_verifierIdentiteV112(code,EUC_CONVENTION_hash_(String(token||'')),jour,mois);}
function EUC_CONVENTION_verifierIdentiteV110(code,token,sig,jour,mois){return EUC_CONVENTION_verifierIdentiteV111(code,token,jour,mois);}
function EUC_CONVENTION_verifierIdentiteV108(aid,code,eid,token,sig,jour,mois){return aid?EUC_CONVENTION_verifierIdentiteV113(aid,jour,mois):EUC_CONVENTION_verifierIdentiteV111(code,token,jour,mois);}
function EUC_CONVENTION_verifierIdentiteV107(code,token,jour,mois){return EUC_CONVENTION_verifierIdentiteV111(code,token,jour,mois);}
function EUC_CONVENTION_verifierIdentiteV106(code,token,jour,mois){return EUC_CONVENTION_verifierIdentiteV111(code,token,jour,mois);}
