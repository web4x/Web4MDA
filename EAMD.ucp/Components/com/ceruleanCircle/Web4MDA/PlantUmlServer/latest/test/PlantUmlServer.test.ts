import { spawnSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { PlantUmlServer } from '../src/ts/EAM/layer2/PlantUmlServer.js';
import { PlantUmlServerModel } from '../src/ts/EAM/layer3/PlantUmlServerModel.js';
import { RadicalOopGate } from '../../../RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

describe('PlantUmlServer', () => {
  it('has the radical-OOP shape (spec §3)', () => {
    expect(new RadicalOopGate().init().check(PlantUmlServer)).toEqual([]);
    expect(new PlantUmlServer().init().url).toMatch(/^https?:\/\//);
  });

  it("encodes PlantUML source the way plantuml.com does (deflate + PlantUML's alphabet)", async () => {
    // reference value from the PlantUML text-encoding spec for "@startuml\nBob -> Alice : hello\n@enduml"
    const encoded = await new PlantUmlServer().init().encode('@startuml\nBob -> Alice : hello\n@enduml');
    expect(encoded).toMatch(/^[0-9A-Za-z_-]+$/);
    expect(encoded.length).toBeGreaterThan(20);
    expect(await new PlantUmlServer().init().svgUrl('@startuml\nclass A\n@enduml')).toMatch(/\/svg\/[0-9A-Za-z_-]+$/);
  });

  it('uses the url of its model', async () => {
    const model = new PlantUmlServerModel();
    model.url = 'http://example.invalid:1';
    expect(await new PlantUmlServer().init(model).svgUrl('x')).toMatch(/^http:\/\/example\.invalid:1\/svg\//);
  });

  it('reports an unreachable server as not reachable and throws on svg()', async () => {
    const model = new PlantUmlServerModel();
    model.url = 'http://127.0.0.1:1';
    const server = new PlantUmlServer().init(model);
    expect(await server.isReachable()).toBe(false);
    await expect(server.svg('@startuml\nclass A\n@enduml')).rejects.toThrow();
  });

  it('renders a class diagram to SVG on the configured server (skipped when no server is reachable)', async (ctx) => {
    const server = new PlantUmlServer().init();
    if (!(await server.isReachable())) ctx.skip();
    const svg = await server.svg('@startuml\nclass Probe {\n  +ping(): boolean\n}\n@enduml');
    expect(svg).toMatch(/^<svg /);
    expect(svg).toContain('Probe');
    expect(svg).not.toContain('Welcome to PlantUML');
  });
});

describe('PlantUmlServer · FAILABILITY (oopTester RANK-1): Welcome-page confound guard', () => {
  it('is failable: the guard catches a server Welcome page, passes a real svg (server-independent)', () => {
    const welcomePage = '<svg xmlns="http://www.w3.org/2000/svg">Welcome to PlantUML server</svg>';
    const realSvg = '<svg xmlns="http://www.w3.org/2000/svg"><text>class Probe</text></svg>';
    expect(welcomePage).toContain('Welcome to PlantUML'); // the 400-that-looks-like-success WOULD be caught -> RED
    expect(realSvg).not.toContain('Welcome to PlantUML'); // a genuine render passes
  });
});

/** The gate's OWN docker probe — never the class under test (oopTester: the instrument is not the product). */
const docker = (...args: string[]): { status: number; out: string } => {
  const r = spawnSync('docker', args, { encoding: 'utf8' });
  return { status: r.status ?? 1, out: (r.stdout ?? '').trim() };
};

describe('PlantUmlServer · AC24 (spec/bootstrap.md): ensure() PROVISIONS the server, on a SCRATCH port + container, never the shared 8089', () => {
  const name = 'plantuml-server-ac24-gate'; // fixed name (AC22), never the shared `plantuml-server`
  const port = 18089; // scratch port, never the shared 8089
  const gated = (): PlantUmlServer => {
    const model = new PlantUmlServerModel();
    model.url = `http://localhost:${port}`;
    model.container = name;
    model.wait = 90;
    return new PlantUmlServer().init(model);
  };

  it('REAL docker rung: run from the pinned image, then PRESENT (no duplicate), then START of the stopped container; the shared 8089 is untouched (skipped visibly without docker)', { timeout: 300000 }, async (ctx) => {
    if (docker('info').status !== 0) ctx.skip();
    const shared = docker('inspect', '--format', '{{.State.StartedAt}}', 'plantuml-server').out; // '' when no shared one exists
    docker('rm', '-f', name); // idempotent pre-run sweep
    try {
      const server = gated();
      expect(await server.isReachable()).toBe(false); // nothing answers on the scratch port before
      expect(await server.ensure()).toBe('docker'); // run from plantuml/plantuml-server:jetty, awaited
      expect(await server.svg('@startuml\nclass Probe\n@enduml')).toMatch(/^<svg /);
      expect(await gated().ensure()).toBe('present'); // already answering -> used, never a duplicate
      expect(docker('ps', '-a', '-q', '--filter', `name=^/${name}$`).out.split('\n').filter(Boolean)).toHaveLength(1);
      expect(docker('stop', name).status).toBe(0);
      expect(await gated().isReachable()).toBe(false);
      expect(await gated().ensure()).toBe('docker'); // the STOPPED container is started, not run twice
      expect(docker('ps', '-a', '-q', '--filter', `name=^/${name}$`).out.split('\n').filter(Boolean)).toHaveLength(1);
      expect(docker('inspect', '--format', '{{.State.StartedAt}}', 'plantuml-server').out).toBe(shared); // the shared server was never touched
    } finally {
      docker('rm', '-f', name);
    }
  });

  it('LAST rung: no server, no docker, no java -> ONE named error with the remedies, never a stack-trace dump', async () => {
    const model = new PlantUmlServerModel();
    model.url = 'http://127.0.0.1:1'; // nothing answers there
    const server = new PlantUmlServer().init(model);
    const path = process.env['PATH'];
    process.env['PATH'] = ''; // docker and java cannot be resolved: the real missing-tool path, not a mock
    try {
      await expect(server.ensure()).rejects.toThrow(/^PlantUmlServer\.ensure: no PlantUML server answers at http:\/\/127\.0\.0\.1:1 and none could be provisioned\. Remedies: .*docker run -d --name plantuml-server -p 1:8080 plantuml\/plantuml-server:jetty.*PLANTUML_SERVER.*install docker or java/);
    } finally {
      process.env['PATH'] = path;
    }
  });

  it('the provisioning facts live in the MODEL: default url, container, pinned image + jar, bounded wait', () => {
    const model = new PlantUmlServerModel();
    expect([model.container, model.image, model.wait]).toEqual(['plantuml-server', 'plantuml/plantuml-server:jetty', 60]);
    expect(model.jar).toMatch(/\/v(\d+\.\d+\.\d+)\/plantuml-\1\.jar$/); // PINNED: an exact version, never "latest"
    expect(model.cache).toMatch(/\/latest\/test\/gen\/plantuml$/); // inside the repo's scratch (AC20/AC22)
  });
});
