export interface ExcelRow {
  rowNum: number;
  A: string; // Produk
  B: string; // Kategori
  C: string; // Cabang
  D: number; // Qty
  E: number; // Omzet
  F: number; // HPP
}

export interface ExcelExercise {
  id: string;
  fn: 'TRIM' | 'SUMIFS' | 'IF' | 'COUNTIF' | 'IFERROR';
  title: string;
  prompt: string;
  hint: string;
  exampleFormula: string;
  expected: string | number;
  xp: number;
}

export const EXCEL_SAMPLE_ROWS: ExcelRow[] = [
  { rowNum: 2, A: '  Beras   5kg  ', B: 'Sembako', C: 'Depok', D: 2, E: 144000, F: 120000 },
  { rowNum: 3, A: 'Susu UHT 1L', B: 'Fresh', C: 'Depok', D: 5, E: 95000, F: 75000 },
  { rowNum: 4, A: 'Minyak 2L', B: 'Sembako', C: 'Bekasi', D: 2, E: 72000, F: 62000 },
  { rowNum: 5, A: 'Daging Ayam 1kg', B: 'Fresh', C: 'Depok', D: 5, E: 210000, F: 170000 },
  { rowNum: 6, A: 'Kopi Sachet', B: 'Minuman', C: 'Bekasi', D: 2, E: 48000, F: 36000 },
  { rowNum: 7, A: 'Daging Ayam 1kg', B: 'Fresh', C: 'Bekasi', D: 4, E: 168000, F: 136000 },
  { rowNum: 8, A: 'Teh Botol 450ml', B: 'Minuman', C: 'Depok', D: 15, E: 120000, F: 90000 },
  { rowNum: 9, A: 'Keju Cheddar', B: 'Fresh', C: 'Tangerang', D: 0, E: 0, F: 0 },
];

export const EXCEL_EXERCISES: ExcelExercise[] = [
  {
    id: 'xl_trim',
    fn: 'TRIM',
    title: 'Bersihkan Spasi Produk',
    prompt: 'Sel A2 berisi "  Beras   5kg  " dengan spasi berlebih. Tulis rumus TRIM untuk merapikan teks di sel A2.',
    hint: 'Gunakan format =TRIM(A2)',
    exampleFormula: '=TRIM(A2)',
    expected: 'Beras 5kg',
    xp: 25,
  },
  {
    id: 'xl_sumifs',
    fn: 'SUMIFS',
    title: 'Omzet Fresh di Depok',
    prompt: 'Hitung total Omzet (E2:E9) khusus Kategori "Fresh" (B2:B9) dan Cabang "Depok" (C2:C9) memakai SUMIFS.',
    hint: 'Format: =SUMIFS(E2:E9, B2:B9, "Fresh", C2:C9, "Depok") — pemisah koma (,) atau titik koma (;) keduanya didukung.',
    exampleFormula: '=SUMIFS(E2:E9, B2:B9, "Fresh", C2:C9, "Depok")',
    expected: 305000,
    xp: 30,
  },
  {
    id: 'xl_if',
    fn: 'IF',
    title: 'Klasifikasi Struk Besar',
    prompt: 'Cek Omzet baris 5 (sel E5 = 210000). Jika E5>=150000 tampilkan "Besar", jika tidak tampilkan "Reguler".',
    hint: 'Gunakan =IF(E5>=150000, "Besar", "Reguler")',
    exampleFormula: '=IF(E5>=150000, "Besar", "Reguler")',
    expected: 'Besar',
    xp: 25,
  },
  {
    id: 'xl_countif',
    fn: 'COUNTIF',
    title: 'Jumlah Transaksi Depok',
    prompt: 'Hitung berapa banyak transaksi yang terjadi di cabang "Depok" pada rentang C2:C9 menggunakan COUNTIF.',
    hint: 'Format: =COUNTIF(C2:C9, "Depok")',
    exampleFormula: '=COUNTIF(C2:C9, "Depok")',
    expected: 4,
    xp: 25,
  },
  {
    id: 'xl_iferror',
    fn: 'IFERROR',
    title: 'Cegah Error #DIV/0!',
    prompt: 'Pada baris 9, Qty (D9) bernilai 0 sehingga E9/D9 menghasilkan #DIV/0!. Bungkus E9/D9 dengan IFERROR agar menampilkan 0.',
    hint: 'Gunakan =IFERROR(E9/D9, 0)',
    exampleFormula: '=IFERROR(E9/D9, 0)',
    expected: 0,
    xp: 30,
  },
];

type CellValue = string | number | boolean;

export interface EvalResult {
  ok: boolean;
  value: CellValue;
  error?: string;
}

class FormulaError extends Error {
  code: string;
  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

const COLS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
type ColKey = (typeof COLS)[number];

function getCellValue(ref: string, rows: ExcelRow[]): CellValue {
  const clean = ref.replace(/\$/g, '').toUpperCase();
  const match = clean.match(/^([A-F])(\d+)$/);
  if (!match) throw new FormulaError('#REF!');
  const col = match[1] as ColKey;
  const rowNum = Number(match[2]);
  const row = rows.find((r) => r.rowNum === rowNum);
  if (!row) throw new FormulaError('#REF!');
  return row[col];
}

function getRangeValues(rangeStr: string, rows: ExcelRow[]): CellValue[] {
  const clean = rangeStr.replace(/\$/g, '').toUpperCase().trim();
  const match = clean.match(/^([A-F])(\d+):([A-F])(\d+)$/);
  if (!match) {
    // Support full column reference like E:E
    const colOnly = clean.match(/^([A-F]):([A-F])$/);
    if (colOnly && colOnly[1] === colOnly[2]) {
      const col = colOnly[1] as ColKey;
      return rows.map((r) => r[col]);
    }
    throw new FormulaError('#REF!');
  }
  const c1 = COLS.indexOf(match[1] as ColKey);
  const r1 = Number(match[2]);
  const c2 = COLS.indexOf(match[3] as ColKey);
  const r2 = Number(match[4]);
  if (c1 < 0 || c2 < 0) throw new FormulaError('#REF!');

  const out: CellValue[] = [];
  for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
    const row = rows.find((x) => x.rowNum === r);
    if (!row) continue;
    for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
      out.push(row[COLS[c]]);
    }
  }
  return out;
}

function splitTopLevelArgs(inner: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inQuote = false;

  for (let i = 0; i < inner.length; i++) {
    const ch = inner[i];
    if (ch === '"') {
      inQuote = !inQuote;
      current += ch;
    } else if (!inQuote && ch === '(') {
      depth++;
      current += ch;
    } else if (!inQuote && ch === ')') {
      depth--;
      current += ch;
    } else if (!inQuote && depth === 0 && (ch === ',' || ch === ';')) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim() !== '' || args.length > 0) {
    args.push(current.trim());
  }
  return args;
}

function matchesCriterion(val: CellValue, crit: CellValue): boolean {
  const cStr = String(crit).trim();
  const opMatch = cStr.match(/^(>=|<=|<>|!=|>|<|=)(.*)$/);
  if (opMatch) {
    const op = opMatch[1];
    const rhsRaw = opMatch[2].trim();
    const lhsNum = Number(val);
    const rhsNum = Number(rhsRaw);
    const bothNum = !Number.isNaN(lhsNum) && !Number.isNaN(rhsNum) && rhsRaw !== '';
    const a = bothNum ? lhsNum : String(val).toLowerCase();
    const b = bothNum ? rhsNum : rhsRaw.toLowerCase();
    if (op === '>=') return a >= b;
    if (op === '<=') return a <= b;
    if (op === '>') return a > b;
    if (op === '<') return a < b;
    if (op === '<>' || op === '!=') return a !== b;
    return a === b;
  }
  if (typeof val === 'number' && typeof crit === 'number') {
    return val === crit;
  }
  return String(val).trim().toLowerCase() === cStr.toLowerCase();
}

function findTopLevelOperator(expr: string, ops: string[]): { idx: number; op: string } | null {
  let depth = 0;
  let inQuote = false;
  // Scan right-to-left for left-associative arithmetic
  for (let i = expr.length - 1; i >= 0; i--) {
    const ch = expr[i];
    if (ch === '"') {
      inQuote = !inQuote;
      continue;
    }
    if (inQuote) continue;
    if (ch === ')') depth++;
    else if (ch === '(') depth--;
    else if (depth === 0) {
      for (const op of ops) {
        if (expr.slice(i - op.length + 1, i + 1) === op) {
          const startIdx = i - op.length + 1;
          // Ignore leading unary + / -
          if (startIdx === 0 && (op === '+' || op === '-')) continue;
          // Avoid splitting >=, <=, <> when looking for =, <, >
          if (op.length === 1 && (op === '=' || op === '>' || op === '<')) {
            const prev = expr[startIdx - 1];
            const next = expr[startIdx + 1];
            if (prev === '>' || prev === '<' || prev === '!' || next === '=' || next === '>') {
              continue;
            }
          }
          return { idx: startIdx, op };
        }
      }
    }
  }
  return null;
}

function evalExpr(raw: string, rows: ExcelRow[]): CellValue {
  const expr = raw.trim();
  if (!expr) throw new FormulaError('#VALUE!');

  // Unwrap enclosing parentheses if balanced
  if (expr.startsWith('(') && expr.endsWith(')')) {
    let depth = 0;
    let inQuote = false;
    let wrapsAll = true;
    for (let i = 0; i < expr.length - 1; i++) {
      const ch = expr[i];
      if (ch === '"') inQuote = !inQuote;
      else if (!inQuote && ch === '(') depth++;
      else if (!inQuote && ch === ')') {
        depth--;
        if (depth === 0) {
          wrapsAll = false;
          break;
        }
      }
    }
    if (wrapsAll) return evalExpr(expr.slice(1, -1), rows);
  }

  // String literal
  if (expr.startsWith('"') && expr.endsWith('"') && expr.slice(1, -1).indexOf('"') === -1) {
    return expr.slice(1, -1);
  }

  // Boolean literal
  if (expr.toUpperCase() === 'TRUE') return true;
  if (expr.toUpperCase() === 'FALSE') return false;

  // Number literal
  if (/^-?\d+(\.\d+)?$/.test(expr)) {
    return Number(expr);
  }

  // Comparison operators (lowest precedence)
  const cmp = findTopLevelOperator(expr, ['>=', '<=', '<>', '!=', '=', '>', '<']);
  if (cmp) {
    const left = evalExpr(expr.slice(0, cmp.idx), rows);
    const right = evalExpr(expr.slice(cmp.idx + cmp.op.length), rows);
    const bothNum = typeof left === 'number' && typeof right === 'number';
    const a = bothNum ? left : String(left).toLowerCase();
    const b = bothNum ? right : String(right).toLowerCase();
    switch (cmp.op) {
      case '>=': return a >= b;
      case '<=': return a <= b;
      case '>': return a > b;
      case '<': return a < b;
      case '<>':
      case '!=': return a !== b;
      case '=': return a === b;
    }
  }

  // Addition / Subtraction
  const addSub = findTopLevelOperator(expr, ['+', '-']);
  if (addSub) {
    const left = Number(evalExpr(expr.slice(0, addSub.idx), rows));
    const right = Number(evalExpr(expr.slice(addSub.idx + 1), rows));
    if (Number.isNaN(left) || Number.isNaN(right)) throw new FormulaError('#VALUE!');
    return addSub.op === '+' ? left + right : left - right;
  }

  // Multiplication / Division
  const mulDiv = findTopLevelOperator(expr, ['*', '/']);
  if (mulDiv) {
    const left = Number(evalExpr(expr.slice(0, mulDiv.idx), rows));
    const right = Number(evalExpr(expr.slice(mulDiv.idx + 1), rows));
    if (Number.isNaN(left) || Number.isNaN(right)) throw new FormulaError('#VALUE!');
    if (mulDiv.op === '/') {
      if (right === 0) throw new FormulaError('#DIV/0!');
      return left / right;
    }
    return left * right;
  }

  // Function call
  const fnMatch = expr.match(/^([A-Za-z_][A-Za-z0-9_]*)\(([\s\S]*)\)$/);
  if (fnMatch) {
    const fnName = fnMatch[1].toUpperCase();
    const args = splitTopLevelArgs(fnMatch[2]);

    switch (fnName) {
      case 'TRIM': {
        if (args.length !== 1) throw new FormulaError('#VALUE!');
        const val = String(evalExpr(args[0], rows));
        return val.trim().replace(/\s+/g, ' ');
      }
      case 'UPPER': {
        if (args.length !== 1) throw new FormulaError('#VALUE!');
        return String(evalExpr(args[0], rows)).toUpperCase();
      }
      case 'LOWER': {
        if (args.length !== 1) throw new FormulaError('#VALUE!');
        return String(evalExpr(args[0], rows)).toLowerCase();
      }
      case 'LEN': {
        if (args.length !== 1) throw new FormulaError('#VALUE!');
        return String(evalExpr(args[0], rows)).length;
      }
      case 'IF': {
        if (args.length < 2 || args.length > 3) throw new FormulaError('#VALUE!');
        const cond = evalExpr(args[0], rows);
        const truthy = typeof cond === 'boolean' ? cond : Boolean(cond);
        if (truthy) return evalExpr(args[1], rows);
        return args[2] !== undefined ? evalExpr(args[2], rows) : false;
      }
      case 'IFERROR': {
        if (args.length !== 2) throw new FormulaError('#VALUE!');
        try {
          return evalExpr(args[0], rows);
        } catch {
          return evalExpr(args[1], rows);
        }
      }
      case 'SUM': {
        let total = 0;
        for (const a of args) {
          if (a.includes(':')) {
            for (const v of getRangeValues(a, rows)) {
              if (typeof v === 'number') total += v;
            }
          } else {
            const v = Number(evalExpr(a, rows));
            if (!Number.isNaN(v)) total += v;
          }
        }
        return total;
      }
      case 'AVERAGE': {
        const nums: number[] = [];
        for (const a of args) {
          if (a.includes(':')) {
            for (const v of getRangeValues(a, rows)) {
              if (typeof v === 'number') nums.push(v);
            }
          } else {
            const v = Number(evalExpr(a, rows));
            if (!Number.isNaN(v)) nums.push(v);
          }
        }
        if (!nums.length) throw new FormulaError('#DIV/0!');
        return nums.reduce((acc, n) => acc + n, 0) / nums.length;
      }
      case 'COUNTIF': {
        if (args.length !== 2) throw new FormulaError('#VALUE!');
        const rangeVals = getRangeValues(args[0], rows);
        const crit = evalExpr(args[1], rows);
        return rangeVals.filter((v) => matchesCriterion(v, crit)).length;
      }
      case 'COUNTIFS': {
        if (args.length < 2 || args.length % 2 !== 0) throw new FormulaError('#VALUE!');
        const pairs: { vals: CellValue[]; crit: CellValue }[] = [];
        for (let i = 0; i < args.length; i += 2) {
          pairs.push({ vals: getRangeValues(args[i], rows), crit: evalExpr(args[i + 1], rows) });
        }
        const len = pairs[0].vals.length;
        let count = 0;
        for (let i = 0; i < len; i++) {
          if (pairs.every((p) => matchesCriterion(p.vals[i], p.crit))) count++;
        }
        return count;
      }
      case 'SUMIF': {
        if (args.length < 2 || args.length > 3) throw new FormulaError('#VALUE!');
        const rangeVals = getRangeValues(args[0], rows);
        const crit = evalExpr(args[1], rows);
        const sumVals = args[2] ? getRangeValues(args[2], rows) : rangeVals;
        let total = 0;
        for (let i = 0; i < rangeVals.length; i++) {
          if (matchesCriterion(rangeVals[i], crit) && typeof sumVals[i] === 'number') {
            total += sumVals[i] as number;
          }
        }
        return total;
      }
      case 'SUMIFS': {
        if (args.length < 3 || (args.length - 1) % 2 !== 0) throw new FormulaError('#VALUE!');
        const sumVals = getRangeValues(args[0], rows);
        const pairs: { vals: CellValue[]; crit: CellValue }[] = [];
        for (let i = 1; i < args.length; i += 2) {
          pairs.push({ vals: getRangeValues(args[i], rows), crit: evalExpr(args[i + 1], rows) });
        }
        let total = 0;
        for (let i = 0; i < sumVals.length; i++) {
          if (pairs.every((p) => matchesCriterion(p.vals[i], p.crit)) && typeof sumVals[i] === 'number') {
            total += sumVals[i] as number;
          }
        }
        return total;
      }
      default:
        throw new FormulaError('#NAME?');
    }
  }

  // Cell reference
  if (/^\$?[A-Fa-f]\$?\d+$/.test(expr)) {
    return getCellValue(expr, rows);
  }

  throw new FormulaError('#NAME?');
}

export function evaluateExcelFormula(formula: string, rows: ExcelRow[]): EvalResult {
  const trimmed = formula.trim();
  if (!trimmed) {
    return { ok: false, value: '', error: 'Ketik rumus Excel terlebih dahulu (awali dengan =).' };
  }
  if (!trimmed.startsWith('=')) {
    return { ok: false, value: '', error: 'Rumus Excel wajib diawali tanda sama dengan (=).' };
  }
  try {
    const val = evalExpr(trimmed.slice(1), rows);
    return { ok: true, value: val };
  } catch (err) {
    if (err instanceof FormulaError) {
      return { ok: false, value: err.code, error: `Error Excel: ${err.code}` };
    }
    return { ok: false, value: '#ERROR!', error: 'Format rumus belum valid.' };
  }
}

export function checkExcelExercise(
  formula: string,
  exercise: ExcelExercise,
  rows: ExcelRow[]
): { passed: boolean; result: EvalResult; feedback: string } {
  const result = evaluateExcelFormula(formula, rows);
  if (!result.ok) {
    return {
      passed: false,
      result,
      feedback: result.error || 'Rumus belum valid.',
    };
  }

  const fnRegex = new RegExp(`\\b${exercise.fn}\\s*\\(`, 'i');
  if (!fnRegex.test(formula)) {
    return {
      passed: false,
      result,
      feedback: `Hasilnya ${String(result.value)}, tapi latihan ini meminta penggunaan fungsi ${exercise.fn}().`,
    };
  }

  const expected = exercise.expected;
  const matched =
    typeof expected === 'number'
      ? typeof result.value === 'number' && Math.abs(result.value - expected) < 0.001
      : String(result.value).trim().toLowerCase() === String(expected).trim().toLowerCase();

  if (!matched) {
    return {
      passed: false,
      result,
      feedback: `Hasil rumusmu "${String(result.value)}", belum sesuai target (${String(expected)}). Cek lagi sel atau kriterianya.`,
    };
  }

  return {
    passed: true,
    result,
    feedback: `Tepat! Rumus ${exercise.fn}() menghasilkan "${String(result.value)}" sesuai target.`,
  };
}
