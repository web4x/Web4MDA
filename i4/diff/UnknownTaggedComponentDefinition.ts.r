    return new ClassModel().init({
      uuid: '90518c84-d154-455e-9e9a-6f825dabe0f5',
      name: 'UnknownTaggedComponent',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { TaggedComponent: ['TaggedComponentModel'] },
      imports: [
        new ImportModel().init({
          uuid: '74587a9a-9c7e-4db9-9ade-d84c8d2fca6f',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
        }),
        new ImportModel().init({
          uuid: '60b5145c-2281-4727-b80f-5feaeac16f96',
          name: 'TaggedComponentModel',
          declaredBy: 'TaggedComponentModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '41f31cdf-a392-4322-8ae2-db26ac33c0cc',
          name: 'extends TaggedComponent',
          kind: 'generalization',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });