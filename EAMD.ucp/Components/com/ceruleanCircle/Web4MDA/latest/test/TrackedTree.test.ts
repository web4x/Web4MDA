import { Child } from './Child.js';
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TrackedTree } from './TrackedTree.js';
import { Scratch } from './Scratch.js';

describe('TrackedTree — the AC2b (b) probe: a rewrite of a tracked file is SEEN even when git status is clean', () => {
  it('is failable: a content-IDENTICAL rewrite is invisible to git status yet caught by inode/mtime (seed -> RED)', async () => {
    const repo = new Scratch().at(import.meta.url).fixture('web4mda-tracked');
    try {
      const git = (...args: string[]): string => Child.execFileSync('git', ['-C', repo, '-c', 'user.name=t', '-c', 'user.email=t@t', ...args]).toString();
      git('init', '-q');
      writeFileSync(`${repo}/package.json`, '{}\n');
      writeFileSync(`${repo}/gen.txt`, 'generated\n');
      writeFileSync(`${repo}/untracked.txt`, 'x\n');
      git('add', 'package.json', 'gen.txt');
      git('commit', '-q', '-m', 'seed');
      const tree = new TrackedTree().init(repo).snapshot();
      expect(tree.files.sort()).toEqual(['gen.txt', 'package.json']); // derived from git: the untracked file is not stamped
      expect(tree.changed()).toEqual([]); // GREEN before the seed
      await new Promise((resolve) => setTimeout(resolve, 5));
      writeFileSync(`${repo}/untracked.txt`, 'y\n'); // an UNTRACKED write is not the hazard
      writeFileSync(`${repo}/package.json`, readFileSync(`${repo}/package.json`, 'utf8')); // the seed: identical bytes rewritten
      expect(git('status', '--porcelain')).not.toContain('package.json'); // git cannot see it …
      expect(tree.changed()).toEqual(['package.json']); // … the probe does
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
  it('is failable: a tracked list OVER 1 MiB — `git ls-files -z` ENOBUFS at the DEFAULT buffer — is read WHOLE (the latent wall: main sat 29 KB under 1 MiB, U3b crossed it)', () => {
    const repo = new Scratch().at(import.meta.url).fixture('web4mda-tracked-1mib');
    try {
      Child.execFileSync('git', ['init', '-q', repo]);
      const blob = Child.execFileSync('git', ['-C', repo, 'hash-object', '-w', '--stdin'], { input: 'x' }).toString().trim();
      const count = 4500; // index entries only (no files written): 4500 × 237 B ≈ 1.07 MB of NUL-separated paths
      const lines = Array.from({ length: count }, (_, i) => `100644 ${blob} 0\t${'p'.repeat(230)}-${String(i).padStart(5, '0')}`);
      Child.execFileSync('git', ['-C', repo, 'update-index', '--index-info'], { input: `${lines.join('\n')}\n` });
      expect(Child.execFileSync('git', ['ls-files', '-z'], { cwd: repo, maxBuffer: Infinity }).length).toBeGreaterThan(1024 * 1024); // the arm IS over the default
      expect(() => Child.execFileSync('git', ['ls-files', '-z'], { cwd: repo })).toThrow(/ENOBUFS/); // the wall, at the default buffer
      expect(new TrackedTree().init(repo).files).toHaveLength(count); // the fix: read whole
      expect(new TrackedTree().init(repo).list('p*')).toHaveLength(count); // a PATHSPEC read (the routed callers' form) reads whole too
      expect(() => Child.execFileSync('git', ['status', '--porcelain'], { cwd: repo })).toThrow(/ENOBUFS/); // index-only entries = 4500 ' D' lines: over 1 MiB too
      expect(new TrackedTree().init(repo).porcelain.split('\n').filter((l) => l !== '')).toHaveLength(count); // porcelain read WHOLE, as its doc claims
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  });
});

/**
 * The tracked-list BUFFER POLICY (oopPO U4, widened): TrackedTree is the ONE owner of git's tracked list, and no source sets a
 * FIXED maxBuffer ceiling (a fixed ceiling is the 1 MiB wall, only later — GenClaims had 64 MiB, Spec 256 MiB). Judged on
 * SOURCE TEXT over every tracked code file (derived from git, never a list of sites). Exemptions are by PATH, each with its
 * reason, and cover only the raw read — a fixed ceiling is a violation everywhere, the owner included.
 */
class BufferPolicy {
  private static readonly ROOT = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/';
  private static readonly OWNER = `${BufferPolicy.ROOT}latest/test/TrackedTree.ts`;
  private static readonly EXEMPT = new Map([
    [`${BufferPolicy.ROOT}latest/test/TrackedTree.test.ts`, 'the arm measures its fixture with an INDEPENDENT raw read and proves the default wall'],
    [`${BufferPolicy.ROOT}latest/test/gates/SuiteTreeTouchProbe.ts`, "oopTester's INDEPENDENT oracle of the AC2b (b) guard TrackedTree implements — must not share its mechanism"],
  ]);
  /** Spelled from parts: this file's OWN text must never contain a fixed ceiling (the doc about X is a prime site for X). */
  static readonly KEY = ['max', 'Buffer'].join('');
  private checked = 0;

  constructor() {}

  init(): this {
    this.checked = 0;
    return this;
  }

  get files(): string[] {
    return new TrackedTree().init().list('*.ts', '*.mts', '*.js', '*.mjs');
  }

  get count(): number {
    return this.checked;
  }

  /** The violations of ONE source: a raw `ls-files` read outside the owner (unless exempt), and every fixed ceiling. */
  violations(file: string, text: string): string[] {
    const out: string[] = [];
    const raw = (text.match(/['"`]ls-files['"`]/g)?.length ?? 0) + (text.match(/(?:exec|execFile|spawn)Sync\(\s*['"`]git\s[^'"`]*ls-files/g)?.length ?? 0); // an args array OR a command string
    if (raw > 0 && file !== BufferPolicy.OWNER && !BufferPolicy.EXEMPT.has(file)) out.push(`${file}: ${raw} raw git ls-files read(s) — read the tracked list through TrackedTree`);
    for (const m of text.matchAll(new RegExp(`${BufferPolicy.KEY}\\s*:\\s*(?!Infinity\\b)([^\\s,}][^,}\\n]*)`, 'g'))) out.push(`${file}: fixed buffer ceiling ${BufferPolicy.KEY} = ${(m[1] ?? '').trim()}`);
    return out;
  }

  /** Every tracked code file, scanned; `count` = how many were read (CHECKED). */
  scan(): string[] {
    return this.files.flatMap((f) => {
      this.checked++;
      return this.violations(f, readFileSync(f, 'utf8'));
    });
  }
}

describe('TrackedTree owns the tracked-list buffer policy — no raw ls-files read elsewhere, no fixed ceiling anywhere (oopPO U4)', () => {
  it('every tracked code file is checked (CHECKED/TOTAL) and none violates the policy', () => {
    const policy = new BufferPolicy().init();
    const total = policy.files.length;
    const violations = policy.scan();
    expect(total, 'the derived scan list is non-empty').toBeGreaterThan(0);
    expect(policy.count, `CHECKED/TOTAL = ${policy.count}/${total}`).toBe(total);
    expect(violations).toEqual([]);
  });
  it('is failable: a seeded raw read, a seeded 64 MiB / 1<<28 ceiling are RED; Infinity and an exempt raw read are not', () => {
    const policy = new BufferPolicy().init();
    const at = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/Seed.ts';
    const k = BufferPolicy.KEY;
    expect(policy.violations(at, "Child.execFileSync('git', ['ls-files'], { encoding: 'utf8' })")).toHaveLength(1); // the default 1 MiB wall, outside the owner
    expect(policy.violations(at, "Child.execSync('git ls-files -z', { encoding: 'utf8' })")).toHaveLength(1); // the command-string form too
    expect(policy.violations(at, '/** the tracked list (`git ls-files`) is read by TrackedTree */')).toEqual([]); // a DOC naming it is not a read
    expect(policy.violations(at, `read { ${k}: 64 * 1024 * 1024 }`)).toEqual([`${at}: fixed buffer ceiling ${k} = 64 * 1024 * 1024`]);
    expect(policy.violations(at, `{ cwd, ${k}: 1 << 28 }`)).toEqual([`${at}: fixed buffer ceiling ${k} = 1 << 28`]);
    expect(policy.violations(at, `{ cwd, ${k}: Infinity }`)).toEqual([]);
    const exempt = 'EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/gates/SuiteTreeTouchProbe.ts';
    expect(policy.violations(exempt, `Child.execFileSync('git', ['ls-files', '-z'], { ${k}: Infinity })`)).toEqual([]); // exempt: the raw read
    expect(policy.violations(exempt, `{ ${k}: 1 << 20 }`)).toHaveLength(1); // … never a ceiling
    expect(policy.violations('EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/latest/test/TrackedTree.ts', `{ ${k}: 1 << 26 }`)).toHaveLength(1); // not even in the owner
  });
});
