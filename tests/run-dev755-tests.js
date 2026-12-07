'use strict';
/* DEV755 : « Déclarer une rupture » depuis un dépôt en ligne (Administration des conventions). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
function ctx(extra){const c=Object.assign({console,JSON,Object,String,Number,Date,Array,RegExp,Error,encodeURIComponent,EUC_CONVENTION_ACCES_TABLE_:'ACCES',EUC_IMPORT_exigerAdminTexte_:()=>{}},extra);vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV755_RuptureDepot.js'),c);return c;}
test('dossier issu du dépôt : même numéro, ni révoqué ni supprimé, le plus récent',()=>{
  const c=ctx({});
  assert.equal(c.EUC_DEV755_choisir_([{id:3,fields:{Numero_enregistrement:'PFMP-2026-S9001'}},{id:9,fields:{Numero_enregistrement:'PFMP-2026-S9001',Revoked:true}},{id:5,fields:{Numero_enregistrement:'PFMP-2026-S9001'}},{id:8,fields:{Numero_enregistrement:'PFMP-2026-S9002'}}],'PFMP-2026-S9001'),5);
  assert.equal(c.EUC_DEV755_choisir_([{id:3,fields:{Numero_enregistrement:'X'}}],''),0);});
test('dossier absent : créé sans prévenir l’élève puis retrouvé ; dossier existant : aucune création',()=>{
  const appels=[];let existe=false;
  const c=ctx({EUC_DEV665_ligne_:id=>({id,fields:{Decision:'A_VALIDER'}}),EUC_DEV665_vue_:r=>({id:r.id,eleveId:42,numero:'PFMP-2026-S9001'}),
    EUC_DEV665_valider:q=>{appels.push(q);existe=true;return{ok:true};},
    EUC_ENT_grist:()=>({records:existe?[{id:77,fields:{Numero_enregistrement:'PFMP-2026-S9001'}}]:[]})});
  const r=c.EUC_DEV755_dossierPourRupture({id:12});
  assert.equal(r.id,77);assert.equal(r.cree,true);assert.deepEqual(JSON.parse(JSON.stringify(appels)),[{id:12,sansCourriel:true}]);
  const r2=c.EUC_DEV755_dossierPourRupture({id:12});assert.equal(r2.cree,false);assert.equal(appels.length,1);});
test('refus : dépôt classé sans suite, élève non identifié ; administrateur exigé',()=>{
  const c=ctx({EUC_DEV665_ligne_:id=>({id,fields:{Decision:id===1?'REJETEE':'A_VALIDER'}}),EUC_DEV665_vue_:r=>({id:r.id,eleveId:0,numero:'N'}),EUC_DEV665_valider:()=>{throw new Error('ne doit pas être appelé');},EUC_ENT_grist:()=>({records:[]})});
  assert.throws(()=>c.EUC_DEV755_dossierPourRupture({id:1}),/sans suite/);
  assert.throws(()=>c.EUC_DEV755_dossierPourRupture({id:2}),/non identifié/);
  assert.ok(read('apps-script/EUC_DEV755_RuptureDepot.js').indexOf('EUC_IMPORT_exigerAdminTexte_();')<read('apps-script/EUC_DEV755_RuptureDepot.js').indexOf('EUC_DEV665_ligne_(q.id)'));});
test('page : bouton dans le cadre du dépôt, deux clics sans fenêtre du navigateur, indicateur, délai, erreur, ouverture sur l’interruption',()=>{
  const h=read('apps-script/Admin_Conventions_PFMP.html');
  assert.ok(h.includes('<button id="depRupture" class="danger" type="button"'));
  const f=h.slice(h.indexOf('depRupture.onclick='),h.indexOf('if(C.depot)ouvrirDepot'));
  assert.ok(!f.includes('confirm(')&&f.includes("depRupture.dataset.confirme!=='1'")&&f.includes('depRupture.disabled=true')&&f.includes('<span class="spinner"></span>Création du dossier…'));
  assert.ok(f.includes('300000')&&f.includes('withFailureHandler')&&f.includes('.EUC_DEV755_dossierPourRupture({id:id})')&&f.includes('ouvrirPourInterruption(r.id)'));
  assert.ok(h.includes("document.getElementById('stopDate')")&&h.includes("classList.toggle('hidden',/^(REJETEE|REFUSEE)$/.test(v.decision||''))"));});
console.log('\n'+n+' tests DEV755 réussis.');
