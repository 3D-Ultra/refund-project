import React from 'react';
import {Box, Text} from 'ink';

import {
  MAX_DAYS_SINCE_PURCHASE,
  MANAGER_THRESHOLD,
  daysSincePurchase,
  evaluateRules,
  formatInr,
  ruleStatus,
  RULE_1,
  RULE_2,
  RULE_3,
  RULE_4,
  type RefundAnswers,
} from '../decision.js';
import {RuleList, type RuleRow} from './RuleList.js';

type Props = {
  answers: Partial<RefundAnswers>;
  today: string;
  compact?: boolean;
};

export function RulesPanel({answers, today, compact = false}: Props) {
  const evaluated = evaluateRules(answers, today);
  const rows: RuleRow[] = [
    {label: RULE_1, status: ruleStatus(RULE_1, evaluated[RULE_1])},
    {label: RULE_2, status: ruleStatus(RULE_2, evaluated[RULE_2])},
    {label: RULE_3, status: ruleStatus(RULE_3, evaluated[RULE_3])},
    {label: RULE_4, status: ruleStatus(RULE_4, evaluated[RULE_4])},
  ];

  const days = answers.purchaseDate ? daysSincePurchase(answers.purchaseDate, today) : null;
  const amount = answers.amount;

  const content = (
    <Box flexDirection="column" gap={compact ? 0 : 1}>
      <Text color="magenta" bold>
        SOP Rules (live)
      </Text>
      <RuleList rows={rows} />
      <Box flexDirection="column">
        {days !== null && (
          <Text dimColor={evaluated[RULE_1] !== false} color={evaluated[RULE_1] === false ? 'red' : undefined}>
            Days since purchase: {days} / {MAX_DAYS_SINCE_PURCHASE}
          </Text>
        )}
        {amount !== undefined && (
          <Text color={evaluated[RULE_4] ? 'yellow' : undefined} dimColor={!evaluated[RULE_4]}>
            Amount: {formatInr(amount)} {evaluated[RULE_4] ? `> ₹${MANAGER_THRESHOLD} (manager)` : `<= ₹${MANAGER_THRESHOLD}`}
          </Text>
        )}
        {answers.paymentMethod && (
          <Text dimColor>Payout (if allowed): {answers.paymentMethod}</Text>
        )}
      </Box>
      {!compact && (
        <Text dimColor>
          Order: rules 1-3 fail = Reject; over ₹{MANAGER_THRESHOLD} = Ask manager; else Approve.
        </Text>
      )}
    </Box>
  );

  if (compact) {
    return <Box marginTop={1}>{content}</Box>;
  }

  return (
    <Box
      flexDirection="column"
      width={44}
      flexShrink={0}
      borderStyle="round"
      borderColor="magenta"
      paddingX={1}
    >
      {content}
    </Box>
  );
}
