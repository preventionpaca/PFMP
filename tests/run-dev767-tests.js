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
  assert.deepStrictEqual(J(P.contactBase(ix, '55208131766522')), { telephone: '04 93 00 00 00', courriel: 'contact@exemple.invalid', contact: 'Jean TEST', role: 'Responsable', source: 'Base PFMP', adresseBase: '2 RUE FICTIVE 06000 NICE', site: '' });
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
  assert.deepStrictEqual(J(['A', 'B', 'E', 'F', 'L', 'M'].map(c => f.lignes[1].cellules[c])), ['GARAGE <FICTIF> & "FILS"', '55208131766522', 'NICE', 'Active', 'À chercher sur internet', 'Rechercher']);
  assert.equal(f.lignes[0].cellules.L, 'Source'); assert.equal(f.lignes[0].cellules.I, 'Site internet'); assert.equal(f.lignes[0].cellules.M, 'Recherche internet');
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

/* DEV769 : copier-coller. */
test('collage avec titres : colonnes reconnues (accents, ordre libre), SIRET nettoyé, doublons regroupés, lignes sans SIRET ignorées, ordre conservé', () => {
  const r = P.collage('Entreprise\tN° SIRET\tTél.\tE-mail\tSite internet\r\nGARAGE FICTIF\t552 081 317 66522\t493000000\t\t\r\n"ATELIER\n""TEST"""\t78500806000190\t\tcontact@exemple.invalid\twww.exemple.invalid\r\nSANS SIRET\t\t\t\t\r\nGARAGE FICTIF\t55208131766522\t\tg@exemple.invalid\t\r\n');
  assert.equal(r.entete, true); assert.deepStrictEqual([r.ignorees, r.doublons], [1, 1]);
  assert.deepStrictEqual(J(r.lignes), [
    { siret: '55208131766522', nom: 'GARAGE FICTIF', telephone: '04 93 00 00 00', courriel: 'g@exemple.invalid', site: '', ordre: 0 },
    { siret: '78500806000190', nom: 'ATELIER\n"TEST"', telephone: '', courriel: 'contact@exemple.invalid', site: 'www.exemple.invalid', ordre: 1 }]);
});
test('collage sans titres : SIRET seul, ou colonnes devinées au contenu ; point-virgule accepté ; rien de valable → aucune ligne', () => {
  assert.deepStrictEqual(J(P.collage('55208131766522\n7850080600019\n').lignes.map(x => [x.siret, x.nom])), [['55208131766522', ''], ['07850080600019', '']]);
  const r = P.collage('https://exemple.invalid/contact\t04.93.00.00.00\tGARAGE TEST\t55208131766522\tx@exemple.invalid');
  assert.deepStrictEqual(J(r.lignes[0]), { siret: '55208131766522', nom: 'GARAGE TEST', telephone: '04 93 00 00 00', courriel: 'x@exemple.invalid', site: 'https://exemple.invalid/contact', ordre: 0 });
  assert.equal(P.collage('SIRET;Nom\n55208131766522;GARAGE').lignes[0].nom, 'GARAGE');
  assert.equal(P.collage('Siret\tLibellé maison\n55208131766522\tGARAGE MAISON').lignes[0].nom, 'GARAGE MAISON');
  const v = P.collage('bonjour\n123\n'); assert.deepStrictEqual([v.lignes.length, v.ignorees], [0, 2]);
});
test('compléter les cases vides : valeurs collées gardées, base PFMP pour le reste, nom de l’annuaire si absent', () => {
  const b = { telephone: '04 93 11 11 11', courriel: 'base@exemple.invalid', contact: 'Jean TEST', role: 'Responsable', source: 'Base PFMP', adresseBase: '', site: 'https://base.invalid' };
  const a = { trouve: true, adresse: '2 RUE', cp: '06000', ville: 'NICE', etat: 'Active', nomAnnuaire: 'NOM ANNUAIRE' };
  const o = P.ligne({ siret: '55208131766522', nom: '', telephone: '06 00 00 00 00', courriel: '', site: '' }, a, b);
  assert.deepStrictEqual([o.nom, o.telephone, o.courriel, o.site, o.source, o.recherche], ['NOM ANNUAIRE', '06 00 00 00 00', 'base@exemple.invalid', 'https://base.invalid', 'Fourni + Base PFMP', '']);
  const f = P.ligne({ siret: '55208131766522', nom: 'MON NOM', telephone: '06 00 00 00 00', courriel: 'moi@exemple.invalid', site: 'www.moi.invalid' }, a, b);
  assert.deepStrictEqual([f.nom, f.telephone, f.courriel, f.site, f.source], ['MON NOM', '06 00 00 00 00', 'moi@exemple.invalid', 'www.moi.invalid', 'Fourni']);
  const n = P.ligne({ siret: '55208131766522', nom: '', telephone: '', courriel: '', site: '' }, a, null);
  assert.deepStrictEqual([n.nom, n.source], ['NOM ANNUAIRE', 'À chercher sur internet']); assert.match(n.recherche, /NOM%20ANNUAIRE/);
});
test('collage → nouveau classeur « Prospection » lisible, et texte tabulé à recoller', async () => {
  const l = [P.ligne({ siret: '55208131766522', nom: 'GARAGE\tTEST', telephone: '', courriel: '', site: 'www.x.invalid' }, { trouve: true, adresse: '2 RUE', cp: '06000', ville: 'NICE', etat: 'Active' }, null)];
  const cl = await P.ouvrir(new Uint8Array(await (await P.nouveauClasseur(l)).arrayBuffer()));
  assert.deepStrictEqual(J(cl.feuilles.map(f => [f.nom, f.chemin])), [['Prospection', 'xl/worksheets/sheet1.xml']]);
  const f = await P.lireFeuille(cl, cl.feuilles[0]);
  assert.deepStrictEqual(J(['A', 'B', 'I', 'M'].map(c => f.lignes[1].cellules[c])), ['GARAGE\tTEST', '55208131766522', 'www.x.invalid', 'Rechercher']);
  assert.match(await cl.lire('[Content_Types].xml'), /sheet1\.xml/); assert.match(await cl.lire('_rels/.rels'), /xl\/workbook\.xml/);
  const t = P.tsv(l).split('\n'); assert.equal(t.length, 2); assert.equal(t[0].split('\t').length, 13); assert.equal(t[1].split('\t')[0], 'GARAGE TEST');
});
test('écran collage : bascule de mode, bouton Copier avec indicateur, délai et état rétabli', () => {
  assert.match(html, /<div id="prospection767Modes" role="group"[^>]*><button type="button" class="secondary" data-mode="fichier" aria-pressed="true">Fichier Excel<\/button><button type="button" class="secondary" data-mode="coller" aria-pressed="false">Copier-coller<\/button><\/div>/);
  assert.match(html, /<textarea id="prospection767Texte"/); assert.match(html, /<button id="prospection767Copier" type="button" class="secondary" hidden>Copier le résultat<\/button>/);
  assert.match(bloc, /function mode\(m\)\{if\(E\.enCours\)return;/); assert.match(bloc, /function colle\(\)\{if\(E\.enCours\)return;/);
  assert.match(bloc, /if\(E\.enCours\|\|b\.disabled\|\|!E\.lignes\.length\)return;occupe\(b,true,'Copie…'\)/);
  assert.match(bloc, /tm=setTimeout\(function\(\)\{ko\(new Error\('délai dépassé'\)\)\},10000\)/); assert.match(bloc, /finally\{clearTimeout\(tm\);occupe\(b,false\)\}/);
  assert.match(bloc, /var liste=colleMode\?E\.collage\.lignes\.slice\(\):siretsDuFichier\(E\.f,E\.et\)/);
});

(async () => {
  let n = 0;
  for (const [nom, fn] of tests) { try { await fn(); n++; console.log('ok - ' + nom); } catch (e) { console.error('ÉCHEC - ' + nom + '\n' + (e && e.stack || e)); process.exitCode = 1; } }
  console.log('\n' + n + ' tests DEV767 réussis.');
})();
