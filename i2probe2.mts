import { ScenarioUnit } from '/tmp/oopTester-c3c4/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/ScenarioUnit/latest/src/ts/EAM/layer2/ScenarioUnit.js';
const UUID = '276e4981-4415-4e31-af3f-c19217322725';
const json = {
  ior: 'ior:component://prod.wo-da.de:1234/com.ceruleanCircle.Web4MDA.ScenarioUnit.latest',
  model: { uuid: UUID, name: 'name', links: ['Scenario/type/x/name.scenario.json', 'ior:instance://prod.wo-da.de:1234/' + UUID], copies: ['ior:instance://other.host:1234/' + UUID] },
  ownerIor: 'ior:instance://prod.wo-da.de:1234/9f0c0a3e-1111-4222-8333-944455556666',
};
const unit = ScenarioUnit.from(json);
const m = Reflect.get(unit, 'model') as Record<string, unknown>;
console.log('top-level model keys:', Object.keys(m));
const bag = m['model'] as Record<string, unknown>;
console.log('bag keys:', Object.keys(bag ?? {}));
const strings: string[] = [];
const walk = (v: unknown, path: string, seen = new Set<unknown>()): void => {
  if (typeof v === 'string') { if (v.startsWith('ior:') || v.includes('.scenario.json')) strings.push(`${path}=${v.slice(0, 50)}`); return; }
  if (v === null || typeof v !== 'object' || seen.has(v)) return;
  seen.add(v);
  for (const [k, x] of Object.entries(v as object)) walk(x, `${path}.${k}`, seen);
};
walk(m, 'unit.model');
console.log('raw IOR / path STRINGS reachable in unit.model:', JSON.stringify(strings));
console.log('toJSON === json:', JSON.stringify(unit.toJSON()) === JSON.stringify(json));
