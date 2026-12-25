export type Person = {
  id: string;
  name: string;
};

export type Share = {
  name: string;
  share: number;
};

export type SplitResult = {
  total: number;
  perPerson: number;
  shares: Share[];
  largest: string;
};

export function tipAmount(bill: number, tipPercent: number): number {
  if (!Number.isFinite(bill) || bill <= 0 || !Number.isFinite(tipPercent)) {
    return 0;
  }
  return Math.round(bill * tipPercent) / 100;
}

export function totalWithTip(bill: number, tipPercent: number): number {
  return Math.round((bill + tipAmount(bill, tipPercent)) * 100) / 100;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function splitBill(bill: number, tipPercent: number, people: Person[]): SplitResult {
  const total = totalWithTip(bill, tipPercent);
  if (people.length === 0) {
    return { total, perPerson: 0, shares: [], largest: '' };
  }
  const even = Math.floor((total / people.length) * 100) / 100;
  const shares: Share[] = people.map((person, index) => ({
    name: person.name,
    share:
      index === people.length - 1
        ? Math.round((total - even * (people.length - 1)) * 100) / 100
        : even,
  }));
  const largest = shares.reduce((best, current) => (current.share > best.share ? current : best));
  return { total, perPerson: even, shares, largest: largest.name };
}
