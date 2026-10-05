import { TaggedComponentModel } from './TaggedComponentModel.js';

export class SecureTransportModel extends TaggedComponentModel {
  tag = 20;
  port = 0;
  tlsRequired = true;
  constructor() {
    super();
  }
}
