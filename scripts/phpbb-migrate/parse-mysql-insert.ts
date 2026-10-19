/** Parser minimal pentru INSERT-uri phpMyAdmin (un singur INSERT per tabel). */

export type SqlRow = string[];

function unescapeMysqlString(raw: string): string {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    const next = raw[++i];
    if (next === undefined) {
      break;
    }
    switch (next) {
      case "n":
        out += "\n";
        break;
      case "r":
        out += "\r";
        break;
      case "t":
        out += "\t";
        break;
      case "0":
        out += "\0";
        break;
      case "Z":
        out += "\x1a";
        break;
      default:
        out += next;
    }
  }
  return out;
}

function readValue(source: string, start: number): { value: string | null; next: number } {
  let i = start;
  while (i < source.length && /\s/.test(source[i]!)) {
    i++;
  }
  if (i >= source.length) {
    return { value: null, next: i };
  }
  const ch = source[i];
  if (ch === "N" && source.slice(i, i + 4) === "NULL") {
    return { value: null, next: i + 4 };
  }
  if (ch === "'") {
    i++;
    let raw = "";
    while (i < source.length) {
      const c = source[i]!;
      if (c === "\\") {
        i++;
        if (i < source.length) {
          raw += c + source[i]!;
          i++;
        }
        continue;
      }
      if (c === "'" && source[i + 1] === "'") {
        raw += "'";
        i += 2;
        continue;
      }
      if (c === "'") {
        i++;
        break;
      }
      raw += c;
      i++;
    }
    return { value: unescapeMysqlString(raw), next: i };
  }
  let num = "";
  while (i < source.length && /[0-9.-]/.test(source[i]!)) {
    num += source[i]!;
    i++;
  }
  return { value: num, next: i };
}

function parseRow(source: string, start: number): { row: SqlRow | null; next: number } {
  let i = start;
  while (i < source.length && /\s/.test(source[i]!)) {
    i++;
  }
  if (source[i] !== "(") {
    return { row: null, next: i };
  }
  i++;
  const row: SqlRow = [];
  while (i < source.length) {
    while (i < source.length && /\s/.test(source[i]!)) {
      i++;
    }
    if (source[i] === ")") {
      i++;
      return { row, next: i };
    }
    const { value, next } = readValue(source, i);
    i = next;
    row.push(value ?? "");
    while (i < source.length && /\s/.test(source[i]!)) {
      i++;
    }
    if (source[i] === ",") {
      i++;
      continue;
    }
    if (source[i] === ")") {
      i++;
      return { row, next: i };
    }
    break;
  }
  return { row: null, next: i };
}

function parseSingleInsertBlock(sql: string, valuesIdx: number): { rows: SqlRow[]; end: number } {
  let i = valuesIdx + "VALUES".length;
  const rows: SqlRow[] = [];
  while (i < sql.length) {
    while (i < sql.length && /\s/.test(sql[i]!)) {
      i++;
    }
    if (sql[i] === ";") {
      i++;
      break;
    }
    const { row, next } = parseRow(sql, i);
    i = next;
    if (!row) {
      break;
    }
    rows.push(row);
    while (i < sql.length && /\s/.test(sql[i]!)) {
      i++;
    }
    if (sql[i] === ",") {
      i++;
      continue;
    }
    if (sql[i] === ";") {
      i++;
      break;
    }
  }
  return { rows, end: i };
}

/** Toate blocurile INSERT pentru același tabel (phpMyAdmin le poate fragmenta). */
export function parseMysqlInsertRows(sql: string, tableName: string): SqlRow[] {
  const marker = `INSERT INTO \`${tableName}\``;
  const rows: SqlRow[] = [];
  let searchFrom = 0;
  while (searchFrom < sql.length) {
    const idx = sql.indexOf(marker, searchFrom);
    if (idx === -1) {
      break;
    }
    const valuesIdx = sql.indexOf("VALUES", idx);
    if (valuesIdx === -1) {
      break;
    }
    const block = parseSingleInsertBlock(sql, valuesIdx);
    rows.push(...block.rows);
    searchFrom = block.end;
  }
  return rows;
}
