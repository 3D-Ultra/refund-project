import React, {useEffect, useRef} from 'react';

import {
  MAX_DAYS_SINCE_PURCHASE,
  daysSincePurchase,
  formatInr,
  ruleStatus,
  type Decision,
  type RefundAnswers,
  type RefundResult,
  type RuleKey,
} from '../../src/decision.js';
import {RuleList, type RuleRow} from './RuleList.js';

type Props = {
  result: RefundResult;
  answers: RefundAnswers;
  today: string;
  onRestart: () => void;
  onEdit: () => void;
};

const DECISION_CLASS: Record<Decision, string> = {
  Approve: 'approve',
  'Ask manager': 'ask-manager',
  Reject: 'reject',
};

const DECISION_ICON: Record<Decision, string> = {
  Approve: '✓',
  'Ask manager': '!',
  Reject: '✕',
};

const DECISION_NOTE: Record<Decision, string> = {
  Approve: 'Refund approved under the SOP.',
  'Ask manager': 'Escalate to a manager before promising a payout.',
  Reject: 'This request does not meet the refund rules.',
};

export function ResultCard({result, answers, today, onRestart, onEdit}: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const decisionClass = DECISION_CLASS[result.decision];

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  const rows: RuleRow[] = (Object.keys(result.rules) as RuleKey[]).map(key => ({
    label: key,
    status: ruleStatus(key, result.rules[key]),
  }));

  const days = daysSincePurchase(answers.purchaseDate, today);

  return (
    <div className="result">
      <div className="result-header">
        <p className="step-kicker">Refund decision</p>
        <div className={`decision-banner decision-banner--${decisionClass}`}>
          <span className="decision-icon" aria-hidden="true">
            {DECISION_ICON[result.decision]}
          </span>
          <div className="decision-copy">
            <h2 ref={headingRef} tabIndex={-1} className="decision-title">
              Decision: {result.decision}
            </h2>
            <p className="decision-note">{DECISION_NOTE[result.decision]}</p>
          </div>
        </div>
      </div>

      <section className={`result-block result-reason result-reason--${decisionClass}`}>
        <h3 className="result-label">Reason</h3>
        <p className="result-reason-text">{result.reason}</p>
      </section>

      <section className="result-block">
        <h3 className="result-label">Rules checked</h3>
        <RuleList rows={rows} />
      </section>

      <p className="result-method">
        <span className="result-method-label">Refund method:</span>{' '}
        {result.decision === 'Reject' ? (
          <strong>N/A (request rejected)</strong>
        ) : (
          <>
            <strong className="method-pill">{result.refundMethod}</strong>{' '}
            <span className="muted">(same as original payment)</span>
          </>
        )}
      </p>

      {result.decision === 'Ask manager' && (
        <p className="result-reminder" role="note">
          <span className="result-reminder-icon" aria-hidden="true">
            !
          </span>
          Reminder: "Ask manager" is not an approval; escalate without committing to a payout.
        </p>
      )}

      <section className="result-block">
        <h3 className="result-label">Answers reviewed</h3>
        <dl className="summary-grid">
          <div className="summary-item">
            <dt>Purchase date</dt>
            <dd>{answers.purchaseDate}</dd>
          </div>
          <div className="summary-item">
            <dt>Days since purchase</dt>
            <dd>
              {days === null ? '—' : days} / {MAX_DAYS_SINCE_PURCHASE}
            </dd>
          </div>
          <div className="summary-item">
            <dt>Bill shown</dt>
            <dd>{answers.hasBill ? 'Yes' : 'No'}</dd>
          </div>
          <div className="summary-item">
            <dt>Any item opened</dt>
            <dd>{answers.anyOpened ? 'Yes' : 'No'}</dd>
          </div>
          <div className="summary-item">
            <dt>Amount</dt>
            <dd>{formatInr(answers.amount)}</dd>
          </div>
          <div className="summary-item">
            <dt>Original payment</dt>
            <dd>{answers.paymentMethod}</dd>
          </div>
        </dl>
      </section>

      <div className="result-actions">
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          New check <kbd>R</kbd>
        </button>
        <button type="button" className="btn btn-ghost" onClick={onEdit}>
          Edit answers <kbd>B</kbd>
        </button>
      </div>
    </div>
  );
}
