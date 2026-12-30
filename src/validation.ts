/** Input parsers mirroring parse_date / parse_yes_no / parse_amount / parse_payment_method
 * in ../refund.py, including their validation messages.
 */

import {toDayNumber, todayIso} from './decision.js';

export function parseDate(raw: string, today: string = todayIso()): string {
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed) || toDayNumber(trimmed) === null) {
    throw new Error('Use YYYY-MM-DD (e.g. 2026-12-20).');
  }

  const current = toDayNumber(today);
  const value = toDayNumber(trimmed);
  if (current !== null && value !== null && value > current) {
    throw new Error('Purchase date cannot be in the future.');
  }

  return trimmed;
}

export function parseYesNo(raw: string): boolean {
  const lowered = raw.trim().toLowerCase();
  if (lowered === 'y' || lowered === 'yes') {
    return true;
  }

  if (lowered === 'n' || lowered === 'no') {
    return false;
  }

  throw new Error('Answer yes or no.');
}

export function parseAmount(raw: string): number {
  const trimmed = raw.trim();
  const value = Number(trimmed);
  if (trimmed === '' || !Number.isFinite(value)) {
    throw new Error('Enter a number, e.g. 350 or 750.50.');
  }

  if (value < 0) {
    throw new Error('Amount cannot be negative.');
  }

  return value;
}

export function parsePaymentMethod(raw: string): string {
  const lowered = raw.trim().toLowerCase();
  if (lowered === 'cash' || lowered === 'upi') {
    return lowered;
  }

  throw new Error('Answer cash or UPI.');
}
