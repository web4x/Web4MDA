import { FileModel } from '../../../../../../latest/src/ts/EAM/layer3/FileModel.js';

/** The model of a ScenarioIndex: the FileModel of its folder plus the `host` and `port` its instance IORs carry. */
export class ScenarioIndexModel extends FileModel {
  host = '';
  port = 0;
  constructor() {
    super();
  }
}
