import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, it} from 'node:test';

describe('refund.js launchers', () => {
  it('keeps the SVG logo and compiled JS entry point available', () => {
    const root = path.resolve(import.meta.dirname, '../..');
    const inkDir = path.join(root, 'refund-ink');

    for (const file of [
      path.join(root, 'refund.js'),
      path.join(inkDir, 'refund.js'),
      path.join(inkDir, 'dist', 'index.js'),
      path.join(inkDir, 'assets', 'logo.svg'),
    ]) {
      assert.ok(existsSync(file), `Missing ${file}`);
    }

    const svg = readFileSync(path.join(inkDir, 'assets', 'logo.svg'), 'utf8');
    assert.match(svg, /<svg\b/);
    assert.match(svg, /CHAI CORNER/);
    assert.match(svg, /₹/);
  });

  it('runs via `node refund.js` from both the root and refund-ink/', () => {
    const root = path.resolve(import.meta.dirname, '../..');
    const inkDir = path.join(root, 'refund-ink');

    for (const cwd of [root, inkDir]) {
      const run = spawnSync(process.execPath, ['refund.js'], {
        cwd,
        encoding: 'utf8',
        // Non-TTY stdio: the app should exit with its clear TTY guidance.
        stdio: ['pipe', 'pipe', 'pipe'],
      });

      assert.equal(run.status, 1, `Unexpected exit in ${cwd}: ${run.stderr}`);
      assert.match(
        run.stderr + run.stdout,
        /needs an interactive terminal \(TTY\)/,
        `Missing TTY guidance in ${cwd}`,
      );
    }
  });
});
