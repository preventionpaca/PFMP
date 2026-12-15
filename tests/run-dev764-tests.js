'use strict';
/* DEV764 — Book des entreprises (administration) : liste de prospection, export Excel et PDF. Données fictives. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'Book_Entreprises_DEV538.html'), 'utf8');
let n = 0; const test = (nom, fn) => { fn(); n++; console.log('ok - ' + nom); };
const bloc = (html.match(/<script id="EUC_DEV764_Prospection">([\s\S]*?)<\/script>/) || [])[1];
assert.ok(bloc, 'script DEV764 introuvable');
const ctx = { window: {}, String, Promise, Date }; vm.createContext(ctx); vm.runInContext(bloc, ctx);
const J = x => JSON.parse(JSON.stringify(x));

test('adresse découpée en rue, code postal, ville (Monaco compris) ; ville de la fiche à défaut', () => {
  assert.deepStrictEqual(J(ctx.window.EUC764_decouper('492 ROUTE DE SAINT HOSPICE LIEU DIT LES COMBES 06830 BONSON', 'BONSON')), { rue: '492 ROUTE DE SAINT HOSPICE LIEU DIT LES COMBES', cp: '06830', ville: 'BONSON' });
  assert.deepStrictEqual(J(ctx.window.EUC764_decouper('1 AV PRINCE HEREDITAIRE ALBERT, 98000 MONACO', '')), { rue: '1 AV PRINCE HEREDITAIRE ALBERT', cp: '98000', ville: 'MONACO' });
  assert.deepStrictEqual(J(ctx.window.EUC764_decouper('ZONE INDUSTRIELLE', 'CARROS')), { rue: 'ZONE INDUSTRIELLE', cp: '', ville: 'CARROS' });
  assert.equal(ctx.window.EUC764_decouper('L.I.D. 18 ÈME RUE BP 674 06510 CARROS', '').cp, '06510');
});

test('une ligne par entreprise, responsable le plus récent (premier de la liste), premier téléphone et courriel ; triée ; jamais d’élève', () => {
  const l = J(ctx.window.EUC764_lignes([
    { entreprise: 'GARAGE ZETA', adresse: '2 RUE FICTIVE 06000 NICE', responsables: [{ nom: 'Jean RECENT', telephones: ['04 00 00 00 01', '06 00 00 00 02'], courriels: ['recent@exemple.invalid'] }, { nom: 'Ancien NOM' }],
      historique: [{ eleve: 'ELEVE Fictif' }] },
    { entreprise: 'ATELIER ALPHA', adresse: '5 AVENUE TEST 06200 NICE', responsables: [{ nom: 'Marie TEST', telephone: '04 11 11 11 11 · 04 22 22 22 22', courriel: 'a@exemple.invalid' }] },
    { entreprise: 'SANS CONTACT', adresse: '', ville: 'ANTIBES' },
    { entreprise: '' }]));
  assert.deepStrictEqual(l.map(x => x.entreprise), ['ATELIER ALPHA', 'GARAGE ZETA', 'SANS CONTACT']);
  assert.deepStrictEqual(l[1], { entreprise: 'GARAGE ZETA', rue: '2 RUE FICTIVE', cp: '06000', ville: 'NICE', responsable: 'Jean RECENT', role: 'Responsable', telephone: '04 00 00 00 01', courriel: 'recent@exemple.invalid' });
  assert.equal(l[0].telephone, '04 11 11 11 11'); assert.equal(l[0].courriel, 'a@exemple.invalid');
  assert.deepStrictEqual(l[2], { entreprise: 'SANS CONTACT', rue: '', cp: '', ville: 'ANTIBES', responsable: '', role: '', telephone: '', courriel: '' });
  assert.ok(!JSON.stringify(l).includes('ELEVE'), 'aucun élève');
});

test('sans responsable joignable (convention avec le seul tuteur) : le tuteur le plus récent est repris, rôle indiqué', () => {
  const l = J(ctx.window.EUC764_lignes([
    { entreprise: 'CARROSSERIE FICTIVE', adresse: 'AVENUE TEST 06700 SAINT-LAURENT-DU-VAR', responsables: [], tuteurs: [{ nom: 'Paul TUTEUR', telephones: ['0493000000'], courriels: ['atelier@exemple.invalid'] }] },
    { entreprise: 'NOM SEUL', adresse: '1 RUE A 06000 NICE', responsables: [{ nom: 'Sans Coordonnées' }], tuteurs: [{ nom: 'Tuteur Joignable', courriels: ['t@exemple.invalid'] }] },
    { entreprise: 'RIEN', adresse: '1 RUE B 06000 NICE', responsables: [{ nom: 'Nom Connu' }], tuteurs: [] }]));
  assert.deepStrictEqual([l[0].responsable, l[0].role, l[0].telephone, l[0].courriel], ['Paul TUTEUR', 'Tuteur', '04 93 00 00 00', 'atelier@exemple.invalid']);
  assert.deepStrictEqual([l[1].responsable, l[1].role, l[1].courriel], ['Tuteur Joignable', 'Tuteur', 't@exemple.invalid'], 'un responsable sans coordonnées cède la place au tuteur joignable');
  assert.deepStrictEqual([l[2].responsable, l[2].role, l[2].telephone], ['Nom Connu', 'Responsable', '']);
});

test('téléphones uniformisés (France, +33, Monaco) ; numéro illisible laissé tel quel', () => {
  const f = ctx.window.EUC764_telephone;
  assert.equal(f('0493844220'), '04 93 84 42 20'); assert.equal(f('04.92.02.68.68'), '04 92 02 68 68'); assert.equal(f('06-20-98-30-62'), '06 20 98 30 62');
  assert.equal(f('+33 6 12 34 56 78'), '06 12 34 56 78'); assert.equal(f('0033493000000'), '04 93 00 00 00');
  assert.equal(f('+377 93 15 00 00'), '+377 93 15 00 00'); assert.equal(f('00377612345678'), '+377 6 12 34 56 78');
  assert.equal(f('04 93 / 06 12'), '04 93 / 06 12'); assert.equal(f(''), '');
});

test('administration seulement, mêmes filtres que le Book (toutes les pages), lecture seule', () => {
  assert.match(html, /<button id="prospection764" class="secondary" type="button">Liste prospection<\/button>/);
  assert.match(html, /if\(B\.mode!=='ADMIN'\)\{[^}]*\$\('prospection764'\)\.remove\(\)\}/);
  assert.match(bloc, /var q=query\(true\);q\.page=1;q\.pageSize='ALL';/);
  assert.match(bloc, /\.EUC_DEV538_bookData\(q\)/);
  assert.equal((bloc.match(/google\.script\.run/g) || []).length, 1, 'un seul appel serveur, de lecture');
  assert.ok(!/staffBookData/.test(bloc));
});

test('boutons : indicateur, double clic bloqué, état rétabli (succès, erreur, délai) ; exports Excel (.xlsx) et PDF', () => {
  assert.match(bloc, /function occupe\(b,on,lib\)\{[^}]*b\.disabled=!!on;b\.innerHTML=on\?'<span class="spin"><\/span>'/);
  assert.match(bloc, /\$\('prospection764'\)\.onclick=function\(\)\{var b=\$\('prospection764'\);if\(b\.disabled\)return;occupe\(b,true,'Préparation de la liste…'\)/);
  assert.match(bloc, /withSuccessHandler\(function\(r\)\{if\(fini\)return;fin\(\);/); assert.match(bloc, /withFailureHandler\(function\(e\)\{if\(fini\)return;fin\(\);/);
  assert.match(bloc, /tm=setTimeout\(function\(\)\{if\(fini\)return;fin\(\);alert\('Le serveur n’a pas répondu à temps/);
  assert.match(bloc, /function exporter\(b,format\)\{if\(b\.disabled\)return;occupe\(b,true,'Export…'\)/);
  assert.match(bloc, /xlsx@0\.18\.5/); assert.match(bloc, /window\.XLSX\.writeFile\(wb,nom\('xlsx'\)\)/); assert.match(bloc, /doc\.save\(nom\('pdf'\)\)/);
  assert.match(bloc, /\.catch\(function\(e\)\{if\(fini\)return;fin\(\);statut\('Export impossible/);
  assert.match(html, /<th>Entreprise<\/th><th>Adresse<\/th><th>Code postal<\/th><th>Ville<\/th><th>Contact<\/th><th>Rôle<\/th><th>Téléphone<\/th><th>Courriel<\/th>/);
  assert.match(bloc, /'<tr><td colspan="8" class="muted">Aucune entreprise pour ces filtres\.<\/td><\/tr>'/, 'état vide');
  assert.match(html, /#prospection764Dlg \.directory-table\{min-width:0;font-size:13px\}/, 'tableau lisible sans défilement horizontal');
  assert.match(html, /#prospection764Dlg td:nth-child\(6\),#prospection764Dlg td:nth-child\(7\)\{overflow-wrap:normal;white-space:nowrap\}/, 'rôle et téléphone jamais coupés');
});

console.log('\n' + n + ' tests DEV764 réussis.');
