// Launch the Chai Corner Café refund TUI: `node refund.js` (mirrors `python refund.py`).
// Uses spawn with inherited stdio so the Ink app gets a real TTY.
const {spawnSync} = require('node:child_process');
const path = require('node:path');

const target = path.join(__dirname, 'refund-ink', 'refund.js');
const result = spawnSync(process.execPath, [target], {stdio: 'inherit'});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
