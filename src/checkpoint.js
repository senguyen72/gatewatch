import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const CHECKPOINT_DIR = path.join(os.tmpdir(), 'gatewatch-checkpoints');

function parseDone(raw) {
  if (!raw) return new Set();
  if (Array.isArray(raw)) return new Set(raw);
  if (typeof raw === 'object') return new Set(Object.keys(raw));
  return new Set();
}

function stringifyDone(set) {
  if (!set || !(set instanceof Set)) return null;
  return Array.from(set);
}

export function loadCheckpoint(file) {
  const filePath = path.join(CHECKPOINT_DIR, file);
  try {
    fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
    const data = fs.readFileSync(filePath, 'utf-8');
    const raw = JSON.parse(data);
    return { ...raw, done: parseDone(raw.done) };
  } catch {
    return { done: new Set() };
  }
}

export function saveCheckpoint(file, data) {
  fs.mkdirSync(CHECKPOINT_DIR, { recursive: true });
  const filePath = path.join(CHECKPOINT_DIR, file);
  const serializable = {
    ...data,
    done: stringifyDone(data.done),
  };
  fs.writeFileSync(filePath, JSON.stringify(serializable, null, 2), 'utf-8');
}

export function markDone(file, taskId) {
  const checkpoint = loadCheckpoint(file);
  checkpoint.done.add(taskId);
  saveCheckpoint(file, checkpoint);
}

export function isDone(file, taskId) {
  const checkpoint = loadCheckpoint(file);
  if (!checkpoint || !checkpoint.done) return false;
  return checkpoint.done.has(taskId);
}