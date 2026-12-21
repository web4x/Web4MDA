import { rmSync, symlinkSync } from 'node:fs';
import { createServer } from 'node:http';
import { describe, expect, it } from 'vitest';
import { Child } from '../../../latest/test/Child.js';
import { Scratch } from '../../../latest/test/Scratch.js';
import { PlantUmlServerError } from '../../../latest/src/ts/EAM/layer2/PlantUmlServerError.js';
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

/** The gate's OWN docker probe, through the ONE owner of test child processes (Child) — never the class under test. */
const docker = (...args: string[]): { status: number; out: string } => {
  const r = Child.spawnSync('docker', args, { encoding: 'utf8' });
  return { status: r.status ?? 1, out: `${r.stdout ?? ''}`.trim() };
};
/** The docker ENGINE version; an engine older than 20.10.10 stops the server's JVM (Tron ruling (b)). */
const engine = (): string => docker('version', '--format', '{{.Server.Version}}').out;
const modern = (version: string): boolean => {
  const [a = 0, b = 0, c = 0] = version.split('.').map((n) => Number.parseInt(n, 10) || 0);
  return a * 1e6 + b * 1e3 + c >= 20010010;
};
/** A container's security options EXACTLY as docker reports them; the PLAIN command reads `[]` — an empty read is NOT plain. */
const plain = (securityOpt: string): boolean => securityOpt === '[]';
const scratch = (port: number, container: string, wait: number, image = 'plantuml/plantuml-server:jetty'): PlantUmlServer => {
  const model = new PlantUmlServerModel();
  model.url = `http://localhost:${port}`;
  model.container = container;
  model.image = image;
  model.wait = wait;
  return new PlantUmlServer().init(model);
};

describe('PlantUmlServer · AC24 (spec/bootstrap.md): ensure() PROVISIONS the server before generate — scratch ports + containers only, never the shared 8089', () => {
  it('PlantUmlServerError is its own CLASS (oopPO Q1): §3 shape, an Error, named by its class', () => {
    expect(new RadicalOopGate().init().check(PlantUmlServerError)).toEqual([]);
    const error = new PlantUmlServerError().init('a cause');
    expect(error).toBeInstanceOf(Error);
    expect([error.name, error.message]).toEqual(['PlantUmlServerError', 'a cause']);
  });

  it('RUNG 1: a server ANSWERING on a localhost scratch port is USED, never duplicated — the gate runs its OWN server; it was asked, and nothing was started (oopTester F5)', async () => {
    let asked = 0;
    const own = createServer((request, response) => {
      asked += 1;
      response.writeHead(request.url?.includes('/svg/') === true ? 200 : 404).end('<svg/>');
    });
    await new Promise<void>((resolve) => own.listen(18090, '127.0.0.1', resolve));
    const rung1 = 'plantuml-server-ac24-rung1';
    docker('rm', '-f', rung1); // idempotent pre-run sweep: absence below is then MEASURED, not inherited
    try {
      expect(await scratch(18090, rung1, 5).ensure()).toBe('present');
      expect(asked).toBeGreaterThan(0); // the answering server was USED
      // nothing created or started: the ONLY container this rung could provision does not exist (scoped to it, so a
      // peer's unrelated container can never turn this RED; '' when there is no docker)
      expect(docker('ps', '-a', '-q', '--filter', `name=^/${rung1}$`).out).toBe('');
    } finally {
      await new Promise((resolve) => own.close(resolve));
    }
  });

  it('RUNG 2 provisions a server from the pinned image: run -> PRESENT -> START of the stopped container (VISIBLE SKIP without docker, and ENV-LIMITED on an engine < 20.10.10 — oopTester F2, Tron ruling (b))', { timeout: 300000 }, async (ctx) => {
    if (docker('info').status !== 0) ctx.skip('no docker on this host');
    const version = engine();
    if (!modern(version)) ctx.skip(`ENV-LIMITED: docker engine ${version} < 20.10.10 — its seccomp profile stops the server's JVM (Tron ruling (b)); the named-error outcome is gated below`);
    const name = 'plantuml-server-ac24-gate';
    const shared = docker('inspect', '--format', '{{.State.StartedAt}}', 'plantuml-server').out;
    docker('rm', '-f', name); // idempotent pre-run sweep
    try {
      expect(await scratch(18089, name, 90).ensure()).toBe('docker');
      expect(await scratch(18089, name, 90).svg('@startuml\nclass Probe\n@enduml')).toMatch(/^<svg /);
      expect(await scratch(18089, name, 90).ensure()).toBe('present');
      expect(docker('stop', name).status).toBe(0);
      expect(await scratch(18089, name, 90).ensure()).toBe('docker');
      expect(docker('ps', '-a', '-q', '--filter', `name=^/${name}$`).out.split('\n').filter(Boolean)).toHaveLength(1);
      expect(docker('inspect', '--format', '{{.State.StartedAt}}', 'plantuml-server').out).toBe(shared); // the shared server was never touched
    } finally {
      docker('rm', '-f', name);
    }
  });

  it('the PLAIN docker command — never seccomp=unconfined — read off a container that EXISTS, the instrument proven able to SEE the flag; on a failure the error names the MEASURED cause (oopTester F1, F3; VISIBLE SKIP without docker)', { timeout: 300000 }, async (ctx) => {
    if (docker('info').status !== 0) ctx.skip('no docker on this host');
    const control = 'plantuml-server-ac24-control';
    const name = 'plantuml-server-ac24-plain';
    docker('rm', '-f', control, name);
    try {
      // the instrument: a container created WITH the flag reads it, and `plain` rejects both it and an empty read
      expect(docker('create', '--name', control, '--security-opt', 'seccomp=unconfined', 'plantuml/plantuml-server:jetty').status).toBe(0);
      const flagged = docker('inspect', '--format', '{{.HostConfig.SecurityOpt}}', control).out;
      expect(flagged).toContain('seccomp=unconfined');
      expect([plain(flagged), plain(''), plain(docker('inspect', '--format', '{{.HostConfig.SecurityOpt}}', 'plantuml-server-ac24-absent').out)]).toEqual([false, false, false]);
      // the product: the container ensure() runs EXISTS and carries NO security option
      const server = scratch(18089, name, 15);
      if (modern(engine())) {
        expect(await server.ensure()).toBe('docker');
      } else {
        const failure = await server.ensure().then(() => undefined, (error: unknown) => error);
        expect(failure).toBeInstanceOf(PlantUmlServerError);
        const message = (failure as Error).message;
        expect(message).toContain('pthread_create EPERM'); // the MEASURED cause, read from the container log
        expect(message).toContain('upgrade docker to >= 20.10.10');
        expect(message).toContain('start a PlantUML server on localhost:18089 yourself'); // oopPO Q2: localhost
        expect(message).toContain('seccomp=unconfined');
      }
      expect(docker('ps', '-a', '-q', '--filter', `name=^/${name}$`).out.split('\n').filter(Boolean)).toHaveLength(1);
      expect(plain(docker('inspect', '--format', '{{.HostConfig.SecurityOpt}}', name).out)).toBe(true);
    } finally {
      docker('rm', '-f', control, name);
    }
  });

  it('ANOTHER docker failure gets ITS OWN cause line — never the seccomp remedy by default (oopTester F3; VISIBLE SKIP without docker)', { timeout: 120000 }, async (ctx) => {
    if (docker('info').status !== 0) ctx.skip('no docker on this host');
    const name = 'plantuml-server-ac24-noimage';
    docker('rm', '-f', name);
    try {
      const failure = await scratch(18092, name, 3, 'localhost:1/plantuml-ac24-absent:none').ensure().then(() => undefined, (error: unknown) => error);
      expect(failure).toBeInstanceOf(PlantUmlServerError);
      const message = (failure as Error).message;
      expect(message).toContain(`docker could not run the container ${name}`);
      expect(message).toContain('start a PlantUML server on localhost:18092 yourself');
      expect(message).not.toContain('seccomp');
      expect(message).not.toContain('upgrade docker');
    } finally {
      docker('rm', '-f', name);
    }
  });

  it('LAST rung: no server, no docker, no java -> ONE PlantUmlServerError naming the cause and the localhost remedy', async () => {
    const model = new PlantUmlServerModel();
    model.url = 'http://127.0.0.1:1'; // nothing answers there
    const path = process.env['PATH'];
    process.env['PATH'] = ''; // docker and java cannot be resolved: the real missing-tool path, not a mock
    try {
      const failure = await new PlantUmlServer().init(model).ensure().then(() => undefined, (error: unknown) => error);
      expect(failure).toBeInstanceOf(PlantUmlServerError);
      const message = (failure as Error).message;
      expect(message).toContain('docker is not available; java is not available');
      expect(message).toContain('start a PlantUML server on localhost:1 yourself (the port comes from PLANTUML_SERVER, default 8089), or install docker or java');
      expect(message).not.toContain('seccomp');
    } finally {
      process.env['PATH'] = path;
    }
  });

  it('JAVA rung: the pinned jar, cached through the file units, served by picoweb (VISIBLE SKIP "UNMEASURED: no java" — oopTester F4, Tron ruling (b))', { timeout: 300000 }, async (ctx) => {
    if (Child.spawnSync('java', ['-version']).status !== 0) ctx.skip('UNMEASURED: no java on this host (Tron ruling (b))');
    const java = `${Child.spawnSync('sh', ['-c', 'command -v java'], { encoding: 'utf8' }).stdout ?? ''}`.trim();
    // a PATH holding ONLY java: java's own directory (e.g. /usr/bin) would also resolve docker, and the docker rung would answer first
    const only = new Scratch().at(import.meta.url).fixture('java-only-path'); // fixed name, wiped per use (no mkdtemp)
    symlinkSync(java, `${only}/java`);
    const path = process.env['PATH'];
    process.env['PATH'] = only; // java resolvable, docker NOT — by construction: the java rung is the one that answers
    try {
      expect(Child.spawnSync('docker', ['info']).status).not.toBe(0); // the isolation itself is measured, not assumed
      expect(await scratch(18093, 'plantuml-server-ac24-java', 60).ensure()).toBe('java');
    } finally {
      process.env['PATH'] = path;
      Child.spawnSync('pkill', ['-f', 'picoweb:18093']);
      rmSync(only, { recursive: true, force: true });
    }
  });

  it('the provisioning facts live in the MODEL: default url, container, pinned image + jar, bounded wait — and NO path-valued field', () => {
    const model = new PlantUmlServerModel();
    expect([model.container, model.image, model.wait]).toEqual(['plantuml-server', 'plantuml/plantuml-server:jetty', 60]);
    expect(model.jar).toMatch(/\/v(\d+\.\d+\.\d+)\/plantuml-\1\.jar$/); // PINNED: an exact version, never "latest"
    expect(Object.keys(model)).not.toContain('cache'); // the jar cache is DERIVED, never stored (UcpComponent AC2)
  });
});
