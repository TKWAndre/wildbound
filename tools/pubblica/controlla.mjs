// Ultimo controllo prima di pubblicare: niente sorgenti, strumenti, commenti, nomi interni o indirizzi email.
import fs from 'fs'; import path from 'path';
const dir = process.argv[2] || 'dist', bad = [];
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(dir).map(f => path.relative(dir, f));
const OK = /^(index\.html|style\.css|sw\.js|manifest\.webmanifest|_headers|404\.html|robots\.txt|js\/\w+\.js|icons\/[\w-]+\.png|assets\/(mons|hero|npc)\/\w+\.png)$/;
for (const f of files) {
  if (!OK.test(f)) bad.push('file non previsto: ' + f);
  if (/\.png$/.test(f)) continue;
  const s = fs.readFileSync(path.join(dir, f), 'utf8');
  if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(s)) bad.push('indirizzo email in ' + f);
  if (/sk_live|sk_test|service_role|AIza[\w-]{30}|gh[pousr]_\w{30}|BEGIN [A-Z ]*PRIVATE KEY/.test(s)) bad.push('segreto in ' + f);
  if (/^js\//.test(f) && /loadSave|makeMon|startWorld|SAVE_KEY|window\.WB|sourceMappingURL/.test(s)) bad.push('nomi interni in ' + f);
}
const sw = fs.readFileSync(dir + '/sw.js', 'utf8'), list = JSON.parse(sw.match(/const ASSETS = (\[.*?\]);/s)[1].replace(/'/g, '"'));
for (const a of list) if (a !== './' && !files.includes(a)) bad.push('manca ' + a);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`controllo superato: ${files.length} file`);
