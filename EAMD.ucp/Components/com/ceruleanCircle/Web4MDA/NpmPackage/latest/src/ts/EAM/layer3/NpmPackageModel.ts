import { ItemModel } from '../../../../../../latest/src/ts/EAM/layer3/ItemModel.js';

/**
 * The model of this repository's npm package — the source of truth for `package.json`, which is GENERATED from it
 * (spec/bootstrap.md rule 5). NOTE what is absent: there is no `scripts` map. The model carries exactly the two verb
 * fields `startCommand` and `testCommand` (rule 1, amended by Tron 2026-09-28: starting and testing are different
 * acts), so a THIRD npm verb is UNREPRESENTABLE rather than merely gated (AC2) — the renderer emits `{ start, test }`.
 */
export class NpmPackageModel extends ItemModel {
  version: string = '';
  isPrivate: boolean = true;
  license: string = '';
  moduleType: string = 'module';
  main: string = '';
  types: string = '';
  engineNode: string = '';
  startCommand: string = '';
  testCommand: string = '';

  constructor() {
    super();
  }

  static override get namespace(): string {
    return 'com.ceruleanCircle.Web4MDA';
  }

  static override get component(): string {
    return 'com.ceruleanCircle.Web4MDA.NpmPackage';
  }
}
