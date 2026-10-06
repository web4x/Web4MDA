    return new ClassModel().init({
      uuid: 'af39d0bc-832a-4b4d-b744-94a7015ae53e',
      name: 'M2TypescriptAttribute',
      level: 'M2',
      language: '',
      namespace: 'MOF.M2',
      isEntry: true,
      imports: [
        new ImportModel().init({
          uuid: '1d535b7a-f144-48d1-aa8b-d25d80cc5b99',
          name: 'Model',
          declaredBy: 'Model',
        }),
        new ImportModel().init({
          uuid: '415fed80-d292-474f-8f56-bc249c350588',
          name: 'M3Attribute',
          declaredBy: 'M3Attribute',
        }),
        new ImportModel().init({
          uuid: 'c983510f-6f71-4422-85c3-98836630519c',
          name: 'M2AbstractAttribute',
          declaredBy: 'M2AbstractAttribute',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: '93f13b93-b1e1-4104-ad4b-f0e26ca6a230',
          name: 'toSource',
          returnType: 'string',
          body: [
            'const a = this.attribute;',
            "const visibility = a.visibility === 'public' ? '' : `${a.visibility} `;",
            "const modifiers = `${a.isStatic ? 'static ' : ''}${a.isReadonly ? 'readonly ' : ''}${a.isOverride ? 'override ' : ''}`;",
            "const type = a.type === '' ? '' : `: ${a.type}`;",
            'return `${visibility}${modifiers}${a.name}${type} = ${a.initializer};`;',
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f9b694cd-7f3a-46d4-85d8-4c3c6806b173',
          name: 'extends M2AbstractAttribute',
          kind: 'generalization',
          source: '',
          target: 'M2AbstractAttribute',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'e7dc64b5-c52f-4201-bf34-65ca86395cd6',
          name: 'instanceOf M3Attribute',
          kind: 'instanceOf',
          source: '',
          target: 'M3Attribute',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });