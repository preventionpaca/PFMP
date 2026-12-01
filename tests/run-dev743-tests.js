'use strict';
/* DEV743 : une seule entreprise par élève et par période (déclaration, demande d'aide, QR code). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,encodeURIComponent};
vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV743_UneEntrepriseParPeriode.js'),c);
const ELEVE=901,P1=11,LIB1='PFMP n°1';
const depot=(decision,extra)=>({id:5,fields:Object.assign({Submission_ID:'SECOURS-PFMP-2026-S9001',Eleve_match_id:ELEVE,Periode_numero:LIB1,Decision:decision,Raison_sociale_officielle:'GARAGE FICTIF'},extra||{})});
const conv=(extra)=>({id:7,fields:Object.assign({Eleve:ELEVE,Periode:P1,Entreprise_siret:'12345678900017',Entreprise_raison_sociale:'CARROSSERIE FICTIVE',Numero_enregistrement:'PFMP-2026-000999'},extra||{})});

test('dépôt en ligne en attente (à valider, à contrôler, sous réserve) : période verrouillée, numéro et entreprise rappelés',()=>{
  ['A_VALIDER','A_CONTROLER','',null].forEach(d=>{const v=c.EUC_DEV743_verrouPur_([],[depot(d)],ELEVE,P1,LIB1);assert.ok(v,String(d));assert.equal(v.numero,'PFMP-2026-S9001');assert.equal(v.entreprise,'GARAGE FICTIF');});
  assert.ok(c.EUC_DEV743_verrouPur_([],[depot('A_VALIDER',{Niveau_controle:'RESERVE'})],ELEVE,P1,LIB1));});
test('dépôt clos (validé, classé sans suite, refusé, essai, ignoré) : ne verrouille plus',()=>{
  ['VALIDEE','REJETEE','refusee','ESSAI','IGNOREE'].forEach(d=>assert.equal(c.EUC_DEV743_verrouPur_([],[depot(d)],ELEVE,P1,LIB1),null,d));});
test('autre élève, autre période, ligne hors formulaire en ligne : pas de verrou',()=>{
  assert.equal(c.EUC_DEV743_verrouPur_([],[depot('A_VALIDER',{Eleve_match_id:902})],ELEVE,P1,LIB1),null);
  assert.equal(c.EUC_DEV743_verrouPur_([],[depot('A_VALIDER',{Periode_numero:'PFMP n°2'})],ELEVE,P1,LIB1),null);
  assert.equal(c.EUC_DEV743_verrouPur_([],[depot('A_VALIDER',{Submission_ID:'612345'})],ELEVE,P1,LIB1),null);});
test('convention active avec entreprise : verrou ; interrompue, annulée, révoquée, supprimée ou sans entreprise : libre',()=>{
  const v=c.EUC_DEV743_verrouPur_([conv()],[],ELEVE,P1,LIB1);assert.equal(v.numero,'PFMP-2026-000999');assert.equal(v.entreprise,'CARROSSERIE FICTIVE');
  assert.ok(c.EUC_DEV743_verrouPur_([conv({Eleve:['R',ELEVE],Periode:['R',P1]})],[],ELEVE,P1,LIB1),'références Grist');
  assert.ok(c.EUC_DEV743_verrouPur_([conv({Entreprise_siret:'',Entreprise_nis:'1234A56789'})],[],ELEVE,P1,LIB1),'Monaco');
  [{Statut_administratif:'INTERROMPUE'},{Statut:'ANNULEE_AVANT_DEMARRAGE'},{Revoked:true},{Supprimee_admin:true},{Entreprise_siret:''},{Periode:12}]
    .forEach(x=>assert.equal(c.EUC_DEV743_verrouPur_([conv(x)],[],ELEVE,P1,LIB1),null,JSON.stringify(x)));});
test('message : déjà une entreprise, pas d’autre, rupture à signaler au bureau G205 avec téléphone et courriel',()=>{
  const m=c.EUC_DEV743_message_('PFMP-2026-S9001','GARAGE FICTIF');
  assert.match(m,/^Tu as déjà une entreprise enregistrée pour cette période \(n° PFMP-2026-S9001 — GARAGE FICTIF\) : tu ne peux pas en déclarer une autre\./);
  assert.match(m,/rupture de ta convention initiale/);assert.match(m,/bureau G205/);assert.match(m,/04 92 29 30 65/);assert.match(m,/bfe@lycee-les-eucalyptus\.org/);});
test('serveur : refus réel avant écriture (lecture Grist simulée), plus jamais de remplacement sous le même numéro',()=>{
  const ecrits=[];c.EUC_CONVENTION_ACCES_TABLE_='ACCES';c.EUC_V160_TABLE_='TAMPON';
  c.EUC_ENT_grist=(m,u)=>{if(m!=='get')ecrits.push(u);return {records:/TAMPON/.test(u)?[depot('A_VALIDER')]:[]};};
  assert.throws(()=>c.EUC_DEV743_exigerLibre_(ELEVE,P1,LIB1),/déjà une entreprise/);
  assert.throws(()=>c.EUC_DEV743_exigerSansDepotQR_({Eleve:ELEVE,Periode_libelle:LIB1}),/déjà une entreprise/);
  c.EUC_DEV743_exigerLibre_(ELEVE,12,'PFMP n°2');c.EUC_DEV743_exigerSansDepotQR_({Eleve:ELEVE,Periode_libelle:'PFMP n°2'});
  assert.deepEqual(c.EUC_DEV743_verrousPeriodes_(ELEVE,[{id:P1,libelle:LIB1},{id:12,libelle:'PFMP n°2'}]),{[P1]:c.EUC_DEV743_message_('PFMP-2026-S9001','GARAGE FICTIF')});
  assert.equal(ecrits.length,0,'aucune écriture');
  c.EUC_ENT_grist=()=>{throw new Error('Grist indisponible');};assert.deepEqual(JSON.parse(JSON.stringify(c.EUC_DEV743_verrousPeriodes_(ELEVE,[{id:P1,libelle:LIB1}]))),{});});
test('branchements : déclaration et demande d’aide refusées sous verrou d’écriture avant tout numéro ; QR code refusé avant enregistrement',()=>{
  const s=read('apps-script/EUC_DEV603_Declaration.js');
  const dep=s.slice(s.indexOf('function EUC_DEV603_deposer'),s.indexOf('function EUC_DEV603_apresValidation_'));
  const i=dep.indexOf('EUC_DEV743_exigerLibre_(j.eleveId, periode.id, periode.libelle)');assert.ok(i>dep.indexOf('lock.tryLock')&&i<dep.indexOf('EUC_DEV603_numero_(m.annee)'));
  const aide=s.slice(s.indexOf('function EUC_DEV603_signalerProbleme'),s.indexOf('function EUC_DEV603_codeConvention_'));
  const k=aide.indexOf('EUC_DEV743_exigerLibre_(j.eleveId, periode.id, periode.libelle)');assert.ok(k>aide.indexOf('lock.tryLock')&&k<aide.indexOf('EUC_DEV603_numero_(m.annee)'));
  assert.match(s,/EUC_DEV743_verrousPeriodes_\(Number\(el\.id\), pers\)/);
  const q=read('apps-script/EUC_CONVENTION_PFMP_QRPublicV85.gs'),f=q.slice(q.indexOf('function EUC_CONVENTION_enregistrerEntrepriseV117'));
  const iq=f.indexOf("if(typeof EUC_DEV743_exigerSansDepotQR_==='function')EUC_DEV743_exigerSansDepotQR_(a);");
  assert.ok(iq>f.indexOf('EUC_CONVENTION_exigerQRValideV511_(a);')&&iq<f.indexOf('d=d||{};'),'avant toute lecture de la saisie et toute écriture');});
test('page élève : période déjà prise signalée dès l’identification et passage à l’étape suivante bloqué',()=>{
  const h=read('apps-script/Declaration_Entreprise_DEV603.html');
  assert.match(h,/function verrou743\(\)/);assert.match(h,/if\(v743\)\{erreur\('m2',v743\);return;\}/);assert.match(h,/etape\(2\);if\(verrou743\(\)\)erreur\('m2',verrou743\(\)\);/);
  assert.match(h,/\$\('periode'\)\.onchange=function\(\)/);});
console.log('\n'+n+' tests DEV743 réussis.');
