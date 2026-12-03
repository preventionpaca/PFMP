'use strict';
/* DEV749 : départs retardés et fins prolongées dans les ordres de mission. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV747_MissionsDepots.js'),c);
const vue={fiches:[{entreprise:'A',debut:'2026-11-23',fin:'2026-12-18'},{entreprise:'B',debut:'2026-11-30',fin:'2026-12-18'},{entreprise:'C',debut:'2026-11-23',fin:'2027-01-08'}],
  classes:[{id:1,periodes:[{id:11,libelle:'PFMP n°1',debut:'2026-11-23',fin:'2026-12-18',lignes:{'1':['AVEC',0],'2':['AVEC',1],'3':['AVEC',2]}}]},{id:2,periodes:[{id:12,libelle:'PFMP n°1',debut:'2026-11-23',fin:'2026-12-18',lignes:{'4':['AVEC',0]}}]}]};
const g=(cid,pid,ids)=>({professeur:'M. PROF FICTIF',classeId:cid,classe:'C'+cid,periodeId:pid,periode:'PFMP n°1',debut:'23/11/2026',fin:'18/12/2026',lignes:ids.map(i=>({eleveId:i,eleve:'E'+i}))});

test('élèves en départ retardé ou fin prolongée : gardés, dates indiquées ; période de mission élargie',()=>{
  const r=J(c.EUC_DEV749_annoter_(vue,g(1,11,[1,2,3])));
  assert.equal(r.lignes.length,3);assert.equal(r.lignes[0].dates,undefined);assert.equal(r.lignes[1].dates,'Début décalé : 30/11/2026');assert.equal(r.lignes[2].dates,'Fin prolongée : 08/01/2027');
  assert.equal(r.debut,'23/11/2026');assert.equal(r.fin,'08/01/2027');assert.equal(r.finPeriode,'18/12/2026');});
test('sans décalage : rien ne change ; classe ou période inconnue : rien ne change',()=>{
  const r=J(c.EUC_DEV749_annoter_(vue,g(2,12,[4])));assert.equal(r.fin,'18/12/2026');assert.equal(r.lignes[0].dates,undefined);
  assert.equal(J(c.EUC_DEV749_annoter_(vue,g(9,99,[1]))).fin,'18/12/2026');assert.equal(J(c.EUC_DEV749_annoter_(null,g(1,11,[3]))).fin,'18/12/2026');});
test('regroupement : classes réunies malgré une fin prolongée, période du plus tôt au plus tard',()=>{
  const a=c.EUC_DEV749_annoter_(vue,g(1,11,[3])),b=c.EUC_DEV749_annoter_(vue,g(2,12,[4]));
  const r=J(c.EUC_DEV748_regrouper_([a,b]));assert.equal(r.length,1);assert.equal(r[0].debut,'23/11/2026');assert.equal(r[0].fin,'08/01/2027');});
test('affichage : page, PDF de l’ordre et récapitulatif portent les dates de l’élève',()=>{
  const s=read('apps-script/EUC_PFMP_DEV370_AdminTools.js'),h=read('apps-script/Ordres_Mission_PFMP_V368.html');
  assert.ok(s.includes("rows.push([x.eleve+(x.dates?'\\n'+x.dates:''),x.entreprise||''")&&s.includes("rows.push([String(i+1),(x.eleve||'')+(x.dates?'\\n'+x.dates:''),"));
  assert.ok(s.includes('EUC_DEV749_annoter_(vue747,group)')&&s.indexOf('EUC_DEV749_annoter_(vue747,group)')<s.indexOf('groups=EUC_DEV748_regrouper_(groups)'));
  assert.ok(h.includes("+(x.dates?'<div class=\"mission-sub\" style=\"color:#b45309;font-weight:700\">'+esc(x.dates)+'</div>':'')"));});
console.log('\n'+n+' tests DEV749 réussis.');
