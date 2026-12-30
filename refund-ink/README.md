# Chai Corner Café — Refund Check (React Ink UI)

An interactive terminal UI built with [Ink](https://github.com/vadimdemedes/ink) (React for CLIs) that represents the logic of [`../refund.py`](../refund.py), based on `../Cafe refund SOP.pdf` and `../AGENT.md`.

## Logo

![Chai Corner Café — Refund Desk](assets/logo.svg)

A masala chai kulhad cup wrapped in a circular refund arrow with a ₹ coin, beside the **Chai Corner Café · Refund Desk** wordmark.

- `assets/logo.svg` — vector logo (wordmark + emblem, dark espresso background)
- `src/components/Logo.tsx` — matching colored terminal banner shown in the TUI header (automatically switches to a compact wordmark on narrow terminals)

## Requirements

- Node.js ≥ 22
- Python 3 (only for the parity test that cross-checks against `../refund.py`)
- A UTF-8 capable terminal (needed for `₹`, `é`, and box-drawing characters, same as `refund.py`)

## Run

From the project root (next to `refund.py`):

```sh
node refund.js
```

Or from this directory:

```sh
npm install
npm start        # runs `node refund.js`
# or: node refund.js
```

`refund.js` is a plain JavaScript launcher over the compiled `dist/` build, so no TypeScript runner is needed at launch. After editing TypeScript sources, regenerate `dist/` with `npm run build`. For TS development with hot reloading, use `npm run dev`.

## Controls

| Key | Action |
| --- | --- |
| `Enter` | Submit the current answer |
| `↑` / `↓`, `y` / `n`, `c` / `u` | Choose an option on yes/no and payment-method steps |
| `Esc` | Go back one step (keeps earlier answers) |
| `Ctrl+C` | Quit |
| `R` (on result) | Start a new check |
| `B` / `Esc` (on result) | Edit answers |
| `Q` (on result) | Quit |

The right-hand panel (or compact panel on narrow terminals) shows the four SOP rules updating live as answers are entered, plus days elapsed and the ₹500 threshold. The final screen keeps the decision, reason, rule statuses, and refund method aligned with `refund.py`'s `print_result`.

## Tests

```sh
npm test             # unit tests, interactive UI flow tests, entry check, and Python parity check
npm run test:parity  # only the parity check against python refund.decide_refund
npm run build        # type-check / compile src/ to dist/
```

Rules are never waived: all five answers are required and validated, `Ask manager` is not an approval, and the payout method is always the original payment method.
