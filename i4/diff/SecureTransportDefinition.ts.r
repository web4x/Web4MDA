    return new ClassModel().init({
      uuid: 'b43d3654-8252-4010-827c-d99f15df567e',
      name: 'SecureTransport',
      level: 'M1',
      language: '',
      namespace: '',
      isEntry: true,
      typeArguments: { TaggedComponent: ['SecureTransportModel'] },
      imports: [
        new ImportModel().init({
          uuid: '0d15dcf9-011a-426d-88d8-5ab0d1f6c2f6',
          name: 'SecureTransportModel',
          declaredBy: 'SecureTransportModel',
        }),
        new ImportModel().init({
          uuid: '42fd8946-9ff4-4e22-b12f-f7b322371149',
          name: 'TaggedComponent',
          declaredBy: 'TaggedComponent',
        }),
      ],
      methods: [
        new MethodModel().init({
          uuid: 'caafc72e-2ac5-4ee9-aec5-2771eef3824a',
          name: 'port',
          returnType: 'number',
          body: [
            'return this.model.port ?? 0;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '58e8de01-9b91-47a7-ad34-bcc6ca1cad87',
          name: 'isTlsRequired',
          returnType: 'boolean',
          body: [
            'return this.model.tlsRequired ?? true;',
          ],
          visibility: 'public',
          isGetter: true,
        }),
        new MethodModel().init({
          uuid: '0f5976eb-b03d-4f88-a42a-20be780b2a8f',
          name: 'json',
          returnType: 'Record<string, unknown>',
          body: [
            'return { tag: this.tag, port: this.port, tlsRequired: this.isTlsRequired };',
          ],
          visibility: 'public',
          isOverride: true,
          isGetter: true,
        }),
      ],
      relationships: [
        new RelationshipModel().init({
          uuid: '5de1ed27-c35c-4aad-8600-dc2c09d8789b',
          name: 'extends TaggedComponent',
          kind: 'generalization',
          source: '',
          target: 'TaggedComponent',
          multiplicity: '1',
          redefines: '',
        }),
      ],
    });