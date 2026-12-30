import React from 'react';
import assert from 'node:assert/strict';
import {describe, it} from 'node:test';

import {render} from 'ink-testing-library';

import {App} from '../src/App.js';
import {todayIso} from '../src/decision.js';

function shiftDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function flatten(frame: string | undefined): string {
  return (frame ?? '')
    .replace(/[│╭╮╰╯]/g, ' ')
    .replace(/\s+/g, ' ');
}

describe('interactive wizard UI', () => {
  it('shows validation errors, updates live rules, and reaches Approve', async () => {
    const {stdin, lastFrame, unmount} = render(<App />);
    const send = async (keys: string) => {
      for (const character of keys) {
        stdin.write(character);
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      // Ink's input parser waits briefly to distinguish a lone Escape from a sequence.
      await new Promise(resolve => setTimeout(resolve, 40));
    };

    assert.match(lastFrame() ?? '', /Step 1 \/ 5/);
    assert.match(lastFrame() ?? '', /CHAI CORNER CAFÉ/);
    assert.match(lastFrame() ?? '', /Refund Desk/);
    assert.match(lastFrame() ?? '', /╭────╮/);
    assert.match(lastFrame() ?? '', /↺/);
    assert.match(lastFrame() ?? '', /Purchase date \(YYYY-MM-DD\)/);

    await send('bad-date\r');
    assert.match(lastFrame() ?? '', /Use YYYY-MM-DD/);

    await send(`${shiftDays(2)}\r`);
    assert.match(lastFrame() ?? '', /Step 2 \/ 5/);
    assert.match(flatten(lastFrame()), /\[PASS\] 1\. Within 7 days of purchase/);
    assert.match(flatten(lastFrame()), /Days since purchase: 2 \/ 7/);

    await send('y');
    assert.match(lastFrame() ?? '', /Step 3 \/ 5/);
    assert.match(flatten(lastFrame()), /\[PASS\] 2\. Bill shown/);

    await send('n');
    assert.match(lastFrame() ?? '', /Step 4 \/ 5/);
    assert.match(flatten(lastFrame()), /\[PASS\] 3\. Nothing opened/);

    await send('350\r');
    assert.match(lastFrame() ?? '', /Step 5 \/ 5/);
    assert.match(flatten(lastFrame()), /\[NOT NEEDED\] 4\. Above ₹500 needs manager/);

    await send('c');
    const frame = flatten(lastFrame());
    assert.match(frame, /Decision: Approve/);
    assert.match(frame, /Refund method: cash \(same as original payment\)/);
    assert.match(frame, /Rules 1-3 pass and the amount is not above ₹500/);

    // Esc from the result returns to the last question with answers intact
    await send('\u001B');
    assert.match(lastFrame() ?? '', /Step 5 \/ 5/);
    assert.match(lastFrame() ?? '', /Original payment method/);

    unmount();
  });

  it('reaches Ask manager and then Reject after restarting', async () => {
    const {stdin, lastFrame, unmount} = render(<App />);
    const send = async (keys: string) => {
      for (const character of keys) {
        stdin.write(character);
        await new Promise(resolve => setTimeout(resolve, 5));
      }

      // Ink's input parser waits briefly to distinguish a lone Escape from a sequence.
      await new Promise(resolve => setTimeout(resolve, 40));
    };

    await send(`${todayIso()}\r`);
    await send('y');
    await send('n');
    await send('750.50\r');
    assert.match(flatten(lastFrame()), /\[TRIGGERED\] 4\. Above ₹500 needs manager/);
    await send('u');
    assert.match(lastFrame() ?? '', /Decision: Ask manager/);
    assert.match(flatten(lastFrame()), /Escalate for manager approval; do not commit/);
    assert.match(flatten(lastFrame()), /escalate without committing to a payout/);
    assert.match(flatten(lastFrame()), /Refund method: upi \(same as original payment\)/);

    await send('r');
    assert.match(lastFrame() ?? '', /Step 1 \/ 5/);
    assert.match(flatten(lastFrame()), /\[PENDING\] 1\. Within 7 days of purchase/);

    await send(`${shiftDays(9)}\r`);
    assert.match(flatten(lastFrame()), /\[FAIL\] 1\. Within 7 days of purchase/);
    await send('n');
    await send('y');
    await send('200\r');
    await send('c');
    const frame = flatten(lastFrame());
    assert.match(frame, /Decision: Reject/);
    assert.match(
      frame,
      /Failed rule\(s\): 1\. Within 7 days of purchase; 2\. Bill shown; 3\. Nothing opened\./,
    );
    assert.match(frame, /Refund method: N\/A \(request rejected\)/);

    unmount();
  });
});
