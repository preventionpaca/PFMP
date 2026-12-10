'use strict';
/* DEV760 : photo facultative de la convention (dépôt en ligne) et message sur l'assiduité. Données fictives ; Grist, Drive, courriel simulés. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert'),crypto=require('crypto');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));
const JPEG='data:image/jpeg;base64,'+Buffer.concat([Buffer.from([0xFF,0xD8,0xFF,0xE0]),Buffer.alloc(4000,7)]).toString('base64');

function serveur(opts){
  opts=opts||{};
  const db={tables:[],photos:[],depots:opts.depots||[{id:1,Submission_ID:'SECOURS-PFMP-2026-S0007',Annee_scolaire:'2026-2027',Nom_eleve:'FICTIF',Prenom_eleve:'Élève',Nom_commercial:'Garage Fictif',Periode_numero:'PFMP n°1',Classe_match_libelle:'1ZZA',Decision:'A_VALIDER'}],
    appels:[],fichiers:[],dossiers:0,corbeille:[]};let next=1;const props=Object.assign({},opts.props||{});
  const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math,encodeURIComponent,
    Utilities:{formatDate:()=> '2026-12-10 09:30',base64Decode:s=>Array.from(Buffer.from(s,'base64')).map(b=>b>127?b-256:b),base64Encode:b=>Buffer.from(b.map(x=>x&255)).toString('base64'),
      newBlob:(o,t,nom)=>({octets:o,type:t,nom})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v;}})},
    LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})},
    DriveApp:{createFolder:()=>{db.dossiers++;return{getId:()=>'dossier-1',isTrashed:()=>false,createFile:b=>{const id='f'+(db.fichiers.length+1);db.fichiers.push({id,nom:b.nom,type:b.type});return{getId:()=>id};}};},
      getFolderById:()=>({isTrashed:()=>false,createFile:b=>{const id='f'+(db.fichiers.length+1);db.fichiers.push({id,nom:b.nom,type:b.type});return{getId:()=>id};}}),
      getFileById:id=>({setTrashed:v=>{if(v)db.corbeille.push(id);},getBlob:()=>({getBytes:()=>[-1,-40,-1,0]})})},
    EUC_V160_TABLE_:'EUC_MIGRATION_JOTFORM_PFMP',
    EUC_DEV598_sig_:t=>crypto.createHmac('sha256','secret-fictif').update(String(t)).digest('hex').slice(0,32),
    EUC_DEV598_egal_:(a,b)=>String(a)===String(b),
    EUC_ADMIN_WORKFLOW_ctxV144_:()=>{if(opts.pasAdmin)throw new Error('Accès administrateur requis.');return{email:'bureau@exemple.org'};},
    EUC_ENT_grist:(m,u,b)=>{db.appels.push([m,u]);const filtre=(/filter=([^&]+)/.exec(u)||[])[1],f=filtre?JSON.parse(decodeURIComponent(filtre)):null;
      const garde=(rows)=>rows.filter(r=>!f||Object.keys(f).every(k=>f[k].indexOf(r[k])>=0)).map(r=>({id:r.id,fields:Object.assign({},r)}));
      if(m==='get'&&u==='/tables')return{tables:db.tables.map(id=>({id}))};
      if(m==='post'&&u==='/tables'){db.tables.push(b.tables[0].id);return{};}
      if(m==='get'&&/\/columns$/.test(u))return{columns:[]};
      if(/EUC_MIGRATION_JOTFORM_PFMP\/records/.test(u)&&m==='get')return{records:garde(db.depots)};
      if(/EUC_CONVENTION_PHOTOS\/records/.test(u)){
        if(m==='get')return{records:garde(db.photos)};
        if(m==='post'){b.records.forEach(r=>db.photos.push(Object.assign({id:next++},r.fields)));return{};}
        if(m==='patch'){b.records.forEach(r=>Object.assign(db.photos.filter(x=>x.id===r.id)[0],r.fields));return{};}}
      return{};}};
  vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV640_Liens.js'),c);vm.runInContext(read('apps-script/EUC_DEV760_PhotoConvention.js'),c);c.db=db;c.props=props;return c;}

test('lien signé : aller-retour, numéro modifié refusé, lien expiré refusé, numéro hors dépôt en ligne sans lien',()=>{
  const c=serveur(),j=c.EUC_DEV760_jeton_('PFMP-2026-S0007');
  assert.equal(c.EUC_DEV760_lireJeton_(j),'PFMP-2026-S0007');
  assert.throws(()=>c.EUC_DEV760_lireJeton_(j.replace('S0007','S0008')),/Lien invalide/);
  const vieux=c.EUC_DEV760_jeton_('PFMP-2026-S0007',Date.now()-1000);assert.throws(()=>c.EUC_DEV760_lireJeton_(vieux),/expiré/);
  assert.equal(c.EUC_DEV760_jeton_('PFMP-2026-000123'),'');assert.equal(c.EUC_DEV760_jeton_('ESSAI-20261210'),'');});
test('adresse : enveloppe enregistrer-pfmp, page « pfmp » avec k=photo (seule page transmise par l’enveloppe)',()=>{
  const c=serveur(),l=c.EUC_DEV760_lien_('PFMP-2026-S0007');
  assert.ok(l.indexOf(c.EUC_LIEN_('enregistrer')+'?page=pfmp&k=photo&token=PFMP-2026-S0007.')===0,l);
  const src=read('apps-script/EUC_DEV760_PhotoConvention.js');assert.ok(!/https?:\/\//.test(src),'aucune adresse en dur');});
test('image : JPEG seulement, ni vide ni trop lourde',()=>{
  const c=serveur();assert.ok(c.EUC_DEV760_decoderImage_(JPEG).length>2000);
  assert.throws(()=>c.EUC_DEV760_decoderImage_('data:image/png;base64,AAAA'),/illisible/);
  assert.throws(()=>c.EUC_DEV760_decoderImage_('data:image/jpeg;base64,'+Buffer.alloc(10).toString('base64')),/trop petite/);
  assert.throws(()=>c.EUC_DEV760_decoderImage_('data:image/jpeg;base64,'+Buffer.alloc(5000,1).toString('base64')),/illisible/);
  assert.throws(()=>c.EUC_DEV760_decoderImage_('data:image/jpeg;base64,'+'A'.repeat(3*1024*1024)),/trop lourde/);});
test('envoi : dossier Drive privé créé une fois, table créée au premier envoi, seconde photo remplace la première (ancienne à la corbeille)',()=>{
  const c=serveur(),j=c.EUC_DEV760_jeton_('PFMP-2026-S0007');
  assert.equal(c.EUC_DEV760_etat({jeton:j}).photoLe,'');assert.equal(c.db.tables.length,0,'lecture sans création');
  const r=J(c.EUC_DEV760_envoyer({jeton:j,image:JPEG,depuis:'ordinateur'}));
  assert.equal(r.ok,true);assert.equal(r.remplacee,false);assert.deepEqual(c.db.tables,['EUC_CONVENTION_PHOTOS']);assert.equal(c.db.dossiers,1);
  assert.equal(c.db.fichiers[0].nom,'PFMP-2026-S0007.jpg');assert.equal(c.db.fichiers[0].type,'image/jpeg');
  assert.equal(c.db.photos[0].Envoyee_depuis,'ordinateur');assert.equal(c.db.photos[0].Annee_scolaire,'2026-2027');
  const r2=J(c.EUC_DEV760_envoyer({jeton:j,image:JPEG}));assert.equal(r2.remplacee,true);assert.equal(c.db.photos.length,1);assert.equal(c.db.photos[0].Fichier_id,'f2');
  assert.deepEqual(c.db.corbeille,['f1']);assert.equal(c.db.dossiers,1,'dossier réutilisé');
  assert.equal(c.EUC_DEV760_etat({jeton:j}).photoLe,'2026-12-10 09:30');});
test('envoi refusé : dépôt classé sans suite, lien invalide, dépôt introuvable',()=>{
  const c=serveur({depots:[{id:1,Submission_ID:'SECOURS-PFMP-2026-S0007',Decision:'REJETEE'}]});
  assert.throws(()=>c.EUC_DEV760_envoyer({jeton:c.EUC_DEV760_jeton_('PFMP-2026-S0007'),image:JPEG}),/clos/);
  assert.throws(()=>c.EUC_DEV760_envoyer({jeton:'x',image:JPEG}),/Lien invalide/);
  assert.throws(()=>c.EUC_DEV760_envoyer({jeton:c.EUC_DEV760_jeton_('PFMP-2026-S0099'),image:JPEG}),/introuvable/);
  assert.equal(c.db.fichiers.length,0);});
test('page de l’élève : prénom, entreprise, période et message seulement (pas de nom, ni de contacts)',()=>{
  const c=serveur(),i=J(c.EUC_DEV760_infos({jeton:c.EUC_DEV760_jeton_('PFMP-2026-S0007')}));
  assert.deepEqual(Object.keys(i).sort(),['entreprise','lien','message','numero','periode','photoLe','prenom']);
  assert.equal(i.prenom,'Élève');assert.equal(i.entreprise,'Garage Fictif');assert.ok(/jury national et le certificateur/.test(i.message));});
test('message sur l’assiduité : texte par défaut, remplacé par la propriété EUC_DEV760_MESSAGE',()=>{
  assert.ok(/chaque jour de stage compte/.test(serveur().EUC_DEV760_message_()));
  assert.equal(serveur({props:{EUC_DEV760_MESSAGE:'Texte du bureau.'}}).EUC_DEV760_message_(),'Texte du bureau.');});
test('accusé de dépôt : lien et message ajoutés avant </body> et au texte ; rien sans lien',()=>{
  const c=serveur(),r=c.EUC_DEV760_ajouterAuCourriel_('Bonjour','<html><body><p>x</p></body></html>','https://exemple.invalid/?a=1&b=2');
  assert.ok(/Bonjour\n\nPhoto de ta convention/.test(r.texte));assert.ok(/<\/div><\/body><\/html>$/.test(r.html));assert.ok(r.html.indexOf('a=1&amp;b=2')>0);
  assert.deepEqual(J(c.EUC_DEV760_ajouterAuCourriel_('T','<p>h</p>','')),{texte:'T',html:'<p>h</p>'});});
test('administration : photo réservée à l’administration ; liste des dépôts (sans photo d’abord), hors classés, essais et autres années',()=>{
  assert.throws(()=>serveur({pasAdmin:true}).EUC_DEV760_photoAdmin({numero:'PFMP-2026-S0007'}),/administrateur/);
  assert.throws(()=>serveur({pasAdmin:true}).EUC_DEV760_liste({}),/administrateur/);
  const c=serveur();assert.equal(c.EUC_DEV760_photoAdmin({numero:'PFMP-2026-S0007'}).photo,false);
  c.EUC_DEV760_envoyer({jeton:c.EUC_DEV760_jeton_('PFMP-2026-S0007'),image:JPEG});
  const p=c.EUC_DEV760_photoAdmin({numero:'PFMP-2026-S0007'});assert.equal(p.photo,true);assert.ok(/^data:image\/jpeg;base64,/.test(p.image));
  const l=J(c.EUC_DEV760_listeCalcul_([
    {Submission_ID:'SECOURS-PFMP-2026-S0007',Annee_scolaire:'2026-2027',Classe_match_libelle:'1ZZA',Nom_eleve:'B',Prenom_eleve:'b'},
    {Submission_ID:'SECOURS-PFMP-2026-S0008',Annee_scolaire:'2026-2027',Classe_match_libelle:'1ZZB',Nom_eleve:'A',Prenom_eleve:'a'},
    {Submission_ID:'SECOURS-PFMP-2026-S0009',Annee_scolaire:'2026-2027',Decision:'REJETEE'},
    {Submission_ID:'ESSAI-20261210-1',Annee_scolaire:'2026-2027'},{Submission_ID:'JF-123',Annee_scolaire:'2026-2027'},
    {Submission_ID:'SECOURS-PFMP-2025-S0001',Annee_scolaire:'2025-2026'}],[{Numero:'PFMP-2026-S0007',Recue_le:'2026-12-09 10:00'}],'2026-2027'));
  assert.deepEqual(l.map(x=>x.numero),['PFMP-2026-S0008','PFMP-2026-S0007']);assert.equal(l[1].photoLe,'2026-12-09 10:00');
  assert.equal(J(c.EUC_DEV760_liste({annee:'2026-2027'})).sansPhoto,0);});
test('routes : page photo par l’enveloppe (page=pfmp&k=photo&token) et en direct ; la page QR « pfmp » reste inchangée sans k=photo',()=>{
  const c={console,String,EUC_DEV760_afficher:()=> 'PHOTO',EUC_DEV603_afficher:()=> 'FORM'};vm.createContext(c);vm.runInContext(read('apps-script/EUC_PFMP_DEV481_AdminRoutes.js'),c);
  assert.equal(c.EUC_DEV481_routeAccueil_({parameter:{page:'pfmp',k:'photo',token:'PFMP-2026-S0007.1.x'}}),'PHOTO');
  assert.equal(c.EUC_DEV481_routeAccueil_({parameter:{page:'photo-convention',token:'x'}}),'PHOTO');
  assert.equal(c.EUC_DEV481_routeAccueil_({parameter:{page:'pfmp',rid:'12'}}),null);
  assert.equal(c.EUC_DEV481_routeAccueil_({parameter:{page:'pfmp',k:'abc',token:'t'}}),null);});
test('dépôt et pages : lien photo renvoyé et mis dans l’accusé ; photo facultative ; message affiché avant l’envoi ; boutons protégés',()=>{
  const d=read('apps-script/EUC_DEV603_Declaration.js'),m=read('apps-script/EUC_DEV649_LieuStageRecap.js'),f=read('apps-script/Declaration_Entreprise_DEV603.html'),o=read('apps-script/Photo_Convention_Outils_DEV760.html'),a=read('apps-script/Admin_Conventions_PFMP.html');
  assert.ok(/photoJeton: photoJeton, photoLien: photoLien/.test(d));assert.ok(/photoLien: photoLien \}\);/.test(d));
  assert.ok(/if \(detail\.photoLien && typeof EUC_DEV760_ajouterAuCourriel_ === 'function'\) r = EUC_DEV760_ajouterAuCourriel_\(r\.texte, r\.html, detail\.photoLien\)/.test(m));assert.ok(/subject: sujet, body: rEquipe\.texte, htmlBody: rEquipe\.html/.test(m),'pas de lien photo pour l’équipe');
  assert.ok(/id="assid760"[^>]*><\?= typeof EUC_DEV760_message_/.test(f),'message avant « Envoyer ma déclaration »');
  assert.ok(f.indexOf('id="assid760"')<f.indexOf('id="b4"'));assert.ok(/EUC760_zone\(\$\('recu'\)/.test(f));
  assert.ok(!/required/.test(o),'photo jamais obligatoire');assert.ok(/Ce n’est pas obligatoire/.test(o));
  assert.ok(/b\.disabled=true;b\.innerHTML='<span class="spin"><\/span>Envoi de la photo…'/.test(o));assert.ok(/function libre\(\)\{b\.disabled=!DONNEE;b\.textContent=LIB;\}/.test(o));
  assert.ok(/appel\('EUC_DEV760_envoyer'[\s\S]*?function\(r\)\{f\.disabled=false[\s\S]*?libre\(\);\},\s*function\(e\)\{f\.disabled=false;libre\(\)/.test(o),'retour en succès et en erreur');
  assert.ok(/Le serveur ne répond pas/.test(o)&&/,ms\|\|90000\)/.test(o),'délai maximal');
  assert.ok(/phLister\.disabled=true;phLister\.classList\.add\('busy'\);phLister\.innerHTML='<span class="spinner"><\/span>Chargement…'/.test(a));
  assert.ok(/const fin=function\(\)\{fini=true;clearTimeout\(tm\);phLister\.disabled=false/.test(a)&&/120000\);\s*google\.script\.run\.withSuccessHandler\(function\(r\)\{if\(fini\)return;fin\(\);PH=/.test(a));
  assert.ok(/EUC_DEV760_photoAdmin\(\{numero:num\}\)/.test(a));});
test('verrou d’accès : fonctions de l’élève ouvertes sans compte (lien signé), fonctions du bureau jamais publiques',()=>{
  const g=require('../scripts/generate-acces-liste.js'),r=g.calculer(path.join(__dirname,'..','apps-script'));
  ['EUC_DEV760_infos','EUC_DEV760_envoyer','EUC_DEV760_etat'].forEach(f=>assert.ok(r.publiques.includes(f),f));
  ['EUC_DEV760_photoAdmin','EUC_DEV760_liste'].forEach(f=>assert.ok(!r.publiques.includes(f),f));});
console.log(n+' tests DEV760 réussis');
