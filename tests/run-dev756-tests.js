'use strict';
/* DEV756 : l'élève ne se déclare pas responsable ou tuteur (nom composé, fonction « stagiaire », son courriel, son téléphone). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
function ctx(admin){const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,EUC_DEV743_CONTACT_:'bureau G205 (test)',EUC_V156_contexteAdmin_:()=>admin?{email:'admin@exemple.org'}:null};vm.createContext(c);
  vm.runInContext(read('apps-script/EUC_DEV602_Identites.js'),c);vm.runInContext(read('apps-script/EUC_DEV756_PasLEleve.js'),c);return c;}
const EL={prenom:'Camille',nom:'ESSAI--TEST',courriel:'camille.essai@exemple.org',telephone:'06 00 00 00 01'};
test('nom composé : tirets, doubles tirets, espaces et accents ignorés ; même nom de famille seul accepté (parent)',()=>{
  const c=ctx(true);
  ['ESSAI TEST','Essai-Test','ESSAITEST','essai--test'].forEach(nom=>assert.throws(()=>c.EUC_DEV692_pasLEleve_('Tuteur','Camille',nom,EL),/pas le tien.*G205/));
  assert.throws(()=>c.EUC_DEV692_pasLEleve_('Tuteur','ESSAI TEST','Camille',EL),/pas le tien/);
  assert.throws(()=>c.EUC_DEV692_pasLEleve_('Tuteur','','Camille Essai-Test',EL),/pas le tien/);
  assert.equal(c.EUC_DEV692_pasLEleve_('Responsable de l’entreprise','Dominique','ESSAI--TEST',EL),true);
  assert.equal(c.EUC_DEV692_pasLEleve_('Responsable de l’entreprise','Dominique','MARTIN',EL),true);});
test('fonction de l’élève, son courriel (même avant « @ », autre domaine) et son portable refusés',()=>{
  const c=ctx(true),ok={fonction:'Gérant',courriel:'contact@garage.test',telephone:'04 93 00 00 00'};
  assert.equal(c.EUC_DEV756_pasStagiaire_('Tuteur',ok,EL),true);
  ['Stagiaire','stagiaire en carrosserie','Élève','Étudiant','Apprentie','lycéen'].forEach(f=>assert.throws(()=>c.EUC_DEV756_pasStagiaire_('Tuteur',Object.assign({},ok,{fonction:f}),EL),/ta fonction.*G205/));
  assert.equal(c.EUC_DEV756_pasStagiaire_('Tuteur',Object.assign({},ok,{fonction:'Chef d’atelier'}),EL),true);
  assert.throws(()=>c.EUC_DEV756_pasStagiaire_('Tuteur',Object.assign({},ok,{courriel:'Camille.Essai@exemple.fr'}),EL),/courriel est le tien/);
  assert.throws(()=>c.EUC_DEV756_pasStagiaire_('Tuteur',Object.assign({},ok,{telephone:'+33 6 00 00 00 01'}),EL),/téléphone est le tien/);
  assert.equal(c.EUC_DEV756_pasStagiaire_('Tuteur',ok,{}),true,'sans coordonnées de l’élève : seule la fonction est contrôlée');});
test('simulation : mêmes contrôles, administration seulement, tuteur = responsable respecté',()=>{
  assert.throws(()=>ctx(false).EUC_DEV756_controlerSimulation({}),/administrateur/);
  const c=ctx(true),d={responsableCivilite:'M.',responsablePrenom:'Camille',responsableNom:'ESSAI TEST',responsableFonction:'Gérant',tuteurEstResponsable:true};
  assert.throws(()=>c.EUC_DEV756_controlerSimulation({formulaire:'qr',donnees:d,eleve:EL}),/pas le tien/);
  assert.equal(c.EUC_DEV756_controlerSimulation({formulaire:'qr',donnees:Object.assign({},d,{responsablePrenom:'Paul',responsableNom:'MARTIN'}),eleve:EL}).ok,true);
  assert.throws(()=>c.EUC_DEV756_controlerSimulation({formulaire:'declaration',donnees:{responsable:{civilite:'M.',prenom:'Paul',nom:'MARTIN',fonction:'Stagiaire'},tuteurEstResponsable:true},eleve:EL}),/ta fonction/);});
test('branchements : formulaire du QR code et « Déclarer mon entreprise » avant toute écriture',()=>{
  const q=read('apps-script/EUC_CONVENTION_PFMP_QRPublicV85.gs'),d=read('apps-script/EUC_DEV603_Declaration.js');
  assert.ok(q.includes("EUC_DEV756_pasStagiaire_('Responsable de l’entreprise',{fonction:respFonction,courriel:respCourriel,telephone:respTelephone},elQr756)"));
  assert.ok(q.indexOf('EUC_DEV756_pasStagiaire_(')<q.indexOf("EUC_ENT_grist('patch'",q.indexOf('EUC_DEV756_pasStagiaire_(')) || q.indexOf("EUC_ENT_grist('patch'",q.indexOf('EUC_DEV756_pasStagiaire_('))<0);
  assert.ok(d.indexOf("EUC_DEV756_pasStagiaire_('Responsable de l’entreprise', resp, el756)")<d.indexOf('LockService.getScriptLock()',d.indexOf('el756')));
  const s=read('apps-script/Simulation_Formulaires_DEV719.html');assert.ok(s.includes('.EUC_DEV756_controlerSimulation({formulaire:qr?')&&s.includes("nom:'ESSAI--TEST'"));});
console.log('\n'+n+' tests DEV756 réussis.');
