import type {Decision, RefundAnswers} from '../src/decision.js';

export const FIXED_TODAY = '2026-12-29';

export type Case = {
  name: string;
  answers: RefundAnswers;
  expectedDecision: Decision;
};

export const CASES: Case[] = [
  {
    name: 'approve: within 7 days, bill, unopened, under threshold, cash',
    answers: {
      purchaseDate: '2026-12-26',
      hasBill: true,
      anyOpened: false,
      amount: 350,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Approve',
  },
  {
    name: 'approve: exactly 7 days and exactly ₹500',
    answers: {
      purchaseDate: '2026-12-22',
      hasBill: true,
      anyOpened: false,
      amount: 500,
      paymentMethod: 'upi',
    },
    expectedDecision: 'Approve',
  },
  {
    name: 'approve: purchased today, ₹0',
    answers: {
      purchaseDate: '2026-12-29',
      hasBill: true,
      anyOpened: false,
      amount: 0,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Approve',
  },
  {
    name: 'ask manager: ₹500.01 with all other rules passing',
    answers: {
      purchaseDate: '2026-12-28',
      hasBill: true,
      anyOpened: false,
      amount: 500.01,
      paymentMethod: 'upi',
    },
    expectedDecision: 'Ask manager',
  },
  {
    name: 'ask manager: ₹1,250.50 with all other rules passing',
    answers: {
      purchaseDate: '2026-12-23',
      hasBill: true,
      anyOpened: false,
      amount: 1250.5,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Ask manager',
  },
  {
    name: 'reject: 8 days elapsed',
    answers: {
      purchaseDate: '2026-12-21',
      hasBill: true,
      anyOpened: false,
      amount: 200,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Reject',
  },
  {
    name: 'reject: no bill',
    answers: {
      purchaseDate: '2026-12-28',
      hasBill: false,
      anyOpened: false,
      amount: 200,
      paymentMethod: 'upi',
    },
    expectedDecision: 'Reject',
  },
  {
    name: 'reject: opened item',
    answers: {
      purchaseDate: '2026-12-28',
      hasBill: true,
      anyOpened: true,
      amount: 200,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Reject',
  },
  {
    name: 'reject takes precedence over manager threshold (multiple failures)',
    answers: {
      purchaseDate: '2026-12-01',
      hasBill: false,
      anyOpened: true,
      amount: 900,
      paymentMethod: 'upi',
    },
    expectedDecision: 'Reject',
  },
  {
    name: 'reject: future purchase date (direct call guard)',
    answers: {
      purchaseDate: '2026-12-30',
      hasBill: true,
      anyOpened: false,
      amount: 100,
      paymentMethod: 'cash',
    },
    expectedDecision: 'Reject',
  },
];
