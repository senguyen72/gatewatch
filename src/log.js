import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const RUNS_DIR = path.join(process.cwd(), 'runs');

export function ensureRunsDir() {
  if (!fs.existsSync(RUNS_DIR)) {
    fs.mkdirSync(RUNS_DIR, { recursive: true });
  }
}

export function appendLog(filename, record) {
  ensureRunsDir();
  const filePath = path.join(RUNS_DIR, filename);
  const timestamp = new Date().toISOString();
  const line = JSON.stringify({ timestamp, ...record }) + '\n';
  fs.appendFileSync(filePath, line);
}