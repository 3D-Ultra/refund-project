import React from 'react';

import {
  MAX_DAYS_SINCE_PURCHASE,
  MANAGER_THRESHOLD,
  RULE_1,
  RULE_2,
  RULE_3,
  RULE_4,
  daysSincePurchase,
  evaluateRules,
  formatInr,
  ruleStatus,
  type RefundAnswers,
} from '../../src/decision.js';
import {RuleList, type RuleRow} from './RuleList.js';

type Props = {
  answers: Partial<RefundAnswers>;
  today: string;
};

export function RulesPanel({answers, today}: Props) {
  const evaluated = evaluateRules(answers, today);
  const rows: RuleRow[] = [
    {label: RULE_1, status: ruleStatus(RULE_1, evaluated[RULE_1])},
    {label: RULE_2, status: ruleStatus(RULE_2, evaluated[RULE_2])},
    {label: RULE_3, status: ruleStatus(RULE_3, evaluated[RULE_3])},
    {label: RULE_4, status: ruleStatus(RULE_4, evaluated[RULE_4])},
  ];

  const days = answers.purchaseDate ? daysSincePurchase(answers.purchaseDate, today) : null;
  const amount = answers.amount;
  const rule1Failed = evaluated[RULE_1] === false;
  const rule4Triggered = evaluated[RULE_4] === true;
  const hasFacts = days !== null || amount !== undefined || Boolean(answers.paymentMethod);

  return (
    <aside className="card rules-panel" aria-label="SOP rules live status">
      <h2 className="rules-title">
        <span className="live-dot" aria-hidden="true" />
        SOP Rules <span className="rules-title-sub">(live)</span>
      </h2>

      <RuleList rows={rows} />

      {hasFacts && (
        <div className="rules-facts">
          {days !== null && (
            <p className={`rules-fact${rule1Failed ? ' rules-fact--danger' : ''}`}>
              Days since purchase: {days} / {MAX_DAYS_SINCE_PURCHASE}
            </p>
          )}
          {amount !== undefined && (
            <p className={`rules-fact${rule4Triggered ? ' rules-fact--warn' : ''}`}>
              Amount: {formatInr(amount)}{' '}
              {rule4Triggered ? `> ₹${MANAGER_THRESHOLD} (manager)` : `<= ₹${MANAGER_THRESHOLD}`}
            </p>
          )}
          {answers.paymentMethod && (
            <p className="rules-fact">Payout (if allowed): {answers.paymentMethod}</p>
          )}
        </div>
      )}

      <p className="rules-order">
        Order: rules 1-3 fail = Reject; over ₹{MANAGER_THRESHOLD} = Ask manager; else Approve.
      </p>
    </aside>
  );
}
