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
});
