'use strict';
/* DEV761 : historique d'une convention corrigée — valeurs avant → après affichées et reprise des valeurs d'avant dans le formulaire. Données fictives, aucun appel serveur. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const html=fs.readFileSync(path.join(__dirname,'..','apps-script','Admin_Conventions_PFMP.html'),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};

const debut=html.indexOf('/* DEV761'),fin=html.indexOf('  function dfr(iso){',debut);
assert.ok(debut>0&&fin>debut,'bloc DEV761 introuvable');
const bloc=html.slice(debut,fin);

function page(){
  const champs={};
  ['Entreprise_raison_sociale','Entreprise_siret','Entreprise_adresse','Entreprise_code_postal','Entreprise_commune','Date_debut'].forEach(k=>{
    champs[k]={type:k==='Date_debut'?'date':'text',value:'actuel',closest:()=>({querySelector:()=>({textContent:'Libellé '+k})})};
  });
  const motif={value:''},carte={vu:false,scrollIntoView(){this.vu=true;}},etat={t:'',k:''};
  let clic=null;
  const document={
    querySelector:s=>{const m=/data-corr="([^"]+)"/.exec(s);return m?champs[m[1]]||null:null;},
    getElementById:id=>id==='correctionReason'?motif:id==='correctionAdminV149'?carte:null,
    addEventListener:(t,fn)=>{if(t==='click')clic=fn;},
    createElement:()=>{let t='';return{set textContent(v){t=String(v);},get innerHTML(){return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}};}
  };
  const window={};
  const ctx={document,window,String,Number,Object,Date,
    esc:v=>{const d=document.createElement('div');d.textContent=v==null?'':v;return d.innerHTML;},
    dfr:iso=>iso?iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4):'',
    setStatus:(t,k)=>{etat.t=t;etat.k=k;}};
  vm.createContext(ctx);vm.runInContext(bloc,ctx);
  return {ctx,window,champs,motif,carte,etat,clic:b=>clic({target:{closest:()=>b},preventDefault(){}})};
}
const corr={date:'2026-12-08T14:17:37.332Z',auteur:'bureau@exemple.org',action:'CORRECTION_ADMINISTRATIVE',motif:'changement d’entreprise',
  avant:{Entreprise_raison_sociale:'GARAGE FICTIF A',Entreprise_adresse:'1 RUE FICTIVE',Entreprise_code_postal:'06000',Date_debut:'2026-11-23'},
  apres:{Entreprise_raison_sociale:'GARAGE FICTIF B',Entreprise_adresse:'2 RUE <B>',Entreprise_code_postal:'06510',Date_debut:'2026-11-24'}};

test('une correction affiche chaque champ modifié avant → après, échappé',()=>{
  const p=page(),h=p.ctx.EUC761_detail(corr,0);
  assert.ok(h.indexOf('« GARAGE FICTIF A » → « GARAGE FICTIF B »')>=0,h);
  assert.ok(h.indexOf('Libellé Entreprise_adresse')>=0);
  assert.ok(h.indexOf('2 RUE &lt;B&gt;')>=0&&h.indexOf('<B>')<0,'valeur échappée');
  assert.ok(/data-reprise761="0"/.test(h)&&/type="button"/.test(h));
});
test('une entrée sans valeurs (étape, interruption) n’affiche rien de plus',()=>{
  const p=page();
  assert.strictEqual(p.ctx.EUC761_detail({action:'INTERRUPTION',motif:'x'},1),'');
  assert.strictEqual(p.ctx.EUC761_detail(null,1),'');
});
test('« Reprendre les valeurs d’avant » remplit le formulaire, propose un motif, n’enregistre rien',()=>{
  const p=page();p.window.EUC761_hist=[corr];
  p.clic({dataset:{reprise761:'0'}});
  assert.strictEqual(p.champs.Entreprise_raison_sociale.value,'GARAGE FICTIF A');
  assert.strictEqual(p.champs.Entreprise_adresse.value,'1 RUE FICTIVE');
  assert.strictEqual(p.champs.Entreprise_code_postal.value,'06000');
  assert.strictEqual(p.champs.Date_debut.value,'2026-11-23');
  assert.strictEqual(p.champs.Entreprise_siret.value,'actuel','champ non concerné inchangé');
  assert.strictEqual(p.motif.value,'Retour aux valeurs d’avant la correction du 08/12/2026');
  assert.ok(p.carte.vu);assert.strictEqual(p.etat.k,'ok');assert.ok(/4 champ\(s\)/.test(p.etat.t)&&/Rien n’est enregistré/.test(p.etat.t));
});
test('un motif déjà saisi n’est pas écrasé',()=>{
  const p=page();p.window.EUC761_hist=[corr];p.motif.value='Mon motif';
  p.clic({dataset:{reprise761:'0'}});assert.strictEqual(p.motif.value,'Mon motif');
});
test('la reprise n’appelle jamais le serveur ; l’historique garde les détails hors des lignes réécrites',()=>{
  assert.ok(!/google\.script\.run/.test(bloc));
  assert.ok(/window\.EUC761_hist=h;/.test(html));
  assert.ok(/\+'<\/div>'\+EUC761_detail\(x,o\.i\)/.test(html),'détail placé après la ligne d’historique (non réécrite par le marquage)');
  assert.ok(!/class="history-item[^"]*"[^>]*>[^<]*<div class="hist761/.test(html));
});
test('date enregistrée en secondes (ancienne correction) : affichée et reprise en AAAA-MM-JJ',()=>{
  const p=page(),c={date:'2026-12-08T14:17:37.332Z',avant:{Date_debut:1795392000},apres:{Date_debut:'2026-11-23'}};
  const h=p.ctx.EUC761_detail(c,0);assert.ok(h.indexOf('« 2026-11-23 » → « 2026-11-23 »')>=0,h);
  p.window.EUC761_hist=[c];p.clic({dataset:{reprise761:'0'}});assert.strictEqual(p.champs.Date_debut.value,'2026-11-23');
});
test('serveur : une date inchangée (secondes Grist contre AAAA-MM-JJ) n’est plus une correction',()=>{
  const src=fs.readFileSync(path.join(__dirname,'..','apps-script','EUC_CONVENTION_PFMP_AdminWorkflowV144.gs'),'utf8');
  const d=src.indexOf('function EUC_ADMIN_WORKFLOW_corrigerV149('),f=src.indexOf('function EUC_ADMIN_WORKFLOW_supprimerV149(');
  const ecrit=[];const dossier={id:5,Entreprise_raison_sociale:'GARAGE FICTIF A',Date_debut:1795392000,Date_fin:1796947200,Historique_admin_JSON:'[]'};
  const ctx={JSON,Object,String,Number,Error,encodeURIComponent,EUC_CONVENTION_ACCES_TABLE_:'ACCES',
    EUC_ADMIN_WORKFLOW_assurerColonnesV149_:()=>{},EUC_ADMIN_WORKFLOW_ctxV144_:()=>({email:'bureau@exemple.org'}),
    EUC_ADMIN_WORKFLOW_lireDossierV144_:()=>Object.assign({},dossier),EUC_ADMIN_WORKFLOW_txtV144_:v=>String(v||'').trim(),
    EUC_ADMIN_WORKFLOW_champsModifiablesV149_:()=>({Entreprise_raison_sociale:1,Date_debut:1,Date_fin:1}),
    EUC_ADMIN_WORKFLOW_nowV144_:()=>'2026-12-10T10:00:00Z',EUC_ADMIN_WORKFLOW_historiqueV144_:()=>[],
    EUC_IMPORT_dateExistanteISO_:v=>typeof v==='number'?new Date(v*1000).toISOString().slice(0,10):String(v||''),
    EUC_ENT_grist:(m,u,b)=>{ecrit.push(b.records[0].fields);},EUC_ADMIN_WORKFLOW_vueV146:id=>({id})};
  vm.createContext(ctx);vm.runInContext(src.slice(d,f),ctx);
  assert.throws(()=>ctx.EUC_ADMIN_WORKFLOW_corrigerV149(5,{Entreprise_raison_sociale:'GARAGE FICTIF A',Date_debut:'2026-11-23',Date_fin:'2026-12-11'},'motif'),/Aucune modification/);
  ctx.EUC_ADMIN_WORKFLOW_corrigerV149(5,{Entreprise_raison_sociale:'GARAGE FICTIF B',Date_debut:'2026-11-23',Date_fin:'2026-12-11'},'motif');
  const h=JSON.parse(ecrit[0].Historique_admin_JSON)[0];
  assert.deepStrictEqual(Object.keys(h.apres),['Entreprise_raison_sociale']);
  assert.strictEqual(h.avant.Entreprise_raison_sociale,'GARAGE FICTIF A');
  assert.ok(!('Date_debut' in ecrit[0]));
});
console.log(n+' tests DEV761 réussis');
