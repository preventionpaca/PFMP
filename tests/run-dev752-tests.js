'use strict';
/* DEV752 : « Créer le dossier de convention » pour un dépôt déjà dans le suivi, avec ou sans courriel à l'élève. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
test('après validation : numéro gardé sur la convention ; courriel seulement sans « sans prévenir l’élève »',()=>{
  const mails=[],patches=[];const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,
    EUC_V160_TABLE_:'TAMPON',EUC_CONVENTION_ACCES_TABLE_:'ACCES',MailApp:{sendEmail:m=>mails.push(m)},EUC_CONVENTION_numeroEnregistrementV568_:()=>'X',
    EUC_ENT_grist:(m,u,b)=>{if(m==='patch'){patches.push(b);return{};}if(/TAMPON/.test(u))return{records:[{id:5,fields:{Submission_ID:'SECOURS-PFMP-2026-S9001',Email_eleve:'eleve.fictif@exemple.org',Prenom_eleve:'Test',Periode_numero:'PFMP n°1'}}]};return{records:[{id:7,fields:{Numero_enregistrement:''}}]};}};
  vm.createContext(c);const s=read('apps-script/EUC_DEV603_Declaration.js');vm.runInContext(s.slice(s.indexOf('function EUC_DEV603_t_'),s.indexOf('\n',s.indexOf('function EUC_DEV603_t_')))+'\n'+s.slice(s.indexOf('function EUC_DEV603_apresValidation_'),s.indexOf('function EUC_DEV603_afficher')),c);
  assert.equal(c.EUC_DEV603_apresValidation_([{rowId:5,accessId:7}],{sansCourriel:true}),0);assert.equal(mails.length,0);assert.equal(patches[0].records[0].fields.Numero_enregistrement,'PFMP-2026-S9001');
  assert.equal(c.EUC_DEV603_apresValidation_([{rowId:5,accessId:7}]),1);assert.equal(mails.length,1,'comportement habituel inchangé');});
test('serveur : l’option traverse la validation jusqu’à l’import',()=>{
  assert.ok(read('apps-script/EUC_DEV665_DemandesAide.js').includes('EUC_DEV466_importSelection(q.sansCourriel === true ? { ids: [v.id], manualSelection: true, sansCourriel: true } : { ids: [v.id], manualSelection: true })'));
  assert.ok(read('apps-script/EUC_PFMP_DEV466_JotFormReliable.js').includes("EUC_DEV603_apresValidation_(items,{sansCourriel:!!(payload&&payload.sansCourriel===true)})"));});
test('page : bouton pour un dépôt prêt déjà dans le suivi (jamais à traiter ni doublon), case cochée par défaut, confirmation dans la page (deux clics), indicateur, délai, erreur',()=>{
  const h=read('apps-script/Soumissions_A_Traiter_DEV665.html');
  assert.ok(h.includes("(!x.aTraiter&&x.pret&&!x.doublonDe?bouton('dossier',x.id,'Créer le dossier de convention','leger')+'<label class=\"note\" style=\"margin-left:6px\"><input type=\"checkbox\" id=\"sc'+x.id+'\" checked> sans prévenir l’élève</label>':'')"));
  const f=h.slice(h.indexOf("if(a==='dossier')"),h.indexOf("if(a==='valider')"));
  assert.ok(!f.includes('confirm(')&&f.includes("b.dataset.confirme!=='1'")&&f.includes('setTimeout(')&&f.includes("occupe(b,true,'Création du dossier…')")&&f.includes("appel('EUC_DEV665_valider',{id:id,sansCourriel:sans},300000,")&&f.includes("function(e){occupe(b,false);msg(id,(e&&e.message)||'Création impossible.','erreur');}"));});
console.log('\n'+n+' tests DEV752 réussis.');
