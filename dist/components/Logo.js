import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import { Box, Text } from 'ink';
/**
 * Terminal wordmark for Chai Corner Café — Refund Desk.
 * Single-width box-drawing characters keep columns aligned in any TTY.
 */
export function Logo({ compact = false }) {
    if (compact) {
        return (_jsxs(Box, { children: [_jsxs(Text, { color: "yellow", bold: true, children: ["~ ~ ~", ' '] }), _jsx(Text, { color: "cyan", bold: true, children: "CHAI CORNER CAF\u00C9" }), _jsx(Text, { dimColor: true, children: " \u00B7 Refund Desk" })] }));
    }
    return (_jsxs(Box, { flexDirection: "row", alignItems: "center", gap: 2, children: [_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "yellow", children: '      ~  ~  ~' }), _jsx(Text, { color: "yellow", children: '   ╭────────────╮' }), _jsx(Text, { color: "yellow", children: '   │   ╭────╮   │' }), _jsxs(Box, { children: [_jsx(Text, { color: "yellow", children: '   │   │' }), _jsx(Text, { color: "green", bold: true, children: ' ₹  ' }), _jsx(Text, { color: "yellow", children: '│   │' })] }), _jsx(Text, { color: "yellow", children: '   │   ╰─┬──╯   │' }), _jsxs(Box, { children: [_jsx(Text, { color: "yellow", children: '   ╰─────╯' }), _jsx(Text, { color: "cyan", bold: true, children: "\u21BA" }), _jsx(Text, { color: "yellow", children: '─────╯' })] })] }), _jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { color: "cyan", bold: true, children: "CHAI CORNER CAF\u00C9" }), _jsx(Text, { color: "yellow", dimColor: true, children: "\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500" }), _jsxs(Text, { color: "white", children: ["Refund Desk ", _jsx(Text, { dimColor: true, children: "\u00B7 \u20B9 \u00B7 SOP check" })] })] })] }));
}
