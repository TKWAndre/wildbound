// Rende illeggibile il codice in <cartella>/js: via commenti, nomi e testi in chiaro.
// I file condividono le variabili globali: i nomi si cambiano tutti insieme, poi ogni file viene offuscato.
// --mappa=file scrive vecchi e nuovi nomi, così il bot di collaudo può giocare la versione offuscata. Mai pubblicarla.
import fs from 'fs';
import * as babel from '@babel/core';
import ob from 'javascript-obfuscator';
const dir = process.argv[2] || 'dist';
const order = [...fs.readFileSync(dir + '/index.html', 'utf8').matchAll(/<script src="(js\/[\w.]+)">/g)].map(m => m[1]);
const asts = order.map(f => babel.parseSync(fs.readFileSync(`${dir}/${f}`, 'utf8'), { sourceType: 'script', configFile: false, babelrc: false }));
const map = new Map();
for (const ast of asts) babel.traverse(ast, { Program(p) { for (const n of Object.keys(p.scope.bindings)) if (!map.has(n)) map.set(n, null); p.skip(); } });
[...map.keys()].sort(() => Math.random() - 0.5).forEach((n, i) => map.set(n, '_$' + (i + 46656).toString(36)));
for (const ast of asts) {
  babel.traverse(ast, {
    // gli attrezzi di debug (window.WB) non vanno online
    ExpressionStatement(p) { const l = p.node.expression.left; if (l && l.type === 'MemberExpression' && l.object.name === 'window' && l.property.name === 'WB') p.remove(); },
  });
}
const ext = asts.map(() => null), freeOf = ast => { let g; babel.traverse(ast, { Program(p) { p.scope.crawl(); g = Object.keys(p.scope.globals); } }); return g; };
asts.forEach((a, i) => { ext[i] = freeOf(a).filter(n => !map.has(n)).sort().join(); });
order.forEach((f, i) => {
  const ast = asts[i];
  {
    const todo = [];
    babel.traverse(ast, { Identifier(p) {
      const { node: n, parent: q, key } = p;
      if (!map.has(n.name)) return;
      if ((q.type === 'MemberExpression' || q.type === 'OptionalMemberExpression') && key === 'property' && !q.computed) return;
      if (['ObjectProperty', 'ObjectMethod', 'ClassMethod', 'ClassProperty', 'ClassPrivateMethod'].includes(q.type) && key === 'key' && !q.computed) return;
      if (['LabeledStatement', 'BreakStatement', 'ContinueStatement'].includes(q.type)) return;
      const b = p.scope.getBinding(n.name); if (b && b.scope.path.type !== 'Program') return;
      todo.push([n, q]);
    } });
    for (const [, q] of todo) { const prop = q.type === 'ObjectProperty' ? q : null; if (prop && prop.shorthand) { prop.shorthand = false; prop.key = { type: 'Identifier', name: prop.key.name }; } }
    // {a = 1}: il valore è un AssignmentPattern dentro una proprietà abbreviata
    babel.traverse(ast, { ObjectProperty(p) { if (p.node.shorthand && p.node.value.type === 'AssignmentPattern' && todo.some(([n]) => n === p.node.value.left)) { p.node.shorthand = false; p.node.key = { type: 'Identifier', name: p.node.key.name }; } } });
    const done = new Set(); for (const [n] of todo) if (!done.has(n)) { done.add(n); n.name = map.get(n.name); }
    // riprova: fuori dai nomi cambiati devono restare solo quelli del browser, gli stessi di prima
    const now = new Set(map.values()), left = freeOf(ast).filter(n => !now.has(n)).sort().join();
    if (left !== ext[i]) { console.error(`${f}: nomi rimasti scoperti\n${left}\n${ext[i]}`); process.exit(1); }
  }
  const code = babel.transformFromAstSync(ast, undefined, { configFile: false, babelrc: false, comments: false, compact: true }).code;
  const out = ob.obfuscate(code, {
    compact: true, identifiersPrefix: 'q' + i.toString(36), renameGlobals: false, identifierNamesGenerator: 'mangled-shuffled', simplify: true, target: 'browser',
    stringArray: true, stringArrayThreshold: 0.75, stringArrayEncoding: ['base64'], stringArrayRotate: true, stringArrayShuffle: true, stringArrayWrappersCount: 1, stringArrayIndexShift: true,
    controlFlowFlattening: false, deadCodeInjection: false, selfDefending: false, // rallenterebbero il disegno a 60 fps
  }).getObfuscatedCode();
  fs.writeFileSync(`${dir}/${f}`, out);
});
const mf = process.argv.find(a => a.startsWith('--mappa=')); if (mf) fs.writeFileSync(mf.slice(8), JSON.stringify([...map])); // solo per il collaudo: non va in dist
console.log(`offuscati ${order.length} file, ${map.size} nomi globali cambiati`);
