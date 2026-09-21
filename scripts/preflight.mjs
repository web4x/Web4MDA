// Preflight — the ONE thing that must run on ANY node: says what Web4MDA needs and how to get it, then exits.
// Plain ES2020, no imports of .ts: on node 16 the .ts loader cannot even register (ERR_UNKNOWN_FILE_EXTENSION),
// so this runs BEFORE every generate script (npm "pre" hooks) and fails fast with the fix in the message.
// The decision is a PURE function of (version, script) so it is provable on any node (test/Preflight.test.ts).
export const REQUIRED_MAJOR = 22;
export const KNOWN_NODE22 = '/opt/node22/bin';

/** The verdict for a node version string and the script the user typed: ok, or the lines to print. */
export function preflight(version, script = 'generate') {
  const major = Number(String(version).replace(/^v/, '').split('.')[0]);
  if (Number.isInteger(major) && major >= REQUIRED_MAJOR) return { ok: true, lines: [] };
  return {
    ok: false,
    lines: [
      `Web4MDA needs Node >= ${REQUIRED_MAJOR} (found v${String(version).replace(/^v/, '')}).`,
      `Run:  PATH=${KNOWN_NODE22}:$PATH npm run ${script}`,
      `(or put ${KNOWN_NODE22} first on your PATH permanently; see README "Toolchain")`,
    ],
  };
}

// The process entry: only when run directly (the pre-hook), never when imported by a test.
if (process.argv[1] !== undefined && import.meta.url === new URL(process.argv[1], 'file:///').href) {
  const verdict = preflight(process.versions.node, process.argv[2]);
  if (!verdict.ok) {
    for (const line of verdict.lines) console.error(line);
    process.exit(1);
  }
}
