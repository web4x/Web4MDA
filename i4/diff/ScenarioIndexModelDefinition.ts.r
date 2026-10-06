    return new ClassModel().init({
      uuid: '2041fddd-14a3-42c9-a38a-f296cdf22d52',
      name: 'ScenarioIndexModel',
      level: 'M1',
      language: '',
      namespace: '',
      imports: [
        new ImportModel().init({
          uuid: 'a0447ef0-85bd-4969-bc77-9bb06cc6ad90',
          name: 'InternetProfile',
          declaredBy: 'InternetProfile',
        }),
        new ImportModel().init({
          uuid: 'bbaf6d6d-af54-44f6-b439-673f3b55c7af',
          name: 'FileModel',
          declaredBy: 'FileModel',
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '0b6322af-23b1-4a7b-932f-2b97710ca4e6',
          name: 'extends FileModel',
          kind: 'generalization',
          source: '',
          target: 'FileModel',
          multiplicity: '1',
          redefines: '',
        }),
        new RelationshipModel().init({
          uuid: '46b620dc-bdd5-44b1-b2b5-c541cb62bfd0',
          name: 'profile',
          kind: 'contains',
          source: 'ScenarioIndexModel',
          target: 'InternetProfile',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });