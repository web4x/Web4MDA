    return new ClassModel().init({
      uuid: '79d9ff1a-2626-4fce-8252-a05b8cf5919f',
      name: 'LinkModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: '8bc79bed-6d63-4c5f-b6c6-5f54b612601e',
          name: 'DefaultFolder',
          declaredBy: 'DefaultFolder',
        }),
        new ImportModel().init({
          uuid: '77897797-938c-4ef0-b68f-528cc8fbfd8a',
          name: 'Ior',
          declaredBy: 'Ior',
        }),
        new ImportModel().init({
          uuid: 'cbe46ea2-c4bb-4152-a520-3c14cc146539',
          name: 'ItemModel',
          declaredBy: 'ItemModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '915a8b71-63c7-4c89-9937-13188831fb1c',
          name: 'extends ItemModel',
          kind: 'generalization',
          source: '',
          target: 'ItemModel',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '4d5f3b9e-03e5-494f-a732-8743ce4e5c5c',
          name: 'folder',
          kind: 'contains',
          source: 'LinkModel',
          target: 'DefaultFolder',
          multiplicity: '0..1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: 'cba5482a-04c8-40ea-9158-a520a9e3be63',
          name: 'ior',
          kind: 'contains',
          source: 'LinkModel',
          target: 'Ior',
          multiplicity: '0..1',
          redefines: '',
        }),
      ],
    });