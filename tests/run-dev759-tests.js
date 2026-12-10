'use strict';
/* DEV759 : envoi groupé des ordres de mission et suivi des fiches rendues. Données fictives, Grist et courriel simulés. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const J=x=>JSON.parse(JSON.stringify(x));

/* ---------- serveur ---------- */
function serveur(){
  const db={tables:[],records:[],appels:[]};let next=1;
  const c={console,JSON,Object,String,Number,Date,Array,RegExp,Error,Math,
    Utilities:{formatDate:(d,tz,f)=>f==='yyyy-MM-dd'?'2026-12-10':'2026-12-10 09:30'},
    EUC_DEV368_admin:()=>({email:'bureau@exemple.org'}),EUC_V156_contexteAdmin_:()=>({email:'bureau@exemple.org'}),
    EUC_ENT_grist:(m,u,b)=>{db.appels.push([m,u]);
      if(m==='get'&&u==='/tables')return{tables:db.tables.map(id=>({id}))};
      if(m==='post'&&u==='/tables'){db.tables.push(b.tables[0].id);return{}}
      if(m==='get'&&/\/columns$/.test(u))return{columns:[]};
      if(m==='get'&&/\/records$/.test(u))return{records:db.records.map(r=>({id:r.id,fields:Object.assign({},r)}))};
      if(m==='post'&&/\/records$/.test(u)){b.records.forEach(r=>db.records.push(Object.assign({id:next++},r.fields)));return{}}
      if(m==='patch'&&/\/records$/.test(u)){b.records.forEach(r=>Object.assign(db.records.filter(x=>x.id===r.id)[0],r.fields));return{}}
      return{};}};
  vm.createContext(c);vm.runInContext(read('apps-script/EUC_DEV759_SuiviOrdresMission.js'),c);c.db=db;return c;}
const G1={key:'M. PROF FICTIF|3|11',professeur:'M. PROF FICTIF',classe:'1ZZA',classeId:3,periode:'PFMP n°1',periodeId:11,debut:'23/11/2026',fin:'18/12/2026',lignes:[{},{}]};

test('lecture du suivi sans table : liste vide, aucune table créée',()=>{
  const c=serveur();assert.deepEqual(J(c.EUC_DEV759_suiviOrdres({annee:'2026-2027'})),{ok:true,lignes:[]});
  assert.ok(!c.db.appels.some(a=>a[0]!=='get'),'aucune écriture à la lecture');});
test('envoi puis édition du même ordre : une seule ligne, envoi et édition datés, table créée au premier enregistrement',()=>{
  const c=serveur();assert.equal(c.EUC_DEV759_noter_({annee:'2026-2027'},G1,'ENVOI','DEFINITIF'),true);
  c.EUC_DEV759_noter_({annee:'2026-2027'},G1,'EDITION','DEFINITIF');
  assert.deepEqual(c.db.tables,['EUC_ORDRES_MISSION_SUIVI']);assert.equal(c.db.records.length,1);
  const l=J(c.EUC_DEV759_suiviOrdres({annee:'2026-2027'})).lignes[0];
  assert.equal(l.professeur,'M. PROF FICTIF');assert.equal(l.nbEleves,2);assert.equal(l.envoyeLe,'2026-12-10 09:30');assert.equal(l.envoiType,'définitif');assert.equal(l.editeLe,'2026-12-10 09:30');
  assert.equal(J(c.EUC_DEV759_suiviOrdres({annee:'2025-2026'})).lignes.length,0,'filtré par année');});
test('cocher une étape : date enregistrée ; date invalide ou champ inconnu refusés ; décocher efface',()=>{
  const c=serveur();c.EUC_DEV759_noter_({annee:'2026-2027'},G1,'ENVOI','PREVISIONNEL');const id=c.db.records[0].id;
  assert.equal(c.EUC_DEV759_majSuivi({id,champ:'rapporte',valeur:'2026-12-09'}).valeur,'2026-12-09');assert.equal(c.db.records[0].Rapporte_le,'2026-12-09');
  assert.equal(c.db.records[0].Modifie_par,'bureau@exemple.org');
  assert.throws(()=>c.EUC_DEV759_majSuivi({id,champ:'paiement',valeur:'2026-02-30'}),/Date invalide/);
  assert.throws(()=>c.EUC_DEV759_majSuivi({id,champ:'Professeur',valeur:'x'}),/inconnu/);
  c.EUC_DEV759_majSuivi({id,champ:'rapporte',valeur:''});assert.equal(c.db.records[0].Rapporte_le,'');
  c.EUC_DEV759_majSuivi({id,champ:'commentaire',valeur:'  km manquants '});assert.equal(c.db.records[0].Commentaire,'km manquants');});
test('ordre d’affichage : fiches à rapporter d’abord, puis à transmettre, en attente de paiement, terminées',()=>{
  const c=serveur();const r=J(c.EUC_DEV759_trier_([{Classe:'A',Rapporte_le:'x',Transmis_gestion_le:'x',Mis_en_paiement_le:'x'},{Classe:'B',Rapporte_le:'x'},{Classe:'C'},{Classe:'D',Rapporte_le:'x',Transmis_gestion_le:'x'}]));
  assert.deepEqual(r.map(x=>x.Classe),['C','B','D','A']);});
test('suivi en panne : jamais bloquant pour l’envoi',()=>{
  const c=serveur();c.EUC_ENT_grist=()=>{throw new Error('Grist indisponible')};assert.equal(c.EUC_DEV759_noter_({annee:'2026-2027'},G1,'ENVOI','DEFINITIF'),false);});
test('branchements serveur : envoi par courriel et PDF définitif notés, sans double ligne pour un envoi',()=>{
  const s=read('apps-script/EUC_PFMP_DEV370_AdminTools.js');
  assert.match(s,/q\.__depuisEnvoi759=true;mission=EUC_DEV436_pdfMission\(q\)/);
  assert.match(s,/EUC_DEV759_noter_\(q,EUC_DEV440_groupForPdf_\(q\),'ENVOI',prepared\.kind\)/);
  assert.match(s,/if\(kind==='DEFINITIF'&&!q\.__depuisEnvoi759&&typeof EUC_DEV759_noter_==='function'\)EUC_DEV759_noter_\(q,g,'EDITION',kind\)/);});

/* ---------- page : envoi groupé ---------- */
const h=read('apps-script/Ordres_Mission_PFMP_V368.html');
const bloc=h.slice(h.indexOf('/* DEV759 : envoi groupé'),h.indexOf('/* ---- Suivi des retours ---- */'));
function page(reponses){
  const appels=[],files=[];
  const mk=(extra)=>Object.assign({disabled:false,innerHTML:'',textContent:'',className:'',dataset:{}},extra||{});
  const btnLot=mk({dataset:{kind:'DEFINITIF'}}),btnMail=[mk(),mk({disabled:true})],progres=mk(),marques=[mk(),mk(),mk()],suivi={open:false};
  const c={JSON,Object,Array,Number,String,Math,Date,setTimeout:(f)=>{files.push(f);return files.length},clearTimeout(){},
    G:[{key:'a',pdfToken:'t',professeur:'M. UN',classe:'1ZZA',lignes:[1]},{key:'b',pdfToken:'t',professeur:'Mme DEUX',classe:'1ZZA',lignes:[1,2]},{key:'c',pdfToken:'t',professeur:'M. TROIS',classe:'1ZZA',lignes:[1]}],
    Q:{annee:'2026-2027'},MAIL_OPERATION:null,statusEl:mk(),confirm:()=>true,charger759(){},
    missionEmailRequestId_:()=>'req-'+appels.length+'-xxxxxxxxxxxxxxxx',
    busy:(b,on,l)=>{if(on){b.dataset.old=b.innerHTML;b.disabled=true;b.innerHTML='<span class="spinner"></span>'+l}else{b.disabled=false;b.innerHTML=b.dataset.old||''}},
    document:{getElementById:id=>id==='progres759'?progres:id==='suivi759'?suivi:mk(),
      querySelectorAll:q=>q==='.lot759,.mail-mission'?[btnLot].concat(btnMail):q==='.mission'?[0,1,2].map(()=>({querySelector:()=>({value:'Tous_V2'})})):q==='.lot759'?[btnLot]:[],
      querySelector:q=>{const m=q.match(/data-envoi759="(\d+)"/);return m?marques[+m[1]]:null}},
    google:{script:{run:null}}};
  const run=()=>{let ok,ko;const o={withSuccessHandler(f){ok=f;return o},withFailureHandler(f){ko=f;return o},
    EUC_DEV440_sendMissionTransportEmail(p){appels.push(p);const r=reponses[appels.length-1];Promise.resolve().then(()=>r instanceof Error?ko(r):ok({sentAt:'2026-12-10T08:00:00Z'}))}};return o};
  Object.defineProperty(c.google.script,'run',{get:run});
  vm.createContext(c);vm.runInContext(bloc+';this.lancer=lancer759;this.lot=()=>LOT759;',c);
  return {c,appels,btnLot,btnMail,progres,marques};}
const attendre=()=>new Promise(r=>setTimeout(r,20));

(async()=>{
  const p=page([{},new Error('Aucune adresse électronique valide pour ce professeur.'),{}]);
  p.c.lancer(p.btnLot);
  test('envoi groupé : bouton désactivé avec spinner et compteur, autres envois bloqués pendant le lot',()=>{
    assert.equal(p.btnLot.disabled,true);assert.match(p.btnLot.innerHTML,/spinner.*Envoi 1\/3/);assert.equal(p.btnMail[0].disabled,true);assert.ok(p.c.MAIL_OPERATION);});
  await attendre();
  test('envoi groupé : un courriel par professeur, l’un après l’autre ; un échec n’arrête pas les suivants',()=>{
    assert.deepEqual(p.appels.map(x=>x.groupKey),['a','b','c']);assert.ok(p.appels.every(x=>x.missionKind==='DEFINITIF'&&x.modelId==='Tous_V2'&&x.annee==='2026-2027'));
    assert.equal(new Set(p.appels.map(x=>x.requestId)).size,3,'un identifiant de suivi par envoi');
    assert.match(p.marques[0].textContent,/✓ envoyé/);assert.match(p.marques[1].textContent,/✗ Aucune adresse/);assert.match(p.marques[2].textContent,/✓ envoyé/);});
  test('fin du lot : boutons rendus dans leur état initial, bilan affiché',()=>{
    assert.equal(p.btnLot.disabled,false);assert.equal(p.btnMail[0].disabled,false);assert.equal(p.btnMail[1].disabled,true,'un bouton déjà désactivé le reste');
    assert.equal(p.c.MAIL_OPERATION,null);assert.equal(p.c.lot(),null);assert.match(p.progres.textContent,/2 envoyé\(s\), 1 en échec/);});
  const q=page([]);q.c.confirm=()=>false;q.c.lancer(q.btnLot);
  test('envoi groupé annulé à la confirmation : rien n’est envoyé',()=>{assert.equal(q.appels.length,0);assert.equal(q.btnLot.disabled,false);});
  test('page : barre affichée dès deux ordres, suivi avec trois étapes datées, aucun lien en dur',()=>{
    assert.match(h,/results\.innerHTML=\(typeof barre759==='function'\?barre759\(\):''\)\+G\.map/);
    assert.match(h,/\['rapporte','rapporteLe','Rapporté le'\],\['transmis','transmisLe','Transmis au service de gestion le'\],\['paiement','paiementLe','Mis en paiement le'\]/);
    assert.match(h,/EUC_DEV759_majSuivi\(\{id:x\.id,champ:champ,valeur:valeur\}\)/);assert.ok(!/https?:\/\//.test(h.slice(h.indexOf('/* DEV759'),h.indexOf('/* DEV745 : nombre'))));});
  console.log(n+' tests DEV759 réussis');
})().catch(e=>{console.error(e);process.exit(1);});
