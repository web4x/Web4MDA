// Preflight — the ONE thing that must run on ANY node: says what Web4MDA needs and how to get it, then exits.
// Plain ES2020, no imports of .ts: on node 16 the .ts loader cannot even register (ERR_UNKNOWN_FILE_EXTENSION),
// so this runs BEFORE every generate script (npm "pre" hooks) and fails fast with the fix in the message.
const REQUIRED_MAJOR = 22;
const KNOWN_NODE22 = '/opt/node22/bin';
const major = Number(process.versions.node.split('.')[0]);
if (major < REQUIRED_MAJOR) {
  const script = process.argv[2] ?? 'generate'; // the script the user typed, passed by its pre-hook
  console.error(`Web4MDA needs Node >= ${REQUIRED_MAJOR} (found v${process.versions.node}).`);
  console.error(`Run:  PATH=${KNOWN_NODE22}:$PATH npm run ${script}`);
  console.error(`(or put ${KNOWN_NODE22} first on your PATH permanently; see README "Toolchain")`);
  process.exit(1);
}
