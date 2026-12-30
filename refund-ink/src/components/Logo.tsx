import React from 'react';
import {Box, Text} from 'ink';

/**
 * Terminal wordmark for Chai Corner Café — Refund Desk.
 * Single-width box-drawing characters keep columns aligned in any TTY.
 */
export function Logo({compact = false}: {compact?: boolean}) {
  if (compact) {
    return (
      <Box>
        <Text color="yellow" bold>
          ~ ~ ~{' '}
        </Text>
        <Text color="cyan" bold>
          CHAI CORNER CAFÉ
        </Text>
        <Text dimColor> · Refund Desk</Text>
      </Box>
    );
  }

  return (
    <Box flexDirection="row" alignItems="center" gap={2}>
      <Box flexDirection="column">
        <Text color="yellow">{'      ~  ~  ~'}</Text>
        <Text color="yellow">{'   ╭────────────╮'}</Text>
        <Text color="yellow">{'   │   ╭────╮   │'}</Text>
        <Box>
          <Text color="yellow">{'   │   │'}</Text>
          <Text color="green" bold>
            {' ₹  '}
          </Text>
          <Text color="yellow">{'│   │'}</Text>
        </Box>
        <Text color="yellow">{'   │   ╰─┬──╯   │'}</Text>
        <Box>
          <Text color="yellow">{'   ╰─────╯'}</Text>
          <Text color="cyan" bold>
            ↺
          </Text>
          <Text color="yellow">{'─────╯'}</Text>
        </Box>
      </Box>

      <Box flexDirection="column">
        <Text color="cyan" bold>
          CHAI CORNER CAFÉ
        </Text>
        <Text color="yellow" dimColor>
          ──────────────────────
        </Text>
        <Text color="white">
          Refund Desk <Text dimColor>· ₹ · SOP check</Text>
        </Text>
      </Box>
    </Box>
  );
}
