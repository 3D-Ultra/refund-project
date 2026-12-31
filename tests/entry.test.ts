import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, it} from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');

describe('entry points', () => {
  it('keeps the SVG logo, TUI build, and browser website sources available', () => {
    for (const file of [
      path.join(ROOT, 'refund.js'),
      path.join(ROOT, 'dist', 'index.js'),
      path.join(ROOT, 'assets', 'logo.svg'),
      path.join(ROOT, 'assets', 'favicon.svg'),
      path.join(ROOT, 'web', 'index.html'),
      path.join(ROOT, 'web', 'main.tsx'),
      path.join(ROOT, 'web', 'App.tsx'),
      path.join(ROOT, 'web', 'styles.css'),
      path.join(ROOT, 'vite.config.ts'),
    ]) {
      assert.ok(existsSync(file), `Missing ${file}`);
    }

    const svg = readFileSync(path.join(ROOT, 'assets', 'logo.svg'), 'utf8');
    assert.match(svg, /<svg\b/);
    assert.match(svg, /CHAI CORNER/);
    assert.match(svg, /₹/);
  });

  it('runs the terminal UI via `node refund.js` and gives clear TTY guidance', () => {
    const run = spawnSync(process.execPath, ['refund.js'], {
      cwd: ROOT,
      encoding: 'utf8',
      // Non-TTY stdio: the app should exit with its clear TTY guidance.
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    assert.equal(run.status, 1, `Unexpected exit: ${run.stderr}`);
    assert.match(run.stderr + run.stdout, /needs an interactive terminal \(TTY\)/);
  });
});
