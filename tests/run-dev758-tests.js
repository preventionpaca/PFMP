'use strict';
/* DEV758 : ordre de mission d'un élève retenu sans entreprise, copie à l'expéditeur du tableau de suivi. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));
const PROF='M. PROF FICTIF';
const fiche=e=>({entreprise:e,adresse:'1 RUE DES ESSAIS, 06800 CAGNES',lieu:'',contact:{nom:'Paul TEST',tel:'04 00 00 00 00',mail:'p@exemple.org'},tuteur:{nom:'Léa TEST',tel:'06 00 00 00 00',mail:'l@exemple.org'}});
const vue={fiches:[fiche('GARAGE FICTIF'),fiche('')],classes:[{id:3,nom:'1ZZA',eleves:[[901,'ALPHA Test'],[902,'BETA Test'],[903,'GAMMA Test']],
  periodes:[{id:11,libelle:'PFMP n°1',lignes:{'901':['AVEC',0,'',PROF],'902':['SANS',0,'',PROF],'903':['AVEC',1,'',PROF]}}]}]};
const g={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};
vm.createContext(g);
['apps-script/EUC_PFMP_DEV370_AdminTools.js','apps-script/EUC_DEV747_MissionsDepots.js','apps-script/EUC_DEV758_MissionsCompletes.js'].forEach(f=>vm.runInContext(read(f),g));
const ancien=()=>({lignes:[{eleveId:901,nom:'ALPHA',prenom:'Test',entreprise:'',professeurVisiteur:PROF,statutCode:'Convention enregistrée',conventionId:7},
  {eleveId:902,nom:'BETA',prenom:'Test',entreprise:'',professeurVisiteur:PROF,statutCode:'Convention enregistrée',conventionId:8},
  {eleveId:903,nom:'GAMMA',prenom:'Test',entreprise:'',professeurVisiteur:PROF,statutCode:'Convention enregistrée',conventionId:9}]});

test('ligne éligible sans entreprise : complétée par la fiche du suivi ; statut sans convention ou fiche vide : inchangée',()=>{
  const l=J(g.EUC_DEV758_completerLignes_(ancien().lignes,vue,3,11,'PFMP n°1'));
  assert.equal(l[0].entreprise,'GARAGE FICTIF');assert.equal(l[0].adresseEntreprise,'1 RUE DES ESSAIS, 06800 CAGNES');
  assert.equal(l[0].responsableEntreprise,'Paul TEST');assert.equal(l[0].tuteur,'Léa TEST');assert.equal(l[0].nom,'ALPHA','nom de l’élève conservé');
  assert.equal(l[1].entreprise,'');assert.equal(l[2].entreprise,'');});
test('ligne qui a déjà une entreprise : jamais modifiée ; période retrouvée par libellé ; suivi absent : rien',()=>{
  const x=Object.assign(ancien().lignes[0],{entreprise:'AUTRE FICTIVE'});
  assert.equal(g.EUC_DEV758_completerLignes_([x],vue,3,11,'')[0],x);
  assert.equal(g.EUC_DEV758_completerLignes_(ancien().lignes,vue,3,99,'PFMP N°1')[0].entreprise,'GARAGE FICTIF');
  assert.equal(g.EUC_DEV758_completerLignes_(ancien().lignes,null,3,11,'')[0].entreprise,'');});
test('générateur d’ordres de mission : l’élève apparaît avec son entreprise et son adresse',()=>{
  g.EUC_V156_contexteAdmin_=()=>({email:'x@exemple.org'});g.EUC_DEV440_transportMap_=()=>({});
  g.EUC_DEV368_targets=()=>[{annee:'2026-2027',famille:'BACPRO',classeId:3,classe:'1ZZA',periode:{id:11,libelle:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026'}}];
  g.EUC_DEV374_missionDetail_=ancien;g.EUC_DEV440_cacheGroup_=()=>'jeton';g.EUC_SUIVI2_modele_=()=>({});g.EUC_SUIVI2_vueEnseignants_=()=>vue;
  const p=J(g.EUC_DEV374_missions({})).groups.filter(x=>x.professeur===PROF)[0];
  const a=p.lignes.filter(x=>x.eleve==='ALPHA Test')[0];
  assert.equal(a.entreprise,'GARAGE FICTIF');assert.equal(a.adresse,'1 RUE DES ESSAIS, 06800 CAGNES');assert.match(a.contactTuteur,/Léa TEST/);
  assert.equal(p.lignes.length,3,'aucune ligne en double');
  g.EUC_SUIVI2_vueEnseignants_=()=>{throw new Error('panne');};
  assert.equal(J(g.EUC_DEV374_missions({})).groups[0].lignes.length,3,'suivi illisible : ancien comportement');});
test('« Mes visites » applique le même complément',()=>{
  const s=read('apps-script/EUC_DEV652_MesVisites.js');
  assert.match(s,/EUC_DEV758_completerLignes_\(d\.lignes, vue652, j\.classeId, j\.periodeId/);});
test('copie à l’expéditeur : ajoutée une seule fois, jamais si déjà destinataire ni adresse invalide',()=>{
  const f=(t,c,m)=>J(g.EUC_DEV758_copieExpediteur_(t,c,m));
  assert.deepEqual(f(['a@exemple.org'],['dir@exemple.org'],'PP@Exemple.org'),['dir@exemple.org','pp@exemple.org']);
  assert.deepEqual(f(['pp@exemple.org'],[],'PP@exemple.org'),[]);
  assert.deepEqual(f([],['pp@exemple.org'],'pp@exemple.org'),['pp@exemple.org']);
  assert.deepEqual(f([],['x@exemple.org'],''),['x@exemple.org']);assert.deepEqual(f([],[],'pas-une-adresse'),[]);});
test('envoi du tableau : expéditeur en copie (administration et professeur principal), message prédéfini montré avant l’envoi',()=>{
  const pp=read('apps-script/EUC_DEV678_PpTableau.js'),adm=read('apps-script/EUC_SUIVI_PFMP_EnvoisV157.gs'),h=read('apps-script/Suivi_Enseignants_DEV576.html');
  assert.match(pp,/EUC_DEV758_copieExpediteur_\(EUC_V157_profMails_\(d\), EUC_V158_ccMails_\(d\), a\.access && a\.access\.Professeur_email\)/);
  assert.match(pp,/message: EUC_DEV678_messagePj_\(p\.message\)/);
  assert.match(adm,/cc=EUC_DEV758_copieExpediteur_\(to,cc,ctx\.email\)/);
  assert.equal((h.match(/'\\n\\nMessage :\\n'\+String\(r\.message\)/g)||[]).length,2);});
console.log(n+' tests DEV758 réussis');
