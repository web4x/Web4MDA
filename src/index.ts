/**
 * Web4MDA — Web4 Model-Driven Architecture.
 * Entry point. Radical OOP: every domain concept is a class owning its data and behaviour.
 */
export class Web4MDA {
  readonly name = 'Web4MDA';
  readonly version = '0.1.0';

  describe(): string {
    return `${this.name} v${this.version}`;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(new Web4MDA().describe());
}
