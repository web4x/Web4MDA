import { ItemModel } from './ItemModel.js';

/** The model of ONE npm dependency of a package: its registry `name`, its semver `range`, and whether it is a dev unit. */
export class NpmDependencyModel extends ItemModel {
  range = '';
  isDev = false;

  constructor() {
    super();
  }
}
