import { describe, it } from 'node:test';
import assert from 'node:assert';
import { loadCheckpoint, saveCheckpoint, markDone } from '../src/checkpoint.js';
import { gateVerdict } from '../src/verifier.js';
import { pickTask } from '../src/triager.js';

describe('gatewatch checkpoint', () => {
  it('loadCheckpoint returns object with done Set for missing file', () => {
    const result = loadCheckpoint('nonexistent.json');
    assert.ok(result.done instanceof Set);
  });

  it('saveCheckpoint and loadCheckpoint round-trip', () => {
    saveCheckpoint('test.json', { key: 'value' });
    const result = loadCheckpoint('test.json');
    assert.strictEqual(result.key, 'value');
    assert.ok(result.done instanceof Set);
  });

  it('markDone adds task id to done set', () => {
    markDone('test.json', 'task-1');
    const result = loadCheckpoint('test.json');
    assert.ok(result.done.has('task-1'));
  });
});

describe('gatewatch verifier', () => {
  it('gateVerdict returns pass for true', () => {
    assert.strictEqual(gateVerdict(true), 'pass');
  });

  it('gateVerdict returns fail for false', () => {
    assert.strictEqual(gateVerdict(false), 'fail');
  });

  it('gateVerdict returns unknown for null', () => {
    assert.strictEqual(gateVerdict(null), 'unknown');
  });

  it('gateVerdict returns unknown for undefined', () => {
    assert.strictEqual(gateVerdict(undefined), 'unknown');
  });

  it('gateVerdict returns unknown for non-boolean', () => {
    assert.strictEqual(gateVerdict('yes'), 'unknown');
  });
});

describe('gatewatch triager', () => {
  it('pickTask is a function', () => {
    assert.ok(typeof pickTask === 'function');
  });
});