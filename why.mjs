const r = JSON.parse((await import('node:fs')).readFileSync(process.argv[2], 'utf8'));
const pat = new RegExp(process.argv[3] ?? '.');
for (const f of r.testResults)
  for (const t of f.assertionResults)
    if (t.status === 'failed' && pat.test(f.name))
      console.log((t.failureMessages[0] || '').replace(/\x1b\[[0-9;]*m/g, '').split('\n').slice(0, 14).join('\n').slice(0, 900));
