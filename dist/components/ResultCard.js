import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { ruleStatus } from '../decision.js';
import { RuleList } from './RuleList.js';
const DECISION_COLOR = {
    Reject: 'red',
    'Ask manager': 'yellow',
    Approve: 'green',
};
export function ResultCard({ result }) {
    const rows = Object.keys(result.rules).map(key => ({
        label: key,
        status: ruleStatus(key, result.rules[key]),
    }));
    return (_jsxs(Box, { flexDirection: "column", gap: 1, children: [_jsx(Text, { color: "cyan", bold: true, children: "Chai Corner Caf\u00E9 \u2014 Refund Decision" }), _jsx(Box, { children: _jsxs(Text, { color: DECISION_COLOR[result.decision], bold: true, children: ["Decision: ", result.decision] }) }), _jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Reason:" }), _jsx(Text, { color: DECISION_COLOR[result.decision], children: result.reason })] }), _jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, children: "Rules checked:" }), _jsx(RuleList, { rows: rows, indent: 2 })] }), _jsx(Box, { flexDirection: "column", children: result.decision === 'Reject' ? (_jsx(Text, { dimColor: true, children: "Refund method: N/A (request rejected)" })) : (_jsxs(Text, { children: ["Refund method: ", _jsx(Text, { bold: true, children: result.refundMethod }), " (same as original payment)"] })) }), result.decision === 'Ask manager' && (_jsx(Text, { color: "yellow", dimColor: true, children: "Reminder: \"Ask manager\" is not an approval; escalate without committing to a payout." })), _jsx(Box, { marginTop: 1, children: _jsx(Text, { dimColor: true, children: "[R] New check  [B] Edit answers  [Q] Quit" }) })] }));
}
