import React from 'react';
import {Box, Text} from 'ink';

import type {RuleStatus} from '../decision.js';

export type RuleRow = {
  label: string;
  status: RuleStatus;
};

const STATUS_COLOR: Record<RuleStatus, string> = {
  PASS: 'green',
  FAIL: 'red',
  TRIGGERED: 'yellow',
  'NOT NEEDED': 'gray',
  PENDING: 'gray',
};

export function RuleList({rows, indent = 0}: {rows: RuleRow[]; indent?: number}) {
  return (
    <Box flexDirection="column" paddingLeft={indent}>
      {rows.map(row => (
        <Box key={row.label}>
          <Box flexShrink={0}>
            <Text
              color={STATUS_COLOR[row.status]}
              bold={row.status === 'FAIL' || row.status === 'TRIGGERED'}
            >
              [{row.status}]
            </Text>
          </Box>
          <Box flexShrink={1}>
            <Text dimColor={row.status === 'PENDING'}>
              {' '}
              {row.label}
            </Text>
          </Box>
        </Box>
      ))}
    </Box>
  );
}
