/* DEV768 — Book (administration) : corriger ou ajouter le téléphone et le courriel
 * d'un responsable ou d'un tuteur, sans réécrire la convention d'origine.
 * Données entièrement fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const server=read('apps-script/EUC_PFMP_DEV538_BookQuotas.js'),relations=read('apps-script/EUC_PFMP_DEV562_RelationsEntreprises.js'),taxonomy=read('apps-script/EUC_PFMP_DEV564_ClassesFormations.js');
const bookHtml=read('apps-script/Book_Entreprises_DEV538.html');
let n=0;function test(name,fn){try{fn();n++;console.log('✓',name)}catch(e){console.error('✗',name);throw e}}
function context(){
  const c={console,PropertiesService:{getScriptProperties:()=>({getProperty:()=>'',setProperty:()=>{},setProperties:()=>{},getProperties:()=>({})})},CacheService:{getScriptCache:()=>({get:()=>null,put:()=>{},remove:()=>{}})},Utilities:{formatDate:()=>'2026-12-19'},Session:{getScriptTimeZone:()=>'Europe/Paris',getActiveUser:()=>({getEmail:()=>'admin@exemple.fr'})}};
  vm.createContext(c);vm.runInContext(taxonomy,c);vm.runInContext(server,c);vm.runInContext(relations,c);return c;
}
function avecSauvegarde(c,lignes){const appels=[];c.EUC_DEV538_admin_=()=>({email:'admin@exemple.fr'});c.EUC_DEV562_ensureContactTable_=()=>{};c.EUC_DEV562_contactRows_=()=>lignes;c.EUC_ENT_grist=(m,u,b)=>{appels.push({m,u,b});return{}};c.EUC_DEV600_annuaireMaj_=()=>{};return appels;}
const base={identity:'SIRET|10000000000001',siret:'10000000000001',entreprise:'Garage Fictif',adresse:'1 rue Imaginaire 06000 Nice',role:'TUTEUR',contactKey:'k1',nomSource:'alex testeur',nomCorrige:'Alex Testeur'};

test('téléphone et courriel saisis sont normalisés et enregistrés à côté du nom',()=>{
  const c=context(),appels=avecSauvegarde(c,[]);
  const r=c.EUC_DEV562_saveContactCorrection(Object.assign({},base,{telephones:'0612345678, +33 7 00 00 00 01',courriels:'Alex.Testeur@Exemple.FR'}));
  assert.equal(appels.length,1);assert.equal(appels[0].m,'post');const f=appels[0].b.records[0].fields;
  assert.equal(f.Telephone_corrige,'06 12 34 56 78 · 07 00 00 00 01');assert.equal(f.Courriel_corrige,'alex.testeur@exemple.fr');assert.equal(f.Nom_corrige,'Alex Testeur');assert.equal(r.telephone,'06 12 34 56 78 · 07 00 00 00 01');
});
test('un champ non transmis conserve la valeur déjà enregistrée ; un champ vidé rend les coordonnées des conventions',()=>{
  const c=context(),appels=avecSauvegarde(c,[{id:4,fields:{Cle_entreprise:base.identity,Role_contact:'TUTEUR',Cle_contact_source:'k1',Telephone_corrige:'06 12 34 56 78',Actif:true}}]);
  c.EUC_DEV562_saveContactCorrection(Object.assign({},base));let f=appels[0].b.records[0].fields;assert.equal(appels[0].m,'patch');assert.equal(appels[0].b.records[0].id,4);assert.ok(!('Telephone_corrige' in f));assert.ok(!('Courriel_corrige' in f));
  c.EUC_DEV562_saveContactCorrection(Object.assign({},base,{telephones:''}));f=appels[1].b.records[0].fields;assert.equal(f.Telephone_corrige,'');
});
test('les saisies incorrectes sont refusées avec un message clair',()=>{
  const c=context();avecSauvegarde(c,[]);
  assert.throws(()=>c.EUC_DEV562_saveContactCorrection(Object.assign({},base,{telephones:'12 34'})),/téléphone non reconnu/);
  assert.throws(()=>c.EUC_DEV562_saveContactCorrection(Object.assign({},base,{courriels:'pas-une-adresse'})),/courriel non reconnue/);
});
test('les coordonnées corrigées remplacent l’affichage, la clé du contact reste celle de la convention',()=>{
  const c=context(),contacts=c.EUC_DEV547_contacts_([{tuteur:'Alex Testeur',telephoneTuteur:'04 00 00 00 01'}],'tuteur'),cle=c.EUC_DEV562_contactKey_(contacts[0]);
  c.EUC_DEV562_contactRows_=()=>[{id:2,fields:{Cle_entreprise:base.identity,Role_contact:'TUTEUR',Cle_contact_source:cle,Telephone_corrige:'06 12 34 56 78',Courriel_corrige:'alex@exemple.fr',Actif:true}}];
  const out=c.EUC_DEV562_applyContactCorrections_({identity:base.identity},contacts,'TUTEUR');
  assert.equal(out[0].contactKey,cle);assert.deepEqual(Array.from(out[0].telephones),['06 12 34 56 78']);assert.deepEqual(Array.from(out[0].courriels),['alex@exemple.fr']);assert.deepEqual(Array.from(out[0].telephonesSource),['04 00 00 00 01']);assert.equal(out[0].telephoneCorrige,true);
});
test('sans correction, le contact garde ses coordonnées de convention (ajout possible quand elles manquent)',()=>{
  const c=context(),contacts=c.EUC_DEV547_contacts_([{tuteur:'Sam Exemple'}],'tuteur');c.EUC_DEV562_contactRows_=()=>[];
  const out=c.EUC_DEV562_applyContactCorrections_({identity:base.identity},contacts,'TUTEUR');assert.equal((out[0].telephones||[]).length,0);assert.ok(!out[0].telephoneCorrige);
  const r=c.EUC_DEV768_coordonneesSaisies_({telephones:'06 11 22 33 44',courriels:'sam@exemple.fr'});assert.equal(r.telephone,'06 11 22 33 44');assert.equal(r.courriel,'sam@exemple.fr');
});
test('la fenêtre du Book propose nom, téléphone et courriel et n’envoie que les champs modifiés',()=>{
  for(const t of ['Corriger le contact','id="contactTel"','id="contactMail"','payload.telephones=','payload.courriels=','Contact corrigé'])assert.ok(bookHtml.includes(t),t);
  assert.match(bookHtml,/if\(\$\('contactTel'\)\.value\.trim\(\)!==CONTACT_EDIT\.tel\)/);
  assert.match(relations,/\['Telephone_corrige','Téléphone corrigé'\],\['Courriel_corrige','Courriel corrigé'\]/);
});
console.log(n+' tests DEV768 réussis');
