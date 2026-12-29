import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

/**
 * Runs infra/partner-sheets/Code.gs in Node against an in-memory spreadsheet. It copies the
 * Google Sheets behaviours that matter here: a leading "=" becomes a formula, a leading
 * apostrophe is dropped, number- and date-like text is converted unless the cell is formatted
 * as text, and dropdown cells reject values outside their list.
 */
type Cell = unknown;
interface Rule {
  list?: string[];
  strict: boolean;
}

const chain = (target: object) =>
  new Proxy(target, {
    get(t, k, self) {
      if (k in t) return Reflect.get(t, k);
      return () => self; // formatting calls such as setFontWeight() change no data
    },
  });

export class FakeSheet {
  cells: Cell[][] = [];
  formats: string[][] = [];
  rules: Rule[][] = [];
  maxRows = 1000;
  maxCols = 26;
  filter: object | null = null;
  constructor(public name: string) {}
  getName = () => this.name;
  getMaxRows = () => this.maxRows;
  getMaxColumns = () => this.maxCols;
  getLastRow = () => {
    for (let r = this.cells.length; r > 0; r--)
      if (this.cells[r - 1]?.some((c) => c !== '' && c !== undefined)) return r;
    return 0;
  };
  getLastColumn = () =>
    Math.max(
      0,
      ...this.cells.map((r) => (r ?? []).findLastIndex((c) => c !== '' && c !== undefined) + 1),
    );
  insertColumnsAfter = (_: number, n: number) => (this.maxCols += n);
  insertRowsAfter = (_: number, n: number) => (this.maxRows += n);
  setFrozenRows = () => {};
  setColumnWidth = () => {};
  getFilter = () => this.filter;
  isRowHiddenByFilter = () => false;
  clear = () => {
    this.cells = [];
    this.formats = [];
  };
  put(r: number, c: number, v: Cell) {
    const rule = this.rules[r]?.[c];
    if (rule?.list && rule.strict && v !== '' && !rule.list.includes(String(v)))
      throw new Error(`Data validation: ${String(v)} is not allowed in ${this.name}`);
    let out = v ?? '';
    if (typeof out === 'string') {
      if (out.startsWith('=')) out = { formula: out };
      else if (out.startsWith("'")) out = out.slice(1);
      else if (this.formats[r]?.[c] !== '@') {
        if (/^\d+(\.\d+)?$/.test(out)) out = Number(out);
        else if (/^\d{1,2}-\d{1,2}$/.test(out)) out = new Date(`2026-${out}`);
      }
    }
    (this.cells[r] ??= [])[c] = out;
  }
  getRange = (a: number | string, col = 1, rows = 1, cols = 1): unknown => {
    if (typeof a === 'string') return chain({});
    if (a < 1 || col < 1 || rows < 1 || cols < 1) throw new Error('Range is out of bounds');
    if (a + rows - 1 > this.maxRows || col + cols - 1 > this.maxCols)
      throw new Error('Range is outside the sheet');
    const each = (fn: (r: number, c: number, i: number, j: number) => void) => {
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < cols; j++) fn(a - 1 + i, col - 1 + j, i, j);
    };
    const range: object = chain({
      getSheet: () => this,
      getRow: () => a,
      getLastRow: () => a + rows - 1,
      getColumn: () => col,
      getLastColumn: () => col + cols - 1,
      getValue: () => this.cells[a - 1]?.[col - 1] ?? '',
      getValues: () =>
        Array.from({ length: rows }, (_, i) =>
          Array.from({ length: cols }, (_, j) => this.cells[a - 1 + i]?.[col - 1 + j] ?? ''),
        ),
      setValue: (v: Cell) => (each((r, c) => this.put(r, c, v)), range),
      setValues: (v: Cell[][]) => {
        if (v.length !== rows || v.some((r) => r.length !== cols))
          throw new Error('Data size does not match the range');
        each((r, c, i, j) => this.put(r, c, v[i]![j]));
        return range;
      },
      setNumberFormat: (f: string) => (each((r, c) => ((this.formats[r] ??= [])[c] = f)), range),
      setDataValidation: (rule: Rule) => (
        each((r, c) => ((this.rules[r] ??= [])[c] = rule)),
        range
      ),
      createFilter: () => (this.filter = { remove: () => (this.filter = null) }),
    });
    return range;
  };
  /** Rows as objects, for assertions. */
  records(): Record<string, Cell>[] {
    const [head = [], ...rows] = this.cells;
    return rows
      .filter((r) => r?.some((c) => c !== '' && c !== undefined))
      .map((r) => Object.fromEntries(head.map((h, i) => [String(h), r[i] ?? ''])));
  }
}

export function createAppsScript(codePath: string) {
  const sheets: FakeSheet[] = [];
  const props = new Map<string, string>();
  const cache = new Map<string, string>();
  const files: { name: string; bytes: number }[] = [];
  const alerts: string[] = [];
  const state = { locked: false, driveBroken: false, name: 'Untitled spreadsheet' };

  const ss = {
    getName: () => state.name,
    rename: (n: string) => (state.name = n),
    getUrl: () => 'https://docs.google.com/spreadsheets/d/test',
    getSpreadsheetTimeZone: () => 'Asia/Kolkata',
    getSheetByName: (n: string) => sheets.find((s) => s.name === n) ?? null,
    insertSheet: (n: string) => {
      const s = new FakeSheet(n);
      sheets.push(s);
      return s;
    },
  };
  const file = (name: string, bytes: number) => {
    if (state.driveBroken) throw new Error('Drive is unavailable');
    files.push({ name, bytes });
    return { getUrl: () => `https://drive.google.com/file/${files.length}` };
  };
  const folder = {
    getId: () => 'folder',
    createFile: (b: { name: string; bytes: number }) => file(b.name, b.bytes),
  };

  const context = vm.createContext({
    Date,
    console: { log() {}, warn() {}, error() {} },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ss,
      flush() {},
      newDataValidation: () => {
        const rule: Rule = { strict: true };
        const b = {
          requireValueInList: (l: string[]) => ((rule.list = [...l]), b),
          requireValueInRange: () => b,
          setAllowInvalid: (ok: boolean) => ((rule.strict = !ok), b),
          build: () => rule,
        };
        return b;
      },
      getUi: () => ({ alert: (m: string) => alerts.push(m) }),
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k: string) => props.get(k) ?? null,
        setProperty: (k: string, v: string) => props.set(k, v),
      }),
    },
    CacheService: {
      getScriptCache: () => ({
        get: (k: string) => cache.get(k) ?? null,
        put: (k: string, v: string) => cache.set(k, v),
      }),
    },
    LockService: {
      getScriptLock: () => ({
        tryLock: () => !state.locked,
        waitLock() {},
        releaseLock() {},
      }),
    },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text: string) => ({ text, setMimeType: () => ({ text }) }),
    },
    DriveApp: {
      createFolder: () => folder,
      getFolderById: () => folder,
      createFile: (name: string, text: string) => file(name, text.length),
    },
    Utilities: {
      getUuid: () => randomUUID(),
      base64Decode: (d: string) => Buffer.from(d, 'base64'),
      newBlob: (b: Buffer, _t: string, name: string) => ({ name, bytes: b.length }),
      formatDate: (d: Date, tz: string, f: string) => {
        const p = Object.fromEntries(
          new Intl.DateTimeFormat('en-GB', {
            timeZone: tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
            .formatToParts(d)
            .map((x) => [x.type, x.value]),
        );
        return f
          .replace('yyyy', p.year!)
          .replace('MM', p.month!)
          .replace('dd', p.day!)
          .replace('HH', p.hour!)
          .replace('mm', p.minute!);
      },
    },
  });
  vm.runInContext(readFileSync(codePath, 'utf8'), context);
  const gs = context as unknown as Record<string, (...args: unknown[]) => unknown>;

  return {
    gs,
    state,
    files,
    alerts,
    props,
    sheet: (n: string) => sheets.find((s) => s.name === n)!,
    post: (body: unknown): Record<string, any> =>
      JSON.parse(
        (
          gs.doPost!({
            postData: { contents: typeof body === 'string' ? body : JSON.stringify(body) },
          }) as { text: string }
        ).text,
      ),
  };
}
