import fs from 'node:fs';
import path from 'node:path';

const TABLES_DIR = path.join(import.meta.dirname, '../tables');

function validate(name, { dieSize, rows }) {
  let prev = 0;
  for (const { max } of rows) {
    if (max <= prev) throw new Error(`${name}: rows out of order at max=${max}`);
    prev = max;
  }
  if (prev !== dieSize) throw new Error(`${name}: ends at ${prev}, expected ${dieSize}`);
}

// Load every .json file in tables/ once, at startup
const tables = new Map();
for (const file of fs.readdirSync(TABLES_DIR)) {
  if (!file.endsWith('.json')) continue;
  const name = path.basename(file, '.json');
  const table = JSON.parse(fs.readFileSync(path.join(TABLES_DIR, file), 'utf8'));
  validate(name, table);
  tables.set(name, table);
}

export function lookup(name, roll) {
  const table = tables.get(name);
  if (!table) throw new Error(`Unknown table: ${name}`);
  const row = table.rows.find(r => roll <= r.max);
  if (!row) throw new RangeError(`${name}: roll ${roll} is outside the table`);
  return row.result;
}

export function rollOn(name) {
  const table = tables.get(name);
  if (!table) {
    throw new Error(`Unknown table: "${name}". Loaded: ${[...tables.keys()].join(', ')}`);
  }
  const { dieSize } = table;
  const roll = Math.floor(Math.random() * dieSize) + 1;
  return { roll, result: lookup(name, roll) };
}

export function rollUniqueTalents(count, exclude = []) {
  const picked = new Set(exclude);
  const result = [];
  while (result.length < count) {
    const { talent } = rollOn('random_talents').result;
    if (!picked.has(talent)) {
      picked.add(talent);
      result.push(talent);
    }
  }
  return result;
}