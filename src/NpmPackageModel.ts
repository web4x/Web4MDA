import { ItemModel } from './ItemModel.js';

/**
 * The model of this repository's npm package — the source of truth for `package.json`, which is GENERATED from it
 * (spec/bootstrap.md rule 5). NOTE what is absent: there is no `scripts` map. The model carries ONE `startCommand`,
 * so "more than one npm verb" is UNREPRESENTABLE rather than merely gated (AC2) — the renderer emits `{ start }`.
 */
export class NpmPackageModel extends ItemModel {
  version = '';
  isPrivate = true;
  license = '';
  moduleType = 'module';
  main = '';
  types = '';
  engineNode = '';
  startCommand = '';

  constructor() {
    super();
  }
}
