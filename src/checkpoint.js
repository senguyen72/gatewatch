import fs from 'node:fs';
import path from 'node:path';

const CHECKPOINT_DIR = path.join(process.cwd(), '.gatewatch', 'checkpoints');

function checkpointPath(file) {
  return path.join(CHECKPOINT_DIR, path.basename(file));
}

function parseDone(raw) {
  if (!raw) return new Set();
  if (Array.isArray(raw)) return new Set(raw);
  if (typeof raw === 'object') return new Set(Object.keys(raw));
  return new Set();
}

function stringifyDone(set) {
  if (!(set instanceof Set)) return null;
  return Array.from(set);
}

export function loadCheckpoint(file) {
  try {
    const data = fs.readFileSync(checkpointPath(file), 'utf-8');
    const raw = JSON.parse(data);
    return { ...raw, done: parseDone(raw.done) };
  } catch {
    return { done: new Set() };
  }
}

export function saveCheckpoint(file, data) {
  fs.mkdirSync(CHECKPOINT_DIR, { recursive: true, mode: 0o700 });
  const serializable = { ...data, done: stringifyDone(data.done) };
  fs.writeFileSync(checkpointPath(file), JSON.stringify(serializable, null, 2), {
    encoding: 'utf-8',
    mode: 0o600,
  });
}

export function markDone(file, taskId) {
  const checkpoint = loadCheckpoint(file);
  checkpoint.done.add(taskId);
  saveCheckpoint(file, checkpoint);
}

export function isDone(file, taskId) {
  return loadCheckpoint(file).done.has(taskId);
}
