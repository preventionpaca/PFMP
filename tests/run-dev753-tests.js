'use strict';
/* DEV753 : convention interrompue rappelée sous la convention en cours dans le tableau de suivi. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math};
vm.createContext(c);vm.runInContext(read('apps-script/EUC_SUIVI2_Moteur.js'),c);vm.runInContext(read('apps-script/EUC_DEV753_Ruptures.js'),c);
const encours={id:20,Statut_administratif:'ENREGISTREE',Entreprise_raison_sociale:'GARAGE NOUVEAU FICTIF',Entreprise_siret:'12345678900017'};
const rompue={id:10,Statut_administratif:'INTERROMPUE',Entreprise_raison_sociale:'GARAGE ANCIEN FICTIF',Date_fin_reelle:'2026-11-30',Motif_interruption:'Rupture initiée par le jeune (fictif).'};
test('rupture rappelée : entreprise, date de fin réelle, motif ; jamais la convention retenue ni une convention active ou annulée',()=>{
  const r=JSON.parse(JSON.stringify(c.EUC_DEV753_ruptures_([encours,rompue,{id:11,Statut_administratif:'ANNULEE_AVANT_DEMARRAGE',Entreprise_raison_sociale:'X'}],encours,{})));
  assert.deepEqual(r,[{entreprise:'GARAGE ANCIEN FICTIF',fin:'2026-11-30',motif:'Rupture initiée par le jeune (fictif).'}]);
  assert.equal(c.EUC_DEV753_ruptures_([encours],encours,{}).length,0);});
test('branchements : modèle recalculé (version), motif retiré hors administration, affichage et export',()=>{
  const m=read('apps-script/EUC_SUIVI2_Moteur.js');assert.match(m,/EUC_SUIVI2_VERSION_ = '1\.0\.0-dev\.(75[3-9]|7[6-9]\d|[89]\d\d)'/);assert.ok(m.includes('fiche.ruptures = rp'));
  assert.ok(read('apps-script/EUC_SUIVI2_Enseignants.js').includes('if (!admin) (vue.fiches || []).forEach(function(f) { if (f) (f.ruptures || []).forEach(function(r) { delete r.motif; }); });'));
  const h=read('apps-script/Suivi_Enseignants_DEV576.html');assert.ok(h.includes('<span class="rupture753">Rupture : ')&&h.includes("statut+='\\nRupture : '+r.entreprise"));});
console.log('\n'+n+' tests DEV753 réussis.');
