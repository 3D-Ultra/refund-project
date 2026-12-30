import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {describe, it} from 'node:test';

import {decideRefund} from '../src/decision.js';
import {CASES, FIXED_TODAY} from './cases.js';

const PYTHON_SCRIPT = `
import datetime, json, sys
import refund

cases = json.load(sys.stdin)
results = []
for case in cases:
    a = case['answers']
    r = refund.decide_refund(
        datetime.date.fromisoformat(a['purchaseDate']),
        a['hasBill'],
        a['anyOpened'],
        a['amount'],
        a['paymentMethod'],
        datetime.date.fromisoformat(case['today']),
    )
    results.append({
        'decision': r.decision,
        'reason': r.reason,
        'rules': r.rules,
        'refundMethod': r.refund_method,
    })
json.dump(results, sys.stdout, ensure_ascii=True)
`;

describe('parity with ../refund.py', () => {
  it('produces identical decisions, reasons, and rules for every case', () => {
    // refund.py lives one directory above refund-ink/
    const pythonCwd = path.resolve(import.meta.dirname, '../..');
    const run = spawnSync('python', ['-c', PYTHON_SCRIPT], {
      cwd: pythonCwd,
      input: JSON.stringify(CASES.map(testCase => ({answers: testCase.answers, today: FIXED_TODAY}))),
      encoding: 'utf8',
    });

    assert.equal(run.status, 0, `python failed: ${run.stderr}`);
    const pythonResults = JSON.parse(run.stdout) as Array<{
      decision: string;
      reason: string;
      rules: Record<string, boolean>;
      refundMethod: string;
    }>;

    assert.equal(pythonResults.length, CASES.length);
    CASES.forEach((testCase, index) => {
      const tsResult = decideRefund(testCase.answers, FIXED_TODAY);
      assert.deepEqual(
        {
          decision: tsResult.decision,
          reason: tsResult.reason,
          rules: tsResult.rules,
          refundMethod: tsResult.refundMethod,
        },
        pythonResults[index],
        `Mismatch for case: ${testCase.name}`,
      );
    });
  });
});
