// Writes a short result table for the GitHub Actions page.
import { readFileSync, appendFileSync } from 'node:fs';

const report = JSON.parse(readFileSync('results.json', 'utf8'));
const rows = [];
const walk = (suite, path) => {
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests)
      rows.push({
        project: t.projectName,
        title: [...path, spec.title].join(' > '),
        status: t.status,
        error: t.results.at(-1)?.error?.message?.replace(/\u001b\[\d+m/g, '') ?? '',
      });
  for (const s of suite.suites ?? []) walk(s, s.title && !s.title.endsWith('.js') ? [...path, s.title] : path);
};
report.suites.forEach((s) => walk(s, []));

const words = { expected: 'passed', unexpected: 'failed', flaky: 'passed on retry', skipped: 'skipped' };
const projects = [...new Set(rows.map((r) => r.project))];
const count = (p, s) => rows.filter((r) => r.project === p && r.status === s).length;
let out = '## Playwright results\n\n| Project | Passed | Failed | Passed on retry | Skipped |\n|---|---|---|---|---|\n';
for (const p of projects) out += `| ${p} | ${Object.keys(words).map((s) => count(p, s)).join(' | ')} |\n`;
for (const r of rows.filter((r) => r.status === 'unexpected' || r.status === 'flaky'))
  out += `\n**${words[r.status]}:** ${r.project} - ${r.title}\n\n\`\`\`\n${r.error.slice(0, 700)}\n\`\`\`\n`;
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
console.log(out);
