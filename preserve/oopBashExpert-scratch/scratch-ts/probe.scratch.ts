const names = ['Ior/latest:IorModel','Link/latest:LinkModel','ScenarioUnit/latest:ScenarioUnitModel','ScenarioIndex/latest:ScenarioIndexModel','Ior/ObjectKey/latest:ObjectKeyModel'];
for (const n of names) {
  const [dir, cls] = n.split(':');
  const m = await import(`./EAMD.ucp/Components/com/ceruleanCircle/Web4MDA/${dir}/src/ts/EAM/layer3/${cls}.ts`);
  const j = new m[cls]().toJSON();
  const undef = Object.entries(j).filter(([, v]) => v === undefined).map(([k]) => k);
  console.log(`${cls}: undefined attrs = [${undef.join(', ')}]`);
}
