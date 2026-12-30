import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from 'react';
import { Box, Text, useApp, useInput, useWindowSize } from 'ink';
import { decideRefund, todayIso, } from './decision.js';
import { parseAmount, parseDate, parsePaymentMethod, parseYesNo } from './validation.js';
import { Header } from './components/Header.js';
import { FieldPrompt } from './components/FieldPrompt.js';
import { ResultCard } from './components/ResultCard.js';
import { RulesPanel } from './components/RulesPanel.js';
const TOTAL_STEPS = 5;
const DECISION_BORDER = {
    Reject: 'red',
    'Ask manager': 'yellow',
    Approve: 'green',
};
const YES_NO_OPTIONS = [
    { label: 'Yes', value: true, shortcut: 'y' },
    { label: 'No', value: false, shortcut: 'n' },
];
const PAYMENT_OPTIONS = [
    { label: 'Cash', value: 'cash', shortcut: 'c' },
    { label: 'UPI', value: 'upi', shortcut: 'u' },
];
function isComplete(answers) {
    return (answers.purchaseDate !== undefined &&
        answers.hasBill !== undefined &&
        answers.anyOpened !== undefined &&
        answers.amount !== undefined &&
        answers.paymentMethod !== undefined);
}
export function App() {
    const { exit } = useApp();
    const { columns } = useWindowSize();
    const [today] = useState(() => todayIso());
    const [answers, setAnswers] = useState({});
    const [step, setStep] = useState(0);
    const done = step >= TOTAL_STEPS && isComplete(answers);
    const result = useMemo(() => (done ? decideRefund(answers, today) : null), [done, answers, today]);
    const commit = (key, value) => {
        setAnswers(previous => ({ ...previous, [key]: value }));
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
        }
        else if (action === 'b') {
            setStep(TOTAL_STEPS - 1);
        }
        else if (action === 'q') {
            exit();
        }
    });
    const renderStep = () => {
        switch (step) {
            case 0:
                return (_jsx(FieldPrompt, { question: "1. Purchase date (YYYY-MM-DD):", helper: "Must be within 7 days of today; future dates are not allowed.", kind: "text", placeholder: "2026-12-20", initialText: answers.purchaseDate ?? '', parse: raw => parseDate(raw, today), onSubmit: value => commit('purchaseDate', value) }, "step-purchase-date"));
            case 1:
                return (_jsx(FieldPrompt, { question: "2. Did the customer show the bill? (yes/no):", helper: "A bill is required; this rule cannot be waived.", kind: "choice", options: YES_NO_OPTIONS, initialValue: answers.hasBill, parse: parseYesNo, onSubmit: value => commit('hasBill', value) }, "step-has-bill"));
            case 2:
                return (_jsx(FieldPrompt, { question: "3. Has any food or drink been opened? (yes/no):", helper: "Opened items are not eligible for a refund.", kind: "choice", options: YES_NO_OPTIONS, initialValue: answers.anyOpened, parse: parseYesNo, onSubmit: value => commit('anyOpened', value) }, "step-any-opened"));
            case 3:
                return (_jsx(FieldPrompt, { question: "4. Refund amount (\u20B9):", helper: `Amounts above ₹500 trigger rule 4 (manager approval).`, kind: "text", placeholder: "350 or 750.50", initialText: answers.amount === undefined ? '' : String(answers.amount), parse: parseAmount, onSubmit: value => commit('amount', value) }, "step-amount"));
            case 4:
                return (_jsx(FieldPrompt, { question: "5. Original payment method (cash/UPI):", helper: "Refunds are always returned the same way the customer paid.", kind: "choice", options: PAYMENT_OPTIONS, initialValue: answers.paymentMethod, parse: parsePaymentMethod, onSubmit: value => commit('paymentMethod', value) }, "step-payment-method"));
            default:
                return null;
        }
    };
    const wide = columns >= 92;
    return (_jsxs(Box, { flexDirection: "column", paddingX: 1, children: [_jsx(Header, { step: Math.min(step + 1, TOTAL_STEPS), totalSteps: TOTAL_STEPS, done: done, compact: columns < 68 }), _jsxs(Box, { flexDirection: wide ? 'row' : 'column', gap: 1, alignItems: "flex-start", children: [_jsx(Box, { flexDirection: "column", flexGrow: 1, minWidth: wide ? 44 : undefined, borderStyle: "round", borderColor: result ? DECISION_BORDER[result.decision] : 'blue', paddingX: 1, paddingY: 1, children: result ? _jsx(ResultCard, { result: result }) : renderStep() }), _jsx(RulesPanel, { answers: answers, today: today, compact: !wide })] }), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: done
                        ? 'R: new check   B / Esc: edit answers   Q / Ctrl+C: quit'
                        : 'Enter: submit   Esc: previous step   Ctrl+C: quit' }) })] }));
}
