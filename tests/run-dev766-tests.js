'use strict';
/* DEV766 : remplacement du calendrier d'une seule formation (Grist simulé du générateur de plannings). */
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('assert');
const root = path.join(__dirname, '..'), read = p => fs.readFileSync(path.join(root, p), 'utf8');
const J = x => JSON.parse(JSON.stringify(x));
let n = 0; const test = (nom, fn) => { fn(); n++; console.log('ok - ' + nom); };
const base = read('tests/run-dev610-plannings-tests.js').split('const { k } = grist();')[0].replace(/__dirname/g, JSON.stringify(__dirname));
const grist = new Function('require', base + ';return { grist, sec };')(require), sec = grist.sec;
const TEXTE = ['18/01/2027 → 05/02/2027', '08/03/2027 → 19/03/2027', '30/03/2027 → 09/04/2027', '03/05/2027 → 05/05/2027 = 8 h', '10/05/2027 → 14/05/2027', '31/05/2027 → 11/06/2027',
  '28/06/2027 → 09/07/2027', '12/07/2027 → 13/07/2027 = 8 h', '30/08/2027 → 03/09/2027', '09/09/2027 → 10/09/2027 = 8 h', '13/09/2027 → 17/09/2027'].join('\n');
const P = (id, formation, niveau, type, d, f, x) => ({ id, fields: Object.assign({ Annee_scolaire: '2026-2027', Type: type, Date_debut: sec(d), Date_fin: sec(f), Formation: formation, Niveau: niveau, Classes_concernees: [], Actif: true }, x) });
const monter = plus => {
  const g = grist.grist({ periodes: [P(1, 'Ducretet', 'TSEC', 'ENT.', '2026-11-16', '2026-11-20'), P(2, 'Ducretet', 'TSEC', 'ENT.', '2027-05-07', '2027-05-07'), P(3, 'Ducretet', 'TSEC', 'VISITE', '2027-02-15', '2027-02-19'), P(4, 'BACHELOR', 'IP', 'ENT.', '2027-02-08', '2027-02-12')].concat(plus || []) });
  vm.runInContext(read('apps-script/EUC_DEV766_CalendrierFormation.js'), g.k);
  g.tables.EUC_ACCES_FORMULAIRES_PFMP = g.tables.EUC_ACCES_FORMULAIRES_PFMP || []; g.tables.EUC_AFFECTATIONS_SUIVI_PFMP = g.tables.EUC_AFFECTATIONS_SUIVI_PFMP || [];
  return g;
};
const Q = { annee: '2026-2027', ligne: 'TSEC', texte: TEXTE, heuresJour: '7' };

test('calcul : 76 jours, 539 h, 7 jours à 8 h, 17 périodes, fériés exclus', () => {
  const c = J(monter().k.EUC_DEV766_calculer_(TEXTE, 7));
  assert.deepStrictEqual([c.joursCours, c.total, c.joursEntreprise, c.debut, c.fin, Object.keys(c.speciales).length], [76, 539, 95, '2027-01-18', '2027-09-17', 7]);
  assert.deepStrictEqual([c.periodes.filter(p => p.type === 'COURS').length, c.periodes.filter(p => p.type === 'ENT.').length], [9, 8]);
  assert.ok(c.periodes.some(p => p.debut === '2027-06-28' && p.fin === '2027-07-13'), '7 h et 8 h dans la même période');
});
test('saisie : ligne illisible, date inexistante, doublon, heures et fin inversée refusées ; autre type accepté', () => {
  const f = monter().k.EUC_DEV766_calculer_;
  assert.throws(() => f('lundi prochain', 7), /Ligne 1 illisible/); assert.throws(() => f('31/02/2027', 7), /inexistante/);
  assert.throws(() => f('18/01/2027\n18/01/2027', 7), /en double/); assert.throws(() => f('18/01/2027 = 9 h', 7), /entre 1 et 8/);
  assert.throws(() => f('20/01/2027 → 18/01/2027', 7), /précède/); assert.throws(() => f('', 7), /Aucun jour/);
  assert.ok(J(f('18/01/2027 au 19/01/2027\nVISITE 15/02/2027 → 19/02/2027', 7)).periodes.some(p => p.type === 'VISITE'));
});
test('aperçu sans écriture ; remplacement limité à la formation, anciennes périodes désactivées, relance sans doublon', () => {
  const g = monter(); g.k.EUC_DEV610_charger({ annee: '2026-2027' });
  g.k.EUC_DEV610_enregistrerVersion({ annee: '2026-2027', numero: 0, commentaire: 'essai', periodes: [{ ligne: 'TSEC', type: 'ENT.', debut: '2026-11-16', fin: '2026-11-20' }, { ligne: 'BACHELOR_IP', type: 'ENT.', debut: '2027-02-08', fin: '2027-02-12' }] });
  const avant = J(g.tables), a = g.k.EUC_DEV766_apercu(Q); assert.deepStrictEqual(J(g.tables), avant, 'aperçu en lecture seule');
  assert.deepStrictEqual([a.creer.length, a.gardees.map(x => x.id).join(), a.desactiver.map(x => x.id).join(), a.dossiers], [16, '2', '1,3', 0]);
  assert.throws(() => g.k.EUC_DEV766_remplacer(Object.assign({ empreinte: a.empreinte }, Q)), /Confirmation/);
  assert.throws(() => g.k.EUC_DEV766_remplacer(Object.assign({ empreinte: 'x', confirmation: 'REMPLACER' }, Q)), /relancez l’aperçu/);
  const r = g.k.EUC_DEV766_remplacer(Object.assign({ empreinte: a.empreinte, confirmation: 'REMPLACER' }, Q));
  assert.deepStrictEqual([r.creees, r.desactivees, r.gardees, r.total], [16, 2, 1, 539]);
  const pp = g.tables.Planning_Periodes; assert.deepStrictEqual(pp.slice(0, 4).map(x => x.fields.Actif), [false, true, false, true]); assert.deepStrictEqual(J(pp[3]), avant.Planning_Periodes[3], 'Bachelor intact');
  const d = J(g.k.EUC_DEV610_charger({ annee: '2026-2027' })), v = d.versions[d.versions.length - 1];
  assert.deepStrictEqual([v.periodes.filter(p => p.ligne === 'TSEC').length, v.periodes.filter(p => p.ligne === 'BACHELOR_IP').length, d.versions.length], [17, 1, 1]);
  assert.deepStrictEqual([d.formations.TSEC.debut, d.formations.TSEC.fin], ['2027-01-18', '2027-09-17']);
  assert.deepStrictEqual(d.heures.filter(h => h.ligne === 'TSEC' && h.hj === 8).map(h => h.date).sort(), ['2027-05-03', '2027-05-04', '2027-05-05', '2027-07-12', '2027-07-13', '2027-09-09', '2027-09-10']);
  const b = g.k.EUC_DEV766_apercu(Q); assert.deepStrictEqual([b.creer.length, b.desactiver.length, b.gardees.length], [0, 0, 17]);
  assert.ok(!g.calls.some(c => c.method === 'delete'));
});
test('refus : dossier lié à une ancienne période, classe scolaire', () => {
  const g = monter(); g.tables.EUC_AFFECTATIONS_SUIVI_PFMP.push({ id: 1, fields: { Periode_id: 1 } });
  const a = g.k.EUC_DEV766_apercu(Q); assert.strictEqual(a.dossiers, 1);
  assert.throws(() => g.k.EUC_DEV766_remplacer(Object.assign({ empreinte: a.empreinte, confirmation: 'REMPLACER' }, Q)), /remplacement refusé/);
  assert.ok(g.tables.Planning_Periodes.every(x => x.fields.Actif));
  assert.throws(() => g.k.EUC_DEV766_apercu(Object.assign({}, Q, { ligne: '1CAP' })), /réservé/);
});
test('heures : trois mois après l’année admis, au-delà refusé', () => {
  const s = d => monter().k.EUC_DEV610_enregistrerHeures({ annee: '2026-2027', ligne: 'TSEC', jours: [{ date: d, hj: 8 }] });
  assert.strictEqual(s('2027-09-10').jours, 1); assert.throws(() => s('2027-12-15'), /hors de l’année/);
});
test('page : aperçu obligatoire, boutons avec indicateur et délai, rattrapage du samedi ignoré si calendrier COURS', () => {
  const h = read('apps-script/Plannings_DEV610.html');
  assert.match(h, /id="valider766" disabled/); assert.match(h, /occupe\(this,'Calcul de l’aperçu…','EUC_DEV766_apercu',q/); assert.match(h, /occupe\(this,'Remplacement…','EUC_DEV766_remplacer',q/);
  const src = h.slice(h.indexOf('function etatJour('), h.indexOf('function evLeg(')), k = monter().k;
  const c = { D: { jours: [{ date: '2027-02-06', nature: 'TRAVAILLE' }], vacances: [] }, FERIES: {}, EUC_DEV610_n_: k.EUC_DEV610_n_, EUC_DEV610_estComplementaire_: k.EUC_DEV610_estComplementaire_, EUC_DEV610_nomVacances_: k.EUC_DEV610_nomVacances_, evenement: () => '' };
  vm.createContext(c); vm.runInContext(src, c);
  assert.strictEqual(c.etatJour('2027-02-06', {}, [{ type: 'COURS', debut: '2027-01-18', fin: '2027-02-05' }], {}).c, 'we');
  assert.strictEqual(c.etatJour('2027-02-06', {}, [{ type: 'ENT.', debut: '2027-02-08', fin: '2027-02-12' }], {}).lycee, true);
  assert.ok(h.includes("$('recapFormateurs').innerHTML='';$('recapFormateurs').classList.add('noprint');"), 'pas de page blanche au verso sans formateurs');
  assert.ok(h.includes('body{background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}'), 'couleurs imprimées même sans « Graphiques d’arrière-plan »');
  assert.ok(h.includes('max-width:\'+Math.max(800,mois.length*100+20)+\'px'), 'colonnes étroites');
  for (const m of h.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1].replace(/<\?!?=.*?\?>/g, '""'));
});
console.log('\n' + n + ' tests DEV766 réussis.');
