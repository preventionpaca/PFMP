'use strict';
/* DEV754 : tableau du suivi sur toute la largeur ; impression et PDF en A4 paysage sur la largeur d'une page. */
const fs=require('fs'),path=require('path'),assert=require('assert');
const h=fs.readFileSync(path.join(__dirname,'..','apps-script/Suivi_Enseignants_DEV576.html'),'utf8');
let n=0;const test=(nom,fn)=>{fn();n++;console.log('ok - '+nom);};
test('écran : plus de largeur maximale de 1400 px',()=>{assert.ok(h.includes('main{max-width:none;')&&!h.includes('main{max-width:1400px'));});
test('impression : A4 paysage, police et marges réduites',()=>{assert.ok(h.includes('@page{size:A4 landscape;margin:8mm}')&&h.includes('table{font-size:9px}'));});
test('PDF : A4 paysage, colonnes étirées sur 281 mm (largeur utile)',()=>{assert.ok(h.includes("orientation:'landscape',unit:'mm',format:'a4'")&&h.includes('k=281/tot'));});
console.log('\n'+n+' tests DEV754 réussis.');
