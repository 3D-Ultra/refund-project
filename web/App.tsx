import React, {useCallback, useEffect, useMemo, useState} from 'react';

import {
  MAX_DAYS_SINCE_PURCHASE,
  decideRefund,
  todayIso,
  type Decision,
  type RefundAnswers,
  type RefundResult,
} from '../src/decision.js';
import {parseAmount, parseDate, parsePaymentMethod, parseYesNo} from '../src/validation.js';
import {FieldPrompt, type ChoiceOption} from './components/FieldPrompt.js';
import {Header} from './components/Header.js';
import {ResultCard} from './components/ResultCard.js';
import {RulesPanel} from './components/RulesPanel.js';

const TOTAL_STEPS = 5;

const STEP_LABELS = ['Date', 'Bill', 'Unopened', 'Amount', 'Payment'] as const;

const DECISION_CLASS: Record<Decision, string> = {
  Approve: 'approve',
  'Ask manager': 'ask-manager',
  Reject: 'reject',
};

const BILL_OPTIONS: ReadonlyArray<ChoiceOption<boolean>> = [
  {label: 'Yes', value: true, shortcut: 'y', hint: 'Customer has the bill'},
  {label: 'No', value: false, shortcut: 'n', hint: 'No bill available'},
];

const OPENED_OPTIONS: ReadonlyArray<ChoiceOption<boolean>> = [
  {label: 'Yes', value: true, shortcut: 'y', hint: 'At least one item was opened'},
  {label: 'No', value: false, shortcut: 'n', hint: 'Nothing has been opened'},
];

const PAYMENT_OPTIONS: ReadonlyArray<ChoiceOption<string>> = [
  {label: 'Cash', value: 'cash', shortcut: 'c', hint: 'Paid in cash'},
  {label: 'UPI', value: 'upi', shortcut: 'u', hint: 'Paid via UPI'},
];

function isComplete(answers: Partial<RefundAnswers>): answers is RefundAnswers {
  return (
    answers.purchaseDate !== undefined &&
    answers.hasBill !== undefined &&
    answers.anyOpened !== undefined &&
    answers.amount !== undefined &&
    answers.paymentMethod !== undefined
  );
}

function shiftIsoDate(isoDate: string, days: number): string {
  const parts = isoDate.split('-').map(Number);
  const year = parts[0] ?? 1970;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function App() {
  const [today] = useState(() => todayIso());
  const [answers, setAnswers] = useState<Partial<RefundAnswers>>({});
  const [step, setStep] = useState(0);

  const done = step >= TOTAL_STEPS && isComplete(answers);
  const result: RefundResult | null = useMemo(
    () => (done ? decideRefund(answers, today) : null),
    [done, answers, today],
  );

  const commit = useCallback(<K extends keyof RefundAnswers>(key: K, value: RefundAnswers[K]) => {
    setAnswers(previous => ({...previous, [key]: value}));
    setStep(previous => Math.min(previous + 1, TOTAL_STEPS));
  }, []);

  const goBack = useCallback(() => {
    setStep(previous => Math.max(0, previous - 1));
  }, []);

  const restart = useCallback(() => {
    setAnswers({});
    setStep(0);
  }, []);

  const editAnswers = useCallback(() => {
    setStep(TOTAL_STEPS - 1);
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (event.key === 'Escape') {
        if (step > 0) {
          event.preventDefault();
          setStep(previous => Math.max(0, previous - 1));
        }
        return;
      }

      if (!done) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const typing =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (typing) {
        return;
      }

      const action = event.key.toLowerCase();
      if (action === 'r') {
        event.preventDefault();
        restart();
      } else if (action === 'b') {
        event.preventDefault();
        editAnswers();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [done, step, restart, editAnswers]);

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <FieldPrompt<string>
            key="purchase-date"
            kind="text"
            stepLabel={`Step 1 of ${TOTAL_STEPS} · Purchase date`}
            question="When was the purchase made?"
            helper="A refund is allowed only within 7 days of purchase. Future dates are not allowed."
            inputType="date"
            initialText={answers.purchaseDate ?? ''}
            max={today}
            inputHint={`Today is ${today}. The 7-day window runs from ${shiftIsoDate(today, -MAX_DAYS_SINCE_PURCHASE)} to ${today}.`}
            parse={raw => parseDate(raw, today)}
            onSubmit={value => commit('purchaseDate', value)}
            canGoBack={step > 0}
            onBack={goBack}
            submitLabel="Continue"
            hint={<><kbd>Enter</kbd> submit</>}
          />
        );
      case 1:
        return (
          <FieldPrompt<boolean>
            key="has-bill"
            kind="choice"
            stepLabel={`Step 2 of ${TOTAL_STEPS} · Bill`}
            question="Did the customer show the bill?"
            helper="A bill is required for every refund; this rule cannot be waived."
            options={BILL_OPTIONS}
            initialValue={answers.hasBill}
            onSubmit={value => commit('hasBill', value)}
            canGoBack={step > 0}
            onBack={goBack}
            submitLabel="Continue"
            hint={<><kbd>Y</kbd> / <kbd>N</kbd> answer instantly</>}
          />
        );
      case 2:
        return (
          <FieldPrompt<boolean>
            key="any-opened"
            kind="choice"
            stepLabel={`Step 3 of ${TOTAL_STEPS} · Unopened items`}
            question="Has any food or drink been opened?"
            helper="Opened food or drink is not eligible for a refund."
            options={OPENED_OPTIONS}
            initialValue={answers.anyOpened}
            onSubmit={value => commit('anyOpened', value)}
            canGoBack={step > 0}
            onBack={goBack}
            submitLabel="Continue"
            hint={<><kbd>Y</kbd> / <kbd>N</kbd> answer instantly</>}
          />
        );
      case 3:
        return (
          <FieldPrompt<number>
            key="amount"
            kind="text"
            stepLabel={`Step 4 of ${TOTAL_STEPS} · Refund amount`}
            question="What is the refund amount?"
            helper="Amounts above ₹500 trigger rule 4: manager approval."
            inputType="text"
            placeholder="350 or 750.50"
            prefix="₹"
            initialText={answers.amount === undefined ? '' : String(answers.amount)}
            parse={parseAmount}
            onSubmit={value => commit('amount', value)}
            canGoBack={step > 0}
            onBack={goBack}
            submitLabel="Continue"
            hint={<><kbd>Enter</kbd> submit</>}
          />
        );
      case 4:
        return (
          <FieldPrompt<string>
            key="payment-method"
            kind="choice"
            stepLabel={`Step 5 of ${TOTAL_STEPS} · Payment method`}
            question="How did the customer pay originally?"
            helper="Refunds are always returned the same way the customer paid."
            options={PAYMENT_OPTIONS}
            initialValue={answers.paymentMethod}
            onSubmit={value => commit('paymentMethod', value)}
            canGoBack={step > 0}
            onBack={goBack}
            submitLabel="See decision"
            hint={<><kbd>C</kbd> / <kbd>U</kbd> answer instantly</>}
          />
        );
      default:
        return null;
    }
  };

  const currentStep = Math.min(step + 1, TOTAL_STEPS);
  const wizardClass = result ? `wizard wizard--${DECISION_CLASS[result.decision]}` : 'wizard';

  return (
    <div className="app">
      <Header step={currentStep} totalSteps={TOTAL_STEPS} done={done} />

      <div
        className="progress"
        role="progressbar"
        aria-label="Refund check progress"
        aria-valuemin={1}
        aria-valuemax={TOTAL_STEPS}
        aria-valuenow={currentStep}
      >
        {STEP_LABELS.map((label, index) => {
          const state = done || index < step ? 'done' : index === step ? 'current' : 'upcoming';
          return (
            <div key={label} className={`progress-step progress-step--${state}`} aria-hidden="true">
              <span className="progress-bar" />
              <span className="progress-label">
                {index + 1}. {label}
              </span>
            </div>
          );
        })}
      </div>

      <main className="workspace">
        <section
          className={`card ${wizardClass}`}
          aria-label={done ? 'Refund decision' : 'Refund check questions'}
        >
          <div className="wizard-inner" key={done ? 'result' : `step-${step}`}>
            {result && isComplete(answers) ? (
              <ResultCard
                result={result}
                answers={answers}
                today={today}
                onRestart={restart}
                onEdit={editAnswers}
              />
            ) : (
              renderStep()
            )}
          </div>
        </section>

        <RulesPanel answers={answers} today={today} />
      </main>

      <footer className="page-footer">
        <div className="controls-hint">
          {done ? (
            <>
              <kbd>R</kbd> new check <span className="sep">·</span> <kbd>B</kbd> / <kbd>Esc</kbd> edit
              answers
            </>
          ) : (
            <>
              <kbd>Enter</kbd> submit <span className="sep">·</span> <kbd>Esc</kbd> previous step
            </>
          )}
        </div>
        <p className="footer-note">
          Rules are never waived. Refunds always go back to the original payment method.
        </p>
      </footer>
    </div>
  );
}
