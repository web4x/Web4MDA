// node22 — the launcher every npm script goes through, so `npm run <anything>` simply WORKS from a plain shell
// whatever the ambient node is (Tron: "i do not want an error, i want it to WORK"). Plain ES2020: it runs on
// node 16 too. Ambient node >= 22 → pass-through. Older → resolve a node >= 22 (/opt/node22, .nvmrc/nvm, any node
// on PATH), re-run the command with that node's bin dir first on PATH (stdio inherited, exit code preserved).
// The clear message is the LAST RESORT only: no node >= 22 anywhere. Resolution is a pure function (candidates +
// probe injected) so it is provable on any box (test/Node22.test.ts).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const REQUIRED_MAJOR = 22;

/** The major of a version string (`v22.23.1`, `22.23.1`) — NaN when unparsable. */
export function majorOf(version) {
  return Number(String(version).replace(/^v/, '').split('.')[0]);
}

/** Candidate node binaries on THIS box, most specific first — an ordered list, never a guess about which works. */
export function candidates(env = process.env, cwd = process.cwd()) {
  const out = ['/opt/node22/bin/node'];
  const nvmrc = join(cwd, '.nvmrc');
  const wanted = existsSync(nvmrc) ? readFileSync(nvmrc, 'utf8').trim().replace(/^v/, '') : String(REQUIRED_MAJOR);
  const nvm = join(env['HOME'] ?? '', '.nvm', 'versions', 'node');
  if (existsSync(nvm)) {
    for (const v of readdirSync(nvm).sort().reverse()) if (v.replace(/^v/, '').startsWith(wanted.split('.')[0])) out.push(join(nvm, v, 'bin', 'node'));
  }
  for (const dir of (env['PATH'] ?? '').split(':')) if (dir !== '') out.push(join(dir, 'node'));
  return out;
}

/** The real probe: what `<candidate> --version` says, or '' when it cannot run. */
export function probe(candidate) {
  if (!existsSync(candidate)) return '';
  const r = spawnSync(candidate, ['--version'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

/** PURE: the first candidate whose probed version is >= REQUIRED_MAJOR, or undefined. */
export function resolve(list, probeFn) {
  for (const c of list) if (majorOf(probeFn(c)) >= REQUIRED_MAJOR) return c;
  return undefined;
}

/** The last-resort message — when NO node >= 22 can be found anywhere on this box. */
export function lastResort(found) {
  return [
    `Web4MDA needs Node >= ${REQUIRED_MAJOR} and found none on this box (ambient v${String(found).replace(/^v/, '')}).`,
    'Install Node 22 (e.g. under /opt/node22 or via nvm: `nvm install 22`) and run the command again.',
  ];
}

/** Runs `command` (a shell string) under a node >= 22; answers the exit code. */
export function run(command, env = process.env) {
  if (majorOf(process.versions.node) >= REQUIRED_MAJOR) return spawnSync('sh', ['-c', command], { stdio: 'inherit', env }).status ?? 1;
  const node = resolve(candidates(env), probe);
  if (node === undefined) {
    for (const line of lastResort(process.versions.node)) console.error(line);
    return 1;
  }
  const path = `${dirname(node)}:${env['PATH'] ?? ''}`;
  return spawnSync('sh', ['-c', command], { stdio: 'inherit', env: { ...env, PATH: path } }).status ?? 1;
}

// The process entry: only when run directly, never when imported by a test.
if (process.argv[1] !== undefined && import.meta.url === new URL(process.argv[1], 'file:///').href) {
  process.exit(run(process.argv.slice(2).join(' ')));
}
