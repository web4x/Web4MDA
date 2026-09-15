export interface Displayable {
  get name(): string;
  get displayName(): string;
  get icon(): string;
  get badge(): string;
  get description(): string;
}
