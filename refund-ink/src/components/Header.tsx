import React from 'react';
import {Box, Text} from 'ink';

import {Logo} from './Logo.js';

type Props = {
  step: number;
  totalSteps: number;
  done: boolean;
  compact?: boolean;
};

export function Header({step, totalSteps, done, compact = false}: Props) {
  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor="cyan"
      paddingX={1}
      marginBottom={1}
    >
      <Logo compact={compact} />
      <Box justifyContent="space-between" marginTop={1}>
        <Text dimColor>Interactive SOP tool mirroring refund.py</Text>
        <Text color={done ? 'green' : 'yellow'} bold>
          {done ? 'Decision ready' : `Step ${step} / ${totalSteps}`}
        </Text>
      </Box>
    </Box>
  );
}
