'use strict';
/* DEV748 : un seul ordre de mission par professeur pour plusieurs classes (mêmes dates). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));
const P='M. PROF FICTIF',Q='Mme AUTRE FICTIVE';
const ligne=(id,nom)=>({eleveId:id,eleve:nom,entreprise:'GARAGE '+id,adresse:'1 RUE',transport:''});
const grp=(prof,cid,classe,pid,debut,l)=>({key:prof+'|'+cid+'|'+pid,famille:'BACPRO',professeur:prof,classeId:cid,classe,periodeId:pid,periode:'PFMP n°1',debut,fin:'18/12/2026',lignes:l,lienVisites:'x'});
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV747_MissionsDepots.js'),c);

test('même professeur, mêmes dates : un seul ordre, classes listées, élèves suffixés de leur classe, triés par classe puis nom',()=>{
  const r=J(c.EUC_DEV748_regrouper_([grp(P,2,'1MELEC2',12,'23/11/2026',[ligne(5,'ZOE Test')]),grp(P,1,'1MELEC',11,'23/11/2026',[ligne(2,'BOB Test'),ligne(1,'ALI Test')]),grp(Q,1,'1MELEC',11,'23/11/2026',[ligne(3,'CID Test')])]));
  assert.equal(r.length,2);const p=r[0];assert.equal(p.professeur,P);assert.equal(p.classe,'1MELEC / 1MELEC2');assert.equal(p.periode,'PFMP n°1');assert.equal(p.lienVisites,'');assert.equal(p.regroupe,true);
  assert.deepEqual(p.lignes.map(x=>x.eleve),['ALI Test (1MELEC)','BOB Test (1MELEC)','ZOE Test (1MELEC2)']);
  assert.deepEqual(p.lignes.map(x=>[x.classeId,x.periodeId]),[[1,11],[1,11],[2,12]],'classe et période gardées pour le transport');
  assert.deepEqual(r[1].lignes.map(x=>x.eleve),['CID Test'],'une seule classe : nom sans suffixe');});
test('dates différentes : ordres séparés',()=>{
  assert.equal(c.EUC_DEV748_regrouper_([grp(P,1,'1MELEC',11,'23/11/2026',[ligne(1,'A')]),grp(P,2,'1MELEC2',22,'15/03/2027',[ligne(2,'B')])]).length,2);});
test('cibles limitées aux classes cochées ; aucune classe : toutes',()=>{
  const t=[{classeId:1},{classeId:2},{classeId:3}];assert.deepEqual(J(c.EUC_DEV748_filtrerCibles_(t,[1,'3'])).map(x=>x.classeId),[1,3]);assert.equal(c.EUC_DEV748_filtrerCibles_(t,[]).length,3);
  const tp=[{classeId:1,periode:{libelle:'PFMP n°1'}},{classeId:1,periode:{libelle:'PFMP n°2'}},{classeId:2,periode:{libelle:'PFMP N°1'}}];
  assert.deepEqual(J(c.EUC_DEV748_filtrerCibles_(tp,[1,2],'PFMP n°1')).map(x=>x.classeId),[1,2],'période choisie seulement');});
test('page : choix de la période du regroupement et délai d’attente allongé (chargement de plusieurs classes)',()=>{
  const h=read('apps-script/Ordres_Mission_PFMP_V368.html');
  assert.ok(h.includes('<select id="periode748">')&&h.includes("periodeLibelle:document.getElementById('periode748').value")&&h.includes('Q.regrouper?150000:30000'));
  assert.ok(read('apps-script/EUC_PFMP_DEV370_AdminTools.js').includes('q.classeIds,q.periodeLibelle);'));});

const g={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};
vm.createContext(g);vm.runInContext(read('apps-script/EUC_PFMP_DEV370_AdminTools.js'),g);vm.runInContext(read('apps-script/EUC_DEV747_MissionsDepots.js'),g);
g.EUC_V156_contexteAdmin_=()=>({email:'x@exemple.org'});g.EUC_DEV440_transportMap_=()=>({});g.EUC_DEV440_cacheGroup_=()=>'jeton';g.EUC_SUIVI2_vueEnseignants_=()=>null;g.EUC_SUIVI2_modele_=()=>({});
let demande=null;g.EUC_DEV368_targets=q=>{demande=q;return[{annee:'2026-2027',famille:'BACPRO',classeId:1,classe:'1MELEC',periode:{id:11,libelle:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026'}},{annee:'2026-2027',famille:'BACPRO',classeId:2,classe:'1MELEC2',periode:{id:12,libelle:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026'}},{annee:'2026-2027',famille:'BACPRO',classeId:3,classe:'1CIEL',periode:{id:13,libelle:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026'}}];};
g.EUC_DEV374_missionDetail_=(y,f,cid)=>({lignes:[{eleveId:cid*10,nom:'ELEVE'+cid,prenom:'Test',entreprise:'E'+cid,professeurVisiteur:P,statutCode:'Convention enregistrée',conventionId:cid}]});
test('générateur : classes cochées regroupées par professeur ; sans regroupement : comportement inchangé',()=>{
  const r=J(g.EUC_DEV374_missions({regrouper:true,classeIds:[1,2],classeId:0,periodeId:0}));
  assert.equal(demande.classeId,0);assert.equal(r.groups.length,1);assert.equal(r.groups[0].classe,'1MELEC / 1MELEC2');assert.deepEqual(r.groups[0].lignes.map(x=>x.eleve),['ELEVE1 Test (1MELEC)','ELEVE2 Test (1MELEC2)']);
  const s=J(g.EUC_DEV374_missions({classeId:0}));assert.equal(s.groups.length,3);assert.ok(s.groups.every(x=>!x.regroupe));});
test('page : case « Regrouper », classes à cocher, au moins une classe exigée, transport enregistré sur la classe de l’élève',()=>{
  const h=read('apps-script/Ordres_Mission_PFMP_V368.html');
  assert.ok(h.includes('id="regroup748"')&&h.includes('id="classes748Liste"')&&h.includes("statusEl.textContent='Cochez au moins une classe à regrouper.';return false;"));
  assert.ok(h.includes('if(window.REGROUPER748){let r748=window.REGROUPER748();if(r748===false){busy(load,false);return}if(r748)Object.assign(Q,r748)}'));
  assert.ok(h.includes('classeId:x.classeId||g.classeId,classe:x.classe||g.classe,periodeId:x.periodeId||g.periodeId,periode:x.periode||g.periode'));});
console.log('\n'+n+' tests DEV748 réussis.');
