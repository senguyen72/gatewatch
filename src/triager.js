import fs from 'node:fs';
import path from 'node:path';

const ISSUES_FILE = path.join(process.cwd(), 'issues.json');
const EFFORT_ORDER = ['trivial', 'minor', 'major', 'critical', 'blocker'];

function effortRank(effort) {
  const rank = EFFORT_ORDER.indexOf(effort);
  return rank === -1 ? EFFORT_ORDER.length : rank;
}

export function pickTask() {
  let issues;
  try {
    issues = JSON.parse(fs.readFileSync(ISSUES_FILE, 'utf-8'));
  } catch {
    return null;
  }
  if (!Array.isArray(issues)) return null;

  const open = issues.filter(
    (issue) => issue.status !== 'closed' && issue.status !== 'resolved'
  );
  if (open.length === 0) return null;

  open.sort((a, b) => {
    const byEffort = effortRank(a.effort || 'major') - effortRank(b.effort || 'major');
    return byEffort === 0 ? (a.createdAt || 0) - (b.createdAt || 0) : byEffort;
  });
  return open[0];
}

export function docsDrift(readmePath, filePaths) {
  const readme = fs.readFileSync(readmePath, 'utf-8');
  const readmePaths = new Set();
  for (const match of readme.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
    readmePaths.add(match[1]);
  }
  const missing = filePaths.filter(
    (file) => !readmePaths.has(file) && !readmePaths.has(`docs/${file}`)
  );
  return { hasDrift: missing.length > 0, missing };
}
