'use strict';
/* DEV762 : rupture d'un dépôt en ligne déjà validé, formulaire de correction jamais vidé après une action, dépôt listé une seule fois. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));

function ctx755(depot,dossiers,valider){
  const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,encodeURIComponent,EUC_CONVENTION_ACCES_TABLE_:'ACCES',EUC_V160_TABLE_:'TAMPON',
    EUC_IMPORT_exigerAdminTexte_:()=>{},
    EUC_DEV665_ligne_:()=>{throw new Error('Ce dépôt est déjà traité (VALIDEE) : actualisez la liste.');},
    EUC_DEV665_vue_:r=>({id:r.id,eleveId:42,numero:'PFMP-2026-S9001'}),
    EUC_DEV665_valider:valider||(()=>{throw new Error('ne doit pas être appelé');}),
    EUC_ENT_grist:(m,u)=>/\/TAMPON\//.test(u)?{records:depot?[depot]:[]}:{records:dossiers}};
  vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV755_RuptureDepot.js'),c);return c;
}
test('dépôt validé avec dossier : le dossier est retrouvé et ouvert, rien n’est créé',()=>{
  const c=ctx755({id:12,fields:{Submission_ID:'SECOURS-PFMP-2026-S9001',Decision:'VALIDEE'}},[{id:77,fields:{Numero_enregistrement:'PFMP-2026-S9001',Statut_administratif:'INTERROMPUE'}}]);
  assert.deepStrictEqual(J(c.EUC_DEV755_dossierPourRupture({id:12})),{ok:true,id:77,cree:false,numero:'PFMP-2026-S9001'});
});
test('dépôt validé sans dossier retrouvé : message clair, aucune création',()=>{
  const c=ctx755({id:12,fields:{Submission_ID:'SECOURS-PFMP-2026-S9001',Decision:'VALIDEE'}},[]);
  assert.throws(()=>c.EUC_DEV755_dossierPourRupture({id:12}),/validé mais son dossier de convention n’a pas été retrouvé/);
});
test('dépôt non validé : chemin DEV755 inchangé (lecture contrôlée par « Soumissions à traiter »)',()=>{
  const c=ctx755({id:12,fields:{Submission_ID:'SECOURS-PFMP-2026-S9001',Decision:'A_VALIDER'}},[]);
  assert.throws(()=>c.EUC_DEV755_dossierPourRupture({id:12}),/déjà traité/,'la ligne non validée passe par EUC_DEV665_ligne_');
  const c2=ctx755({id:12,fields:{Submission_ID:'JOTFORM-1',Decision:'VALIDEE'}},[]);
  assert.throws(()=>c2.EUC_DEV755_dossierPourRupture({id:12}),/déjà traité/,'une ligne hors formulaire n’est jamais prise');
});

function ctxWorkflow(){
  const src=read('apps-script/EUC_CONVENTION_PFMP_AdminWorkflowV144.gs'),ecrit=[];
  const dossier={id:5,Date_debut:'2026-11-23',Date_fin:'2026-12-18',Historique_admin_JSON:'[]',Entreprise_raison_sociale:'GARAGE FICTIF'};
  const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math,encodeURIComponent,EUC_CONVENTION_ACCES_TABLE_:'ACCES'};
  vm.createContext(c);vm.runInContext(src,c);
  Object.assign(c,{EUC_ADMIN_WORKFLOW_ctxV144_:()=>({email:'bureau@exemple.org'}),EUC_ADMIN_WORKFLOW_lireDossierV144_:()=>Object.assign({},dossier),
    EUC_ADMIN_WORKFLOW_nowV144_:()=>'2026-12-10T10:00:00Z',EUC_CONVENTION_dateISOStricte_:v=>v,EUC_IMPORT_dateExistanteISO_:v=>String(v||''),
    EUC_CONVENTION_debutRafraichissementV511_:()=>({}),EUC_CONVENTION_finRafraichissementV511_:()=>({ok:true}),
    EUC_ENT_grist:(m,u,b)=>{ecrit.push(b);return{};},
    EUC_ADMIN_WORKFLOW_vueV144:id=>({id,source:'V144'}),EUC_ADMIN_WORKFLOW_vueV146:id=>({id,source:'V146',correction:{Entreprise_raison_sociale:'GARAGE FICTIF'}})});
  return {c,ecrit};
}
test('interruption et annulation renvoient la vue complète (formulaire « Corriger la convention » rempli)',()=>{
  const w=ctxWorkflow();
  const v=w.c.EUC_ADMIN_WORKFLOW_interrompreV144(5,'2026-12-05','changement d’entreprise');
  assert.strictEqual(v.source,'V146');assert.strictEqual(v.correction.Entreprise_raison_sociale,'GARAGE FICTIF');assert.ok(v.snapshot);
  assert.strictEqual(w.ecrit[0].records[0].fields.Statut_administratif,'INTERROMPUE');
  const a=w.c.EUC_ADMIN_WORKFLOW_annulerV144(5,'stage jamais commencé');assert.strictEqual(a.source,'V146');
});
test('page : une vue sans « correction » ne vide plus le formulaire',()=>{
  const h=read('apps-script/Admin_Conventions_PFMP.html');
  assert.ok(!/const corr=v\.correction\|\|\{\};/.test(h));
  assert.ok(/if\(v\.correction\)\{\s*const corr=v\.correction;/.test(h));
});
test('page : dépôt validé — bouton « Ouvrir le dossier pour enregistrer la rupture », sans double confirmation, texte explicatif',()=>{
  const h=read('apps-script/Admin_Conventions_PFMP.html');
  assert.ok(h.includes("DEP.decision==='VALIDEE'?'Ouvrir le dossier pour enregistrer la rupture':DEP_RUPTURE_LIB"));
  assert.ok(h.includes("if(DEP.decision!=='VALIDEE'&&depRupture.dataset.confirme!=='1')"));
  assert.ok(h.includes('id="depRuptureTexte"')&&h.includes('Ce bouton ouvre le dossier ; il n’enregistre rien.'));
  assert.ok(h.includes('function depRemplir(v){DEP=v;depRuptureEtat(v);'));
  assert.ok(h.includes('Le stage n’a jamais commencé')&&h.includes('C’est la rupture : l’élève a commencé dans cette entreprise.'));
});
test('recherche : un dépôt devenu dossier (même numéro) n’est listé qu’une fois',()=>{
  const src=read('apps-script/EUC_DEV688_ControleNoms.js');
  const d=src.indexOf('function EUC_DEV688_parcourir_('),body=src.slice(d);
  const fin=body.indexOf('\n}\n');
  const vus=[];
  const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math,
    EUC_IMPORT_lireRecords_:t=>t==='EUC_ELEVES_PFMP'?[{id:42,Nom:'FICTIF',Prenom:'Élève',Classe:3}]:[
      {id:9,Submission_ID:'SECOURS-PFMP-2026-S9001',Decision:'VALIDEE',Eleve_match_id:42,Annee_scolaire:'2026-2027',SIRET_normalise:'11111111111111'},
      {id:10,Submission_ID:'SECOURS-PFMP-2026-S9002',Decision:'A_VALIDER',Eleve_match_id:42,Annee_scolaire:'2026-2027',SIRET_normalise:'22222222222222'}],
    EUC_DEV368_catalog:()=>({classes:[]}),EUC_DEV371_levelOf_:()=>'',EUC_DEV371_levelLabel_:()=>'',
    EUC_CONVENTION_lireAccesFraisV108_:()=>[{id:77,Eleve:42,Entreprise_siret:'33333333333333',Numero_enregistrement:'PFMP-2026-S9001',Revoked:true,Statut_administratif:'INTERROMPUE'}],
    EUC_ADMIN_WORKFLOW_estDossierVisibleV522_:()=>true,EUC_PFMP_anneeDossierV148_:()=>'2026-2027',
    EUC_ADMIN_WORKFLOW_identiteEleveV521_:()=>({id:42,nom:'FICTIF',prenom:'Élève'}),EUC_PFMP_ref_:v=>v,
    EUC_ADMIN_WORKFLOW_numeroV144_:a=>a.Numero_enregistrement,EUC_DEV688_date_:v=>v||'',EUC_DEV688_periodeOfficielle_:()=>({}),
    EUC_DEV688_classe_:v=>v||'',EUC_DEV688_dates_:b=>b,EUC_SUIVI2_contactsTampon_:()=>({responsable:{},tuteur:{}})};
  vm.createContext(c);vm.runInContext(body.slice(0,fin+2),c);
  c.EUC_DEV688_parcourir_('2026-2027',(a,id,e,base)=>vus.push(base.source+':'+base.numero));
  /* Dossier interrompu (QR révoqué) : hors du parcours comme avant, et son dépôt n'est plus repris non plus. */
  assert.deepStrictEqual(vus,['SOUMISSION:PFMP-2026-S9002']);
  /* Dossier rangé sous une autre année (ou écarté de la liste) : le dépôt de même numéro n'est toujours pas repris. */
  vus.length=0;c.EUC_PFMP_anneeDossierV148_=()=>'2025-2026';
  c.EUC_DEV688_parcourir_('2026-2027',(a,id,e,base)=>vus.push(base.source+':'+base.numero));
  assert.deepStrictEqual(vus,['SOUMISSION:PFMP-2026-S9002']);
});
console.log(n+' tests DEV762 réussis');
