    return new ClassModel().init({
      uuid: '656e822b-e097-47c5-bc90-3f227422263b',
      name: 'M2ES2020Attribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1fbc5b5f-2dd5-411c-b62c-bbbcd91c29d9',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: 'cb970952-f625-4e28-8e9e-0ae4b721b870',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: '0b583b05-9df5-4945-889f-012f06f73155',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'aa295e0c-526f-4a11-ae5a-53712456900f',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "return `${a.isStatic ? 'static ' : ''}${a.name} = ${a.initializer};`;",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '518814b0-a644-43f3-8357-cd354074578a',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '1e6b8dff-68a6-41cb-a429-89b57deddb2d',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });