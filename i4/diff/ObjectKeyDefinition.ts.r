    return new ClassModel().init({
      uuid: '9b34991c-be9a-48db-8f52-cdb208104efb',
      name: 'ObjectKey',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { UcpComponent: ['ObjectKeyModel'] },
      imports: [
        new ImportModel().init({
          uuid: '3f0108b5-0146-4e10-abf8-d3358e35bea3',
          name: 'ObjectKeyModel',
          declaredBy: 'ObjectKeyModel',
        }),
        new ImportModel().init({
          uuid: 'f63c8a29-0c15-4449-a862-736ebfc94e29',
          name: 'RepositoryId',
          declaredBy: 'RepositoryId',
        }),
        new ImportModel().init({
          uuid: 'c9163872-adb9-4359-8873-936ad22d6ef9',
          name: 'UcpComponent',
          declaredBy: 'UcpComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'feb368b8-1342-4310-9a1a-a21b30a933d7',
          name: 'repositoryId',
          returnType: 'RepositoryId | undefined',
          body: [
            'return this.model.repositoryId;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: 'be0bd5c7-53b6-4c68-98a5-6dace2545028',
          name: 'isInstance',
          returnType: 'boolean',
          body: [
            "return (this.model.instanceUuid ?? '') !== '';",
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '6b480ea5-ce78-48fd-a8e1-5325feb69eb9',
          name: 'toString',
          returnType: 'string',
          body: [
            "return this.isInstance ? (this.model.instanceUuid ?? '') : (this.model.repositoryId?.toString() ?? '');",
          ],
          visibility: 'public',
          isOverride: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: 'f0f05505-ae06-4993-ab4c-1948f7a47c3e',
          name: 'extends UcpComponent',
          kind: 'generalization',
          source: '',
          target: 'UcpComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });