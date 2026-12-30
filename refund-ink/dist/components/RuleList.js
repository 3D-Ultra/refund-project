import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Box, Text } from 'ink';
const STATUS_COLOR = {
    PASS: 'green',
    FAIL: 'red',
    TRIGGERED: 'yellow',
    'NOT NEEDED': 'gray',
    PENDING: 'gray',
};
export function RuleList({ rows, indent = 0 }) {
    return (_jsx(Box, { flexDirection: "column", paddingLeft: indent, children: rows.map(row => (_jsxs(Box, { children: [_jsx(Box, { flexShrink: 0, children: _jsxs(Text, { color: STATUS_COLOR[row.status], bold: row.status === 'FAIL' || row.status === 'TRIGGERED', children: ["[", row.status, "]"] }) }), _jsx(Box, { flexShrink: 1, children: _jsxs(Text, { dimColor: row.status === 'PENDING', children: [' ', row.label] }) })] }, row.label))) }));
}
