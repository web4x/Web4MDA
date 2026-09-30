import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

/**
 * What a `<Component>/latest/test/` folder may hold (AC4b, closing oopTester's R1 FAIL-OPEN by CONSTRUCTION): tests
 * (`*.test.ts`) and the test MACHINERY those tests need — nothing else. Machinery is DERIVED from the tree, never a hand
 * list: the closure, from the ROOTS, over relative import specifiers and repo-path string literals (a trailing `*.ext`
 * glob segment included). ROOTS = every test, every file the vitest config names (setupFiles, globalSetup), and every
 * runnable probe — an entry module (`[void|await] <File>.start();` as its last statement, exactly one class, named after
 * the file). Any other file in a test folder is a VIOLATION, so the ~17 source scans that skip `/latest/test/` can only
 * ever skip tests and their machinery: a source class smuggled into a test folder is RED here.
 *
 * Residual (named, not hidden): a file becomes machinery if a test imports or names it, or if it is shaped as a probe entry.
 */
export class TestFolder {
  private rootDirectory = 'Components';
  private config = 'vitest.config.ts';
  private seeds: Map<string, string> = new Map();

  constructor() {}

  init(rootDirectory = 'Components', config = 'vitest.config.ts'): this {
    this.rootDirectory = rootDirectory;
    this.config = config;
    return this;
  }

  /** A virtual file (repo-relative path → text), seen exactly like a real one — the failability arm, no tree write. */
  seed(path: string, text: string): this {
    this.seeds.set(normalize(path), text);
    return this;
  }

  /** Every file under any `latest/test/` folder, repo-relative, sorted. */
  get files(): string[] {
    const real = this.walk(this.rootDirectory).filter((f) => this.isInTestFolder(f));
    return [...new Set([...real, ...[...this.seeds.keys()].filter((f) => this.isInTestFolder(f))])].sort();
  }

  get tests(): string[] {
    return this.files.filter((f) => f.endsWith('.test.ts'));
  }

  /** The runnable probes: entry modules (see the class comment). */
  get probes(): string[] {
    return this.files.filter((f) => !f.endsWith('.test.ts') && this.isEntry(f));
  }

  /** The files the vitest config names that live in a test folder (setupFiles, globalSetup). */
  get configured(): string[] {
    return this.references(this.config).filter((f) => this.isInTestFolder(f));
  }

  /** The derived test machinery: everything reachable from the roots, inside test folders, that is not itself a test. */
  get machinery(): string[] {
    const seen = new Set<string>();
    const todo = [...this.tests, ...this.configured, ...this.probes];
    while (todo.length > 0) {
      const f = todo.pop() ?? '';
      if (seen.has(f)) continue;
      seen.add(f);
      for (const r of this.references(f)) if (this.isInTestFolder(r) && !seen.has(r)) todo.push(r);
    }
    return [...seen].filter((f) => !f.endsWith('.test.ts')).sort();
  }

  /** Files in a test folder that are neither a test nor derived machinery — must be empty. */
  get violations(): string[] {
    const allowed = new Set([...this.tests, ...this.machinery]);
    return this.files.filter((f) => !allowed.has(f));
  }

  /** The files one file references: relative import specifiers (`.js` → `.ts`) and `Components/…` path literals. */
  references(file: string): string[] {
    const text = this.read(file);
    const out: string[] = [];
    for (const m of text.matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]/g)) out.push(...this.resolve(join(dirname(file), m[1] ?? '')));
    for (const m of text.matchAll(/['"`](Components\/[^'"`$\s]+)['"`]/g)) out.push(...this.resolve(m[1] ?? ''));
    return [...new Set(out)];
  }

  private resolve(path: string): string[] {
    const p = normalize(path);
    const glob = /^(.*)\/\*(\.[\w.]+)$/.exec(p);
    if (glob !== null) {
      const dir = glob[1] ?? '';
      const ext = glob[2] ?? '';
      const names = existsSync(dir) ? readdirSync(dir).map((n) => join(dir, n)) : [];
      return [...names, ...this.seeds.keys()].filter((f) => dirname(f) === dir && f.endsWith(ext)).map((f) => normalize(f));
    }
    for (const candidate of [p, p.replace(/\.js$/, '.ts')]) if (this.seeds.has(candidate) || (existsSync(candidate) && statSync(candidate).isFile())) return [candidate];
    return [];
  }

  private isEntry(file: string): boolean {
    const text = this.read(file);
    const name = (file.split('/').pop() ?? '').replace(/\.ts$/, '');
    const last = text.split('\n').filter((l) => l.trim() !== '').pop() ?? '';
    return (text.match(/^export class /gm) ?? []).length === 1 && new RegExp(`^export class ${name}\\b`, 'm').test(text) && new RegExp(`^(void |await )?${name}\\.start\\(\\);$`).test(last);
  }

  private isInTestFolder(file: string): boolean {
    return /(^|\/)latest\/test\//.test(file);
  }

  private read(file: string): string {
    return this.seeds.get(normalize(file)) ?? (existsSync(file) ? readFileSync(file, 'utf8') : '');
  }

  private walk(dir: string): string[] {
    return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
      const path = `${dir}/${e.name}`;
      if (e.isDirectory()) return e.name === 'node_modules' ? [] : this.walk(path);
      return [path];
    });
  }
}
