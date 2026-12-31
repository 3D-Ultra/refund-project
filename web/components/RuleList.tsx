import React from 'react';

import type {RuleStatus} from '../../src/decision.js';

export type RuleRow = {
  label: string;
  status: RuleStatus;
};

const STATUS_CLASS: Record<RuleStatus, string> = {
  PASS: 'pass',
  FAIL: 'fail',
  TRIGGERED: 'triggered',
  'NOT NEEDED': 'not-needed',
  PENDING: 'pending',
};

export function RuleList({rows}: {rows: RuleRow[]}) {
  return (
    <ul className="rule-list">
      {rows.map(row => (
        <li key={row.label} className={`rule rule--${STATUS_CLASS[row.status]}`}>
          <span className="rule-status">{row.status}</span>
          <span className="rule-label">{row.label}</span>
        </li>
      ))}
    </ul>
  );
}
