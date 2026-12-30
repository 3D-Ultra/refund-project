import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { MAX_DAYS_SINCE_PURCHASE, MANAGER_THRESHOLD, daysSincePurchase, evaluateRules, formatInr, ruleStatus, RULE_1, RULE_2, RULE_3, RULE_4, } from '../decision.js';
import { RuleList } from './RuleList.js';
export function RulesPanel({ answers, today, compact = false }) {
    const evaluated = evaluateRules(answers, today);
    const rows = [
        { label: RULE_1, status: ruleStatus(RULE_1, evaluated[RULE_1]) },
        { label: RULE_2, status: ruleStatus(RULE_2, evaluated[RULE_2]) },
        { label: RULE_3, status: ruleStatus(RULE_3, evaluated[RULE_3]) },
        { label: RULE_4, status: ruleStatus(RULE_4, evaluated[RULE_4]) },
    ];
    const days = answers.purchaseDate ? daysSincePurchase(answers.purchaseDate, today) : null;
    const amount = answers.amount;
    const content = (_jsxs(Box, { flexDirection: "column", gap: compact ? 0 : 1, children: [_jsx(Text, { color: "magenta", bold: true, children: "SOP Rules (live)" }), _jsx(RuleList, { rows: rows }), _jsxs(Box, { flexDirection: "column", children: [days !== null && (_jsxs(Text, { dimColor: evaluated[RULE_1] !== false, color: evaluated[RULE_1] === false ? 'red' : undefined, children: ["Days since purchase: ", days, " / ", MAX_DAYS_SINCE_PURCHASE] })), amount !== undefined && (_jsxs(Text, { color: evaluated[RULE_4] ? 'yellow' : undefined, dimColor: !evaluated[RULE_4], children: ["Amount: ", formatInr(amount), " ", evaluated[RULE_4] ? `> ₹${MANAGER_THRESHOLD} (manager)` : `<= ₹${MANAGER_THRESHOLD}`] })), answers.paymentMethod && (_jsxs(Text, { dimColor: true, children: ["Payout (if allowed): ", answers.paymentMethod] }))] }), !compact && (_jsxs(Text, { dimColor: true, children: ["Order: rules 1-3 fail = Reject; over \u20B9", MANAGER_THRESHOLD, " = Ask manager; else Approve."] }))] }));
    if (compact) {
        return _jsx(Box, { marginTop: 1, children: content });
    }
    return (_jsx(Box, { flexDirection: "column", width: 44, flexShrink: 0, borderStyle: "round", borderColor: "magenta", paddingX: 1, children: content }));
}
