import { describe, expect, it } from 'vitest';
import { formatMoney, groupMessage, splitBill, tipAmount, totalWithTip } from './bill';

const guests = [
  { id: 'guest-1', name: 'Guest 1' },
  { id: 'guest-2', name: 'Guest 2' },
];

describe('tipAmount', () => {
  it('works out a percentage of the bill', () => {
    expect(tipAmount(100, 15)).toBe(15);
    expect(tipAmount(47.5, 18)).toBe(8.55);
    expect(tipAmount(64, 18)).toBe(11.52);
  });

  it('returns zero for a missing or negative bill', () => {
    expect(tipAmount(0, 20)).toBe(0);
    expect(tipAmount(-12, 20)).toBe(0);
    expect(tipAmount(Number.NaN, 20)).toBe(0);
  });
});

describe('totalWithTip', () => {
  it('adds the tip to the bill', () => {
    expect(totalWithTip(100, 15)).toBe(115);
    expect(totalWithTip(47.5, 18)).toBe(56.05);
  });
});

describe('splitBill', () => {
  it('splits a bill evenly between two guests', () => {
    const result = splitBill(100, 10, guests);
    expect(result.total).toBe(110);
    expect(result.shares).toEqual([
      { name: 'Guest 1', share: 55 },
      { name: 'Guest 2', share: 55 },
    ]);
    expect(result.largest).toBe('Guest 1');
  });

  it('handles an empty guest list without throwing', () => {
    const result = splitBill(100, 10, []);
    expect(result).toEqual({ total: 110, perPerson: 0, shares: [], largest: '' });
  });

  it('gives the rounding remainder to the last guest', () => {
    const result = splitBill(100, 10, [...guests, { id: 'guest-3', name: 'Guest 3' }]);
    expect(result.perPerson).toBe(36.66);
    expect(result.shares.map((share) => share.share)).toEqual([36.66, 36.66, 36.68]);
    expect(result.largest).toBe('Guest 3');
  });
});

describe('formatMoney', () => {
  it('formats amounts as US dollars', () => {
    expect(formatMoney(75.52)).toBe('$75.52');
    expect(formatMoney(0)).toBe('$0.00');
  });
});

describe('groupMessage', () => {
  it('uses the first guest even when Guest 1 was removed', () => {
    const result = splitBill(100, 10, [{ id: 'guest-2', name: 'Guest 2' }]);
    expect(groupMessage(result)).toBe('Total $110.00. Guest 2 pays $110.00, and so does everyone else.');
  });

  it('handles an empty guest list without throwing', () => {
    const result = splitBill(100, 10, []);
    expect(groupMessage(result)).toBe('Total $110.00.');
  });
});
