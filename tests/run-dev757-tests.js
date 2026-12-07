'use strict';
/* DEV757 : plannings — déplacement des blocs à la souris dans la grille. Données fictives. */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
const h=read('apps-script/Plannings_DEV610.html');
function ctx(){
  const plus=(iso,j)=>{const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+j);return d.toISOString().slice(0,10);};
  const SEM=[];for(let i=0;i<20;i++){const l=plus('2027-01-04',7*i);SEM.push({i,lundi:l,vendredi:plus(l,4),vacances:i===6||i===7});}
  const els={};const el=id=>els[id]||(els[id]={hidden:true,textContent:'',classList:{toggle(){},add(){},remove(){}},checked:true});
  const c={JSON,Object,Array,Number,String,Math,SEM,PER:[],MOVE:null,DEFAIRE:[],OCCG:{},LIGNES_G:[{code:'TSEC'}],modifies:0,
    $:el,document:{body:{classList:{add(){},remove(){},toggle(){}}},querySelectorAll:()=>[]},
    EUC_DEV610_plus_:plus,EUC_DEV610_libelleType_:p=>p.type,EUC_DEV610_ordrePeriodes_:(a,b)=>a.debut.localeCompare(b.debut),
    dfr:iso=>iso.slice(8,10)+'/'+iso.slice(5,7)+'/'+iso.slice(0,4),evenement:t=>/^APPEL/.test(t)?'A':'',modifie(){c.modifies++;}};
  vm.createContext(c);
  vm.runInContext(h.match(/function semainesDe\(p\)\{[^\n]*\}/)[0],c);
  vm.runInContext(h.slice(h.indexOf('function retirerSemaines('),h.indexOf("$('selType').onchange")),c);
  vm.runInContext(h.slice(h.indexOf('function modeDeplacer()'),h.indexOf("$('defaire').onclick")),c);
  return c;}
test('un bloc glissé de 3 semaines garde ses jours, emporte ses appels, devient « placé à la main » ; le reste de la ligne est intact',()=>{
  const c=ctx();const ent={ligne:'TSEC',type:'ENT',debut:'2027-01-04',fin:'2027-01-22',origine:'REGLE'},app={ligne:'TSEC',type:'APPEL',debut:'2027-01-05',fin:'2027-01-05'},lyc={ligne:'TSEC',type:'LYCEE',debut:'2027-03-29',fin:'2027-04-02'},autre={ligne:'X',type:'ENT',debut:'2027-01-04',fin:'2027-01-08'};
  c.PER=[ent,app,lyc,autre];c.OCCG={0:{0:{p:ent}}};c.debutDeplacement({l:0,s:0},false);
  assert.deepEqual(c.MOVE.blocs.map(x=>x.type),['ENT','APPEL']);
  c.MOVE.d=3;c.finDeplacement();
  const moved=c.PER.filter(x=>x.ligne==='TSEC'&&x.type==='ENT')[0];
  assert.equal(moved.debut,'2027-01-25');assert.equal(moved.fin,'2027-02-12');assert.equal(moved.origine,'GRILLE');
  assert.equal(c.PER.filter(x=>x.type==='APPEL')[0].debut,'2027-01-26');
  assert.ok(c.PER.includes(lyc)&&c.PER.includes(autre));assert.equal(c.modifies,1);assert.equal(c.DEFAIRE.length,1);});
test('les semaines d’arrivée remplacent ce qui s’y trouvait ; Maj : toute la suite de la ligne part avec le bloc',()=>{
  const c=ctx();const a={ligne:'TSEC',type:'ENT',debut:'2027-01-04',fin:'2027-01-15'},b={ligne:'TSEC',type:'LYCEE',debut:'2027-01-18',fin:'2027-01-29'},z={ligne:'TSEC',type:'ENT',debut:'2027-02-01',fin:'2027-02-05'};
  c.PER=[a,b,z];c.OCCG={0:{0:{p:a}}};c.debutDeplacement({l:0,s:0},false);c.MOVE.d=2;c.finDeplacement();
  assert.deepEqual(c.PER.map(x=>x.type+' '+x.debut+'→'+x.fin).sort(),['ENT 2027-01-18→2027-01-29','ENT 2027-02-01→2027-02-05']);
  assert.ok(!c.PER.some(x=>x.type==='LYCEE'&&x.debut<='2027-01-29'&&x.fin>='2027-01-18'),'le lycée recouvert est retiré');
  const d=ctx();const a2={ligne:'TSEC',type:'ENT',debut:'2027-01-04',fin:'2027-01-08'},b2={ligne:'TSEC',type:'LYCEE',debut:'2027-01-11',fin:'2027-01-15'};
  d.PER=[a2,b2];d.OCCG={0:{0:{p:a2}}};d.debutDeplacement({l:0,s:0},true);assert.equal(d.MOVE.blocs.length,2);d.MOVE.d=4;d.finDeplacement();
  assert.deepEqual(d.PER.map(x=>x.type+' '+x.debut).sort(),['ENT 2027-02-01','LYCEE 2027-02-08']);});
test('hors du planning : refusé sans rien changer ; année suivante et case vide non déplaçables ; annulation du dernier déplacement',()=>{
  const c=ctx();const a={ligne:'TSEC',type:'ENT',debut:'2027-05-03',fin:'2027-05-14'};c.PER=[a];
  c.OCCG={0:{17:{p:a}}};c.debutDeplacement({l:0,s:17},false);c.MOVE.d=5;c.finDeplacement();assert.deepEqual(c.PER,[a]);assert.equal(c.modifies,0);assert.match(c.$('deplInfo').textContent,/annulé/);
  c.OCCG={0:{3:{p:a,suite:true}}};c.debutDeplacement({l:0,s:3},false);assert.equal(c.MOVE,null);assert.match(c.$('deplInfo').textContent,/année suivante/);
  c.OCCG={};c.debutDeplacement({l:0,s:2},false);assert.equal(c.MOVE,null);
  c.OCCG={0:{17:{p:a}}};c.debutDeplacement({l:0,s:17},false);c.MOVE.d=-2;c.finDeplacement();assert.equal(c.PER[0].debut,'2027-04-19');
  c.defaireDeplacement();assert.equal(c.PER[0].debut,'2027-05-03');assert.equal(c.DEFAIRE.length,0);});
test('page : mode « Déplacer les blocs », aperçu, vacances signalées, Échap, Ctrl+Z, sélection inchangée hors du mode, rien dans Grist avant « Enregistrer la version »',()=>{
  assert.ok(h.includes('id="modeDeplacer"')&&h.includes('id="defaire"')&&h.includes('id="deplInfo"'));
  assert.ok(h.includes("if(modeDeplacer()){e.preventDefault();debutDeplacement(c,e.shiftKey);return;}"));
  assert.ok(h.includes("$('grille').addEventListener('pointerover',function(e){if(MOVE){"));
  assert.ok(h.includes("semaine(s) de vacances")&&h.includes("e.key==='Escape'&&MOVE")&&h.includes("(e.key==='z'||e.key==='Z')"));
  const f=h.slice(h.indexOf('function modeDeplacer()'),h.indexOf("$('defaire').onclick"));assert.ok(!/google\.script\.run/.test(f),'aucun appel serveur');});
console.log('\n'+n+' tests DEV757 réussis.');
