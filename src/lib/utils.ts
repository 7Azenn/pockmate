import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Currency } from './types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | undefined | null,
  currency: Currency = 'INR',
  options: { showSign?: boolean; showCode?: boolean } = {}
): string {
  const val = Number(amount) || 0;
  const isNegative = val < 0;
  const absVal = Math.abs(val);

  let formatted = '';

  if (currency === 'INR') {
    formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(absVal);
  } else if (currency === 'CAD') {
    formatted = new Intl.NumberFormat('en-CA', {
      style: 'currency',
      currency: 'CAD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absVal);
  } else if (currency === 'USD') {
    formatted = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absVal);
  } else if (currency === 'EUR') {
    formatted = new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absVal);
  } else if (currency === 'GBP') {
    formatted = new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(absVal);
  } else {
    formatted = `${currency} ${absVal.toFixed(2)}`;
  }

  if (options.showCode && currency !== 'INR') {
    formatted = `${formatted} ${currency}`;
  }

  if (isNegative) {
    return `-${formatted}`;
  }

  if (options.showSign && val > 0) {
    return `+${formatted}`;
  }

  return formatted;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    }
    return new Date(dateStr).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export function formatDateTime(dateStr: string, timeStr?: string): string {
  const d = formatDate(dateStr);
  return timeStr ? `${d} at ${timeStr}` : d;
}
