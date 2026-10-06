"""spec 14 I1 — writes the model-source Definitions of the typed IOR parts (one file per class) + rewrites Ior/IorModel.
Run once against a clone root. Mints uuids, except where an existing Definition already holds one (re-read)."""
import json, os, re, sys, uuid

ROOT = sys.argv[1]
PKG = f'{ROOT}/EAMD.ucp/Components/com/ceruleanCircle/Web4MDA'


def U(path, key):
    """Re-read a uuid previously minted for `key` in `path` (idempotent re-runs), else mint."""
    if os.path.exists(path):
        m = re.search(r"uuid: '([0-9a-f-]{36})',\s*\n\s*name: '%s'," % re.escape(key), open(path).read())
        if m: return m.group(1)
    return str(uuid.uuid4())


def UP(path, method, param):
    """Re-read a parameter's uuid INSIDE its method's block (param names repeat across methods), else mint."""
    if os.path.exists(path):
        t = open(path).read()
        m = re.search(r"name: '%s',\s*\n\s*parameters: \[(.*?)\n          \]," % re.escape(method), t, re.S)
        if m:
            k = re.search(r"uuid: '([0-9a-f-]{36})',\s*\n\s*name: '%s'," % re.escape(param), m.group(1))
            if k: return k.group(1)
    return str(uuid.uuid4())


def q(s):
    return json.dumps(s, ensure_ascii=False)


def imports(path, names):
    out = ''.join(f"""        new ImportModel().init({{
          uuid: '{U(path, n)}',
          name: '{n}',
          declaredBy: '{n}',
        }}),
""" for n in names)
    return f"      imports: [\n{out}      ],\n"


def attrs(path, items):
    out = ''.join(f"""        new AttributeModel().init({{
          uuid: '{U(path, n)}',
          name: '{n}',
          type: {q(t)},
          visibility: 'public',
          initializer: {q(i)},{"" if not ov else chr(10) + "          isOverride: true,"}
        }}),
""" for (n, t, i, ov) in items)
    return f"      attributes: [\n{out}      ],\n"


def rels(path, items):
    out = ''.join(f"""        new RelationshipModel().init({{
          uuid: '{U(path, n)}',
          name: '{n}',
          kind: '{k}',
          source: '{s}',
          target: '{t}',
          multiplicity: '{mu}',
          redefines: '',
        }}),
""" for (n, k, s, t, mu) in items)
    return f"      relationships: [\n{out}      ],\n"


def methods(path, items):
    out = ''
    for m in items:
        params = ''.join(f"""            new ParameterModel().init({{
              uuid: '{UP(path, m['name'], p[0])}',
              name: '{p[0]}',
              type: {q(p[1])},
              defaultValue: "",
            }}),
""" for p in m.get('params', []))
        flags = ''.join(f"          {f}: true,\n" for f in ('isOverride', 'isStatic', 'isGetter') if m.get(f))
        body = ''.join(f"            {q(l)},\n" for l in m['body'])
        out += f"""        new MethodModel().init({{
          uuid: '{U(path, m['name'])}',
          name: '{m['name']}',
          parameters: [
{params}          ],
          returnType: {q(m['returns'])},
          body: [
{body}          ],
{flags}          visibility: 'public',
        }}),
"""
    return f"      methods: [\n{out}      ],\n"


def definition(folder, cls, doc, header, parts, needs, inc='I1'):
    path = f'{folder}/{cls}Definition.ts'
    depth = '../../../latest/src/ts/EAM/layer3' if '/latest/model' in folder and not folder.endswith('Web4MDA/latest/model') else '../src/ts/EAM/layer3'
    imp = ''.join(f"import {{ {n} }} from '{depth}/{n}.js';\n" for n in sorted(needs))
    body = ''.join(p(path) for p in parts)
    text = f"""{imp}
/**
 * The model source of `{cls}` (spec 12 rule 4, Tron Q1): one file per class, in its owning component's `model/`.
 * {doc} Spec 14 {inc}.
 */
export class {cls}Definition {{
  constructor() {{}}

  get model(): ClassModel {{
    return new ClassModel().init({{
      uuid: '{U(path, cls)}',
      name: '{cls}',
      level: 'M1',
      language: '',
      namespace: '',
{header}{body}    }});
  }}
}}
"""
    os.makedirs(folder, exist_ok=True)
    open(path, 'w').write(text)
    print('wrote', path.replace(ROOT + '/', ''))


def gen(name, target):
    return (f'extends {target}', 'generalization', '', target, '1')


def end(name, source, target, mu):
    return (name, 'contains', source, target, mu)


BASE = {'ClassModel', 'ImportModel'}
A, R, M = 'AttributeModel', 'RelationshipModel', 'MethodModel'

# ---------------------------------------------------------------- models (layer 3)
definition(f'{PKG}/latest/model', 'TaggedProfileModel', 'CORBA TaggedProfile `{tag, data}`: the tag and the tagged components (0..n).', '',
           [lambda p: imports(p, ['ItemModel', 'TaggedComponent']),
            lambda p: attrs(p, [('tag', '', '0', False)]),
            lambda p: rels(p, [gen('', 'ItemModel'), end('components', 'TaggedProfileModel', 'TaggedComponent', '0..n')])], BASE | {A, R})
definition(f'{PKG}/latest/model', 'TaggedComponentModel', 'CORBA TaggedComponent `{tag, data}`: the extension slot of a profile.', '',
           [lambda p: imports(p, ['ItemModel']),
            lambda p: attrs(p, [('tag', '', '0', False), ('data', '', "''", False)]),
            lambda p: rels(p, [gen('', 'ItemModel')])], BASE | {A, R})
definition(f'{PKG}/latest/model', 'SecureTransportModel', 'TAG_SSL_SEC_TRANS (tag 20): TLS required, and the TLS port.', '',
           [lambda p: imports(p, ['TaggedComponentModel']),
            lambda p: attrs(p, [('tag', '', '20', True), ('port', '', '0', False), ('tlsRequired', '', 'true', False)]),
            lambda p: rels(p, [gen('', 'TaggedComponentModel')])], BASE | {A, R}, 'I3')
definition(f'{PKG}/RepositoryId/latest/model', 'RepositoryIdModel', 'CORBA type_id: an instance of the existing `Namespace`, the name, an instance of the existing `Version`.', '',
           [lambda p: imports(p, ['ItemModel', 'Namespace', 'Version']),
            lambda p: attrs(p, []),
            lambda p: rels(p, [gen('', 'ItemModel'), end('namespace', 'RepositoryIdModel', 'Namespace', '1'), end('version', 'RepositoryIdModel', 'Version', '1')])], BASE | {A, R})
definition(f'{PKG}/ObjectKey/latest/model', 'ObjectKeyModel', 'CORBA object_key: keys the TYPE itself (a RepositoryId) or an instance uuid — never a scheme string.', '',
           [lambda p: imports(p, ['ItemModel', 'RepositoryId']),
            lambda p: attrs(p, [('instanceUuid', '', "''", False)]),
            lambda p: rels(p, [gen('', 'ItemModel'), end('repositoryId', 'ObjectKeyModel', 'RepositoryId', '0..1')])], BASE | {A, R})
definition(f'{PKG}/latest/model', 'InternetProfileModel', 'TAG_INTERNET_IOP (tag 0): host, port, the object key.', '',
           [lambda p: imports(p, ['ObjectKey', 'TaggedProfileModel']),
            lambda p: attrs(p, [('host', '', "''", False), ('port', '', '0', False)]),
            lambda p: rels(p, [gen('', 'TaggedProfileModel'), end('objectKey', 'InternetProfileModel', 'ObjectKey', '1')])], BASE | {A, R})
definition(f'{PKG}/Ior/latest/model', 'IorModel', 'CORBA IOR = type_id (0..1 in I1–I2) + sequence<TaggedProfile> (1..n) — relationship ends, never flat strings.', '',
           [lambda p: imports(p, ['ItemModel', 'RepositoryId', 'TaggedProfile']),
            lambda p: attrs(p, []),
            lambda p: rels(p, [gen('', 'ItemModel'), end('typeId', 'IorModel', 'RepositoryId', '0..1'), end('profiles', 'IorModel', 'TaggedProfile', '1..n')])], BASE | {A, R})

# ---------------------------------------------------------------- components (layer 2)
definition(f'{PKG}/latest/model', 'TaggedProfile', 'Abstract CORBA TaggedProfile: one way to reach the object; concrete profiles bind their own model.',
           "      isAbstract: true,\n      typeParameters: ['M extends TaggedProfileModel = TaggedProfileModel'],\n      typeArguments: { UcpComponent: ['M'] },\n",
           [lambda p: imports(p, ['TaggedComponent', 'TaggedProfileModel', 'UcpComponent']),
            lambda p: methods(p, [{'name': 'tag', 'returns': 'number', 'isGetter': True, 'body': ['return this.model.tag ?? 0;']},
                                  {'name': 'components', 'returns': 'TaggedComponent[]', 'isGetter': True, 'body': ['return this.model.components ?? [];']}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R})
definition(f'{PKG}/latest/model', 'TaggedComponent', 'Abstract CORBA TaggedComponent `{tag, data}`: the extension slot. Its JSON is the raw `data` when held (an unknown tag, preserved), else `{tag}`; SecureTransport (I3) is the first known one.',
           "      isAbstract: true,\n      typeParameters: ['M extends TaggedComponentModel = TaggedComponentModel'],\n      typeArguments: { UcpComponent: ['M'] },\n",
           [lambda p: imports(p, ['TaggedComponentModel', 'UcpComponent']),
            lambda p: methods(p, [{'name': 'tag', 'returns': 'number', 'isGetter': True, 'body': ['return this.model.tag ?? 0;']},
                                  {'name': 'json', 'returns': 'Record<string, unknown>', 'isGetter': True, 'body': [
                                      "const data = this.model.data ?? '';",
                                      "return data === '' ? { tag: this.tag } : JSON.parse(data);"]}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R})
definition(f'{PKG}/UnknownTaggedComponent/latest/model', 'UnknownTaggedComponent', 'A TaggedComponent whose tag no class knows (rule 6, CORBA): PRESERVED, never dropped — its raw JSON is kept in `data` and re-emitted unchanged.',
           "      isEntry: true,\n      typeArguments: { TaggedComponent: ['TaggedComponentModel'] },\n",
           [lambda p: imports(p, ['TaggedComponent', 'TaggedComponentModel']),
            lambda p: methods(p, []),
            lambda p: rels(p, [gen('', 'TaggedComponent')])], BASE | {M, R}, 'I3')
definition(f'{PKG}/SecureTransport/latest/model', 'SecureTransport', 'TAG_SSL_SEC_TRANS (rule 6, F3): the first concrete TaggedComponent — TLS required, and the TLS port. Serialized in the scenario-unit JSON next to the IOR string, never inside it.',
           "      isEntry: true,\n      typeArguments: { TaggedComponent: ['SecureTransportModel'] },\n",
           [lambda p: imports(p, ['SecureTransportModel', 'TaggedComponent']),
            lambda p: methods(p, [
                {'name': 'port', 'returns': 'number', 'isGetter': True, 'body': ['return this.model.port ?? 0;']},
                {'name': 'isTlsRequired', 'returns': 'boolean', 'isGetter': True, 'body': ['return this.model.tlsRequired ?? true;']},
                {'name': 'json', 'returns': 'Record<string, unknown>', 'isGetter': True, 'isOverride': True, 'body': [
                    'return { tag: this.tag, port: this.port, tlsRequired: this.isTlsRequired };']}]),
            lambda p: rels(p, [gen('', 'TaggedComponent')])], BASE | {M, R}, 'I3')
definition(f'{PKG}/RepositoryId/latest/model', 'RepositoryId', 'CORBA type_id: renders `<ns>.<Name>.<version>` from its Namespace and Version INSTANCES.',
           "      isEntry: true,\n      typeArguments: { UcpComponent: ['RepositoryIdModel'] },\n",
           [lambda p: imports(p, ['Namespace', 'RepositoryIdModel', 'UcpComponent', 'Version']),
            lambda p: methods(p, [
                {'name': 'namespace', 'returns': 'Namespace | undefined', 'isGetter': True, 'body': ['return this.model.namespace;']},
                {'name': 'version', 'returns': 'Version | undefined', 'isGetter': True, 'body': ['return this.model.version;']},
                {'name': 'toString', 'returns': 'string', 'isOverride': True, 'body': [
                    'const m = this.model;',
                    "return [m.namespace?.namespace ?? '', m.name ?? '', m.version?.name ?? ''].filter((part) => part !== '').join('.');"]}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R})
definition(f'{PKG}/ObjectKey/latest/model', 'ObjectKey', 'CORBA object_key: component vs instance is WHAT IT KEYS (rule 2).',
           "      isEntry: true,\n      typeArguments: { UcpComponent: ['ObjectKeyModel'] },\n",
           [lambda p: imports(p, ['ObjectKeyModel', 'RepositoryId', 'UcpComponent']),
            lambda p: methods(p, [
                {'name': 'repositoryId', 'returns': 'RepositoryId | undefined', 'isGetter': True, 'body': ['return this.model.repositoryId;']},
                {'name': 'isInstance', 'returns': 'boolean', 'isGetter': True, 'body': ["return (this.model.instanceUuid ?? '') !== '';"]},
                {'name': 'toString', 'returns': 'string', 'isOverride': True, 'body': [
                    "return this.isInstance ? (this.model.instanceUuid ?? '') : (this.model.repositoryId?.toString() ?? '');"]}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R})
definition(f'{PKG}/InternetProfile/latest/model', 'InternetProfile', 'TAG_INTERNET_IOP: the IIOP profile — `<host>:<port>` and the object key.',
           "      isEntry: true,\n      typeArguments: { TaggedProfile: ['InternetProfileModel'] },\n",
           [lambda p: imports(p, ['InternetProfileModel', 'ObjectKey', 'TaggedProfile']),
            lambda p: methods(p, [
                {'name': 'address', 'returns': 'string', 'isGetter': True, 'body': ["return `${this.model.host ?? ''}:${this.model.port ?? 0}`;"]},
                {'name': 'objectKey', 'returns': 'ObjectKey | undefined', 'isGetter': True, 'body': ['return this.model.objectKey;']}]),
            lambda p: rels(p, [gen('', 'TaggedProfile')])], BASE | {M, R})
definition(f'{PKG}/Ior/latest/model', 'Ior', 'An Interoperable Object Reference as a typed graph (spec/ior.md): the string exists only at the transport boundary.',
           "      isEntry: true,\n      typeArguments: { UcpComponent: ['IorModel'] },\n",
           [lambda p: imports(p, ['InternetProfile', 'IorModel', 'Namespace', 'ObjectKey', 'RepositoryId', 'SecureTransport', 'TaggedComponent', 'TaggedProfile', 'UcpComponent', 'UnknownTaggedComponent', 'Version']),
            lambda p: methods(p, [
                {'name': 'typeId', 'returns': 'RepositoryId | undefined', 'isGetter': True, 'body': ['return this.model.typeId;']},
                {'name': 'profiles', 'returns': 'TaggedProfile[]', 'isGetter': True, 'body': ['return this.model.profiles ?? [];']},
                {'name': 'objectKey', 'returns': 'ObjectKey | undefined', 'isGetter': True, 'body': ['return this.profiles.find((p) => p instanceof InternetProfile)?.objectKey;']},
                {'name': 'isTyped', 'returns': 'boolean', 'isGetter': True, 'body': [
                    '// rule 4 (amended): every IOR CREATED carries its type; only a parsed legacy untyped instance string has none — never invented',
                    'return this.typeId !== undefined;']},
                {'name': 'toString', 'returns': 'string', 'isOverride': True, 'body': [
                    "const internet = this.profiles.filter((p) => p instanceof InternetProfile);",
                    "const key = internet[0]?.objectKey;",
                    "const addresses = internet.map((p) => p.address).join(','); // rule 5: corbaloc's address list, one per profile",
                    "const type = key?.isInstance === true && this.typeId !== undefined ? `${this.typeId.toString()}/` : ''; // rule 4: a typed instance names its type",
                    "return `ior:${key?.isInstance === true ? 'instance' : 'component'}://${addresses === '' ? ':0' : addresses}/${type}${key?.toString() ?? ''}`;"]},
                {'name': 'componentsJSON', 'returns': 'Array<Record<string, unknown>>', 'isGetter': True, 'body': [
                    '// rule 6: the tagged components, serialized NEXT TO the IOR string (never inside it), each naming its profile',
                    'return this.profiles.flatMap((p, profile) => p.components.map((c) => ({ profile: profile, ...c.json })));']},
                {'name': 'withComponents', 'returns': 'this', 'params': [('json', 'Array<Record<string, unknown>>')], 'body': [
                    'for (const entry of json) {',
                    '  const { profile = 0, ...component } = entry;',
                    '  this.profiles[Number(profile)]?.components.push(Ior.component(component));',
                    '}',
                    'return this;']},
                {'name': 'parse', 'returns': 'Ior', 'isStatic': True, 'params': [('text', 'string')], 'body': [
                    "const match = /^ior:([^:/]*):\\/\\/([^/]*)\\/(.*)$/.exec(text);",
                    "if (match === null) throw Ior.malformed('not an IOR', text);",
                    "const scheme = match[1] ?? '';",
                    "const address = match[2] ?? '';",
                    "const path = match[3] ?? '';",
                    "if (scheme !== 'component' && scheme !== 'instance') throw Ior.malformed('unknown scheme', text);",
                    "if (path === '') throw Ior.malformed(scheme === 'instance' ? 'missing uuid' : 'missing version', text);",
                    "const slash = path.lastIndexOf('/');",
                    "const typed = scheme === 'component' || slash >= 0; // a legacy instance string carries NO type: it stays untyped (rule 4)",
                    "const uuid = scheme === 'component' ? '' : path.slice(slash + 1);",
                    "if (scheme === 'instance' && uuid === '') throw Ior.malformed('missing uuid', text);",
                    "const type = typed ? Ior.repositoryId(scheme === 'component' ? path : path.slice(0, slash), text) : undefined;",
                    "const key = new ObjectKey().init({",
                    "  name: '',",
                    "  repositoryId: scheme === 'component' ? type : undefined,",
                    "  instanceUuid: uuid,",
                    "});",
                    "return new Ior().init({",
                    "  name: '',",
                    "  typeId: type,",
                    "  profiles: address.split(',').map((a) => Ior.profile(a, key, text)),",
                    "});"]},
                {'name': 'profile', 'returns': 'InternetProfile', 'isStatic': True, 'params': [('address', 'string'), ('key', 'ObjectKey'), ('text', 'string')], 'body': [
                    "const colon = address.lastIndexOf(':');",
                    "const host = colon < 0 ? address : address.slice(0, colon);",
                    "const port = colon < 0 ? '' : address.slice(colon + 1);",
                    "if (host === '') throw Ior.malformed('empty host', text);",
                    "if (port === '') throw Ior.malformed('missing port', text);",
                    "// each port defect has its OWN message, so a seed proves the specific guard (oopTester I2 finding 2)",
                    "if (!/^[0-9]+$/.test(port)) throw Ior.malformed('port not decimal', text);",
                    "if (/^0+$/.test(port)) throw Ior.malformed('port is zero — not in 1-65535', text);",
                    "if (port.startsWith('0')) throw Ior.malformed('port has leading zeros', text);",
                    "if (Number(port) > 65535) throw Ior.malformed('port out of range 1-65535', text);",
                    "return new InternetProfile().init({",
                    "  name: '',",
                    "  tag: 0,",
                    "  host: host,",
                    "  port: Number(port),",
                    "  objectKey: key,",
                    "});"]},
                {'name': 'component', 'returns': 'TaggedComponent', 'isStatic': True, 'params': [('json', 'Record<string, unknown>')], 'body': [
                    "const secure = new SecureTransport().init(); // a known tag is ITS class; an unknown tag is preserved, never dropped (rule 6)",
                    "if (json['tag'] === secure.tag) {",
                    "  return new SecureTransport().init({",
                    "    name: '',",
                    "    tag: secure.tag,",
                    "    data: '',",
                    "    port: Number(json['port'] ?? 0),",
                    "    tlsRequired: json['tlsRequired'] !== false,",
                    "  });",
                    "}",
                    "return new UnknownTaggedComponent().init({",
                    "  name: '',",
                    "  tag: Number(json['tag'] ?? 0),",
                    "  data: JSON.stringify(json),",
                    "});"]},
                {'name': 'repositoryId', 'returns': 'RepositoryId', 'isStatic': True, 'params': [('dotted', 'string'), ('text', 'string')], 'body': [
                    "const segments = dotted.split('.');",
                    "if (segments.length < 2 || segments.some((s) => s === '')) throw Ior.malformed('missing version', text);",
                    "const version = segments.pop() ?? '';",
                    "const name = segments.pop() ?? '';",
                    "const namespace = segments.join('.');",
                    "return new RepositoryId().init({",
                    "  name: name,",
                    "  namespace: namespace === '' ? undefined : new Namespace().init({",
                    "    name: namespace,",
                    "  }),",
                    "  version: new Version().init({",
                    "    name: version,",
                    "  }),",
                    "});"]},
                {'name': 'malformed', 'returns': 'Error', 'isStatic': True, 'params': [('defect', 'string'), ('text', 'string')], 'body': [
                    "const error = new Error(`Ior.parse: ${defect} — '${text}'`);",
                    "error.name = 'IorParseError';",
                    "return error;"]}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R, 'ParameterModel'})

# ---------------------------------------------------------------- spec 14 I2: Link (oopPO ruling (2): local link = folder + name, path DERIVED)
definition(f'{PKG}/Link/latest/model', 'LinkModel', 'A link of a scenario unit: a remote `ior` end, OR a local ln link = a `folder` end + its file `name`; its relative path is DERIVED, never stored (eamd-ucp.md AC2).', '',
           [lambda p: imports(p, ['DefaultFolder', 'Ior', 'ItemModel']),
            lambda p: attrs(p, []),
            lambda p: rels(p, [gen('', 'ItemModel'), end('folder', 'LinkModel', 'DefaultFolder', '0..1'), end('ior', 'LinkModel', 'Ior', '0..1')])], BASE | {A, R})
definition(f'{PKG}/Link/latest/model', 'Link', "A link: a remote Ior OR a local ln link whose relative path is derived from its folder's breadcrumb and its name; `toString()` emits today's exact string.",
           "      isEntry: true,\n      typeArguments: { UcpComponent: ['LinkModel'] },\n",
           [lambda p: imports(p, ['DefaultFolder', 'Ior', 'LinkModel', 'UcpComponent']),
            lambda p: methods(p, [
                {'name': 'ior', 'returns': 'Ior | undefined', 'isGetter': True, 'body': ['return this.model.ior;']},
                {'name': 'folder', 'returns': 'DefaultFolder | undefined', 'isGetter': True, 'body': ['return this.model.folder;']},
                {'name': 'relativePath', 'returns': 'string', 'isGetter': True, 'body': [
                    "return this.folder === undefined ? this.name : `${this.folder.path}/${this.name}`; // DERIVED like DefaultFolder.path (AC2-AC4)"]},
                {'name': 'toString', 'returns': 'string', 'isOverride': True, 'body': ['return this.ior?.toString() ?? this.relativePath;']},
                {'name': 'parse', 'returns': 'Link', 'isStatic': True, 'params': [('text', 'string')], 'body': [
                    "if (text.startsWith('ior:')) {",
                    "  return new Link().init({",
                    "    name: '',",
                    "    folder: undefined,",
                    "    ior: Ior.parse(text),",
                    "  });",
                    "}",
                    "const segments = text.split('/');",
                    "const name = segments.pop() ?? '';",
                    "return new Link().init({",
                    "  name: name,",
                    "  folder: Link.folderOf(segments, undefined),",
                    "  ior: undefined,",
                    "});"]},
                {'name': 'folderOf', 'returns': 'DefaultFolder | undefined', 'isStatic': True, 'params': [('segments', 'string[]'), ('parent', 'DefaultFolder | undefined')], 'body': [
                    "// in memory, by name: a folder chain whose breadcrumb IS the relative path — nothing declared, nothing written",
                    "const [first, ...rest] = segments;",
                    "if (first === undefined) return parent;",
                    "const folder = new DefaultFolder().init({",
                    "  name: first,",
                    "});",
                    "parent?.add(folder);",
                    "return Link.folderOf(rest, folder);"]}]),
            lambda p: rels(p, [gen('', 'UcpComponent')])], BASE | {M, R, 'ParameterModel'})
