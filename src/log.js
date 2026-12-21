import fs from 'node:fs';
import path from 'node:path';

const RUNS_DIR = path.join(process.cwd(), 'runs');

export function ensureRunsDir() {
  fs.mkdirSync(RUNS_DIR, { recursive: true });
}

export function appendLog(filename, record) {
  ensureRunsDir();
  const filePath = path.join(RUNS_DIR, path.basename(filename));
  const line = JSON.stringify({ timestamp: new Date().toISOString(), ...record }) + '\n';
  fs.appendFileSync(filePath, line, 'utf-8');
}
