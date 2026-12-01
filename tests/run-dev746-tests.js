'use strict';
/* DEV746 : conventions non signées en accordéon par classe, « Tout cocher », validation des seules lignes cochées. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const props={};let admin={email:'secretariat.fictif@exemple.org'};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error};
c.PropertiesService={getScriptProperties:()=>({getProperties:()=>Object.assign({},props),getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v;},deleteProperty:k=>{delete props[k];}})};
c.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})};
c.Utilities={formatDate:()=>'2026-12-01'};c.EUC_V156_contexteAdmin_=()=>admin;
vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV744_SignatureProviseur.js'),c);

test('serveur : seules les lignes envoyées (cochées) sont signées, plusieurs classes et périodes en un appel, signatures existantes gardées',()=>{
  props.EUC_DEV744_SIG_3_11=JSON.stringify({'900':['PFMP-2026-S9000','2026-11-30','autre']});
  const r=c.EUC_DEV746_signerLot({lignes:[{classeId:3,periodeId:11,eleveId:901,numero:'PFMP-2026-S9001'},{classeId:5,periodeId:12,eleveId:905,numero:'PFMP-2026-S9005'}]});
  assert.equal(r.signees,2);assert.equal(r.le,'2026-12-01');
  const a=JSON.parse(props.EUC_DEV744_SIG_3_11);assert.deepEqual(a['901'],['PFMP-2026-S9001','2026-12-01','secretariat.fictif']);assert.deepEqual(a['900'],['PFMP-2026-S9000','2026-11-30','autre']);assert.ok(!a['902']);
  assert.deepEqual(JSON.parse(props.EUC_DEV744_SIG_5_12)['905'],['PFMP-2026-S9005','2026-12-01','secretariat.fictif']);});
test('serveur : refus sans administration, sans ligne valable, ou trop de lignes',()=>{
  admin=null;assert.throws(()=>c.EUC_DEV746_signerLot({lignes:[{classeId:3,periodeId:11,eleveId:1}]}),/administrateur/);admin={email:'x@exemple.org'};
  assert.throws(()=>c.EUC_DEV746_signerLot({lignes:[]}),/Cochez au moins un élève/);assert.throws(()=>c.EUC_DEV746_signerLot({lignes:[{classeId:3,periodeId:0,eleveId:1}]}),/Cochez au moins un élève/);
  assert.throws(()=>c.EUC_DEV746_signerLot({lignes:Array.from({length:501},(x,i)=>({classeId:3,periodeId:11,eleveId:i+1}))}),/classe par classe/);});

/* ---------- page (DOM minimal simulé) ---------- */
const h=read('apps-script/Conventions_Non_Signees_DEV745.html');
test('page : accordéon par classe, « Tout cocher », bouton « Valider les signatures (n) » désactivé sans sélection, consigne affichée',()=>{
  assert.ok(h.includes('<details class="classe" data-classe="')&&h.includes('> Tout cocher</label>')&&h.includes("'>Valider les signatures ('+n+')</button>")&&h.includes("(n?'':' disabled')"));
  assert.ok(h.includes('Seuls les élèves cochés sont validés ; les autres restent dans la liste.'));
  assert.ok(!h.includes('.EUC_DEV744_signer('),'plus d’enregistrement immédiat à chaque case sur cette page');});
test('page : valider n’envoie que les lignes cochées de la classe, les retire de la liste, garde les autres',()=>{
  const f=h.slice(h.indexOf('function valider'),h.indexOf("$('recherche').oninput"));
  assert.ok(f.includes('var choix=g.lignes.filter(function(x){return COCHEES[cle(x)];})'));
  assert.ok(f.includes('L=L.filter(function(x){return !faits[cle(x)];})'));
  assert.ok(f.includes('.EUC_DEV746_signerLot({lignes:choix.map('));});
test('page : bouton protégé (désactivé, indicateur, délai, état rétabli en succès et en erreur)',()=>{
  const f=h.slice(h.indexOf('function valider'),h.indexOf("$('recherche').oninput"));
  assert.ok(f.includes("b.disabled=true;b.classList.add('busy');b.innerHTML='<span class=\"spin\" aria-hidden=\"true\"></span>Validation…'"));
  assert.ok(f.includes('setTimeout(')&&f.includes("fin=function(){fini=true;clearTimeout(t);b.classList.remove('busy');b.disabled=false;b.textContent=lib;}"));
  assert.ok(/withFailureHandler\(function\(e\)\{if\(fini\)return;fin\(\);msg\.innerHTML='<span class="erreur">Erreur : /.test(f));});
console.log('\n'+n+' tests DEV746 réussis.');
