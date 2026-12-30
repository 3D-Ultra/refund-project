import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Box, Text } from 'ink';
import { Logo } from './Logo.js';
export function Header({ step, totalSteps, done, compact = false }) {
    return (_jsxs(Box, { flexDirection: "column", borderStyle: "round", borderColor: "cyan", paddingX: 1, marginBottom: 1, children: [_jsx(Logo, { compact: compact }), _jsxs(Box, { justifyContent: "space-between", marginTop: 1, children: [_jsx(Text, { dimColor: true, children: "Interactive SOP tool mirroring refund.py" }), _jsx(Text, { color: done ? 'green' : 'yellow', bold: true, children: done ? 'Decision ready' : `Step ${step} / ${totalSteps}` })] })] }));
}
