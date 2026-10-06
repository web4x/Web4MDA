const W = './EAMD.ucp/Components/com/ceruleanCircle/Web4MDA';
const { M1Catalog } = await import(`${W}/MOF/M1/M1Catalog/latest/src/ts/EAM/layer2/M1Catalog.js`);
await M1Catalog.load(); const c = new M1Catalog().init();
const models = ['TaggedComponentModel','TaggedProfileModel','InternetProfileModel','ObjectKeyModel','RepositoryIdModel','SecureTransportModel'];
for (const m of models) {
  const binders = c.classes().filter((k) => Object.values(k.typeArguments ?? {}).some((args) => (args as string[]).includes(m))).map((k) => `${k.name}(${Object.entries(k.typeArguments).filter(([, a]) => (a as string[]).includes(m)).map(([b]) => b).join(',')})`);
  console.log(m, '<-', binders.join(' '));
}
for (const n of ['RepositoryId','ObjectKey','TaggedProfile','InternetProfile','TaggedComponent','SecureTransport','UnknownTaggedComponent']) console.log(n, JSON.stringify(c.classNamed(n).typeArguments), 'abstract=' + c.classNamed(n).isAbstract);
