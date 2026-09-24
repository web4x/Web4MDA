// Stage 0 of the bootstrap (spec/bootstrap.md AC1): plain ES2020, runnable by ANY node, because it must work on a
// tree that has no node_modules yet — it cannot import anything the tree does not have. It PROVISIONS this
// project's npm units and then hands over to the ONE entry point, `Web4MDA`, which owns every further step.
//
// EXPLICIT, STRUCTURALLY-FORCED EXEMPTION from AC15's marker anchoring (spec/bootstrap.md; oopPO 2026-09-24):
// a bootstrap necessarily precedes the system it bootstraps, so it CANNOT call `NodeShell.packageRoot()` — that
// class cannot be loaded yet. It therefore anchors on its OWN module location, which needs no marker and no
// installed dependency. Its correctness arm is AC1 (cold start), not AC15.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const run = (command, args) => spawnSync(command, args, { stdio: 'inherit', cwd: root.pathname }).status ?? 1;

if (!existsSync(new URL('node_modules', root))) {
  const status = run('npm', ['install', '--no-audit', '--no-fund']);
  if (status !== 0) {
    console.error(`Web4MDA bootstrap: npm install failed (${status}) in ${root.pathname} — nothing was generated.`);
    process.exit(status);
  }
}
process.exit(run('npx', ['tsx', 'src/Web4MDA.ts']));
