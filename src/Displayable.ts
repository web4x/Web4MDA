/**
 * Displayable — what a thing needs to be shown (Tron): its name and how to present it.
 * Implemented by every class that has a model, through `UcpComponent`.
 */
export interface Displayable {
  get name(): string;
  get displayName(): string;
  get icon(): string;
  get badge(): string;
  get description(): string;
}
