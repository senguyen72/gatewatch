import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ISSUES_FILE = path.join(process.cwd(), 'issues.json');

export function pickTask() {
  let issues = [];
  try {
    const data = fs.readFileSync(ISSUES_FILE, 'utf-8');
    issues = JSON.parse(data);
  } catch {
    return null;
  }

  if (!Array.isArray(issues)) return null;

  const open = issues.filter(
    (issue) => issue.status !== 'closed' && issue.status !== 'resolved'
  );

  if (open.length === 0) return null;

  const effortOrder = ['trivial', 'minor', 'major', 'critical', 'blocker'];
  const effortRank = (e) => (effortOrder.indexOf(e) >= 0 ? effortOrder.indexOf(e) : 99);

  open.sort((a, b) => {
    const ea = effortRank(a.effort || 'major');
    const eb = effortRank(b.effort || 'major');
    if (ea !== eb) return ea - eb;
    return (a.createdAt || 0) - (b.createdAt || 0);
  });

  return open[0];
}

export function docsDrift(readmePath, filePaths) {
  const readme = fs.readFileSync(readmePath, 'utf-8');
  const matched = readme.match(/\[([^\]]+)\]\(([^)]+)\)/g) || [];
  const readmePaths = new Set(
    matched.map((m) => {
      const r = m.match(/\(([^)]+)\)/);
      return r ? r[1] : '';
    })
  );

  const missing = filePaths.filter(
    (f) => !readmePaths.includes(f) && !readmePaths.includes(`docs/${f}`)
  );

  return { hasDrift: missing.length > 0, missing };
}