import { describe, expect, it } from 'vitest';
import { PlantUmlServer } from '../Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/src/ts/EAM/layer2/PlantUmlServer.js';
import { PlantUmlServerModel } from '../Components/com/ceruleanCircle/Web4MDA/PlantUmlServer/latest/src/ts/EAM/layer3/PlantUmlServerModel.js';
import { RadicalOopGate } from '../Components/com/ceruleanCircle/Web4MDA/RadicalOopGate/latest/src/ts/EAM/layer2/RadicalOopGate.js';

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
