import assert from 'node:assert/strict';
import {describe, it} from 'node:test';

import {
  decideRefund,
  daysSincePurchase,
  evaluateRules,
  formatInr,
  MANAGER_THRESHOLD,
  MAX_DAYS_SINCE_PURCHASE,
  RULE_1,
  RULE_2,
  RULE_3,
  RULE_4,
  ruleStatus,
} from '../src/decision.js';
import {parseAmount, parseDate, parsePaymentMethod, parseYesNo} from '../src/validation.js';
import {CASES, FIXED_TODAY} from './cases.js';

describe('decision port', () => {
  it('mirrors the SOP constants', () => {
    assert.equal(MANAGER_THRESHOLD, 500);
    assert.equal(MAX_DAYS_SINCE_PURCHASE, 7);
  });

  for (const testCase of CASES) {
    it(testCase.name, () => {
      const result = decideRefund(testCase.answers, FIXED_TODAY);
      assert.equal(result.decision, testCase.expectedDecision);
      assert.equal(result.refundMethod, testCase.answers.paymentMethod);
      assert.equal(result.rules[RULE_1], testCase.answers.purchaseDate >= '2026-12-22' && testCase.answers.purchaseDate <= FIXED_TODAY);
      assert.equal(result.rules[RULE_2], testCase.answers.hasBill);
      assert.equal(result.rules[RULE_3], !testCase.answers.anyOpened);
      assert.equal(result.rules[RULE_4], testCase.answers.amount > MANAGER_THRESHOLD);

      if (result.decision === 'Reject') {
        assert.match(result.reason, /^Failed rule\(s\): .+\.$/);
        assert.doesNotMatch(result.reason, /Escalate/);
      } else if (result.decision === 'Ask manager') {
        assert.match(result.reason, /Escalate for manager approval; do not commit to a payout\./);
      } else {
        assert.equal(result.reason, 'Rules 1-3 pass and the amount is not above ₹500 (rule 4).');
      }
    });
  }

  it('computes calendar-day differences and rule statuses for partial answers', () => {
    assert.equal(daysSincePurchase('2026-12-22', FIXED_TODAY), 7);
    assert.equal(daysSincePurchase('2026-12-21', FIXED_TODAY), 8);
    assert.equal(daysSincePurchase('2026-12-30', FIXED_TODAY), -1);
    assert.equal(daysSincePurchase('2026-02-30', FIXED_TODAY), null);

    const partial = evaluateRules({}, FIXED_TODAY);
    assert.deepEqual(partial, {
      [RULE_1]: null,
      [RULE_2]: null,
      [RULE_3]: null,
      [RULE_4]: null,
    });
    assert.equal(ruleStatus(RULE_1, null), 'PENDING');
    assert.equal(ruleStatus(RULE_1, true), 'PASS');
    assert.equal(ruleStatus(RULE_1, false), 'FAIL');
    assert.equal(ruleStatus(RULE_4, true), 'TRIGGERED');
    assert.equal(ruleStatus(RULE_4, false), 'NOT NEEDED');
  });

  it('formats INR amounts with comma grouping and two decimals', () => {
    assert.equal(formatInr(350), '₹350.00');
    assert.equal(formatInr(750.5), '₹750.50');
    assert.equal(formatInr(1250.5), '₹1,250.50');
  });
});

describe('input validation', () => {
  it('validates purchase dates', () => {
    assert.equal(parseDate('2026-12-20  ', FIXED_TODAY), '2026-12-20');
    assert.throws(() => parseDate('20-12-2026', FIXED_TODAY), /Use YYYY-MM-DD/);
    assert.throws(() => parseDate('2026-02-30', FIXED_TODAY), /Use YYYY-MM-DD/);
    assert.throws(() => parseDate('2026-12-30', FIXED_TODAY), /cannot be in the future/);
  });

  it('validates yes/no', () => {
    assert.equal(parseYesNo(' y '), true);
    assert.equal(parseYesNo('YES'), true);
    assert.equal(parseYesNo('No'), false);
    assert.throws(() => parseYesNo('maybe'), /Answer yes or no/);
  });

  it('validates amounts', () => {
    assert.equal(parseAmount(' 350 '), 350);
    assert.equal(parseAmount('750.50'), 750.5);
    assert.throws(() => parseAmount('abc'), /Enter a number/);
    assert.throws(() => parseAmount(''), /Enter a number/);
    assert.throws(() => parseAmount('-5'), /cannot be negative/);
  });

  it('validates payment methods', () => {
    assert.equal(parsePaymentMethod(' Cash '), 'cash');
    assert.equal(parsePaymentMethod('UPI'), 'upi');
    assert.throws(() => parsePaymentMethod('card'), /Answer cash or UPI/);
  });
});
