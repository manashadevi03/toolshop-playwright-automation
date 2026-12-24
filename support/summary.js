// Writes a short result table for the GitHub Actions page.
import { existsSync, readFileSync, appendFileSync } from 'node:fs';

const report = JSON.parse(readFileSync('results.json', 'utf8'));
const rows = [];
// The text of an attachment, saved in the report or in a file
const read = (result, name) => {
  const a = result?.attachments?.find((x) => x.name === name);
  if (!a) return '';
  if (a.body) return Buffer.from(a.body, 'base64').toString();
  return existsSync(a.path) ? readFileSync(a.path, 'utf8') : '';
};
const walk = (suite, path) => {
  for (const spec of suite.specs ?? [])
    for (const t of spec.tests)
      rows.push({
        project: t.projectName,
        title: [...path, spec.title].join(' > '),
        status: t.status,
        network: read(t.results.findLast((x) => x.error), 'network-problems'),
        page: read(t.results.findLast((x) => x.error), 'error-context'),
        // for a test that passed on retry, this is the error of the first try
        error: t.results.findLast((x) => x.error)?.error.message.replace(/\u001b\[\d+m/g, '') ?? '',
      });
  for (const s of suite.suites ?? []) walk(s, s.title && !s.title.endsWith('.js') ? [...path, s.title] : path);
};
report.suites.forEach((s) => walk(s, []));

// Network problems and the start of the page content at the moment of the failure
const details = (r) => {
  const yaml = r.page.split('```yaml')[1]?.split('```')[0] ?? '';
  const snapshot = yaml.slice(Math.max(0, yaml.indexOf('- heading'))); // skip the menu
  return `Network problems:\n${r.network.slice(0, 600) || 'none'}\n\nPage:\n${snapshot.slice(0, 1200)}`;
};

const words = { expected: 'passed', unexpected: 'failed', flaky: 'passed on retry', skipped: 'skipped' };
const projects = [...new Set(rows.map((r) => r.project))];
const count = (p, s) => rows.filter((r) => r.project === p && r.status === s).length;
let out = '## Playwright results\n\n| Project | Passed | Failed | Passed on retry | Skipped |\n|---|---|---|---|---|\n';
for (const p of projects) out += `| ${p} | ${Object.keys(words).map((s) => count(p, s)).join(' | ')} |\n`;
for (const r of rows.filter((r) => r.status === 'unexpected' || r.status === 'flaky'))
  out += `\n**${words[r.status]}:** ${r.project} - ${r.title}\n\n\`\`\`\n${r.error.slice(0, 700)}\n\n${details(r)}\n\`\`\`\n`;
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, out);
console.log(out);
