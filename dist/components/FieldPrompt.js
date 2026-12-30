import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
export function FieldPrompt({ question, helper, kind, placeholder, initialText = '', initialValue, options = [], parse, onSubmit, }) {
    const [text, setText] = useState(initialText);
    const [error, setError] = useState(null);
    const [selected, setSelected] = useState(() => {
        const index = options.findIndex(option => option.value === initialValue);
        return index >= 0 ? index : 0;
    });
    const commit = (raw) => {
        try {
            onSubmit(parse(raw));
            setError(null);
        }
        catch (cause) {
            // Clear invalid text so the next attempt starts fresh, like refund.py.
            setText('');
            setError(cause instanceof Error ? cause.message : 'Invalid answer.');
        }
    };
    useInput((input, key) => {
        if (kind !== 'choice') {
            return;
        }
        if (key.upArrow) {
            setSelected(index => (index - 1 + options.length) % options.length);
            return;
        }
        if (key.downArrow) {
            setSelected(index => (index + 1) % options.length);
            return;
        }
        if (input) {
            const shortcutIndex = options.findIndex(option => option.shortcut && option.shortcut.toLowerCase() === input.toLowerCase());
            if (shortcutIndex >= 0) {
                const option = options[shortcutIndex];
                if (option) {
                    commit(option.label);
                }
            }
            return;
        }
        if (key.return) {
            const option = options[selected];
            if (option) {
                commit(option.label);
            }
        }
    }, { isActive: kind === 'choice' });
    return (_jsxs(Box, { flexDirection: "column", gap: 1, children: [_jsxs(Box, { flexDirection: "column", children: [_jsx(Text, { bold: true, children: question }), helper && _jsx(Text, { dimColor: true, children: helper })] }), kind === 'text' ? (_jsxs(Box, { children: [_jsx(Text, { color: "cyan", children: '>> ' }), _jsx(TextInput, { value: text, onChange: value => {
                            setText(value);
                            if (error) {
                                setError(null);
                            }
                        }, onSubmit: commit, placeholder: placeholder })] })) : (_jsxs(Box, { flexDirection: "column", children: [options.map((option, index) => (_jsxs(Text, { color: index === selected ? 'cyan' : undefined, bold: index === selected, children: [index === selected ? '> ' : '  ', option.label, option.shortcut ? `  (${option.shortcut})` : ''] }, option.label))), _jsx(Text, { dimColor: true, children: "Use Up/Down or a shortcut key, then Enter." })] })), error && _jsxs(Text, { color: "red", children: ["! ", error] })] }));
}
