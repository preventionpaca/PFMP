'use strict';
/* DEV751 : carte ouverte depuis le suivi sur la seule entreprise cliquée ; SIRET dans la fiche (carte, book élèves). Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const M=read('apps-script/Cartographie_PFMP_DEV441.html');
const src=M.slice(M.indexOf('/* DEV751 : entreprise ciblée'),M.indexOf('function show(){'));
const ctx=(P)=>{const c={P,String,Number,Object,Array,$:()=>({appendChild(){}}),document:{createElement:()=>({style:{}})},show(){}};vm.createContext(c);vm.runInContext(src,c);return c;};
const pts=[{entreprise:'GARAGE FICTIF',adresse:'1 RUE DES ESSAIS 06000 NICE',siret:'12345678900017'},{entreprise:'GARAGE FICTIF BIS',adresse:'2 AVENUE AUTRE 06200 NICE',siret:'98765432100011'},{entreprise:'ATELIER TEST',adresse:'3 RUE DU TEST 06300 NICE',siret:''}];
test('cible : par SIRET d’abord (même nom proche), sinon nom et adresse ; rien si aucune correspondance',()=>{
  assert.deepEqual(JSON.parse(JSON.stringify(ctx({siret:'98765432100011',focus:'GARAGE FICTIF'}).cible751(pts))).map(x=>x.siret),['98765432100011']);
  assert.equal(ctx({focus:'ATELIER TEST',adr:'3 RUE DU TEST'}).cible751(pts)[0].entreprise,'ATELIER TEST');
  assert.equal(ctx({siret:'11111111111111',focus:'GARAGE FICTIF'}).cible751(pts)[0].entreprise,'GARAGE FICTIF','SIRET inconnu de la carte : repli sur le nom');
  assert.equal(ctx({focus:'INCONNUE SARL'}).cible751(pts),null);});
test('carte : une seule entreprise affichée à l’ouverture depuis le suivi, bouton « Afficher toutes les entreprises de la classe » (indicateur), SIRET dans la fiche',()=>{
  assert.ok(M.includes("let seul751=!TOUS751&&(P.focus||P.adr||P.siret)?cible751(r.points):null;if(seul751)r=Object.assign({},r,{points:seul751"));
  assert.ok(M.includes("Seule l’entreprise sélectionnée est affichée. ")&&M.includes("b.textContent='Afficher toutes les entreprises de la classe';b.onclick=()=>{b.disabled=true;b.innerHTML='<span class=\"spin\"></span>Chargement…';TOUS751=true;show()}"));
  assert.ok(M.includes("(!PARENT&&x.siret?'<br>SIRET '+esc(x.siret):'')"));});
test('suivi : le lien de l’entreprise transmet son SIRET ; le bouton « Carte des lieux de stage » ouvre toujours toute la classe',()=>{
  const s=read('apps-script/Suivi_Enseignants_DEV576.html');
  assert.ok(s.includes(`data-siret="'+esc(f.siret||'')+'"`)&&s.includes("+(a.getAttribute('data-siret')?'&siret='+encodeURIComponent(a.getAttribute('data-siret')):'')"));
  assert.ok(s.includes("document.getElementById('carte').onclick=function(){this.disabled=true;this.textContent='Ouverture de la carte…';ouvrir(carteUrl);};"));});
test('serveur : SIRET gardé pour les personnels seulement (carte du suivi et carte historique), caches renouvelés',()=>{
  const c=read('apps-script/EUC_DEV583_CarteSuivi.js'),b=read('apps-script/EUC_PFMP_DEV538_BookQuotas.js');
  assert.ok(c.includes("if (nominatif) { pt.historique = (pt.historique || []).concat(x.historique); pt.historyLoaded = true; if (x.siret && !pt.siret) pt.siret = x.siret; }"));
  assert.match(c,/EUC_DEV583_VERSION_ = '1\.0\.0-dev\.751'/);assert.ok(b.includes('if(!allowed)delete p.siret;'));});
test('book élèves : SIRET transmis et affiché (liste et fiche) ; book des personnels inchangé',()=>{
  const b=read('apps-script/EUC_PFMP_DEV538_BookQuotas.js'),e=read('apps-script/Book_Entreprises_Eleves_DEV546.html'),a=read('apps-script/Book_Entreprises_DEV538.html');
  assert.ok(b.includes("return{key:publicKey,entreprise:EUC_DEV538_t_(c.entreprise),siret:EUC_DEV538_t_(c.siret).replace(/\\D/g,''),")&&b.includes("return{entreprise:EUC_DEV538_t_(c.entreprise),siret:EUC_DEV538_t_(c.siret),adresse:")&&b.includes("'PUBLIC-BOOK-12'"));
  assert.ok(e.includes("+(x.siret?' · SIRET '+esc(x.siret):'')+")&&e.includes("$('detailAddress').textContent=c.adresse+(c.siret?' · SIRET '+c.siret:'');"));
  assert.ok(a.includes("$('detailAddress').textContent=c.adresse+(c.siret?' · SIRET '+c.siret:'');"));});
console.log('\n'+n+' tests DEV751 réussis.');
