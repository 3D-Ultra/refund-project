import { jsx as _jsx } from "react/jsx-runtime";
import { render } from 'ink';
import { App } from './App.js';
if (!process.stdin.isTTY || !process.stdout.isTTY) {
    console.error('Chai Corner Café refund UI needs an interactive terminal (TTY). ' +
        'Run `node refund.js` in a terminal window, or use `python refund.py` for piped input.');
    process.exit(1);
}
render(_jsx(App, {}));
