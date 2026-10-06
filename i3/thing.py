from paired import Pair
p = Pair('M2ThingClass')
p.line("return `interface ${c.name}${params}${this.listed(' extends ', this.supersOf(c))}${container.map((t) => ` containedBy ${t}`).join('')} {`;", [
    "const packaged = this.levelTargets(c, 'packagedIn').map((t) => ` packagedIn ${t}`).join('');",
    "return `interface ${c.name}${params}${this.listed(' extends ', this.supersOf(c))}${container.map((t) => ` containedBy ${t}`).join('')}${packaged} {`;"], depth=2)
p.line("const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');", [
    "const container = this.levelTargets(c, 'containedBy').map((t) => ` containedBy ${t}`).join('');",
    "const packaged = this.levelTargets(c, 'packagedIn').map((t) => ` packagedIn ${t}`).join('');"])
p.line("return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${instanceOf} {`;",
       "return `${modifiers}class ${c.name}${params}${extended}${implemented}${container}${packaged}${instanceOf} {`;")
p.line("const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || (r.kind === 'containedBy' && r.name === '')));", [
    "const odd = c.relationships.filter((r) => r.kind !== 'generalization' && r.kind !== 'realization' && !this.ends(c).includes(r) && !(r.kind === 'instanceOf' || ((r.kind === 'containedBy' || r.kind === 'packagedIn') && r.name === '')));",
    "const containers = c.relationships.filter((r) => r.kind === 'packagedIn').map((r) => r.target);",
    "if (containers.length > 1) throw new Error(`M2ThingClass: ${c.name} is packagedIn ${containers.join(', ')} — a component has ONE container`);"])
p.save()
