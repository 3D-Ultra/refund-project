/** Pure TypeScript port of `decide_refund` in ../refund.py.
 *
 * Source of truth: Cafe refund SOP.pdf (see also ../AGENT.md).
 * Keep rule keys, order, and reason text identical to refund.py —
 * `tests/parity.test.ts` verifies this against Python on every test run.
 */

export const MANAGER_THRESHOLD = 500;
export const MAX_DAYS_SINCE_PURCHASE = 7;

export const RULE_1 = '1. Within 7 days of purchase';
export const RULE_2 = '2. Bill shown';
export const RULE_3 = '3. Nothing opened';
export const RULE_4 = '4. Above ₹500 needs manager';

export type RuleKey = typeof RULE_1 | typeof RULE_2 | typeof RULE_3 | typeof RULE_4;
export type Decision = 'Reject' | 'Ask manager' | 'Approve';
export type RuleStatus = 'PASS' | 'FAIL' | 'TRIGGERED' | 'NOT NEEDED' | 'PENDING';

export interface RefundAnswers {
  /** YYYY-MM-DD */
  purchaseDate: string;
  hasBill: boolean;
  anyOpened: boolean;
  amount: number;
  /** Normalized to 'cash' | 'upi' */
  paymentMethod: string;
}

export interface RefundResult {
  decision: Decision;
  reason: string;
  rules: Record<RuleKey, boolean>;
  refundMethod: string;
}

/** Parse a strict YYYY-MM-DD calendar date into a UTC day number. */
export function toDayNumber(isoDate: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return Math.floor(utc / 86_400_000);
}

export function todayIso(now: Date = new Date()): string {
  const year = String(now.getFullYear()).padStart(4, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Calendar-day difference `today - purchase_date`, matching Python's `date` arithmetic. */
export function daysSincePurchase(
  purchaseDate: string,
  today: string = todayIso(),
): number | null {
  const purchased = toDayNumber(purchaseDate);
  const current = toDayNumber(today);
  if (purchased === null || current === null) {
    return null;
  }

  return current - purchased;
}

/** Matches Python's `f"₹{amount:,.2f}"` (comma grouping, 2 decimals). */
export function formatInr(amount: number): string {
  return `₹${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/** Evaluate all four SOP rules. `null` means the input needed for that rule is not known yet. */
export function evaluateRules(
  answers: Partial<RefundAnswers>,
  today: string = todayIso(),
): Record<RuleKey, boolean | null> {
  const days = answers.purchaseDate ? daysSincePurchase(answers.purchaseDate, today) : null;

  return {
    [RULE_1]: days === null ? null : 0 <= days && days <= MAX_DAYS_SINCE_PURCHASE,
    [RULE_2]: answers.hasBill === undefined ? null : answers.hasBill,
    [RULE_3]: answers.anyOpened === undefined ? null : !answers.anyOpened,
    [RULE_4]: answers.amount === undefined ? null : answers.amount > MANAGER_THRESHOLD,
  };
}

export function ruleStatus(rule: RuleKey, passed: boolean | null): RuleStatus {
  if (passed === null) {
    return 'PENDING';
  }

  if (rule === RULE_4) {
    return passed ? 'TRIGGERED' : 'NOT NEEDED';
  }

  return passed ? 'PASS' : 'FAIL';
}

/** Exact counterpart of `decide_refund` in ../refund.py. */
export function decideRefund(
  answers: RefundAnswers,
  today: string = todayIso(),
): RefundResult {
  const evaluated = evaluateRules(answers, today);
  const rules = evaluated as Record<RuleKey, boolean>;

  const failures = ([RULE_1, RULE_2, RULE_3] as const).filter(key => !rules[key]);
  if (failures.length > 0) {
    return {
      decision: 'Reject',
      reason: 'Failed rule(s): ' + failures.join('; ') + '.',
      rules,
      refundMethod: answers.paymentMethod,
    };
  }

  if (rules[RULE_4]) {
    return {
      decision: 'Ask manager',
      reason:
        `Rules 1-3 pass, but ${formatInr(answers.amount)} is above ₹${MANAGER_THRESHOLD} (rule 4). ` +
        'Escalate for manager approval; do not commit to a payout.',
      rules,
      refundMethod: answers.paymentMethod,
    };
  }

  return {
    decision: 'Approve',
    reason: `Rules 1-3 pass and the amount is not above ₹${MANAGER_THRESHOLD} (rule 4).`,
    rules,
    refundMethod: answers.paymentMethod,
  };
}
