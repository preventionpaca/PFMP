'use strict';
/* DEV767 — Book (administration) : enrichir un fichier Excel pour la prospection. Données fictives. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..'), read = p => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('apps-script/Prospection_Fichier_DEV767.html'), book = read('apps-script/Book_Entreprises_DEV538.html');
const bloc = (html.match(/<script id="EUC_DEV767_ProspectionFichier">([\s\S]*?)<\/script>/) || [])[1];
const bloc764 = (book.match(/<script id="EUC_DEV764_Prospection">([\s\S]*?)<\/script>/) || [])[1];
assert.ok(bloc && bloc764, 'scripts DEV767 / DEV764 introuvables');
const J = x => JSON.parse(JSON.stringify(x));
const ctx = { window: {}, String, Promise, Date, Blob, Response, CompressionStream, DecompressionStream, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView, Math, JSON, Object, Number, encodeURIComponent, isFinite, RegExp, Array, Error };
vm.createContext(ctx); vm.runInContext(bloc764, ctx); vm.runInContext(bloc, ctx);
const P = ctx.window.EUC767;
const tests = []; const test = (nom, fn) => tests.push([nom, fn]);
const enc = s => new TextEncoder().encode(s);

/* Classeur fictif : feuille « Lignes de commandes » + macros simulées. */
async function classeur(feuilleXml, extraFeuille) {
  const ct = '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="bin" ContentType="application/vnd.ms-office.vbaProject"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.ms-excel.sheet.macroEnabled.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>';
  const wb = '<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Accueil" sheetId="7" r:id="rId9"/><sheet name="Lignes de commandes" sheetId="12" r:id="rId1"/>' + (extraFeuille ? '<sheet name="Prospection" sheetId="3" r:id="rId8"/>' : '') + '</sheets></workbook>';
  const rels = '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet2.xml"/><Relationship Id="rId8" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet3.xml"/></Relationships>';
  const ss = '<sst><si><t>Libellé tiers de paiement</t></si><si><t>SIRET</t></si><si><r><t>GARAGE </t></r><r><t>FICTIF &amp; FILS</t></r><rPh><t>x</t></rPh></si></sst>';
  const st = '<styleSheet><fonts count="1"><font><sz val="11"/></font></fonts><fills count="1"><fill/></fills><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>';
  const files = [['[Content_Types].xml', ct], ['xl/workbook.xml', wb], ['xl/_rels/workbook.xml.rels', rels], ['xl/sharedStrings.xml', ss], ['xl/styles.xml', st],
    ['xl/worksheets/sheet1.xml', feuilleXml], ['xl/worksheets/sheet2.xml', '<worksheet><sheetData/></worksheet>'], ['xl/worksheets/sheet3.xml', '<worksheet><sheetData/></worksheet>']];
  const blob = await P.ecrireZip([], {}, files.map(([nom, x]) => ({ nom, octets: enc(x) })).concat([{ nom: 'xl/vbaProject.bin', octets: new Uint8Array([1, 2, 3, 250, 251, 0, 7]) }]));
  return new Uint8Array(await blob.arrayBuffer());
}
const FEUILLE = '<worksheet><dimension ref="A1:J5"/><sheetData>' +
  '<row r="1"><c r="C1" t="s"><v>0</v></c><c r="J1" t="s"><v>1</v></c></row>' +
  '<row r="2"><c r="C2" t="s"><v>2</v></c><c r="J2"><v>55208131766522</v></c></row>' +
  '<row r="3"><c r="C3" t="inlineStr"><is><t>AUTRE NOM</t></is></c><c r="J3" t="str"><v>552 081 317 66522</v></c></row>' +
  '<row r="4"><c r="C4" t="inlineStr"><is><t>ZÉRO PERDU</t></is></c><c r="J4"><v>7850080600019</v></c></row>' +
  '<row r="5"><c r="C5" t="inlineStr"><is><t>PARTICULIER</t></is></c></row></sheetData></worksheet>';

test('SIRET : espaces, notation scientifique, zéro de tête perdu, clé de Luhn', () => {
  assert.equal(P.chiffres(' 552 081 317 66522 '), '55208131766522'); assert.equal(P.chiffres('5.5208131766522E+13'), '55208131766522');
  assert.equal(P.chiffres('7850080600019'), '07850080600019'); assert.ok(P.siretValide('55208131766522')); assert.ok(!P.siretValide('55208131766523'));
});
test('lecture : feuille « Lignes de commandes » d’office, colonnes repérées, SIRET distincts (premier nom), lignes sans SIRET ignorées', async () => {
  const cl = await P.ouvrir(await classeur(FEUILLE));
  assert.deepStrictEqual(J(cl.feuilles.map(f => [f.nom, f.chemin])), [['Accueil', 'xl/worksheets/sheet2.xml'], ['Lignes de commandes', 'xl/worksheets/sheet1.xml']]);
  const d = P.feuilleParDefaut(cl.feuilles); assert.equal(d.nom, 'Lignes de commandes');
  const f = await P.lireFeuille(cl, d), et = P.enTete(f);
  assert.deepStrictEqual([et.ligne, et.colSiret, et.colNom], [1, 'J', 'C']);
  assert.deepStrictEqual(J(P.siretsDuFichier(f, et)), [{ siret: '55208131766522', nom: 'GARAGE FICTIF & FILS' }, { siret: '07850080600019', nom: 'ZÉRO PERDU' }]);
});
test('annuaire : adresse sans le code postal, ville, état (actif, établissement fermé, entreprise fermée), introuvable', () => {
  const R = (o, e) => ({ results: [Object.assign({ siren: '552081317', etat_administratif: 'A', nom_complet: 'NOM ANNUAIRE', siege: { siret: '55208131700099' }, matching_etablissements: [Object.assign({ siret: '55208131766522', etat_administratif: 'A', adresse: '2 RUE FICTIVE 06000 NICE', code_postal: '06000', libelle_commune: 'NICE' }, e)] }, o)] });
  assert.deepStrictEqual(J(P.annuaire('55208131766522', R())), { trouve: true, adresse: '2 RUE FICTIVE', cp: '06000', ville: 'NICE', etat: 'Active', nomAnnuaire: 'NOM ANNUAIRE' });
  assert.equal(P.annuaire('55208131766522', R({}, { etat_administratif: 'F' })).etat, 'Établissement fermé');
  assert.equal(P.annuaire('55208131766522', R({ etat_administratif: 'C' })).etat, 'Entreprise fermée');
  assert.equal(P.annuaire('55208131766522', R({ nom_complet: '[NON-DIFFUSIBLE]' })).nomAnnuaire, '');
  assert.deepStrictEqual(J(P.annuaire('55208131766522', { results: [] })), { trouve: false });
});
test('base PFMP : même SIRET, sinon même SIREN ; coordonnées du responsable, à défaut du tuteur ; rien sinon', () => {
  const ix = P.indexBase([
    { entreprise: 'GARAGE FICTIF', siret: '55208131766522', adresse: '2 RUE FICTIVE 06000 NICE', responsables: [{ nom: 'Jean TEST', telephones: ['0493000000'], courriels: ['contact@exemple.invalid'] }] },
    { entreprise: 'ATELIER FICTIF', siret: '78500806000190', adresse: '5 AVENUE TEST 06200 NICE', responsables: [], tuteurs: [{ nom: 'Paul TUTEUR', courriels: ['t@exemple.invalid'] }] },
    { entreprise: 'SANS SIRET', siret: '' }]);
  assert.deepStrictEqual(J(P.contactBase(ix, '55208131766522')), { telephone: '04 93 00 00 00', courriel: 'contact@exemple.invalid', contact: 'Jean TEST', role: 'Responsable', source: 'Base PFMP', adresseBase: '2 RUE FICTIVE 06000 NICE' });
  const s = P.contactBase(ix, '78500806000999'); assert.equal(s.source, 'Base PFMP (autre établissement)'); assert.deepStrictEqual([s.contact, s.role, s.courriel], ['Paul TUTEUR', 'Tuteur', 't@exemple.invalid']);
  assert.equal(P.contactBase(ix, '11111111111111'), null);
});
test('ligne Prospection : annuaire d’abord, adresse de la base à défaut ; lien de recherche internet quand téléphone ou courriel manque', () => {
  const b = { telephone: '04 93 00 00 00', courriel: 'c@exemple.invalid', contact: 'Jean TEST', role: 'Responsable', source: 'Base PFMP', adresseBase: '9 RUE BASE 06100 NICE' };
  const a = P.ligne({ siret: '55208131766522', nom: 'GARAGE' }, { trouve: true, adresse: '2 RUE FICTIVE', cp: '06000', ville: 'NICE', etat: 'Active' }, b);
  assert.deepStrictEqual([a.adresse, a.cp, a.ville, a.source, a.recherche], ['2 RUE FICTIVE', '06000', 'NICE', 'Base PFMP', '']);
  const c = P.ligne({ siret: '55208131766522', nom: 'GARAGE' }, { trouve: false }, b);
  assert.deepStrictEqual([c.adresse, c.cp, c.ville, c.etat], ['9 RUE BASE', '06100', 'NICE', 'Introuvable (voir l’INPI)']);
  const d = P.ligne({ siret: '55208131766522', nom: 'GARAGE & CIE' }, { trouve: true, adresse: 'A', cp: '06000', ville: 'NICE', etat: 'Active' }, null);
  assert.equal(d.source, 'À chercher sur internet'); assert.match(d.recherche, /^https:\/\/www\.google\.com\/search\?q=GARAGE%20%26%20CIE%20NICE%20t%C3%A9l%C3%A9phone$/);
  assert.equal(P.ligne({ siret: '5', nom: 'X' }, { trouve: false, erreur: 'HTTP 400' }, null).etat, 'Non vérifié (HTTP 400)');
});
test('onglet ajouté : feuilles et macros d’origine intactes, onglet « Prospection » lisible, nom déjà pris → « Prospection 2 »', async () => {
  const brut = await classeur(FEUILLE), cl = await P.ouvrir(brut);
  const lignes = [P.ligne({ siret: '55208131766522', nom: 'GARAGE <FICTIF> & "FILS"' }, { trouve: true, adresse: '2 RUE', cp: '06000', ville: 'NICE', etat: 'Active' }, null)];
  const r = await P.ajouterFeuille(cl, lignes, 'Prospection'); assert.equal(r.nom, 'Prospection');
  const cl2 = await P.ouvrir(new Uint8Array(await r.blob.arrayBuffer()));
  assert.deepStrictEqual(J(cl2.feuilles.map(f => f.nom)), ['Accueil', 'Lignes de commandes', 'Prospection']);
  for (const n of ['xl/vbaProject.bin', 'xl/worksheets/sheet1.xml', 'xl/sharedStrings.xml']) {
    const a = cl.entrees.find(e => e.nom === n), b = cl2.entrees.find(e => e.nom === n);
    assert.deepStrictEqual(Buffer.from(b.brut), Buffer.from(a.brut), n + ' recopié octet pour octet'); assert.equal(b.crc, a.crc);
  }
  const nv = cl2.feuilles[2]; assert.equal(nv.chemin, 'xl/worksheets/sheet4.xml');
  const f = await P.lireFeuille(cl2, nv);
  assert.deepStrictEqual(J(['A', 'B', 'E', 'F', 'K', 'L'].map(c => f.lignes[1].cellules[c])), ['GARAGE <FICTIF> & "FILS"', '55208131766522', 'NICE', 'Active', 'À chercher sur internet', 'Rechercher']);
  assert.equal(f.lignes[0].cellules.L, 'Recherche internet');
  const xml = await cl2.lire(nv.chemin); assert.match(xml, /<f>HYPERLINK\(&quot;https:\/\/www\.google\.com\/search\?q=[^<]*&quot;,&quot;Rechercher&quot;\)<\/f>/);
  assert.match(await cl2.lire('[Content_Types].xml'), /<Override PartName="\/xl\/worksheets\/sheet4\.xml" ContentType="application\/vnd\.openxmlformats-officedocument\.spreadsheetml\.worksheet\+xml"\/><\/Types>$/);
  assert.match(cl2.wb, /<sheet name="Prospection" sheetId="13" r:id="rIdP767"\/><\/sheets>/);
  assert.match(await cl2.lire('xl/styles.xml'), /<fonts count="2">.*<font><b\/><sz val="11"\/><\/font><\/fonts>.*<cellXfs count="2">.*fontId="1".*<\/cellXfs>/);
  const cl3 = await P.ouvrir(await classeur(FEUILLE, true)); assert.equal((await P.ajouterFeuille(cl3, lignes, 'Prospection')).nom, 'Prospection 2');
});
test('écran : administration seulement, un seul appel serveur de lecture (toutes années), boutons avec indicateur et état rétabli, délais', () => {
  assert.match(book, /<button id="prospection767" class="secondary" type="button">Enrichir un fichier Excel<\/button>/);
  assert.match(book, /if\(B\.mode!=='ADMIN'\)\{[^}]*\$\('prospection767'\)\.remove\(\);\$\('prospection764'\)\.remove\(\)\}/);
  assert.match(book, /<\?!= EUC_ENT_inclure\('Prospection_Fichier_DEV767'\) \?>\n<\/body><\/html>/);
  assert.match(bloc764, /window\.EUC764_contact=contact;/);
  assert.equal((bloc.match(/google\.script\.run/g) || []).length, 1); assert.match(bloc, /\.EUC_DEV538_bookData\(q\)/);
  assert.match(bloc, /var q=\{annee:'ALL',fenetre:0,mode:'ADMIN',tri:'',page:1,pageSize:'ALL'\}/);
  assert.match(bloc, /function occupe\(b,on,lib\)\{[^}]*b\.disabled=!!on;b\.innerHTML=on\?'<span class="spin"><\/span>'/);
  assert.match(bloc, /if\(E\.enCours\|\|b\.disabled\)return;E\.enCours=true;E\.blob=null;occupe\(b,true,'Préparation…'\)/);
  assert.match(bloc, /finally\{clearTimeout\(limite\);E\.enCours=false;occupe\(b,false\)\}/);
  assert.match(bloc, /setTimeout\(function\(\)\{if\(!fini\)\{fini=true;ko\(new Error\('la base PFMP n’a pas répondu à temps'\)\)\}\},150000\)/);
  assert.match(bloc, /limite=setTimeout\(function\(\)\{E\.stop=true\},20\*60000\)/);
  assert.ok(!/__LIEN_|loucodi|lycee-les-eucalyptus/.test(html), 'aucune adresse de l’application');
  new vm.Script(bloc);
});

(async () => {
  let n = 0;
  for (const [nom, fn] of tests) { try { await fn(); n++; console.log('ok - ' + nom); } catch (e) { console.error('ÉCHEC - ' + nom + '\n' + (e && e.stack || e)); process.exitCode = 1; } }
  console.log('\n' + n + ' tests DEV767 réussis.');
})();
