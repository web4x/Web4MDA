p='Components/com/ceruleanCircle/Web4MDA/latest/test/MofLayoutAC5.test.ts'; s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n, (a[:80], s.count(a)); s=s.replace(a,b)
rep("      import { syncBuiltinESMExports } from 'node:module';", "      import { register, syncBuiltinESMExports } from 'node:module';\n      import { MessageChannel } from 'node:worker_threads';")
rep("""      const [root, genRoot, seedsJson, renJson] = process.argv.slice(1);
""", """      const [root, genRoot, seedsJson, renJson] = process.argv.slice(1);
      // S-a (spec-12 AC5, inc 5a): a MODULE LOAD of a source file reads source too, and the fs traps below never see it (the
      // ESM loader fetches it). A module.register LOAD hook reports every loaded URL with the PHASE it happened in — the
      // named call site. The phase lives in SHARED memory, set synchronously before each step, so it is exact at load time
      // (a message would race the load). Sanctioned: ONLY phase M1Layout.load AND a file of its derived component closure.
      const PHASES = ['setup', 'seed', 'M1Layout.load', 'layOut'];
      const phase = new Int32Array(new SharedArrayBuffer(4));
      const { port1, port2 } = new MessageChannel();
      const loads = [];
      let flushed = () => {};
      port1.on('message', (m) => { if (m === 'flushed') flushed(); else loads.push(m); });
      const HOOK = "let port, phase; export async function initialize(d) { port = d.port; phase = d.phase; port.on('message', () => port.postMessage('flushed')); } export async function load(url, context, next) { port.postMessage({ url, phase: Atomics.load(phase, 0) }); return next(url, context); }";
      register('data:text/javascript,' + encodeURIComponent(HOOK), { data: { port: port2, phase }, transferList: [port2] });
      const at = (name) => Atomics.store(phase, 0, PHASES.indexOf(name));
      const drain = () => new Promise((resolve) => { flushed = resolve; port1.postMessage('flush'); });
""")
rep("""      const seeded = [];
      arm();""", """      const isSourceLoad = (l) => String(l.url).startsWith('file:') && isSource(l.url) && new URL(l.url).pathname.endsWith('.ts');
      const isSanctionedModuleLoad = (l) => PHASES[l.phase] === 'M1Layout.load' && loadedFiles.has(nodePath.basename(new URL(l.url).pathname));
      const reported = (xs) => xs.filter((l) => PHASES[l.phase] !== 'setup' && isSourceLoad(l) && !isSanctionedModuleLoad(l)).map((l) => PHASES[l.phase] + ' ' + new URL(l.url).pathname.replace(root + '/', ''));
      const seeded = [];
      at('seed');
      arm();""")
rep("""        let e2 = '';
        try { await new (Object.getPrototypeOf(async () => undefined).constructor)('fs', 'root', code)(fs, root); }
        catch (e) { e2 = String(e && e.message).split('\\\\n')[0]; }
        seeded.push({ sourceReads: [...sourceReads], error: e2 });""", """        let e2 = '';
        const from = loads.length;
        try { await new (Object.getPrototypeOf(async () => undefined).constructor)('fs', 'root', code)(fs, root); }
        catch (e) { e2 = String(e && e.message).split('\\\\n')[0]; }
        await drain();
        seeded.push({ sourceReads: [...sourceReads], sourceLoads: reported(loads.slice(from)), error: e2 });""")
rep("""      try {
        await M1Layout.load(catalog);""", """      const window = loads.length;
      try {
        at('M1Layout.load');
        await M1Layout.load(catalog);
        at('layOut');""")
rep("""      console.log(JSON.stringify({ placed, sourceReads, other, seeded, error }));`;""", """      await drain();
      const sourceLoads = reported(loads.slice(window));
      const sanctionedLoads = loads.slice(window).filter((l) => isSourceLoad(l) && isSanctionedModuleLoad(l)).length;
      port1.close();
      console.log(JSON.stringify({ placed, sourceReads, sourceLoads, sanctionedLoads, other, seeded, error }));`;""")
rep("""    sourceReads: string[];
    other: number;
    seeded: Array<{ sourceReads: string[]; error: string }>;
    error: string;
  } {""", """    sourceReads: string[];
    sourceLoads: string[];
    sanctionedLoads: number;
    other: number;
    seeded: Array<{ sourceReads: string[]; sourceLoads: string[]; error: string }>;
    error: string;
  } {""")
rep("""      sourceReads: string[];
      other: number;
      seeded: Array<{ sourceReads: string[]; error: string }>;
      error: string;
    };""", """      sourceReads: string[];
      sourceLoads: string[];
      sanctionedLoads: number;
      other: number;
      seeded: Array<{ sourceReads: string[]; sourceLoads: string[]; error: string }>;
      error: string;
    };""")
rep("""    const r = new PlacementRun().init().run();
    expect(r.sourceReads).toEqual([]);
    expect(r.error).toBe('');""", """    const r = new PlacementRun().init().run();
    expect(r.sourceReads).toEqual([]);
    expect(r.sourceLoads, 'S-a: NO module load of a source file in the window outside M1Layout.load\\'s sanctioned closure').toEqual([]);
    expect(r.sanctionedLoads, 'the load hook SAW the sanctioned loads (non-vacuous)').toBeGreaterThan(0);
    expect(r.error).toBe('');""")
rep("""    expect(r.seeded[labels.length], 'control seed stays clean').toEqual({ sourceReads: [], error: '' });
  }, ONE_CHILD_MS);""", """    expect(r.seeded[labels.length], 'control seed stays clean').toEqual({ sourceReads: [], sourceLoads: [], error: '' });
  }, ONE_CHILD_MS);

  it('is failable (S-a, spec-12 AC5): a non-sanctioned MODULE LOAD of a source file is SEEN by the load hook — whatever the file, even a sanctioned one outside its call site', () => {
    const W = "root + '/Components/com/ceruleanCircle/Web4MDA";
    const seeds: Record<string, string> = {
      'import() of a not-yet-loaded source file': `await import('file://' + ${W}/FileServer/latest/src/ts/EAM/layer2/FileServer.ts')`,
      'import() of a SANCTIONED component file, outside M1Layout.load': `await import('file://' + ${W}/NpmPackage/latest/src/ts/EAM/layer2/NpmPackage.ts')`,
      'import() of an already-loaded source file, cache-busted': `await import('file://' + ${W}/latest/src/ts/EAM/layer3/ClassModel.ts?seed=' + Date.now())`,
    };
    const labels = Object.keys(seeds);
    const r = new PlacementRun().init().run({ seeds: [...Object.values(seeds), 'void (6 * 7)'] });
    labels.forEach((label, i) => {
      expect(r.seeded[i]?.sourceLoads.length, label).toBeGreaterThan(0);
      expect(r.seeded[i]?.sourceLoads.every((l) => l.startsWith('seed Components/')), label).toBe(true);
      expect(r.seeded[i]?.error, `${label}: loading is not an fs read — only the hook sees it`).toBe('');
    });
    expect(r.seeded[labels.length], 'control seed stays clean').toEqual({ sourceReads: [], sourceLoads: [], error: '' });
    expect(r.sourceLoads, 'the window itself stays clean after the seeds').toEqual([]);
  }, ONE_CHILD_MS);""")
open(p,'w').write(s); print('ok')
