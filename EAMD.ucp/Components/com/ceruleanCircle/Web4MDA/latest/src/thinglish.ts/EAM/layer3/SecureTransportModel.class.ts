import { TaggedComponentModel } from './TaggedComponentModel.class.js';

export class SecureTransportModel extends TaggedComponentModel {
  override tag = 20;
  port = 0;
  tlsRequired = true;
  constructor() {
    super();
  }
}
