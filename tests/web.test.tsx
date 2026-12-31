import './dom-setup.js';

import React from 'react';
import assert from 'node:assert/strict';
import {afterEach, describe, it} from 'node:test';

import {cleanup, fireEvent, render, screen, within} from '@testing-library/react';

import {App} from '../web/App.js';
import {todayIso} from '../src/decision.js';

afterEach(() => {
  cleanup();
});

function shiftDays(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function press(key: string) {
  fireEvent.keyDown(document.body, {key});
}

function rulesPanel(): HTMLElement {
  return screen.getByRole('complementary', {name: /SOP rules live status/i});
}

function ruleStatuses(): string[] {
  return within(rulesPanel())
    .getAllByText(/^(PASS|FAIL|TRIGGERED|NOT NEEDED|PENDING)$/)
    .map(element => element.textContent ?? '');
}

function button(name: RegExp): HTMLElement {
  return screen.getByRole('button', {name});
}

function radio(name: RegExp): HTMLInputElement {
  return screen.getByRole('radio', {name}) as HTMLInputElement;
}

function dateInput(): HTMLInputElement {
  return screen.getByLabelText(/When was the purchase made/i) as HTMLInputElement;
}

function amountInput(): HTMLInputElement {
  return screen.getByLabelText(/What is the refund amount/i) as HTMLInputElement;
}

describe('browser refund desk', () => {
  it('renders the branded first step with all rules pending', () => {
    render(<App />);

    assert.ok(screen.getByAltText(/Chai Corner Café — Refund Desk/i));
    assert.ok(screen.getByText('Step 1 / 5'));
    assert.equal(screen.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
    assert.ok(screen.getByRole('heading', {name: 'When was the purchase made?'}));
    assert.ok(screen.getByRole('heading', {name: /SOP Rules \(live\)/}));
    assert.deepEqual(ruleStatuses(), ['PENDING', 'PENDING', 'PENDING', 'PENDING']);
    assert.equal(dateInput().value, '');
    assert.equal(document.activeElement, dateInput());
  });

  it('validates answers, updates rules live, and approves a valid request', () => {
    render(<App />);

    // Empty date is rejected with the shared validation message.
    fireEvent.click(button(/Continue/i));
    assert.match(screen.getByRole('alert').textContent ?? '', /Use YYYY-MM-DD \(e\.g\. 2026-12-20\)\./);

    // Future dates are rejected too.
    fireEvent.change(dateInput(), {target: {value: '2999-01-01'}});
    fireEvent.click(button(/Continue/i));
    assert.match(screen.getByRole('alert').textContent ?? '', /Purchase date cannot be in the future\./);

    // Valid date advances and updates rule 1 live.
    fireEvent.change(dateInput(), {target: {value: shiftDays(2)}});
    fireEvent.click(button(/Continue/i));
    assert.ok(screen.getByRole('heading', {name: 'Did the customer show the bill?'}));
    assert.ok(screen.getByText('Step 2 / 5'));
    assert.deepEqual(ruleStatuses(), ['PASS', 'PENDING', 'PENDING', 'PENDING']);
    assert.ok(within(rulesPanel()).getByText('Days since purchase: 2 / 7'));

    // A choice is required unless a shortcut key is pressed.
    fireEvent.click(button(/Continue/i));
    assert.match(screen.getByRole('alert').textContent ?? '', /Choose an option to continue\./);
    fireEvent.click(radio(/Customer has the bill/i));
    assert.equal(radio(/Customer has the bill/i).checked, true);
    fireEvent.click(button(/Continue/i));
    assert.ok(screen.getByRole('heading', {name: 'Has any food or drink been opened?'}));
    assert.deepEqual(ruleStatuses(), ['PASS', 'PASS', 'PENDING', 'PENDING']);

    // Shortcut key answers immediately, like the terminal UI.
    press('n');
    assert.ok(screen.getByRole('heading', {name: 'What is the refund amount?'}));
    assert.deepEqual(ruleStatuses(), ['PASS', 'PASS', 'PASS', 'PENDING']);

    // Amount at or below ₹500 marks rule 4 as not needed.
    fireEvent.change(amountInput(), {target: {value: 'abc'}});
    fireEvent.click(button(/Continue/i));
    assert.match(screen.getByRole('alert').textContent ?? '', /Enter a number, e\.g\. 350 or 750\.50\./);
    fireEvent.change(amountInput(), {target: {value: '350'}});
    fireEvent.click(button(/Continue/i));
    assert.ok(screen.getByRole('heading', {name: 'How did the customer pay originally?'}));
    assert.deepEqual(ruleStatuses(), ['PASS', 'PASS', 'PASS', 'NOT NEEDED']);
    assert.ok(within(rulesPanel()).getByText('Amount: ₹350.00 <= ₹500'));

    // Final answer produces the Approve result.
    fireEvent.click(radio(/Paid via UPI/i));
    fireEvent.click(button(/See decision/i));

    const heading = screen.getByRole('heading', {name: 'Decision: Approve'});
    assert.equal(document.activeElement, heading);
    assert.ok(screen.getByText('Decision ready'));
    assert.equal(screen.getByRole('progressbar').getAttribute('aria-valuenow'), '5');
    assert.deepEqual(ruleStatuses(), ['PASS', 'PASS', 'PASS', 'NOT NEEDED']);
    assert.ok(
      screen.getByText('Rules 1-3 pass and the amount is not above ₹500 (rule 4).'),
    );
    assert.match(
      screen.getByText(/Refund method:/).closest('p')?.textContent ?? '',
      /Refund method: upi \(same as original payment\)/,
    );
    assert.equal(screen.queryByText(/not an approval/i), null);
    assert.ok(screen.getByText('₹350.00'));

    // Edit answers returns to the last step with answers intact, and Esc walks back.
    fireEvent.click(button(/Edit answers/i));
    assert.ok(screen.getByRole('heading', {name: 'How did the customer pay originally?'}));
    assert.equal(radio(/Paid via UPI/i).checked, true);
    press('Escape');
    assert.ok(screen.getByRole('heading', {name: 'What is the refund amount?'}));
    assert.equal(amountInput().value, '350');
    press('Escape');
    assert.ok(screen.getByRole('heading', {name: 'Has any food or drink been opened?'}));
    assert.equal(radio(/Nothing has been opened/i).checked, true);
    fireEvent.click(button(/Back/i));
    assert.ok(screen.getByRole('heading', {name: 'Did the customer show the bill?'}));
    assert.equal(radio(/Customer has the bill/i).checked, true);
    fireEvent.click(button(/Back/i));
    assert.ok(screen.getByRole('heading', {name: 'When was the purchase made?'}));
    assert.equal(dateInput().value, shiftDays(2));
  });

  it('escalates amounts over ₹500 and supports keyboard editing and restart', () => {
    render(<App />);

    fireEvent.change(dateInput(), {target: {value: todayIso()}});
    fireEvent.click(button(/Continue/i));
    press('y');
    press('n');
    fireEvent.change(amountInput(), {target: {value: '750.50'}});
    fireEvent.click(button(/Continue/i));
    press('u');

    assert.ok(screen.getByRole('heading', {name: 'Decision: Ask manager'}));
    assert.deepEqual(ruleStatuses(), ['PASS', 'PASS', 'PASS', 'TRIGGERED']);
    assert.ok(within(rulesPanel()).getByText('Amount: ₹750.50 > ₹500 (manager)'));
    assert.ok(
      screen.getByText(
        'Rules 1-3 pass, but ₹750.50 is above ₹500 (rule 4). Escalate for manager approval; do not commit to a payout.',
      ),
    );
    assert.ok(screen.getByText(/Reminder: "Ask manager" is not an approval/));
    assert.match(
      screen.getByText(/Refund method:/).closest('p')?.textContent ?? '',
      /Refund method: upi \(same as original payment\)/,
    );

    // B opens the last question again with the existing answers.
    press('b');
    assert.ok(screen.getByRole('heading', {name: 'How did the customer pay originally?'}));
    assert.equal(radio(/Paid via UPI/i).checked, true);
    press('Escape');
    assert.equal(amountInput().value, '750.5');

    // Lowering the amount flips the decision to Approve.
    fireEvent.change(amountInput(), {target: {value: '200'}});
    fireEvent.click(button(/Continue/i));
    fireEvent.click(button(/See decision/i));
    assert.ok(screen.getByRole('heading', {name: 'Decision: Approve'}));
    assert.match(
      screen.getByText(/Refund method:/).closest('p')?.textContent ?? '',
      /Refund method: upi \(same as original payment\)/,
    );

    // R starts a fresh check.
    press('r');
    assert.ok(screen.getByRole('heading', {name: 'When was the purchase made?'}));
    assert.ok(screen.getByText('Step 1 / 5'));
    assert.deepEqual(ruleStatuses(), ['PENDING', 'PENDING', 'PENDING', 'PENDING']);
    assert.equal(dateInput().value, '');
  });

  it('rejects when rules 1-3 fail, even above the manager threshold', () => {
    render(<App />);

    fireEvent.change(dateInput(), {target: {value: shiftDays(9)}});
    fireEvent.click(button(/Continue/i));
    assert.deepEqual(ruleStatuses(), ['FAIL', 'PENDING', 'PENDING', 'PENDING']);
    assert.ok(within(rulesPanel()).getByText('Days since purchase: 9 / 7'));

    fireEvent.click(radio(/No bill available/i));
    fireEvent.click(button(/Continue/i));
    fireEvent.click(radio(/At least one item was opened/i));
    fireEvent.click(button(/Continue/i));
    assert.deepEqual(ruleStatuses(), ['FAIL', 'FAIL', 'FAIL', 'PENDING']);

    fireEvent.change(amountInput(), {target: {value: '900'}});
    fireEvent.click(button(/Continue/i));
    assert.deepEqual(ruleStatuses(), ['FAIL', 'FAIL', 'FAIL', 'TRIGGERED']);
    fireEvent.click(radio(/Paid in cash/i));
    fireEvent.click(button(/See decision/i));

    assert.ok(screen.getByRole('heading', {name: 'Decision: Reject'}));
    assert.ok(
      screen.getByText(
        'Failed rule(s): 1. Within 7 days of purchase; 2. Bill shown; 3. Nothing opened.',
      ),
    );
    assert.match(
      screen.getByText(/Refund method:/).closest('p')?.textContent ?? '',
      /Refund method: N\/A \(request rejected\)/,
    );
    assert.equal(screen.queryByText(/not an approval/i), null);
    assert.equal(screen.queryByText('(same as original payment)'), null);

    fireEvent.click(button(/New check/i));
    assert.ok(screen.getByRole('heading', {name: 'When was the purchase made?'}));
    assert.deepEqual(ruleStatuses(), ['PENDING', 'PENDING', 'PENDING', 'PENDING']);
  });
});
