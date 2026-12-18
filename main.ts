// Fastest Nested JSON Flattener to Dotted CSV (make.fun entry).
// Reads the one /input/<id>.in file (MAKEFUN_INPUT_DIR overrides),
// flattens each row object's nested plain objects into dotted column
// names, and writes /output/<id>.out (MAKEFUN_OUTPUT_DIR overrides):
// header of all column names in JavaScript's default (UTF-16) sort
// order, then one CSV line per row, LF after every line, a field
// quoted exactly when it holds a comma, quote, LF or CR.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

function quote(s) {
  if (s.indexOf(',') < 0 && s.indexOf('"') < 0 &&
      s.indexOf('\n') < 0 && s.indexOf('\r') < 0) return s;
  return '"' + s.replaceAll('"', '""') + '"';
}

// Leaf value -> CSV field text (already quoted where needed).
function cell(v) {
  const t = typeof v;
  if (t === 'string') return quote(v);
  if (t === 'number') return '' + v; // same text as JSON.stringify(v)
  if (t === 'boolean') return v ? 'true' : 'false';
  if (v === null) return '';
  // Array kept whole as compact JSON; that text holds no raw LF/CR
  // (JSON escapes them), so only a comma or quote can force quoting.
  const s = JSON.stringify(v);
  return (s.indexOf(',') < 0 && s.indexOf('"') < 0)
    ? s : '"' + s.replaceAll('"', '""') + '"';
}

const colIndex = new Map(); // column name -> first-seen index
const flatRows = []; // per row: [colIndex, field, colIndex, field, ...]

function walk(obj, prefix, out) {
  for (const k of Object.keys(obj)) {
    const v = obj[k];
    const path = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, path, out); // nested object (empty one adds no column)
    } else {
      let idx = colIndex.get(path);
      if (idx === undefined) {
        idx = colIndex.size;
        colIndex.set(path, idx);
      }
      out.push(idx, cell(v));
    }
  }
}

for (const row of rows) {
  const out = [];
  walk(row, '', out);
  flatRows.push(out);
}

const names = [...colIndex.keys()].sort(); // default UTF-16 order
const n = names.length;
const remap = new Int32Array(n); // first-seen index -> sorted position
for (let i = 0; i < n; i++) remap[colIndex.get(names[i])] = i;

const lines = [names.map(quote).join(',')];
for (const flat of flatRows) {
  const present = flat.length / 2;
  if (n > present * 16) {
    // Very sparse row: sort its few fields by column position and
    // emit the empty runs as comma runs instead of filling n cells.
    const pairs = [];
    for (let i = 0; i < flat.length; i += 2) pairs.push([remap[flat[i]], flat[i + 1]]);
    pairs.sort((a, b) => a[0] - b[0]);
    const parts = [];
    let last = -1;
    for (const [pos, field] of pairs) {
      const gap = pos - last - 1; // empty cells before this field
      if (gap > 0) parts.push(','.repeat(gap - 1));
      parts.push(field);
      last = pos;
    }
    const tail = n - 1 - last; // empty cells after the last field
    if (tail > 0) parts.push(','.repeat(tail - 1));
    lines.push(parts.join(','));
  } else {
    const cells = new Array(n).fill('');
    for (let i = 0; i < flat.length; i += 2) cells[remap[flat[i]]] = flat[i + 1];
    lines.push(cells.join(','));
  }
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
writeFileSync(outDir + '/' + outName, lines.join('\n') + '\n');
