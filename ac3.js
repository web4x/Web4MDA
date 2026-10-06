for (const [i, p] of process.argv.slice(2).entries()) {
  const r = require(p);
  for (const f of r.testResults) for (const a of f.assertionResults)
    if (/start\(\)/.test(a.title))
      console.log(`run${i + 1} ${String(Math.round(a.duration)).padStart(5)}ms ${f.name.split('/test/').pop()} :: ${a.title.slice(0, 85)}`);
}
