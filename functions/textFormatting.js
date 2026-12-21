export function table(headers, rows, sep = '  ') {
  const widths = headers.map((h, i) =>
    Math.max(String(h).length, ...rows.map(r => String(r[i] ?? '').length))
  );
  const isNum = headers.map((_, i) =>
    rows.every(r => typeof r[i] === 'number' || r[i] === '')
  );
  const cell = (value, i) =>
    isNum[i] ? String(value).padStart(widths[i]) : String(value).padEnd(widths[i]);
  const fmt = row => row.map(cell).join(sep).trimEnd();

  return ['```', fmt(headers), widths.map(w => '-'.repeat(w)).join(sep), ...rows.map(fmt), '```'].join('\n');
}


const sum = arr => arr.reduce((a, b) => a + b, 0);

export function characteristicsTable(character) {
  const keys = Object.keys(character.baseStats);
  const totals = keys.map(k => character.baseStats[k]);
  const rolled = keys.map(k => sum(character.baseStatsRolls[k]));
  const species = totals.map((t, i) => t - rolled[i]);

  return table(
    ['', ...keys],
    [['Base', ...species], ['Roll', ...rolled], ['Total', ...totals]],
    ' ',
  );
}

export function skillsTable(skills, columns = 1) {
  const items = [...skills]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map(s => [s.specialisation ? `${s.name} (${s.specialisation})` : s.name, s.value]);

  const perColumn = Math.ceil(items.length / columns);
  const headers = [];
  const rows = Array.from({ length: perColumn }, () => []);

  for (let c = 0; c < columns; c++) {
    headers.push('Skill', 'Val');
    for (let r = 0; r < perColumn; r++) {
      const item = items[c * perColumn + r];
      rows[r].push(item?.[0] ?? '', item?.[1] ?? '');
    }
  }
  return table(headers, rows);
}