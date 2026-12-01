'use strict';
/* DEV745 : liste des conventions non signées par le proviseur ; avertissements (accueil, ordres de mission). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const props={};let admin={email:'secretariat.fictif@exemple.org'};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error};
c.PropertiesService={getScriptProperties:()=>({getProperties:()=>Object.assign({},props),getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v;},deleteProperty:k=>{delete props[k];}})};
c.LockService={getScriptLock:()=>({tryLock:()=>true,releaseLock:()=>{}})};
c.Utilities={formatDate:()=>'2026-12-01'};c.EUC_V156_contexteAdmin_=()=>admin;c.EUC_RELEASE_serviceBase_=()=>'https://exemple.invalid/exec';
c.EUC_SUIVI2_modele_=()=>({});
c.EUC_SUIVI2_vueEnseignants_=()=>({annee:'2026-2027',fiches:[{entreprise:'GARAGE FICTIF',numero:'PFMP-2026-S9001',enregistreLe:'2026-11-20'},{entreprise:'AUTRE FICTIVE',numero:'PFMP-2026-S9002'}],classes:[
  {id:3,nom:'1ZZA',ce:false,eleves:[[901,'ALPHA Test'],[902,'BETA Test'],[904,'GAMMA Test']],periodes:[{id:11,libelle:'PFMP n°1',debut:'2026-11-23',lignes:{'901':['AVEC',0],'902':['SANS',-1],'904':['AVEC',1]}}]},
  {id:5,nom:'1ZZB',ce:false,eleves:[[905,'DELTA Test']],periodes:[{id:12,libelle:'PFMP n°1',debut:'2026-11-23',lignes:{'905':['AVEC',1]}}]}]});
vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV744_SignatureProviseur.js'),c);
const J=x=>JSON.parse(JSON.stringify(x));

test('liste : seulement les conventions avec entreprise non signées, avec classe, période, entreprise et numéro',()=>{
  const r=J(c.EUC_DEV745_lister());assert.equal(r.lignes.length,3);
  assert.deepEqual(r.lignes[0],{classeId:3,classe:'1ZZA',periodeId:11,periode:'PFMP n°1',debut:'2026-11-23',eleveId:901,eleve:'ALPHA Test',entreprise:'GARAGE FICTIF',numero:'PFMP-2026-S9001',enregistreLe:'2026-11-20'});
  assert.ok(!r.lignes.some(x=>x.eleveId===902));});
test('cocher (même enregistrement que le tableau de suivi) retire la convention de la liste et du compteur',()=>{
  assert.equal(c.EUC_DEV745_compter({}).total,3);
  c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,numero:'PFMP-2026-S9001',signee:true});
  assert.equal(c.EUC_DEV745_compter({}).total,2);assert.ok(!J(c.EUC_DEV745_lister()).lignes.some(x=>x.eleveId===901));
  c.EUC_DEV744_signer({classeId:3,periodeId:11,eleveId:901,signee:false});assert.equal(c.EUC_DEV745_compter({}).total,3);});
test('compteur : par classe, filtrable par classe et période, lien vers la page',()=>{
  const r=J(c.EUC_DEV745_compter({}));assert.deepEqual(r.classes,[{classe:'1ZZA',nombre:2},{classe:'1ZZB',nombre:1}]);
  assert.equal(r.lien,'https://exemple.invalid/exec?page=conventions-non-signees-pfmp');
  assert.equal(c.EUC_DEV745_compter({classeId:5}).total,1);assert.equal(c.EUC_DEV745_compter({classeId:3,periodeId:12}).total,0);});
test('réservé à l’administration',()=>{admin=null;assert.throws(()=>c.EUC_DEV745_lister(),/administrateur/);assert.throws(()=>c.EUC_DEV745_compter({}),/administrateur/);assert.throws(()=>c.EUC_DEV745_afficher({}),/administrateur/);admin={email:'x@exemple.org'};});
test('route administrateur déclarée et contrôlée à chaque publication',()=>{
  assert.match(read('apps-script/EUC_PFMP_DEV481_AdminRoutes.js'),/case 'conventions-non-signees-pfmp':\n      return EUC_DEV745_afficher\(e\);/);
  assert.match(read('scripts/pfmp-release-config.json'),/"page": "conventions-non-signees-pfmp", "scope": "admin", "expected": "Conventions non signées par le proviseur"/);});
test('page : chargement, vide, erreur, délai ; case protégée (désactivée, indicateur, retour en erreur) ; filtre ; Accueil PFMP par jeton',()=>{
  const h=read('apps-script/Conventions_Non_Signees_DEV745.html');
  assert.ok(h.includes('Chargement de la liste…')&&h.includes('Toutes les conventions enregistrées sont signées par le proviseur.')&&h.includes('Délai dépassé')&&h.includes('.EUC_DEV745_lister()'));
  const f=h.slice(h.indexOf('function signer'),h.indexOf("$('recherche').oninput"));
  assert.ok(f.includes('c.disabled=true')&&f.includes('class="spin"')&&f.includes('setTimeout')&&f.includes('c.checked=!voulu')&&f.includes('.EUC_DEV744_signer('));
  assert.ok(h.includes('href="__LIEN_ACCUEIL__">Accueil PFMP</a>'));assert.ok(!/https?:\/\/[a-z.-]*lycee-les-eucalyptus/.test(h));});
test('avertissements : accueil de l’administration (rubrique « À faire » et lien) et ordres de mission (sans exclure personne)',()=>{
  const a=read('apps-script/Admin_PFMP.html');
  assert.ok(a.includes('id="aFaireSignatures" hidden')&&a.includes('?page=conventions-non-signees-pfmp">Ouvrir la liste des conventions non signées →')&&a.includes('.EUC_DEV745_compter({})'));
  assert.ok(a.includes("g('aFaireCarte').hidden&&g('aFaireSignatures').hidden"));
  assert.ok(a.includes('?page=conventions-non-signees-pfmp">Conventions non signées par le proviseur<small>'));
  const o=read('apps-script/Ordres_Mission_PFMP_V368.html');assert.ok(o.includes('id="sig745" class="card" hidden')&&o.includes('.EUC_DEV745_compter({})')&&o.includes('seules les conventions interrompues ou annulées en sont exclues'));
  const s=read('apps-script/EUC_PFMP_DEV370_AdminTools.js');assert.ok(!/EUC_DEV744|EUC_DEV745/.test(s),'éligibilité des ordres de mission inchangée');});
console.log('\n'+n+' tests DEV745 réussis.');
