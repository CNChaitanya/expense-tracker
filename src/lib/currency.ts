import Decimal from 'decimal.js';

export const formatCurrency = (amountInCents: number): string => {
  return new Decimal(amountInCents).div(100).toFixed(2);
};

export const formatCurrencyCompact = (amountInCents: number): string => {
  const rupees = new Decimal(amountInCents).div(100).toNumber();
  if (rupees >= 10000000) return `₹${(rupees / 10000000).toFixed(1)}Cr`;
  if (rupees >= 100000) return `₹${(rupees / 100000).toFixed(1)}L`;
  if (rupees >= 1000) return `₹${(rupees / 1000).toFixed(1)}K`;
  return `₹${rupees}`;
};

export const formatCurrencyFull = (amountInCents: number): string => {
  const rupees = new Decimal(amountInCents).div(100);
  return `₹${rupees.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
};

export const parseCurrency = (amountStr: string): number => {
  try {
    return new Decimal(amountStr.replace(/[₹,\s]/g, '')).mul(100).toNumber();
  } catch {
    return 0;
  }
};

export const calculatePercentage = (spent: number, budget: number): number => {
  if (budget === 0) return 0;
  return new Decimal(spent).div(budget).mul(100).toNumber();
};

export const isAnomaly = (amountInCents: number, sampleAmountsInCents: number[]): boolean => {
  const amounts = sampleAmountsInCents.filter((amount) => Number.isFinite(amount) && amount > 0);
  if (amounts.length < 4) return false;

  const sorted = [...amounts].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  if (median <= 0) return false;

  return amountInCents >= median * 3 && amountInCents >= 500000;
};

export const formatDate = (date: Date | number): string => {
  const d = typeof date === 'number' ? new Date(date) : date;
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};
