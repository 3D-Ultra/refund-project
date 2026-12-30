import React, {useMemo, useState} from 'react';
import {Box, Text, useApp, useInput, useWindowSize} from 'ink';

import {
  decideRefund,
  todayIso,
  type Decision,
  type RefundAnswers,
  type RefundResult,
} from './decision.js';
import {parseAmount, parseDate, parsePaymentMethod, parseYesNo} from './validation.js';
import {Header} from './components/Header.js';
import {FieldPrompt} from './components/FieldPrompt.js';
import {ResultCard} from './components/ResultCard.js';
import {RulesPanel} from './components/RulesPanel.js';

const TOTAL_STEPS = 5;

const DECISION_BORDER: Record<Decision, string> = {
  Reject: 'red',
  'Ask manager': 'yellow',
  Approve: 'green',
};

const YES_NO_OPTIONS = [
  {label: 'Yes', value: true, shortcut: 'y'},
  {label: 'No', value: false, shortcut: 'n'},
] as const;

const PAYMENT_OPTIONS = [
  {label: 'Cash', value: 'cash', shortcut: 'c'},
  {label: 'UPI', value: 'upi', shortcut: 'u'},
] as const;

function isComplete(answers: Partial<RefundAnswers>): answers is RefundAnswers {
  return (
    answers.purchaseDate !== undefined &&
    answers.hasBill !== undefined &&
    answers.anyOpened !== undefined &&
    answers.amount !== undefined &&
    answers.paymentMethod !== undefined
  );
}

export function App() {
  const {exit} = useApp();
  const {columns} = useWindowSize();
  const [today] = useState(() => todayIso());
  const [answers, setAnswers] = useState<Partial<RefundAnswers>>({});
  const [step, setStep] = useState(0);

  const done = step >= TOTAL_STEPS && isComplete(answers);
  const result: RefundResult | null = useMemo(
    () => (done ? decideRefund(answers, today) : null),
    [done, answers, today],
  );

  const commit = <K extends keyof RefundAnswers>(key: K, value: RefundAnswers[K]) => {
    setAnswers(previous => ({...previous, [key]: value}));
    setStep(previous => Math.min(previous + 1, TOTAL_STEPS));
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
  };

  useInput((input, key) => {
    if (key.escape) {
      setStep(previous => Math.max(0, previous - 1));
      return;
    }

    if (!done) {
      return;
    }

    const action = input.toLowerCase();
    if (action === 'r') {
      restart();
    } else if (action === 'b') {
      setStep(TOTAL_STEPS - 1);
    } else if (action === 'q') {
      exit();
    }
  });

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <FieldPrompt<string>
            key="step-purchase-date"
            question="1. Purchase date (YYYY-MM-DD):"
            helper="Must be within 7 days of today; future dates are not allowed."
            kind="text"
            placeholder="2026-12-20"
            initialText={answers.purchaseDate ?? ''}
            parse={raw => parseDate(raw, today)}
            onSubmit={value => commit('purchaseDate', value)}
          />
        );
      case 1:
        return (
          <FieldPrompt<boolean>
            key="step-has-bill"
            question="2. Did the customer show the bill? (yes/no):"
            helper="A bill is required; this rule cannot be waived."
            kind="choice"
            options={YES_NO_OPTIONS}
            initialValue={answers.hasBill}
            parse={parseYesNo}
            onSubmit={value => commit('hasBill', value)}
          />
        );
      case 2:
        return (
          <FieldPrompt<boolean>
            key="step-any-opened"
            question="3. Has any food or drink been opened? (yes/no):"
            helper="Opened items are not eligible for a refund."
            kind="choice"
            options={YES_NO_OPTIONS}
            initialValue={answers.anyOpened}
            parse={parseYesNo}
            onSubmit={value => commit('anyOpened', value)}
          />
        );
      case 3:
        return (
          <FieldPrompt<number>
            key="step-amount"
            question="4. Refund amount (₹):"
            helper={`Amounts above ₹500 trigger rule 4 (manager approval).`}
            kind="text"
            placeholder="350 or 750.50"
            initialText={answers.amount === undefined ? '' : String(answers.amount)}
            parse={parseAmount}
            onSubmit={value => commit('amount', value)}
          />
        );
      case 4:
        return (
          <FieldPrompt<string>
            key="step-payment-method"
            question="5. Original payment method (cash/UPI):"
            helper="Refunds are always returned the same way the customer paid."
            kind="choice"
            options={PAYMENT_OPTIONS}
            initialValue={answers.paymentMethod}
            parse={parsePaymentMethod}
            onSubmit={value => commit('paymentMethod', value)}
          />
        );
      default:
        return null;
    }
  };

  const wide = columns >= 92;

  return (
    <Box flexDirection="column" paddingX={1}>
      <Header
        step={Math.min(step + 1, TOTAL_STEPS)}
        totalSteps={TOTAL_STEPS}
        done={done}
        compact={columns < 68}
      />

      <Box flexDirection={wide ? 'row' : 'column'} gap={1} alignItems="flex-start">
        <Box
          flexDirection="column"
          flexGrow={1}
          minWidth={wide ? 44 : undefined}
          borderStyle="round"
          borderColor={result ? DECISION_BORDER[result.decision] : 'blue'}
          paddingX={1}
          paddingY={1}
        >
          {result ? <ResultCard result={result} /> : renderStep()}
        </Box>

        <RulesPanel answers={answers} today={today} compact={!wide} />
      </Box>

      <Box marginTop={1}>
        <Text dimColor>
          {done
            ? 'R: new check   B / Esc: edit answers   Q / Ctrl+C: quit'
            : 'Enter: submit   Esc: previous step   Ctrl+C: quit'}
        </Text>
      </Box>
    </Box>
  );
}
