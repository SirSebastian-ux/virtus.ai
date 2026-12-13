// Parse standard Markdown tables before applying per-paragraph formatting.
function tableCells(line) {
  const value = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  const cells = value.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim());
  return cells.length >= 2 && cells.length <= 12 ? cells : null;
}

export function exportBlocks(content) {
  const lines = String(content ?? "").split("\n");
  const blocks = [];
  for (let i = 0; i < lines.length; i += 1) {
    const header = tableCells(lines[i]);
    const separator = header && tableCells(lines[i + 1] ?? "");
    if (!separator || separator.length !== header.length || !separator.every((cell) => /^:?-{3,}:?$/.test(cell))) {
      blocks.push({ line: lines[i], index: i });
      continue;
    }
    const rows = [header];
    for (i += 2; i < lines.length; i += 1) {
      const row = tableCells(lines[i]);
      if (!row || row.length !== header.length) break;
      rows.push(row);
    }
    i -= 1;
    blocks.push({ rows });
  }
  return blocks;
}
