// Elenca le illustrazioni ancora da generare con Canva (con il prompt pronto) -> tools/canva_queue.tsv
// uso: node tools/make_queue.js
const fs = require('fs'), vm = require('vm'), c = {}; vm.createContext(c);
vm.runInContext(fs.readFileSync('js/data.js', 'utf8') + fs.readFileSync('js/roster.js', 'utf8') + ';this.S=SPECIES;this.D=DEX_ORDER;', c);
const have = new Set(fs.readdirSync('assets/mons').map(f => f.replace('.png', '')));
const media = {}; for (const l of fs.readFileSync('assets/raw/media.tsv', 'utf8').trim().split('\n')) { const [k, m] = l.split('\t'); media[k] = m; }
const STYLE = 'Full body, clean cel-shaded anime illustration, bold dark outlines, plain flat white background, no text, single character.';
const POSE = {
  attack: 'Attacking toward the LEFT in a dynamic action pose with its elemental power.',
  back: 'Seen from BEHIND: rear three-quarter back view, looking toward the upper right, ready to battle.',
  sleep: 'Fast asleep curled up, eyes closed, peaceful, facing LEFT.',
  poison: 'Poisoned: sick purple-tinged face, dizzy, purple bubbles around it, facing LEFT.',
  weak: 'Almost exhausted: panting, drooping, struggling to stand, sweat drops, facing LEFT.',
  fainted: 'Fainted: lying on the ground knocked out with swirly eyes, facing LEFT.',
};
const rows = [['priorita', 'file', 'riferimento', 'prompt']];
const firstArea = new Set(['finnip', 'shellby', 'quackle', 'duneskink', 'starfin', 'leafkit', 'acornib', 'snuffle', 'petalyn', 'fungloom', 'glowbug', 'nightmoth', 'wispette']);
for (const k of c.D) {
  const D = c.S[k];
  if (!have.has(k)) rows.push([firstArea.has(k) ? 2 : 4, k, '', `${D.n}, an original creature: ${D.vis}. ${STYLE}`]);
  for (const p of ['back', 'attack', 'sleep', 'poison', 'weak', 'fainted']) if (!have.has(k + '_' + p))
    rows.push([have.has(k) ? (p === 'back' || p === 'attack' ? 1 : 3) : 5, k + '_' + p, media[k] || '(base)', `Same character as the reference image: ${D.n}. Keep the exact same design, colors and markings. ${POSE[p]} ${STYLE}`]);
}
rows.sort((a, b) => a[0] === 'priorita' ? -1 : b[0] === 'priorita' ? 1 : a[0] - b[0]);
fs.writeFileSync('tools/canva_queue.tsv', rows.map(r => r.join('\t')).join('\n') + '\n');
const cnt = {}; for (const r of rows.slice(1)) cnt[r[0]] = (cnt[r[0]] || 0) + 1;
console.log('da generare:', rows.length - 1, 'per priorita', JSON.stringify(cnt));
