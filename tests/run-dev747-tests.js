'use strict';
/* DEV747 : ordres de mission et « Mes visites » complétés par le tableau de suivi (conventions du formulaire en ligne). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));
const PROF='M. PROF FICTIF',AUTRE='Mme AUTRE FICTIVE';
const fiche=(e,extra)=>Object.assign({entreprise:e,adresse:'1 RUE DES ESSAIS, 06000 NICE',lieu:'',contact:{nom:'Paul TEST',tel:'04 00 00 00 00',mail:'p@exemple.org'},tuteur:{nom:'Léa TEST',tel:'06 00 00 00 00',mail:'l@exemple.org'}},extra||{});
const vue={fiches:[fiche('GARAGE FICTIF'),fiche('ATELIER FICTIF',{lieu:'5 AVENUE DU LIEU, 06200 NICE'}),fiche('JOTFORM FICTIF'),fiche('')],classes:[{id:3,nom:'1ZZA',eleves:[[901,'ALPHA Test'],[902,'BETA Test'],[903,'GAMMA Test'],[904,'DELTA Test'],[905,'EPSILON Test'],[906,'ZETA Test'],[907,'ETA Test']],
  periodes:[{id:11,libelle:'PFMP n°1',lignes:{'901':['AVEC',0,'',PROF],'902':['AVEC',1,'',PROF],'903':['AVEC',2,'',PROF],'904':['SANS',-1,'',PROF],'905':['INTERROMPUE',0,'',PROF],'906':['AVEC',0,'',''],'907':['AVEC',3,'',AUTRE]}}]}]};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};
vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV747_MissionsDepots.js'),c);

test('manquants : convention avec entreprise et professeur visiteur, absente de l’ancien détail ; jamais sans convention, interrompue, sans professeur, sans entreprise, ni déjà présente',()=>{
  const m=J(c.EUC_DEV747_manquants_(vue,3,11,'PFMP n°1',{903:true}));
  assert.deepEqual(m.map(x=>[x.ligne.eleveId,x.professeur]),[[901,PROF],[902,PROF]]);
  assert.equal(m[1].ligne.lieuStage,'5 AVENUE DU LIEU, 06200 NICE');assert.equal(m[0].ligne.responsableEntreprise,'Paul TEST');assert.equal(m[0].ligne.tuteur,'Léa TEST');});
test('période retrouvée par son libellé si l’identifiant diffère ; classe inconnue : rien',()=>{
  assert.equal(c.EUC_DEV747_manquants_(vue,3,99,'PFMP N°1',{}).length,3);assert.equal(c.EUC_DEV747_manquants_(vue,4,11,'PFMP n°1',{}).length,0);assert.equal(c.EUC_DEV747_manquants_(null,3,11,'',{}).length,0);});

/* ---------- générateur complet (dépendances simulées) ---------- */
const g={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};
vm.createContext(g);vm.runInContext(read('apps-script/EUC_PFMP_DEV370_AdminTools.js'),g);vm.runInContext(read('apps-script/EUC_DEV747_MissionsDepots.js'),g);
g.EUC_V156_contexteAdmin_=()=>({email:'x@exemple.org'});g.EUC_DEV440_transportMap_=()=>({'2026-2027|3|11|901':{mode:'Tram'}});
g.EUC_DEV368_targets=()=>[{annee:'2026-2027',famille:'BACPRO',classeId:3,classe:'1ZZA',periode:{id:11,libelle:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026'}}];
/* Cas réel (1MELEC2) : l'ancien détail liste aussi les élèves du formulaire en ligne, mais « sans convention » (non éligibles). */
g.EUC_DEV374_missionDetail_=()=>({lignes:[{eleveId:903,nom:'GAMMA',prenom:'Test',entreprise:'JOTFORM FICTIF',professeurVisiteur:PROF,statutCode:'Convention enregistrée',conventionId:5,adresseEntreprise:'2 RUE JOTFORM'},
  {eleveId:901,nom:'ALPHA',prenom:'Test',professeurVisiteur:PROF,statutCode:'Sans convention'},{eleveId:902,nom:'BETA',prenom:'Test',professeurVisiteur:'',statutCode:'Sans convention'}]});
g.EUC_DEV440_cacheGroup_=()=>'jeton';g.EUC_SUIVI2_modele_=()=>({});g.EUC_SUIVI2_vueEnseignants_=()=>vue;
test('générateur : le professeur retrouve tous ses élèves (ancien détail + formulaire en ligne), dans l’ordre alphabétique, transport repris',()=>{
  const r=J(g.EUC_DEV374_missions({}));const p=r.groups.filter(x=>x.professeur===PROF)[0];
  assert.deepEqual(p.lignes.map(x=>x.eleve),['ALPHA Test','BETA Test','GAMMA Test']);
  assert.equal(p.lignes[0].transport,'Tram');assert.match(p.lignes[1].adresse,/^⚠ LIEU DU STAGE : 5 AVENUE DU LIEU/);
  assert.equal(p.lignes.filter(x=>x.eleve==='GAMMA Test')[0].entreprise,'JOTFORM FICTIF','ligne de l’ancien détail inchangée');
  assert.deepEqual(r.groups.filter(x=>x.professeur===AUTRE),[],'sans entreprise : pas d’ordre de mission');});
test('générateur : suivi illisible → ancien comportement, jamais d’erreur',()=>{
  g.EUC_SUIVI2_vueEnseignants_=()=>{throw new Error('panne');};
  const r=J(g.EUC_DEV374_missions({}));assert.deepEqual(r.groups[0].lignes.map(x=>x.eleve),['GAMMA Test']);g.EUC_SUIVI2_vueEnseignants_=()=>vue;});
test('« Mes visites » du professeur : même complément, filtré sur ce professeur',()=>{
  const s=read('apps-script/EUC_DEV652_MesVisites.js');
  assert.ok(s.includes('EUC_DEV747_manquants_(vue, j.classeId, j.periodeId, EUC_DEV652_t_(dp.libelle || dp.nom), presents)')&&s.includes('if (m.professeur !== j.prof) return;'));});
console.log('\n'+n+' tests DEV747 réussis.');
