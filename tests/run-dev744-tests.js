'use strict';
/* DEV744 : signature de la convention par le proviseur (tableau de suivi). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const props={};let admin={email:'secretariat.fictif@exemple.org'};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error};
c.PropertiesService={getScriptProperties:()=>({getProperties:()=>Object.assign({},props),getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v;},deleteProperty:k=>{delete props[k];}})};
c.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})};
c.Utilities={formatDate:()=>'2026-12-01'};c.EUC_V156_contexteAdmin_=()=>admin;
vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV744_SignatureProviseur.js'),c);
const vue=()=>({fiches:[{entreprise:'GARAGE FICTIF',numero:'PFMP-2026-S9001'},{entreprise:'AUTRE FICTIVE',numero:'PFMP-2026-S9002'}],classes:[
  {id:3,ce:false,periodes:[{id:11,lignes:{'901':['AVEC',0],'902':['SANS',-1],'903':['APPRENTI',-1],'904':['AVEC',1],'905':['PDIF_ENTREPRISE',1]}}]},
  {id:4,ce:true,periodes:[{id:11,lignes:{'906':['CONTRAT',0]}}]}]});

test('sans coche : toute convention avec entreprise est « en attente » ; sans convention, apprenti, contrat : sans objet',()=>{
  const v=c.EUC_DEV744_appliquer_(vue(),{}),l=v.classes[0].periodes[0].lignes;
  assert.equal(l['901'][7],'');assert.equal(l['904'][7],'');assert.equal(l['905'][7],'');
  assert.equal(l['902'][7],0);assert.equal(l['903'][7],0);assert.equal(v.classes[1].periodes[0].lignes['906'][7],0);});
test('administration : cocher enregistre la date pour ce numéro, décocher remet en attente',()=>{
  const r=c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,numero:'PFMP-2026-S9001',signee:true});
  assert.equal(r.signee,true);assert.equal(r.le,'2026-12-01');
  assert.deepEqual(JSON.parse(props.EUC_DEV744_SIG_3_11)['901'],['PFMP-2026-S9001','2026-12-01','secretariat.fictif']);
  assert.equal(c.EUC_DEV744_appliquer_(vue(),props).classes[0].periodes[0].lignes['901'][7],'2026-12-01');
  c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,numero:'PFMP-2026-S9001',signee:false});
  assert.equal(props.EUC_DEV744_SIG_3_11,undefined);assert.equal(c.EUC_DEV744_appliquer_(vue(),props).classes[0].periodes[0].lignes['901'][7],'');});
test('nouvelle convention (autre numéro après rupture) : repasse en attente',()=>{
  c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,numero:'PFMP-2026-S0001',signee:true});
  assert.equal(c.EUC_DEV744_appliquer_(vue(),props).classes[0].periodes[0].lignes['901'][7],'');
  c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,numero:'',signee:false});});
test('refus : hors administration, ligne invalide ; propriétés illisibles : en attente, jamais d’erreur d’affichage',()=>{
  admin=null;assert.throws(()=>c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,signee:true}),/administrateur/);admin={email:'x@exemple.org'};
  assert.throws(()=>c.EUC_DEV744_signer({classeId:3,periodeId:0,eleveId:901,signee:true}),/Ligne invalide/);
  assert.equal(c.EUC_DEV744_appliquer_(vue(),{EUC_DEV744_SIG_3_11:'{abîmé'}).classes[0].periodes[0].lignes['901'][7],'');});
test('page : appliqué à chaque affichage pour tous (professeurs compris), le compte qui coche n’est jamais envoyé',()=>{
  const s=read('apps-script/EUC_SUIVI2_Enseignants.js'),i=s.indexOf('EUC_DEV744_appliquer_(vue, EUC_DEV744_lireTout_())');
  assert.ok(i>0&&i<s.lastIndexOf('t.donnees = JSON.stringify(vue)'));assert.ok(!/if \(!admin\)[^\n]*EUC_DEV744/.test(s));
  const v=c.EUC_DEV744_appliquer_(vue(),{EUC_DEV744_SIG_3_11:JSON.stringify({'901':['PFMP-2026-S9001','2026-12-01','secretariat.fictif']})});
  assert.ok(!JSON.stringify(v).includes('secretariat'));});
test('tableau : mentions visibles par tous, case réservée à l’administration, protégée (désactivée, indicateur, délai, retour en erreur) ; export',()=>{
  const h=read('apps-script/Suivi_Enseignants_DEV576.html');
  assert.ok(h.includes('✔ Convention signée par le proviseur le ')&&h.includes('⏳ En attente de signature du proviseur'));
  assert.match(h,/if\(CFG\.admin\)badge\+='<label class="sig744 noprint">/);
  const f=h.slice(h.indexOf('function signer744'),h.indexOf('function marquerDemission'));
  assert.ok(f.includes('x.disabled=true')&&f.includes('class="spin"')&&f.includes('setTimeout')&&f.includes('x.checked=!voulu')&&f.includes('x.disabled=false')&&f.includes('.EUC_DEV744_signer('));
  assert.ok(h.includes("'\\nSignée par le proviseur le '+dfr(l[7]):'\\nEn attente de signature du proviseur'"));});
console.log('\n'+n+' tests DEV744 réussis.');
