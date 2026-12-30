import React from 'react';
import {Box, Text} from 'ink';

import {ruleStatus, type Decision, type RefundResult, type RuleKey} from '../decision.js';
import {RuleList, type RuleRow} from './RuleList.js';

const DECISION_COLOR: Record<Decision, string> = {
  Reject: 'red',
  'Ask manager': 'yellow',
  Approve: 'green',
};

export function ResultCard({result}: {result: RefundResult}) {
  const rows: RuleRow[] = (Object.keys(result.rules) as RuleKey[]).map(key => ({
    label: key,
    status: ruleStatus(key, result.rules[key]),
  }));

  return (
    <Box flexDirection="column" gap={1}>
      <Text color="cyan" bold>
        Chai Corner Café — Refund Decision
      </Text>

      <Box>
        <Text color={DECISION_COLOR[result.decision]} bold>
          Decision: {result.decision}
        </Text>
      </Box>

      <Box flexDirection="column">
        <Text bold>Reason:</Text>
        <Text color={DECISION_COLOR[result.decision]}>{result.reason}</Text>
      </Box>

      <Box flexDirection="column">
        <Text bold>Rules checked:</Text>
        <RuleList rows={rows} indent={2} />
      </Box>

      <Box flexDirection="column">
        {result.decision === 'Reject' ? (
          <Text dimColor>Refund method: N/A (request rejected)</Text>
        ) : (
          <Text>
            Refund method: <Text bold>{result.refundMethod}</Text> (same as original payment)
          </Text>
        )}
      </Box>

      {result.decision === 'Ask manager' && (
        <Text color="yellow" dimColor>
          Reminder: "Ask manager" is not an approval; escalate without committing to a payout.
        </Text>
      )}

      <Box marginTop={1}>
        <Text dimColor>[R] New check  [B] Edit answers  [Q] Quit</Text>
      </Box>
    </Box>
  );
}
