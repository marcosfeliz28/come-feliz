/**
 * A small D1Database stand-in backed by a real SQLite engine (node:sqlite), so tests run the
 * exact SQL the Worker uses. Every call yields to the event loop first (like a D1 round trip),
 * so concurrent requests really interleave between statements; each statement itself is atomic,
 * as in D1.
 */
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const MIGRATIONS_DIR = fileURLToPath(new URL("../../migrations/", import.meta.url));

const tick = () => new Promise<void>((resolve) => setTimeout(resolve, Math.random() < 0.5 ? 0 : 1));

function normalize(values: unknown[]): SQLInputValue[] {
  return values.map((v) => (typeof v === "boolean" ? (v ? 1 : 0) : v === undefined ? null : v) as SQLInputValue);
}

function plain(row: Record<string, unknown> | undefined): Record<string, unknown> | null {
  if (!row) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) out[k] = typeof v === "bigint" ? Number(v) : v;
  return out;
}

class Statement {
  constructor(
    private readonly db: FakeD1,
    readonly sql: string,
    readonly params: SQLInputValue[] = [],
  ) {}

  bind(...values: unknown[]): Statement {
    return new Statement(this.db, this.sql, normalize(values));
  }

  /** Synchronous execution used by run() and batch(). */
  execRun() {
    const stmt = this.db.sqlite.prepare(this.sql);
    if (/\breturning\b/i.test(this.sql)) {
      const rows = stmt.all(...this.params).map((r) => plain(r)!);
      return { success: true, results: rows, meta: { changes: rows.length, last_row_id: 0 } };
    }
    const info = stmt.run(...this.params);
    return {
      success: true,
      results: [] as Record<string, unknown>[],
      meta: { changes: Number(info.changes), last_row_id: Number(info.lastInsertRowid) },
    };
  }

  async first<T = Record<string, unknown>>(column?: string): Promise<T | null> {
    await tick();
    this.db.statements++;
    const row = plain(this.db.sqlite.prepare(this.sql).get(...this.params));
    if (!row) return null;
    return (column ? row[column] : row) as T;
  }

  async run() {
    await tick();
    this.db.statements++;
    return this.execRun();
  }

  async all<T = Record<string, unknown>>() {
    await tick();
    this.db.statements++;
    const rows = this.db.sqlite.prepare(this.sql).all(...this.params).map((r) => plain(r) as T);
    return { success: true, results: rows, meta: {} };
  }
}

export class FakeD1 {
  readonly sqlite = new DatabaseSync(":memory:");
  statements = 0;

  constructor() {
    for (const file of readdirSync(MIGRATIONS_DIR).filter((f) => f.endsWith(".sql")).sort()) {
      this.sqlite.exec(readFileSync(join(MIGRATIONS_DIR, file), "utf8"));
    }
  }

  prepare(sql: string): Statement {
    return new Statement(this, sql);
  }

  async batch(statements: Statement[]) {
    await tick();
    this.sqlite.exec("BEGIN");
    try {
      const results = statements.map((s) => s.execRun());
      this.sqlite.exec("COMMIT");
      return results;
    } catch (err) {
      this.sqlite.exec("ROLLBACK");
      throw err;
    }
  }

  /** Direct synchronous access for test setup/assertions. */
  query(sql: string, ...params: unknown[]): Record<string, unknown>[] {
    return this.sqlite.prepare(sql).all(...normalize(params)).map((r) => plain(r)!);
  }

  execSql(sql: string, ...params: unknown[]): void {
    this.sqlite.prepare(sql).run(...normalize(params));
  }

  asD1(): D1Database {
    return this as unknown as D1Database;
  }
}
